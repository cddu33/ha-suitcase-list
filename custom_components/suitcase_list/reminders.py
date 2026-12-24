"""The shared reminders, sent to the phones that have the Companion app."""

import asyncio
import logging
from datetime import UTC, datetime, timedelta, tzinfo
from typing import Any, Final, NamedTuple, TypedDict
from uuid import uuid4

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.event import async_track_point_in_utc_time
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .access import EVERYONE, ListAccess, can_read, can_write
from .const import CONF_NOTIFY_DEVICES, DOMAIN, FIRST_LIST, PANEL_URL
from .schema import LOCAL_TIME, InvalidRowError, Row
from .store import Record, ValiseStore

_LOGGER = logging.getLogger(__name__)

STORAGE_KEY: Final = f"{DOMAIN}.reminders"
STORAGE_VERSION: Final = 1

# A reminder whose time passed while Home Assistant was stopped.
MAX_DELAY: Final = timedelta(hours=1)
# When no phone could be reached.
RETRY_DELAY: Final = timedelta(minutes=5)
SNOOZE_DELAY: Final = timedelta(minutes=15)

MOBILE_APP: Final = "mobile_app"
EVENT_ACTION: Final = "mobile_app_notification_action"
ACTION_DONE: Final = "VALISE_DONE_"
ACTION_SNOOZE: Final = "VALISE_SNOOZE_"

# Items named in a notification; the others are counted.
MAX_NAMED_ITEMS: Final = 3
# When the notification is about them.
MAX_MISSING_ITEMS: Final = 8
MINUTES_PER_DAY: Final = 24 * 60


class Sent(TypedDict):
    """A reminder already sent, or too late to be."""

    moment: str
    # Whether a notification may still be on the phones.
    shown: bool


class Snoozed(TypedDict):
    """A reminder to send again."""

    moment: str
    until: str


class State(TypedDict):
    """Content of the file."""

    # Author of the changes made from a notification.
    device_id: str
    sent: dict[str, Sent]
    snoozed: dict[str, Snoozed]


class Phone(NamedTuple):
    """A phone, and what its user can do with the lists."""

    # Action of the domain `notify`.
    service: str
    # Empty: not known.
    user_id: str
    can_read: bool
    can_write: bool


def is_only_if_missing(reminder_id: str) -> bool:
    """Tell whether a reminder only rings if something is still to pack.

    The version of its UUID says it: 8 instead of 4. The page has the same rule
    in `rows.ts`: change both together.
    """
    return reminder_id[14] == "8"


def instant_of(reminder: Row, departure: str | None, zone: tzinfo) -> datetime | None:
    """Return when a reminder rings, in UTC; None if the departure is unknown.

    Same rules as the page. A time skipped by a clock change becomes the one an
    hour later; of two equal times, the first is used.
    """
    if (at := reminder["scheduledAt"]) is not None:
        return _to_utc(datetime.fromisoformat(at), zone)
    if departure is None:
        return None
    # Whole days keep the time of the departure; the rest is a real duration.
    days, minutes = divmod(reminder["minutesBeforeDeparture"], MINUTES_PER_DAY)
    wall = datetime.fromisoformat(departure) - timedelta(days=days)
    return _to_utc(wall, zone) - timedelta(minutes=minutes)


def _to_utc(wall: datetime, zone: tzinfo) -> datetime:
    return wall.replace(tzinfo=zone, fold=0).astimezone(UTC)


def _moment_of(reminder: Row, departure: str | None) -> str:
    """Identify a moment, whatever the time zone."""
    if (at := reminder["scheduledAt"]) is not None:
        return str(at)
    return f"{departure}-{reminder['minutesBeforeDeparture']}"


def _is_same_departure(moment: str, other: str) -> bool:
    """Compare two moments that depend on the departure."""
    return moment.rpartition("-")[0] == other.rpartition("-")[0]


class ReminderSender:
    """Makes the notifications match the rows, which are the only reference."""

    def __init__(  # noqa: PLR0913
        self,
        hass: HomeAssistant,
        entry: ConfigEntry[Any],
        store: ValiseStore,
        *,
        list_id: str = FIRST_LIST,
        name: str | None = None,
        access: ListAccess = EVERYONE,
    ) -> None:
        """Prepare the file; nothing is sent before async_start."""
        self.name = name
        self.access = access
        # Two lists made from the same file have the same reminders: the list has
        # to be named on the phones too.
        is_first = list_id == FIRST_LIST
        self._mark = "" if is_first else f"{list_id}_"
        self._url = f"/{PANEL_URL}" if is_first else f"/{PANEL_URL}?list={list_id}"
        self._hass = hass
        self._entry = entry
        self._rows = store
        self._file: Store[State] = Store(
            hass,
            STORAGE_VERSION,
            STORAGE_KEY if is_first else f"{STORAGE_KEY}_{list_id}",
            private=True,
            atomic_writes=True,
        )
        self._state: State = {"device_id": str(uuid4()), "sent": {}, "snoozed": {}}
        # Those of the reminders that were not done, at the last update.
        self._moments: dict[str, str] = {}
        self._lock = asyncio.Lock()
        self._is_ready = False
        self._stops: list[CALLBACK_TYPE] = []
        self._cancel_timer: CALLBACK_TYPE | None = None

    async def async_start(self) -> None:
        """Read what was sent, then follow the changes until async_stop."""
        if (state := await self._file.async_load()) is not None:
            self._state = state

        @callback
        def on_started(_: HomeAssistant) -> None:
            # The phones are known from now on.
            self._is_ready = True
            self._update_soon()

        self._stops = [
            self._rows.async_listen(self._update_soon),
            self._hass.bus.async_listen(
                EVENT_CORE_CONFIG_UPDATE, callback(lambda _: self._update_soon())
            ),
            self._hass.bus.async_listen(EVENT_ACTION, self._async_on_action),
            async_at_started(self._hass, on_started),
        ]

    @callback
    def async_stop(self) -> None:
        """Send nothing more. What is on the phones stays there."""
        self._is_ready = False
        while self._stops:
            self._stops.pop()()
        self._stop_timer()

    async def async_remove(self) -> None:
        """Stop, clear the phones and delete the file."""
        self.async_stop()
        async with self._lock:
            for reminder_id, sent in self._state["sent"].items():
                if sent["shown"]:
                    await self._async_clear(reminder_id)
            await self._file.async_remove()

    @callback
    def diagnostics(self) -> dict[str, Any]:
        """Return what helps to know why a reminder did not ring, without names."""
        return {
            "is_ready": self._is_ready,
            "is_waiting": self._cancel_timer is not None,
            "sent": len(self._state["sent"]),
            "snoozed": len(self._state["snoozed"]),
        }

    @callback
    def _stop_timer(self) -> None:
        if self._cancel_timer:
            self._cancel_timer()
            self._cancel_timer = None

    @callback
    def _update_soon(self) -> None:
        if self._is_ready:
            self._hass.async_create_task(self._async_update(), f"{DOMAIN} reminders")

    async def _async_update(self) -> None:
        """Send what is due, clear what is obsolete, and plan the next time.

        Doing it twice changes nothing.
        """
        async with self._lock:
            if not self._is_ready:
                return
            now = dt_util.utcnow()
            reminders = {
                row_id: row
                for row_id, row in self._rows.active("reminders").items()
                if not row["isDone"]
            }
            departure = self._departure()
            moments = {
                row_id: _moment_of(row, departure) for row_id, row in reminders.items()
            }
            before = self._copy()
            obsolete = self._forget_obsolete(moments)
            previous, self._moments = self._moments, moments
            await self._async_reactivate(previous, departure, now)
            due, late, following = self._sort(reminders, moments, departure, now)
            for reminder_id in (*due, *late):
                if is_only_if_missing(reminder_id) and not self._missing(reminder_id):
                    await self._async_finish(
                        reminder_id, reminders[reminder_id], before
                    )
                    if reminder_id in due:
                        due.remove(reminder_id)
            # Before sending: a sudden stop must not make it ring twice.
            if self._state != before:
                await self._file.async_save(self._state)

            for reminder_id in obsolete:
                await self._async_clear(reminder_id)
            failed = [
                reminder_id
                for reminder_id in due
                if not await self._async_remind(reminder_id, reminders[reminder_id])
            ]
            if failed:
                for reminder_id in failed:
                    self._restore(reminder_id, before)
                await self._file.async_save(self._state)
                following.append(dt_util.utcnow() + RETRY_DELAY)
            self._plan(following)

    def _copy(self) -> State:
        return {
            "device_id": self._state["device_id"],
            "sent": dict(self._state["sent"]),
            "snoozed": dict(self._state["snoozed"]),
        }

    def _restore(self, reminder_id: str, before: State) -> None:
        def restore[T](now: dict[str, T], then: dict[str, T]) -> None:
            if reminder_id in then:
                now[reminder_id] = then[reminder_id]
            else:
                now.pop(reminder_id, None)

        restore(self._state["sent"], before["sent"])
        restore(self._state["snoozed"], before["snoozed"])

    def _departure(self) -> str | None:
        row = self._rows.active("departures").get("departure")
        return row["leavesAt"] if row else None

    def _forget_obsolete(self, moments: dict[str, str]) -> list[str]:
        """Return the reminders to clear: done, deleted, or moved since."""
        sent, snoozed = self._state["sent"], self._state["snoozed"]
        obsolete = []
        for reminder_id, entry in list(sent.items()):
            if moments.get(reminder_id) == entry["moment"]:
                continue
            if entry["shown"]:
                obsolete.append(reminder_id)
            if self._is_done(reminder_id):
                # It does not ring again if this was a mistake.
                sent[reminder_id] = {**entry, "shown": False}
            else:
                del sent[reminder_id]
        for reminder_id, snooze in list(snoozed.items()):
            if moments.get(reminder_id) != snooze["moment"]:
                del snoozed[reminder_id]
        return obsolete

    def _is_done(self, reminder_id: str) -> bool:
        row = self._rows.active("reminders").get(reminder_id)
        return row is not None and row["isDone"]

    async def _async_reactivate(
        self, previous: dict[str, str], departure: str | None, now: datetime
    ) -> None:
        """Prepare the reminders "only if missing" for the next trip.

        Those that are done wait again once the departure is another one, which
        "sent" tells: it keeps the moment for which each of them was done.
        """
        sent = self._state["sent"]
        for reminder_id, row in self._rows.active("reminders").items():
            if (
                not row["isDone"]
                or not is_only_if_missing(reminder_id)
                or row["minutesBeforeDeparture"] is None
            ):
                continue
            moment = _moment_of(row, departure)
            if reminder_id in previous:
                # Done since the last update. If the departure changed too, only
                # the versions tell which came first.
                is_before = self._is_older_than_departure(row)
                known = previous[reminder_id] if is_before else moment
            else:
                known = sent.get(reminder_id, {"moment": moment})["moment"]
            if LOCAL_TIME.fullmatch(known):
                # It did not depend on the departure until now.
                known = moment
            sent[reminder_id] = {"moment": known, "shown": False}
            if _is_same_departure(known, moment):
                continue
            instant = instant_of(row, departure, dt_util.get_default_time_zone())
            if (
                instant is not None
                and instant > now
                and await self._async_mark(reminder_id, row, is_done=False)
            ):
                del sent[reminder_id]

    def _is_older_than_departure(self, row: Row) -> bool:
        departure = self._rows.active("departures").get("departure")
        return departure is not None and departure["updatedAt"] > row["updatedAt"]

    async def _async_finish(self, reminder_id: str, row: Row, before: State) -> None:
        """Mark as done, without any notification, what has nothing to say."""
        if await self._async_mark(reminder_id, row, is_done=True):
            self._state["sent"][reminder_id]["shown"] = False
            # Done for the moment in "sent", even if the departure just changed.
            self._moments.pop(reminder_id, None)
        else:
            # Changed meanwhile: the update that follows looks at it again.
            self._restore(reminder_id, before)

    async def _async_mark(self, reminder_id: str, row: Row, *, is_done: bool) -> bool:
        """Return whether the row was written: a change by somebody else wins."""
        record = Record("reminders", reminder_id, self._marked(row, is_done=is_done))
        try:
            return await self._rows.async_push([record], base=row) == [None]
        except InvalidRowError as err:
            # The clock went back, for example. The other reminders still work.
            _LOGGER.warning("Reminder not changed: %s", err)
            return False

    def _sort(
        self,
        reminders: dict[str, Row],
        moments: dict[str, str],
        departure: str | None,
        now: datetime,
    ) -> tuple[list[str], list[str], list[datetime]]:
        """Return the reminders to send now, those too late, and the next times."""
        zone = dt_util.get_default_time_zone()
        sent, snoozed = self._state["sent"], self._state["snoozed"]
        due: list[str] = []
        late: list[str] = []
        following: list[datetime] = []
        for reminder_id, row in reminders.items():
            moment = moments[reminder_id]
            instant = instant_of(row, departure, zone)
            if snooze := snoozed.get(reminder_id):
                instant = datetime.fromisoformat(snooze["until"])
            elif reminder_id in sent:
                if not is_only_if_missing(reminder_id) or not instant or instant <= now:
                    continue
                # Marked as done by mistake before it rang.
                del sent[reminder_id]
            if instant is None:
                continue
            if instant > now:
                following.append(instant)
                continue
            snoozed.pop(reminder_id, None)
            is_due = now - instant <= MAX_DELAY
            sent[reminder_id] = {"moment": moment, "shown": is_due}
            (due if is_due else late).append(reminder_id)
        return due, late, following

    @callback
    def _plan(self, following: list[datetime]) -> None:
        self._stop_timer()
        if not following or not self._is_ready:
            return

        @callback
        def on_time(_: datetime) -> None:
            self._cancel_timer = None
            self._update_soon()

        self._cancel_timer = async_track_point_in_utc_time(
            self._hass, on_time, min(following)
        )

    # Answers

    async def _async_on_action(self, event: Event) -> None:
        """Do what a button of a notification says."""
        action = event.data.get("action") or event.data.get("actionName")
        if not isinstance(action, str):
            return
        # Set by the phone that sent the answer.
        user = await self._async_user(event.context.user_id)
        if not can_write(self._entry, user, self.access):
            return
        for prefix, answer in (
            (ACTION_DONE, self._async_set_done),
            (ACTION_SNOOZE, self._async_snooze),
        ):
            if action.startswith(prefix + self._mark):
                reminder_id = action.removeprefix(prefix + self._mark)
                row = self._rows.active("reminders").get(reminder_id)
                if row and not row["isDone"]:
                    await answer(reminder_id, row)

    async def _async_set_done(self, reminder_id: str, row: Row) -> None:
        # The change of the row then clears the notification everywhere.
        done = self._marked(row, is_done=True)
        # Otherwise another identifier would be used after a restart.
        await self._file.async_save(self._state)
        await self._rows.async_push([Record("reminders", reminder_id, done)])

    def _marked(self, row: Row, *, is_done: bool) -> Row:
        return {
            **row,
            "isDone": is_done,
            "updatedAt": max(
                int(dt_util.utcnow().timestamp() * 1000), row["updatedAt"] + 1
            ),
            "deviceId": self._state["device_id"],
        }

    async def _async_snooze(self, reminder_id: str, row: Row) -> None:
        async with self._lock:
            moment = _moment_of(row, self._departure())
            until = dt_util.utcnow() + SNOOZE_DELAY
            self._state["snoozed"][reminder_id] = {
                "moment": moment,
                "until": until.isoformat(),
            }
            self._state["sent"][reminder_id] = {"moment": moment, "shown": False}
            await self._file.async_save(self._state)
            await self._async_clear(reminder_id)
        self._update_soon()

    # Notifications

    def _tag(self, reminder_id: str) -> str:
        return f"{DOMAIN}_{self._mark}{reminder_id}"

    async def _async_remind(self, reminder_id: str, row: Row) -> bool:
        """Return whether at least one phone was reached."""
        title, message, done, snooze, channel = await self._async_texts(
            reminder_id, row
        )
        data = {
            "tag": self._tag(reminder_id),
            # Android
            "channel": channel,
            "clickAction": self._url,
            "importance": "high",
            "notification_icon": "mdi:bag-suitcase",
            "priority": "high",
            "ttl": int(MAX_DELAY.total_seconds()),
            # iPhone
            "url": self._url,
            "push": {"interruption-level": "time-sensitive"},
        }
        if self.name:
            data |= {"subject": self.name, "subtitle": self.name}
        actions = [
            {"action": ACTION_DONE + self._mark + reminder_id, "title": done},
            {"action": ACTION_SNOOZE + self._mark + reminder_id, "title": snooze},
        ]
        return await self._async_notify(
            {
                phone.service: {
                    "title": title,
                    "message": message,
                    "data": {**data, "actions": actions} if phone.can_write else data,
                }
                for phone in await self._async_recipients(reminder_id)
            }
        )

    async def _async_recipients(self, reminder_id: str) -> list[Phone]:
        """Return the phones of the chosen users, or all of them.

        Also all of them if the chosen users have no phone, or lost their access:
        a reminder that nobody receives would be worse.
        """
        phones = [phone for phone in await self._async_phones() if phone.can_read]
        links = (link_id.split("_") for link_id in self._rows.active("reminderUsers"))
        chosen = {
            user_id.replace("-", "")
            for owner_id, user_id in links
            if owner_id == reminder_id
        }
        return [phone for phone in phones if phone.user_id in chosen] or phones

    async def _async_clear(self, reminder_id: str) -> None:
        order = {
            "message": "clear_notification",
            "data": {"tag": self._tag(reminder_id)},
        }
        # Also those that lost their access after the reminder.
        await self._async_notify(
            {phone.service: order for phone in await self._async_phones()}
        )

    async def _async_texts(
        self, reminder_id: str, row: Row
    ) -> tuple[str, str, str, str, str]:
        """Return the title, the message, the two buttons and the channel."""
        translations = await async_get_translations(
            self._hass, self._hass.config.language, "common", [DOMAIN]
        )

        def text(key: str, **values: Any) -> str:
            return translations[f"component.{DOMAIN}.common.reminder_{key}"].format(
                **values
            )

        def names_of(names: list[str], limit: int = MAX_NAMED_ITEMS) -> str:
            named = ", ".join(names[:limit])
            if (others := len(names) - limit) > 0:
                return text("and_others", items=named, count=others)
            return named

        buttons = text("done"), text("snooze"), text("channel")
        if is_only_if_missing(reminder_id):
            missing = self._missing(reminder_id)
            message = (
                text("to_pack", items=names_of(missing, MAX_MISSING_ITEMS))
                if missing
                # Just packed, while this was being prepared.
                else text("packed")
            )
            return row["label"] or text("missing"), message, *buttons

        items, to_pack = self._items_of(self._linked_items(reminder_id))
        title = row["label"] or (
            text("take", items=names_of(items)) if items else text("unnamed")
        )
        if to_pack:
            message = text("to_pack", items=names_of(to_pack))
        elif items:
            message = text("packed")
        else:
            message = text("title")
        return title, message, *buttons

    def _linked_items(self, reminder_id: str) -> dict[str, Row]:
        items = self._rows.active("items")
        links = (link_id.split("_") for link_id in self._rows.active("reminderItems"))
        return {
            item_id: items[item_id]
            for owner_id, item_id in links
            if owner_id == reminder_id and item_id in items
        }

    def _missing(self, reminder_id: str) -> list[str]:
        """Return what is still to pack: of its items, or of the whole list."""
        items = self._linked_items(reminder_id) or self._rows.active("items")
        return self._items_of(items)[1]

    def _items_of(self, items: dict[str, Row]) -> tuple[list[str], list[str]]:
        """Return the names of the items, and of those not entirely packed."""
        persons = self._rows.active("persons")
        packed = self._rows.packed_quantities()
        names: list[str] = []
        to_pack: list[str] = []
        for item_id, item in items.items():
            owner = persons.get(item["ownerId"])
            # Two persons can have the same item.
            name = f"{item['name']} ({owner['name']})" if owner else item["name"]
            names.append(name)
            if packed.get(item_id, 0) < item["plannedQuantity"]:
                to_pack.append(name)
        return sorted(names, key=str.casefold), sorted(to_pack, key=str.casefold)

    async def _async_notify(self, messages: dict[str, dict[str, Any]]) -> bool:
        """Send to each action; one that fails does not stop the others."""
        results = await asyncio.gather(
            *(self._async_call(service, data) for service, data in messages.items())
        )
        return any(results)

    async def _async_call(self, service: str, data: dict[str, Any]) -> bool:
        try:
            await self._hass.services.async_call("notify", service, data, blocking=True)
        except HomeAssistantError as err:
            _LOGGER.warning("Reminder not sent with notify.%s: %s", service, err)
            return False
        return True

    async def _async_user(self, user_id: str | None) -> User | None:
        return await self._hass.auth.async_get_user(user_id) if user_id else None

    async def _async_phones(self) -> list[Phone]:
        """Return the chosen phones, or all of them.

        Their notify entities accept neither buttons nor a tag: this uses the
        older actions.
        """
        if MOBILE_APP not in self._hass.config.components:
            return []
        # Not loaded, nor its requirements, without any phone.
        from homeassistant.components.mobile_app.util import (  # noqa: PLC0415
            get_notify_service,
        )

        chosen = self._entry.options.get(CONF_NOTIFY_DEVICES)
        devices = dr.async_get(self._hass)
        phones = []
        for entry in self._hass.config_entries.async_loaded_entries(MOBILE_APP):
            if chosen and not any(
                device.id in chosen
                for device in dr.async_entries_for_config_entry(devices, entry.entry_id)
            ):
                continue
            if service := get_notify_service(self._hass, entry.data["webhook_id"]):
                user = await self._async_user(entry.data.get("user_id"))
                phones.append(
                    Phone(
                        service,
                        user.id if user else "",
                        can_read(self._entry, user, self.access),
                        can_write(self._entry, user, self.access),
                    )
                )
        return phones

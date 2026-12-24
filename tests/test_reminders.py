"""Reminders sent to the phones."""

from datetime import datetime, timedelta
from typing import Any
from unittest.mock import patch
from zoneinfo import ZoneInfo

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockUser,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.suitcase_list.const import (
    CONF_NOTIFY_DEVICES,
    DOMAIN,
    FIRST_LIST,
)
from custom_components.suitcase_list.reminders import (
    ACTION_DONE,
    ACTION_SNOOZE,
    EVENT_ACTION,
    instant_of,
    is_only_if_missing,
)
from custom_components.suitcase_list.schema import check_row
from custom_components.suitcase_list.store import (
    DEFAULT_REMINDER,
    DEFAULT_REMINDER_ROW,
    Record,
    ValiseStore,
)

from .common import item, row, uid

PARIS = ZoneInfo("Europe/Paris")
PUSH = "https://push.example.com/"
REMINDER = uid(5)
MISSING = "10000000-0000-8000-8000-000000000005"
CLEARED = {"clear_notification"}


class Phones:
    """What the phones received, through the real mobile_app integration."""

    def __init__(self, mock: AiohttpClientMocker) -> None:
        """Read the requests of this mock."""
        self._mock = mock

    def take(self) -> list[tuple[str, dict[str, Any]]]:
        """Return the new notifications, with their phone."""
        calls = [(str(c[1]).removeprefix(PUSH), c[2]) for c in self._mock.mock_calls]
        self._mock.mock_calls.clear()
        return sorted(calls, key=lambda call: call[0])

    def titles(self) -> list[tuple[str, str]]:
        """Return the phones and the titles, or the order to clear."""
        return [(phone, c.get("title", c["message"])) for phone, c in self.take()]


@pytest.fixture
async def phones(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    freezer: FrozenDateTimeFactory,
) -> Phones:
    """Two phones, on July 1st at 10:00 in Paris."""
    freezer.move_to("2026-07-01T08:00:00Z")
    await hass.config.async_update(time_zone="Europe/Paris", language="fr")
    for name in ("anna", "ben"):
        aioclient_mock.post(PUSH + name, json={}, status=201)
        MockConfigEntry(
            domain="mobile_app",
            title=name,
            data={
                "app_data": {"push_token": name, "push_url": PUSH + name},
                "app_id": "io.homeassistant.companion.android",
                "app_name": "Home Assistant",
                "app_version": "2026.12.1",
                "device_id": f"id-{name}",
                "device_name": name,
                "manufacturer": "Google",
                "model": "Pixel",
                "os_name": "Android",
                "os_version": "16",
                "supports_encryption": False,
                "user_id": "",
                "webhook_id": f"hook-{name}",
            },
        ).add_to_hass(hass)
    assert await async_setup_component(hass, "mobile_app", {})
    await hass.async_block_till_done()
    return Phones(aioclient_mock)


@pytest.fixture
async def entry(hass: HomeAssistant, phones: Phones) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def reminder(version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return a reminder at 10:30."""
    return row(
        "reminders",
        REMINDER,
        version,
        **{
            "label": "Passeports",
            "scheduledAt": "2026-07-01T10:30",
            "minutesBeforeDeparture": None,
            "isDone": False,
            **values,
        },
    )


def departure(at: str, version: int = 1000) -> dict[str, Any]:
    """Return the departure."""
    return row("departures", "departure", version, leavesAt=at)


async def push(
    hass: HomeAssistant, entry: MockConfigEntry, *rows: dict[str, Any]
) -> None:
    """Send rows as a page does."""
    store: ValiseStore = entry.runtime_data.get(FIRST_LIST).store
    kept = await store.async_push([Record(**r) for r in rows])
    assert kept == [None] * len(rows)
    await hass.async_block_till_done()


async def wait(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, minutes: float
) -> None:
    """Let the time pass."""
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def answer(hass: HomeAssistant, action: str, key: str = "action") -> None:
    """Tap a button."""
    hass.bus.async_fire(EVENT_ACTION, {key: action + REMINDER})
    await hass.async_block_till_done()


async def test_rings_once(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Every phone gets it on time, and not again after a restart."""
    await push(hass, entry, reminder())
    await wait(hass, freezer, 29)
    assert phones.take() == []
    await wait(hass, freezer, 1)
    sent = phones.take()
    assert [phone for phone, _ in sent] == ["anna", "ben"]
    assert sent[0][1]["title"] == "Passeports"
    assert sent[0][1]["message"] == "Rappel de Valises"
    data = sent[0][1]["data"]
    assert data["clickAction"] == data["url"] == "/suitcase-list"
    assert data["actions"] == [
        {"action": ACTION_DONE + REMINDER, "title": "Fait"},
        {"action": ACTION_SNOOZE + REMINDER, "title": "Dans 15 min"},
    ]

    await push(hass, entry, reminder(2000, label="Papiers"))
    assert await hass.config_entries.async_reload(entry.entry_id)
    await wait(hass, freezer, 5)
    assert phones.take() == []


@pytest.mark.parametrize(
    ("language", "message", "snooze"),
    [
        ("pl", "Przypomnienie z Suitcase List", "Za 15 min"),
        ("sv", "Suitcase List reminder", "In 15 min"),
    ],
)
async def test_language(  # noqa: PLR0913, PLR0917
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    language: str,
    message: str,
    snooze: str,
) -> None:
    """It follows the language of the system, or is in English."""
    await hass.config.async_update(language=language)
    await push(hass, entry, reminder())
    await wait(hass, freezer, 30)
    _, sent = phones.take()[0]
    assert sent["message"] == message
    assert sent["data"]["actions"][1]["title"] == snooze


@pytest.mark.parametrize(("late", "expected"), [(59, 2), (61, 0)])
async def test_missed_while_stopped(  # noqa: PLR0913, PLR0917
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    late: int,
    expected: int,
) -> None:
    """It is still sent if it is not too late."""
    await push(hass, entry, reminder())
    assert await hass.config_entries.async_unload(entry.entry_id)
    await wait(hass, freezer, 30 + late)
    assert phones.take() == []
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert len(phones.take()) == expected
    await wait(hass, freezer, 10)
    assert phones.take() == []


@pytest.mark.parametrize("key", ["action", "actionName"])
async def test_done(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    key: str,
) -> None:
    """The row changes for every page, and the other phone is cleared."""
    version = int(datetime.fromisoformat("2026-07-01T08:05Z").timestamp() * 1000)
    await push(hass, entry, reminder(version, scheduledAt="2026-07-01T10:01"))
    await wait(hass, freezer, 1)
    tag = phones.take()[0][1]["data"]["tag"]
    await answer(hass, ACTION_DONE, key)
    data = entry.runtime_data.get(FIRST_LIST).store.active("reminders")[REMINDER]
    assert data["isDone"]
    assert data["updatedAt"] == version + 1
    assert [(c["message"], c["data"]) for _, c in phones.take()] == [
        ("clear_notification", {"tag": tag})
    ] * 2
    await answer(hass, ACTION_DONE, key)
    assert phones.take() == []


async def test_snooze(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """It rings again 15 minutes later, even after a restart, and only once."""
    await push(hass, entry, reminder())
    await wait(hass, freezer, 30)
    phones.take()
    await answer(hass, ACTION_SNOOZE)
    assert phones.titles() == [
        ("anna", "clear_notification"),
        ("ben", "clear_notification"),
    ]
    assert await hass.config_entries.async_reload(entry.entry_id)
    await wait(hass, freezer, 14)
    assert phones.take() == []
    await wait(hass, freezer, 1)
    assert phones.titles() == [("anna", "Passeports"), ("ben", "Passeports")]
    await wait(hass, freezer, 15)
    assert phones.take() == []


async def test_changes_from_a_page(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """A moved or deleted reminder leaves the phones."""
    await push(hass, entry, reminder())
    await push(hass, entry, reminder(2000, scheduledAt="2026-07-01T10:40"))
    await wait(hass, freezer, 30)
    assert phones.take() == []
    await wait(hass, freezer, 10)
    assert len(phones.take()) == 2
    await push(hass, entry, reminder(3000, scheduledAt="2026-07-01T10:50"))
    assert {title for _, title in phones.titles()} == {"clear_notification"}
    await wait(hass, freezer, 10)
    assert len(phones.take()) == 2
    await push(hass, entry, reminder(4000, label="", deletedAt=4000))
    assert {title for _, title in phones.titles()} == {"clear_notification"}


async def test_departure(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Nothing rings without a departure, then it follows it."""
    relative = reminder(scheduledAt=None, minutesBeforeDeparture=60)
    await push(hass, entry, relative)
    await wait(hass, freezer, 1)
    assert phones.take() == []
    await push(hass, entry, departure("2026-07-01T11:30"))
    await push(hass, entry, departure("2026-07-01T11:20", 2000))
    await wait(hass, freezer, 18)
    assert phones.take() == []
    await wait(hass, freezer, 1)
    assert len(phones.take()) == 2


async def test_time_zone(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The clock of the reminder is the one of Home Assistant."""
    await push(hass, entry, reminder())
    await hass.config.async_update(time_zone="Europe/London")
    await hass.async_block_till_done()
    await wait(hass, freezer, 30)
    assert phones.take() == []
    await wait(hass, freezer, 60)
    assert len(phones.take()) == 2


async def test_items(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The items name the reminder, and the message says what is left."""
    links = [
        row("reminderItems", f"{REMINDER}_{uid(number)}") for number in range(10, 15)
    ]
    items = [
        {**item(name=name), "id": uid(number)}
        for number, name in enumerate(["Pull", "{0}", "Livre", "Doudou"], 10)
    ]
    items[0]["data"]["ownerId"] = uid(1)
    packed = row("itemSuitcases", f"{uid(12)}_{uid(1)}", quantity=2)
    partly = row("itemSuitcases", f"{uid(13)}_{uid(1)}", quantity=1)
    person = row("persons", uid(1), name="Léa", colorKey=None)
    await push(hass, entry, person, reminder(label=""), *items, *links, packed, partly)
    await wait(hass, freezer, 30)
    sent = phones.take()[0][1]
    assert sent["title"] == "Prendre : Doudou, Livre, Pull (Léa) et 1 de plus"
    assert sent["message"] == "Reste à ranger : Doudou, Pull (Léa), {0}"


async def test_chosen_phone(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    device_registry: dr.DeviceRegistry,
) -> None:
    """Only the chosen phone gets the reminders."""
    [phone] = [e for e in hass.config_entries.async_entries() if e.title == "ben"]
    [device] = dr.async_entries_for_config_entry(device_registry, phone.entry_id)
    hass.config_entries.async_update_entry(
        entry, options={CONF_NOTIFY_DEVICES: [device.id, "gone"]}
    )
    await push(hass, entry, reminder())
    await wait(hass, freezer, 30)
    assert phones.titles() == [("ben", "Passeports")]


async def test_rights(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """A viewer cannot answer, and nobody else is told."""
    anna = MockUser(name="Anna").add_to_hass(hass)
    ben = MockUser(name="Ben").add_to_hass(hass)
    for phone in hass.config_entries.async_entries("mobile_app"):
        user = anna if phone.title == "anna" else ben
        hass.config_entries.async_update_entry(
            phone, data={**phone.data, "user_id": user.id}
        )

    def choose(**roles: list[str]) -> None:
        hass.config_entries.async_update_entry(
            entry, options={"manage_access": True, **roles}
        )

    async def answer_as(user_id: str | None) -> bool:
        hass.bus.async_fire(
            EVENT_ACTION,
            {"action": ACTION_DONE + REMINDER},
            context=Context(user_id=user_id),
        )
        await hass.async_block_till_done()
        return entry.runtime_data.get(FIRST_LIST).store.active("reminders")[REMINDER][
            "isDone"
        ]

    choose(viewers=[anna.id])
    await push(hass, entry, reminder())
    await wait(hass, freezer, 30)
    [(phone, message)] = phones.take()
    assert phone == "anna"
    assert "actions" not in message["data"]
    for user_id in (anna.id, ben.id, None):
        assert not await answer_as(user_id)

    choose(editors=[ben.id], viewers=[anna.id])
    await push(hass, entry, reminder(2000, scheduledAt="2026-07-01T10:40"))
    phones.take()
    await wait(hass, freezer, 10)
    sent = phones.take()
    assert ["actions" in message["data"] for _, message in sent] == [False, True]
    # Also cleared from a phone that lost its access.
    choose(editors=[ben.id])
    assert await answer_as(ben.id)
    assert phones.titles() == [
        ("anna", "clear_notification"),
        ("ben", "clear_notification"),
    ]


async def test_several_lists(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The same file in two lists: each keeps its own reminder and readers."""
    anna, ben = [
        await hass.auth.async_create_user(name, group_ids=["system-users"])
        for name in ("Anna", "Ben")
    ]
    for phone, user in zip(
        hass.config_entries.async_entries("mobile_app"), (anna, ben), strict=True
    ):
        hass.config_entries.async_update_entry(
            phone, data={**phone.data, "user_id": user.id}
        )
    lists = entry.runtime_data
    ski = await lists.async_create("Ski", anna, is_restricted=True)
    record = Record(**reminder())
    first = lists.get(FIRST_LIST)
    for found in (first, ski):
        await found.store.async_push([record])
    await wait(hass, freezer, 30)
    sent = phones.take()
    assert [phone for phone, _ in sent] == ["anna", "anna", "ben"]
    (message,) = [m for _, m in sent if m["data"].get("subject") == "Ski"]
    assert message["data"]["clickAction"] == f"/suitcase-list?list={ski.id}"
    assert len({m["data"]["tag"] for _, m in sent}) == 2

    done = message["data"]["actions"][0]["action"]

    def is_done(found: Any) -> bool:
        value: bool = found.store.active("reminders")[REMINDER]["isDone"]
        return value

    for user, expected in ((ben, False), (anna, True)):
        hass.bus.async_fire(
            EVENT_ACTION, {"action": done}, context=Context(user_id=user.id)
        )
        await hass.async_block_till_done()
        assert is_done(ski) is expected
        assert not is_done(first)

    # What is still on the phones goes with the list.
    mer = await lists.async_create("Mer", anna, is_restricted=True)
    await mer.store.async_push([Record(**reminder(scheduledAt="2026-07-01T10:40"))])
    await wait(hass, freezer, 10)
    phones.take()
    await lists.async_delete(mer)
    assert {title for _, title in phones.titles()} == {"clear_notification"}


async def test_failures(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """A failing phone does not stop the other; without any, it tries again."""
    calls = []
    fails = {"notify.mobile_app_anna", "notify.mobile_app_ben"}

    async def notify(call: Any) -> None:
        name = f"{call.domain}.{call.service}"
        calls.append(name)
        if name in fails:
            raise ServiceValidationError("offline")

    for name in ("anna", "ben"):
        hass.services.async_register("notify", f"mobile_app_{name}", notify)
    await push(hass, entry, reminder())
    await wait(hass, freezer, 30)
    assert sorted(calls) == sorted(fails)
    calls.clear()
    fails.discard("notify.mobile_app_ben")
    await wait(hass, freezer, 5)
    assert len(calls) == 2
    calls.clear()
    await wait(hass, freezer, 5)
    assert calls == []


async def test_without_phone(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """Nothing breaks without the Companion app."""
    freezer.move_to("2026-07-01T08:00:00Z")
    await hass.config.async_update(time_zone="Europe/Paris")
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await push(hass, entry, reminder())
    await wait(hass, freezer, 31)
    assert not entry.runtime_data.get(FIRST_LIST).store.active("reminders")[REMINDER][
        "isDone"
    ]


@pytest.mark.parametrize(
    ("minutes", "leaves", "expected"),
    [
        # Clocks go forward on March 29th, 2026 at 2:00 in Paris.
        (24 * 60, "2026-03-29T08:00", "2026-03-28T07:00Z"),
        (24 * 60 + 60, "2026-03-30T03:30", "2026-03-29T00:30Z"),
        (7 * 60, "2026-03-29T08:00", "2026-03-28T23:00Z"),
        # 2:30 does not exist: it becomes 3:30.
        (0, "2026-03-29T02:30", "2026-03-29T01:30Z"),
        # 2:30 comes twice on October 25th: the first one.
        (0, "2026-10-25T02:30", "2026-10-25T00:30Z"),
    ],
)
def test_clock_changes(minutes: int, leaves: str, expected: str) -> None:
    """Same instants as in the app."""
    data = reminder(scheduledAt=None, minutesBeforeDeparture=minutes)["data"]
    assert instant_of(data, leaves, PARIS) == datetime.fromisoformat(expected)
    assert instant_of(data, None, PARIS) is None


# Only if something is missing


@pytest.fixture
async def alone(hass: HomeAssistant, entry: MockConfigEntry) -> MockConfigEntry:
    """Delete the default reminder, to look at another one."""
    await push(hass, entry, default(now_ms(), deletedAt=1))
    return entry


def now_ms() -> int:
    """Return the date of the test, as in the rows."""
    return int(dt_util.utcnow().timestamp() * 1000)


def default(version: int, **values: Any) -> dict[str, Any]:
    """Return a change of the default reminder."""
    return row(
        "reminders",
        DEFAULT_REMINDER,
        version,
        **{**DEFAULT_REMINDER_ROW, "updatedAt": version, **values},
    )


def missing(version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return a reminder at 10:30 that only rings if something is missing."""
    return {**reminder(version, **values), "id": MISSING}


def before_departure(version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return the same, 30 minutes before the departure."""
    return missing(
        version, **{"scheduledAt": None, "minutesBeforeDeparture": 30, **values}
    )


def things(count: int) -> list[dict[str, Any]]:
    """Return items of which nothing is packed; two pieces are planned."""
    return [
        {**item(name=f"Objet {number}"), "id": uid(number)}
        for number in range(10, 10 + count)
    ]


def packed(number: int, quantity: int = 2, version: int = 1000) -> dict[str, Any]:
    """Return what is packed of an item."""
    link_id = f"{uid(number)}_{uid(1)}"
    return row("itemSuitcases", link_id, version, quantity=quantity)


def stored(entry: MockConfigEntry, reminder_id: str = MISSING) -> dict[str, Any]:
    """Return the row of a reminder."""
    store: ValiseStore = entry.runtime_data.get(FIRST_LIST).store
    return store.active("reminders")[reminder_id]


def test_mark() -> None:
    """The version of the UUID says it."""
    assert is_only_if_missing(DEFAULT_REMINDER)
    assert is_only_if_missing(MISSING)
    assert not is_only_if_missing(REMINDER)


@pytest.mark.parametrize(
    ("label", "title"),
    [("", "Il reste des affaires à ranger"), ("Coffre", "Coffre")],
)
async def test_missing(  # noqa: PLR0913, PLR0917
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    label: str,
    title: str,
) -> None:
    """It names what is missing in the whole list."""
    await push(hass, alone, *things(11), packed(10), packed(11, 1))
    await push(hass, alone, missing(label=label))
    await wait(hass, freezer, 30)
    sent = phones.take()
    assert [phone for phone, _ in sent] == ["anna", "ben"]
    assert sent[0][1]["title"] == title
    names = ", ".join(f"Objet {number}" for number in range(11, 19))
    assert sent[0][1]["message"] == f"Reste à ranger : {names} et 2 de plus"
    assert sent[0][1]["data"]["actions"][0]["action"] == ACTION_DONE + MISSING
    assert not stored(alone)["isDone"]
    await wait(hass, freezer, 5)
    assert phones.take() == []


@pytest.mark.parametrize("has_items", [True, False])
async def test_nothing_missing(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    *,
    has_items: bool,
) -> None:
    """It is done without a word, and only once."""
    if has_items:
        # A loose item is linked to itself.
        loose = row("itemSuitcases", f"{uid(11)}_{uid(11)}", quantity=2)
        await push(hass, alone, *things(2), packed(10), loose)
    await push(hass, alone, missing(), reminder(scheduledAt="2026-07-01T10:31"))
    await wait(hass, freezer, 30)
    assert phones.take() == []
    data = stored(alone)
    assert data["isDone"]
    assert data["updatedAt"] == now_ms()
    # The others still ring.
    await wait(hass, freezer, 1)
    assert phones.titles() == [("anna", "Passeports"), ("ben", "Passeports")]
    assert await hass.config_entries.async_reload(alone.entry_id)
    await wait(hass, freezer, 5)
    assert phones.take() == []
    assert stored(alone) == data


@pytest.mark.parametrize("is_packed", [True, False])
async def test_linked_items(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    *,
    is_packed: bool,
) -> None:
    """With items of its own, the others do not count."""
    link = row("reminderItems", f"{MISSING}_{uid(10)}")
    await push(hass, alone, *things(2), link, missing())
    await push(hass, alone, packed(10 if is_packed else 11))
    await wait(hass, freezer, 30)
    messages = [message["message"] for _, message in phones.take()]
    assert messages == ([] if is_packed else ["Reste à ranger : Objet 10"] * 2)
    assert stored(alone)["isDone"] is is_packed


async def test_linked_items_deleted(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Once all its items are deleted, it is about the whole list, as in the app."""
    link = row("reminderItems", f"{MISSING}_{uid(10)}")
    gone = {**item(name="", deletedAt=1000), "id": uid(10)}
    await push(hass, alone, gone, things(2)[1], link, missing())
    await wait(hass, freezer, 30)
    messages = [message["message"] for _, message in phones.take()]
    assert messages == ["Reste à ranger : Objet 11"] * 2


@pytest.mark.parametrize("is_packed", [True, False])
async def test_missing_after_snooze(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    *,
    is_packed: bool,
) -> None:
    """It looks again at what is missing."""
    await push(hass, alone, *things(1), missing())
    await wait(hass, freezer, 30)
    assert len(phones.take()) == 2
    hass.bus.async_fire(EVENT_ACTION, {"action": ACTION_SNOOZE + MISSING})
    await hass.async_block_till_done()
    assert {title for _, title in phones.titles()} == CLEARED
    if is_packed:
        await push(hass, alone, packed(10))
    await wait(hass, freezer, 15)
    assert len(phones.take()) == (0 if is_packed else 2)
    assert stored(alone)["isDone"] is is_packed


@pytest.mark.parametrize("is_packed", [True, False])
async def test_missing_while_stopped(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    *,
    is_packed: bool,
) -> None:
    """Too late to ring, it is still done if everything was packed."""
    await push(hass, alone, *things(1), missing())
    if is_packed:
        await push(hass, alone, packed(10))
    assert await hass.config_entries.async_unload(alone.entry_id)
    await wait(hass, freezer, 120)
    assert await hass.config_entries.async_setup(alone.entry_id)
    await hass.async_block_till_done()
    assert phones.take() == []
    assert stored(alone)["isDone"] is is_packed


@pytest.mark.parametrize("restart", [True, False])
@pytest.mark.parametrize("by_user", [True, False])
async def test_next_trip(  # noqa: PLR0913
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    *,
    by_user: bool,
    restart: bool,
) -> None:
    """Once done, it waits for another departure, in the future."""
    await push(hass, alone, before_departure(), departure("2026-07-01T11:00"))
    if by_user:
        await push(hass, alone, before_departure(now_ms(), isDone=True))
    await wait(hass, freezer, 30)
    assert stored(alone)["isDone"]

    async def change(at: str | None) -> bool:
        if restart:
            assert await hass.config_entries.async_reload(alone.entry_id)
            await hass.async_block_till_done()
        await wait(hass, freezer, 1)
        gone = {} if at else {"deletedAt": 1}
        changed = departure(at, now_ms())  # type: ignore[arg-type]
        changed["data"] |= gone
        await push(hass, alone, changed)
        return not stored(alone)["isDone"]

    assert not await change("2026-07-01T11:00")
    assert not await change(None)
    assert not await change("2026-07-01T11:00")
    # Its time would already be over.
    assert not await change("2026-07-01T10:50")
    assert await change("2026-07-01T12:00")
    assert stored(alone)["updatedAt"] == now_ms()
    # Done again, for this one.
    await push(hass, alone, before_departure(now_ms() + 1, isDone=True))
    assert stored(alone)["isDone"]
    assert not await change("2026-07-01T12:00")
    assert await change("2026-07-02T12:00")
    await push(hass, alone, *things(1))
    assert phones.take() == []
    await wait(hass, freezer, 25 * 60 + 30 - (dt_util.utcnow().minute))
    assert len(phones.take()) == 2


async def test_next_trip_of_others(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
) -> None:
    """Neither an ordinary reminder nor one with a date becomes active again."""
    ordinary = reminder(scheduledAt=None, minutesBeforeDeparture=30, isDone=True)
    await push(hass, alone, ordinary, missing(isDone=True))
    await push(hass, alone, departure("2026-07-01T11:00"))
    await push(hass, alone, departure("2026-07-01T12:00", 2000))
    assert stored(alone, REMINDER)["isDone"]
    assert stored(alone)["isDone"]
    # Its moment changed, not the departure.
    await push(hass, alone, before_departure(3000, isDone=True))
    await push(
        hass, alone, before_departure(4000, minutesBeforeDeparture=20, isDone=True)
    )
    assert stored(alone)["isDone"]
    assert phones.take() == []


async def test_done_by_mistake(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Not done any more before its time, it rings."""
    await push(hass, alone, *things(1), departure("2026-07-01T11:00"))
    await push(hass, alone, before_departure(isDone=True))
    await push(hass, alone, before_departure(2000))
    await wait(hass, freezer, 30)
    assert len(phones.take()) == 2


@pytest.mark.parametrize(("done_at", "is_active"), [(2000, True), (4000, False)])
async def test_done_and_departure_together(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    done_at: int,
    *,
    is_active: bool,
) -> None:
    """A phone back online sends both at once: the dates tell which was first."""
    await push(hass, alone, before_departure(), departure("2026-07-01T11:00"))
    await push(
        hass,
        alone,
        before_departure(done_at, isDone=True),
        departure("2026-07-01T12:00", 3000),
    )
    assert stored(alone)["isDone"] is not is_active
    assert phones.take() == []


async def test_changed_meanwhile(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The change of a user is never lost, then the reminder is looked at again."""
    await push(hass, alone, missing())
    store: ValiseStore = alone.runtime_data.get(FIRST_LIST).store
    real = store.async_push
    edits = [missing(2000, label="Coffre")]

    async def slow(records: list[Record], **values: Any) -> Any:
        if edits:
            await real([Record(**edits.pop())])
        return await real(records, **values)

    with patch.object(store, "async_push", slow):
        await wait(hass, freezer, 30)
    assert not edits
    assert stored(alone)["isDone"]
    assert stored(alone)["label"] == "Coffre"
    assert phones.take() == []


async def test_wrong_clock(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """A row from the future cannot be changed: the others still ring."""
    await push(hass, alone, missing(now_ms() + 9 * 60_000), reminder())
    with patch("custom_components.suitcase_list.store.MAX_ADVANCE_MS", -3_600_000):
        await wait(hass, freezer, 30)
    assert not stored(alone)["isDone"]
    assert phones.titles() == [("anna", "Passeports"), ("ben", "Passeports")]


async def test_old_state(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    hass_storage: dict[str, Any],
) -> None:
    """The file of the previous version still says what was sent."""
    await push(hass, alone, before_departure(isDone=True))
    assert await hass.config_entries.async_unload(alone.entry_id)
    hass_storage[f"{DOMAIN}.reminders"]["data"] = {
        "device_id": uid(9),
        "sent": {MISSING: {"moment": "2026-06-01T11:00-30", "shown": False}},
        "snoozed": {},
    }
    assert await hass.config_entries.async_setup(alone.entry_id)
    await push(hass, alone, departure("2026-07-01T11:00"))
    assert not stored(alone)["isDone"]
    assert stored(alone)["deviceId"] == uid(9)
    assert phones.take() == []


async def test_default_reminder(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Every list has it, and it rings 30 minutes before the departure."""
    check_row("reminders", DEFAULT_REMINDER, DEFAULT_REMINDER_ROW)
    user = await hass.auth.async_create_user("Anna", group_ids=["system-users"])
    ski = await entry.runtime_data.async_create("Ski", user, is_restricted=False)
    for found in entry.runtime_data.all():
        rows = found.store.fetch("reminders")["rows"]
        assert rows == {DEFAULT_REMINDER: DEFAULT_REMINDER_ROW}
    assert ski in entry.runtime_data.all()

    await push(hass, entry, *things(1), departure("2026-07-01T11:00"))
    await wait(hass, freezer, 29)
    assert phones.take() == []
    await wait(hass, freezer, 1)
    assert {title for _, title in phones.titles()} == {"Il reste des affaires à ranger"}


async def test_default_reminder_deleted(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Changed or deleted by a user, it stays so after a restart."""

    async def reload() -> dict[str, Any]:
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        store = entry.runtime_data.get(FIRST_LIST).store
        rows: dict[str, Any] = store.fetch("reminders")["rows"]
        return rows

    changed = default(2, minutesBeforeDeparture=60)
    await push(hass, entry, changed)
    assert await reload() == {DEFAULT_REMINDER: changed["data"]}
    deleted = default(3, deletedAt=3)
    await push(hass, entry, deleted)
    assert await reload() == {DEFAULT_REMINDER: deleted["data"]}
    await push(hass, entry, *things(1), departure("2026-07-01T11:00"))
    await wait(hass, freezer, 30)
    assert phones.take() == []


async def test_default_reminder_replaced(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Without "only if missing", the page replaces it: only the new one rings."""
    ordinary = reminder(label="", scheduledAt=None, minutesBeforeDeparture=30)
    await push(hass, entry, default(2, deletedAt=2), ordinary)
    for _ in range(2):
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        store = entry.runtime_data.get(FIRST_LIST).store
        assert store.active("reminders") == {REMINDER: ordinary["data"]}
    await push(hass, entry, departure("2026-07-01T11:00"))
    await wait(hass, freezer, 30)
    sent = phones.take()
    assert [phone for phone, _ in sent] == ["anna", "ben"]
    assert sent[0][1]["data"]["actions"][0]["action"] == ACTION_DONE + REMINDER

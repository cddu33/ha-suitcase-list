"""Reminders that only ring if something is still to pack."""

from typing import Any
from unittest.mock import patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
)

from custom_components.suitcase_list.const import (
    DOMAIN,
    FIRST_LIST,
)
from custom_components.suitcase_list.reminders import (
    ACTION_DONE,
    ACTION_SNOOZE,
    EVENT_ACTION,
    is_only_if_missing,
)
from custom_components.suitcase_list.schema import check_row
from custom_components.suitcase_list.store import (
    DEFAULT_REMINDER,
    DEFAULT_REMINDER_ROW,
    Record,
    ValiseStore,
)

from ..common import departure, item, push, row, suitcase, uid
from ..phones import CLEARED, REMINDER, Phones, reminder, wait

MISSING = "10000000-0000-8000-8000-000000000005"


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
        # A loose item is packed in a suitcase that has its identifier.
        loose = row("itemSuitcases", f"{uid(11)}_{uid(11)}", quantity=2)
        await push(hass, alone, *things(2), packed(10), suitcase(11), loose)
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
    """Once all its items are deleted, it is about the whole list."""
    link = row("reminderItems", f"{MISSING}_{uid(10)}")
    gone = {**item(name="", deletedAt=1000), "id": uid(10)}
    await push(hass, alone, gone, things(2)[1], link, missing())
    await wait(hass, freezer, 30)
    messages = [message["message"] for _, message in phones.take()]
    assert messages == ["Reste à ranger : Objet 11"] * 2


async def test_deleted_suitcase(
    hass: HomeAssistant,
    alone: MockConfigEntry,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """What was packed in a suitcase deleted since is missing."""
    await push(hass, alone, *things(1), packed(10), missing())
    await push(hass, alone, suitcase(version=2000, name="", deletedAt=2000))
    await wait(hass, freezer, 30)
    messages = [message["message"] for _, message in phones.take()]
    assert messages == ["Reste à ranger : Objet 10"] * 2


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

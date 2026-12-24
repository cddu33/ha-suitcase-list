"""Limits of the rows."""

from typing import Any

import pytest

from custom_components.suitcase_list.schema import InvalidRowError, check_row

from .common import item, row, suitcase, uid

REMINDER = {
    "label": "",
    "scheduledAt": "2026-07-01T08:00",
    "minutesBeforeDeparture": None,
    "isDone": False,
}


@pytest.mark.parametrize(
    "record",
    [
        suitcase(),
        suitcase(location="Sous le siège"),
        suitcase(name="", deletedAt=1000),
        suitcase(name="é" * 80),
        item(),
        item(nameIsCustom=False, catalogKey="sweater"),
        row("persons", uid(1), name="A", colorKey=None),
        row("itemSuitcases", f"{uid(1)}_{uid(2)}", quantity=1),
        row("trunkPhotos", uid(1), place="trunk"),
        row("trunkPlacements", uid(1), number=1, x=0, y=0.5, place="car"),
        row("departures", "departure", leavesAt="2026-07-01T08:00"),
        row("departures", "departure", leavesAt=None, deletedAt=1000),
        row("reminders", uid(1), **REMINDER),
        row("reminderItems", f"{uid(1)}_{uid(2)}"),
        row("reminderUsers", f"{uid(1)}_{uid(2)}"),
    ],
)
def test_accepted(record: dict[str, Any]) -> None:
    """Everything that the app can send."""
    check_row(record["collection"], record["id"], record["data"])


@pytest.mark.parametrize(
    "record",
    [
        suitcase(name=""),
        suitcase(name=" Valise"),
        suitcase(name="a" * 81),
        suitcase(name="Valise", deletedAt=1000),
        suitcase(location=""),
        suitcase(unknown=1),
        suitcase(version=999),
        suitcase(deviceId="phone"),
        suitcase(version=True, createdAt=0),
        item(plannedQuantity=0),
        item(plannedQuantity=True),
        item(plannedQuantity=1.5),
        item(ownerId="someone"),
        item(nameIsCustom=False),
        row("suitcases", "1", name="A", location=None),
        row("itemSuitcases", uid(1), quantity=1),
        row("trunkPlacements", uid(1), number=1, x=1.1, y=0, place="trunk"),
        row("trunkPlacements", uid(1), number=1, x=1, y=0, place="roof"),
        row("departures", uid(1), leavesAt="2026-07-01T08:00"),
        row("departures", "departure", leavesAt="2026-02-30T08:00"),
        row("reminders", uid(1), **{**REMINDER, "scheduledAt": None}),
        row("reminders", uid(1), **{**REMINDER, "minutesBeforeDeparture": 5}),
        row("other", uid(1)),
    ],
)
def test_refused(record: dict[str, Any]) -> None:
    """Everything that would block the database of a device."""
    with pytest.raises(InvalidRowError):
        check_row(record["collection"], record["id"], record["data"])

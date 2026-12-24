"""What the page can store: the kinds of rows and their limits.

The app has the same limits in `sync_entities.dart` and in its database: change
both together. A row that breaks one would be refused by every device.
"""

import re
from collections.abc import Callable
from datetime import datetime
from typing import Any, Final

UUID: Final = re.compile(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}")
LOCAL_TIME: Final = re.compile(r"\d{4}-\d\d-\d\dT\d\d:\d\d")

# End of the year 9999, in milliseconds.
MAX_DATE: Final = 253402300799999
MAX_COUNT: Final = 1_000_000_000
MAX_KEY: Final = 64
MAX_MINUTES_BEFORE_DEPARTURE: Final = 30 * 24 * 60
PLACES: Final = ("trunk", "roofBox", "car")

type Row = dict[str, Any]
type Check = Callable[[Any, bool], bool]


class InvalidRowError(ValueError):
    """A row that no device would accept. Never contains what the user typed."""


def _is_int(value: Any, low: int, high: int) -> bool:
    # In Python, True is also an integer.
    return type(value) is int and low <= value <= high


def _is_uuid(value: Any) -> bool:
    return isinstance(value, str) and UUID.fullmatch(value) is not None


def _name(max_length: int = 80, *, empty: bool = False) -> Check:
    """Text typed by the user, erased from the deleted rows."""

    def check(value: Any, deleted: bool) -> bool:
        if not isinstance(value, str):
            return False
        if deleted:
            return value == ""
        if value == "":
            return empty
        return len(value) <= max_length and value == value.strip()

    return check


def _optional_name(value: Any, deleted: bool) -> bool:
    return value is None or (not deleted and _name()(value, False))


def _text(value: Any, _: bool) -> bool:
    return isinstance(value, str) and 1 <= len(value) <= MAX_KEY and "\0" not in value


def _boolean(value: Any, _: bool) -> bool:
    return isinstance(value, bool)


def _reference(value: Any, _: bool) -> bool:
    return value is None or _is_uuid(value)


def _count(low: int = 1, high: int = MAX_COUNT) -> Check:
    return lambda value, _: _is_int(value, low, high)


def _fraction(value: Any, _: bool) -> bool:
    return type(value) in (int, float) and 0 <= value <= 1


def _place(value: Any, _: bool) -> bool:
    return value in PLACES


def _local_time(value: Any, _: bool = False) -> bool:
    if not isinstance(value, str) or not LOCAL_TIME.fullmatch(value):
        return False
    try:
        datetime.fromisoformat(value)
    except ValueError:
        return False
    return True


def _optional(check: Check) -> Check:
    return lambda value, deleted: value is None or check(value, deleted)


def _departure(value: Any, deleted: bool) -> bool:
    return value is None if deleted else _local_time(value)


FIELDS: Final[dict[str, dict[str, Check]]] = {
    "persons": {"name": _name(40), "colorKey": _optional(_text)},
    "suitcases": {"name": _name(), "location": _optional_name},
    "items": {
        "name": _name(),
        "nameIsCustom": _boolean,
        "ownerId": _reference,
        "catalogKey": _optional(_text),
        "categoryKey": _text,
        "plannedQuantity": _count(),
        "plannedSuitcaseId": _reference,
    },
    "itemSuitcases": {"quantity": _count()},
    "trunkPhotos": {"place": _place},
    "trunkPlacements": {
        "number": _count(),
        "x": _fraction,
        "y": _fraction,
        "place": _place,
    },
    "departures": {"leavesAt": _departure},
    "reminders": {
        "label": _name(120, empty=True),
        "scheduledAt": _optional(_local_time),
        "minutesBeforeDeparture": _optional(_count(0, MAX_MINUTES_BEFORE_DEPARTURE)),
        "isDone": _boolean,
    },
    "reminderItems": {},
    # Who is reminded, by identifier of user, written as a UUID; none: everybody.
    # Not in the app nor in its files: these users only exist here.
    "reminderUsers": {},
}

COLLECTIONS: Final = tuple(FIELDS)

_KEY_PARTS: Final = {"itemSuitcases": 2, "reminderItems": 2, "reminderUsers": 2}
_STAMP: Final = {"createdAt", "updatedAt", "deviceId", "deletedAt"}


def _is_id(collection: str, row_id: str) -> bool:
    if collection == "departures":
        return row_id == "departure"
    parts = row_id.split("_")
    return len(parts) == _KEY_PARTS.get(collection, 1) and all(map(_is_uuid, parts))


def check_row(collection: str, row_id: str, data: Row) -> None:
    """Raise InvalidRowError if a device could not store this row."""
    if (fields := FIELDS.get(collection)) is None:
        raise InvalidRowError("unknown collection")
    if not _is_id(collection, row_id):
        raise InvalidRowError(f"{collection}: invalid identifier")
    if data.keys() != fields.keys() | _STAMP:
        raise InvalidRowError(f"{collection}: missing or unknown field")
    created, updated, deleted = (
        data["createdAt"],
        data["updatedAt"],
        data["deletedAt"],
    )
    if (
        not _is_int(updated, 1, MAX_DATE)
        or not _is_int(created, 0, updated)
        or not (deleted is None or _is_int(deleted, 0, updated))
        or not _is_uuid(data["deviceId"])
    ):
        raise InvalidRowError(f"{collection}: invalid version")
    for name, check in fields.items():
        if not check(data[name], deleted is not None):
            raise InvalidRowError(f"{collection}: invalid {name}")
    if collection == "items" and not (data["nameIsCustom"] or data["catalogKey"]):
        raise InvalidRowError("items: a name of the catalog needs its key")
    if collection == "reminders" and (data["scheduledAt"] is None) == (
        data["minutesBeforeDeparture"] is None
    ):
        raise InvalidRowError("reminders: exactly one moment is needed")


def version_of(data: Row) -> tuple[int, str]:
    """Every device compares in the same way, hence keeps the same row."""
    return data["updatedAt"], data["deviceId"]

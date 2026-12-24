"""Rows as the app sends them."""

import time
from typing import Any

DEVICE_A = "00000000-0000-4000-8000-00000000000a"
DEVICE_B = "00000000-0000-4000-8000-00000000000b"


def uid(number: int) -> str:
    """Return a valid identifier."""
    return f"10000000-0000-4000-8000-{number:012d}"


def row(
    collection: str, row_id: str, version: int = 1000, **values: Any
) -> dict[str, Any]:
    """Return a record; by default an active row of device A."""
    return {
        "collection": collection,
        "id": row_id,
        "data": {
            "createdAt": 1000,
            "updatedAt": version,
            "deviceId": DEVICE_A,
            "deletedAt": None,
            **values,
        },
    }


def suitcase(number: int = 1, version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return a suitcase."""
    return row(
        "suitcases",
        uid(number),
        version,
        **{"name": "Valise bleue", "location": None, **values},
    )


def item(**values: Any) -> dict[str, Any]:
    """Return an item."""
    return row(
        "items",
        uid(2),
        **{
            "name": "Pull",
            "nameIsCustom": True,
            "ownerId": None,
            "catalogKey": None,
            "categoryKey": "clothing",
            "plannedQuantity": 2,
            "plannedSuitcaseId": uid(1),
            **values,
        },
    )


def now_ms() -> int:
    """Return the current date, as in the rows."""
    return int(time.time() * 1000)

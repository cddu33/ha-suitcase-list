"""A list in one file, that this page can read again.

The format, `valise-tracker-export` version 1, never changes: older files are kept
for years, and other applications read them.
"""

from base64 import b64encode
from hashlib import sha256
from http import HTTPStatus
from typing import Any, Final

from aiohttp import web
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers.json import json_bytes
from homeassistant.util import dt as dt_util
from homeassistant.util import slugify

from .access import can_read
from .const import DOMAIN, FIRST_LIST
from .photos import check_photo
from .schema import Row
from .store import ValiseStore

FORMAT: Final = "valise-tracker-export"
VERSION: Final = 1

# Of the names of the catalog.
LANGUAGES: Final = ("fr", "en", "de", "es", "it", "nl", "pl", "pt")


@callback
def build_export(
    store: ValiseStore, language: str, photos: dict[str, tuple[Row, bytes]]
) -> dict[str, Any]:
    """Return the content of the file, without the deleted rows.

    A row can refer to another one that was deleted: this never leaves.
    """
    persons = store.active("persons")
    stored = store.active("suitcases")
    items = store.active("items")
    links = {
        tuple(key.split("_")): row for key, row in store.active("itemSuitcases").items()
    }
    departure = store.active("departures").get("departure")
    reminder_items = [key.split("_") for key in store.active("reminderItems")]
    # An item that goes in no suitcase, such as a stroller, has a suitcase with
    # its own identifier, which means nothing outside.
    loose = stored.keys() & items.keys()
    suitcases = {key: row for key, row in stored.items() if key not in loose}
    short_language = language.partition("-")[0]
    return {
        "format": FORMAT,
        "version": VERSION,
        "exportedAt": dt_util.utcnow()
        .isoformat(timespec="milliseconds")
        .replace("+00:00", "Z"),
        "language": short_language if short_language in LANGUAGES else "en",
        "persons": [
            {"id": key, "name": row["name"], "color": row["colorKey"]}
            for key, row in persons.items()
        ],
        "suitcases": [
            {"id": key, "name": row["name"], "location": row["location"]}
            for key, row in suitcases.items()
        ],
        "items": [
            {
                "id": key,
                "name": row["name"],
                "nameIsCustom": row["nameIsCustom"],
                "catalogKey": row["catalogKey"],
                "category": row["categoryKey"],
                "ownerId": _known(row["ownerId"], persons),
                "plannedQuantity": row["plannedQuantity"],
                "plannedSuitcaseId": None
                if key in loose
                else _known(row["plannedSuitcaseId"], suitcases),
                "isLoose": key in loose,
                "loadedQuantity": links[key, key]["quantity"]
                if key in loose and (key, key) in links
                else 0,
            }
            for key, row in items.items()
        ],
        "packed": [
            {"itemId": item, "suitcaseId": suitcase, "quantity": row["quantity"]}
            for (item, suitcase), row in links.items()
            if item in items and suitcase in suitcases
        ],
        "placements": [
            {
                "suitcaseId": _known(key, suitcases),
                "itemId": _known(key, loose),
                "place": row["place"],
                "number": row["number"],
                "x": row["x"],
                "y": row["y"],
            }
            for key, row in store.active("trunkPlacements").items()
            if key in stored
        ],
        "departure": departure["leavesAt"] if departure else None,
        "reminders": [
            {
                "id": key,
                "label": row["label"],
                "scheduledAt": row["scheduledAt"],
                "minutesBeforeDeparture": row["minutesBeforeDeparture"],
                "isDone": row["isDone"],
                "isPersonal": False,
                "itemIds": [
                    item
                    for reminder, item in reminder_items
                    if reminder == key and item in items
                ],
            }
            for key, row in store.active("reminders").items()
        ],
        "photos": [
            _photo(photo_id, row, data) for photo_id, (row, data) in photos.items()
        ],
    }


def _known(key: str | None, rows: dict[str, Row] | set[str]) -> str | None:
    return key if key in rows else None


def _photo(photo_id: str, row: Row, data: bytes) -> dict[str, Any]:
    width, height = check_photo(data)
    return {
        "id": photo_id,
        "place": row["place"],
        "mimeType": "image/jpeg",
        "width": width,
        "height": height,
        "sha256": sha256(data).hexdigest(),
        "data": b64encode(data).decode(),
    }


class ExportView(HomeAssistantView):
    """Download of the file. The page asks for a signed address."""

    url = "/api/suitcase_list/export"
    name = "api:suitcase_list:export"

    async def get(self, request: web.Request) -> web.Response:
        """Give the file."""
        hass = request.app[KEY_HASS]
        entries = hass.config_entries.async_loaded_entries(DOMAIN)
        if not entries:
            return self.json_message(
                "Suitcase List is not loaded", HTTPStatus.SERVICE_UNAVAILABLE
            )
        entry = entries[0]
        found = entry.runtime_data.get(request.query.get("list_id", FIRST_LIST))
        # The same answer for a list that does not exist.
        if not found or not can_read(entry, request[KEY_HASS_USER], found.access):
            raise Unauthorized
        parts = ["suitcase-list", dt_util.now().date().isoformat()]
        if found.name and (short_name := slugify(found.name, separator="-")):
            parts.insert(1, short_name)
        name = f"{'-'.join(parts)}.json"
        photos = await found.store.async_current_photos()
        return web.Response(
            body=json_bytes(build_export(found.store, hass.config.language, photos)),
            content_type="application/json",
            headers={
                "Content-Disposition": f'attachment; filename="{name}"',
                "Cache-Control": "no-store",
            },
        )


@callback
def async_register(hass: HomeAssistant) -> None:
    """Serve the file."""
    hass.http.register_view(ExportView())

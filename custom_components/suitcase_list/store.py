"""The rows shared by all the pages, kept by Home Assistant."""

import asyncio
import logging
import time
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, TypedDict
from uuid import uuid4

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .const import DOMAIN, FIRST_LIST
from .photos import PhotoFolder, check_photo
from .schema import InvalidRowError, Row, check_row, version_of

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1

PHOTOS = "trunkPhotos"

# Beyond this advance, a date comes from a wrong clock, and nobody could replace
# the row. The page corrects its dates after 5 minutes.
MAX_ADVANCE_MS = 10 * 60 * 1000

# Far above any family, but low enough to protect the server.
MAX_ROWS = 20_000

# In every list, once: rings before the departure if something is still to pack.
# Its identifier says "only if missing", see reminders.py.
DEFAULT_REMINDER = "00000000-0000-8000-8000-000000000001"
DEFAULT_REMINDER_ROW: Row = {
    "label": "",
    "scheduledAt": None,
    "minutesBeforeDeparture": 30,
    "isDone": False,
    # The oldest version: any change made by somebody wins.
    "createdAt": 1,
    "updatedAt": 1,
    "deviceId": "00000000-0000-0000-0000-000000000000",
    "deletedAt": None,
}


class StoredRow(TypedDict):
    """A row, and when it was received."""

    at: int
    data: Row


class StoredData(TypedDict):
    """Content of the file."""

    space_id: str
    clock: int
    changes: dict[str, int]
    rows: dict[str, dict[str, StoredRow]]


@dataclass(frozen=True, slots=True)
class Record:
    """A row sent by a page."""

    collection: str
    id: str
    data: Row


def _empty(clock: int = 0) -> StoredData:
    return {"space_id": str(uuid4()), "clock": clock, "changes": {}, "rows": {}}


def _add_default_reminder(data: StoredData) -> bool:
    """Return whether it was missing. Once deleted, it only comes back by a reset."""
    reminders = data["rows"].setdefault("reminders", {})
    if DEFAULT_REMINDER in reminders:
        return False
    at = max(time.time_ns() // 1000, data["clock"] + 1)
    reminders[DEFAULT_REMINDER] = {"at": at, "data": dict(DEFAULT_REMINDER_ROW)}
    data["clock"] = at
    data["changes"]["reminders"] = data["changes"].get("reminders", 0) + 1
    return True


class ValiseStore:
    """Compares the versions, and tells the pages what changed."""

    def __init__(self, hass: HomeAssistant, list_id: str = FIRST_LIST) -> None:
        """Prepare the file; nothing is read before async_load."""
        self._hass = hass
        self._photos = PhotoFolder(hass, list_id)
        self._store: Store[StoredData] = Store(
            hass,
            STORAGE_VERSION,
            DOMAIN if list_id == FIRST_LIST else f"{DOMAIN}.list_{list_id}",
            private=True,
            atomic_writes=True,
        )
        self._data = _empty()
        self._listeners: set[Callable[[], None]] = set()
        self._lock = asyncio.Lock()
        self._is_removed = False
        # Another one after each start: the file may have been restored from a
        # backup, and the pages must then forget what they know.
        self.instance_id = str(uuid4())

    async def async_load(self) -> None:
        """Read the file, or create it."""
        if (data := await self._store.async_load()) is not None:
            # Where 0.4.0 to 0.5.3 kept the photos: the image library.
            data.pop("images", None)  # type: ignore[typeddict-item]
            self._data = data
        # A new list has none either: this also creates its file.
        if _add_default_reminder(self._data):
            await self._store.async_save(self._data)
        await self._async_tidy_photos()

    async def async_reset(self) -> None:
        """Forget all the rows and photos, as in a new list.

        The other identifier of the data makes the pages read everything again, and
        drop the changes that they had not sent yet.
        """
        async with self._lock:
            if self._is_removed:
                raise InvalidRowError("deleted list")
            data = _empty(self._data["clock"])
            _add_default_reminder(data)
            await self._store.async_save(data)
            self._data = data
            self.async_notify()
            await self._hass.async_add_executor_job(self._photos.remove)

    async def async_remove(self) -> None:
        """Delete the file. A change still on its way cannot bring it back."""
        async with self._lock:
            self._is_removed = True
            await self._store.async_remove()
            await self._hass.async_add_executor_job(self._photos.remove)

    @callback
    def info(self) -> dict[str, Any]:
        """Return what a page needs to know whether anything changed."""
        return {
            "space_id": self._data["space_id"],
            "instance_id": self.instance_id,
            "server_time": time.time_ns() // 1000,
            "changes": dict(self._data["changes"]),
        }

    @callback
    def fetch(self, collection: str, after: int | None = None) -> dict[str, Any]:
        """Return the rows received after a date, in microseconds."""
        found = [
            (row_id, row)
            for row_id, row in self._data["rows"].get(collection, {}).items()
            if after is None or row["at"] > after
        ]
        return {
            "rows": {row_id: row["data"] for row_id, row in found},
            "latest": max((row["at"] for _, row in found), default=None),
        }

    @callback
    def active(self, collection: str) -> dict[str, Row]:
        """Return the rows that are not deleted, by identifier."""
        return {
            row_id: row["data"]
            for row_id, row in self._data["rows"].get(collection, {}).items()
            if row["data"]["deletedAt"] is None
        }

    @callback
    def packed_quantities(self) -> dict[str, int]:
        """Return how many pieces of each item are in a suitcase."""
        # An item without a suitcase has a row among them, with its identifier.
        suitcases = self.active("suitcases")
        packed: dict[str, int] = {}
        for link_id, link in self.active("itemSuitcases").items():
            item_id, suitcase_id = link_id.split("_")
            # Deleted on a device while another one was packing it.
            if suitcase_id in suitcases:
                packed[item_id] = packed.get(item_id, 0) + link["quantity"]
        return packed

    async def async_push(
        self, records: list[Record], *, base: Row | None = None
    ) -> list[Row | None]:
        """Write the records that are newer than the known rows, all or none.

        Return, in the same order, the version kept instead of each record, or
        None if it was written. Raise InvalidRowError if one cannot be accepted.
        With a base, the row from which the records were made, any change made
        to it since then is kept, even an older one.
        """
        async with self._lock:
            if self._is_removed:
                raise InvalidRowError("deleted list")
            latest = time.time() * 1000 + MAX_ADVANCE_MS
            for record in records:
                check_row(record.collection, record.id, record.data)
                if record.data["updatedAt"] > latest:
                    raise InvalidRowError(f"{record.collection}: date in the future")
            rows = self._data["rows"]
            new = {
                (r.collection, r.id)
                for r in records
                if r.id not in rows.get(r.collection, {})
            }
            if len(new) + sum(map(len, rows.values())) > MAX_ROWS:
                raise InvalidRowError("too many rows")

            kept: list[Row | None] = []
            touched: set[str] = set()
            # Always increasing, even if the clock of the server goes back.
            at = max(time.time_ns() // 1000, self._data["clock"] + 1)
            for record in records:
                collection = rows.setdefault(record.collection, {})
                known = collection.get(record.id)
                if known and (
                    version_of(known["data"]) >= version_of(record.data)
                    or (base is not None and known["data"] is not base)
                ):
                    kept.append(known["data"])
                    continue
                collection[record.id] = {"at": at, "data": record.data}
                touched.add(record.collection)
                kept.append(None)
            if touched:
                self._data["clock"] = at
                changes = self._data["changes"]
                for name in touched:
                    changes[name] = changes.get(name, 0) + 1
                # Before the answer: the page then forgets its own copy.
                await self._store.async_save(self._data)
                self.async_notify()
                if PHOTOS in touched:
                    await self._async_tidy_photos()
            return kept

    # Photos

    async def _async_tidy_photos(self) -> None:
        """Delete the files of the photos that nobody can see any more."""
        rows = {
            photo_id: row["data"]["deletedAt"] is None
            for photo_id, row in self._data["rows"].get(PHOTOS, {}).items()
        }
        try:
            await self._hass.async_add_executor_job(self._photos.tidy, rows)
        except OSError as err:
            # The lists still work, and the next change tries again.
            _LOGGER.warning("Old photos could not be deleted: %s", err.strerror)

    async def async_put_photo(self, photo_id: str, data: bytes) -> None:
        """Keep the image of a photo, which its row then announces."""
        async with self._lock:
            row = self._data["rows"].get(PHOTOS, {}).get(photo_id)
            if self._is_removed or (row and row["data"]["deletedAt"] is not None):
                raise InvalidRowError("deleted photo")
            check_photo(data)
            await self._async_tidy_photos()
            await self._hass.async_add_executor_job(self._photos.write, photo_id, data)

    async def async_photo(self, photo_id: str) -> bytes | None:
        """Return the image of an active photo, or None if it is not here."""
        if photo_id not in self.active(PHOTOS):
            return None
        return await self._hass.async_add_executor_job(self._photos.read, photo_id)

    async def async_current_photos(self) -> dict[str, tuple[Row, bytes]]:
        """Return the photo that the pages show for each place, by identifier."""
        rows = sorted(
            self.active(PHOTOS).items(),
            key=lambda item: (item[1]["createdAt"], item[0]),
        )
        latest = {row["place"]: (photo_id, row) for photo_id, row in rows}
        return {
            photo_id: (row, data)
            for photo_id, row in latest.values()
            if (data := await self.async_photo(photo_id)) is not None
        }

    @callback
    def async_notify(self) -> None:
        """Tell the listeners that something changed: a row or an option."""
        for listener in list(self._listeners):
            listener()

    @callback
    def async_listen(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Call the listener after each change, until the result is called."""
        self._listeners.add(listener)
        return lambda: self._listeners.discard(listener)

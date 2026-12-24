"""The rows shared by all the pages, kept by Home Assistant."""

import asyncio
import logging
import time
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, NotRequired, TypedDict
from uuid import uuid4

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store
from homeassistant.helpers.translation import async_get_translations

from .const import DOMAIN, FIRST_LIST
from .library import LibraryError, PhotoLibrary, digest_of
from .photos import PhotoFolder, check_photo
from .schema import InvalidRowError, Row, check_row, version_of

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1

PHOTOS = "trunkPhotos"

# Name of each place in the translations.
PLACE_TEXTS = {
    "trunk": "photo_trunk",
    "roofBox": "photo_roof_box",
    "car": "photo_car",
}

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


class StoredImage(TypedDict):
    """A photo in the library of Home Assistant."""

    # None: about to be added. A sudden stop can then leave an image that nobody
    # knows, found again by the rest.
    id: str | None
    digest: str
    size: int
    at: float


class StoredData(TypedDict):
    """Content of the file."""

    space_id: str
    clock: int
    changes: dict[str, int]
    rows: dict[str, dict[str, StoredRow]]
    # By identifier of photo. The previous versions did not have it.
    images: NotRequired[dict[str, StoredImage]]


@dataclass(frozen=True, slots=True)
class Record:
    """A row sent by a page."""

    collection: str
    id: str
    data: Row


class ValiseStore:
    """Compares the versions, and tells the pages what changed."""

    def __init__(
        self,
        hass: HomeAssistant,
        list_id: str = FIRST_LIST,
        *,
        name: str | None = None,
        is_restricted: bool = False,
    ) -> None:
        """Prepare the file; nothing is read before async_load."""
        self._hass = hass
        # Shown in the library, with the photos of a list that is not restricted.
        self.name = name
        self._is_restricted = is_restricted
        self._library = PhotoLibrary(hass)
        self._photos = PhotoFolder(hass, list_id)
        self._store: Store[StoredData] = Store(
            hass,
            STORAGE_VERSION,
            DOMAIN if list_id == FIRST_LIST else f"{DOMAIN}.list_{list_id}",
            private=True,
            atomic_writes=True,
        )
        self._data: StoredData = {
            "space_id": str(uuid4()),
            "clock": 0,
            "changes": {},
            "rows": {},
        }
        self._listeners: set[Callable[[], None]] = set()
        self._lock = asyncio.Lock()
        self._is_loaded = False
        self._is_removed = False
        # Another one after each start: the file may have been restored from a
        # backup, and the pages must then forget what they know.
        self.instance_id = str(uuid4())

    async def async_load(self) -> None:
        """Read the file, or create it."""
        if (data := await self._store.async_load()) is not None:
            self._data = data
        # A new list has none either: this also creates its file.
        if self._add_default_reminder():
            await self._store.async_save(self._data)
        self._is_loaded = True
        await self._async_settle_photos()

    @callback
    def _add_default_reminder(self) -> bool:
        """Return whether it was missing. Once deleted, it never comes back."""
        reminders = self._data["rows"].setdefault("reminders", {})
        if DEFAULT_REMINDER in reminders:
            return False
        at = max(time.time_ns() // 1000, self._data["clock"] + 1)
        reminders[DEFAULT_REMINDER] = {"at": at, "data": dict(DEFAULT_REMINDER_ROW)}
        self._data["clock"] = at
        changes = self._data["changes"]
        changes["reminders"] = changes.get("reminders", 0) + 1
        return True

    async def async_remove(self) -> bool:
        """Delete the file. A change still on its way cannot bring it back.

        Return False if photos are still in the library: only the file knows
        which ones, so it stays until the next try.
        """
        async with self._lock:
            self._is_removed = True
            if not self._is_loaded and (data := await self._store.async_load()):
                self._data = data
            is_done = await self._async_settle_library({})
            await self._hass.async_add_executor_job(self._photos.remove)
            if is_done:
                await self._store.async_remove()
            return is_done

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
                # Also when the library failed to give back a private photo.
                if PHOTOS in touched or (self._is_restricted and self._images):
                    await self._async_settle_photos()
            return kept

    # Photos

    @property
    def _images(self) -> dict[str, StoredImage]:
        return self._data.get("images", {})

    async def _async_remember_image(
        self, photo_id: str, image: StoredImage | None
    ) -> None:
        images = self._data.setdefault("images", {})
        if image is None:
            images.pop(photo_id, None)
        else:
            images[photo_id] = image
        await self._store.async_save(self._data)

    async def async_set_restricted(self, is_restricted: bool) -> None:
        """Move the photos to where only the right users can see them."""
        async with self._lock:
            if self._is_removed or is_restricted is self._is_restricted:
                return
            self._is_restricted = is_restricted
            await self._async_settle_photos()

    async def _async_settle_photos(self) -> None:
        """Delete the old photos, and put the others where they must be.

        Each step can be interrupted: this starts again from what it finds.
        """
        rows = {
            photo_id: row["data"]["deletedAt"] is None
            for photo_id, row in self._data["rows"].get(PHOTOS, {}).items()
        }
        await self._async_settle_library(rows)
        try:
            await self._hass.async_add_executor_job(self._photos.tidy, rows)
        except OSError as err:
            # The lists still work, and the next change tries again.
            _LOGGER.warning("Old photos could not be deleted: %s", err.strerror)
        if not self._is_restricted:
            await self._async_fill_library(rows)

    async def _async_settle_library(self, rows: dict[str, bool]) -> bool:
        """Take out of the library what must not be there; return if it worked."""
        is_done = True
        for photo_id, image in list(self._images.items()):
            is_active = rows.get(photo_id, False)
            try:
                if not is_active or self._is_restricted or image["id"] is None:
                    await self._async_take_back(photo_id, image, to_keep=is_active)
                elif not await self._library.async_has(image["id"]):
                    # Somebody deleted it from the library, or a sudden stop came
                    # before the library wrote that it was gone.
                    await self._library.async_remove(image["id"])
                    await self._async_remember_image(photo_id, None)
            except (LibraryError, OSError) as err:
                # The others must still go.
                is_done = False
                _LOGGER.warning(
                    "A photo could not be removed from the image library: %s",
                    err if isinstance(err, LibraryError) else err.strerror,
                )
        return is_done

    async def _async_take_back(
        self, photo_id: str, image: StoredImage, *, to_keep: bool
    ) -> None:
        """Remove a photo from the library, once it is in the private folder."""
        run = self._hass.async_add_executor_job
        if image["id"] is not None:
            found = [image["id"]]
        else:
            found = await self._library.async_find(
                image["digest"], image["size"], image["at"]
            )
        # The private copy is the most recent one, if there are two.
        if to_keep and await run(self._photos.read, photo_id) is None:
            for image_id in found:
                if (data := await self._library.async_read(image_id)) is not None:
                    await run(self._photos.write, photo_id, data, {photo_id})
                    break
        for image_id in found:
            await self._library.async_remove(image_id)
        await self._async_remember_image(photo_id, None)

    async def _async_fill_library(self, rows: dict[str, bool]) -> None:
        """Move the announced photos to the library."""
        run = self._hass.async_add_executor_job
        try:
            for photo_id in sorted(await run(self._photos.photo_ids)):
                if not rows.get(photo_id):
                    continue
                if known := self._images.get(photo_id):
                    # Sent again, or interrupted before the end of a move.
                    await self._async_take_back(photo_id, known, to_keep=True)
                if (data := await run(self._photos.read, photo_id)) is None:
                    continue
                image: StoredImage = {
                    "id": None,
                    "digest": digest_of(data),
                    "size": len(data),
                    "at": time.time(),
                }
                name = await self._async_image_name(photo_id)
                await self._async_remember_image(photo_id, image)
                image_id = await self._library.async_add(name, data)
                await self._async_remember_image(photo_id, {**image, "id": image_id})
                await run(self._photos.delete, photo_id)
        except (LibraryError, OSError) as err:
            # They are still in the private folder, where the pages find them.
            _LOGGER.warning(
                "The photos could not be added to the image library: %s",
                err if isinstance(err, LibraryError) else err.strerror,
            )

    async def _async_image_name(self, photo_id: str) -> str:
        """Return what the library shows, in the language of Home Assistant."""
        texts = await async_get_translations(
            self._hass, self._hass.config.language, "common", [DOMAIN]
        )
        prefix = f"component.{DOMAIN}.common"
        place = self._data["rows"][PHOTOS][photo_id]["data"]["place"]
        name = self.name or texts[f"{prefix}.sidebar_title"]
        return f"{name} - {texts[f'{prefix}.{PLACE_TEXTS[place]}']}.jpg"

    async def async_put_photo(self, photo_id: str, data: bytes) -> None:
        """Keep the image of a photo, which its row then announces.

        In the private folder first, even if it then goes to the library: nobody
        sees there a photo that was never announced.
        """
        async with self._lock:
            row = self._data["rows"].get(PHOTOS, {}).get(photo_id)
            if self._is_removed or (row and row["data"]["deletedAt"] is not None):
                raise InvalidRowError("deleted photo")
            check_photo(data)
            await self._async_settle_photos()
            await self._hass.async_add_executor_job(
                self._photos.write, photo_id, data, set(self._images)
            )
            if row:
                await self._async_settle_photos()

    async def async_photo(self, photo_id: str) -> bytes | None:
        """Return the image of an active photo, or None if it is not here."""
        # Never in the middle of a move.
        async with self._lock:
            if photo_id not in self.active(PHOTOS):
                return None
            data = await self._hass.async_add_executor_job(self._photos.read, photo_id)
            image = self._images.get(photo_id)
            if data is not None or image is None or image["id"] is None:
                return data
            try:
                return await self._library.async_read(image["id"])
            except LibraryError as err:
                _LOGGER.warning("A photo could not be read: %s", err)
                return None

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

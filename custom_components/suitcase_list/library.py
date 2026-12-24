"""The photos kept in the image library of Home Assistant.

They appear in Media > Image upload, for every user, and their address needs no
login: only the photos of the lists that everybody can open go there.
"""

import os
import shutil
from collections.abc import Callable
from contextlib import suppress
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from typing import Final

from aiohttp.web_request import FileField
from homeassistant.components.image_upload import ImageStorageCollection
from homeassistant.core import HomeAssistant
from multidict import CIMultiDict, CIMultiDictProxy

LIBRARY: Final = "image_upload"

# Between the clock and the dates of the files.
MAX_DIFFERENCE: Final = 10


class LibraryError(Exception):
    """The library did not do it. The message has no content of the list."""


class PhotoLibrary:
    """Adds, reads and removes our images. The others are never touched."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Use the library of this server, once it is asked for something."""
        self._hass = hass

    @property
    def _collection(self) -> ImageStorageCollection:
        collection: ImageStorageCollection = self._hass.data[LIBRARY]
        return collection

    async def _async_run[T](self, job: Callable[[Path], T]) -> T:
        """Work on the files, outside the event loop."""
        return await self._hass.async_add_executor_job(job, self._collection.image_dir)

    async def _async_save(self) -> None:
        """Write the list of images now: the library waits for some seconds.

        After a sudden stop, it would forget the new images and show again those
        that were deleted.
        """
        library = self._collection
        # Its own function: we must never write a format that it cannot read.
        await library.store.async_save(library._data_to_save())

    async def async_add(self, name: str, data: bytes) -> str:
        """Add an image and return its identifier."""
        try:
            item = await self._collection.async_create_item(
                {
                    "file": FileField(
                        name="file",
                        filename=name,
                        file=BytesIO(data),  # type: ignore[arg-type]
                        content_type="image/jpeg",
                        headers=CIMultiDictProxy(CIMultiDict()),
                    )
                }
            )
            image_id: str = item["id"]
            await self._async_run(lambda folder: _sync(folder / image_id / "original"))
            await self._async_save()
        # Pillow and the library raise many kinds of errors.
        except Exception as err:
            raise LibraryError(type(err).__name__) from err
        return image_id

    async def async_read(self, image_id: str) -> bytes | None:
        """Return an image, or None if somebody deleted it from the library.

        From its file: it is still there if the library lost its own list.
        """

        def read(folder: Path) -> bytes | None:
            try:
                return (folder / image_id / "original").read_bytes()
            except FileNotFoundError:
                return None

        try:
            return await self._async_run(read)
        except Exception as err:
            raise LibraryError(type(err).__name__) from err

    async def async_has(self, image_id: str) -> bool:
        """Return whether nobody deleted this image."""
        try:
            return await self._async_run(
                lambda folder: (folder / image_id / "original").is_file()
            )
        except Exception as err:
            raise LibraryError(type(err).__name__) from err

    async def async_remove(self, image_id: str) -> None:
        """Delete an image, even if a part of it is already gone."""

        def remove(folder: Path) -> None:
            with suppress(FileNotFoundError):
                shutil.rmtree(folder / image_id)

        try:
            if image_id in self._collection.data:
                # The library forgets it first, then deletes the files; if this
                # fails, they are tried again below.
                with suppress(OSError):
                    await self._collection.async_delete_item(image_id)
                await self._async_save()
            await self._async_run(remove)
        except Exception as err:
            raise LibraryError(type(err).__name__) from err

    async def async_find(self, digest: str, size: int, since: float) -> list[str]:
        """Return the images with this content, added after a date."""

        def find(folder: Path) -> list[str]:
            found = []
            for path in folder.glob("*/original"):
                info = path.stat()
                if (
                    info.st_size == size
                    and info.st_mtime >= since - MAX_DIFFERENCE
                    and digest_of(path.read_bytes()) == digest
                ):
                    found.append(path.parent.name)
            return found

        try:
            return await self._async_run(find)
        except Exception as err:
            raise LibraryError(type(err).__name__) from err


def digest_of(data: bytes) -> str:
    """Return what recognizes an image."""
    return sha256(data).hexdigest()


def _sync(path: Path) -> None:
    """Wait until the file is really on the disk: our own copy is then deleted."""
    with path.open("rb") as file:
        os.fsync(file.fileno())


__all__ = ["LibraryError", "PhotoLibrary", "digest_of"]

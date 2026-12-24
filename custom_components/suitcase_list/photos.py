"""The photos of a list, in a private folder of the configuration.

Those of a restricted list stay here. The others only wait here for their row,
then go to the library: see `library.py`.

Never in `www/`, which anybody can read. The backups of Home Assistant contain
this folder.
"""

import os
import shutil
import time
from collections.abc import Collection, Mapping
from pathlib import Path
from typing import Final

from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .schema import UUID, InvalidRowError

# Same limits as `TrunkPhotoProfile.shared` in the app.
MAX_BYTES: Final = 900 * 1024
MAX_SIDE: Final = 2048

# One for each place, and what is about to be replaced.
MAX_PHOTOS: Final = 20

# A page sends the photo just before its row, unless it is interrupted.
MAX_WAIT: Final = 24 * 60 * 60

_START: Final = b"\xff\xd8"
_MARKER: Final = 0xFF
_END: Final = 0xD9
_RESTARTS: Final = range(0xD0, 0xD8)
_WITH_LENGTH: Final = frozenset(range(0xC0, 0xFF)) - {*_RESTARTS, 0xD8, _END}
_METADATA: Final = frozenset({*range(0xE0, 0xF0), 0xFE})
_PIXELS: Final = 0xDA
_SIZES: Final = frozenset(range(0xC0, 0xD0)) - {0xC4, 0xC8, 0xCC}
# The color profile and the encoding of the colors: the rest could tell where the
# photo was taken.
_ALLOWED: Final = {0xE0: b"JFIF\0", 0xE2: b"ICC_PROFILE\0", 0xEE: b"Adobe"}


def check_photo(data: bytes) -> tuple[int, int]:
    """Return the size of a JPEG, or raise InvalidRowError.

    The page already removed the metadata: they are refused here.
    """
    if len(data) > MAX_BYTES:
        raise InvalidRowError("photo: too large")
    if not data.startswith(_START):
        raise InvalidRowError("photo: not a JPEG")
    size: tuple[int, int] | None = None
    has_pixels = False
    position = 2
    while position + 2 <= len(data):
        if data[position] != _MARKER:
            break
        marker = data[position + 1]
        if marker == _END:
            if size is None or not has_pixels or position + 2 != len(data):
                break
            return size
        end = position + 2 + int.from_bytes(data[position + 2 : position + 4])
        if marker not in _WITH_LENGTH or end < position + 4:
            break
        if marker in _METADATA:
            signature = _ALLOWED.get(marker)
            if signature is None or not data.startswith(signature, position + 4):
                raise InvalidRowError("photo: metadata")
        elif marker in _SIZES:
            height = int.from_bytes(data[position + 5 : position + 7])
            width = int.from_bytes(data[position + 7 : position + 9])
            if not (0 < width <= MAX_SIDE and 0 < height <= MAX_SIDE):
                raise InvalidRowError("photo: wrong size")
            size = width, height
        elif marker == _PIXELS:
            has_pixels = True
            end = _end_of_pixels(data, end)
        position = end
    raise InvalidRowError("photo: damaged")


def _end_of_pixels(data: bytes, start: int) -> int:
    """Return the first marker: 00 and D0 to D7 belong to the pixels."""
    while (found := data.find(b"\xff", start)) >= 0 and found + 1 < len(data):
        follower = data[found + 1]
        if follower and follower not in _RESTARTS:
            return found
        start = found + 2
    return len(data)


class PhotoFolder:
    """The files of a list. To call outside the event loop."""

    def __init__(self, hass: HomeAssistant, list_id: str) -> None:
        """Remember where; nothing is created before the first photo."""
        self._folder = Path(hass.config.path(DOMAIN, list_id))

    def _path(self, photo_id: str) -> Path:
        # Never a path chosen by a page.
        if UUID.fullmatch(photo_id) is None:
            raise InvalidRowError("photo: invalid identifier")
        return self._folder / f"{photo_id}.jpg"

    def read(self, photo_id: str) -> bytes | None:
        """Return a photo, or None if it is not here."""
        try:
            return self._path(photo_id).read_bytes()
        except FileNotFoundError:
            return None

    def write(
        self, photo_id: str, data: bytes, elsewhere: Collection[str] = ()
    ) -> None:
        """Keep a photo, whole or not at all.

        The photos that are elsewhere count in the limit too.
        """
        path = self._path(photo_id)
        known = {*self.photo_ids(), *elsewhere}
        if photo_id not in known and len(known) >= MAX_PHOTOS:
            raise InvalidRowError("photo: too many")
        self._folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        temporary = path.with_suffix(".tmp")
        try:
            with os.fdopen(
                os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "wb"
            ) as file:
                file.write(data)
                file.flush()
                os.fsync(file.fileno())
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)

    def _files(self) -> list[Path]:
        return list(self._folder.glob("*.jpg"))

    def photo_ids(self) -> set[str]:
        """Return the photos that are here."""
        return {path.stem for path in self._files()}

    def delete(self, photo_id: str) -> None:
        """Delete a photo, if it is here."""
        self._path(photo_id).unlink(missing_ok=True)

    def tidy(self, rows: Mapping[str, bool]) -> None:
        """Delete the photos whose row is deleted, or never came.

        The rows are given by identifier, with whether they are active.
        """
        oldest = time.time() - MAX_WAIT
        for path in self._files():
            is_active = rows.get(path.stem)
            if is_active is False or (
                is_active is None and path.stat().st_mtime < oldest
            ):
                path.unlink(missing_ok=True)

    def remove(self) -> None:
        """Delete everything."""
        shutil.rmtree(self._folder, ignore_errors=True)

"""The photos of the trunk: who sees them, and when they disappear."""

import base64
import os
import stat
import time
from pathlib import Path
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.suitcase_list.const import DOMAIN, FIRST_LIST
from custom_components.suitcase_list.photos import (
    MAX_BYTES,
    MAX_PHOTOS,
    MAX_WAIT,
    PhotoFolder,
    check_photo,
)
from custom_components.suitcase_list.schema import InvalidRowError

from .common import row, suitcase, uid
from .pages import NO_ACCESS, Page, restrict


def segment(marker: int, content: bytes) -> bytes:
    """Return a part of a JPEG."""
    return bytes([0xFF, marker]) + (len(content) + 2).to_bytes(2) + content


def jpeg(
    width: int = 40, height: int = 30, before: bytes = b"", pixels: bytes = b"\x12"
) -> bytes:
    """Return a file with the structure of a photo."""
    size = height.to_bytes(2) + width.to_bytes(2)
    return (
        b"\xff\xd8"
        + segment(0xE0, b"JFIF\0" + bytes(9))
        + before
        + segment(0xDB, bytes(65))
        + segment(0xC0, b"\x08" + size + b"\x01\x01\x11\x00")
        + segment(0xDA, b"\x01\x01\x00\x00\x3f\x00")
        + pixels
        + b"\xff\x00\xff\xd3\x07"
        + b"\xff\xd9"
    )


def photo_row(number: int, version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return the row that announces a photo."""
    return row("trunkPhotos", uid(number), version, **{"place": "trunk", **values})


async def put(page: Page, number: int, data: bytes, **values: Any) -> None:
    """Send an image."""
    await page.call("put_photo", photo_id=uid(number), data=encoded(data), **values)


def encoded(data: bytes) -> str:
    """Return the text sent by a page."""
    return base64.b64encode(data).decode()


async def get(page: Page, number: int, **values: Any) -> bytes | None:
    """Ask for an image."""
    data = (await page.call("get_photo", photo_id=uid(number), **values))["data"]
    return None if data is None else base64.b64decode(data)


def private(hass: HomeAssistant, list_id: str = FIRST_LIST) -> set[str]:
    """Return the photos of the private folder."""
    return {path.stem for path in folder(hass, list_id).glob("*")}


def folder(hass: HomeAssistant, list_id: str = FIRST_LIST) -> Path:
    """Return the folder of a list."""
    return Path(hass.config.path(DOMAIN, list_id))


@pytest.fixture(autouse=True)
def _private_folder(hass: HomeAssistant, tmp_path: Path) -> None:
    """Leave nothing in the folder shared by all the tests."""
    hass.config.config_dir = str(tmp_path)


def test_check() -> None:
    """Only a clean photo of a known size is accepted."""
    assert check_photo(jpeg()) == (40, 30)
    assert check_photo(jpeg(before=segment(0xE2, b"ICC_PROFILE\0" + b"x"))) == (40, 30)
    good = jpeg()
    for bad in (
        b"",
        b"\x89PNG",
        good[:-2],
        good + b"more",
        good[:30],
        jpeg(width=0),
        jpeg(width=2049),
        jpeg(before=segment(0xE1, b"Exif\0\0GPS")),
        jpeg(before=segment(0xFE, b"comment")),
        jpeg(before=b"\xff\xe0\x00\x00"),
        jpeg(pixels=bytes(MAX_BYTES)),
        b"\xff\xd8\xff\xd9",
    ):
        with pytest.raises(InvalidRowError):
            check_photo(bad)


async def test_share(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """A photo goes from a page to another one, until it is deleted."""
    anna, ben = pages["anna"], pages["ben"]
    await put(anna, 1, jpeg())
    # Not announced yet: it waits where nobody sees it.
    assert await get(ben, 1) is None
    [file] = folder(hass).iterdir()
    assert stat.S_IMODE(file.stat().st_mode) == 0o600
    await anna.call("push", records=[photo_row(1)])
    assert await get(ben, 1) == jpeg()
    assert private(hass) == {uid(1)}

    await put(anna, 2, jpeg(50))
    await anna.call(
        "push",
        records=[photo_row(2, place="car"), photo_row(1, 2000, deletedAt=2000)],
    )
    assert await get(ben, 1) is None
    assert await get(ben, 2) == jpeg(50)
    assert private(hass) == {uid(2)}
    # Sent again by a page that did not hear the answer.
    await put(anna, 2, jpeg(60))
    assert await get(ben, 2) == jpeg(60)
    # Sent again by a page that did not know.
    refused = await ben.error("put_photo", photo_id=uid(1), data=encoded(jpeg()))
    assert refused["code"] == "refused"


async def test_refused(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """Nothing is written for what is not a photo."""
    anna = pages["anna"]
    for photo_id, data in (
        (uid(1), "not base64!"),
        (uid(1), encoded(b"text")),
        ("../../secrets", encoded(jpeg())),
        (uid(1) + "\n", encoded(jpeg())),
    ):
        refused = await anna.error("put_photo", photo_id=photo_id, data=data)
        assert refused["code"] == "refused"
    too_long = await anna.error(
        "put_photo", photo_id=uid(1), data="A" * (MAX_BYTES * 2)
    )
    assert too_long["code"] == "invalid_format"
    assert await anna.call("get_photo", photo_id="../../secrets") == {"data": None}
    assert not folder(hass).exists()


async def test_limits(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """The photos that nobody announced do not fill the disk."""
    anna = pages["anna"]
    for number in range(MAX_PHOTOS):
        await put(anna, number, jpeg())
    refused = await anna.error("put_photo", photo_id=uid(99), data=encoded(jpeg()))
    assert refused == {"code": "refused", "message": "photo: too many"}
    # The same one again, after an interruption.
    await put(anna, 0, jpeg(50))

    await anna.call("push", records=[photo_row(3)])
    old = time.time() - MAX_WAIT - 60
    for file in folder(hass).iterdir():
        os.utime(file, (old, old))
    await put(anna, 99, jpeg())
    assert private(hass) == {uid(3), uid(99)}


async def test_access(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """The photo follows the access of its list, and disappears with it."""
    admin, anna, ben = pages["admin"], pages["anna"], pages["ben"]
    ski = (await admin.call("create_list", name="Ski"))["id"]
    await restrict(admin, ski, [], [anna])
    await put(admin, 1, jpeg(), list_id=ski)
    await admin.call("push", list_id=ski, records=[photo_row(1)])

    assert await get(anna, 1, list_id=ski) == jpeg()
    # In its list only.
    assert await get(admin, 1) is None
    assert await ben.error("get_photo", photo_id=uid(1), list_id=ski) == NO_ACCESS
    message = {"photo_id": uid(2), "data": encoded(jpeg()), "list_id": ski}
    assert await ben.error("put_photo", **message) == NO_ACCESS
    assert (await anna.error("put_photo", **message))["code"] == "unauthorized"

    await admin.call("delete_list", list_id=ski)
    assert not folder(hass, ski).exists()


async def test_reset(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """An emptied list keeps no photo, and accepts new ones."""
    admin = pages["admin"]
    await put(admin, 1, jpeg())
    await admin.call("push", records=[photo_row(1)])
    await admin.call("reset_list", list_id=FIRST_LIST)
    assert await get(admin, 1) is None
    assert not folder(hass).exists()
    await put(admin, 2, jpeg())
    await admin.call("push", records=[photo_row(2)])
    assert await get(admin, 2) == jpeg()


async def test_changed_access(
    hass: HomeAssistant, entry: MockConfigEntry, pages: dict[str, Page]
) -> None:
    """The photo stays in its folder, whoever can open the list."""
    admin, ben = pages["admin"], pages["ben"]
    ski = (await admin.call("create_list", name="Ski"))["id"]
    await put(admin, 1, jpeg(), list_id=ski)
    await admin.call("push", list_id=ski, records=[photo_row(1)])
    assert await get(ben, 1, list_id=ski) == jpeg()
    await restrict(admin, ski, [], [])
    assert await ben.error("get_photo", photo_id=uid(1), list_id=ski) == NO_ACCESS
    await admin.call("set_list_access", list_id=ski, is_restricted=False)
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert await get(ben, 1, list_id=ski) == jpeg()
    assert private(hass, ski) == {uid(1)}


async def test_photo_of_the_library(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    pages: dict[str, Page],
    hass_storage: dict[str, Any],
) -> None:
    """After an update from 0.5.3, a photo is missing until a new one is added."""
    anna = pages["anna"]
    await anna.call("push", records=[suitcase(), photo_row(1)])
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass_storage[DOMAIN]["data"]["images"] = {
        uid(1): {"id": "abc", "digest": "def", "size": 9, "at": 1.0}
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert await get(anna, 1) is None
    await put(anna, 2, jpeg())
    await anna.call("push", records=[photo_row(2), photo_row(1, 2000, deletedAt=2000)])
    assert await get(anna, 2) == jpeg()
    assert list((await anna.call("fetch", collection="suitcases"))["rows"]) == [uid(1)]
    assert "images" not in hass_storage[DOMAIN]["data"]


async def test_disk_error(
    pages: dict[str, Page], caplog: pytest.LogCaptureFixture
) -> None:
    """The lists still work when an old photo cannot be deleted."""
    with patch.object(PhotoFolder, "tidy", side_effect=OSError(5, "Disk error")):
        await pages["anna"].call("push", records=[photo_row(1)])
    assert "Old photos could not be deleted: Disk error" in caplog.text


async def test_export(
    pages: dict[str, Page], hass_client: ClientSessionGenerator
) -> None:
    """The file has the photo shown for each place."""
    anna = pages["anna"]
    for number, version in ((1, 1000), (2, 1000), (3, 1000)):
        await put(anna, number, jpeg(40 + number))
        await anna.call("push", records=[photo_row(number, version)])
    # Announced, but its image was lost.
    await anna.call("push", records=[photo_row(4, place="car")])
    client = await hass_client()
    response = await client.get("/api/suitcase_list/export")
    [photo] = (await response.json())["photos"]
    assert photo["id"] == uid(3)
    assert (photo["place"], photo["width"], photo["height"]) == ("trunk", 43, 30)
    assert base64.b64decode(photo["data"]) == jpeg(43)

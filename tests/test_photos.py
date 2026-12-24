"""The photos of the trunk: who sees them, and when they disappear."""

import base64
import os
import stat
import time
from collections.abc import Awaitable, Callable, Iterator
from contextlib import contextmanager, suppress
from io import BytesIO
from pathlib import Path
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.components.image_upload import ImageStorageCollection
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from PIL import Image
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.suitcase_list.const import DOMAIN, FIRST_LIST
from custom_components.suitcase_list.library import PhotoLibrary
from custom_components.suitcase_list.photos import (
    MAX_BYTES,
    MAX_PHOTOS,
    MAX_WAIT,
    PhotoFolder,
    check_photo,
)
from custom_components.suitcase_list.schema import InvalidRowError
from custom_components.suitcase_list.store import Record

from .common import row, suitcase, uid
from .test_lists import NO_ACCESS, Page, entry, pages, restrict

__all__ = ["entry", "pages"]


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


def picture(width: int = 40) -> bytes:
    """Return a photo that can really be shown."""
    file = BytesIO()
    Image.new("RGB", (width, 30), (200, width % 256, 40)).save(file, "JPEG")
    assert check_photo(file.getvalue()) == (width, 30)
    return file.getvalue()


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


def library(hass: HomeAssistant) -> dict[str, bytes]:
    """Return the names and the files of the library, which must agree."""
    collection = hass.data["image_upload"]
    files = {path.name for path in collection.image_dir.glob("*")}
    assert files == set(collection.data)
    return {
        item["name"]: (collection.image_dir / key / "original").read_bytes()
        for key, item in collection.data.items()
    }


def private(hass: HomeAssistant, list_id: str = FIRST_LIST) -> set[str]:
    """Return the photos of the private folder."""
    return {path.stem for path in folder(hass, list_id).glob("*")}


async def restart(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Read again what a sudden stop leaves on the disk, and nothing else."""
    collection = ImageStorageCollection(hass, hass.data["image_upload"].image_dir)
    await collection.async_load()
    hass.data["image_upload"] = collection
    assert await hass.config_entries.async_reload(entry.entry_id)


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
    await put(anna, 1, picture())
    # Not announced yet: it waits where nobody sees it.
    assert await get(ben, 1) is None
    [file] = folder(hass).iterdir()
    assert stat.S_IMODE(file.stat().st_mode) == 0o600
    assert library(hass) == {}
    await anna.call("push", records=[photo_row(1)])
    assert await get(ben, 1) == picture()
    assert library(hass) == {"Suitcase List - Trunk.jpg": picture()}
    assert private(hass) == set()

    await put(anna, 2, picture(50))
    await anna.call(
        "push",
        records=[photo_row(2, place="car"), photo_row(1, 2000, deletedAt=2000)],
    )
    assert await get(ben, 1) is None
    assert await get(ben, 2) == picture(50)
    assert library(hass) == {"Suitcase List - Car.jpg": picture(50)}
    # Sent again by a page that did not hear the answer.
    await put(anna, 2, picture(60))
    assert await get(ben, 2) == picture(60)
    assert library(hass) == {"Suitcase List - Car.jpg": picture(60)}
    assert private(hass) == set()
    # Sent again by a page that did not know.
    refused = await ben.error("put_photo", photo_id=uid(1), data=encoded(picture()))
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
    assert private(hass) == {uid(99)}
    assert len(library(hass)) == 1
    # Those of the library count too.
    with patch("custom_components.suitcase_list.photos.MAX_PHOTOS", 2):
        await anna.error("put_photo", photo_id=uid(98), data=encoded(jpeg()))
        await put(anna, 3, jpeg())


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


async def test_restrict_and_open(
    hass: HomeAssistant, entry: MockConfigEntry, pages: dict[str, Page]
) -> None:
    """The photos of a restricted list are never where everybody can see them."""
    admin, ben = pages["admin"], pages["ben"]
    ski = (await admin.call("create_list", name="Ski"))["id"]
    for number, place in ((1, "trunk"), (2, "roofBox")):
        await put(admin, number, picture(40 + number), list_id=ski)
        await admin.call("push", list_id=ski, records=[photo_row(number, place=place)])
    in_library = {"Ski - Trunk.jpg": picture(41), "Ski - Roof box.jpg": picture(42)}
    assert library(hass) == in_library

    await restrict(admin, ski, [], [])
    for _ in range(2):
        assert library(hass) == {}
        assert private(hass, ski) == {uid(1), uid(2)}
        assert await get(admin, 1, list_id=ski) == picture(41)
        await restart(hass, entry)
    await put(admin, 3, picture(43), list_id=ski)
    await admin.call(
        "push", list_id=ski, records=[photo_row(3), photo_row(1, 2000, deletedAt=2000)]
    )
    assert library(hass) == {}
    assert private(hass, ski) == {uid(2), uid(3)}

    await admin.call("set_list_access", list_id=ski, is_restricted=False)
    in_library["Ski - Trunk.jpg"] = picture(43)
    for _ in range(2):
        assert library(hass) == in_library
        assert private(hass, ski) == set()
        assert await get(ben, 3, list_id=ski) == picture(43)
        await restart(hass, entry)


async def test_restriction_not_saved(
    hass: HomeAssistant, pages: dict[str, Page]
) -> None:
    """The photos are already private when the access is written."""
    admin = pages["admin"]
    await put(admin, 1, picture())
    await admin.call("push", records=[photo_row(1)])
    seen = []

    async def fail(*_: Any) -> None:
        seen.append((library(hass), private(hass)))
        raise OSError

    with patch(
        "custom_components.suitcase_list.lists.ValiseLists._async_save", new=fail
    ):
        await admin.error("set_list_access", list_id=FIRST_LIST, is_restricted=True)
    assert seen == [({}, {uid(1)})]
    assert len(library(hass)) == 1


async def test_only_our_images(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """The library also has the images of the user, who can delete ours."""
    admin = pages["admin"]
    images = PhotoLibrary(hass)
    # Even the same one.
    await images.async_add("mine.jpg", picture())
    ski = (await admin.call("create_list", name="Ski"))["id"]
    await put(admin, 1, picture(), list_id=ski)
    await admin.call("push", list_id=ski, records=[photo_row(1)])
    collection = hass.data["image_upload"]
    [ours] = [key for key, item in collection.data.items() if "Ski" in item["name"]]
    await collection.async_delete_item(ours)
    assert await get(admin, 1, list_id=ski) is None
    # Another change, then another access.
    await put(admin, 2, picture(50), list_id=ski)
    await admin.call("push", list_id=ski, records=[photo_row(2)])
    assert library(hass) == {"mine.jpg": picture(), "Ski - Trunk.jpg": picture(50)}
    await restrict(admin, ski, [], [])
    assert await get(admin, 1, list_id=ski) is None
    await admin.call("set_list_access", list_id=ski, is_restricted=False)
    await admin.call("delete_list", list_id=ski)
    assert library(hass) == {"mine.jpg": picture()}


async def test_library_fails(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    pages: dict[str, Page],
    caplog: pytest.LogCaptureFixture,
) -> None:
    """The lists still work, and the photos go to their place later."""
    admin = pages["admin"]
    ski = (await admin.call("create_list", name="Secret"))["id"]
    await put(admin, 1, picture(), list_id=ski)
    with patch.object(ImageStorageCollection, "async_create_item", side_effect=OSError):
        await admin.call("push", list_id=ski, records=[photo_row(1)])
    assert await get(admin, 1, list_id=ski) == picture()
    assert library(hass) == {}
    await restart(hass, entry)
    assert library(hass) == {"Secret - Trunk.jpg": picture()}

    with patch.object(PhotoFolder, "write", side_effect=OSError(28, "No space")):
        await restrict(admin, ski, [], [])
    # Better there than lost: the next change tries again.
    assert await get(admin, 1, list_id=ski) == picture()
    await admin.call("push", list_id=ski, records=[suitcase()])
    assert library(hass) == {}
    assert private(hass, ski) == {uid(1)}

    await admin.call("set_list_access", list_id=ski, is_restricted=False)
    with patch.object(
        ImageStorageCollection, "async_delete_item", side_effect=ValueError
    ):
        await admin.call("delete_list", list_id=ski)
        assert len(library(hass)) == 1
        await restart(hass, entry)
        assert len(library(hass)) == 1
    await restart(hass, entry)
    assert library(hass) == {}
    assert len(entry.runtime_data.all()) == 1
    assert hass.data["image_upload"].data == {}
    warnings = [r.getMessage() for r in caplog.records if r.name.startswith("custom")]
    assert any("image library" in text for text in warnings)
    assert not any("Secret" in text for text in warnings)


async def test_without_library(hass: HomeAssistant, pages: dict[str, Page]) -> None:
    """Nothing fails if the library is not there at all."""
    admin = pages["admin"]
    await put(admin, 1, picture())
    await admin.call("push", records=[photo_row(1)])
    collection = hass.data.pop("image_upload")
    assert await get(admin, 1) is None
    await put(admin, 2, picture(50))
    await admin.call("push", records=[photo_row(2)])
    assert await get(admin, 2) == picture(50)
    hass.data["image_upload"] = collection
    assert await get(admin, 1) == picture()


class SuddenStop(BaseException):
    """The power is cut."""


STEPS = (
    (Store, "async_save"),
    (ImageStorageCollection, "async_create_item"),
    (ImageStorageCollection, "async_delete_item"),
    (PhotoFolder, "write"),
    (PhotoFolder, "delete"),
)


@contextmanager
def stop_after(steps: int) -> Iterator[None]:
    """Cut the power once this number of writes is done."""
    done = 0

    def count() -> None:
        nonlocal done
        if done >= steps:
            raise SuddenStop
        done += 1

    def wrap(owner: type, name: str) -> Any:
        method = getattr(owner, name)
        if owner is PhotoFolder:

            def write(*args: Any) -> Any:
                count()
                return method(*args)

            return patch.object(owner, name, write)

        async def async_write(*args: Any) -> Any:
            count()
            return await method(*args)

        return patch.object(owner, name, async_write)

    patches = [wrap(*step) for step in STEPS]
    for one in patches:
        one.start()
    try:
        yield
    finally:
        for one in patches:
            one.stop()


@pytest.mark.parametrize("change", ["announce", "restrict", "open", "delete", "forget"])
async def test_sudden_stop(
    hass: HomeAssistant, entry: MockConfigEntry, change: str
) -> None:
    """Wherever it stops, no photo is lost, and none is in the wrong place."""
    user = await hass.auth.async_create_user("anna")
    is_finished = False
    steps = 0
    while not is_finished:
        lists = entry.runtime_data
        ski = await lists.async_create("Ski", user, is_restricted=change == "open")
        record = Record(**photo_row(1))
        gone = Record(**photo_row(1, 2000, deletedAt=2000))
        await ski.store.async_put_photo(uid(1), picture())
        if change != "announce":
            await ski.store.async_push([record])

        def access(is_restricted: bool, ski: Any = ski) -> Awaitable[None]:
            return entry.runtime_data.async_set_access(
                ski, is_restricted=is_restricted, editors=set(), viewers=set()
            )

        run: dict[str, Callable[[], Awaitable[Any]]] = {
            "announce": lambda ski=ski, record=record: ski.store.async_push([record]),
            "restrict": lambda access=access: access(True),
            "open": lambda access=access: access(False),
            "delete": lambda ski=ski, gone=gone: ski.store.async_push([gone]),
            "forget": lambda ski=ski: entry.runtime_data.async_delete(ski),
        }
        with stop_after(steps), suppress(SuddenStop):
            await run[change]()
            is_finished = True
        steps += 1

        await restart(hass, entry)
        found = entry.runtime_data.get(ski.id)
        if found is None:
            assert change == "forget"
            assert library(hass) == {}
            assert private(hass, ski.id) == set()
            continue
        is_active = uid(1) in found.store.active("trunkPhotos")
        photo = await found.store.async_photo(uid(1))
        assert photo == (picture() if is_active else None)
        is_public = is_active and not found.access.is_restricted
        assert library(hass) == ({"Ski - Trunk.jpg": picture()} if is_public else {})
        if is_active:
            assert private(hass, ski.id) == (set() if is_public else {uid(1)})
        await entry.runtime_data.async_delete(found)
        assert library(hass) == {}
    assert steps > 3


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

"""Several lists, and who can open each of them."""

from copy import deepcopy
from pathlib import Path
from typing import Any
from unittest.mock import patch
from uuid import uuid4

import pytest
from homeassistant.auth.const import GROUP_ID_ADMIN, GROUP_ID_USER
from homeassistant.auth.models import User
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.suitcase_list.const import DOMAIN, FIRST_LIST
from custom_components.suitcase_list.store import DEFAULT_REMINDER

from .common import suitcase, uid

NO_ACCESS = {"code": "unauthorized", "message": "No access"}


class Page:
    """A page of a user. Its events are kept apart from the answers."""

    def __init__(self, ws: Any, user: User) -> None:
        """Use this connection."""
        self._ws = ws
        self.user = user
        self.events: list[dict[str, Any]] = []

    async def ask(self, command: str, **values: Any) -> dict[str, Any]:
        """Return the whole answer."""
        await self._ws.send_json_auto_id({"type": f"suitcase_list/{command}", **values})
        while (msg := await self._ws.receive_json())["type"] == "event":
            self.events.append(msg["event"])
        return msg

    async def call(self, command: str, **values: Any) -> Any:
        """Return the result of a command that must work."""
        msg = await self.ask(command, **values)
        assert msg["success"], msg
        return msg["result"]

    async def error(self, command: str, **values: Any) -> dict[str, Any]:
        """Return the error of a command that must be refused."""
        msg = await self.ask(command, **values)
        assert not msg["success"], msg
        error: dict[str, Any] = msg["error"]
        return {key: error[key] for key in ("code", "message")}

    async def lists(self) -> dict[str, Any]:
        """Return the lists, from a new subscription."""
        self.events.clear()
        await self.call("lists")
        # The event follows the answer.
        await self._drain()
        return self.events.pop()

    async def names(self) -> list[str | None]:
        """Return the names of the lists."""
        return [row["name"] for row in (await self.lists())["lists"]]

    async def _drain(self) -> None:
        await self._ws.send_json_auto_id({"type": "ping"})
        while (msg := await self._ws.receive_json())["type"] == "event":
            self.events.append(msg["event"])

    async def new_events(self) -> list[dict[str, Any]]:
        """Return what arrived since the last time."""
        await self._drain()
        events, self.events = self.events, []
        return events


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def pages(
    hass: HomeAssistant, entry: MockConfigEntry, hass_ws_client: WebSocketGenerator
) -> dict[str, Page]:
    """Open a page for an administrator and three members of the family."""
    pages = {}
    for name in ("admin", "anna", "ben", "carl"):
        group = GROUP_ID_ADMIN if name == "admin" else GROUP_ID_USER
        user = await hass.auth.async_create_user(name, group_ids=[group])
        token = await hass.auth.async_create_refresh_token(user, "https://client/")
        ws = await hass_ws_client(hass, hass.auth.async_create_access_token(token))
        pages[name] = Page(ws, user)
    return pages


async def restrict(
    page: Page, list_id: str, editors: list[Page], viewers: list[Page]
) -> None:
    """Choose who opens a list."""
    await page.call(
        "set_list_access",
        list_id=list_id,
        is_restricted=True,
        editors=[p.user.id for p in editors],
        viewers=[p.user.id for p in viewers],
    )


async def test_old_data(hass: HomeAssistant, hass_storage: dict[str, Any]) -> None:
    """The lists of the previous version become the first one, and get a reminder."""
    old = {
        "space_id": "old-space",
        "clock": 7,
        "changes": {"suitcases": 3},
        "rows": {"suitcases": {uid(1): {"at": 7, "data": suitcase()["data"]}}},
    }
    hass_storage[DOMAIN] = {"version": 1, "key": DOMAIN, "data": deepcopy(old)}
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    # Also when it was interrupted: the lists are read again from the start.
    with patch(
        "custom_components.suitcase_list.lists.ReminderSender.async_start",
        side_effect=OSError,
    ):
        assert not await hass.config_entries.async_setup(entry.entry_id)
    # Added once: the next starts write nothing.
    content = deepcopy(hass_storage[DOMAIN]["data"])
    assert content["rows"].pop("reminders").keys() == {DEFAULT_REMINDER}
    assert content["changes"].pop("reminders") == 1
    assert content.pop("clock") > old["clock"]
    assert content == {key: old[key] for key in ("space_id", "changes", "rows")}
    content = deepcopy(hass_storage[DOMAIN]["data"])
    for _ in range(2):
        assert await hass.config_entries.async_reload(entry.entry_id)
        (first,) = entry.runtime_data.all()
        assert (first.id, first.name) == (FIRST_LIST, None)
        assert not first.access.is_restricted
        assert first.store.info()["space_id"] == "old-space"
        assert first.store.info()["changes"] == {"suitcases": 3, "reminders": 1}
        assert list(first.store.active("suitcases")) == [uid(1)]
        assert hass_storage[DOMAIN]["data"] == content


async def test_separate_lists(
    hass: HomeAssistant, entry: MockConfigEntry, pages: dict[str, Page]
) -> None:
    """Each list has its rows, and an older page keeps the first one."""
    anna, ben = pages["anna"], pages["ben"]
    ski = await anna.call("create_list", name="  Ski   2027 ")
    assert ski["name"] == "Ski 2027"
    assert ski["can_manage"]
    assert await ben.names() == [None, "Ski 2027"]

    await ben.call("push", list_id=ski["id"], records=[suitcase(1)])
    await ben.call("push", records=[suitcase(2)])
    for list_id, number in ((ski["id"], 1), (FIRST_LIST, 2)):
        rows = await anna.call("fetch", list_id=list_id, collection="suitcases")
        assert list(rows["rows"]) == [uid(number)]
    first, other = [await anna.call("info", **v) for v in ({}, {"list_id": ski["id"]})]
    assert first["space_id"] != other["space_id"]

    assert await hass.config_entries.async_reload(entry.entry_id)
    assert await ben.names() == [None, "Ski 2027"]
    rows = await ben.call("fetch", list_id=ski["id"], collection="suitcases")
    assert list(rows["rows"]) == [uid(1)]


@pytest.mark.parametrize("name", ["", "   ", "x" * 61, "a\x00b"])
async def test_wrong_names(pages: dict[str, Page], name: str) -> None:
    """A list always has a name to show."""
    anna = pages["anna"]
    assert (await anna.error("create_list", name=name))["code"] == "refused"
    error = await anna.error("rename_list", list_id=FIRST_LIST, name=name)
    assert error["code"] == "refused"
    assert await anna.names() == [None]


async def test_rights_of_a_list(pages: dict[str, Page]) -> None:
    """Each role can do what it should, and nothing more."""
    anna, ben, carl, admin = (pages[n] for n in ("anna", "ben", "carl", "admin"))
    ski = (await anna.call("create_list", name="Ski", is_restricted=True))["id"]
    assert await ben.names() == [None]
    await restrict(anna, ski, editors=[ben], viewers=[carl])

    manage: dict[str, dict[str, Any]] = {
        "list_users": {},
        "set_list_access": {"is_restricted": False},
        "delete_list": {},
    }
    write: dict[str, dict[str, Any]] = {
        "push": {"records": [suitcase()]},
        "rename_list": {"name": "Neige"},
    }
    for command, values in (write | manage).items():
        assert (await carl.error(command, list_id=ski, **values))[
            "code"
        ] == "unauthorized"
    for command, values in manage.items():
        assert await ben.error(command, list_id=ski, **values) == NO_ACCESS
    for page in (ben, anna, admin):
        await page.call("rename_list", list_id=ski, name="Neige")
        await page.call("push", list_id=ski, records=[suitcase()])
    await carl.call("fetch", list_id=ski, collection="suitcases")

    def seen(lists: dict[str, Any]) -> dict[str, Any]:
        return next(row for row in lists["lists"] if row["id"] == ski)

    assert seen(await carl.lists()) == {
        "id": ski,
        "name": "Neige",
        "is_restricted": True,
        "can_write": False,
        "can_manage": False,
    }
    assert "editors" not in seen(await ben.lists())
    for page in (anna, admin):
        row = seen(await page.lists())
        assert row["editors"] == [ben.user.id]
        assert row["viewers"] == [carl.user.id]


async def test_hidden_list_cannot_be_guessed(pages: dict[str, Page]) -> None:
    """A list without access answers exactly as one that does not exist."""
    anna, ben = pages["anna"], pages["ben"]
    ski = (await anna.call("create_list", name="Ski", is_restricted=True))["id"]
    commands: dict[str, dict[str, Any]] = {
        "info": {},
        "subscribe": {},
        "fetch": {"collection": "suitcases"},
        "push": {"records": [suitcase()]},
        "rename_list": {"name": "Neige"},
        "list_users": {},
        "set_list_access": {"is_restricted": False},
        "delete_list": {},
    }
    for command, values in commands.items():
        for list_id in (ski, "unknown"):
            error = await ben.error(command, list_id=list_id, **values)
            assert error == NO_ACCESS, command


async def test_changes_of_a_hidden_list_are_silent(pages: dict[str, Page]) -> None:
    """The others do not even learn that something happened."""
    anna, ben = pages["anna"], pages["ben"]
    await ben.call("lists")
    await ben.new_events()
    ski = (await anna.call("create_list", name="Ski", is_restricted=True))["id"]
    await anna.call("rename_list", list_id=ski, name="Neige")
    assert await ben.new_events() == []
    await restrict(anna, ski, editors=[], viewers=[ben])
    (event,) = await ben.new_events()
    assert [row["name"] for row in event["lists"]] == [None, "Neige"]
    await restrict(anna, ski, editors=[], viewers=[])
    (event,) = await ben.new_events()
    assert [row["name"] for row in event["lists"]] == [None]
    await anna.call("delete_list", list_id=ski)
    assert await ben.new_events() == []


async def test_open_page_follows_the_access(pages: dict[str, Page]) -> None:
    """A page learns its new rights, the end of its access, and the deletion."""
    anna, ben = pages["anna"], pages["ben"]
    ski = (await anna.call("create_list", name="Ski"))["id"]
    await ben.call("subscribe", list_id=ski)
    await ben.new_events()

    async def rights() -> list[tuple[bool, bool]]:
        return [(e["can_read"], e["can_write"]) for e in await ben.new_events()]

    await restrict(anna, ski, editors=[], viewers=[ben])
    assert await rights() == [(True, False)]
    await restrict(anna, ski, editors=[], viewers=[])
    assert await rights() == [(False, False)]
    await anna.call("push", list_id=ski, records=[suitcase()])
    assert await rights() == []
    await restrict(anna, ski, editors=[ben], viewers=[])
    assert await rights() == [(True, True)]
    await anna.call("delete_list", list_id=ski)
    (event,) = await ben.new_events()
    assert (event["can_read"], event["can_write"]) == (False, False)
    assert event["changes"] == {}


async def test_options_come_first(
    hass: HomeAssistant, entry: MockConfigEntry, pages: dict[str, Page]
) -> None:
    """A list never gives more than the options of the integration."""
    anna, ben, carl = pages["anna"], pages["ben"], pages["carl"]
    ski = (await anna.call("create_list", name="Ski"))["id"]
    await restrict(anna, ski, editors=[ben, carl], viewers=[])

    def set_options(editors: list[Page], viewers: list[Page]) -> None:
        hass.config_entries.async_update_entry(
            entry,
            options={
                "manage_access": True,
                "editors": [p.user.id for p in editors],
                "viewers": [p.user.id for p in viewers],
            },
        )

    set_options([anna], [ben])
    await hass.async_block_till_done()
    lists = await ben.lists()
    assert [row["can_write"] for row in lists["lists"]] == [False, False]
    assert not lists["can_create"]
    assert await ben.error("create_list", name="Moi") == NO_ACCESS
    assert await carl.lists() == {"lists": [], "can_create": False}
    # Only those who can be chosen, and what they can receive.
    users = (await anna.call("list_users", list_id=ski))["users"]
    assert users == [{"id": ben.user.id, "name": "ben", "can_write": False}]
    # The owner too.
    set_options([], [anna])
    await hass.async_block_till_done()
    assert not any(row["can_write"] for row in (await anna.lists())["lists"])
    assert await anna.error("delete_list", list_id=ski) == NO_ACCESS


async def test_nobody_is_locked_out(pages: dict[str, Page]) -> None:
    """The owner and the administrators cannot be left out."""
    anna, ben, admin = pages["anna"], pages["ben"], pages["admin"]
    ski = (await anna.call("create_list", name="Ski"))["id"]
    users = (await anna.call("list_users", list_id=ski))["users"]
    assert [user["name"] for user in users] == ["ben", "carl"]
    # Even if the page asks for it.
    await admin.call(
        "set_list_access",
        list_id=ski,
        is_restricted=True,
        viewers=[anna.user.id, ben.user.id, "unknown"],
    )
    for page in (anna, admin):
        row = (await page.lists())["lists"][-1]
        assert row["can_manage"]
        assert row["viewers"] == [ben.user.id]
    # The first list has no owner.
    assert await anna.error("list_users", list_id=FIRST_LIST) == NO_ACCESS
    await restrict(admin, FIRST_LIST, editors=[], viewers=[])
    assert await anna.names() == ["Ski"]
    assert await ben.error("info") == NO_ACCESS


async def test_delete(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    pages: dict[str, Page],
    hass_storage: dict[str, Any],
) -> None:
    """The files go too, and the last list stays."""
    admin = pages["admin"]
    error = await admin.error("delete_list", list_id=FIRST_LIST)
    assert error["code"] == "refused"
    ski = (await admin.call("create_list", name="Ski"))["id"]
    await admin.call("push", records=[suitcase()])
    store = entry.runtime_data.get(FIRST_LIST).store
    await admin.call("delete_list", list_id=FIRST_LIST)
    assert DOMAIN not in hass_storage
    # An older page must not write in another list.
    assert await admin.error("push", records=[suitcase()]) == NO_ACCESS
    with pytest.raises(ValueError, match="deleted"):
        await store.async_push([])
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert [found.id for found in entry.runtime_data.all()] == [ski]
    assert (await admin.error("delete_list", list_id=ski))["code"] == "refused"


async def test_interrupted_deletion(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    pages: dict[str, Page],
    hass_storage: dict[str, Any],
) -> None:
    """Files left by a sudden stop are deleted at the next start."""
    admin = pages["admin"]
    ski = (await admin.call("create_list", name="Ski"))["id"]
    key = f"{DOMAIN}.list_{ski}"
    assert key in hass_storage
    with patch(
        "custom_components.suitcase_list.store.ValiseStore.async_remove",
        side_effect=OSError,
    ):
        await admin.ask("delete_list", list_id=ski)
    assert key in hass_storage
    assert await admin.names() == [None]
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert key not in hass_storage
    assert hass_storage[f"{DOMAIN}.lists"]["data"]["deleted"] == []


async def test_failed_change(pages: dict[str, Page]) -> None:
    """What could not be saved is not shown."""
    anna = pages["anna"]
    ski = (await anna.call("create_list", name="Ski"))["id"]
    with patch(
        "custom_components.suitcase_list.lists.ValiseLists._async_save",
        side_effect=OSError,
    ):
        await anna.error("create_list", name="Mer")
        await anna.error("rename_list", list_id=ski, name="Neige")
        await anna.error("delete_list", list_id=ski)
    assert await anna.names() == [None, "Ski"]


async def test_sensors(
    hass: HomeAssistant, entry: MockConfigEntry, pages: dict[str, Page]
) -> None:
    """A restricted list has none: everybody would see them, and its name."""
    admin = pages["admin"]
    entities = er.async_get(hass)
    devices = dr.async_get(hass)

    def names() -> set[str | None]:
        return {
            device.name
            for device in dr.async_entries_for_config_entry(devices, entry.entry_id)
        }

    first = hass.states.async_entity_ids("sensor")
    assert "sensor.suitcase_list_departure" in first
    secret = (await admin.call("create_list", name="Surprise", is_restricted=True))[
        "id"
    ]
    ski = (await admin.call("create_list", name="Ski"))["id"]
    await hass.async_block_till_done()
    assert names() == {"Suitcase List", "Ski"}
    assert hass.states.get("sensor.ski_departure")
    assert not any("surprise" in name for name in entities.entities)
    await admin.call("rename_list", list_id=ski, name="Neige")
    assert names() == {"Suitcase List", "Neige"}

    await restrict(admin, ski, editors=[], viewers=[])
    await restrict(admin, FIRST_LIST, editors=[], viewers=[])
    await hass.async_block_till_done()
    assert names() == {"Suitcase List"}
    assert not hass.states.get("sensor.ski_departure")
    state = hass.states.get("sensor.suitcase_list_departure")
    assert state
    assert state.state == "unavailable"
    await admin.call("set_list_access", list_id=secret, is_restricted=False)
    await admin.call("delete_list", list_id=FIRST_LIST)
    await hass.async_block_till_done()
    assert names() == {"Surprise"}
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert names() == {"Surprise"}
    assert hass.states.get("sensor.surprise_departure")


async def test_damaged_file(hass: HomeAssistant, tmp_path: Path) -> None:
    """Names and rights are lost: nothing opens to everybody because of that."""
    lost = uuid4().hex
    storage = tmp_path / ".storage"
    storage.mkdir()
    for name in (f"list_{lost}", "lists.corrupt.2027-01-01", "list_x.corrupt.2027"):
        (storage / f"{DOMAIN}.{name}").write_text("{}")
    with patch.object(hass.config, "config_dir", str(tmp_path)):
        entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
    lists = entry.runtime_data.all()
    assert [found.id for found in lists] == [FIRST_LIST, lost]
    assert all(found.access.is_restricted for found in lists)
    assert all(found.access.owner is None for found in lists)

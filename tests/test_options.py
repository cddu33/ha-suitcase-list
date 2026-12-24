"""Options and sensors."""

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockUser
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.suitcase_list.const import DOMAIN, FIRST_LIST
from custom_components.suitcase_list.store import Record

from .common import item, row, suitcase, uid


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def configure(
    hass: HomeAssistant, entry: MockConfigEntry, **values: Any
) -> dict[str, Any]:
    """Save options as from the interface, and return them."""
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], values
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    return dict(entry.options)


async def push(
    hass: HomeAssistant, entry: MockConfigEntry, *rows: dict[str, Any]
) -> None:
    """Write rows as a page does."""
    await entry.runtime_data.get(FIRST_LIST).store.async_push(
        [Record(**record) for record in rows]
    )
    await hass.async_block_till_done()


def state(hass: HomeAssistant, key: str) -> str:
    """Return the state of a sensor."""
    found = hass.states.get(f"sensor.suitcase_list_{key}")
    assert found
    return found.state


async def test_defaults(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Saving without a change keeps everything as it was; a blank name too."""
    default = {
        "notify_devices": [],
        "sidebar_title": "",
        "manage_access": False,
        "editors": [],
        "viewers": [],
    }
    assert await configure(hass, entry) == default
    assert await configure(hass, entry, sidebar_title="  ") == default
    assert await configure(hass, entry, notify_devices=["a"]) == {
        **default,
        "notify_devices": ["a"],
    }


@pytest.mark.parametrize(
    ("language", "title"),
    [("fr", "Valises"), ("de", "Suitcase List"), ("sv", "Suitcase List")],
)
async def test_name_in_the_menu(
    hass: HomeAssistant, entry: MockConfigEntry, language: str, title: str
) -> None:
    """The default name follows the language, even once the options are saved."""
    hass.config.language = language
    assert (await configure(hass, entry, sidebar_title=title))["sidebar_title"] == ""
    panel = hass.data["frontend_panels"]["suitcase-list"]
    assert panel.sidebar_title == title


async def test_menu(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """The menu changes at once, and comes back after a reload."""
    store = entry.runtime_data.get(FIRST_LIST).store
    await configure(hass, entry, sidebar_title="Bagages", manage_access=True)
    # The open pages listen to this one.
    assert entry.runtime_data.get(FIRST_LIST).store is store
    for _ in range(2):
        panel = hass.data["frontend_panels"]["suitcase-list"]
        assert panel.sidebar_title == "Bagages"
        assert panel.require_admin
        assert await hass.config_entries.async_reload(entry.entry_id)


async def test_choice_of_users(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_admin_user: MockUser,
    hass_read_only_user: MockUser,
) -> None:
    """Only the users whose rights can change; a deleted one is forgotten."""
    MockUser(name="Old", is_active=False).add_to_hass(hass)
    MockUser(name="System", system_generated=True).add_to_hass(hass)
    user = hass_read_only_user.id
    hass.config_entries.async_update_entry(
        entry,
        options={"manage_access": True, "editors": ["deleted"], "viewers": [user]},
    )
    form = await hass.config_entries.options.async_init(entry.entry_id)
    assert form["data_schema"]
    fields = {
        str(key): (key, field) for key, field in form["data_schema"].schema.items()
    }
    for name, expected in (("editors", []), ("viewers", [user])):
        key, field = fields[name]
        assert key.description == {"suggested_value": expected}
        assert [option["value"] for option in field.config["options"]] == [user]
    # The menu stays for the user.
    await configure(hass, entry, manage_access=True, viewers=[user])
    assert not hass.data["frontend_panels"]["suitcase-list"].require_admin


async def ask(ws: Any, command: str, **values: Any) -> dict[str, Any]:
    """Send a command and return the answer."""
    await ws.send_json_auto_id({"type": f"suitcase_list/{command}", **values})
    return await ws.receive_json()


@pytest.mark.parametrize(
    ("roles", "reads", "writes"),
    [
        ((), False, False),
        (("viewers",), True, False),
        (("editors",), True, True),
        (("editors", "viewers"), True, True),
    ],
)
async def test_rights(  # noqa: PLR0913, PLR0917
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
    hass_read_only_user: MockUser,
    roles: tuple[str, ...],
    reads: bool,
    writes: bool,
) -> None:
    """Every command follows the rights; an administrator has them all."""
    user = await hass_ws_client(hass, hass_read_only_access_token)
    admin = await hass_ws_client(hass)
    state = (await ask(user, "info"))["result"]
    assert (state["can_read"], state["can_write"]) == (True, True)
    chosen = {role: [hass_read_only_user.id] for role in roles}
    await configure(hass, entry, manage_access=True, **chosen)
    commands: list[tuple[str, dict[str, Any], bool]] = [
        ("info", {}, reads),
        ("fetch", {"collection": "items"}, reads),
        ("push", {"records": [suitcase()]}, writes),
        ("subscribe", {}, reads),
    ]
    for command, values, expected in commands:
        answer = await ask(user, command, **values)
        assert answer["success"] is expected
        if not expected:
            assert answer["error"]["code"] == "unauthorized"
        elif command == "info":
            assert answer["result"]["can_write"] is writes
        assert (await ask(admin, command, **values))["success"]


async def test_open_page(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
    hass_read_only_user: MockUser,
) -> None:
    """An open page learns its new rights at once."""
    page = await hass_ws_client(hass, hass_read_only_access_token)
    await push(hass, entry, suitcase())
    assert (await ask(page, "subscribe"))["success"]

    async def event() -> tuple[bool, bool, dict[str, int]]:
        state = (await page.receive_json())["event"]
        assert state["space_id"]
        return state["can_read"], state["can_write"], state["changes"]

    assert await event() == (True, True, {"reminders": 1, "suitcases": 1})
    user = [hass_read_only_user.id]
    await configure(hass, entry, manage_access=True, viewers=user)
    assert await event() == (True, False, {"reminders": 1, "suitcases": 1})
    await configure(hass, entry, manage_access=True)
    assert await event() == (False, False, {})
    # Nothing more, until the access comes back.
    await push(hass, entry, suitcase(7))
    await configure(hass, entry, manage_access=True, editors=user)
    assert await event() == (True, True, {"reminders": 1, "suitcases": 2})


async def test_progress(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """The pieces are counted as in the app."""
    assert state(hass, "remaining_to_pack") == "0"
    assert state(hass, "progress") == "unknown"

    def link(item_id: str, suitcase_id: str, quantity: int, **values: Any) -> Any:
        return row(
            "itemSuitcases", f"{item_id}_{suitcase_id}", quantity=quantity, **values
        )

    pull = item(plannedQuantity=3)
    socks = {**item(plannedQuantity=1), "id": uid(3)}
    stroller = {**item(plannedQuantity=2, plannedSuitcaseId=None), "id": uid(4)}
    gone = {**item(name="", deletedAt=1000), "id": uid(5)}
    await push(
        hass,
        entry,
        suitcase(),
        suitcase(6, name="", deletedAt=1000),
        # Stands for the stroller.
        suitcase(4),
        pull,
        socks,
        stroller,
        gone,
        link(uid(2), uid(1), 1),
        # In a deleted suitcase, then taken out.
        link(uid(2), uid(6), 1),
        link(uid(2), uid(4), 1, deletedAt=1000),
        # Too many socks do not replace a jumper.
        link(uid(3), uid(1), 5),
        link(uid(4), uid(4), 1),
    )
    assert state(hass, "remaining_to_pack") == "3"
    assert state(hass, "progress") == "50"
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    assert [device.name for device in devices] == ["Suitcase List"]


async def test_departure(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """The date is a time on the clock of Home Assistant."""
    assert state(hass, "departure") == "unknown"
    await hass.config.async_set_time_zone("Europe/Paris")
    await push(hass, entry, row("departures", "departure", leavesAt="2026-07-05T08:00"))
    assert state(hass, "departure") == "2026-07-05T06:00:00+00:00"
    await push(
        hass,
        entry,
        row("departures", "departure", 2000, leavesAt=None, deletedAt=2000),
    )
    assert state(hass, "departure") == "unknown"

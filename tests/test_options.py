"""Options and sensors."""

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.valise_tracker.const import DOMAIN
from custom_components.valise_tracker.store import Record

from .common import item, row, suitcase, uid


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Valises")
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
    await entry.runtime_data.async_push([Record(**record) for record in rows])
    await hass.async_block_till_done()


def state(hass: HomeAssistant, key: str) -> str:
    """Return the state of a sensor."""
    found = hass.states.get(f"sensor.valises_{key}")
    assert found
    return found.state


async def test_defaults(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """Saving without a change keeps everything as it was; a blank name too."""
    default = {"notify_devices": [], "sidebar_title": "Valises", "admin_only": False}
    assert await configure(hass, entry) == default
    assert await configure(hass, entry, sidebar_title="  ") == default
    assert await configure(hass, entry, notify_devices=["a"]) == {
        **default,
        "notify_devices": ["a"],
    }


async def test_menu(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """The menu changes at once, and comes back after a reload."""
    store = entry.runtime_data
    await configure(hass, entry, sidebar_title="Bagages", admin_only=True)
    # The open pages listen to this one.
    assert entry.runtime_data is store
    for _ in range(2):
        panel = hass.data["frontend_panels"]["valises"]
        assert panel.sidebar_title == "Bagages"
        assert panel.require_admin
        assert await hass.config_entries.async_reload(entry.entry_id)


async def test_admin_only(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
) -> None:
    """Hiding the menu is not enough: the data is refused too."""
    user = await hass_ws_client(hass, hass_read_only_access_token)
    admin = await hass_ws_client(hass)

    async def ask(ws: Any, command: str, **values: Any) -> dict[str, Any]:
        await ws.send_json_auto_id({"type": f"valise_tracker/{command}", **values})
        return await ws.receive_json()

    commands: list[tuple[str, dict[str, Any]]] = [
        ("info", {}),
        ("fetch", {"collection": "items"}),
        ("push", {"records": [suitcase()]}),
        ("subscribe", {}),
    ]
    assert (await ask(user, "info"))["success"]
    await configure(hass, entry, admin_only=True)
    for command, values in commands:
        answer = await ask(user, command, **values)
        assert answer["error"]["code"] == "unauthorized"
        assert (await ask(admin, command, **values))["success"]
    await configure(hass, entry, admin_only=False)
    assert (await ask(user, "info"))["success"]

    # A page that was already open hears nothing more either.
    assert (await ask(user, "subscribe"))["success"]
    assert (await user.receive_json())["type"] == "event"
    await configure(hass, entry, admin_only=True)
    await push(hass, entry, suitcase(7))
    assert (await ask(user, "info"))["error"]["code"] == "unauthorized"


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
    assert [device.name for device in devices] == ["Valises"]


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

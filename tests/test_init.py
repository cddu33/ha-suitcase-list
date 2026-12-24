"""Installation, commands and storage."""

from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.config_entries import SOURCE_USER, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import (
    ClientSessionGenerator,
    WebSocketGenerator,
)

from custom_components.suitcase_list.const import DOMAIN, PROTOCOL

from .common import DEVICE_B, item, now_ms, suitcase, uid


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    return entry


@pytest.fixture
async def ws(
    hass: HomeAssistant, entry: MockConfigEntry, hass_ws_client: WebSocketGenerator
) -> Any:
    """Connect a page."""
    return await hass_ws_client(hass)


async def call(ws: Any, command: str, **values: Any) -> dict[str, Any]:
    """Send a command and return its answer, skipping the events."""
    await ws.send_json_auto_id({"type": f"suitcase_list/{command}", **values})
    while (msg := await ws.receive_json())["type"] == "event":
        pass
    return msg


async def push(ws: Any, *records: dict[str, Any]) -> list[Any]:
    """Send rows that must be accepted."""
    msg = await call(ws, "push", records=list(records))
    assert msg["success"], msg
    return msg["result"]["kept"]


async def test_config_flow(hass: HomeAssistant) -> None:
    """A confirmation is enough, and only once."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT


async def test_panel(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """The menu entry follows the integration, and its files are served."""
    panel = hass.data["frontend_panels"]["suitcase-list"]
    assert not panel.require_admin
    # Without it, the page is pushed down under the bars of the phone.
    assert panel.config["_panel_custom"]["handle_safe_area"]
    client = await hass_client_no_auth()
    response = await client.get(panel.config["_panel_custom"]["module_url"])
    assert response.status == 200
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "suitcase-list" not in hass.data["frontend_panels"]
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert "suitcase-list" in hass.data["frontend_panels"]


async def test_not_loaded(
    hass: HomeAssistant, hass_ws_client: WebSocketGenerator
) -> None:
    """The commands exist before the integration is ready."""
    assert await async_setup_component(hass, DOMAIN, {})
    ws = await hass_ws_client(hass)
    for command in ("info", "subscribe"):
        msg = await call(ws, command)
        assert msg["error"]["code"] == "not_loaded"


async def test_push_and_fetch(ws: Any) -> None:
    """The rows come back as they were sent."""
    assert await push(ws, suitcase(), item()) == [None, None]
    info = (await call(ws, "info"))["result"]
    assert info["protocol"] == PROTOCOL
    assert info["changes"] == {"reminders": 1, "suitcases": 1, "items": 1}

    fetched = (await call(ws, "fetch", collection="suitcases"))["result"]
    assert fetched["rows"] == {uid(1): suitcase()["data"]}
    after = fetched["latest"]
    fetched = (await call(ws, "fetch", collection="suitcases", after=after))["result"]
    assert fetched == {"rows": {}, "latest": None}
    await push(ws, suitcase(3))
    fetched = (await call(ws, "fetch", collection="suitcases", after=after))["result"]
    assert list(fetched["rows"]) == [uid(3)]


async def test_newest_wins(ws: Any) -> None:
    """The date decides, then the device; the same row changes nothing."""
    await push(ws, suitcase(version=2000, name="Récente"))
    kept = await push(ws, suitcase(version=1500, name="Ancienne"))
    assert kept[0]["name"] == "Récente"
    kept = await push(ws, suitcase(version=2000, name="Récente"))
    assert kept[0]["name"] == "Récente"
    assert (await call(ws, "info"))["result"]["changes"] == {
        "reminders": 1,
        "suitcases": 1,
    }
    assert await push(ws, suitcase(version=2000, deviceId=DEVICE_B)) == [None]
    assert (await call(ws, "info"))["result"]["changes"] == {
        "reminders": 1,
        "suitcases": 2,
    }


async def test_all_or_none(ws: Any) -> None:
    """A single wrong row refuses the whole batch."""
    for wrong in (item(plannedQuantity=0), suitcase(3, now_ms() + 3_600_000)):
        msg = await call(ws, "push", records=[suitcase(), wrong])
        assert msg["error"]["code"] == "refused"
        assert "Pull" not in msg["error"]["message"]
    assert (await call(ws, "info"))["result"]["changes"] == {"reminders": 1}


async def test_too_many_rows(ws: Any) -> None:
    """Known rows can still change once the limit is reached."""
    # One is the default reminder.
    with patch("custom_components.suitcase_list.store.MAX_ROWS", 2):
        await push(ws, suitcase())
        msg = await call(ws, "push", records=[suitcase(2)])
        assert msg["error"]["code"] == "refused"
        assert await push(ws, suitcase(version=2000)) == [None]


async def test_subscribe(hass: HomeAssistant, ws: Any, hass_ws_client: Any) -> None:
    """Another page learns that something changed."""
    other = await hass_ws_client(hass)
    await other.send_json_auto_id({"type": "suitcase_list/subscribe"})
    assert (await other.receive_json())["success"]
    assert (await other.receive_json())["event"]["changes"] == {"reminders": 1}
    await push(ws, suitcase())
    assert (await other.receive_json())["event"]["changes"] == {
        "reminders": 1,
        "suitcases": 1,
    }


async def test_any_user(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    hass_read_only_access_token: str,
) -> None:
    """The family does not need to be administrator."""
    ws = await hass_ws_client(hass, hass_read_only_access_token)
    assert await push(ws, suitcase()) == [None]


async def test_restart(hass: HomeAssistant, entry: MockConfigEntry, ws: Any) -> None:
    """The data stays, and the pages see that the server started again."""
    await push(ws, suitcase())
    before = (await call(ws, "info"))["result"]
    assert await hass.config_entries.async_reload(entry.entry_id)
    assert entry.state is ConfigEntryState.LOADED
    after = (await call(ws, "info"))["result"]
    assert after["space_id"] == before["space_id"]
    assert after["changes"] == before["changes"]
    assert after["instance_id"] != before["instance_id"]
    fetched = (await call(ws, "fetch", collection="suitcases"))["result"]
    assert list(fetched["rows"]) == [uid(1)]


async def test_removal_keeps_data(
    hass: HomeAssistant, entry: MockConfigEntry, ws: Any, hass_storage: dict[str, Any]
) -> None:
    """Installing it again finds the lists."""
    await push(ws, suitcase())
    await hass.config_entries.async_remove(entry.entry_id)
    assert uid(1) in hass_storage[DOMAIN]["data"]["rows"]["suitcases"]

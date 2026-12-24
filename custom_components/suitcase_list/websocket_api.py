"""Commands of the page, for the users that the options accept."""

from typing import Any

import voluptuous as vol
from homeassistant.auth.models import User
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .access import can_read, can_write
from .const import DOMAIN, PROTOCOL
from .schema import COLLECTIONS, InvalidRowError
from .store import Record, ValiseStore

MAX_BATCH = 200


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    for command in (ws_info, ws_subscribe, ws_fetch, ws_push):
        websocket_api.async_register_command(hass, command)


def _entry(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> ConfigEntry[ValiseStore] | None:
    """Return the integration, or answer why the user cannot use it."""
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "Suitcase List is not loaded")
        return None
    if not can_read(entries[0], connection.user):
        connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "No access")
        return None
    return entries[0]


def _state(entry: ConfigEntry[ValiseStore], user: User) -> dict[str, Any]:
    """Return the state of the data, and what this user can do with it."""
    state = entry.runtime_data.info()
    if not (is_reader := can_read(entry, user)):
        state["changes"] = {}
    return {**state, "can_read": is_reader, "can_write": can_write(entry, user)}


@websocket_api.websocket_command({vol.Required("type"): "suitcase_list/info"})
@websocket_api.async_response
async def ws_info(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Give the versions and the state of the data."""
    integration = await async_get_integration(hass, DOMAIN)
    if entry := _entry(hass, connection, msg):
        connection.send_result(
            msg["id"],
            {
                "version": str(integration.version),
                "protocol": PROTOCOL,
                **_state(entry, connection.user),
            },
        )


@websocket_api.websocket_command({vol.Required("type"): "suitcase_list/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Send the state of the data now, then after each change."""
    if (entry := _entry(hass, connection, msg)) is None:
        return
    had_access = True

    @callback
    def send() -> None:
        # The options may have changed since.
        nonlocal had_access
        state = _state(entry, connection.user)
        # The last event tells the page that it lost its access.
        if had_access or state["can_read"]:
            connection.send_event(msg["id"], state)
        had_access = state["can_read"]

    connection.subscriptions[msg["id"]] = entry.runtime_data.async_listen(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/fetch",
        vol.Required("collection"): vol.In(COLLECTIONS),
        vol.Optional("after"): vol.Any(None, int),
    }
)
@callback
def ws_fetch(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Give the rows of a collection, or only those received after a date."""
    if entry := _entry(hass, connection, msg):
        connection.send_result(
            msg["id"],
            entry.runtime_data.fetch(msg["collection"], msg.get("after")),
        )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/push",
        vol.Required("records"): vol.All(
            [
                {
                    vol.Required("collection"): vol.In(COLLECTIONS),
                    vol.Required("id"): str,
                    vol.Required("data"): dict,
                }
            ],
            vol.Length(min=1, max=MAX_BATCH),
        ),
    }
)
@websocket_api.async_response
async def ws_push(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Write rows, all or none."""
    if (entry := _entry(hass, connection, msg)) is None:
        return
    if not can_write(entry, connection.user):
        connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "Read only")
        return
    try:
        kept = await entry.runtime_data.async_push(
            [Record(**record) for record in msg["records"]]
        )
    except InvalidRowError as err:
        connection.send_error(msg["id"], "refused", str(err))
        return
    connection.send_result(msg["id"], {"kept": kept})

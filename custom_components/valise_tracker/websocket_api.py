"""Commands of the page, for the users that the options accept."""

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .access import can_use
from .const import DOMAIN, PROTOCOL
from .schema import COLLECTIONS, InvalidRowError
from .store import Record, ValiseStore

MAX_BATCH = 200


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    for command in (ws_info, ws_subscribe, ws_fetch, ws_push):
        websocket_api.async_register_command(hass, command)


def _store(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> ValiseStore | None:
    """Return the data, or answer why the user cannot have it."""
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "Valises is not loaded")
        return None
    if not can_use(entries[0], connection.user):
        connection.send_error(
            msg["id"], websocket_api.ERR_UNAUTHORIZED, "Only for administrators"
        )
        return None
    return entries[0].runtime_data


@websocket_api.websocket_command({vol.Required("type"): "valise_tracker/info"})
@websocket_api.async_response
async def ws_info(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Give the versions and the state of the data."""
    integration = await async_get_integration(hass, DOMAIN)
    if store := _store(hass, connection, msg):
        connection.send_result(
            msg["id"],
            {
                "version": str(integration.version),
                "protocol": PROTOCOL,
                **store.info(),
            },
        )


@websocket_api.websocket_command({vol.Required("type"): "valise_tracker/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Send the state of the data now, then after each change."""
    if (store := _store(hass, connection, msg)) is None:
        return
    entry = hass.config_entries.async_loaded_entries(DOMAIN)[0]

    @callback
    def send() -> None:
        # The options may have changed since.
        if can_use(entry, connection.user):
            connection.send_event(msg["id"], store.info())

    connection.subscriptions[msg["id"]] = store.async_listen(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "valise_tracker/fetch",
        vol.Required("collection"): vol.In(COLLECTIONS),
        vol.Optional("after"): vol.Any(None, int),
    }
)
@callback
def ws_fetch(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Give the rows of a collection, or only those received after a date."""
    if store := _store(hass, connection, msg):
        connection.send_result(
            msg["id"], store.fetch(msg["collection"], msg.get("after"))
        )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "valise_tracker/push",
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
    if (store := _store(hass, connection, msg)) is None:
        return
    try:
        kept = await store.async_push([Record(**record) for record in msg["records"]])
    except InvalidRowError as err:
        connection.send_error(msg["id"], "refused", str(err))
        return
    connection.send_result(msg["id"], {"kept": kept})

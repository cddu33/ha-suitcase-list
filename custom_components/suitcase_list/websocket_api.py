"""Commands of the page, for the users that the options accept."""

import binascii
from base64 import b64decode, b64encode
from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.auth.models import User
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.loader import async_get_integration

from .access import ListAccess, can_manage, can_read, can_write
from .const import DOMAIN, FIRST_LIST, PROTOCOL
from .lists import ListError, ValiseConfigEntry, ValiseList
from .photos import MAX_BYTES
from .schema import COLLECTIONS, InvalidRowError
from .store import Record

MAX_BATCH = 200


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands."""
    for command in (
        ws_info,
        ws_subscribe,
        ws_fetch,
        ws_push,
        ws_put_photo,
        ws_get_photo,
        ws_lists,
        ws_create_list,
        ws_rename_list,
        ws_set_list_access,
        ws_reset_list,
        ws_delete_list,
        ws_list_users,
    ):
        websocket_api.async_register_command(hass, command)


type Connection = websocket_api.ActiveConnection
type Right = Callable[[ValiseConfigEntry, User, ListAccess], bool]

# Missing: the only one that an older page knows.
LIST_ID = {vol.Optional("list_id", default=FIRST_LIST): str}


def _entry(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> ValiseConfigEntry | None:
    """Return the integration, or answer that it is not ready."""
    if entries := hass.config_entries.async_loaded_entries(DOMAIN):
        return entries[0]
    connection.send_error(msg["id"], "not_loaded", "Suitcase List is not loaded")
    return None


def _refuse_access(connection: Connection, msg: dict[str, Any]) -> None:
    """Answer the same whether the list exists or not."""
    connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "No access")


def _open(
    hass: HomeAssistant,
    connection: Connection,
    msg: dict[str, Any],
    has_right: Right = can_read,
) -> tuple[ValiseConfigEntry, ValiseList] | None:
    """Return the list that the page names, or answer why it cannot be used."""
    if (entry := _entry(hass, connection, msg)) is None:
        return None
    found = entry.runtime_data.get(msg["list_id"])
    if found is None or not has_right(entry, connection.user, found.access):
        _refuse_access(connection, msg)
        return None
    return entry, found


async def _async_answer(
    connection: Connection, msg: dict[str, Any], change: Awaitable[Any]
) -> None:
    """Answer with the result of a change, or why it can never be done."""
    try:
        result = await change
    except (ListError, InvalidRowError) as err:
        connection.send_error(msg["id"], "refused", str(err))
    else:
        connection.send_result(msg["id"], {} if result is None else result)


def _state(entry: ValiseConfigEntry, found: ValiseList, user: User) -> dict[str, Any]:
    """Return the state of the data, and what this user can do with it."""
    state = found.store.info()
    exists = entry.runtime_data.get(found.id) is found
    if not (is_reader := exists and can_read(entry, user, found.access)):
        state["changes"] = {}
    return {
        **state,
        "can_read": is_reader,
        "can_write": exists and can_write(entry, user, found.access),
    }


@websocket_api.websocket_command(
    {vol.Required("type"): "suitcase_list/info", **LIST_ID}
)
@websocket_api.async_response
async def ws_info(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Give the versions and the state of the data."""
    integration = await async_get_integration(hass, DOMAIN)
    if opened := _open(hass, connection, msg):
        connection.send_result(
            msg["id"],
            {
                "version": str(integration.version),
                "protocol": PROTOCOL,
                **_state(*opened, connection.user),
            },
        )


@websocket_api.websocket_command(
    {vol.Required("type"): "suitcase_list/subscribe", **LIST_ID}
)
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Send the state of the data now, then after each change."""
    if (opened := _open(hass, connection, msg)) is None:
        return
    entry, found = opened
    had_access = True

    @callback
    def send() -> None:
        # The options may have changed since.
        nonlocal had_access
        state = _state(entry, found, connection.user)
        # The last event tells the page that it lost its access.
        if had_access or state["can_read"]:
            connection.send_event(msg["id"], state)
        had_access = state["can_read"]

    connection.subscriptions[msg["id"]] = found.store.async_listen(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/fetch",
        **LIST_ID,
        vol.Required("collection"): vol.In(COLLECTIONS),
        vol.Optional("after"): vol.Any(None, int),
    }
)
@callback
def ws_fetch(hass: HomeAssistant, connection: Connection, msg: dict[str, Any]) -> None:
    """Give the rows of a collection, or only those received after a date."""
    if opened := _open(hass, connection, msg):
        connection.send_result(
            msg["id"],
            opened[1].store.fetch(msg["collection"], msg.get("after")),
        )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/push",
        **LIST_ID,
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
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Write rows, all or none."""
    if (opened := _open(hass, connection, msg, can_write)) is None:
        return
    store = opened[1].store

    async def write() -> dict[str, Any]:
        records = [Record(**record) for record in msg["records"]]
        return {"kept": await store.async_push(records)}

    await _async_answer(connection, msg, write())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/put_photo",
        **LIST_ID,
        vol.Required("photo_id"): str,
        # In base64: 4 characters for 3 bytes.
        vol.Required("data"): vol.All(str, vol.Length(max=MAX_BYTES * 4 // 3 + 4)),
    }
)
@websocket_api.async_response
async def ws_put_photo(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Keep the image of a photo, sent before its row."""
    if (opened := _open(hass, connection, msg, can_write)) is None:
        return
    try:
        data = b64decode(msg["data"], validate=True)
    except binascii.Error as err:
        connection.send_error(msg["id"], "refused", str(err))
        return
    change = opened[1].store.async_put_photo(msg["photo_id"], data)
    await _async_answer(connection, msg, change)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/get_photo",
        **LIST_ID,
        vol.Required("photo_id"): str,
    }
)
@websocket_api.async_response
async def ws_get_photo(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Give the image of a photo, or None if it is not here."""
    if opened := _open(hass, connection, msg):
        data = await opened[1].store.async_photo(msg["photo_id"])
        connection.send_result(
            msg["id"], {"data": None if data is None else b64encode(data).decode()}
        )


# The lists themselves


def _describe(
    entry: ValiseConfigEntry, found: ValiseList, user: User
) -> dict[str, Any]:
    """Return what this user may know about a list that they can read."""
    is_manager = can_manage(entry, user, found.access)
    described: dict[str, Any] = {
        "id": found.id,
        "name": found.name,
        "is_restricted": found.access.is_restricted,
        "can_write": can_write(entry, user, found.access),
        "can_manage": is_manager,
    }
    if is_manager:
        described |= {
            "editors": sorted(found.access.editors),
            "viewers": sorted(found.access.viewers),
        }
    return described


def _lists_of(entry: ValiseConfigEntry, user: User) -> dict[str, Any]:
    return {
        "lists": [
            _describe(entry, found, user)
            for found in entry.runtime_data.all()
            if can_read(entry, user, found.access)
        ],
        "can_create": can_write(entry, user),
    }


@websocket_api.websocket_command({vol.Required("type"): "suitcase_list/lists"})
@callback
def ws_lists(hass: HomeAssistant, connection: Connection, msg: dict[str, Any]) -> None:
    """Send the lists that this user can read, now and after each change."""
    if (entry := _entry(hass, connection, msg)) is None:
        return
    sent: dict[str, Any] | None = None

    @callback
    def send() -> None:
        # Nothing at all about the others, not even that something happened.
        nonlocal sent
        if (lists := _lists_of(entry, connection.user)) != sent:
            sent = lists
            connection.send_event(msg["id"], lists)

    connection.subscriptions[msg["id"]] = entry.runtime_data.async_listen(send)
    connection.send_result(msg["id"])
    send()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/create_list",
        vol.Required("name"): str,
        vol.Optional("is_restricted", default=False): bool,
    }
)
@websocket_api.async_response
async def ws_create_list(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Create an empty list, for everybody or only for this user."""
    if (entry := _entry(hass, connection, msg)) is None:
        return
    if not can_write(entry, connection.user):
        _refuse_access(connection, msg)
        return

    async def create() -> dict[str, Any]:
        found = await entry.runtime_data.async_create(
            msg["name"], connection.user, is_restricted=msg["is_restricted"]
        )
        return _describe(entry, found, connection.user)

    await _async_answer(connection, msg, create())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/rename_list",
        vol.Required("list_id"): str,
        vol.Required("name"): str,
    }
)
@websocket_api.async_response
async def ws_rename_list(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Rename a list, as any other change of its content."""
    if (opened := _open(hass, connection, msg, can_write)) is None:
        return
    entry, found = opened
    change = entry.runtime_data.async_rename(found, msg["name"])
    await _async_answer(connection, msg, change)


async def _async_choices(
    hass: HomeAssistant, entry: ValiseConfigEntry, found: ValiseList
) -> list[User]:
    """Return those who can be chosen: the options must accept them.

    The administrators and the owner always have access.
    """
    return [
        user
        for user in await hass.auth.async_get_users()
        if user.is_active
        and not user.system_generated
        and not user.is_admin
        and user.id != found.access.owner
        and can_read(entry, user)
    ]


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/list_users",
        vol.Required("list_id"): str,
    }
)
@websocket_api.async_response
async def ws_list_users(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Give the names to choose from, only to who manages the list."""
    if (opened := _open(hass, connection, msg, can_manage)) is None:
        return
    entry, found = opened
    users = await _async_choices(hass, entry, found)
    connection.send_result(
        msg["id"],
        {
            "users": sorted(
                (
                    {
                        "id": user.id,
                        "name": user.name or "?",
                        "can_write": can_write(entry, user),
                    }
                    for user in users
                ),
                key=lambda user: str(user["name"]).casefold(),
            )
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/set_list_access",
        vol.Required("list_id"): str,
        vol.Required("is_restricted"): bool,
        vol.Optional("editors", default=list): [str],
        vol.Optional("viewers", default=list): [str],
    }
)
@websocket_api.async_response
async def ws_set_list_access(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Choose who can open a list."""
    if (opened := _open(hass, connection, msg, can_manage)) is None:
        return
    entry, found = opened
    # Those that can no longer be chosen, such as a deleted user, are forgotten.
    known = {user.id for user in await _async_choices(hass, entry, found)}
    change = entry.runtime_data.async_set_access(
        found,
        is_restricted=msg["is_restricted"],
        editors=known.intersection(msg["editors"]),
        viewers=known.intersection(msg["viewers"]),
    )
    await _async_answer(connection, msg, change)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/reset_list",
        vol.Required("list_id"): str,
    }
)
@websocket_api.async_response
async def ws_reset_list(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Empty a list for everybody. Its name and its access stay."""
    if (opened := _open(hass, connection, msg, can_manage)) is None:
        return
    await _async_answer(connection, msg, opened[1].store.async_reset())


@websocket_api.websocket_command(
    {
        vol.Required("type"): "suitcase_list/delete_list",
        vol.Required("list_id"): str,
    }
)
@websocket_api.async_response
async def ws_delete_list(
    hass: HomeAssistant, connection: Connection, msg: dict[str, Any]
) -> None:
    """Delete a list for everybody."""
    if (opened := _open(hass, connection, msg, can_manage)) is None:
        return
    entry, found = opened
    change = entry.runtime_data.async_delete(found)
    await _async_answer(connection, msg, change)

"""Suitcases, their contents, and a page to pack them together."""

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.util.hass_dict import HassKey

from . import websocket_api
from .const import DOMAIN
from .panel import async_add_panel, async_remove_panel, async_serve_files
from .reminders import ReminderSender
from .store import ValiseStore

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

DATA_URL: HassKey[str] = HassKey(DOMAIN)

type ValiseConfigEntry = ConfigEntry[ValiseStore]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register what Home Assistant cannot unregister: only once."""
    websocket_api.async_register(hass)
    hass.data[DATA_URL] = await async_serve_files(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ValiseConfigEntry) -> bool:
    """Read the data and show the page."""
    store = ValiseStore(hass)
    await store.async_load()
    entry.runtime_data = store
    reminders = ReminderSender(hass, entry, store)
    await reminders.async_start()
    entry.async_on_unload(reminders.async_stop)
    await async_add_panel(hass, hass.data[DATA_URL])
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ValiseConfigEntry) -> bool:
    """Hide the page. The data stays, even if the integration is removed."""
    async_remove_panel(hass)
    return True

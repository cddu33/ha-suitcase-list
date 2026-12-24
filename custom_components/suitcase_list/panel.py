"""The entry of the menu, and the files of its page."""

import json
import os
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.translation import async_get_translations

from .access import is_only_for_admins
from .const import (
    CONF_SIDEBAR_TITLE,
    DOMAIN,
    PANEL_ELEMENT,
    PANEL_URL,
    STATIC_URL,
)

# The page being rewritten with the elements of Home Assistant. It is shown next to
# the current one, and only where its developers ask for it.
NATIVE_VARIABLE = "SUITCASE_LIST_NATIVE"
NATIVE_URL = "suitcase-list-native"

FRONTEND = Path(__file__).parent / "frontend"


def _read_build() -> str:
    build = json.loads((FRONTEND / "build.json").read_text(encoding="utf-8"))
    return str(build["id"])


async def async_serve_files(hass: HomeAssistant) -> str:
    """Serve the page, and return its address.

    Browsers keep these files for a month: each build has its own address.
    """
    build = await hass.async_add_executor_job(_read_build)
    url = f"{STATIC_URL}/{build}"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(url, str(FRONTEND), cache_headers=True)]
    )
    return url


async def async_default_title(hass: HomeAssistant) -> str:
    """Return the name in the menu, in the language of Home Assistant."""
    translations = await async_get_translations(
        hass, hass.config.language, "common", [DOMAIN]
    )
    return translations[f"component.{DOMAIN}.common.sidebar_title"]


async def async_add_panel(hass: HomeAssistant, entry: ConfigEntry, url: str) -> None:
    """Add the entry to the menu, as the options ask."""
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=entry.options.get(CONF_SIDEBAR_TITLE)
        or await async_default_title(hass),
        sidebar_icon="mdi:bag-suitcase",
        module_url=f"{url}/panel.js",
        config={"app_url": f"{url}/app/index.html"},
        require_admin=is_only_for_admins(entry),
        # The page of the app goes to the edges of the screen.
        embed_iframe=False,
        # Otherwise Home Assistant adds the margins that panel.js already adds.
        handle_safe_area=True,
    )
    if NATIVE_VARIABLE in os.environ:
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=NATIVE_URL,
            webcomponent_name="suitcase-list-native-panel",
            sidebar_title="Suitcase List (native)",
            sidebar_icon="mdi:bag-suitcase-outline",
            module_url=f"{url}/native/panel.js",
            require_admin=is_only_for_admins(entry),
            embed_iframe=False,
            handle_safe_area=True,
        )


@callback
def async_remove_panel(hass: HomeAssistant) -> None:
    """Remove the entry from the menu."""
    frontend.async_remove_panel(hass, PANEL_URL)
    if NATIVE_VARIABLE in os.environ:
        frontend.async_remove_panel(hass, NATIVE_URL)

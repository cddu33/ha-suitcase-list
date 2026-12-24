"""Adds the integration from the interface, and changes its options."""

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    DeviceFilterSelectorConfig,
    DeviceSelector,
    DeviceSelectorConfig,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)

from .const import (
    CONF_EDITORS,
    CONF_MANAGE_ACCESS,
    CONF_NOTIFY_DEVICES,
    CONF_SIDEBAR_TITLE,
    CONF_VIEWERS,
    DOMAIN,
)
from .panel import async_default_title


async def _async_users(hass: HomeAssistant) -> list[SelectOptionDict]:
    """Return those who can receive rights: the administrators have them all."""
    return sorted(
        (
            SelectOptionDict(value=user.id, label=user.name or user.id)
            for user in await hass.auth.async_get_users()
            if user.is_active and not user.system_generated and not user.is_admin
        ),
        key=lambda option: option["label"].casefold(),
    )


def _schema(users: list[SelectOptionDict]) -> vol.Schema:
    several_users = SelectSelector(
        SelectSelectorConfig(
            options=users, multiple=True, mode=SelectSelectorMode.DROPDOWN
        )
    )
    return vol.Schema(
        {
            vol.Optional(CONF_NOTIFY_DEVICES, default=list): DeviceSelector(
                DeviceSelectorConfig(
                    multiple=True,
                    filter=DeviceFilterSelectorConfig(integration="mobile_app"),
                )
            ),
            vol.Optional(CONF_SIDEBAR_TITLE, default=""): TextSelector(),
            vol.Optional(CONF_MANAGE_ACCESS, default=False): BooleanSelector(),
            vol.Optional(CONF_EDITORS, default=list): several_users,
            vol.Optional(CONF_VIEWERS, default=list): several_users,
        }
    )


class ValiseConfigFlow(ConfigFlow, domain=DOMAIN):
    """Only asks for a confirmation."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm the installation."""
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Suitcase List", data={})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> ValiseOptionsFlow:
        """Return the page behind the "Configure" button."""
        return ValiseOptionsFlow()


class ValiseOptionsFlow(OptionsFlow):
    """Who is notified, who has access, and the name in the menu."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Show the options, or save them."""
        default_title = await async_default_title(self.hass)
        if user_input is not None:
            title = user_input[CONF_SIDEBAR_TITLE].strip()
            # Not kept: the default name follows the language.
            if title == default_title:
                title = ""
            return self.async_create_entry(
                data={**user_input, CONF_SIDEBAR_TITLE: title}
            )
        users = await _async_users(self.hass)
        known = {user["value"] for user in users}
        options = dict(self.config_entry.options)
        options[CONF_SIDEBAR_TITLE] = options.get(CONF_SIDEBAR_TITLE) or default_title
        for key in (CONF_EDITORS, CONF_VIEWERS):
            # The form refuses the users that no longer exist.
            options[key] = [user for user in options.get(key, ()) if user in known]
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(_schema(users), options),
        )

"""Adds the integration from the interface, and changes its options."""

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    DeviceFilterSelectorConfig,
    DeviceSelector,
    DeviceSelectorConfig,
    TextSelector,
)

from .const import (
    CONF_ADMIN_ONLY,
    CONF_NOTIFY_DEVICES,
    CONF_SIDEBAR_TITLE,
    DEFAULT_SIDEBAR_TITLE,
    DOMAIN,
)

OPTIONS_SCHEMA = vol.Schema(
    {
        vol.Optional(CONF_NOTIFY_DEVICES, default=list): DeviceSelector(
            DeviceSelectorConfig(
                multiple=True,
                filter=DeviceFilterSelectorConfig(integration="mobile_app"),
            )
        ),
        vol.Optional(CONF_SIDEBAR_TITLE, default=DEFAULT_SIDEBAR_TITLE): TextSelector(),
        vol.Optional(CONF_ADMIN_ONLY, default=False): BooleanSelector(),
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
        return self.async_create_entry(title="Valises", data={})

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
        if user_input is not None:
            title = user_input[CONF_SIDEBAR_TITLE].strip()
            return self.async_create_entry(
                data={**user_input, CONF_SIDEBAR_TITLE: title or DEFAULT_SIDEBAR_TITLE}
            )
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                OPTIONS_SCHEMA, self.config_entry.options
            ),
        )

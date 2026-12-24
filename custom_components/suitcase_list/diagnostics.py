"""What to join to a report: counts only, never a name nor a content."""

from typing import Any

from homeassistant.core import HomeAssistant

from .const import CONF_EDITORS, CONF_MANAGE_ACCESS, CONF_NOTIFY_DEVICES, CONF_VIEWERS
from .lists import ValiseConfigEntry
from .schema import COLLECTIONS


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ValiseConfigEntry
) -> dict[str, Any]:
    """Return the state of the lists and of the options."""
    options = entry.options
    return {
        "options": {
            "manages_access": options.get(CONF_MANAGE_ACCESS, False),
            "editors": len(options.get(CONF_EDITORS, ())),
            "viewers": len(options.get(CONF_VIEWERS, ())),
            "chosen_phones": len(options.get(CONF_NOTIFY_DEVICES, ())),
        },
        "lists": [
            {
                "is_restricted": found.access.is_restricted,
                "changes": found.store.info()["changes"],
                "rows": {name: len(found.store.active(name)) for name in COLLECTIONS},
                "reminders": found.reminders.diagnostics(),
            }
            for found in entry.runtime_data.all()
        ],
    }

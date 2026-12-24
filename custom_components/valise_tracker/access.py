"""Who can see and change the lists."""

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback

from .const import CONF_ADMIN_ONLY


@callback
def can_use(entry: ConfigEntry, user: User) -> bool:
    """Return whether the options let this user open the lists."""
    return user.is_admin or not entry.options.get(CONF_ADMIN_ONLY, False)

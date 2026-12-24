"""Who can see and change the lists.

Without the option, every user can. With it, the administrators can do anything,
the editors change the lists, the viewers read them, and nobody else has access.
"""

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback

from .const import CONF_EDITORS, CONF_MANAGE_ACCESS, CONF_VIEWERS


@callback
def _has_role(entry: ConfigEntry, user: User | None, *roles: str) -> bool:
    if not entry.options.get(CONF_MANAGE_ACCESS, False):
        return True
    if user is None:
        return False
    return user.is_admin or any(user.id in entry.options.get(r, ()) for r in roles)


@callback
def can_read(entry: ConfigEntry, user: User | None) -> bool:
    """Return whether this user sees the lists. None: the user is not known."""
    return _has_role(entry, user, CONF_EDITORS, CONF_VIEWERS)


@callback
def can_write(entry: ConfigEntry, user: User | None) -> bool:
    """Return whether this user changes the lists. None: the user is not known."""
    return _has_role(entry, user, CONF_EDITORS)


@callback
def is_only_for_admins(entry: ConfigEntry) -> bool:
    """Return whether nobody else has access.

    Home Assistant cannot hide the entry of the menu for some users only.
    """
    options = entry.options
    return bool(
        options.get(CONF_MANAGE_ACCESS)
        and not options.get(CONF_EDITORS)
        and not options.get(CONF_VIEWERS)
    )

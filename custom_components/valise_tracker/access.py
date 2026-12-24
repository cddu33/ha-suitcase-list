"""Who can see and change the lists.

Without the option, every user can. With it, the administrators can do anything,
the editors change the lists, the viewers read them, and nobody else has access.

A list can then be restricted to some of these users: this only removes rights,
except to the administrators.
"""

from dataclasses import dataclass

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


@dataclass(frozen=True, slots=True)
class ListAccess:
    """Who can open a list, by identifier of user."""

    # Who created it: never locked out, and manages it with the administrators.
    owner: str | None = None
    # Otherwise, everybody that the options accept.
    is_restricted: bool = False
    editors: frozenset[str] = frozenset()
    viewers: frozenset[str] = frozenset()

    def accepts(self, user: User | None, *, to_write: bool) -> bool:
        """Return whether the list lets this user in. None: not known."""
        if not self.is_restricted:
            return True
        if user is None:
            return False
        return (
            user.is_admin
            or user.id == self.owner
            or user.id in self.editors
            or (not to_write and user.id in self.viewers)
        )


EVERYONE = ListAccess()


@callback
def can_read(
    entry: ConfigEntry, user: User | None, access: ListAccess = EVERYONE
) -> bool:
    """Return whether this user sees the list. None: the user is not known."""
    return _has_role(entry, user, CONF_EDITORS, CONF_VIEWERS) and access.accepts(
        user, to_write=False
    )


@callback
def can_write(
    entry: ConfigEntry, user: User | None, access: ListAccess = EVERYONE
) -> bool:
    """Return whether this user changes the list. None: the user is not known."""
    return _has_role(entry, user, CONF_EDITORS) and access.accepts(user, to_write=True)


@callback
def can_manage(entry: ConfigEntry, user: User, access: ListAccess) -> bool:
    """Return whether this user chooses who opens the list, or deletes it."""
    return can_write(entry, user, access) and (user.is_admin or user.id == access.owner)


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

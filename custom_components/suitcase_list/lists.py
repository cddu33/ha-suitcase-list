"""The lists: each one has its own rows, reminders and access.

The first one existed before the others: it keeps its files and its identifiers,
so nothing has to be moved.
"""

import asyncio
import re
from collections.abc import Callable
from dataclasses import dataclass, replace
from pathlib import Path
from typing import Any, Final, TypedDict
from uuid import uuid4

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store

from .access import ListAccess
from .const import DOMAIN, FIRST_LIST
from .reminders import ReminderSender
from .store import ValiseStore

STORAGE_KEY: Final = f"{DOMAIN}.lists"
STORAGE_VERSION: Final = 1

LIST_FILE: Final = re.compile(rf"{re.escape(DOMAIN)}\.list_[0-9a-f]{{32}}")
RECOVERED_NAME: Final = "Recovered list"

MAX_LISTS: Final = 50
MAX_NAME: Final = 60


type ValiseConfigEntry = ConfigEntry[ValiseLists]


class ListError(Exception):
    """Something that can never be done. The message never tells about another list."""


class StoredList(TypedDict):
    """A list in the file."""

    id: str
    # None: the first list, until it is renamed.
    name: str | None
    owner: str | None
    is_restricted: bool
    editors: list[str]
    viewers: list[str]


class StoredLists(TypedDict):
    """Content of the file."""

    lists: list[StoredList]
    # Lists whose files may still have to be deleted.
    deleted: list[str]


@dataclass(slots=True)
class ValiseList:
    """A list in use."""

    id: str
    name: str | None
    access: ListAccess
    store: ValiseStore
    reminders: ReminderSender

    def to_stored(self) -> StoredList:
        """Return what the file keeps."""
        return {
            "id": self.id,
            "name": self.name,
            "owner": self.access.owner,
            "is_restricted": self.access.is_restricted,
            "editors": sorted(self.access.editors),
            "viewers": sorted(self.access.viewers),
        }


class ValiseLists:
    """Creates, changes and deletes the lists, one operation at a time.

    The file of a new list is written before its name, and the name of a deleted
    one disappears before its files: a sudden stop never leaves half a list.
    """

    def __init__(self, hass: HomeAssistant, entry: ValiseConfigEntry) -> None:
        """Prepare the file; nothing is read before async_load."""
        self._hass = hass
        self._entry = entry
        self._file: Store[StoredLists] = Store(
            hass, STORAGE_VERSION, STORAGE_KEY, private=True, atomic_writes=True
        )
        self._lists: dict[str, ValiseList] = {}
        self._deleted: list[str] = []
        self._listeners: set[Callable[[], None]] = set()
        self._lock = asyncio.Lock()

    async def async_load(self) -> None:
        """Read the lists; the first time, there is only the one of before."""
        stored = await self._file.async_load()
        if stored is None:
            found = await self._hass.async_add_executor_job(
                _find_lost_lists, Path(self._file.path)
            )
            # Nobody knows any more who could open them: only administrators do,
            # until they choose again.
            access = ListAccess(is_restricted=found is not None)
            stored = {
                "lists": [
                    _new(FIRST_LIST, None, access),
                    *(
                        _new(list_id, f"{RECOVERED_NAME} {number}", access)
                        for number, list_id in enumerate(found or (), 1)
                    ),
                ],
                "deleted": [],
            }
            await self._file.async_save(stored)
        self._deleted = list(stored["deleted"])
        for row in stored["lists"]:
            access = ListAccess(
                owner=row["owner"],
                is_restricted=row["is_restricted"],
                editors=frozenset(row["editors"]),
                viewers=frozenset(row["viewers"]),
            )
            self._lists[row["id"]] = await self._async_open(
                row["id"], row["name"], access
            )
        if self._deleted:
            self._deleted = [
                list_id
                for list_id in self._deleted
                if not await self._async_delete_files(
                    self._build(list_id, None, ListAccess())
                )
            ]
            await self._async_save(self._lists)

    @callback
    def async_stop(self) -> None:
        """Send no reminder any more."""
        for valise_list in self._lists.values():
            valise_list.reminders.async_stop()

    @callback
    def all(self) -> list[ValiseList]:
        """Return the lists, in their order of creation."""
        return list(self._lists.values())

    @callback
    def get(self, list_id: str) -> ValiseList | None:
        """Return a list, or None if it does not exist."""
        return self._lists.get(list_id)

    # Changes

    async def async_create(
        self, name: str, user: User, *, is_restricted: bool
    ) -> ValiseList:
        """Create an empty list, which this user can always manage."""
        name = _checked(name)
        async with self._lock:
            if len(self._lists) >= MAX_LISTS:
                raise ListError("too many lists")
            access = ListAccess(owner=user.id, is_restricted=is_restricted)
            valise_list = await self._async_open(uuid4().hex, name, access)
            lists = {**self._lists, valise_list.id: valise_list}
            try:
                await self._async_save(lists)
            except BaseException:
                valise_list.reminders.async_stop()
                raise
            self._lists = lists
        self._notify()
        return valise_list

    async def async_rename(self, valise_list: ValiseList, name: str) -> None:
        """Change the name."""
        name = _checked(name)
        await self._async_change(valise_list, name=name)

    async def async_set_access(
        self,
        valise_list: ValiseList,
        *,
        is_restricted: bool,
        editors: set[str],
        viewers: set[str],
    ) -> None:
        """Change who can open the list. Its owner always can."""
        owner = {valise_list.access.owner}
        await self._async_change(
            valise_list,
            access=replace(
                valise_list.access,
                is_restricted=is_restricted,
                editors=frozenset(editors - owner),
                viewers=frozenset(viewers - editors - owner),
            ),
        )

    async def _async_change(self, valise_list: ValiseList, **values: Any) -> None:
        async with self._lock:
            if self._lists.get(valise_list.id) is not valise_list:
                raise ListError("deleted")
            changed = replace(valise_list, **values)
            store = valise_list.store
            # The photos leave the library before the list is said to be private.
            if changed.access.is_restricted:
                await store.async_set_restricted(True)
            try:
                await self._async_save({**self._lists, valise_list.id: changed})
            except BaseException:
                await store.async_set_restricted(valise_list.access.is_restricted)
                raise
            # The same object: the open pages and the reminders have it.
            valise_list.name = changed.name
            valise_list.access = changed.access
            valise_list.reminders.name = changed.name
            valise_list.reminders.access = changed.access
            store.name = changed.name
            # And they only go there once everybody can open it.
            await store.async_set_restricted(changed.access.is_restricted)
        valise_list.store.async_notify()
        self._notify()

    async def async_delete(self, valise_list: ValiseList) -> None:
        """Delete a list and its files, unless it is the only one."""
        async with self._lock:
            if self._lists.get(valise_list.id) is not valise_list:
                raise ListError("deleted")
            if len(self._lists) == 1:
                raise ListError("last list")
            lists = {
                key: value
                for key, value in self._lists.items()
                if value is not valise_list
            }
            self._deleted.append(valise_list.id)
            try:
                await self._async_save(lists)
            except BaseException:
                self._deleted.remove(valise_list.id)
                raise
            self._lists = lists
            # The open pages learn that it is gone.
            valise_list.store.async_notify()
            self._notify()
            # Otherwise, the next start tries again.
            if await self._async_delete_files(valise_list):
                self._deleted.remove(valise_list.id)
                await self._async_save(lists)

    # Files

    def _build(self, list_id: str, name: str | None, access: ListAccess) -> ValiseList:
        store = ValiseStore(
            self._hass, list_id, name=name, is_restricted=access.is_restricted
        )
        reminders = ReminderSender(
            self._hass, self._entry, store, list_id=list_id, name=name, access=access
        )
        return ValiseList(list_id, name, access, store, reminders)

    async def _async_open(
        self, list_id: str, name: str | None, access: ListAccess
    ) -> ValiseList:
        valise_list = self._build(list_id, name, access)
        await valise_list.store.async_load()
        await valise_list.reminders.async_start()
        return valise_list

    async def _async_delete_files(self, valise_list: ValiseList) -> bool:
        """Return whether nothing is left."""
        await valise_list.reminders.async_remove()
        return await valise_list.store.async_remove()

    async def _async_save(self, lists: dict[str, ValiseList]) -> None:
        await self._file.async_save(
            {
                "lists": [value.to_stored() for value in lists.values()],
                "deleted": list(self._deleted),
            }
        )

    # Listeners

    @callback
    def async_options_changed(self) -> None:
        """Tell everybody which rights they have now."""
        for valise_list in self.all():
            valise_list.store.async_notify()
        self._notify()

    @callback
    def _notify(self) -> None:
        for listener in list(self._listeners):
            listener()

    @callback
    def async_listen(self, listener: Callable[[], None]) -> Callable[[], None]:
        """Call the listener when a list, its name or its access changes."""
        self._listeners.add(listener)
        return lambda: self._listeners.discard(listener)


def _find_lost_lists(path: Path) -> list[str] | None:
    """Return the lists whose names and rights were lost, or None at first start.

    Home Assistant sets a damaged file aside, then answers that there is none. The
    first list has its own file, and is not in the result.
    """
    prefix = f"{DOMAIN}.list_"
    others = sorted(
        file.name.removeprefix(prefix)
        for file in path.parent.glob(f"{prefix}*")
        if LIST_FILE.fullmatch(file.name)
    )
    is_damaged = any(path.parent.glob(f"{path.name}.corrupt.*"))
    return others if others or is_damaged else None


def _new(list_id: str, name: str | None, access: ListAccess) -> StoredList:
    return {
        "id": list_id,
        "name": name,
        "owner": access.owner,
        "is_restricted": access.is_restricted,
        "editors": [],
        "viewers": [],
    }


def _checked(name: str) -> str:
    """Return the name without useless spaces."""
    name = " ".join(name.split())
    if not name or len(name) > MAX_NAME or not name.isprintable():
        raise ListError("wrong name")
    return name

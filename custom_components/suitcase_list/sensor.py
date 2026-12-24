"""Progress of the packing and departure, for automations and dashboards."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import ValiseConfigEntry
from .const import DOMAIN
from .schema import Row
from .store import ValiseStore

PARALLEL_UPDATES = 0


def _active(store: ValiseStore, collection: str) -> dict[str, Row]:
    rows = store.fetch(collection)["rows"]
    return {row_id: row for row_id, row in rows.items() if row["deletedAt"] is None}


def _count(store: ValiseStore) -> tuple[int, int]:
    """Return the planned and the remaining pieces, as the app counts them.

    Item by item: two extra socks do not make up for a missing passport.
    """
    suitcases = _active(store, "suitcases")
    packed: dict[str, int] = {}
    for link_id, link in _active(store, "itemSuitcases").items():
        # An item without a suitcase has a row among them, with its identifier.
        item_id, suitcase_id = link_id.split("_")
        if suitcase_id in suitcases:
            packed[item_id] = packed.get(item_id, 0) + link["quantity"]
    planned = remaining = 0
    for item_id, item in _active(store, "items").items():
        planned += item["plannedQuantity"]
        remaining += max(item["plannedQuantity"] - packed.get(item_id, 0), 0)
    return planned, remaining


def _remaining(store: ValiseStore) -> int:
    return _count(store)[1]


def _progress(store: ValiseStore) -> int | None:
    """Return a percentage, rounded down: 100 means that nothing is missing."""
    planned, remaining = _count(store)
    return (planned - remaining) * 100 // planned if planned else None


def _departure(store: ValiseStore) -> datetime | None:
    row = _active(store, "departures").get("departure")
    if row is None:
        return None
    return datetime.fromisoformat(row["leavesAt"]).replace(
        tzinfo=dt_util.get_default_time_zone()
    )


@dataclass(frozen=True, kw_only=True)
class ValiseSensorDescription(SensorEntityDescription):
    """A sensor and how to compute it."""

    value: Callable[[ValiseStore], int | datetime | None]


SENSORS = (
    ValiseSensorDescription(
        key="remaining",
        translation_key="remaining",
        state_class=SensorStateClass.MEASUREMENT,
        value=_remaining,
    ),
    ValiseSensorDescription(
        key="progress",
        translation_key="progress",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        value=_progress,
    ),
    ValiseSensorDescription(
        key="departure",
        translation_key="departure",
        device_class=SensorDeviceClass.TIMESTAMP,
        value=_departure,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ValiseConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors."""
    async_add_entities(ValiseSensor(entry, description) for description in SENSORS)


class ValiseSensor(SensorEntity):
    """A value computed from the lists after each change."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    entity_description: ValiseSensorDescription

    def __init__(
        self, entry: ValiseConfigEntry, description: ValiseSensorDescription
    ) -> None:
        """Prepare the sensor."""
        self.entity_description = description
        self._store = entry.runtime_data
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name="Suitcase List",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        """Follow the changes."""
        self.async_on_remove(self._store.async_listen(self.async_write_ha_state))

    @property
    def native_value(self) -> int | datetime | None:
        """Return the current value."""
        return self.entity_description.value(self._store)

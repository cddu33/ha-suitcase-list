"""The file to join to a report."""

import json

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.diagnostics import (
    get_diagnostics_for_config_entry,
)
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from .common import item, push, suitcase


async def test_diagnostics(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client: ClientSessionGenerator,
) -> None:
    """It counts the rows, and says nothing about their content."""
    await push(hass, entry, suitcase(), item())
    found = await get_diagnostics_for_config_entry(hass, hass_client, entry)
    [first] = found["lists"]
    assert first["rows"]["items"] == first["rows"]["suitcases"] == 1
    assert first["reminders"]["is_ready"]
    text = json.dumps(found)
    assert "Pull" not in text
    assert "Valise" not in text

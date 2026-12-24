"""Shared by the tests of the reminders."""

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from ..common import push, suitcase
from ..phones import Phones


@pytest.fixture
async def entry(
    hass: HomeAssistant, phones: Phones, entry: MockConfigEntry
) -> MockConfigEntry:
    """Install the integration once the phones and the date are there.

    With a suitcase to pack in.
    """
    await push(hass, entry, suitcase())
    return entry

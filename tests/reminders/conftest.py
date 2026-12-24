"""Shared by the tests of the reminders."""

import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from ..phones import Phones


@pytest.fixture
def entry(phones: Phones, entry: MockConfigEntry) -> MockConfigEntry:
    """Install the integration once the phones and the date are there."""
    return entry

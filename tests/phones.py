"""Phones that receive the reminders."""

from datetime import timedelta
from typing import Any
from zoneinfo import ZoneInfo

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import (
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.suitcase_list.reminders import (
    EVENT_ACTION,
)

from .common import row, uid

PARIS = ZoneInfo("Europe/Paris")
PUSH = "https://push.example.com/"
REMINDER = uid(5)
CLEARED = {"clear_notification"}


class Phones:
    """What the phones received, through the real mobile_app integration."""

    def __init__(self, mock: AiohttpClientMocker) -> None:
        """Read the requests of this mock."""
        self._mock = mock

    def take(self) -> list[tuple[str, dict[str, Any]]]:
        """Return the new notifications, with their phone."""
        calls = [(str(c[1]).removeprefix(PUSH), c[2]) for c in self._mock.mock_calls]
        self._mock.mock_calls.clear()
        return sorted(calls, key=lambda call: call[0])

    def titles(self) -> list[tuple[str, str]]:
        """Return the phones and the titles, or the order to clear."""
        return [(phone, c.get("title", c["message"])) for phone, c in self.take()]


def reminder(version: int = 1000, **values: Any) -> dict[str, Any]:
    """Return a reminder at 10:30."""
    return row(
        "reminders",
        REMINDER,
        version,
        **{
            "label": "Passeports",
            "scheduledAt": "2026-07-01T10:30",
            "minutesBeforeDeparture": None,
            "isDone": False,
            **values,
        },
    )


async def wait(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, minutes: float
) -> None:
    """Let the time pass."""
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def answer(hass: HomeAssistant, action: str, key: str = "action") -> None:
    """Tap a button."""
    hass.bus.async_fire(EVENT_ACTION, {key: action + REMINDER})
    await hass.async_block_till_done()

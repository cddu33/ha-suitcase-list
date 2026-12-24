"""Shared by all the tests."""

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.auth.const import GROUP_ID_ADMIN, GROUP_ID_USER
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.suitcase_list.const import DOMAIN

from .pages import Page
from .phones import PUSH, Phones


@pytest.fixture(autouse=True)
def _custom_integrations(enable_custom_integrations: None) -> None:
    """Let Home Assistant load this integration."""


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def pages(
    hass: HomeAssistant, entry: MockConfigEntry, hass_ws_client: WebSocketGenerator
) -> dict[str, Page]:
    """Open a page for an administrator and three members of the family."""
    pages = {}
    for name in ("admin", "anna", "ben", "carl"):
        group = GROUP_ID_ADMIN if name == "admin" else GROUP_ID_USER
        user = await hass.auth.async_create_user(name, group_ids=[group])
        token = await hass.auth.async_create_refresh_token(user, "https://client/")
        ws = await hass_ws_client(hass, hass.auth.async_create_access_token(token))
        pages[name] = Page(ws, user)
    return pages


@pytest.fixture
async def phones(
    hass: HomeAssistant,
    aioclient_mock: AiohttpClientMocker,
    freezer: FrozenDateTimeFactory,
) -> Phones:
    """Two phones, on July 1st at 10:00 in Paris."""
    freezer.move_to("2026-07-01T08:00:00Z")
    await hass.config.async_update(time_zone="Europe/Paris", language="fr")
    for name in ("anna", "ben"):
        aioclient_mock.post(PUSH + name, json={}, status=201)
        MockConfigEntry(
            domain="mobile_app",
            title=name,
            data={
                "app_data": {"push_token": name, "push_url": PUSH + name},
                "app_id": "io.homeassistant.companion.android",
                "app_name": "Home Assistant",
                "app_version": "2026.12.1",
                "device_id": f"id-{name}",
                "device_name": name,
                "manufacturer": "Google",
                "model": "Pixel",
                "os_name": "Android",
                "os_version": "16",
                "supports_encryption": False,
                "user_id": "",
                "webhook_id": f"hook-{name}",
            },
        ).add_to_hass(hass)
    assert await async_setup_component(hass, "mobile_app", {})
    await hass.async_block_till_done()
    return Phones(aioclient_mock)

"""Texts of Home Assistant, in the languages of the page."""

import json
import string
from pathlib import Path
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers.translation import async_get_translations

from custom_components.suitcase_list.const import DOMAIN
from custom_components.suitcase_list.export import LANGUAGES

FILES = {
    file.stem: file
    for file in Path(__file__)
    .parents[1]
    .glob(f"custom_components/{DOMAIN}/translations/*.json")
}


def flatten(texts: dict[str, Any], prefix: str = "") -> dict[str, str]:
    """Return each text with the path of its key."""
    flat: dict[str, str] = {}
    for key, value in texts.items():
        if isinstance(value, dict):
            flat |= flatten(value, f"{prefix}{key}.")
        else:
            flat[prefix + key] = value
    return flat


def placeholders(text: str) -> set[str]:
    """Return the names between braces."""
    return {name for _, name, _, _ in string.Formatter().parse(text) if name}


def test_languages() -> None:
    """All those of the page, and the variants that Home Assistant offers.

    It never looks for "pt" when the language is "pt-BR": only for English.
    """
    assert FILES.keys() == {*LANGUAGES, "es-419", "pt-BR"}


@pytest.mark.parametrize("language", sorted(FILES))
def test_same_keys(language: str) -> None:
    """No text is missing, empty, or has other placeholders."""
    english = flatten(json.loads(FILES["en"].read_text(encoding="utf-8")))
    texts = flatten(json.loads(FILES[language].read_text(encoding="utf-8")))
    assert list(texts) == list(english)
    for key, text in texts.items():
        assert text.strip(), key
        assert placeholders(text) == placeholders(english[key]), key


@pytest.mark.usefixtures("enable_custom_integrations")
@pytest.mark.parametrize(
    ("language", "done"),
    [("de", "Erledigt"), ("pt-BR", "Feito"), ("es-419", "Hecho"), ("sv", "Done")],
)
async def test_loaded(hass: HomeAssistant, language: str, done: str) -> None:
    """Home Assistant finds them, or uses English."""
    texts = await async_get_translations(hass, language, "common", [DOMAIN])
    assert texts[f"component.{DOMAIN}.common.reminder_done"] == done

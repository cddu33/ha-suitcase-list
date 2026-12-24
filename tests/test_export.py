"""Download of all the lists."""

import json
from typing import Any

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.auth.models import User
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockUser
from pytest_homeassistant_custom_component.typing import (
    ClientSessionGenerator,
    WebSocketGenerator,
)

from custom_components.suitcase_list.const import DOMAIN, FIRST_LIST
from custom_components.suitcase_list.store import DEFAULT_REMINDER, Record

from .common import item, now_ms, row, suitcase, uid

URL = "/api/suitcase_list/export"

SHIRT = uid(2)
STROLLER = uid(3)
ZOE = uid(4)
REMINDER = uid(5)


@pytest.fixture
async def entry(hass: HomeAssistant) -> MockConfigEntry:
    """Install the integration."""
    entry = MockConfigEntry(domain=DOMAIN, title="Suitcase List")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    return entry


async def push(entry: MockConfigEntry, *records: dict[str, Any]) -> None:
    """Write rows."""
    await entry.runtime_data.get(FIRST_LIST).store.async_push(
        [Record(**record) for record in records]
    )


def placement(number: int, suitcase_id: str) -> dict[str, Any]:
    """Return a number on the drawing of the car."""
    return row("trunkPlacements", suitcase_id, number=number, x=0.25, y=1, place="car")


@pytest.fixture
def _before_departure(freezer: FrozenDateTimeFactory) -> None:
    """No reminder is due yet."""
    freezer.move_to("2026-07-01T08:00:00Z")


# First, so that the access token has this date too.
@pytest.mark.usefixtures("_before_departure")
async def test_content(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client: ClientSessionGenerator,
) -> None:
    """Everything that is still there is written, as the app reads it."""
    hass.config.language = "pt-BR"
    stroller = item(
        name="Poussette", ownerId=uid(9), plannedQuantity=1, plannedSuitcaseId=STROLLER
    )
    gone = {"deletedAt": 1000}
    await push(
        entry,
        row("persons", ZOE, name="Zoé", colorKey=None),
        suitcase(),
        suitcase(8, name="", **gone),
        suitcase(3, name="Poussette"),
        item(ownerId=ZOE),
        {**stroller, "id": STROLLER},
        row("itemSuitcases", f"{SHIRT}_{uid(1)}", quantity=2),
        row("itemSuitcases", f"{SHIRT}_{uid(8)}", quantity=1),
        row("itemSuitcases", f"{STROLLER}_{STROLLER}", quantity=1),
        placement(1, uid(1)),
        placement(2, STROLLER),
        placement(3, uid(8)),
        row("departures", "departure", leavesAt="2026-07-05T08:00"),
        row(
            "reminders",
            REMINDER,
            label="",
            scheduledAt=None,
            minutesBeforeDeparture=60,
            isDone=False,
        ),
        row("reminderItems", f"{REMINDER}_{SHIRT}"),
        row("reminderItems", f"{REMINDER}_{uid(9)}"),
    )

    response = await (await hass_client()).get(URL)
    assert response.status == 200
    assert response.headers["Cache-Control"] == "no-store"
    content = json.loads(await response.read())
    assert content.pop("exportedAt").endswith("Z")
    # The same text is read by `ha_export_test.dart`, in the app.
    assert content == {
        "format": "valise-tracker-export",
        "version": 1,
        "language": "pt",
        "persons": [{"id": ZOE, "name": "Zoé", "color": None}],
        "suitcases": [{"id": uid(1), "name": "Valise bleue", "location": None}],
        "items": [
            {
                "id": SHIRT,
                "name": "Pull",
                "nameIsCustom": True,
                "catalogKey": None,
                "category": "clothing",
                "ownerId": ZOE,
                "plannedQuantity": 2,
                "plannedSuitcaseId": uid(1),
                "isLoose": False,
                "loadedQuantity": 0,
            },
            {
                "id": STROLLER,
                "name": "Poussette",
                "nameIsCustom": True,
                "catalogKey": None,
                "category": "clothing",
                "ownerId": None,
                "plannedQuantity": 1,
                "plannedSuitcaseId": None,
                "isLoose": True,
                "loadedQuantity": 1,
            },
        ],
        "packed": [{"itemId": SHIRT, "suitcaseId": uid(1), "quantity": 2}],
        "placements": [
            {
                "suitcaseId": uid(1),
                "itemId": None,
                "place": "car",
                "number": 1,
                "x": 0.25,
                "y": 1,
            },
            {
                "suitcaseId": None,
                "itemId": STROLLER,
                "place": "car",
                "number": 2,
                "x": 0.25,
                "y": 1,
            },
        ],
        "departure": "2026-07-05T08:00",
        "reminders": [
            {
                "id": DEFAULT_REMINDER,
                "label": "",
                "scheduledAt": None,
                "minutesBeforeDeparture": 30,
                "isDone": False,
                "isPersonal": False,
                "itemIds": [],
            },
            {
                "id": REMINDER,
                "label": "",
                "scheduledAt": None,
                "minutesBeforeDeparture": 60,
                "isDone": False,
                "isPersonal": False,
                "itemIds": [SHIRT],
            },
        ],
        "photos": [],
    }


async def test_deleted_departure(
    hass: HomeAssistant, entry: MockConfigEntry, hass_client: ClientSessionGenerator
) -> None:
    """An unknown language does not prevent the export."""
    hass.config.language = "sv"
    now = now_ms()
    await push(entry, row("departures", "departure", now, leavesAt=None, deletedAt=now))
    content = await (await (await hass_client()).get(URL)).json()
    assert content["departure"] is None
    assert content["language"] == "en"


async def test_signed_address(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """The browser downloads without a token, only with a signed address."""
    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id({"type": "auth/sign_path", "path": URL})
    path = (await ws.receive_json())["result"]["path"]
    client = await hass_client_no_auth()
    assert (await client.get(URL)).status == 401
    response = await client.get(path)
    assert response.status == 200
    assert response.content_disposition is not None
    assert response.content_disposition.type == "attachment"
    name = response.content_disposition.filename
    assert name is not None
    assert name.startswith("suitcase-list-20")
    assert name.endswith(".json")


async def test_access(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    hass_client: ClientSessionGenerator,
    hass_admin_user: User,
) -> None:
    """The rights also protect the file."""
    hass.config_entries.async_update_entry(entry, options={"manage_access": True})
    client = await hass_client()
    assert (await client.get(URL)).status == 200
    hass_admin_user.groups = []
    assert (await client.get(URL)).status == 401


async def test_one_list(
    entry: MockConfigEntry, hass_client: ClientSessionGenerator, hass_admin_user: User
) -> None:
    """The file has one list, and its access protects it."""
    lists = entry.runtime_data
    other = MockUser(name="Anna")
    ski = await lists.async_create("Été à la mer", other, is_restricted=True)
    await push(entry, suitcase())
    client = await hass_client()
    response = await client.get(URL, params={"list_id": ski.id})
    assert (await response.json())["suitcases"] == []
    assert response.content_disposition is not None
    assert "suitcase-list-ete-a-la-mer-20" in str(response.content_disposition.filename)
    hass_admin_user.groups = []
    for list_id in (ski.id, "unknown"):
        response = await client.get(URL, params={"list_id": list_id})
        assert response.status == 401
    assert (await client.get(URL)).status == 200


async def test_not_loaded(
    hass: HomeAssistant, entry: MockConfigEntry, hass_client: ClientSessionGenerator
) -> None:
    """The address stays when the integration is disabled."""
    client = await hass_client()
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert (await client.get(URL)).status == 503

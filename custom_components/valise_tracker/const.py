"""Constants of the Valises integration."""

from typing import Final

DOMAIN: Final = "valise_tracker"

# Version of the exchanges with the page. Increase it when an older page could no
# longer work with this integration.
PROTOCOL: Final = 1

PANEL_URL: Final = "valises"
PANEL_ELEMENT: Final = "valise-tracker-panel"
STATIC_URL: Final = "/valise_tracker_static"

# Options of the integration.
# Phones that receive the reminders, by identifier of device. Empty: all of them.
CONF_NOTIFY_DEVICES: Final = "notify_devices"
CONF_ADMIN_ONLY: Final = "admin_only"
CONF_SIDEBAR_TITLE: Final = "sidebar_title"

DEFAULT_SIDEBAR_TITLE: Final = "Valises"

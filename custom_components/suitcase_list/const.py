"""Constants of the Suitcase List integration."""

from typing import Final

DOMAIN: Final = "suitcase_list"

# Version of the exchanges with the page. Increase it when an older page could no
# longer work with this integration.
PROTOCOL: Final = 1

# The list that existed before there could be several. A page that names no list
# means this one, always: its changes must never go to another one.
FIRST_LIST: Final = "first"

PANEL_URL: Final = "suitcase-list"
# Not "suitcase-list-panel", the name until 0.4: a browser that still has that page
# open could not give its name to another one.
PANEL_ELEMENT: Final = "suitcase-list-page"
STATIC_URL: Final = "/suitcase_list_static"

# Options of the integration.
# Phones that receive the reminders, by identifier of device. Empty: all of them.
CONF_NOTIFY_DEVICES: Final = "notify_devices"
# Whether the rights depend on the user; then the identifiers of the users who
# change the lists, and of those who only read them.
CONF_MANAGE_ACCESS: Final = "manage_access"
CONF_EDITORS: Final = "editors"
CONF_VIEWERS: Final = "viewers"
# Empty: the name in the language of Home Assistant.
CONF_SIDEBAR_TITLE: Final = "sidebar_title"

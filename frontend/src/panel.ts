import { createLists } from "./data";
import type { Hass, Lists } from "./data/types";
import type { HaRoute } from "./ui/route";
import { SlShell } from "./ui/shell";

/** The element that Home Assistant creates for the entry of its menu. */
class SuitcaseListNativePanel extends HTMLElement {
  private shell = new SlShell();
  private lists?: Lists;

  set hass(hass: Hass) {
    this.shell.hass = hass;
    this.lists ??= createLists(hass);
    this.shell.lists = this.lists;
  }

  set narrow(narrow: boolean) {
    this.shell.narrow = narrow;
  }

  set route(route: HaRoute) {
    this.shell.route = route;
  }

  // Home Assistant removes a page left in the background, then puts it back.
  connectedCallback(): void {
    this.replaceChildren(this.shell);
  }
}

if (!customElements.get("suitcase-list-native-panel")) {
  customElements.define("suitcase-list-native-panel", SuitcaseListNativePanel);
}

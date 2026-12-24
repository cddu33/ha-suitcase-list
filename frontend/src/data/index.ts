// The data of the page. The screens only need this file.
import { SyncedLists } from "./lists";
import type { Hass, Lists } from "./types";

export * from "./types";

/** To call once: `hass` is a new object after each event, but not its connection. */
export function createLists(hass: Hass): Lists {
  return new SyncedLists(hass);
}

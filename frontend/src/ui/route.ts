/** What Home Assistant gives to a panel: "/suitcase-list" and "/items/…". */
export interface HaRoute {
  prefix: string;
  path: string;
}

export const TABS = [
  "suitcases",
  "items",
  "people",
  "trunk",
  "reminders",
] as const;
export type Tab = (typeof TABS)[number];
export type Page = Tab | "settings";
/** The dialogs with an address, so that the back button closes them. */
export type Overlay = "import" | "file" | "lists";

export interface Location {
  page: Page;
  /** The suitcase or the item shown alone, or a dialog of the settings. */
  id: string | null;
  query: URLSearchParams;
}

export function locationOf(route: HaRoute, search: string): Location {
  const [page = "", id = null] = route.path.split("/").filter(Boolean);
  const known: readonly string[] = [...TABS, "settings"];
  return {
    page: known.includes(page) ? (page as Page) : "suitcases",
    id: id && decodeURIComponent(id),
    query: new URLSearchParams(search),
  };
}

type Navigate = (path: string, options?: { replace?: boolean }) => unknown;

/** Changes the address, as the links of Home Assistant do. */
export function navigate(
  panel: Element,
  path: string,
  options: { replace?: boolean } = {},
): void {
  // Home Assistant gives this function to the custom panels, through their parent.
  const given = (panel.parentElement as { navigate?: Navigate } | null)
    ?.navigate;
  if (given) {
    given(path, options);
    return;
  }
  if (options.replace) history.replaceState(history.state, "", path);
  else history.pushState(null, "", path);
  window.dispatchEvent(
    new CustomEvent("location-changed", {
      detail: { replace: options.replace ?? false },
    }),
  );
}

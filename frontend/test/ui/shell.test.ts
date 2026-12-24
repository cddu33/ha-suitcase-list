// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Hass } from "../../src/data/types";
import type { SlShell } from "../../src/ui/shell";
import { createLists } from "./fake";

// Without the elements of Home Assistant: the page must also work like this.

let shell: SlShell;

const hass = {
  language: "en",
  localize: () => "",
  locale: { language: "en", time_format: "24", time_zone: "local" },
  config: { time_zone: "UTC" },
  user: { id: "a", is_admin: true },
  states: {
    "person.zoe": { attributes: { friendly_name: "Zoé", user_id: "z" } },
    "person.lea": {
      attributes: { friendly_name: "léa ", entity_picture: "/lea.png" },
    },
    "person.max": { attributes: { friendly_name: "Max" } },
    "light.hall": { attributes: { friendly_name: "Hall" } },
  },
} as unknown as Hass;

/** Everything shown, through the shadow roots. */
function all(selector: string, root: ParentNode = shell.renderRoot): Element[] {
  return [...root.querySelectorAll("*")].flatMap((element) => [
    ...(element.matches(selector) ? [element] : []),
    ...(element.shadowRoot ? all(selector, element.shadowRoot) : []),
  ]);
}
const names = () => all(".rows .name").map((name) => name.textContent.trim());
const buttonNamed = (name: string) =>
  all("button").find((one) => one.textContent.trim() === name) as
    HTMLButtonElement | undefined;

function show(path: string): void {
  const [page = "", query = ""] = path.split("?");
  history.replaceState(null, "", `/x/${page}${query && `?${query}`}`);
  shell.route = { prefix: "/x", path: `/${page}` };
}

beforeEach(async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const { SlShell } = await import("../../src/ui/shell");
  shell = new SlShell();
  shell.hass = hass;
  shell.lists = createLists(hass);
  show("items");
  document.body.append(shell);
  await vi.advanceTimersByTimeAsync(10_000);
  await vi.waitFor(() => expect(names().length).toBeGreaterThan(0));
});

afterEach(() => {
  shell.remove();
  vi.useRealTimers();
});

it("filters the items, though Home Assistant gives no new route", async () => {
  const before = names().length;
  buttonNamed("Still to pack")!.click();
  await vi.waitFor(() => expect(names().length).toBeLessThan(before));
  expect(location.search).toBe("?filter=remaining");
});

it("shows each page", async () => {
  for (const page of [
    "suitcases",
    "people",
    "trunk",
    "reminders",
    "settings",
  ]) {
    show(page);
    const tag = `sl-${page}`;
    await vi.waitFor(() => {
      const element = shell.renderRoot.querySelector(tag);
      expect(element?.shadowRoot?.textContent.trim(), page).not.toBe("");
      expect(element, page).not.toBeNull();
    });
  }
});

it("adds persons of Home Assistant that the list does not have", async () => {
  show("people");
  await vi.waitFor(() => expect(names()).toContain("Léa"));
  expect(all(".badge img").map((one) => one.getAttribute("src"))).toEqual([
    "/lea.png",
  ]);

  buttonNamed("Person")!.click();
  const chips = () => all("sl-person-dialog").flatMap(() => all(".chip"));
  await vi.waitFor(() =>
    expect(chips().map((one) => one.textContent.trim())).toEqual([
      "Max",
      "Zoé",
    ]),
  );
  buttonNamed("Zoé")!.click();
  buttonNamed("Max")!.click();
  buttonNamed("Max")!.click();
  buttonNamed("Add")!.click();
  await vi.waitFor(() => expect(names()).toContain("Zoé"));
  expect(names()).not.toContain("Max");
});

it("lets choose who is reminded", async () => {
  show("reminders");
  await vi.waitFor(() => expect(buttonNamed("Reminder")).toBeDefined());
  buttonNamed("Reminder")!.click();
  await vi.waitFor(() => expect(buttonNamed("Everyone")).toBeDefined());
  const isChosen = (name: string) =>
    buttonNamed(name)!.getAttribute("aria-pressed") === "true";
  expect(isChosen("Everyone")).toBe(true);
  // Does not log in, hence has no phone.
  expect(buttonNamed("Max")).toBeUndefined();

  buttonNamed("Zoé")!.click();
  await vi.waitFor(() => expect(isChosen("Zoé")).toBe(true));
  expect(isChosen("Everyone")).toBe(false);
  const label = all("sl-reminder-dialog input")[0] ?? all("input")[0]!;
  (label as HTMLInputElement).value = "Passports";
  label.dispatchEvent(new Event("input"));
  buttonNamed("Add")!.click();
  await vi.waitFor(() =>
    expect(all(".secondary").map((one) => one.textContent)).toContain(
      "For Zoé",
    ),
  );
});

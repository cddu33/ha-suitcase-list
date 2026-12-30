// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Hass } from "../../src/data/types";
import { readExport } from "../../src/transfer/file";
import type { SlShell } from "../../src/ui/shell";
import { World } from "../helpers/pages";
import { exportedFile, toBytes } from "../helpers/samples";

// Without the elements of Home Assistant: the page must also work like this.

const world = new World();
let shell: SlShell;

const home = {
  language: "en",
  localize: () => "",
  locale: { language: "en", time_format: "24", time_zone: "local" },
  config: { time_zone: "UTC" },
  states: {
    "person.zoe": {
      attributes: {
        friendly_name: "Zoé",
        user_id: "0123456789abcdef0123456789abcdef",
      },
    },
    "person.lea": {
      attributes: { friendly_name: "léa ", entity_picture: "/lea.png" },
    },
    "person.max": { attributes: { friendly_name: "Max" } },
    "light.hall": { attributes: { friendly_name: "Hall" } },
  },
} as unknown as Partial<Hass>;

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
  vi.useFakeTimers({ now: Date.UTC(2026, 5, 25), shouldAdvanceTime: true });
  const { rows, exportedAt } = await readExport(toBytes(exportedFile()));
  const { list } = await world.openPage();
  await list.importRows(rows, exportedAt);
  localStorage.clear();
  const { SlShell } = await import("../../src/ui/shell");
  shell = new SlShell();
  const { lists, connection } = world.openLists();
  shell.hass = { ...connection.hass(), ...home };
  shell.lists = lists;
  show("items");
  document.body.append(shell);
  await vi.advanceTimersByTimeAsync(10_000);
  await vi.waitFor(() => expect(names().length).toBeGreaterThan(0));
});

afterEach(() => shell.remove());

function type(field: Element, value: string): void {
  (field as HTMLInputElement).value = value;
  field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
}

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
  type(label, "Passports");
  buttonNamed("Add")!.click();
  await vi.waitFor(() =>
    expect(all(".secondary").map((one) => one.textContent)).toContain(
      "For Zoé",
    ),
  );
});

it("imports a pasted list, once it is checked", async () => {
  show("settings/import");
  await vi.waitFor(() => expect(all("textarea")).toHaveLength(1));
  type(all("textarea")[0]!, "3 socks\ncharger");
  await vi.waitFor(() =>
    expect(buttonNamed("Check the list")!.disabled).toBe(false),
  );
  buttonNamed("Check the list")!.click();
  await vi.waitFor(() => expect(buttonNamed("Import 2 lines")).toBeDefined());
  buttonNamed("Import 2 lines")!.click();
  await vi.waitFor(() => expect(all("sl-dialog")).toHaveLength(0));
  show("items");
  await vi.waitFor(() =>
    expect(names()).toEqual(expect.arrayContaining(["Socks × 3", "Charger"])),
  );
});

it("asks who can open a new private list", async () => {
  show("settings/lists");
  await vi.waitFor(() => expect(buttonNamed("New list")).toBeDefined());
  buttonNamed("New list")!.click();
  await vi.waitFor(() => expect(buttonNamed("Create")).toBeDefined());
  type(all(".field input")[0]!, "Surprise");
  (all("input[role=switch]")[0] as HTMLInputElement).click();
  await vi.waitFor(() => expect(buttonNamed("Create")!.disabled).toBe(false));
  buttonNamed("Create")!.click();
  await vi.waitFor(() =>
    expect(all(".user").map((one) => one.textContent)[0]).toContain("Nina"),
  );
});

it("creates a list, opens it and deletes it", async () => {
  show("settings/lists");
  await vi.waitFor(() => expect(buttonNamed("New list")).toBeDefined());
  buttonNamed("New list")!.click();
  await vi.waitFor(() => expect(buttonNamed("Create")).toBeDefined());
  expect(buttonNamed("Create")!.disabled).toBe(true);
  type(all(".field input")[0]!, "Camping");
  await vi.waitFor(() => expect(buttonNamed("Create")!.disabled).toBe(false));
  buttonNamed("Create")!.click();
  const title = () => shell.renderRoot.querySelector("h1")!.textContent;
  await vi.waitFor(() => expect(title()).toContain("Camping"));
  await vi.waitFor(() => expect(all("sl-dialog")).toHaveLength(0));

  // Home Assistant gives the new address to the page.
  show("suitcases");
  await shell.updateComplete;
  show("settings/lists");
  const more = () =>
    all(".icon-button").find((one) =>
      one.getAttribute("aria-label")?.includes("Camping"),
    ) as HTMLButtonElement | undefined;
  await vi.waitFor(() => expect(more()).toBeDefined());
  more()!.click();
  await vi.waitFor(() => expect(buttonNamed("Delete")).toBeDefined());
  buttonNamed("Delete")!.click();
  await vi.waitFor(() =>
    expect(all("sl-dialog h2")[0]!.textContent).toContain("Camping"),
  );
  buttonNamed("Delete")!.click();
  await vi.waitFor(() => expect(world.server.lists.size).toBe(1));
});

it("reads the texts of another language once", async () => {
  shell.hass = { ...shell.hass, language: "fr" };
  await vi.waitFor(() =>
    expect(shell.renderRoot.textContent).toContain("Valises"),
  );
  const update = vi.spyOn(
    shell as unknown as { willUpdate(): void },
    "willUpdate",
  );
  await vi.advanceTimersByTimeAsync(100);
  expect(update.mock.calls.length).toBeLessThan(5);
});

it("resets the only list, which cannot be deleted", async () => {
  world.server.first.name = "Family";
  world.server.notify();
  const { spaceId } = world.server.first;
  show("settings/lists");
  const more = () =>
    all(".icon-button").find((one) =>
      one.getAttribute("aria-label")?.includes("Family"),
    ) as HTMLButtonElement | undefined;
  await vi.waitFor(() => expect(more()).toBeDefined());
  more()!.click();
  await vi.waitFor(() => expect(buttonNamed("Reset")).toBeDefined());
  expect(buttonNamed("Delete")).toBeUndefined();
  buttonNamed("Reset")!.click();
  await vi.waitFor(() =>
    expect(all("sl-dialog h2")[0]!.textContent).toContain("Reset “Family”?"),
  );
  // Not before the confirmation.
  expect(world.server.first.spaceId).toBe(spaceId);
  buttonNamed("Reset")!.click();
  await vi.waitFor(() => expect(world.server.first.spaceId).not.toBe(spaceId));
});

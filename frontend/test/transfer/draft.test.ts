import { beforeEach, expect, test } from "vitest";
import {
  chosen,
  createDraft,
  importLines,
  resolve,
  withMeaning,
  type Draft,
  type HeadingDraft,
  type LineDraft,
} from "../../src/transfer/draft";
import { parseText } from "../../src/transfer/parse";
import type { SyncedList } from "../../src/data/open-list";
import { itemDraft, World } from "../helpers/pages";

const world = new World();
let list: SyncedList;
let lea: string;
let blue: string;

beforeEach(async () => {
  ({ list } = await world.openPage());
  lea = list.savePerson({ name: "Léa", colorKey: null });
  blue = list.saveSuitcase({ name: "Valise bleue", location: null });
});

const item = (name: string, ownerId: string | null, plannedQuantity = 1) =>
  list.saveItem(itemDraft({ name, ownerId, plannedQuantity }));
const found = (name: string) =>
  list.snapshot?.items.find((one) => one.name === name);
const draftOf = (text: string, isTable = false) =>
  createDraft(parseText(text, isTable), list.snapshot!);
const change = (
  draft: Draft,
  index: number,
  values: Partial<LineDraft>,
): Draft =>
  draft.map((entry, at) =>
    at === index ? ({ ...entry, ...values } as LineDraft) : entry,
  );
const run = (draft: Draft) => importLines(list, resolve(draft, list.snapshot!));

test("titles give a person and a suitcase to the lines under them", () => {
  const { count } = run(
    draftOf(
      "Affaires de Léa :\nvalise BLEUE:\n[x] 2 pulls\nshort\nPour Tom :\nSac rouge :\nlivre",
    ),
  );
  expect(count).toBe(3);
  expect(found("Pulls")).toMatchObject({
    owner: { id: lea },
    plannedSuitcase: { id: blue },
    plannedQuantity: 2,
    packedQuantity: 2,
  });
  expect(found("Short")).toMatchObject({
    owner: { id: lea },
    packedQuantity: 0,
  });
  expect(found("Livre")).toMatchObject({
    owner: { name: "Tom" },
    plannedSuitcase: { name: "Sac rouge" },
  });
  expect(list.snapshot!.persons).toHaveLength(2);
  expect(list.snapshot!.suitcases).toHaveLength(2);
});

test("a title without a meaning changes nothing, unless the user says so", () => {
  const draft = draftOf("Plage :\nserviette");
  expect(resolve(draft, list.snapshot!)[1]).toMatchObject({
    person: null,
    suitcase: null,
  });
  const heading = draft[0] as HeadingDraft;
  const asItem = [
    withMeaning(heading, "item", list.snapshot!),
    ...draft.slice(1),
  ];
  expect(
    chosen(resolve(asItem, list.snapshot!)).map((line) => line.name),
  ).toEqual(["Plage", "Serviette"]);
  const asPerson = [
    withMeaning(heading, "person", list.snapshot!),
    ...draft.slice(1),
  ];
  run(asPerson);
  expect(found("Serviette")?.owner?.name).toBe("Plage");
});

test("an item that the same person already has is left out, twice as well", () => {
  item("Pull", lea);
  const text = "nom;personne\npulls;Léa\npull;Tom\nshort;";
  const resolved = resolve(draftOf(text, true), list.snapshot!);
  expect(resolved).toMatchObject([
    { existing: { name: "Pull" }, selected: false },
    { existing: null, selected: true },
    { existing: null, selected: true },
  ]);
  importLines(list, resolved);
  expect(list.snapshot!.items).toHaveLength(3);
  expect(run(draftOf(text, true)).count).toBe(0);
  expect(list.snapshot!.items).toHaveLength(3);
});

test("the quantity is added to the existing item, or it stays apart", () => {
  const id = item("Pull", null, 2);
  list.pack(id, blue, 1);
  const draft = draftOf(
    "nom;quantité;valise;coché\npull;3;Valise bleue;x",
    true,
  );
  const { undo } = run(change(draft, 0, { selected: true }));
  expect(list.snapshot!.items).toHaveLength(1);
  expect(found("Pull")).toMatchObject({
    plannedQuantity: 5,
    packedQuantity: 4,
    categoryKey: "clothing",
  });
  undo();
  expect(found("Pull")).toMatchObject({
    plannedQuantity: 2,
    packedQuantity: 1,
    plannedSuitcase: null,
  });
  run(change(draft, 0, { selected: true, separate: true }));
  expect(list.snapshot!.items).toHaveLength(2);
});

test("the same line twice makes one item, except in two suitcases", () => {
  const draft = draftOf("pull\n2 pulls\nValise bleue :\npull");
  const resolved = resolve(draft, list.snapshot!);
  expect(resolved[1]).toMatchObject({ twin: 1 });
  expect(resolved[3]).toMatchObject({ twin: null });
  importLines(list, resolved);
  // Two items of the same name are in no particular order.
  const quantities = list.snapshot!.items.map((one) => one.plannedQuantity);
  expect(quantities.sort()).toEqual([1, 3]);
  // The first one is no longer there to receive the quantity.
  expect(
    resolve(change(draft, 0, { selected: false }), list.snapshot!)[1],
  ).toMatchObject({
    twin: null,
  });
});

test("everything can be taken back", () => {
  const { undo } = run(draftOf("Pour Tom :\nSac rouge :\n[x] livre\npull"));
  expect(list.snapshot!.items).toHaveLength(2);
  undo();
  const { items, persons, suitcases } = list.snapshot!;
  expect([items.length, persons.length, suitcases.length]).toEqual([0, 1, 1]);
});

test("a wrong line asks for a correction, and nothing is written before", () => {
  const long = "a".repeat(81);
  const draft = draftOf(
    `nom;quantité;personne\npull;1000;\n${long};1;\nshort;1;${long}`,
    true,
  );
  const resolved = resolve(draft, list.snapshot!);
  expect(resolved.map((line) => line.kind === "line" && line.problem)).toEqual([
    "quantity",
    "name_long",
    "target_long",
  ]);
  const { pending } = list;
  expect(() => importLines(list, resolved)).toThrow();
  expect(list.pending).toBe(pending);
});

test("a person deleted in the meantime is created again", () => {
  const draft = draftOf("Léa :\npull");
  list.deletePerson(lea);
  run(draft);
  expect(found("Pull")?.owner).toMatchObject({ name: "Léa" });
  expect(found("Pull")?.owner?.id).not.toBe(lea);
});

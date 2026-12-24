import type { Item, OpenList, Snapshot, Undo } from "../data/types";
import { clean, lengthOf, plain, sameKey } from "./names";
import { MAX_QUANTITY, type ParsedText } from "./parse";

/** A person or a suitcase: one of the list, or one to create. */
export type Target = { id: string; name: string } | { id: null; name: string };

export type Meaning = "person" | "suitcase" | "title" | "item";

/** What a line becomes, as the user can still change it. */
export interface LineDraft {
  kind: "item";
  line: number;
  name: string;
  quantity: number;
  /** Already in its suitcase. Means nothing without a suitcase. */
  packed: boolean;
  /** undefined: the one of the title above. */
  person?: Target | null;
  suitcase?: Target | null;
  /** undefined: the usual choice, see `resolve`. */
  selected?: boolean | undefined;
  /** For an item that already exists: its own item, rather than more of the same. */
  separate: boolean;
}

export interface HeadingDraft {
  kind: "heading";
  line: number;
  name: string;
  meaning: Meaning;
  /** The person or the suitcase, without the words around: "Pour Léa" is Léa. */
  target: Target;
}

export type Draft = (LineDraft | HeadingDraft)[];

export type Problem = "name_missing" | "name_long" | "target_long" | "quantity";

/** A line with everything around it taken into account. */
export interface ResolvedLine {
  kind: "line";
  /** To change it. */
  draft: LineDraft | HeadingDraft;
  line: number;
  name: string;
  quantity: number;
  packed: boolean;
  person: Target | null;
  suitcase: Target | null;
  selected: boolean;
  problem: Problem | null;
  /** The same item, already in the list. */
  existing: Item | null;
  /** The same item, higher in the text. */
  twin: number | null;
  separate: boolean;
}

export type Resolved = (
  ResolvedLine | { kind: "heading"; draft: HeadingDraft }
)[];

const MAX_NAME = 80;
const MAX_PERSON = 40;
export const OTHER_CATEGORY = "other";

type Named = readonly { id: string; name: string }[];

/** Finds the person or the suitcase of that name, or proposes to create it. */
export function targetOf(name: string, known: Named): Target {
  const key = plain(name);
  const found = known.find((one) => plain(one.name) === key);
  return found ? { id: found.id, name: found.name } : { id: null, name };
}

/** On a text without accents. German joins the words: "Reisekoffer". */
const SUITCASE = new RegExp(
  `\\b(?:${[
    "valises?|sacs?|bagages?|trolley|suitcases?|bags?|backpacks?|luggage",
    "[a-z]*koffers?|(?:reise|hand|sport)?taschen?|rucksack|(?:hand)?gepack",
    "maletas?|mochilas?|bolsas?|bolsos?|equipaje|valigi[ae]|zain[oi]|bors[ae]|borsone",
    "(?:reis|hand|sport)?tas|rugzak|handbagage|walizk[ai]|plecak|torba|malas?|sacos?",
  ].join("|")})\\b`,
);
const FOR =
  /^(?:(?:pour|affaires\s+de|for|für|sachen\s+von|para|cosas\s+de|per|cose\s+di|voor|spullen\s+van|(?<polish>dla)|coisas\s+d[eao])\s+|affaires\s+d['’]\s*)(?<name>.+)$/iu;
/** "Pour la plage", "for the beach": about a place or a day, not a person. */
const ARTICLE =
  /^(?:l['’]|(?:le|la|les|une?|the|an?|der|die|das|den|dem|eine?n?|el|los|las|una|il|lo|gli|i|het|de|een|o|os|as|uma?)\s)/iu;

/** The person that a title names, without the words around. */
function ownerOf(title: string, persons: Named): Target | null {
  const { name, polish } = FOR.exec(title)?.groups ?? {};
  if (!name) return null;
  const target = targetOf(name, persons);
  if (target.id || !polish) return target;
  // In Polish, the end of the name changes: "dla Niny" is about Nina.
  const stem = stemOf(name);
  const similar = persons.filter((one) => stemOf(one.name) === stem);
  const [found] = similar;
  return found && similar.length === 1
    ? { id: found.id, name: found.name }
    : target;
}

const stemOf = (name: string): string => plain(name).replace(/[aeiouy]+$/, "");

function headingOf(
  name: string,
  snapshot: Snapshot,
): Pick<HeadingDraft, "meaning" | "target"> {
  const suitcase = targetOf(name, snapshot.suitcases);
  if (suitcase.id) return { meaning: "suitcase", target: suitcase };
  const owner = ownerOf(name, snapshot.persons);
  const person = owner ?? targetOf(name, snapshot.persons);
  if (person.id) return { meaning: "person", target: person };
  if (SUITCASE.test(plain(name))) {
    return { meaning: "suitcase", target: suitcase };
  }
  const isPerson = owner !== null && !ARTICLE.test(owner.name);
  return { meaning: isPerson ? "person" : "title", target: person };
}

/** First version of what is shown before the import. */
export function createDraft(parsed: ParsedText, snapshot: Snapshot): Draft {
  return parsed.entries.map((entry) =>
    entry.kind === "heading"
      ? { ...entry, ...headingOf(entry.name, snapshot) }
      : {
          kind: "item",
          line: entry.line,
          name: entry.name,
          quantity: entry.quantity,
          packed: entry.checked,
          ...(entry.person && {
            person: targetOf(entry.person, snapshot.persons),
          }),
          ...(entry.suitcase && {
            suitcase: targetOf(entry.suitcase, snapshot.suitcases),
          }),
          separate: false,
        },
  );
}

/** The meaning chosen by the user for a title. */
export function withMeaning(
  heading: HeadingDraft,
  meaning: Meaning,
  snapshot: Snapshot,
): HeadingDraft {
  const { suitcases, persons } = snapshot;
  const target =
    meaning === "suitcase"
      ? targetOf(heading.name, suitcases)
      : (ownerOf(heading.name, persons) ?? targetOf(heading.name, persons));
  return { ...heading, meaning, target };
}

const keyOf = (target: Target | null): string =>
  target ? (target.id ?? `new ${plain(target.name)}`) : "";

/** Somebody may have deleted or created it since: the name decides again. */
function upToDate(target: Target | null, known: Named): Target | null {
  if (!target) return null;
  const found = known.find((one) => one.id === target.id);
  return found
    ? { id: found.id, name: found.name }
    : targetOf(target.name, known);
}

/**
 * Applies the titles to the lines under them, and finds the items that already
 * exist for the same person: these are left out until the user decides, so that
 * the same text imported twice changes nothing.
 */
export function resolve(draft: Draft, snapshot: Snapshot): Resolved {
  const known = new Map<string, Item>();
  for (const item of snapshot.items) {
    const key = `${item.owner?.id ?? ""}|${sameKey(item.name)}`;
    if (!known.has(key)) known.set(key, item);
  }
  const seen = new Map<string, number>();
  let person: Target | null = null;
  let suitcase: Target | null = null;
  return draft.map((entry) => {
    if (entry.kind === "heading" && entry.meaning !== "item") {
      if (entry.meaning === "person")
        person = upToDate(entry.target, snapshot.persons);
      else if (entry.meaning === "suitcase") {
        suitcase = upToDate(entry.target, snapshot.suitcases);
      } else person = suitcase = null;
      return { kind: "heading", draft: entry };
    }
    const line: LineDraft =
      entry.kind === "item"
        ? entry
        : {
            ...entry,
            kind: "item",
            quantity: 1,
            packed: false,
            separate: false,
          };
    const owner =
      line.person === undefined
        ? person
        : upToDate(line.person, snapshot.persons);
    const place =
      line.suitcase === undefined
        ? suitcase
        : upToDate(line.suitcase, snapshot.suitcases);
    const name = clean(line.name);
    const ownerKey = keyOf(owner);
    const existing = known.get(`${ownerKey}|${sameKey(name)}`) ?? null;
    const selected = line.selected ?? !existing;
    // The same item in two suitcases stays two items: nothing is lost.
    const key = [ownerKey, keyOf(place), sameKey(name)].join("|");
    const twin = existing ? null : (seen.get(key) ?? null);
    if (selected && !existing && twin === null && !line.separate)
      seen.set(key, line.line);
    return {
      kind: "line",
      draft: entry,
      line: line.line,
      name,
      quantity: line.quantity,
      packed: line.packed && place !== null,
      person: owner,
      suitcase: place,
      selected,
      problem: problemOf(name, line.quantity, owner, place),
      existing,
      twin,
      separate: line.separate,
    };
  });
}

function problemOf(
  name: string,
  quantity: number,
  person: Target | null,
  suitcase: Target | null,
): Problem | null {
  if (!name) return "name_missing";
  if (lengthOf(name) > MAX_NAME) return "name_long";
  if (
    lengthOf(person?.name ?? "") > MAX_PERSON ||
    lengthOf(suitcase?.name ?? "") > MAX_NAME
  ) {
    return "target_long";
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY)
    return "quantity";
  return null;
}

/** The lines that will be written. */
export const chosen = (resolved: Resolved): ResolvedLine[] =>
  resolved.filter(
    (line): line is ResolvedLine => line.kind === "line" && line.selected,
  );

/** Writes the chosen lines or none, and returns how to take all of it back. */
export function importLines(
  list: OpenList,
  resolved: Resolved,
): { count: number; undo: Undo } {
  const snapshot = list.snapshot;
  const lines = chosen(resolved);
  if (!snapshot || lines.some((line) => line.problem))
    throw new Error("not ready");
  const undos: Undo[] = [];
  const undo = () => {
    for (const step of undos.reverse()) step();
    undos.length = 0;
  };
  try {
    writeLines(list, lines, undos);
  } catch (error) {
    // Never half of a list.
    undo();
    throw error;
  }
  return { count: lines.length, undo };
}

function writeLines(
  list: OpenList,
  lines: ResolvedLine[],
  undos: Undo[],
): void {
  const created = new Map<string, string>();
  const idOf = (
    kind: "person" | "suitcase",
    target: Target | null,
  ): string | null => {
    if (!target || target.id) return target?.id ?? null;
    const key = `${kind} ${keyOf(target)}`;
    let id = created.get(key);
    if (!id) {
      const name = target.name;
      if (kind === "person") {
        const personId = (id = list.savePerson({ name, colorKey: null }));
        undos.push(() => list.deletePerson(personId));
      } else {
        const suitcaseId = (id = list.saveSuitcase({ name, location: null }));
        undos.push(() => list.deleteSuitcase(suitcaseId));
      }
      created.set(key, id);
    }
    return id;
  };

  // Several lines can be about one item: it is written once.
  const groups = new Map<
    string,
    { item: Item | null; lines: ResolvedLine[] }
  >();
  for (const line of lines) {
    const item = line.separate ? null : line.existing;
    const first = line.separate ? line.line : (line.twin ?? line.line);
    const key = item ? item.id : `line ${first}`;
    const group = groups.get(key) ?? { item, lines: [] };
    group.lines.push(line);
    groups.set(key, group);
  }
  for (const { item, lines: same } of groups.values()) {
    const first = same[0];
    if (!first) continue;
    const quantity = same.reduce((total, line) => total + line.quantity, 0);
    const ownerId = idOf("person", first.person);
    // A stroller goes in no suitcase, whatever the text says.
    const isLoose = item?.isLoose ?? false;
    const suitcaseOf = (line: ResolvedLine) =>
      isLoose ? null : idOf("suitcase", line.suitcase);
    const planned = same.map(suitcaseOf).find(Boolean) ?? null;
    let id: string;
    if (item) {
      const before = {
        id: item.id,
        name: item.name,
        nameIsCustom: item.nameIsCustom,
        catalogKey: item.catalogKey,
        categoryKey: item.categoryKey,
        ownerId: item.owner?.id ?? null,
        plannedQuantity: item.plannedQuantity,
        plannedSuitcaseId: item.plannedSuitcase?.id ?? null,
      };
      id = list.saveItem({
        ...before,
        plannedQuantity: item.plannedQuantity + quantity,
        plannedSuitcaseId: before.plannedSuitcaseId ?? planned,
      });
      undos.push(() => list.saveItem(before));
    } else {
      const itemId = (id = list.saveItem({
        name: first.name,
        nameIsCustom: true,
        catalogKey: null,
        categoryKey: OTHER_CATEGORY,
        ownerId,
        plannedQuantity: quantity,
        plannedSuitcaseId: planned,
      }));
      undos.push(() => list.deleteItem(itemId));
    }
    const packed = new Map<string, number>();
    for (const line of same) {
      const suitcaseId = line.packed ? suitcaseOf(line) : null;
      if (suitcaseId)
        packed.set(suitcaseId, (packed.get(suitcaseId) ?? 0) + line.quantity);
    }
    for (const [suitcaseId, added] of packed) {
      const already =
        item?.packed.find((p) => p.suitcase.id === suitcaseId)?.quantity ?? 0;
      const unpack = list.pack(id, suitcaseId, already + added);
      // The packing of a new item goes away with it.
      if (item) undos.push(unpack);
    }
  }
}

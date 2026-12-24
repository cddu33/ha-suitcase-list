import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { nl } from "./nl";
import { pl } from "./pl";
import { pt } from "./pt";

/** With `count`: the form is chosen by the rules of the language. */
export interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}
export type Text = string | Plural;
export type TextKey = keyof typeof en;
/** A language that is not finished shows the missing texts in English. */
export type Texts = Partial<Record<TextKey, Text>>;

export type Args = Record<string, string | number>;
export type Translate = (key: string, args?: Args) => string;

type Dictionary = Record<string, Text | undefined>;
/** What each feature brings with it, by language. */
export type FeatureTexts = Record<string, Dictionary>;

// To add one: a file like fr.ts, and a line here.
const languages: Record<string, Texts> = {
  de,
  en,
  es,
  fr,
  it,
  nl,
  pl,
  pt,
};

/** The function that gives the texts, in the language of Home Assistant ("pt-BR"). */
export function translator(
  language: string,
  features: FeatureTexts[] = [],
): Translate {
  const code = language.split("-")[0]!.toLowerCase();
  const sources = [{ ...languages }, ...features] as FeatureTexts[];
  const collect = (wanted: string): Dictionary =>
    Object.assign({}, ...sources.map((texts) => texts[wanted])) as Dictionary;
  const own = collect(code);
  const fallback = collect("en");
  const ownRules = rulesOf(code);
  const fallbackRules = rulesOf("en");

  return (key, args = {}) => {
    const isOwn = own[key] !== undefined;
    const text = own[key] ?? fallback[key];
    if (text === undefined) return key;
    const rules = isOwn ? ownRules : fallbackRules;
    return choose(text, rules, args).replace(/\{(\w+)\}/g, (hole, name) =>
      String(args[name as string] ?? hole),
    );
  };
}

function rulesOf(language: string): Intl.PluralRules {
  try {
    return new Intl.PluralRules(language);
  } catch {
    return new Intl.PluralRules("en");
  }
}

function choose(text: Text, rules: Intl.PluralRules, args: Args): string {
  if (typeof text === "string") return text;
  const count = Number(args.count ?? 0);
  if (count === 0 && text.zero !== undefined) return text.zero;
  return text[rules.select(count)] ?? text.other;
}

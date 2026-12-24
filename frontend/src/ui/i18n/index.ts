import { en } from "./en";

/** With `count`: the form is chosen by the rules of the language. */
interface Plural {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}
type Text = string | Plural;
export type TextKey = keyof typeof en;
/** Complete in each language, checked by the compiler. */
export type Texts = Record<TextKey, Text>;

export type Args = Record<string, string | number>;
export type Translate = (key: string, args?: Args) => string;

// To add one: a file like fr.ts, and a line here. Only the language of the user is
// downloaded: each `import()` makes a file.
const languages: Record<string, () => Promise<Texts>> = {
  de: () => import("./de").then((file) => file.de),
  es: () => import("./es").then((file) => file.es),
  fr: () => import("./fr").then((file) => file.fr),
  it: () => import("./it").then((file) => file.it),
  nl: () => import("./nl").then((file) => file.nl),
  pl: () => import("./pl").then((file) => file.pl),
  pt: () => import("./pt").then((file) => file.pt),
};
export const LANGUAGES = ["en", ...Object.keys(languages)];

/** The texts until those of the user are there. */
export const english: Translate = translator("en", en);

/** The function that gives the texts, in the language of Home Assistant ("pt-BR"). */
export async function loadTexts(language: string): Promise<Translate> {
  const code = language.split("-")[0]!.toLowerCase();
  try {
    const texts = await languages[code]?.();
    return texts ? translator(code, texts) : english;
  } catch {
    // No connection, for example: better than an empty page.
    return english;
  }
}

function translator(language: string, texts: Texts): Translate {
  const rules = new Intl.PluralRules(language);
  return (key, args = {}) => {
    const text = (texts as Partial<Record<string, Text>>)[key];
    if (text === undefined) return key;
    return choose(text, rules, args).replace(/\{(\w+)\}/g, (hole, name) =>
      String(args[name as string] ?? hole),
    );
  };
}

function choose(text: Text, rules: Intl.PluralRules, args: Args): string {
  if (typeof text === "string") return text;
  const count = Number(args.count ?? 0);
  if (count === 0 && text.zero !== undefined) return text.zero;
  return text[rules.select(count)] ?? text.other;
}

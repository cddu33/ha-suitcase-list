// The catalog of usual items, from the files that the integration already serves.
// It only suggests names: without it, everything can still be typed.

export interface Article {
  key: string;
  label: string;
  category: string;
  /** What to search in: the name and its synonyms, simplified. */
  words: string[];
}

type Labels = Record<string, { label: string; synonyms: string[] }>;

const FOLDER = "../app/assets/assets/catalog/";
const LANGUAGES = ["de", "en", "es", "fr", "it", "nl", "pl", "pt"];
const MAX_FOUND = 6;

const known = new Map<string, Promise<Article[]>>();

export function loadCatalog(language: string): Promise<Article[]> {
  const code = language.split("-")[0]!.toLowerCase();
  const wanted = LANGUAGES.includes(code) ? code : "en";
  let catalog = known.get(wanted);
  if (!catalog) {
    catalog = fetchCatalog(wanted).catch(() => {
      // Tried again the next time.
      known.delete(wanted);
      return [];
    });
    known.set(wanted, catalog);
  }
  return catalog;
}

async function fetchCatalog(language: string): Promise<Article[]> {
  const read = async <T>(name: string): Promise<T> => {
    const answer = await fetch(new URL(FOLDER + name, import.meta.url));
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    return (await answer.json()) as T;
  };
  const [articles, labels] = await Promise.all([
    read<{ key: string; category: string }[]>("articles.json"),
    read<Labels>(`labels_${language}.json`),
  ]);
  return articles.flatMap(({ key, category }) => {
    const names = labels[key];
    if (!names) return [];
    const words = [names.label, ...names.synonyms].map(simplify);
    return [{ key, category, label: names.label, words }];
  });
}

/** "Médicaments" is found with "medic". */
export function simplify(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export const sameName = (a: string, b: string): boolean =>
  simplify(a) === simplify(b);

/** First those that start with the text. */
export function searchCatalog(catalog: Article[], typed: string): Article[] {
  const text = simplify(typed);
  if (text.length < 2) return [];
  const rank = ({ words }: Article): number => {
    if (words.some((word) => word.startsWith(text))) return 0;
    if (words.some((word) => word.includes(` ${text}`))) return 1;
    return words.some((word) => word.includes(text)) ? 2 : 3;
  };
  return catalog
    .map((article) => ({ article, rank: rank(article) }))
    .filter((one) => one.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, MAX_FOUND)
    .map((one) => one.article);
}

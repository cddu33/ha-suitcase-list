import type { Texts } from "../../src/ui/i18n";
import { de } from "../../src/ui/i18n/de";
import { en } from "../../src/ui/i18n/en";
import { es } from "../../src/ui/i18n/es";
import { fr } from "../../src/ui/i18n/fr";
import { it } from "../../src/ui/i18n/it";
import { nl } from "../../src/ui/i18n/nl";
import { pl } from "../../src/ui/i18n/pl";
import { pt } from "../../src/ui/i18n/pt";

/** The texts of the page, in every language. */
export const ALL = { de, en, es, fr, it, nl, pl, pt } satisfies Record<
  string,
  Texts
>;

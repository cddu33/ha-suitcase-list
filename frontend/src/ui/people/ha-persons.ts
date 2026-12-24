import type { Hass } from "../../data/types";

/** A person that the user created in Home Assistant. */
export interface HaPerson {
  name: string;
  picture: string | null;
  /** Null: does not log in, hence has no phone. */
  userId: string | null;
}

/** The longest name that a list accepts. */
export const MAX_NAME = 40;

export function haPersons(hass: Hass): HaPerson[] {
  return Object.entries(hass.states ?? {})
    .filter(([id]) => id.startsWith("person."))
    .map(([id, { attributes }]) => ({
      name: (attributes.friendly_name ?? id.slice("person.".length))
        .trim()
        .slice(0, MAX_NAME)
        .trim(),
      picture: attributes.entity_picture ?? null,
      userId: attributes.user_id ?? null,
    }))
    .filter(({ name }) => name !== "")
    .sort((a, b) => a.name.localeCompare(b.name, hass.language));
}

/** The name is the only link: a list also works without Home Assistant's persons. */
export const isSameName = (a: string, b: string): boolean => key(a) === key(b);

const key = (name: string) => name.trim().normalize("NFC").toLowerCase();

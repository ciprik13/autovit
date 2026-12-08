import ro from "@/messages/ro.json";
import ru from "@/messages/ru.json";
import type { Locale } from "./locale";

export type Dictionary = typeof ro;

const dictionaries: Record<Locale, Dictionary> = { ro, ru };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

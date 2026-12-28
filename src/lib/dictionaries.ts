import data from "@/data/site.json";
export const dictionaries = data.dictionaries;
export type Locale = keyof typeof dictionaries;
export type Dictionary = typeof dictionaries[Locale];

"use client";

import { createContext, useContext, useState, useSyncExternalStore, useEffect, useCallback, type ReactNode } from "react";
import { dictionaries, type Locale, type Dictionary } from "./dictionaries";

const STORAGE_KEY = "velorah-locale";

export const LANGUAGES: { code: Locale; short: string; native: string }[] = [
  { code: "en", short: "EN", native: "English" },
  { code: "fa", short: "فا", native: "فارسی" },
  { code: "ja", short: "JA", native: "日本語" },
];

// The layout resolves the saved language before hydration.
const subscribe = () => () => {};
const serverLocale = () => null;
function documentLocale(): Locale {
  const lang = document.documentElement.lang;
  return lang === "fa" || lang === "ja" ? lang : "en";
}

interface LocaleContextType {
  locale: Locale;
  dict: Dictionary;
  dir: "ltr" | "rtl";
  setLocale: (l: Locale) => void;
  toggle: () => void;
}

const LocaleContext = createContext<LocaleContextType>({
  locale: "en",
  dict: dictionaries.en,
  dir: "ltr",
  setLocale: () => {},
  toggle: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const initial = useSyncExternalStore(subscribe, documentLocale, serverLocale);
  const [selected, setLocale] = useState<Locale>();
  const locale = selected ?? initial ?? "en";

  useEffect(() => {
    if (!initial) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
    try { localStorage.setItem(STORAGE_KEY, locale); } catch {}
    document.cookie = `${STORAGE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  }, [locale, initial]);

  const toggle = useCallback(() => setLocale(locale === "en" ? "fa" : "en"), [locale]);

  const dir = locale === "fa" ? "rtl" : "ltr";
  return (
    <LocaleContext.Provider value={{ locale, dict: dictionaries[locale], dir, setLocale, toggle }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

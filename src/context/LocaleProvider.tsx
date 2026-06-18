"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { NextIntlClientProvider } from "next-intl";
import {
  type Locale,
  defaultLocale,
  STORAGE_KEY,
  localeHtmlLang,
} from "@/i18n/config";
import { getMessages } from "@/lib/i18n/localize";

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  mounted: boolean;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (stored && (stored === "kz" || stored === "ru")) {
      setLocaleState(stored);
      document.documentElement.lang = localeHtmlLang[stored];
    } else {
      document.documentElement.lang = localeHtmlLang[defaultLocale];
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = localeHtmlLang[next];
  }, []);

  const messages = getMessages(locale);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, mounted }}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}

export function useLocaleContext() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocaleContext must be used within LocaleProvider");
  }
  return context;
}

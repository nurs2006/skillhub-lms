// Supported locales. To add English: add "en" here, create src/messages/en.json,
// and register in src/lib/i18n/localize.ts allMessages map.
export const locales = ["kz", "ru"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "kz";

export const localeNames: Record<Locale, string> = {
  kz: "Қазақша",
  ru: "Русский",
};

export const localeHtmlLang: Record<Locale, string> = {
  kz: "kk",
  ru: "ru",
};

export const STORAGE_KEY = "skillhub-locale";

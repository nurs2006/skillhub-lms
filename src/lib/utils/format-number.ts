import type { Locale } from "@/i18n/config";

export function getLocaleNumberFormat(locale: Locale) {
  switch (locale) {
    case "ru":
      return "ru-RU";
    case "kz":
      return "kk-KZ";
    default:
      return "en-US";
  }
}

export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions
) {
  return new Intl.NumberFormat(getLocaleNumberFormat(locale), {
    maximumFractionDigits: 0,
    ...options,
  }).format(value);
}

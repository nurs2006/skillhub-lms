"use client";

import { useLocaleContext } from "@/context/LocaleProvider";
import { locales, localeNames, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils/cn";
import { Globe } from "lucide-react";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, mounted } = useLocaleContext();

  if (!mounted) {
    return <div className={cn("h-9 w-20", className)} />;
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Globe className="hidden h-4 w-4 text-slate-400 sm:block" />
      {locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => setLocale(loc as Locale)}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-medium transition-colors",
            locale === loc
              ? "bg-brand-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          )}
          aria-label={`${loc.toUpperCase()} — ${localeNames[loc as Locale]}`}
          aria-pressed={locale === loc}
        >
          {loc.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

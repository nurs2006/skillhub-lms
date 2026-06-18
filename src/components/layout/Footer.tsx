"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");

  const footerLinks = {
    platform: [
      { label: tNav("courses"), href: "/courses" },
      { label: tNav("resources"), href: "/resources" },
      { label: tNav("dashboard"), href: "/dashboard" },
      { label: tNav("about"), href: "/about" },
    ],
    support: [
      { label: t("helpCenter"), href: "#" },
      { label: t("contactUs"), href: "#" },
      { label: t("faq"), href: "#" },
      { label: t("community"), href: "#" },
    ],
    legal: [
      { label: t("privacy"), href: "#" },
      { label: t("terms"), href: "#" },
      { label: t("cookies"), href: "#" },
    ],
  };

  const sectionTitles = {
    platform: t("platform"),
    support: t("support"),
    legal: t("legal"),
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                Skill<span className="text-brand-600">Hub</span>
              </span>
            </Link>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              {t("description")}
            </p>
            <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>contact@skillhub.edu</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>+7 (777) 123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>Алматы, Қазақстан</span>
              </div>
            </div>
          </div>

          {Object.entries(footerLinks).map(([key, links]) => (
            <div key={key}>
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                {sectionTitles[key as keyof typeof sectionTitles]}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8 dark:border-slate-800">
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            {t("copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}

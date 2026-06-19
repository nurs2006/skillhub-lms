"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { Menu, X, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "@/components/ui/Button";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getSession } from "@/lib/auth";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [session, setSession] = useState(() => getSession());
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/courses", label: t("courses") },
    { href: "/resources", label: t("resources") },
    { href: "/dashboard", label: t("dashboard") },
    { href: "/about", label: t("about") },
  ];

  useEffect(() => {
    const current = getSession();
    setLoggedIn(Boolean(current));
    setSession(current);

    const onStorage = () => {
      const s = getSession();
      setLoggedIn(Boolean(s));
      setSession(s);
    };
    window.addEventListener("storage", onStorage);

    return () => window.removeEventListener("storage", onStorage);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 glass border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-slate-900 dark:text-white">
            Skill<span className="text-brand-600">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === link.href
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher className="hidden sm:flex" />
          {loggedIn ? (
            <div className="hidden sm:flex items-center gap-3">
              {session ? (
                <div className="text-sm text-slate-700 dark:text-slate-300">
                  {session.name} {"("}{session.role}{")"}
                </div>
              ) : null}
              <div>
                <LogoutButton />
              </div>
            </div>
          ) : (
            <Link href="/login" className="hidden sm:block">
              <Button variant="outline" size="sm">{t("login") ?? "Login"}</Button>
            </Link>
          )}
          <Link href="/courses" className="hidden sm:block">
            <Button size="sm">{t("exploreCourses")}</Button>
          </Link>
          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-200 md:hidden dark:border-slate-800"
          >
            <nav className="flex flex-col gap-1 p-4">
              <LanguageSwitcher className="mb-2 sm:hidden" />
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/courses" onClick={() => setMobileOpen(false)} className="mt-2">
                <Button className="w-full" size="sm">
                  {t("exploreCourses")}
                </Button>
              </Link>
              {loggedIn ? (
                <div className="mt-2">
                  <LogoutButton />
                </div>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)} className="mt-2">
                  <Button className="w-full" size="sm">
                    {t("login")}
                  </Button>
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

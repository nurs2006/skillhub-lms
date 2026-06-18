"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-6xl font-bold text-brand-600">404</h1>
      <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-white">
        {t("title")}
      </h2>
      <p className="mb-8 max-w-md text-slate-600 dark:text-slate-400">
        {t("description")}
      </p>
      <Link href="/">
        <Button>{t("backHome")}</Button>
      </Link>
    </div>
  );
}

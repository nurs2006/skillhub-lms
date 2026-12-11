"use client";

import { useTranslations } from "next-intl";

/** Переводимые заголовки страницы кабинета (переводы next-intl доступны только на клиенте). */
export function DashboardText({ k }: { k: "title" | "subtitle" | "enrolledCourses" | "recentActivity" }) {
  const t = useTranslations("dashboard");
  return <>{t(k)}</>;
}

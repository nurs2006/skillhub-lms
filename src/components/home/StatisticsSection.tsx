"use client";

import { Users, BookOpen, GraduationCap, Award } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PlatformStats } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/Motion";
import { formatNumber } from "@/lib/utils/format-number";

interface StatisticsSectionProps {
  stats: PlatformStats;
}

const statConfig = [
  { key: "students" as const, labelKey: "statsStudents", icon: Users, suffix: "+" },
  { key: "courses" as const, labelKey: "statsCourses", icon: BookOpen, suffix: "" },
  { key: "lessons" as const, labelKey: "statsLessons", icon: GraduationCap, suffix: "+" },
  { key: "instructors" as const, labelKey: "statsInstructors", icon: Award, suffix: "+" },
];

export function StatisticsSection({ stats }: StatisticsSectionProps) {
  const t = useTranslations("home");
  const { locale } = useLocaleContext();

  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statConfig.map((item, index) => (
            <StaggerItem key={item.key}>
              <FadeIn delay={index * 0.1}>
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white">
                    {formatNumber(stats[item.key], locale)}
                    {item.suffix}
                  </div>
                  <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {t(item.labelKey)}
                  </div>
                </div>
              </FadeIn>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

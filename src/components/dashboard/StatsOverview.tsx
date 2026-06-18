"use client";

import type { Course } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { useProgress } from "@/context/ProgressContext";
import { BookOpen, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

interface StatsOverviewProps {
  courses: Course[];
}

export function StatsOverview({ courses }: StatsOverviewProps) {
  const { progress, getCompletedCount, mounted } = useProgress();
  const t = useTranslations("dashboard");

  const enrolled = courses.filter((c) => progress.enrolledCourseIds.includes(c.id));
  const totalLessons = enrolled.reduce((sum, c) => sum + c.lessons.length, 0);
  const completedLessons = enrolled.reduce(
    (sum, c) => sum + (mounted ? getCompletedCount(c.id) : 0),
    0
  );
  const remainingLessons = totalLessons - completedLessons;
  const overallProgress =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const stats = [
    {
      label: t("overallProgress"),
      value: `${overallProgress}%`,
      icon: TrendingUp,
      color: "text-brand-600",
    },
    {
      label: t("completedLessons"),
      value: completedLessons,
      icon: CheckCircle2,
      color: "text-emerald-600",
    },
    {
      label: t("remainingLessons"),
      value: remainingLessons,
      icon: Clock,
      color: "text-amber-600",
    },
    {
      label: t("enrolledCount"),
      value: enrolled.length,
      icon: BookOpen,
      color: "text-blue-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </div>
              <div className="text-sm text-slate-500">{stat.label}</div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

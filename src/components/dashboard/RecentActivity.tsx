"use client";

import { CheckCircle2, Play, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useProgress } from "@/context/ProgressContext";
import { formatDate } from "@/lib/utils/cn";
import { EmptyState } from "@/components/ui/EmptyState";
import { Activity } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Activity as ActivityItem } from "@/lib/types";

function getActivityTitle(activity: ActivityItem, t: ReturnType<typeof useTranslations>) {
  if (activity.type === "course_started") {
    return t("activityStarted", { title: activity.title });
  }
  if (activity.type === "lesson_completed") {
    return t("activityCompleted", { title: activity.title });
  }
  return activity.title;
}

function formatRelativeTimeLocalized(
  dateString: string,
  t: ReturnType<typeof useTranslations>
) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return t("today");
  if (diffDays === 1) return t("yesterday");
  if (diffDays < 7) return t("daysAgo", { count: diffDays });
  if (diffDays < 30) return t("weeksAgo", { count: Math.floor(diffDays / 7) });
  return formatDate(dateString);
}

export function RecentActivity() {
  const { getRecentActivity, mounted } = useProgress();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const activities = mounted ? getRecentActivity() : [];

  const iconMap = {
    lesson_completed: CheckCircle2,
    course_started: Play,
    resource_downloaded: Download,
  };

  const colorMap = {
    lesson_completed: "text-brand-600 bg-brand-100 dark:bg-brand-900/30",
    course_started: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    resource_downloaded: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
  };

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title={t("noActivityTitle")}
        description={t("noActivityDesc")}
      />
    );
  }

  return (
    <div className="space-y-3">
      {activities.slice(0, 8).map((activity) => {
        const Icon = iconMap[activity.type];
        return (
          <Card key={activity.id} className="flex items-center gap-4 p-4">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorMap[activity.type]}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-slate-900 dark:text-white">
                {getActivityTitle(activity, t)}
              </p>
              <p className="text-sm text-slate-500">{activity.courseTitle}</p>
            </div>
            <span className="shrink-0 text-xs text-slate-400">
              {formatRelativeTimeLocalized(activity.timestamp, tCommon)}
            </span>
          </Card>
        );
      })}
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import type { Instructor } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { BookOpen, Users } from "lucide-react";
import { formatNumber } from "@/lib/utils/format-number";

interface InstructorCardProps {
  instructor: Instructor;
}

export function InstructorCard({ instructor }: InstructorCardProps) {
  const t = useTranslations("courses");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const { locale } = useLocaleContext();

  return (
    <Card className="p-6">
      <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        {t("yourInstructor")}
      </h3>
      <div className="flex items-start gap-4">
        <Avatar initials={instructor.avatar} size="lg" />
        <div>
          <h4 className="font-semibold text-slate-900 dark:text-white">
            {instructor.name}
          </h4>
          <p className="mb-2 text-sm text-brand-600 dark:text-brand-400">
            {instructor.title}
          </p>
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
            {instructor.bio}
          </p>
          <div className="flex gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              {instructor.coursesCount} {tNav("courses")}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {formatNumber(instructor.studentsCount, locale)} {tCommon("students")}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

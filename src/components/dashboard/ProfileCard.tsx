"use client";

import type { StudentProfile } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils/cn";
import { Mail, Calendar } from "lucide-react";
import { useTranslations } from "next-intl";

interface ProfileCardProps {
  profile: StudentProfile & { role?: "employee" | "mentor" | "admin" };
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const t = useTranslations("dashboard");
  const tr = useTranslations("common.roles");

  return (
    <Card className="p-6">
      <div className="flex flex-col items-center text-center sm:flex-row sm:text-left">
        <Avatar initials={profile.avatar} size="xl" className="mb-4 sm:mb-0 sm:mr-6" />
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {profile.name}
          </h2>
          <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{profile.role ? tr(profile.role) : profile.bio}</p>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Mail className="h-4 w-4" />
              {profile.email}
            </span>
            {profile.joinedDate && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {t("joined")} {formatDate(profile.joinedDate)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

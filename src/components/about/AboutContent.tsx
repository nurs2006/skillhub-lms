"use client";

import { Target, Lightbulb, Users, Award } from "lucide-react";
import type { TeamMember } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/Motion";
import { useTranslations } from "next-intl";

const benefitKeys = ["expert", "structured", "community", "progress"] as const;
const benefitIcons = [Lightbulb, Target, Users, Award];

interface AboutContentProps {
  teamMembers: TeamMember[];
}

export function AboutContent({ teamMembers }: AboutContentProps) {
  const t = useTranslations("about");
  const tRoot = useTranslations();

  const goals = t.raw("goals") as string[];
  const teamI18n = tRoot.raw("team") as Array<{ role: string; bio: string }>;

  const team = teamMembers.map((member, index) => ({
    ...member,
    role: teamI18n[index]?.role ?? member.role,
    bio: teamI18n[index]?.bio ?? member.bio,
  }));

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-600 to-emerald-500 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <FadeIn>
            <h1 className="mb-4 text-4xl font-bold sm:text-5xl">{t("title")}</h1>
            <p className="mx-auto max-w-2xl text-lg text-white/90">{t("subtitle")}</p>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <FadeIn>
            <h2 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
              {t("missionTitle")}
            </h2>
            <p className="mb-4 text-slate-600 dark:text-slate-400">{t("missionP1")}</p>
            <p className="text-slate-600 dark:text-slate-400">{t("missionP2")}</p>
          </FadeIn>
          <FadeIn delay={0.1}>
            <h2 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white">
              {t("goalsTitle")}
            </h2>
            <ul className="space-y-3">
              {goals.map((goal) => (
                <li
                  key={goal}
                  className="flex items-start gap-3 text-slate-600 dark:text-slate-400"
                >
                  <Target className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
                  {goal}
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </section>

      <section className="bg-slate-50 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="mb-10 text-center text-2xl font-bold text-slate-900 dark:text-white">
              {t("benefitsTitle")}
            </h2>
          </FadeIn>
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefitKeys.map((key, index) => {
              const Icon = benefitIcons[index];
              return (
                <StaggerItem key={key}>
                  <Card className="h-full p-6 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mb-2 font-semibold text-slate-900 dark:text-white">
                      {t(`benefits.${key}.title`)}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {t(`benefits.${key}.description`)}
                    </p>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="mb-10 text-center text-2xl font-bold text-slate-900 dark:text-white">
            {t("teamTitle")}
          </h2>
        </FadeIn>
        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <StaggerItem key={member.id}>
              <Card className="p-6 text-center">
                <Avatar initials={member.avatar} size="lg" className="mx-auto mb-4" />
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {member.name}
                </h3>
                <p className="mb-3 text-sm text-brand-600 dark:text-brand-400">
                  {member.role}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{member.bio}</p>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>
    </div>
  );
}

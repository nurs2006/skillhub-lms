"use client";

import Link from "next/link";
import {
  Briefcase,
  Code,
  Palette,
  BarChart3,
  Megaphone,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { Category } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/Motion";

const iconMap: Record<string, LucideIcon> = {
  Briefcase,
  Code,
  Palette,
  BarChart3,
  Megaphone,
  Globe,
};

interface CategoriesSectionProps {
  categories: Category[];
}

export function CategoriesSection({ categories }: CategoriesSectionProps) {
  const t = useTranslations("home");
  const tCategories = useTranslations("categories");
  const tCommon = useTranslations("common");

  return (
    <section className="bg-slate-50 py-20 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
              {t("categoriesTitle")}
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600 dark:text-slate-400">
              {t("categoriesSubtitle")}
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = iconMap[category.icon] ?? Briefcase;
            const isEmpty = category.courseCount === 0;

            return (
              <StaggerItem key={category.id}>
                <Link
                  href={
                    isEmpty
                      ? "/courses"
                      : `/courses?category=${category.slug}`
                  }
                >
                  <Card
                    hover={!isEmpty}
                    className={`p-6 ${isEmpty ? "opacity-60" : ""}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="mb-1 font-semibold text-slate-900 dark:text-white">
                          {tCategories(`${category.id}.name`)}
                        </h3>
                        <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                          {tCategories(`${category.id}.description`)}
                        </p>
                        <span className="text-xs font-medium text-brand-600 dark:text-brand-400">
                          {category.courseCount === 0
                            ? tCommon("comingSoon")
                            : tCategories(
                                category.courseCount === 1
                                  ? "courseCount"
                                  : "courseCountPlural",
                                { count: category.courseCount }
                              )}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}

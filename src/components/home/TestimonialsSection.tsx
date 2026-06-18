"use client";

import { Star, Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Testimonial } from "@/lib/types";
import { useLocaleContext } from "@/context/LocaleProvider";
import { getTestimonial } from "@/lib/i18n/localize";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/ui/Motion";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const t = useTranslations("home");
  const { locale } = useLocaleContext();

  return (
    <section className="bg-slate-50 py-20 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
              {t("testimonialsTitle")}
            </h2>
            <p className="mx-auto max-w-2xl text-slate-600 dark:text-slate-400">
              {t("testimonialsSubtitle")}
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="grid gap-6 sm:grid-cols-2">
          {testimonials.map((testimonial, index) => {
            const localized = getTestimonial(index, locale);
            const content = localized?.content ?? testimonial.content;
            const role = localized?.role ?? testimonial.role;

            return (
              <StaggerItem key={testimonial.id}>
                <Card className="relative h-full p-6">
                  <Quote className="absolute right-6 top-6 h-8 w-8 text-brand-100 dark:text-brand-900/40" />
                  <div className="mb-4 flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < testimonial.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mb-6 text-slate-600 dark:text-slate-300">
                    &ldquo;{content}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <Avatar initials={testimonial.avatar} size="md" />
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {role}
                      </div>
                    </div>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}

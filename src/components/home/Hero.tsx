"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ArrowRight, Play, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/Motion";

export function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-brand-50 dark:from-slate-950 dark:via-slate-900 dark:to-brand-950">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMmM1NWUiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeIn>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-300">
              <BookOpen className="h-4 w-4" />
              {t("badge")}
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              {t("title")}{" "}
              <span className="gradient-text">{t("titleHighlight")}</span>
            </h1>
            <p className="mb-8 max-w-xl text-lg text-slate-600 dark:text-slate-400">
              {t("subtitle")}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/courses">
                <Button size="lg">
                  {t("exploreCourses")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/courses/excel-from-scratch">
                <Button variant="outline" size="lg">
                  <Play className="h-4 w-4" />
                  {t("startLearning")}
                </Button>
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={0.2} direction="left">
            <motion.div
              className="relative mx-auto max-w-md lg:max-w-none"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>
                <div className="space-y-3">
                  <div className="h-8 rounded-lg bg-gradient-to-r from-brand-500 to-emerald-400" />
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-6 rounded bg-slate-100 dark:bg-slate-800"
                        style={{ opacity: 1 - i * 0.05 }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="h-20 flex-1 rounded-lg bg-brand-50 dark:bg-brand-900/20" />
                    <div className="h-20 w-20 rounded-lg bg-emerald-50 dark:bg-emerald-900/20" />
                  </div>
                </div>
                <p className="mt-4 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
                  {t("featuredCourse")}
                </p>
              </div>
            </motion.div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

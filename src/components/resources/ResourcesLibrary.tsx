"use client";

import { useState, useMemo } from "react";
import { FileText, Presentation, Download, Filter } from "lucide-react";
import type { Resource } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { FadeIn } from "@/components/ui/Motion";
import { useTranslations } from "next-intl";

interface ResourcesLibraryProps {
  resources: Resource[];
}

export function ResourcesLibrary({ resources }: ResourcesLibraryProps) {
  const t = useTranslations("resources");
  const tCommon = useTranslations("common");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "pdf" | "presentation">("all");

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const matchesSearch =
        !search.trim() ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.courseTitle.toLowerCase().includes(search.toLowerCase()) ||
        r.lessonTitle.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || r.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [resources, search, typeFilter]);

  const pdfCount = resources.filter((r) => r.type === "pdf").length;
  const presentationCount = resources.filter((r) => r.type === "presentation").length;

  const filterLabels: Record<"all" | "pdf" | "presentation", string> = {
    all: tCommon("all"),
    pdf: t("filterPdfs"),
    presentation: t("filterPresentations"),
  };

  return (
    <div>
      <FadeIn>
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {resources.length}
            </div>
            <div className="text-sm text-slate-500">{t("totalResources")}</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{pdfCount}</div>
            <div className="text-sm text-slate-500">{t("pdfDocuments")}</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{presentationCount}</div>
            <div className="text-sm text-slate-500">{t("presentationFiles")}</div>
          </Card>
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t("searchPlaceholder")}
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            {(["all", "pdf", "presentation"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                  typeFilter === type
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {filterLabels[type]}
              </button>
            ))}
          </div>
        </div>
      </FadeIn>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((resource, index) => (
            <FadeIn key={resource.id} delay={index * 0.03}>
              <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      resource.type === "pdf"
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-purple-100 dark:bg-purple-900/30"
                    }`}
                  >
                    {resource.type === "pdf" ? (
                      <FileText className="h-6 w-6 text-red-600 dark:text-red-400" />
                    ) : (
                      <Presentation className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {resource.title}
                    </p>
                    <p className="text-sm text-slate-500">
                      {resource.courseTitle} &middot; {resource.lessonTitle}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant={resource.type === "pdf" ? "pdf" : "presentation"}>
                        {resource.type === "pdf" ? t("filterPdfs") : t("filterPresentations")}
                      </Badge>
                      <span className="text-xs text-slate-400">{resource.fileSize}</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="shrink-0">
                  <Download className="h-4 w-4" />
                  {tCommon("download")}
                </Button>
              </Card>
            </FadeIn>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title={t("noResourcesTitle")}
          description={t("noResourcesDesc")}
        />
      )}
    </div>
  );
}

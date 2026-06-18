"use client";

import { useState } from "react";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { FileUpload } from "@/components/admin/FileUpload";
import { UploadsList } from "@/components/admin/FilePicker";
import { Card } from "@/components/ui/Card";
import { useTranslations } from "next-intl";

export default function AdminUploadsPage() {
  const t = useTranslations("admin");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <AdminHeader title={t("fileLibraryTitle")} description={t("fileLibraryDesc")} />

      <div className="mb-10 grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">{t("videos")}</h3>
          <FileUpload
            type="video"
            onUploadComplete={() => setRefreshKey((k) => k + 1)}
          />
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">{t("pdfs")}</h3>
          <FileUpload
            type="pdf"
            onUploadComplete={() => setRefreshKey((k) => k + 1)}
          />
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">
            {t("presentations")}
          </h3>
          <FileUpload
            type="presentation"
            onUploadComplete={() => setRefreshKey((k) => k + 1)}
          />
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          {t("allUploadedFiles")}
        </h3>
        <UploadsList key={refreshKey} onRefresh={() => setRefreshKey((k) => k + 1)} />
      </Card>
    </>
  );
}

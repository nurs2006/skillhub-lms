"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { Card } from "@/components/ui/Card";

interface AuditEntry {
  id: number;
  actorEmail: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
}

/** US-15: журнал действий администратора. */
export default function AdminAuditPage() {
  const t = useTranslations("admin");
  const [entries, setEntries] = useState<AuditEntry[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => setEntries(d.entries));
  }, []);

  return (
    <>
      <AdminHeader title={t("auditTitle")} description={t("auditDesc")} />
      <Card className="overflow-x-auto p-6">
        {entries.length === 0 ? (
          <p className="text-sm text-slate-500">{t("auditEmpty")}</p>
        ) : (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-4 font-medium">{t("auditDate")}</th>
                <th className="py-2 pr-4 font-medium">{t("auditActor")}</th>
                <th className="py-2 pr-4 font-medium">{t("auditAction")}</th>
                <th className="py-2 pr-4 font-medium">{t("auditObject")}</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(e.createdAt).toLocaleString()}</td>
                  <td className="py-2 pr-4">{e.actorEmail ?? "—"}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{e.action}</td>
                  <td className="py-2 pr-4 font-mono text-xs break-all">{e.entityId ?? e.entity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </>
  );
}

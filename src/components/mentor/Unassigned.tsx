"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HeartHandshake } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/SessionContext";

interface U {
  id: number;
  name: string;
  createdAt: string;
}

/** US-20: новички без наставника и кнопка «Взять под крыло». */
export function Unassigned({ onTaken }: { onTaken: () => void }) {
  const t = useTranslations("mentor");
  const { user } = useSession();
  const [users, setUsers] = useState<U[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/mentor/unassigned", { cache: "no-store" });
    if (res.ok) setUsers((await res.json()).users);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const take = async (id: number) => {
    const res = await fetch("/api/mentor/take", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id }),
    });
    if (res.ok || res.status === 409) {
      await load();
      onTaken();
    }
  };

  if (users.length === 0) return null;
  return (
    <Card className="p-4 sm:p-6">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <HeartHandshake className="h-5 w-5" />
        {t("unassignedTitle", { count: users.length })}
      </h2>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="text-slate-800 dark:text-slate-200">{u.name}</span>
            {user?.role === "mentor" ? (
              <Button size="sm" variant="outline" onClick={() => take(u.id)}>
                {t("takeUnderWing")}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </Card>
  );
}

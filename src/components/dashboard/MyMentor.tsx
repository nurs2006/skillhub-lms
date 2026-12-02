"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HeartHandshake } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useSession } from "@/context/SessionContext";

/** US-20: «Ваш наставник» в кабинете новичка. */
export function MyMentor() {
  const t = useTranslations("mentor");
  const { user } = useSession();
  const [mentor, setMentor] = useState<{ name: string } | null | undefined>(undefined);

  useEffect(() => {
    if (user?.role !== "employee") return;
    fetch("/api/me/mentor", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { mentor: null }))
      .then((d) => setMentor(d.mentor));
  }, [user]);

  if (user?.role !== "employee" || mentor === undefined) return null;
  return (
    <Card className="flex items-center gap-3 p-5" data-testid="my-mentor">
      <HeartHandshake className="h-6 w-6 text-brand-600" />
      <p className="text-sm text-slate-700 dark:text-slate-300">
        {mentor ? t("yourMentor", { name: mentor.name }) : t("noMentorYet")}
      </p>
    </Card>
  );
}

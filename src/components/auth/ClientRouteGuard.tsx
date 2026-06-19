"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { hasRole } from "@/lib/auth";
import type { AuthRole } from "@/lib/auth";

interface ClientRouteGuardProps {
  allowedRoles: AuthRole[];
  redirectTo?: string;
  children: React.ReactNode;
}

export function ClientRouteGuard({
  allowedRoles,
  redirectTo = "/login",
  children,
}: ClientRouteGuardProps) {
  const [pending, setPending] = useState(true);
  const router = useRouter();
  const t = useTranslations("login");

  useEffect(() => {
    const authorized = hasRole(allowedRoles);
    if (!authorized) {
      router.replace(redirectTo);
      return;
    }
    setPending(false);
  }, [allowedRoles, redirectTo, router]);

  if (pending) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white/90 px-6 py-5 text-center shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t("redirecting")}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

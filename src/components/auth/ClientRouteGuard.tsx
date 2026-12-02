"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "@/context/SessionContext";
import type { AuthRole } from "@/lib/auth";

interface ClientRouteGuardProps {
  allowedRoles: AuthRole[];
  redirectTo?: string;
  children: React.ReactNode;
}

/**
 * Удобство для интерфейса: пока сессия загружается — заглушка, без входа — на /login.
 * Настоящая защита выполняется на сервере (middleware + проверка роли в layout и API).
 */
export function ClientRouteGuard({ allowedRoles, redirectTo = "/login", children }: ClientRouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("login");
  const { user, loading } = useSession();
  const authorized = Boolean(user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (loading || authorized) return;
    router.replace(`${redirectTo}?next=${encodeURIComponent(pathname)}`);
  }, [loading, authorized, redirectTo, router, pathname]);

  if (!authorized) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white/90 px-6 py-5 text-center shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <p className="text-sm text-slate-600 dark:text-slate-300">{t("redirecting")}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

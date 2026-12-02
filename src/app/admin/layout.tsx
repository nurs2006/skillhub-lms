import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requirePageRole } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // US-03: роль проверяется на сервере по сессии в БД, до отрисовки страницы.
  await requirePageRole(["admin"], "/admin");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 pt-16 sm:px-6 lg:px-8 lg:pt-8">
          {children}
        </div>
      </div>
    </div>
  );
}

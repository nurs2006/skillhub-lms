import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { ClientRouteGuard } from "@/components/auth/ClientRouteGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 pt-16 sm:px-6 lg:px-8 lg:pt-8">
          <ClientRouteGuard allowedRoles={["admin"]}>
            {children}
          </ClientRouteGuard>
        </div>
      </div>
    </div>
  );
}

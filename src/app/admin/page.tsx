import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { readCourses, readUploads } from "@/lib/db/store";

export default async function AdminDashboardPage() {
  const [courses, uploads] = await Promise.all([readCourses(), readUploads()]);

  return <AdminDashboardClient courses={courses} uploads={uploads} />;
}

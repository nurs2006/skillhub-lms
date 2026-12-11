import type { Metadata } from "next";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { MyMentor } from "@/components/dashboard/MyMentor";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { EnrolledCourses } from "@/components/dashboard/EnrolledCourses";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { FadeIn } from "@/components/ui/Motion";
import { ClientRouteGuard } from "@/components/auth/ClientRouteGuard";
import { getCourses } from "@/lib/api/courses";
import { getCurrentUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { DashboardText } from "@/components/dashboard/DashboardText";
import type { StudentProfile } from "@/lib/types";
import type { Role as PublicUserRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Track your learning progress on SkillHub",
};

export default async function DashboardPage() {
  const [courses, user] = await Promise.all([getCourses(), getCurrentUser()]);
  // Профиль — вошедший пользователь из БД, а не демо-заглушка.
  let profile: (StudentProfile & { role: PublicUserRole }) | null = null;
  if (user) {
    const rows = await query<{ created_at: Date }>("SELECT created_at FROM users WHERE id = $1", [user.id]);
    const initials = user.name.split(/\s+/).map((w) => w[0] ?? "").join("").slice(0, 2).toUpperCase();
    profile = {
      id: String(user.id),
      name: user.name,
      email: user.email,
      avatar: initials || "?",
      joinedDate: rows[0]?.created_at ? new Date(rows[0].created_at).toISOString() : "",
      bio: "",
      role: user.role,
    };
  }

  return (
    <ClientRouteGuard allowedRoles={["employee", "mentor", "admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-slate-900 dark:text-white">
                <DashboardText k="title" />
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                <DashboardText k="subtitle" />
              </p>
            </div>
          </div>
        </FadeIn>

        <div className="space-y-8">
          <FadeIn delay={0.05}>
            {profile && <ProfileCard profile={profile} />}
            <div className="mt-4"><MyMentor /></div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <StatsOverview courses={courses} />
          </FadeIn>

          <div className="grid gap-8 lg:grid-cols-2">
            <FadeIn delay={0.15}>
              <div>
                <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  <DashboardText k="enrolledCourses" />
                </h2>
                <EnrolledCourses courses={courses} />
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <ProgressChart courses={courses} />
            </FadeIn>
          </div>

          <FadeIn delay={0.25}>
            <div>
              <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                <DashboardText k="recentActivity" />
              </h2>
              <RecentActivity />
            </div>
          </FadeIn>
        </div>
      </div>
    </ClientRouteGuard>
  );
}

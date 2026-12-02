import type { Metadata } from "next";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { MyMentor } from "@/components/dashboard/MyMentor";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { EnrolledCourses } from "@/components/dashboard/EnrolledCourses";
import { ProgressChart } from "@/components/dashboard/ProgressChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { FadeIn } from "@/components/ui/Motion";
import { ClientRouteGuard } from "@/components/auth/ClientRouteGuard";
import { getCourses, getStudentProfile } from "@/lib/api/courses";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Track your learning progress on SkillHub",
};

export default async function DashboardPage() {
  const [courses, profile] = await Promise.all([
    getCourses(),
    getStudentProfile(),
  ]);

  return (
    <ClientRouteGuard allowedRoles={["employee", "mentor", "admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-slate-900 dark:text-white">
                Learning Dashboard
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Track your progress, continue courses, and review recent activity
              </p>
            </div>
          </div>
        </FadeIn>

        <div className="space-y-8">
          <FadeIn delay={0.05}>
            <ProfileCard profile={profile} />
            <div className="mt-4"><MyMentor /></div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <StatsOverview courses={courses} />
          </FadeIn>

          <div className="grid gap-8 lg:grid-cols-2">
            <FadeIn delay={0.15}>
              <div>
                <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  Enrolled Courses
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
                Recent Activity
              </h2>
              <RecentActivity />
            </div>
          </FadeIn>
        </div>
      </div>
    </ClientRouteGuard>
  );
}

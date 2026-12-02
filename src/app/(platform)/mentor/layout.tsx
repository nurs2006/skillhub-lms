import { requirePageRole } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export default async function MentorLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole(["mentor", "admin"], "/mentor");
  return <>{children}</>;
}

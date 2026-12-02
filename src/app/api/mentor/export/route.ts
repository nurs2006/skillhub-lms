import { requireUser } from "@/lib/server/auth";
import { getMentees } from "@/lib/server/mentor";
import { menteesToCsv } from "@/lib/mentor-utils";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

/** US-10: экспорт отчёта в CSV. */
export async function GET() {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const csv = menteesToCsv(await getMentees(auth.user));
  await audit(auth.user, "export_csv", "report");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="skillhub-progress-${date}.csv"`,
    },
  });
}

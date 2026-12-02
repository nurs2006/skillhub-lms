import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { questionsForMentor, questionStats } from "@/lib/server/questions";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const isAdmin = auth.user.role === "admin";
  return NextResponse.json({
    questions: await questionsForMentor(auth.user.id, isAdmin),
    stats: await questionStats(auth.user.id, isAdmin),
  });
}

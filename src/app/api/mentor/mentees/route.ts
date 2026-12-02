import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { getMentees } from "@/lib/server/mentor";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  return NextResponse.json({ mentees: await getMentees(auth.user) });
}

import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { audit } from "@/lib/server/audit";

export const runtime = "nodejs";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(["mentor", "admin"]);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const rows = await query("DELETE FROM faq WHERE id = $1 RETURNING id", [Number(id)]);
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await audit(auth.user, "delete_faq", "faq", id);
  return NextResponse.json({ ok: true });
}

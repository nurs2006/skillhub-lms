import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** НФТ-02: проверка доступности для скрипта мониторинга. */
export async function GET() {
  const started = Date.now();
  try {
    await query("SELECT 1");
    return NextResponse.json({ status: "ok", db: "ok", ms: Date.now() - started });
  } catch {
    return NextResponse.json({ status: "degraded", db: "down" }, { status: 503 });
  }
}

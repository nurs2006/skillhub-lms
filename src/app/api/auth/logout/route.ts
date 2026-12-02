import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { destroySession } from "@/lib/server/auth";
import { SESSION_COOKIE } from "@/lib/roles";

export const runtime = "nodejs";

export async function POST() {
  const store = await cookies();
  await destroySession(store.get(SESSION_COOKIE)?.value);
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

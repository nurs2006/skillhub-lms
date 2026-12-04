import { NextResponse } from "next/server";
import {
  authenticate,
  createSession,
  isLockedOut,
  normalizeEmail,
  setSessionCookie,
  touchActivity,
} from "@/lib/server/auth";
import { homeForRole } from "@/lib/roles";
import { clientIp, limited } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const tooMany = limited("login", clientIp(request));
  if (tooMany) return tooMany;
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 400 });
  }
  if (isLockedOut(normalizeEmail(email))) {
    return NextResponse.json({ error: "too_many_attempts" }, { status: 429 });
  }

  const user = await authenticate(email, password);
  if (!user) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  const { token, expires } = await createSession(user.id);
  await touchActivity(user.id);
  const response = NextResponse.json({ user, redirectTo: homeForRole(user.role) });
  setSessionCookie(response, token, expires);
  return response;
}

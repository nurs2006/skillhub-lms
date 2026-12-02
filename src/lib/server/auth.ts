import "server-only";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "./db";
import { SESSION_COOKIE, type PublicUser, type Role } from "@/lib/roles";

const SESSION_TTL_DAYS = Number(process.env.SESSION_TTL_DAYS ?? 7);
const BCRYPT_ROUNDS = 10;

interface UserRow {
  id: number;
  email: string;
  name: string;
  role: Role;
  locale: "kz" | "ru";
  mentor_id: number | null;
  password_hash: string;
}

export function toPublicUser(row: Omit<UserRow, "password_hash">): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    locale: row.locale,
    mentorId: row.mentor_id,
  };
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePassword(password: string): string | null {
  if (typeof password !== "string" || password.length < 8) return "password_too_short";
  return null;
}

const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

// Простейшая защита от перебора: 5 неудачных попыток за 10 минут на e-mail.
const failedLogins = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 5;

export function isLockedOut(email: string): boolean {
  const entry = failedLogins.get(email);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    failedLogins.delete(email);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

function registerFailure(email: string) {
  const entry = failedLogins.get(email);
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    failedLogins.set(email, { count: 1, first: Date.now() });
  } else {
    entry.count += 1;
  }
}

export async function authenticate(email: string, password: string): Promise<PublicUser | null> {
  const normalized = normalizeEmail(email);
  const rows = await query<UserRow>(
    "SELECT id, email, name, role, locale, mentor_id, password_hash FROM users WHERE email = $1",
    [normalized]
  );
  const row = rows[0];
  // Сравнение выполняется всегда, чтобы время ответа не выдавало существование e-mail.
  const ok = await verifyPassword(password, row?.password_hash ?? "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
  if (!row || !ok) {
    registerFailure(normalized);
    return null;
  }
  failedLogins.delete(normalized);
  return toPublicUser(row);
}

export async function createSession(userId: number): Promise<{ token: string; expires: Date }> {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    expires,
  ]);
  await query("DELETE FROM sessions WHERE expires_at < now()");
  return { token, expires };
}

export function setSessionCookie(response: NextResponse, token: string, expires: Date) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    path: "/",
    expires,
  });
}

export async function destroySession(token: string | undefined) {
  if (!token) return;
  await query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
}

export async function getUserByToken(token: string | undefined): Promise<PublicUser | null> {
  if (!token) return null;
  const rows = await query<Omit<UserRow, "password_hash">>(
    `SELECT u.id, u.email, u.name, u.role, u.locale, u.mentor_id
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)]
  );
  return rows[0] ? toPublicUser(rows[0]) : null;
}

/** Текущий пользователь по cookie (Server Components и Route Handlers). */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const store = await cookies();
  return getUserByToken(store.get(SESSION_COOKIE)?.value);
}

export type AuthResult =
  | { ok: true; user: PublicUser }
  | { ok: false; response: NextResponse };

/** Проверка роли в API: 401 без входа, 403 при чужой роли (НФТ-06). */
export async function requireUser(roles?: Role[]): Promise<AuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "unauthorized" }, { status: 401 }) };
  }
  if (roles && !roles.includes(user.role)) {
    return { ok: false, response: NextResponse.json({ error: "forbidden" }, { status: 403 }) };
  }
  return { ok: true, user };
}

export async function touchActivity(userId: number) {
  await query("UPDATE users SET last_active_at = now() WHERE id = $1", [userId]);
}

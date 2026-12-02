// Клиентские помощники авторизации. Сессия хранится в httpOnly cookie на сервере;
// браузер не хранит ни токен, ни роль (раньше — localStorage, что позволяло подделать роль).
import type { PublicUser, Role } from "@/lib/roles";

export type AuthRole = Role;
export type { PublicUser };

export class LoginError extends Error {}

export async function login(email: string, password: string): Promise<{ user: PublicUser; redirectTo: string }> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new LoginError(data.error ?? "invalid_credentials");
  return data;
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
}

export async function fetchMe(): Promise<PublicUser | null> {
  const response = await fetch("/api/me", { cache: "no-store" }).catch(() => null);
  if (!response || !response.ok) return null;
  const data = await response.json();
  return data.user ?? null;
}

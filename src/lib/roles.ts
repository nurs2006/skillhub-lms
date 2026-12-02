// Общие (клиент + сервер) определения ролей и правил доступа. US-02, НФТ-06.
export const ROLES = ["employee", "mentor", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const SESSION_COOKIE = "sh_session";

export interface PublicUser {
  id: number;
  email: string;
  name: string;
  role: Role;
  locale: "kz" | "ru";
  mentorId: number | null;
}

/** Куда вести пользователя после входа. */
export function homeForRole(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "mentor") return "/mentor";
  return "/dashboard";
}

/**
 * Правила доступа к маршрутам. Порядок важен: первое совпадение по префиксу.
 * roles = null — нужен только вход; отсутствие правила — маршрут публичный.
 */
export const ACCESS_RULES: { prefix: string; roles: Role[] | null }[] = [
  { prefix: "/api/admin", roles: ["admin"] },
  { prefix: "/api/upload", roles: ["admin"] },
  { prefix: "/api/uploads", roles: ["admin"] },
  { prefix: "/api/mentor", roles: ["mentor", "admin"] },
  { prefix: "/api/progress", roles: null },
  { prefix: "/api/me", roles: null },
  { prefix: "/api/questions", roles: null },
  { prefix: "/api/faq", roles: null },
  { prefix: "/faq", roles: null },
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/mentor", roles: ["mentor", "admin"] },
  { prefix: "/dashboard", roles: null },
];

export function ruleFor(pathname: string) {
  return ACCESS_RULES.find(
    (r) => pathname === r.prefix || pathname.startsWith(r.prefix + "/")
  );
}

export function isAllowed(role: Role | null, pathname: string): boolean {
  const rule = ruleFor(pathname);
  if (!rule) return true;
  if (!role) return false;
  return rule.roles === null || rule.roles.includes(role);
}

import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "./auth";
import { homeForRole, type Role } from "@/lib/roles";

/** Серверная проверка роли для страниц (US-02, US-03). */
export async function requirePageRole(roles: Role[], path: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (!roles.includes(user.role)) redirect(homeForRole(user.role));
  return user;
}

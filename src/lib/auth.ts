export type AuthRole = "student" | "admin";

export interface AuthSession {
  name: string;
  email: string;
  role: AuthRole;
  token: string;
}

export const AUTH_STORAGE_KEY = "skillhub-session";

const mockUsers = [
  {
    email: "student@skillhub.com",
    password: "student123",
    role: "student" as const,
    name: "SkillHub Learner",
  },
  {
    email: "admin@skillhub.kz",
    password: "admin123",
    role: "admin" as const,
    name: "SkillHub Admin",
  },
];

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.localStorage.getItem(AUTH_STORAGE_KEY) ?? window.sessionStorage.getItem(AUTH_STORAGE_KEY);
  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored) as AuthSession;
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession, remember = true) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);

  const storage = remember ? window.localStorage : window.sessionStorage;
  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

export function mockAuthenticate(email: string, password: string, remember = true): AuthSession {
  const normalizedEmail = normalizeEmail(email);
  // Try to match a mock user by normalized email (handles case/whitespace)
  const matchedUser = mockUsers.find((u) => normalizeEmail(u.email) === normalizedEmail);
  if (matchedUser) {
    if (password !== matchedUser.password) {
      throw new Error("invalid_credentials");
    }
    const session: AuthSession = {
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      token: `mock-session-${Date.now()}`,
    };
    setSession(session, remember);
    return session;
  }

  // Treat any other email as a student account for the mock system
  if (password.length < 6) {
    throw new Error("invalid_credentials");
  }

  const displayName = email.split("@")[0] || "Student";
  const session: AuthSession = {
    name: displayName,
    email: normalizedEmail,
    role: "student",
    token: `mock-session-${Date.now()}`,
  };

  setSession(session, remember);
  return session;
}

export function isAuthenticated(): boolean {
  return Boolean(getSession());
}

export function hasRole(role: AuthRole | AuthRole[]): boolean {
  const session = getSession();
  if (!session) {
    return false;
  }

  if (Array.isArray(role)) {
    return role.includes(session.role);
  }

  return session.role === role;
}

"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { fetchMe, logout as apiLogout, type PublicUser } from "@/lib/auth";
import { useLocaleContext } from "@/context/LocaleProvider";

interface SessionContextType {
  user: PublicUser | null;
  loading: boolean;
  refresh: () => Promise<PublicUser | null>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { locale, setLocale } = useLocaleContext();
  const syncedLocale = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const me = await fetchMe();
    setUser(me);
    setLoading(false);
    if (me) {
      // US-06: язык из профиля имеет приоритет над языком браузера.
      syncedLocale.current = me.locale;
      setLocale(me.locale);
    }
    return me;
  }, [setLocale]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Смена языка переключателем сохраняется в профиль.
  useEffect(() => {
    if (!user || syncedLocale.current === locale) return;
    syncedLocale.current = locale;
    void fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale }),
    });
  }, [locale, user]);

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
  }, []);

  return (
    <SessionContext.Provider value={{ user, loading, refresh, logout }}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used within SessionProvider");
  return context;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AdminHeader } from "@/components/admin/AdminSidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface UserListItem {
  id: number;
  email: string;
  name: string;
  role: "employee" | "mentor" | "admin";
  mentorId: number | null;
  mentorName: string | null;
  lastActiveAt: string | null;
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

export default function AdminUsersPage() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "employee", mentorId: "" });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    if (res.ok) setUsers((await res.json()).users);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, mentorId: form.mentorId ? Number(form.mentorId) : null }),
    });
    if (res.ok) {
      setForm({ name: "", email: "", password: "", role: "employee", mentorId: "" });
      await load();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "error");
    }
  };

  const mentors = users.filter((u) => u.role === "mentor");

  return (
    <>
      <AdminHeader title={t("usersTitle")} description={t("usersDesc")} />
      <Card className="mb-8 p-6">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input required placeholder={t("userName")} aria-label={t("userName")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          <input required type="email" placeholder="email@company.kz" aria-label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
          <input required type="password" minLength={8} placeholder={t("userPassword")} aria-label={t("userPassword")} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
          <select aria-label={t("userRole")} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
            {(["employee", "mentor", "admin"] as const).map((r) => (
              <option key={r} value={r}>{tCommon(`roles.${r}`)}</option>
            ))}
          </select>
          {form.role === "employee" ? (
            <select aria-label={t("userMentor")} value={form.mentorId} onChange={(e) => setForm({ ...form, mentorId: e.target.value })} className={inputClass}>
              <option value="">{t("noMentor")}</option>
              {mentors.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          ) : <div className="hidden lg:block" />}
          <Button type="submit">{t("createUser")}</Button>
        </form>
        {error ? <p role="alert" className="mt-3 text-sm text-red-600">{error}</p> : null}
      </Card>
      <Card className="overflow-x-auto p-6">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-4 font-medium">{t("userName")}</th>
              <th className="py-2 pr-4 font-medium">{t("userRole")}</th>
              <th className="py-2 pr-4 font-medium">{t("userMentor")}</th>
              <th className="py-2 pr-4 font-medium">{t("lastActivity")}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-2 pr-4">
                  <div className="font-medium text-slate-900 dark:text-white">{u.name}</div>
                  <div className="text-xs text-slate-500">{u.email}</div>
                </td>
                <td className="py-2 pr-4">{tCommon(`roles.${u.role}`)}</td>
                <td className="py-2 pr-4">{u.mentorName ?? "—"}</td>
                <td className="py-2 pr-4">{u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

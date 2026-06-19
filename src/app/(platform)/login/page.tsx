"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/Motion";
import { useTheme } from "@/context/ThemeContext";
import { mockAuthenticate } from "@/lib/auth";

interface FormErrors {
  email?: string;
  password?: string;
}

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition duration-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-500/20";

export default function LoginPage() {
  const t = useTranslations("login");
  const router = useRouter();
  const { theme } = useTheme();

  const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors: FormErrors = {};

    if (!email.trim()) {
      nextErrors.email = t("errors.emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = t("errors.emailInvalid");
    }

    if (!password) {
      nextErrors.password = t("errors.passwordRequired");
    } else if (password.length < 6) {
      nextErrors.password = t("errors.passwordMin");
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    setLoginError("");

    try {
      const session = mockAuthenticate(email, password, rememberMe);
      router.push(session.role === "admin" ? "/admin" : "/dashboard");
    } catch (error) {
      setLoginError(t("errors.invalidCredentials"));
      setSubmitting(false);
    }
  };

  return (
    <main className={`min-h-screen py-10 ${theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <FadeIn className="w-full max-w-md">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="space-y-4 px-8 pt-8 pb-0">
              <div className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
                {t("badge")}
              </div>
              <div>
                <h1 className="text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{t("subtitle")}</p>
              </div>
              
            </CardHeader>

            <CardContent className="px-8 pt-4 pb-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    {t("email")}
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    placeholder="example@mail.com"
                  />
                  {errors.email ? (
                    <p id="email-error" className="mt-2 text-sm text-red-600 dark:text-red-400">
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      {t("password")}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
                    >
                      {showPassword ? t("hidePassword") : t("showPassword")}
                    </button>
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClass}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    placeholder="••••••••"
                  />
                  {errors.password ? (
                    <p id="password-error" className="mt-2 text-sm text-red-600 dark:text-red-400">
                      {errors.password}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-4 text-sm sm:text-base">
                  <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600"
                    />
                    {t("rememberMe")}
                  </label>
                  <Link href="/forgot-password" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
                    {t("forgotPassword")}
                  </Link>
                </div>

                {loginError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-950/20 dark:text-red-200">
                    {loginError}
                  </div>
                ) : null}

                <Button type="submit" className="w-full" disabled={submitting}>
                  {t("loginButton")}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 px-8 pb-8 pt-0 text-sm text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p>{t("registerPrompt")}</p>
              <Link href="/register" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">
                {t("registerLink")}
              </Link>
            </CardFooter>
          </Card>
        </FadeIn>
      </div>
    </main>
  );
}

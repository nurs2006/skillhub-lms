import type { Metadata } from "next";
import { ThemeProvider } from "@/context/ThemeContext";
import { ProgressProvider } from "@/context/ProgressContext";
import { LocaleProvider } from "@/context/LocaleProvider";
import { SessionProvider } from "@/context/SessionContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SkillHub",
    template: "%s | SkillHub",
  },
  description: "SkillHub for Teams — корпоративная платформа обучения (kk/ru)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="kk" suppressHydrationWarning>
      <body className="font-sans">
        <LocaleProvider>
          <SessionProvider>
            <ThemeProvider>
              <ProgressProvider>{children}</ProgressProvider>
            </ThemeProvider>
          </SessionProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}

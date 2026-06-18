import type { Metadata } from "next";
import { ThemeProvider } from "@/context/ThemeContext";
import { ProgressProvider } from "@/context/ProgressContext";
import { LocaleProvider } from "@/context/LocaleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SkillHub",
    template: "%s | SkillHub",
  },
  description: "SkillHub — modern online learning platform",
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
          <ThemeProvider>
            <ProgressProvider>{children}</ProgressProvider>
          </ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useSession } from "@/context/SessionContext";

export function LogoutButton() {
  const t = useTranslations("common");
  const { logout } = useSession();

  const handleLogout = async () => {
    await logout();
    window.location.assign("/login");
  };

  return (
    <Button variant="outline" onClick={handleLogout}>
      <LogOut className="mr-2 h-4 w-4" />
      {t("logout")}
    </Button>
  );
}

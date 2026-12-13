"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Alert } from "@/admin/ui";
import { AlertCircle } from "lucide-react";

export function SetupNotice() {
  const { t } = useI18n();

  return (
    <div style={{ maxWidth: 640, margin: "48px auto", width: "100%" }}>
      <Alert variant="destructive" icon={<AlertCircle />} title={t("setup.title")}>
        <p style={{ margin: 0 }}>{t("setup.body")}</p>
      </Alert>
    </div>
  );
}

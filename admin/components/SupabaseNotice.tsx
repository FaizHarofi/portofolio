"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Alert } from "@/admin/ui";
import { AlertTriangle } from "lucide-react";

interface SupabaseNoticeProps {
  enabled: boolean;
  reason: string | null;
}

export function SupabaseNotice({ enabled, reason }: SupabaseNoticeProps) {
  const { t } = useI18n();

  if (!reason) return null;

  return (
    <Alert variant="warning" icon={<AlertTriangle />} title={t("supabase.title")}>
      <p style={{ margin: 0 }}>{enabled ? t("supabase.bodyFallback") : t("supabase.bodyLocal")}</p>
      <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
        {t("supabase.hint")}
      </p>
      <p className="sa-text-xs sa-muted" style={{ margin: 0 }}>
        {t("supabase.detail")}: {reason}
      </p>
    </Alert>
  );
}

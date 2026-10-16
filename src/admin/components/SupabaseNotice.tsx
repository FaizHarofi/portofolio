"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Column, Row, Text } from "@once-ui-system/core";

interface SupabaseNoticeProps {
  enabled: boolean;
  reason: string | null;
}

export function SupabaseNotice({ enabled, reason }: SupabaseNoticeProps) {
  const { t } = useI18n();

  if (!reason) return null;

  return (
    <Row
      fillWidth
      gap="12"
      padding="16"
      radius="m"
      background="warning-alpha-weak"
      border="warning-alpha-medium"
    >
      <Column fillWidth gap="4">
        <Text variant="label-strong-s" onBackground="warning-strong">
          {t("supabase.title")}
        </Text>
        <Text variant="body-default-s">
          {enabled ? t("supabase.bodyFallback") : t("supabase.bodyLocal")}
        </Text>
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("supabase.hint")}
        </Text>
        <Text variant="body-default-xs" onBackground="neutral-weak">
          {t("supabase.detail")}: {reason}
        </Text>
      </Column>
    </Row>
  );
}

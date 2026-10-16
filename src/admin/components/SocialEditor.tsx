"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import type { Social } from "@/types";
import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PanelSection } from "./PanelSection";
import { SocialRows, toSocial, toSocialFormRows } from "./SocialRows";
import type { SocialFormRow } from "./SocialRows";

interface SocialEditorProps {
  initial: Social;
}

export function SocialEditor({ initial }: SocialEditorProps) {
  const { t } = useI18n();
  const router = useRouter();

  const [rows, setRows] = useState<SocialFormRow[]>(() => toSocialFormRows(initial));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateRows = (next: SocialFormRow[]) => {
    setRows(next);
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      await saveSettings({ social: toSocial(rows) });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof AdminApiError && caught.code === "unauthorized"
          ? t("error.unauthorized")
          : t("error.request"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Column fillWidth gap="24" maxWidth="xl">
      <Row fillWidth horizontal="between" vertical="center" wrap gap="12">
        <Column fillWidth gap="4">
          <Heading variant="display-strong-s">{t("social.title")}</Heading>
          <Text variant="body-default-m" onBackground="neutral-weak">
            {t("social.subtitle")}
          </Text>
        </Column>
        <Row gap="8" wrap vertical="center">
          {saved && (
            <Text variant="body-default-s" onBackground="success-strong">
              {t("common.saved")}
            </Text>
          )}
          <Button type="button" loading={saving} onClick={handleSave}>
            {t("common.save")}
          </Button>
        </Row>
      </Row>

      {error && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {error}
        </Text>
      )}

      <PanelSection>
        <SocialRows rows={rows} onChange={updateRows} />
      </PanelSection>
    </Column>
  );
}

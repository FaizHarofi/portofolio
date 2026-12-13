"use client";

import { useI18n } from "@/admin/I18nProvider";
import { AdminApiError, saveSettings } from "@/admin/api";
import { Alert, Badge, Button, Card, CardContent } from "@/admin/ui";
import type { Social } from "@/types";
import { AlertCircle, Check, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
    <div className="sa-stack">
      <div className="sa-page-header">
        <div>
          <h1 className="sa-page-title">{t("social.title")}</h1>
          <p className="sa-page-subtitle">{t("social.subtitle")}</p>
        </div>
        <div className="sa-row">
          {saved && (
            <Badge variant="success">
              <Check size={12} />
              {t("common.saved")}
            </Badge>
          )}
          <Button loading={saving} onClick={handleSave}>
            {!saving && <Save />}
            {t("common.save")}
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{error}</span>
        </Alert>
      )}

      <Card>
        <CardContent style={{ paddingTop: 18 }}>
          <div className="sa-stack">
            <SocialRows rows={rows} onChange={updateRows} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

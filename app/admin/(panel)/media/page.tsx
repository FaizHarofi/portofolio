"use client";

import { useI18n } from "@/admin/I18nProvider";
import { MediaGrid } from "@/admin/components/MediaGrid";
import { Card, CardContent } from "@/admin/ui";

export default function MediaPage() {
  const { t } = useI18n();

  return (
    <div className="sa-stack">
      <div>
        <h1 className="sa-page-title">{t("media.title")}</h1>
        <p className="sa-page-subtitle">
          {t("media.dropHere")} · {t("media.typeHint")}
        </p>
      </div>
      <Card>
        <CardContent style={{ paddingTop: 20 }}>
          <MediaGrid />
        </CardContent>
      </Card>
    </div>
  );
}

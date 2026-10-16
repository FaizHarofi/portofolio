"use client";

import { useI18n } from "@/admin/I18nProvider";
import { MediaGrid } from "@/admin/components/MediaGrid";
import { Column, Heading, Text } from "@once-ui-system/core";

export default function MediaPage() {
  const { t } = useI18n();

  return (
    <Column fillWidth gap="24">
      <Column fillWidth gap="4">
        <Heading variant="display-strong-s">{t("media.title")}</Heading>
        <Text variant="body-default-m" onBackground="neutral-weak">
          {t("media.dropHere")}
        </Text>
        <Text variant="body-default-s" onBackground="neutral-weak">
          {t("media.typeHint")}
        </Text>
      </Column>
      <MediaGrid />
    </Column>
  );
}

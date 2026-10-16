"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Column, Heading, Text } from "@once-ui-system/core";

export function SetupNotice() {
  const { t } = useI18n();

  return (
    <Column fillWidth paddingY="64" horizontal="center" gap="12">
      <Column maxWidth="m" fillWidth gap="8" background="surface" radius="m" padding="24">
        <Heading variant="heading-strong-m">{t("setup.title")}</Heading>
        <Text variant="body-default-m" onBackground="neutral-weak">
          {t("setup.body")}
        </Text>
      </Column>
    </Column>
  );
}

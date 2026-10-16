"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Button, Dialog, Row } from "@once-ui-system/core";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description?: string;
  /** Defaults to the shared "Delete" label. */
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useI18n();

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      description={description}
      footer={
        <Row fillWidth gap="8" horizontal="end">
          <Button size="m" variant="tertiary" type="button" onClick={onCancel}>
            {t("common.no")}
          </Button>
          <Button size="m" variant="danger" type="button" onClick={onConfirm}>
            {confirmLabel ?? t("common.yes")}
          </Button>
        </Row>
      }
    />
  );
}

"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Button, Dialog } from "@/admin/ui";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description?: string;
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
      open={isOpen}
      onClose={onCancel}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            {t("common.no")}
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {confirmLabel ?? t("common.yes")}
          </Button>
        </>
      }
    />
  );
}

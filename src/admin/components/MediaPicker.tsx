"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Dialog } from "@once-ui-system/core";
import { MediaGrid } from "./MediaGrid";

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

export function MediaPicker({ isOpen, onClose, onSelect }: MediaPickerProps) {
  const { t } = useI18n();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t("common.chooseImage")}>
      <MediaGrid
        onSelect={(url) => {
          onSelect(url);
          onClose();
        }}
      />
    </Dialog>
  );
}

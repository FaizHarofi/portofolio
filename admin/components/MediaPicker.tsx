"use client";

import { useI18n } from "@/admin/I18nProvider";
import { Dialog } from "@/admin/ui";
import type { MediaKind } from "@/lib/media";
import { MediaGrid } from "./MediaGrid";

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  title?: string;
  defaultFilter?: "all" | MediaKind;
}

export function MediaPicker({
  isOpen,
  onClose,
  onSelect,
  title,
  defaultFilter = "all",
}: MediaPickerProps) {
  const { t } = useI18n();

  return (
    <Dialog
      open={isOpen}
      size="lg"
      onClose={onClose}
      title={title ?? t("common.chooseImage")}
    >
      <MediaGrid
        defaultFilter={defaultFilter}
        onSelect={(url) => {
          onSelect(url);
          onClose();
        }}
      />
    </Dialog>
  );
}

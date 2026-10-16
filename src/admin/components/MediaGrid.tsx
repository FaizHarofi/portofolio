"use client";

import { useI18n } from "@/admin/I18nProvider";
import {
  type MediaFile,
  deleteMediaMany,
  fetchUploadLimitMB,
  formatBytes,
  listMedia,
  uploadMedia,
} from "@/admin/media";
import { mediaKind } from "@/lib/media";
import { Button, Checkbox, Column, Grid, Media, Row, Text } from "@once-ui-system/core";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

const previewBox: CSSProperties = {
  width: "100%",
  aspectRatio: "1 / 1",
  objectFit: "cover",
  display: "block",
};

function displayName(name: string): string {
  return name.split("/").pop() ?? name;
}

function Preview({ file, onClick }: { file: MediaFile; onClick?: () => void }) {
  const kind = mediaKind(file);
  const cursor = onClick ? "pointer" : "default";

  if (kind === "image") {
    return (
      <Media
        src={file.url}
        alt={file.name}
        aspectRatio="1 / 1"
        radius="s"
        sizes="(max-width: 640px) 50vw, 25vw"
        unoptimized
        style={{ cursor }}
        onClick={onClick}
      />
    );
  }

  if (kind === "video") {
    return <video src={file.url} controls preload="metadata" style={previewBox} />;
  }

  if (kind === "audio") {
    return (
      <Column
        fillWidth
        center
        gap="8"
        paddingY="40"
        paddingX="8"
        background="neutral-alpha-weak"
        radius="s"
      >
        <Text variant="label-default-s" onBackground="neutral-weak">
          {file.name.split(".").pop()?.toUpperCase()}
        </Text>
        <audio src={file.url} controls style={{ width: "100%" }} />
      </Column>
    );
  }

  return (
    <Column
      fillWidth
      center
      gap="4"
      paddingY="48"
      paddingX="8"
      border="neutral-alpha-weak"
      borderStyle="dashed"
      radius="s"
      onClick={onClick}
    >
      <Text variant="heading-strong-s" onBackground="neutral-weak">
        {file.name.split(".").pop()?.toUpperCase()}
      </Text>
      <Text variant="body-default-xs" onBackground="neutral-weak">
        {formatBytes(file.size)}
      </Text>
    </Column>
  );
}

interface MediaGridProps {
  onSelect?: (url: string) => void;
}

export function MediaGrid({ onSelect }: MediaGridProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  const selectable = !onSelect;
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [limitMB, setLimitMB] = useState<number | null>(null);
  // Pending delete waiting for a Yes in the confirm dialog.
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await listMedia();
      setFiles(next);
      setSelected((current) => current.filter((name) => next.some((file) => file.name === name)));
      setMessage(null);
    } catch {
      setMessage(t("media.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    let active = true;
    fetchUploadLimitMB()
      .then((mb) => {
        if (active) setLimitMB(mb);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    for (const file of Array.from(fileList)) {
      try {
        await uploadMedia(file, setBusy);
      } catch (error) {
        const code = error instanceof Error ? error.message : "";
        if (code === "invalid-type") setMessage(t("media.invalidType"));
        else if (code === "too-large") {
          setMessage(
            limitMB !== null ? `${t("media.tooLarge")} (${limitMB} MB)` : `${t("media.tooLarge")}.`,
          );
        } else setMessage(t("media.uploadFailed"));
        break;
      }
    }

    await refresh();
  };

  const removeFiles = async (names: string[]) => {
    if (names.length === 0) return;

    try {
      await deleteMediaMany(names);
      setFiles((current) => current.filter((file) => !names.includes(file.name)));
      setSelected((current) => current.filter((name) => !names.includes(name)));
      setMessage(null);
    } catch {
      setMessage(t("media.deleteFailed"));
    }
  };

  const handleDelete = (name: string) => {
    setPendingDelete([name]);
  };

  const handleDeleteSelected = () => {
    if (selected.length === 0) return;
    setPendingDelete(selected);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const names = pendingDelete;
    setPendingDelete(null);
    await removeFiles(names);
  };

  const toggleSelected = (name: string) => {
    setSelected((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    );
  };

  const allSelected = files.length > 0 && selected.length === files.length;
  const someSelected = selected.length > 0 && !allSelected;

  const toggleAll = () => {
    setSelected(allSelected ? [] : files.map((file) => file.name));
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Column fillWidth gap="16">
      <Row fillWidth gap="12" horizontal="between" vertical="center" wrap>
        <Row gap="12" vertical="center" wrap>
          <Button prefixIcon="plus" loading={busy} onClick={() => inputRef.current?.click()}>
            {busy ? t("media.uploading") : t("media.upload")}
          </Button>
          {limitMB !== null && (
            <Text variant="body-default-xs" onBackground="neutral-weak">
              {`${t("media.limitHint")} ${limitMB} MB`}
            </Text>
          )}
        </Row>

        <Row gap="8" vertical="center" wrap>
          {selectable && files.length > 0 && (
            <>
              <Checkbox
                id="media-select-all"
                isChecked={allSelected}
                isIndeterminate={someSelected}
                onToggle={toggleAll}
                label={
                  <Text variant="body-default-xs" onBackground="neutral-weak">
                    {t("media.selectAll")}
                  </Text>
                }
              />
              <Button
                size="s"
                variant="tertiary"
                weight="default"
                prefixIcon="trash"
                disabled={selected.length === 0}
                onClick={handleDeleteSelected}
              >
                {selected.length > 0
                  ? `${t("media.deleteSelected")} (${selected.length})`
                  : t("media.deleteSelected")}
              </Button>
            </>
          )}
          <Text variant="body-default-xs" onBackground="neutral-weak">
            {files.length} file
          </Text>
        </Row>
      </Row>

      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {message && (
        <Text variant="body-default-s" onBackground="danger-strong">
          {message}
        </Text>
      )}

      {loading ? (
        <Column fillWidth center style={{ minHeight: "24rem" }}>
          <Text variant="body-default-m" onBackground="neutral-weak">
            {t("common.loading")}
          </Text>
        </Column>
      ) : files.length === 0 ? (
        <Column
          fillWidth
          center
          paddingY="48"
          gap="12"
          border="neutral-alpha-weak"
          borderStyle="dashed"
          radius="m"
          onClick={() => inputRef.current?.click()}
        >
          <Text variant="body-default-m" onBackground="neutral-weak">
            {t("media.empty")}
          </Text>
        </Column>
      ) : (
        <Grid columns="4" fillWidth gap="16" s={{ columns: 2 }} xs={{ columns: 2 }}>
          {files.map((file, index) => (
            <Column
              key={file.name}
              fillWidth
              gap="8"
              background="surface"
              border="neutral-alpha-weak"
              radius="m"
              padding="8"
            >
              {selectable ? (
                <Row fillWidth gap="8" vertical="center" style={{ overflow: "hidden" }}>
                  <Checkbox
                    id={`media-select-${index}`}
                    isChecked={selected.includes(file.name)}
                    onToggle={() => toggleSelected(file.name)}
                    label={<span style={{ display: "none" }}>{displayName(file.name)}</span>}
                  />
                  <Column
                    fillWidth
                    style={{ minWidth: 0, cursor: "pointer" }}
                    onClick={() => toggleSelected(file.name)}
                  >
                    <Text variant="body-default-xs" truncate>
                      {displayName(file.name)}
                    </Text>
                  </Column>
                </Row>
              ) : (
                <Text variant="body-default-xs" onBackground="neutral-weak" truncate>
                  {displayName(file.name)}
                </Text>
              )}

              <Preview file={file} onClick={onSelect ? () => onSelect(file.url) : undefined} />

              <Text variant="body-default-xs" onBackground="neutral-weak">
                {formatBytes(file.size)}
              </Text>

              <Row fillWidth gap="4" horizontal="between" vertical="center">
                <Button
                  size="s"
                  variant="tertiary"
                  weight="default"
                  onClick={() => handleCopy(file.url)}
                >
                  {copied === file.url ? t("media.copied") : t("media.copy")}
                </Button>
                <Button
                  size="s"
                  variant="tertiary"
                  weight="default"
                  onClick={() => handleDelete(file.name)}
                >
                  {t("common.delete")}
                </Button>
              </Row>
            </Column>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={t("common.delete")}
        description={
          (pendingDelete?.length ?? 0) > 1 ? t("media.deleteManyConfirm") : t("media.deleteConfirm")
        }
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Column>
  );
}

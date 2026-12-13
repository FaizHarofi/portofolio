"use client";

import { useI18n } from "@/admin/I18nProvider";
import {
  type MediaFile,
  deleteMediaMany,
  fetchUploadLimitMB,
  formatBytes,
  listMedia,
  renameMedia,
  uploadMedia,
} from "@/admin/media";
import { Alert, Button, Checkbox, Input } from "@/admin/ui";
import { type MediaKind, mediaKind } from "@/lib/media";
import classNames from "classnames";
import {
  AlertCircle,
  Check,
  Copy,
  File as FileIcon,
  Loader2,
  Music,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

type MediaFilter = "all" | MediaKind;

function displayName(name: string): string {
  return name.split("/").pop() ?? name;
}

function splitNameExt(name: string): { stem: string; ext: string } {
  const leaf = displayName(name);
  const dot = leaf.lastIndexOf(".");
  if (dot <= 0) return { stem: leaf, ext: "" };
  return { stem: leaf.slice(0, dot), ext: leaf.slice(dot) };
}

function Preview({ file, onClick }: { file: MediaFile; onClick?: () => void }) {
  const kind = mediaKind(file);

  if (kind === "image") {
    return (
      <div
        className="sa-media-thumb"
        style={{ cursor: onClick ? "pointer" : "default" }}
        onClick={onClick}
      >
        <img src={file.url} alt={file.name} loading="lazy" />
      </div>
    );
  }

  if (kind === "video") {
    return (
      <div className="sa-media-thumb" style={{ background: "#000" }}>
        <video src={file.url} controls playsInline preload="metadata" />
      </div>
    );
  }

  if (kind === "audio") {
    return (
      <div
        className="sa-media-thumb"
        style={{ flexDirection: "column", gap: 8, padding: 10 }}
      >
        <Music size={24} className="sa-muted" />
        <audio src={file.url} controls style={{ width: "100%" }} />
      </div>
    );
  }

  return (
    <div
      className="sa-media-thumb"
      style={{ flexDirection: "column", gap: 6, padding: 12, cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
    >
      <FileIcon size={24} className="sa-muted" />
      <span className="sa-text-xs" style={{ fontWeight: 600 }}>
        {file.name.split(".").pop()?.toUpperCase()}
      </span>
    </div>
  );
}

interface MediaGridProps {
  onSelect?: (url: string) => void;
  defaultFilter?: MediaFilter;
}

export function MediaGrid({ onSelect, defaultFilter = "all" }: MediaGridProps) {
  const { t, language } = useI18n();
  const isId = language === "id";
  const inputRef = useRef<HTMLInputElement>(null);

  const selectable = !onSelect;
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState<MediaFilter>(defaultFilter);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [limitMB, setLimitMB] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string[] | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [renaming, setRenaming] = useState(false);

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

  const counts = useMemo(() => {
    const result: Record<MediaFilter, number> = {
      all: files.length,
      image: 0,
      video: 0,
      audio: 0,
      file: 0,
    };
    for (const file of files) {
      result[mediaKind(file)]++;
    }
    return result;
  }, [files]);

  const filteredFiles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return files.filter((file) => {
      if (filter !== "all" && mediaKind(file) !== filter) return false;
      if (needle && !displayName(file.name).toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [files, filter, query]);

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

  const visibleNames = useMemo(() => filteredFiles.map((file) => file.name), [filteredFiles]);
  const selectedInView = useMemo(
    () => visibleNames.filter((name) => selected.includes(name)),
    [visibleNames, selected],
  );
  const allSelected = visibleNames.length > 0 && selectedInView.length === visibleNames.length;
  const someSelected = selectedInView.length > 0 && !allSelected;

  const toggleAll = () => {
    if (allSelected) {
      setSelected((current) => current.filter((name) => !visibleNames.includes(name)));
    } else {
      setSelected((current) => [...new Set([...current, ...visibleNames])]);
    }
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    window.setTimeout(() => setCopied(null), 2000);
  };

  const startRename = (file: MediaFile) => {
    const { stem } = splitNameExt(file.name);
    setEditingName(file.name);
    setDraftName(stem);
    setMessage(null);
  };

  const cancelRename = () => {
    setEditingName(null);
    setDraftName("");
  };

  const submitRename = async (file: MediaFile) => {
    if (renaming) return;
    const trimmed = draftName.trim();
    if (!trimmed) {
      cancelRename();
      return;
    }

    setRenaming(true);
    setMessage(null);
    try {
      const updated = await renameMedia(file.name, trimmed, file.url);
      setFiles((current) =>
        current.map((item) =>
          item.name === file.name
            ? { ...item, name: updated.name, url: updated.url }
            : item,
        ),
      );
      setSelected((current) =>
        current.map((item) => (item === file.name ? updated.name : item)),
      );
      setEditingName(null);
      setDraftName("");
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      if (code === "already-exists") {
        setMessage(
          isId
            ? "Nama file tersebut sudah dipakai. Gunakan nama lain."
            : "A file with that name already exists. Choose another name.",
        );
      } else if (code === "invalid-name") {
        setMessage(
          isId
            ? "Nama file tidak valid. Gunakan huruf, angka, tanda hubung, atau garis bawah."
            : "Invalid filename. Use letters, numbers, hyphens, or underscores.",
        );
      } else {
        setMessage(isId ? "Gagal mengganti nama file." : "Failed to rename file.");
      }
    } finally {
      setRenaming(false);
    }
  };

  const filterButtons: Array<{ value: MediaFilter; label: string }> = [
    { value: "all", label: t("media.filterAll") },
    { value: "image", label: t("media.filterImages") },
    { value: "video", label: t("media.filterVideos") },
    { value: "audio", label: t("media.filterAudio") },
    { value: "file", label: t("media.filterFiles") },
  ];

  return (
    <div className="sa-stack">
      <div className="sa-row-between">
        <div className="sa-row-wrap">
          <Button loading={busy} onClick={() => inputRef.current?.click()}>
            {!busy && <Upload />}
            {busy ? t("media.uploading") : t("media.upload")}
          </Button>
          {limitMB !== null && (
            <span className="sa-text-xs sa-muted">
              {`${t("media.limitHint")} ${limitMB} MB`}
            </span>
          )}
        </div>

        <div className="sa-row-wrap">
          {selectable && filteredFiles.length > 0 && (
            <>
              <Checkbox
                id="media-select-all"
                checked={allSelected}
                indeterminate={someSelected}
                onCheckedChange={toggleAll}
                label={t("media.selectAll")}
              />
              <Button
                size="sm"
                variant="outline"
                disabled={selected.length === 0}
                style={selected.length > 0 ? { color: "var(--sa-destructive)" } : undefined}
                onClick={() => selected.length > 0 && setPendingDelete(selected)}
              >
                <Trash2 />
                {selected.length > 0
                  ? `${t("media.deleteSelected")} (${selected.length})`
                  : t("media.deleteSelected")}
              </Button>
            </>
          )}
          <span className="sa-text-xs sa-muted">
            {`${filteredFiles.length} ${t("media.fileUnit")}`}
          </span>
        </div>
      </div>

      {files.length > 0 && (
        <div className="sa-row-between">
          <div className="sa-tabs-list" style={{ overflowX: "auto", maxWidth: "100%" }}>
            {filterButtons
              .filter(
                (item) => item.value === "all" || item.value === filter || counts[item.value] > 0,
              )
              .map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={classNames(
                    "sa-tabs-trigger",
                    filter === item.value && "sa-tabs-trigger--active",
                  )}
                  onClick={() => setFilter(item.value)}
                >
                  {`${item.label} (${counts[item.value]})`}
                </button>
              ))}
          </div>

          <div style={{ width: "100%", maxWidth: 240 }}>
            <Input
              id="media-search"
              compact
              placeholder={t("media.searchPlaceholder")}
              value={query}
              prefixIcon={<Search />}
              suffixAction={
                query.length > 0 ? (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("table.clear")}
                    onClick={() => setQuery("")}
                  >
                    <X />
                  </Button>
                ) : undefined
              }
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>
      )}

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
        <Alert variant="destructive" icon={<AlertCircle />}>
          <span>{message}</span>
        </Alert>
      )}

      {loading ? (
        <div
          className="sa-row sa-muted"
          style={{ justifyContent: "center", minHeight: 240 }}
        >
          <Loader2 size={18} className="sa-spin" />
          <span>{t("common.loading")}</span>
        </div>
      ) : files.length === 0 ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
          }}
          style={{
            border: "1px dashed var(--sa-border)",
            borderRadius: "var(--sa-radius-lg)",
            padding: "48px 16px",
            textAlign: "center",
          }}
        >
          <span className="sa-muted">{t("media.empty")}</span>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div
          className="sa-stack-sm"
          style={{
            border: "1px solid var(--sa-border)",
            borderRadius: "var(--sa-radius-lg)",
            padding: "40px 16px",
            alignItems: "center",
          }}
        >
          <span className="sa-muted">{t("media.noMatches")}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            {t("table.clearSearch")}
          </Button>
        </div>
      ) : (
        <div className="sa-grid-media">
          {filteredFiles.map((file, index) => {
            const isEditing = editingName === file.name;
            const { ext } = splitNameExt(file.name);
            return (
              <div key={file.name} className="sa-media-card">
                {isEditing ? (
                  <form
                    className="sa-row"
                    style={{ gap: 4, minWidth: 0 }}
                    onSubmit={(event) => {
                      event.preventDefault();
                      submitRename(file);
                    }}
                  >
                    <Input
                      compact
                      autoFocus
                      value={draftName}
                      disabled={renaming}
                      aria-label={isId ? "Nama file baru" : "New filename"}
                      onChange={(event) => setDraftName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") cancelRename();
                      }}
                      style={{ flex: 1, minWidth: 0, height: 28, fontSize: 12 }}
                    />
                    {ext && (
                      <span className="sa-text-xs sa-muted" style={{ flexShrink: 0 }}>
                        {ext}
                      </span>
                    )}
                    <Button
                      type="submit"
                      size="icon-sm"
                      variant="ghost"
                      disabled={renaming}
                      aria-label={t("common.save")}
                    >
                      {renaming ? <Loader2 size={13} className="sa-spin" /> : <Check size={13} />}
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      disabled={renaming}
                      aria-label={t("common.cancel")}
                      onClick={cancelRename}
                    >
                      <X size={13} />
                    </Button>
                  </form>
                ) : (
                  <div className="sa-row" style={{ gap: 8, minWidth: 0 }}>
                    {selectable && (
                      <Checkbox
                        id={`media-select-${index}`}
                        checked={selected.includes(file.name)}
                        onCheckedChange={() => toggleSelected(file.name)}
                      />
                    )}
                    <span
                      className="sa-text-xs sa-truncate"
                      style={{ flex: 1, fontWeight: 500, cursor: selectable ? "pointer" : "default" }}
                      title={displayName(file.name)}
                      onClick={selectable ? () => toggleSelected(file.name) : undefined}
                    >
                      {displayName(file.name)}
                    </span>
                    {!onSelect && (
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={isId ? "Ganti nama" : "Rename"}
                        onClick={() => startRename(file)}
                      >
                        <Pencil size={13} />
                      </Button>
                    )}
                  </div>
                )}

                <Preview file={file} onClick={onSelect ? () => onSelect(file.url) : undefined} />

                <span className="sa-text-xs sa-muted">{formatBytes(file.size)}</span>

                {onSelect ? (
                  <div className="sa-row-between" style={{ gap: 6 }}>
                    <Button
                      size="sm"
                      variant="default"
                      style={{ flex: 1 }}
                      onClick={() => onSelect(file.url)}
                    >
                      {t("media.select")}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      style={{ color: "var(--sa-destructive)" }}
                      aria-label={t("common.delete")}
                      onClick={() => setPendingDelete([file.name])}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ) : (
                  <div className="sa-row-between" style={{ gap: 6 }}>
                    <Button size="sm" variant="outline" onClick={() => handleCopy(file.url)}>
                      {copied === file.url ? <Check /> : <Copy />}
                      {copied === file.url ? t("media.copied") : t("media.copy")}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      style={{ color: "var(--sa-destructive)" }}
                      aria-label={t("common.delete")}
                      onClick={() => setPendingDelete([file.name])}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
    </div>
  );
}

export const MEDIA_BUCKET = "media";
export const LOCAL_UPLOAD_DIR = "public/uploads";
export const LOCAL_UPLOAD_URL = "/uploads";
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const DEFAULT_MAX_UPLOAD_MB = MAX_UPLOAD_BYTES / (1024 * 1024);

export function normalizeMaxUploadMB(value: unknown): number {
  const raw =
    typeof value === "object" && value !== null && "maxUploadMB" in value
      ? (value as { maxUploadMB?: unknown }).maxUploadMB
      : value;
  const mb = Number(raw);
  return Number.isFinite(mb) && mb >= 1 ? Math.min(Math.floor(mb), 100) : DEFAULT_MAX_UPLOAD_MB;
}

export interface MediaFile {
  name: string;
  url: string;
  size: number | null;
  createdAt: string | null;
  mimeType: string | null;
}

export type MediaKind = "image" | "video" | "audio" | "file";

const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".bat",
  ".cmd",
  ".com",
  ".msi",
  ".sh",
  ".ps1",
  ".php",
  ".html",
  ".htm",
]);

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  pdf: "application/pdf",
};

export function isImageMime(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}

export function isAllowedFile(name: string, mimeType: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return false;
  if (mimeType.startsWith("image/svg") || mimeType.startsWith("text/html")) return false;
  return !BLOCKED_EXTENSIONS.has(extensionOf(trimmed));
}

export function mimeTypeFromName(name: string): string | null {
  return MIME_BY_EXTENSION[extensionOf(name).slice(1)] ?? null;
}

export function mediaKind(file: Pick<MediaFile, "name" | "mimeType">): MediaKind {
  const mimeType = file.mimeType ?? mimeTypeFromName(file.name) ?? "";
  if (isImageMime(mimeType)) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return "file";
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

export function safeName(originalName: string): string {
  const extension = extensionOf(originalName);
  const base = originalName
    .slice(
      0,
      originalName.lastIndexOf(".") > 0 ? originalName.lastIndexOf(".") : originalName.length,
    )
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${Date.now()}-${base || "file"}${extension}`;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

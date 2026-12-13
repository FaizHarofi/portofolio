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

const ALLOWED_MEDIA_TYPES: Record<string, readonly string[]> = {
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".webp": ["image/webp"],
  ".gif": ["image/gif"],
  ".avif": ["image/avif"],
  ".ico": ["image/x-icon", "image/vnd.microsoft.icon"],
  ".mp4": ["video/mp4"],
  ".webm": ["video/webm"],
  ".mov": ["video/quicktime"],
  ".mp3": ["audio/mpeg", "audio/mp3"],
  ".wav": ["audio/wav", "audio/x-wav", "audio/wave"],
  ".m4a": ["audio/mp4", "audio/x-m4a"],
  ".pdf": ["application/pdf"],
};

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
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
  return mimeType.startsWith("image/") && !mimeType.startsWith("image/svg");
}

export function isAllowedFile(name: string, mimeType: string): boolean {
  const trimmed = name.trim();
  if (!trimmed || trimmed.includes("\0") || trimmed.includes("/") || trimmed.includes("\\")) {
    return false;
  }

  const ext = extensionOf(trimmed);
  const allowedMimes = ALLOWED_MEDIA_TYPES[ext];
  if (!allowedMimes) return false;

  const normalizedMime = mimeType.trim().toLowerCase();
  if (!normalizedMime) return true;
  return allowedMimes.includes(normalizedMime);
}

export function canonicalMimeType(name: string): string | null {
  const ext = extensionOf(name.trim());
  return ALLOWED_MEDIA_TYPES[ext]?.[0] ?? null;
}

function hasAscii(bytes: Uint8Array, offset: number, text: string): boolean {
  if (bytes.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

export function matchesMagicBytes(name: string, bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  const ext = extensionOf(name.trim());

  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case ".png":
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case ".gif":
      return hasAscii(bytes, 0, "GIF87a") || hasAscii(bytes, 0, "GIF89a");
    case ".webp":
      return hasAscii(bytes, 0, "RIFF") && hasAscii(bytes, 8, "WEBP");
    case ".avif":
      return (
        hasAscii(bytes, 4, "ftyp") &&
        (hasAscii(bytes, 8, "avif") ||
          hasAscii(bytes, 8, "avis") ||
          hasAscii(bytes, 8, "mif1") ||
          hasAscii(bytes, 8, "msf1"))
      );
    case ".ico":
      return bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00;
    case ".pdf":
      return hasAscii(bytes, 0, "%PDF-");
    case ".mp4":
    case ".m4a":
      return hasAscii(bytes, 4, "ftyp");
    case ".mov":
      return (
        hasAscii(bytes, 4, "ftyp") ||
        hasAscii(bytes, 4, "moov") ||
        hasAscii(bytes, 4, "mdat") ||
        hasAscii(bytes, 4, "wide") ||
        hasAscii(bytes, 4, "free")
      );
    case ".webm":
      return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
    case ".wav":
      return hasAscii(bytes, 0, "RIFF") && hasAscii(bytes, 8, "WAVE");
    case ".mp3":
      return (
        hasAscii(bytes, 0, "ID3") ||
        (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
      );
    default:
      return false;
  }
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

export function renameSafeName(currentName: string, requestedName: string): string | null {
  const trimmedCurrent = currentName.trim();
  const trimmedNext = requestedName.trim();
  if (!trimmedCurrent || !trimmedNext) return null;

  const slashIndex = trimmedCurrent.lastIndexOf("/");
  const dirPrefix = slashIndex >= 0 ? trimmedCurrent.slice(0, slashIndex + 1) : "";
  const currentLeaf = slashIndex >= 0 ? trimmedCurrent.slice(slashIndex + 1) : trimmedCurrent;
  const extension = extensionOf(currentLeaf);
  if (!extension || !(extension in ALLOWED_MEDIA_TYPES)) return null;

  const stripped = trimmedNext.toLowerCase().endsWith(extension)
    ? trimmedNext.slice(0, -extension.length)
    : trimmedNext;

  const cleanBase = stripped
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 80);

  if (!cleanBase) return null;
  return `${dirPrefix}${cleanBase}${extension}`;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

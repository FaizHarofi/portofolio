import { del, list, put, rename } from "@vercel/blob";
import { type MediaFile, canonicalMimeType, mimeTypeFromName } from "./media";

/** Blob store prefix, so uploads never collide with other files in the store. */
export const BLOB_UPLOAD_PREFIX = "uploads/";

export function isBlobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** List every uploaded file. Returns [] when Blob is not configured. */
export async function listBlobs(): Promise<MediaFile[]> {
  if (!isBlobEnabled()) return [];

  const { blobs } = await list({ prefix: BLOB_UPLOAD_PREFIX, limit: 200 });
  const prefixLength = BLOB_UPLOAD_PREFIX.length;

  return blobs.map((blob) => ({
    // pathname is "uploads/name.jpg"; expose just the file name like the other stores.
    name: blob.pathname.slice(prefixLength),
    url: blob.url,
    size: typeof blob.size === "number" ? blob.size : null,
    createdAt: blob.uploadedAt instanceof Date ? blob.uploadedAt.toISOString() : null,
    mimeType: mimeTypeFromName(blob.pathname),
  }));
}

export async function putBlob(
  name: string,
  bytes: Buffer,
  contentType: string,
): Promise<{ url: string } | { error: string }> {
  if (!isBlobEnabled()) return { error: "blob-not-configured" };

  try {
    const blob = await put(`${BLOB_UPLOAD_PREFIX}${name}`, bytes, {
      access: "public",
      contentType,
      allowOverwrite: false,
    });
    return { url: blob.url };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export async function deleteBlobs(names: string[]): Promise<{ error: string | null }> {
  if (!isBlobEnabled()) return { error: null };

  try {
    await del(names.map((name) => `${BLOB_UPLOAD_PREFIX}${name}`));
    return { error: null };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

export async function renameBlob(
  oldName: string,
  newName: string,
  sourceUrl?: string,
): Promise<{ url: string; name: string } | { error: string }> {
  if (!isBlobEnabled()) return { error: "blob-not-configured" };

  try {
    const contentType = canonicalMimeType(newName) ?? undefined;
    const from = sourceUrl || `${BLOB_UPLOAD_PREFIX}${oldName}`;
    const result = await rename(from, `${BLOB_UPLOAD_PREFIX}${newName}`, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: false,
    });
    const prefixLength = BLOB_UPLOAD_PREFIX.length;
    const finalName = result.pathname.startsWith(BLOB_UPLOAD_PREFIX)
      ? result.pathname.slice(prefixLength)
      : newName;
    return { url: result.url, name: finalName };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

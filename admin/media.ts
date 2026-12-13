import {
  DEFAULT_MAX_UPLOAD_MB,
  MAX_UPLOAD_BYTES,
  type MediaFile,
  formatBytes as formatBytesValue,
  isAllowedFile,
  normalizeMaxUploadMB,
} from "@/lib/media";

export type { MediaFile };
export { MAX_UPLOAD_BYTES };

export function formatBytes(bytes: number | null): string {
  return formatBytesValue(bytes);
}

export async function fetchUploadLimitMB(): Promise<number> {
  try {
    const { settings } = await request<{ settings: Record<string, unknown> }>(
      "/api/admin/settings",
    );
    return normalizeMaxUploadMB(settings.media);
  } catch {
    return DEFAULT_MAX_UPLOAD_MB;
  }
}

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const payload = (await response.json().catch(() => ({}))) as Partial<T> & { error?: string };

  if (!response.ok) throw new Error(payload.error ?? `http-${response.status}`);
  return payload as T;
}

export async function listMedia(): Promise<MediaFile[]> {
  const { files } = await request<{ files: MediaFile[] }>("/api/admin/media");
  return files;
}

export async function uploadMedia(file: File, onProgress?: (busy: boolean) => void) {
  onProgress?.(true);
  try {
    if (!isAllowedFile(file.name, file.type)) {
      throw new Error("invalid-type");
    }
    if (file.size > (await fetchUploadLimitMB()) * 1024 * 1024) {
      throw new Error("too-large");
    }

    const body = new FormData();
    body.append("file", file);

    const { file: stored } = await request<{ file: MediaFile }>("/api/admin/media", {
      method: "POST",
      body,
    });

    return { name: stored.name, url: stored.url };
  } finally {
    onProgress?.(false);
  }
}

export async function deleteMedia(name: string) {
  await deleteMediaMany([name]);
}

export async function deleteMediaMany(names: string[]) {
  if (names.length === 0) return;
  await request(`/api/admin/media?name=${names.map(encodeURIComponent).join("&name=")}`, {
    method: "DELETE",
  });
}

export async function renameMedia(
  name: string,
  newName: string,
  url?: string,
): Promise<{ name: string; url: string }> {
  const { file } = await request<{ file: { name: string; url: string } }>("/api/admin/media", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, newName, url }),
  });
  return file;
}

import fs from "node:fs/promises";
import path from "node:path";
import { type AdminGuard, requireAdmin } from "@/lib/admin-api";
import { deleteBlobs, isBlobEnabled, listBlobs, putBlob, renameBlob } from "@/lib/blob";
import { getUploadLimitMB } from "@/lib/data/settings";
import {
  LOCAL_UPLOAD_DIR,
  LOCAL_UPLOAD_URL,
  MEDIA_BUCKET,
  type MediaFile,
  canonicalMimeType,
  isAllowedFile,
  matchesMagicBytes,
  mimeTypeFromName,
  renameSafeName,
  safeName,
} from "@/lib/media";
import { revalidateSite } from "@/lib/revalidate";
import { listLocalPosts, updateLocalPost } from "@/lib/server/local-posts";
import { readLocalSettings, writeLocalSettings } from "@/lib/server/local-settings";
import { type NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const localDir = path.join(/*turbopackIgnore: true*/ process.cwd(), LOCAL_UPLOAD_DIR);

async function walk(relativeDir: string, files: MediaFile[]): Promise<void> {
  const entries = await fs.readdir(/*turbopackIgnore: true*/ path.join(localDir, relativeDir), {
    withFileTypes: true,
  });

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const relative = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      await walk(relative, files);
      continue;
    }
    if (!entry.isFile()) continue;

    const stat = await fs.stat(/*turbopackIgnore: true*/ path.join(localDir, relative)).catch(() => null);
    files.push({
      name: relative,
      url: `${LOCAL_UPLOAD_URL}/${relative}`,
      size: stat?.size ?? null,
      createdAt: stat?.mtime.toISOString() ?? null,
      mimeType: mimeTypeFromName(entry.name),
    });
  }
}

async function localFiles(): Promise<MediaFile[]> {
  try {
    const files: MediaFile[] = [];
    await walk("", files);
    return files;
  } catch {
    // folder belum ada, atau filesystem read-only (Vercel) — bukan keadaan error
    return [];
  }
}

async function writeLocal(bytes: Buffer, name: string): Promise<void> {
  await fs.mkdir(localDir, { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ path.join(localDir, name), bytes);
}

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const sources: MediaFile[][] = [];
  // Blob is the primary store once BLOB_READ_WRITE_TOKEN is set; the older
  // stores stay listed so files uploaded before the switch are not lost.
  if (isBlobEnabled()) sources.push(await listBlobs());

  let remote: MediaFile[] = [];
  let storageAvailable = false;

  if (guard.mode === "supabase") {
    const supabase = guard.supabase;
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });

    storageAvailable = !error;
    remote = error
      ? []
      : (data ?? [])
          .filter((item) => item.name !== ".emptyFolderPlaceholder")
          .map((item) => ({
            name: item.name,
            url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(item.name).data.publicUrl,
            size: typeof item.metadata?.size === "number" ? item.metadata.size : null,
            createdAt: item.created_at ?? null,
            mimeType: item.metadata?.mimetype ?? null,
          }));
  }
  sources.push(remote, await localFiles());

  const seen = new Set<string>();
  const files = sources
    .flat()
    .filter((file) => {
      if (seen.has(file.name)) return false;
      seen.add(file.name);
      return true;
    })
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));

  return NextResponse.json({ files, storageAvailable });
}

export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "invalid-file" }, { status: 400 });
  }
  if (!isAllowedFile(file.name, file.type)) {
    return NextResponse.json({ error: "invalid-type" }, { status: 400 });
  }
  if (file.size > (await getUploadLimitMB()) * 1024 * 1024) {
    return NextResponse.json({ error: "too-large" }, { status: 413 });
  }

  const contentType = canonicalMimeType(file.name);
  if (!contentType) {
    return NextResponse.json({ error: "invalid-type" }, { status: 400 });
  }

  const name = safeName(file.name);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(file.name, bytes)) {
    return NextResponse.json({ error: "invalid-type" }, { status: 400 });
  }

  if (isBlobEnabled()) {
    const blob = await putBlob(name, bytes, contentType);
    if ("url" in blob) {
      return NextResponse.json(
        {
          file: {
            name,
            url: blob.url,
            size: file.size,
            createdAt: new Date().toISOString(),
            mimeType: contentType,
          },
        },
        { status: 201 },
      );
    }

    console.error("[media] Blob upload gagal, mencoba penyimpanan lain:", blob.error);
  }

  if (guard.mode === "supabase") {
    const { error: uploadError } = await guard.supabase.storage
      .from(MEDIA_BUCKET)
      .upload(name, bytes, { contentType, cacheControl: "31536000", upsert: false });

    if (!uploadError) {
      const url = guard.supabase.storage.from(MEDIA_BUCKET).getPublicUrl(name).data.publicUrl;
      return NextResponse.json(
        {
          file: {
            name,
            url,
            size: file.size,
            createdAt: new Date().toISOString(),
            mimeType: contentType,
          },
        },
        { status: 201 },
      );
    }

    console.error("[media] storage upload gagal, mencoba penyimpanan lokal:", uploadError.message);
  }

  try {
    await writeLocal(bytes, name);
  } catch (fsError) {
    const detail = fsError instanceof Error ? fsError.message : String(fsError);
    return NextResponse.json({ error: "upload-failed", detail }, { status: 502 });
  }

  return NextResponse.json(
    {
      file: {
        name,
        url: `${LOCAL_UPLOAD_URL}/${name}`,
        size: file.size,
        createdAt: new Date().toISOString(),
        mimeType: contentType,
      },
    },
    { status: 201 },
  );
}

function isSafeName(name: string): boolean {
  if (!name || name.startsWith("/") || name.includes("\\") || name.includes("..")) return false;
  return name
    .split("/")
    .every((segment) => segment.length > 0 && segment !== "." && !segment.includes(":"));
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const fromBody = await request
    .json()
    .then((body: unknown) =>
      typeof body === "object" &&
      body !== null &&
      Array.isArray((body as { names?: unknown }).names)
        ? (body as { names: unknown[] }).names
        : [],
    )
    .catch(() => []);

  const rawNames = [
    ...request.nextUrl.searchParams.getAll("name"),
    ...fromBody.map((value) => (typeof value === "string" ? value : "")),
  ].filter((name) => name.length > 0);

  const names = [...new Set(rawNames)];
  if (names.length === 0 || !names.every(isSafeName)) {
    return NextResponse.json({ error: "invalid-name" }, { status: 400 });
  }

  const failed: string[] = [];
  const deleted: string[] = [];
  let storageError: string | null = null;

  if (isBlobEnabled()) {
    const blob = await deleteBlobs(names);
    storageError = blob.error;
  }

  if (!storageError && guard.mode === "supabase") {
    const { error } = await guard.supabase.storage.from(MEDIA_BUCKET).remove(names);
    storageError = error ? error.message : null;
  }

  for (const name of names) {
    const localError = await fs.unlink(/*turbopackIgnore: true*/ path.join(localDir, name)).then(
      () => null,
      (reason: { code?: string; message?: string } | Error) =>
        (reason as { code?: string }).code ?? (reason as Error).message ?? "unknown",
    );
    const localGone = localError === null || localError === "ENOENT";

    if (!storageError && localGone) deleted.push(name);
    else failed.push(name);
  }

  if (deleted.length === 0) {
    return NextResponse.json({ error: storageError ?? "delete-failed", failed }, { status: 400 });
  }

  return NextResponse.json({ ok: true, deleted, failed });
}

function replaceUrlInValue<T>(value: T, oldUrl: string, newUrl: string): { next: T; changed: boolean } {
  if (typeof value === "string") {
    if (!value.includes(oldUrl)) return { next: value, changed: false };
    return { next: value.split(oldUrl).join(newUrl) as T, changed: true };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const res = replaceUrlInValue(item, oldUrl, newUrl);
      if (res.changed) changed = true;
      return res.next;
    });
    return { next: (changed ? next : value) as T, changed };
  }
  if (value && typeof value === "object") {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const res = replaceUrlInValue(v, oldUrl, newUrl);
      if (res.changed) changed = true;
      out[k] = res.next;
    }
    return { next: (changed ? out : value) as T, changed };
  }
  return { next: value, changed: false };
}

async function syncRenamedUrlReferences(
  guard: Exclude<AdminGuard, { error: NextResponse }>,
  oldUrl: string,
  newUrl: string,
): Promise<void> {
  if (!oldUrl || !newUrl || oldUrl === newUrl) return;

  try {
    if (guard.mode === "local") {
      const settings = readLocalSettings();
      const updatedSettings: Record<string, unknown> = {};
      for (const key of ["person", "about", "gallery"] as const) {
        if (key in settings) {
          const res = replaceUrlInValue(settings[key], oldUrl, newUrl);
          if (res.changed) updatedSettings[key] = res.next;
        }
      }
      if (Object.keys(updatedSettings).length > 0) {
        writeLocalSettings(updatedSettings);
      }

      for (const post of listLocalPosts()) {
        const coverRes = replaceUrlInValue(post.cover_image, oldUrl, newUrl);
        const imagesRes = replaceUrlInValue(post.images, oldUrl, newUrl);
        const htmlRes = replaceUrlInValue(post.content_html, oldUrl, newUrl);
        const contentRes = replaceUrlInValue(post.content, oldUrl, newUrl);
        if (coverRes.changed || imagesRes.changed || htmlRes.changed || contentRes.changed) {
          updateLocalPost(post.id, {
            cover_image: coverRes.next,
            images: imagesRes.next,
            content_html: htmlRes.next,
            content: contentRes.next,
          });
        }
      }
      revalidateSite();
      return;
    }

    const { data: settingsRows } = await guard.supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["person", "about", "gallery"]);

    for (const row of settingsRows ?? []) {
      const res = replaceUrlInValue(row.value, oldUrl, newUrl);
      if (res.changed) {
        await guard.supabase
          .from("site_settings")
          .upsert({ key: row.key, value: res.next }, { onConflict: "key" });
      }
    }

    const { data: postRows } = await guard.supabase
      .from("posts")
      .select("id, cover_image, images, content_html, content");

    for (const post of postRows ?? []) {
      const coverRes = replaceUrlInValue(post.cover_image, oldUrl, newUrl);
      const imagesRes = replaceUrlInValue(post.images, oldUrl, newUrl);
      const htmlRes = replaceUrlInValue(post.content_html, oldUrl, newUrl);
      const contentRes = replaceUrlInValue(post.content, oldUrl, newUrl);
      if (coverRes.changed || imagesRes.changed || htmlRes.changed || contentRes.changed) {
        await guard.supabase
          .from("posts")
          .update({
            cover_image: coverRes.next,
            images: imagesRes.next,
            content_html: htmlRes.next,
            content: contentRes.next,
          })
          .eq("id", post.id);
      }
    }

    revalidateSite();
  } catch (error) {
    console.warn("[media] url reference sync warning:", error);
  }
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  const rawName =
    typeof body === "object" && body !== null && typeof (body as { name?: unknown }).name === "string"
      ? (body as { name: string }).name.trim()
      : "";
  const rawNewName =
    typeof body === "object" && body !== null && typeof (body as { newName?: unknown }).newName === "string"
      ? (body as { newName: string }).newName.trim()
      : "";
  const rawUrl =
    typeof body === "object" && body !== null && typeof (body as { url?: unknown }).url === "string"
      ? (body as { url: string }).url.trim()
      : "";

  if (!isSafeName(rawName)) {
    return NextResponse.json({ error: "invalid-name" }, { status: 400 });
  }

  const targetName = renameSafeName(rawName, rawNewName);
  if (!targetName || !isSafeName(targetName)) {
    return NextResponse.json({ error: "invalid-name" }, { status: 400 });
  }

  if (targetName === rawName) {
    return NextResponse.json({
      file: { name: rawName, url: rawUrl || `${LOCAL_UPLOAD_URL}/${rawName}` },
    });
  }

  let newUrl: string | null = null;
  let finalName = targetName;
  const oldUrl = rawUrl || `${LOCAL_UPLOAD_URL}/${rawName}`;

  if (isBlobEnabled() && (!rawUrl || rawUrl.includes(".public.blob.vercel-storage.com"))) {
    const blobs = await listBlobs();
    const match = blobs.find((b) => b.name === rawName);
    if (match) {
      if (blobs.some((b) => b.name === targetName)) {
        return NextResponse.json({ error: "already-exists" }, { status: 409 });
      }
      const renamed = await renameBlob(rawName, targetName, match.url);
      if ("error" in renamed) {
        const status = renamed.error.toLowerCase().includes("exist") ? 409 : 400;
        return NextResponse.json(
          { error: status === 409 ? "already-exists" : renamed.error },
          { status },
        );
      }
      newUrl = renamed.url;
      finalName = renamed.name;
    }
  }

  if (!newUrl && guard.mode === "supabase" && (!rawUrl || rawUrl.includes(".supabase.co"))) {
    const { error } = await guard.supabase.storage
      .from(MEDIA_BUCKET)
      .move(rawName, targetName);
    if (!error) {
      newUrl = guard.supabase.storage.from(MEDIA_BUCKET).getPublicUrl(targetName).data.publicUrl;
    } else if (error.message.toLowerCase().includes("exist")) {
      return NextResponse.json({ error: "already-exists" }, { status: 409 });
    }
  }

  if (!newUrl) {
    const oldPath = path.join(/*turbopackIgnore: true*/ localDir, rawName);
    const newPath = path.join(/*turbopackIgnore: true*/ localDir, targetName);

    const oldExists = await fs
      .access(/*turbopackIgnore: true*/ oldPath)
      .then(() => true)
      .catch(() => false);
    if (!oldExists) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const targetExists = await fs
      .access(/*turbopackIgnore: true*/ newPath)
      .then(() => true)
      .catch(() => false);
    if (targetExists) {
      return NextResponse.json({ error: "already-exists" }, { status: 409 });
    }

    await fs.rename(/*turbopackIgnore: true*/ oldPath, /*turbopackIgnore: true*/ newPath);
    newUrl = `${LOCAL_UPLOAD_URL}/${targetName}`;
  }

  await syncRenamedUrlReferences(guard, oldUrl, newUrl);

  return NextResponse.json({
    file: {
      name: finalName,
      url: newUrl,
      mimeType: canonicalMimeType(finalName) ?? mimeTypeFromName(finalName),
    },
  });
}

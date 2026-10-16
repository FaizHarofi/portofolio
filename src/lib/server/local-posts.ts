import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { PostRow, PostType } from "@/types/db.types";

const DATA_FILE = path.join(process.cwd(), ".magic-portfolio-posts.json");
const BACKUP_FILE = `${DATA_FILE}.bak`;

function loadRows(): PostRow[] {
  return readLocalPosts() ?? [];
}

function writeRows(rows: PostRow[]): void {
  if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, BACKUP_FILE);
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(rows, null, 2)}\n`);
}

export function readLocalPosts(): PostRow[] | null {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, "utf8").replace(/^\uFEFF/, "");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed as PostRow[];
  } catch (error) {
    console.error("[local-posts] gagal membaca:", error);
    return null;
  }
}

export function listLocalPosts(type?: PostType): PostRow[] {
  const rows = loadRows();
  return type ? rows.filter((row) => row.type === type) : rows;
}

export function getLocalPost(id: string): PostRow | null {
  return loadRows().find((row) => row.id === id) ?? null;
}

export function insertLocalPost(payload: Partial<PostRow>): PostRow {
  const rows = loadRows();

  if (rows.some((row) => row.slug === payload.slug)) {
    throw new Error("duplicate-slug");
  }

  const timestamp = new Date().toISOString();
  const row: PostRow = {
    id: randomUUID(),
    type: payload.type ?? "blog",
    slug: payload.slug ?? "",
    title: payload.title ?? "",
    subtitle: payload.subtitle ?? null,
    summary: payload.summary ?? null,
    tag: payload.tag ?? null,
    cover_image: payload.cover_image ?? null,
    status: payload.status ?? "draft",
    content: payload.content ?? null,
    content_html: payload.content_html ?? null,
    images: payload.images ?? [],
    team: payload.team ?? [],
    link: payload.link ?? null,
    published_at: payload.published_at ?? null,
    created_at: timestamp,
    updated_at: timestamp,
  };

  writeRows([row, ...rows]);
  return row;
}

export function updateLocalPost(id: string, patch: Partial<PostRow>): PostRow | null {
  const rows = loadRows();
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0) return null;

  const duplicate = rows.some((row) => row.id !== id && row.slug === patch.slug);
  if (duplicate) throw new Error("duplicate-slug");

  rows[index] = { ...rows[index], ...patch, id, updated_at: new Date().toISOString() };
  writeRows(rows);
  return rows[index];
}

export function deleteLocalPost(id: string): boolean {
  const rows = loadRows();
  const next = rows.filter((row) => row.id !== id);
  if (next.length === rows.length) return false;
  writeRows(next);
  return true;
}

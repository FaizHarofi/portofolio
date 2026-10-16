import fs from "node:fs";
import path from "node:path";

const DATA_FILE = path.join(process.cwd(), ".magic-portfolio-settings.json");
const BACKUP_FILE = `${DATA_FILE}.bak`;

export type LocalSettings = Record<string, unknown>;

function isPlainObject(value: unknown): value is LocalSettings {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function load(): LocalSettings {
  try {
    if (!fs.existsSync(DATA_FILE)) return {};
    const raw = fs.readFileSync(DATA_FILE, "utf8").replace(/^\uFEFF/, "");
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : {};
  } catch (error) {
    console.error("[local-settings] gagal membaca:", error);
    return {};
  }
}

function save(settings: LocalSettings): void {
  if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, BACKUP_FILE);
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(settings, null, 2)}\n`);
}

export function readLocalSettings(): LocalSettings {
  return load();
}

export function getLocalSetting(key: string): unknown {
  return load()[key] ?? null;
}

export function writeLocalSettings(patch: LocalSettings): void {
  const settings = load();

  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === undefined) delete settings[key];
    else settings[key] = value;
  }

  save(settings);
}

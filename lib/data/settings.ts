import { normalizeMaxUploadMB } from "@/lib/media";
import { getLocalSetting, readLocalSettings } from "@/lib/server/local-settings";
import { getServiceClient } from "@/lib/supabase/service";
import { withSupabaseFallback } from "@/lib/supabase/status";
import type { AdminLanguage, SiteLanguage, SiteSettingsKey } from "@/types/db.types";
import { cache } from "react";

export async function getSetting<T>(key: SiteSettingsKey): Promise<T | null> {
  return withSupabaseFallback(
    async () => {
      const supabase = getServiceClient();
      if (!supabase) return getLocalSetting(key) as T | null;

      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", key)
        .maybeSingle();

      if (error) throw error;
      return (data?.value as T) ?? null;
    },
    () => getLocalSetting(key) as T | null,
  );
}

export async function getAllSettings(): Promise<Partial<Record<SiteSettingsKey, unknown>>> {
  return withSupabaseFallback(
    async () => {
      const supabase = getServiceClient();
      if (!supabase) return readLocalSettings() as Partial<Record<SiteSettingsKey, unknown>>;

      const { data, error } = await supabase.from("site_settings").select("key, value");
      if (error) throw error;

      return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
    },
    () => readLocalSettings() as Partial<Record<SiteSettingsKey, unknown>>,
  );
}

export async function getAdminLanguage(): Promise<AdminLanguage> {
  return getSiteLanguage();
}

export async function getUploadLimitMB(): Promise<number> {
  const stored = await getSetting<unknown>("media");
  return normalizeMaxUploadMB(stored);
}

export const getSiteLanguage = cache(async (): Promise<SiteLanguage> => {
  const value = await getSetting<string>("site_language");
  return value === "id" ? "id" : "en";
});

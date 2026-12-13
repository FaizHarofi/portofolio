import { deepMerge, getAbout, getGallery, getHome } from "@/lib/data/content";
import { normalizeMaxUploadMB } from "@/lib/media";
import { person, social } from "@/resources/content";
import type { About, Gallery, Person, Social } from "@/types";
import type { SiteLanguage } from "@/types/db.types";
import { reactNodeToText } from "@/utils/reactNodeToText";
import { type RecentWindowDays, normalizeRecentWindowDays } from "@/utils/recentWindow";
import { cache } from "react";
import { getAdminSettings } from "./queries";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The SEED lives in `src/resources/content.tsx` and may contain JSX. Forms need
 * plain JSON, so React nodes are flattened to readable text and everything else
 * is rebuilt recursively.
 */
export function toJsonSafe<T>(value: T): T {
  if (isPlainObject(value) && "$$typeof" in value) return reactNodeToText(value) as T;
  if (Array.isArray(value)) return value.map(toJsonSafe) as T;
  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) result[key] = toJsonSafe(item);
    return result as T;
  }
  return value;
}

/** Plain-text version of the `home` config — React nodes are flattened to editable strings. */
export interface AdminHomeForm {
  description: string;
  headline: string;
  subline: string;
  flipSentences: string[];
  github: {
    display: boolean;
    username: string;
  };
  featured: {
    display: boolean;
    title: string;
  };
  recentWindowDays: RecentWindowDays;
}

export interface AdminSettingsForm {
  site_language: SiteLanguage;
  person: Person;
  home: AdminHomeForm;
  media: { maxUploadMB: number };
}

export const getAdminAboutForm = cache(async (): Promise<About> => {
  // Exactly what the public page renders (stale seed copies replaced with the
  // stored person), flattened to editable text.
  return toJsonSafe(await getAbout());
});

export const getAdminGalleryForm = cache(async (): Promise<Gallery> => {
  // Exactly what the public page renders (admin value or language copy fallback),
  // flattened to editable text.
  return toJsonSafe(await getGallery());
});

export const getAdminSocialForm = cache(async (): Promise<Social> => {
  const stored = (await getAdminSettings()).social;
  return Array.isArray(stored) ? (stored as Social) : toJsonSafe(social);
});

export const getAdminSettingsForm = cache(async (): Promise<AdminSettingsForm> => {
  const [stored, homePage] = await Promise.all([getAdminSettings(), getHome()]);
  const asText = (value: unknown): string =>
    (typeof value === "string" ? value : reactNodeToText(value))
      .replace(/\s+/g, " ")
      .replace(/\s+-(?=\S)/g, "-")
      .trim();

  return {
    site_language: stored.site_language === "id" ? "id" : "en",
    person: deepMerge(toJsonSafe(person), stored.person),
    // Exactly what the public page renders, fallbacks from `getHome` included,
    // so the form never shows a value the site is not using.
    home: {
      description: asText(homePage.description),
      headline: asText(homePage.headline),
      subline: asText(homePage.subline),
      flipSentences: homePage.flipSentences ?? [],
      github: {
        display: homePage.github?.display !== false,
        username: homePage.github?.username ?? "",
      },
      featured: {
        display: homePage.featured.display,
        title: asText(homePage.featured.title),
      },
      recentWindowDays: normalizeRecentWindowDays(homePage.recentWindowDays),
    },
    media: {
      maxUploadMB: normalizeMaxUploadMB(stored.media),
    },
  };
});

import { about, blog, gallery, home, person, social, work } from "@/resources/content";
import { copy } from "@/resources/copy";
import type { About, Blog, Gallery, Home, Person, Social, Work } from "@/types";
import type { SiteSettingsKey } from "@/types/db.types";
import { reactNodeToText } from "@/utils/reactNodeToText";
import { normalizeRecentWindowDays } from "@/utils/recentWindow";
import { cache } from "react";
import { getSetting, getSiteLanguage } from "./settings";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReactElement(value: unknown): boolean {
  return isPlainObject(value) && "$$typeof" in value;
}

/** Flattened React nodes keep their line breaks; plain text reads better on one line. */
const singleLine = (value: string): string =>
  value
    .replace(/\s+/g, " ")
    // A newline between two inline parts becomes "Jakarta -based" once collapsed.
    .replace(/\s+-(?=\S)/g, "-")
    .trim();

/**
 * Patch stored in the database wins over the SEED, except that plain objects are
 * merged per key so a partial row (e.g. only `about.work`) never wipes the rest.
 * Arrays and scalars replace outright — an empty array is a deliberate "no content".
 */
export function deepMerge<T>(seed: T, patch: unknown): T {
  if (patch === null || patch === undefined) return seed;
  if (isReactElement(seed) || isReactElement(patch)) return patch as T;
  if (!isPlainObject(seed) || !isPlainObject(patch)) return patch as T;

  const result: Record<string, unknown> = { ...seed };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    result[key] = deepMerge(result[key], value);
  }
  return result as T;
}

async function getArray<T>(
  key: SiteSettingsKey,
  seed: T[],
  accept: (value: unknown) => value is T,
): Promise<T[]> {
  const patch = await getSetting<unknown>(key);
  return Array.isArray(patch) ? patch.filter(accept) : seed;
}

export const getPerson = cache(
  async (): Promise<Person> => deepMerge(person, await getSetting("person")),
);

/** One title rule for the whole site: `<Section> - <Person>`. */
export async function getPageTitle(section: string): Promise<string> {
  return `${section} - ${(await getPerson()).name}`;
}

/** First + last name ("Fairuz Dzikri Harofi") — the display `name` may be a nickname. */
export function getFullName(target: Person): string {
  return singleLine(`${target.firstName} ${target.lastName}`) || target.name;
}

export const getSocial = cache(
  async (): Promise<Social> =>
    getArray<Social[number]>(
      "social",
      social,
      (value): value is Social[number] =>
        isPlainObject(value) &&
        typeof value.name === "string" &&
        typeof value.link === "string" &&
        typeof value.icon === "string",
    ),
);

const isSocialLink = (value: unknown): value is Social[number] =>
  isPlainObject(value) &&
  typeof value.name === "string" &&
  typeof value.link === "string" &&
  typeof value.icon === "string";

export const getHome = cache(async (): Promise<Home> => {
  const [patch, effectivePerson, language] = await Promise.all([
    getSetting("home"),
    getPerson(),
    getSiteLanguage(),
  ]);
  const stored = isPlainObject(patch) ? patch : null;
  // The seed bakes the seed person into these strings, so rebuild them from the
  // stored person. A stored value equal to the seed was never edited — it is
  // only a copy of the stale seed.
  const storedText = (key: "description" | "subline"): string => {
    const value = stored?.[key];
    const seedValue = key === "description" ? home.description : undefined;
    return typeof value === "string" && value.trim() && value !== seedValue
      ? singleLine(value)
      : "";
  };

  const merged = deepMerge(home, patch);
  const storedFlip = Array.isArray(stored?.flipSentences)
    ? stored.flipSentences
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    : undefined;
  return {
    ...merged,
    title: await getPageTitle(copy[language].portfolio),
    description:
      storedText("description") ||
      `Portfolio website showcasing my work as a ${effectivePerson.role}`,
    // Same for the subline: the seed quotes the seed person and is only kept as
    // a plain string, because the JSX version carries that stale name.
    subline: storedText("subline") || copy[language].homeSubline,
    headline: typeof merged.headline === "string" ? singleLine(merged.headline) : merged.headline,
    flipSentences: storedFlip ?? home.flipSentences ?? [],
    github: {
      display: merged.github?.display !== false,
      username: typeof merged.github?.username === "string" ? merged.github.username.trim() : "",
    },
    featured: {
      ...merged.featured,
      title:
        typeof merged.featured.title === "string"
          ? singleLine(merged.featured.title)
          : merged.featured.title,
    },
    recentWindowDays: normalizeRecentWindowDays(merged.recentWindowDays),
  };
});

export const getAbout = cache(async (): Promise<About> => {
  const [patch, target, language] = await Promise.all([
    getSetting("about"),
    getPerson(),
    getSiteLanguage(),
  ]);
  const stored = isPlainObject(patch) ? patch : null;
  // A stored value equal to the seed was never edited — it is only a copy of the
  // seed's stale person, so rebuild the sentence from the stored one instead.
  const customText = (key: "title" | "description"): string => {
    const value = stored?.[key];
    return typeof value === "string" && value.trim() && value !== about[key]
      ? singleLine(value)
      : "";
  };
  const full = getFullName(target);
  const locationCity = (p: Person): string => p.location.split("/")[1]?.replace(/_/g, " ") ?? "";
  // The About copy quotes the seed person: swap in the stored person, so the
  // page never speaks about the seed again.
  const withPerson = (seedText: string, name: string): string => {
    const mask = "__PERSON_NAME__";
    return seedText
      .split(person.name)
      .join(mask)
      .split(person.firstName)
      .join(name)
      .split(mask)
      .join(name)
      .split(person.role.toLowerCase())
      .join(target.role.toLowerCase())
      .split(person.role)
      .join(target.role);
  };

  // The intro paragraph ships as seed JSX quoting the seed person; only a stored
  // text the user actually rewrote is kept.
  const seedIntro = singleLine(reactNodeToText(about.intro.description));
  const storedIntro =
    isPlainObject(stored?.intro) && typeof stored.intro.description === "string"
      ? singleLine(stored.intro.description)
      : "";
  const seedNames = [person.name, person.firstName].filter(Boolean);
  const intro =
    storedIntro &&
    storedIntro !== seedIntro &&
    !seedNames.some((seedName) => storedIntro.includes(seedName))
      ? storedIntro
      : withPerson(seedIntro, full).split(locationCity(person)).join(locationCity(target));

  const merged = deepMerge(about, patch);

  return {
    ...merged,
    title: customText("title") || withPerson(about.title, full),
    // SEO description: an admin-edited value wins, otherwise the language copy
    // (the same text the page rendered before the field existed).
    description: customText("description") || copy[language].aboutDescription,
    intro: { ...merged.intro, description: intro },
    // The About page owns its own link list, independent from the footer's
    // `social`. An array is only accepted if every entry is a usable link.
    socials: Array.isArray(merged.socials) ? merged.socials.filter(isSocialLink) : about.socials,
  };
});

export const getBlog = cache(async (): Promise<Blog> => deepMerge(blog, await getSetting("blog")));

export const getWork = cache(async (): Promise<Work> => deepMerge(work, await getSetting("work")));

export const getGallery = cache(async (): Promise<Gallery> => {
  const [patch, language] = await Promise.all([getSetting("gallery"), getSiteLanguage()]);
  const stored = isPlainObject(patch) ? patch : null;
  const storedDescription =
    typeof stored?.description === "string" ? singleLine(stored.description) : "";

  return {
    ...deepMerge(gallery, patch),
    // Admin wins when the field was actually edited; the language copy is the
    // fallback so an empty field never blanks the SEO description.
    description:
      storedDescription && storedDescription !== gallery.description
        ? storedDescription
        : copy[language].galleryDescription,
  };
});

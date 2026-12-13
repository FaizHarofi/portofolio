import type { Activity } from '@repo/design-system/components/ui/contribution-graph';

type GitHubContributionsResponse = {
  contributions?: Activity[];
};

const RESERVED_SEED_USERNAMES = new Set(['once-ui-system']);

/** Extract a clean GitHub username from a plain handle (`@user`, `user`) or GitHub URL. */
export function parseGitHubUsername(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const urlMatch = /github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?:\/|$|\?|#)/i.exec(
    trimmed
  );
  if (urlMatch?.[1]) {
    const candidate = urlMatch[1];
    return RESERVED_SEED_USERNAMES.has(candidate.toLowerCase()) ? null : candidate;
  }

  const handle = trimmed.replace(/^@/, '');
  if (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(handle)) {
    return RESERVED_SEED_USERNAMES.has(handle.toLowerCase()) ? null : handle;
  }

  return null;
}

/**
 * Resolve GitHub username with priority:
 * 1. Explicit `preferredUsername` from /admin/settings (Home)
 * 2. First GitHub link in provided social lists (/admin/social, /admin/about)
 * 3. `null` (graph stays hidden — no hardcoded username)
 */
export function extractGitHubUsername(
  socials: Array<{ name: string; icon?: string; link: string }>,
  preferredUsername?: string | null
): string | null {
  const fromSetting = parseGitHubUsername(preferredUsername);
  if (fromSetting) return fromSetting;

  const gh = socials.find(
    (s) =>
      s.link &&
      (s.icon?.toLowerCase() === 'github' ||
        s.name.toLowerCase().includes('github') ||
        s.link.toLowerCase().includes('github.com/'))
  );
  if (gh?.link) {
    return parseGitHubUsername(gh.link);
  }

  return null;
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const contributionsCache = new Map<string, { at: number; data: Activity[] }>();

const LEVEL_COUNT_ESTIMATE = [0, 1, 4, 8, 12] as const;

function parseGitHubContributionsHtml(html: string): Activity[] {
  const countsById = new Map<string, number>();
  const tooltipRegex =
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tooltipMatch: RegExpExecArray | null;
  while ((tooltipMatch = tooltipRegex.exec(html)) !== null) {
    const id = tooltipMatch[1];
    const text = tooltipMatch[2].replace(/<[^>]+>/g, '').trim();
    const numMatch = /^(\d[\d,]*)\s+contribution/i.exec(text);
    countsById.set(
      id,
      numMatch ? Number.parseInt(numMatch[1].replace(/,/g, ''), 10) : 0
    );
  }

  const byDate = new Map<string, Activity>();
  const cellRegex = /<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi;
  let cellMatch: RegExpExecArray | null;
  while ((cellMatch = cellRegex.exec(html)) !== null) {
    const tag = cellMatch[0];
    const date = cellMatch[1];
    const levelMatch = /\bdata-level="([0-4])"/.exec(tag);
    if (!levelMatch) continue;

    const level = Number.parseInt(levelMatch[1], 10);
    const idMatch = /\bid="([^"]+)"/.exec(tag);
    const count =
      idMatch && countsById.has(idMatch[1])
        ? (countsById.get(idMatch[1]) ?? 0)
        : (LEVEL_COUNT_ESTIMATE[level] ?? 0);

    byDate.set(date, { date, count, level });
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

async function fetchFromGitHub(username: string): Promise<Activity[]> {
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    {
      headers: {
        Accept: 'text/html',
        'User-Agent': 'MyPortofolio/1.0',
        'X-Requested-With': 'XMLHttpRequest',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!res.ok) return [];
  const html = await res.text();
  return parseGitHubContributionsHtml(html);
}

async function fetchFromFallbackApi(username: string): Promise<Activity[]> {
  const res = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'MyPortofolio/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
    }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as GitHubContributionsResponse;
  return Array.isArray(data.contributions) ? data.contributions : [];
}

export async function getContributions(
  username?: string | null
): Promise<Activity[]> {
  const clean = username?.trim();
  if (!clean) return [];

  const cacheKey = clean.toLowerCase();
  const cached = contributionsCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    let activities = await fetchFromGitHub(clean).catch(() => []);
    if (activities.length === 0) {
      activities = await fetchFromFallbackApi(clean).catch(() => []);
    }

    if (activities.length > 0) {
      contributionsCache.set(cacheKey, { at: Date.now(), data: activities });
    }
    return activities;
  } catch {
    return [];
  }
}

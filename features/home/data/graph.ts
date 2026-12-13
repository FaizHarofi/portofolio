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

export async function getContributions(
  username?: string | null
): Promise<Activity[]> {
  if (!username) return [];
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as GitHubContributionsResponse;
    return Array.isArray(data.contributions) ? data.contributions : [];
  } catch {
    return [];
  }
}

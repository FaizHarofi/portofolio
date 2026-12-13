const RESERVED_SEED_USERNAMES = new Set(['once-ui-system']);

/**
 * Resolve profile avatar with priority:
 * 1. Explicit avatar URL from /admin/settings (`person.avatar`)
 * 2. GitHub avatar (`https://github.com/<username>.png`) from a GitHub link in /admin/social
 * 3. Empty string (caller falls back to name initials / user icon)
 */
export function resolveAvatarUrl(
  explicitAvatar: string | null | undefined,
  socials: Array<{ name?: string; icon?: string; link?: string }> = []
): string {
  const trimmed = explicitAvatar?.trim();
  if (trimmed) return trimmed;

  for (const item of socials) {
    const link = item.link?.trim();
    if (!link) continue;
    const match =
      /github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?:\/|$|\?|#)/i.exec(
        link
      );
    if (match?.[1] && !RESERVED_SEED_USERNAMES.has(match[1].toLowerCase())) {
      return `https://github.com/${match[1]}.png`;
    }
  }

  return '';
}

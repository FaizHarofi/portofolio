import { requireAdmin } from '@/lib/admin-api';
import { revalidateSite } from '@/lib/revalidate';
import {
  getSpotifyCredentials,
  readStoredSpotifyConfig,
  resolveSpotifyRedirectUri,
  writeStoredSpotifyConfig,
} from '@/lib/spotify';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  const { configured } = getSpotifyCredentials();
  const stored = await readStoredSpotifyConfig();
  const redirectUri = resolveSpotifyRedirectUri(request.nextUrl.origin);

  return NextResponse.json({
    configured,
    connected: Boolean(stored?.refresh_token),
    displayName: stored?.display_name ?? null,
    connectedAt: stored?.connected_at ?? null,
    enabled: stored?.enabled !== false,
    redirectUri,
  });
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  let body: { enabled?: unknown };
  try {
    body = (await request.json()) as { enabled?: unknown };
  } catch {
    return NextResponse.json({ error: 'invalid-json' }, { status: 400 });
  }

  const stored = await readStoredSpotifyConfig();
  if (!stored?.refresh_token) {
    return NextResponse.json({ error: 'spotify-not-connected' }, { status: 400 });
  }

  const enabled = Boolean(body.enabled);
  await writeStoredSpotifyConfig({ ...stored, enabled });
  revalidateSite();

  return NextResponse.json({ ok: true, enabled });
}

export async function DELETE() {
  const guard = await requireAdmin();
  if (guard.error) return guard.error;

  await writeStoredSpotifyConfig(null);
  revalidateSite();

  return NextResponse.json({ ok: true });
}

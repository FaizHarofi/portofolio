import { requireAdmin } from '@/lib/admin-api';
import { revalidateSite } from '@/lib/revalidate';
import {
  SPOTIFY_STATE_COOKIE,
  exchangeSpotifyCode,
  fetchSpotifyProfileName,
  readStoredSpotifyConfig,
  resolveSpotifyRedirectUri,
  writeStoredSpotifyConfig,
} from '@/lib/spotify';
import { type NextRequest, NextResponse } from 'next/server';

function redirectSettings(origin: string, status: string) {
  const url = new URL('/admin/settings', origin);
  url.searchParams.set('tab', 'home');
  url.searchParams.set('spotify', status);
  const res = NextResponse.redirect(url);
  res.cookies.delete(SPOTIFY_STATE_COOKIE);
  return res;
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const guard = await requireAdmin();
  if (guard.error) {
    return NextResponse.redirect(new URL('/admin/login', origin));
  }

  const { searchParams } = request.nextUrl;
  const oauthError = searchParams.get('error');
  if (oauthError) {
    return redirectSettings(origin, 'denied');
  }

  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const savedState = request.cookies.get(SPOTIFY_STATE_COOKIE)?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return redirectSettings(origin, 'invalid-state');
  }

  try {
    const redirectUri = resolveSpotifyRedirectUri(origin);
    const tokenData = await exchangeSpotifyCode({ code, redirectUri });
    const existing = await readStoredSpotifyConfig();
    const refreshToken = tokenData.refresh_token || existing?.refresh_token;

    if (!refreshToken) {
      return redirectSettings(origin, 'no-refresh-token');
    }

    const displayName = await fetchSpotifyProfileName(tokenData.access_token);
    await writeStoredSpotifyConfig({
      refresh_token: refreshToken,
      display_name: displayName ?? existing?.display_name ?? 'Spotify',
      connected_at: new Date().toISOString(),
      enabled: true,
    });

    revalidateSite();
    return redirectSettings(origin, 'connected');
  } catch (error) {
    console.error('[spotify/callback]', error);
    return redirectSettings(origin, 'error');
  }
}

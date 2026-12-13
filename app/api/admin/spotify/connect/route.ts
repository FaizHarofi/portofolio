import { randomBytes } from 'node:crypto';
import { requireAdmin } from '@/lib/admin-api';
import {
  SPOTIFY_SCOPES,
  SPOTIFY_STATE_COOKIE,
  getSpotifyCredentials,
  resolveSpotifyRedirectUri,
} from '@/lib/spotify';
import { type NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const guard = await requireAdmin();
  if (guard.error) {
    const loginUrl = new URL('/admin/login', request.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }

  const { clientId, configured } = getSpotifyCredentials();
  if (!configured) {
    const back = new URL('/admin/settings', request.nextUrl.origin);
    back.searchParams.set('tab', 'home');
    back.searchParams.set('spotify', 'missing-env');
    return NextResponse.redirect(back);
  }

  const state = randomBytes(16).toString('hex');
  const redirectUri = resolveSpotifyRedirectUri(request.nextUrl.origin);

  const authUrl = new URL('https://accounts.spotify.com/authorize');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', SPOTIFY_SCOPES);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('show_dialog', 'true');

  const response = NextResponse.redirect(authUrl);
  response.cookies.set(SPOTIFY_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  });

  return response;
}

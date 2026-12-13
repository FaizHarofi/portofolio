import { readLocalSettings, writeLocalSettings } from '@/lib/server/local-settings';
import { getServiceClient } from '@/lib/supabase/service';
import { withSupabaseFallback } from '@/lib/supabase/status';

export const SPOTIFY_SCOPES = [
  'user-read-currently-playing',
  'user-read-playback-state',
].join(' ');

export const SPOTIFY_STATE_COOKIE = 'mp_spotify_oauth_state';

export interface StoredSpotifyConfig {
  refresh_token: string;
  display_name?: string | null;
  connected_at?: string | null;
  enabled?: boolean;
}

export interface NowPlayingTrack {
  isPlaying: true;
  title: string;
  artist: string;
  album: string;
  albumImageUrl: string | null;
  songUrl: string;
  previewUrl: string | null;
  progressMs: number;
  durationMs: number;
}

export type NowPlayingResponse = { isPlaying: false } | NowPlayingTrack;

let cachedAccessToken: { token: string; expiresAt: number; refreshToken: string } | null = null;

export function getSpotifyCredentials() {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim() ?? '';
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim() ?? '';
  return {
    clientId,
    clientSecret,
    configured: Boolean(clientId && clientSecret),
  };
}

export function resolveSpotifyRedirectUri(origin: string): string {
  const override = process.env.SPOTIFY_REDIRECT_URI?.trim();
  if (override) return override;
  const cleanOrigin = origin.replace(/\/$/, '');
  return `${cleanOrigin}/api/admin/spotify/callback`;
}

export async function readStoredSpotifyConfig(): Promise<StoredSpotifyConfig | null> {
  const stored = await withSupabaseFallback(
    async () => {
      const supabase = getServiceClient();
      if (!supabase) {
        const local = readLocalSettings();
        return (local.spotify as StoredSpotifyConfig | undefined) ?? null;
      }

      const { data, error } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'spotify')
        .maybeSingle<{ value: StoredSpotifyConfig }>();

      if (error) return null;
      return data?.value ?? null;
    },
    () => {
      const local = readLocalSettings();
      return (local.spotify as StoredSpotifyConfig | undefined) ?? null;
    }
  );

  if (stored?.refresh_token) return stored;

  // Optional env fallback if user manually provided SPOTIFY_REFRESH_TOKEN
  const envToken = process.env.SPOTIFY_REFRESH_TOKEN?.trim();
  if (envToken) {
    return {
      refresh_token: envToken,
      display_name: 'Spotify (.env)',
      connected_at: null,
      enabled: stored?.enabled !== false,
    };
  }

  return stored;
}

export async function writeStoredSpotifyConfig(
  next: StoredSpotifyConfig | null
): Promise<void> {
  cachedAccessToken = null;
  const payload = next ?? {
    refresh_token: '',
    display_name: null,
    connected_at: null,
    enabled: false,
  };

  const supabase = getServiceClient();
  if (!supabase) {
    writeLocalSettings({ spotify: payload });
    return;
  }

  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'spotify', value: payload }, { onConflict: 'key' });

  if (error) {
    throw new Error(`spotify-save-failed:${error.message}`);
  }
}

export async function exchangeSpotifyCode(params: {
  code: string;
  redirectUri: string;
}): Promise<{ access_token: string; refresh_token?: string; expires_in: number }> {
  const { clientId, clientSecret, configured } = getSpotifyCredentials();
  if (!configured) {
    throw new Error('spotify-not-configured');
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: params.code,
    redirect_uri: params.redirectUri,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`spotify-token-exchange-failed:${res.status}:${text.slice(0, 160)}`);
  }

  return (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };
}

export async function fetchSpotifyProfileName(accessToken: string): Promise<string | null> {
  try {
    const res = await fetch('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { display_name?: string; id?: string };
    return data.display_name || data.id || null;
  } catch {
    return null;
  }
}

export interface SpotifyDiagnostic {
  state:
    | 'not-configured'
    | 'not-connected'
    | 'disabled'
    | 'token-error'
    | 'api-error'
    | 'idle'
    | 'playing';
  detail?: string;
  track?: NowPlayingTrack;
}

async function getSpotifyAccessToken(
  refreshToken: string
): Promise<{ token: string } | { error: string }> {
  const { clientId, clientSecret, configured } = getSpotifyCredentials();
  if (!configured || !refreshToken) return { error: 'missing-credentials' };

  if (
    cachedAccessToken &&
    cachedAccessToken.refreshToken === refreshToken &&
    Date.now() < cachedAccessToken.expiresAt
  ) {
    return { token: cachedAccessToken.token };
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.warn('[spotify] refresh token failed:', res.status, text.slice(0, 160));
    return { error: `HTTP ${res.status}` };
  }

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) return { error: 'no-access-token' };

  // Persist rotated refresh token if Spotify returned a new one
  if (data.refresh_token && data.refresh_token !== refreshToken) {
    const existing = await readStoredSpotifyConfig().catch(() => null);
    if (existing) {
      await writeStoredSpotifyConfig({
        ...existing,
        refresh_token: data.refresh_token,
      }).catch(() => undefined);
    }
  }

  cachedAccessToken = {
    token: data.access_token,
    refreshToken: data.refresh_token ?? refreshToken,
    expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
  };

  return { token: data.access_token };
}

export async function diagnoseSpotifyNowPlaying(): Promise<SpotifyDiagnostic> {
  try {
    const { configured } = getSpotifyCredentials();
    if (!configured) return { state: 'not-configured' };

    const stored = await readStoredSpotifyConfig();
    if (!stored?.refresh_token) return { state: 'not-connected' };
    if (stored.enabled === false) return { state: 'disabled' };

    const auth = await getSpotifyAccessToken(stored.refresh_token);
    if ('error' in auth) {
      return { state: 'token-error', detail: auth.error };
    }

    const res = await fetch(
      'https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode',
      {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(6000),
      }
    );

    if (res.status === 204) {
      return { state: 'idle', detail: '204 No active playback (or Private Session)' };
    }

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.warn('[spotify] currently-playing failed:', res.status, text.slice(0, 160));
      return { state: 'api-error', detail: `HTTP ${res.status}` };
    }

    const data = (await res.json()) as {
      is_playing?: boolean;
      currently_playing_type?: string;
      progress_ms?: number;
      item?: {
        name?: string;
        duration_ms?: number;
        preview_url?: string | null;
        external_urls?: { spotify?: string };
        artists?: Array<{ name?: string }>;
        album?: {
          name?: string;
          images?: Array<{ url?: string }>;
        };
        show?: {
          name?: string;
          publisher?: string;
          images?: Array<{ url?: string }>;
        };
        images?: Array<{ url?: string }>;
      } | null;
    };

    if (!data.is_playing || !data.item) {
      return { state: 'idle', detail: 'Paused or no active item' };
    }

    const artists =
      data.currently_playing_type === 'episode'
        ? data.item.show?.publisher || data.item.show?.name || 'Podcast'
        : (data.item.artists ?? [])
            .map((a) => a.name)
            .filter((n): n is string => Boolean(n))
            .join(', ') || 'Unknown artist';

    const albumName =
      data.currently_playing_type === 'episode'
        ? data.item.show?.name ?? ''
        : data.item.album?.name ?? '';

    const albumImageUrl =
      data.item.album?.images?.[0]?.url ??
      data.item.images?.[0]?.url ??
      data.item.show?.images?.[0]?.url ??
      null;

    const track: NowPlayingTrack = {
      isPlaying: true,
      title: data.item.name ?? 'Unknown track',
      artist: artists,
      album: albumName,
      albumImageUrl,
      songUrl: data.item.external_urls?.spotify ?? 'https://open.spotify.com',
      previewUrl: data.item.preview_url ?? null,
      progressMs: data.progress_ms ?? 0,
      durationMs: data.item.duration_ms ?? 0,
    };

    return { state: 'playing', track };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn('[spotify] now-playing exception:', message);
    return { state: 'api-error', detail: message };
  }
}

export async function getSpotifyNowPlaying(): Promise<NowPlayingResponse> {
  const diag = await diagnoseSpotifyNowPlaying();
  return diag.state === 'playing' && diag.track ? diag.track : { isPlaying: false };
}

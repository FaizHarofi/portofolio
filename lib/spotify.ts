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
    // Fallback to local if Supabase write fails
    writeLocalSettings({ spotify: payload });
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

async function getSpotifyAccessToken(refreshToken: string): Promise<string | null> {
  const { clientId, clientSecret, configured } = getSpotifyCredentials();
  if (!configured || !refreshToken) return null;

  if (
    cachedAccessToken &&
    cachedAccessToken.refreshToken === refreshToken &&
    Date.now() < cachedAccessToken.expiresAt
  ) {
    return cachedAccessToken.token;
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
  });

  if (!res.ok) return null;

  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) return null;

  cachedAccessToken = {
    token: data.access_token,
    refreshToken,
    expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
  };

  return data.access_token;
}

export async function getSpotifyNowPlaying(): Promise<NowPlayingResponse> {
  try {
    const { configured } = getSpotifyCredentials();
    if (!configured) return { isPlaying: false };

    const stored = await readStoredSpotifyConfig();
    if (!stored?.refresh_token || stored.enabled === false) {
      return { isPlaying: false };
    }

    const accessToken = await getSpotifyAccessToken(stored.refresh_token);
    if (!accessToken) return { isPlaying: false };

    const res = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });

    if (res.status === 204 || res.status >= 400) {
      return { isPlaying: false };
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
      } | null;
    };

    if (!data.is_playing || !data.item || data.currently_playing_type !== 'track') {
      return { isPlaying: false };
    }

    const artists = (data.item.artists ?? [])
      .map((a) => a.name)
      .filter((n): n is string => Boolean(n))
      .join(', ');

    return {
      isPlaying: true,
      title: data.item.name ?? 'Unknown track',
      artist: artists || 'Unknown artist',
      album: data.item.album?.name ?? '',
      albumImageUrl: data.item.album?.images?.[0]?.url ?? null,
      songUrl: data.item.external_urls?.spotify ?? 'https://open.spotify.com',
      previewUrl: data.item.preview_url ?? null,
      progressMs: data.progress_ms ?? 0,
      durationMs: data.item.duration_ms ?? 0,
    };
  } catch {
    return { isPlaying: false };
  }
}

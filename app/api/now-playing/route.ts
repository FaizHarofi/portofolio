import { getSpotifyNowPlaying } from '@/lib/spotify';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await getSpotifyNowPlaying();
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': data.isPlaying
        ? 'public, s-maxage=10, stale-while-revalidate=10'
        : 'no-store',
    },
  });
}

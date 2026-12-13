import { AUTH_COOKIE, hasAuthCookie } from '@/lib/auth-cookie';
import { type NextRequest, NextResponse } from 'next/server';

const PUBLIC_ADMIN_PATHS = ['/admin/login'];

function redirect(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicAdminPath = PUBLIC_ADMIN_PATHS.includes(pathname);
  const authed = hasAuthCookie(request.cookies.get(AUTH_COOKIE)?.value);

  if (pathname.startsWith('/api/admin')) {
    if (!authed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    return NextResponse.next({ request });
  }

  if (pathname.startsWith('/admin') && !authed && !isPublicAdminPath) {
    return redirect(request, '/admin/login');
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};

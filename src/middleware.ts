import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isBenignBot } from '@/lib/intrusion-detection';

function isPrefetch(request: NextRequest): boolean {
  return (
    request.headers.get('next-router-prefetch') === '1' ||
    request.headers.get('purpose') === 'prefetch' ||
    (request.headers.get('sec-purpose') || '').includes('prefetch')
  );
}

/**
 * NextAuth v5 (Auth.js) usa `authjs.session-token` / `__Secure-authjs...`;
 * v4 usaba `next-auth.session-token`. Si solo se revisaban los nombres v4,
 * el middleware no reconocía la sesión y registraba como intrusión cada
 * visita del propio administrador.
 */
function hasSessionCookie(request: NextRequest): boolean {
  const sessionCookieRe = /^(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?$/;
  return request.cookies
    .getAll()
    .some((cookie) => sessionCookieRe.test(cookie.name) && Boolean(cookie.value));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith('/admin') || pathname === '/admin/login' || pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get('user-agent') || '';

  // No registrar prefetch, navegaciones internas ni bots declarados:
  // son la mayor fuente de ruido en el panel.
  if (!hasSessionCookie(request) && !isPrefetch(request) && !isBenignBot(userAgent)) {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-real-ip') ||
      '';

    const origin = request.nextUrl.origin;

    fetch(`${origin}/api/admin/intrusion-log`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'user-agent': userAgent,
        'x-intrusion-key': process.env.INTRUSION_LOG_SECRET || '',
      },
      body: JSON.stringify({
        path: pathname,
        reason: 'unauthorized_admin',
        _forwardedIp: ip,
      }),
    }).catch(() => {});
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};

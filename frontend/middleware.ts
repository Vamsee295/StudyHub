import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_HINT_COOKIE, safeRedirect } from '@/lib/auth/session';

const protectedRoutes = [
  '/dashboard',
  '/learn',
  '/roadmaps',
  '/practice',
  '/companies',
  '/resources',
  '/templates',
  '/tools',
  '/progress',
  '/profile',
  '/settings',
  '/admin'
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const hasAuthCookie = request.cookies.has(AUTH_HINT_COOKIE);
  const hasSupabaseCookie = request.cookies.getAll().some(
    (c) => (c.name.startsWith('sb-') && c.name.includes('-auth-token')) || c.name === 'supabase-auth-token'
  );
  const isAuthenticated = hasAuthCookie || hasSupabaseCookie;

  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  const isOnboardingRoute = pathname === '/onboarding';

  // 1. If trying to access onboarding without being logged in -> redirect to /login
  if (isOnboardingRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', '/onboarding');
    return NextResponse.redirect(loginUrl);
  }

  // 2. If trying to access protected routes without being logged in -> redirect to /login
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Signed-in students skip the landing and login pages and land on their dashboard (or where ?redirect= points).
  // The hint cookie isn't proof of a session: if it's stale, the app finds no session, clears the cookie and sends the
  // student to /login, which then renders normally because the cookie is gone. That's one hop, never a loop.
  if (isAuthenticated && (pathname === '/' || pathname === '/login' || pathname === '/signup')) {
    const target = safeRedirect(request.nextUrl.searchParams.get('redirect'));
    return NextResponse.redirect(new URL(target, request.url));
  }

  // NOTE: Onboarding completion state is no longer checked in middleware because it depends on the authoritative database profile.
  // The AppLayout and OnboardingPage components will enforce strict routing based on the database response.

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};

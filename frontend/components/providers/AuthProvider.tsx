'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { useRouter, usePathname } from 'next/navigation';
import { clearSessionPrefs, isPastMaxAge, markBrowserAlive, sessionOnlyEnded, setAuthHint } from '@/lib/auth/session';

type AuthState = {
  user: User | null;
  session: Session | null;
  loading: boolean;
};

const AuthContext = createContext<AuthState>({
  user: null,
  session: null,
  loading: true,
});

const PROTECTED_ROUTES = [
  '/dashboard',
  '/learn',
  '/roadmaps',
  '/practice',
  '/companies',
  '/resources',
  '/templates',
  '/tools',
  '/profile',
  '/settings',
  '/admin',
];

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // The landing page needs no auth, so it doesn't download the Supabase client (~55 KB gzipped);
  // the session starts as soon as the visitor moves to any other page.
  const onLanding = pathname === '/';

  useEffect(() => {
    if (onLanding) return;
    let mounted = true;
    let unsubscribe = () => {};
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const apply = (next: Session | null) => {
      if (!mounted) return;
      setSession(next);
      setUser(next?.user ?? null);
      setLoading(false);
      setAuthHint(next);
    };

    Promise.all([import('@/lib/supabase/client'), import('@supabase/supabase-js')]).then(([{ supabase }, { isAuthRetryableFetchError }]) => {
      if (!mounted) return;

      // A stored session that has passed the 30-day limit, or a "don't remember me" session after the browser
      // was closed, is ended here, before any page treats the student as signed in.
      const enforce = async (stored: Session | null) => {
        if (stored && (isPastMaxAge(stored) || sessionOnlyEnded())) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          clearSessionPrefs();
          return null;
        }
        if (stored) markBrowserAlive();
        return stored;
      };

      // getSession restores the session from storage and refreshes an expired access token. If the auth server
      // can't be reached (laptop just woke up, flaky Wi-Fi), keep waiting instead of treating the student as signed out.
      const restore = async (attempt = 0): Promise<void> => {
        const { data, error } = await supabase.auth.getSession();
        if (error && isAuthRetryableFetchError(error) && attempt < 4) {
          retryTimer = setTimeout(() => void restore(attempt + 1), 1000 * 2 ** attempt);
          return;
        }
        apply(await enforce(data.session));
      };
      restore().catch((error) => {
        console.error('Error restoring session:', error);
        if (mounted) setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
        if (event === 'INITIAL_SESSION') return; // restore() handles the first read
        // A tab left open keeps refreshing its token every hour; end it here once it passes 30 days. Supabase calls
        // can't run inside this callback (they wait on the same lock), so sign out on the next tick.
        if (next && isPastMaxAge(next)) {
          setTimeout(() => void supabase.auth.signOut({ scope: 'local' }).catch(() => {}).finally(clearSessionPrefs), 0);
          return;
        }
        apply(next); // SIGNED_IN, TOKEN_REFRESHED, USER_UPDATED, SIGNED_OUT
      });
      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      mounted = false;
      if (retryTimer) clearTimeout(retryTimer);
      unsubscribe();
    };
  }, [onLanding]);

  // Route protection effect - DO NOT redirect authenticated users away from /login
  useEffect(() => {
    if (loading) return; // Don't redirect while loading

    const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname?.startsWith(route));
    const isOnboardingRoute = pathname === '/onboarding';

    // Unauthenticated users trying to access protected routes → redirect to login
    if (!user && (isProtectedRoute || isOnboardingRoute)) {
      setAuthHint(null);

      const loginUrl = `/login${pathname !== '/dashboard' && pathname !== '/onboarding' ? `?redirect=${encodeURIComponent(pathname)}` : ''}`;
      router.replace(loginUrl);
      return;
    }

    // Signed-in students on /login are sent on by the middleware (hint cookie) and by the login page itself.

  }, [user, loading, pathname, router]);

  return (
    <AuthContext.Provider value={{ user, session, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

// Session rules shared by the auth provider, the login page and the middleware.
//
// How persistence works: Supabase keeps the session (a short-lived access token plus a refresh token)
// in localStorage and refreshes the access token itself. The middleware can't read localStorage, so the
// browser also keeps a small "auth-session" hint cookie that only says "this browser has a session".
// The hint is a routing hint, never proof: the backend verifies the JWT on every API call.

export const AUTH_HINT_COOKIE = "auth-session";
/** Set when "Remember this device" was unticked: the session ends when the browser closes. */
const SESSION_ONLY_KEY = "studyhub:session-only";
/** A session cookie (no max-age) that disappears when the browser closes. */
const BROWSER_ALIVE_COOKIE = "sh-browser-alive";

export const MAX_SESSION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The parts of a Supabase session these rules read. */
export type SessionLike = { access_token?: string; user?: { last_sign_in_at?: string | null } };

/**
 * When this session was created by a real sign-in, in ms. Read from the access token's signed `amr` claim, which
 * belongs to this session and stays the same across token refreshes. (The user's last_sign_in_at is shared by all
 * devices, so signing in on a phone would otherwise restart a laptop's 30 days.)
 */
export function signedInAt(session: SessionLike): number {
  try {
    const part = session.access_token?.split(".")[1];
    if (part) {
      const json = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=")));
      const stamps = (Array.isArray(json.amr) ? json.amr : []).map((m: { timestamp?: number }) => m?.timestamp).filter((t: unknown) => typeof t === "number");
      if (stamps.length) return Math.min(...stamps) * 1000;
    }
  } catch {}
  return session.user?.last_sign_in_at ? Date.parse(session.user.last_sign_in_at) : NaN;
}

/** Milliseconds left before the 30-day login limit. */
export function sessionMsLeft(session: SessionLike, now = Date.now()): number {
  const t = signedInAt(session);
  if (Number.isNaN(t)) return MAX_SESSION_DAYS * DAY_MS; // unknown sign-in time: don't sign anyone out on a guess
  return t + MAX_SESSION_DAYS * DAY_MS - now;
}

export const isPastMaxAge = (session: SessionLike, now = Date.now()) => sessionMsLeft(session, now) <= 0;

/** Only same-site paths, so ?redirect= can't send someone to another website. */
export function safeRedirect(target: string | null | undefined, fallback = "/dashboard"): string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) return fallback;
  if (target === "/login" || target.startsWith("/login?") || target === "/signup") return fallback;
  return target;
}

const secure = () => (typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "");

/** Keep the hint cookie in step with the real session. Lasts until the 30-day limit, or until the browser closes for session-only logins. */
export function setAuthHint(session: SessionLike | null) {
  if (typeof document === "undefined") return;
  if (!session) {
    document.cookie = `${AUTH_HINT_COOKIE}=; path=/; max-age=0; SameSite=Lax${secure()}`;
    return;
  }
  const seconds = Math.max(0, Math.floor(sessionMsLeft(session) / 1000));
  const age = isSessionOnly() ? "" : `; max-age=${seconds}`;
  document.cookie = `${AUTH_HINT_COOKIE}=true; path=/${age}; SameSite=Lax${secure()}`;
}

function isSessionOnly() {
  try {
    return localStorage.getItem(SESSION_ONLY_KEY) === "1";
  } catch {
    return false;
  }
}

/** Call right after a password sign-in with the "Remember this device" choice. */
export function rememberDevice(remember: boolean) {
  try {
    if (remember) localStorage.removeItem(SESSION_ONLY_KEY);
    else localStorage.setItem(SESSION_ONLY_KEY, "1");
  } catch {}
  markBrowserAlive();
}

export function markBrowserAlive() {
  if (typeof document !== "undefined") document.cookie = `${BROWSER_ALIVE_COOKIE}=1; path=/; SameSite=Lax${secure()}`;
}

/** True when the student chose not to be remembered and the browser has since been closed. */
export function sessionOnlyEnded(): boolean {
  if (!isSessionOnly() || typeof document === "undefined") return false;
  return !document.cookie.split("; ").some((c) => c.startsWith(`${BROWSER_ALIVE_COOKIE}=`));
}

export function clearSessionPrefs() {
  try {
    localStorage.removeItem(SESSION_ONLY_KEY);
  } catch {}
  if (typeof document !== "undefined") document.cookie = `${BROWSER_ALIVE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

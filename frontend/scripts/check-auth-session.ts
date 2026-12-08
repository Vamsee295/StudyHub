// Checks the session rules in lib/auth/session.ts: the 30-day limit, safe redirects, the hint cookie's
// lifetime and "don't remember this device". Run: npx tsx scripts/check-auth-session.ts
import assert from "node:assert/strict";
import * as s from "../lib/auth/session";

// minimal browser stand-ins: a cookie jar that honours max-age=0 and a localStorage map
const jar = new Map<string, string>();
const store = new Map<string, string>();
const written: string[] = [];
Object.assign(globalThis, {
  location: { protocol: "https:" },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
  document: {
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(line: string) {
      written.push(line);
      const [pair] = line.split(";");
      const [k, v] = pair.split("=");
      if (/max-age=0(;|$)/.test(line)) jar.delete(k);
      else jar.set(k, v);
    },
  },
});

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse("2026-12-08T12:00:00Z");
const signedIn = (daysAgo: number) => ({ user: { last_sign_in_at: new Date(now - daysAgo * DAY).toISOString() } });
// a fake access token whose signed amr claim says when this session's sign-in happened
const b64url = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
const tokenAt = (ms: number) => `${b64url({ alg: "ES256" })}.${b64url({ amr: [{ method: "password", timestamp: Math.floor(ms / 1000) }] })}.sig`;

// 30-day limit, counted from the last real sign-in
assert.equal(s.isPastMaxAge(signedIn(0), now), false, "just signed in");
assert.equal(s.isPastMaxAge(signedIn(1), now), false, "1 day later");
assert.equal(s.isPastMaxAge(signedIn(7), now), false, "7 days later");
assert.equal(s.isPastMaxAge(signedIn(29.9), now), false, "just before 30 days");
assert.equal(s.isPastMaxAge(signedIn(30), now), true, "exactly 30 days");
assert.equal(s.isPastMaxAge(signedIn(45), now), true, "after 30 days");
assert.equal(s.isPastMaxAge({ user: { last_sign_in_at: null } }, now), false, "unknown sign-in time never signs out");

// the session's own amr time wins over the account-wide last_sign_in_at (a newer sign-in on another device)
const laptop = { access_token: tokenAt(now - 31 * DAY), user: { last_sign_in_at: new Date(now - 1 * DAY).toISOString() } };
assert.equal(s.isPastMaxAge(laptop, now), true, "phone sign-in yesterday doesn't extend the laptop's 31-day-old session");
assert.equal(s.isPastMaxAge({ access_token: tokenAt(now - 5 * DAY) }, now), false, "5-day-old session from the token");
assert.equal(s.isPastMaxAge({ access_token: "not.a.jwt", user: { last_sign_in_at: null } }, now), false, "bad token falls back safely");
assert.equal(Math.round(s.sessionMsLeft(signedIn(10), now) / DAY), 20, "20 days left after 10");

// redirects stay on this site
assert.equal(s.safeRedirect(null), "/dashboard");
assert.equal(s.safeRedirect("/practice/problems?x=1"), "/practice/problems?x=1");
assert.equal(s.safeRedirect("https://evil.example"), "/dashboard");
assert.equal(s.safeRedirect("//evil.example"), "/dashboard");
assert.equal(s.safeRedirect("/\\evil.example"), "/dashboard");
assert.equal(s.safeRedirect("/login?redirect=/x"), "/dashboard", "never back to login");

// hint cookie: persistent until the limit when remembered...
s.rememberDevice(true);
s.setAuthHint({ access_token: tokenAt(Date.now() - 10 * DAY) });
const hint = written.at(-1)!;
const maxAge = Number(/max-age=(\d+)/.exec(hint)?.[1]);
assert.ok(Math.abs(maxAge - 20 * 86400) < 5, `remembered hint lasts ~20 more days (got ${maxAge}s)`);
assert.match(hint, /Secure/, "Secure on https");
assert.equal(s.sessionOnlyEnded(), false, "remembered sessions never end with the browser");

// ...a browser-session cookie when not remembered
s.rememberDevice(false);
s.setAuthHint(signedIn(0));
assert.doesNotMatch(written.at(-1)!, /max-age/, "session-only hint has no max-age");
assert.equal(s.sessionOnlyEnded(), false, "same browser session: still signed in");
jar.clear(); // browser closed: session cookies are gone, localStorage stays
assert.equal(s.sessionOnlyEnded(), true, "after the browser closes, a session-only login ends");

// sign out clears everything
s.setAuthHint(null);
s.clearSessionPrefs();
assert.equal(jar.has(s.AUTH_HINT_COOKIE), false);
assert.equal(store.size, 0);

console.log("auth session checks passed");

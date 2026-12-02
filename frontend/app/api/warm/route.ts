// Wakes the backend. The free host puts the API to sleep after a quiet spell, and the first request after that takes up
// to a minute. The browser calls this on every page load and every few minutes while the site is open, so the server is
// usually awake by the time the learner needs it. The request to the backend is sent before this answers; we wait a few
// seconds for it (a serverless function may be frozen once it responds) and never longer than the platform allows.
export const maxDuration = 10;
const BACKEND = process.env.BACKEND_ORIGIN || "https://studyhub-ji5u.onrender.com";

let lastWake = 0; // per server instance; callers asking again within 5 minutes are answered without touching the backend

export async function GET() {
  if (Date.now() - lastWake < 5 * 60_000) return Response.json({ ok: true, awake: true, skipped: true }, { headers: { "Cache-Control": "no-store" } });
  lastWake = Date.now();
  const wake = fetch(`${BACKEND}/health`, { cache: "no-store", signal: AbortSignal.timeout(8_000) }).then(() => true).catch(() => false);
  const awake = await Promise.race([wake, new Promise<boolean>((r) => setTimeout(() => r(false), 8_000))]);
  return Response.json({ ok: true, awake }, { headers: { "Cache-Control": "no-store" } });
}

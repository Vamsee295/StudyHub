// Completed Aptitude Pacing Timer sections, kept on the device and synced with the account, so pace can be tracked
// over weeks. The section in progress lives in sessionStorage and survives an accidental reload.
import { markChanged } from "@/lib/sync/userSync";

export const SESSIONS_KEY = "studyhub_aptitude_sessions_v1";
const CURRENT_KEY = "studyhub_aptitude_current_v1";
const KEEP = 40;

export interface Lap { ms: number; skipped: boolean }
export interface SavedSession {
  id: string;
  at: number;
  label: string;
  questions: number;
  minutes: number;
  answered: number;
  skipped: number;
  avgMs: number; // mean time of answered questions
  usedMs: number;
}
export interface CurrentSection { label: string; questions: number; minutes: number; elapsed: number; lapStart: number; laps: Lap[] }

export function loadSessions(): SavedSession[] {
  try {
    const list = JSON.parse(localStorage.getItem(SESSIONS_KEY) || "[]");
    return Array.isArray(list) ? list.filter((s) => s && typeof s.at === "number") : [];
  } catch {
    return [];
  }
}

export function saveSession(s: SavedSession) {
  const list = [s, ...loadSessions().filter((x) => x.id !== s.id)].slice(0, KEEP);
  try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(list)); } catch { /* not persisted */ }
  markChanged(SESSIONS_KEY);
}

export function clearSessions() {
  try { localStorage.removeItem(SESSIONS_KEY); } catch { /* nothing to clear */ }
  markChanged(SESSIONS_KEY);
}

export function loadCurrent(): CurrentSection | null {
  try {
    const c = JSON.parse(sessionStorage.getItem(CURRENT_KEY) || "null");
    return c && Array.isArray(c.laps) && c.elapsed > 0 ? c : null;
  } catch {
    return null;
  }
}
export function saveCurrent(c: CurrentSection | null) {
  try {
    if (c && c.elapsed > 0) sessionStorage.setItem(CURRENT_KEY, JSON.stringify(c));
    else sessionStorage.removeItem(CURRENT_KEY);
  } catch { /* not persisted */ }
}

/** Average pace of the newest `n` sessions against the oldest `n` of the last window, as a change in seconds per question. */
export function paceTrend(sessions: SavedSession[]): { recent: number; before: number } | null {
  const usable = sessions.filter((s) => s.answered >= 3);
  if (usable.length < 4) return null;
  const half = Math.floor(usable.length / 2);
  const avg = (xs: SavedSession[]) => xs.reduce((n, s) => n + s.avgMs, 0) / xs.length / 1000;
  return { recent: avg(usable.slice(0, half)), before: avg(usable.slice(half)) };
}

// Finished Mock Interview sessions (self-rated), kept on the device and synced with the account, so the learner can see
// which subjects they keep missing. A session in progress lives in sessionStorage and survives a reload.
import { markChanged } from "@/lib/sync/userSync";
import type { InterviewQuestion, InterviewResult } from "@/lib/services/tools/interviewService";

export const INTERVIEW_SESSIONS_KEY = "studyhub_interview_sessions_v1";
const CURRENT_KEY = "studyhub_interview_current_v1";
const KEEP = 40;

export interface SavedInterview {
  id: string;
  at: number;
  subject: string; // subject title, or "Mixed"
  total: number;
  nailed: number;
  partly: number;
  missed: number;
  avgSeconds: number;
  /** Subjects with the most misses in this session, for the "keep missing" summary. */
  missedBy: Record<string, number>;
  /** Self-ratings per course slug, so readiness can use them (older sessions do not have this). */
  bySubject?: Record<string, { n: number; nailed: number; partly: number }>;
}

export function loadInterviews(): SavedInterview[] {
  try {
    const list = JSON.parse(localStorage.getItem(INTERVIEW_SESSIONS_KEY) || "[]");
    return Array.isArray(list) ? list.filter((s) => s && typeof s.at === "number") : [];
  } catch {
    return [];
  }
}

export function saveInterview(results: InterviewResult[], subject: string) {
  const n = (r: string) => results.filter((x) => x.rating === r).length;
  const missedBy: Record<string, number> = {};
  const bySubject: Record<string, { n: number; nailed: number; partly: number }> = {};
  for (const r of results) {
    if (r.rating !== "nailed") missedBy[r.question.courseTitle] = (missedBy[r.question.courseTitle] ?? 0) + 1;
    const b = (bySubject[r.question.course] ??= { n: 0, nailed: 0, partly: 0 });
    b.n++;
    if (r.rating === "nailed") b.nailed++;
    else if (r.rating === "partly") b.partly++;
  }
  const s: SavedInterview = {
    id: String(Date.now()), at: Date.now(), subject, total: results.length, nailed: n("nailed"), partly: n("partly"), missed: n("missed"),
    avgSeconds: Math.round(results.reduce((t, r) => t + r.seconds, 0) / Math.max(1, results.length)), missedBy, bySubject,
  };
  try { localStorage.setItem(INTERVIEW_SESSIONS_KEY, JSON.stringify([s, ...loadInterviews()].slice(0, KEEP))); } catch { /* not persisted */ }
  markChanged(INTERVIEW_SESSIONS_KEY);
}

/** Subjects missed or half-answered most often across all saved sessions, worst first. */
export function weakestSubjects(list: SavedInterview[]): { subject: string; count: number }[] {
  const total: Record<string, number> = {};
  for (const s of list) for (const [k, v] of Object.entries(s.missedBy ?? {})) total[k] = (total[k] ?? 0) + v;
  return Object.entries(total).map(([subject, count]) => ({ subject, count })).sort((a, b) => b.count - a.count).slice(0, 3);
}

export interface CurrentInterview { subject: string; questions: InterviewQuestion[]; results: InterviewResult[] }
export function loadCurrentInterview(): CurrentInterview | null {
  try {
    const c = JSON.parse(sessionStorage.getItem(CURRENT_KEY) || "null");
    return c && Array.isArray(c.questions) && Array.isArray(c.results) && c.results.length < c.questions.length ? c : null;
  } catch {
    return null;
  }
}
export function saveCurrentInterview(c: CurrentInterview | null) {
  try {
    if (c && c.results.length < c.questions.length) sessionStorage.setItem(CURRENT_KEY, JSON.stringify(c));
    else sessionStorage.removeItem(CURRENT_KEY);
  } catch { /* not persisted */ }
}

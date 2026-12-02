// Placement readiness, computed only from the learner's own saved data in this browser:
// lesson completion, mock test scores and the spaced-repetition review queue.
import { ALL_COURSES } from "@/lib/data/courses/index";
import { getStoredProgress } from "@/lib/services/learnService";
import { dueItems, getAttempts, getReviewItems } from "@/lib/learn/study";
import { loadInterviews } from "@/lib/tools/interviewSessions";
import { loadSessions } from "@/lib/tools/aptitudeSessions";

export interface SubjectReadiness {
  course: string;
  title: string;
  lessons: number;
  completed: number;
  coverage: number;          // 0..1 share of lessons completed
  tests: number;
  bestTest: number | null;   // 0..1 best mock test score, null if no test taken
  recentTest: number | null; // 0..1 latest mock test score
  reviewTotal: number;
  reviewDue: number;
  /** What the practice tools say, 0..1: Mock Interview self-ratings, or pace in the Aptitude Timer. Null until there is enough. */
  practice: number | null;
  practiceNote: string; // what the practice figure is made of, for the table
  score: number;             // 0..100
  next: string;              // one concrete next step
}

// Weights: completing lessons matters most, test scores show retention, an overdue review queue drags down.
// Practice-tool results take 10% (from coverage and tests) once there is enough of them, and change nothing before.
const W_COVERAGE = 0.55, W_TEST = 0.35, W_REVIEW = 0.1;
const W_PRACTICE = 0.1;
const APTITUDE = new Set(["quantitative-aptitude", "logical-reasoning", "verbal-ability"]);
const MIN_RATED = 3; // self-rated interview answers in a subject before they count

/** Mock Interview: how much of a subject's questions were nailed (a "partly" counts half), over the last 8 sessions. */
function interviewSignal(slug: string): { score: number; n: number } | null {
  let n = 0, nailed = 0, partly = 0;
  for (const s of loadInterviews().slice(0, 8)) {
    const b = s.bySubject?.[slug];
    if (b) { n += b.n; nailed += b.nailed; partly += b.partly; }
  }
  return n >= MIN_RATED ? { score: (nailed + 0.5 * partly) / n, n } : null;
}

/** Aptitude Timer: share answered times how close the average pace is to the target, over the last 5 sections. */
function paceSignal(): { score: number; avgSec: number; targetSec: number; n: number } | null {
  const used = loadSessions().filter((s) => s.answered >= 3).slice(0, 5);
  if (used.length < 2) return null;
  let score = 0, avg = 0, target = 0;
  for (const s of used) {
    const t = (s.minutes * 60_000) / s.questions;
    score += (s.answered / s.questions) * Math.min(1, t / Math.max(1, s.avgMs));
    avg += s.avgMs / 1000;
    target += t / 1000;
  }
  return { score: score / used.length, avgSec: Math.round(avg / used.length), targetSec: Math.round(target / used.length), n: used.length };
}
export function subjectReadiness(now = Date.now()): SubjectReadiness[] {
  const store = getStoredProgress();
  return ALL_COURSES.map((c) => {
    const all = c.modules.flatMap((m) => m.lessons);
    const completed = all.filter((l) => store[l.id]?.status === "completed" || store[l.slug]?.status === "completed").length;
    const coverage = all.length ? completed / all.length : 0;

    const attempts = getAttempts(c.slug);
    const pct = attempts.map((a) => (a.total ? a.correct / a.total : 0));
    const bestTest = pct.length ? Math.max(...pct) : null;
    const recentTest = attempts.length ? pct[pct.length - 1] : null;

    const review = getReviewItems(c.slug);
    const due = dueItems(review, now).length;
    // A clear queue scores 1; a fully overdue queue scores 0. No queue yet is neutral (0.5),
    // but only once some studying has happened, so an untouched subject scores 0.
    const reviewHealth = review.length ? 1 - due / review.length : completed > 0 ? 0.5 : 0;

    // Without a test, retention is unknown: count it as half of coverage rather than zero or full marks.
    const testPart = recentTest ?? coverage * 0.5;

    const iv = APTITUDE.has(c.slug) ? null : interviewSignal(c.slug);
    const pace = APTITUDE.has(c.slug) ? paceSignal() : null;
    const practice = iv?.score ?? pace?.score ?? null;
    const practiceNote = iv ? `${Math.round(iv.score * 100)}% of ${iv.n} interview answers` : pace ? `${pace.avgSec}s per answer vs ${pace.targetSec}s target` : "";
    const wp = practice === null ? 0 : W_PRACTICE;
    const score = Math.round(100 * ((W_COVERAGE - wp / 2) * coverage + (W_TEST - wp / 2) * testPart + W_REVIEW * reviewHealth + wp * (practice ?? 0)));

    let next: string;
    if (completed === 0) next = "Start the first lesson";
    else if (coverage < 0.5) next = `Complete more lessons (${all.length - completed} left)`;
    else if (!attempts.length) next = "Take a mock test to measure retention";
    else if (iv && iv.score < 0.5) next = "Redo Mock Interview on this subject and reread what you missed";
    else if (pace && pace.score < 0.6) next = `Practise pace in the Aptitude Timer (${pace.avgSec}s vs ${pace.targetSec}s target)`;
    else if (due > 0) next = `Clear ${due} due review card${due === 1 ? "" : "s"}`;
    else if ((recentTest ?? 0) < 0.7) next = "Revise weak modules, then retake the mock test";
    else if (coverage < 1) next = `Finish the remaining ${all.length - completed} lessons`;
    else next = "Keep reviewing to stay sharp";

    return {
      course: c.slug, title: c.title, lessons: all.length, completed, coverage,
      tests: attempts.length, bestTest, recentTest, reviewTotal: review.length, reviewDue: due, practice, practiceNote, score, next,
    };
  });
}

export function overallReadiness(subjects: SubjectReadiness[], selected: string[]): number {
  const picked = subjects.filter((s) => selected.includes(s.course));
  if (!picked.length) return 0;
  // Weight by lesson count so a 78-lesson course counts more than a 4-lesson one.
  const lessons = picked.reduce((n, s) => n + s.lessons, 0);
  return Math.round(picked.reduce((n, s) => n + s.score * s.lessons, 0) / lessons);
}

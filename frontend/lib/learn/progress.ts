// Per-course progress from the lesson completion saved in this browser (learnService's progress store),
// and the courses to study next for a profile. Reads localStorage, so call it on the client only.
import { ALL_COURSES, getLesson } from "@/lib/data/courses";
import { getStoredProgress, type LearningSubject } from "@/lib/services/learnService";
import type { SkillBaseline, UserProfile } from "@/types";

export type CourseProgress = {
  slug: string;
  title: string;
  category: string;
  done: number;
  total: number;
  pct: number;
  /** a lesson is completed or partly read (opened-but-unread lessons, saved at 0%, don't count) */
  started: boolean;
  /** first lesson not yet completed, or null when the course is finished */
  next: { slug: string; title: string } | null;
};

type Lesson = (typeof ALL_COURSES)[number]["modules"][number]["lessons"][number];
type Store = ReturnType<typeof getStoredProgress>;
// A lesson's saved record under any key it has had (id, slug, legacy ids): the same set learnService reads.
// One lesson is saved under several keys, so count lessons, never store entries.
type LessonKeys = { id: string; slug: string; legacyId?: string; legacySlug?: string };
export const recordFor = (store: Store, l: LessonKeys) => [l.id, l.slug, l.legacyId, l.legacySlug].map((k) => (k ? store[k] : undefined)).find(Boolean);
export const isLessonDone = (store: Store, l: LessonKeys) => recordFor(store, l)?.status === "completed";

/** One lesson's state from its course and slug (bookmarks, prerequisite lists): done, and how much is read (0–100). */
export function lessonState(store: Store, course: string, slug: string): { done: boolean; read: number } {
  const lesson = getLesson(course, slug);
  const r = lesson ? recordFor(store, lesson) : store[slug];
  return { done: r?.status === "completed", read: r?.status === "completed" ? 100 : (r?.progress ?? 0) };
}

/** Where to continue inside a set of lessons (a course, a roadmap stage): the partly-read lesson you touched last,
 *  else the first one not finished. Your path, the roadmap, the subject page and the dashboard all use this rule. */
export function resumeIn<L extends Lesson>(store: Store, lessons: L[]): L | undefined {
  let best: L | undefined;
  let bestAt = -Infinity;
  for (const l of lessons) {
    const r = recordFor(store, l);
    const at = r?.updatedAt ? Date.parse(r.updatedAt) : NaN;
    if (r?.status === "in_progress" && r.progress > 0 && at > bestAt) [best, bestAt] = [l, at];
  }
  return best ?? lessons.find((l) => !isLessonDone(store, l));
}

/** Lessons completed at or after `sinceMs` (for daily goals). */
export function lessonsCompletedSince(sinceMs: number): number {
  const store = getStoredProgress();
  return ALL_COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons)).filter((l) => {
    const r = recordFor(store, l);
    return r?.status === "completed" && !!r.updatedAt && Date.parse(r.updatedAt) >= sinceMs;
  }).length;
}

/** The lesson read most recently and not yet finished: "pick up where you left off" on the dashboard and Learn.
 *  Reads this browser's store, which /api/sync fills from the account, so it follows you across devices. */
export function lastReadLesson() {
  const store = getStoredProgress();
  let best: { courseSlug: string; lessonSlug: string; title: string; moduleTitle: string; progress: number; at: number } | null = null;
  for (const c of ALL_COURSES) for (const m of c.modules) for (const l of m.lessons) {
    const r = recordFor(store, l);
    const at = r?.updatedAt ? Date.parse(r.updatedAt) : NaN;
    if (r?.status === "in_progress" && r.progress > 0 && at > (best?.at ?? -Infinity))
      best = { courseSlug: c.slug, lessonSlug: l.slug, title: l.title, moduleTitle: m.title, progress: r.progress, at };
  }
  return best;
}

export function courseProgress(): CourseProgress[] {
  const store = getStoredProgress();
  return ALL_COURSES.map((c) => {
    const lessons = c.modules.flatMap((m) => m.lessons);
    const rec = (l: Lesson) => recordFor(store, l);
    const isDone = (l: Lesson) => isLessonDone(store, l);
    const done = lessons.filter(isDone).length;
    const next = resumeIn(store, lessons);
    return {
      slug: c.slug,
      title: c.title,
      category: c.category,
      done,
      total: lessons.length,
      pct: lessons.length ? Math.round((100 * done) / lessons.length) : 0,
      started: done > 0 || lessons.some((l) => (rec(l)?.progress ?? 0) > 0),
      next: next ? { slug: next.slug, title: next.title } : null,
    };
  });
}

/** Lift local counts to the server's where it has more (progress made on another device or before storage was cleared). */
export function withServerCounts(courses: CourseProgress[], subjects: LearningSubject[]): CourseProgress[] {
  const bySlug = new Map(subjects.map((s) => [s.slug, s]));
  return courses.map((c) => {
    const done = Math.min(c.total, Math.max(c.done, bySlug.get(c.slug)?.completed_topics ?? 0));
    if (done === c.done) return c;
    return { ...c, done, started: true, pct: c.total ? Math.round((100 * done) / c.total) : 0 };
  });
}

// Which baseline skill each course builds.
const SKILL_COURSES: Record<keyof SkillBaseline, string[]> = {
  programming: ["programming-fundamentals", "oop"],
  dsa: ["dsa"],
  sql: ["sql", "dbms"],
  coreCS: ["os", "computer-networks", "dbms"],
  aptitude: ["quantitative-aptitude", "logical-reasoning", "verbal-ability", "pseudocode", "data-interpretation", "placement-aptitude"],
};
const SKILL_LABEL: Record<keyof SkillBaseline, string> = {
  programming: "Programming", dsa: "DSA", sql: "SQL", coreCS: "Core CS", aptitude: "Aptitude",
};
// Courses each onboarding career track leans on most.
export const TRACK_COURSES: Record<string, string[]> = {
  "Software Engineer": ["dsa", "oop", "system-design"],
  "Data Scientist": ["sql", "dsa", "data-interpretation"],
  "Data Analyst": ["sql", "data-interpretation", "dbms"],
  "Cloud & DevOps": ["os", "computer-networks", "system-design"],
  Cybersecurity: ["computer-networks", "os"],
  "Product Manager": ["data-interpretation", "system-design"],
};
const LEVEL_RANK = { Beginner: 0, Intermediate: 1, Advanced: 2 } as const;

export type Recommendation = CourseProgress & { reason: string };

/**
 * Unfinished courses ordered by need: the weakest self-rated skill first, courses the career track
 * leans on pulled ahead, catalog order breaking ties.
 * ponytail: fixed weights from the onboarding baseline; swap for quiz scores if a placement test lands.
 */
export function recommendCourses(profile: Pick<UserProfile, "skillBaseline" | "careerTracks">, courses: CourseProgress[]): Recommendation[] {
  const track = profile.careerTracks?.[0] ?? "";
  const trackSet = new Set(TRACK_COURSES[track] ?? []);
  return courses
    .map((c, order) => {
      const skills = (Object.keys(SKILL_COURSES) as (keyof SkillBaseline)[]).filter((k) => SKILL_COURSES[k].includes(c.slug));
      const weakest = skills.sort((a, b) => LEVEL_RANK[profile.skillBaseline?.[a] ?? "Beginner"] - LEVEL_RANK[profile.skillBaseline?.[b] ?? "Beginner"])[0];
      const level = weakest ? profile.skillBaseline?.[weakest] ?? "Beginner" : undefined;
      const onTrack = trackSet.has(c.slug);
      const score = (level ? LEVEL_RANK[level] : 2) - (onTrack ? 1.5 : 0);
      const reason = [level && `${SKILL_LABEL[weakest!]}: ${level}`, onTrack && `key for ${track}`].filter(Boolean).join(" · ") || "Rounds out your prep";
      return { ...c, reason, score, order };
    })
    .filter((c) => c.total > 0 && c.pct < 100)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map(({ score: _s, order: _o, ...r }) => r);
}


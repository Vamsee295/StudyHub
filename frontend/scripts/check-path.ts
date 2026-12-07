// Run: npx tsx scripts/check-path.ts
// "Your path" and onboarding order courses by need: weakest skill first, track courses ahead, finished ones out.
// Daily goals count lessons, not store entries (one lesson is saved under its id and its slug).
const now = new Date().toISOString();
const store = {
  "what-is-a-dbms": { status: "completed", progress: 100, updatedAt: now },
  "dbms-what-is-a-dbms": { status: "completed", progress: 100, updatedAt: now },
  // "where you left off": the most recent partly-read lesson; opened-but-unread (0%) ones don't count
  "space-complexity": { status: "in_progress", progress: 22, updatedAt: "2026-12-01T10:00:00Z" },
  "problem-solving-framework": { status: "in_progress", progress: 99, updatedAt: "2026-12-01T11:00:00Z" },
  "round-robin-and-priority": { status: "in_progress", progress: 0, updatedAt: "2026-12-02T09:00:00Z" },
};
Object.assign(globalThis, { window: globalThis, localStorage: { getItem: () => JSON.stringify(store), setItem() {} } });

import { BLANK_USER_PROFILE, profileCompletion } from "../lib/services/onboardingService";
import { courseProgress, lastReadLesson, lessonsCompletedSince, recommendCourses, type CourseProgress } from "../lib/learn/progress";

const mk = (slug: string, pct = 0): CourseProgress => ({ slug, title: slug, category: "", done: 0, total: 10, pct, started: false, next: null });
const recs = recommendCourses(
  { careerTracks: ["Data Analyst"], skillBaseline: { programming: "Advanced", dsa: "Advanced", sql: "Beginner", coreCS: "Advanced", aptitude: "Intermediate" } },
  [mk("programming-fundamentals"), mk("dsa"), mk("sql"), mk("quantitative-aptitude"), mk("data-interpretation", 100), mk("system-design")],
).map((r) => r.slug);

const fail = (m: string) => { console.error("FAIL:", m, recs); process.exit(1); };
if (recs[0] !== "sql") fail("weakest skill (SQL: Beginner) should come first");
if (recs.includes("data-interpretation")) fail("finished course should drop out");
if (recs.indexOf("quantitative-aptitude") > recs.indexOf("dsa")) fail("Intermediate aptitude should beat Advanced DSA");
const today = lessonsCompletedSince(new Date().setHours(0, 0, 0, 0));
if (today !== 1) fail(`one lesson completed today should count once, got ${today}`);
const last = lastReadLesson();
if (last?.courseSlug !== "dsa" || last.lessonSlug !== "problem-solving-framework") fail(`last read should be dsa/problem-solving-framework, got ${last?.courseSlug}/${last?.lessonSlug}`);

// one "continue" rule everywhere: inside DSA, the partly-read lesson touched last beats the first unfinished one
const dsaNext = courseProgress().find((c) => c.slug === "dsa")?.next?.slug;
if (dsaNext !== "problem-solving-framework") fail(`DSA should continue at problem-solving-framework, got ${dsaNext}`);

// "Profile complete" is measured from the fields: one empty field out of 13 is not 100%
const full = { ...BLANK_USER_PROFILE, identity: { ...BLANK_USER_PROFILE.identity, fullName: "A", email: "a@b.c", college: "X" }, targets: { objectives: ["Campus Placements"], companies: ["Google"] } };
if (profileCompletion(full) !== 100) fail(`filled profile should be 100%, got ${profileCompletion(full)}`);
const gap = profileCompletion({ ...full, identity: { ...full.identity, currentSemester: "" } });
if (gap !== 92) fail(`one empty field should give 92%, got ${gap}`);
console.log("ok", recs.join(" > "));

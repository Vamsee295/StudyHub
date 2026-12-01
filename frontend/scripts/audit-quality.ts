// Question-bank quality audit: how much of each lesson is the same question with different numbers, how much is
// short recall, and what the difficulty mix is. Not a correctness check (see check-practice.ts).
// Usage: npx tsx scripts/audit-quality.ts [course] [--md docs/QUESTION_AUDIT.md]
import { writeFileSync } from "node:fs";
import { practiceFor, PRACTICE_COURSES } from "../lib/aptitude/practice/index";
import { getCourseBySlug } from "../lib/data/courses/index";

const args = process.argv.slice(2);
const mdAt = args.includes("--md") ? args[args.indexOf("--md") + 1] : null;
const only = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--md");

/** The question with its numbers, quoted values and identifiers masked: two questions with the same shape collide. */
const shape = (q: { q: string; code?: string }) =>
  (q.q + " " + (q.code ?? ""))
    .replace(/-?\d+(\.\d+)?/g, "#")
    .replace(/"[^"]*"|'[^']*'/g, "S")
    .replace(/\b[a-z]\w*\(/g, "f(")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

interface LessonRow {
  key: string;
  n: number;
  templated: number; // questions sharing their shape with at least two others in the lesson
  biggestCluster: number;
  recall: number; // short, no numbers, no code: a definition to remember, not a problem to work
  work: number; // needs working: code, a computation, or a multi-line setup
  easy: number;
  medium: number;
  hard: number;
  recycledAnswers: number; // correct-answer text used by another question in the lesson
}
const rows: LessonRow[] = [];
for (const course of PRACTICE_COURSES) {
  if (only && course !== only) continue;
  const c = getCourseBySlug(course)!;
  for (const m of c.modules) for (const l of m.lessons) {
    const set = practiceFor(course, l.slug);
    if (!set.length) continue;
    const groups = new Map<string, number>();
    for (const q of set) groups.set(shape(q), (groups.get(shape(q)) ?? 0) + 1);
    const correctText = new Map<string, number>();
    for (const q of set) correctText.set(q.options[q.answer], (correctText.get(q.options[q.answer]) ?? 0) + 1);
    const hasWork = (q: (typeof set)[number]) => !!q.code || !!q.data || /\d/.test(q.q) || q.q.length > 140;
    rows.push({
      key: `${course}/${l.slug}`,
      n: set.length,
      templated: set.filter((q) => (groups.get(shape(q)) ?? 0) >= 3).length,
      biggestCluster: Math.max(...groups.values()),
      recall: set.filter((q) => !q.code && !q.data && !/\d/.test(q.q) && q.q.length < 100).length,
      work: set.filter(hasWork).length,
      easy: set.filter((q) => q.level === "Easy").length,
      medium: set.filter((q) => q.level === "Medium").length,
      hard: set.filter((q) => q.level === "Hard").length,
      recycledAnswers: set.filter((q) => (correctText.get(q.options[q.answer]) ?? 0) > 1 && q.options[q.answer].length < 25).length,
    });
  }
}

const byCourse = new Map<string, LessonRow[]>();
for (const r of rows) byCourse.set(r.key.split("/")[0], [...(byCourse.get(r.key.split("/")[0]) ?? []), r]);
const sum = (rs: LessonRow[], f: (r: LessonRow) => number) => rs.reduce((a, r) => a + f(r), 0);
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "-");

const lines: string[] = [];
const out = (s = "") => (console.log(s), lines.push(s));
out("# Question bank quality audit\n");
out("| Course | Lessons | Questions | Templated (same shape ×3+) | Short recall | Needs working | Easy / Medium / Hard |");
out("|---|---:|---:|---:|---:|---:|---|");
for (const [course, rs] of byCourse) {
  const n = sum(rs, (r) => r.n);
  out(`| ${course} | ${rs.length} | ${n} | ${pct(sum(rs, (r) => r.templated), n)} | ${pct(sum(rs, (r) => r.recall), n)} | ${pct(sum(rs, (r) => r.work), n)} | ${pct(sum(rs, (r) => r.easy), n)} / ${pct(sum(rs, (r) => r.medium), n)} / ${pct(sum(rs, (r) => r.hard), n)} |`);
}
const total = sum(rows, (r) => r.n);
out(`| **All** | ${rows.length} | ${total} | ${pct(sum(rows, (r) => r.templated), total)} | ${pct(sum(rows, (r) => r.recall), total)} | ${pct(sum(rows, (r) => r.work), total)} | ${pct(sum(rows, (r) => r.easy), total)} / ${pct(sum(rows, (r) => r.medium), total)} / ${pct(sum(rows, (r) => r.hard), total)} |`);

out("\n## Most templated lessons (the push/pop/peek problem)\n");
out("| Lesson | Questions | Templated | Largest same-shape cluster |");
out("|---|---:|---:|---:|");
for (const r of [...rows].sort((a, b) => b.templated / b.n - a.templated / a.n || b.templated - a.templated).slice(0, 40))
  out(`| ${r.key} | ${r.n} | ${pct(r.templated, r.n)} | ${r.biggestCluster} |`);

out("\n## Lessons that are mostly short recall\n");
out("| Lesson | Questions | Short recall |");
out("|---|---:|---:|");
for (const r of [...rows].sort((a, b) => b.recall / b.n - a.recall / a.n).slice(0, 25)) out(`| ${r.key} | ${r.n} | ${pct(r.recall, r.n)} |`);

if (mdAt) writeFileSync(mdAt, lines.join("\n") + "\n");

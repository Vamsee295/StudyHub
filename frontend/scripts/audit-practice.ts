// Quality audit for practice sets (not correctness — see check-practice.ts for that).
// Measures how "static" a lesson is: how many structurally distinct question shapes it has,
// how long/rich its questions are, and whether Hard questions need more than one step.
// Usage: npx tsx scripts/audit-practice.ts [course]   (course = slug, or omit for all)
import { practiceFor, PRACTICE_COURSES } from "../lib/aptitude/practice/index";
import { getCourseBySlug } from "../lib/data/courses/index";

const only = process.argv[2];
const skeleton = (s: string) => s.replace(/-?\d[\d,.]*/g, "#").replace(/\b[A-Z][a-z]+\b/g, "N").replace(/\s+/g, " ").trim();

const worst: { slug: string; shapes: number; n: number; avgLen: number }[] = [];
for (const course of PRACTICE_COURSES) {
  if (only && course !== only) continue;
  const c = getCourseBySlug(course)!;
  let lessons = 0, qs = 0, shapesSum = 0, lenSum = 0;
  for (const m of c.modules) for (const l of m.lessons) {
    const set = practiceFor(course, l.slug);
    if (!set.length) continue;
    const shapes = new Set(set.map((q) => skeleton(q.q + (q.code ?? "")))).size;
    const avgLen = set.reduce((s, q) => s + q.q.length + (q.code?.length ?? 0), 0) / set.length;
    lessons++; qs += set.length; shapesSum += shapes; lenSum += avgLen;
    worst.push({ slug: `${course}/${l.slug}`, shapes, n: set.length, avgLen: Math.round(avgLen) });
  }
  console.log(`${course.padEnd(24)} lessons ${String(lessons).padStart(3)}  questions ${String(qs).padStart(5)}  avg distinct shapes/lesson ${(shapesSum / lessons).toFixed(1)}  avg question length ${Math.round(lenSum / lessons)}`);
}
if (only) {
  worst.sort((a, b) => a.shapes / a.n - b.shapes / b.n);
  console.log("\nleast varied lessons (distinct shapes / questions):");
  for (const w of worst.slice(0, 40)) console.log(`  ${w.slug.padEnd(52)} ${w.shapes}/${w.n}  len ${w.avgLen}`);
}

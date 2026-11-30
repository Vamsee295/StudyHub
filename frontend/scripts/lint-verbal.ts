// Content lint for the hand-authored (non-generated) banks: things a proof cannot check but a reader would notice.
//   - explanations that point at an option position ("the first one…") — options are shuffled, so these are wrong
//   - the correct option is much longer than the others (an easy giveaway)
//   - duplicate questions, near-duplicate options, option text copied from the question
// Usage: npx tsx scripts/lint-verbal.ts [course]   (default: verbal-ability)
import { practiceFor } from "../lib/aptitude/practice/index";
import { getCourseBySlug } from "../lib/data/courses/index";

const course = process.argv[2] ?? "verbal-ability";
const c = getCourseBySlug(course)!;
const positional = /\b(only|just)? ?the (first|second|third|fourth|last) (one|option|choice|answer|statement)\b|\boption [A-D]\b|\b(first|second|third|fourth) option\b|^Only the (first|second|third|fourth)\b/i;
const norm = (s: string) => s.toLowerCase().replace(/[.,;:!?'"]+/g, "").replace(/\s+/g, " ").trim();
let total = 0, problems = 0, giveaways = 0;
const perLesson: Record<string, number> = {};
for (const m of c.modules) for (const l of m.lessons) {
  const set = practiceFor(course, l.slug);
  const seen = new Set<string>();
  let lessonGive = 0;
  for (const q of set) {
    total++;
    const where = `${l.slug}: ${q.q.slice(0, 70).replace(/\n/g, " ")}`;
    const bad = (m: string) => { problems++; console.log(`${m} :: ${where}`); };
    if (positional.test(q.explanation)) bad(`POSITIONAL EXPLANATION "${q.explanation.slice(0, 80)}"`);
    const key = norm(q.q) + "|" + [...q.options].map(norm).sort().join("|");
    if (seen.has(key)) bad("DUPLICATE QUESTION"); seen.add(key);
    const opts = q.options.map(norm);
    if (new Set(opts).size < 4) bad("OPTIONS EQUAL IGNORING CASE/PUNCTUATION");
    const ans = q.options[q.answer], others = q.options.filter((_, i) => i !== q.answer);
    const avg = others.reduce((s, o) => s + o.length, 0) / others.length;
    if (ans.length > 25 && ans.length > avg * 1.8 && others.every((o) => o.length < ans.length)) { giveaways++; lessonGive++; }
  }
  perLesson[l.slug] = lessonGive;
}
console.log(`\n${total} questions checked in ${course}; ${problems} problems; ${giveaways} where the correct option is far longer than every other option`);
const worst = Object.entries(perLesson).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
if (worst.length) console.log("longest-answer giveaways by lesson:", worst.map(([k, n]) => `${k} ${n}`).join(", "));
if (problems) process.exitCode = 1;

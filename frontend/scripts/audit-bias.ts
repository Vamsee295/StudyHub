// How predictable are answers from surface features alone? Reports, per course, how often simply picking the LONGEST option is right
// (an unbiased 4-option bank scores ~25%) and how often the correct option is the longest by a wide margin.
// Usage: npx tsx scripts/audit-bias.ts [course ...]   (default: every practice course)
import { practiceFor, PRACTICE_COURSES } from "../lib/aptitude/practice/index";
import { getCourseBySlug } from "../lib/data/courses/index";

const courses = process.argv.length > 2 ? process.argv.slice(2) : [...PRACTICE_COURSES];
const worstRows: { key: string; rate: number; n: number }[] = [];
for (const course of courses) {
  const c = getCourseBySlug(course)!;
  let n = 0, longest = 0, wide = 0;
  for (const m of c.modules) for (const l of m.lessons) {
    const set = practiceFor(course, l.slug);
    let ln = 0;
    for (const q of set) {
      n++;
      const lens = q.options.map((o) => o.length), ans = lens[q.answer], max = Math.max(...lens);
      const second = Math.max(...lens.filter((_, i) => i !== q.answer));
      if (ans === max && lens.filter((x) => x === max).length === 1) { longest++; ln++; if (ans >= second * 1.4 && ans > 20) wide++; }
    }
    if (set.length) worstRows.push({ key: `${course}/${l.slug}`, rate: ln / set.length, n: set.length });
  }
  console.log(`${course.padEnd(26)} questions ${String(n).padStart(5)}   correct = longest option: ${((100 * longest) / n).toFixed(0)}%   by a wide margin (≥1.4×): ${((100 * wide) / n).toFixed(0)}%`);
}
if (process.argv.includes("--worst")) for (const r of worstRows.sort((a, b) => b.rate - a.rate).slice(0, 15)) console.log(`  ${r.key.padEnd(60)} ${(100 * r.rate).toFixed(0)}% of ${r.n}`);

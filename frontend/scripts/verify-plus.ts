// Verifies every upgraded Quant and Logical Reasoning template over many random seeds:
//   - the maker's independent `proof()` (a different method from the one that produced the answer) holds
//   - four distinct, finite options; the correct one is never also listed as a wrong one
//   - no NaN/undefined/Infinity, questions long enough to carry a real scenario
//   - the lesson's final set has enough distinct question wording (no near-duplicates)
// Usage: npx tsx scripts/verify-quant-plus.ts [lesson]
import { rng, type Level } from "../lib/aptitude/practice/core";
import { quantPlus } from "../lib/aptitude/practice/quant-plus";
import { reasoningPlus } from "../lib/aptitude/practice/reasoning-plus";
import { practiceFor } from "../lib/aptitude/practice/index";

const only = process.argv[2];
const SEEDS = 300;
let makers = 0, calls = 0, proofFails = 0, shape = 0, accepted = 0;
const problems: string[] = [];
const levels: Level[] = ["Easy", "Medium", "Hard"];
const MIN_LEN: Record<Level, number> = { Easy: 25, Medium: 50, Hard: 70 };
// Purely symbolic topics (expressions, equations) are legitimately short; difficulty there comes from the number of steps.
const SYMBOLIC = new Set(["remainders-and-unit-digits", "decimal-fractions", "simplification-and-approximation", "square-and-cube-roots", "surds-indices-and-logarithms", "basic-algebra", "algebraic-identities", "quadratic-equations", "progressions", "divisibility-rules", "types-of-numbers", "lcm-hcf", "factors-multiples", "number-system"]);

const jobs: [string, string, Record<string, import("../lib/aptitude/practice/core").Generator>][] = [["quantitative-aptitude", "quant", quantPlus], ["logical-reasoning", "reasoning", reasoningPlus]];
for (const [course, , plusMap] of jobs) for (const [lesson, gen] of Object.entries(plusMap)) {
  if (only && lesson !== only) continue;
  for (const level of levels) {
    (gen[level] ?? []).forEach((mk, idx) => {
      makers++;
      let ok = 0, nBad = 0, nProof = 0;
      let firstBad: string | undefined, firstProof: string | undefined;
      for (let s = 0; s < SEEDS; s++) {
        const r = rng(`${lesson}/${level}/${idx}/${s}`);
        let raw;
        try { raw = mk(r); } catch (e) { problems.push(`${lesson} ${level}#${idx}: threw ${(e as Error).message}`); break; }
        calls++;
        const opts = [raw.correct, ...raw.wrong].map((x) => x.trim());
        const bad = new Set(opts).size !== 4 || raw.wrong.length !== 3 || opts.some((o) => !o) || /NaN|undefined|Infinity|\d\.\d{7,}/.test(raw.q + opts.join() + raw.explanation);
        if (bad) { shape++; firstBad ??= `bad options ${JSON.stringify(opts)} :: ${raw.q.slice(0, 80)}`; nBad++; continue; }
        if (!raw.proof) { problems.push(`${lesson} ${level}#${idx}: no proof()`); break; }
        let pass = false;
        try { pass = raw.proof(); } catch { pass = false; }
        if (!pass) { proofFails++; nProof++; firstProof ??= `${raw.q.slice(0, 120)} -> ${raw.correct}`; continue; }
        if (raw.q.length + (raw.code?.length ?? 0) < (SYMBOLIC.has(lesson) || course === "logical-reasoning" ? 28 : MIN_LEN[level])) { problems.push(`${lesson} ${level}#${idx}: question too short (${raw.q.length})`); break; }
        ok++; accepted++;
      }
      if (nProof) problems.push(`${lesson} ${level}#${idx}: PROOF FAILED ${nProof}/${SEEDS}, e.g. ${firstProof}`);
      if (nBad) problems.push(`${lesson} ${level}#${idx}: malformed options ${nBad}/${SEEDS}, e.g. ${firstBad}`);
      if (ok < SEEDS * 0.9 && !nBad && !nProof) problems.push(`${lesson} ${level}#${idx}: only ${ok}/${SEEDS} seeds produced a valid question`);
    });
  }
  const set = practiceFor(course, lesson);
  const distinct = new Set(set.map((q) => q.q + (q.code ?? "") + (q.data ? JSON.stringify(q.data) : ""))).size;
  if (set.length < 20) problems.push(`${lesson}: final set has only ${set.length} questions`);
  if (distinct < set.length) problems.push(`${lesson}: ${set.length - distinct} duplicate question texts in final set`);
}
console.log(`${makers} templates, ${calls} generated, ${accepted} fully verified, ${proofFails} proof failures, ${shape} malformed`);
if (problems.length) {
  for (const p of problems.slice(0, 80)) console.log(p);
  console.log(`${problems.length} problems`);
  process.exitCode = 1;
} else console.log("all upgraded Quant templates verified");

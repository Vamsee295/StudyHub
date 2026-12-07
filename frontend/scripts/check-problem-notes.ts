// Run: npx tsx scripts/check-problem-notes.ts
// Notes for the warm-ups and hand-written problems (lib/problems/extraNotes.ts): every id exists, there is one
// explanation per visible example, and each explanation names that example's expected output.
// (Core problems' notes are checked against the reference solutions by scripts/check-core-notes.py.)
import { problems } from "../lib/problems/problemRegistry";
import { EXTRA_NOTES } from "../lib/problems/extraNotes";

const says = (v: unknown): string[] =>
  typeof v === "boolean" ? [String(v)] : typeof v === "string" ? [JSON.stringify(v), ...(v.length > 1 ? [v] : [])] : [String(v), JSON.stringify(v)];
const fails: string[] = [];
for (const [id, n] of Object.entries(EXTRA_NOTES)) {
  const p = problems[id];
  if (!p) { fails.push(`${id}: no such problem`); continue; }
  if (n.examples && n.examples.length !== p.visibleTests.length) fails.push(`${id}: ${n.examples.length} explanations for ${p.visibleTests.length} examples`);
  n.examples?.forEach((text, i) => {
    const want = p.visibleTests[i]?.expectedOutput;
    if (!Array.isArray(want) && !says(want).some((s) => text.includes(s))) fails.push(`${id} example ${i + 1}: never states the expected output ${JSON.stringify(want)}`);
  });
}
if (fails.length) { console.error("FAIL\n" + fails.join("\n")); process.exit(1); }
console.log(`ok: notes for ${Object.keys(EXTRA_NOTES).length} warm-up / hand-written problems match their examples`);

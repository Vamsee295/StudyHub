// Verifies every curated question set: answers are recomputed (reference solvers, brute force, or the real Java
// and Python runtimes), and the set is checked for the quality rules (distinct options, difficulty mix, variety,
// no repeated shapes, no giveaway length, explanations that teach).
// Usage: npx tsx scripts/verify-curated.ts [course/lesson]
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CURATED } from "../lib/aptitude/practice/curated/index";
import { curatedSet } from "../lib/aptitude/practice/curated/types";

const only = process.argv[2];
let failures = 0;
const fail = (key: string, i: number | null, msg: string) => {
  failures++;
  console.log(`FAIL  ${key}${i === null ? "" : ` Q${i + 1}`}: ${msg}`);
};

function run(lang: "java" | "python", program: string): string {
  const dir = mkdtempSync(join(tmpdir(), "cq-"));
  try {
    if (lang === "java") {
      writeFileSync(join(dir, "Main.java"), program);
      return execFileSync("java", [join(dir, "Main.java")], { encoding: "utf8", timeout: 30000, stdio: ["ignore", "pipe", "pipe"] }).trim().replace(/\r/g, "");
    }
    writeFileSync(join(dir, "main.py"), program);
    return execFileSync("python", [join(dir, "main.py")], { encoding: "utf8", timeout: 30000 }).trim().replace(/\r/g, "");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const shape = (s: string) => s.replace(/-?\d+(\.\d+)?/g, "#").replace(/\s+/g, " ").toLowerCase();
let total = 0, proven = 0, executed = 0, judged = 0;

for (const [key, items] of Object.entries(CURATED)) {
  if (only && only !== key) continue;
  total += items.length;

  items.forEach((it, i) => {
    const opts = [it.correct, ...it.wrong];
    if (new Set(opts.map((o) => o.trim().toLowerCase())).size !== 4) fail(key, i, "options are not four distinct values");
    if (opts.some((o) => !o.trim())) fail(key, i, "empty option");
    if (it.explanation.length < 80) fail(key, i, "explanation is too short to teach anything");
    if (it.objective.length < 20) fail(key, i, "learning objective missing or vague");
    if (/[.,;]\s*(which|since|so that)\b/i.test(it.wrong.join(" ")) && !/[.,;]\s*(which|since|so that)\b/i.test(it.correct)) fail(key, i, "wrong options carry explanatory tails the answer lacks");
    if (it.proof) {
      let ok = false;
      try { ok = it.proof(); } catch (e) { ok = false; console.log(`   proof threw: ${(e as Error).message}`); }
      if (ok) proven++;
      else fail(key, i, "proof does not confirm the stated answer");
    }
    if (it.run) {
      try {
        const out = run(it.run.lang, it.run.program);
        if (out === it.run.expect) executed++;
        else fail(key, i, `${it.run.lang} printed ${JSON.stringify(out)}, expected ${JSON.stringify(it.run.expect)}`);
      } catch (e) {
        fail(key, i, `${it.run.lang} program failed: ${String((e as Error).message).split("\n")[0]}`);
      }
      if (it.code && !it.run.program.includes(it.code.split("\n")[0].trim())) fail(key, i, "displayed code is not in the program that was run");
    }
    if (!it.proof && !it.run) judged++;
  });

  // ---- set-level quality rules --------------------------------------------------------------------------
  const lv = (l: string) => items.filter((x) => x.level === l).length;
  if (items.length < 12) fail(key, null, `only ${items.length} questions (target 12)`);
  if (lv("Easy") < items.length * 0.2 || lv("Medium") < items.length * 0.35 || lv("Hard") < items.length * 0.2) fail(key, null, `difficulty mix ${lv("Easy")}/${lv("Medium")}/${lv("Hard")} is off the 25/50/25 target`);
  if (new Set(items.map((x) => x.type)).size < 4) fail(key, null, "fewer than 4 question types");
  const subs = items.map((x) => x.subtopic);
  if (new Set(subs).size < items.length * 0.75) fail(key, null, "too many questions share a subtopic");
  const shapes = new Map<string, number>();
  for (const x of items) shapes.set(shape(x.q + (x.code ?? "")), (shapes.get(shape(x.q + (x.code ?? ""))) ?? 0) + 1);
  if (Math.max(...shapes.values()) > 2) fail(key, null, "three or more questions share the same wording once numbers are masked");
  const longest = items.filter((x) => x.correct.length > Math.max(...x.wrong.map((w) => w.length)) && x.correct.length >= 25).length;
  if (longest > items.length * 0.4) fail(key, null, `correct option is the longest in ${longest}/${items.length} questions (guessable)`);
  const rendered = curatedSet(key, items);
  const pos = [0, 1, 2, 3].map((p) => rendered.filter((q) => q.answer === p).length);
  if (Math.max(...pos) > items.length * 0.4) fail(key, null, `answer positions are lopsided: ${pos.join("/")}`);
  console.log(`${key.padEnd(40)} ${items.length} questions  ${lv("Easy")}/${lv("Medium")}/${lv("Hard")}  types ${new Set(items.map((x) => x.type)).size}  answer positions ${pos.join("/")}`);
}

console.log(`\n${total} questions: ${proven} proven by independent computation, ${executed} executed on the real runtime, ${judged} conceptual (reviewed by reading, no machine proof)`);
console.log(failures ? `${failures} problem(s)` : "curated checks passed");
process.exit(failures ? 1 : 0);

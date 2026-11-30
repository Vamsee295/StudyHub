// Upgraded Logical Reasoning templates, part D: coding-decoding and inequalities.
import { type Generator, type Rng } from "./core";
import { mcq } from "./quant-kit";

const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const pos = (c: string) => A.indexOf(c);
const at = (n: number) => A[((n % 26) + 26) % 26];
const WORDS = ["CAT", "DOG", "RAIN", "TRAIN", "PAINT", "STAR", "TEAR", "EARN", "TIRE", "RATE", "DARE", "PEAR", "SEAT", "NEAT", "TEA", "EAT", "ART", "DIET", "EDIT", "TIDE", "SAID", "DRAIN", "GRAIN", "STAIN", "SPOT", "POST", "STOP", "SNAP", "PAST", "TRIP", "SPIN", "PINT", "POINT", "TOAST", "GREAT", "GRANT", "ANGRY", "NIGHT", "LIGHT", "SIGHT", "MIGHT", "FIGHT"];
const distinct = (w: string) => new Set(w.split("")).size === w.length;

function substitutionCipher(r: Rng) {
  for (let g = 0; g < 4000; g++) {
    const w1 = r.pick(WORDS), w2 = r.pick(WORDS);
    if (w1 === w2) continue;
    const known = new Set([...w1, ...w2]);
    const targets = WORDS.filter((w) => w !== w1 && w !== w2 && [...w].every((c) => known.has(c)) && w.length >= 3);
    if (!targets.length || !distinct(w1) && !distinct(w2)) continue;
    const target = r.pick(targets);
    // random one-to-one letter substitution with no letter mapped to itself
    let perm: string[] = [];
    for (let t = 0; t < 100; t++) { perm = r.shuffle(A.split("")); if (perm.every((c, i) => c !== A[i])) break; }
    const enc = (w: string) => w.split("").map((c) => perm[pos(c)]).join("");
    return { w1, w2, target, enc, c1: enc(w1), c2: enc(w2), perm };
  }
  throw new Error("no cipher");
}

// ───────── inequalities ─────────
type Op = ">" | "<" | "≥" | "≤" | "=";
const OPS: Op[] = [">", "<", "≥", "≤", "="];
const test = (a: number, op: Op, b: number) => (op === ">" ? a > b : op === "<" ? a < b : op === "≥" ? a >= b : op === "≤" ? a <= b : a === b);
const flip = (op: Op): Op => (op === ">" ? "<" : op === "<" ? ">" : op === "≥" ? "≤" : op === "≤" ? "≥" : "=");

/** Exhaustive check: try every assignment of values 0..5 to the variables. */
function followsByValues(n: number, ops: Op[], i: number, op: Op, j: number): boolean {
  const vals = new Array<number>(n).fill(0); let any = false;
  const total = 6 ** n;
  for (let code = 0; code < total; code++) {
    let c = code; for (let k = 0; k < n; k++) { vals[k] = c % 6; c = Math.floor(c / 6); }
    let ok = true; for (let k = 0; k < n - 1 && ok; k++) ok = test(vals[k], ops[k], vals[k + 1]);
    if (!ok) continue;
    any = true;
    if (!test(vals[i], op, vals[j])) return false;
  }
  return any;
}
/** Second check: follow the chain between the two variables and combine the relations along the way. */
function followsByChain(ops: Op[], i: number, op: Op, j: number): boolean {
  if (i === j) return false;
  const lo = Math.min(i, j), hi = Math.max(i, j);
  // relation of variable lo to variable hi through the chain: "up"/"down" strength
  let dir: "ge" | "le" | "eq" | "none" = "eq", strict = false;
  for (let k = lo; k < hi; k++) {
    const o = ops[k];
    const step: "ge" | "le" | "eq" = o === ">" || o === "≥" ? "ge" : o === "<" || o === "≤" ? "le" : "eq";
    if (o === ">" || o === "<") strict = true;
    if (dir === "eq") dir = step; else if (step !== "eq" && step !== dir) { dir = "none"; break; }
  }
  if (dir === "none") return false;
  // relation of lo to hi is one of: ge (≥ or >), le, eq. Express the asked relation as [var lo] ? [var hi]
  const asked: Op = i < j ? op : flip(op);
  if (dir === "eq") return asked === "=" || asked === "≥" || asked === "≤";
  if (dir === "ge") return asked === "≥" || (asked === ">" && strict);
  return asked === "≤" || (asked === "<" && strict);
}

export const reasoningPlusD: Record<string, Generator> = {
  "coding-decoding": {
    Medium: [
      (r) => {
        const c = substitutionCipher(r);
        const ans = c.enc(c.target);
        const swap = (w: string) => { const a = w.split(""); [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]]; return a.join(""); };
        return mcq(r, {
          q: `In a certain code language, ${c.w1} is written as ${c.c1} and ${c.w2} is written as ${c.c2}. How is ${c.target} written in that code?`,
          ans, bad: [swap(ans), ans.split("").reverse().join(""), c.target.split("").map((x) => at(pos(x) + 1)).join(""), ans.slice(1) + ans[0], ans.split("").map((x, i) => (i === 1 ? at(pos(x) + 1) : x)).join("")],
          why: `Match the letters of ${c.w1} with ${c.c1} and ${c.w2} with ${c.c2} to learn the code letter by letter (${[...new Set([...c.w1, ...c.w2])].filter((x) => c.target.includes(x)).map((x) => `${x}→${c.perm[pos(x)]}`).join(", ")}). Then ${c.target} becomes ${ans}.`,
          trap: `every letter has one fixed code letter; build the table from both examples before coding the new word.`,
          proof: () => {
            const inv = new Map<string, string>(); let consistent = true;
            for (const [w, e] of [[c.w1, c.c1], [c.w2, c.c2]] as const) w.split("").forEach((x, i) => { if (inv.has(x) && inv.get(x) !== e[i]) consistent = false; inv.set(x, e[i]); });
            return consistent && c.target.split("").map((x) => inv.get(x)).join("") === ans && ans.split("").every((x, i) => pos(x) === pos(c.perm[pos(c.target[i])]));
          },
        });
      },
      (r) => {
        const w = r.pick(WORDS), sum = w.split("").reduce((s, x) => s + pos(x) + 1, 0);
        const w2 = r.pick(WORDS.filter((x) => x !== w));
        const sum2 = w2.split("").reduce((s, x) => s + pos(x) + 1, 0);
        return mcq(r, {
          q: `If A = 1, B = 2, C = 3, … Z = 26, and the value of a word is the sum of its letters, what is the value of ${w} minus the value of ${w2}? (A negative answer means ${w2} is worth more.)`,
          ans: sum - sum2, bad: [sum + sum2, sum2 - sum, w.length - w2.length, sum - sum2 + 2], f: (x) => `${x}`,
          why: `${w} = ${w.split("").map((x) => pos(x) + 1).join(" + ")} = ${sum}; ${w2} = ${w2.split("").map((x) => pos(x) + 1).join(" + ")} = ${sum2}. Difference = ${sum - sum2}.`,
          trap: `use each letter's position in the alphabet, and subtract in the order asked.`,
          proof: () => { let a = 0, b = 0; for (const x of w) a += x.charCodeAt(0) - 64; for (const x of w2) b += x.charCodeAt(0) - 64; return a - b === sum - sum2; },
        });
      },
    ],
    Hard: [
      (r) => {
        const pattern = r.pick([[1, 2, 3], [2, -1], [1, -1, 2], [3, 1], [-1, 2, 1]]);
        const ex = r.pick(WORDS.filter((x) => x.length >= 4)), tgt = r.pick(WORDS.filter((x) => x !== ex && x.length >= 4));
        const encode = (w: string, start = 0) => w.split("").map((x, i) => at(pos(x) + pattern[(i + start) % pattern.length])).join("");
        const ans = encode(tgt);
        return mcq(r, {
          q: `In a code, ${ex} is written as ${encode(ex)}. Following the same rule, how is ${tgt} written?`,
          ans, bad: [encode(tgt, 1), tgt.split("").map((x) => at(pos(x) + pattern[0])).join(""), tgt.split("").map((x, i) => at(pos(x) + pattern[(i + 1) % pattern.length])).join(""), tgt.split("").map((x, i) => at(pos(x) - pattern[i % pattern.length])).join("")],
          why: `Compare each letter of ${ex} with its code: the shifts are ${pattern.join(", ")} (repeating), so the position of each letter decides how far it moves. Applying the same shifts to ${tgt} gives ${ans}.`,
          trap: `the shift changes from letter to letter in a repeating pattern, and it starts again from the first letter of each word.`,
          proof: () => { const dec = (w: string, c: string) => c.split("").map((x, i) => at(pos(x) - pattern[i % pattern.length])).join("") === w; return dec(ex, encode(ex)) && dec(tgt, ans) && ans.split("").every((x, i) => (pos(x) - pos(tgt[i]) + 26) % 26 === (pattern[i % pattern.length] + 26) % 26); },
        });
      },
      (r) => {
        const ex = r.pick(WORDS.filter((x) => x.length >= 4)), tgt = r.pick(WORDS.filter((x) => x !== ex && x.length >= 4)), mode = r.pick(["mirror-reverse", "mirror-shift"] as const);
        const mirror = (x: string) => at(25 - pos(x));
        const enc = (w: string) => (mode === "mirror-reverse" ? w.split("").map(mirror).reverse().join("") : w.split("").map((x) => at(25 - pos(x) + 1)).join(""));
        const ans = enc(tgt);
        return mcq(r, {
          q: `In a code language, ${ex} is written as ${enc(ex)}. How is ${tgt} written in the same code?`,
          ans, bad: [tgt.split("").map(mirror).join(""), tgt.split("").reverse().join(""), tgt.split("").map((x) => at(pos(x) + 1)).join(""), ans.split("").reverse().join("")],
          why: mode === "mirror-reverse" ? `Each letter is replaced by its mirror (A↔Z, B↔Y, …) and the word is written backwards. For ${tgt}: ${tgt.split("").map(mirror).join("")} reversed is ${ans}.` : `Each letter is replaced by its mirror (A↔Z, B↔Y, …) and then moved one place forward. For ${tgt}: ${ans}.`,
          trap: `two operations combine here; check both against the example, in the right order.`,
          proof: () => { const back = mode === "mirror-reverse" ? (c: string) => c.split("").reverse().map((x) => at(25 - pos(x))).join("") : (c: string) => c.split("").map((x) => at(25 - (pos(x) - 1 + 26) % 26)).join(""); return back(enc(ex)) === ex && back(ans) === tgt; },
        });
      },
    ],
  },

  inequalities: {
    Medium: [(r) => inequality(r, false)],
    Hard: [(r) => inequality(r, true)],
  },
};

function inequality(r: Rng, coded: boolean) {
  const n = 5, vars = r.shuffle("ABCDEFGHJKLMNPQRSTUVWXYZ".split("")).slice(0, n);
  const SYMS = r.shuffle(["@", "©", "$", "%", "#"]), symOf = new Map<Op, string>(OPS.map((o, i) => [o, SYMS[i]]));
  const want = r.int(0, 3);
  for (let g = 0; g < 4000; g++) {
    const ops = Array.from({ length: n - 1 }, () => r.pick(OPS));
    const mk = () => { const i = r.int(0, n - 1); let j = r.int(0, n - 1); while (j === i) j = r.int(0, n - 1); return { i, j, op: r.pick(OPS) }; };
    const c1 = mk(), c2 = mk();
    const f1 = followsByValues(n, ops, c1.i, c1.op, c1.j), f2 = followsByValues(n, ops, c2.i, c2.op, c2.j);
    const code = f1 && f2 ? 2 : f1 ? 0 : f2 ? 1 : 3;
    if (code !== want || (c1.i === c2.i && c1.j === c2.j)) continue;
    const show = (op: Op) => (coded ? symOf.get(op)! : op);
    const statement = vars.map((v, k) => (k < n - 1 ? `${v} ${show(ops[k])}` : v)).join(" ");
    const conc = (c: { i: number; j: number; op: Op }) => `${vars[c.i]} ${show(c.op)} ${vars[c.j]}`;
    const OPT = ["Only conclusion I follows", "Only conclusion II follows", "Both conclusions follow", "Neither conclusion follows"];
    const legend = coded ? `Symbols: ${OPS.map((o) => `'${symOf.get(o)}' means '${o}'`).join(", ")}.\n` : "";
    const why = `${[c1, c2].map((c, k) => `${k === 0 ? "I" : "II"}. ${vars[c.i]} ${c.op} ${vars[c.j]} ${[f1, f2][k] ? "must be true in every case" : "can be false for some values that fit the statement"}`).join("; ")}.`;
    return mcq(r, {
      q: `${legend}Statement: ${statement}\nConclusions:\nI. ${conc(c1)}\nII. ${conc(c2)}\nWhich of the following is correct?`,
      ans: OPT[code], bad: OPT.filter((_, k) => k !== code), why: `${coded ? `Decode the symbols first: ${statement.split(" ").map((t, k) => (k % 2 === 1 ? OPS.find((o) => symOf.get(o) === t) : t)).join(" ")}. ` : ""}${why}`,
      trap: `a conclusion follows only if it is true for ALL values that satisfy the statement; two variables joined through "≥" and "≤" in opposite directions give no definite relation.`,
      proof: () => followsByChain(ops, c1.i, c1.op, c1.j) === f1 && followsByChain(ops, c2.i, c2.op, c2.j) === f2,
    });
  }
  throw new Error("no inequality found");
}

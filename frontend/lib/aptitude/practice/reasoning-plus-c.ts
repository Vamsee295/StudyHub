// Upgraded Logical Reasoning templates, part C: syllogisms, odd-one-out, puzzles, seating, coding-decoding, inequalities.
// Answers come from exhaustive search (every possible model / arrangement), and a second, differently-written search re-checks them.
import { type Generator, type Rng } from "./core";
import { mcq, names } from "./quant-kit";

// ───────────────────────────── syllogisms ─────────────────────────────
type Kind = "A" | "E" | "I" | "O";
interface Stmt { kind: Kind; x: number; y: number }
const NOUNS = ["pens", "books", "bags", "pencils", "files", "boxes", "chairs", "tables", "cats", "dogs", "birds", "roads", "paths", "lanes", "lamps", "clocks", "rings", "coins"];
const stmtText = (s: Stmt, t: string[]) => (s.kind === "A" ? `All ${t[s.x]} are ${t[s.y]}` : s.kind === "E" ? `No ${t[s.x]} are ${t[s.y]}` : s.kind === "I" ? `Some ${t[s.x]} are ${t[s.y]}` : `Some ${t[s.x]} are not ${t[s.y]}`);

/**
 * Region model: with k terms there are 2^k regions (bit patterns). A model is the set of NON-EMPTY regions, stored as a bitmask.
 * "All X are Y" also asserts that X is non-empty (the usual exam convention), so that "Some X are Y" follows from it.
 */
const regionMask = (k: number, f: (m: number) => boolean) => { let mask = 0; for (let m = 0; m < 1 << k; m++) if (f(m)) mask |= 1 << m; return mask; };
function holdsMask(s: Stmt, model: number, k: number): boolean {
  const X = regionMask(k, (m) => ((m >> s.x) & 1) === 1), Y = regionMask(k, (m) => ((m >> s.y) & 1) === 1);
  if (s.kind === "A") return (model & X & ~Y) === 0 && (model & X) !== 0;
  if (s.kind === "E") return (model & X & Y) === 0;
  if (s.kind === "I") return (model & X & Y) !== 0;
  return (model & X & ~Y) !== 0;
}
const modelCache = new Map<string, number[]>();
function validModels(premises: Stmt[], k: number): number[] {
  const key = `${k}|${premises.map((p) => `${p.kind}${p.x}${p.y}`).join(",")}`;
  const hit = modelCache.get(key); if (hit) return hit;
  const out: number[] = [];
  for (let model = 0; model < 1 << (1 << k); model++) if (premises.every((p) => holdsMask(p, model, k))) out.push(model);
  modelCache.set(key, out); return out;
}
function followsByModels(premises: Stmt[], c: Stmt, k: number): { satisfiable: boolean; follows: boolean } {
  const models = validModels(premises, k);
  return { satisfiable: models.length > 0, follows: models.length > 0 && models.every((m) => holdsMask(c, m, k)) };
}
/** A concrete situation that fits the premises but makes the conclusion false, described in words. */
function counterexample(premises: Stmt[], c: Stmt, k: number, terms: string[]): string {
  for (const model of validModels(premises, k)) {
    if (holdsMask(c, model, k)) continue;
    const parts: string[] = [];
    for (let m = 1; m < 1 << k; m++) if ((model >> m) & 1) {
      const inside = terms.filter((_, i) => (m >> i) & 1), outside = terms.filter((_, i) => !((m >> i) & 1));
      parts.push(`something that is ${inside.join(" and ")}${outside.length ? ` but not ${outside.join(" or ")}` : ""}`);
    }
    if ((model & 1) !== 0) parts.push("something outside every group");
    return parts.length ? parts.join("; ") : "no members at all";
  }
  return "";
}

/** Second check, written differently: a handful of individuals, each belonging to some combination of the terms. */
function followsByIndividuals(premises: Stmt[], c: Stmt, k: number, m = 4): boolean {
  const holds = (s: Stmt, people: number[]) => {
    let nX = 0, inBoth = 0;
    for (const p of people) if ((p >> s.x) & 1) { nX++; if ((p >> s.y) & 1) inBoth++; }
    if (s.kind === "A") return nX > 0 && inBoth === nX;
    if (s.kind === "E") return inBoth === 0;
    if (s.kind === "I") return inBoth > 0;
    return nX - inBoth > 0;
  };
  const base = 1 << k, total = base ** m; let any = false;
  const people = new Array<number>(m);
  for (let code = 0; code < total; code++) {
    let c2 = code; for (let i = 0; i < m; i++) { people[i] = c2 % base; c2 = Math.floor(c2 / base); }
    if (!premises.every((p) => holds(p, people))) continue;
    any = true;
    if (!holds(c, people)) return false;
  }
  return any;
}

function syllogism(r: Rng, k: 3 | 4, nPrem: number) {
  const terms = r.shuffle(NOUNS).slice(0, k), kinds: Kind[] = ["A", "E", "I", "O"];
  const wantNone = r.int(0, 3) === 0;
  for (let g = 0; g < 3000; g++) {
    // chain premises between consecutive terms in random orientation
    const prem: Stmt[] = [];
    for (let i = 0; i < nPrem; i++) { const a = i, b = i + 1, flip = r.int(0, 1) === 1; prem.push({ kind: r.pick(kinds), x: flip ? b : a, y: flip ? a : b }); }
    const last = nPrem;
    const cands: Stmt[] = [];
    for (const kd of kinds) { cands.push({ kind: kd, x: 0, y: last }); cands.push({ kind: kd, x: last, y: 0 }); }
    const uniq = cands.filter((c, i) => !(c.kind === "E" && c.x > c.y) && !(c.kind === "I" && c.x > c.y) && cands.findIndex((o) => o.kind === c.kind && o.x === c.x && o.y === c.y) === i);
    const res = uniq.map((c) => followsByModels(prem, c, k));
    if (!res[0].satisfiable) continue;
    const yes = uniq.filter((_, i) => res[i].follows), no = uniq.filter((_, i) => !res[i].follows);
    if (no.length < 3) continue;
    if (wantNone ? yes.length > 0 : yes.length === 0) continue;
    return { terms, prem, ans: wantNone ? null : r.pick(yes), wrong: r.shuffle(no).slice(0, 3), k };
  }
  throw new Error("no syllogism found");
}

// ───────────────────────────── odd one out ─────────────────────────────
const isPrime = (n: number) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const isSq = (n: number) => Math.round(Math.sqrt(n)) ** 2 === n;
const isCube = (n: number) => Math.round(Math.cbrt(n)) ** 3 === n;
const isPow2 = (n: number) => n > 0 && (n & (n - 1)) === 0;
const isTri = (n: number) => { const t = Math.round((Math.sqrt(8 * n + 1) - 1) / 2); return (t * (t + 1)) / 2 === n; };
const isFib = (n: number) => isSq(5 * n * n + 4) || isSq(5 * n * n - 4);
const isPal = (n: number) => String(n) === String(n).split("").reverse().join("");
const NUM_PROPS: { name: string; test: (n: number) => boolean }[] = [
  { name: "prime numbers", test: isPrime }, { name: "perfect squares", test: isSq }, { name: "perfect cubes", test: isCube },
  { name: "powers of 2", test: isPow2 }, { name: "triangular numbers (1, 3, 6, 10, …)", test: isTri }, { name: "Fibonacci numbers", test: isFib },
  { name: "multiples of 7", test: (n) => n % 7 === 0 }, { name: "palindromic numbers", test: isPal }, { name: "even numbers", test: (n) => n % 2 === 0 },
  { name: "numbers whose digit sum is a multiple of 3", test: (n) => String(n).split("").reduce((s, d) => s + Number(d), 0) % 3 === 0 },
];
const CATS: { name: string; items: string[] }[] = [
  { name: "mammals", items: ["Dolphin", "Whale", "Seal", "Bat", "Elephant", "Tiger", "Rabbit", "Kangaroo"] },
  { name: "fish", items: ["Shark", "Salmon", "Eel", "Trout", "Tuna", "Carp"] },
  { name: "birds", items: ["Eagle", "Penguin", "Ostrich", "Sparrow", "Owl", "Parrot"] },
  { name: "reptiles", items: ["Crocodile", "Lizard", "Snake", "Turtle", "Gecko"] },
  { name: "planets of the solar system", items: ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Neptune"] },
  { name: "metals", items: ["Iron", "Copper", "Zinc", "Aluminium", "Silver", "Lead"] },
  { name: "non-metals", items: ["Carbon", "Sulphur", "Oxygen", "Nitrogen", "Phosphorus", "Chlorine"] },
  { name: "capital cities", items: ["Delhi", "Tokyo", "Paris", "Cairo", "Ottawa", "Canberra", "Nairobi", "Rome"] },
  { name: "operating systems", items: ["Linux", "Windows", "Android", "macOS", "Ubuntu"] },
  { name: "database products", items: ["MySQL", "PostgreSQL", "MongoDB", "Oracle", "SQLite"] },
  { name: "rivers", items: ["Ganga", "Yamuna", "Nile", "Amazon", "Godavari", "Danube"] },
];
const NONCAP = ["Mumbai", "Sydney", "Istanbul", "Toronto", "Dubai", "Lagos"];

// ───────────────────────────── generic arrangement puzzles ─────────────────────────────
const permutations = (n: number): number[][] => {
  const out: number[][] = [], a = Array.from({ length: n }, (_, i) => i);
  const rec = (k: number) => { if (k === n) { out.push([...a]); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  rec(0); return out;
};

interface Tok { t: "n" | "c"; v: number }
type Clue =
  | { k: "at"; a: Tok; pos: number }
  | { k: "link"; name: number; color: number }
  | { k: "notlink"; name: number; color: number }
  | { k: "next"; a: Tok; b: Tok }
  | { k: "leftOf"; a: Tok; b: Tok }
  | { k: "before"; a: Tok; b: Tok };
interface Sol { names: number[]; colors: number[] } // names[pos] = person at that house

const posOfTok = (t: Tok, s: Sol) => (t.t === "n" ? s.names.indexOf(t.v) : s.colors.indexOf(t.v));
function holds(c: Clue, s: Sol): boolean {
  if (c.k === "at") return posOfTok(c.a, s) === c.pos;
  if (c.k === "link") return s.names.indexOf(c.name) === s.colors.indexOf(c.color);
  if (c.k === "notlink") return s.names.indexOf(c.name) !== s.colors.indexOf(c.color);
  const pa = posOfTok(c.a, s), pb = posOfTok(c.b, s);
  if (c.k === "next") return Math.abs(pa - pb) === 1;
  if (c.k === "leftOf") return pb - pa === 1;
  return pa < pb;
}

const COLORS = ["red", "green", "blue", "yellow", "white", "grey"];

export const reasoningPlusC: Record<string, Generator> = {
  syllogisms: {
    Medium: [
      (r) => {
        const s = syllogism(r, 3, 2), t = s.terms;
        const ans = s.ans ? `${stmtText(s.ans, t)}.` : "None of the conclusions follows";
        const bad = s.wrong.map((w) => `${stmtText(w, t)}.`);
        return mcq(r, {
          q: `Statements: ${s.prem.map((p) => stmtText(p, t)).join(". ")}.\nWhich conclusion definitely follows? (An "All A are B" statement is taken to mean that A exists.)`,
          ans, bad, why: `${s.ans ? `Every situation that fits the statements makes "${stmtText(s.ans, t)}" true.` : "No conclusion is guaranteed."} The others can fail: ${s.wrong.slice(0, 2).map((w) => `"${stmtText(w, t)}" is false if there is ${counterexample(s.prem, w, 3, t)}`).join("; ")}.`,
          trap: `a conclusion "follows" only if it holds in ALL consistent diagrams, not just in one you drew.`,
          proof: () => { const byInd = (c: Stmt) => followsByIndividuals(s.prem, c, 3); return s.wrong.every((w) => !byInd(w)) && (s.ans ? byInd(s.ans) : true); },
        });
      },
    ],
    Hard: [
      (r) => {
        const s = syllogism(r, 4, 3), t = s.terms;
        const ans = s.ans ? `${stmtText(s.ans, t)}.` : "None of the conclusions follows";
        return mcq(r, {
          q: `Statements: ${s.prem.map((p) => stmtText(p, t)).join(". ")}.\nWhich conclusion definitely follows? (An "All A are B" statement is taken to mean that A exists.)`,
          ans, bad: s.wrong.map((w) => `${stmtText(w, t)}.`), why: `${s.ans ? `Every situation that fits the three statements makes "${stmtText(s.ans, t)}" true.` : "No conclusion is guaranteed."} The others can fail: ${s.wrong.slice(0, 2).map((w) => `"${stmtText(w, t)}" is false if there is ${counterexample(s.prem, w, 4, t)}`).join("; ")}.`,
          trap: `chains of three statements need every link; one "Some" or "No" in the chain usually blocks a certain conclusion about the ends.`,
          proof: () => s.wrong.every((w) => !followsByIndividuals(s.prem, w, 4, 4)) && (s.ans ? followsByIndividuals(s.prem, s.ans, 4, 4) : true),
        });
      },
    ],
  },

  "odd-one-out": {
    Medium: [
      (r) => {
        let nums: number[] = [], odd = 0, prop = NUM_PROPS[0];
        for (let g = 0; g < 4000; g++) {
          prop = r.pick(NUM_PROPS);
          const pool = Array.from({ length: 149 }, (_, i) => i + 2), yes = pool.filter(prop.test), no = pool.filter((n) => !prop.test(n));
          if (yes.length < 3) continue;
          const three = r.shuffle(yes).slice(0, 3); odd = r.pick(no); nums = r.shuffle([...three, odd]);
          const ambiguous = NUM_PROPS.some((q) => { if (q === prop) return false; const c = nums.filter(q.test).length; if (c === 1) return nums.find(q.test) !== odd; if (c === 3) return nums.find((n) => !q.test(n)) !== odd; return false; });
          if (!ambiguous && new Set(nums).size === 4) break;
        }
        return mcq(r, {
          q: `Three of the four numbers share a property. Find the odd one out: ${nums.join(", ")}.`,
          ans: String(odd), bad: nums.filter((n) => n !== odd).map(String), why: `${nums.filter((n) => n !== odd).join(", ")} are all ${prop.name}; ${odd} is not.`,
          trap: `check several properties (prime, square, cube, multiple…), then pick the one that splits the numbers 3 and 1.`,
          proof: () => nums.filter((n) => prop.test(n)).length === 3 && !prop.test(odd) && NUM_PROPS.every((q) => q === prop || ![1, 3].includes(nums.filter(q.test).length) || (nums.filter(q.test).length === 1 ? nums.find(q.test) === odd : nums.find((n) => !q.test(n)) === odd)),
        });
      },
      (r) => {
        const cat = r.pick(CATS.filter((c) => c.items.length >= 4));
        const pool = cat.name === "capital cities" ? NONCAP : CATS.filter((c) => c !== cat).flatMap((c) => c.items).filter((w) => !cat.items.includes(w));
        const useIntruder = r.pick(pool), three = r.shuffle(cat.items).slice(0, 3), final = r.shuffle([...three, useIntruder]);
        return mcq(r, {
          q: `Three of the following belong to the same group. Which one does not belong? ${final.join(", ")}.`,
          ans: useIntruder, bad: three, why: `${three.join(", ")} are ${cat.name}; ${useIntruder} is not.`,
          trap: `look for the common category first; the odd word is often from a closely related group.`,
          proof: () => three.every((w) => cat.items.includes(w)) && !cat.items.includes(useIntruder) && new Set(final).size === 4,
        });
      },
    ],
    Hard: [
      (r) => {
        const fns: { name: string; f: (a: number) => number }[] = [{ name: "the square of the first", f: (a) => a * a }, { name: "the cube of the first", f: (a) => a ** 3 }, { name: "twice the first plus 1", f: (a) => 2 * a + 1 }, { name: "the first multiplied by the next number", f: (a) => a * (a + 1) }, { name: "10 more than the first", f: (a) => a + 10 }];
        let pairs: [number, number][] = [], oddIdx = 0, fn = fns[0];
        for (let g = 0; g < 1000; g++) {
          fn = r.pick(fns); const as = r.shuffle([2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
          pairs = as.map((a) => [a, fn.f(a)] as [number, number]); oddIdx = r.int(0, 3);
          pairs[oddIdx] = [pairs[oddIdx][0], pairs[oddIdx][1] + r.pick([-2, -1, 1, 2, 3])];
          const props: ((p: [number, number]) => boolean)[] = [(p) => p[0] % 2 === 0, (p) => p[1] % 2 === 0, (p) => isPrime(p[0]), (p) => isPrime(p[1]), (p) => p[1] % 3 === 0, (p) => p[1] > 20];
          const amb = props.some((q) => { const c = pairs.filter(q).length; return c === 1 ? pairs.findIndex(q) !== oddIdx : c === 3 ? pairs.findIndex((p) => !q(p)) !== oddIdx : false; });
          if (!amb) break;
        }
        const label = (p: [number, number]) => `(${p[0]}, ${p[1]})`;
        return mcq(r, {
          q: `In three of the four number pairs the second number is ${fn.name}. Which pair is the odd one out? ${pairs.map(label).join("  ")}`,
          ans: label(pairs[oddIdx]), bad: pairs.filter((_, i) => i !== oddIdx).map(label), why: `Applying "${fn.name}" to the first number gives ${pairs.filter((_, i) => i !== oddIdx).map((p) => p[1]).join(", ")} for the other pairs; ${pairs[oddIdx][0]} would give ${fn.f(pairs[oddIdx][0])}, not ${pairs[oddIdx][1]}.`,
          trap: `test the rule on every pair, not just the first two.`,
          proof: () => pairs.filter((p) => p[1] === fn.f(p[0])).length === 3 && pairs[oddIdx][1] !== fn.f(pairs[oddIdx][0]),
        });
      },
    ],
  },

  puzzles: {
    Medium: [(r) => housePuzzle(r, 4)],
    Hard: [(r) => housePuzzle(r, 5)],
  },

  "seating-arrangement": {
    Medium: [(r) => circlePuzzle(r, 6)],
    Hard: [(r) => circlePuzzle(r, 8)],
  },
};

// ── house puzzle (linear row, names + colours) ──
function housePuzzle(r: Rng, n: number) {
  const people = names(r, n), cols = r.shuffle(COLORS).slice(0, n);
  const sol: Sol = { names: r.shuffle(Array.from({ length: n }, (_, i) => i)), colors: r.shuffle(Array.from({ length: n }, (_, i) => i)) };
  const toks: Tok[] = [...Array.from({ length: n }, (_, i) => ({ t: "n" as const, v: i })), ...Array.from({ length: n }, (_, i) => ({ t: "c" as const, v: i }))];
  const cands: Clue[] = [];
  for (const a of toks) for (let p = 0; p < n; p++) cands.push({ k: "at", a, pos: p });
  for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) { cands.push({ k: "link", name: a, color: c }); cands.push({ k: "notlink", name: a, color: c }); }
  for (const a of toks) for (const b of toks) if (a !== b && !(a.t === b.t && a.v === b.v)) { cands.push({ k: "next", a, b }); cands.push({ k: "leftOf", a, b }); cands.push({ k: "before", a, b }); }
  const truth = r.shuffle(cands.filter((c) => holds(c, sol) && !(c.k === "at" && n > 4 && r.int(0, 1) === 0)));
  const perms = permutations(n);
  let alive: Sol[] = []; for (const a of perms) for (const b of perms) alive.push({ names: a, colors: b });
  const chosen: Clue[] = [];
  for (const c of truth) { if (alive.length === 1) break; const next = alive.filter((s) => holds(c, s)); if (next.length < alive.length) { chosen.push(c); alive = next; } }
  // drop clues that turned out to be redundant
  for (let i = chosen.length - 1; i >= 0; i--) {
    const rest = chosen.filter((_, j) => j !== i);
    let cnt = 0; for (const a of perms) { for (const b of perms) { if (rest.every((c) => holds(c, { names: a, colors: b }))) { cnt++; if (cnt > 1) break; } } if (cnt > 1) break; }
    if (cnt === 1) chosen.splice(i, 1);
  }
  const T = (t: Tok, cap = false) => { const s = t.t === "n" ? `${people[t.v]}'s house` : `the ${cols[t.v]} house`; return cap ? s[0].toUpperCase() + s.slice(1) : s; };
  const text = (c: Clue) => c.k === "at" ? `${T(c.a, true)} is house number ${c.pos + 1} from the left.` : c.k === "link" ? `${people[c.name]} lives in the ${cols[c.color]} house.` : c.k === "notlink" ? `${people[c.name]} does not live in the ${cols[c.color]} house.` : c.k === "next" ? `${T(c.a, true)} is next to ${T(c.b)}.` : c.k === "leftOf" ? `${T(c.a, true)} is immediately to the left of ${T(c.b)}.` : `${T(c.a, true)} is somewhere to the left of ${T(c.b)}.`;
  const askName = r.int(0, 1) === 0, target = r.int(0, n - 1);
  const ans = askName ? people[sol.names[sol.colors.indexOf(target)]] : cols[sol.colors[sol.names.indexOf(target)]];
  const ask = askName ? `Who lives in the ${cols[target]} house?` : `What is the colour of ${people[target]}'s house?`;
  return mcq(r, {
    q: `${n} friends live in ${n} houses in a row, each painted a different colour (${cols.join(", ")}). Houses are counted from the left.\n${chosen.map((c, i) => `${i + 1}. ${text(c)}`).join("\n")}\n${ask}`,
    ans, bad: askName ? people.filter((p) => p !== ans) : cols.filter((c) => c !== ans), why: `Combine the clues to place everyone: the houses (left to right) are ${sol.names.map((p, i) => `${people[p]} (${cols[sol.colors[i]]})`).join(", ")}. So ${askName ? `${ans} lives in the ${cols[target]} house` : `${people[target]}'s house is ${ans}`}.`,
    trap: `a clue like "next to" fits two positions; keep both open until another clue rules one out.`,
    proof: () => {
      let count = 0;
      const answers = new Set<string>();
      for (const a of perms) for (const b of perms) { const s = { names: a, colors: b }; if (chosen.every((c) => holds(c, s))) { count++; answers.add(askName ? people[a[b.indexOf(target)]] : cols[b[a.indexOf(target)]]); } }
      return count === 1 && answers.size === 1 && answers.has(ans);
    },
  });
}

// ── circular seating (people face the centre; "left" = next seat clockwise) ──
type CClue = { k: "left" | "right" | "opposite" | "between" | "second" | "notadj"; a: number; b: number; c?: number };
function circlePuzzle(r: Rng, n: number) {
  const people = names(r, n), arr = [0, ...r.shuffle(Array.from({ length: n - 1 }, (_, i) => i + 1))]; // arr[seat] = person; person 0 at seat 0
  const seatOf = (p: number, a: number[]) => a.indexOf(p), mod = (x: number) => ((x % n) + n) % n;
  const ok = (c: CClue, a: number[]): boolean => {
    const sa = seatOf(c.a, a), sb = seatOf(c.b, a);
    if (c.k === "left") return sa === mod(sb + 1);
    if (c.k === "right") return sa === mod(sb - 1);
    if (c.k === "opposite") return sa === mod(sb + n / 2);
    if (c.k === "second") return sa === mod(sb + 2);
    if (c.k === "notadj") return mod(sa - sb) !== 1 && mod(sb - sa) !== 1 && sa !== sb;
    const sc = seatOf(c.c!, a); return (mod(sa - sb) === 1 && mod(sc - sa) === 1) || (mod(sb - sa) === 1 && mod(sa - sc) === 1);
  };
  const cands: CClue[] = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { for (const k of ["left", "right", "opposite", "second", "notadj"] as const) cands.push({ k, a, b }); for (let c = 0; c < n; c++) if (c !== a && c !== b && b < c) cands.push({ k: "between", a, b, c }); }
  const truth = r.shuffle(cands.filter((c) => ok(c, arr)));
  const rest = permutations(n - 1).map((p) => [0, ...p.map((x) => x + 1)]);
  let alive = rest;
  const chosen: CClue[] = [];
  for (const c of truth) { if (alive.length === 1) break; const next = alive.filter((a) => ok(c, a)); if (next.length < alive.length) { chosen.push(c); alive = next; } }
  for (let i = chosen.length - 1; i >= 0; i--) { const others = chosen.filter((_, j) => j !== i); if (rest.filter((a) => others.every((c) => ok(c, a))).length === 1) chosen.splice(i, 1); }
  const txt = (c: CClue) => c.k === "left" ? `${people[c.a]} sits immediately to the left of ${people[c.b]}.` : c.k === "right" ? `${people[c.a]} sits immediately to the right of ${people[c.b]}.` : c.k === "opposite" ? `${people[c.a]} sits opposite ${people[c.b]}.` : c.k === "second" ? `${people[c.a]} sits second to the left of ${people[c.b]}.` : c.k === "notadj" ? `${people[c.a]} and ${people[c.b]} are not neighbours.` : `${people[c.a]} sits between ${people[c.b]} and ${people[c.c!]}.`;
  const who = r.int(0, n - 1), kind = r.pick(["opposite", "left", "right", "second"] as const);
  const rel = (a: number[]) => a[kind === "opposite" ? mod(seatOf(who, a) + n / 2) : kind === "left" ? mod(seatOf(who, a) + 1) : kind === "right" ? mod(seatOf(who, a) - 1) : mod(seatOf(who, a) + 2)];
  const ans = people[rel(arr)], ask = kind === "opposite" ? `Who sits opposite ${people[who]}?` : kind === "left" ? `Who sits immediately to the left of ${people[who]}?` : kind === "right" ? `Who sits immediately to the right of ${people[who]}?` : `Who sits second to the left of ${people[who]}?`;
  return mcq(r, {
    q: `${n} friends sit around a circular table, all facing the centre. (Facing the centre, a person's left is the next seat clockwise.)\n${chosen.map((c, i) => `${i + 1}. ${txt(c)}`).join("\n")}\n${ask}`,
    ans, bad: people.filter((p) => p !== ans && p !== people[who]), why: `Placing the clues gives this clockwise order: ${arr.map((p) => people[p]).join(" → ")}. ${ask.replace("?", "")}: ${ans}.`,
    trap: `facing the centre, your left is the next seat clockwise (as seen from above), so "left" and "right" are not the same as for people sitting in a row facing the same way.`,
    proof: () => {
      // all n! seatings (not only the ones with person 0 fixed): the valid ones must be exactly the n rotations of one arrangement, all giving the same answer
      const all = permutations(n); const valid = all.filter((a) => chosen.every((c) => ok(c, a)));
      const answers = new Set(valid.map((a) => people[rel(a)]));
      return valid.length === n && answers.size === 1 && answers.has(ans);
    },
  });
}

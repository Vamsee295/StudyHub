// Upgraded Logical Reasoning templates, part B: cubes, analogies, data sufficiency, direction sense, blood relations.
import { type Generator } from "./core";
import { mcq } from "./quant-kit";

const cnt = (x: number) => `${x}`;

// ── analogy tables (each key maps to exactly one value, so a wrong option can never also be correct) ──
const REL: { name: string; pair: [string, string][] }[] = [
  { name: "country → capital", pair: [["India", "New Delhi"], ["Japan", "Tokyo"], ["France", "Paris"], ["Italy", "Rome"], ["Egypt", "Cairo"], ["Kenya", "Nairobi"], ["Canada", "Ottawa"], ["Australia", "Canberra"], ["Spain", "Madrid"], ["Germany", "Berlin"]] },
  { name: "animal → young one", pair: [["Cow", "Calf"], ["Dog", "Puppy"], ["Cat", "Kitten"], ["Horse", "Foal"], ["Sheep", "Lamb"], ["Goat", "Kid"], ["Duck", "Duckling"], ["Frog", "Tadpole"], ["Kangaroo", "Joey"], ["Lion", "Cub"]] },
  { name: "animal/insect → home", pair: [["Bee", "Hive"], ["Spider", "Web"], ["Bird", "Nest"], ["Lion", "Den"], ["Horse", "Stable"], ["Dog", "Kennel"], ["Pig", "Sty"], ["Ant", "Colony"]] },
  { name: "instrument → quantity measured", pair: [["Thermometer", "Temperature"], ["Barometer", "Air pressure"], ["Odometer", "Distance travelled"], ["Ammeter", "Electric current"], ["Speedometer", "Speed"], ["Hygrometer", "Humidity"], ["Seismograph", "Earthquakes"], ["Anemometer", "Wind speed"]] },
  { name: "author → work", pair: [["Tagore", "Gitanjali"], ["Shakespeare", "Hamlet"], ["Kalidasa", "Shakuntala"], ["Dickens", "Oliver Twist"], ["Premchand", "Godan"], ["Homer", "Iliad"], ["Orwell", "Animal Farm"], ["Austen", "Emma"]] },
  { name: "professional → workplace", pair: [["Doctor", "Hospital"], ["Teacher", "School"], ["Chef", "Kitchen"], ["Pilot", "Cockpit"], ["Judge", "Court"], ["Farmer", "Field"], ["Actor", "Stage"], ["Scientist", "Laboratory"], ["Librarian", "Library"]] },
  { name: "tool → action", pair: [["Knife", "Cut"], ["Needle", "Sew"], ["Spade", "Dig"], ["Broom", "Sweep"], ["Pen", "Write"], ["Axe", "Chop"], ["Key", "Unlock"], ["Oven", "Bake"]] },
  { name: "element → symbol", pair: [["Gold", "Au"], ["Silver", "Ag"], ["Iron", "Fe"], ["Sodium", "Na"], ["Potassium", "K"], ["Lead", "Pb"], ["Copper", "Cu"], ["Mercury", "Hg"]] },
  { name: "part → whole", pair: [["Petal", "Flower"], ["Page", "Book"], ["Wheel", "Car"], ["Branch", "Tree"], ["Brick", "Wall"], ["Finger", "Hand"], ["Toe", "Foot"], ["Key", "Keyboard"]] },
];

// ── blood-relations: explicit family tree ──
interface P { id: number; male: boolean; father?: P; mother?: P; kids: P[] }
let uid = 0;
const mk = (male: boolean): P => ({ id: uid++, male, kids: [] });
function parentsOf(p: P) { if (!p.father) { p.father = mk(true); p.mother = mk(false); } return [p.father, p.mother!] as const; }
function sibling(p: P, male: boolean): P { const [f, m] = parentsOf(p); const s = mk(male); s.father = f; s.mother = m; f.kids.push(s); m.kids.push(s); return s; }
function child(p: P, male: boolean): P { const mate = mk(!p.male); const c = mk(male); c.father = p.male ? p : mate; c.mother = p.male ? mate : p; p.kids.push(c); mate.kids.push(c); return c; }
const ancestors = (p: P, depth = 0, out = new Map<number, number>()) => { if (!out.has(p.id) || out.get(p.id)! > depth) out.set(p.id, depth); if (p.father) ancestors(p.father, depth + 1, out); if (p.mother) ancestors(p.mother, depth + 1, out); return out; };
const nameOf = (u: number, d: number, m: boolean): string => {
  if (u === 0 && d === 1) return m ? "Son" : "Daughter";
  if (u === 0 && d === 2) return m ? "Grandson" : "Granddaughter";
  if (u === 1 && d === 0) return m ? "Father" : "Mother";
  if (u === 2 && d === 0) return m ? "Grandfather" : "Grandmother";
  if (u === 1 && d === 1) return m ? "Brother" : "Sister";
  if (u === 2 && d === 1) return m ? "Uncle" : "Aunt";
  if (u === 1 && d === 2) return m ? "Nephew" : "Niece";
  if (u === 2 && d === 2) return "Cousin";
  return "other";
};
/** How is `to` related to `from`? Uses the closest common ancestor. */
function relationLabel(from: P, to: P): string {
  const a = ancestors(from), b = ancestors(to);
  let best: [number, number] | null = null;
  for (const [id, u] of a) { const d = b.get(id); if (d !== undefined && (!best || u + d < best[0] + best[1])) best = [u, d]; }
  return best ? nameOf(best[0], best[1], to.male) : "unknown";
}
/** Independent check: breadth-first search over parent/child links, counting steps up then steps down. */
function relationByPath(from: P, to: P): string {
  const nbrs = (p: P): [P, "up" | "down"][] => [...(p.father ? [[p.father, "up"] as [P, "up"]] : []), ...(p.mother ? [[p.mother, "up"] as [P, "up"]] : []), ...p.kids.map((k) => [k, "down"] as [P, "down"])];
  const seen = new Map<number, { ups: number; downs: number }>([[from.id, { ups: 0, downs: 0 }]]);
  const queue: P[] = [from];
  while (queue.length) {
    const cur = queue.shift()!, st = seen.get(cur.id)!;
    if (cur.id === to.id) return nameOf(st.ups, st.downs, to.male);
    for (const [n, dir] of nbrs(cur)) {
      if (seen.has(n.id)) continue;
      // a valid blood path goes up first, then down (never down then up)
      if (dir === "up" && st.downs > 0) continue;
      seen.set(n.id, { ups: st.ups + (dir === "up" ? 1 : 0), downs: st.downs + (dir === "down" ? 1 : 0) });
      queue.push(n);
    }
  }
  return "unknown";
}

type Hop = { text: string; kind: "parent" | "sibling" | "child"; apply: (p: P) => P };
const HOPS: Hop[] = [
  { text: "father", kind: "parent", apply: (p) => parentsOf(p)[0] },
  { text: "mother", kind: "parent", apply: (p) => parentsOf(p)[1] },
  { text: "brother", kind: "sibling", apply: (p) => sibling(p, true) },
  { text: "sister", kind: "sibling", apply: (p) => sibling(p, false) },
  { text: "son", kind: "child", apply: (p) => child(p, true) },
  { text: "daughter", kind: "child", apply: (p) => child(p, false) },
];
// "my father's son" could be me, "my brother's brother" could be me, "my son's father" is me: skip pairs that can loop back.
const allowedPair = (a: Hop, b: Hop) => !(a.kind === "parent" && b.kind === "child") && !(a.kind === "child" && b.kind === "parent") && !(a.kind === "sibling" && b.kind === "sibling");
// Every chain must name a clear blood relation for a speaker of EITHER gender (no spouses, no "that could be me").
function clearFor(hs: Hop[]): boolean {
  for (const male of [true, false]) {
    const sp = mk(male); let cur = sp;
    for (const h of hs) cur = h.apply(cur);
    if (cur.id === sp.id || !RELS.includes(relationLabel(sp, cur))) return false;
  }
  return true;
}
function chain(r: { pick: <T>(xs: readonly T[]) => T }, n: number): Hop[] {
  for (let g = 0; g < 2000; g++) { const hs = Array.from({ length: n }, () => r.pick(HOPS)); if (hs.every((h, i) => i === 0 || allowedPair(hs[i - 1], h)) && clearFor(hs)) return hs; }
  return [HOPS[0], HOPS[2]].slice(0, n);
}
const RELS = ["Brother", "Sister", "Uncle", "Aunt", "Cousin", "Nephew", "Niece", "Grandfather", "Grandmother", "Father", "Mother", "Son", "Daughter", "Grandson", "Granddaughter"];

const isPrimeNum = (n: number) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const isSquare = (n: number) => Math.round(Math.sqrt(n)) ** 2 === n;
interface Stmt { text: string; test: (x: number) => boolean }
const DS_OPTS = ["Statement I alone is sufficient", "Statement II alone is sufficient", "Both statements together are needed", "Neither is sufficient, even together"];

function randomStmt(r: { int: (a: number, b: number) => number; pick: <T>(xs: readonly T[]) => T }, N: number, hiTier: number): Stmt {
  const kind = r.int(0, 5);
  const lo = r.int(1, N - 8), hi = Math.min(N, lo + r.int(2, 12));
  const range: Stmt = { text: `x lies between ${lo} and ${hi} (both included)`, test: (x) => x >= lo && x <= hi };
  const m = r.pick([3, 4, 5, 6, 7]), rem = r.int(0, m - 1);
  const base: Stmt[] = [
    { text: `x leaves remainder ${rem} when divided by ${m}`, test: (x) => x % m === rem },
    { text: "x is a prime number", test: isPrimeNum },
    { text: "x is a perfect square", test: isSquare },
    { text: `x is a multiple of ${m}`, test: (x) => x % m === 0 },
    { text: r.pick(["x is even", "x is odd"]), test: () => true },
    range,
  ];
  const b = base[kind];
  if (b.text === "x is even") return { text: b.text, test: (x) => x % 2 === 0 };
  if (b.text === "x is odd") return { text: b.text, test: (x) => x % 2 === 1 };
  if (hiTier >= 3 && kind !== 5 && r.int(0, 1)) { const rg = range; return { text: `${b.text} and ${rg.text.replace("x lies", "lies")}`.replace(" and lies", " and also lies"), test: (x) => b.test(x) && rg.test(x) }; }
  return b;
}

function dataSufficiency(r: { int: (a: number, b: number) => number; pick: <T>(xs: readonly T[]) => T; shuffle: <T>(xs: T[]) => T[]; next: () => number }, N: number, tier: number) {
  const U = Array.from({ length: N }, (_, i) => i + 1), want = r.int(0, 3);
  let s1 = randomStmt(r, N, tier), s2 = randomStmt(r, N, tier), code = -1;
  for (let g = 0; g < 4000; g++) {
    s1 = randomStmt(r, N, tier); s2 = randomStmt(r, N, tier);
    const a = U.filter(s1.test), b = U.filter(s2.test), both = U.filter((x) => s1.test(x) && s2.test(x));
    code = a.length === 1 ? 0 : b.length === 1 ? 1 : both.length === 1 ? 2 : 3;
    if (code === want && s1.text !== s2.text && a.length > 0 && b.length > 0) break;
  }
  const a = U.filter(s1.test), b = U.filter(s2.test), both = U.filter((x) => s1.test(x) && s2.test(x));
  return mcq(r as never, {
    q: `x is a whole number from 1 to ${N}. What is the value of x?\nI. ${s1.text}.\nII. ${s2.text}.`,
    ans: DS_OPTS[code], bad: DS_OPTS.filter((_, i) => i !== code),
    why: `Statement I leaves ${a.length} possible value${a.length === 1 ? "" : "s"}; Statement II leaves ${b.length}; together they leave ${both.length}. ${code === 3 ? "Even together x is not unique (or no value fits)." : code === 2 ? "Only the combination pins x down." : "That one statement already fixes x."}`,
    trap: `a statement is sufficient only if it leaves exactly ONE possible value of x.`,
    proof: () => { const cnt1 = U.filter((x) => s1.test(x)).length, cnt2 = U.filter((x) => s2.test(x)).length, cntB = U.filter((x) => s1.test(x) && s2.test(x)).length; const real = cnt1 === 1 ? 0 : cnt2 === 1 ? 1 : cntB === 1 ? 2 : 3; return real === code; },
  });
}

export const reasoningPlusB: Record<string, Generator> = {
  "cubes-and-dice": {
    Medium: [
      (r) => {
        const n = r.int(3, 7), kind = r.pick([1, 2, 3] as const);
        const ans = kind === 3 ? 8 : kind === 2 ? 12 * (n - 2) : 6 * (n - 2) ** 2;
        return mcq(r, {
          q: `A solid wooden cube of side ${n} cm is painted blue on all six faces and then cut into 1 cm cubes. How many of the small cubes have exactly ${kind} painted face${kind > 1 ? "s" : ""}?`,
          ans, bad: [kind === 3 ? 6 : 12 * (n - 1), 6 * (n - 1) ** 2, (n - 2) ** 3, 12 * (n - 2) + 8], f: cnt,
          why: kind === 3 ? "Only the 8 corner cubes touch three faces." : kind === 2 ? `Edge cubes (excluding corners): 12 edges × (${n} − 2) = ${ans}.` : `Face-centre cubes: 6 faces × (${n} − 2)² = ${ans}.`,
          trap: `corner and edge cubes must be excluded when counting cubes with fewer painted faces.`,
          proof: () => { let c = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) { const f = [x, y, z].filter((v) => v === 0 || v === n - 1).length; if (f === kind) c++; } return c === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.int(4, 8), mode = r.pick(["sides", "top"] as const);
        const painted = (x: number, y: number, z: number) => { const f: boolean[] = [x === 0, x === n - 1, y === 0, y === n - 1]; if (mode === "top") f.push(z === n - 1); return f.filter(Boolean).length; };
        let ans = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (painted(x, y, z) === 0) ans++;
        const closedForm = mode === "sides" ? (n - 2) * (n - 2) * n : (n - 2) * (n - 2) * (n - 1);
        return mcq(r, {
          q: `A cube of side ${n} cm is painted ${mode === "sides" ? "on its four side faces only (top and bottom are left unpainted)" : "on its four side faces and its top face (the bottom is left unpainted)"}. It is then cut into 1 cm cubes. How many small cubes have no painted face at all?`,
          ans, bad: [(n - 2) ** 3, n ** 3 - (n - 2) ** 3, mode === "sides" ? (n - 2) * (n - 2) * (n - 2) + 1 : (n - 2) * (n - 2) * n, closedForm + n],
          f: cnt,
          why: mode === "sides" ? `Remove the outer ring on 4 sides: the unpainted cubes form an (n−2)×(n−2) cross-section through ALL ${n} layers: ${(n - 2) ** 2} × ${n} = ${ans}.` : `Unpainted cubes: (n−2)×(n−2) in plan, and every layer except the top one: ${(n - 2) ** 2} × ${n - 1} = ${ans}.`,
          trap: `an unpainted top/bottom face means those layers still count as "inside".`,
          proof: () => closedForm === ans,
        });
      },
    ],
  },

  analogies: {
    Medium: [
      (r) => {
        const rel = r.pick(REL), pairs = r.shuffle(rel.pair), [a, b] = pairs[0], [c, d] = pairs[1];
        return mcq(r, {
          q: `Choose the word that completes the analogy.\n${a} : ${b} :: ${c} : ?`,
          ans: d, bad: pairs.slice(2).map((p) => p[1]), why: `Relationship: ${rel.name}. As ${b} goes with ${a}, ${d} goes with ${c}.`,
          trap: `the other options come from the same list but belong to different items.`,
          proof: () => rel.pair.some(([x, y]) => x === c && y === d) && rel.pair.filter(([x]) => x === c).length === 1 && pairs.slice(2, 5).every(([x, y]) => x !== c && y !== d),
        });
      },
      (r) => {
        const n = r.int(3, 9), kind = r.pick(["square", "cube", "n(n+1)"] as const), m = r.int(10, 14);
        const f = (x: number) => (kind === "square" ? x * x : kind === "cube" ? x ** 3 : x * (x + 1));
        return mcq(r, {
          q: `Choose the number that completes the analogy.\n${n} : ${f(n)} :: ${m} : ?`,
          ans: f(m), bad: [kind === "square" ? m ** 3 : m * m, f(m) + m, f(m) - m, 2 * f(m) - f(n)], f: cnt,
          why: `${f(n)} is the ${kind === "n(n+1)" ? "product of " + n + " and " + (n + 1) : kind + " of " + n}, so the same rule gives ${f(m)}.`,
          trap: `test the rule on the first pair before applying it to the second.`,
          proof: () => (kind === "square" ? n * n === f(n) && m * m === f(m) : kind === "cube" ? n ** 3 === f(n) && m ** 3 === f(m) : n * n + n === f(n) && m * m + m === f(m)),
        });
      },
    ],
    Hard: [
      (r) => {
        const rel = r.pick(REL), pairs = r.shuffle(rel.pair), [a, b] = pairs[0], [c, d] = pairs[1];
        return mcq(r, {
          q: `Reverse the relationship: ${b} is to ${a} as ${d} is to which of the following?`,
          ans: c, bad: pairs.slice(2, 5).map((p) => p[0]), why: `${rel.name}: ${a} → ${b}. Reading it backwards, ${b} → ${a}, so ${d} → ${c}.`,
          trap: `the pair is given in the REVERSE order — answer with the item that comes first in the original relation.`,
          proof: () => rel.pair.some(([x, y]) => x === c && y === d) && pairs.slice(2, 5).every(([x]) => x !== c),
        });
      },
    ],
  },

  "data-sufficiency": {
    Medium: [(r) => dataSufficiency(r, 40, 2)],
    Hard: [(r) => dataSufficiency(r, 60, 3)],
  },

  "direction-sense": {
    Medium: [
      (r) => {
        const dirs = ["North", "East", "South", "West"], dx = [0, 1, 0, -1], dy = [1, 0, -1, 0];
        const startHead = r.int(0, 3), d0 = r.pick([4, 6, 8]);
        const turns = Array.from({ length: 3 }, () => ({ turn: r.pick(["left", "right"] as const), dist: r.pick([3, 4, 5, 6, 8]) }));
        let h = startHead, x = dx[h] * d0, y = dy[h] * d0;
        for (const t of turns) { h = (h + (t.turn === "right" ? 1 : 3)) % 4; x += dx[h] * t.dist; y += dy[h] * t.dist; }
        const ans = Math.round(Math.hypot(x, y) * 100) / 100;
        const legs = [`walks ${d0} km ${dirs[startHead]}`, ...turns.map((t) => `turns ${t.turn} and walks ${t.dist} km`)];
        return mcq(r, {
          q: `A courier starts from the depot and ${legs.join(", then ")}. How far is the courier from the depot now (straight-line distance)?`,
          ans, bad: [Math.abs(x) + Math.abs(y), Math.abs(x) + Math.abs(y) + 2, ans + 2, Math.max(Math.abs(x), Math.abs(y)), d0 + turns.reduce((s, t) => s + t.dist, 0)], f: (v) => `${v} km`, min: 0,
          why: `Track east (x) and north (y) after each leg: final position (${x}, ${y}). Distance = √(${x}² + ${y}²) = ${ans} km.`,
          trap: `straight-line distance uses Pythagoras, not the sum of the legs.`,
          proof: () => {
            // same walk using complex numbers: heading = i^k (north = 1·i ... east = 1), a right turn multiplies by −i, a left turn by +i
            let re = 0, im = 0, hr = 0, hi = 1; // facing north
            const rot = (turn: "left" | "right") => { const nr = turn === "left" ? -hi : hi, ni = turn === "left" ? hr : -hr; hr = nr; hi = ni; };
            for (let k = 0; k < startHead; k++) rot("right");
            re += hr * d0; im += hi * d0;
            for (const t of turns) { rot(t.turn); re += hr * t.dist; im += hi * t.dist; }
            return Math.abs(Math.hypot(re, im) - ans) < 0.011 && re === x && im === y;
          },
        });
      },
    ],
    Hard: [
      (r) => {
        const dx = [0, 1, 0, -1], dy = [1, 0, -1, 0];
        let x = 0, y = 0, name = "", tries = 0, legs: { dist: number; turn: number }[] = [], h0 = 0;
        do {
          h0 = r.int(0, 3); legs = Array.from({ length: r.int(3, 5) }, () => ({ dist: r.pick([2, 3, 4, 5, 6]), turn: r.pick([1, 3]) }));
          x = 0; y = 0; let h = h0;
          for (const l of legs) { x += dx[h] * l.dist; y += dy[h] * l.dist; h = (h + l.turn) % 4; }
          const ns = y > 0 ? "North" : y < 0 ? "South" : "", ew = x > 0 ? "East" : x < 0 ? "West" : "";
          name = ns && ew ? (Math.abs(x) === Math.abs(y) ? `${ns}-${ew}` : "") : ns || ew;
          tries++;
        } while (!name && tries < 800);
        const dirNames = ["North", "East", "South", "West"];
        const story = legs.map((l, i) => `${i === 0 ? `walks ${l.dist} m ${dirNames[h0]}` : `walks ${l.dist} m`}`);
        let hh = h0; const text: string[] = [];
        legs.forEach((l, i) => { text.push(i === 0 ? `walks ${l.dist} m ${dirNames[hh]}` : `walks ${l.dist} m`); if (i < legs.length - 1) text.push(`turns ${l.turn === 1 ? "right" : "left"}`); hh = (hh + l.turn) % 4; });
        void story;
        return mcq(r, {
          q: `Starting from a point P, Meera ${text.join(", ")}. In which direction is she now from P?`,
          ans: name, bad: ["North", "South-East", "North-West", "East", "South-West", "North-East", "West", "South"].filter((d) => d !== name),
          why: `Resolve the walk into east–west and north–south parts: net displacement (${x}, ${y}) with East and North positive. The direction is ${name}.`,
          trap: `a true diagonal direction needs equal east-west and north-south distances.`,
          proof: () => { let px = 0, py = 0, hd = [0, 1]; // facing north as (dx, dy)
            const rotR = ([a, b]: number[]) => [b, -a], rotL = ([a, b]: number[]) => [-b, a];
            for (let k = 0; k < h0; k++) hd = rotR(hd);
            for (const l of legs) { px += hd[0] * l.dist; py += hd[1] * l.dist; hd = l.turn === 1 ? rotR(hd) : rotL(hd); }
            const ns = py > 0 ? "North" : py < 0 ? "South" : "", ew = px > 0 ? "East" : px < 0 ? "West" : "";
            return (ns && ew ? `${ns}-${ew}` : ns || ew) === name && px === x && py === y; },
        });
      },
    ],
  },

  "blood-relations": {
    Medium: [
      (r) => {
        const male = r.pick([true, false]), speaker = mk(male), hs = chain(r, 2), nm = male ? "Arjun" : "Meera";
        let cur = speaker; for (const h of hs) cur = h.apply(cur);
        const ans = relationLabel(speaker, cur);
        return mcq(r, {
          q: `Introducing a person, ${nm} says, "This person is the ${hs[1].text} of my ${hs[0].text}." How is the person related to ${nm}?`,
          ans, bad: RELS.filter((o) => o !== ans), why: `Follow the chain from ${nm}: ${nm} → ${hs[0].text} → ${hs[1].text}. On the family tree that person is ${nm}'s ${ans}.`,
          trap: `each "of" moves one step from the PREVIOUS person, not from ${nm}.`,
          proof: () => relationByPath(speaker, cur) === ans && ans !== "other" && ans !== "unknown",
        });
      },
    ],
    Hard: [
      (r) => {
        const male = r.pick([true, false]), speaker = mk(male), hs = chain(r, 3), nm = male ? "Vikram" : "Priya";
        let cur = speaker; for (const h of hs) cur = h.apply(cur);
        const ans = relationLabel(speaker, cur);
        return mcq(r, {
          q: `${nm} points to a photograph and says, "This person is the ${hs[2].text} of the ${hs[1].text} of my ${hs[0].text}." How is the person in the photograph related to ${nm}?`,
          ans, bad: RELS.filter((o) => o !== ans), why: `Build the tree step by step: ${nm} → ${hs[0].text} → ${hs[1].text} → ${hs[2].text}. The person is ${nm}'s ${ans}.`,
          trap: `a "brother of my father" is an uncle, but the "son of my uncle" is a cousin; track each step on the tree.`,
          proof: () => relationByPath(speaker, cur) === ans && ans !== "other" && ans !== "unknown",
        });
      },
    ],
  },
};

void cnt;

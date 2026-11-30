// Shared helpers for the upgraded (multi-step, scenario-based) Quantitative Aptitude templates.
// Distractors come from NAMED common mistakes, and every maker supplies a `proof` that re-derives
// the answer by a different method so scripts/verify-quant-plus.ts can check it over hundreds of seeds.
import { fmt, gcd, near, type DataSpec, type RawQ, type Rng } from "./core";

export const NAMES = ["Aarav", "Priya", "Rohan", "Meera", "Karthik", "Sneha", "Imran", "Divya", "Arjun", "Neha", "Vikram", "Ananya", "Rahul", "Kavya", "Suresh", "Isha", "Harsha", "Pooja", "Nikhil", "Lakshmi"];
export const names = (r: Rng, n: number) => r.shuffle(NAMES).slice(0, n);
export const inr = (x: number) => `₹${fmt(x)}`;
export const r2 = (x: number) => Math.round(x * 100) / 100;
export const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
export const ratio = (a: number, b: number) => { const g = gcd(a, b); return `${a / g}:${b / g}`; };
export const clock = (mins: number) => { const m = ((Math.round(mins) % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 === 0 ? 12 : h % 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };

export interface Spec {
  q: string;
  ans: number | string;
  /** Plausible wrong answers, each the result of a specific mistake. */
  bad: (number | string)[];
  f?: (x: number) => string;
  why: string;
  /** One line naming the trap the distractors play on. */
  trap?: string;
  proof: () => boolean;
  min?: number;
  code?: string;
  data?: DataSpec;
}

const rd = (x: number) => Math.round(x * 1e6) / 1e6;
/** Terminating values keep their digits (up to 6 places); recurring ones are shown to 2 places. */
const disp = (x: number) => (Math.abs(rd(x) - x) < 1e-9 ? rd(x) : r2(x));
const decimals = (x: number) => { const t = String(disp(x)); return t.includes(".") ? t.split(".")[1].length : 0; };
const tidy = (t: string) => t.replace(/\d+\.\d{8,}/g, (m) => String(r2(Number(m))));

export function mcq(r: Rng, s: Spec): RawQ {
  const f = s.f ?? ((x: number) => fmt(x));
  const show = (x: number | string) => (typeof x === "number" ? f(disp(x)) : x);
  const correct = show(s.ans);
  const seen = new Set([correct]);
  const clean: string[] = [], messy: string[] = [];
  // A distractor that looks "messier" than the answer (more decimal places) gives the answer away, so prefer ones that look alike.
  const maxDec = typeof s.ans === "number" ? decimals(s.ans) : 0;
  for (const b of r.shuffle(s.bad)) {
    if (typeof b === "number" && (!Number.isFinite(b) || (s.min !== undefined && b < s.min) || (s.min === undefined && typeof s.ans === "number" && s.ans > 0 && b <= 0))) continue;
    const t = show(b);
    if (seen.has(t)) continue;
    seen.add(t);
    (typeof b === "number" && decimals(b) > maxDec ? messy : clean).push(t);
  }
  if (clean.length < 3 && typeof s.ans === "number") {
    for (const v of near(r, s.ans, { min: s.min })) {
      const t = show(Math.round(v * 10 ** maxDec) / 10 ** maxDec);
      if (!seen.has(t)) { seen.add(t); clean.push(t); }
    }
  }
  const wrong = [...clean, ...messy].slice(0, 3);
  return { q: tidy(s.q), correct, wrong, explanation: tidy(s.trap ? `${s.why} Trap: ${s.trap}` : s.why), proof: () => (typeof s.ans === "number" ? shownMatches(correct, s.ans) : true) && s.proof(), code: s.code, data: s.data };
}

/** The displayed correct answer must equal the computed one (to 2 decimals if it is a recurring value, exactly if it terminates). */
function shownMatches(shown: string, ans: number): boolean {
  const n = Number(shown.replace(/[^0-9.\-]/g, ""));
  if (!Number.isFinite(n)) return false;
  return Math.abs(rd(ans) - ans) < 1e-9 ? Math.abs(n - ans) < 1e-9 : Math.abs(n - ans) <= 0.005 + 1e-9;
}

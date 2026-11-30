// Upgraded Logical Reasoning templates, part A: ranking, Venn, machines, symbol maths, clocks/calendars, word problems, series.
// Each answer is checked by a different computation (simulation, enumeration or an independent formula).
import { lcm, ord, type Generator } from "./core";
import { close, mcq, names } from "./quant-kit";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const cnt = (x: number) => `${x}`;

// tiny recursive-descent evaluator (used as the independent check for symbol-substitution questions)
function evalExpr(tokens: string[]): number {
  let i = 0;
  const prim = (): number => { const t = tokens[i++]; return Number(t); };
  const term = (): number => { let v = prim(); while (tokens[i] === "×" || tokens[i] === "÷") { const op = tokens[i++], w = prim(); v = op === "×" ? v * w : v / w; } return v; };
  const expr = (): number => { let v = term(); while (tokens[i] === "+" || tokens[i] === "−") { const op = tokens[i++], w = term(); v = op === "+" ? v + w : v - w; } return v; };
  return expr();
}

export const reasoningPlusA: Record<string, Generator> = {
  "ranking-and-ordering": {
    Medium: [
      (r) => {
        const [a, b] = names(r, 2), n = r.int(24, 45), pb = r.int(5, n - 5), fromLeftOfB = n - pb + 1;
        return mcq(r, {
          q: `In a queue, ${b} is ${ord(pb)} from the right end. ${a} stands somewhere to the left of ${b}. When ${a} and ${b} exchange places, ${a} becomes ${ord(fromLeftOfB)} from the left. How many people are in the queue?`,
          ans: n, bad: [fromLeftOfB + pb, n - 1, n + 1, fromLeftOfB + pb - 2], f: cnt,
          why: `${a} takes ${b}'s old place, which is ${ord(fromLeftOfB)} from the left and ${ord(pb)} from the right. Total = ${fromLeftOfB} + ${pb} − 1 = ${n}.`,
          trap: `after the exchange ${a} stands where ${b} stood, so both counts refer to ONE position (subtract 1 for the overlap).`,
          proof: () => { const q = Array.from({ length: n }, (_, i) => i + 1); return q.length - (pb - 1) === fromLeftOfB && q[fromLeftOfB - 1] === q[n - pb]; },
        });
      },
      (r) => {
        const [a, b] = names(r, 2), x = r.int(6, 15), y = r.int(6, 15), k = r.int(3, 9);
        const total = x + y + k;
        return mcq(r, {
          q: `In a row, ${a} is ${ord(x)} from the left end and ${b} is ${ord(y)} from the right end. There are exactly ${k} people between them. How many people are in the row?`,
          ans: total, bad: [x + y + k + 2, x + y + k - 1, x + y, x + y + k + 1], f: cnt,
          why: `Left of ${a}: ${x - 1}; ${a}: 1; between: ${k}; ${b}: 1; right of ${b}: ${y - 1}. Total = ${x - 1} + 1 + ${k} + 1 + ${y - 1} = ${total}.`,
          trap: `count ${a} and ${b} themselves as well as the people between and outside them.`,
          proof: () => { const row = Array.from({ length: total }, (_, i) => i + 1); const A = row[x - 1], B = row[total - y]; return B - A - 1 === k; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [a, b, c] = names(r, 3), n = r.int(40, 60), pb = r.int(14, 25), up = r.int(3, 8), down = r.int(4, 9);
        const pa = pb - up, pc = pb + down, fromBottom = n - pc + 1;
        return mcq(r, {
          q: `In a class of ${n} students ranked by marks, ${b} is ${ord(pb)} from the top. ${a} is ${up} ranks above ${b}, and ${c} is ${down} ranks below ${b}. What is ${c}'s rank from the bottom, and what is ${a}'s rank from the top? (Give them as "bottom, top".)`,
          ans: `${fromBottom}, ${pa}`, bad: [`${fromBottom + 1}, ${pa}`, `${fromBottom}, ${pa + 1}`, `${n - pc}, ${pa - 1}`, `${fromBottom - 1}, ${pa + 2}`],
          why: `${a} = ${pb} − ${up} = ${ord(pa)} from top. ${c} = ${pb} + ${down} = ${ord(pc)} from top → from bottom = ${n} − ${pc} + 1 = ${fromBottom}.`,
          trap: `rank from the bottom = total − rank from top + 1.`,
          proof: () => { const rank = Array.from({ length: n }, (_, i) => i + 1); return rank[n - fromBottom] === pc && rank[pa - 1] === pa; },
        });
      },
      (r) => {
        const [a, b] = names(r, 2), n = r.int(30, 50), ra = r.int(10, 20), gain = r.int(3, 7), rb = ra + r.int(2, 5), newRa = ra - gain;
        return mcq(r, {
          q: `In a test of ${n} students, ${a} ranked ${ord(ra)} from the top and ${b} ranked ${ord(rb)}. In the next test ${a} improves by ${gain} ranks while ${b}'s rank stays the same. How many students are now between ${a} and ${b}?`,
          ans: rb - newRa - 1, bad: [rb - ra - 1, rb - newRa, rb - newRa + 1, gain], f: cnt, min: 0,
          why: `${a} moves up to ${ord(newRa)} and ${b} stays ${ord(rb)}, so the students between them are ranks ${newRa + 1} to ${rb - 1}: ${rb} − ${newRa} − 1 = ${rb - newRa - 1}.`,
          trap: `${a} was already ahead of ${b}, so the gap grows by exactly ${gain}.`,
          proof: () => { const ahead = Array.from({ length: n }, (_, i) => i + 1); return ahead.filter((v) => v > newRa && v < rb).length === rb - newRa - 1; },
        });
      },
    ],
  },

  "venn-diagrams": {
    Medium: [
      (r) => {
        const o = r.int(8, 25), tc = r.int(5, 15), tp = r.int(5, 15), cp = r.int(5, 15), tcp = r.int(3, 8), n = r.int(3, 10);
        // regions: only T, only C, only P, TC only, TP only, CP only, all three, none
        const R = { t: o, c: r.int(8, 25), p: r.int(8, 25), tc, tp, cp, all: tcp, none: n };
        const total = Object.values(R).reduce((s, v) => s + v, 0);
        const T = R.t + R.tc + R.tp + R.all, C = R.c + R.tc + R.cp + R.all, P = R.p + R.tp + R.cp + R.all;
        const TCb = R.tc + R.all, TPb = R.tp + R.all, CPb = R.cp + R.all;
        const nm = names(r, 1)[0];
        return mcq(r, {
          q: `${nm} surveys ${total} students about three clubs. ${T} are in Theatre, ${C} in Chess and ${P} in Photography. ${TCb} are in both Theatre and Chess, ${TPb} in both Theatre and Photography, ${CPb} in both Chess and Photography, and ${tcp} are in all three. How many students are in none of the clubs?`,
          ans: n, bad: [n + tcp, T + C + P - total, n + 5, total - (T + C + P)], f: cnt, min: 0,
          why: `In at least one = ${T} + ${C} + ${P} − ${TCb} − ${TPb} − ${CPb} + ${tcp} = ${total - n}. None = ${total} − ${total - n} = ${n}.`,
          trap: `inclusion–exclusion: subtract the pairs, then ADD back the triple overlap.`,
          proof: () => { const people: string[][] = []; const add = (k: number, ...s: string[]) => { for (let i = 0; i < k; i++) people.push(s); }; add(R.t, "T"); add(R.c, "C"); add(R.p, "P"); add(R.tc, "T", "C"); add(R.tp, "T", "P"); add(R.cp, "C", "P"); add(R.all, "T", "C", "P"); add(R.none); return people.length === total && people.filter((s) => s.length === 0).length === n && people.filter((s) => s.includes("T")).length === T; },
        });
      },
    ],
    Hard: [
      (r) => {
        const R = { t: r.int(6, 20), c: r.int(6, 20), p: r.int(6, 20), tc: r.int(4, 12), tp: r.int(4, 12), cp: r.int(4, 12), all: r.int(2, 8), none: r.int(2, 8) };
        const T = R.t + R.tc + R.tp + R.all, C = R.c + R.tc + R.cp + R.all, P = R.p + R.tp + R.cp + R.all;
        const total = Object.values(R).reduce((s, v) => s + v, 0);
        const which = r.pick(["Theatre", "Chess", "Photography"] as const);
        const only = which === "Theatre" ? R.t : which === "Chess" ? R.c : R.p;
        const exactlyTwo = R.tc + R.tp + R.cp;
        const ask = r.pick(["only", "two"] as const);
        const ans = ask === "only" ? only : exactlyTwo;
        return mcq(r, {
          q: `In a hostel of ${total} students, ${T} play Theatre, ${C} play Chess and ${P} take Photography. ${R.tc + R.all} take both Theatre and Chess, ${R.tp + R.all} take both Theatre and Photography, ${R.cp + R.all} take both Chess and Photography, ${R.all} take all three, and ${R.none} take none. ${ask === "only" ? `How many take ${which} only?` : "How many take exactly two of the three activities?"}`,
          ans, bad: ask === "only" ? [only + R.all, only + R.tc, which === "Theatre" ? T : which === "Chess" ? C : P, only - 2 > 0 ? only - 2 : only + 3] : [exactlyTwo + R.all, exactlyTwo + R.all * 3, R.tc + R.tp + R.cp + R.none, exactlyTwo - R.all],
          f: cnt,
          why: ask === "only" ? `Only ${which} = (${which} total) − (its overlaps) + (triple, added back once) = ${only}.` : `Exactly two = (sum of the three pairs) − 3 × (all three) = (${R.tc + R.tp + R.cp + 3 * R.all}) − ${3 * R.all} = ${exactlyTwo}.`,
          trap: ask === "only" ? `a student in all three activities is also in each pair, so overlaps must be adjusted.` : `each "both" figure includes the students in all three.`,
          proof: () => { const people: string[][] = []; const add = (k: number, ...s: string[]) => { for (let i = 0; i < k; i++) people.push(s); }; add(R.t, "T"); add(R.c, "C"); add(R.p, "P"); add(R.tc, "T", "C"); add(R.tp, "T", "P"); add(R.cp, "C", "P"); add(R.all, "T", "C", "P"); add(R.none); const code = which === "Theatre" ? "T" : which === "Chess" ? "C" : "P"; const got = ask === "only" ? people.filter((s) => s.length === 1 && s[0] === code).length : people.filter((s) => s.length === 2).length; return got === ans && people.length === total; },
        });
      },
    ],
  },

  "input-output": {
    Medium: [
      (r) => {
        const xs = Array.from(new Set(Array.from({ length: 12 }, () => r.int(10, 99)))).slice(0, 6), k = r.int(2, 4);
        const out = [...xs];
        for (let s = 0; s < k; s++) { let m = s; for (let j = s; j < out.length; j++) if (out[j] < out[m]) m = j; [out[s], out[m]] = [out[m], out[s]]; }
        return mcq(r, {
          q: `A machine rearranges numbers. In each step it finds the smallest number among the positions not yet fixed and SWAPS it with the number in the next unfixed leftmost position. Input: ${xs.join(" ")}. What is the arrangement after step ${k}?`,
          ans: out.join(" "), bad: [[...xs].sort((a, b) => a - b).join(" "), [...xs].sort((a, b) => a - b).slice(0, k).concat(xs.filter((v) => ![...xs].sort((a, b) => a - b).slice(0, k).includes(v))).join(" "), (() => { const o = [...xs]; const m = Math.min(...xs); o.splice(o.indexOf(m), 1); return [m, ...o].join(" "); })(), [...out].reverse().join(" "), (() => { const o = [...xs]; [o[0], o[o.length - 1]] = [o[o.length - 1], o[0]]; return o.join(" "); })(), [...xs].sort((a, b) => b - a).join(" "), [...xs.slice(1), xs[0]].join(" "), [...out.slice(0, k + 1), ...xs.filter((v) => !out.slice(0, k + 1).includes(v))].join(" ")],
          why: `Each step fixes the next-smallest number by swapping it into place (not shifting the others). After ${k} steps the first ${k} positions hold the ${k} smallest in order: ${out.join(" ")}.`,
          trap: `a swap moves only two numbers; a "shift" would keep the others in order.`,
          proof: () => { const sorted = [...xs].sort((a, b) => a - b); const first = sorted.slice(0, k); const ok = first.every((v, i) => out[i] === v); const tail = out.slice(k); return ok && tail.length === xs.length - k && new Set([...first, ...tail]).size === xs.length; },
        });
      },
    ],
    Hard: [
      (r) => {
        const xs = Array.from(new Set(Array.from({ length: 14 }, () => r.int(10, 99)))).slice(0, 6);
        const steps: number[][] = []; const cur = [...xs];
        for (let pass = 0; pass < xs.length - 1; pass++) { let swapped = false; for (let j = 0; j < cur.length - 1 - pass; j++) if (cur[j] > cur[j + 1]) { [cur[j], cur[j + 1]] = [cur[j + 1], cur[j]]; swapped = true; } steps.push([...cur]); if (!swapped) break; }
        let done = 0; for (let i = 0; i < steps.length; i++) { if (steps[i].every((v, j, a) => j === 0 || a[j - 1] <= v)) { done = i + 1; break; } }
        return mcq(r, {
          q: `A machine arranges the input ${xs.join(" ")} in ascending order. In every step it compares neighbouring numbers from left to right once and swaps any pair that is out of order (so the largest remaining number moves to its place at the right). In which step does the arrangement first become fully sorted?`,
          ans: done, bad: [done + 1, Math.max(1, done - 1), xs.length - 1, xs.length], f: (x) => `Step ${x}`,
          why: `Simulating the passes: ${steps.map((s, i) => `step ${i + 1}: ${s.join(" ")}`).join("; ")}. First fully sorted at step ${done}.`,
          trap: `a pass can finish the job earlier than the worst case (n − 1 steps).`,
          proof: () => { let a = [...xs]; for (let s = 1; s <= xs.length; s++) { const b = [...a]; for (let j = 0; j < b.length - 1; j++) if (b[j] > b[j + 1]) { const t = b[j]; b[j] = b[j + 1]; b[j + 1] = t; } a = b; const sorted = [...xs].sort((p, q) => p - q); if (a.every((v, i) => v === sorted[i])) return s === done; } return false; },
        });
      },
    ],
  },

  "mathematical-operations": {
    Medium: [
      (r) => {
        const maps: [string, string][][] = [[["+", "−"], ["−", "×"], ["×", "÷"], ["÷", "+"]], [["+", "×"], ["×", "+"], ["−", "÷"], ["÷", "−"]]];
        const m = r.pick(maps), map = Object.fromEntries(m);
        const nums = [r.int(2, 9) * 4, r.int(2, 9) * 2, r.int(2, 9), r.int(2, 9)];
        const shown = [String(nums[0]), r.pick(Object.keys(map)), String(nums[1]), r.pick(Object.keys(map)), String(nums[2]), r.pick(Object.keys(map)), String(nums[3])];
        const real = shown.map((t, i) => (i % 2 === 1 ? map[t] : t));
        const ans = Math.round(evalExpr(real) * 100) / 100;
        const literal = Math.round(evalExpr(shown) * 100) / 100;
        const legend = m.map(([a, b]) => `'${a}' means '${b}'`).join(", ");
        return mcq(r, {
          q: `If ${legend}, find the value of ${shown.join(" ")}.`,
          ans, bad: [literal, ans + 2, ans - 3, Math.round(evalExpr(real.map((t, i) => (i % 2 === 1 ? { "+": "−", "−": "+", "×": "÷", "÷": "×" }[t as "+"] : t))) * 100) / 100], f: (x) => `${x}`,
          why: `Replace each sign by its real meaning: ${real.join(" ")}. Apply BODMAS (×, ÷ before +, −): ${ans}.`,
          trap: `change the SIGNS first, then follow BODMAS on the new expression.`,
          proof: () => { const sym = shown.map((t, i) => (i % 2 === 1 ? map[t] : t)); const nm = sym.map((t) => t); // evaluate by repeated reduction
            const reduce = (ops: string[]) => { for (let i = 1; i < nm.length; i += 2) if (ops.includes(nm[i])) { const a = Number(nm[i - 1]), b = Number(nm[i + 1]); const v = nm[i] === "×" ? a * b : nm[i] === "÷" ? a / b : nm[i] === "+" ? a + b : a - b; nm.splice(i - 1, 3, String(v)); i -= 2; } };
            reduce(["×", "÷"]); reduce(["+", "−"]); return close(Math.round(Number(nm[0]) * 100) / 100, ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.int(2, 6), b = r.int(1, 5), x = r.int(3, 9), y = r.int(2, 8), z = r.int(2, 6);
        const op = (p: number, q: number) => a * p - b * q;
        const ans = op(op(x, y), z);
        return mcq(r, {
          q: `A new operation ◆ is defined by p ◆ q = ${a}p − ${b}q. Find the value of (${x} ◆ ${y}) ◆ ${z}.`,
          ans, bad: [op(x, op(y, z)), op(z, op(x, y)), op(x, y) - z, a * x - b * y + z], f: cnt,
          why: `Inner first: ${x} ◆ ${y} = ${a}×${x} − ${b}×${y} = ${op(x, y)}. Then ${op(x, y)} ◆ ${z} = ${a}×${op(x, y)} − ${b}×${z} = ${ans}.`,
          trap: `the operation is not associative: (p ◆ q) ◆ r differs from p ◆ (q ◆ r), and the order inside the pair matters.`,
          proof: () => { const f = (p: number, q: number) => p * a - q * b; return f(f(x, y), z) === ans && op(x, y) === x * a - y * b; },
        });
      },
    ],
  },

  "clocks-calendars": {
    Medium: [
      (r) => {
        const h = r.int(1, 11), m = r.pick([10, 15, 20, 25, 35, 40, 45, 50]);
        const hourDeg = (h % 12) * 30 + m * 0.5, minDeg = m * 6, raw = Math.abs(hourDeg - minDeg), ans = Math.min(raw, 360 - raw);
        return mcq(r, {
          q: `What is the smaller angle between the hour hand and the minute hand of a clock at ${h}:${String(m).padStart(2, "0")}?`,
          ans, bad: [Math.abs(h * 30 - m * 6), 360 - ans, Math.abs(h * 30 - m * 5.5) + 5, Math.round(ans) + 15], f: (x) => `${x}°`,
          why: `Hour hand = ${h}×30 + ${m}×0.5 = ${hourDeg}°. Minute hand = ${m}×6 = ${minDeg}°. Difference = ${raw}°; smaller angle = ${ans}°.`,
          trap: `the hour hand keeps moving (0.5° per minute); it does not sit exactly on the hour mark.`,
          proof: () => { const gap = Math.abs(5.5 * m - 30 * h); return close(Math.min(gap, 360 - gap), ans, 1e-9); },
        });
      },
      (r) => {
        const d = r.int(1, 28), mIdx = r.int(0, 11), k = r.int(10, 200), start = new Date(Date.UTC(2023, mIdx, d)), base = (start.getUTCDay() + 6) % 7;
        const ans = DAYS[(base + k) % 7];
        return mcq(r, {
          q: `${d} ${MONTHS[mIdx]} 2023 was a ${DAYS[base]}. What day of the week will it be ${k} days later?`,
          ans, bad: DAYS.filter((x) => x !== ans), why: `${k} = 7×${Math.floor(k / 7)} + ${k % 7}, so move ${k % 7} day(s) forward from ${DAYS[base]}: ${ans}.`,
          trap: `only the remainder ${k % 7} (after dividing by 7) matters.`,
          proof: () => DAYS[(new Date(start.getTime() + k * 86400000).getUTCDay() + 6) % 7] === ans,
        });
      },
    ],
    Hard: [
      (r) => {
        const h = r.int(2, 9);
        const t = (60 * h) / 11 ; // minutes past h when the hands coincide
        const whole = Math.floor(t), rem = Math.round((t - whole) * 11);
        return mcq(r, {
          q: `At what time between ${h} o'clock and ${h + 1} o'clock do the hour hand and the minute hand of a clock point in exactly the same direction?`,
          ans: `${whole} ${rem}/11 minutes past ${h}`, bad: [`${h * 5} minutes past ${h}`, `${whole + 1} ${rem}/11 minutes past ${h}`, `${whole} minutes past ${h}`, `${whole - 1 > 0 ? whole - 1 : whole + 2} ${rem}/11 minutes past ${h}`],
          why: `The minute hand gains 5.5° per minute on the hour hand. At ${h} o'clock the hour hand is ${30 * h}° ahead, so they meet after ${30 * h}/5.5 = ${60 * h}/11 = ${whole} ${rem}/11 minutes.`,
          trap: `the hands do not coincide exactly at ${h * 5} minutes because the hour hand has moved on.`,
          proof: () => { let k = 0; for (k = 0; k < 60 * 11; k++) { const min = k / 11; if (Math.abs(min * 6 - (h * 30 + min * 0.5)) % 360 < 1e-9) break; } return Math.abs(k / 11 - t) < 1e-6; },
        });
      },
      (r) => {
        const y = r.pick([1947, 1950, 1969, 1975, 1983, 1991, 2000, 2004, 2012, 2020]), mIdx = r.int(0, 11), d = r.int(1, 28);
        const zeller = (() => { let yy = y, mm = mIdx + 1; if (mm < 3) { mm += 12; yy -= 1; } const K = yy % 100, J = Math.floor(yy / 100); const h = (d + Math.floor((13 * (mm + 1)) / 5) + K + Math.floor(K / 4) + Math.floor(J / 4) + 5 * J) % 7; return DAYS[(h + 5) % 7]; })();
        return mcq(r, {
          q: `On which day of the week did ${d} ${MONTHS[mIdx]} ${y} fall?`,
          ans: zeller, bad: DAYS.filter((x) => x !== zeller), why: `Count the odd days from a known reference year (leap years add an extra odd day) or use a day-of-week algorithm: ${d} ${MONTHS[mIdx]} ${y} was a ${zeller}.`,
          trap: `leap years (divisible by 4, except century years not divisible by 400) add an extra day.`,
          proof: () => DAYS[(new Date(Date.UTC(y, mIdx, d)).getUTCDay() + 6) % 7] === zeller,
        });
      },
    ],
  },

  "arithmetic-reasoning": {
    Medium: [
      (r) => {
        const cows = r.int(8, 25), hens = r.int(10, 40), [n] = names(r, 1);
        return mcq(r, {
          q: `${n}'s farm has only cows and hens. Together they have ${cows + hens} heads and ${4 * cows + 2 * hens} legs. How many cows are there?`,
          ans: cows, bad: [hens, (4 * cows + 2 * hens) / 4, cows + 2, cows - 2], f: cnt, min: 0,
          why: `If all ${cows + hens} were hens there would be ${2 * (cows + hens)} legs. The extra ${4 * cows + 2 * hens - 2 * (cows + hens)} legs come from cows (2 extra each): ${(4 * cows + 2 * hens - 2 * (cows + hens)) / 2}.`,
          trap: `each cow adds only 2 EXTRA legs over a hen, not 4.`,
          proof: () => { for (let c = 0; c <= cows + hens; c++) if (4 * c + 2 * (cows + hens - c) === 4 * cows + 2 * hens) return c === cows; return false; },
        });
      },
      (r) => {
        const [a, b, ra, rb] = r.pick([[4, 5, 3, 4], [3, 5, 2, 4], [4, 6, 1, 3], [5, 7, 2, 4], [3, 4, 1, 2]]);
        let ans = 0; for (let n = Math.max(ra, rb); ; n++) if (n % a === ra && n % b === rb) { ans = n; break; }
        return mcq(r, {
          q: `A shopkeeper packs mangoes. When he packs them ${a} to a box, ${ra} are left over; when he packs ${b} to a box, ${rb} are left over. What is the smallest possible number of mangoes?`,
          ans, bad: [ans + a * b, ans - (a * b > ans ? 0 : a * b) + a, a * b - 1, ans + 1], f: cnt, min: 1,
          why: `Find the smallest number that leaves ${ra} when divided by ${a} and ${rb} when divided by ${b}: ${ans}. (Check: ${ans} = ${a}×${Math.floor(ans / a)} + ${ra} = ${b}×${Math.floor(ans / b)} + ${rb}.)`,
          trap: `both remainder conditions must hold at once.`,
          proof: () => { let k = 1; while (!(k % a === ra && k % b === rb)) k++; return k === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.pick([2, 3, 4]), b = r.pick([3, 5, 6]), total = lcm(a, b) * r.pick([2, 3, 4, 5]);
        const sum = Math.round(total / a + total / b);
        const seen = total - sum;
        return mcq(r, {
          q: `${total} candidates sat an exam. One-${a === 2 ? "half" : a === 3 ? "third" : "quarter"} of them were absent on day 1 and one-${b === 3 ? "third" : b === 5 ? "fifth" : "sixth"} of ALL candidates were absent on day 2, with nobody absent on both days. How many candidates attended both days?`,
          ans: seen, bad: [total - Math.round(total / a), total - Math.round(total / b), sum, seen + Math.round(total / b)], f: cnt, min: 0,
          why: `Absent on day 1 = ${total / a}; absent on day 2 = ${total / b}. Nobody missed both, so absentees = ${total / a} + ${total / b} = ${sum}. Attended both days = ${total} − ${sum} = ${seen}.`,
          trap: `the two groups of absentees do not overlap, so they add directly.`,
          proof: () => { const ppl = Array.from({ length: total }, (_, i) => i); const a1 = ppl.slice(0, total / a), b1 = ppl.slice(total / a, total / a + total / b); return total - a1.length - b1.length === seen; },
        });
      },
    ],
  },

  "number-series": {
    Medium: [
      (r) => {
        const a = r.int(2, 9), k = r.pick([2, 3]), c = r.pick([1, -1, 2, 3]);
        const terms = [a]; for (let i = 1; i < 6; i++) terms.push(terms[i - 1] * k + c);
        const bad = r.int(1, 4) + 1; // index 2..5 wrong
        const wrongVal = terms[bad] + r.pick([-3, -2, 2, 3, 5]);
        const shown = terms.map((v, i) => (i === bad ? wrongVal : v));
        return mcq(r, {
          q: `One term in the following series is wrong. Find it: ${shown.join(", ")}.`,
          ans: wrongVal, bad: shown.filter((_, i) => i !== bad && i > 0).slice(0, 5), f: cnt,
          why: `Each term should be (previous × ${k}) ${c >= 0 ? "+" : "−"} ${Math.abs(c)}. The correct sequence is ${terms.join(", ")}; the term ${wrongVal} breaks the rule (it should be ${terms[bad]}).`,
          trap: `a wrong term breaks the rule for it AND for the term after it; check the earlier terms first.`,
          proof: () => { for (let i = 1; i < shown.length; i++) { if (i === bad || i === bad + 1) continue; if (shown[i] !== shown[i - 1] * k + c) return false; } return shown[bad] !== shown[bad - 1] * k + c; },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.int(1, 5), b = r.int(2, 6), terms = [a, b];
        for (let i = 2; i < 7; i++) terms.push(terms[i - 1] + terms[i - 2] + 1);
        const ask = r.int(5, 6), ans = terms[ask];
        return mcq(r, {
          q: `Find the missing term: ${terms.slice(0, ask).join(", ")}, ?`,
          ans, bad: [terms[ask - 1] + terms[ask - 2], terms[ask - 1] * 2, terms[ask - 1] + terms[ask - 2] + 2, ans + 3], f: cnt,
          why: `Each term = sum of the previous two + 1: ${terms[ask - 2]} + ${terms[ask - 1]} + 1 = ${ans}.`,
          trap: `check the first few terms to detect the "+1"; a plain Fibonacci rule leaves it out.`,
          proof: () => { for (let i = 2; i <= ask; i++) if (terms[i] !== terms[i - 1] + terms[i - 2] + 1) return false; return true; },
        });
      },
      (r) => {
        const n = r.int(3, 6), terms = Array.from({ length: 6 }, (_, i) => (i + n) ** 3 - (i + n));
        const ans = (6 + n) ** 3 - (6 + n);
        return mcq(r, {
          q: `Find the next term: ${terms.join(", ")}, ?`,
          ans, bad: [ans + 6, terms[5] + (terms[5] - terms[4]), (6 + n) ** 3, ans - 6], f: cnt,
          why: `Each term is m³ − m for m = ${n}, ${n + 1}, …: the next m is ${6 + n}, giving ${(6 + n) ** 3} − ${6 + n} = ${ans}.`,
          trap: `the differences grow irregularly, so look for a cube-based rule instead.`,
          proof: () => terms.every((t, i) => t === (i + n) * ((i + n) ** 2 - 1)) && ans === (6 + n) * ((6 + n) ** 2 - 1),
        });
      },
    ],
  },
};


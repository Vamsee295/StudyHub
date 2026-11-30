// Upgraded Quant templates, wave 2: extra Medium/Hard shapes for the most-tested placement topics and the thinnest lessons.
import { fmt, gcd, lcm, nCr, type DataSpec, type Generator } from "./core";
import { close, inr, mcq, names, r2, ratio } from "./quant-kit";

const kmh = (x: number) => `${fmt(x)} km/h`;
const cnt = (x: number) => `${x}`;
const pct = (x: number) => `${x}%`;
const frac = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const perms = <T,>(arr: T[]): T[][] => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));

export const quantPlusE: Record<string, Generator> = {
  percentages: {
    Medium: [
      (r) => {
        const x = r.pick([10, 20, 25, 50, 100]), ans = (x / (100 + x)) * 100, [n] = names(r, 1);
        return mcq(r, {
          q: `The price of cooking oil goes up by ${x}%. By what percentage must ${n}'s family cut its consumption so that the monthly spending on oil stays exactly the same?`,
          ans, bad: [x, 100 - x, x / 2, (x / (100 - x)) * 100], f: pct,
          why: `New price = ${100 + x}% of old. Spending is price × quantity, so the quantity must fall to 100/${100 + x} of its old value: a reduction of ${r2(ans)}%.`,
          trap: `the cut is measured on the OLD consumption, so it is smaller than ${x}%.`,
          proof: () => { const p0 = 100, q0 = 10, p1 = p0 * (1 + x / 100), q1 = (p0 * q0) / p1; return close(((q0 - q1) / q0) * 100, ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.pick([25, 20, 50]), b = r.pick([20, 10, 40]), ans = (1 + a / 100) * (1 - b / 100) * 100;
        return mcq(r, {
          q: `Arjun's monthly salary is ${a}% more than Bhavna's, and Bhavna's salary is ${b}% less than Chitra's. Arjun's salary is what percentage of Chitra's?`,
          ans, bad: [100 + a - b, 100 + a, 100 - b, ans + 5], f: pct,
          why: `Take Chitra = 100. Bhavna = ${100 - b}. Arjun = ${100 - b} × ${100 + a}/100 = ${r2(ans)}. So Arjun is ${r2(ans)}% of Chitra.`,
          trap: `each percentage is on a different base, so they cannot be added.`,
          proof: () => { const C = 1000, B = C - (C * b) / 100, A = B + (B * a) / 100; return close((A / C) * 100, ans, 1e-9); },
        });
      },
    ],
  },
  "profit-and-loss": {
    Medium: [
      (r) => {
        const M = r.pick([2000, 2500, 4000, 5000]), d1 = r.pick([10, 20, 25]), d2 = r.pick([10, 20, 25]), ans = (M * (100 - d1) * (100 - d2)) / 10000;
        return mcq(r, {
          q: `A tablet is marked at ${inr(M)}. A festival offer gives ${d1}% off, and paying by card gives a further ${d2}% off the discounted price. What does the customer pay?`,
          ans, bad: [(M * (100 - d1 - d2)) / 100, M - (M * d1) / 100, (M * (100 - d1)) / 100 - d2, (M * (100 - d2) * (100 - d2)) / 10000], f: inr,
          why: `Pay = ${M} × ${100 - d1}% × ${100 - d2}% = ${ans}.`,
          trap: `${d1}% + ${d2}% = ${d1 + d2}% is not the combined discount.`,
          proof: () => { let p = M; p -= (p * d1) / 100; p -= (p * d2) / 100; return close(p, ans, 1e-6); },
        });
      },
    ],
    Hard: [
      (r) => {
        const w = r.pick([800, 750, 600, 500, 900]), ans = ((1000 - w) / w) * 100;
        return mcq(r, {
          q: `A grocer claims to sell rice at cost price, but uses a faulty weight of ${w} g in place of 1 kg. What is his actual profit percentage?`,
          ans, bad: [((1000 - w) / 1000) * 100, (w / 1000) * 100, ((1000 - w) / w) * 100 / 2, ((1000 - w) / w) * 100 + 5], f: pct,
          why: `He gives only ${w} g but charges for 1000 g. Gain on ${w} g of goods = ${1000 - w} g worth. Profit % = ${1000 - w}/${w} × 100 = ${r2(ans)}%.`,
          trap: `the percentage is on what he actually gives (${w} g), not on the 1000 g he charges for.`,
          proof: () => { const costPerG = 1, got = 1000 * costPerG, spent = w * costPerG; return close(((got - spent) / spent) * 100, ans, 1e-9); },
        });
      },
    ],
  },
  "time-speed-distance": {
    Medium: [
      (r) => {
        const D = r.pick([120, 180, 240, 300]), [va, vb] = r.pick([[40, 60], [30, 60], [45, 75], [50, 70]]);
        const ans = (D * va) / (va + vb);
        return mcq(r, {
          q: `Two towns are ${D} km apart. A bus leaves the first town at ${va} km/h and a car leaves the second at ${vb} km/h at the same time, driving towards each other. How far from the first town do they meet?`,
          ans, bad: [(D * vb) / (va + vb), D / 2, D - va, (D * va) / vb], f: (x) => `${fmt(x)} km`,
          why: `They close at ${va + vb} km/h, so they meet after ${fmt(D / (va + vb))} h. The bus has travelled ${va} × ${fmt(D / (va + vb))} = ${fmt(ans)} km.`,
          trap: `the faster vehicle covers more of the distance, so they do not meet at the midpoint.`,
          proof: () => { let t = 0; while ((va + vb) * t < D - 1e-9) t += 1 / 600; return Math.abs(va * t - ans) < 0.5; },
        });
      },
    ],
    Hard: [
      (r) => {
        let t1 = 6, t2 = 4, x = 10, v = 20;
        for (let g = 0; g < 600; g++) { t1 = r.int(4, 12); t2 = r.int(2, t1 - 1); x = r.pick([5, 10, 15, 20]); if ((x * t2) % (t1 - t2) === 0) { v = (x * t2) / (t1 - t2); break; } }
        const D = v * t1;
        return mcq(r, {
          q: `A courier van takes ${t1} hours to cover a certain distance. If it increased its speed by ${x} km/h, it would take only ${t2} hours. What is the distance?`,
          ans: D, bad: [v * t2, x * t1, ((v + x) * t1), x * t2 * t1 / (t1 + t2)], f: (y) => `${fmt(y)} km`,
          why: `Same distance: ${t1}v = ${t2}(v + ${x}) → v = ${v} km/h. Distance = ${v} × ${t1} = ${D} km.`,
          trap: `the distance is unchanged, so equate v·${t1} with (v + ${x})·${t2}.`,
          proof: () => close(v * t1, (v + x) * t2) && close(D, (v + x) * t2),
        });
      },
    ],
  },
  trains: {
    Medium: [
      (r) => {
        const v = r.pick([10, 12, 15, 20]), t = r.int(8, 15), L = v * t, P = v * r.int(10, 30);
        return mcq(r, {
          q: `A ${L} m long train passes a signal post in ${t} seconds. How long will it take to cross a ${P} m long platform at the same speed?`,
          ans: (L + P) / v, bad: [P / v, (L + P) / (v * 2), t + P / v + 5, (L * P) / (v * 10)], f: (x) => `${x} seconds`,
          why: `Speed = ${L}/${t} = ${v} m/s. To cross the platform it covers ${L} + ${P} = ${L + P} m → ${(L + P) / v} s.`,
          trap: `the train must travel its own length plus the platform length.`,
          proof: () => { let d = 0, s = 0; while (d < L + P) { d += v; s++; } return s === (L + P) / v; },
        });
      },
    ],
    Hard: [
      (r) => {
        let v1 = 10, v2 = 5, t1 = 8, t2 = 15, t = 0;
        for (let g = 0; g < 500; g++) {
          v1 = r.pick([10, 15, 20]); v2 = r.pick([5, 8, 12, 25]); t1 = r.pick([8, 10, 12]); t2 = r.pick([15, 18, 20]);
          t = (v1 * t1 + v2 * t2) / (v1 + v2);
          if (v1 !== v2 && t > t1 && t < t2) break;
        }
        return mcq(r, {
          q: `Two trains running in opposite directions on parallel tracks cross each other in ${r2(t)} seconds. The first train passes a pole in ${t1} seconds and the second passes the same pole in ${t2} seconds. What is the ratio of the speed of the first train to that of the second?`,
          ans: ratio(v1, v2), bad: [ratio(v2, v1), ratio(t1, t2), ratio(t2, t1), ratio(v1 + 1, v2), ratio(v1, v2 + 1), ratio(v1 * 2 + 1, v2 * 2 - 1)],
          why: `Lengths: L₁ = v₁×${t1}, L₂ = v₂×${t2}. Crossing: (L₁ + L₂)/(v₁ + v₂) = ${r2(t)} → v₁(${r2(t - t1)}) = v₂(${r2(t2 - t)}). So v₁ : v₂ = ${ratio(v1, v2)}.`,
          trap: `the speed ratio is NOT the inverse ratio of the pole times, because the lengths differ.`,
          proof: () => close((t - t1) * v1, (t2 - t) * v2, 1e-9),
        });
      },
    ],
  },
  "time-and-work": {
    Medium: [
      (r) => {
        const [a, b] = names(r, 2), da = r.pick([10, 12, 15, 20]), half = r.pick([true, false]), dB = r.pick([10, 15, 20, 30]);
        const A = half ? da * 2 : da, B = dB, total = 1 / (1 / A + 1 / B);
        return mcq(r, {
          q: `${a} can finish ${half ? "half of a" : "a"} job in ${da} days, and ${b} alone can complete the full job in ${dB} days. In how many days can they complete the full job working together?`,
          ans: total, bad: [(A + B) / 2, A + B, B - A, (A * B) / (A + B) + 2], f: (x) => `${fmt(x)} days`,
          why: `${a}'s full-job time = ${A} days (rate 1/${A}); ${b}: 1/${B}. Together: 1/${A} + 1/${B} per day → ${fmt(r2(total))} days.`,
          trap: `"${half ? "half of a" : "a"} job in ${da} days" gives the time for PART of the job; scale it to the full job first.`,
          proof: () => { const W = lcm(A, B); return close(W / (W / A + W / B), total, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        let x = 10, y = 15, W = 30, total = 0, found = false;
        for (let g = 0; g < 800 && !found; g++) {
          x = r.pick([6, 8, 10, 12, 15, 20]); y = r.pick([10, 12, 15, 20, 30, 24]); if (x === y) continue;
          W = lcm(x, y); const rA = W / x, rB = W / y; let done = 0, d = 0;
          while (done < W && d < 200) { d++; const rate = d % 2 === 1 ? rA : rB; if (done + rate >= W) { total = d - 1 + (W - done) / rate; done = W; } else done += rate; }
          if (total > 0 && (total * 2) % 1 === 0) found = true;
        }
        return mcq(r, {
          q: `A can complete a job in ${x} days and B in ${y} days. They work on alternate days, starting with A on day 1. How many days does it take to complete the job?`,
          ans: total, bad: [(x * y) / (x + y), Math.ceil(total), total + 1, (x + y) / 2], f: (z) => `${fmt(z)} days`,
          why: `Take the job as ${W} units: A does ${W / x}/day, B does ${W / y}/day. Over each 2-day cycle they do ${W / x + W / y}. Tracking the days until ${W} units are done gives ${fmt(total)} days.`,
          trap: `they work in turns, not together, so the combined daily rate does not apply.`,
          proof: () => { let units = 0, k = 0; const rA = W / x, rB = W / y; while (units < W && k < 100000) { const rate = Math.floor(k / 100) % 2 === 0 ? rA : rB; units += rate / 100; k++; } return Math.abs(k / 100 - total) <= 0.011; },
        });
      },
    ],
  },
  "ratio-proportion": {
    Medium: [
      (r) => {
        const [a, b] = r.pick([[3, 5], [4, 7], [5, 9], [2, 5]]), k = r.pick([200, 300, 500, 800]);
        const diff = (b - a) * k, total = (a + b) * k;
        return mcq(r, {
          q: `A prize pool is divided between two finalists in the ratio ${a}:${b}. The second finalist gets ${inr(diff)} more than the first. What is the total prize pool?`,
          ans: total, bad: [diff * (a + b), diff * b, total - k, diff + (a + b)], f: inr,
          why: `Difference ${b} − ${a} = ${b - a} parts = ${diff}, so 1 part = ${k}. Total = ${a + b} parts = ${total}.`,
          trap: `the given amount is the DIFFERENCE of shares, not one share.`,
          proof: () => (b * k) - (a * k) === diff && a * k + b * k === total,
        });
      },
    ],
    Hard: [
      (r) => {
        let p = 3, q = 4, m = 2, n = 1, u = 1, v = 1;
        for (let g = 0; g < 300; g++) { [p, q] = r.pick([[3, 4], [2, 5], [5, 3], [4, 7]]); m = r.int(2, 6); n = r.int(1, 4); u = r.int(1, 5); v = r.int(1, 3); if (u * p - v * q > 0) break; }
        const num = m * p + n * q, den = u * p - v * q;
        return mcq(r, {
          q: `The quantities x and y of two ingredients in a recipe are in the ratio ${p} : ${q}. Find the ratio (${m}x + ${n}y) : (${u}x − ${v}y).`,
          ans: ratio(num, den), bad: [ratio(m + n, Math.abs(u - v) || 1), ratio(m * q + n * p, Math.abs(u * q - v * p) || 1), ratio(num + 1, den), ratio(m * p, u * p)],
          why: `Put x = ${p}k and y = ${q}k. Numerator = ${m}×${p} + ${n}×${q} = ${num}; denominator = ${u}×${p} − ${v}×${q} = ${den}. Ratio = ${ratio(num, den)}.`,
          trap: `substitute x and y with the ratio's terms in the right order.`,
          proof: () => { const X = p * 7, Y = q * 7; return (m * X + n * Y) * den === (u * X - v * Y) * num; },
        });
      },
    ],
  },
  averages: {
    Medium: [
      (r) => {
        const n = r.pick([6, 8, 10, 12]), A = r.pick([50, 60, 72]), old = r.int(40, 60), nw = old + r.pick([12, 18, 24, 30]);
        const ans = (n * A - old + nw) / n;
        return mcq(r, {
          q: `The average weight of a rowing team of ${n} athletes is ${A} kg. One athlete weighing ${old} kg is replaced by a new athlete weighing ${nw} kg. What is the new average weight?`,
          ans, bad: [A, (n * A + nw) / (n + 1), A + (nw - old), (n * A - old) / (n - 1) + 1], f: (x) => `${fmt(x)} kg`,
          why: `Total changes by ${nw} − ${old} = ${nw - old}. New total = ${n * A} + ${nw - old} = ${n * A - old + nw}; average = ${fmt(r2(ans))}.`,
          trap: `a replacement changes the total but not the number of people.`,
          proof: () => { const arr = [...Array(n - 1).fill((n * A - old) / (n - 1)), nw]; return close(arr.reduce((s, v) => s + v, 0) / n, ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.pick([5, 6, 8]), A = r.pick([27, 30, 36]), B = A - r.pick([1, 2, 3]), ans = n * A - (n - 1) * B;
        return mcq(r, {
          q: `The average of ${n} numbers is ${A}. When one number is removed, the average of the remaining ${n - 1} numbers becomes ${B}. What is the number that was removed?`,
          ans, bad: [A - B, n * B - (n - 1) * A + 100, A * B / 10, ans + (n - 1)], f: cnt,
          why: `Total of all ${n} = ${n * A}; total of the other ${n - 1} = ${(n - 1) * B}. Removed number = ${n * A} − ${(n - 1) * B} = ${ans}.`,
          trap: `compare TOTALS, not averages: the removed number is a difference of totals.`,
          proof: () => (n * A - ans) / (n - 1) === B,
        });
      },
    ],
  },
  "simple-interest": {
    Medium: [
      (r) => {
        const P = r.pick([4000, 5000, 8000, 10000]), rate = r.pick([5, 8, 10]), t = r.pick([1.5, 2.5, 3.5, 4]), A = P + (P * rate * t) / 100;
        return mcq(r, {
          q: `${inr(P)} is invested at ${rate}% simple interest per annum and grows to ${inr(A)}. For how many years was it invested?`,
          ans: t, bad: [(A * 100) / (P * rate), t + 1, (A - P) / rate, t * 2], f: (x) => `${x} years`,
          why: `Interest = ${A} − ${P} = ${A - P}. Time = I × 100/(P × r) = ${A - P} × 100/(${P} × ${rate}) = ${t} years.`,
          trap: `use the INTEREST (${A - P}), not the amount, in the formula.`,
          proof: () => close(P + (P * rate * t) / 100, A),
        });
      },
    ],
    Hard: [
      (r) => {
        const P = r.pick([20000, 25000, 40000, 50000]), r1 = r.pick([6, 8, 9]), r2_ = r1 + r.pick([2, 3]), t = r.pick([2, 3, 4]);
        const G = (P * (r2_ - r1) * t) / 100;
        return mcq(r, {
          q: `Imran borrows a sum at ${r1}% simple interest and lends it to Divya at ${r2_}% simple interest. Over ${t} years he gains ${inr(G)} from the difference. What sum did he borrow?`,
          ans: P, bad: [(G * 100) / (r2_ * t), (G * 100) / (r1 * t), G / t, (G * 100) / ((r2_ + r1) * t)], f: inr,
          why: `Net gain rate = ${r2_} − ${r1} = ${r2_ - r1}% per year. P × ${r2_ - r1}% × ${t} = ${G} → P = ${P}.`,
          trap: `only the difference of the two rates produces the gain.`,
          proof: () => close((P * r2_ * t) / 100 - (P * r1 * t) / 100, G),
        });
      },
    ],
  },
  "compound-interest": {
    Medium: [
      (r) => {
        const P = r.pick([50000, 100000, 200000]), a = r.pick([10, 20]), b = r.pick([10, 20, 5]);
        const ans = (P * (100 + a) * (100 + b)) / 10000;
        return mcq(r, {
          q: `A town's population is ${fmt(P)}. It grows by ${a}% in the first year and by ${b}% in the second year. What is the population after two years?`,
          ans, bad: [P + (P * (a + b)) / 100, (P * (100 + (a + b) / 2) ** 2) / 10000, P * (1 + a / 100) + (P * b) / 100, ans - P / 10], f: (x) => fmt(x),
          why: `Population after two years = ${fmt(P)} × ${100 + a}/100 × ${100 + b}/100 = ${fmt(ans)}.`,
          trap: `the second year's growth is on the already-increased population.`,
          proof: () => { let p = P; p += (p * a) / 100; p += (p * b) / 100; return close(p, ans, 1e-6); },
        });
      },
    ],
    Hard: [
      (r) => {
        const P = 10000, rate = r.pick([5, 10, 20]);
        const ans = (P * rate * rate * (300 + rate)) / 1000000;
        return mcq(r, {
          q: `What is the difference between the compound interest (compounded yearly) and the simple interest on ${inr(P)} for 3 years at ${rate}% per annum?`,
          ans, bad: [(P * rate * rate) / 10000, ans * 2, (P * rate * 3) / 100 - ans, (P * rate * rate * (200 + rate)) / 1000000], f: inr,
          why: `Difference over 3 years = P(r/100)²(3 + r/100) = ${P} × ${(rate / 100) ** 2} × ${3 + rate / 100} = ${r2(ans)}.`,
          trap: `for 3 years the gap is bigger than the 2-year formula P(r/100)²; it includes interest-on-interest in years 2 and 3.`,
          proof: () => { const ci = P * (1 + rate / 100) ** 3 - P, si = (P * rate * 3) / 100; return close(ci - si, ans, 1e-6); },
        });
      },
    ],
  },
  "boats-and-streams": {
    Medium: [
      (r) => {
        const s = r.pick([2, 3, 4]), b = s + r.pick([5, 6, 7, 8]), t1 = r.pick([2, 3, 4]), t2 = r.pick([2, 3, 5]);
        const dUp = (b - s) * t1, dDown = (b + s) * t2;
        return mcq(r, {
          q: `A man rows ${dUp} km upstream in ${t1} hours and ${dDown} km downstream in ${t2} hours. What is the speed of the stream?`,
          ans: s, bad: [b, (dDown / t2 + dUp / t1) / 2, dDown / t2 - dUp / t1, s + 1], f: kmh,
          why: `Upstream speed = ${dUp}/${t1} = ${b - s}, downstream = ${dDown}/${t2} = ${b + s}. Stream = (${b + s} − ${b - s})/2 = ${s}.`,
          trap: `the stream speed is HALF the difference of the two speeds.`,
          proof: () => close((dDown / t2 - dUp / t1) / 2, s),
        });
      },
    ],
    Hard: [
      (r) => {
        let b = 8, s = 2, d1 = 0, d2 = 0, d3 = 0, d4 = 0;
        for (let g = 0; g < 400; g++) {
          b = r.int(6, 12); s = r.int(1, b - 3); const u = b - s, dn = b + s;
          d1 = u * r.int(2, 4); d2 = dn * r.int(2, 4); d3 = u * r.int(3, 6); d4 = dn * r.int(1, 3);
          if (d1 / u + d2 / dn !== d3 / u + d4 / dn) break;
        }
        const T1 = d1 / (b - s) + d2 / (b + s), T2 = d3 / (b - s) + d4 / (b + s);
        return mcq(r, {
          q: `A boat takes ${fmt(T1)} hours to go ${d1} km upstream and ${d2} km downstream. It takes ${fmt(T2)} hours to go ${d3} km upstream and ${d4} km downstream. What is the speed of the boat in still water?`,
          ans: b, bad: [s, b + s, b - s, (b + s + (b - s)) / 2 + 1], f: kmh,
          why: `Let upstream speed = u and downstream = d: ${d1}/u + ${d2}/d = ${fmt(T1)} and ${d3}/u + ${d4}/d = ${fmt(T2)}. Solving gives u = ${b - s}, d = ${b + s}. Boat speed = (u + d)/2 = ${b}.`,
          trap: `the answer asks for still-water speed, the average of u and d, not either of them.`,
          proof: () => close(d1 / (b - s) + d2 / (b + s), T1, 1e-9) && close(d3 / (b - s) + d4 / (b + s), T2, 1e-9),
        });
      },
    ],
  },
  "pipes-and-cisterns": {
    Medium: [
      (r) => {
        const [a, b, c] = r.pick([[20, 30, 60], [12, 15, 20], [10, 15, 30], [8, 24, 12]]);
        const W = lcm(lcm(a, b), c), net = W / a + W / b - W / c, ans = W / net;
        return mcq(r, {
          q: `Two inlet taps fill a tank in ${a} and ${b} minutes respectively, and a drain empties a full tank in ${c} minutes. If all three are opened together on an empty tank, how long will it take to fill?`,
          ans, bad: [(a + b + c) / 3, (a * b) / (a + b), (a * b * c) / (a * b + b * c + c * a), ans + 5], f: (x) => `${fmt(r2(x))} minutes`,
          why: `Per minute: 1/${a} + 1/${b} − 1/${c} = ${net}/${W}. Time = ${W}/${net} = ${fmt(r2(ans))} minutes.`,
          trap: `add the inlet rates and subtract the outlet rate before taking the reciprocal.`,
          proof: () => { let units = 0, t = 0; while (units < W) { units += net / 60; t += 1 / 60; } return Math.abs(t - ans) < 0.05; },
        });
      },
    ],
    Hard: [
      (r) => {
        let a = 12, b = 20, t = 2, W = 60, rA = 5, rB = 3, left = 0;
        for (let g = 0; g < 300; g++) { [a, b] = r.pick([[12, 20], [10, 15], [15, 30], [20, 30], [12, 24]]); t = r.pick([2, 3, 4, 5]); W = lcm(a, b); rA = W / a; rB = W / b; left = W - t * (rA + rB); if (left > 0) break; }
        const ans = t + left / rA;
        return mcq(r, {
          q: `Pipe A fills a tank in ${a} hours and pipe B in ${b} hours. Both are opened together, but B is closed after ${t} hours. How many hours in total does it take to fill the tank?`,
          ans, bad: [(a * b) / (a + b), a - t, t + left / rB, ans + 1], f: (x) => `${fmt(r2(x))} hours`,
          why: `Take the tank as ${W} units: A fills ${rA}/h, B ${rB}/h. In ${t} h together they fill ${t * (rA + rB)}; the remaining ${left} is filled by A alone in ${fmt(r2(left / rA))} h. Total = ${fmt(r2(ans))} h.`,
          trap: `after B closes only A's rate applies.`,
          proof: () => { let units = 0, h = 0; while (units < W - 1e-9 && h < 500) { units += (h < t ? rA + rB : rA) / 120; h += 1 / 120; } return Math.abs(h - ans) < 0.03; },
        });
      },
    ],
  },
  "mixtures-and-alligation": {
    Medium: [
      (r) => {
        const g = r.pick([10, 20, 25, 50]), ans = (g / (100 + g)) * 100;
        return mcq(r, {
          q: `A dishonest milkman sells diluted milk at the price of pure milk and thereby makes a profit of ${g}%. What percentage of the mixture he sells is water?`,
          ans, bad: [g, 100 - g, g / 2, (g / (100 - g)) * 100], f: (x) => `${r2(x)}%`,
          why: `Per ₹100 worth of milk he sells ${100 + g} units of mixture, so ${g} units are water. Water share = ${g}/${100 + g} = ${r2(ans)}%.`,
          trap: `the profit is measured on the milk cost; the water share is measured on the whole mixture.`,
          proof: () => { const milk = 100, water = milk * (g / 100); return close((water / (milk + water)) * 100, ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const [m1, w1] = r.pick([[3, 2], [4, 1], [2, 3]]), [m2, w2] = r.pick([[1, 4], [3, 1], [2, 1]]), [a, b] = r.pick([[1, 1], [2, 3], [3, 2]]);
        const q1 = a * (m1 + w1) * (m2 + w2), q2 = b * (m1 + w1) * (m2 + w2);
        const milk = (q1 * m1) / (m1 + w1) + (q2 * m2) / (m2 + w2), water = (q1 * w1) / (m1 + w1) + (q2 * w2) / (m2 + w2);
        return mcq(r, {
          q: `Vessel A holds milk and water in the ratio ${m1}:${w1}, and vessel B holds them in the ratio ${m2}:${w2}. Mixtures from A and B are poured together in the ratio ${a}:${b} (A : B). What is the ratio of milk to water in the new mixture?`,
          ans: ratio(milk, water), bad: [ratio(m1 + m2, w1 + w2), ratio(m1 * a + m2 * b, w1 * a + w2 * b), ratio(water, milk), ratio(milk + 1, water), ratio(m1 * b + m2 * a, w1 * b + w2 * a), ratio(milk, water + 1), ratio(milk + 2, water + 1)],
          why: `Take ${q1} units from A and ${q2} from B. Milk = ${fmt(milk)}, water = ${fmt(water)}. Ratio = ${ratio(milk, water)}.`,
          trap: `adding the ratio terms directly ignores that each vessel contributes a different TOTAL amount.`,
          proof: () => close(milk + water, q1 + q2, 1e-9) && close(milk / water, parseFloat(ratio(milk, water).split(":")[0]) / parseFloat(ratio(milk, water).split(":")[1]), 1e-9),
        });
      },
    ],
  },
  "problems-on-ages": {
    Medium: [
      (r) => {
        const s = r.int(10, 20), k = r.pick([2, 3, 4]), n = r.int(3, 8), f = k * (s + n) - n;
        return mcq(r, {
          q: `A father and his son have ages that add up to ${f + s}. After ${n} years the father will be exactly ${k} times as old as the son. How old is the son now?`,
          ans: s, bad: [f, s + n, f / k, (f + s) / (k + 1)], f: (x) => `${x} years`,
          why: `Sum now = ${f + s}; after ${n} years the sum is ${f + s + 2 * n} = (${k} + 1) × son's age then. Son then = ${(f + s + 2 * n) / (k + 1)}, so now ${s}.`,
          trap: `after ${n} years both ages grow by ${n}, so the SUM grows by ${2 * n}.`,
          proof: () => f + n === k * (s + n),
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.int(3, 8), k = r.pick([2, 3, 4]), b = r.int(n + 2, n + 12), a = k * (b - n) + n, d = a - b;
        return mcq(r, {
          q: `${n} years ago, A was ${k} times as old as B. If A is ${d} years older than B, how old is B now?`,
          ans: b, bad: [a, b - n, a - n, b + n], f: (x) => `${x} years`,
          why: `Let B be x now, A = x + ${d}. ${n} years ago: x + ${d} − ${n} = ${k}(x − ${n}). Solving gives x = ${b}.`,
          trap: `the age DIFFERENCE (${d}) never changes, but the ratio does.`,
          proof: () => a - n === k * (b - n) && a - b === d,
        });
      },
    ],
  },
  "number-system": {
    Medium: [
      (r) => {
        const n = r.int(4, 12), ans = [...Array(n).keys()].map((i) => i + 1).reduce((s, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return s + (f % 10); }, 0) % 10;
        return mcq(r, {
          q: `What is the unit digit of the sum 1! + 2! + 3! + … + ${n}! ?`,
          ans, bad: [(ans + 1) % 10, (ans + 3) % 10, (ans + 5) % 10, (ans + 7) % 10], f: cnt,
          why: `From 5! onward every factorial ends in 0, so only 1! + 2! + 3! + 4! = 1 + 2 + 6 + 24 = 33 matters (for n ≥ 4): unit digit ${ans}.`,
          trap: `factorials from 5! onward end in zero, so they add nothing to the unit digit.`,
          proof: () => { let sum = BigInt(0), f = BigInt(1); for (let k = 1; k <= n; k++) { f *= BigInt(k); sum += f; } return Number(sum % BigInt(10)) === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.pick([2, 4, 6]), b = r.pick([2, 4]), c = r.pick([2, 4]), N = 2 ** a * 3 ** b * 5 ** c;
        const ans = (Math.floor(a / 2) + 1) * (Math.floor(b / 2) + 1) * (Math.floor(c / 2) + 1);
        return mcq(r, {
          q: `How many positive factors of ${fmt(N)} (= 2^${a} × 3^${b} × 5^${c}) are perfect squares?`,
          ans, bad: [(a + 1) * (b + 1) * (c + 1), Math.floor(a / 2) * Math.floor(b / 2) * Math.floor(c / 2) + 1, (a / 2) * (b / 2) * (c / 2), ans + 2], f: cnt,
          why: `A square factor needs even exponents: for 2: ${Math.floor(a / 2) + 1} choices, for 3: ${Math.floor(b / 2) + 1}, for 5: ${Math.floor(c / 2) + 1}. Total = ${ans}.`,
          trap: `even exponents INCLUDING 0 are allowed.`,
          proof: () => { let k = 0; for (let i = 1; i <= N; i++) if (N % i === 0) { const s = Math.round(Math.sqrt(i)); if (s * s === i) k++; } return k === ans; },
        });
      },
    ],
  },
  probability: {
    Medium: [
      (r) => {
        const R = r.int(4, 6), B = r.int(3, 5), n = R + B, ans = frac(nCr(R, 2) * nCr(B, 1), nCr(n, 3));
        return mcq(r, {
          q: `A box has ${R} red and ${B} green balls. Three balls are picked at once at random. What is the probability that exactly two of them are red?`,
          ans, bad: [frac(nCr(R, 2), nCr(n, 3)), frac(nCr(R, 3), nCr(n, 3)), frac(nCr(R, 2) * nCr(B, 1), nCr(n, 2)), frac(R * (R - 1) * B, n * (n - 1) * (n - 2)), frac(nCr(R, 1) * nCr(B, 2), nCr(n, 3)), frac(nCr(R, 2), nCr(n, 2))],
          why: `Favourable: C(${R},2) × C(${B},1) = ${nCr(R, 2) * B}. Total: C(${n},3) = ${nCr(n, 3)}. Probability = ${ans}.`,
          trap: `choose 2 red AND 1 green, and divide by all ways of choosing 3.`,
          proof: () => { const balls = [...Array(R).fill(1), ...Array(B).fill(0)]; let ok = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { tot++; if (balls[i] + balls[j] + balls[k] === 2) ok++; } return frac(ok, tot) === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [pa, pb] = r.pick([[2, 3], [3, 4], [1, 2], [3, 5]]), [qa, qb] = r.pick([[1, 4], [2, 5], [1, 3], [3, 7]]);
        const none = ((pb - pa) * (qb - qa)) / (pb * qb), ans = frac(pb * qb - (pb - pa) * (qb - qa), pb * qb);
        return mcq(r, {
          q: `Aarav can solve a puzzle with probability ${pa}/${pb} and Priya independently with probability ${qa}/${qb}. If both try, what is the probability that the puzzle gets solved by at least one of them?`,
          ans, bad: [frac(pa * qa, pb * qb), frac(pa * qb + qa * pb, pb * qb), frac((pb - pa) * (qb - qa), pb * qb), frac(pa * qb + qa * pb - 1, pb * qb)],
          why: `P(neither solves) = (1 − ${pa}/${pb})(1 − ${qa}/${qb}) = ${frac((pb - pa) * (qb - qa), pb * qb)}. P(at least one) = 1 − that = ${ans}.`,
          trap: `adding the two probabilities double-counts the case where both solve it.`,
          proof: () => { let hit = 0, tot = 0; for (let i = 0; i < pb; i++) for (let j = 0; j < qb; j++) { tot++; if (i < pa || j < qa) hit++; } return frac(hit, tot) === ans && none > 0; },
        });
      },
    ],
  },
  permutations: {
    Medium: [
      (r) => {
        const w = r.pick(["BREAD", "MONEY", "TRAIN", "PIANO", "HOUSE"]), letters = w.split(""), k = letters.filter((c) => "AEIOU".includes(c)).length;
        const ans = k * (k - 1) * 6;
        return mcq(r, {
          q: `How many arrangements of the letters of the word ${w} (all letters distinct) begin and end with a vowel?`,
          ans, bad: [120, k * 4 * 6, k * (k - 1), ans + 6], f: cnt,
          why: `Choose the first vowel (${k} ways) and the last vowel (${k - 1} ways), then arrange the remaining 3 letters in 3! = 6 ways: ${k}×${k - 1}×6 = ${ans}.`,
          trap: `the two end positions are filled first and without repetition.`,
          proof: () => { let c = 0; for (const p of perms(letters)) if ("AEIOU".includes(p[0]) && "AEIOU".includes(p[4])) c++; return c === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const w = r.pick(["CAT", "BAT", "DOG", "SUN", "PEN"]), sorted = w.split("").sort().join("");
        const target = r.pick(perms(w.split("")).map((p) => p.join("")));
        const list = perms(sorted.split("")).map((p) => p.join("")).sort(), ans = list.indexOf(target) + 1;
        return mcq(r, {
          q: `All the arrangements of the letters of the word ${sorted} are listed in alphabetical (dictionary) order. At what position does ${target} appear?`,
          ans, bad: [ans + 1, ans - 1 > 0 ? ans - 1 : ans + 2, 7 - ans, (ans % 6) + 1], f: cnt,
          why: `Count the words that come before ${target}: for each letter position, count smaller unused letters × the arrangements of the rest. Position = ${ans}.`,
          trap: `the position is 1 more than the number of words that come before it.`,
          proof: () => list[ans - 1] === target,
        });
      },
    ],
  },
  "data-interpretation": {
    Medium: [
      (r) => {
        const labels = ["Q1", "Q2", "Q3", "Q4"], A = Array.from({ length: 4 }, () => r.int(20, 80)), B = Array.from({ length: 4 }, () => r.int(20, 80));
        const data: DataSpec = { kind: "bar", title: "Units sold per quarter", labels, series: [{ name: "Model X", values: A }, { name: "Model Y", values: B }], unit: "thousand" };
        const idx = r.int(0, 3), totX = A.reduce((s, v) => s + v, 0), ans = r2((A[idx] / totX) * 100);
        return mcq(r, {
          q: `The bar chart shows quarterly sales of two phone models. What percentage of Model X's annual sales happened in ${labels[idx]}?`,
          ans, bad: [r2((A[idx] / (totX + B.reduce((s, v) => s + v, 0))) * 100), r2((A[idx] / B[idx]) * 100), r2(A[idx] / 4), r2((A[idx] / totX) * 100 + 4)], f: (x) => `${x}%`,
          why: `Model X total = ${A.join(" + ")} = ${totX}. ${labels[idx]} = ${A[idx]}. Share = ${A[idx]}/${totX} × 100 = ${ans}%.`,
          trap: `the base is Model X's own annual total, not both models combined.`,
          data, proof: () => { const s = data.kind === "bar" ? data.series[0].values : []; return close((s[idx] / s.reduce((t, v) => t + v, 0)) * 100, ans, 0.006); },
        });
      },
      (r) => {
        const cats = ["Rent", "Food", "Travel", "Savings", "Other"];
        let vals: number[] = [], i = 0, j = 1, income = 40000;
        for (let g = 0; g < 400; g++) {
          const cuts = r.shuffle([10, 15, 20, 25, 30]).slice(0, 4); vals = [...cuts, 100 - cuts.reduce((x, y) => x + y, 0)];
          income = r.pick([40000, 50000, 60000, 80000]); i = r.int(0, 3); j = (i + 1 + r.int(0, 2)) % 5;
          if (vals[4] > 0 && vals[i] > vals[j]) break;
        }
        const ans = (income * (vals[i] - vals[j])) / 100;
        const data: DataSpec = { kind: "pie", title: "Distribution of a monthly income (%)", labels: cats, values: vals };
        return mcq(r, {
          q: `The pie chart shows how a family spends its monthly income of ${inr(income)}. How much more is spent on ${cats[i]} than on ${cats[j]}?`,
          ans, bad: [(income * vals[i]) / 100, vals[i] - vals[j], (income * (vals[i] + vals[j])) / 100, ans + income / 100], f: inr,
          why: `${cats[i]} = ${vals[i]}% and ${cats[j]} = ${vals[j]}%. Difference = ${vals[i] - vals[j]}% of ${income} = ${ans}.`,
          trap: `subtract the percentages first, then apply the total.`,
          data, proof: () => { const v = data.kind === "pie" ? data.values : []; return v.reduce((s, x) => s + x, 0) === 100 && close((income * v[i]) / 100 - (income * v[j]) / 100, ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const years = ["2020", "2021", "2022", "2023", "2024"];
        let vals: number[] = [];
        let best = 0, bi = 0, ok = false;
        for (let g = 0; g < 200 && !ok; g++) {
          let v = r.int(100, 200); vals = [v];
          for (let i = 1; i < 5; i++) { v += r.int(-15, 40); vals.push(v); }
          const gr = vals.slice(1).map((x, i) => ((x - vals[i]) / vals[i]) * 100); best = Math.max(...gr); bi = gr.indexOf(best);
          ok = gr.filter((x) => Math.abs(x - best) < 0.5).length === 1;
        }
        const data: DataSpec = { kind: "line", title: "Annual revenue (₹ lakh)", labels: years, series: [{ name: "Revenue", values: vals }], unit: "₹ lakh" };
        return mcq(r, {
          q: `The line graph shows a firm's annual revenue. In which year was the percentage increase over the previous year the highest?`,
          ans: years[bi + 1], bad: years.filter((_, i) => i !== bi + 1 && i > 0).concat([years[0]]), why: `Year-on-year % change = (this − previous)/previous × 100: ${vals.slice(1).map((x, i) => `${years[i + 1]}: ${r2(((x - vals[i]) / vals[i]) * 100)}%`).join(", ")}. The highest is ${years[bi + 1]}.`,
          trap: `the largest absolute rise is not always the largest percentage rise, because the base differs.`,
          data, proof: () => { const s = data.kind === "line" ? data.series[0].values : []; let b = -1e9, k = 0; for (let i = 1; i < s.length; i++) { const g = (s[i] - s[i - 1]) / s[i - 1]; if (g > b) { b = g; k = i; } } return years[k] === years[bi + 1]; },
        });
      },
    ],
  },
};

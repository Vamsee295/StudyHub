// Upgraded Quant templates, group A: percentages, profit & loss, interest, ratio, partnership, averages, ages, mixtures, stocks, discount.
import { gcd, lcm, type Generator, ord } from "./core";
import { close, inr, mcq, names, ratio } from "./quant-kit";

const pct = (x: number) => `${x}%`;

export const quantPlusA: Record<string, Generator> = {
  percentages: {
    Medium: [
      (r) => {
        const [n] = names(r, 1), a = r.pick([10, 20, 25, 30, 40]), b = r.pick([10, 20, 25, 50]), base = r.pick([800, 1200, 2000, 2400]);
        const net = a - b - (a * b) / 100;
        return mcq(r, {
          q: `${n}'s monthly spending on groceries rises by ${a}% in March and then falls by ${b}% in April. Compared with February, by what percentage did the April spending change (a negative answer means a fall)? February spending was ${inr(base)}.`,
          ans: net, bad: [a - b, a + b - (a * b) / 100, -(a - b), net + 5], f: pct,
          why: `Multiply the factors: ${base} × ${100 + a}/100 × ${100 - b}/100 = ${(base * (100 + a) * (100 - b)) / 10000}. Net change = ${net}% of ${base}.`,
          trap: `percentage changes do not simply subtract (${a} − ${b} = ${a - b}); the second change applies to the new amount.`,
          proof: () => close(((base * (100 + a) * (100 - b)) / 10000 - base) / base * 100, net),
        });
      },
      (r) => {
        const N = r.pick([1200, 2000, 2400, 4000]), x = r.pick([20, 30, 40, 50]), y = r.pick([10, 20, 25, 50]);
        const left = (N * (100 - x) * (100 - y)) / 10000;
        return mcq(r, {
          q: `A college has ${N} students. ${x}% study Commerce. Of the students who do NOT study Commerce, ${y}% study Arts. How many students study neither Commerce nor Arts?`,
          ans: left, bad: [N * (100 - x - y) / 100, (N * (100 - x)) / 100, N * (100 - y) / 100 * (100 - x) / 100 + 50, (N * x * y) / 10000],
          why: `Not Commerce: ${N} × ${100 - x}% = ${(N * (100 - x)) / 100}. Of those, Arts takes ${y}%, so ${100 - y}% remain = ${left}.`,
          trap: `${y}% applies only to the non-Commerce group, not to all ${N} students.`,
          proof: () => { let neither = 0; for (let i = 0; i < N; i++) { const commerce = i < (N * x) / 100; const arts = !commerce && i < (N * x) / 100 + ((N - (N * x) / 100) * y) / 100; if (!commerce && !arts) neither++; } return neither === left; },
        });
      },
      (r) => {
        const [a, b] = names(r, 2), p = r.pick([20, 25, 40]), s0 = r.pick([240, 300, 360, 480]);
        const ans = s0 * (100 - p) / 100;
        return mcq(r, {
          q: `${a} scored ${s0} marks, which is ${p}% more than ${b}'s score. What did ${b} score?`,
          ans: (s0 * 100) / (100 + p), bad: [s0 * (100 - p) / 100, s0 - p, s0 * (100 + p) / 100, ans === (s0 * 100) / (100 + p) ? 0 : ans], f: (x) => `${x}`,
          why: `${b}'s score is the base (100%); ${a}'s = ${100 + p}% of it. So ${b} = ${s0} × 100/${100 + p}.`,
          trap: `${p}% more than ${b} is measured on ${b}'s score, not on ${a}'s.`,
          proof: () => close(((s0 * 100) / (100 + p)) * (1 + p / 100), s0),
        });
      },
    ],
    Hard: [
      (r) => {
        const O = r.pick([2000, 2500, 4000, 5000]), d = r.pick([10, 20, 25]), e = r.pick([10, 20, 25]);
        const P = (O * (100 - d) * (100 - e)) / 10000;
        return mcq(r, {
          q: `During a sale, a laptop bag gets a ${d}% discount, and members get a further ${e}% off the reduced price. A member pays ${inr(P)}. What was the original marked price?`,
          ans: O, bad: [(P * 100) / (100 - d - e), P + (P * (d + e)) / 100, (P * 100) / (100 - e), P * (1 + (d + e) / 100) + 10],
          why: `Final = Marked × ${100 - d}/100 × ${100 - e}/100 → Marked = ${P} × 10000/(${100 - d}×${100 - e}) = ${O}.`,
          trap: `two successive discounts of ${d}% and ${e}% are not one discount of ${d + e}%.`,
          proof: () => close(O * (1 - d / 100) * (1 - e / 100), P),
        });
      },
      (r) => {
        const T = r.pick([2000, 2500, 4000, 5000]), inv = r.pick([5, 10, 20]), w = r.pick([55, 60, 65, 70]);
        const valid = (T * (100 - inv)) / 100, margin = (valid * (2 * w - 100)) / 100;
        return mcq(r, {
          q: `In a two-candidate election, ${inv}% of the votes were invalid. The winner received ${w}% of the valid votes and won by ${fmt0(margin)} votes. How many votes were cast in total?`,
          ans: T, bad: [valid, T + valid / 10, (margin * 100) / (2 * w - 100), (margin * 100) / (w - (100 - w)) + 100],
          why: `Margin = (${w} − ${100 - w})% of valid votes = ${2 * w - 100}% of valid → valid = ${valid}. Valid is ${100 - inv}% of total → total = ${T}.`,
          trap: `the margin is the winner minus the loser (${2 * w - 100}% of valid votes), and invalid votes must be added back.`,
          proof: () => { const loser = valid * (100 - w) / 100, win = valid * w / 100; return close(win - loser, margin) && close(valid / (1 - inv / 100), T); },
        });
      },
    ],
  },

  "profit-and-loss": {
    Medium: [
      (r) => {
        const m = r.pick([20, 25, 40, 50]), d = r.pick([10, 20, 25]), [n] = names(r, 1);
        const net = m - d - (m * d) / 100;
        return mcq(r, {
          q: `${n}, a shopkeeper, marks his goods ${m}% above cost price and then allows a ${d}% discount on the marked price. What is his profit (+) or loss (−) percentage?`,
          ans: net, bad: [m - d, m + d, net - 5, -net], f: pct,
          why: `Take CP = 100. Marked = ${100 + m}. Selling price = ${100 + m} × ${100 - d}% = ${((100 + m) * (100 - d)) / 100}. Profit = ${net}%.`,
          trap: `discount is on the marked price, so ${m}% − ${d}% = ${m - d}% is wrong.`,
          proof: () => close((((1000 * (100 + m)) / 100) * (100 - d)) / 100 - 1000, net * 10),
        });
      },
      (r) => {
        const g = r.pick([5, 10, 20, 25]);
        const loss = (g * g) / 100;
        return mcq(r, {
          q: `A trader sells two second-hand phones at the same price. On one he gains ${g}% and on the other he loses ${g}%. What is his overall result?`,
          ans: `Loss of ${loss}%`, bad: ["No profit, no loss", `Gain of ${loss}%`, `Loss of ${g}%`],
          why: `For equal selling prices with equal gain and loss percentages, there is always a loss of (${g})²/100 = ${loss}%.`,
          trap: `the two ${g}% figures are on different cost prices, so they do not cancel.`,
          proof: () => { const S = 1200, c1 = S / (1 + g / 100), c2 = S / (1 - g / 100); return close(((c1 + c2 - 2 * S) / (c1 + c2)) * 100, loss, 1e-6); },
        });
      },
      (r) => {
        const cp = r.pick([400, 500, 800, 1000, 1250]), l = r.pick([10, 20]), g = r.pick([10, 15, 25]);
        const s1 = (cp * (100 - l)) / 100, s2 = (cp * (100 + g)) / 100;
        return mcq(r, {
          q: `If an article is sold for ${inr(s1)}, the seller loses ${l}%. At what price must it be sold to gain ${g}%?`,
          ans: s2, bad: [(s1 * (100 + g)) / 100, s1 + (s1 * g) / 100 + 20, cp, (s1 * 100) / (100 + l)],
          why: `CP = ${s1} × 100/${100 - l} = ${cp}. Gain ${g}% → ${cp} × ${100 + g}/100 = ${s2}.`,
          trap: `the gain is on the cost price, not on the loss-making selling price.`,
          proof: () => close((s1 / (1 - l / 100)) * (1 + g / 100), s2),
        });
      },
    ],
    Hard: [
      (r) => {
        const [p, d] = r.pick([[20, 20], [20, 25], [25, 20], [30, 35], [40, 30], [20, 40]]);
        const mk = ((100 + p) / (100 - d)) * 100 - 100;
        return mcq(r, {
          q: `By what percentage above cost price should a retailer mark an item so that, after giving a ${d}% discount on the marked price, he still earns a ${p}% profit?`,
          ans: mk, bad: [p + d, p + (p * d) / 100, mk - 10, (p * 100) / (100 - d)], f: pct,
          why: `Let CP = 100 → SP = ${100 + p}. SP = Marked × ${100 - d}% → Marked = ${(100 + p) * 100 / (100 - d)}. Mark-up = ${mk}%.`,
          trap: `adding ${p} + ${d} ignores that the discount applies to the (larger) marked price.`,
          proof: () => close(100 * (1 + mk / 100) * (1 - d / 100), 100 + p),
        });
      },
      (r) => {
        const cp = r.pick([500, 800, 1000, 1500, 2000]), l = r.pick([8, 10, 12, 20]), g = r.pick([10, 15, 20, 25]);
        const s1 = (cp * (100 - l)) / 100, s2 = (cp * (100 + g)) / 100;
        return mcq(r, {
          q: `A dealer sells a camera at a loss of ${l}%. Had he sold it for ${inr(s2 - s1)} more, he would have gained ${g}%. What is the cost price of the camera?`,
          ans: cp, bad: [s1, s2 - s1, (s2 - s1) * 100 / g, ((s2 - s1) * 100) / (g - l)],
          why: `Extra ₹${s2 - s1} bridges a loss of ${l}% and a gain of ${g}%, i.e. ${l + g}% of CP. CP = ${s2 - s1} × 100/${l + g} = ${cp}.`,
          trap: `the gap is ${l} + ${g} = ${l + g} percentage points, not ${g - l} or ${g}.`,
          proof: () => close(cp * (1 + g / 100) - cp * (1 - l / 100), s2 - s1),
        });
      },
    ],
  },

  "simple-interest": {
    Medium: [
      (r) => {
        const P = r.pick([5000, 8000, 10000, 12500]), rate = r.pick([4, 5, 8, 10]), t1 = r.int(2, 4), t2 = t1 + r.int(2, 3);
        const A1 = P + (P * rate * t1) / 100, A2 = P + (P * rate * t2) / 100;
        return mcq(r, {
          q: `A sum of money grows to ${inr(A1)} in ${t1} years and to ${inr(A2)} in ${t2} years at simple interest. What is the rate of interest per annum?`,
          ans: rate, bad: [((A2 - A1) * 100) / A1, ((A2 - A1) * 100) / A2 / (t2 - t1) * 10, rate + 2, rate - 1], f: pct,
          why: `Interest for ${t2 - t1} years = ${A2 - A1} → ${(A2 - A1) / (t2 - t1)} per year. Principal = ${A1} − ${t1} × ${(A2 - A1) / (t2 - t1)} = ${P}. Rate = ${(A2 - A1) / (t2 - t1)} × 100/${P} = ${rate}%.`,
          trap: `the difference of amounts is interest for only ${t2 - t1} years and is on the principal, not on ${inr(A1)}.`,
          proof: () => close(P * (1 + (rate * t1) / 100), A1) && close(P * (1 + (rate * t2) / 100), A2),
        });
      },
      (r) => {
        const total = r.pick([20000, 30000, 40000]), r1 = r.pick([6, 8]), r2 = r.pick([10, 12]), x = r.pick([8000, 10000, 12000, 15000]);
        const I = (x * r1) / 100 + ((total - x) * r2) / 100;
        return mcq(r, {
          q: `${inr(total)} is invested in two parts, one at ${r1}% and the other at ${r2}% simple interest per annum. The total annual interest is ${inr(I)}. How much was invested at ${r1}%?`,
          ans: x, bad: [total - x, (I * 100) / (r1 + r2) * 2 / 2, total / 2, ((r2 * total) / 100 - I) / ((r2 - r1) / 100) + 500],
          why: `If all ${total} earned ${r2}%, interest = ${(total * r2) / 100}; actual is ${(total * r2) / 100 - I} less. Each rupee moved to ${r1}% loses ${(r2 - r1) / 100}, so amount at ${r1}% = ${(total * r2) / 100 - I} ÷ ${(r2 - r1) / 100}.`,
          trap: `the two parts earn different rates, so splitting the total equally gives the wrong interest.`,
          proof: () => close((x * r1 + (total - x) * r2) / 100, I),
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.pick([5, 8, 10, 12, 15]), k = r.pick([3, 4, 5]);
        const yrs = (k - 1) * n;
        return mcq(r, {
          q: `A sum of money doubles itself in ${n} years at simple interest. In how many years will it become ${k} times itself?`,
          ans: yrs, bad: [k * n, n * (k + 1) / 2 + n, yrs + n, (k * n) / 2], f: (x) => `${x} years`,
          why: `Doubling means interest = principal in ${n} years, so annual interest = P/${n}. To reach ${k}P the interest must be ${k - 1}P → ${k - 1} × ${n} = ${yrs} years.`,
          trap: `${k} times means interest of ${k - 1}× the principal, not ${k}×.`,
          proof: () => { const rate = 100 / n; return close(((k - 1) * 100) / rate, yrs); },
        });
      },
      (r) => {
        const P = r.pick([10000, 15000, 20000]), b = r.pick([8, 9]), l = r.pick([11, 12]), t = r.pick([2, 3, 4]);
        const gain = (P * (l - b) * t) / 100;
        return mcq(r, {
          q: `Karthik borrows ${inr(P)} at ${b}% simple interest per annum and lends the entire amount at ${l}% simple interest per annum. How much does he gain in ${t} years?`,
          ans: gain, bad: [(P * l * t) / 100, (P * b * t) / 100, gain / t, (P * (l - b)) / 100 * (t + 1)],
          why: `Net rate = ${l} − ${b} = ${l - b}% per year. Gain = ${P} × ${l - b} × ${t} / 100 = ${gain}.`,
          trap: `forgetting to multiply the net yearly gain by ${t} years (or using only one of the two rates).`,
          proof: () => close((P * l * t) / 100 - (P * b * t) / 100, gain),
        });
      },
    ],
  },

  "compound-interest": {
    Medium: [
      (r) => {
        const P = r.pick([5000, 10000, 20000]), rate = r.pick([5, 10, 20]);
        const d = (P * rate * rate) / 10000;
        return mcq(r, {
          q: `What is the difference between the compound interest and the simple interest on ${inr(P)} for 2 years at ${rate}% per annum, with CI compounded yearly?`,
          ans: d, bad: [(P * rate) / 100, (P * rate * 2) / 100, d * 2, d + 100], f: inr,
          why: `Difference for 2 years = P(r/100)² = ${P} × (${rate}/100)² = ${d}.`,
          trap: `the gap is only the interest earned on the first year's interest.`,
          proof: () => { const ci = P * (1 + rate / 100) ** 2 - P, si = (P * rate * 2) / 100; return close(ci - si, d, 1e-6); },
        });
      },
      (r) => {
        const P = 10000, t = r.pick([1, 1.5, 2]), n = t * 2, rate = r.pick([20, 40]);
        const amt = P * (1 + rate / 200) ** n;
        return mcq(r, {
          q: `${inr(P)} is deposited for ${t} years at ${rate}% per annum, compounded half-yearly. What is the amount at maturity?`,
          ans: amt, bad: [P * (1 + rate / 100) ** Math.ceil(t), P + (P * rate * t) / 100, P * (1 + rate / 200) ** Math.ceil(t), P * (1 + rate / 100) ** t],
          f: inr,
          why: `Half-yearly: rate per period = ${rate / 2}%, periods = ${n}. Amount = ${P} × (1 + ${rate / 200})^${n} = ${amt}.`,
          trap: `compounding half-yearly halves the rate and doubles the number of periods.`,
          proof: () => { let a = P; for (let i = 0; i < n; i++) a *= 1 + rate / 200; return close(a, amt, 1e-4); },
        });
      },
    ],
    Hard: [
      (r) => {
        const O = r.pick([10000, 20000, 50000]), d = r.pick([10, 20]), t = r.pick([2, 3]);
        const V = O * (1 - d / 100) ** t;
        return mcq(r, {
          q: `A machine loses ${d}% of its value every year (on the value at the start of that year). After ${t} years it is worth ${inr(V)}. What was its original value?`,
          ans: O, bad: [V / (1 - (d * t) / 100), V * (1 + (d * t) / 100), V + (V * d * t) / 100, V / (1 - d / 100) ** (t - 1)], f: inr,
          why: `Value after ${t} years = Original × (${100 - d}/100)^${t}. So Original = ${V} ÷ ${(1 - d / 100) ** t}.`,
          trap: `depreciation compounds: ${t} years at ${d}% is not a flat ${d * t}% drop.`,
          proof: () => { let v = O; for (let i = 0; i < t; i++) v *= 1 - d / 100; return close(v, V, 1e-6); },
        });
      },
      (r) => {
        const [rate, P] = r.pick([[10, 10000], [20, 10000], [25, 80000], [5, 80000]]);
        const X = Math.round(P * (1 + rate / 100) ** 2), Y = Math.round(P * (1 + rate / 100) ** 3);
        return mcq(r, {
          q: `A sum amounts to ${inr(X)} in 2 years and ${inr(Y)} in 3 years under compound interest compounded annually. What is the rate of interest per annum?`,
          ans: rate, bad: [((Y - X) * 100) / Y, ((Y - X) * 100) / (X * 2), rate + 5, rate - 2], f: pct,
          why: `The 3rd-year growth is interest on the 2-year amount: (${Y} − ${X})/${X} = ${(Y - X) / X} → ${rate}%.`,
          trap: `year-3 interest is earned on ${inr(X)}, so divide by ${X}, not the original principal.`,
          proof: () => close(P * (1 + rate / 100) ** 2, X, 1) && close(P * (1 + rate / 100) ** 3, Y, 1),
        });
      },
    ],
  },

  "ratio-proportion": {
    Medium: [
      (r) => {
        const [a, b] = r.pick([[3, 5], [4, 7], [5, 8], [2, 5]]), k = r.int(3, 9), x = r.pick([5, 10, 15]);
        const u = a * k * 2, v = b * k * 2; // numbers
        const nu = u + x, nv = v + x, g = gcd(nu, nv);
        return mcq(r, {
          q: `Two numbers are in the ratio ${a}:${b}. When ${x} is added to each, the ratio becomes ${nu / g}:${nv / g}. Find the larger of the original numbers.`,
          ans: v, bad: [u, nv, v + x * 2, (v * 3) / 2],
          why: `Let the numbers be ${a}t and ${b}t. (${a}t + ${x}) : (${b}t + ${x}) = ${nu / g}:${nv / g} gives t = ${u / a}. Larger = ${b}t = ${v}.`,
          trap: `the added ${x} changes both terms, so the new ratio cannot be read as the old one scaled.`,
          proof: () => (u + x) * (nv / g) === (v + x) * (nu / g) && u * b === v * a,
        });
      },
      (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5]]), [s, t] = r.pick([[4, 5], [3, 7], [5, 6]]);
        const A = p * s, B = q * s, C = q * t; // A:B = p:q, B:C = s:t  => A:B:C = ps : qs : qt
        const T = r.pick([1, 2, 3]) * 100 * (A + B + C);
        const share = (T * C) / (A + B + C);
        return mcq(r, {
          q: `${inr(T)} is shared among Aarav, Bhavna and Chitra. Aarav's share : Bhavna's share = ${p}:${q}, and Bhavna's share : Chitra's share = ${s}:${t}. How much does Chitra get?`,
          ans: share, bad: [(T * t) / (p + q + t), (T * B) / (A + B + C), (T * q) / (p + q + t + s), T / 3], f: inr,
          why: `Make Bhavna's term common: A:B:C = ${A}:${B}:${C} (total ${A + B + C} parts). Chitra = ${T} × ${C}/${A + B + C} = ${share}.`,
          trap: `${q} and ${s} are different quantities of B's share, so the ratios cannot be chained until B is equalised.`,
          proof: () => { const aa = A / q, bb = B / q; return close(aa / bb, p / q) && close(B / C, s / t) && close(share * (A + B + C), T * C); },
        });
      },
    ],
    Hard: [
      (r) => {
        let a = 0, b = 0, c = 0, d = 0;
        for (let g = 0; g < 400; g++) { a = r.int(3, 9); b = r.int(2, a - 1); c = r.int(2, 9); d = r.int(1, c - 1); if (b * c > a * d) break; }
        const t = r.pick([100, 200, 400]), k = (c - d) * t, m = (a - b) * t, S = a * k - c * m;
        return mcq(r, {
          q: `The incomes of Rohan and Sneha are in the ratio ${a}:${b} and their expenditures are in the ratio ${c}:${d}. If each saves ${inr(S)}, what is Rohan's income?`,
          ans: a * k, bad: [b * k, c * m, a * k - c * m, ((a + b) * S) / (a - b) / 2],
          f: inr,
          why: `Income = ${a}k and ${b}k; expenditure = ${c}m and ${d}m. Equal savings: ${a}k − ${c}m = ${b}k − ${d}m → ${a - b}k = ${c - d}m. Using k = ${k}, m = ${m}: Rohan = ${a}k = ${a * k}.`,
          trap: `savings (income − expenditure) are equal, not the incomes or expenditures.`,
          proof: () => a * k - c * m === b * k - d * m && S > 0 && a * k - c * m === S,
        });
      },
      (r) => {
        const [a, b, c] = r.pick([[2, 3, 4], [3, 2, 6], [4, 3, 2], [5, 4, 4]]), k = r.pick([10, 20, 30, 40]);
        const paise = a * k * 100 + b * k * 50 + c * k * 25;
        return mcq(r, {
          q: `A bag holds ₹1, 50-paise and 25-paise coins in the ratio ${a}:${b}:${c}. The total value is ${inr(paise / 100)}. How many 25-paise coins are there?`,
          ans: c * k, bad: [b * k, a * k, (paise / 25) / 2, c * k * 2], f: (x) => `${x}`,
          why: `With ${a}k, ${b}k, ${c}k coins the value in paise = ${a}k×100 + ${b}k×50 + ${c}k×25 = ${paise / k}k = ${paise}. So k = ${k}, 25-paise coins = ${c * k}.`,
          trap: `coin counts are in the ratio, but the values are not — convert everything to paise first.`,
          proof: () => { let tot = 0; for (let i = 0; i < a * k; i++) tot += 100; for (let i = 0; i < b * k; i++) tot += 50; for (let i = 0; i < c * k; i++) tot += 25; return tot === paise; },
        });
      },
    ],
  },

  partnership: {
    Medium: [
      (r) => {
        const [a, b] = names(r, 2), P1 = r.pick([20000, 30000, 40000]), P2 = r.pick([30000, 40000, 50000, 60000]), m = r.pick([3, 4, 6]);
        const w1 = P1 * 12, w2 = P2 * (12 - m), g = gcd(w1, w2), Z = ((w1 + w2) / g) * r.pick([500, 1000, 1500]);
        const share = (Z * w2) / (w1 + w2);
        return mcq(r, {
          q: `${a} starts a business with ${inr(P1)}. After ${m} months ${b} joins with ${inr(P2)}. At the end of the year the profit is ${inr(Z)}. What is ${b}'s share?`,
          ans: share, bad: [(Z * P2) / (P1 + P2), Z - share, (Z * w1) / (w1 + w2), (Z * P2 * 12) / (P1 * 12 + P2 * 12) + 100], f: inr,
          why: `Profit is shared in the ratio of capital × time: ${a} = ${P1}×12 = ${w1}, ${b} = ${P2}×${12 - m} = ${w2}. ${b}'s share = ${Z} × ${w2}/${w1 + w2}.`,
          trap: `${b} was invested for only ${12 - m} months, so capital alone (${ratio(P1, P2)}) is the wrong ratio.`,
          proof: () => close(Z * (w2 / (w1 + w2)), share) && close((Z - share) / share, w1 / w2),
        });
      },
      (r) => {
        const Z = r.pick([60000, 90000, 120000]), w = r.pick([10, 20, 25]), c1 = r.pick([2, 3]), c2 = r.pick([3, 5, 2]);
        const rest = (Z * (100 - w)) / 100, A = (Z * w) / 100 + (rest * c1) / (c1 + c2);
        return mcq(r, {
          q: `Ananya and Imran run a firm, with capitals in the ratio ${c1}:${c2}. Ananya also manages it, so she first takes ${w}% of the annual profit of ${inr(Z)} as salary; the remainder is split in the capital ratio. What is Ananya's total income?`,
          ans: A, bad: [(Z * c1) / (c1 + c2), (rest * c1) / (c1 + c2), (Z * w) / 100, A + (Z * w) / 100 / 2], f: inr,
          why: `Salary = ${(Z * w) / 100}. Remaining ${rest} splits ${c1}:${c2} → Ananya gets ${(rest * c1) / (c1 + c2)}. Total = ${A}.`,
          trap: `the ${w}% is deducted before the capital split, not after.`,
          proof: () => close((Z * w) / 100 + (Z - (Z * w) / 100) * (c1 / (c1 + c2)), A),
        });
      },
    ],
    Hard: [
      (r) => {
        const [a, b, c] = names(r, 3), P1 = r.pick([30000, 45000, 60000]), P2 = r.pick([45000, 60000, 75000]), P3 = r.pick([60000, 90000]);
        const w1 = P1 * 12, w2 = P2 * 12, w3 = P3 * 6, T = w1 + w2 + w3, g = gcd(gcd(w1, w2), w3);
        const Z = (T / g) * r.pick([200, 400, 600]), share = (Z * w3) / T;
        return mcq(r, {
          q: `${a} and ${b} start a venture with ${inr(P1)} and ${inr(P2)}. After 6 months, ${c} joins with ${inr(P3)}. If the year's profit is ${inr(Z)}, what is ${c}'s share?`,
          ans: share, bad: [(Z * P3) / (P1 + P2 + P3), (Z * w3) / (w1 + w2 + P3 * 12), Z / 3, share + Z / 20], f: inr,
          why: `Capital × months: ${a} ${P1}×12 = ${w1}, ${b} ${P2}×12 = ${w2}, ${c} ${P3}×6 = ${w3}. Total ${T}. ${c} = ${Z} × ${w3}/${T}.`,
          trap: `${c}'s money works for only half the year.`,
          proof: () => { let tot = 0, mine = 0; for (let mth = 1; mth <= 12; mth++) { const cap = P1 + P2 + (mth > 6 ? P3 : 0); tot += cap; if (mth > 6) mine += P3; } return close((Z * mine) / tot, share); },
        });
      },
      (r) => {
        const [a, b] = names(r, 2), Pa = r.pick([4000, 6000, 8000]), Qb = r.pick([6000, 9000, 12000]), m = r.pick([4, 6, 8]), Q2 = Qb / 2;
        const wa = Pa * 12, wb = Qb * m + Q2 * (12 - m), g = gcd(wa, wb);
        return mcq(r, {
          q: `${a} invests ${inr(Pa)} for the whole year. ${b} invests ${inr(Qb)} but withdraws half of it after ${m} months. In what ratio should the year's profit be divided between ${a} and ${b}?`,
          ans: `${wa / g}:${wb / g}`, bad: [ratio(Pa, Qb), ratio(wb, wa), ratio(wa, Qb * 12), ratio(wa, Qb * m), ratio(Pa, Q2), ratio(wa, wb + Q2 * 12), ratio(wa + Pa * 6, wb)],
          why: `${a}: ${Pa}×12 = ${wa}. ${b}: ${Qb}×${m} + ${Q2}×${12 - m} = ${wb}. Ratio = ${wa / g}:${wb / g}.`,
          trap: `${b}'s capital changes mid-year, so each period is weighted separately.`,
          proof: () => { let ta = 0, tb = 0; for (let i = 1; i <= 12; i++) { ta += Pa; tb += i <= m ? Qb : Q2; } return ta * (wb / g) === tb * (wa / g); },
        });
      },
    ],
  },

  averages: {
    Medium: [
      (r) => {
        const n = r.pick([9, 11, 14, 19]), A = r.pick([14, 15, 16, 22]), rise = r.pick([1, 2]);
        const t = (n + 1) * (A + rise) - n * A;
        return mcq(r, {
          q: `The average age of ${n} players in a squad is ${A} years. When the coach is included, the average rises by ${rise} year${rise > 1 ? "s" : ""}. How old is the coach?`,
          ans: t, bad: [A + rise, n * A, (n + 1) * (A + rise), A + n * rise],
          f: (x) => `${x} years`,
          why: `New total = ${n + 1} × ${A + rise} = ${(n + 1) * (A + rise)}. Old total = ${n * A}. Coach = ${t}.`,
          trap: `the rise applies to the group of ${n + 1}, so the coach exceeds the old average by ${rise}×${n + 1} more than ${rise}.`,
          proof: () => close((n * A + t) / (n + 1), A + rise),
        });
      },
      (r) => {
        const x = r.pick([20, 30, 40]), y = r.pick([30, 20, 10]);
        let a = 50, b = 60;
        for (let g = 0; g < 300; g++) { a = r.int(40, 70); b = r.int(40, 90); if ((x * a + y * b) % (x + y) === 0 && a !== b) break; }
        const avg = (x * a + y * b) / (x + y);
        return mcq(r, {
          q: `In a placement test, Section A has ${x} candidates averaging ${a} marks and Section B has ${y} candidates averaging ${b} marks. What is the overall average?`,
          ans: avg, bad: [(a + b) / 2, (a * y + b * x) / (x + y), avg + 2, (a + b) / 2 + 1],
          why: `Total = ${x}×${a} + ${y}×${b} = ${x * a + y * b} over ${x + y} candidates = ${avg}.`,
          trap: `the sections have different sizes, so ${(a + b) / 2} (the mean of the two averages) is wrong.`,
          proof: () => { const arr = [...Array(x).fill(a), ...Array(y).fill(b)]; return close(arr.reduce((s, v) => s + v, 0) / arr.length, avg); },
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.pick([10, 12, 15, 20]), d = r.pick([2, 3, 4]), S = r.pick([100, 120, 150, 180]);
        const newAvg = S - (n - 1) * d;
        return mcq(r, {
          q: `A batter scores ${S} in his ${ord(n)} innings and thereby raises his batting average by ${d}. What is his average after the ${ord(n)} innings?`,
          ans: newAvg, bad: [newAvg - d, S - n * d, S / n, newAvg + d],
          why: `Let the old average be x: (${n - 1}x + ${S})/${n} = x + ${d} → x = ${S} − ${n}×${d} = ${S - n * d}. New average = ${newAvg}.`,
          trap: `the score exceeds the NEW average by ${(n - 1)}×${d}, not by ${d}.`,
          proof: () => { const old = newAvg - d; return close((old * (n - 1) + S) / n, newAvg); },
        });
      },
      (r) => {
        const n = r.pick([5, 7, 9]), A = r.pick([20, 30, 40, 50]);
        return mcq(r, {
          q: `The average of ${n} consecutive even numbers is ${A}. What is the product of the smallest and the largest of them divided by 2?`,
          ans: ((A - (n - 1)) * (A + (n - 1))) / 2, bad: [((A - n) * (A + n)) / 2, (A * A) / 2, (A - (n - 1)) * (A + (n - 1)), ((A - (n - 1) / 2) * (A + (n - 1) / 2)) / 2],
          why: `The numbers are symmetric about ${A}: smallest = ${A} − ${n - 1} = ${A - (n - 1)}, largest = ${A + (n - 1)}. Product/2 = ${((A - (n - 1)) * (A + (n - 1))) / 2}.`,
          trap: `consecutive EVEN numbers differ by 2, so the end terms are ${n - 1} (not ${(n - 1) / 2}) from the middle.`,
          proof: () => { const s = A - (n - 1), arr = Array.from({ length: n }, (_, i) => s + 2 * i); return close(arr.reduce((t, v) => t + v, 0) / n, A) && close((arr[0] * arr[n - 1]) / 2, ((A - (n - 1)) * (A + (n - 1))) / 2); },
        });
      },
    ],
  },

  "problems-on-ages": {
    Medium: [
      (r) => {
        const s = r.int(12, 18), k = r.int(3, 6), m = r.pick([3, 4, 5]);
        const f = m * (s - k) + k;
        return mcq(r, {
          q: `${k} years ago, a father was ${m} times as old as his son. The son is ${s} years old now. How old is the father now?`,
          ans: f, bad: [m * s, f - k, f + k, m * (s - k)], f: (x) => `${x} years`,
          why: `${k} years ago son = ${s - k}, father = ${m} × ${s - k} = ${m * (s - k)}. Add ${k} years → ${f}.`,
          trap: `the multiple applies to the ages ${k} years ago, not today.`,
          proof: () => f - k === m * (s - k),
        });
      },
      (r) => {
        const p = r.pick([20, 24, 30, 36]), q = r.pick([12, 15, 18, 24]), n = r.pick([4, 6, 8]);
        const g1 = gcd(p, q), g2 = gcd(p + n, q + n);
        return mcq(r, {
          q: `The present ages of a mother and her daughter are in the ratio ${p / g1}:${q / g1}. After ${n} years the ratio will be ${(p + n) / g2}:${(q + n) / g2}. What is the daughter's present age?`,
          ans: q, bad: [p, q + n, p - q, (q * 3) / 2], f: (x) => `${x} years`,
          why: `Let ages be ${p / g1}t and ${q / g1}t. After ${n} years (${p / g1}t + ${n}) : (${q / g1}t + ${n}) = ${(p + n) / g2}:${(q + n) / g2} gives t = ${q / (q / g1)}. Daughter = ${q}.`,
          trap: `the ratio changes over time; the ${n} years are added to each actual age, not to each ratio term.`,
          proof: () => (p + n) * (q + n) > 0 && ((p + n) / g2) * (q + n) === ((q + n) / g2) * (p + n),
        });
      },
    ],
    Hard: [
      (r) => {
        const s = r.int(14, 20), m = r.pick([4, 5]);
        const f = 4 * s - 3 * m, n = f - 2 * s;
        const yrsLater = n;
        return mcq(r, {
          q: `${m} years ago a father was exactly 4 times as old as his son. In ${yrsLater > 0 ? yrsLater : 1} years the father will be exactly twice as old as the son. Find the father's present age.`,
          ans: f, bad: [4 * s, f - m, f + m, 2 * s + yrsLater * 2],
          f: (x) => `${x} years`,
          why: `Son = ${s}, father = F. ${m} years ago: F − ${m} = 4(${s} − ${m}) → F = ${f}. Check: in ${n} years: ${f + n} = 2 × ${s + n}.`,
          trap: `two conditions at different times — each equation must use ages at its own time.`,
          proof: () => f - m === 4 * (s - m) && f + n === 2 * (s + n),
        });
      },
      (r) => {
        const [a, b] = r.pick([[3, 5], [2, 3], [4, 5], [3, 4]]), k = r.int(4, 9), n = r.pick([4, 6, 10]);
        const S = (a + b) * k + 2 * n;
        return mcq(r, {
          q: `The ages of two sisters are in the ratio ${a}:${b}. In ${n} years the sum of their ages will be ${S}. What is the age of the elder sister now?`,
          ans: b * k, bad: [a * k, b * k + n, (a + b) * k, ((S - n) * b) / (a + b)], f: (x) => `${x} years`,
          why: `Now: ${a}k + ${b}k = ${(a + b)}k. In ${n} years each gains ${n}, so ${a + b}k + ${2 * n} = ${S} → k = ${k}. Elder = ${b}k = ${b * k}.`,
          trap: `${n} years are added to EACH of the two ages (${2 * n} in total).`,
          proof: () => (a * k + n) + (b * k + n) === S,
        });
      },
    ],
  },

  "mixtures-and-alligation": {
    Medium: [
      (r) => {
        const [x, y] = r.pick([[40, 60], [30, 50], [20, 45], [36, 60]]);
        const mid = r.pick([2, 3, 4, 5]) , ratioA = mid, ratioB = 1, cost = (ratioA * x + ratioB * y) / (ratioA + ratioB);
        return mcq(r, {
          q: `A grocer mixes rice costing ₹${x}/kg with rice costing ₹${y}/kg in the ratio ${ratioA}:${ratioB}. What is the cost per kg of the mixture?`,
          ans: cost, bad: [(x + y) / 2, (ratioB * x + ratioA * y) / (ratioA + ratioB), (x * ratioA + y) / ratioA, cost + 2], f: (v) => `₹${v}`,
          why: `Weighted average = (${ratioA}×${x} + ${ratioB}×${y})/${ratioA + ratioB} = ${cost}.`,
          trap: `the mix is not 1:1, so ${(x + y) / 2} (the plain mean) is wrong.`,
          proof: () => close((x * ratioA * 10 + y * ratioB * 10) / ((ratioA + ratioB) * 10), cost),
        });
      },
      (r) => {
        const M = r.pick([20, 30, 40]), W = r.pick([10, 15, 20, 30]), w = r.pick([5, 10, 20]);
        return mcq(r, {
          q: `A vessel contains ${M} litres of milk and ${W} litres of water. How much water must be added so that the milk:water ratio becomes ${ratio(M, W + w)}?`,
          ans: w, bad: [W + w, M - W, (M * (W + w)) / M - M / 2 + W / 4, w * 2],
          f: (v) => `${v} litres`,
          why: `Milk stays ${M} L. For milk:water = ${ratio(M, W + w)}, water must be ${W + w} L; it is ${W} L now, so add ${w} L.`,
          trap: `milk is unchanged, so scale water against the same ${M} L of milk.`,
          proof: () => { const [p, q] = ratio(M, W + w).split(":").map(Number); return M * q === (W + w) * p; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [V, x] = r.pick([[50, 10], [100, 20], [80, 20], [200, 40], [100, 10]]);
        const left = V * (1 - x / V) ** 2;
        return mcq(r, {
          q: `A ${V}-litre drum is full of pure milk. ${x} litres are drawn out and replaced with water; then ${x} litres of the mixture are drawn out and replaced with water again. How much pure milk is left in the drum?`,
          ans: left, bad: [V - 2 * x, V - x - (x * (V - x)) / V - 1, (V - x) / 2 + x, V * (1 - x / V)], f: (v) => `${v} litres`,
          why: `Milk left = ${V} × (1 − ${x}/${V})² = ${left} litres.`,
          trap: `the second draw removes some milk too, so you cannot subtract ${x} twice.`,
          proof: () => { let milk = V; for (let i = 0; i < 2; i++) milk -= (milk / V) * x; return close(milk, left, 1e-9); },
        });
      },
      (r) => {
        const [x, y] = r.pick([[120, 180], [150, 200], [80, 120]]), a = r.pick([2, 3]), b = 1, p = r.pick([20, 25, 30]);
        const cost = (a * x + b * y) / (a + b), sp = (cost * (100 + p)) / 100;
        return mcq(r, {
          q: `Tea at ₹${x}/kg and tea at ₹${y}/kg are blended in the ratio ${a}:${b}. At what price per kg must the blend be sold to earn ${p}% profit?`,
          ans: sp, bad: [cost, (cost * (100 + p / 2)) / 100, (x + y) / 2 * (1 + p / 100), cost + p], f: (v) => `₹${v}`,
          why: `Cost of blend = (${a}×${x} + ${b}×${y})/${a + b} = ${cost}. Selling price = ${cost} × ${100 + p}/100 = ${sp}.`,
          trap: `profit is taken on the blended cost, not on the simple average of the two prices.`,
          proof: () => close(((a * x + b * y) / (a + b)) * (1 + p / 100), sp),
        });
      },
    ],
  },

  "stocks-and-shares": {
    Medium: [
      (r) => {
        const d = r.pick([6, 8, 10, 12]), M = r.pick([75, 96, 120, 150]);
        const I = lcm(M, 100) * r.pick([2, 3, 4]);
        const income = (I / M) * ((100 * d) / 100);
        return mcq(r, {
          q: `A ${d}% stock (face value ₹100) is quoted at ₹${M}. How much annual income does an investment of ${inr(I)} bring?`,
          ans: income, bad: [(I * d) / 100, (I * M) / 100 / d, (I / 100) * d * 100 / M * 2, income + 100], f: inr,
          why: `Shares bought = ${I}/${M} = ${I / M}. Dividend per share = ${d}% of 100 = ₹${d}. Income = ${I / M} × ${d} = ${income}.`,
          trap: `the dividend is on the face value (₹100), while the investment is at market value (₹${M}).`,
          proof: () => close(((I / M) * 100 * d) / 100, income),
        });
      },
      (r) => {
        const [d1, M1, d2, M2] = r.pick([[8, 96, 10, 125], [6, 80, 9, 120], [5, 100, 6, 75]]);
        const I = lcm(M1, M2) * r.pick([1, 2]);
        const i1 = (I * d1) / M1, i2 = (I * d2) / M2, diff = Math.abs(i2 - i1);
        return mcq(r, {
          q: `Neha invests ${inr(I)} in a ${d1}% stock at ₹${M1}, and Rahul invests the same amount in a ${d2}% stock at ₹${M2}. How much more (positive) annual income does the better investment give?`,
          ans: diff, bad: [Math.abs(d1 - d2) * I / 100, i1, i2, diff + I / 100], f: inr,
          why: `Income = Investment × dividend rate ÷ market price: ${I}×${d1}/${M1} = ${i1} and ${I}×${d2}/${M2} = ${i2}. Difference = ${diff}.`,
          trap: `compare dividend ÷ market price, not the dividend percentages alone.`,
          proof: () => close(Math.abs((I / M2) * d2 - (I / M1) * d1), diff),
        });
      },
    ],
    Hard: [
      (r) => {
        const d = r.pick([6, 8, 9, 12]), M = r.pick([75, 120, 150, 90]), Z = r.pick([2400, 3000, 3600, 4500]);
        const need = (Z * M) / d;
        return mcq(r, {
          q: `How much must be invested in a ${d}% stock (face value ₹100) at ₹${M} to earn an annual income of ${inr(Z)}?`,
          ans: need, bad: [(Z * 100) / d, (Z * d) / M, (Z / M) * 100, need - 1000 + (Z % 7)], f: inr,
          why: `Income per ₹${M} invested = ₹${d}. Investment = ${Z} × ${M}/${d} = ${need}.`,
          trap: `₹${d} dividend per ₹${M} invested — not per ₹100 invested.`,
          proof: () => close((need / M) * d, Z),
        });
      },
      (r) => {
        const [d1, M1, d2, M2] = r.pick([[5, 80, 9, 120], [6, 90, 8, 120], [4, 50, 10, 100]]);
        const a = d2 / M2, b = d1 / M1; // equal incomes: x*b = (T-x)*a  -> x = T*a/(a+b)
        const fa = Math.round(a * 1000), fb = Math.round(b * 1000), T = (fa + fb) * 100 / gcd(fa + fb, 100) * r.pick([1, 2]);
        const x = (T * a) / (a + b);
        return mcq(r, {
          q: `${inr(T)} is split between a ${d1}% stock at ₹${M1} and a ${d2}% stock at ₹${M2} so that both give equal annual income. How much goes into the ${d1}% stock?`,
          ans: x, bad: [T - x, T / 2, (T * d1) / (d1 + d2), (T * M1) / (M1 + M2)], f: inr,
          why: `Equal income: x×${d1}/${M1} = (T−x)×${d2}/${M2}. So x : (T−x) = ${d2}/${M2} : ${d1}/${M1}. x = ${x}.`,
          trap: `equal incomes do not mean equal investments — the cheaper-yield stock needs more money.`,
          proof: () => close((x * d1) / M1, ((T - x) * d2) / M2, 1e-6),
        });
      },
    ],
  },

  "true-and-bankers-discount": {
    Medium: [
      (r) => {
        const PW = r.pick([500, 1000, 2000, 2500]), rate = r.pick([5, 8, 10, 12]), t = r.pick([1, 2, 3]);
        const TD = (PW * rate * t) / 100, F = PW + TD, BD = (F * rate * t) / 100;
        return mcq(r, {
          q: `A bill has a present worth of ${inr(PW)} and a true discount of ${inr(TD)}. At the same rate, what is the banker's discount on it?`,
          ans: BD, bad: [TD, F, BD - TD, TD + (TD * rate) / 100 * 2], f: inr,
          why: `Face value = PW + TD = ${F}. Banker's discount = simple interest on the FACE value = ${F} × ${rate} × ${t}/100 = ${BD}.`,
          trap: `banker's discount is on the bill's face value; true discount is on the present worth.`,
          proof: () => close(F * (rate * t) / 100, BD) && close(BD - TD, (TD * rate * t) / 100),
        });
      },
      (r) => {
        const TD = r.pick([200, 400, 500, 1000]), rate = r.pick([5, 10, 15]), t = r.pick([1, 2]);
        const BG = (TD * rate * t) / 100;
        return mcq(r, {
          q: `The true discount on a bill due in ${t} year${t > 1 ? "s" : ""} at ${rate}% per annum is ${inr(TD)}. What is the banker's gain?`,
          ans: BG, bad: [TD, TD + BG, (TD * rate) / 100, (TD * t) / rate * 10], f: inr,
          why: `Banker's gain = simple interest on the true discount = ${TD} × ${rate} × ${t}/100 = ${BG}.`,
          trap: `BG = BD − TD, which is interest on TD only.`,
          proof: () => { const PW = (TD * 100) / (rate * t), F = PW + TD; return close((F * rate * t) / 100 - TD, BG, 1e-6); },
        });
      },
    ],
    Hard: [
      (r) => {
        const F = 2100 * r.pick([1, 2, 3]), rt = r.pick([5]);
        const TD = (F * rt) / (100 + rt), PW = F - TD;
        return mcq(r, {
          q: `A bill of ${inr(F)} is due in 6 months. If money earns 10% per annum simple interest, what is its present worth?`,
          ans: PW, bad: [F - (F * rt) / 100, F - TD * 2, (F * 100) / 110, F * 0.95 + 5], f: inr,
          why: `Interest for 6 months at 10% = 5%. Present worth = ${F} × 100/105 = ${PW}.`,
          trap: `discounting by 5% of the face value is the banker's method; present worth divides by (1 + 5%).`,
          proof: () => close(PW * 1.05, F, 1e-6),
        });
      },
      (r) => {
        const PW = r.pick([800, 1200, 2000]), rate = r.pick([5, 10]), t = r.pick([1, 2]);
        const TD = (PW * rate * t) / 100, F = PW + TD, BD = (F * rate * t) / 100;
        return mcq(r, {
          q: `The banker's discount and true discount on a bill are ${inr(BD)} and ${inr(TD)}. Find the face value of the bill.`,
          ans: F, bad: [BD + TD, BD - TD, (BD * TD) / (BD + TD) * 2 / 2 + 100, TD * rate], f: inr,
          why: `Sum = (BD × TD) ÷ (BD − TD) = ${BD}×${TD}/${BD - TD} = ${F}.`,
          trap: `the formula divides by the banker's GAIN (BD − TD), not their sum.`,
          proof: () => close((BD * TD) / (BD - TD), F, 1e-6),
        });
      },
    ],
  },
};

function fmt0(x: number) { return String(Math.round(x)); }

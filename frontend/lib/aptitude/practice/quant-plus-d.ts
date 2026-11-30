// Upgraded Quant templates, group D: algebra, progressions, mensuration, geometry, heights, counting, probability, data.
import { frac, nCr, type DataSpec, type Generator } from "./core";
import { close, inr, mcq, names, r2 } from "./quant-kit";

const cnt = (x: number) => `${x}`;
const perms = <T,>(arr: T[]): T[][] => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
const fracOf = (num: number, den: number) => frac(num, den);

export const quantPlusD: Record<string, Generator> = {
  "basic-algebra": {
    Medium: [
      (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), ans = 4 * a * a + 9 * b * b;
        return mcq(r, {
          q: `If a = ${a} and b = ${b}, find the value of (2a − 3b)² + 12ab.`,
          ans, bad: [(2 * a + 3 * b) ** 2, (2 * a - 3 * b) ** 2, 4 * a * a - 9 * b * b, ans + 12 * a * b], f: cnt,
          why: `(2a − 3b)² + 12ab = 4a² − 12ab + 9b² + 12ab = 4a² + 9b². With a = ${a}, b = ${b}: ${4 * a * a} + ${9 * b * b} = ${ans}.`,
          trap: `the −12ab from the square cancels the +12ab, leaving a sum of squares (not a perfect square of a sum).`,
          proof: () => (2 * a - 3 * b) ** 2 + 12 * a * b === ans,
        });
      },
      (r) => {
        const k = r.int(3, 9), ans = k * k - 2;
        return mcq(r, {
          q: `If x + 1/x = ${k}, what is the value of x² + 1/x²?`,
          ans, bad: [k * k, k * k + 2, 2 * k, k * k - 1], f: cnt,
          why: `Square both sides: x² + 2 + 1/x² = ${k * k} → x² + 1/x² = ${k * k} − 2 = ${ans}.`,
          trap: `squaring x + 1/x gives a middle term 2·x·(1/x) = 2 that must be subtracted.`,
          proof: () => { const x = (k + Math.sqrt(k * k - 4)) / 2; return close(x * x + 1 / (x * x), ans, 1e-9); },
        });
      },
    ],
    Hard: [
      (r) => {
        const k = r.int(3, 6), ans = k ** 3 - 3 * k;
        return mcq(r, {
          q: `If x + 1/x = ${k}, find x³ + 1/x³.`,
          ans, bad: [k ** 3, k ** 3 + 3 * k, k * k * k - k, ans + 3], f: cnt,
          why: `Cube both sides: x³ + 1/x³ + 3(x + 1/x) = ${k ** 3} → x³ + 1/x³ = ${k ** 3} − 3×${k} = ${ans}.`,
          trap: `cubing x + 1/x brings in 3(x + 1/x), not 3.`,
          proof: () => { const x = (k + Math.sqrt(k * k - 4)) / 2; return close(x ** 3 + 1 / x ** 3, ans, 1e-6); },
        });
      },
      (r) => {
        const a = r.int(4, 12), b = r.int(1, a - 1), d = a - b, p = a * b, ans = a ** 3 - b ** 3;
        return mcq(r, {
          q: `The difference of two positive numbers is ${d} and their product is ${p}. Find the difference of their cubes.`,
          ans, bad: [d ** 3, d ** 3 + p * d, d * (d * d + p), ans - 3 * p], f: cnt,
          why: `a³ − b³ = (a − b)³ + 3ab(a − b) = ${d ** 3} + 3×${p}×${d} = ${ans}.`,
          trap: `a³ − b³ = (a − b)(a² + ab + b²), and a² + b² is not (a − b)².`,
          proof: () => { for (let x = 1; x <= 30; x++) for (let y = 1; y < x; y++) if (x - y === d && x * y === p) return x ** 3 - y ** 3 === ans; return false; },
        });
      },
    ],
  },

  "algebraic-identities": {
    Medium: [
      (r) => {
        const n = r.pick([50, 100, 200, 500]), d = r.pick([2, 3, 4, 5, 6, 8]);
        return mcq(r, {
          q: `Using an algebraic identity, evaluate ${n + d} × ${n - d} without long multiplication.`,
          ans: n * n - d * d, bad: [n * n + d * d, n * n - 2 * d, (n - d) ** 2, n * n - d], f: cnt,
          why: `(a + b)(a − b) = a² − b² with a = ${n}, b = ${d}: ${n * n} − ${d * d} = ${n * n - d * d}.`,
          trap: `it is a difference of squares, not a sum.`,
          proof: () => (n + d) * (n - d) === n * n - d * d,
        });
      },
      (r) => {
        const a = r.int(2, 12), b = r.int(2, 12), S = a + b, P = a * b;
        return mcq(r, {
          q: `If a + b = ${S} and ab = ${P}, find a² + b².`,
          ans: S * S - 2 * P, bad: [S * S, S * S + 2 * P, S * S - P, (a - b) ** 2], f: cnt,
          why: `a² + b² = (a + b)² − 2ab = ${S * S} − ${2 * P} = ${S * S - 2 * P}.`,
          trap: `(a + b)² includes the cross term 2ab, which must be removed.`,
          proof: () => a * a + b * b === S * S - 2 * P,
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), s = a + b + c, q = a * b + b * c + c * a;
        return mcq(r, {
          q: `If a + b + c = ${s} and ab + bc + ca = ${q}, find a² + b² + c².`,
          ans: s * s - 2 * q, bad: [s * s - q, s * s, s * s + 2 * q, s * s - 3 * q], f: cnt,
          why: `(a + b + c)² = a² + b² + c² + 2(ab + bc + ca), so a² + b² + c² = ${s * s} − 2×${q} = ${s * s - 2 * q}.`,
          trap: `the cross terms come in pairs, so subtract 2(ab + bc + ca), not ab + bc + ca.`,
          proof: () => a * a + b * b + c * c === s * s - 2 * q,
        });
      },
      (r) => {
        const x = r.int(2, 9), y = r.int(1, 8), s = x + y, p = x * y;
        return mcq(r, {
          q: `If x + y = ${s} and xy = ${p}, what is the value of x³ + y³?`,
          ans: s ** 3 - 3 * s * p, bad: [s ** 3, s ** 3 - 3 * p, s ** 3 + 3 * s * p, s * (s * s - p)], f: cnt,
          why: `x³ + y³ = (x + y)³ − 3xy(x + y) = ${s ** 3} − 3×${p}×${s} = ${s ** 3 - 3 * s * p}.`,
          trap: `expand the cube of the sum, then remove 3xy(x + y).`,
          proof: () => x ** 3 + y ** 3 === s ** 3 - 3 * s * p,
        });
      },
    ],
  },

  "linear-equations": {
    Medium: [
      (r) => {
        const [n] = names(r, 1), pen = r.int(5, 20), book = r.int(20, 60);
        const t1 = 2 * pen + 3 * book, t2 = 3 * pen + 2 * book, ans = pen + book;
        return mcq(r, {
          q: `At a stationery shop, ${n} pays ${inr(t1)} for 2 pens and 3 notebooks. A friend pays ${inr(t2)} for 3 pens and 2 notebooks of the same kinds. What is the cost of one pen and one notebook together?`,
          ans, bad: [(t1 + t2) / 2, t1 - t2, (t1 + t2) / 3, ans + 5], f: inr,
          why: `Add the two equations: 5 pens + 5 notebooks = ${t1 + t2}. So one pen + one notebook = ${t1 + t2}/5 = ${ans}.`,
          trap: `you do not need each price — adding the equations gives the combination directly.`,
          proof: () => { const det = 2 * 2 - 3 * 3, P = (t1 * 2 - t2 * 3) / det, B = (2 * t2 - 3 * t1) / det; return close(P + B, ans, 1e-9); },
        });
      },
      (r) => {
        const n = r.int(30, 60), pa = r.pick([150, 200, 250]), pc = r.pick([80, 100, 120]), a = r.int(10, n - 10), total = a * pa + (n - a) * pc;
        return mcq(r, {
          q: `A cinema sold ${n} tickets for ${inr(total)}. Adult tickets cost ${inr(pa)} and child tickets cost ${inr(pc)}. How many adult tickets were sold?`,
          ans: a, bad: [n - a, total / pa, (total - n * pc) / pc, a + 5], f: cnt,
          why: `If all ${n} were child tickets the takings would be ${n * pc}. Each adult ticket adds ${pa - pc}: (${total} − ${n * pc})/${pa - pc} = ${a}.`,
          trap: `the two ticket types have different prices, so the count is not just total ÷ price.`,
          proof: () => { for (let x = 0; x <= n; x++) if (x * pa + (n - x) * pc === total) return x === a; return false; },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.int(5, 25), b = r.int(5, 25), c = r.int(5, 25), x = a + b, y = b + c, z = a + c;
        return mcq(r, {
          q: `Three friends compare their savings in pairs: Aarav + Bhavna = ${inr(x)}, Bhavna + Chitra = ${inr(y)}, and Aarav + Chitra = ${inr(z)}. How much do the three have altogether?`,
          ans: a + b + c, bad: [x + y + z, (x + y + z) / 3, Math.max(x, y, z), a + b + c + 5], f: inr,
          why: `Adding all three pair sums counts each person twice: ${x + y + z} = 2 × total, so total = ${a + b + c}.`,
          trap: `each person is counted twice in the three pair sums.`,
          proof: () => { for (let A = 0; A <= 60; A++) for (let B = 0; B <= 60; B++) { if (A + B !== x) continue; const C = y - B; if (C >= 0 && A + C === z) return A + B + C === a + b + c; } return false; },
        });
      },
      (r) => {
        const x = r.int(2, 9), y = r.int(1, 9), e1 = 3 * x + 2 * y, e2 = 5 * x - y;
        return mcq(r, {
          q: `Solve the simultaneous equations 3x + 2y = ${e1} and 5x − y = ${e2}. What is the value of x + y?`,
          ans: x + y, bad: [x - y, x * y, x + 2 * y, 2 * x + y], f: cnt,
          why: `Multiply the second equation by 2 and add: 13x = ${e1 + 2 * e2} → x = ${x}. Then y = 5×${x} − ${e2} = ${y}. So x + y = ${x + y}.`,
          trap: `solve for both unknowns before adding.`,
          proof: () => { for (let X = -30; X <= 30; X++) for (let Y = -30; Y <= 30; Y++) if (3 * X + 2 * Y === e1 && 5 * X - Y === e2) return X + Y === x + y; return false; },
        });
      },
    ],
  },

  "quadratic-equations": {
    Medium: [
      (r) => {
        const p = r.int(2, 9), q = r.int(-9, -1), S = p + q, P = p * q;
        return mcq(r, {
          q: `What is the larger root of the equation x² ${S >= 0 ? "−" : "+"} ${Math.abs(S)}x ${P >= 0 ? "+" : "−"} ${Math.abs(P)} = 0?`,
          ans: p, bad: [q, -p, S, p + 1], f: cnt,
          why: `Find two numbers with sum ${S} and product ${P}: ${p} and ${q}. The larger root is ${p}.`,
          trap: `for x² − Sx + P = 0 the roots add to S and multiply to P.`,
          proof: () => p * p - S * p + P === 0 && q * q - S * q + P === 0 && p > q,
        });
      },
      (r) => {
        const n = r.int(2, 9), k = 2 * n;
        return mcq(r, {
          q: `For what positive value of k does the equation x² + kx + ${n * n} = 0 have two equal roots?`,
          ans: k, bad: [n, n * n, 4 * n, k + 2], f: cnt,
          why: `Equal roots need the discriminant k² − 4×${n * n} = 0 → k² = ${4 * n * n} → k = ${k}.`,
          trap: `discriminant zero means k² = 4ac; take the positive root as asked.`,
          proof: () => k * k - 4 * n * n === 0,
        });
      },
    ],
    Hard: [
      (r) => {
        const p = r.int(1, 9), q = r.int(1, 9), S = p + q, P = p * q;
        return mcq(r, {
          q: `The roots of x² − ${S}x + ${P} = 0 are α and β. What is the value of (α − β)²?`,
          ans: S * S - 4 * P, bad: [S * S, S * S - 2 * P, S - 2 * P, S * S + 4 * P], f: cnt,
          why: `(α − β)² = (α + β)² − 4αβ = ${S * S} − ${4 * P} = ${S * S - 4 * P}.`,
          trap: `(α − β)² uses −4αβ, whereas α² + β² uses −2αβ.`,
          proof: () => (p - q) ** 2 === S * S - 4 * P,
        });
      },
      (r) => {
        const l = r.int(6, 20), w = r.int(3, l - 1), s = l + w, A = l * w, [n] = names(r, 1);
        return mcq(r, {
          q: `${n}'s rectangular garden has a perimeter of ${2 * s} m and an area of ${A} m². What is the length of the longer side?`,
          ans: l, bad: [w, s, A / s, l + 2], f: (x) => `${x} m`,
          why: `Sides add to ${s} and multiply to ${A}: they are roots of x² − ${s}x + ${A} = 0 → ${l} and ${w}. Longer = ${l} m.`,
          trap: `perimeter gives the SUM of length and breadth (half the perimeter), not the sum of all four sides.`,
          proof: () => { for (let x = 1; x <= s; x++) if (x * (s - x) === A) return Math.max(x, s - x) === l; return false; },
        });
      },
    ],
  },

  progressions: {
    Medium: [
      (r) => {
        const [n] = names(r, 1), a = r.pick([500, 800, 1000]), d = r.pick([100, 150, 200]), m = r.int(8, 15);
        const ans = (m * (2 * a + (m - 1) * d)) / 2;
        return mcq(r, {
          q: `${n} starts a savings plan: ${inr(a)} in the first month, and every following month deposits ${inr(d)} more than the previous month. How much is saved in ${m} months?`,
          ans, bad: [m * a + d * m, (m * (2 * a + m * d)) / 2, a + (m - 1) * d, m * (a + (m - 1) * d)], f: inr,
          why: `AP with a = ${a}, d = ${d}, n = ${m}: S = n/2 [2a + (n − 1)d] = ${m}/2 × (${2 * a} + ${(m - 1) * d}) = ${ans}.`,
          trap: `(n − 1) differences are added, not n.`,
          proof: () => { let t = 0; for (let i = 0; i < m; i++) t += a + i * d; return t === ans; },
        });
      },
      (r) => {
        const a = r.int(2, 6), ra = r.pick([2, 3, 4]), t3 = a * ra ** 2, t6 = a * ra ** 5;
        return mcq(r, {
          q: `In a geometric progression, the 3rd term is ${t3} and the 6th term is ${t6}. What is the common ratio?`,
          ans: ra, bad: [t6 / t3, (t6 - t3) / 3, ra + 1, Math.cbrt(t6 / t3) + 1], f: cnt,
          why: `t6/t3 = r³ → r³ = ${t6 / t3} → r = ${ra}.`,
          trap: `3 steps separate the 3rd and 6th terms, so take a CUBE root of the ratio.`,
          proof: () => { let t = a; const terms = [t]; for (let i = 1; i < 6; i++) { t *= ra; terms.push(t); } return terms[2] === t3 && terms[5] === t6; },
        });
      },
    ],
    Hard: [
      (r) => {
        const k = r.pick([7, 9, 11, 13]), L = r.int(100, 300), U = L + r.int(300, 700);
        const ans = Math.floor(U / k) - Math.ceil(L / k) + 1;
        return mcq(r, {
          q: `How many numbers between ${L} and ${U} (both inclusive) are divisible by ${k}?`,
          ans, bad: [ans + 1, ans - 1, Math.floor((U - L) / k) + 2, Math.floor(U / k)], f: cnt,
          why: `Multiples of ${k} form an AP. First ≥ ${L}: ${Math.ceil(L / k) * k}; last ≤ ${U}: ${Math.floor(U / k) * k}. Count = (${Math.floor(U / k) * k} − ${Math.ceil(L / k) * k})/${k} + 1 = ${ans}.`,
          trap: `use n = (last − first)/d + 1; the "+1" is easy to forget.`,
          proof: () => { let c = 0; for (let i = L; i <= U; i++) if (i % k === 0) c++; return c === ans; },
        });
      },
      (r) => {
        const a = r.int(5, 14), d = r.int(1, 4), S = 3 * a, P = a * (a * a - d * d);
        return mcq(r, {
          q: `Three positive numbers are in arithmetic progression. Their sum is ${S} and their product is ${P}. What is the largest of the three?`,
          ans: a + d, bad: [a, a - d, a + 2 * d, S / 2], f: cnt,
          why: `Let the numbers be a − d, a, a + d. Sum 3a = ${S} → a = ${a}. Product a(a² − d²) = ${P} → d = ${d}. Largest = ${a + d}.`,
          trap: `choosing the middle term as the variable makes the sum trivial.`,
          proof: () => { for (let x = 1; x <= 40; x++) for (let y = x + 1; y <= 40; y++) { const z = S - x - y; if (z > y && y - x === z - y && x * y * z === P) return z === a + d; } return false; },
        });
      },
    ],
  },

  mensuration: {
    Medium: [
      (r) => {
        const p = r.pick([10, 20, 50, 100]), ans = (1 + p / 100) ** 2 * 100 - 100;
        return mcq(r, {
          q: `The radius of a cylindrical water tank is increased by ${p}% while its height stays the same. By what percentage does its volume increase?`,
          ans, bad: [p, 2 * p, ans + 5, p + p / 2], f: (x) => `${x}%`,
          why: `Volume ∝ r². New volume = (1 + ${p}/100)² = ${(1 + p / 100) ** 2} times the old → increase of ${ans}%.`,
          trap: `volume depends on the SQUARE of the radius, so the increase is more than ${p}%.`,
          proof: () => { const r0 = 10, h = 7, v0 = Math.PI * r0 * r0 * h, v1 = Math.PI * (r0 * (1 + p / 100)) ** 2 * h; return close(((v1 - v0) / v0) * 100, ans, 1e-6); },
        });
      },
      (r) => {
        const L = r.pick([15, 18, 24, 30]), W = r.pick([12, 16, 20]), wd = r.pick([0.75, 1.5, 0.6]), price = r.pick([40, 60, 80, 120]);
        const len = Math.round((L * W) / wd), ans = len * price;
        return mcq(r, {
          q: `A hall ${L} m long and ${W} m wide is to be fully carpeted using carpet that is ${wd * 100} cm wide, costing ₹${price} per metre of carpet. What is the total cost?`,
          ans, bad: [L * W * price, (L + W) * 2 * price, (len * price) / 2, ans + price * 10], f: inr,
          why: `Area = ${L * W} m². Length of carpet = area ÷ width = ${L * W} ÷ ${wd} = ${len} m. Cost = ${len} × ${price} = ${ans}.`,
          trap: `carpet is sold per metre of LENGTH of a ${wd} m-wide strip, not per square metre.`,
          proof: () => { let covered = 0, m = 0; while (covered < L * W - 1e-9) { covered += wd; m++; } return m * price === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const rr = r.pick([1, 2, 3]), k = r.pick([2, 3, 4, 5]), R = rr * k;
        return mcq(r, {
          q: `A solid metal sphere of radius ${R} cm is melted and recast into small spheres of radius ${rr} cm each. How many small spheres can be made?`,
          ans: k ** 3, bad: [k ** 2, 3 * k, k ** 3 / 2, k * (k + 1)], f: cnt,
          why: `Volume ∝ r³, so the number of small spheres = (${R}/${rr})³ = ${k}³ = ${k ** 3}.`,
          trap: `volumes scale with the CUBE of the radius ratio, not the square or the ratio itself.`,
          proof: () => close((4 / 3) * Math.PI * R ** 3 / ((4 / 3) * Math.PI * rr ** 3), k ** 3, 1e-6),
        });
      },
      (r) => {
        const l = r.pick([40, 50, 60]), w = r.pick([30, 40]), p = r.pick([2, 3, 4, 5]);
        const ans = l * w - (l - 2 * p) * (w - 2 * p);
        return mcq(r, {
          q: `A rectangular park measures ${l} m by ${w} m. A uniform path ${p} m wide runs around the inside of its boundary. What is the area of the path?`,
          ans, bad: [2 * (l + w) * p, (l - p) * (w - p), l * w - (l - p) * (w - p), ans + p * p], f: (x) => `${x} m²`,
          why: `Inner rectangle = (${l} − ${2 * p}) × (${w} − ${2 * p}) = ${(l - 2 * p) * (w - 2 * p)}. Path = ${l * w} − ${(l - 2 * p) * (w - 2 * p)} = ${ans} m².`,
          trap: `the path takes ${p} m from BOTH sides, so subtract ${2 * p} m from each dimension.`,
          proof: () => { const a = 2 * l * p, b = 2 * (w - 2 * p) * p; return a + b === ans; },
        });
      },
    ],
  },

  geometry: {
    Medium: [
      (r) => {
        const n = r.pick([5, 6, 8, 9, 10, 12, 18, 20]);
        return mcq(r, {
          q: `What is the measure of each interior angle of a regular polygon with ${n} sides?`,
          ans: 180 - 360 / n, bad: [360 / n, ((n - 2) * 180) / (n + 1), 180 - 360 / (n + 1), 180 - 180 / n], f: (x) => `${x}°`,
          why: `Exterior angle = 360°/${n} = ${360 / n}°. Interior = 180° − ${360 / n}° = ${180 - 360 / n}°.`,
          trap: `${360 / n}° is the EXTERIOR angle.`,
          proof: () => close(((n - 2) * 180) / n, 180 - 360 / n, 1e-9),
        });
      },
      (r) => {
        const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = r.pick([2, 3]);
        return mcq(r, {
          q: `A ${c * k} m ladder rests against a vertical wall with its foot ${a * k} m from the wall. How high up the wall does the ladder reach?`,
          ans: b * k, bad: [c * k - a * k, (a + b) * k, Math.round(Math.sqrt(c * c * k * k + a * a * k * k)), b * k + k], f: (x) => `${x} m`,
          why: `Height = √(${c * k}² − ${a * k}²) = √${(c * c - a * a) * k * k} = ${b * k} m.`,
          trap: `the ladder is the hypotenuse, not a leg.`,
          proof: () => (a * k) ** 2 + (b * k) ** 2 === (c * k) ** 2,
        });
      },
    ],
    Hard: [
      (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5]]), k = r.int(2, 6);
        return mcq(r, {
          q: `Two similar triangles have corresponding sides in the ratio ${p}:${q}. If the smaller triangle has an area of ${p * p * k} cm², what is the area of the larger one?`,
          ans: q * q * k, bad: [(p * p * k * q) / p, q * k * p, p * p * k + (q - p) * k, q * q * k - p * p * k], f: (x) => `${x} cm²`,
          why: `Areas of similar figures are in the ratio of the SQUARES of the sides: ${p * p}:${q * q}. Larger = ${p * p * k} × ${q * q}/${p * p} = ${q * q * k}.`,
          trap: `area scales with the square of the side ratio, not the ratio itself.`,
          proof: () => close((p * p * k) / (p * p), (q * q * k) / (q * q), 1e-9),
        });
      },
      (r) => {
        const [a, b, c] = r.pick([[5, 12, 13], [8, 15, 17], [3, 4, 5], [7, 24, 25]]), k = r.pick([1, 2, 3]);
        return mcq(r, {
          q: `A point P is ${c * k} cm from the centre of a circle of radius ${a * k} cm. What is the length of the tangent drawn from P to the circle?`,
          ans: b * k, bad: [(c - a) * k, (c + a) * k, c * k - 1, a * k + b], f: (x) => `${x} cm`,
          why: `The tangent is perpendicular to the radius at the touch point, forming a right triangle: tangent = √(${c * k}² − ${a * k}²) = ${b * k} cm.`,
          trap: `the radius to the touch point is perpendicular to the tangent, which makes the centre-to-P distance the hypotenuse.`,
          proof: () => (a * k) ** 2 + (b * k) ** 2 === (c * k) ** 2,
        });
      },
    ],
  },

  "heights-and-distances": {
    Medium: [
      (r) => {
        const d = r.pick([20, 30, 40, 50, 60]), e = r.pick([1.5, 1.6, 1.8]), ans = d + e;
        return mcq(r, {
          q: `An observer whose eye level is ${e} m above the ground stands ${d} m from the foot of a tower and sees its top at an angle of elevation of 45°. What is the height of the tower?`,
          ans, bad: [d, d * 1.73 + e, d - e, 2 * d], f: (x) => `${x} m`,
          why: `tan 45° = 1, so the height above eye level equals the distance, ${d} m. Add the eye height: ${d} + ${e} = ${ans} m.`,
          trap: `the angle is measured from the eye, so add the observer's eye height.`,
          proof: () => close(d * Math.tan(Math.PI / 4) + e, ans, 1e-9),
        });
      },
      (r) => {
        const d = r.pick([20, 30, 40, 50]), ans = r2(d * 1.73);
        return mcq(r, {
          q: `The angle of elevation of the top of a flagpole from a point ${d} m from its foot on level ground is 60°. Find the height of the flagpole. (Take √3 = 1.73.)`,
          ans, bad: [d, r2(d / 1.73), r2(d * 1.41), r2(d * 2)], f: (x) => `${x} m`,
          why: `tan 60° = height/distance = √3, so height = ${d} × 1.73 = ${ans} m.`,
          trap: `tan 60° = √3 (for 30° it is 1/√3); do not swap them.`,
          proof: () => Math.abs(d * Math.tan(Math.PI / 3) - ans) / ans < 0.01,
        });
      },
    ],
    Hard: [
      (r) => {
        const d = r.pick([40, 60, 80, 100]), ans = r2((d * 1.73) / 2);
        return mcq(r, {
          q: `From a point on level ground the angle of elevation of the top of a tower is 30°. After walking ${d} m towards the tower, the angle of elevation becomes 60°. What is the height of the tower? (Take √3 = 1.73.)`,
          ans, bad: [r2(d * 1.73), d / 2, r2(d / 1.73), r2(d * 0.866 * 2)], f: (x) => `${x} m`,
          why: `With h the height: h/tan 30° − h/tan 60° = ${d} → h(√3 − 1/√3) = ${d} → h × 2/√3 = ${d} → h = ${d}√3/2 = ${ans} m.`,
          trap: `the difference of the two horizontal distances is the distance walked.`,
          proof: () => { const h = d / (1 / Math.tan(Math.PI / 6) - 1 / Math.tan(Math.PI / 3)); return Math.abs(h - ans) / ans < 0.01; },
        });
      },
      (r) => {
        const u = r.int(2, 5), v = r.int(1, u - 1), k = r.pick([1, 4, 9]);
        const a = u * u * k, b = v * v * k, h = u * v * k;
        return mcq(r, {
          q: `The angles of elevation of the top of a pole from two points on the same straight line through its foot, at distances ${a} m and ${b} m from the foot, are complementary (they add up to 90°). Find the height of the pole.`,
          ans: h, bad: [(a + b) / 2, a - b, Math.sqrt(a + b), h + k], f: (x) => `${r2(x)} m`,
          why: `If the angles are θ and 90° − θ, then tan θ = h/${a} and tan(90° − θ) = h/${b}. Their product is 1, so h² = ${a} × ${b} → h = √${a * b} = ${h} m.`,
          trap: `tan θ × tan(90° − θ) = 1, so h² = (distance 1) × (distance 2).`,
          proof: () => close(Math.atan(h / a) + Math.atan(h / b), Math.PI / 2, 1e-9),
        });
      },
    ],
  },

  combinations: {
    Medium: [
      (r) => {
        const m = r.int(4, 7), w = r.int(3, 5), k = r.int(3, 4);
        const ans = nCr(m + w, k) - nCr(m, k);
        return mcq(r, {
          q: `A project committee of ${k} is to be chosen from ${m} men and ${w} women, with at least one woman on it. In how many ways can this be done?`,
          ans, bad: [nCr(m + w, k), nCr(w, 1) * nCr(m + w - 1, k - 1), nCr(m, k), nCr(w, 1) * nCr(m, k - 1)], f: cnt,
          why: `Total ways = C(${m + w}, ${k}) = ${nCr(m + w, k)}. Subtract the all-men committees C(${m}, ${k}) = ${nCr(m, k)}: ${ans}.`,
          trap: `choosing "one woman first, then the rest" counts committees with several women more than once.`,
          proof: () => { const n = m + w; let c = 0; for (let mask = 0; mask < 1 << n; mask++) { let bits = 0, hasW = false; for (let i = 0; i < n; i++) if (mask & (1 << i)) { bits++; if (i >= m) hasW = true; } if (bits === k && hasW) c++; } return c === ans; },
        });
      },
      (r) => {
        const n = r.int(7, 10), k = r.int(3, 4);
        const ans = nCr(n - 2, k - 1);
        return mcq(r, {
          q: `A coach must pick ${k} players from a squad of ${n}. Two particular players, Arjun and Imran, refuse to play unless Arjun is included, and the coach decides to include Arjun but exclude Imran. In how many ways can the team be chosen?`,
          ans, bad: [nCr(n, k), nCr(n - 1, k - 1), nCr(n - 2, k), nCr(n - 1, k)], f: cnt,
          why: `Arjun is in and Imran is out, so choose the remaining ${k - 1} from the other ${n - 2}: C(${n - 2}, ${k - 1}) = ${ans}.`,
          trap: `once two players are fixed, only the remaining ${n - 2} are free to choose from.`,
          proof: () => { let c = 0; for (let mask = 0; mask < 1 << n; mask++) { let bits = 0; for (let i = 0; i < n; i++) if (mask & (1 << i)) bits++; if (bits === k && mask & 1 && !(mask & 2)) c++; } return c === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.int(8, 12), k = r.int(4, Math.min(6, n - 2));
        const ans = nCr(n, 3) - nCr(k, 3);
        return mcq(r, {
          q: `There are ${n} points in a plane, of which exactly ${k} lie on one straight line and no other three are collinear. How many triangles can be formed with these points as vertices?`,
          ans, bad: [nCr(n, 3), nCr(n, 3) - k, nCr(n - k, 3), nCr(n, 3) - nCr(k, 2)], f: cnt,
          why: `Any 3 points give a triangle except 3 collinear points: C(${n}, 3) − C(${k}, 3) = ${nCr(n, 3)} − ${nCr(k, 3)} = ${ans}.`,
          trap: `three collinear points do not form a triangle and must be removed.`,
          proof: () => { let c = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) if (!(a < k && b < k && d < k)) c++; return c === ans; },
        });
      },
      (r) => {
        const n = r.int(6, 12), ans = (n * (n - 3)) / 2;
        return mcq(r, {
          q: `A convex fort wall has ${n} corner towers, one at each vertex of a ${n}-sided polygon. A walkway is built between every pair of towers that are NOT neighbours along the wall. How many walkways are built?`,
          ans, bad: [nCr(n, 2), (n * (n - 1)) / 2 - n + 1, n * (n - 3), ans + n], f: cnt,
          why: `Joining any 2 of ${n} vertices gives C(${n}, 2) = ${nCr(n, 2)} segments; ${n} of them are sides. Diagonals = ${nCr(n, 2)} − ${n} = ${ans}.`,
          trap: `the sides are also vertex pairs, so subtract n.`,
          proof: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (j - i !== 1 && !(i === 0 && j === n - 1)) c++; return c === ans; },
        });
      },
    ],
  },

  permutations: {
    Medium: [
      (r) => {
        const w = r.pick(["BANANA", "LEVEL", "PEPPER", "BALLOON", "REPEAT", "SUCCESS", "CIVIC", "TATTOO"]);
        const cts: Record<string, number> = {}; for (const c of w) cts[c] = (cts[c] ?? 0) + 1;
        const ans = Object.values(cts).reduce((d, c) => d / factorial(c), factorial(w.length));
        return mcq(r, {
          q: `In how many distinct ways can the letters of the word ${w} be arranged?`,
          ans, bad: [factorial(w.length), factorial(w.length) / Math.max(...Object.values(cts)), ans * 2, factorial(w.length - 1)], f: cnt,
          why: `${w.length}! divided by the factorial of each repeated letter's count: ${Object.entries(cts).filter(([, c]) => c > 1).map(([l, c]) => `${l}×${c}`).join(", ")} → ${ans}.`,
          trap: `repeated letters make swaps look identical, so divide by their factorials.`,
          proof: () => new Set(perms(w.split("")).map((p) => p.join(""))).size === ans,
        });
      },
      (r) => {
        const w = r.pick(["TRIANGLE", "PLATFORM", "KEYBOARD", "CHAPTERS"]), vow = w.split("").filter((c) => "AEIOU".includes(c)).length;
        const ans = factorial(w.length - vow + 1) * factorial(vow);
        return mcq(r, {
          q: `In how many ways can the letters of the word ${w} be arranged so that all the vowels stay together?`,
          ans, bad: [factorial(w.length), factorial(w.length - vow) * factorial(vow), factorial(w.length - vow + 1), ans / 2], f: cnt,
          why: `Treat the ${vow} vowels as one block: (${w.length - vow} + 1)! ways to arrange blocks and consonants, times ${vow}! orders inside the block = ${ans}.`,
          trap: `arrange the block among the consonants first, then arrange within the block.`,
          proof: () => { let c = 0; for (const p of perms(w.split(""))) { const idx = p.map((ch, i) => ("AEIOU".includes(ch) ? i : -1)).filter((i) => i >= 0); if (idx[idx.length - 1] - idx[0] === vow - 1) c++; } return c === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const maxD = r.pick([5, 6, 7]), len = r.pick([3, 4]), rule = r.pick(["even", "divisible by 5"] as const);
        const ok = (d: number) => (rule === "even" ? d % 2 === 0 : d % 5 === 0);
        const digs = Array.from({ length: maxD + 1 }, (_, i) => i);
        const perLast: Record<number, number> = {};
        const build = (prefix: number[], last: number): number => {
          if (prefix.length === len - 1) return 1;
          let c = 0;
          for (const d of digs) { if (d === last || prefix.includes(d)) continue; if (prefix.length === 0 && d === 0) continue; c += build([...prefix, d], last); }
          return c;
        };
        let ans = 0;
        for (const d of digs) if (ok(d)) { perLast[d] = build([], d); ans += perLast[d]; }
        const total = (() => { let c = 1; let avail = maxD; c *= avail; for (let i = 1; i < len; i++) { avail--; c *= avail + 1 - 0; } return c; })();
        return mcq(r, {
          q: `How many ${len}-digit numbers that are ${rule} can be formed from the digits ${digs.join(", ")} if no digit may be used more than once in a number?`,
          ans, bad: [ans + Object.values(perLast)[0], total, (maxD + 1) * maxD * (maxD - 1) * (len === 4 ? maxD - 2 : 1), ans - Object.values(perLast)[0]], f: cnt,
          why: `Split by the last digit, then fill the leading places (the first cannot be 0): ${Object.entries(perLast).map(([d, c]) => `ending in ${d}: ${c}`).join("; ")}. Total = ${ans}.`,
          trap: `a leading 0 is not allowed, and the digit used at the end is no longer available for the other places.`,
          proof: () => { let c = 0; const lo = 10 ** (len - 1), hi = 10 ** len - 1; for (let n = lo; n <= hi; n++) { const st = String(n); if (new Set(st).size === len && [...st].every((ch) => Number(ch) <= maxD) && ok(n % 10)) c++; } return c === ans; },
        });
      },
      (r) => {
        const n = r.int(5, 8);
        const ans = factorial(n - 1) - 2 * factorial(n - 2);
        return mcq(r, {
          q: `In how many ways can ${n} friends sit around a circular table if two particular friends, Neha and Pooja, must NOT sit next to each other?`,
          ans, bad: [factorial(n - 1), 2 * factorial(n - 2), factorial(n), factorial(n - 1) - factorial(n - 2)], f: cnt,
          why: `Total circular arrangements = (${n} − 1)! = ${factorial(n - 1)}. With the two together: 2 × (${n} − 2)! = ${2 * factorial(n - 2)}. Not together = ${ans}.`,
          trap: `circular arrangements fix one person, giving (n − 1)!, and "together" counts both orders of the pair.`,
          proof: () => { const rest = Array.from({ length: n - 1 }, (_, i) => i + 1); let c = 0; for (const p of perms(rest)) { const circ = [0, ...p]; let adj = false; for (let i = 0; i < n; i++) { const a = circ[i], b = circ[(i + 1) % n]; if ((a === 1 && b === 2) || (a === 2 && b === 1)) adj = true; } if (!adj) c++; } return c === ans; },
        });
      },
    ],
  },

  probability: {
    Medium: [
      (r) => {
        const s = r.int(4, 10), cntWays = Array.from({ length: 6 }, (_, i) => i + 1).filter((a) => s - a >= 1 && s - a <= 6).length;
        return mcq(r, {
          q: `Two fair dice are rolled together. What is the probability that the sum of the numbers on top is ${s}?`,
          ans: fracOf(cntWays, 36), bad: [fracOf(1, 36), fracOf(cntWays + 1, 36), fracOf(cntWays, 12), fracOf(cntWays * 2, 36 + 6)],
          why: `Of the 36 equally likely outcomes, ${cntWays} give a sum of ${s}. Probability = ${cntWays}/36 = ${fracOf(cntWays, 36)}.`,
          trap: `the dice are distinguishable, so (a, b) and (b, a) are different outcomes.`,
          proof: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) c++; return fracOf(c, 36) === fracOf(cntWays, 36); },
        });
      },
      (r) => {
        const R = r.int(3, 6), B = r.int(3, 6), n = R + B;
        const ans = fracOf(R * (R - 1) + B * (B - 1), n * (n - 1));
        return mcq(r, {
          q: `A bag holds ${R} red and ${B} blue marbles. Two marbles are drawn one after the other without replacement. What is the probability that both are the same colour?`,
          ans, bad: [fracOf(R * R + B * B, n * n), fracOf(R * (R - 1), n * (n - 1)), fracOf(2 * R * B, n * (n - 1)), fracOf(R + B - 2, n)],
          why: `Both red: ${R}/${n} × ${R - 1}/${n - 1}; both blue: ${B}/${n} × ${B - 1}/${n - 1}. Sum = ${ans}.`,
          trap: `without replacement, the second draw sees one fewer marble.`,
          proof: () => { const balls = [...Array(R).fill("R"), ...Array(B).fill("B")]; let same = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { tot++; if (balls[i] === balls[j]) same++; } return fracOf(same, tot) === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const n = r.int(3, 6);
        const ans = fracOf(2 ** n - 1, 2 ** n);
        return mcq(r, {
          q: `A fair coin is tossed ${n} times. What is the probability of getting at least one head?`,
          ans, bad: [fracOf(1, 2 ** n), fracOf(n, 2 ** n), fracOf(2 ** n - 2, 2 ** n), fracOf(1, 2)],
          why: `P(no head) = (1/2)^${n} = 1/${2 ** n}. P(at least one) = 1 − 1/${2 ** n} = ${ans}.`,
          trap: `use the complement: it is easier to count "no heads".`,
          proof: () => { let c = 0; for (let m = 0; m < 1 << n; m++) if (m > 0) c++; return fracOf(c, 1 << n) === ans; },
        });
      },
      (r) => {
        const variants: [string, (s: string, rk: number) => boolean][] = [
          ["a king or a heart", (s, rk) => rk === 12 || s === "H"],
          ["a face card (J, Q, K) or a spade", (s, rk) => rk >= 10 || s === "S"],
          ["an ace or a red card", (s, rk) => rk === 0 || s === "H" || s === "D"],
        ];
        const [label, test] = r.pick(variants);
        let c = 0; for (const s of ["S", "H", "D", "C"]) for (let rk = 0; rk < 13; rk++) if (test(s, rk)) c++;
        const ans = fracOf(c, 52);
        return mcq(r, {
          q: `A card is drawn at random from a well-shuffled standard deck of 52 cards. What is the probability that it is ${label}?`,
          ans, bad: [fracOf(c - 1, 52), fracOf(c + 1, 52), fracOf(c + 2, 52 + 0), fracOf(c - 3 > 0 ? c - 3 : 1, 52)],
          why: `Count favourable cards without double-counting the overlap: ${c}. Probability = ${c}/52 = ${ans}.`,
          trap: `a card that satisfies both conditions is counted only once.`,
          proof: () => { const suits = ["S", "H", "D", "C"]; let k = 0; for (let i = 0; i < 52; i++) if (test(suits[Math.floor(i / 13)], i % 13)) k++; return fracOf(k, 52) === ans; },
        });
      },
    ],
  },

  "data-interpretation": {
    Medium: [
      (r) => {
        const years = ["2021", "2022", "2023", "2024"];
        let x = r.int(40, 60), y = r.int(30, 50);
        const rowsA: number[] = [], rowsB: number[] = [];
        for (let i = 0; i < 4; i++) { x += r.int(-4, 12); y += r.int(-3, 10); rowsA.push(x); rowsB.push(y); }
        const i = r.int(0, 2), j = i + 1, company = r.pick(["Nova", "Zenith"]), arr = company === "Nova" ? rowsA : rowsB;
        const ans = r2(((arr[j] - arr[i]) / arr[i]) * 100);
        const data: DataSpec = { kind: "table", title: "Annual revenue (₹ crore)", headers: ["Year", "Nova Ltd", "Zenith Ltd"], rows: years.map((yr, k) => [yr, rowsA[k], rowsB[k]]) };
        return mcq(r, {
          q: `Using the table, what is the percentage change in ${company}'s revenue from ${years[i]} to ${years[j]}? (A negative value means a decrease.)`,
          ans, bad: [r2(((arr[j] - arr[i]) / arr[j]) * 100), arr[j] - arr[i], r2((arr[j] / arr[i]) * 100), r2(((arr[j] - arr[i]) / arr[i]) * 100 + 5)], f: (v) => `${v}%`,
          why: `Change = ${arr[j]} − ${arr[i]} = ${arr[j] - arr[i]}. Percentage change = ${arr[j] - arr[i]}/${arr[i]} × 100 = ${ans}%.`,
          trap: `percentage change is measured against the EARLIER year's value.`,
          data, proof: () => { const t = data.kind === "table" ? data.rows : []; const from = Number(t[i][company === "Nova" ? 1 : 2]), to = Number(t[j][company === "Nova" ? 1 : 2]); return close(((to - from) / from) * 100, ans, 0.006); },
        });
      },
    ],
    Hard: [
      (r) => {
        const years = ["2021", "2022", "2023", "2024"], rowsA: number[] = [], rowsB: number[] = [];
        let x = r.int(40, 60), y = r.int(30, 50);
        for (let i = 0; i < 4; i++) { x += r.int(0, 12); y += r.int(0, 10); rowsA.push(x); rowsB.push(y); }
        const totA = rowsA.reduce((s, v) => s + v, 0), totB = rowsB.reduce((s, v) => s + v, 0), ans = r2(totA / 4 - totB / 4);
        const data: DataSpec = { kind: "table", title: "Annual revenue (₹ crore)", headers: ["Year", "Nova Ltd", "Zenith Ltd"], rows: years.map((yr, k) => [yr, rowsA[k], rowsB[k]]) };
        return mcq(r, {
          q: `From the table, by how many ₹ crore does Nova Ltd's average annual revenue over the four years exceed Zenith Ltd's average annual revenue?`,
          ans, bad: [totA - totB, r2(totA / 4), r2((totA - totB) / 3), r2(ans + 2.5)], f: (v) => `₹${v} crore`,
          why: `Nova average = ${totA}/4 = ${r2(totA / 4)}; Zenith average = ${totB}/4 = ${r2(totB / 4)}. Difference = ${ans}.`,
          trap: `subtract the averages (or total difference ÷ 4), not the totals.`,
          data, proof: () => { const t = data.kind === "table" ? data.rows : []; const a = t.reduce((s, row) => s + Number(row[1]), 0) / 4, b = t.reduce((s, row) => s + Number(row[2]), 0) / 4; return close(a - b, ans, 0.006); },
        });
      },
    ],
  },
};


// Upgraded Quant templates, group C: numbers, factors, LCM/HCF, divisibility, remainders, decimals, roots, indices, logs.
import { fmt, frac, gcd, lcm, type Generator } from "./core";
import { clock, close, mcq, names } from "./quant-kit";

const isqrt = (n: number) => Math.round(Math.sqrt(n));
const isPrimeNaive = (n: number) => { if (n < 2) return false; for (let i = 2; i < n; i++) if (n % i === 0) return false; return true; };
const divisors = (n: number) => { const d: number[] = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const pw = (b: number, e: number) => { let x = 1; for (let i = 0; i < e; i++) x *= b; return x; };
const big = (n: number) => BigInt(n);
const bigPow = (b: number, e: number) => { let x = BigInt(1); for (let i = 0; i < e; i++) x *= big(b); return x; };
const cnt = (x: number) => `${x}`;

export const quantPlusC: Record<string, Generator> = {
  "number-system": {
    Medium: [
      (r) => {
        const d = r.pick([13, 17, 23, 27, 36, 45, 56, 64]), [n] = names(r, 1);
        const ans = Math.floor(9999 / d) * d;
        return mcq(r, {
          q: `${n} is designing 4-digit security codes and wants the largest 4-digit code that is exactly divisible by ${d}. Which code should be chosen?`,
          ans, bad: [9999, ans - d, 9999 - d, ans + d], f: cnt,
          why: `9999 ÷ ${d} leaves remainder ${9999 % d}, so subtract it: 9999 − ${9999 % d} = ${ans}.`,
          trap: `${ans + d} is a 5-digit number, and 9999 itself is not divisible by ${d}.`,
          proof: () => { let k = 9999; while (k % d !== 0) k--; return k === ans; },
        });
      },
      (r) => {
        const [a, b] = r.pick([[6, 8], [9, 12], [12, 15], [8, 10], [14, 21]]), L = lcm(a, b);
        let N = r.int(1000, 9000);
        while (N % L === 0) N++;
        const ans = (L - (N % L)) % L;
        return mcq(r, {
          q: `What is the smallest number that must be added to ${N} so that the sum is divisible by both ${a} and ${b}?`,
          ans, bad: [N % L, (a - (N % a)) % a, (b - (N % b)) % b, L - ans + 1], f: cnt,
          why: `Divisible by both ${a} and ${b} means divisible by LCM = ${L}. ${N} mod ${L} = ${N % L}, so add ${L} − ${N % L} = ${ans}.`,
          trap: `fixing divisibility by ${a} alone can break divisibility by ${b}; work with the LCM ${L}.`,
          proof: () => { let k = 0; while ((N + k) % a !== 0 || (N + k) % b !== 0) k++; return k === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.int(2, 4), b = r.int(1, 3), c = r.int(1, 2), n = pw(2, a) * pw(3, b) * pw(5, c);
        const ans = a * b * (c + 1);
        return mcq(r, {
          q: `The number ${fmt(n)} = 2^${a} × 3^${b} × 5^${c}. How many of its positive factors are divisible by 6?`,
          ans, bad: [(a + 1) * (b + 1) * (c + 1), a * b * c, (a + 1) * b * (c + 1), a * (b + 1) * (c + 1)], f: cnt,
          why: `A factor divisible by 6 needs at least one 2 and one 3: powers of 2 from 1..${a} (${a} choices), 3 from 1..${b} (${b}), 5 from 0..${c} (${c + 1}). Total = ${a}×${b}×${c + 1} = ${ans}.`,
          trap: `${(a + 1) * (b + 1) * (c + 1)} counts ALL factors, including those not divisible by 6.`,
          proof: () => divisors(n).filter((x) => x % 6 === 0).length === ans,
        });
      },
      (r) => {
        const pool = [15, 25, 40, 50, 60, 125, 14, 35, 45, 75, 80, 16, 24, 32];
        const f = (m: number, p: number) => { let c = 0, x = m; while (x % p === 0) { x /= p; c++; } return c; };
        let nums = r.shuffle(pool).slice(0, 4), twos = 0, fives = 0;
        for (let t = 0; t < 50; t++) { nums = r.shuffle(pool).slice(0, 4); twos = nums.reduce((s, v) => s + f(v, 2), 0); fives = nums.reduce((s, v) => s + f(v, 5), 0); if (Math.min(twos, fives) > 0 && twos !== fives) break; }
        const prod = nums.reduce((p, v) => p * v, 1), ans = Math.min(twos, fives);
        return mcq(r, {
          q: `The product ${nums.join(" × ")} is computed. How many zeros are at the end of the product?`,
          ans, bad: [twos, fives, twos + fives, ans + 1], f: cnt,
          why: `Each trailing zero needs one 2 and one 5. Total 2s = ${twos}, total 5s = ${fives}, so zeros = min(${twos}, ${fives}) = ${ans}.`,
          trap: `count factors of 2 AND 5 across all numbers; zeros are limited by the scarcer one.`,
          proof: () => { const s = String(nums.map(big).reduce((a, b) => a * b, BigInt(1)));
          let z = 0; for (let i = s.length - 1; i >= 0 && s[i] === "0"; i--) z++; return z === ans && prod > 0; },
        });
      },
    ],
  },

  "types-of-numbers": {
    Medium: [
      (r) => {
        const a = r.int(10, 40), b = a + r.int(25, 45);
        let c = 0; for (let i = a + 1; i < b; i++) if (isPrimeNaive(i)) c++;
        return mcq(r, {
          q: `How many prime numbers lie strictly between ${a} and ${b}?`,
          ans: c, bad: [c + 1, c - 1, c + 2, Math.floor((b - a) / 3)], f: cnt, min: 0,
          why: `Check each number from ${a + 1} to ${b - 1} for divisibility by primes up to √${b}: there are ${c} primes.`,
          trap: `1 is not prime, and ${a} and ${b} themselves are excluded (strictly between).`,
          proof: () => { const sieve = Array(b + 1).fill(true); sieve[0] = sieve[1] = false; for (let i = 2; i * i <= b; i++) if (sieve[i]) for (let j = i * i; j <= b; j += i) sieve[j] = false; let k = 0; for (let i = a + 1; i < b; i++) if (sieve[i]) k++; return k === c; },
        });
      },
      (r) => {
        const N = r.pick([30, 36, 42, 45, 48, 60, 84]);
        const f = (() => { let m = N, res = N; for (let p = 2; p <= m; p++) if (m % p === 0) { while (m % p === 0) m /= p; res = (res / p) * (p - 1); } return res; })();
        return mcq(r, {
          q: `How many positive integers not exceeding ${N} have no common factor (other than 1) with ${N}?`,
          ans: f, bad: [N - f, N / 2, f + 2, N - 1], f: cnt,
          why: `Using Euler's totient: ${N} × ∏(1 − 1/p) over its prime factors gives ${f}.`,
          trap: `only numbers sharing NO prime factor with ${N} count, not just odd numbers.`,
          proof: () => { let k = 0; for (let i = 1; i <= N; i++) if (gcd(i, N) === 1) k++; return k === f; },
        });
      },
    ],
    Hard: [
      (r) => {
        const A = r.int(120, 600), B = A + r.int(300, 3000);
        const ans = Math.floor(Math.sqrt(B)) - Math.ceil(Math.sqrt(A)) + 1;
        return mcq(r, {
          q: `How many perfect squares are there between ${A} and ${B} (inclusive)?`,
          ans, bad: [ans + 1, ans - 1, Math.floor(Math.sqrt(B - A)), Math.floor(Math.sqrt(B)) - Math.floor(Math.sqrt(A))], f: cnt,
          why: `Smallest square ≥ ${A} is ${Math.ceil(Math.sqrt(A)) ** 2}; largest ≤ ${B} is ${Math.floor(Math.sqrt(B)) ** 2}. Count of roots = ${Math.floor(Math.sqrt(B))} − ${Math.ceil(Math.sqrt(A))} + 1 = ${ans}.`,
          trap: `count roots from ceil(√${A}) to floor(√${B}); an off-by-one is easy.`,
          proof: () => { let k = 0; for (let i = A; i <= B; i++) { const s = isqrt(i); if (s * s === i) k++; } return k === ans; },
        });
      },
      (r) => {
        const [a, b] = r.pick([[3, 5], [4, 7], [6, 8], [5, 9], [4, 6]]), N = r.pick([200, 300, 500, 1000]);
        const ans = N - Math.floor(N / a) - Math.floor(N / b) + Math.floor(N / lcm(a, b));
        return mcq(r, {
          q: `How many integers from 1 to ${N} are divisible by neither ${a} nor ${b}?`,
          ans, bad: [N - Math.floor(N / a) - Math.floor(N / b), N - Math.floor(N / lcm(a, b)), Math.floor(N / a) + Math.floor(N / b), ans + Math.floor(N / lcm(a, b))], f: cnt,
          why: `Inclusion–exclusion: ${N} − ⌊${N}/${a}⌋ − ⌊${N}/${b}⌋ + ⌊${N}/${lcm(a, b)}⌋ = ${ans}.`,
          trap: `numbers divisible by both ${a} and ${b} are subtracted twice unless added back.`,
          proof: () => { let k = 0; for (let i = 1; i <= N; i++) if (i % a !== 0 && i % b !== 0) k++; return k === ans; },
        });
      },
    ],
  },

  "factors-multiples": {
    Medium: [
      (r) => {
        const p = r.pick([2, 3]), q = r.pick([5, 7]), a = r.int(2, 4), b = r.int(1, 2), n = pw(p, a) * pw(q, b);
        const s = ((pw(p, a + 1) - 1) / (p - 1)) * ((pw(q, b + 1) - 1) / (q - 1));
        return mcq(r, {
          q: `What is the sum of all positive factors of ${n} (that is, ${p}^${a} × ${q}^${b})?`,
          ans: s, bad: [n, n + 1, (p + q) * (a + b), s - n], f: cnt,
          why: `Sum of factors = (1 + ${p} + … + ${p}^${a})(1 + ${q} + … + ${q}^${b}) = ${(pw(p, a + 1) - 1) / (p - 1)} × ${(pw(q, b + 1) - 1) / (q - 1)} = ${s}.`,
          trap: `the sum includes 1 and ${n} itself and every factor between.`,
          proof: () => divisors(n).reduce((t, v) => t + v, 0) === s,
        });
      },
      (r) => {
        const [a, b] = r.pick([[6, 14], [4, 18], [8, 12], [9, 15], [10, 25]]), L = lcm(a, b);
        const ans = Math.floor(999 / L) - Math.floor(99 / L);
        return mcq(r, {
          q: `How many 3-digit numbers are divisible by both ${a} and ${b}?`,
          ans, bad: [Math.floor(999 / a) - Math.floor(99 / a), Math.floor(999 / L), ans + 1, ans - 1], f: cnt,
          why: `Divisible by both means a multiple of LCM(${a}, ${b}) = ${L}. Multiples up to 999: ${Math.floor(999 / L)}; up to 99: ${Math.floor(99 / L)}. Difference = ${ans}.`,
          trap: `count only 3-digit multiples, so remove those below 100.`,
          proof: () => { let k = 0; for (let i = 100; i <= 999; i++) if (i % a === 0 && i % b === 0) k++; return k === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const pr = [2, 3, 5];
        let e = [1, 1, 1];
        do { e = [r.pick([1, 3, 2]), r.pick([1, 2, 3]), r.pick([1, 2])]; } while (e.every((x) => x % 2 === 0));
        const n = pr.reduce((p, q, i) => p * pw(q, e[i]), 1);
        const k = pr.reduce((p, q, i) => p * (e[i] % 2 ? q : 1), 1);
        return mcq(r, {
          q: `What is the smallest positive integer by which ${fmt(n)} must be multiplied so that the product is a perfect square?`,
          ans: k, bad: [n, k * 2, pr.reduce((p, q) => p * q, 1), pr.reduce((p, q, i) => p * (e[i] % 2 ? 1 : q), 1) * 2 + 1], f: cnt,
          why: `${fmt(n)} = ${pr.map((q, i) => `${q}^${e[i]}`).join(" × ")}. A perfect square needs every exponent even, so multiply by the primes with odd exponents: ${k}.`,
          trap: `only primes with an ODD exponent need fixing.`,
          proof: () => { for (let m = 1; m < 10000; m++) { const s = isqrt(n * m); if (s * s === n * m) return m === k; } return false; },
        });
      },
      (r) => {
        const n = r.pick([36, 48, 60, 72, 100, 144, 180]);
        const d = divisors(n).length, ans = Number.isInteger(Math.sqrt(n)) ? (d - 1) / 2 : d / 2;
        return mcq(r, {
          q: `In how many ways can ${n} be written as a product of two different positive integers, if the order of the two factors does not matter?`,
          ans, bad: [d, d / 2, Math.ceil(d / 2) + 1, d - 1], f: cnt,
          why: `${n} has ${d} factors, which pair up. ${Number.isInteger(Math.sqrt(n)) ? `Because ${n} is a perfect square, ${Math.sqrt(n)} × ${Math.sqrt(n)} is not "two different factors", so (${d} − 1)/2` : `So ${d}/2`} = ${ans}.`,
          trap: `a perfect square has a middle factor that pairs with itself and must be excluded.`,
          proof: () => { let k = 0; for (let i = 1; i < n; i++) for (let j = i + 1; j <= n; j++) if (i * j === n) k++; return k === ans; },
        });
      },
    ],
  },

  "lcm-hcf": {
    Medium: [
      (r) => {
        const h = r.pick([3, 4, 5, 6, 7]), [p, q] = r.pick([[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [5, 7]]), a = h * p, b = h * q, l = h * p * q;
        return mcq(r, {
          q: `The HCF of two numbers is ${h} and their LCM is ${l}. If one of the numbers is ${a}, what is the other?`,
          ans: b, bad: [l / h, h * l / a / 2, l - a, a + h], f: cnt,
          why: `Product of two numbers = HCF × LCM, so the other = ${h} × ${l} ÷ ${a} = ${b}.`,
          trap: `the product of the numbers equals HCF × LCM (not HCF + LCM).`,
          proof: () => gcd(a, b) === h && lcm(a, b) === l,
        });
      },
      (r) => {
        const [a, b, c] = r.pick([[12, 15, 20], [10, 14, 35], [8, 12, 18], [6, 9, 15], [20, 30, 45]]), start = r.pick([9 * 60, 10 * 60, 8 * 60 + 30]);
        const L = lcm(lcm(a, b), c);
        return mcq(r, {
          q: `Three temple bells ring at intervals of ${a}, ${b} and ${c} minutes. They ring together at ${clock(start)}. At what time will they next ring together?`,
          ans: clock(start + L), bad: [clock(start + a * b * c), clock(start + gcd(gcd(a, b), c)), clock(start + a + b + c), clock(start + L / 2)],
          why: `They ring together again after LCM(${a}, ${b}, ${c}) = ${L} minutes → ${clock(start + L)}.`,
          trap: `use the LCM of the intervals, not their product or HCF.`,
          proof: () => { let m = 1; while (!(m % a === 0 && m % b === 0 && m % c === 0)) m++; return clock(start + m) === clock(start + L); },
        });
      },
    ],
    Hard: [
      (r) => {
        let h = 12, qs = [3, 5, 7], rs = [3, 5, 7], g = 12;
        for (let t = 0; t < 400; t++) {
          h = r.int(8, 30); qs = [r.int(2, 9), r.int(2, 9), r.int(2, 9)]; rs = [r.int(1, 7), r.int(1, 7), r.int(1, 7)];
          g = gcd(gcd(h * qs[0], h * qs[1]), h * qs[2]);
          if (g === h && h > Math.max(...rs) && new Set(qs).size === 3) break;
        }
        const N = qs.map((q, i) => h * q + rs[i]);
        return mcq(r, {
          q: `What is the greatest number that divides ${N[0]}, ${N[1]} and ${N[2]}, leaving remainders ${rs[0]}, ${rs[1]} and ${rs[2]} respectively?`,
          ans: h, bad: [gcd(gcd(N[0], N[1]), N[2]), h * 2, Math.max(...rs), h - 1], f: cnt,
          why: `Subtract the remainders: ${N[0] - rs[0]}, ${N[1] - rs[1]}, ${N[2] - rs[2]}. Their HCF = ${h}.`,
          trap: `HCF of the raw numbers ignores the remainders; first remove them.`,
          proof: () => { for (let x = 200; x > Math.max(...rs); x--) if (N.every((v, i) => v % x === rs[i])) return x === h; return false; },
        });
      },
      (r) => {
        const [a, b, c] = r.pick([[8, 12, 16], [6, 9, 15], [10, 15, 20], [12, 18, 24]]), rem = r.pick([3, 5]), d = r.pick([7, 11, 13]);
        const L = lcm(lcm(a, b), c);
        let ans = rem; while (ans % d !== 0) ans += L;
        return mcq(r, {
          q: `What is the least number that leaves a remainder of ${rem} when divided by ${a}, ${b} or ${c}, and is also exactly divisible by ${d}?`,
          ans, bad: [L + rem, L * d, ans + L, ans - L + 1], f: cnt,
          why: `Numbers leaving remainder ${rem} are of the form ${L}k + ${rem} (LCM = ${L}). Find the smallest k making it divisible by ${d}: ${ans}.`,
          trap: `the LCM plus remainder (${L + rem}) satisfies the remainder condition but not divisibility by ${d}.`,
          proof: () => { for (let x = 1; ; x++) if (x % a === rem && x % b === rem && x % c === rem && x % d === 0) return x === ans; },
        });
      },
    ],
  },

  "divisibility-rules": {
    Medium: [
      (r) => {
        let digs: number[] = [], pos = 1, ans = 0;
        for (let t = 0; t < 500; t++) {
          digs = Array.from({ length: 5 }, () => r.int(0, 9)); digs[0] = r.int(1, 9); pos = r.int(1, 4);
          const rest = digs.reduce((s, v, i) => s + (i === pos ? 0 : v), 0);
          if (rest % 9 !== 0) { ans = (9 - (rest % 9)) % 9; break; }
        }
        const shown = digs.map((d, i) => (i === pos ? "*" : d)).join("");
        return mcq(r, {
          q: `Which digit should replace * in the 5-digit number ${shown} so that it is divisible by 9?`,
          ans, bad: [(ans + 1) % 10, (ans + 3) % 10, (9 - ans) % 10, (ans + 5) % 10], f: cnt,
          why: `Divisible by 9 means the digit sum is a multiple of 9. The known digits add up to ${digs.reduce((s, v, i) => s + (i === pos ? 0 : v), 0)}, so * = ${ans}.`,
          trap: `use the digit-sum rule for 9, not the one for 3.`,
          proof: () => { const hits: number[] = []; for (let d = 0; d <= 9; d++) { const v = Number(digs.map((x, i) => (i === pos ? d : x)).join("")); if (v % 9 === 0) hits.push(d); } return hits.length === 1 && hits[0] === ans; },
        });
      },
      (r) => {
        let n = 0, pos = 0, digs: number[] = [];
        for (let t = 0; t < 2000; t++) { n = 11 * r.int(1000, 9000); if (String(n).length === 5) { digs = String(n).split("").map(Number); pos = r.int(1, 3); break; } }
        const shown = digs.map((d, i) => (i === pos ? "*" : d)).join("");
        return mcq(r, {
          q: `The 5-digit number ${shown} is divisible by 11. What digit does * stand for?`,
          ans: digs[pos], bad: [(digs[pos] + 1) % 10, (digs[pos] + 2) % 10, (digs[pos] + 5) % 10, (digs[pos] + 9) % 10], f: cnt,
          why: `For 11, (sum of digits in odd places) − (sum in even places) must be 0 or a multiple of 11. Solving for * gives ${digs[pos]}.`,
          trap: `alternate the signs of the digits starting from one end.`,
          proof: () => { const hits: number[] = []; for (let d = 0; d <= 9; d++) if (Number(digs.map((x, i) => (i === pos ? d : x)).join("")) % 11 === 0) hits.push(d); return hits.length === 1 && hits[0] === digs[pos]; },
        });
      },
    ],
    Hard: [
      (r) => {
        const N = r.int(1000, 90000);
        const ans = (72 - (N % 72)) % 72 || 72;
        return mcq(r, {
          q: `What is the smallest positive number that must be added to ${fmt(N)} so that the result is divisible by 72?`,
          ans, bad: [N % 72, (8 - (N % 8)) % 8 + (9 - (N % 9)) % 9, 72 - ans, ans + 9], f: cnt,
          why: `${fmt(N)} ÷ 72 leaves remainder ${N % 72}, so add 72 − ${N % 72} = ${ans}. (72 = 8 × 9, so the result is divisible by both 8 and 9.)`,
          trap: `fixing the 8-test and the 9-test separately and adding the two gaps does not work; treat 72 as one number.`,
          proof: () => { let k = 1; while ((N + k) % 8 !== 0 || (N + k) % 9 !== 0) k++; return k === ans; },
        });
      },
      (r) => {
        const [a, b] = r.pick([[6, 15], [4, 10], [12, 18], [9, 12], [14, 21]]), L = lcm(a, b);
        const ans = Math.floor(9999 / L) - Math.floor(999 / L);
        return mcq(r, {
          q: `How many 4-digit numbers are divisible by both ${a} and ${b}?`,
          ans, bad: [Math.floor(9999 / L), Math.floor(9999 / a) - Math.floor(999 / a), ans + 1, ans - 1], f: cnt,
          why: `Divisible by both ${a} and ${b} ⇔ divisible by ${L}. Multiples up to 9999: ${Math.floor(9999 / L)}; up to 999: ${Math.floor(999 / L)}. Difference = ${ans}.`,
          trap: `numbers below 1000 are not 4-digit and must be removed.`,
          proof: () => { let k = 0; for (let i = 1000; i <= 9999; i++) if (i % a === 0 && i % b === 0) k++; return k === ans; },
        });
      },
    ],
  },

  "remainders-and-unit-digits": {
    Medium: [
      (r) => {
        const a = r.pick([2, 3, 5, 7, 8]), m = r.pick([7, 9, 11, 13]), k = r.int(40, 200);
        let ans = 1; { let b = a % m, e = k; while (e > 0) { if (e & 1) ans = (ans * b) % m; b = (b * b) % m; e >>= 1; } }
        return mcq(r, {
          q: `What is the remainder when ${a}^${k} is divided by ${m}?`,
          ans, bad: [(a * k) % m, (a % m + k % m) % m, (ans + 1) % m, (ans + 2) % m], f: cnt,
          why: `Powers of ${a} modulo ${m} repeat in a cycle. Reducing the exponent ${k} within that cycle gives remainder ${ans}.`,
          trap: `${a}^${k} mod ${m} is not ${a}·${k} mod ${m}; the exponent works through the cycle.`,
          proof: () => { let x = 1; for (let i = 0; i < k; i++) x = (x * a) % m; return x === ans; },
        });
      },
      (r) => {
        const x = r.int(1200, 9800), y = r.int(1200, 9800), m = r.pick([7, 9, 11, 13]);
        const ans = ((x % m) * (y % m)) % m;
        return mcq(r, {
          q: `What is the remainder when ${fmt(x)} × ${fmt(y)} is divided by ${m}?`,
          ans, bad: [((x % m) + (y % m)) % m, (x % m) * (y % m), (ans + 1) % m, Math.abs(x % m - (y % m))], f: cnt,
          why: `Remainders multiply: (${x} mod ${m}) × (${y} mod ${m}) = ${x % m} × ${y % m} = ${(x % m) * (y % m)} → mod ${m} = ${ans}.`,
          trap: `reduce the product's remainder mod ${m} again; ${(x % m) * (y % m)} may exceed ${m}.`,
          proof: () => Number((big(x) * big(y)) % big(m)) === ans,
        });
      },
    ],
    Hard: [
      (r) => {
        const a = r.pick([2, 3, 7, 8, 9]), b = r.pick([3, 4, 6, 7, 8]), p = r.int(20, 90), q = r.int(20, 90);
        const ans = Number((bigPow(a, p) * bigPow(b, q)) % big(10));
        return mcq(r, {
          q: `What is the unit digit of ${a}^${p} × ${b}^${q}?`,
          ans, bad: [(a * b) % 10, (a + b) % 10, (ans + 2) % 10, (ans + 6) % 10], f: cnt,
          why: `Find each unit digit through its repeating cycle (${a}^${p} and ${b}^${q}), then multiply the digits and keep the unit digit: ${ans}.`,
          trap: `reduce each power to its cycle position before multiplying.`,
          proof: () => { let x = 1; for (let i = 0; i < p; i++) x = (x * a) % 10; let y = 1; for (let i = 0; i < q; i++) y = (y * b) % 10; return (x * y) % 10 === ans; },
        });
      },
      (r) => {
        const a = r.pick([7, 3, 13, 17, 9, 11]), n = r.int(30, 120);
        let ans = 1; for (let i = 0; i < n; i++) ans = (ans * a) % 100;
        return mcq(r, {
          q: `What are the last two digits of ${a}^${n}?`,
          ans, bad: [(ans + 20) % 100, (a * n) % 100, (ans + 40) % 100, (100 - ans) % 100], f: (x) => String(x).padStart(2, "0"),
          why: `Last two digits repeat with a cycle (e.g. 7^4 ends in 01). Reducing ${n} accordingly gives ${String(ans).padStart(2, "0")}.`,
          trap: `the last TWO digits follow a longer cycle than the unit digit.`,
          proof: () => Number(bigPow(a, n) % big(100)) === ans,
        });
      },
    ],
  },

  "decimal-fractions": {
    Medium: [
      (r) => {
        let ab = 36;
        for (let t = 0; t < 200; t++) { ab = r.int(12, 98); if (ab % 11 !== 0 && ab % 10 !== 0) break; }
        const ans = frac(ab, 99);
        return mcq(r, {
          q: `Express the recurring decimal 0.${String(ab)}${String(ab)}${String(ab)}… (where the two digits "${ab}" repeat forever) as a fraction in its lowest terms.`,
          ans, bad: [frac(ab, 100), frac(ab, 90), frac(ab, 9), frac(ab, 999)],
          why: `A two-digit block repeating forever equals block/99: ${ab}/99 = ${ans} in lowest terms.`,
          trap: `two repeating digits use 99 in the denominator; one repeating digit would use 9.`,
          proof: () => { const [n, d] = ans.includes("/") ? ans.split("/").map(Number) : [Number(ans), 1]; let rem = n % d, digs = ""; for (let i = 0; i < 6; i++) { rem *= 10; digs += Math.floor(rem / d); rem %= d; } return digs === String(ab).padStart(2, "0").repeat(3); },
        });
      },
      (r) => {
        let x = 3, y = 4, z = 2, ans = 0, vals: [number, number, number, number] = [3, 4, 2, 0];
        for (let t = 0; t < 600; t++) {
          x = r.int(2, 9); y = r.int(2, 9); z = r.pick([2, 4, 5, 8]);
          const num = x * y * 10 ** 3, den = z * 10 ** 2 * 1; // 0.x × 0.0y ÷ 0.00z  -> (x/10)(y/100)/(z/1000)
          ans = (x * y * 1000) / (z * 1000); if (Number.isInteger(ans * 100) && num > 0 && den > 0) { vals = [x, y, z, ans]; break; }
        }
        [x, y, z, ans] = vals;
        return mcq(r, {
          q: `Evaluate (0.${x} × 0.0${y}) ÷ 0.00${z}.`,
          ans, bad: [ans / 10, ans * 10, ans / 100, ans + 0.5], f: (v) => String(v),
          why: `${x}/10 × ${y}/100 = ${x * y}/1000; dividing by ${z}/1000 gives ${x * y}/${z} = ${ans}.`,
          trap: `count the decimal places carefully: 0.${x} × 0.0${y} has three, and 0.00${z} has three.`,
          proof: () => close((x / 10) * (y / 100) / (z / 1000), ans, 1e-9),
        });
      },
    ],
    Hard: [
      (r) => {
        let fr: [number, number][] = [];
        for (let t = 0; t < 400; t++) {
          fr = [[r.int(2, 9), r.int(3, 11)], [r.int(2, 9), r.int(3, 11)], [r.int(2, 9), r.int(3, 11)]];
          const vals = fr.map(([a, b]) => a / b);
          if (new Set(vals.map((v) => v.toFixed(6))).size === 3 && fr.every(([a, b]) => a < b) && Math.max(...vals) - r.pick([0]) > 0) break;
        }
        const strs = fr.map(([a, b]) => `${a}/${b}`), vals = fr.map(([a, b]) => a / b), maxI = vals.indexOf(Math.max(...vals));
        return mcq(r, {
          q: `Which of the fractions ${strs.join(", ")} is the greatest?`,
          ans: strs[maxI], bad: strs.filter((_, i) => i !== maxI).concat([`${fr[maxI][0] + 1}/${fr[maxI][1] + 1}`]),
          why: `Compare by cross-multiplying or converting to decimals: ${strs.map((s, i) => `${s} = ${fmt(vals[i])}`).join(", ")}.`,
          trap: `a bigger numerator or denominator alone does not decide the size of a fraction.`,
          proof: () => { let best = 0; for (let i = 1; i < 3; i++) if (big(fr[i][0]) * big(fr[best][1]) > big(fr[best][0]) * big(fr[i][1])) best = i; return best === maxI; },
        });
      },
      (r) => {
        const a = r.int(1, 8), b = r.int(1, 8), s = a + b;
        return mcq(r, {
          q: `Find the value of 0.${a}${a}${a}… + 0.${b}${b}${b}… (each digit repeating forever), as a fraction in lowest terms.`,
          ans: frac(s, 9), bad: [frac(s, 10), frac(s, 99), frac(a * b, 9), frac(s, 8)],
          why: `0.${a}̄ = ${a}/9 and 0.${b}̄ = ${b}/9, so the sum = ${s}/9 = ${frac(s, 9)}.`,
          trap: `a single repeating digit uses denominator 9, not 10.`,
          proof: () => { const [n, d] = frac(s, 9).includes("/") ? frac(s, 9).split("/").map(Number) : [Number(frac(s, 9)), 1]; return close(n / d, Number(`0.${String(a).repeat(12)}`) + Number(`0.${String(b).repeat(12)}`), 1e-9); },
        });
      },
    ],
  },

  "simplification-and-approximation": {
    Medium: [
      (r) => {
        const p = r.pick([12.5, 25, 37.5, 62.5]), A = r.pick([480, 640, 800, 1600]), q = r.pick([15, 35, 45]), B = r.pick([240, 400, 600]);
        const ans = (p * A) / 100 + (q * B) / 100;
        return mcq(r, {
          q: `Find the value of ${p}% of ${A} + ${q}% of ${B}.`,
          ans, bad: [((p + q) * (A + B)) / 100, (p * A) / 100 - (q * B) / 100, ((p + q) * A) / 100, ans + 10], f: cnt,
          why: `${p}% of ${A} = ${(p * A) / 100} and ${q}% of ${B} = ${(q * B) / 100}. Sum = ${ans}.`,
          trap: `each percentage applies to its own quantity.`,
          proof: () => close((A * p + B * q) / 100, ans, 1e-9),
        });
      },
      (r) => {
        const a = r.int(300, 900), b = a - r.int(10, 60);
        const ans = a + b;
        return mcq(r, {
          q: `Evaluate (${a}² − ${b}²) ÷ (${a} − ${b}).`,
          ans, bad: [a - b, a * b, ans + (a - b), (a * a - b * b) / 10], f: cnt,
          why: `a² − b² = (a + b)(a − b), so the expression is ${a} + ${b} = ${ans}.`,
          trap: `do not square the large numbers; factor the numerator first.`,
          proof: () => Number((big(a) * big(a) - big(b) * big(b)) / big(a - b)) === ans,
        });
      },
    ],
    Hard: [
      (r) => {
        const x = r.pick([49.98, 99.96, 24.99, 74.97]), A = r.pick([399.6, 800.2, 160.1, 599.7]), y = r.pick([24.99, 12.51, 37.48]), B = r.pick([160.1, 240.2, 319.8]);
        const exact = (x * A) / 100 + (y * B) / 100, ans = Math.round(exact);
        const early = Math.round(x) * Math.round(A) / 100 + Math.round(y) * Math.round(B) / 100;
        return mcq(r, {
          q: `What is the approximate value of ${x}% of ${A} + ${y}% of ${B}? (Choose the nearest whole number.)`,
          ans, bad: [Math.round(early), ans + 12, ans - 9, Math.round((x + y) * (A + B) / 100)], f: cnt,
          why: `Compute precisely: (${x}×${A} + ${y}×${B})/100 = ${exact.toFixed(2)} ≈ ${ans}.`,
          trap: `rounding every number to the nearest integer first can shift the answer.`,
          proof: () => Math.abs(Math.round(((Math.round(x * 100) * Math.round(A * 10)) / 1000 + (Math.round(y * 100) * Math.round(B * 10)) / 1000) / 100) - ans) <= 1,
        });
      },
      (r) => {
        const e = r.int(3, 9), a = r.int(10, 30), b = r.int(5, 20), c = r.int(2, 9), f = r.int(5, 40), prod = (a + b) * c, d = prod % e === 0 ? e * 2 : prod % e, v = prod - d;
        const ans = v / e + f;
        return mcq(r, {
          q: `Simplify: ((${a} + ${b}) × ${c} − ${d}) ÷ ${e} + ${f}`,
          ans, bad: [(a + b) * c - d / e + f, ((a + b) * c - d) / (e + f), (a + b) * c - (d / e + f), ans + e], f: cnt,
          why: `Brackets first: ${a + b}. Multiply: ${a + b} × ${c} = ${prod}. Subtract ${d}: ${v}. Divide by ${e}: ${v / e}. Add ${f}: ${ans}.`,
          trap: `follow BODMAS: brackets, orders, division/multiplication, then addition/subtraction.`,
          proof: () => { let t = a; t += b; t *= c; t -= d; t /= e; t += f; return close(t, ans, 1e-9); },
        });
      },
    ],
  },

  "square-and-cube-roots": {
    Medium: [
      (r) => {
        const a = r.pick([3, 5, 7, 9, 11, 13]), b = r.pick([3, 7, 11, 13, 17, 19]);
        const A = (a * a) / 100, B = (b * b) / 10000, ans = (a * b) / 1000;
        return mcq(r, {
          q: `Find the value of √(${A} × ${B}).`,
          ans, bad: [ans * 10, ans / 10, ((a + b) / 100) / 2, (a * b) / 100], f: (v) => String(v),
          why: `√${A} = ${a / 10} and √${B} = ${b / 100}. Their product = ${ans}.`,
          trap: `√ of a decimal: the number of decimal places halves.`,
          proof: () => close(Math.sqrt(A * B), ans, 1e-9),
        });
      },
      (r) => {
        const pr = [2, 3, 5];
        let e = [1, 1, 1];
        do { e = [r.pick([1, 2, 4, 5]), r.pick([1, 2, 4, 5]), r.pick([1, 2, 4])]; } while (e.every((x) => x % 3 === 0));
        const n = pr.reduce((p, q, i) => p * pw(q, e[i]), 1);
        const k = pr.reduce((p, q, i) => p * pw(q, (3 - (e[i] % 3)) % 3), 1);
        return mcq(r, {
          q: `By what smallest number must ${fmt(n)} be multiplied so that the product is a perfect cube?`,
          ans: k, bad: [k * 2, n / k > 1 ? Math.round(n / k) % 50 + 2 : 3, pr.reduce((p, q) => p * q, 1), k + 1], f: cnt,
          why: `${fmt(n)} = ${pr.map((q, i) => `${q}^${e[i]}`).join(" × ")}. A cube needs exponents divisible by 3, so multiply by ${pr.map((q, i) => `${q}^${(3 - (e[i] % 3)) % 3}`).join(" × ")} = ${k}.`,
          trap: `top up each exponent to the next multiple of 3 (not 2).`,
          proof: () => { for (let m = 1; m < 100000; m++) { const c = Math.round(Math.cbrt(n * m)); if (c * c * c === n * m) return m === k; } return false; },
        });
      },
    ],
    Hard: [
      (r) => {
        const m = r.int(3, 12), n = m * (m - 1);
        return mcq(r, {
          q: `Find the value of √(${n} + √(${n} + √(${n} + …))), where the pattern continues forever.`,
          ans: m, bad: [n, m - 1, m + 1, Math.round(Math.sqrt(n))], f: cnt,
          why: `Let x = √(${n} + x) → x² − x − ${n} = 0 → (x − ${m})(x + ${m - 1}) = 0, so x = ${m} (positive root).`,
          trap: `reject the negative root; the nested root is positive.`,
          proof: () => { let x = 1; for (let i = 0; i < 200; i++) x = Math.sqrt(n + x); return close(x, m, 1e-9); },
        });
      },
      (r) => {
        const m = r.pick([2, 3, 4, 5]), N = m ** 6, ans = (m * m) ** 2 + m ** 3;
        return mcq(r, {
          q: `If N = ${N}, what is the value of (∛N)² + √N?`,
          ans, bad: [m * m + m ** 3, ans + m, m ** 4 + m ** 2, Math.cbrt(N) + Math.sqrt(N)], f: cnt,
          why: `N = ${m}^6, so ∛N = ${m * m} and (∛N)² = ${(m * m) ** 2}; √N = ${m ** 3}. Sum = ${ans}.`,
          trap: `square the cube root before adding.`,
          proof: () => close(Math.cbrt(N) ** 2 + Math.sqrt(N), ans, 1e-6),
        });
      },
    ],
  },

  "surds-indices-and-logarithms": {
    Medium: [
      (r) => {
        const a = r.int(3, 7), b = r.int(1, 3), c = r.int(1, 3), e = a + 3 * b - 2 * c;
        return mcq(r, {
          q: `Find the value of (2^${a} × 8^${b}) ÷ 4^${c}.`,
          ans: 2 ** e, bad: [2 ** (a + b - c), 2 ** (a + 3 * b + 2 * c), 2 ** (a * b - c), 2 ** e * 2], f: cnt,
          why: `Write everything as powers of 2: 8 = 2³, 4 = 2². So it is 2^${a} × 2^${3 * b} ÷ 2^${2 * c} = 2^${e} = ${2 ** e}.`,
          trap: `convert 8 and 4 to base 2 first; exponents then add (multiply) and subtract (divide).`,
          proof: () => close((2 ** a * 8 ** b) / 4 ** c, 2 ** e, 1e-9),
        });
      },
      (r) => {
        const pairs = r.shuffle([[2, 5], [2, 6], [3, 3], [3, 4], [5, 3], [4, 3], [10, 3]]).slice(0, 3);
        const ans = pairs[0][1] + pairs[1][1] - pairs[2][1];
        return mcq(r, {
          q: `Evaluate log₍${pairs[0][0]}₎ ${pairs[0][0] ** pairs[0][1]} + log₍${pairs[1][0]}₎ ${pairs[1][0] ** pairs[1][1]} − log₍${pairs[2][0]}₎ ${pairs[2][0] ** pairs[2][1]}.`,
          ans, bad: [pairs[0][1] + pairs[1][1] + pairs[2][1], pairs[0][1] * pairs[1][1] - pairs[2][1], ans + 2, Math.abs(pairs[0][1] - pairs[1][1] + pairs[2][1])], f: cnt,
          why: `log_b(b^e) = e, so the terms are ${pairs[0][1]}, ${pairs[1][1]} and ${pairs[2][1]}: ${pairs[0][1]} + ${pairs[1][1]} − ${pairs[2][1]} = ${ans}.`,
          trap: `each log has its own base; do not combine them as if the bases were equal.`,
          proof: () => { const L = ([b, v]: number[]) => Math.round(Math.log(b ** v) / Math.log(b)); return L(pairs[0]) + L(pairs[1]) - L(pairs[2]) === ans; },
        });
      },
    ],
    Hard: [
      (r) => {
        const [p, q, s] = r.pick([[3, 2, 2], [2, 1, 3], [5, 2, 6], [9, 4, 5], [4, 1, 15], [7, 4, 3]]);
        return mcq(r, {
          q: `If x = ${p} + ${q}√${s}, find the value of x + 1/x.`,
          ans: 2 * p, bad: [p, p * p, 2 * q * s, 2 * p + 2 * q], f: cnt,
          why: `Since ${p}² − ${q}²×${s} = ${p * p - q * q * s} = 1, 1/x = ${p} − ${q}√${s}. Adding: x + 1/x = 2×${p} = ${2 * p}.`,
          trap: `rationalise 1/x by multiplying by the conjugate; the surd parts cancel.`,
          proof: () => { const x = p + q * Math.sqrt(s); return close(x + 1 / x, 2 * p, 1e-9); },
        });
      },
      (r) => {
        const a = r.pick([2, 3]), k = r.int(1, 3), x = r.int(2, 6), N = a ** x * (a ** k - 1);
        return mcq(r, {
          q: `If ${a}^(x + ${k}) − ${a}^x = ${fmt(N)}, find x.`,
          ans: x, bad: [x + k, x - 1, N / (a ** k - 1), x + 1], f: cnt,
          why: `Factor ${a}^x: ${a}^x (${a}^${k} − 1) = ${N} → ${a}^x = ${N / (a ** k - 1)} = ${a}^${x}, so x = ${x}.`,
          trap: `factor out the common power instead of expanding.`,
          proof: () => a ** (x + k) - a ** x === N,
        });
      },
    ],
  },

  "problems-on-numbers": {
    Medium: [
      (r) => {
        const m = 2 * r.int(5, 30) + 1, S = 3 * m, [n] = names(r, 1);
        return mcq(r, {
          q: `${n} notes that the sum of three consecutive odd numbers is ${S}. What is the largest of the three?`,
          ans: m + 2, bad: [m, m - 2, S / 3 + 1, S - 2 * m], f: cnt,
          why: `Middle number = ${S}/3 = ${m}. Consecutive odds differ by 2, so the largest is ${m + 2}.`,
          trap: `consecutive ODD numbers differ by 2, not 1.`,
          proof: () => { for (let a = 1; a < S; a += 2) if (a + (a + 2) + (a + 4) === S) return a + 4 === m + 2; return false; },
        });
      },
      (r) => {
        const x = r.int(10, 40), y = r.int(3, x - 2), S = x + y, D = x - y;
        return mcq(r, {
          q: `The sum of two numbers is ${S} and their difference is ${D}. What is their product?`,
          ans: x * y, bad: [(S * D) / 2, S * D, (S * S) / 4, x * y + x], f: cnt,
          why: `Numbers: (${S} + ${D})/2 = ${x} and (${S} − ${D})/2 = ${y}. Product = ${x * y}.`,
          trap: `solve for the two numbers first; ${S} × ${D} is a difference of squares, not the product.`,
          proof: () => { for (let a = 0; a <= S; a++) if (a + (S - a) === S && a - (S - a) === D) return a * (S - a) === x * y; return false; },
        });
      },
    ],
    Hard: [
      (r) => {
        const t = r.int(5, 9), u = r.int(1, t - 2), s = t + u, d = 9 * (t - u), n = 10 * t + u;
        return mcq(r, {
          q: `The sum of the digits of a two-digit number is ${s}. The number is ${d} more than the number formed by reversing its digits. What is the number?`,
          ans: n, bad: [10 * u + t, s * 10 - t, n + 9, n - 9], f: cnt,
          why: `Let the digits be t and u: t + u = ${s}; (10t + u) − (10u + t) = 9(t − u) = ${d} → t − u = ${t - u}. So t = ${t}, u = ${u}: ${n}.`,
          trap: `the original number is the LARGER one (it exceeds its reverse).`,
          proof: () => { const hits: number[] = []; for (let v = 10; v < 100; v++) { const a = Math.floor(v / 10), b = v % 10; if (a + b === s && v - (10 * b + a) === d) hits.push(v); } return hits.length === 1 && hits[0] === n; },
        });
      },
      (r) => {
        const N = 35 * r.int(2, 12), R = (N * 31) / 35;
        return mcq(r, {
          q: `When 3/5 of a number is added to 2/7 of the same number, the result is ${R}. What is the number?`,
          ans: N, bad: [R * 2, (R * 35) / 21, R - 10, (R * 5) / 3], f: cnt,
          why: `3/5 + 2/7 = 31/35 of the number = ${R}. Number = ${R} × 35/31 = ${N}.`,
          trap: `add the two fractions (31/35) before dividing.`,
          proof: () => close((3 / 5) * N + (2 / 7) * N, R, 1e-9),
        });
      },
    ],
  },
};

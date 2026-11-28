// Practice for the Recursion module. Every traced value is computed in TS by literally running
// the same recursive logic the Java snippet describes, so stored answers are correct by construction.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });
const wrongNums = (correct: number, candidates: number[]): string[] =>
  [...new Set(candidates)].filter((v) => v !== correct).slice(0, 3).map(String);

function factorial(n: number): number { return n <= 1 ? 1 : n * factorial(n - 1); }
function sumTo(n: number): number { return n <= 0 ? 0 : n + sumTo(n - 1); }
function power(base: number, exp: number): number { return exp === 0 ? 1 : base * power(base, exp - 1); }
function fib(n: number): number { return n <= 1 ? n : fib(n - 1) + fib(n - 2); }
function countDownCalls(n: number): number { return n <= 0 ? 1 : 1 + countDownCalls(n - 1); }

// ── base-case ──
const baseCase: Generator = {
  Easy: [
    (r) => { const n = r.int(1, 8); const code_ = code("static int factorial(int n) {", "  if (n <= 1) return 1;", "  return n * factorial(n - 1);", "}", `System.out.println(factorial(${n}));`); const f = factorial(n); return pt("What prints (note: the BASE CASE is n <= 1)?", String(f), wrongNums(f, [n, n - 1, f + n]), `Recursive calls shrink n by 1 each time until n <= 1 is reached (the base case), which stops the recursion and returns 1 directly; unwinding gives ${n}! = ${f}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(0, 6); const code_ = code("static int factorial(int n) {", "  if (n <= 1) return 1;", "  return n * factorial(n - 1);", "}", `System.out.println(factorial(${n}));`); const f = factorial(n); return pt(n <= 1 ? "What prints (does this input hit the base case IMMEDIATELY, with no recursive calls at all)?" : "What prints?", String(f), wrongNums(f, [n, n + 1, f + 1]), n <= 1 ? `n = ${n} already satisfies n <= 1, so the base case fires right away, returning 1 with zero recursive calls made.` : `Only once n counts down to the base case (n <= 1) does the recursion stop; unwinding back up gives ${n}! = ${f}.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(2, 6); const code_ = code("static int mystery(int n) {", "  if (n == 0) return 100;", "  return mystery(n - 1);", "}", `System.out.println(mystery(${n}));`); return pt("What prints (note: the base case's VALUE, 100, doesn't depend on n at all)?", "100", wrongNums(100, [n, 0, n * 100]), "Every recursive call just passes n - 1 along until n reaches exactly 0, at which point the base case always returns the same fixed value, 100 — regardless of the original n.", code_); },
    (r) => { const n = r.int(1, 8); const code_ = code("static int sumToZero(int n) {", "  if (n == 0) return 0;", "  return n + sumToZero(n - 1);", "}", `System.out.println(sumToZero(-${n}));`); return pt(`What happens calling sumToZero(-${n}) (a NEGATIVE number, which never equals 0 when counting down by 1... but wait, does n - 1 ever hit exactly 0 starting from a negative number)?`, "It never reaches the base case (n == 0) because n keeps decreasing past 0 without ever landing on it exactly, causing infinite recursion (a StackOverflowError)", [`It returns 0 immediately`, `It returns -${n}`, `It returns ${n}`], `Starting from a negative number and subtracting 1 repeatedly moves AWAY from 0, so the exact condition n == 0 is never satisfied — a base case written as == rather than <= is a common recursion bug.`, code_); },
  ],
};

// ── recursive-case ──
const recursiveCase: Generator = {
  Easy: [
    (r) => { const n = r.int(2, 7); const code_ = code("static int sum(int n) {", "  if (n <= 0) return 0;", "  return n + sum(n - 1);", "}", `System.out.println(sum(${n}));`); const s = sumTo(n); return pt("What prints (summing 1 to n recursively)?", String(s), wrongNums(s, [n, (n * (n + 1)) / 2 + 1, n * n]), `The recursive case n + sum(n - 1) adds n to the sum of everything smaller, unwinding to 1 + 2 + ... + ${n} = ${s}.`, code_); },
  ],
  Medium: [
    (r) => { const base = r.int(2, 4), exp = r.int(2, 5); const code_ = code("static int power(int base, int exp) {", "  if (exp == 0) return 1;", "  return base * power(base, exp - 1);", "}", `System.out.println(power(${base}, ${exp}));`); const p = power(base, exp); return pt("What prints (recursive exponentiation)?", String(p), wrongNums(p, [base * exp, exp, p / base || 1]), `Each recursive call multiplies by base once and reduces exp by 1 until exp reaches 0 (the base case, returning 1): ${base}^${exp} = ${p}.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(4, 8); const code_ = code("static int fib(int n) {", "  if (n <= 1) return n;", "  return fib(n - 1) + fib(n - 2);", "}", `System.out.println(fib(${n}));`); const f = fib(n); return pt("What prints (the recursive case makes TWO recursive calls, not one)?", String(f), wrongNums(f, [fib(n - 1), fib(n - 2), f + 1]), `fib(${n}) = fib(${n - 1}) + fib(${n - 2}), and expanding that recursively (every Fibonacci term being the sum of the two before it) gives ${f}.`, code_); },
    (r) => { const n = r.int(3, 7); const code_ = code("static int countCalls(int n) {", "  if (n <= 0) return 1;", "  return 1 + countCalls(n - 1);", "}", `System.out.println(countCalls(${n}));`); const c = countDownCalls(n); return pt("What prints (counting the TOTAL number of calls made, including the base case)?", String(c), wrongNums(c, [n, n - 1, c + 1]), `Starting from n = ${n} and counting down by 1 each recursive call until reaching the base case at n <= 0 takes ${n + 1} total calls (n = ${n}, ${n - 1}, ..., 0), each contributing 1 to the running total: ${c}.`, code_); },
  ],
};

// ── basic-recursion-problems ──
const basicRecursionProblems: Generator = {
  Easy: [
    (r) => { const n = r.int(1, 9); const code_ = code("static int factorial(int n) {", "  if (n <= 1) return 1;", "  return n * factorial(n - 1);", "}", `System.out.println(factorial(${n}));`); const f = factorial(n); return pt("What prints?", String(f), wrongNums(f, [n, n * n, f + n]), `${n}! = ${n} × ${n - 1} × ... × 1 = ${f}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(2, 10); const code_ = code("static int sum(int n) {", "  if (n == 0) return 0;", "  return n + sum(n - 1);", "}", `System.out.println(sum(${n}));`); const s = sumTo(n); return pt("What prints (sum of 1 through n, recursively)?", String(s), wrongNums(s, [n, n * n, (n * (n - 1)) / 2]), `Sum of 1 through ${n} is ${n} × ${n + 1} / 2 = ${s}.`, code_); },
    (r) => { const w = r.pick(["level", "radar", "hello", "civic", "world"]); const rev = w.split("").reverse().join(""); const code_ = code("static String reverse(String s) {", "  if (s.length() <= 1) return s;", "  return reverse(s.substring(1)) + s.charAt(0);", "}", `System.out.println(reverse("${w}"));`); return pt("What prints (reversing a String recursively)?", rev, [w, w.toUpperCase(), rev.slice(0, rev.length - 1)], `Each call moves the FIRST character to the END, recursing on everything after it, until a 1-character (or empty) base case; unwinding builds "${w}" reversed: "${rev}".`, code_); },
  ],
  Hard: [
    (r) => { const digits = Array.from({ length: r.int(3, 5) }, () => r.int(0, 9)); const numStr = digits.join(""); const n = parseInt(numStr, 10); const digitSum = digits.reduce((s, d) => s + d, 0); const code_ = code("static int digitSum(int n) {", "  if (n == 0) return 0;", "  return n % 10 + digitSum(n / 10);", "}", `System.out.println(digitSum(${n}));`); return pt("What prints (summing the digits of a number recursively)?", String(digitSum), wrongNums(digitSum, [n, numStr.length, digitSum + 1]), `Each call peels off the LAST digit (n % 10) and recurses on the rest (n / 10, integer division); adding every digit of ${n} gives ${digitSum}.`, code_); },
    (r) => { const n = r.int(4, 8); const code_ = code("static int fibonacci(int n) {", "  if (n <= 1) return n;", "  return fibonacci(n - 1) + fibonacci(n - 2);", "}", `System.out.println(fibonacci(${n}));`); const f = fib(n); return pt("What prints (the classic recursive Fibonacci)?", String(f), wrongNums(f, [fib(n - 1), n, f - 1]), `Fibonacci term ${n} is the sum of the two terms before it, expanding all the way down to the base cases fibonacci(0) = 0 and fibonacci(1) = 1: the result is ${f}.`, code_); },
  ],
};

export const recursionGenerators: Record<string, Generator> = {
  "base-case": baseCase,
  "recursive-case": recursiveCase,
  "basic-recursion-problems": basicRecursionProblems,
};

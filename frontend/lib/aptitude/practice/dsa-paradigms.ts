// Practice for Recursion, Backtracking and Dynamic Programming. Every numeric answer is
// computed by running the real algorithm in dsa-algos.ts on the question's own random input.
import type { Generator, RawQ } from "./core";
import {
  climbStairs, coinChangeMin, countNQueens, editDistance, fastPower, houseRobber,
  knapsack01, lcsLength, lisLength, uniquePaths,
} from "./dsa-algos";

const pt = (q: string, correct: string, wrong: string[], e: string): RawQ => ({ q, correct, wrong, explanation: e });
const arr = (xs: number[]) => `[${xs.join(", ")}]`;

// ── recursion-fundamentals ──
const recursionFundamentals: Generator = {
  Easy: [
    (r) => { const base = r.int(2, 5), exp = r.pick([2, 3, 4, 5]); const ans = fastPower(base, exp); return pt(`What is ${base}^${exp} (computed via fast exponentiation: square and halve the exponent)?`, String(ans), [String(ans + base), String(base * exp), String(ans / base || 1)], `${base}^${exp} = ${ans}, computed in O(log ${exp}) multiplications instead of ${exp}.`); },
    (_r) => pt("Every correct recursive function needs…", "At least one base case that stops the recursion", ["A loop inside it", "Global variables", "More than one parameter"], "Without a base case, the function calls itself forever (or until the stack overflows)."),
  ],
  Medium: [
    (r) => { const base = r.int(2, 3), exp = r.pick([8, 16, 32]); const calls = Math.ceil(Math.log2(exp)) + 1; return pt(`Computing ${base}^${exp} with fast exponentiation (squaring, halving the exponent each call) takes about how many recursive calls?`, String(calls), [String(exp), String(Math.ceil(exp / 2)), String(calls + 3)], `The exponent halves each call: ${exp} → ${exp / 2} → … → 1, taking about log₂(${exp}) + 1 = ${calls} calls.`); },
    (_r) => pt("Fast exponentiation is faster than multiplying the base by itself n times because…", "It squares the result and halves the exponent, needing only O(log n) multiplications", ["It uses a lookup table of all powers", "It avoids multiplication entirely", "It only works for even exponents"], "x^n = (x^(n/2))² when n is even, which is the key trick that collapses n multiplications into log n."),
  ],
  Hard: [
    (r) => { const n = r.int(4, 8); return pt(`What is the maximum depth of the call stack when computing power(2, ${n}) using fast exponentiation?`, `About ${Math.ceil(Math.log2(n)) + 1}`, [String(n), String(n * 2), "1"], `Each call halves the exponent, so the stack only ever goes about log₂(${n}) + 1 ≈ ${Math.ceil(Math.log2(n)) + 1} frames deep.`); },
    (_r) => pt("A common mistake in recursive functions is…", "Forgetting to make progress toward the base case in the recursive call (causing infinite recursion)", ["Using too few parameters", "Returning a value at all", "Calling another function from within it"], "If the recursive call doesn't shrink the problem (e.g. calling f(n) again instead of f(n - 1)), the base case is never reached."),
    (r) => { const n = r.int(3, 7); let fact = 1; for (let i = 2; i <= n; i++) fact *= i; return pt(`A recursive factorial function fact(n) = n × fact(n - 1), with fact(0) = 1, computes fact(${n}) as…`, String(fact), [String(fact / n || 1), String(n * n), String(fact + 1)], `fact(${n}) = ${n} × ${n - 1} × … × 1 = ${fact}.`); },
    (_r) => pt("What happens if you call a recursive function with a base case that can never be reached from the given input (e.g. counting down by 2 from an odd start toward a base case of exactly 0)?", "It recurses until the stack overflows (StackOverflowError)", ["It silently returns 0", "It automatically fixes itself and stops", "It runs exactly as intended"], "If the input skips right past the base-case value, the recursion never satisfies its stopping condition and keeps going until memory runs out."),
  ],
};

// ── subsets-and-permutations ──
const subsetsPermutations: Generator = {
  Easy: [
    (r) => { const n = r.int(2, 6); return pt(`How many subsets (including the empty set and the full set) does a set of ${n} distinct elements have?`, String(2 ** n), [String(n * n), String(fastPower(2, n) - 1), String(n)], `Each of the ${n} elements is either in or out of a subset: 2^${n} = ${2 ** n} combinations.`); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 6); let fact = 1; for (let i = 2; i <= n; i++) fact *= i; return pt(`How many distinct permutations (orderings) does a set of ${n} distinct elements have?`, String(fact), [String(2 ** n), String(n * n), String(fact / n || 1)], `There are ${n} choices for the first position, ${n - 1} for the next, and so on: ${n}! = ${fact}.`); },
    (_r) => pt("The #1 backtracking bug when generating subsets or permutations is…", "Forgetting to 'un-choose' (undo) an element before trying the next option at that level", ["Using recursion at all", "Starting with an empty list", "Returning too early"], "Without undoing a choice, the same partial solution keeps growing instead of exploring every branch from a clean slate."),
    (r) => { const n = r.int(3, 5), k = r.int(1, n); let ncr = 1; for (let i = 0; i < k; i++) ncr = (ncr * (n - i)) / (i + 1); return pt(`How many subsets of size exactly ${k} does a set of ${n} elements have?`, String(Math.round(ncr)), [String(2 ** n), String(n - k), String(Math.round(ncr) + 1)], `This is "n choose k": ${n}C${k} = ${Math.round(ncr)}, a smaller count than all 2^${n} subsets of every size.`); },
  ],
  Hard: [
    (r) => { const n = r.int(4, 8); return pt(`What is the time complexity of generating ALL subsets of a set of ${n} elements?`, "O(2ⁿ)", ["O(n²)", "O(n!)", "O(n log n)"], `There are 2^${n} subsets to produce, and producing each one costs at least O(1), so the total is at least O(2ⁿ).`); },
    (r) => { const n = r.int(4, 7); let fact = 1; for (let i = 2; i <= n; i++) fact *= i; return pt(`What is the time complexity of generating all permutations of ${n} elements?`, "O(n!)", ["O(2ⁿ)", "O(n²)", "O(n log n)"], `There are ${n}! = ${fact} permutations to produce, which already dominates any polynomial bound.`); },
    (_r) => pt("Generating permutations by backtracking typically tracks which elements are already used with…", "A 'used' boolean array (or a set), checked before placing each element", ["A sorted copy of the input", "A separate recursive function per position", "Nothing; duplicates are removed afterward"], "At each position, every not-yet-used element is tried, placed, recursed into, then marked unused again (backtracked) before trying the next."),
  ],
};

// ── combination-sum-and-n-queens ──
const combinationSumNQueens: Generator = {
  Easy: [
    (r) => { const n = r.pick([4, 5, 6, 7, 8]); const ans = countNQueens(n); return pt(`How many solutions does the ${n}-Queens problem have?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(n)], `Backtracking (placing one queen per row, checking columns and diagonals) finds ${ans} solution(s) for ${n}×${n}.`); },
    (_r) => pt("In N-Queens, why can there be at most one queen per row?", "Two queens in the same row would always attack each other along that row", ["It's just a simplifying convention with no real reason", "Rows can hold queens only if columns can't", "A board only has one row"], "This is also why the backtracking places exactly one queen per row and moves to the next."),
  ],
  Medium: [
    (_r) => pt("In N-Queens backtracking, before placing a queen at (row, col), you must check…", "That no earlier queen shares its column or either diagonal", ["Only that no earlier queen shares its row", "Nothing; all placements are tried", "That the board is empty"], "Rows are handled automatically (one queen per row), so the real checks are column and the two diagonal directions."),
    (r) => { const n = r.pick([2, 3]); return pt(`How many solutions does the ${n}-Queens problem have?`, "0", ["1", "2", String(n)], `On a ${n}×${n} board there is no way to place ${n} queens so that none attacks another — ${n}-Queens is the classic case with zero solutions.`); },
    (_r) => pt("Combination Sum (where the same number can be reused) differs from a simple subset-sum check because it must also…", "Track which candidate to try next, allowing repeats but avoiding re-trying earlier (already-skipped) candidates in a different order", ["Sort the candidates in decreasing order only", "Forbid any repeated number entirely", "Only ever use each candidate once"], "Allowing reuse but passing the SAME starting index forward (not index + 1) is what lets a number be picked again without creating duplicate combinations in a different order."),
    (r) => { const target = r.int(3, 9); return pt(`Candidates {2, 3, 5}, no reuse allowed, target ${target}. Compared with the reuse-allowed version, what changes in the backtracking?`, "The recursive call moves to index + 1 instead of staying at the same index", ["Nothing changes at all", "The target must double", "Candidates must be sorted in reverse"], "Advancing the index forces each candidate to be considered at most once per combination."); },
  ],
  Hard: [
    (r) => { const n = r.pick([4, 5, 6, 7]); return pt(`What is the time complexity class of solving N-Queens by backtracking, for N = ${n}?`, "Exponential (roughly O(N!) in the worst case, pruned by constraints)", ["O(N²)", "O(N log N)", "O(N)"], `Without the column/diagonal pruning, there are N! = ${(() => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; })()} ways to place one queen per row; pruning cuts this down a great deal but the problem stays exponential in the worst case.`); },
    (r) => { const target = r.int(5, 10); return pt(`Candidates {2, 3, 5}, target ${target}, reuse allowed. Does a combination exist that sums to exactly ${target}?`, (() => { const dp = new Array(target + 1).fill(false); dp[0] = true; for (let a = 1; a <= target; a++) for (const c of [2, 3, 5]) if (c <= a && dp[a - c]) dp[a] = true; return dp[target] ? "Yes" : "No"; })(), ["Cannot tell without trying every combination", "Only if target is even", "Only if target is odd"], `With 2, 3 and 5 reusable, every integer from 2 upward can be formed (2=2, 3=3, 4=2+2, 5=5 or 2+3, and so on), so ${target} ${(() => { const dp = new Array(target + 1).fill(false); dp[0] = true; for (let a = 1; a <= target; a++) for (const c of [2, 3, 5]) if (c <= a && dp[a - c]) dp[a] = true; return dp[target]; })() ? "is reachable" : "is not reachable"}.`); },
  ],
};

// ── dp-introduction ──
const dpIntro: Generator = {
  Easy: [
    (_r) => pt("Dynamic programming applies well to a problem when it has…", "Overlapping subproblems and optimal substructure", ["No repeated subproblems at all", "Only one possible solution path", "Random, unpredictable inputs"], "If the same smaller subproblem gets solved again and again, caching its answer (memoizing) saves real work."),
    (r) => { const n = r.int(5, 10); let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return pt(`Using memoized (top-down) recursion for naive Fibonacci, what is fib(${n}) (fib(0) = 0, fib(1) = 1)?`, String(a), [String(a + b), String(b), String(Math.max(0, a - 1))], `Building up fib(0), fib(1), … fib(${n}) step by step (and caching each) gives fib(${n}) = ${a}.`); },
  ],
  Medium: [
    (_r) => pt("Top-down DP (memoization) and bottom-up DP (tabulation) differ because…", "Top-down is recursion with a cache; bottom-up fills a table iteratively, smallest subproblems first", ["Top-down never uses extra memory", "Bottom-up cannot be used for DP", "They solve different problems entirely"], "Both avoid recomputing shared subproblems, just in opposite directions through the problem."),
    (r) => { const n = r.int(10, 40); return pt(`Without memoization, naive recursive Fibonacci(${n}) recomputes which subproblem the most times (roughly)?`, "Fibonacci(1) and Fibonacci(0), an exponential number of times", ["Fibonacci(n - 1) only once", "It never repeats any subproblem", "Fibonacci(n) itself, twice"], "The call tree branches into two at every level without caching, so the smallest subproblems are revisited exponentially many times."); },
  ],
  Hard: [
    (_r) => pt("A 1D DP solution that only ever looks at the previous one or two values can be space-optimised to use…", "O(1) extra space, by keeping just those values in variables instead of a full array", ["O(n) space, no less", "O(n²) space", "No optimisation is possible"], "Climbing Stairs and Fibonacci are classic examples: you never need the full table, just the last couple of results."),
    (r) => { const n = r.int(10, 30); return pt(`A naive recursive solution without memoization re-solves the SAME subproblem how many times, in the worst case, for a problem of size ${n} with two recursive calls per level (like Fibonacci)?`, "Exponentially many (roughly O(2ⁿ))", ["Exactly once", `Exactly ${n} times`, "Never — recursion always avoids repeats"], "Each level of the call tree roughly doubles, so small subproblems near the bottom get revisited an exponential number of times."); },
  ],
};

// ── one-dimensional-dp ──
const oneDDp: Generator = {
  Easy: [
    (r) => { const n = r.int(4, 12); const ans = climbStairs(n); return pt(`Climbing Stairs: ${n} steps, taking 1 or 2 steps at a time. How many distinct ways are there to reach the top?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(n)], `This is the Fibonacci sequence in disguise: ways(${n}) = ways(${n - 1}) + ways(${n - 2}) = ${ans}.`); },
  ],
  Medium: [
    (r) => { const houses = Array.from({ length: r.int(5, 8) }, () => r.int(1, 50)); const ans = houseRobber(houses); return pt(`House Robber: houses hold ${arr(houses)} (no two adjacent houses can both be robbed). What is the maximum total?`, String(ans), [String(houses.reduce((s, x) => s + x, 0)), String(Math.max(...houses)), String(ans - houses[0] || houses[0])], `At each house, choose max(skip it, rob it + best from two houses back): the best total is ${ans}.`); },
    (r) => { const coins = r.pick([[1, 2, 5], [1, 3, 4], [2, 5, 10]]); const amount = r.int(6, 20); const ans = coinChangeMin(coins, amount); return pt(`Coin Change: coins ${arr(coins)}, unlimited supply, target ${amount}. What is the FEWEST coins needed (−1 if impossible)?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(Math.ceil(amount / Math.max(...coins)))], `Building up the minimum coins needed for every amount from 0 to ${amount}: dp[${amount}] = ${ans}.`); },
  ],
  Hard: [
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of the bottom-up Climbing Stairs DP, for n = ${n} steps?`, "O(n)", ["O(n²)", "O(2ⁿ)", "O(log n)"], "One pass fills a table of n entries, each computed in O(1) from the previous two."); },
    (r) => { const coins = [1, 2, 5]; const amount = r.int(15, 30); const ans = coinChangeMin(coins, amount); return pt(`Coin Change with coins {1, 2, 5}, target ${amount}: what is the fewest coins needed?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(Math.ceil(amount / 5))], `The DP table gives dp[${amount}] = ${ans}; greedily taking the biggest coin first happens to work for {1, 2, 5}, but DP is what guarantees correctness in general.`); },
  ],
};

// ── knapsack-01 ──
const knapsack: Generator = {
  Easy: [
    (r) => { const weights = [2, 3, 4, 5], values = [3, 4, 5, 6]; const cap = r.int(5, 9); const ans = knapsack01(weights, values, cap); return pt(`0/1 Knapsack: items with weights ${arr(weights)} and values ${arr(values)}, capacity ${cap}. What is the maximum total value?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(values.reduce((s, x) => s + x, 0))], `Trying every item as "take" or "skip" and keeping the best under the weight limit gives a maximum value of ${ans}.`); },
  ],
  Medium: [
    (r) => { const weights = Array.from({ length: 5 }, () => r.int(1, 8)); const values = weights.map((w) => w + r.int(0, 4)); const cap = r.int(8, 16); const ans = knapsack01(weights, values, cap); return pt(`0/1 Knapsack: weights ${arr(weights)}, values ${arr(values)}, capacity ${cap}. What is the maximum total value?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(values.reduce((s, x) => s + x, 0))], `Filling a DP table of item × capacity combinations gives a maximum value of ${ans}.`); },
    (_r) => pt("Why is it called '0/1' knapsack?", "Each item can be taken at most once (0 copies or 1 copy), unlike unbounded knapsack", ["Only items worth 0 or 1 are allowed", "The capacity is always 0 or 1", "Weights must be 0 or 1"], "This is what makes the recurrence depend on 'the previous row' (one fewer item considered), not the same row."),
  ],
  Hard: [
    (r) => { const n = r.int(10, 50), cap = r.int(10, 200); return pt(`What is the time complexity of 0/1 Knapsack DP with n = ${n} items and capacity W = ${cap}?`, `O(n × W) = O(${n * cap})`, [`O(n + W)`, `O(2ⁿ)`, `O(n²)`], `The DP table has (n + 1) × (W + 1) cells, each filled in O(1): O(${n} × ${cap}) = O(${n * cap}).`); },
    (_r) => pt("Why is 0/1 Knapsack's O(n × W) runtime called 'pseudo-polynomial'?", "Because W is a number, not the size of the input (the item count); W can be exponentially large relative to the input size", ["Because it always runs instantly", "Because it is actually O(n log n)", "Because W is always small"], "If weights are given as large numbers, W itself can be huge even though describing the input only takes a few digits — this is the hallmark of pseudo-polynomial algorithms."),
  ],
};

// ── two-dimensional-dp ──
const twoDDp: Generator = {
  Easy: [
    (r) => { const rows = r.int(2, 6), cols = r.int(2, 6); const ans = uniquePaths(rows, cols); return pt(`Unique Paths: a robot starts at the top-left of a ${rows} × ${cols} grid and can only move right or down. How many distinct paths reach the bottom-right?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(rows * cols)], `Each cell's path count is the sum of the cell above and the cell to its left: the bottom-right cell totals ${ans}.`); },
  ],
  Medium: [
    (r) => { const [a, b] = r.pick([["abcde", "ace"], ["abc", "abc"], ["abc", "def"], ["horse", "ros"], ["intention", "execution"]]); const ans = lcsLength(a, b); return pt(`What is the length of the Longest Common Subsequence of "${a}" and "${b}"?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(Math.min(a.length, b.length))], `Filling a 2D table where matching characters add 1 to the diagonal gives an LCS length of ${ans}.`); },
    (r) => { const [a, b] = r.pick([["horse", "ros"], ["intention", "execution"], ["abc", "abc"], ["kitten", "sitting"]]); const ans = editDistance(a, b); return pt(`What is the Edit Distance (minimum insert/delete/replace operations) between "${a}" and "${b}"?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(Math.max(a.length, b.length))], `Each DP cell takes the best of insert, delete or replace from its neighbours: the edit distance is ${ans}.`); },
  ],
  Hard: [
    (r) => { const rows = r.int(10, 100), cols = r.int(10, 100); return pt(`What is the space complexity of the Unique Paths DP, using the full 2D table, for a ${rows} × ${cols} grid?`, `O(rows × cols) = O(${rows * cols})`, [`O(rows + cols)`, "O(1)", `O(rows²)`], `A full table needs one cell per grid position: ${rows} × ${cols} = ${rows * cols} cells (though it can be optimised to O(cols) using one row at a time).`); },
    (r) => { const m = r.int(10, 50), n = r.int(10, 50); return pt(`What is the time complexity of computing Edit Distance between strings of length ${m} and ${n}?`, `O(m × n) = O(${m * n})`, [`O(m + n)`, `O(m × n²)`, "O(min(m, n))"], `Every (i, j) pair in the DP table is filled in O(1): ${m} × ${n} = ${m * n} cells.`); },
  ],
};

// ── longest-increasing-subsequence ──
const lis: Generator = {
  Easy: [
    (r) => { const nums = r.pick([[10, 9, 2, 5, 3, 7, 101, 18], [0, 1, 0, 3, 2, 3], [7, 7, 7, 7, 7, 7, 7], [4, 10, 4, 3, 8, 9]]); const ans = lisLength(nums); return pt(`What is the length of the Longest Increasing Subsequence (strictly increasing, not necessarily contiguous) of ${arr(nums)}?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(nums.length)], `Checking every element against all earlier smaller ones (O(n²) DP) gives an LIS length of ${ans}.`); },
    (r) => { const nums = Array.from({ length: r.int(6, 8) }, () => r.int(1, 15)); const ans = lisLength(nums); return pt(`What is the length of the Longest Increasing Subsequence of ${arr(nums)}?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(nums.length)], `Checking every element against all earlier smaller ones (O(n²) DP) gives an LIS length of ${ans}.`); },
    (_r) => pt("'Increasing' in Longest Increasing Subsequence means the chosen elements must be…", "Strictly increasing in value, though not necessarily next to each other in the array", ["Adjacent in the array", "Sorted and adjacent", "Equal to each other"], "A subsequence skips over elements freely; a SUBSTRING or subarray is the version that must stay contiguous."),
  ],
  Medium: [
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of the basic O(n²) DP for Longest Increasing Subsequence, for an array of size ${n}?`, "O(n²)", ["O(n)", "O(n log n)", "O(2ⁿ)"], "For each element, it scans all earlier elements to see which smaller ones it could extend — O(n) work per element, O(n) elements."); },
    (_r) => pt("The faster O(n log n) LIS algorithm works by…", "Maintaining a 'tails' array and binary-searching it for where each new value belongs", ["Sorting the array first and counting duplicates", "Using a hash map of values seen so far", "Trying every subsequence directly"], "The tails array isn't the actual LIS, but its length always equals the true LIS length, and binary search keeps each update to O(log n)."),
    (r) => { const nums = r.pick([[5, 1, 6, 2, 7, 3], [1, 3, 6, 7, 9, 4, 10, 5, 6], [2, 2, 2, 2, 2]]); const ans = lisLength(nums); return pt(`What is the LIS length of ${arr(nums)}?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(nums.length)], `Running the O(n²) DP over ${arr(nums)} gives an LIS length of ${ans}.`); },
  ],
  Hard: [
    (r) => {
      const nums = r.pick([[10, 9, 2, 5, 3, 7, 101, 18], [0, 1, 0, 3, 2, 3], [4, 10, 4, 3, 8, 9], [3, 10, 2, 1, 20]]);
      const tails: number[] = [];
      for (const x of nums) { let lo = 0, hi = tails.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; } if (lo === tails.length) tails.push(x); else tails[lo] = x; }
      const candidates = [nums.slice(0, tails.length), [...tails].reverse(), nums.slice(-tails.length), [...tails].sort((a, b) => b - a)].map(arr).filter((x) => x !== arr(tails));
      const wrong = [...new Set(candidates)].slice(0, 3);
      return pt(`Tracing the O(n log n) method on ${arr(nums)}: what does the final 'tails' array look like?`, arr(tails), wrong, `The tails array always has length equal to the LIS (${tails.length} here) but its VALUES are not necessarily an actual subsequence of the input: ${arr(tails)}.`);
    },
    (_r) => pt("Can the 'tails' array in the O(n log n) LIS method be read off directly as a valid increasing subsequence of the input?", "Not necessarily — its length is correct, but its values may not form an actual subsequence", ["Yes, always, exactly", "No, it is always wrong", "Only for arrays with no duplicates"], "Because later, smaller values can overwrite earlier tail entries, the array's final contents are a bookkeeping tool, not a literal answer sequence."),
  ],
};

export const paradigmsGenerators: Record<string, Generator> = {
  "recursion-fundamentals": recursionFundamentals,
  "subsets-and-permutations": subsetsPermutations,
  "combination-sum-and-n-queens": combinationSumNQueens,
  "dp-introduction": dpIntro,
  "one-dimensional-dp": oneDDp,
  "knapsack-01": knapsack,
  "two-dimensional-dp": twoDDp,
  "longest-increasing-subsequence": lis,
};

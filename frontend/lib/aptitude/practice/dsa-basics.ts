// Practice for the "DSA Fundamentals" module: Big-O, analyzing loops/recursion, space
// complexity, and the problem-solving framework. Complexity answers are facts about a
// snippet's own structure (how many times it runs), never a guess, and the pattern-matching
// questions use the standard, widely taught clue-to-technique mapping.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, src: string, correct: string, wrong: string[], e: string): RawQ => ({ q, code: src || undefined, correct, wrong, explanation: e });
const ORDER = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(n³)", "O(2ⁿ)"];

// ── big-o-notation: classifying, comparing and simplifying growth rates ──
const bigO: Generator = {
  Easy: [
    (r) => {
      const [i, j] = r.shuffle([0, 1, 2, 3, 4]).slice(0, 2).sort((a, b) => a - b);
      return pt(`For large n, which grows faster: ${ORDER[i]} or ${ORDER[j]}?`, "", ORDER[j], [ORDER[i]],
        `The standard order is O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ); ${ORDER[j]} sits further right than ${ORDER[i]}, so it grows faster.`);
    },
    (r) => {
      const a = r.int(2, 9);
      return pt(`Simplify the time complexity ${a}n + ${r.int(1, 20)} using Big-O rules.`, "", "O(n)", ["O(1)", `O(${a}n)`, "O(n²)"],
        "Big-O drops constant factors and added constants, keeping only how it scales: just n.");
    },
  ],
  Medium: [
    (r) => {
      const ops = r.int(2, 5);
      return pt(`An algorithm runs ${ops} separate O(n) loops, one after another (not nested). What is the overall time complexity?`, "", "O(n)", [`O(${ops}n)`, "O(n²)", "O(1)"],
        `${ops} × O(n) is still O(n); Big-O drops the constant factor ${ops}.`);
    },
    (r) => {
      const a = r.int(1, 5);
      return pt(`Simplify ${a}n² + ${r.int(5, 50)}n + ${r.int(1, 20)}.`, "", "O(n²)", ["O(n)", `O(${a}n²)`, "O(n² + n)"],
        "Keep only the fastest-growing term and drop its constant factor: n² dominates n and the constant.");
    },
  ],
  Hard: [
    (r) => {
      const n = r.pick([1000, 10000, 100000]);
      const nlogn = Math.round(n * Math.log2(n)), nsq = n * n;
      return pt(`For n = ${n.toLocaleString()}, about how many times more work does an O(n²) algorithm do than an O(n log n) algorithm?`, "", `About ${Math.round(nsq / nlogn).toLocaleString()}×`,
        [`About ${Math.round(nlogn / nsq) || 1}×`, "About the same", `About ${n}×`],
        `O(n²) ≈ ${nsq.toLocaleString()} steps; O(n log n) ≈ ${nlogn.toLocaleString()} steps; the ratio is about ${Math.round(nsq / nlogn).toLocaleString()}×.`);
    },
    (r) => {
      const n = r.pick([100000, 1000000, 10000000]);
      return pt(`A problem's input size is n ≈ ${n.toLocaleString()}, with a roughly one-second time limit. Which complexity should the algorithm aim for?`, "", "O(n) or O(n log n)", ["O(n²)", "O(2ⁿ)", "O(n³)"],
        "With a time limit around 10⁸ simple operations, O(n²) at this size (trillions of steps) is far too slow; roughly linear algorithms fit.");
    },
  ],
};

// ── analyzing-time-complexity: loops, recursion depth and the Master Theorem ──
interface Snip { code: string; complexity: string; why: string }
const LOOP_SNIPS: Snip[] = [
  { code: code("for (i = 0 to n) Print i"), complexity: "O(n)", why: "One loop runs n times, doing constant work each time." },
  { code: code("for (i = 0 to n)", "  for (j = 0 to n)", "    Print i, j"), complexity: "O(n²)", why: "The inner loop runs n times for each of the n outer passes: n × n." },
  { code: code("for (i = 0 to n)", "  for (j = 0 to n)", "    for (k = 0 to n)", "      Print i, j, k"), complexity: "O(n³)", why: "Three nested loops, each running n times: n × n × n." },
  { code: code("i = n", "while (i > 1)", "  i = i / 2", "  Print i"), complexity: "O(log n)", why: "i halves every pass, so the loop runs about log₂n times." },
  { code: code("Print arr[0]"), complexity: "O(1)", why: "A single fixed-cost operation, independent of n." },
  { code: code("for (i = 0 to n)", "  for (j = i to n)", "    Print i, j"), complexity: "O(n²)", why: "The inner loop shrinks each pass, but the total work is still about n²/2: O(n²)." },
  { code: code("for (i = 0 to n)", "  j = 1", "  while (j < n)", "    j = j * 2", "    Print i, j"), complexity: "O(n log n)", why: "The outer loop runs n times, and each inner (doubling) loop is O(log n): n × log n." },
  { code: code("for (i = 0 to n)", "  for (j = 0 to 10)", "    Print i, j"), complexity: "O(n)", why: "The inner loop always runs a fixed 10 times — a constant — so only the outer n matters." },
];
const RECUR_SNIPS: Snip[] = [
  { code: code("Function f(n)", "  if (n <= 1) return 1", "  return n + f(n - 1)", "End Function"), complexity: "O(n)", why: "One call per decrement of n: n calls in total." },
  { code: code("Function f(n)", "  if (n <= 1) return 1", "  return f(n - 1) + f(n - 1)", "End Function"), complexity: "O(2ⁿ)", why: "Each call makes two more calls with n − 1, doubling the call count each level." },
  { code: code("Function f(n)", "  if (n <= 1) return 1", "  return f(n / 2) + 1", "End Function"), complexity: "O(log n)", why: "n halves on every recursive call, so the recursion depth is about log₂n." },
  { code: code("Function f(n)", "  if (n <= 1) return 1", "  return f(n - 1) + f(n - 2)", "End Function"), complexity: "O(2ⁿ)", why: "Like naive Fibonacci: the call tree roughly doubles at each level without memoization." },
];
const classifySnip = (q: string, s: Snip, pool: Snip[]) =>
  pt(q, s.code, s.complexity, pool.filter((x) => x.complexity !== s.complexity).map((x) => x.complexity).filter((c, i, a) => a.indexOf(c) === i).slice(0, 3), s.why);
const loopsRecursion: Generator = {
  Easy: [(r) => classifySnip("What is the time complexity of this code?", r.pick(LOOP_SNIPS.slice(0, 5)), LOOP_SNIPS)],
  Medium: [
    (r) => classifySnip("What is the time complexity of this code?", r.pick(LOOP_SNIPS.slice(4)), LOOP_SNIPS),
    (r) => classifySnip("What is the time complexity of this recursive function?", r.pick(RECUR_SNIPS.slice(0, 2)), RECUR_SNIPS),
    (r) => {
      const n = r.pick([8, 16, 32, 64]);
      return pt(`A recursive function halves its input every call, like binary search. For n = ${n}, about how many recursive calls deep does it go?`, "", String(Math.ceil(Math.log2(n))), [String(n), String(n / 2), String(Math.ceil(Math.log2(n)) + 2)],
        `Each call halves n: ${n} → ${n / 2} → … → 1, which takes log₂(${n}) = ${Math.ceil(Math.log2(n))} steps.`);
    },
  ],
  Hard: [
    (r) => classifySnip("What is the time complexity of this recursive function?", r.pick(RECUR_SNIPS), RECUR_SNIPS),
    (r) => {
      const [a, b, d] = [r.pick([2, 3, 4]), r.pick([2, 3, 4]), r.pick([0, 1, 2])];
      const logBA = Math.log(a) / Math.log(b);
      const ans = d > logBA ? `O(n^${d})` : Math.abs(d - logBA) < 1e-9 ? `O(n^${d} log n)` : `O(n^${logBA.toFixed(2)})`;
      const wrong = [`O(n^${d})`, `O(n^${d} log n)`, `O(2ⁿ)`].filter((w) => w !== ans).slice(0, 3);
      return pt(`By the Master Theorem, T(n) = ${a}T(n/${b}) + O(n^${d}). What is T(n)?`, "", ans, wrong,
        `log_${b}(${a}) ≈ ${logBA.toFixed(2)}. Compare it with the exponent ${d}: ${d > logBA ? `${d} is larger, so T(n) = O(n^${d})` : Math.abs(d - logBA) < 1e-9 ? `they're equal, so T(n) = O(n^${d} log n)` : `${d} is smaller, so T(n) = O(n^log_${b}(${a}))`}.`);
    },
    (r) => {
      const a = r.pick([2, 4]);
      return pt(`A recurrence is T(n) = ${a}T(n/2) + O(n). What does the Master Theorem give?`, "", a === 2 ? "O(n log n)" : "O(n²)",
        a === 2 ? ["O(n²)", "O(n)", "O(2ⁿ)"] : ["O(n log n)", "O(n)", "O(2ⁿ)"],
        a === 2 ? "log₂(2) = 1 equals the exponent 1 from O(n) = O(n¹): the 'equal' case gives O(n¹ log n) = O(n log n) — this is merge sort's recurrence." : "log₂(4) = 2 is larger than the exponent 1 from O(n): the recursive branching dominates, giving O(n^log₂4) = O(n²).");
    },
    (r) => {
      const n = r.int(3, 6);
      return pt(`How many leaf calls does the naive (unmemoized) recursion tree for Fibonacci-style f(n) = f(n-1) + f(n-2) roughly have for n = ${n}? (Pick the closest order of growth.)`, "", "O(2ⁿ)", ["O(n)", "O(n²)", "O(log n)"],
        "Without memoization, the call tree branches into two at every level, so the total number of calls grows exponentially with n.");
    },
  ],
};

// ── space-complexity: what actually counts toward extra memory ──
const spaceComplexity: Generator = {
  Easy: [
    (r) => { const k = r.int(2, 5); return pt("What is the space complexity of this code (extra memory beyond the input)?", code(...Array.from({ length: k }, (_, i) => `Integer x${i + 1} = 0`), `for (i = 0 to n) x1 = x1 + i`), "O(1)", ["O(n)", "O(n²)", "O(log n)"], `Only ${k} fixed variable${k > 1 ? "s" : ""} are used, no matter how large n is — a constant number of variables is still O(1).`); },
    (r) => { const b = r.int(1, 4); return pt(`What is the space complexity of code that allocates ${b} new array${b > 1 ? "s" : ""}, each of size n?`, code(...Array.from({ length: b }, (_, i) => `Integer arr${i + 1}[] = new Integer[n]`)), "O(n)", ["O(1)", `O(${b}n²)`, "O(log n)"], `${b} × O(n) is still O(n); Big-O drops the constant factor ${b}.`); },
    (r) => { const rows = r.int(3, 9), cols = r.int(3, 9); return pt(`What is the space complexity of allocating a ${rows} × ${cols} 2D array where both dimensions scale with n (so rows ≈ cols ≈ n)?`, code(`Integer grid[][] = new Integer[n][n]`), "O(n²)", ["O(n)", "O(1)", "O(log n)"], `An n × n grid has n² cells, each using constant space: O(n²) total.`); },
  ],
  Medium: [
    (_r) => pt("What is the space complexity of this recursive function, counting its call stack?", code("Function f(n)", "  if (n <= 1) return 1", "  return n + f(n - 1)", "End Function"), "O(n)", ["O(1)", "O(log n)", "O(n²)"], "Each recursive call adds a frame to the call stack before returning; n nested calls means O(n) stack space."),
    (_r) => pt("What is the space complexity of this recursive function, counting its call stack?", code("Function f(n)", "  if (n <= 1) return 1", "  return f(n / 2) + 1", "End Function"), "O(log n)", ["O(1)", "O(n)", "O(n²)"], "n halves on every call, so the call stack only ever goes about log₂n frames deep."),
    (r) => { const n = r.int(10, 1000); return pt(`A 1D DP array used to solve a problem of size n = ${n} needs how much extra memory?`, "", "O(n)", ["O(1)", "O(n²)", "O(log n)"], `The array stores one entry per subproblem, so it needs space proportional to n = ${n}.`); },
    (r) => { const n = r.int(5, 50), m = r.int(5, 50); return pt(`A 2D DP table for two sequences of length ${n} and ${m} needs how much extra memory?`, "", "O(n × m)", ["O(n + m)", "O(1)", "O(n)"], `The table has one cell per (i, j) pair, so it needs n × m = ${n * m} cells.`); },
  ],
  Hard: [
    (_r) => pt("What is the space complexity of this memoized function (including its cache)?", code("Integer memo[] = new Integer[n]", "Function f(n) uses memo[] to cache results"), "O(n)", ["O(1)", "O(n²)", "O(log n)"], "The memoization table itself holds n entries, which dominates the (smaller) call-stack cost."),
    (_r) => pt("A common mistake when analysing space complexity is…", "", "Forgetting that recursive calls use call-stack space too", ["Counting the input array's own size", "Counting a result array you must return", "Counting a fixed number of extra variables as O(1)"],
      "Recursion looks like it uses no extra memory, but each pending call sits on the stack until it returns, so deep recursion costs real space."),
    (_r) => pt("Does space complexity usually count the memory the input itself already occupies?", "", "No, only the EXTRA memory an algorithm allocates beyond its input", ["Yes, the input always counts", "Only for arrays", "Only for recursive functions"],
      "By convention, space complexity measures auxiliary space — what the algorithm adds on top of the given input."),
    (_r) => pt("Converting a recursive O(n) algorithm into an equivalent iterative loop mainly saves…", "", "Call-stack (space) overhead, not necessarily time", ["Time complexity, not space", "Nothing at all", "Only affects correctness"],
      "The loop version still does O(n) work, but it no longer needs n stacked function calls."),
    (r) => { const n = r.int(10, 1000); return pt(`A 1D DP solution using two rolling variables instead of a full array of size ${n} reduces space to…`, "", "O(1)", ["O(n)", "O(n²)", "O(log n)"], "If each step only needs the previous one or two values, you can drop the full array and keep just those values — a classic space optimisation."); },
  ],
};

// ── problem-solving-framework: matching a problem's clue to its standard technique ──
const CLUES: [string, string, string[]][] = [
  ["The array is sorted and you need a pair that sums to a target", "Two pointers", ["Sliding window", "Backtracking", "Dijkstra's algorithm"]],
  ["You need the longest substring or subarray satisfying some condition", "Sliding window", ["Two pointers on a sorted array", "Binary search", "Union-Find"]],
  ["You need the Kth largest or smallest element", "A heap (priority queue)", ["A stack", "Breadth-first search", "Backtracking"]],
  ["You need all subsets or all permutations of a set", "Backtracking", ["Dynamic programming", "A hash map", "Binary search"]],
  ["You need to find a value in a sorted or rotated sorted array quickly", "Binary search", ["Linear scan", "A hash map", "A heap"]],
  ["You need to check whether two strings are anagrams of each other", "A frequency count (hash map or fixed array)", ["Backtracking", "Binary search", "A monotonic stack"]],
  ["You need to find a repeated or missing number in a fixed range", "A hash set, or marking indices in place", ["Backtracking", "A heap", "Dijkstra's algorithm"]],
  ["The problem gives you a linked list and asks about its length, middle or a cycle", "Fast and slow pointers", ["A hash map of visited nodes only", "Binary search", "A monotonic stack"]],
  ["You need the shortest path in an unweighted graph", "Breadth-first search (BFS)", ["Depth-first search alone", "Dijkstra's algorithm", "A monotonic stack"]],
  ["You need the shortest path in a graph with positive edge weights", "Dijkstra's algorithm", ["BFS alone", "DFS alone", "Topological sort alone"]],
  ["You need to count the number of connected components or islands in a grid", "BFS or DFS flood fill", ["Binary search", "A monotonic stack", "Two pointers"]],
  ["You need to visit every node of a tree and act on each one", "Recursion (DFS)", ["A hash map", "Binary search", "A sliding window"]],
  ["You need to count the ways to do something, or optimise a choice over a sequence", "Dynamic programming", ["Greedy selection only", "A single pass with two pointers", "A hash set"]],
  ["You need the next greater (or smaller) element for every item in an array", "A monotonic stack", ["A min-heap", "Binary search", "BFS"]],
  ["You need many range-sum queries on a fixed array", "Prefix sums", ["A monotonic stack", "Backtracking", "A linked list"]],
  ["You need the N most frequent elements in a collection", "A heap, keyed by frequency", ["A sorted array scan each time", "A stack", "Binary search"]],
  ["You need to merge several already-sorted lists into one", "A heap (priority queue) of the current fronts", ["Backtracking", "A hash map", "Binary search"]],
  ["You need to evaluate an expression written with brackets, or check they're balanced", "A stack", ["A heap", "Binary search", "BFS"]],
  ["You need to check whether a set of elements can be grouped into connected components, with merges happening one pair at a time", "Union-Find (disjoint set)", ["A hash map", "A heap", "Binary search"]],
  ["You need to order tasks so every dependency comes before the task that needs it", "Topological sort", ["BFS shortest path", "A monotonic stack", "Two pointers"]],
  ["You need the longest common part shared by two sequences", "Dynamic programming on a 2D table", ["A hash map", "Binary search", "A monotonic stack"]],
  ["You need to find the longest increasing run within a sequence, not necessarily contiguous", "Dynamic programming (longest increasing subsequence)", ["Two pointers", "A monotonic stack", "BFS"]],
  ["You are asked to generate a minimum spanning tree of a weighted graph", "Kruskal's or Prim's algorithm (with Union-Find)", ["Dijkstra's algorithm", "Topological sort", "A sliding window"]],
  ["The problem says 'rotated sorted array' and asks you to find a value", "Modified binary search", ["Linear scan only", "Two pointers from both ends", "A heap"]],
];
const problemSolving: Generator = {
  Easy: [(r) => { const [c, a, w] = r.pick(CLUES.slice(0, 8)); return pt(`Which technique best fits this clue: "${c}"?`, "", a, w, `This phrasing is the classic signal for ${a.toLowerCase()}.`); }],
  Medium: [(r) => { const [c, a, w] = r.pick(CLUES.slice(8, 16)); return pt(`Which technique best fits this clue: "${c}"?`, "", a, w, `This phrasing is the classic signal for ${a.toLowerCase()}.`); }],
  Hard: [(r) => { const [c, a, w] = r.pick(CLUES.slice(16)); return pt(`Which technique best fits this clue: "${c}"?`, "", a, w, `This phrasing is the classic signal for ${a.toLowerCase()}.`); }],
};

export const basicsGenerators: Record<string, Generator> = {
  "big-o-notation": bigO,
  "analyzing-time-complexity": loopsRecursion,
  "space-complexity": spaceComplexity,
  "problem-solving-framework": problemSolving,
};

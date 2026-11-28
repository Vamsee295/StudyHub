// Practice for the Arrays module. Every traced/computed value is produced by literally running
// the same logic the Java snippet describes, in TS, so stored answers are correct by construction.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });
/** 3 distinct wrong numbers, guaranteed not to equal `correct` or each other. */
const wrongNums = (correct: number, candidates: number[]): string[] =>
  [...new Set(candidates)].filter((v) => v !== correct).slice(0, 3).map(String);

// ── array-declaration-initialization ──
const arrayDeclarationInitialization: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: 4 }, () => r.int(1, 20)); const code_ = code(`int[] nums = {${vals.join(", ")}};`, "System.out.println(nums.length);"); return pt("What prints?", String(vals.length), wrongNums(vals.length, [vals.length + 1, vals.length - 1, vals[0]]), `The array literal has ${vals.length} elements, so nums.length is ${vals.length} (this is unrelated to the VALUES stored).`, code_); },
    (r) => { const n = r.int(3, 8); const code_ = code(`int[] arr = new int[${n}];`, "System.out.println(arr[0]);"); return pt("What prints (note: new int[n] with no values given)?", "0", ["null", "An error, since no value was assigned", String(n)], "Java auto-initializes numeric array elements to 0 when created with new, even before any explicit assignment.", code_); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 8); const code_ = code(`boolean[] flags = new boolean[${n}];`, "System.out.println(flags[0]);"); return pt("What prints?", "false", ["true", "null", "0"], "boolean arrays default every element to false when created with new, just as numeric arrays default to 0.", code_); },
    (r) => { const n = r.int(3, 8); const code_ = code(`String[] names = new String[${n}];`, "System.out.println(names[0]);"); return pt("What prints?", "null", ["An empty string \"\"", "false", "0"], "Object-type arrays (like String[]) default every element to null, not an empty string.", code_); },
  ],
  Hard: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9); const code_ = code(`int[] arr = {${a}, ${b}};`, "arr = new int[5];", "System.out.println(arr.length);"); return pt("What prints (note: arr is REASSIGNED to a new array)?", "5", ["2", "0", "7"], "Reassigning arr to point to a brand-new array of length 5 completely replaces the old 2-element array; arr.length now reflects the new array.", code_); },
    (r) => { const vals = Array.from({ length: 3 }, () => r.int(-5, 5)); const code_ = code(`int[] a = {${vals.join(", ")}};`, "int[] b = a;", "b[0] = 100;", "System.out.println(a[0]);"); return pt("What prints (note: b = a, not a copy)?", "100", [String(vals[0]), "0", "An error"], "int[] b = a; makes b reference the SAME array object as a, so modifying b[0] also changes what a[0] reports.", code_); },
  ],
};

// ── array-indexing ──
const arrayIndexing: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 50)); const idx = r.int(0, 4); const code_ = code(`int[] arr = {${vals.join(", ")}};`, `System.out.println(arr[${idx}]);`); return pt("What prints?", String(vals[idx]), wrongNums(vals[idx], [vals[(idx + 1) % 5], vals[(idx + 2) % 5], idx]), `Index ${idx} (zero-based) holds the value ${vals[idx]}.`, code_); },
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 50)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "System.out.println(arr[arr.length - 1]);"); return pt("What prints (note: the LAST element)?", String(vals[4]), wrongNums(vals[4], [vals[0], 5, 4]), "arr.length - 1 is the last valid index for a 5-element array (index 4), so this prints the final element.", code_); },
    (r) => { const vals = Array.from({ length: 4 }, () => r.int(1, 20)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "System.out.println(arr[4]);"); return pt("What happens?", "ArrayIndexOutOfBoundsException is thrown — valid indices only go up to 3 for a 4-element array", ["It prints 0", "It prints null", "It silently does nothing"], "Index 4 is one past the last valid index (3) of a 4-element array, so Java throws an exception rather than returning a default value.", code_); },
  ],
  Hard: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 20)); const i = r.int(0, 3); const code_ = code(`int[] arr = {${vals.join(", ")}};`, `int i = ${i};`, "arr[i] = arr[i + 1];", "System.out.println(arr[i]);"); return pt("What prints (note: an element is overwritten with its neighbor's value)?", String(vals[i + 1]), wrongNums(vals[i + 1], [vals[i], i, i + 1]), `arr[${i}] is overwritten with the ORIGINAL value of arr[${i + 1}] (${vals[i + 1]}) before anything else changes; printing arr[${i}] now shows that copied value.`, code_); },
  ],
};

// ── traversing-arrays ──
const traversingArrays: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 20)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "for (int i = 0; i < arr.length; i++) {", "  System.out.print(arr[i] + \" \");", "}"); return pt("What prints?", vals.join(" ") + " ", [vals.slice().reverse().join(" ") + " ", vals.slice(1).join(" ") + " ", vals.join(",")], "A standard index-based for loop visits every element from index 0 to arr.length - 1, in order.", code_); },
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 20)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "for (int n : arr) {", "  System.out.print(n + \" \");", "}"); return pt("What prints (a for-each loop)?", vals.join(" ") + " ", [vals.slice().reverse().join(" ") + " ", vals.slice(0, 4).join(" ") + " ", vals.join(",")], "A for-each (n : arr) loop visits each element in order, just like an index-based loop, but without needing an explicit index variable.", code_); },
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 20)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "for (int i = arr.length - 1; i >= 0; i--) {", "  System.out.print(arr[i] + \" \");", "}"); return pt("What prints (traversing BACKWARD)?", vals.slice().reverse().join(" ") + " ", [vals.join(" ") + " ", vals.slice(0, 4).join(" ") + " ", (vals.length) + ""], "Starting at the last index and decrementing to 0 visits the elements in reverse order.", code_); },
  ],
  Hard: [
    (r) => { const vals = Array.from({ length: 5 }, () => r.int(1, 20)); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "for (int n : arr) {", "  n = n * 2;", "}", "System.out.println(arr[0]);"); return pt("What prints (note: n is modified INSIDE the for-each loop)?", String(vals[0]), wrongNums(vals[0], [vals[0] * 2, 0, vals[1]]), "The for-each variable n is a COPY of each element's value; reassigning n inside the loop does NOT change the original array, so arr[0] is unaffected.", code_); },
  ],
};

// ── taking-array-input ──
const takingArrayInput: Generator = {
  Easy: [
    (r) => { const n = r.int(3, 6); const vals = Array.from({ length: n }, () => r.int(1, 20)); const code_ = code(`int n = ${n};`, "int[] arr = new int[n];", "for (int i = 0; i < n; i++) {", "  arr[i] = sc.nextInt();", "}", `// user enters: ${vals.join(" ")}`, "System.out.println(arr[0]);"); return pt("What prints (reading n values from Scanner into the array)?", String(vals[0]), wrongNums(vals[0], [vals[n - 1], n, 0]), `The loop fills arr[0] through arr[n-1] in order as values are read, so arr[0] holds the FIRST entered value, ${vals[0]}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 6); const code_ = code("int n = sc.nextInt();", "int[] arr = new int[n];", "for (int i = 0; i < n; i++) {", "  arr[i] = sc.nextInt();", "}", `// user enters: ${n} then ${n} more numbers`); return pt("Why must the SIZE (n) typically be read BEFORE creating the array?", "Java arrays have a fixed size decided at creation time, so the array can't be created until that size is known", ["Arrays can always be resized later, so the order doesn't matter", "Scanner requires sizes to be read first for an unrelated syntax reason", "This order is only a stylistic convention with no real requirement behind it"], "new int[n] needs a concrete size value n at the moment it runs, so reading n first is a practical necessity, not just style.", code_); },
  ],
  Hard: [
    (r) => { const n = r.int(3, 6); const vals = Array.from({ length: n }, () => r.int(1, 9)); const sum = vals.reduce((s, x) => s + x, 0); const code_ = code("int n = sc.nextInt();", "int[] arr = new int[n];", "int sum = 0;", "for (int i = 0; i < n; i++) {", "  arr[i] = sc.nextInt();", "  sum += arr[i];", "}", "System.out.println(sum);", `// user enters: ${n} then ${vals.join(" ")}`); return pt("What prints (reading values and accumulating a sum in the SAME loop)?", String(sum), wrongNums(sum, [n, vals[0], sum + 1]), `Each value is added to sum the moment it's read: ${vals.join(" + ")} = ${sum}.`, code_); },
  ],
};

// ── searching-arrays ──
const searchingArrays: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 30)); const target = r.pick([...vals, 999]); const idx = vals.indexOf(target); const code_ = code(`int[] arr = {${vals.join(", ")}};`, `int target = ${target};`, "int found = -1;", "for (int i = 0; i < arr.length; i++) {", "  if (arr[i] == target) { found = i; break; }", "}", "System.out.println(found);"); return pt("What prints (linear search)?", String(idx), wrongNums(idx, [idx + 1, vals.length, -2]), idx >= 0 ? `arr[${idx}] is the first (and here, only) match for ${target}, so found becomes ${idx}.` : `${target} does not appear anywhere in the array, so found stays -1.`, code_); },
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 30)); const target = vals[r.int(0, 5)]; const code_ = code(`int[] arr = {${vals.join(", ")}};`, `int target = ${target};`, "boolean found = false;", "for (int n : arr) {", "  if (n == target) { found = true; break; }", "}", "System.out.println(found);"); return pt("What prints?", "true", ["false", String(target), "0"], `${target} is definitely in the array (it was taken from it), so the loop sets found to true and breaks.`, code_); },
  ],
  Hard: [
    (r) => { const sorted = Array.from({ length: 7 }, (_, i) => i * 2 + r.int(0, 2)).sort((a, b) => a - b); const target = r.pick(sorted); let lo = 0, hi = sorted.length - 1, steps = 0, foundAt = -1; while (lo <= hi) { steps++; const mid = Math.floor((lo + hi) / 2); if (sorted[mid] === target) { foundAt = mid; break; } else if (sorted[mid] < target) lo = mid + 1; else hi = mid - 1; } const code_ = code(`int[] arr = {${sorted.join(", ")}};`, `int target = ${target};`, "int lo = 0, hi = arr.length - 1, steps = 0;", "while (lo <= hi) {", "  steps++;", "  int mid = (lo + hi) / 2;", "  if (arr[mid] == target) { System.out.println(steps); break; }", "  else if (arr[mid] < target) lo = mid + 1;", "  else hi = mid - 1;", "}"); return pt("What prints (binary search on a SORTED array — number of iterations to find the target)?", String(steps), wrongNums(steps, [sorted.length, foundAt + 1, steps + 1]), `Binary search halves the search range each iteration; finding ${target} at index ${foundAt} here takes ${steps} iteration(s).`, code_); },
  ],
};

// ── min-max-sum ──
const minMaxSum: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 50)); const sum = vals.reduce((s, x) => s + x, 0); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "int sum = 0;", "for (int n : arr) sum += n;", "System.out.println(sum);"); return pt("What prints?", String(sum), wrongNums(sum, [vals.length, Math.max(...vals), sum + vals[0]]), `Adding every element of [${vals.join(", ")}] gives ${sum}.`, code_); },
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 50)); const mx = Math.max(...vals); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "int max = arr[0];", "for (int n : arr) {", "  if (n > max) max = n;", "}", "System.out.println(max);"); return pt("What prints?", String(mx), wrongNums(mx, [vals[0], Math.min(...vals), vals[vals.length - 1]]), `Tracking the largest value seen so far across [${vals.join(", ")}] gives a maximum of ${mx}.`, code_); },
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 50)); const mn = Math.min(...vals); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "int min = arr[0];", "for (int n : arr) {", "  if (n < min) min = n;", "}", "System.out.println(min);"); return pt("What prints?", String(mn), wrongNums(mn, [vals[0], Math.max(...vals), vals[vals.length - 1]]), `Tracking the smallest value seen so far across [${vals.join(", ")}] gives a minimum of ${mn}.`, code_); },
  ],
  Hard: [
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(1, 50)); const sum = vals.reduce((s, x) => s + x, 0); const avg = sum / vals.length; const code_ = code(`int[] arr = {${vals.join(", ")}};`, "int sum = 0;", "for (int n : arr) sum += n;", "double average = (double) sum / arr.length;", "System.out.println(average);"); return pt("What prints (note: the cast to double before dividing)?", String(avg), [String(Math.trunc(sum / vals.length)), String(sum), String(vals.length)], `Sum = ${sum}; casting to double BEFORE dividing by ${vals.length} gives a true decimal average of ${avg}, instead of truncating integer division.`, code_); },
    (r) => { const vals = Array.from({ length: 6 }, () => r.int(-20, 20)); const mx = Math.max(...vals); const mxIdx = vals.indexOf(mx); const code_ = code(`int[] arr = {${vals.join(", ")}};`, "int maxIndex = 0;", "for (int i = 1; i < arr.length; i++) {", "  if (arr[i] > arr[maxIndex]) maxIndex = i;", "}", "System.out.println(maxIndex);"); return pt("What prints (the INDEX of the maximum, not its value)?", String(mxIdx), wrongNums(mxIdx, [mx, 0, vals.length - 1]), `arr[${mxIdx}] = ${mx} is the largest value in [${vals.join(", ")}], so maxIndex ends up as ${mxIdx}, not the value itself.`, code_); },
  ],
};

// ── two-dimensional-arrays ──
const twoDimensionalArrays: Generator = {
  Easy: [
    (r) => { const rows = r.int(2, 4), cols = r.int(2, 4); const code_ = code(`int[][] grid = new int[${rows}][${cols}];`, "System.out.println(grid.length);", "System.out.println(grid[0].length);"); return pt("What prints (two lines)?", `${rows}\\n${cols}`, [`${cols}\\n${rows}`, `${rows * cols}\\n${rows * cols}`, `${rows}\\n${rows}`], `grid.length is the number of ROWS (${rows}); grid[0].length is the number of COLUMNS in that row (${cols}).`, code_); },
  ],
  Medium: [
    (r) => { const g = [[r.int(1, 9), r.int(1, 9)], [r.int(1, 9), r.int(1, 9)]]; const i = r.int(0, 1), j = r.int(0, 1); const code_ = code(`int[][] grid = {{${g[0].join(", ")}}, {${g[1].join(", ")}}};`, `System.out.println(grid[${i}][${j}]);`); return pt("What prints?", String(g[i][j]), wrongNums(g[i][j], [g[1 - i][j], g[i][1 - j], g[1 - i][1 - j]]), `grid[${i}][${j}] means ROW ${i}, COLUMN ${j}, which holds ${g[i][j]}.`, code_); },
  ],
  Hard: [
    (r) => { const rows = r.int(2, 3), cols = r.int(2, 3); const g = Array.from({ length: rows }, () => Array.from({ length: cols }, () => r.int(1, 9))); const sum = g.flat().reduce((s, x) => s + x, 0); const code_ = code(`int[][] grid = {${g.map((row) => `{${row.join(", ")}}`).join(", ")}};`, "int sum = 0;", "for (int[] row : grid) {", "  for (int val : row) {", "    sum += val;", "  }", "}", "System.out.println(sum);"); return pt("What prints (summing every element of a 2D array)?", String(sum), wrongNums(sum, [rows * cols, rows, cols]), `Adding every value across all ${rows} row(s) of ${cols} column(s) gives a total of ${sum}.`, code_); },
    (r) => { const n = r.int(2, 4); const code_ = code(`int[][] m = new int[${n}][${n}];`, `for (int i = 0; i < ${n}; i++) {`, "  m[i][i] = 1;", "}", "System.out.println(m[1][1] + \" \" + m[0][1]);"); return pt("What prints (setting only the DIAGONAL to 1)?", "1 0", ["0 1", "1 1", "0 0"], "m[i][i] = 1 only sets the diagonal positions (where row index equals column index); m[1][1] is on the diagonal (1), while m[0][1] is off it and stays at its default, 0.", code_); },
  ],
};

export const arraysGenerators: Record<string, Generator> = {
  "array-declaration-initialization": arrayDeclarationInitialization,
  "array-indexing": arrayIndexing,
  "traversing-arrays": traversingArrays,
  "taking-array-input": takingArrayInput,
  "searching-arrays": searchingArrays,
  "min-max-sum": minMaxSum,
  "two-dimensional-arrays": twoDimensionalArrays,
};

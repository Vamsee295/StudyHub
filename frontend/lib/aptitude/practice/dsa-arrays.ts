// Practice for the Arrays module. Every numeric answer comes from actually running the real
// algorithm (binarySearchTrace, kadane, twoSumIndices, …) on the question's own random array,
// so it can never drift out of sync with what the algorithm really does.
import type { DataSpec, Generator, RawQ, Rng } from "./core";
import { binarySearchTrace, insertionSortPass, kadane, lomutoPartition, maxSlidingSum, mergeTwoSorted, prefixSums, removeDuplicatesSorted, rotateRight, twoPointerPairSum, twoSumIndices } from "./dsa-algos";

const pt = (q: string, correct: string, wrong: string[], e: string, extra: Partial<RawQ> = {}): RawQ => ({ q, correct, wrong, explanation: e, ...extra });
const arr = (xs: number[]) => `[${xs.join(", ")}]`;
const sortedDistinct = (r: Rng, n: number, lo: number, hi: number) => {
  const set = new Set<number>();
  while (set.size < n) set.add(r.int(lo, hi));
  return [...set].sort((a, b) => a - b);
};
const table = (title: string, headers: string[], rows: (string | number)[][]): DataSpec => ({ kind: "table", title, headers, rows });

// ── two-sum-lesson ──
const twoSum: Generator = {
  Easy: [
    (r) => {
      const nums = [...sortedDistinct(r, 4, -10, 20)].sort(() => r.next() - 0.5);
      const i = r.int(0, 3); let jj = r.int(0, 3); while (jj === i) jj = r.int(0, 3);
      const target = nums[i] + nums[jj];
      const ans = twoSumIndices(nums, target)!;
      return pt(`nums = ${arr(nums)}, target = ${target}. Which indices does Two Sum return?`, `[${ans[0]}, ${ans[1]}]`, [`[${jj}, ${i}]`, "[0, 1]", "No pair exists"],
        `nums[${ans[0]}] + nums[${ans[1]}] = ${nums[ans[0]]} + ${nums[ans[1]]} = ${target}. The hash-map approach returns the first matching pair it finds, scanning left to right.`);
    },
  ],
  Medium: [
    (r) => {
      const nums = sortedDistinct(r, 6, -15, 15).sort(() => r.next() - 0.5);
      const target = r.pick([5, 100]);
      const ans = twoSumIndices(nums, target);
      return pt(`nums = ${arr(nums)}, target = ${target}. What does a hash-map Two Sum return?`, ans ? `[${ans[0]}, ${ans[1]}]` : "No pair found",
        ans ? ["No pair found", "[0, 1]", `[${nums.length - 1}, 0]`] : ["[0, 1]", "[1, 2]", "An error"],
        ans ? `nums[${ans[0]}] + nums[${ans[1]}] = ${target}.` : `No two distinct elements of ${arr(nums)} add up to ${target}.`);
    },
  ],
  Hard: [
    () => {
      return pt(`What is the time complexity of the hash-map Two Sum solution on an array of size n?`, "O(n)", ["O(n²)", "O(n log n)", "O(1)"],
        "Each element is inserted into (and looked up in) the hash map once, in a single pass.");
    },
    (_r) => pt("Why does the brute-force (two nested loops) Two Sum solution take O(n²) time?", "It checks every pair of elements", ["It sorts the array first", "It uses a hash map", "It only checks adjacent elements"],
      "For each element it scans the rest of the array for a partner, giving n × n comparisons in the worst case."),
  ],
};

// ── arrays-lesson-2: memory, operation costs, 2D arrays / ArrayList ──
const arraysMemory: Generator = {
  Easy: [
    (r) => { const n = r.int(3, 8), i = r.int(0, n - 1); return pt(`In a Java array of size ${n}, what is the time complexity of reading arr[${i}]?`, "O(1)", ["O(n)", "O(log n)", "O(n²)"], "Array indexing jumps straight to the memory address; it never depends on the array's size."); },
    (r) => { const rows = r.int(2, 5), cols = r.int(2, 5); return pt(`How many elements does a 2D array declared as new int[${rows}][${cols}] hold?`, String(rows * cols), [String(rows + cols), String(rows), String(cols)], `${rows} rows × ${cols} columns = ${rows * cols} elements.`); },
  ],
  Medium: [
    (r) => { const n = r.int(4, 9); return pt(`What is the time complexity of inserting an element at the FRONT of a Java ArrayList of size ${n}?`, "O(n)", ["O(1)", "O(log n)", "O(n²)"], "Every existing element must shift one position to the right to make room."); },
    (r) => { const n = r.int(4, 9); return pt(`What is the time complexity of adding an element at the END of an ArrayList (amortised, size ${n})?`, "O(1) amortised", ["O(n)", "O(log n)", "O(n²)"], "Occasional resizing costs O(n), but it happens rarely enough that the average cost per add is O(1)."); },
  ],
  Hard: [
    (_r) => pt("Why is an ArrayList's add(value) sometimes slower than usual?", "Its backing array is full and must be resized (copied) to a bigger one", ["It always resizes on every add", "ArrayLists cannot grow", "It sorts itself"],
      "When capacity runs out, a new (usually double-sized) array is allocated and every element copied over."),
    (_r) => pt("What is the main difference between an int[] array and an ArrayList<Integer> in Java?", "Arrays have a fixed size and hold primitives directly; ArrayLists resize and box values", ["Arrays are always slower", "ArrayLists cannot be 2D", "Arrays cannot hold numbers"],
      "ArrayList trades a little overhead (boxing, resizing) for a flexible, growable size."),
  ],
};

// ── arrays-lesson-3: linear and binary search ──
const searching: Generator = {
  Easy: [
    (r) => {
      const a = sortedDistinct(r, 6, 1, 30), i = r.int(0, 5);
      const res = binarySearchTrace(a, a[i]);
      return { ...pt(`Binary search for ${a[i]} in ${arr(a)}. At which index is it found?`, String(res.index), [String((res.index + 1) % 6), String((res.index + 5) % 6), "Not found"],
        `Binary search narrows in from both ends and lands on index ${res.index} after checking ${res.mids.join(", ")}.`), data: table("Sorted array", a.map((_, i) => `[${i}]`), [a]) };
    },
  ],
  Medium: [
    (r) => {
      const a = sortedDistinct(r, 6, 1, 30);
      const target = r.next() < 0.5 ? r.pick(a) : a[a.length - 1] + r.int(1, 10);
      const res = binarySearchTrace(a, target);
      return pt(`How many comparisons does binary search make to find ${target} in the sorted array ${arr(a)}?`, String(res.steps), [String(res.steps + 1), String(res.steps - 1 || 1), "6"],
        `Binary search halves the range each time; here it takes ${res.steps} comparison(s) before ${res.index === -1 ? "concluding the value is absent" : `landing on index ${res.index}`}.`);
    },
    (r) => { const n = r.pick([100, 1000, 1000000]); return pt(`Binary search on a sorted array of ${n.toLocaleString()} elements takes at most about how many comparisons?`, String(Math.ceil(Math.log2(n))), [String(n), String(Math.ceil(n / 2)), String(n * n)], `⌈log₂(${n})⌉ = ${Math.ceil(Math.log2(n))}.`); },
  ],
  Hard: [
    (_r) => pt("Binary search requires the array to be…", "Sorted", ["Of even length", "Free of duplicates", "Small (under 100 elements)"], "Each step eliminates half the remaining range only because order lets it compare against the middle."),
    (r) => {
      const a = sortedDistinct(r, 8, 1, 10).map((_, i) => i * 2); // 0,2,4,...
      const target = r.pick(a.map((x) => x + 1).filter((x) => x < a[a.length - 1]));
      let lo = 0, hi = a.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (a[mid] < target) lo = mid + 1; else hi = mid; }
      return pt(`In ${arr(a)}, what is the "lower bound" (first index with a[i] >= ${target})?`, String(lo), [String(lo + 1), String(Math.max(0, lo - 1)), "Not found"],
        `Lower bound binary search finds the first index whose value is at least ${target}: index ${lo} (value ${a[lo]}).`);
    },
  ],
};

// ── arrays-lesson-4: two pointers ──
const twoPointers: Generator = {
  Easy: [
    (r) => {
      const a = sortedDistinct(r, 6, 1, 20);
      const [i, j] = [r.int(0, 2), r.int(3, 5)];
      const target = a[i] + a[j];
      const res = twoPointerPairSum(a, target)!;
      return pt(`Using the two-pointer method on the sorted array ${arr(a)}, which indices give a pair summing to ${target}?`, `[${res[0]}, ${res[1]}]`, [`[${i}, ${j}]`, "[0, 1]", "No such pair"],
        `Start at both ends: move the low pointer up when the sum is too small, the high pointer down when too large. It lands on indices ${res[0]} and ${res[1]} (${a[res[0]]} + ${a[res[1]]} = ${target}).`);
    },
    (r) => { const a = [...sortedDistinct(r, 4, 1, 10), ...sortedDistinct(r, 4, 1, 10)].sort((x, y) => x - y); return pt(`Removing duplicates in place from the sorted array ${arr(a)} leaves how many unique elements?`, String(removeDuplicatesSorted(a).length), [String(a.length), String(removeDuplicatesSorted(a).length + 1), String(removeDuplicatesSorted(a).length - 1 || 1)], `The distinct values are ${arr(removeDuplicatesSorted(a))}: ${removeDuplicatesSorted(a).length} of them.`); },
  ],
  Medium: [
    (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 20)), k = r.int(1, 4); return pt(`Rotate ${arr(a)} right by ${k} using the three-reversal trick. What is the result?`, arr(rotateRight(a, k)), [arr(a), arr([...a].reverse()), arr(rotateRight(a, k - 1 || a.length - 1))], `The last ${k} elements move to the front: ${arr(rotateRight(a, k))}.`); },
    (r) => { sortedDistinct(r, 6, -10, 10); return pt(`In the two-pointer pair-sum pattern, why does the array need to be sorted first?`, "So moving a pointer predictably increases or decreases the sum", ["So duplicates can be found faster", "So the array uses less memory", "It doesn't need to be sorted"], "Order lets you know which pointer to move: a too-small sum means move the low pointer up, a too-large sum means move the high pointer down."); },
  ],
  Hard: [
    (r) => { const n = r.int(5, 10); return pt(`What is the time complexity of the two-pointer pair-sum technique on a sorted array of size ${n}?`, "O(n)", ["O(n²)", "O(log n)", "O(n log n)"], "Each pointer moves inward at most n times in total, so the two pointers together do at most O(n) work."); },
    (r) => { const a = Array.from({ length: 6 }, () => r.int(1, 30)), k = r.int(1, 5); const rotated = rotateRight(a, k); return pt(`Which k rotates ${arr(a)} right to give ${arr(rotated)}?`, String(k), [String((k + 1) % a.length), String((k + a.length - 1) % a.length), String(a.length - k)], `Rotating right by ${k} moves the last ${k} elements to the front.`); },
  ],
};

// ── arrays-lesson-5: sorting algorithms ──
const sorting: Generator = {
  Easy: [
    (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 50)); const after = insertionSortPass([a[0], ...a.slice(1)], 1); return pt(`Insertion sort on ${arr(a)}: after inserting the second element into the sorted prefix, what does the array look like (first two positions)?`, arr(after), [arr([a[0], a[1]]), arr([...after].reverse()), arr([Math.min(a[0], a[1]), Math.min(a[0], a[1])])], `[${a[0]}] is already "sorted"; inserting ${a[1]} gives ${arr(after)}.`); },
    (_r) => pt("Which sorting algorithm is a good choice for a nearly-sorted or very small array?", "Insertion sort", ["Merge sort", "Quick sort (always)", "Heap sort"], "Insertion sort does very little work when most elements are already in place."),
    (_r) => pt("Which paradigm does merge sort use?", "Divide and conquer", ["Greedy selection", "Dynamic programming", "Backtracking"], "It splits the array in half, sorts each half, then merges the results."),
    (r) => { const a = Array.from({ length: r.int(4, 6) }, () => r.int(1, 50)); return pt(`What is the time complexity of insertion sort on an array of ${a.length} elements, in the worst case?`, "O(n²)", ["O(n)", "O(n log n)", "O(1)"], "In the worst case (reverse-sorted input), each new element must shift past every earlier one: n passes of up to n shifts."); },
  ],
  Medium: [
    (r) => { const a1 = sortedDistinct(r, 3, 1, 20), a2 = sortedDistinct(r, 3, 21, 40); const merged = mergeTwoSorted(a1, a2); return pt(`Merging the sorted arrays ${arr(a1)} and ${arr(a2)} (merge sort's merge step) gives…`, arr(merged), [arr([...a1, ...a2].sort(() => 0.5 - r.next())), arr([...a2, ...a1]), arr([...merged].reverse())], `Compare the fronts of both arrays and take the smaller each time: ${arr(merged)}.`); },
    (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 30)); const { pivotIndex } = lomutoPartition(a); return pt(`Quick sort's Lomuto partition on ${arr(a)} uses the last element (${a[a.length - 1]}) as pivot. At which index does the pivot end up?`, String(pivotIndex), [String(pivotIndex + 1 === a.length ? pivotIndex - 1 : pivotIndex + 1), "0", String(a.length - 1)], `After partitioning, everything less than the pivot is moved before it; the pivot lands at index ${pivotIndex}.`); },
    (r) => { const a = Array.from({ length: 6 }, () => r.int(1, 30)); const { array } = lomutoPartition(a); return pt(`After one Lomuto partition pass on ${arr(a)} (pivot = last element, ${a[a.length - 1]}), what does the array look like?`, arr(array), [arr(a), arr([...a].sort((x, y) => x - y)), arr([...array].reverse())], `Elements less than the pivot move to the front, the pivot slots in after them, and the rest follow: ${arr(array)}.`); },
    (r) => { const n = r.int(10, 10000); return pt(`Roughly how many comparisons does merge sort make to sort n = ${n} elements?`, `About ${Math.round(n * Math.log2(n)).toLocaleString()} (n log n)`, [`About ${(n * n).toLocaleString()} (n²)`, `About ${n.toLocaleString()} (n)`, "About 1 (constant)"], `Merge sort does O(n log n) work: n × log₂(n) ≈ ${Math.round(n * Math.log2(n)).toLocaleString()}.`); },
  ],
  Hard: [
    (_r) => pt("What is merge sort's worst-case time complexity?", "O(n log n)", ["O(n²)", "O(n)", "O(log n)"], "It always splits the array in half (log n levels) and merges in linear time at each level."),
    (_r) => pt("What is quick sort's worst-case time complexity, and when does it happen?", "O(n²), when the pivot is always the smallest or largest element", ["O(n log n) always", "O(n), when the array is sorted", "O(log n), when the array has duplicates"], "A bad pivot choice (e.g. always picking the last element of an already-sorted array) makes each partition split off only one element."),
    (_r) => pt("Which of these sorts is stable (equal elements keep their original relative order)?", "Merge sort", ["Quick sort (in general)", "Heap sort", "None of these"], "Merge sort's merge step always takes from the left array on ties, preserving order; quick sort and heap sort do not guarantee this."),
    (_r) => pt("Why does Java's Arrays.sort() use quick sort for primitive arrays but merge sort (TimSort) for objects?", "Stability matters for objects (equal keys should keep their order) but not for primitives", ["Quick sort cannot sort objects at all", "Merge sort is always faster", "Primitives cannot be compared"],
      "Sorting objects by one field often needs ties broken by original order, which only a stable sort guarantees."),
    (r) => { const n = r.int(2, 6); return pt(`Merge sort recursively splits an array of size ${2 ** n} in half each time. How many levels of splitting happen before reaching single elements?`, String(n), [String(n + 1), String(2 ** n), String(Math.ceil((2 ** n) / 2))], `${2 ** n} halves ${n} times to reach 1: this is log₂(${2 ** n}) = ${n}.`); },
  ],
};

// ── arrays-lesson-6: prefix sums, sliding window, Kadane ──
const prefixAndKadane: Generator = {
  Easy: [
    (r) => { const a = Array.from({ length: 6 }, () => r.int(1, 15)); const p = prefixSums(a); const [i, j] = [r.int(0, 2), r.int(3, 5)]; return pt(`With prefix sums for ${arr(a)}, the sum of the range [${i}, ${j}] (inclusive) is prefix[${j + 1}] − prefix[${i}]. What is it?`, String(p[j + 1] - p[i]), [String(p[j + 1]), String(p[j] - p[i]), String(a.slice(i, j).reduce((s, x) => s + x, 0))], `prefix[${j + 1}] = ${p[j + 1]}, prefix[${i}] = ${p[i]}; ${p[j + 1]} − ${p[i]} = ${p[j + 1] - p[i]}.`); },
    (r) => { const a = Array.from({ length: 6 }, () => r.int(-10, 10)), k = r.int(2, 4); return pt(`Maximum sum of ${k} consecutive elements in ${arr(a)} (sliding window)?`, String(maxSlidingSum(a, k)), [String(a.reduce((s, x) => s + x, 0)), String(Math.max(...a) * k), String(maxSlidingSum(a, k) - 1)], `Slide a window of size ${k} across the array and track the best sum: ${maxSlidingSum(a, k)}.`); },
  ],
  Medium: [
    (r) => { const a = Array.from({ length: 7 }, () => r.int(-10, 10)); const res = kadane(a); return pt(`Kadane's algorithm on ${arr(a)}: what is the maximum subarray sum?`, String(res.max), [String(Math.max(...a)), String(a.reduce((s, x) => s + x, 0)), String(res.max - 1)], `The best contiguous run is ${arr(a.slice(res.start, res.end + 1))}, summing to ${res.max}.`); },
    (r) => { const a = Array.from({ length: 7 }, () => r.int(-10, 10)); const res = kadane(a); return pt(`Kadane's algorithm on ${arr(a)}: which contiguous subarray gives the maximum sum?`, arr(a.slice(res.start, res.end + 1)), [arr(a.slice(0, 3)), arr(a.slice(a.length - 3)), arr([a[res.start]])], `Tracking "best sum ending here" and resetting whenever it drops below zero finds ${arr(a.slice(res.start, res.end + 1))}.`); },
  ],
  Hard: [
    (r) => { r.int(5, 10); return pt(`A naive approach answers each range-sum query in O(n). Using prefix sums, each query instead takes…`, "O(1)", ["O(n)", "O(log n)", "O(n²)"], "Once the prefix array is built (one O(n) pass), every range sum is just one subtraction."); },
    (_r) => pt("Why does Kadane's algorithm reset the running sum to 0 when it goes negative?", "A negative running total can only drag down any sum that follows it, so it's better to start fresh", ["Negative numbers are not allowed in the array", "It keeps the array sorted", "It speeds up memory allocation"], "Carrying a negative prefix forward would only ever hurt the next subarray's sum."),
  ],
};

export const arraysGenerators: Record<string, Generator> = {
  "two-sum-lesson": twoSum,
  "arrays-lesson-2": arraysMemory,
  "arrays-lesson-3": searching,
  "arrays-lesson-4": twoPointers,
  "arrays-lesson-5": sorting,
  "arrays-lesson-6": prefixAndKadane,
};

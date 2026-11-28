// Practice for Hashing, Trees, Heaps and Graphs. Every traced result is computed by calling the
// real algorithm in dsa-algos.ts on the question's own random input.
import type { DataSpec, Generator, RawQ, Rng } from "./core";
import {
  bfsOrder, buildBST, dfsOrder, diameter, dijkstra, firstNonRepeating, type Graph,
  heapSort, inorder, kahnTopoOrder, kruskalMST, kthLargest, levelOrder, longestConsecutive,
  mergeKSorted, numIslands, postorder, preorder, subarraysSumToK, topKFrequent, treeHeight,
} from "./dsa-algos";

const pt = (q: string, correct: string, wrong: string[], e: string, extra: Partial<RawQ> = {}): RawQ => ({ q, correct, wrong, explanation: e, ...extra });
const arr = (xs: number[]) => `[${xs.join(", ")}]`;
const table = (title: string, headers: string[], rows: (string | number)[][]): DataSpec => ({ kind: "table", title, headers, rows });
const distinct = (r: Rng, n: number, lo: number, hi: number) => { const s = new Set<number>(); while (s.size < n) s.add(r.int(lo, hi)); return [...s]; };

// ── how-hashmap-works ──
const hashMapWorks: Generator = {
  Easy: [
    (r) => { const k = r.int(10, 99), cap = r.pick([8, 16, 32]); return pt(`A HashMap with ${cap} buckets stores a key whose hash code is ${k}. Which bucket index does it land in (hash mod capacity)?`, String(k % cap), [String(k % cap === 0 ? 1 : 0), String((k + 1) % cap), String(Math.floor(k / cap))], `${k} mod ${cap} = ${k % cap}: that remainder picks the bucket.`); },
    (_r) => pt("What is the average-case time complexity of HashMap get() and put()?", "O(1)", ["O(n)", "O(log n)", "O(n²)"], "A good hash function spreads keys evenly, so each bucket holds only a handful of entries on average."),
  ],
  Medium: [
    (_r) => pt("A hash collision happens when…", "Two different keys hash to the same bucket", ["A key is inserted twice with the same value", "The map runs out of memory", "A key's hash code is negative"], "Java's HashMap handles this by chaining entries in the same bucket (as a list or, if long enough, a small tree)."),
    (r) => { const n = r.int(8, 16), load = r.pick([0.5, 0.75]); return pt(`A HashMap has ${n} buckets and a load factor threshold of ${load}. At how many entries does it trigger a resize?`, String(Math.ceil(n * load)), [String(n), String(Math.floor(n / 2)), String(n * 2)], `It resizes once size exceeds capacity × load factor: ${n} × ${load} = ${n * load}, rounding up to ${Math.ceil(n * load)}.`); },
  ],
  Hard: [
    (_r) => pt("Why must two equal objects (by equals()) also have equal hashCode() values?", "Otherwise a HashMap would look in the wrong bucket and fail to find an entry that's actually there", ["Java requires it only for String keys", "It's only a performance suggestion, never a correctness issue", "hashCode() is unrelated to equals()"], "get() uses hashCode() to pick a bucket and then equals() to find the exact key within it; mismatched contracts break lookups."),
    (_r) => pt("TreeMap differs from HashMap mainly because TreeMap…", "Keeps keys sorted, with O(log n) operations instead of O(1)", ["Is always faster", "Cannot store duplicate values", "Uses no hashing at all, but is still O(1)"], "TreeMap is backed by a red-black tree, trading O(1) average speed for sorted iteration order."),
  ],
};

// ── hashing-patterns ──
const hashingPatterns: Generator = {
  Easy: [
    (r) => { const s = r.pick(["leetcode", "loveleetcode", "aabbcc", "swiss", "statistics"]); const ans = firstNonRepeating(s); return pt(`What is the first non-repeating character in "${s}"?`, ans ?? "None — every character repeats", [s[0] === ans ? s[1] ?? "x" : s[0], "None — every character repeats", s[s.length - 1]].filter((x) => x !== (ans ?? "None — every character repeats")).slice(0, 3), `Counting each character's frequency, the first one with count 1 is ${ans ? `'${ans}'` : "none — they all repeat"}.`); },
  ],
  Medium: [
    (r) => { const nums = [...distinct(r, 4, 1, 20), ...distinct(r, 2, 1, 20)]; const ans = longestConsecutive(nums); return pt(`What is the length of the longest run of consecutive integers in ${arr(nums)} (order doesn't matter)?`, String(ans), [String(ans + 1), String(Math.max(1, ans - 1)), String(nums.length)], `Put the numbers in a hash set, then grow a run from every number that has no predecessor in the set: the longest run has length ${ans}.`); },
    (_r) => pt("Why does the longest-consecutive-sequence algorithm only start counting from a number n when (n − 1) is NOT in the set?", "So each consecutive run is counted exactly once, from its true starting point", ["Because smaller numbers cannot start a run", "To save memory", "It doesn't matter where you start counting"], "Starting a count from the middle of a run would recount the same run from every one of its members, wasting time."),
  ],
  Hard: [
    (r) => { const nums = Array.from({ length: 6 }, () => r.int(-5, 10)); const k = r.pick([nums[0] + nums[1], 7]); const ans = subarraysSumToK(nums, k); return pt(`Using prefix sums and a hash map, how many subarrays of ${arr(nums)} sum to exactly ${k}?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), "0"], `Tracking how many times each prefix sum has occurred lets you count, for each position, how many earlier prefixes are exactly k less: ${ans} subarray(s) in total.`); },
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of counting subarrays that sum to k, in an array of size ${n}, using a running prefix sum and a hash map?`, "O(n)", ["O(n²)", "O(n log n)", "O(1)"], "A single pass updates a running sum and looks up (and updates) the hash map in O(1) per element."); },
  ],
};

// ── prefix-sum-with-hashmap ──
const prefixSumHashMap: Generator = {
  Easy: [
    (r) => { const nums = Array.from({ length: 5 }, () => r.int(1, 10)); const k = nums[0] + nums[1]; const ans = subarraysSumToK(nums, k); return pt(`How many subarrays of ${arr(nums)} sum to ${k}?`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), "0"], `At least ${arr(nums.slice(0, 2))} sums to ${k}; a full prefix-sum scan finds ${ans} such subarray(s) in total.`); },
  ],
  Medium: [
    () => { const k = 3; return pt(`Trace: {1, 2, 3}, k = ${k}. Prefix sums are 0, 1, 3, 6. How many PAIRS of prefix sums differ by exactly ${k}?`, "2", ["1", "3", "0"], "Pairs (0,3) and (3,6) each differ by 3, matching subarrays [1,2] and [3]."); },
    (_r) => pt("Why does the hash map start with {0: 1} before scanning begins?", "So a subarray starting at index 0 (whose prefix sum alone equals k) is correctly counted", ["It's an arbitrary convention with no effect", "To avoid counting the empty subarray", "Because prefix sums always start at 1"], "Without that entry, a subarray from the very start of the array that happens to sum to k would be missed."),
  ],
  Hard: [
    (_r) => pt("Why doesn't a simple sliding window work for 'subarray sum equals k' when the array can contain negative numbers?", "Shrinking the window when the sum is too big doesn't work, since adding a negative number can also shrink the sum", ["Sliding windows never work on arrays", "Hash maps are faster regardless", "k must always be positive"], "Sliding window relies on the sum changing monotonically as the window grows or shrinks, which negative numbers break."),
    (r) => { const n = r.int(10, 10000); return pt(`What is the space complexity of the prefix-sum + hash-map approach for an array of size ${n}?`, "O(n)", ["O(1)", "O(n²)", "O(log n)"], "In the worst case, every prefix sum is distinct, so the hash map can grow to hold n entries."); },
  ],
};

// ── binary-tree-traversals ──
const treeTraversals: Generator = {
  Easy: [
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); return pt(`Values ${arr(vals)} are inserted into a BST in that order. What is its in-order traversal?`, arr(inorder(t)), [arr(vals), arr(preorder(t)), arr([...inorder(t)].reverse())], `In-order (left, root, right) always visits a BST's values in sorted order: ${arr(inorder(t))}.`); },
  ],
  Medium: [
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); return pt(`Values ${arr(vals)} are inserted into a BST in that order. What is its pre-order traversal (root, left, right)?`, arr(preorder(t)), [arr(inorder(t)), arr(postorder(t)), arr(vals)], `Pre-order visits the root first, so it starts with the first inserted value, ${vals[0]}: ${arr(preorder(t))}.`); },
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); return pt(`Values ${arr(vals)} are inserted into a BST in that order. What is its post-order traversal (left, right, root)?`, arr(postorder(t)), [arr(preorder(t)), arr(inorder(t)), arr([...postorder(t)].reverse())], `Post-order visits the root last, so it ends with the first inserted value, ${vals[0]}: ${arr(postorder(t))}.`); },
  ],
  Hard: [
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); return pt(`Values ${arr(vals)} are inserted into a BST in that order. What is its height (number of levels)?`, String(treeHeight(t)), [String(treeHeight(t) + 1), String(Math.max(1, treeHeight(t) - 1)), String(vals.length)], `Counting the longest root-to-leaf path gives a height of ${treeHeight(t)}.`); },
    (_r) => pt("Given only a tree's in-order traversal, can you always rebuild the exact tree?", "No — you also need pre-order or post-order to pin down the structure", ["Yes, in-order alone is always enough", "Only for BSTs with unique sorted values", "Only for trees with 1 node"], "In-order alone just gives sorted values; many different tree shapes can share the same in-order traversal."),
  ],
};

// ── level-order-traversal ──
const levelOrderTraversal: Generator = {
  Easy: [
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); return pt(`Values ${arr(vals)} are inserted into a BST in that order. What is its level-order (BFS) traversal, one level at a time?`, levelOrder(t).map((lvl) => arr(lvl)).join(" | "), [arr(inorder(t)), arr(preorder(t)), levelOrder(t).slice().reverse().map((lvl) => arr(lvl)).join(" | ")], `Visiting level by level, top to bottom: ${levelOrder(t).map((lvl) => arr(lvl)).join(" | ")}.`); },
  ],
  Medium: [
    (r) => { const vals = distinct(r, 7, 1, 99); const t = buildBST(vals); const levels = levelOrder(t); return pt(`Values ${arr(vals)} are inserted into a BST in that order. How many nodes are on the LAST level?`, String(levels[levels.length - 1].length), [String(levels[0].length), String(vals.length), String(levels.length)], `The deepest level of this tree holds ${arr(levels[levels.length - 1])}: ${levels[levels.length - 1].length} node(s).`); },
    (_r) => pt("Which data structure does a standard level-order (BFS) traversal use?", "A queue", ["A stack", "A min-heap", "A hash map"], "Nodes are processed in the order they were discovered (first level first), which is exactly FIFO queue behaviour."),
  ],
  Hard: [
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of a level-order traversal of a tree with ${n} nodes?`, "O(n)", ["O(n²)", "O(log n)", "O(n log n)"], "Every node is enqueued and dequeued exactly once."); },
    (_r) => pt("Printing a tree 'zigzag' (left-to-right, then right-to-left, alternating levels) is usually done by…", "Reversing the order of alternate levels after a normal level-order traversal", ["Using a stack instead of a queue for every level", "It's impossible with BFS", "Sorting each level by value"], "The BFS structure stays the same; only the OUTPUT order for alternating levels is reversed."),
  ],
};

// ── binary-search-trees ──
const bstGenerator: Generator = {
  Easy: [
    (r) => { const vals = distinct(r, 6, 1, 50); const t = buildBST(vals); const target = r.next() < 0.5 ? r.pick(vals) : r.pick([0, 51, 52]); const found = inorder(t).includes(target); return pt(`BST built from ${arr(vals)} (inserted in that order). Does it contain ${target}?`, found ? "Yes" : "No", [found ? "No" : "Yes", "Only on the left side", "Cannot tell without searching every node"], `Starting at the root, go left when the target is smaller and right when it's larger: this ${found ? "finds" : "fails to find"} ${target}.`); },
  ],
  Medium: [
    (r) => { const vals = distinct(r, 6, 1, 50); return pt(`${arr(vals)} are inserted into an empty BST in that order. What is the root's value?`, String(vals[0]), [String(vals[1]), String(Math.max(...vals)), String(Math.min(...vals))], `The very FIRST value inserted into an empty BST always becomes the root: ${vals[0]}.`); },
    (_r) => pt("A BST search for a value not in the tree takes how long, on a balanced tree of n nodes?", "O(log n)", ["O(n)", "O(1)", "O(n log n)"], "A balanced BST halves the remaining candidates at each step, just like binary search on a sorted array."),
  ],
  Hard: [
    (r) => { const sorted = distinct(r, 7, 1, 50).sort((a, b) => a - b); return pt(`If the values ${arr(sorted)} are inserted into a BST in SORTED order, what shape does the tree take, and why is that bad?`, "A straight line (like a linked list), giving O(n) search instead of O(log n)", ["A perfectly balanced tree", "A tree with no root", "The values are rejected as duplicates"], "Each new value is always bigger than every existing one, so every node only ever gets a right child — self-balancing trees (AVL, red-black) exist to prevent this."); },
    (_r) => pt("Validating that a tree is a correct BST requires checking each node against…", "A valid (min, max) range passed down from its ancestors, not just its immediate parent", ["Only its immediate parent's value", "Only its own two children", "Nothing; any binary tree is a valid BST"], "A node deep in the left subtree must be less than every ancestor it's under, not just its direct parent — a local-only check misses this."),
  ],
};

// ── classic-tree-problems ──
const classicTreeProblems: Generator = {
  Easy: [
    (r) => { const vals = distinct(r, 7, 1, 60); const t = buildBST(vals); const d = diameter(t); return pt(`${arr(vals)} are inserted into a BST in that order. What is the diameter (longest path between any two nodes, counted in edges)?`, String(d), [String(d + 1), String(d + 2), String(d >= 2 ? d - 1 : d + 3)], `Tracing every node's left-height + right-height and keeping the best gives a diameter of ${d}.`); },
  ],
  Medium: [
    (_r) => pt("The diameter of a binary tree is computed by, at every node…", "Adding its left subtree's height to its right subtree's height, and keeping the largest total seen", ["Counting only the root's two subtree heights", "Always equal to the tree's height", "Counting the number of leaves"], "The longest path doesn't have to pass through the root — it could be entirely within one subtree, so every node must be checked."),
    (_r) => pt("What is the time complexity of computing a binary tree's diameter, for n nodes?", "O(n)", ["O(n²)", "O(n log n)", "O(log n)"], "A single post-order pass computes each node's height while also updating the best diameter seen so far."),
    (r) => { const vals = distinct(r, 6, 1, 50); const t = buildBST(vals); return pt(`${arr(vals)} are inserted into a BST in that order. What is its height?`, String(treeHeight(t)), [String(treeHeight(t) + 1), String(Math.max(1, treeHeight(t) - 1)), String(vals.length)], `Counting the longest root-to-leaf path (in nodes) gives a height of ${treeHeight(t)}.`); },
  ],
  Hard: [
    (_r) => pt("Finding the Lowest Common Ancestor (LCA) of two nodes in a general binary tree (not a BST) works by…", "Recursing into both subtrees; if a node finds one target in each subtree, that node is the LCA", ["Always returning the root", "Comparing values like in a BST", "Sorting the tree first"], "Without the BST ordering property, you can't just compare values — you need to search both subtrees and see where the two searches first 'meet'."),
    (_r) => pt("In a BST specifically, how can you find the LCA of two nodes faster than the general tree algorithm?", "Walk down from the root: go left or right based on comparing both values to the current node, until they'd diverge", ["It's the same speed; BSTs give no advantage for LCA", "Always the root", "Use a hash map of all ancestors"], "BST ordering lets you decide which way to go in O(1) per step, without exploring both subtrees."),
    (r) => {
      const vals = distinct(r, 7, 1, 80); const t = buildBST(vals);
      const [a, b] = [vals[0], vals[r.int(1, vals.length - 1)]]; const lo = Math.min(a, b), hi = Math.max(a, b);
      let node = t, ans = node!.val;
      while (node) { if (a < node.val && b < node.val) node = node.left; else if (a > node.val && b > node.val) node = node.right; else { ans = node.val; break; } }
      const candidates = [vals[0], lo, hi, a, b, ans + 1, Math.max(1, ans - 1)].map(String).filter((x) => x !== String(ans));
      const wrong = [...new Set(candidates)].slice(0, 3);
      return pt(`BST from ${arr(vals)} (inserted in that order). What is the LCA of ${a} and ${b}?`, String(ans), wrong, `Walking down from the root ${vals[0]}, you branch the same way for both values until they'd split apart — that node is ${ans}.`);
    },
  ],
};

// ── heap-basics ──
const heapBasics: Generator = {
  Easy: [
    (_r) => pt("In an array-based binary heap, the children of the node at index i are at…", "2i + 1 and 2i + 2", ["i + 1 and i + 2", "2i and 2i + 1", "i / 2 and i × 2"], "This formula is what lets a heap live in a plain array with no pointers at all."),
    (_r) => pt("In a min-heap, which element is always at the root?", "The smallest element in the heap", ["The largest element", "The most recently added element", "A random element"], "A max-heap instead keeps the largest element at the root."),
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: r.int(5, 8) }, () => r.int(1, 99)); const sorted = heapSort(vals); return pt(`Building a min-heap from ${arr(vals)} and popping every element gives them in which order?`, arr(sorted), [arr(vals), arr([...sorted].reverse()), arr([...vals].sort(() => 0.5 - r.next()))], `Repeatedly removing the min-heap's root yields the values in increasing order: ${arr(sorted)}.`); },
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of a single sift-up (after inserting one element into a heap of size ${n})?`, "O(log n)", ["O(n)", "O(1)", "O(n log n)"], "A new element can bubble up at most the height of the heap, which is about log₂n."); },
  ],
  Hard: [
    (r) => { const n = r.int(10, 1000); return pt(`What is the time complexity of building a heap from ${n} unsorted elements all at once (heapify), compared with inserting them one at a time?`, "O(n) for heapify, versus O(n log n) for one-at-a-time insertion", ["Both are O(n log n)", "Both are O(n)", "Heapify is slower, at O(n log n)"], "Bottom-up heapify does less total work than n separate sift-ups, because most nodes are near the bottom and only sift a short distance."); },
    (_r) => pt("Why is a heap stored as an array instead of as linked nodes with pointers?", "Parent/child positions are computed by simple arithmetic, avoiding pointer overhead entirely", ["Arrays are required by definition", "Linked heaps are impossible to build", "It makes the heap sorted"], "The 2i+1 / 2i+2 formula means no node needs to store explicit child references."),
  ],
};

// ── priority-queue-top-k ──
const priorityQueueTopK: Generator = {
  Easy: [
    (r) => { const nums = Array.from({ length: r.int(6, 9) }, () => r.int(1, 99)); const k = r.int(2, 4); const ans = kthLargest(nums, k); return pt(`What is the ${k}${k === 2 ? "nd" : k === 3 ? "rd" : "th"} largest element in ${arr(nums)}?`, String(ans), [...new Set([...nums].sort((a, b) => b - a).filter((x) => x !== ans))].slice(0, 3).map(String), `Sorting (or using a size-${k} min-heap) gives, in decreasing order: ${[...nums].sort((a, b) => b - a).join(", ")} — the ${k}${k === 2 ? "nd" : k === 3 ? "rd" : "th"} is ${ans}.`); },
  ],
  Medium: [
    (_r) => pt("Finding the Kth largest element with a min-heap of size k works by…", "Keeping only the k largest seen so far; the heap's root is always the Kth largest", ["Keeping all elements in a max-heap", "Sorting the whole array first, always", "Using a stack instead"], "Whenever a new element beats the heap's smallest kept element, it replaces it — the root always ends up being the Kth largest."),
    (r) => { const n = r.int(100, 10000), k = r.pick([5, 10]); return pt(`What is the time complexity of finding the ${k}th largest of n = ${n} elements using a size-${k} min-heap?`, `O(n log ${k})`, [`O(n log n)`, "O(n)", `O(${k} log n)`], `Each of the n elements does at most one O(log ${k}) heap operation.`); },
  ],
  Hard: [
    (r) => { const nums = Array.from({ length: 8 }, () => r.pick([1, 2, 3, 4, 5])); const k = r.int(1, 3); const ans = topKFrequent(nums, k); return pt(`What are the ${k} most frequent values in ${arr(nums)}?`, arr(ans), [arr([...ans].reverse()), arr(nums.slice(0, k)), arr([...new Set(nums)].slice(0, k))], `Counting occurrences and keeping the top ${k} by frequency (using a heap keyed on count) gives ${arr(ans)}.`); },
    (_r) => pt("A common bug in top-K problems is…", "Using a max-heap of the whole dataset when a size-limited min-heap would be far more memory-efficient", ["Using any heap at all", "Sorting the array", "Counting frequencies"], "A full max-heap still works, but costs O(n) extra space and doesn't prune early; a bounded min-heap only ever holds k elements."),
  ],
};

// ── merge-k-sorted-and-heap-sort ──
const mergeKHeapSort: Generator = {
  Easy: [
    (r) => { const lists = Array.from({ length: 3 }, () => distinct(r, 3, 1, 30).sort((a, b) => a - b)); const merged = mergeKSorted(lists); const wrongPartial = mergeKSorted([lists[0], lists[1]]).concat(lists[2]); return pt(`Merging the sorted lists ${lists.map(arr).join(", ")} gives…`, arr(merged), [arr(lists.flat()), arr([...merged].reverse()), arr(wrongPartial)], `Combine all values and sort once (or repeatedly take the smallest front using a heap): ${arr(merged)}.`); },
  ],
  Medium: [
    (r) => { const k = r.int(3, 8), len = r.int(5, 20); return pt(`Merging ${k} sorted lists of about ${len} elements each, using a min-heap of size ${k}, costs about…`, `O(N log ${k}), where N = ${k} × ${len} total elements`, [`O(N × ${k})`, "O(N)", `O(${k}²)`], `The heap always holds one element per list (size ${k}); each of the N elements does one O(log ${k}) heap operation.`); },
    (r) => { const vals = Array.from({ length: r.int(6, 9) }, () => r.int(1, 50)); const sorted = heapSort(vals); return pt(`Heap-sorting ${arr(vals)} (build a max-heap, repeatedly swap the root to the end and shrink) gives…`, arr(sorted), [arr(vals), arr([...sorted].reverse()), arr(vals.slice().sort(() => 0.5 - r.next()))], `The classic heap-sort result is ascending order: ${arr(sorted)}.`); },
  ],
  Hard: [
    (_r) => pt("What is heap sort's time complexity, in the best, average and worst case?", "O(n log n) in all three cases", ["O(n) best, O(n log n) worst", "O(n log n) average, O(n²) worst", "O(n²) in all three cases"], "Unlike quick sort, heap sort has no bad-pivot scenario — every case costs O(n log n)."),
    (_r) => pt("Does heap sort need extra memory beyond the input array?", "No — it can sort in place, O(1) extra space", ["Yes, O(n) extra space, like merge sort", "Yes, O(n log n) extra space", "Only for arrays larger than 1000 elements"], "The heap is built directly inside the same array that holds the data, unlike merge sort which needs a separate buffer."),
  ],
};

// ── graph-representation ──
const graphRepresentation: Generator = {
  Easy: [
    (_r) => pt("An adjacency LIST represents a graph as…", "Each node mapped to a list of its neighbours", ["A grid where cell (i, j) marks whether an edge exists", "A single list of all nodes", "A sorted array of edges only"], "An adjacency matrix is the grid-based alternative."),
    (r) => { const v = r.int(5, 10), e = r.int(v - 1, v + 4); return pt(`A graph has ${v} vertices and ${e} edges. How much space does its adjacency LIST use?`, `O(V + E) = O(${v + e})`, [`O(V²) = O(${v * v})`, `O(E²)`, "O(1)"], `Each vertex has one list entry, and each edge appears in one or two lists: total O(V + E).`); },
  ],
  Medium: [
    (r) => { const v = r.int(5, 12); return pt(`A graph has ${v} vertices. How much space does its adjacency MATRIX use, regardless of how many edges exist?`, `O(V²) = O(${v * v})`, [`O(V) = O(${v})`, "O(E)", `O(V + E)`], `A matrix always allocates a ${v} × ${v} grid, whether the graph is dense or sparse.`); },
    (_r) => pt("For a SPARSE graph (few edges relative to vertices), which representation is more memory-efficient?", "Adjacency list", ["Adjacency matrix", "Both use the same memory", "Neither can represent sparse graphs"], "A matrix wastes space on all the non-edges; a list only stores edges that actually exist."),
  ],
  Hard: [
    (_r) => pt("Checking whether an edge (u, v) exists is faster with which representation?", "Adjacency matrix: O(1) lookup", ["Adjacency list: O(1) lookup always", "Adjacency list: O(V) in the worst case to scan u's neighbours", "Neither supports this check"], "A matrix gives instant O(1) lookup; a list may need to scan through u's neighbour list, costing up to O(V) in the worst case — though both are listed, the key trade-off is matrix O(1) vs list O(degree)."),
    (_r) => pt("Treating a 2D grid (like a maze) as a graph, each cell is typically connected to…", "Its up/down/left/right neighbours (sometimes also diagonals)", ["Every other cell in the grid", "Only cell (0, 0)", "No other cells; grids aren't graphs"], "This is what makes flood-fill, island-counting and grid BFS/DFS problems really graph problems in disguise."),
  ],
};

// ── bfs-and-dfs ──
const bfsDfs: Generator = {
  Easy: [
    (r) => { const n = r.int(5, 7); const edges: [number, number][] = []; for (let i = 1; i < n; i++) edges.push([r.int(0, i - 1), i]); const g: Graph = new Map(); for (const [u, v] of edges) { if (!g.has(u)) g.set(u, []); if (!g.has(v)) g.set(v, []); g.get(u)!.push(v); g.get(v)!.push(u); } const order = bfsOrder(g, 0); return pt(`A graph has edges ${edges.map(([u, v]) => `${u}-${v}`).join(", ")}. What is its BFS order starting from node 0 (visiting neighbours in increasing order)?`, arr(order), [arr(dfsOrder(g, 0)), arr([...order].reverse()), arr(order.slice().sort((a, b) => b - a))], `BFS visits level by level using a queue: ${arr(order)}.`); },
  ],
  Medium: [
    (r) => { const n = r.int(5, 7); const edges: [number, number][] = []; for (let i = 1; i < n; i++) edges.push([r.int(0, i - 1), i]); const g: Graph = new Map(); for (const [u, v] of edges) { if (!g.has(u)) g.set(u, []); if (!g.has(v)) g.set(v, []); g.get(u)!.push(v); g.get(v)!.push(u); } const order = dfsOrder(g, 0); return pt(`Same graph (edges ${edges.map(([u, v]) => `${u}-${v}`).join(", ")}). What is its DFS order starting from node 0 (visiting neighbours in increasing order, recursively)?`, arr(order), [arr(bfsOrder(g, 0)), arr([...order].reverse()), arr(order.slice().sort((a, b) => b - a))], `DFS plunges as deep as possible before backtracking: ${arr(order)}.`); },
    (_r) => pt("Which data structure does BFS use, and which does DFS typically use (recursive or explicit)?", "BFS: a queue. DFS: a stack (or the call stack via recursion)", ["BFS: a stack. DFS: a queue", "Both use queues", "Both use heaps"], "A queue explores level by level (BFS); a stack plunges down one path at a time (DFS)."),
  ],
  Hard: [
    (r) => { const rows = r.int(3, 5), cols = r.int(3, 5); const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (r.next() < 0.6 ? 1 : 0))); const ans = numIslands(grid); return pt(`Counting islands (connected 1-cells, up/down/left/right) in this ${rows}×${cols} grid: ${grid.map((row) => row.join("")).join(" / ")}`, String(ans), [String(ans + 1), String(Math.max(0, ans - 1)), String(grid.flat().filter((x) => x === 1).length)], `Flood-filling (DFS or BFS) from every unvisited 1-cell and counting how many flood-fills it takes gives ${ans} island(s).`, { data: table("Grid (1 = land, 0 = water)", grid[0].map((_, c) => `col ${c}`), grid) }); },
    (r) => { const n = r.int(10, 10000); return pt(`What is the time complexity of BFS or DFS on a graph with V = ${n} vertices and E edges, using an adjacency list?`, "O(V + E)", ["O(V²)", "O(V × E)", "O(E²)"], "Every vertex is visited once and every edge is examined once (from each of its endpoints)."); },
  ],
};

// ── topological-sort ──
const topoSort: Generator = {
  Easy: [
    (_r) => pt("A topological order of a directed graph only exists if the graph…", "Has no cycles (it's a DAG)", ["Is fully connected", "Has exactly one source node", "Has weighted edges"], "A cycle would force some task to come 'before' itself, which is impossible to satisfy."),
    (r) => { const n = r.int(4, 8); const target = r.int(1, n - 1); const indeg = Array.from({ length: n }, (_, i) => (i === target ? r.int(1, 3) : r.int(0, 2))); return pt(`In Kahn's algorithm, task ${target} currently has in-degree ${indeg[target]}. When does it become eligible to run (enter the queue)?`, "Once all of its prerequisite tasks have been removed, dropping its in-degree to 0", ["As soon as the algorithm starts, regardless of in-degree", "Only after every other task has run", "Never, if its in-degree started above 0"], "Each prerequisite's removal decrements the in-degree of the tasks depending on it; hitting 0 means nothing is left to wait for."); },
    (r) => { const n = r.int(5, 9); return pt(`A directed graph on ${n} nodes has no node with in-degree 0 at all. What does this tell you?`, "The graph contains a cycle, so no topological order exists", ["It has exactly one valid order", "It is already topologically sorted", "It must be disconnected"], "Kahn's algorithm cannot even start without a zero-in-degree node to remove — a DAG always has at least one."); },
  ],
  Medium: [
    (r) => {
      // A random permutation decides the "hidden" true order; edges only go forward along it,
      // so the graph is guaranteed acyclic, but Kahn's tie-break (smallest label first) still
      // has to do real work since node LABELS don't just match the permutation's positions.
      const n = r.int(4, 6);
      const perm = r.shuffle(Array.from({ length: n }, (_, i) => i));
      const edges: [number, number][] = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r.next() < 0.5) edges.push([perm[i], perm[j]]);
      const order = kahnTopoOrder(n, edges)!; // acyclic by construction
      const rotated = [...order.slice(1), order[0]];
      const swapped = order.length > 1 ? [order[1], order[0], ...order.slice(2)] : order;
      return pt(`A DAG on ${n} nodes has edges ${edges.map(([u, v]) => `${u}→${v}`).join(", ") || "(none)"}. Using Kahn's algorithm (always picking the smallest available zero-in-degree node), what order results?`,
        arr(order), [arr(rotated), arr(swapped), arr([...order].reverse())],
        `Repeatedly removing a zero-in-degree node (smallest label first among those available) gives ${arr(order)}.`);
    },
  ],
  Hard: [
    () => pt("Edges 0→1, 1→2, 2→0 form what kind of structure, and what does Kahn's algorithm return?", "A cycle; Kahn's algorithm returns null (no valid topological order)", ["A valid chain; it returns [0, 1, 2]", "A tree; it returns [2, 1, 0]", "A disconnected graph"], "Every node has in-degree 1 at the start, so Kahn's algorithm's queue starts empty and can never process all 3 nodes — confirming a cycle."),
    (r) => { const n = r.int(10, 10000); return pt(`What is the time complexity of Kahn's algorithm (BFS on in-degrees) for a DAG with V = ${n} vertices and E edges?`, "O(V + E)", ["O(V²)", "O(V log V)", "O(E²)"], "Each vertex is enqueued once and each edge is examined once when decrementing in-degrees."); },
  ],
};

// ── dijkstra-shortest-path ──
const dijkstraGen: Generator = {
  Easy: [
    (_r) => pt("Dijkstra's algorithm requires edge weights to be…", "Non-negative", ["All equal to 1", "Negative", "Irrelevant; it ignores weights"], "A negative edge can let a 'finalised' shortest distance later be beaten, which breaks Dijkstra's greedy assumption."),
    (r) => { const w = -r.int(1, 10); return pt(`Can Dijkstra's algorithm be used safely on a graph with an edge weighted ${w}?`, "No — Dijkstra assumes non-negative weights", ["Yes, it works with any weights", "Yes, but only if it's the only negative edge", "Only if the graph has no cycles"], `A negative weight (like ${w}) can make an already-finalised shortest distance wrong later on; use Bellman-Ford instead for graphs with negative edges.`); },
    (r) => { const src = r.int(0, 4); return pt(`Dijkstra's algorithm starts from source node ${src} with distance 0. What is every other node's distance initialised to, before any edges are relaxed?`, "An unbounded value (∞), meaning 'not yet reached'", ["0", "1", "The number of nodes"], "Every node starts 'unreachable' until an edge is found that improves (relaxes) its distance."); },
  ],
  Medium: [
    () => { const edges: [number, number, number][] = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]]; const dist = dijkstra(5, edges, 0); return pt(`Graph edges (undirected, weighted): ${edges.map(([u, v, w]) => `${u}-${v} (${w})`).join(", ")}. What is the shortest distance from node 0 to node 4?`, String(dist[4]), [String(dist[4] + 1), String(dist[4] - 1), String(dist[3])], `The shortest path is 0 → 2 → 1 → 3 → 4, costing 1 + 2 + 1 + 3 = ${dist[4]}.`, { data: table("Edges (u, v, weight)", ["u", "v", "weight"], edges) }); },
  ],
  Hard: [
    (r) => { const n = r.int(10, 10000); return pt(`What is the time complexity of Dijkstra's algorithm on a graph with V = ${n} vertices and E edges, using a min-heap (priority queue)?`, "O((V + E) log V)", ["O(V²)", "O(V + E)", "O(E²)"], "Each vertex is extracted from the heap once (O(log V)) and each edge can trigger one heap update (O(log V))."); },
    (_r) => pt("When should you use BFS instead of Dijkstra for shortest paths?", "When every edge has the same weight (an unweighted graph)", ["When edges have different positive weights", "When the graph has negative edges", "Never; Dijkstra always replaces BFS"], "BFS is simpler and faster (O(V + E)) and gives the same correct answer as Dijkstra whenever all weights are equal."),
  ],
};

// ── union-find-and-mst ──
const unionFindMst: Generator = {
  Easy: [
    (_r) => pt("Union-Find (disjoint set) answers which question efficiently?", "Are these two elements in the same connected group?", ["What is the shortest path between two elements?", "What is the sum of all elements?", "Is this array sorted?"], "find() tells you a group's representative; union() merges two groups — both nearly O(1) with path compression."),
    (r) => { const n = r.int(5, 10); return pt(`A Union-Find structure starts with ${n} elements, each in its own group. How many groups are there before any union() call?`, String(n), [String(n - 1), "1", String(n + 1)], `Every element begins as its own group, so there are exactly ${n} groups at the start.`); },
    (r) => { const n = r.int(6, 12), unions = r.int(1, n - 2); return pt(`Starting from ${n} separate elements, ${unions} successful union() calls (each merging two previously different groups) are made. How many groups remain?`, String(n - unions), [String(n), String(unions), String(n + unions)], `Each successful union reduces the group count by one: ${n} − ${unions} = ${n - unions}.`); },
  ],
  Medium: [
    () => { const edges: [number, number, number][] = [[0, 1, 1], [1, 2, 2], [2, 3, 3], [0, 3, 10]]; const total = kruskalMST(4, edges); return pt(`Weighted edges ${edges.map(([u, v, w]) => `${u}-${v} (${w})`).join(", ")}. What is the total weight of the minimum spanning tree?`, String(total), [String(total + edges[3][2]), String(edges.reduce((s, e) => s + e[2], 0)), String(total - 1)], `Kruskal's algorithm sorts edges by weight and adds each one unless it would form a cycle: it skips the costly 0-3 edge (10), keeping a total of ${total}.`, { data: table("Edges (u, v, weight)", ["u", "v", "weight"], edges) }); },
  ],
  Hard: [
    (_r) => pt("Kruskal's algorithm builds a minimum spanning tree by…", "Sorting all edges by weight and adding each one that doesn't create a cycle, using Union-Find to check", ["Always starting from vertex 0 and growing outward", "Removing the most expensive edges one at a time", "Running BFS from every vertex"], "Union-Find answers 'would this edge connect two already-connected vertices?' in near-O(1), which is what makes Kruskal's fast."),
    (r) => { const v = r.int(5, 20); return pt(`A minimum spanning tree of a connected graph with ${v} vertices always has exactly how many edges?`, String(v - 1), [String(v), String(v + 1), String(2 * v)], `A spanning tree connects all ${v} vertices with no cycles, which always takes exactly ${v} − 1 edges.`); },
  ],
};

export const nonlinearGenerators: Record<string, Generator> = {
  "how-hashmap-works": hashMapWorks,
  "hashing-patterns": hashingPatterns,
  "prefix-sum-with-hashmap": prefixSumHashMap,
  "binary-tree-traversals": treeTraversals,
  "level-order-traversal": levelOrderTraversal,
  "binary-search-trees": bstGenerator,
  "classic-tree-problems": classicTreeProblems,
  "heap-basics": heapBasics,
  "priority-queue-top-k": priorityQueueTopK,
  "merge-k-sorted-and-heap-sort": mergeKHeapSort,
  "graph-representation": graphRepresentation,
  "bfs-and-dfs": bfsDfs,
  "topological-sort": topoSort,
  "dijkstra-shortest-path": dijkstraGen,
  "union-find-and-mst": unionFindMst,
};

// Real, executable implementations of the algorithms taught in the DSA course.
// Every "correct answer" in dsa-*.ts is produced by calling one of these functions on the
// question's own random input, never typed by hand — so the stored answer always matches
// what the algorithm actually does.

// ---------- searching / sorting ----------
export function binarySearchTrace(arr: number[], target: number) {
  let lo = 0, hi = arr.length - 1, steps = 0;
  const mids: number[] = [];
  while (lo <= hi) {
    steps++;
    const mid = (lo + hi) >> 1;
    mids.push(arr[mid]);
    if (arr[mid] === target) return { index: mid, steps, mids };
    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return { index: -1, steps, mids };
}

export function insertionSortPass(arr: number[], upto: number): number[] {
  // Returns the array state after inserting arr[upto] into the sorted prefix arr[0..upto-1].
  const a = arr.slice(0, upto + 1);
  const key = a[upto];
  let j = upto - 1;
  while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
  a[j + 1] = key;
  return a;
}

export function mergeTwoSorted(a: number[], b: number[]): number[] {
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}

export function lomutoPartition(arr: number[]): { array: number[]; pivotIndex: number } {
  const a = [...arr];
  const pivot = a[a.length - 1];
  let i = -1;
  for (let j = 0; j < a.length - 1; j++) if (a[j] < pivot) { i++; [a[i], a[j]] = [a[j], a[i]]; }
  [a[i + 1], a[a.length - 1]] = [a[a.length - 1], a[i + 1]];
  return { array: a, pivotIndex: i + 1 };
}

// ---------- arrays ----------
export function twoPointerPairSum(sorted: number[], target: number) {
  let lo = 0, hi = sorted.length - 1;
  while (lo < hi) {
    const s = sorted[lo] + sorted[hi];
    if (s === target) return [lo, hi];
    if (s < target) lo++; else hi--;
  }
  return null;
}

export function removeDuplicatesSorted(sorted: number[]): number[] {
  const out: number[] = [];
  for (const x of sorted) if (out.length === 0 || out[out.length - 1] !== x) out.push(x);
  return out;
}

export function rotateRight(arr: number[], k: number): number[] {
  const n = arr.length, s = ((k % n) + n) % n;
  return [...arr.slice(n - s), ...arr.slice(0, n - s)];
}

export function prefixSums(arr: number[]): number[] {
  const p = [0];
  for (const x of arr) p.push(p[p.length - 1] + x);
  return p;
}

export function maxSlidingSum(arr: number[], k: number): number {
  let sum = arr.slice(0, k).reduce((a, b) => a + b, 0), best = sum;
  for (let i = k; i < arr.length; i++) { sum += arr[i] - arr[i - k]; if (sum > best) best = sum; }
  return best;
}

export function kadane(arr: number[]): { max: number; start: number; end: number } {
  let best = arr[0], cur = arr[0], start = 0, bestStart = 0, bestEnd = 0;
  for (let i = 1; i < arr.length; i++) {
    if (cur < 0) { cur = arr[i]; start = i; } else cur += arr[i];
    if (cur > best) { best = cur; bestStart = start; bestEnd = i; }
  }
  return { max: best, start: bestStart, end: bestEnd };
}

export function twoSumIndices(arr: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>();
  for (let i = 0; i < arr.length; i++) {
    const need = target - arr[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(arr[i], i);
  }
  return null;
}

// ---------- strings ----------
export function isPalindromeAlnum(s: string): boolean {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  return t === [...t].reverse().join("");
}

export function isAnagram(a: string, b: string): boolean {
  const norm = (s: string) => [...s.toLowerCase()].sort().join("");
  return norm(a) === norm(b);
}

export function longestSubstrNoRepeat(s: string): { length: number; substr: string; start: number } {
  const last = new Map<string, number>();
  let start = 0, best = 0, bestStart = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (last.has(c) && last.get(c)! >= start) start = last.get(c)! + 1;
    last.set(c, i);
    if (i - start + 1 > best) { best = i - start + 1; bestStart = start; }
  }
  return { length: best, substr: s.slice(bestStart, bestStart + best), start: bestStart };
}

// ---------- stacks / queues ----------
export function isBalanced(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  for (const c of s) {
    if ("([{".includes(c)) stack.push(c);
    else if (")]}".includes(c)) { if (stack.pop() !== pairs[c]) return false; }
  }
  return stack.length === 0;
}

export function nextGreaterElements(arr: number[]): number[] {
  const res = new Array(arr.length).fill(-1);
  const stack: number[] = []; // indices, decreasing values
  for (let i = 0; i < arr.length; i++) {
    while (stack.length && arr[stack[stack.length - 1]] < arr[i]) res[stack.pop()!] = arr[i];
    stack.push(i);
  }
  return res;
}

export function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  for (const t of tokens) {
    if ("+-*/".includes(t) && t.length === 1) {
      const b = st.pop()!, a = st.pop()!;
      st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st[0];
}

export function slidingWindowMax(arr: number[], k: number): number[] {
  const dq: number[] = []; // indices, decreasing values
  const out: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    while (dq.length && dq[0] <= i - k) dq.shift();
    while (dq.length && arr[dq[dq.length - 1]] <= arr[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(arr[dq[0]]);
  }
  return out;
}

// ---------- hashing ----------
export function firstNonRepeating(s: string): string | null {
  const count = new Map<string, number>();
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);
  for (const c of s) if (count.get(c) === 1) return c;
  return null;
}

export function longestConsecutive(nums: number[]): number {
  const set = new Set(nums);
  let best = 0;
  for (const n of set) {
    if (!set.has(n - 1)) {
      let len = 1;
      while (set.has(n + len)) len++;
      best = Math.max(best, len);
    }
  }
  return best;
}

export function subarraysSumToK(nums: number[], k: number): number {
  const count = new Map<number, number>([[0, 1]]);
  let sum = 0, total = 0;
  for (const n of nums) {
    sum += n;
    total += count.get(sum - k) ?? 0;
    count.set(sum, (count.get(sum) ?? 0) + 1);
  }
  return total;
}

// ---------- trees ----------
export interface TNode { val: number; left?: TNode; right?: TNode }
export function buildBST(values: number[]): TNode | undefined {
  let root: TNode | undefined;
  for (const v of values) root = insertBST(root, v);
  return root;
}
function insertBST(node: TNode | undefined, v: number): TNode {
  if (!node) return { val: v };
  if (v < node.val) node.left = insertBST(node.left, v);
  else if (v > node.val) node.right = insertBST(node.right, v);
  return node;
}
export const preorder = (n?: TNode): number[] => (n ? [n.val, ...preorder(n.left), ...preorder(n.right)] : []);
export const inorder = (n?: TNode): number[] => (n ? [...inorder(n.left), n.val, ...inorder(n.right)] : []);
export const postorder = (n?: TNode): number[] => (n ? [...postorder(n.left), ...postorder(n.right), n.val] : []);
export function treeHeight(n?: TNode): number { return n ? 1 + Math.max(treeHeight(n.left), treeHeight(n.right)) : 0; }
export function levelOrder(n?: TNode): number[][] {
  if (!n) return [];
  const out: number[][] = []; let level = [n];
  while (level.length) {
    out.push(level.map((x) => x.val));
    level = level.flatMap((x) => [x.left, x.right].filter((y): y is TNode => !!y));
  }
  return out;
}
export function diameter(n?: TNode): number {
  let best = 0;
  const h = (node?: TNode): number => {
    if (!node) return 0;
    const l = h(node.left), r = h(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  };
  h(n);
  return best;
}

// ---------- heaps ----------
export class MinHeap {
  a: number[] = [];
  push(v: number) {
    this.a.push(v);
    let i = this.a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.a[p] <= this.a[i]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }
  pop(): number {
    const top = this.a[0], last = this.a.pop()!;
    if (this.a.length) {
      this.a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = 2 * i + 2;
        let s = i;
        if (l < this.a.length && this.a[l] < this.a[s]) s = l;
        if (r < this.a.length && this.a[r] < this.a[s]) s = r;
        if (s === i) break;
        [this.a[s], this.a[i]] = [this.a[i], this.a[s]];
        i = s;
      }
    }
    return top;
  }
}
export function kthLargest(nums: number[], k: number): number {
  const sorted = [...nums].sort((a, b) => b - a);
  return sorted[k - 1];
}
export function topKFrequent(nums: number[], k: number): number[] {
  const count = new Map<number, number>();
  for (const n of nums) count.set(n, (count.get(n) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map((e) => e[0]);
}
export function heapSort(arr: number[]): number[] {
  const h = new MinHeap();
  for (const x of arr) h.push(x);
  const out: number[] = [];
  while (h.a.length) out.push(h.pop());
  return out;
}
export function mergeKSorted(lists: number[][]): number[] {
  return lists.flat().sort((a, b) => a - b);
}

// ---------- graphs ----------
export type Graph = Map<number, number[]>;
export function bfsOrder(g: Graph, start: number): number[] {
  const seen = new Set([start]), order = [start], q = [start];
  while (q.length) {
    const u = q.shift()!;
    for (const v of (g.get(u) ?? []).slice().sort((a, b) => a - b)) if (!seen.has(v)) { seen.add(v); order.push(v); q.push(v); }
  }
  return order;
}
export function dfsOrder(g: Graph, start: number): number[] {
  const seen = new Set<number>(), order: number[] = [];
  const go = (u: number) => {
    if (seen.has(u)) return;
    seen.add(u); order.push(u);
    for (const v of (g.get(u) ?? []).slice().sort((a, b) => a - b)) go(v);
  };
  go(start);
  return order;
}
export function numIslands(grid: number[][]): number {
  const R = grid.length, C = grid[0].length;
  const seen = Array.from({ length: R }, () => new Array(C).fill(false));
  let count = 0;
  const flood = (r: number, c: number) => {
    if (r < 0 || c < 0 || r >= R || c >= C || seen[r][c] || grid[r][c] === 0) return;
    seen[r][c] = true;
    flood(r + 1, c); flood(r - 1, c); flood(r, c + 1); flood(r, c - 1);
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (grid[r][c] === 1 && !seen[r][c]) { count++; flood(r, c); }
  return count;
}
export function kahnTopoOrder(n: number, edges: [number, number][]): number[] | null {
  const indeg = new Array(n).fill(0), adj: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  q.sort((a, b) => a - b);
  const order: number[] = [];
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    for (const v of adj[u].slice().sort((a, b) => a - b)) if (--indeg[v] === 0) { q.push(v); q.sort((a, b) => a - b); }
  }
  return order.length === n ? order : null; // null means a cycle exists
}
export function dijkstra(n: number, edges: [number, number, number][], src: number): number[] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) { adj[u].push([v, w]); adj[v].push([u, w]); }
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const visited = new Array(n).fill(false);
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!visited[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    visited[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}
export class UnionFind {
  parent: number[];
  rank: number[];
  constructor(n: number) { this.parent = Array.from({ length: n }, (_, i) => i); this.rank = new Array(n).fill(0); }
  find(x: number): number { return this.parent[x] === x ? x : (this.parent[x] = this.find(this.parent[x])); }
  union(a: number, b: number): boolean {
    const ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) this.parent[ra] = rb;
    else if (this.rank[ra] > this.rank[rb]) this.parent[rb] = ra;
    else { this.parent[rb] = ra; this.rank[ra]++; }
    return true;
  }
}
export function kruskalMST(n: number, edges: [number, number, number][]): number {
  const uf = new UnionFind(n);
  let total = 0;
  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) if (uf.union(u, v)) total += w;
  return total;
}

// ---------- recursion / backtracking / DP ----------
export function fastPower(base: number, exp: number): number { return exp === 0 ? 1 : exp % 2 === 0 ? fastPower(base * base, exp / 2) : base * fastPower(base, exp - 1); }
export function countNQueens(n: number): number {
  let count = 0;
  const cols = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>();
  const go = (row: number) => {
    if (row === n) { count++; return; }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(row - c) || d2.has(row + c)) continue;
      cols.add(c); d1.add(row - c); d2.add(row + c);
      go(row + 1);
      cols.delete(c); d1.delete(row - c); d2.delete(row + c);
    }
  };
  go(0);
  return count;
}
export function climbStairs(n: number): number { let a = 1, b = 1; for (let i = 2; i <= n; i++) [a, b] = [b, a + b]; return b; }
export function houseRobber(nums: number[]): number {
  let prev = 0, cur = 0;
  for (const x of nums) { const next = Math.max(cur, prev + x); prev = cur; cur = next; }
  return cur;
}
export function coinChangeMin(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
  return dp[amount] === Infinity ? -1 : dp[amount];
}
export function knapsack01(weights: number[], values: number[], cap: number): number {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
  for (let i = 1; i <= n; i++) for (let w = 0; w <= cap; w++) {
    dp[i][w] = dp[i - 1][w];
    if (weights[i - 1] <= w) dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1]);
  }
  return dp[n][cap];
}
export function uniquePaths(rows: number, cols: number): number {
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(1));
  for (let r = 1; r < rows; r++) for (let c = 1; c < cols; c++) dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
  return dp[rows - 1][cols - 1];
}
export function lcsLength(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => new Array(b.length + 1).fill(0).map((_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}
export function lisLength(nums: number[]): number {
  const dp = new Array(nums.length).fill(1);
  for (let i = 1; i < nums.length; i++) for (let j = 0; j < i; j++) if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
  return Math.max(0, ...dp);
}

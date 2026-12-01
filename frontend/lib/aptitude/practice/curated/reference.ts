// Reference implementations used only to prove curated answers (scripts/verify-curated.ts). Each is written the
// plain, obvious way (brute force where possible), so a proof is a different route from the one a question's
// author used to work the answer by hand.

/** Can the output order be produced by pushing `input` in order and popping at any time? */
export function stackCanProduce(input: number[], output: number[]): boolean {
  const st: number[] = [];
  let i = 0;
  for (const want of output) {
    while ((st.length === 0 || st[st.length - 1] !== want) && i < input.length) st.push(input[i++]);
    if (st.pop() !== want) return false;
  }
  return true;
}

/** Number of distinct output orders a stack can produce from n pushes, by brute force over all permutations. */
export function countStackPermutations(n: number): number {
  const input = Array.from({ length: n }, (_, i) => i + 1);
  let count = 0;
  const perm = (cur: number[], rest: number[]) => {
    if (!rest.length) {
      if (stackCanProduce(input, cur)) count++;
      return;
    }
    rest.forEach((x, k) => perm([...cur, x], [...rest.slice(0, k), ...rest.slice(k + 1)]));
  };
  perm([], input);
  return count;
}

/** Run push(v)/pop operations; returns the values popped, in order, and what is left (bottom to top). */
export function runStack(ops: (number | "pop")[]): { popped: number[]; left: number[]; maxDepth: number } {
  const st: number[] = [];
  const popped: number[] = [];
  let maxDepth = 0;
  for (const op of ops) {
    if (op === "pop") popped.push(st.pop() as number);
    else st.push(op);
    maxDepth = Math.max(maxDepth, st.length);
  }
  return { popped, left: st, maxDepth };
}

export function nextGreater(a: number[]): number[] {
  return a.map((x, i) => a.slice(i + 1).find((y) => y > x) ?? -1);
}
export function stockSpan(p: number[]): number[] {
  return p.map((x, i) => {
    let span = 1;
    for (let j = i - 1; j >= 0 && p[j] <= x; j--) span++;
    return span;
  });
}
export function largestRectangle(h: number[]): number {
  let best = 0;
  for (let i = 0; i < h.length; i++) for (let j = i; j < h.length; j++) best = Math.max(best, Math.min(...h.slice(i, j + 1)) * (j - i + 1));
  return best;
}
/** Total pushes plus pops the standard monotonic-stack next-greater algorithm performs (scanning right to left). */
export function nextGreaterStackOps(a: number[]): number {
  const st: number[] = [];
  let ops = 0;
  for (let i = a.length - 1; i >= 0; i--) {
    while (st.length && st[st.length - 1] <= a[i]) {
      st.pop();
      ops++;
    }
    st.push(a[i]);
    ops++;
  }
  return ops;
}

// ---- expressions ----------------------------------------------------------------------------------------
const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2, "^": 3 };
const RIGHT = new Set(["^"]);
export function tokenize(s: string): string[] {
  return s.match(/\d+(?:\.\d+)?|[A-Za-z]+|[-+*/^%()]/g) ?? [];
}
export function toPostfix(infix: string): string {
  const out: string[] = [];
  const ops: string[] = [];
  for (const t of tokenize(infix)) {
    if (/^[A-Za-z\d]/.test(t)) out.push(t);
    else if (t === "(") ops.push(t);
    else if (t === ")") {
      while (ops[ops.length - 1] !== "(") out.push(ops.pop()!);
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== "(" && (PREC[ops[ops.length - 1]] > PREC[t] || (PREC[ops[ops.length - 1]] === PREC[t] && !RIGHT.has(t)))) out.push(ops.pop()!);
      ops.push(t);
    }
  }
  while (ops.length) out.push(ops.pop()!);
  return out.join(" ");
}
const apply = (op: string, a: number, b: number) => (op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "/" ? Math.trunc(a / b) : op === "%" ? a % b : a ** b);
export function evalPostfix(p: string): { value: number; maxDepth: number } {
  const st: number[] = [];
  let maxDepth = 0;
  for (const t of p.split(/\s+/)) {
    if (/^\d/.test(t)) st.push(Number(t));
    else {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(apply(t, a, b));
    }
    maxDepth = Math.max(maxDepth, st.length);
  }
  return { value: st[0], maxDepth };
}
export function evalPrefix(p: string): number {
  const st: number[] = [];
  for (const t of p.split(/\s+/).reverse()) {
    if (/^\d/.test(t)) st.push(Number(t));
    else {
      const a = st.pop()!;
      const b = st.pop()!;
      st.push(apply(t, a, b));
    }
  }
  return st[0];
}
/** Direct evaluation of an infix expression by precedence climbing: a different route from infix, postfix, evaluate. */
export function evalInfix(s: string): number {
  const toks = tokenize(s);
  let i = 0;
  const atom = (): number => {
    const t = toks[i++];
    if (t === "(") {
      const v = expr(0);
      i++;
      return v;
    }
    return Number(t);
  };
  const expr = (min: number): number => {
    let left = atom();
    while (i < toks.length && toks[i] !== ")" && PREC[toks[i]] >= min) {
      const op = toks[i++];
      const right = expr(RIGHT.has(op) ? PREC[op] : PREC[op] + 1);
      left = apply(op, left, right);
    }
    return left;
  };
  return expr(0);
}

// ---- parentheses ------------------------------------------------------------------------------------------
export function balanced(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const st: string[] = [];
  for (const c of s) {
    if ("([{".includes(c)) st.push(c);
    else if (pairs[c]) if (st.pop() !== pairs[c]) return false;
  }
  return st.length === 0;
}
/** Number of balanced strings with `pairs` bracket pairs, each pair drawn from `kinds` kinds of bracket. */
export function countBalanced(pairs: number, kinds: number): number {
  const sym = ["()", "[]", "{}"].slice(0, kinds);
  let count = 0;
  const gen = (open: number, close: number, stack: string[]): void => {
    if (open === pairs && close === pairs) return void count++;
    if (open < pairs) for (const p of sym) gen(open + 1, close, [...stack, p[1]]);
    if (stack.length) gen(open, close + 1, stack.slice(0, -1));
  };
  gen(0, 0, []);
  return count;
}
/** Fewest brackets to add so a string of ( and ) becomes balanced. */
export function minAddToBalance(s: string): number {
  let open = 0;
  let add = 0;
  for (const c of s) {
    if (c === "(") open++;
    else if (open) open--;
    else add++;
  }
  return add + open;
}
export function longestValidParentheses(s: string): number {
  let best = 0;
  for (let i = 0; i < s.length; i++) for (let j = i + 2; j <= s.length; j += 2) if (balanced(s.slice(i, j))) best = Math.max(best, j - i);
  return best;
}

// ---- queues ----------------------------------------------------------------------------------------------------
/** Survivor when every k-th person of a circle of n is removed (people numbered from 1). */
export function josephus(n: number, k: number): number {
  const q = Array.from({ length: n }, (_, i) => i + 1);
  let idx = 0;
  while (q.length > 1) {
    idx = (idx + k - 1) % q.length;
    q.splice(idx, 1);
  }
  return q[0];
}
export function slidingMax(a: number[], k: number): number[] {
  return a.slice(0, a.length - k + 1).map((_, i) => Math.max(...a.slice(i, i + k)));
}
/** A circular queue of `cap` slots that keeps one slot empty; returns front/rear/size after the operations. */
export function circularQueue(cap: number, ops: ("e" | "d")[]): { front: number; rear: number; size: number; refused: number } {
  let front = 0;
  let rear = 0;
  let refused = 0;
  let n = 0;
  for (const op of ops) {
    if (op === "e") {
      if ((rear + 1) % cap === front) refused++;
      else {
        rear = (rear + 1) % cap;
        n++;
      }
    } else if (front !== rear) {
      front = (front + 1) % cap;
      n--;
    }
  }
  return { front, rear, size: n, refused };
}
/** Queue built from two stacks: the values dequeued, the total pushes and pops on both stacks, and what is left. */
export function twoStackQueue(ops: (number | "d")[]): { out: number[]; stackOps: number; inLeft: number[]; outLeft: number[] } {
  const inS: number[] = [];
  const outS: number[] = [];
  const out: number[] = [];
  let stackOps = 0;
  for (const op of ops) {
    if (op === "d") {
      if (!outS.length)
        while (inS.length) {
          outS.push(inS.pop()!);
          stackOps += 2;
        }
      out.push(outS.pop()!);
      stackOps++;
    } else {
      inS.push(op);
      stackOps++;
    }
  }
  return { out, stackOps, inLeft: inS, outLeft: outS };
}

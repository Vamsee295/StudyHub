// DSA · Stack module: written question by question. Every answer is recomputed by scripts/verify-curated.ts
// (reference solvers, brute force, or the real Java compiler). Patterns follow the data-structures syllabus used
// in GATE CSE and campus tests; the questions themselves are original.
import type { CuratedQ } from "./types";
import * as R from "./reference";

const SRC_GATE = "Original; pattern from the GATE CSE data-structures syllabus";
const java = (body: string) => `import java.util.*;\npublic class Main {\n${body}\n}`;

export const stackBasics: CuratedQ[] = [
  {
    level: "Easy",
    type: "code-output",
    subtopic: "push, pop, peek on ArrayDeque",
    objective: "Trace push, pop and peek on a Java stack and read size() correctly",
    q: "What does this program print?",
    code: `Deque<Integer> s = new ArrayDeque<>();
s.push(4); s.push(7); s.pop();
s.push(2); s.push(9);
System.out.println(s.peek() + " " + s.size());`,
    correct: "9 3",
    wrong: ["9 4", "2 3", "7 3"],
    explanation: "Track the stack (bottom to top): [4] → [4,7] → pop removes 7 → [4] → [4,2] → [4,2,9]. peek() looks at the top, 9, without removing it, and three values remain. '9 4' forgets that pop() removed 7; '2 3' reads the value below the top.",
    run: { lang: "java", program: java(`public static void main(String[] x) {\nDeque<Integer> s = new ArrayDeque<>();\ns.push(4); s.push(7); s.pop();\ns.push(2); s.push(9);\nSystem.out.println(s.peek() + " " + s.size());\n}`), expect: "9 3" },
  },
  {
    level: "Easy",
    type: "code-output",
    subtopic: "Java ArrayDeque used as a stack",
    objective: "Know that ArrayDeque.push adds at the front, so printing shows the top first",
    q: "What does this program print?",
    code: `Deque<Integer> s = new ArrayDeque<>();
s.push(1); s.push(2); s.push(3);
System.out.println(s);`,
    correct: "[3, 2, 1]",
    wrong: ["[1, 2, 3]", "[3]", "[2, 1]"],
    explanation: "ArrayDeque.push(x) is addFirst(x), so each push goes to the front. toString walks from the front (the top of the stack) to the back, printing [3, 2, 1]. People expect [1, 2, 3] because they picture an array growing to the right.",
    run: { lang: "java", program: java(`public static void main(String[] x) {\nDeque<Integer> s = new ArrayDeque<>();\ns.push(1); s.push(2); s.push(3);\nSystem.out.println(s);\n}`), expect: "[3, 2, 1]" },
  },
  {
    level: "Easy",
    type: "numerical",
    subtopic: "array-based stack, top index and overflow",
    objective: "Track the top index of an array stack and count the pushes it can still take",
    q: "A stack is stored in an array of size 6 with `top = -1` when empty (push does top++ then stores). After 4 pushes and 1 pop, what is `top`, and how many further pushes succeed before overflow?",
    correct: "top = 2, and 3 more pushes",
    wrong: ["top = 3, and 2 more pushes", "top = 2, and 4 more pushes", "top = 3, and 3 more pushes"],
    explanation: "Four pushes take top from -1 to 3. The pop moves it to 2, so indexes 0..2 hold 3 values. Indexes 3, 4, 5 are free: 3 more pushes. Forgetting the pop gives top = 3; counting 6 − top instead of 6 − (top + 1) gives 4.",
    proof: () => {
      let top = -1;
      for (let i = 0; i < 4; i++) top++;
      top--;
      return top === 2 && 6 - (top + 1) === 3;
    },
  },
  {
    level: "Medium",
    type: "exam-pattern",
    subtopic: "stack permutations",
    objective: "Decide which output orders a stack can produce from a fixed input order",
    q: "The numbers 1, 2, 3, 4 are pushed onto a stack in this order, and pops can happen at any time. Which output sequence is impossible?",
    correct: "3 1 2 4",
    wrong: ["2 4 3 1", "1 4 3 2", "3 4 2 1"],
    explanation: "To pop 3 first, 1 and 2 must already be pushed, with 2 above 1. Then 1 can only come out after 2, so 3 1 2 4 (1 before 2) is impossible. The others work: 2 4 3 1 → push 1,2 pop 2, push 3,4 pop 4, pop 3, pop 1. 1 4 3 2 → push 1 pop 1, push 2,3,4 and pop three times. 3 4 2 1 → push 1,2,3 pop 3, push 4 pop 4, pop 2, pop 1.",
    source: SRC_GATE,
    proof: () => !R.stackCanProduce([1, 2, 3, 4], [3, 1, 2, 4]) && R.stackCanProduce([1, 2, 3, 4], [2, 4, 3, 1]) && R.stackCanProduce([1, 2, 3, 4], [1, 4, 3, 2]) && R.stackCanProduce([1, 2, 3, 4], [3, 4, 2, 1]),
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "counting stack permutations (Catalan numbers)",
    objective: "Count the output orders a stack allows using the Catalan number",
    q: "Five distinct items are pushed onto an initially empty stack in a fixed order, with pops allowed at any time until the stack is empty. How many different output orders are possible?",
    correct: "42",
    wrong: ["120", "32", "14"],
    explanation: "The number of valid orders for n pushed items is the Catalan number C(n) = (1 / (n+1)) · C(2n, n). For n = 5 that is 252 / 6 = 42. 120 = 5! counts every permutation, as if the stack had no restriction; 14 is the answer for n = 4; 32 = 2⁵ treats each item as an independent push-or-pop choice.",
    source: SRC_GATE,
    proof: () => R.countStackPermutations(5) === 42 && R.countStackPermutations(4) === 14,
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "design: stack with O(1) minimum",
    objective: "Track a main stack and a minimum-so-far stack through pushes and pops",
    q: "A MinStack keeps a second stack. On every push it also pushes min(new value, current minimum) onto the second stack; every pop pops both. The pushes are 5, 3, 7, 3, 8, 1, then two pops happen. What does getMin() return (the top of the second stack), and how many entries does the second stack hold?",
    correct: "getMin = 3, second stack holds 4 entries",
    wrong: ["getMin = 1, second stack holds 4 entries", "getMin = 3, second stack holds 6 entries", "getMin = 3, second stack holds 2 entries"],
    explanation: "Second stack after the six pushes: 5, 3, 3, 3, 3, 1 (the running minimum). The two pops remove the 1 and the 8, and the matching entries (1 and 3). Left: main 5, 3, 7, 3 and second 5, 3, 3, 3: four entries with top 3. Answering 1 forgets the pops; 6 forgets that pop also pops the second stack.",
    proof: () => {
      const main: number[] = [];
      const mins: number[] = [];
      for (const v of [5, 3, 7, 3, 8, 1]) {
        main.push(v);
        mins.push(Math.min(v, mins.length ? mins[mins.length - 1] : v));
      }
      main.pop();
      mins.pop();
      main.pop();
      mins.pop();
      return mins[mins.length - 1] === 3 && mins.length === 4;
    },
  },
  {
    level: "Medium",
    type: "debugging",
    subtopic: "array stack: off-by-one on top",
    objective: "Find an overflow check that lets the index run past the array end",
    q: "A fixed-size stack keeps `top = 0` initially and pushes with `a[++top] = x` after the overflow check below. What happens when 10, 20 and 30 are pushed in turn?",
    code: `int[] a = new int[3];
int top = 0;
void push(int x) {
    if (top == a.length) throw new RuntimeException("overflow");
    a[++top] = x;
}`,
    correct: "The third push throws ArrayIndexOutOfBoundsException",
    wrong: ["The third push throws RuntimeException (overflow)", "All three pushes succeed and a[0] stays unused", "The third push overwrites 20 at a[2]"],
    explanation: "++top increments before storing, so 10 goes to a[1] and 20 to a[2]. For the third push top is 2, which is not equal to a.length (3), so the check passes and a[3] = 30 runs: index 3 is outside an array of size 3. The check compares the wrong value: with a pre-increment, valid pushes need top < a.length - 1.",
    run: {
      lang: "java",
      program: java(`static int[] a = new int[3];\nstatic int top = 0;\nstatic void push(int x) {\n    if (top == a.length) throw new RuntimeException("overflow");\n    a[++top] = x;\n}\npublic static void main(String[] args) {\n    try { push(10); push(20); push(30); System.out.println("ok"); }\n    catch (Exception e) { System.out.println(e.getClass().getSimpleName()); }\n}`),
      expect: "ArrayIndexOutOfBoundsException",
    },
  },
  {
    level: "Medium",
    type: "scenario",
    subtopic: "undo and redo with two stacks",
    objective: "Model undo and redo as two stacks, including clearing redo on a new action",
    q: "An editor keeps an undo stack and a redo stack. A new action is pushed on undo and clears redo; Undo moves the top of undo to redo; Redo moves the top of redo back to undo. The user does A, B, C, D, then Undo, Undo, then does E, then Undo, then Redo. What are the final top of the undo stack and the contents of the redo stack?",
    correct: "Undo top is E, redo stack is empty",
    wrong: ["Undo top is E, redo stack holds D and C", "Undo top is B, redo stack holds E", "Undo top is D, redo stack is empty"],
    explanation: "After A, B, C, D and two Undos: undo [A,B], redo [D,C]. Doing E pushes E on undo and clears redo: undo [A,B,E], redo []. Undo moves E to redo; Redo moves it back: undo [A,B,E], redo []. If redo were not cleared by E, it would still hold D and C, which is a real bug in naive editors; stopping before the final Redo leaves B on top with E in redo.",
    proof: () => {
      const undo: string[] = [];
      let redo: string[] = [];
      const act = (x: string) => (undo.push(x), (redo = []));
      const un = () => void (undo.length && redo.push(undo.pop()!));
      const re = () => void (redo.length && undo.push(redo.pop()!));
      ["A", "B", "C", "D"].forEach(act);
      un();
      un();
      act("E");
      un();
      re();
      return undo[undo.length - 1] === "E" && redo.length === 0;
    },
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "amortised analysis of multipop",
    objective: "Bound the total cost of a stack sequence by counting pushes and pops, not operation by operation",
    q: "A stack supports push (cost 1), pop (cost 1) and multipop(k), which pops min(k, size) items at cost equal to the number popped. Starting empty, any sequence of n operations is performed. Which statement about the total cost is correct?",
    correct: "At most 2n in total, so O(n), because pops never exceed pushes",
    wrong: ["O(n²) in total, because one multipop can cost n each time", "Exactly n in total, because every operation costs 1", "O(n log n) in total, because multipop must scan the stack"],
    explanation: "An item can be popped only after it was pushed, and once. So total pop cost ≤ number of pushes ≤ n, and pushes cost at most n: total ≤ 2n. A single multipop can cost up to n, but it can only be that expensive after many cheap pushes paid for it. Worst-case-per-operation multiplication (n · n) wildly overcounts.",
    source: SRC_GATE,
    proof: () => {
      // brute force every sequence of 6 operations over {push, pop, multipop(2), multipop(4)}
      const n = 6;
      let ok = true;
      const rec = (k: number, size: number, cost: number): void => {
        if (k === n) {
          if (cost > 2 * n) ok = false;
          return;
        }
        rec(k + 1, size + 1, cost + 1);
        if (size) rec(k + 1, size - 1, cost + 1);
        for (const m of [2, 4]) if (size) rec(k + 1, Math.max(0, size - m), cost + Math.min(m, size));
      };
      rec(0, 0, 0);
      return ok;
    },
  },
  {
    level: "Hard",
    type: "code-output",
    subtopic: "call stack depth",
    objective: "Separate the depth of the call stack from the total number of calls",
    q: "`f(5)` is called in the program below. What is the maximum number of f frames on the call stack at the same moment?",
    code: `int f(int n) {
    if (n <= 1) return 1;
    return f(n - 1) + f(n - 2);
}`,
    correct: "5",
    wrong: ["15", "8", "4"],
    explanation: "The deepest path is f(5) → f(4) → f(3) → f(2) → f(1): five frames, because each call waits on the previous one and f(n - 1) is evaluated before f(n - 2). 15 is the TOTAL number of calls made over the whole run, 8 is the value f(5) returns, and 4 miscounts the frames by one.",
    run: {
      lang: "java",
      program: java(`static int depth = 0, max = 0, calls = 0;\nstatic int f(int n) {\n    calls++; depth++; max = Math.max(max, depth);\n    int r = (n <= 1) ? 1 : f(n - 1) + f(n - 2);\n    depth--;\n    return r;\n}\npublic static void main(String[] a) { int v = f(5); System.out.println(max + " " + calls + " " + v); }`),
      expect: "5 15 8",
    },
  },
  {
    level: "Hard",
    type: "application",
    subtopic: "two stacks sharing one array",
    objective: "Use a shared array so one stack can use space the other does not need",
    q: "Two stacks share one array of 10 cells: stack A grows from index 0 upwards and stack B from index 9 downwards. After 2 pushes to A and 6 pushes to B, how many more pushes (in any mix between the two) can succeed before the stacks collide?",
    correct: "2",
    wrong: ["3", "4", "0"],
    explanation: "Eight cells are used, so two are free; the stacks collide only when the array is full. If each stack had its own array of 5, B would already have overflowed at its sixth push. Sharing is the whole point: 10 − 8 = 2. Answering 3 counts A's unused half (5 − 2); 4 counts B's remaining room as 10 − 6; 0 assumes B has passed its fixed half.",
    proof: () => 10 - (2 + 6) === 2,
  },
  {
    level: "Hard",
    type: "exam-pattern",
    subtopic: "stack permutations with a fixed first output",
    objective: "Count valid pop orders after fixing which item leaves first",
    q: "The items 1, 2, 3, 4, 5 are pushed in this order, pops allowed at any time. If the first item popped is 3, how many different complete output sequences are possible?",
    correct: "9",
    wrong: ["24", "14", "6"],
    explanation: "After 3 leaves, the stack holds 1, 2 (2 on top) and 4, 5 are still to be pushed. Split by the next item out. Next is 2: the stack is [1] with 4 and 5 pending, which allows 1 4 5, 1 5 4, 4 1 5, 4 5 1, 5 4 1: 5 sequences. Next is 4 (push 4, pop it): then 2 1 5, 2 5 1, 5 2 1: 3 sequences. Next is 5 (push 4 and 5, pop 5): then only 4 2 1: 1 sequence. 5 + 3 + 1 = 9. Answering 24 treats the four remaining items as freely permutable (4!).",
    source: SRC_GATE,
    proof: () => {
      const input = [1, 2, 3, 4, 5];
      let c = 0;
      const perm = (cur: number[], rest: number[]): void => {
        if (!rest.length) {
          if (cur[0] === 3 && R.stackCanProduce(input, cur)) c++;
          return;
        }
        rest.forEach((x, k) => perm([...cur, x], [...rest.slice(0, k), ...rest.slice(k + 1)]));
      };
      perm([], input);
      return c === 9;
    },
  },
];

export const balancedParentheses: CuratedQ[] = [
  {
    level: "Easy",
    type: "numerical",
    subtopic: "stack height while scanning",
    objective: "Follow the stack of open brackets, not the count of brackets",
    q: "While scanning `[(a)(b)]{c}` for balanced brackets with a stack, what is the largest number of symbols on the stack at any moment?",
    correct: "2",
    wrong: ["4", "11", "3"],
    explanation: "Push [ (stack 1), push ( (2), ')' pops (1), push ( (2), ')' pops (1), ']' pops (0), '{' pushes (1), '}' pops. The peak is 2. 4 is the number of bracket pairs; 11 is the string length; 3 would need a third bracket open at the same time.",
    proof: () => {
      let depth = 0;
      let max = 0;
      for (const c of "[(a)(b)]{c}") {
        if ("([{".includes(c)) depth++;
        else if (")]}".includes(c)) depth--;
        max = Math.max(max, depth);
      }
      return max === 2;
    },
  },
  {
    level: "Easy",
    type: "exam-pattern",
    subtopic: "recognising a balanced string",
    objective: "Judge nesting order, not just matching counts",
    q: "Which of these strings is balanced?",
    correct: "{[()]}",
    wrong: ["([)]", "(()", "())("],
    explanation: "{[()]} nests properly: ( closes inside [ which closes inside {. ([)] has equal counts but closes ) while [ is on top. (() leaves one ( open. ())( closes before opening and ends with an open (.",
    proof: () => R.balanced("{[()]}") && !R.balanced("([)]") && !R.balanced("(()") && !R.balanced("())("),
  },
  {
    level: "Easy",
    type: "analytical",
    subtopic: "where the algorithm fails",
    objective: "Find the index at which a stack-based check first reports a mismatch",
    q: "A stack-based checker scans `[(])` (indexes 0 to 3) and stops at the first problem. At which index does it report a mismatch?",
    correct: "2",
    wrong: ["3", "1", "It never fails: every bracket gets matched"],
    explanation: "Index 0 pushes [, index 1 pushes (. At index 2 the character is ], but the top of the stack is ( , not [: mismatch, reported at index 2, before the string ends. The counts of each kind are equal, which is why 'never fails' looks tempting.",
    proof: () => {
      const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      const st: string[] = [];
      let idx = -1;
      [..."[(])"].some((c, i) => {
        if ("([{".includes(c)) st.push(c);
        else if (st.pop() !== pairs[c]) return (idx = i), true;
        return false;
      });
      return idx === 2;
    },
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "minimum insertions to balance",
    objective: "Count the unmatched brackets on both sides instead of comparing totals",
    q: "What is the minimum number of brackets that must be inserted to make `(()))(` balanced?",
    correct: "2",
    wrong: ["0", "1", "3"],
    explanation: "Scan with an open-counter: ( 1, ( 2, ) 1, ) 0, then ) arrives with nothing open: one unmatched ) needs a ( added. The final ( is left open: it needs a ) added. Total 2. The string has three ( and three ), so equal totals suggest 0, but order matters: a ) before its ( cannot be fixed without an insertion.",
    proof: () => R.minAddToBalance("(()))(") === 2,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "counting balanced strings",
    objective: "Count balanced strings with the Catalan number",
    q: "How many different balanced strings can be formed using exactly 3 pairs of parentheses, `(` and `)` only?",
    correct: "5",
    wrong: ["6", "3", "8"],
    explanation: "They are ((())), (()()), (())(), ()(()), ()()(): five, which is the Catalan number C(3) = 5. 6 is C(4, 2), the number of ways to choose positions for the opening brackets without the balance rule; 8 = 2³ counts every open-or-close choice per position.",
    proof: () => R.countBalanced(3, 1) === 5,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "counting with several bracket types",
    objective: "Combine the shape count with a free choice of bracket kind per pair",
    q: "Balanced strings use exactly 3 pairs, and each pair may be round `()` or square `[]`. How many different balanced strings are there?",
    correct: "40",
    wrong: ["10", "15", "20"],
    explanation: "The nesting shapes are the same five as for round brackets only. Each of the 3 pairs can independently be round or square: 2³ = 8 choices. 5 × 8 = 40. 10 = 5 × 2 lets only one choice be made for the whole string; 15 = 5 × 3 multiplies by the number of pairs.",
    proof: () => R.countBalanced(3, 2) === 40,
  },
  {
    level: "Medium",
    type: "debugging",
    subtopic: "why one counter is not enough",
    objective: "Explain why a single counter cannot check several bracket types",
    q: "This method uses one counter for all three bracket kinds. Which input does it wrongly accept as balanced?",
    code: `boolean ok(String s) {
    int bal = 0;
    for (char c : s.toCharArray()) {
        if ("([{".indexOf(c) >= 0) bal++;
        else if (")]}".indexOf(c) >= 0) bal--;
        if (bal < 0) return false;
    }
    return bal == 0;
}`,
    correct: "([)]",
    wrong: ["(()", "())(", "{}["],
    explanation: "For ([)] the counter goes 1, 2, 1, 0 and never dips below zero, so it returns true, yet ) closes while [ is on top. (() ends with 1; ())( goes negative at the third symbol; {}[ ends with 1. A stack of the opening symbols is needed so each closer can be compared with the right opener.",
    run: {
      lang: "java",
      program: java(`static boolean ok(String s) {\n    int bal = 0;\n    for (char c : s.toCharArray()) {\n        if ("([{".indexOf(c) >= 0) bal++;\n        else if (")]}".indexOf(c) >= 0) bal--;\n        if (bal < 0) return false;\n    }\n    return bal == 0;\n}\npublic static void main(String[] a) { System.out.println(ok("([)]") + " " + ok("(()") + " " + ok("())(") + " " + ok("{}[")); }`),
      expect: "true false false false",
    },
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "stack contents mid-scan",
    objective: "Read what the stack holds at a given point in a scan",
    q: "Scanning `{[(a+b)*c]-d}` with the usual stack, what does the stack hold (bottom to top) just after reading the character `c`, before the next symbol?",
    correct: "{ [",
    wrong: ["{ [ (", "[ {", "{"],
    explanation: "{ pushed → [{]; [ pushed → [{,[]; ( pushed → [{,[,(]; ')' after b pops ( → [{,[]; then * and c are not brackets. So the stack is { [ (bottom to top). Leaving ( on gives the 'forgot the pop' answer; reversing the order confuses top and bottom.",
    proof: () => {
      const st: string[] = [];
      for (const ch of "{[(a+b)*c") {
        if ("([{".includes(ch)) st.push(ch);
        else if (")]}".includes(ch)) st.pop();
      }
      return st.join(" ") === "{ [";
    },
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "space needed to check brackets",
    objective: "Decide when a counter is enough and when a stack is unavoidable",
    q: "A string of length n contains only brackets. Which statement about the extra space needed to decide whether it is balanced is correct?",
    correct: "One bracket type needs only a counter; two or more types need a stack of up to O(n)",
    wrong: ["Even one bracket type needs a stack of up to O(n)", "A counter per bracket type is enough for any number of types", "O(log n) space suffices in every case"],
    explanation: "With one type only the running depth matters, so a single integer works (O(1) extra space). With several types the order of the open brackets matters, which a counter cannot remember, so a stack that may hold up to n/2 symbols is needed. A counter per type is exactly the bug that accepts ([)].",
    source: SRC_GATE,
  },
  {
    level: "Hard",
    type: "multi-step",
    subtopic: "longest valid substring",
    objective: "Find the longest balanced run, including runs that join",
    q: "What is the length of the longest balanced substring (consecutive characters) of `)()())()(()))`?",
    correct: "6",
    wrong: ["4", "8", "10"],
    explanation: "Index the string 0..12. The balanced runs are ()() at 1–4 (length 4) and ()(()) at 6–11, where the pair at 6–7 sits directly beside (()) at 8–11 and the two join into length 6. Stopping at the first run (4) or counting every matched bracket (8) are the usual slips.",
    proof: () => R.longestValidParentheses(")()())()(()))") === 6,
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "stack height bound",
    objective: "Use length and parity to bound the stack height",
    q: "A balanced string of round brackets has length 10. After its first 7 symbols have been scanned, what is the greatest possible number of open brackets on the stack?",
    correct: "3",
    wrong: ["7", "5", "4"],
    explanation: "Only 3 symbols remain, and each can close at most one bracket, so no more than 3 can be open. It is reachable: ((((())))) has 5 opens and 2 closes after 7 symbols, leaving height 3 and exactly 3 closing brackets. Heights above 3 would leave brackets that can never be closed. Height 7 would mean all 7 symbols were openers.",
    proof: () => {
      let max = 0;
      const gen = (s: string, open: number, close: number): void => {
        if (s.length === 10) {
          let d = 0;
          for (let i = 0; i < 7; i++) d += s[i] === "(" ? 1 : -1;
          max = Math.max(max, d);
          return;
        }
        if (open < 5) gen(s + "(", open + 1, close);
        if (close < open) gen(s + ")", open, close + 1);
      };
      gen("", 0, 0);
      return max === 3;
    },
  },
  {
    level: "Hard",
    type: "debugging",
    subtopic: "popping an empty stack",
    objective: "Predict the exception thrown when pop is called on an empty ArrayDeque",
    q: "The method below is called with the string `)`. What happens?",
    code: `boolean ok(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(c);
        else st.pop();
    }
    return st.isEmpty();
}`,
    correct: "It throws NoSuchElementException",
    wrong: ["It throws EmptyStackException", "It returns false", "It returns true"],
    explanation: "ArrayDeque.pop() is removeFirst(), which throws NoSuchElementException when the deque is empty. EmptyStackException belongs to the legacy java.util.Stack class, a common mix-up. The method never reaches the return statement. The fix is to test st.isEmpty() before popping and return false.",
    run: {
      lang: "java",
      program: java(`static boolean ok(String s) {\n    Deque<Character> st = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (c == '(') st.push(c);\n        else st.pop();\n    }\n    return st.isEmpty();\n}\npublic static void main(String[] a) { try { System.out.println(ok(")")); } catch (Exception e) { System.out.println(e.getClass().getSimpleName()); } }`),
      expect: "NoSuchElementException",
    },
  },
];

export const monotonicStack: CuratedQ[] = [
  {
    level: "Easy",
    type: "application",
    subtopic: "next greater element",
    objective: "Compute next-greater-element by looking only to the right",
    q: "For the array [4, 5, 2, 10, 8], what is the next-greater-element array (the nearest larger value to the right of each element, or -1 if none)?",
    correct: "[5, 10, 10, -1, -1]",
    wrong: ["[10, 10, 10, 8, -1]", "[5, -1, 10, -1, -1]", "[5, 10, 10, -1, 8]"],
    explanation: "4 → 5 (next element). 5 → the 2 is smaller, so the first larger one is 10. 2 → 10. 10 → nothing larger → -1. 8 → -1. [10,10,10,8,-1] picks the largest value to the right instead of the nearest larger one; [5,-1,10,-1,-1] only looks at the immediate neighbour.",
    proof: () => JSON.stringify(R.nextGreater([4, 5, 2, 10, 8])) === "[5,10,10,-1,-1]",
  },
  {
    level: "Easy",
    type: "conceptual",
    subtopic: "why elements are popped",
    objective: "Explain why smaller elements can be discarded from the stack",
    q: "In the stack method for next-greater-element (scanning right to left), why may we pop every stack element that is less than or equal to the current value?",
    correct: "They can never be the answer for any element further left, since the current value is at least as large and closer",
    wrong: ["They were already used as an answer once, so they are no longer needed", "They are smaller, which makes them invalid input for the algorithm", "Equal and smaller values have to be moved to a second stack"],
    explanation: "Any element further left that would pick one of those smaller values would find the current value first (closer) and at least as large, so those values can never be a 'next greater' again. An element can be a next-greater answer many times, so 'already used' is not the reason.",
  },
  {
    level: "Easy",
    type: "application",
    subtopic: "stock span",
    objective: "Compute a stock span as the run of days with price ≤ today",
    q: "Daily prices are 100, 80, 60, 70, 60, 75, 85. The span of a day is the number of consecutive days ending on that day (including it) with price ≤ that day's price. What is the span on the last day (price 85)?",
    correct: "6",
    wrong: ["7", "5", "3"],
    explanation: "Walk back from the last day while prices are ≤ 85: 85, 75, 60, 70, 60, 80 all qualify; the first day (100) is larger and stops the run. That is 6 days. 7 forgets that 100 blocks the span; 5 and 3 stop at the first smaller price.",
    proof: () => R.stockSpan([100, 80, 60, 70, 60, 75, 85])[6] === 6,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "next greater, summed",
    objective: "Compute a full next-greater array by hand and use it",
    q: "For [6, 2, 9, 3, 7, 1, 8], write each element's next greater value (use 0 when none exists) and add them up. What is the total?",
    correct: "41",
    wrong: ["39", "32", "47"],
    explanation: "6 → 9, 2 → 9, 9 → none (0), 3 → 7, 7 → 8, 1 → 8, 8 → none (0). Sum: 9 + 9 + 0 + 7 + 8 + 8 + 0 = 41. Using -1 for 'none' (as the array form does) gives 39: read the question's 0 rule.",
    proof: () => R.nextGreater([6, 2, 9, 3, 7, 1, 8]).map((x) => Math.max(x, 0)).reduce((a, b) => a + b, 0) === 41,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "counting stack operations",
    objective: "Count the pushes and pops the algorithm performs on a given array",
    q: "The next-greater algorithm scans right to left; for each element it pops all stack values ≤ the element, then pushes the element. For [3, 1, 4, 1, 5, 9, 2, 6], how many push and pop operations are performed in total?",
    correct: "12",
    wrong: ["16", "8", "10"],
    explanation: "Pushes: one per element, 8. Pops, scanning from the right: 6 → stack [6]; 2 → [6,2] (no pop); 9 pops 2 and 6 → [9]; 5 → [9,5]; 1 → [9,5,1]; 4 pops 1 → [9,5,4]; 1 → [9,5,4,1]; 3 pops 1 → [9,5,4,3]. That is 4 pops. Total 8 + 4 = 12. 16 = 2n is only the upper bound; 8 counts the pushes alone.",
    proof: () => R.nextGreaterStackOps([3, 1, 4, 1, 5, 9, 2, 6]) === 12,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "daily temperatures",
    objective: "Turn next-greater positions into waiting times",
    q: "Daily temperatures are 73, 74, 75, 71, 69, 72, 76, 73. For each day, count how many days until a warmer day arrives (0 if never). What is the sum of these waiting times?",
    correct: "10",
    wrong: ["11", "9", "8"],
    explanation: "Waiting times: 73→1, 74→1, 75→4 (the 76 on day 6, four days later), 71→2, 69→1, 72→1, 76→0, 73→0. Sum = 1+1+4+2+1+1 = 10. 11 counts the 76 day itself as waiting 1.",
    proof: () => {
      const t = [73, 74, 75, 71, 69, 72, 76, 73];
      return t.map((x, i) => { const j = t.findIndex((y, k) => k > i && y > x); return j < 0 ? 0 : j - i; }).reduce((a, b) => a + b, 0) === 10;
    },
  },
  {
    level: "Medium",
    type: "debugging",
    subtopic: "strict versus non-strict comparison",
    objective: "Predict the effect of using < instead of <= when popping equal values",
    q: "The code is meant to give each element's next STRICTLY greater value. What does it print?",
    code: `int[] a = {3, 3, 5};
int[] res = new int[3];
Deque<Integer> st = new ArrayDeque<>();
for (int i = 2; i >= 0; i--) {
    while (!st.isEmpty() && st.peek() < a[i]) st.pop();
    res[i] = st.isEmpty() ? -1 : st.peek();
    st.push(a[i]);
}
System.out.println(Arrays.toString(res));`,
    correct: "[3, 5, -1]",
    wrong: ["[5, 5, -1]", "[3, 3, -1]", "[5, 3, -1]"],
    explanation: "i = 2: stack empty, res[2] = -1, push 5. i = 1: peek 5 is not < 3, so res[1] = 5, push 3 (stack 3, 5). i = 0: peek is 3, and 3 < 3 is false, so the equal 3 stays and res[0] = 3 — not strictly greater. The loop must pop on <= so equal values are discarded: then res[0] = 5.",
    run: {
      lang: "java",
      program: java(`public static void main(String[] x) {\nint[] a = {3, 3, 5};\nint[] res = new int[3];\nDeque<Integer> st = new ArrayDeque<>();\nfor (int i = 2; i >= 0; i--) {\n    while (!st.isEmpty() && st.peek() < a[i]) st.pop();\n    res[i] = st.isEmpty() ? -1 : st.peek();\n    st.push(a[i]);\n}\nSystem.out.println(Arrays.toString(res));\n}`),
      expect: "[3, 5, -1]",
    },
  },
  {
    level: "Hard",
    type: "multi-step",
    subtopic: "largest rectangle in a histogram",
    objective: "Find the best rectangle using the nearest smaller bars on each side",
    q: "A histogram has bar heights 2, 1, 5, 6, 2, 3 (each bar is 1 wide). What is the area of the largest rectangle that fits inside it?",
    correct: "10",
    wrong: ["12", "9", "8"],
    explanation: "Bars 5 and 6 side by side allow height 5 over width 2 = 10. Height 2 across bars 5, 6, 2, 3 (width 4) gives 8; height 1 across all six gives 6. 12 is 6 × 2, which pretends the 6 bar is two wide.",
    proof: () => R.largestRectangle([2, 1, 5, 6, 2, 3]) === 10,
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "why the algorithm is O(n)",
    objective: "Explain linear time despite a loop inside a loop",
    q: "The next-greater algorithm has a while loop inside a for loop, yet runs in O(n). Which reason is correct?",
    correct: "Each element is pushed once and popped at most once, so all while-loop iterations together number at most n",
    wrong: ["The while loop executes at most twice per for-loop iteration", "The stack never holds more than log n elements at a time", "Sorted input makes the inner loop disappear for every element"],
    explanation: "Count the work per element, not per iteration: every element enters the stack once and leaves at most once, so the total number of pops over the whole run cannot exceed n. A single iteration can pop many elements, which is why 'at most twice' is wrong; the stack can hold n elements (a strictly increasing run).",
    source: SRC_GATE,
  },
  {
    level: "Hard",
    type: "multi-step",
    subtopic: "stack of indices",
    objective: "Maintain a monotonic stack of indices through a full scan",
    q: "For the prices 10, 4, 5, 90, 120, 80 the span algorithm keeps a stack of day indices (0-based) holding days whose price is larger than every later day's price seen so far, popping while the price at the top is ≤ today's price. After all six days have been processed, what does the stack contain, bottom to top?",
    correct: "[4, 5]",
    wrong: ["[3, 4, 5]", "[120, 80]", "[0, 4, 5]"],
    explanation: "Day 0 (10) → [0]. Day 1 (4) → [0,1]. Day 2 (5) pops day 1 (4 ≤ 5) → [0,2]. Day 3 (90) pops 2 and 0 → [3]. Day 4 (120) pops 3 → [4]. Day 5 (80) stays above 120 → [4,5]. It stores indices, not prices ([120, 80]), and day 3 was popped by day 4.",
    proof: () => {
      const p = [10, 4, 5, 90, 120, 80];
      const st: number[] = [];
      p.forEach((x, i) => { while (st.length && p[st[st.length - 1]] <= x) st.pop(); st.push(i); });
      return JSON.stringify(st) === "[4,5]";
    },
  },
  {
    level: "Hard",
    type: "multi-step",
    subtopic: "sum of subarray minimums",
    objective: "Add up subarray minimums by counting how many subarrays each element is the minimum of",
    q: "For the array [3, 1, 2, 4], consider every contiguous subarray and take its minimum. What is the sum of all those minimums?",
    correct: "17",
    wrong: ["14", "19", "22"],
    explanation: "Ten subarrays: [3]=3, [1]=1, [2]=2, [4]=4, [3,1]=1, [1,2]=1, [2,4]=2, [3,1,2]=1, [1,2,4]=1, [3,1,2,4]=1. Sum = 3+1+2+4+1+1+2+1+1+1 = 17. Equivalent shortcut: the element 1 is the minimum of 6 subarrays (6 × 1), 3 of 1, 2 of 2 (2 × 2) and 4 of 1.",
    proof: () => {
      const a = [3, 1, 2, 4];
      let t = 0;
      for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) t += Math.min(...a.slice(i, j + 1));
      return t === 17;
    },
  },
  {
    level: "Medium",
    type: "application",
    subtopic: "circular next greater element",
    objective: "Handle wrap-around by treating the array as circular",
    q: "In a circular array, the next greater element of a value may be found by wrapping past the end. For [3, 8, 4, 1, 2], what is the circular next-greater array (-1 if no element is greater)?",
    correct: "[8, -1, 8, 2, 3]",
    wrong: ["[8, -1, 8, 2, -1]", "[8, 8, 8, 2, 3]", "[8, -1, 8, 2, 8]"],
    explanation: "3 → 8. 8 → nothing in the whole circle is larger → -1. 4 → continue past 1, 2, wrap to 3 (not greater), then 8 → 8. 1 → 2. 2 → wrap to 3. Without wrap-around the last value would stay -1 (second option). 8 never has a greater element, so it cannot become 8.",
    proof: () => {
      const a = [3, 8, 4, 1, 2];
      const r = a.map((x, i) => { for (let d = 1; d < a.length; d++) { const y = a[(i + d) % a.length]; if (y > x) return y; } return -1; });
      return JSON.stringify(r) === "[8,-1,8,2,3]";
    },
  },
];

export const expressionEvaluation: CuratedQ[] = [
  {
    level: "Easy",
    type: "numerical",
    subtopic: "evaluating postfix",
    objective: "Evaluate a postfix expression with an operand stack, minding operand order",
    q: "Evaluate the postfix expression `6 2 3 + -`.",
    correct: "1",
    wrong: ["7", "-1", "11"],
    explanation: "Push 6, 2, 3. '+' pops 3 and 2 → pushes 5. '-' pops 5 (right operand) and 6 (left operand) → 6 − 5 = 1. Taking the operands the wrong way round gives 5 − 6 = −1; 7 evaluates ((6 − 2) + 3) as if it were left-to-right infix.",
    proof: () => R.evalPostfix("6 2 3 + -").value === 1,
  },
  {
    level: "Easy",
    type: "application",
    subtopic: "infix to postfix",
    objective: "Convert an infix expression using precedence",
    q: "Convert the infix expression `a + b * c` to postfix.",
    correct: "a b c * +",
    wrong: ["a b + c *", "a b * c +", "a b c + *"],
    explanation: "* has higher precedence than +, so b * c is grouped first: bc* , then a is added: a bc* + → a b c * +. 'a b + c *' is the postfix of (a + b) * c, i.e. the case where brackets are present.",
    proof: () => R.toPostfix("a + b * c") === "a b c * +",
  },
  {
    level: "Easy",
    type: "numerical",
    subtopic: "evaluating postfix",
    objective: "Evaluate a longer postfix expression step by step",
    q: "Evaluate the postfix expression `5 1 2 + 4 * + 3 -`.",
    correct: "14",
    wrong: ["29", "11", "17"],
    explanation: "5 1 2 + → 5 3; 4 * → 5 12; + → 17; 3 − → 14. That equals 5 + (1 + 2) · 4 − 3. 29 would result from adding before multiplying, (5 + 1 + 2) · 4 − 3; 11 ignores the multiplication order.",
    proof: () => R.evalPostfix("5 1 2 + 4 * + 3 -").value === 14,
  },
  {
    level: "Medium",
    type: "application",
    subtopic: "infix to postfix with brackets",
    objective: "Convert an infix expression with brackets and mixed operators",
    q: "Convert `(a + b) * c - d / e` to postfix.",
    correct: "a b + c * d e / -",
    wrong: ["a b + c d e / * -", "a b + c * d - e /", "a b c * + d e / -"],
    explanation: "(a + b) → ab+ ; * c → ab+c* ; d / e → de/ ; the final minus joins the two halves: ab+c* de/ − → a b + c * d e / -. The first wrong option multiplies c by d/e; the second subtracts d before dividing; the third ignores the brackets.",
    proof: () => R.toPostfix("( a + b ) * c - d / e") === "a b + c * d e / -",
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "right-associative operators",
    objective: "Apply right associativity to exponentiation",
    q: "With `^` meaning exponentiation (right associative), what is the value of `2 ^ 3 ^ 2`, and what is its postfix form?",
    correct: "512, postfix 2 3 2 ^ ^",
    wrong: ["64, postfix 2 3 ^ 2 ^", "512, postfix 2 3 ^ 2 ^", "64, postfix 2 3 2 ^ ^"],
    explanation: "Right associativity means 2 ^ (3 ^ 2) = 2 ^ 9 = 512; the postfix puts the inner operator first: 2 3 2 ^ ^. Treating ^ like + or * (left associative) gives (2 ^ 3) ^ 2 = 64 with postfix 2 3 ^ 2 ^. The mixed options pair the right value with the wrong postfix or vice versa.",
    proof: () => R.evalInfix("2 ^ 3 ^ 2") === 512 && R.toPostfix("2 ^ 3 ^ 2") === "2 3 2 ^ ^" && R.evalPostfix("2 3 2 ^ ^").value === 512,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "integer division in postfix",
    objective: "Respect truncating integer division when evaluating",
    q: "Using integer division (the quotient is truncated), evaluate the postfix expression `9 4 / 2 *`.",
    correct: "4",
    wrong: ["1", "18", "9"],
    explanation: "9 4 / → 9 / 4 = 2 (integer division). Then 2 2 * → 4. Evaluating with real numbers would give 4.5. '1' groups the expression as 9 / (4 · 2); '18' multiplies before dividing.",
    proof: () => R.evalPostfix("9 4 / 2 *").value === 4,
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "operand stack depth",
    objective: "Track the operand stack height and the final value together",
    q: "For the postfix expression `3 4 5 6 + * 7 - +`, what is the largest number of values on the operand stack at any moment, and what is the result?",
    correct: "Depth 4, result 40",
    wrong: ["Depth 3, result 40", "Depth 4, result 37", "Depth 6, result 40"],
    explanation: "Stack after each token: 3 → 1; 4 → 2; 5 → 3; 6 → 4 (the peak); + → 3 (5+6=11); * → 2 (4·11=44); 7 → 3; − → 2 (44−7=37); + → 1 (3+37=40). Depth 6 counts the six operands, ignoring that + and * shrink the stack as they go.",
    proof: () => { const r = R.evalPostfix("3 4 5 6 + * 7 - +"); return r.value === 40 && r.maxDepth === 4; },
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "prefix evaluation",
    objective: "Evaluate a prefix expression by scanning right to left",
    q: "Evaluate the prefix expression `- * + 3 4 5 / 8 2`.",
    correct: "31",
    wrong: ["13", "7", "39"],
    explanation: "Scan from the right: 2, 8 then '/' → 8 / 2 = 4; 5, 4 3 '+' → 3 + 4 = 7; '*' → 7 · 5 = 35; '-' → 35 − 4 = 31. That is (3 + 4) · 5 − 8 / 2. 13 comes from reading the operators left to right as ((3 + 4) · 5 − 8) / 2 truncated.",
    proof: () => R.evalPrefix("- * + 3 4 5 / 8 2") === 31,
  },
  {
    level: "Hard",
    type: "application",
    subtopic: "associativity in conversion",
    objective: "Convert an expression mixing left- and right-associative operators",
    q: "Convert `a - b - c ^ d ^ e` to postfix, where - is left associative and ^ is right associative with the highest precedence.",
    correct: "a b - c d e ^ ^ -",
    wrong: ["a b - c d ^ e ^ -", "a b c d e ^ ^ - -", "a b - c ^ d ^ e -"],
    explanation: "Left-associative minus: (a − b) first → a b -. The power chain is right associative: c ^ (d ^ e) → c d e ^ ^. The remaining subtraction joins them: a b - (c d e ^ ^) - → a b - c d e ^ ^ -. 'a b - c d ^ e ^ -' treats the power as left associative.",
    proof: () => R.toPostfix("a - b - c ^ d ^ e") === "a b - c d e ^ ^ -",
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "operator stack height during conversion",
    objective: "Track the operator stack through an infix to postfix conversion",
    q: "During the conversion of `a + b * ( c - d ) ^ e / f` to postfix (shunting-yard with an operator stack, brackets included), what is the maximum number of symbols on the operator stack at once?",
    correct: "4",
    wrong: ["3", "5", "6"],
    explanation: "Stack (bottom to top): + ; + * ; + * ( ; + * ( − → 4 here, the peak ( ')' then pops − and ( ); + * ^ ; then / pops ^ and * (equal precedence, left associative) leaving + /. The bracket counts as a symbol on the stack while it is open. Not counting the bracket gives 3.",
    proof: () => {
      const toks = ["a", "+", "b", "*", "(", "c", "-", "d", ")", "^", "e", "/", "f"];
      const prec: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
      const ops: string[] = [];
      let max = 0;
      for (const t of toks) {
        if (/[a-z]/.test(t)) continue;
        if (t === "(") ops.push(t);
        else if (t === ")") { while (ops[ops.length - 1] !== "(") ops.pop(); ops.pop(); }
        else {
          while (ops.length && ops[ops.length - 1] !== "(" && (prec[ops[ops.length - 1]] > prec[t] || (prec[ops[ops.length - 1]] === prec[t] && t !== "^"))) ops.pop();
          ops.push(t);
        }
        max = Math.max(max, ops.length);
      }
      return max === 4;
    },
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "precedence and associativity",
    objective: "Evaluate by precedence, not left to right",
    q: "With the usual precedence (^ above * and /, above + and -) and integer division, what is the value of `7 - 3 * 2 ^ 2 / 4 + 1`?",
    correct: "5",
    wrong: ["17", "-1", "3"],
    explanation: "2 ^ 2 = 4 first. Then 3 * 4 = 12, then 12 / 4 = 3 (same precedence, left to right). Finally 7 − 3 + 1 = 5. Evaluating strictly left to right gives ((((7−3)·2)^2)/4)+1 = 17; grouping (3·2)^2 first gives −1.",
    proof: () => R.evalInfix("7 - 3 * 2 ^ 2 / 4 + 1") === 5,
  },
  {
    level: "Hard",
    type: "debugging",
    subtopic: "operand order when popping",
    objective: "Predict the result of a postfix evaluator that pops its operands in the wrong order",
    q: "This evaluator is run on the postfix expression `10 4 3 - -`. What does it return?",
    code: `int eval(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String t : tokens) {
        if (t.equals("-")) {
            int a = st.pop();
            int b = st.pop();
            st.push(a - b);
        } else {
            st.push(Integer.parseInt(t));
        }
    }
    return st.pop();
}`,
    correct: "-11",
    wrong: ["9", "11", "-9"],
    explanation: "The first value popped is the RIGHT operand, but the code treats it as the left one. Tokens: push 10, 4, 3. First '-': a = 3, b = 4 → pushes 3 − 4 = −1 (should be 4 − 3 = 1). Second '-': a = −1, b = 10 → pushes −1 − 10 = −11. The correct answer would be 10 − (4 − 3) = 9.",
    run: {
      lang: "java",
      program: java(`static int eval(String[] tokens) {\n    Deque<Integer> st = new ArrayDeque<>();\n    for (String t : tokens) {\n        if (t.equals("-")) {\n            int a = st.pop();\n            int b = st.pop();\n            st.push(a - b);\n        } else {\n            st.push(Integer.parseInt(t));\n        }\n    }\n    return st.pop();\n}\npublic static void main(String[] x) { System.out.println(eval("10 4 3 - -".split(" "))); }`),
      expect: "-11",
    },
  },
];

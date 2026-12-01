// DSA · Queue module: written question by question; answers are recomputed by scripts/verify-curated.ts.
import type { CuratedQ } from "./types";
import * as R from "./reference";

const SRC = "Original; pattern from the GATE CSE data-structures syllabus";
const java = (body: string) => `import java.util.*;\npublic class Main {\n${body}\n}`;

export const queueBasics: CuratedQ[] = [
  {
    level: "Easy",
    type: "multi-step",
    subtopic: "FIFO trace",
    objective: "Trace enqueue and dequeue and read the front of a queue",
    q: "Start with an empty queue and perform: enqueue 5, enqueue 8, dequeue, enqueue 3, dequeue, enqueue 7. What is at the front now, and how many values remain?",
    correct: "front = 3, 2 values remain",
    wrong: ["front = 8, 2 values remain", "front = 3, 3 values remain", "front = 7, 2 values remain"],
    explanation: "Queue (front on the left): [5] → [5,8] → dequeue removes 5 → [8] → [8,3] → dequeue removes 8 → [3] → [3,7]. The front is 3 and two values remain. Answering 8 forgets the second dequeue; 7 mistakes the newest value for the front, which is how a stack would behave.",
    proof: () => {
      const q: number[] = [];
      q.push(5, 8);
      q.shift();
      q.push(3);
      q.shift();
      q.push(7);
      return q[0] === 3 && q.length === 2;
    },
  },
  {
    level: "Easy",
    type: "code-output",
    subtopic: "poll versus remove on an empty queue",
    objective: "Know how Java's Queue methods behave when the queue is empty",
    q: "What does this program print?",
    code: `Queue<Integer> q = new LinkedList<>();
System.out.println(q.poll());
try {
    q.remove();
} catch (Exception e) {
    System.out.println(e.getClass().getSimpleName());
}`,
    correct: "null, then NoSuchElementException",
    wrong: ["null twice", "NoSuchElementException twice", "null, then EmptyStackException"],
    explanation: "Queue offers two styles of method. poll(), peek() and offer() signal trouble with a special value (null or false); remove(), element() and add() throw an exception. poll() on an empty queue returns null; remove() throws NoSuchElementException. EmptyStackException belongs to java.util.Stack.",
    run: {
      lang: "java",
      program: java(`public static void main(String[] a) {\nQueue<Integer> q = new LinkedList<>();\nSystem.out.println(q.poll());\ntry {\n    q.remove();\n} catch (Exception e) {\n    System.out.println(e.getClass().getSimpleName());\n}\n}`),
      expect: "null\nNoSuchElementException",
    },
  },
  {
    level: "Easy",
    type: "numerical",
    subtopic: "circular index arithmetic",
    objective: "Use the modulo operator to wrap an array index",
    q: "A circular queue uses an array of 8 cells. `rear` is the index where the next value will be stored, and each enqueue does rear = (rear + 1) % 8. If rear is currently 6, what is rear after 3 more enqueues?",
    correct: "1",
    wrong: ["9", "0", "2"],
    explanation: "Apply the formula three times: 6 → 7 → 0 → 1. In one step: (6 + 3) % 8 = 9 % 8 = 1. 9 forgets to wrap; 0 and 2 are off-by-one slips from counting the wrap itself as an extra step.",
    proof: () => (6 + 3) % 8 === 1,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "counting elements in a circular queue",
    objective: "Compute the number of stored elements from front and rear when the indexes have wrapped",
    q: "A circular queue has 8 cells. `front` is the index of the first element and `rear` is the index of the next free cell; the queue is empty when front == rear (one cell is always kept unused). If front = 5 and rear = 2, how many elements are stored?",
    correct: "5",
    wrong: ["3", "6", "4"],
    explanation: "rear has wrapped past the end of the array, so rear − front is negative. Add the size: (2 − 5 + 8) % 8 = 5. The elements sit at indexes 5, 6, 7, 0, 1. Answering 3 takes the plain difference without wrapping.",
    proof: () => (2 - 5 + 8) % 8 === 5,
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "circular queue with one empty slot",
    objective: "Simulate a circular queue that keeps one cell empty, including refused enqueues",
    q: "A circular queue has 5 cells and keeps one empty (so it holds at most 4 values); it is full when (rear + 1) % 5 == front. Starting empty with front = rear = 0, four enqueues, one dequeue, then two more enqueues are attempted. How many of the attempted enqueues are refused, and what are front and rear at the end?",
    correct: "1 refused; front = 1, rear = 0",
    wrong: ["0 refused; front = 1, rear = 1", "1 refused; front = 0, rear = 4", "2 refused; front = 1, rear = 0"],
    explanation: "Four enqueues fill cells 0–3, so rear = 4 and the queue is full: (4 + 1) % 5 == 0 == front. The dequeue moves front to 1. The next enqueue stores at cell 4 and rear wraps to 0. The last enqueue finds (0 + 1) % 5 == 1 == front, so it is refused. Result: 1 refused, front 1, rear 0. Treating all five cells as usable gives 0 refused.",
    proof: () => {
      const r = R.circularQueue(5, ["e", "e", "e", "e", "d", "e", "e"]);
      return r.refused === 1 && r.front === 1 && r.rear === 0;
    },
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "Josephus problem with a queue",
    objective: "Simulate a rotating queue to find the last survivor",
    q: "Seven people numbered 1 to 7 stand in a queue. Repeatedly, the front person is moved to the back twice and then the next person (the third) leaves for good. This continues until one person is left. Who is the survivor?",
    correct: "4",
    wrong: ["7", "1", "5"],
    explanation: "Queue 1 2 3 4 5 6 7: rotate 1, 2, remove 3 → 4 5 6 7 1 2. Rotate 4, 5, remove 6 → 7 1 2 4 5. Rotate 7, 1, remove 2 → 4 5 7 1. Rotate 4, 5, remove 7 → 1 4 5. Rotate 1, 4, remove 5 → 1 4. Counting three in a queue of two goes 1, 4, 1, so 1 leaves. Removal order 3, 6, 2, 7, 5, 1; the survivor is 4. Guessing 7, the last number, is the usual slip.",
    source: SRC,
    proof: () => R.josephus(7, 3) === 4,
  },
  {
    level: "Medium",
    type: "scenario",
    subtopic: "why a plain array queue needs to wrap",
    objective: "Explain why a non-wrapping array queue reports full when it still has free cells",
    q: "A queue is stored in an array of 5 cells. `front` and `rear` only ever increase; nothing wraps. Five values are enqueued, three are dequeued, and one more enqueue is attempted. What happens?",
    correct: "Overflow is reported even though 3 cells at the front are empty",
    wrong: ["The value is stored at index 0 automatically", "The value is stored at index 5 because the array grows", "Underflow is reported because the queue was emptied"],
    explanation: "Dequeues advance front but free cells are never reused: rear is already at the end of the array, so the enqueue fails although indexes 0, 1, 2 are empty. This wasted space is exactly what a circular queue fixes by wrapping with (rear + 1) % size.",
  },
  {
    level: "Medium",
    type: "scenario",
    subtopic: "BFS queue contents",
    objective: "Follow the queue during a breadth-first search",
    q: "BFS starts at A on this graph, where each node lists its neighbours in this order: A→B,C; B→D; C→D,E; D→F; E→F. A node is marked visited when it is enqueued. After A and then B have been dequeued and their unvisited neighbours enqueued, what does the queue hold from front to back?",
    correct: "C, D",
    wrong: ["B, C, D", "C, D, E", "D, C"],
    explanation: "Start [A]. Dequeue A, enqueue B and C → [B, C]. Dequeue B, enqueue its unvisited neighbour D → [C, D]. C has not been dequeued yet, so E and the second route to D are not seen. The queue keeps arrival order (front to back), so 'D, C' would be a stack's order.",
    proof: () => {
      const adj: Record<string, string[]> = { A: ["B", "C"], B: ["D"], C: ["D", "E"], D: ["F"], E: ["F"], F: [] };
      const q = ["A"];
      const seen = new Set(["A"]);
      for (let i = 0; i < 2; i++) {
        const u = q.shift()!;
        for (const v of adj[u]) {
          if (seen.has(v)) continue;
          seen.add(v);
          q.push(v);
        }
      }
      return q.join(", ") === "C, D";
    },
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "circular queue with a count variable",
    objective: "Locate the last element and the next free cell from front and count",
    q: "A circular queue of 6 cells tracks `front` and `count` (all 6 cells are usable). front = 4 and count = 5. At which index is the last element stored, and where will the next enqueue go?",
    correct: "last element at index 2; next enqueue at index 3",
    wrong: ["last element at index 3; next enqueue at index 4", "last element at index 9; next enqueue at index 10", "last element at index 2; next enqueue at index 2"],
    explanation: "Elements occupy count consecutive cells starting at front, wrapping: indexes 4, 5, 0, 1, 2. The last element is at (front + count − 1) % 6 = 8 % 6 = 2. The next enqueue goes to (front + count) % 6 = 9 % 6 = 3. The unwrapped values 9 and 10 forget the modulo; the answer 'next at 2' would overwrite the last element.",
    proof: () => (4 + 5 - 1) % 6 === 2 && (4 + 5) % 6 === 3,
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "cost of an array queue that shifts",
    objective: "Sum the element moves of a queue whose dequeue shifts everything left",
    q: "A queue is an array in which dequeue removes the first element and then shifts every remaining element one place left. 100 values are enqueued, then all 100 are dequeued. How many single-element moves does the shifting perform in total?",
    correct: "4950",
    wrong: ["5050", "10000", "100"],
    explanation: "The first dequeue shifts 99 elements, the next 98, and so on down to 0 for the last: 99 + 98 + … + 1 + 0 = 99·100/2 = 4950. 5050 counts a 100th shift for a queue that is already empty after the last removal; 10000 assumes every dequeue shifts all 100; 100 counts only the dequeues. This O(n²) behaviour is why queues use a moving front index or a circular layout instead.",
    proof: () => {
      let n = 100;
      let moves = 0;
      while (n > 0) { moves += n - 1; n--; }
      return moves === 4950;
    },
  },
  {
    level: "Hard",
    type: "application",
    subtopic: "round-robin scheduling with a queue",
    objective: "Use a ready queue to compute completion time under round robin",
    q: "Three processes P1, P2, P3 with CPU bursts of 5, 3 and 8 ms all arrive at time 0 in that order. Round-robin scheduling with a 2 ms quantum keeps a ready queue (a preempted process goes to the back). At what time does P2 finish?",
    correct: "9 ms",
    wrong: ["7 ms", "5 ms", "11 ms"],
    explanation: "Timeline: P1 runs 0–2 (3 left), P2 2–4 (1 left), P3 4–6 (6 left), P1 6–8 (1 left), P2 8–9 (finishes), so P2 completes at 9 ms. 5 ms is P2's finish if it ran alone after P1's first slice; 7 ms forgets P1's second turn; 11 ms counts a P3 slice that has not happened yet.",
    source: "Original; pattern from the GATE CSE operating-systems syllabus",
    proof: () => {
      const rem = [5, 3, 8];
      const done = [0, 0, 0];
      let t = 0;
      const q = [0, 1, 2];
      while (q.length) {
        const i = q.shift()!;
        const run = Math.min(2, rem[i]);
        t += run;
        rem[i] -= run;
        if (rem[i]) q.push(i);
        else done[i] = t;
      }
      return done[1] === 9;
    },
  },
  {
    level: "Hard",
    type: "multi-step",
    subtopic: "reversing part of a queue with a stack",
    objective: "Combine a stack and a queue to reverse the first k elements",
    q: "A queue holds 1, 2, 3, 4, 5, 6 (front first). To reverse the first 4 elements: dequeue 4 items onto a stack, pop them all and enqueue each; then dequeue and re-enqueue the remaining 2 original items (5 and 6) so they end up behind the reversed block. What is the final queue, front to back?",
    correct: "4, 3, 2, 1, 5, 6",
    wrong: ["5, 6, 4, 3, 2, 1", "1, 2, 3, 4, 5, 6", "6, 5, 4, 3, 2, 1"],
    explanation: "Dequeue 1–4 onto the stack (top is 4); the queue is [5, 6]. Popping and enqueueing gives [5, 6, 4, 3, 2, 1]. Moving 5 and 6 from the front to the back yields [4, 3, 2, 1, 5, 6]. Skipping the last step leaves the unreversed part in front; skipping the stack leaves the order unchanged.",
    proof: () => {
      const q = [1, 2, 3, 4, 5, 6];
      const st: number[] = [];
      for (let i = 0; i < 4; i++) st.push(q.shift()!);
      while (st.length) q.push(st.pop()!);
      for (let i = 0; i < 2; i++) q.push(q.shift()!);
      return q.join(", ") === "4, 3, 2, 1, 5, 6";
    },
  },
];

export const dequeSlidingWindow: CuratedQ[] = [
  {
    level: "Easy",
    type: "numerical",
    subtopic: "number of windows",
    objective: "Count the windows of size k in an array of length n",
    q: "How many sliding windows of size 3 does an array of length 8 contain?",
    correct: "6",
    wrong: ["8", "3", "5"],
    explanation: "A window of size k starts at indexes 0 through n − k, so there are n − k + 1 = 8 − 3 + 1 = 6 windows. 8 counts one per element; 5 is n − k.",
    proof: () => 8 - 3 + 1 === 6,
  },
  {
    level: "Easy",
    type: "conceptual",
    subtopic: "why the deque stores indices",
    objective: "Explain why indices rather than values go into the deque",
    q: "In the deque method for sliding window maximum, why does the deque store indices instead of the values themselves?",
    correct: "To tell when the front element has slid out of the window, while the value can still be read from the array",
    wrong: ["Indices take less memory than values, so the loop runs faster", "Values cannot be compared directly, but indices can be", "The maximum of the window is the largest index in the deque"],
    explanation: "An element expires when its index is ≤ i − k; with values alone you could not tell which occurrence left the window (duplicates!). The value is recovered with a[index]. Memory size and comparability are not the reason.",
  },
  {
    level: "Easy",
    type: "multi-step",
    subtopic: "deque contents",
    objective: "Maintain the decreasing deque after each element",
    q: "For a = [1, 3, -1] with window size 3, the deque keeps indices whose values decrease from front to back, removing from the back every index whose value is ≤ the new value. What are the deque's contents (indices, front to back) after index 2 has been processed?",
    correct: "[1, 2]",
    wrong: ["[0, 1, 2]", "[2]", "[1]"],
    explanation: "Index 0 (value 1) is added: [0]. Index 1 (value 3) removes index 0 because 1 ≤ 3: [1]. Index 2 (value −1) is smaller than 3, so nothing is removed: [1, 2]. The front, index 1, holds the window maximum 3.",
    proof: () => {
      const a = [1, 3, -1];
      const dq: number[] = [];
      a.forEach((x, i) => { while (dq.length && a[dq[dq.length - 1]] <= x) dq.pop(); dq.push(i); });
      return JSON.stringify(dq) === "[1,2]";
    },
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "window maxima",
    objective: "Compute every window maximum by hand and combine them",
    q: "For [4, 2, 12, 3, 8, 1, 7] and window size 3, add up the maximum of every window. What is the total?",
    correct: "52",
    wrong: ["48", "56", "44"],
    explanation: "Windows: [4,2,12] → 12, [2,12,3] → 12, [12,3,8] → 12, [3,8,1] → 8, [8,1,7] → 8. Sum: 12 + 12 + 12 + 8 + 8 = 52. Adding the windows' minimums or dropping one window produces the near answers.",
    proof: () => R.slidingMax([4, 2, 12, 3, 8, 1, 7], 3).reduce((a, b) => a + b, 0) === 52,
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "operations from the back",
    objective: "Count the removals from the back of the deque in a full run",
    q: "Run the deque method on [5, 4, 3, 2, 1, 6] with window size 3. Removals of expired indexes from the front are not counted. How many indexes are removed from the BACK during the whole run?",
    correct: "2",
    wrong: ["0", "3", "5"],
    explanation: "Deque states: [0], [0,1], [0,1,2]; at i = 3 index 0 expires from the front and 3 is added: [1,2,3]; at i = 4 index 1 expires: [2,3,4]. At i = 5 index 2 expires from the front, then the value 6 is larger than the values at indexes 4 and 3, so those two leave from the BACK, leaving [5]. That is 2 back removals. Counting the expired front index as well gives 3.",
    proof: () => {
      const a = [5, 4, 3, 2, 1, 6];
      const k = 3;
      const dq: number[] = [];
      let back = 0;
      a.forEach((x, i) => {
        if (dq.length && dq[0] <= i - k) dq.shift();
        while (dq.length && a[dq[dq.length - 1]] <= x) { dq.pop(); back++; }
        dq.push(i);
      });
      return back === 2;
    },
  },
  {
    level: "Medium",
    type: "debugging",
    subtopic: "off-by-one when expiring the front",
    objective: "Find the window-boundary bug that keeps an expired maximum",
    q: "The code is meant to print the maximum of each window of size 3. What does it actually print?",
    code: `int[] a = {9, 1, 1, 1, 2};
int k = 3;
Deque<Integer> dq = new ArrayDeque<>();   // indices
List<Integer> out = new ArrayList<>();
for (int i = 0; i < a.length; i++) {
    while (!dq.isEmpty() && a[dq.peekLast()] < a[i]) dq.pollLast();
    dq.offerLast(i);
    if (dq.peekFirst() < i - k) dq.pollFirst();
    if (i >= k - 1) out.add(a[dq.peekFirst()]);
}
System.out.println(out);`,
    correct: "[9, 9, 2]",
    wrong: ["[9, 1, 2]", "[9, 1, 1]", "[9, 9, 1]"],
    explanation: "The window ending at i covers indexes i − k + 1 … i, so index i − k has just expired and must be removed: the test should be dq.peekFirst() <= i − k. With < the 9 at index 0 survives one step too long. Window 2 (indexes 1–3) therefore reports 9 instead of 1. The correct output is [9, 1, 2]; the buggy one is [9, 9, 2].",
    run: {
      lang: "java",
      program: java(`public static void main(String[] x) {\nint[] a = {9, 1, 1, 1, 2};\nint k = 3;\nDeque<Integer> dq = new ArrayDeque<>();\nList<Integer> out = new ArrayList<>();\nfor (int i = 0; i < a.length; i++) {\n    while (!dq.isEmpty() && a[dq.peekLast()] < a[i]) dq.pollLast();\n    dq.offerLast(i);\n    if (dq.peekFirst() < i - k) dq.pollFirst();\n    if (i >= k - 1) out.add(a[dq.peekFirst()]);\n}\nSystem.out.println(out);\n}`),
      expect: "[9, 9, 2]",
    },
  },
  {
    level: "Medium",
    type: "numerical",
    subtopic: "work bound versus rescanning",
    objective: "Bound the deque method's operations by counting pushes and pops",
    q: "n = 100,000 numbers and a window size of k = 1,000. Rescanning every window costs about n · k comparisons. The deque method pushes each index once and removes it at most once. What is the most deque operations (pushes plus removals) it can perform?",
    correct: "200,000",
    wrong: ["100,000,000", "1,000,000", "100,000"],
    explanation: "Each of the 100,000 indexes is pushed once and removed at most once (from the back by a larger value, or from the front by expiry): at most 2n = 200,000 operations, independent of k. 100,000,000 is the rescanning cost n · k; 1,000,000 would be n·log₂ k, the cost of a heap-based approach; 100,000 counts only the pushes.",
    proof: () => 2 * 100000 === 200000,
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "deque state mid-run",
    objective: "Read the deque after a large element clears it",
    q: "For a = [1, 3, -1, -3, 5, 3, 6, 7] and k = 3, with the usual rules (expire front indexes ≤ i − k, then remove from the back while the value is ≤ the new one, then add i), what does the deque hold after index 4 has been processed?",
    correct: "[4]",
    wrong: ["[2, 3, 4]", "[1, 4]", "[4, 5]"],
    explanation: "After index 3 the deque is [1, 2, 3] (values 3, −1, −3). At index 4: index 1 expires (1 ≤ 4 − 3); the new value 5 is larger than −3 and −1, so indexes 3 and 2 leave from the back. Only [4] remains, and the window maximum for indexes 2–4 is a[4] = 5.",
    proof: () => {
      const a = [1, 3, -1, -3, 5, 3, 6, 7];
      const dq: number[] = [];
      for (let i = 0; i <= 4; i++) {
        if (dq.length && dq[0] <= i - 3) dq.shift();
        while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();
        dq.push(i);
      }
      return JSON.stringify(dq) === "[4]";
    },
  },
  {
    level: "Hard",
    type: "conceptual",
    subtopic: "deque invariant",
    objective: "State the invariant that makes the front the window maximum",
    q: "In the sliding-window-maximum deque (which removes from the back every value ≤ the new one), which statement is always true?",
    correct: "Values strictly decrease from front to back, so the front is the window maximum",
    wrong: ["Values increase from front to back, so the back is the window maximum", "Indexes decrease from front to back, so the front is the newest element", "Values are in no particular order and only the front is checked"],
    explanation: "Every time a larger value arrives, smaller ones at the back are discarded, so what remains is decreasing from front to back and the front always holds the largest value of the window. Indexes increase from front to back, because elements are appended in order.",
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "two deques: longest subarray within a limit",
    objective: "Apply the window idea to a max-minus-min constraint",
    q: "For [10, 1, 2, 4, 7, 2], find the length of the longest contiguous subarray in which (maximum − minimum) ≤ 5.",
    correct: "4",
    wrong: ["3", "5", "2"],
    explanation: "[2, 4, 7, 2] has max 7 and min 2, difference 5, so length 4 is valid. Extending left to include 1 makes the difference 6, and including 10 breaks it more. The other length-4 and length-3 windows such as [1, 2, 4] are shorter or equal. Tracking the maximum and the minimum of a window together uses one decreasing and one increasing deque.",
    proof: () => {
      const a = [10, 1, 2, 4, 7, 2];
      let best = 0;
      for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) {
        const s = a.slice(i, j + 1);
        if (Math.max(...s) - Math.min(...s) <= 5) best = Math.max(best, j - i + 1);
      }
      return best === 4;
    },
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "worst-case deque size",
    objective: "Identify the input that keeps the deque as large as possible",
    q: "Which input makes the deque hold k indexes at the same time (its largest possible size) in the sliding-window-maximum method that removes values ≤ the new value?",
    correct: "A strictly decreasing array",
    wrong: ["A strictly increasing array", "An array where all elements are equal", "An array that alternates between a large and a small value"],
    explanation: "A decreasing array never removes anything from the back, so all k indexes of the window stay: size k. Increasing input clears the deque each time (size 1). With the ≤ rule equal values are removed too, so equal elements also keep size 1. Alternating values remove every other element.",
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "alternative: heap with lazy deletion",
    objective: "Compare the deque solution with a heap-based solution",
    q: "A different solution keeps a max-heap of (value, index) pairs, and before reading the maximum it discards top entries whose index is outside the window. What is its time complexity for n elements?",
    correct: "O(n log n)",
    wrong: ["O(n)", "O(n · k)", "O(k log n)"],
    explanation: "Every element is pushed into the heap (O(log n) each) and removed at most once, so the total is O(n log n). The deque solution avoids the log factor by exploiting that a smaller older element can never become the maximum, giving O(n).",
    source: SRC,
  },
];

export const queueUsingStacks: CuratedQ[] = [
  {
    level: "Easy",
    type: "multi-step",
    subtopic: "two-stack queue trace",
    objective: "Trace values between the input and output stacks",
    q: "A queue is built from stacks `in` and `out`. enqueue pushes onto `in`; dequeue pops from `out`, first moving ALL of `in` onto `out` if `out` is empty. After enqueue(1), enqueue(2), enqueue(3) and one dequeue(), what do the stacks hold (bottom to top)?",
    correct: "in is empty; out holds 3, 2",
    wrong: ["in holds 1, 2, 3; out is empty", "in holds 2, 3; out holds 1", "in is empty; out holds 2, 3"],
    explanation: "After three enqueues: in = [1, 2, 3]. The dequeue finds out empty, moves everything over (reversing it): out = [3, 2, 1] with 1 on top, then pops 1. Left: in = [] and out = [3, 2] with 2 on top, so the next dequeue returns 2. 'out holds 2, 3' has the order reversed again.",
    proof: () => {
      const r = R.twoStackQueue([1, 2, 3, "d"]);
      return r.out[0] === 1 && r.inLeft.length === 0 && r.outLeft.join(", ") === "3, 2";
    },
  },
  {
    level: "Easy",
    type: "conceptual",
    subtopic: "why two stacks give FIFO",
    objective: "Explain why moving items between two stacks restores arrival order",
    q: "Why does moving all items from the `in` stack to the `out` stack make dequeue return the oldest item?",
    correct: "Moving reverses the order once more, so the oldest item, which was at the bottom of `in`, lands on top of `out`",
    wrong: ["Moving sorts the items so the smallest is on top", "The oldest item is always already on top of `in`", "Popping from two stacks cancels out their LIFO behaviour automatically"],
    explanation: "A stack reverses arrival order (newest on top). Pouring it into a second stack reverses that again, so the oldest item ends up on top, ready to pop first. Nothing is sorted, and the oldest item starts at the bottom, not the top, of `in`.",
  },
  {
    level: "Easy",
    type: "numerical",
    subtopic: "counting stack operations",
    objective: "Count every push and pop for one enqueue-heavy sequence",
    q: "Using the two-stack queue (move everything when `out` is empty), 5 values are enqueued and then 1 dequeue is performed. How many stack operations (pushes plus pops, both stacks) happen in total?",
    correct: "16",
    wrong: ["11", "6", "15"],
    explanation: "5 pushes onto `in`. The dequeue moves 5 values: 5 pops from `in` and 5 pushes onto `out` (10 operations), then pops the answer from `out` (1). Total 5 + 10 + 1 = 16. 11 forgets the pushes onto `out`; 6 counts only the user-visible operations.",
    proof: () => R.twoStackQueue([1, 2, 3, 4, 5, "d"]).stackOps === 16,
  },
  {
    level: "Medium",
    type: "multi-step",
    subtopic: "interleaved operations",
    objective: "Count stack operations over a mixed sequence",
    q: "The two-stack queue (move everything only when `out` is empty) runs: enqueue 1, enqueue 2, dequeue, enqueue 3, dequeue, enqueue 4, enqueue 5, dequeue, dequeue. What is the total number of pushes and pops on both stacks?",
    correct: "19",
    wrong: ["16", "18", "24"],
    explanation: "Count per step: E1 1, E2 1, D moves 2 items (4 ops) + pop = 5, E3 1, D pops 2 directly = 1, E4 1, E5 1, D moves 3 items (6 ops) + pop = 7, D pops directly = 1. Sum: 1+1+5+1+1+1+1+7+1 = 19. The values dequeued are 1, 2, 3, 4 in order.",
    proof: () => R.twoStackQueue([1, 2, "d", 3, "d", 4, 5, "d", "d"]).stackOps === 19,
  },
  {
    level: "Medium",
    type: "analytical",
    subtopic: "operations per element",
    objective: "Find how many stack operations one element causes in its lifetime",
    q: "In the two-stack queue, what is the largest number of stack operations (pushes and pops on both stacks) that any single element can ever cause between being enqueued and being dequeued?",
    correct: "4",
    wrong: ["2", "3", "n"],
    explanation: "An element is pushed onto `in` once, popped from `in` once when moved, pushed onto `out` once, and popped from `out` once. Because it is moved at most once, that is exactly 4. This fixed cost per element is why the amortised cost per operation is constant even though one dequeue can be expensive.",
    source: SRC,
  },
  {
    level: "Medium",
    type: "debugging",
    subtopic: "moving on every dequeue",
    objective: "Predict the wrong order produced by a transfer that ignores a non-empty out stack",
    q: "This queue moves everything from `in` to `out` on every dequeue, even if `out` still has items. enqueue(1), enqueue(2), dequeue(), enqueue(3) have been called. What does the next dequeue() return?",
    code: `void enqueue(int x) { in.push(x); }
int dequeue() {
    while (!in.isEmpty()) out.push(in.pop());
    return out.pop();
}`,
    correct: "3",
    wrong: ["2", "1", "It throws an exception"],
    explanation: "First dequeue: in = [1, 2] is moved, so out = [2, 1] (1 on top); it returns 1, leaving out = [2]. After enqueue(3), in = [3]. This dequeue moves 3 on top of 2: out = [2, 3] and pops 3, jumping the queue. A correct queue moves only when `out` is empty and returns 2.",
    run: {
      lang: "java",
      program: java(`static Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();\nstatic void enqueue(int x) { in.push(x); }\nstatic int dequeue() {\n    while (!in.isEmpty()) out.push(in.pop());\n    return out.pop();\n}\npublic static void main(String[] a) {\n    enqueue(1); enqueue(2); dequeue(); enqueue(3);\n    System.out.println(dequeue());\n}`),
      expect: "3",
    },
  },
  {
    level: "Medium",
    type: "application",
    subtopic: "stack from a queue",
    objective: "Make a queue behave like a stack by rotating on push",
    q: "A stack is built from one queue: push(x) enqueues x and then moves the previous elements, one by one from the front to the back, so x ends up at the front. After push(1), push(2), push(3), what does the queue hold from front to back?",
    correct: "3, 2, 1",
    wrong: ["1, 2, 3", "3, 1, 2", "2, 3, 1"],
    explanation: "push(1): [1]. push(2): enqueue → [1, 2], rotate the 1 older element → [2, 1]. push(3): enqueue → [2, 1, 3], rotate the 2 older elements → [1, 3, 2] → [3, 2, 1]. Now pop() is just a dequeue and returns 3. Rotating only once leaves 3, 1, 2.",
    proof: () => {
      const q: number[] = [];
      for (const x of [1, 2, 3]) {
        const n = q.length;
        q.push(x);
        for (let i = 0; i < n; i++) q.push(q.shift()!);
      }
      return q.join(", ") === "3, 2, 1";
    },
  },
  {
    level: "Medium",
    type: "analytical",
    subtopic: "one stack and recursion",
    objective: "Account for the hidden call stack in a recursive dequeue",
    q: "A queue is built from a single stack: dequeue pops everything recursively, remembers the bottom item as the result, and pushes the others back on the way out. What does one dequeue cost?",
    correct: "O(n) time and O(n) space on the call stack",
    wrong: ["O(1) time and O(1) space with only one stack in use", "O(n) time but O(1) extra space", "O(log n) time and O(log n) space"],
    explanation: "To reach the bottom item the recursion goes n levels deep, so the time is O(n) and the call stack holds n frames: the 'second stack' is hidden in recursion. Using one explicit stack does not make the space constant, because recursion consumes memory.",
  },
  {
    level: "Hard",
    type: "numerical",
    subtopic: "worst case of a single dequeue",
    objective: "Compute the cost of the one expensive dequeue",
    q: "1000 values are enqueued into the two-stack queue, and then a single dequeue is performed. How many stack operations does that one dequeue perform (counting pops from `in`, pushes onto `out`, and its final pop)?",
    correct: "2001",
    wrong: ["1001", "1000", "3001"],
    explanation: "Moving all 1000 values costs 1000 pops plus 1000 pushes = 2000 operations, then one more pop returns the value: 2001. This is why a single dequeue is O(n) in the worst case, even though the cost averages to O(1) per operation over a long run.",
    proof: () => R.twoStackQueue([...Array.from({ length: 1000 }, (_, i) => i), "d"]).stackOps - 1000 === 2001,
  },
  {
    level: "Hard",
    type: "code-output",
    subtopic: "interleaved enqueue and dequeue",
    objective: "Confirm FIFO order holds across interleaved operations",
    q: "What does this Python program print?",
    code: `class Q:
    def __init__(self):
        self.a, self.b = [], []
    def put(self, x):
        self.a.append(x)
    def get(self):
        if not self.b:
            while self.a:
                self.b.append(self.a.pop())
        return self.b.pop()

q = Q()
for x in (1, 2, 3):
    q.put(x)
r = [q.get()]
q.put(4)
r += [q.get(), q.get()]
q.put(5)
r += [q.get(), q.get()]
print(r)`,
    correct: "[1, 2, 3, 4, 5]",
    wrong: ["[1, 2, 4, 3, 5]", "[1, 3, 2, 4, 5]", "[3, 2, 1, 4, 5]"],
    explanation: "get() #1 moves [1,2,3] so b = [3,2,1] and returns 1. put(4) goes to a, not b. get() #2 and #3 return 2 and 3 from b; only when b is empty does the next get move 4 across. put(5) then waits in a while 4 is dequeued. Output order 1, 2, 3, 4, 5 equals the arrival order. 4 jumping ahead of 3 would only happen if the transfer ran while b still held items.",
    run: {
      lang: "python",
      program: `class Q:\n    def __init__(self):\n        self.a, self.b = [], []\n    def put(self, x):\n        self.a.append(x)\n    def get(self):\n        if not self.b:\n            while self.a:\n                self.b.append(self.a.pop())\n        return self.b.pop()\n\nq = Q()\nfor x in (1, 2, 3):\n    q.put(x)\nr = [q.get()]\nq.put(4)\nr += [q.get(), q.get()]\nq.put(5)\nr += [q.get(), q.get()]\nprint(r)`,
      expect: "[1, 2, 3, 4, 5]",
    },
  },
  {
    level: "Hard",
    type: "analytical",
    subtopic: "amortised total",
    objective: "Bound the total cost of a long mixed sequence",
    q: "A two-stack queue processes 100 enqueues and 100 dequeues in any order (every dequeue finds an element). Counting every push and pop on both stacks, what is the largest possible total number of stack operations?",
    correct: "400",
    wrong: ["200", "10,000", "300"],
    explanation: "Each element causes at most 4 operations during its life: push onto `in`, pop from `in`, push onto `out`, pop from `out`. With 100 elements: 4 × 100 = 400, no matter how the 200 operations are interleaved. 200 would be one operation per queue call; 10,000 multiplies by the worst single dequeue each time, which can't happen since items move only once.",
    source: SRC,
    proof: () => {
      let max = 0;
      const n = 6;
      const rec = (e: number, d: number, ops: (number | "d")[]): void => {
        if (d === n) { max = Math.max(max, R.twoStackQueue(ops).stackOps); return; }
        if (e < n) rec(e + 1, d, [...ops, e]);
        if (d < e) rec(e, d + 1, [...ops, "d"]);
      };
      rec(0, 0, []);
      return max === 4 * n;
    },
  },
  {
    level: "Hard",
    type: "scenario",
    subtopic: "suitability for real-time work",
    objective: "Decide when amortised cost is not a sufficient guarantee",
    q: "A system must guarantee that every queue operation finishes within a fixed constant time. Is the two-stack queue suitable?",
    correct: "No: one dequeue can cost O(n) even though the amortised cost per operation is O(1)",
    wrong: ["Yes: every dequeue costs O(1) as both stacks have O(1) push and pop", "Yes: amortised O(1) means no single operation is ever slow", "No: enqueue is O(n) because it pushes onto both stacks"],
    explanation: "Amortised O(1) is an average over a sequence: it allows an individual dequeue to move all n items (O(n)). A hard per-operation bound needs a different design, such as a circular array or a linked list queue with head and tail pointers. enqueue is a single push, O(1).",
  },
];

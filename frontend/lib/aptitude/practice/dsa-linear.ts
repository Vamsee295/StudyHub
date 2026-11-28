// Practice for Strings, Linked Lists, Stacks and Queues. Every traced result is computed by
// calling the real algorithm in dsa-algos.ts on the question's own random input, so answers
// never drift from what the algorithm actually produces.
import type { Generator, RawQ, Rng } from "./core";
import {
  evalRPN, isAnagram, isBalanced, isPalindromeAlnum, longestSubstrNoRepeat,
  mergeTwoSorted, nextGreaterElements, slidingWindowMax,
} from "./dsa-algos";

const pt = (q: string, correct: string, wrong: string[], e: string, code?: string): RawQ => ({ q, correct, wrong, explanation: e, code });
const chainStr = (xs: (number | string)[]) => xs.join(" → ") + " → null";
const PHRASES = ["A man, a plan, a canal: Panama", "race a car", "Was it a car or a cat I saw", "No lemon, no melon", "hello world"];

// ── strings-in-java ──
const stringsInJava: Generator = {
  Easy: [
    (_r) => pt("Why is a String immutable in Java?", "Every \"change\" (like concat or replace) actually creates a brand-new String object", ["Strings are stored on the stack, not the heap", "Java forbids text manipulation", "Strings are always empty after creation"],
      "Methods like concat() or replace() return a new String object; the original object's characters never change."),
    (r) => { const s = r.pick(["cat", "dog", "sun", "bus"]); return pt(`String s = "${s}"; s.concat("s"); System.out.println(s); What prints?`, s, [s + "s", "Nothing (a blank line)", "A compile error"], `concat() returns a NEW string object; since the result was never assigned back to s, s is still "${s}".`); },
    (r) => { const a = r.pick(["Hi", "Go", "Ok"]), b = r.pick([" there", " team", "!"]); return pt(`What does "${a}" + "${b}" evaluate to?`, `"${a}${b}"`, [`"${a}" + "${b}" (left as two strings)`, `"${b}${a}"`, "A compile error"], `The + operator on strings concatenates them, left to right: "${a}${b}".`); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 8); return pt(`Building a string by appending ${n} pieces with String += inside a loop is slower than using StringBuilder because…`, "String += copies the whole string so far on every append, costing O(n) per step", ["StringBuilder cannot be used in loops", "String += is always faster for any number of appends", "StringBuilder cannot hold numbers"],
      `Over ${n} iterations, repeated String += does roughly ${n} copies, each bigger than the last — O(n²) total; StringBuilder appends in place in O(n) total.`); },
    (r) => { const words = r.shuffle(["code", "is", "fun", "to", "learn", "well"]).slice(0, 4); const sentence = words.join(" "); return pt(`Reversing the WORDS (not the letters) of "${sentence}" gives…`, [...words].reverse().join(" "), [sentence, words.join(""), [...words].reverse().join("")], `Split on spaces, reverse the list of words, then join with spaces: "${[...words].reverse().join(" ")}".`); },
  ],
  Hard: [
    (_r) => pt("What is the Java string pool (intern pool) for?", "Reusing one shared object in memory for identical string literals", ["Storing every string twice for safety", "Compressing long strings automatically", "Encrypting string contents"], "String s1 = \"hi\"; String s2 = \"hi\"; shares one pooled object, so s1 == s2 is true — unlike new String(\"hi\")."),
    (r) => { const s = r.pick(["abcdef", "programming", "immutable"]); return pt(`String s = "${s}"; How many NEW String objects does s.toUpperCase().substring(0, 3) create?`, "2 (one for toUpperCase, one for substring)", ["0, strings never create new objects", "1", "3"], "Each String method that appears to \"modify\" the text actually returns a fresh String object, since the original is immutable."); },
  ],
};

// ── palindromes-and-anagrams ──
const palindromesAnagrams: Generator = {
  Easy: [
    (r) => { const p = r.pick(PHRASES); const ans = isPalindromeAlnum(p); return pt(`Is "${p}" a valid palindrome (ignoring case, spaces and punctuation)?`, ans ? "Yes" : "No", [ans ? "No" : "Yes", "Cannot tell without more context", "Only if read letter by letter in reverse order"], `Keep only the letters and digits, lowercase them, and compare with the reverse: ${ans ? "they match" : "they don't match"}.`); },
    (r) => { const [a, b] = r.pick([["listen", "silent"], ["hello", "world"], ["race", "care"], ["night", "thing"]]); const ans = isAnagram(a, b); return pt(`Are "${a}" and "${b}" anagrams of each other?`, ans ? "Yes" : "No", [ans ? "No" : "Yes", "Only if sorted first", "Cannot tell"], `Sorting both words' letters ${ans ? "gives the same sequence" : "gives different sequences"}, so they ${ans ? "are" : "are not"} anagrams.`); },
  ],
  Medium: [
    (r) => { const letters = r.shuffle(["a", "a", "b", "b", "c"]).join(""); return pt(`A frequency-array check for whether "${letters}" is an anagram of another word needs an array of size…`, "26 (one slot per lowercase letter)", ["The length of the word", "2", "Unbounded"], "A fixed 26-slot count array (for a–z) is enough, since the alphabet size doesn't grow with the word."); },
    (_r) => pt("What is the time complexity of checking two strings of length n are anagrams, using a frequency count?", "O(n)", ["O(n log n)", "O(n²)", "O(1)"], "One pass to count each string's letters, then one comparison of the two counts: O(n) overall."),
  ],
  Hard: [
    (_r) => pt("Grouping a list of words into anagram groups is usually done by…", "Using each word's sorted letters (or its letter-count signature) as a hash-map key", ["Comparing every pair of words directly", "Sorting the whole list of words alphabetically", "Using a monotonic stack"], "Two anagrams share the same sorted form, so words with the same key belong in the same group — no pairwise comparison needed."),
    (r) => { const n = r.int(5, 12); return pt(`Grouping n = ${n} words into anagram groups, using each word's sorted letters as a key, costs roughly…`, "O(n × k log k), where k is the average word length", ["O(n²)", "O(n)", "O(k²)"], "Each of the n words is sorted (O(k log k)) and hashed once; comparing all pairs directly would be the slower O(n²) approach."); },
  ],
};

// ── sliding-window-on-strings ──
const randomStringNoRepeatGuarantee = (r: Rng, len: number) => {
  // Build a random string over a small alphabet so repeats happen naturally and unpredictably.
  const alphabet = "abcde".split("");
  return Array.from({ length: len }, () => r.pick(alphabet)).join("");
};
const slidingWindowStrings: Generator = {
  Easy: [
    (r) => { const s = r.pick(["abcabcbb", "bbbbb", "pwwkew", "abba", "tmmzuxt"]); const res = longestSubstrNoRepeat(s); return pt(`What is the length of the longest substring without repeating characters in "${s}"?`, String(res.length), [String(res.length + 1), String(Math.max(1, res.length - 1)), String(s.length)], `The longest run with no repeats is "${res.substr}", which has length ${res.length}.`); },
    (r) => { const s = randomStringNoRepeatGuarantee(r, r.int(6, 9)); const res = longestSubstrNoRepeat(s); return pt(`What is the length of the longest substring without repeating characters in "${s}"?`, String(res.length), [String(res.length + 1), String(Math.max(1, res.length - 1)), String(s.length)], `The longest run with no repeats is "${res.substr}", which has length ${res.length}.`); },
  ],
  Medium: [
    (r) => { const s = r.pick(["abcabcbb", "pwwkew", "tmmzuxt", "dvdf"]); const res = longestSubstrNoRepeat(s); return pt(`Which substring of "${s}" is the longest one without a repeated character?`, res.substr, [s.slice(0, res.length), s.slice(-res.length), s.slice(1, 1 + res.length)].filter((x) => x !== res.substr), `Sliding a window and shrinking it from the left whenever a repeat appears finds "${res.substr}".`); },
    (_r) => pt("In the sliding-window technique, when a repeated character is found, what happens to the window?", "Its left edge jumps just past the previous occurrence of that character", ["The whole window resets to empty and restarts from the next character", "The window grows to include the whole string", "Nothing; the repeat is ignored"], "Jumping the left edge (rather than moving it one step at a time) is what keeps the algorithm O(n) instead of O(n²)."),
    (r) => { const s = randomStringNoRepeatGuarantee(r, r.int(7, 10)); const res = longestSubstrNoRepeat(s); return pt(`Which substring of "${s}" is the longest one without a repeated character?`, res.substr, [s.slice(0, res.length), s.slice(-res.length), s.slice(1, 1 + res.length)].filter((x) => x !== res.substr), `Sliding a window and shrinking it from the left whenever a repeat appears finds "${res.substr}".`); },
  ],
  Hard: [
    (r) => { const n = r.int(5, 15); return pt(`What is the time complexity of finding the longest substring without repeats in a string of length ${n}, using the sliding-window technique?`, "O(n)", ["O(n²)", "O(n log n)", "O(1)"], "Each character is added to the window at most once and removed at most once, so the two pointers together do O(n) work."); },
    (_r) => pt("Which data structure tracks the last seen position of each character in the sliding-window technique?", "A hash map from character to its most recent index", ["A stack", "A queue", "A sorted array"], "Looking up \"have I seen this character, and where\" needs O(1) access, which a hash map provides."),
    (r) => {
      const s = randomStringNoRepeatGuarantee(r, r.int(8, 11)); const res = longestSubstrNoRepeat(s);
      const candidates = [res.start + 1, res.start + 2, res.start - 1, res.start - 2, res.start + 3].filter((x) => x >= 0 && x !== res.start);
      const wrong = [...new Set(candidates)].slice(0, 3).map(String);
      return pt(`In "${s}", at which 0-indexed position does the (first) longest no-repeat substring start?`, String(res.start), wrong, `Tracing the sliding window, the longest no-repeat run "${res.substr}" starts at index ${res.start} of "${s}".`);
    },
  ],
};

// ── linked-list-basics ──
const linkedListBasics: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: r.int(4, 6) }, () => r.int(1, 50)); return pt(`A linked list is ${chainStr(vals)}. What is its length?`, String(vals.length), [String(vals.length + 1), String(vals.length - 1), "Unknown without scanning twice"], `Counting the nodes from head to the null terminator gives ${vals.length}.`); },
    (_r) => pt("What does each node in a singly linked list store?", "A value, and a reference (pointer) to the next node", ["A value and a reference to the previous node", "Only a value", "Two values"], "A doubly linked list is the one that also keeps a 'previous' reference."),
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: r.int(5, 7) }, () => r.int(1, 50)); const n = r.int(1, vals.length); const idx = vals.length - n; return pt(`Removing the ${n}-th node from the end of ${chainStr(vals)} (one-pass, two-pointer technique) leaves…`, chainStr(vals.filter((_, i) => i !== idx)), [chainStr(vals.slice(0, -1)), chainStr(vals.slice(1)), chainStr(vals)], `Node ${idx} (0-indexed) is the ${n}-th from the end; removing it gives ${chainStr(vals.filter((_, i) => i !== idx))}.`); },
    (_r) => pt("A dummy (sentinel) head node is useful when…", "The real head of the list might need to be removed or replaced", ["The list is guaranteed to be very long", "You need to sort the list", "You need to reverse the list"], "Without a dummy node, deleting the first real node needs special-case code; with one, every node (including the first) is handled the same way."),
  ],
  Hard: [
    (r) => { const n = r.int(5, 10); return pt(`What is the time complexity of finding the ${n}-th node from the end of a singly linked list in one pass (two pointers, ${n} nodes apart)?`, "O(n), where n is the list length", ["O(n²)", "O(log n)", "O(1)"], "Both pointers move together after the gap is set up, so the whole list is scanned once."); },
    (_r) => pt("Compared with an array, a linked list's main advantage is…", "O(1) insertion and deletion once you're at the right node, with no shifting", ["O(1) random access by index", "Using less memory per element", "Better cache locality"], "Arrays win on random access and cache locality; linked lists win when you're inserting or removing in the middle without shifting everything else."),
  ],
};

// ── reverse-a-linked-list ──
const reverseLinkedList: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: r.int(3, 6) }, () => r.int(1, 50)); return pt(`Reversing the linked list ${chainStr(vals)} iteratively gives…`, chainStr([...vals].reverse()), [chainStr(vals), chainStr(vals.slice(1).concat(vals[0])), chainStr([vals[0], ...[...vals].reverse().slice(0, -1)])], `Every "next" pointer flips direction, so the list reads the other way: ${chainStr([...vals].reverse())}.`); },
  ],
  Medium: [
    (_r) => pt("In the iterative reversal prev, curr, next, what does the core loop step do each time?", "curr.next = prev, then shift all three pointers one node forward", ["prev.next = curr, then shift backward", "Swap curr and next, then stop", "Delete curr and move to next"], "Pointing curr back at prev, then advancing prev to curr, curr to next (the saved next), rebuilds the list one link at a time."),
    (r) => { const n = r.int(4, 8); return pt(`Reversing a linked list of ${n} nodes iteratively takes how much extra space?`, "O(1)", ["O(n)", "O(log n)", "O(n²)"], "Only a few pointer variables (prev, curr, next) are used, regardless of the list's length."); },
  ],
  Hard: [
    (r) => { const n = r.int(4, 8); return pt(`Reversing a linked list of ${n} nodes RECURSIVELY takes how much extra space (counting the call stack)?`, "O(n)", ["O(1)", "O(log n)", "O(n²)"], "Each recursive call waits on the stack until the base case is hit, so the stack grows to depth n — unlike the O(1)-space iterative version."); },
    (r) => { const vals = Array.from({ length: 3 }, () => r.int(1, 20)); return pt(`In recursive reversal, reverse(${chainStr(vals)}) first recurses to the end, then on the way back it sets…`, "head.next.next = head, and head.next = null", ["head.next = head", "The last node's value to the first node's value", "Nothing; recursion alone reverses it"], "Each returning call rewires the node just ahead of it to point backward, and clears its own forward link."); },
  ],
};

// ── fast-and-slow-pointers ──
const fastSlowPointers: Generator = {
  Easy: [
    (r) => { const n = r.pick([5, 6, 7, 8, 9]); const mid = Math.floor(n / 2) + 1; return pt(`A linked list has ${n} nodes. Using fast (2 steps) and slow (1 step) pointers (loop while fast and fast.next exist), where does slow end up?`, `Node ${mid} (1-indexed)`, [`Node ${n} (the end)`, "Node 1 (the start)", `Node ${mid - 1}`], `Fast moves twice as fast as slow; tracing it node by node, slow lands on node ${mid} out of ${n}${n % 2 === 0 ? " (the second of the two middle nodes, for an even-length list)" : ""}.`); },
  ],
  Medium: [
    (_r) => pt("Floyd's cycle detection works because…", "If there is a cycle, the faster pointer eventually laps the slower one inside it", ["Fast and slow pointers always meet at the head", "A cycle makes the list shorter", "Linked lists cannot have cycles"], "In a cycle, the gap between fast and slow shrinks by one node each step, so they must eventually land on the same node."),
    (_r) => pt("If a linked list has NO cycle, what happens to the fast pointer?", "It reaches null (the end of the list)", ["It loops forever", "It meets the slow pointer anyway", "It throws an error"], "A fast pointer that hits null confirms there's no cycle to detect."),
    (r) => { const cycleLen = r.int(3, 8); return pt(`A linked list's tail loops back into a cycle of ${cycleLen} nodes. Inside that cycle, the gap between fast and slow pointers changes each step by…`, "1 node closer (it shrinks by 1 each step)", ["2 nodes closer", "It stays the same", "It grows by 1 each step"], `Fast gains 2 steps and slow gains 1 each round, so the gap between them shrinks by exactly 1 node every step until it reaches 0.`); },
    (r) => { const total = r.int(10, 20), cyc = r.int(3, total - 2); return pt(`A list of ${total} nodes has its last ${cyc} nodes forming a cycle (the tail points back ${cyc} nodes). Does Floyd's algorithm (fast/slow pointers) ever terminate on this list?`, "Yes — it detects the cycle and the two pointers meet inside it", ["No, it runs forever without ever meeting", "No, because fast reaches null first", "Only if the cycle length is 1"], "As soon as both pointers are inside the cycle, the gap between them shrinks by 1 each step, guaranteeing a meeting within at most the cycle's length."); },
  ],
  Hard: [
    (r) => { const n = r.int(4, 10); return pt(`What is the time complexity of Floyd's cycle detection on a list (or cycle) of ${n} nodes?`, "O(n)", ["O(n²)", "O(log n)", "O(1)"], "In the worst case the slow pointer travels at most n steps before fast catches up or reaches the end."); },
    (_r) => pt("After fast and slow pointers meet inside a cycle, how do you find the cycle's starting node?", "Move one pointer back to the head, then advance both one step at a time until they meet again", ["The meeting point is always the start", "Restart slow from the head and fast from the meeting point, both at double speed", "It cannot be found without extra memory"], "This works because of the distance relationship between the head, the cycle start, and the meeting point in Floyd's algorithm."),
    (r) => { const tail = r.int(2, 8), cyc = r.int(3, 10); return pt(`A list has a non-cyclic "tail" of ${tail} nodes leading into a cycle of ${cyc} nodes. What is the extra space used by Floyd's algorithm to detect this, regardless of ${tail} and ${cyc}?`, "O(1)", ["O(tail)", "O(cycle length)", `O(${tail} + ${cyc})`], "Only two pointer variables are used no matter how long the tail or the cycle is — that's the whole appeal of this technique over storing visited nodes in a hash set."); },
  ],
};

// ── merge-sorted-lists ──
const mergeSortedLists: Generator = {
  Easy: [
    (r) => { const a = [1, 2, 3].map(() => r.int(1, 15)).sort((x, y) => x - y), b = [1, 2, 3].map(() => r.int(1, 15)).sort((x, y) => x - y); const merged = mergeTwoSorted(a, b); return pt(`Merging sorted lists ${chainStr(a)} and ${chainStr(b)} gives…`, chainStr(merged), [chainStr([...a, ...b]), chainStr([...b, ...a]), chainStr([...merged].reverse())], `Compare the fronts of both lists and take the smaller each time: ${chainStr(merged)}.`); },
  ],
  Medium: [
    (r) => { const na = r.int(3, 6), nb = r.int(3, 6); return pt(`What is the time complexity of merging two sorted linked lists of length ${na} and ${nb}?`, `O(${na} + ${nb}), i.e. O(n + m)`, [`O(${na} × ${nb})`, `O(${Math.max(na, nb)}²)`, "O(1)"], "Each node from both lists is visited exactly once while building the merged list."); },
    (_r) => pt("Why does merging sorted lists use a dummy head node?", "So the first real node of the result doesn't need special-case handling", ["Because sorted lists always start empty", "To reverse the result afterward", "To count the nodes"], "Starting with a throwaway dummy node lets the same 'attach and advance' code handle the very first node too."),
  ],
  Hard: [
    (r) => { const k = r.int(3, 6), len = r.int(3, 8); return pt(`Merging ${k} sorted lists, each roughly ${len} nodes long, by merging two lists at a time until one remains takes about…`, "O(N log k), where N is the total number of nodes", ["O(N × k)", "O(N)", "O(k²)"], "Using a min-heap (or pairwise merging) across k lists adds a log k factor over a single linear merge."); },
    (_r) => pt("Building on two-list merging, merging k sorted lists efficiently typically uses…", "A min-heap holding the current front of each list", ["A single extra pointer", "Sorting all elements from scratch with quicksort", "A monotonic stack"], "The heap always gives the smallest available front element across all k lists in O(log k) time."),
  ],
};

// ── stack-basics ──
const stackBasics: Generator = {
  Easy: [
    (r) => { const stack: number[] = []; const trace: string[] = []; for (let i = 0; i < 5; i++) { if (stack.length === 0 || r.next() < 0.6) { const v = r.int(1, 50); stack.push(v); trace.push(`push(${v})`); } else { stack.pop(); trace.push("pop()"); } } return pt(`Starting empty, after ${trace.join(", ")}, what does peek() return?`, stack.length ? String(stack[stack.length - 1]) : "Nothing (stack is empty)", stack.length ? [String(stack[0]), "Nothing (stack is empty)", String(stack.length)] : ["0", "An error", "The first pushed value"], `LIFO: the last value pushed and not yet popped is ${stack.length ? stack[stack.length - 1] : "none — the stack ended up empty"}.`); },
    (_r) => pt("A stack follows which ordering principle?", "LIFO: last in, first out", ["FIFO: first in, first out", "Random access", "Sorted order"], "The most recently pushed element is always the first one popped."),
  ],
  Medium: [
    (_r) => pt("Which Java interface/class is commonly recommended for a stack today, instead of the old Stack class?", "Deque (e.g. ArrayDeque), used with push/pop", ["ArrayList directly", "LinkedList only, with add/remove by index", "PriorityQueue"], "java.util.Stack is legacy and synchronized; ArrayDeque is faster and is the modern recommendation."),
    (_r) => pt("What is the time complexity of push and pop on an array-backed stack?", "O(1) amortised for both", ["O(n) for both", "O(log n) for both", "O(1) for push, O(n) for pop"], "Both operations only touch the top of the stack, which is a fixed-cost array access (occasional resizing is amortised)."),
    (r) => { const pushes = r.int(5, 12), pops = r.int(1, pushes - 1); return pt(`${pushes} values are pushed onto an empty stack, then ${pops} are popped. How many values remain?`, String(pushes - pops), [String(pushes), String(pops), String(pushes + pops)], `Each pop removes one of the pushed values: ${pushes} − ${pops} = ${pushes - pops} remain.`); },
    (r) => { const n = r.int(3, 8); return pt(`What is the space complexity of a stack that has held up to ${n} elements at once?`, "O(n)", ["O(1)", "O(n²)", "O(log n)"], `The stack needs room for every element currently on it, up to ${n} in this case.`); },
  ],
  Hard: [
    (_r) => pt("A classic stack mistake is…", "Calling pop() or peek() on an empty stack without checking first", ["Pushing too many elements", "Using a stack for undo/redo", "Checking isEmpty() before popping"], "An empty-stack pop or peek throws an exception (or returns a sentinel) — always guard with isEmpty() first."),
    (_r) => pt("Which real use case is a stack NOT well suited for?", "Processing items in the order they arrived (first come, first served)", ["Undo/redo history", "Matching brackets", "Tracking function calls (the call stack)"], "First-come-first-served processing is what a queue is for; a stack would serve the most recent item first instead."),
    (r) => { const vals = Array.from({ length: r.int(4, 7) }, () => r.int(1, 99)); return pt(`Values ${vals.join(", ")} are pushed in that order onto an empty stack. If every value is then popped one at a time and printed, what order prints?`, [...vals].reverse().join(", "), [vals.join(", "), vals.slice(1).concat(vals[0]).join(", "), [...vals].reverse().slice(1).concat(vals[0]).join(", ")], `LIFO reverses the push order exactly: ${[...vals].reverse().join(", ")}.`); },
    (r) => { const depth = r.int(3, 10); return pt(`A recursive function with no base case keeps calling itself, pushing a new stack frame each time. After ${depth} calls, what has happened to the call stack, and what eventually goes wrong?`, "It has grown by " + depth + " frames, and it will eventually throw a StackOverflowError", ["It stays the same size, since recursion reuses one frame", "It shrinks by " + depth + " frames", "Nothing goes wrong; it runs forever safely"], "Every call that hasn't returned yet keeps its frame on the stack; without a base case, the stack keeps growing until it runs out of space."); },
  ],
};

// ── balanced-parentheses ──
const randomBracketString = (r: Rng, len: number) => {
  // Random sequence of brackets: sometimes nests correctly, sometimes doesn't — isBalanced() is the judge.
  const opens = "([{", closeOf: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  const stack: string[] = [];
  let s = "";
  for (let i = 0; i < len; i++) {
    const canClose = stack.length > 0 && r.next() < 0.5;
    if (canClose) { s += r.next() < 0.85 ? closeOf[stack.pop()!] : r.pick([")", "]", "}"]); if (r.next() >= 0.85) stack.pop(); }
    else { const o = r.pick(opens.split("")); s += o; stack.push(o); }
  }
  return s;
};
const balancedParens: Generator = {
  Easy: [
    (r) => { const s = r.pick(["()[]{}", "([{}])", "(]", "([)]", "{[()]}", "(((", "()()"]); const ans = isBalanced(s); return pt(`Is "${s}" a validly balanced string of brackets?`, ans ? "Yes" : "No", [ans ? "No" : "Yes", "Only if read backward", "Cannot tell without a compiler"], `Pushing openers and matching each closer against the top of the stack ${ans ? "closes every bracket correctly" : "finds a mismatch or a leftover bracket"}.`); },
    (r) => { const s = randomBracketString(r, r.int(4, 8)); const ans = isBalanced(s); return pt(`Is "${s}" a validly balanced string of brackets?`, ans ? "Yes" : "No", [ans ? "No" : "Yes", "Only if read backward", "Cannot tell without a compiler"], `Pushing openers and matching each closer against the top of the stack ${ans ? "closes every bracket correctly" : "finds a mismatch or a leftover bracket"}.`); },
  ],
  Medium: [
    (_r) => pt("Checking balanced parentheses with a stack: what do you do when you see an opening bracket?", "Push it onto the stack", ["Pop the stack", "Ignore it", "Clear the stack"], "Openers are remembered so a later closer can be checked against the most recent unmatched one."),
    (_r) => pt("What do you do when you see a closing bracket and the stack is empty?", "The string is unbalanced — reject it immediately", ["Push the closer anyway", "Ignore it and continue", "Treat it as an opener"], "A closer with nothing open to match means there's an extra, unmatched closing bracket."),
    (r) => { const s = randomBracketString(r, r.int(6, 10)); const ans = isBalanced(s); return pt(`Trace a stack over "${s}", bracket by bracket. Is it balanced?`, ans ? "Yes" : "No", [ans ? "No" : "Yes", "Only the first half matters", "Balance can't be checked with a stack"], `${ans ? "Every closer matches the most recent unmatched opener, and the stack empties exactly at the end." : "Either a closer doesn't match the top of the stack, or openers are left unmatched at the end."}`); },
  ],
  Hard: [
    (_r) => pt("After scanning the whole string with no mismatches, when is it still unbalanced?", "If the stack is not empty at the end (some openers were never closed)", ["It is always balanced at that point", "If the string has an even length", "If the stack is empty"], "Leftover openers on the stack mean some brackets were never closed."),
    (r) => { const n = r.int(10, 20); return pt(`What is the time and space complexity of checking balanced brackets in a string of length ${n}?`, "O(n) time, O(n) space (worst case, all openers)", ["O(n) time, O(1) space always", "O(n²) time, O(n) space", "O(1) time, O(1) space"], "Each character is visited once (O(n) time), and the stack can hold up to n openers in the worst case (O(n) space)."); },
  ],
};

// ── monotonic-stack ──
const monotonicStack: Generator = {
  Easy: [
    (r) => { const a = Array.from({ length: 5 }, () => r.int(1, 20)); const res = nextGreaterElements(a); return pt(`What is the "next greater element" array for [${a.join(", ")}] (−1 if none)?`, `[${res.join(", ")}]`, [`[${[...a].reverse().join(", ")}]`, `[${a.map(() => -1).join(", ")}]`, `[${res.map((x) => (x === -1 ? -1 : x + 1)).join(", ")}]`], `For each element, find the first number to its right that is bigger: [${res.join(", ")}].`); },
  ],
  Medium: [
    (_r) => pt("A monotonic stack for 'next greater element' keeps the stack…", "Decreasing from bottom to top, popping smaller elements as a bigger one arrives", ["Increasing from bottom to top", "Sorted, re-sorted after every push", "Of fixed size"], "Whenever the current element beats the stack's top, that top element has found its \"next greater\" — the current one — so it's popped and answered."),
    (r) => { const n = r.int(5, 10); return pt(`What is the time complexity of finding the next greater element for every item in an array of size ${n}, using a monotonic stack?`, "O(n)", ["O(n²)", "O(n log n)", "O(1)"], "Even though there's a loop inside a loop, each element is pushed and popped from the stack at most once in total."); },
  ],
  Hard: [
    (r) => { const a = Array.from({ length: 6 }, () => r.int(1, 20)); return pt(`Trace: which elements of [${a.join(", ")}] get popped off the monotonic stack when processing element ${a[a.length - 1]} (the last one)?`, "Every element on the stack smaller than it", ["No elements", "All elements", "Only the top element, always"], "Any stack elements smaller than the current one have just found their next greater element, so they're popped."); },
    (_r) => pt("A naive (no stack) solution to next-greater-element checks, for every index, all elements to its right. What is its complexity?", "O(n²)", ["O(n)", "O(n log n)", "O(2ⁿ)"], "For each of the n elements, scanning up to n elements to its right gives n × n in the worst case — much slower than the stack approach's O(n)."),
  ],
};

// ── expression-evaluation ──
const expressionEval: Generator = {
  Easy: [
    (r) => { const nums = [r.int(1, 9), r.int(1, 9)], op = r.pick(["+", "-", "*"]); const tokens = [String(nums[0]), String(nums[1]), op]; const val = evalRPN(tokens); return pt(`Evaluate the postfix (RPN) expression "${tokens.join(" ")}".`, String(val), [String(nums[0] + nums[1]), String(nums[0] * nums[1] + 1), String(val + 1)], `In postfix, the operator comes after its operands: ${nums[0]} ${op} ${nums[1]} = ${val}.`); },
  ],
  Medium: [
    (r) => { const nums = [r.int(1, 9), r.int(1, 9), r.int(1, 9)]; const tokens = [String(nums[0]), String(nums[1]), "+", String(nums[2]), "*"]; const val = evalRPN(tokens); return pt(`Evaluate "${tokens.join(" ")}" (postfix/RPN).`, String(val), [String((nums[0] + nums[1]) * nums[2] + 1), String(nums[0] + nums[1] * nums[2]), String(val - nums[2])], `Working left to right with a stack: push ${nums[0]}, push ${nums[1]}, "+" gives ${nums[0] + nums[1]}; push ${nums[2]}, "*" gives ${val}.`); },
    (_r) => pt("Evaluating postfix notation with a stack: when you see an operator, you…", "Pop two operands, apply the operator, and push the result back", ["Push the operator itself", "Pop one operand and apply it to itself", "Clear the stack"], "The two most recent operands are combined by the operator, and the result replaces them on the stack."),
  ],
  Hard: [
    (_r) => pt("Why is postfix (RPN) notation easy for computers to evaluate, compared with infix?", "It needs no parentheses or operator-precedence rules — just a single left-to-right pass with a stack", ["It uses fewer characters", "It only works with addition", "It cannot represent negative numbers"], "Infix expressions like \"2 + 3 * 4\" need precedence and brackets to disambiguate; postfix removes that ambiguity entirely."),
    () => { const tokens = ["4", "13", "5", "/", "+"]; const val = evalRPN(tokens); return pt(`Evaluate "${tokens.join(" ")}" (postfix/RPN) using integer (truncating) division.`, String(val), [String(4 + 13 / 5), String((4 + 13) / 5), "17"], `13 / 5 truncates to 2 (not 2.6); then 4 + 2 = ${val}.`); },
  ],
};

// ── queue-basics-circular-queue ──
const queueBasics: Generator = {
  Easy: [
    (r) => { const vals = Array.from({ length: r.int(3, 6) }, () => r.int(1, 50)); return pt(`A queue has had ${vals.join(", ")} enqueued in that order (nothing dequeued yet). What does dequeue() return?`, String(vals[0]), [String(vals[vals.length - 1]), "Undefined order", String(vals[1] ?? vals[0])], `FIFO: the FIRST value enqueued, ${vals[0]}, is the first one out.`); },
    (_r) => pt("A queue follows which ordering principle?", "FIFO: first in, first out", ["LIFO: last in, first out", "Random order", "Sorted order"], "The earliest-added element is always the next one removed."),
  ],
  Medium: [
    (r) => { const cap = r.int(4, 6); const front = r.int(0, cap - 1); return pt(`A circular queue has capacity ${cap}. Its front index is ${front}. After one more dequeue, the new front index is…`, String((front + 1) % cap), [String(front + 1), String((front - 1 + cap) % cap), "0, always"], `The front index wraps around using modulo capacity: (${front} + 1) mod ${cap} = ${(front + 1) % cap}.`); },
    (_r) => pt("Why use a circular queue instead of a plain array-based queue?", "It reuses freed-up front slots instead of wasting them as the queue shifts along the array", ["It sorts elements automatically", "It allows LIFO access too", "It has unlimited capacity"], "A plain array queue would need to shift all elements left after each dequeue, or otherwise waste the front slots forever; wrapping around avoids both."),
  ],
  Hard: [
    (r) => { const cap = r.int(4, 8); return pt(`In a circular queue of capacity ${cap} implemented with front and rear indices, how do you tell a full queue apart from an empty one?`, "Track a separate count (or size) field, or deliberately leave one slot always empty", ["You can't; both look the same", "A full queue always has front = 0", "An empty queue always has rear = capacity − 1"], "Without an extra signal, front == rear is ambiguous between 'empty' and 'full', so implementations add a counter or sacrifice one slot."); },
    (_r) => pt("What is the time complexity of enqueue and dequeue on a circular (array-based) queue?", "O(1) for both", ["O(n) for both", "O(1) for enqueue, O(n) for dequeue", "O(log n) for both"], "Both operations just update an index and write/read one slot — no shifting needed, unlike a naive array queue."),
  ],
};

// ── deque-sliding-window-maximum ──
const dequeWindowMax: Generator = {
  Easy: [
    (r) => { const a = Array.from({ length: 6 }, () => r.int(-10, 20)), k = r.int(2, 4); const res = slidingWindowMax(a, k); return pt(`Sliding-window maximum (window size ${k}) over [${a.join(", ")}]?`, `[${res.join(", ")}]`, [`[${[...res].reverse().join(", ")}]`, `[${a.slice(0, a.length - k + 1).join(", ")}]`, `[${res.map((x) => x - 1).join(", ")}]`], `A deque keeps candidate maximums in decreasing order; sliding it across gives [${res.join(", ")}].`); },
  ],
  Medium: [
    (_r) => pt("In the sliding-window-maximum deque, what gets removed from the BACK of the deque?", "Any elements smaller than the one just arriving — they can never be the max while the new one is in range", ["The oldest element, always", "Nothing is ever removed from the back", "Only the maximum so far"], "Smaller elements behind a bigger newcomer are useless: the bigger one will outlast them as the window slides."),
    (_r) => pt("What gets removed from the FRONT of the deque in sliding-window maximum?", "The front index, once it slides outside the current window", ["The smallest value in the deque", "Nothing is ever removed from the front", "Every element, every step"], "An index that has fallen out of the window's range is no longer a valid candidate, so it's dropped."),
  ],
  Hard: [
    (r) => { const n = r.int(10, 50); return pt(`What is the time complexity of the sliding-window-maximum algorithm on an array of size ${n} (any window size)?`, "O(n)", ["O(n²)", "O(n log n)", "O(1)"], "Each element is pushed and popped from the deque at most once in total, even though the window moves n times."); },
    (_r) => pt("A naive sliding-window-maximum (scan the whole window each time) has what complexity for an array of size n and window size k?", "O(n × k)", ["O(n)", "O(n log k)", "O(k)"], "Each of the roughly n windows is rescanned in O(k), giving O(n × k) — much slower than the O(n) deque approach for large k."),
  ],
};

// ── queue-using-stacks ──
const queueUsingStacks: Generator = {
  Easy: [
    (_r) => pt("Implementing a queue with two stacks (in, out): enqueue always goes to…", "The 'in' stack", ["The 'out' stack", "Whichever stack is empty", "Both stacks at once"], "New elements are simply pushed onto the 'in' stack; the 'out' stack is only touched when dequeuing."),
    (_r) => pt("In the two-stack queue design, when is it time to move elements from 'in' to 'out'?", "Only when 'out' is empty and a dequeue (or peek) is requested", ["Before every single enqueue", "After every single enqueue", "Never — 'out' is not needed"],
      "Moving elements only when 'out' runs dry (lazily) is what keeps the design efficient; moving on every enqueue would make it no better than a plain array shift."),
  ],
  Medium: [
    (r) => { const vals = Array.from({ length: r.int(3, 5) }, () => r.int(1, 30)); return pt(`Enqueue ${vals.join(", ")} (in that order) into a two-stack queue, then call dequeue() once with an empty 'out' stack. What is returned?`, String(vals[0]), [String(vals[vals.length - 1]), String(vals[1] ?? vals[0]), "An error"], `All of 'in' (${vals.join(", ")}) is popped and pushed onto 'out' (reversing it to ${[...vals].reverse().join(", ")}), so 'out' now pops ${vals[0]} first — the original first-enqueued value.`); },
    (_r) => pt("Why does moving elements from the 'in' stack to the 'out' stack restore FIFO order?", "Popping from 'in' reverses the order, and pushing onto 'out' reverses it back to the original enqueue order", ["It doesn't; order is lost", "It sorts the elements", "Stacks already preserve FIFO order"], "Two reversals (one implicit in each stack) cancel out, giving back the original first-in order."),
  ],
  Hard: [
    (_r) => pt("What is the AMORTISED time complexity of dequeue in the two-stack queue design?", "O(1) amortised, even though a single dequeue can occasionally cost O(n)", ["O(n) always", "O(log n) amortised", "O(n²) amortised"], "Each element is moved from 'in' to 'out' at most once over its lifetime, so the total cost across many operations averages out to O(1) each."),
    (r) => { const n = r.int(3, 8); return pt(`If 'out' is empty and 'in' holds ${n} elements, how many pops/pushes does the next dequeue() need to move elements across?`, String(n), [String(n - 1), String(n + 1), "1"], `All ${n} elements must be popped from 'in' and pushed onto 'out' before the front one can be returned.`); },
    (r) => { const n = r.int(4, 10); return pt(`${n} enqueues happen, then 'out' is drained one dequeue at a time until empty. What is the TOTAL number of pop/push moves across all ${n} dequeues, including the one-time transfer?`, String(n), [String(2 * n), String(n * n), "1"], `Each of the ${n} elements is moved from 'in' to 'out' exactly once, however the dequeues are spread out — the one-time transfer cost is shared across them.`); },
  ],
};

export const linearGenerators: Record<string, Generator> = {
  "strings-in-java": stringsInJava,
  "palindromes-and-anagrams": palindromesAnagrams,
  "sliding-window-on-strings": slidingWindowStrings,
  "linked-list-basics": linkedListBasics,
  "reverse-a-linked-list": reverseLinkedList,
  "fast-and-slow-pointers": fastSlowPointers,
  "merge-sorted-lists": mergeSortedLists,
  "stack-basics": stackBasics,
  "balanced-parentheses": balancedParens,
  "monotonic-stack": monotonicStack,
  "expression-evaluation": expressionEval,
  "queue-basics-circular-queue": queueBasics,
  "deque-sliding-window-maximum": dequeWindowMax,
  "queue-using-stacks": queueUsingStacks,
};

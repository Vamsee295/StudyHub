// Practice for the Methods module. Every traced value is computed in TS by literally running
// the same method-call logic the Java snippet describes.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });
const wrongNums = (correct: number, candidates: number[]): string[] =>
  [...new Set(candidates)].filter((v) => v !== correct).slice(0, 3).map(String);

// ── method-parameters ──
const methodParameters: Generator = {
  Easy: [
    (r) => { const a = r.int(1, 20), b = r.int(1, 20); const code_ = code("static int multiply(int a, int b) {", "  return a * b;", "}", `System.out.println(multiply(${a}, ${b}));`); return pt("What prints?", String(a * b), wrongNums(a * b, [a + b, a - b, idivSafe(a, b)]), `The arguments ${a} and ${b} are passed into parameters a and b, in that order: ${a} × ${b} = ${a * b}.`, code_); },
  ],
  Medium: [
    (r) => { const x = r.int(1, 20), y = r.int(1, 20); const code_ = code("static int subtract(int a, int b) {", "  return a - b;", "}", `System.out.println(subtract(${y}, ${x}));`); return pt(`What prints (note the ARGUMENT ORDER: subtract(${y}, ${x}), not subtract(${x}, ${y}))?`, String(y - x), wrongNums(y - x, [x - y, x + y, x]), `Arguments are matched POSITIONALLY: the first argument (${y}) becomes a, the second (${x}) becomes b, so this computes ${y} - ${x} = ${y - x}.`, code_); },
  ],
  Hard: [
    (r) => { const a = r.int(1, 10); const code_ = code("static void modify(int x) {", "  x = x * 100;", "}", `int n = ${a};`, "modify(n);", "System.out.println(n);"); return pt("What prints (note: n is passed to modify)?", String(a), wrongNums(a, [a * 100, 100, 0]), `Java passes primitives (like int) BY VALUE: x inside modify is a separate COPY of n, so reassigning x never affects the original variable n, which stays ${a}.`, code_); },
    (r) => { const n = r.int(3, 6); const vals = Array.from({ length: n }, () => r.int(1, 9)); const code_ = code("static void doubleFirst(int[] arr) {", "  arr[0] = arr[0] * 2;", "}", `int[] nums = {${vals.join(", ")}};`, "doubleFirst(nums);", "System.out.println(nums[0]);"); return pt("What prints (note: an ARRAY is passed, not a primitive)?", String(vals[0] * 2), wrongNums(vals[0] * 2, [vals[0], 0, vals[0] + 2]), `Arrays are objects: arr inside doubleFirst references the SAME array as nums, so modifying arr[0] really does change nums[0], making it ${vals[0] * 2}.`, code_); },
  ],
};

// ── return-values ──
const returnValues: Generator = {
  Easy: [
    (r) => { const n = r.int(1, 20); const code_ = code("static int square(int n) {", "  return n * n;", "}", `int result = square(${n});`, "System.out.println(result);"); return pt("What prints?", String(n * n), wrongNums(n * n, [n, n * 2, n * n + 1]), `square(${n}) returns ${n} × ${n} = ${n * n}, which is then stored in result and printed.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(-5, 5); const code_ = code("static boolean isPositive(int n) {", "  return n > 0;", "}", `System.out.println(isPositive(${n}));`); return pt("What prints?", String(n > 0), [String(!(n > 0)), String(n), "null"], `isPositive(${n}) returns the boolean result of the expression n > 0, which is ${n > 0} for n = ${n}.`, code_); },
    (r) => { const a = r.int(1, 20), b = r.int(1, 20); const code_ = code("static int addAndPrint(int a, int b) {", "  int sum = a + b;", "  System.out.println(\"inside: \" + sum);", "  return sum;", "}", `int total = addAndPrint(${a}, ${b});`, "System.out.println(\"outside: \" + total);"); return pt("What prints (two lines, note the method ALSO prints something itself)?", `inside: ${a + b}\\noutside: ${a + b}`, [`outside: ${a + b}\\ninside: ${a + b}`, `inside: ${a + b}`, `outside: ${a + b}`], `The method prints its own line FIRST (while running), then returns ${a + b}, which the caller prints on its own separate line afterward.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(-5, 5); const code_ = code("static String classify(int n) {", "  if (n > 0) {", "    return \"positive\";", "  } else if (n < 0) {", "    return \"negative\";", "  }", "  return \"zero\";", "}", `System.out.println(classify(${n}));`); const expect = n > 0 ? "positive" : n < 0 ? "negative" : "zero"; return pt("What prints?", expect, ["positive", "negative", "zero"].filter((x) => x !== expect), `A return statement exits the method immediately with that value; for n = ${n}, the "${expect}" branch is the first one that applies.`, code_); },
    (r) => { const n = r.int(2, 8); const code_ = code("static int sumUpTo(int n) {", "  int total = 0;", "  for (int i = 1; i <= n; i++) {", "    total += i;", "    if (total > 20) {", "      return total;", "    }", "  }", "  return total;", "}", `System.out.println(sumUpTo(${n}));`); let total = 0, early = false; for (let i = 1; i <= n; i++) { total += i; if (total > 20) { early = true; break; } } return pt("What prints (note: return can happen INSIDE the loop, before it finishes naturally)?", String(total), wrongNums(total, [(n * (n + 1)) / 2 === total ? total + 1 : (n * (n + 1)) / 2, n, 20]), early ? `The running total exceeds 20 partway through the loop (reaching ${total}), triggering an early return before the loop would have finished on its own.` : `The running total never exceeds 20, so the loop finishes normally and the final total, ${total}, is returned at the end.`, code_); },
  ],
};

// ── void-methods ──
const voidMethods: Generator = {
  Easy: [
    (r) => { const name = r.pick(["Alex", "Priya", "Sam", "Jordan", "Lee"]); const code_ = code("static void greet(String name) {", "  System.out.println(\"Hello, \" + name + \"!\");", "}", `greet(\"${name}\");`); return pt("What prints?", `Hello, ${name}!`, [`Hello, ${name}`, `${name}!`, "null"], `greet performs an action (printing) and returns nothing (void); calling it with "${name}" prints the greeting directly.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(1, 10); const code_ = code("static void printSquare(int n) {", "  System.out.println(n * n);", "}", `int result = printSquare(${n});`); return pt("What is wrong with this code?", "It is a compile error — printSquare is void, so it cannot be assigned to a variable like result", [`It compiles and result becomes ${n * n}`, "It compiles and result becomes 0", "It compiles and result becomes null"], "A void method performs an action but produces no value; trying to assign its 'result' to a variable is a type mismatch the compiler rejects.", code_); },
  ],
  Hard: [
    (r) => { const vals = Array.from({ length: 4 }, () => r.int(1, 20)); const code_ = code("static void printArray(int[] arr) {", "  for (int n : arr) {", "    System.out.print(n + \" \");", "  }", "  System.out.println();", "}", `int[] nums = {${vals.join(", ")}};`, "printArray(nums);", "System.out.println(\"done\");"); return pt("What prints (two lines, note the SECOND line comes from the CALLER, not the method)?", `${vals.join(" ")} \\ndone`, [`done\\n${vals.join(" ")} `, vals.join(" ") + " ", "done"], `printArray prints the array's elements and returns (void, no value); AFTER that call finishes, control returns to the caller, which then prints "done" on its own line.`, code_); },
  ],
};

// ── method-overloading-basics ──
const methodOverloadingBasics: Generator = {
  Easy: [
    (r) => { const a = r.int(1, 20), b = r.int(1, 20); const code_ = code("static int add(int a, int b) { return a + b; }", "static double add(double a, double b) { return a + b; }", `System.out.println(add(${a}, ${b}));`); return pt("Which overload is called, and what prints?", `The int version, printing ${a + b}`, [`The double version, printing ${a + b}.0`, "A compile error, since add is defined twice", "Both versions run, printing two lines"], `Since ${a} and ${b} are int literals, Java matches the overload whose parameters are int, calling add(int, int) and printing ${a + b}.`, code_); },
    (r) => { const a = (r.int(1, 20) + r.int(0, 9) / 10).toFixed(1); const code_ = code("static int add(int a, int b) { return a + b; }", "static double add(double a, double b) { return a + b; }", `System.out.println(add(${a}, 2.0));`); return pt("Which overload is called here?", "The double version, since the arguments are double literals", ["The int version", "A compile error", "Neither method is called"], "Passing decimal (double) literals matches the add(double, double) overload instead of the int version.", code_); },
  ],
  Medium: [
    (r) => { const code_ = code("static String describe(int n) { return \"int: \" + n; }", "static String describe(String s) { return \"String: \" + s; }", `System.out.println(describe(${r.int(1, 20)}));`); return pt("How does Java decide which describe method to call?", "By matching the TYPE of the argument passed at the call site against each overload's parameter type", ["By the order the overloaded methods are written in the file", "By picking whichever overload is shortest", "Java actually forbids having two methods with the same name"], "Overload resolution is based on matching argument types to a method's declared parameter types.", code_); },
  ],
  Hard: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9); const code_ = code("static int add(int a, int b) { return a + b; }", "static int add(int a, int b, int c) { return a + b + c; }", `System.out.println(add(${a}, ${b}, ${c}));`); return pt("Which overload is called (there are two methods named add)?", `The three-parameter version, printing ${a + b + c}`, [`The two-parameter version, printing ${a + b}`, "A compile error, since add is ambiguous", `It prints ${a}${b}${c} as a concatenated String`], `Java selects the overload whose PARAMETER COUNT (and types) matches the call; three arguments match add(int, int, int), giving ${a} + ${b} + ${c} = ${a + b + c}.`, code_); },
  ],
};

// ── scope-and-tracing ──
const scopeAndTracing: Generator = {
  Easy: [
    (r) => { const outer = r.int(1, 20); const inner = r.int(1, 20); const code_ = code(`int x = ${outer};`, "{", `  int y = ${inner};`, "  System.out.println(x + y);", "}", "System.out.println(x);"); return pt("What prints (two lines)?", `${outer + inner}\\n${outer}`, [`${outer}\\n${outer + inner}`, `${inner}\\n${outer}`, `${outer + inner}\\n${inner}`], `Inside the inner block, both x and y are visible, printing ${outer} + ${inner} = ${outer + inner}; AFTER the block ends, y goes out of scope, and only x (still ${outer}) remains printable.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(1, 20); const code_ = code("static int helper() {", `  int x = ${n};`, "  return x;", "}", "// int x = 5; // if uncommented in main, is this the SAME x as helper's?", `System.out.println(helper());`); return pt("Is the local variable x inside helper the SAME variable as any x declared separately in another method (like main)?", "No — each method has its own separate local scope, so an x in helper and an x in main are two completely independent variables, even sharing a name", ["Yes, local variables with the same name are always shared across every method", "Only if both methods are static", "Only if x is declared as the first line of each method"], `helper()'s local x only exists while helper is running and is invisible outside it; a same-named x elsewhere is unrelated.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(1, 9); const code_ = code("static int counter = 0;", "static void increment() {", "  counter++;", "}", `for (int i = 0; i < ${n}; i++) {`, "  increment();", "}", "System.out.println(counter);"); return pt("What prints (note: counter is a STATIC field, shared across calls, not a local variable)?", String(n), wrongNums(n, [0, n + 1, n - 1]), `Unlike a local variable, a static field persists across every call to increment(); calling it ${n} time(s) in the loop increments the SAME shared counter each time, ending at ${n}.`, code_); },
    (r) => { const n = r.int(1, 9); const code_ = code("static int addOne(int n) {", "  int result = n + 1;", "  return result;", "}", `int n = ${n};`, "int m = addOne(n);", "System.out.println(n + \" \" + m);"); return pt("What prints (does calling addOne change the ORIGINAL n in the outer scope)?", `${n} ${n + 1}`, [`${n + 1} ${n + 1}`, `${n} ${n}`, `${n + 1} ${n}`], `addOne receives a COPY of n's value into its own parameter n; it never touches the outer variable, which still prints as ${n}, alongside the returned result ${n + 1} stored in m.`, code_); },
  ],
};

function idivSafe(a: number, b: number): number {
  return b === 0 ? 0 : Math.trunc(a / b);
}

export const methodsGenerators: Record<string, Generator> = {
  "method-parameters": methodParameters,
  "return-values": returnValues,
  "void-methods": voidMethods,
  "method-overloading-basics": methodOverloadingBasics,
  "scope-and-tracing": scopeAndTracing,
};

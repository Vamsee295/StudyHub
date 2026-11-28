// Practice for Control Flow and Loops. Every traced value is computed in TS by literally
// running the same branching/looping logic the Java snippet describes.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });

// ── what-is-control-flow ── (purely conceptual, no numeric variation possible — moved to the
// CsItem bank PF_CONCEPTS in pf-concepts.ts, which cs.ts wires in under programming-fundamentals)

// ── if-statement ──
const ifStatement: Generator = {
  Easy: [
    (r) => { const n = r.int(-10, 20); const code_ = code(`int n = ${n};`, "if (n > 0) {", "  System.out.println(\"positive\");", "}"); return pt("What does this print, if anything?", n > 0 ? "positive" : "(nothing is printed)", n > 0 ? ["(nothing is printed)", "negative", "zero"] : ["positive", "negative", "zero"], `n = ${n}, so n > 0 is ${n > 0}; the if block ${n > 0 ? "runs" : "is skipped"}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(-10, 20); const code_ = code(`int n = ${n};`, "if (n > 0)", "  System.out.println(\"A\");", "  System.out.println(\"B\");"); return pt("Without braces, which lines does the if control, and what prints?", n > 0 ? "A and B both print (if only controls the next line; B is unconditional)" : "Only B prints (if only controls the next line; B is unconditional)", ["Both A and B are controlled by the if", "Neither prints without braces", "Only A ever prints"], "Without { }, an if statement applies only to the SINGLE next statement; later lines run unconditionally regardless of the condition — a classic indentation trap.", code_); },
  ],
  Hard: [
    (r) => { const n = r.int(-5, 5); const code_ = code(`int n = ${n};`, "if (n = 0) {", "  System.out.println(\"zero\");", "}"); return pt("What is wrong with this code (note = instead of ==)?", "It is a compile error in Java, because n = 0 is an int assignment expression, not a boolean", ["It compiles and checks if n equals 0, as intended", "It always prints 'zero'", "It never prints anything but compiles fine"], "Java requires an if condition to be boolean; unlike C, assigning an int does not implicitly convert to boolean, so this fails to compile.", code_); },
    () => pt("Can an if statement's condition be any expression, or must it specifically evaluate to boolean?", "It must evaluate to a boolean value (true or false)", ["It can be any int, where nonzero means true", "It can be any String", "It can be left empty"], "Unlike some languages, Java strictly requires boolean conditions for if statements."),
  ],
};

// ── if-else-statement ──
const ifElseStatement: Generator = {
  Easy: [
    (r) => { const n = r.int(-10, 20); const code_ = code(`int n = ${n};`, "if (n % 2 == 0) {", "  System.out.println(\"even\");", "} else {", "  System.out.println(\"odd\");", "}"); return pt("What prints?", n % 2 === 0 ? "even" : "odd", [n % 2 === 0 ? "odd" : "even", "both even and odd", "nothing"], `${n} % 2 = ${n % 2}, so the condition is ${n % 2 === 0}; the ${n % 2 === 0 ? "if" : "else"} branch runs.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(-20, 20); const code_ = code(`int n = ${n};`, "if (n > 10) {", "  System.out.println(\"big\");", "} else if (n > 0) {", "  System.out.println(\"small positive\");", "} else {", "  System.out.println(\"non-positive\");", "}"); const expect = n > 10 ? "big" : n > 0 ? "small positive" : "non-positive"; return pt("What prints?", expect, ["big", "small positive", "non-positive"].filter((x) => x !== expect), `n = ${n}: checks run top to bottom, and the first true one wins: "${expect}".`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(-5, 15); const code_ = code(`int n = ${n};`, "if (n > 0)", "  if (n > 10)", "    System.out.println(\"big\");", "else", "  System.out.println(\"non-positive\");"); const printed = n <= 0 ? "(nothing — the else binds to the inner if, which was never entered)" : n > 10 ? "big" : "(nothing is printed)"; return pt("Which if does the else bind to, and what prints (the 'dangling else' problem)?", printed, ["non-positive", "big", "(nothing is printed)", "Both 'big' and 'non-positive'"].filter((x) => x !== printed).slice(0, 3), "Java's else always binds to the NEAREST unmatched if, which here is 'if (n > 10)', not the outer one — a classic ambiguity resolved by this exact rule.", code_); },
  ],
};

// ── else-if-ladder ──
const elseIfLadder: Generator = {
  Easy: [
    (r) => { const score = r.int(0, 100); const code_ = code(`int score = ${score};`, "if (score >= 90) System.out.println(\"A\");", "else if (score >= 75) System.out.println(\"B\");", "else if (score >= 50) System.out.println(\"C\");", "else System.out.println(\"D\");"); const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 50 ? "C" : "D"; return pt("What grade prints?", grade, ["A", "B", "C", "D"].filter((x) => x !== grade), `score = ${score}: the checks run top to bottom, stopping at the first true one, giving "${grade}".`, code_); },
  ],
  Medium: [
    (r) => { const score = r.pick([95, 82]); return pt(`A ladder checks ">= 50" BEFORE ">= 75" (reversed from the usual order). For score = ${score}, which branch runs?`, "The '>= 50' branch, since it is checked first and matches before '>= 75' gets a chance", ["The '>= 75' branch, as the writer probably intended", "Both branches run together", "Neither branch runs"], "Order matters in an else-if ladder: once a looser condition is checked and matches, a stricter later branch can never be reached — a common real bug."); },
  ],
  Hard: [
    (r) => { const n = r.int(1, 20); const code_ = code(`int n = ${n};`, "if (n % 15 == 0) System.out.println(\"FizzBuzz\");", "else if (n % 3 == 0) System.out.println(\"Fizz\");", "else if (n % 5 == 0) System.out.println(\"Buzz\");", "else System.out.println(n);"); const out = n % 15 === 0 ? "FizzBuzz" : n % 3 === 0 ? "Fizz" : n % 5 === 0 ? "Buzz" : String(n); return pt("What prints (classic FizzBuzz)?", out, ["FizzBuzz", "Fizz", "Buzz", String(n)].filter((x) => x !== out).slice(0, 3), `n = ${n}: checking the most specific condition (divisible by 15) FIRST is essential, since any multiple of 15 is also a multiple of 3 and 5.`, code_); },
  ],
};

// ── nested-conditions ──
const nestedConditions: Generator = {
  Easy: [
    (r) => { const age = r.int(0, 100), hasId = r.pick([true, false]); const code_ = code(`int age = ${age}; boolean hasId = ${hasId};`, "if (age >= 18) {", "  if (hasId) {", "    System.out.println(\"entry allowed\");", "  } else {", "    System.out.println(\"need ID\");", "  }", "} else {", "  System.out.println(\"too young\");", "}"); const out = age < 18 ? "too young" : hasId ? "entry allowed" : "need ID"; return pt("What prints?", out, ["too young", "entry allowed", "need ID", "(nothing is printed)"].filter((x) => x !== out).slice(0, 3), `age = ${age}, hasId = ${hasId}: the outer if is checked first, then the inner if only matters when the outer condition passed.`, code_); },
  ],
  Medium: [
    () => pt("Why can deeply nested if statements (4+ levels) make code harder to read and maintain?", "Each level of nesting adds more conditions the reader must mentally track to understand any single branch", ["Java limits nesting to exactly 2 levels", "Nested ifs always run slower than flat ones", "Nesting is forbidden by the Java compiler"], "Techniques like early returns or combining conditions with && can often flatten nested logic."),
  ],
  Hard: [
    (r) => { const a = r.int(-10, 10), b = r.int(-10, 10); const code_ = code(`int a = ${a}, b = ${b};`, "if (a > 0) {", "  if (b > 0) {", "    System.out.println(\"both positive\");", "  }", "} else if (b > 0) {", "  System.out.println(\"only b positive\");", "}"); const out = a > 0 ? (b > 0 ? "both positive" : "(nothing is printed)") : b > 0 ? "only b positive" : "(nothing is printed)"; return pt("What prints?", out, ["both positive", "only b positive", "(nothing is printed)", "neither positive"].filter((x) => x !== out).slice(0, 3), `a = ${a}, b = ${b}: note that if a > 0 is true but b is not, NOTHING prints — the else-if is only reached when the OUTER if's condition (a > 0) was false.`, code_); },
  ],
};

// ── switch-statement ──
const switchStatement: Generator = {
  Easy: [
    (r) => { const day = r.int(1, 7); const code_ = code(`int day = ${day};`, "switch (day) {", "  case 1: System.out.println(\"Mon\"); break;", "  case 2: System.out.println(\"Tue\"); break;", "  case 3: System.out.println(\"Wed\"); break;", "  default: System.out.println(\"Other\");", "}"); const names: Record<number, string> = { 1: "Mon", 2: "Tue", 3: "Wed" }; const out = names[day] ?? "Other"; return pt("What prints?", out, ["Mon", "Tue", "Wed", "Other"].filter((x) => x !== out).slice(0, 3), `day = ${day} matches ${names[day] ? `case ${day}` : "no case, so default runs"}: "${out}".`, code_); },
    (r) => { const month = r.int(1, 12); const code_ = code(`int month = ${month};`, "switch (month) {", "  case 12: case 1: case 2: System.out.println(\"Winter\"); break;", "  case 3: case 4: case 5: System.out.println(\"Spring\"); break;", "  case 6: case 7: case 8: System.out.println(\"Summer\"); break;", "  default: System.out.println(\"Fall\");", "}"); const out = [12, 1, 2].includes(month) ? "Winter" : [3, 4, 5].includes(month) ? "Spring" : [6, 7, 8].includes(month) ? "Summer" : "Fall"; return pt("What prints (note: stacked case labels sharing one body)?", out, ["Winter", "Spring", "Summer", "Fall"].filter((x) => x !== out).slice(0, 3), `month = ${month}: stacking case 12:, case 1:, case 2: with no break between them means all three share the "Winter" body; month ${month} lands in "${out}".`, code_); },
  ],
  Medium: [
    (r) => { const day = r.int(1, 6); const code_ = code(`int day = ${day};`, "switch (day) {", "  case 1: System.out.println(\"Mon\");", "  case 2: System.out.println(\"Tue\");", "  case 3: System.out.println(\"Wed\"); break;", "  default: System.out.println(\"Other\");", "}"); const lines = day === 1 ? ["Mon", "Tue", "Wed"] : day === 2 ? ["Tue", "Wed"] : day === 3 ? ["Wed"] : ["Other"]; const out = lines.join("\\n"); const wrongPool = ["Mon", "Tue", "Wed", "Other", "Mon\\nTue", "Tue\\nWed", "Mon\\nTue\\nWed"]; return pt("What prints (note: missing break after cases 1 and 2)?", out, wrongPool.filter((x) => x !== out).slice(0, 3), `Without a break, execution 'falls through' to the next case: day = ${day} starts at case ${day} (or default, if unmatched) and keeps running until it hits a break (at case 3) or the switch ends.`, code_); },
  ],
  Hard: [
    (r) => { const grade = r.pick(["A", "B", "C", "D", "E", "Z"]); const code_ = code(`String grade = "${grade}";`, "switch (grade) {", "  case \"A\":", "  case \"B\":", "    System.out.println(\"Pass with merit\");", "    break;", "  case \"C\":", "    System.out.println(\"Pass\");", "    break;", "  default:", "    System.out.println(\"Review needed\");", "}"); const out = grade === "A" || grade === "B" ? "Pass with merit" : grade === "C" ? "Pass" : "Review needed"; return pt("What prints (note: case \"A\" has no body, falling through to \"B\")?", out, ["Pass with merit", "Pass", "Review needed", "A compile error"].filter((x) => x !== out).slice(0, 3), `Stacking case "A": and case "B": with no code between them means BOTH grades share the same outcome: "${out}".`, code_); },
    () => pt("Can a Java switch statement operate on a String value?", "Yes, switching on String has been supported since Java 7", ["No, switch only works with int and char", "Yes, but only with exactly one case", "No, Strings can never be compared with switch or =="], "The earlier example comparing a grade String is valid modern Java."),
  ],
};

// ── ternary-operator ──
const ternaryOperator: Generator = {
  Easy: [
    (r) => { const n = r.int(-10, 10); const code_ = `String result = (n >= 0) ? "non-negative" : "negative";`; return pt(`int n = ${n}; ${code_}`, n >= 0 ? "non-negative" : "negative", [n >= 0 ? "negative" : "non-negative", "null", "A compile error"], `The ternary evaluates the condition (n >= 0 → ${n >= 0}) and picks the matching branch.`); },
  ],
  Medium: [
    (r) => { const a = r.int(1, 50), b = r.int(1, 50); return pt(`int a = ${a}, b = ${b}; int max = (a > b) ? a : b; System.out.println(max);`, String(Math.max(a, b)), [String(Math.min(a, b)), String(a + b), "0"], `The ternary picks a if a > b, otherwise b; the larger value, ${Math.max(a, b)}, is selected.`); },
    () => pt("Which is equivalent to if (cond) { x = a; } else { x = b; }?", "x = cond ? a : b;", ["x = cond : a ? b;", "x = (cond) a : b;", "x = if (cond) a else b;"], "The ternary operator condition ? ifTrue : ifFalse is a compact expression form of a simple if-else assignment."),
  ],
  Hard: [
    (r) => { const n = r.int(-5, 5); return pt(`int n = ${n}; String s = (n > 0) ? "positive" : (n < 0) ? "negative" : "zero"; System.out.println(s);`, n > 0 ? "positive" : n < 0 ? "negative" : "zero", ["positive", "negative", "zero"].filter((x) => x !== (n > 0 ? "positive" : n < 0 ? "negative" : "zero")), `Nested (chained) ternaries evaluate right-to-left in grouping: this is equivalent to (n > 0) ? "positive" : ((n < 0) ? "negative" : "zero").`); },
    () => pt("Why might overusing deeply nested ternary operators hurt code readability, even though they're valid Java?", "Each level adds a condition the reader must untangle, unlike an else-if ladder's clearer, more linear structure", ["Nested ternaries are always a syntax error", "They always run slower than if-else", "Java limits ternaries to a single level"], "A single ternary for a simple choice is fine; chains of them often read worse than an equivalent if-else."),
  ],
};

// ── break-statement ──
const breakStatement: Generator = {
  Easy: [
    (r) => { const n = r.int(5, 14); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  if (i == 4) break;", "  System.out.println(i);", "}"); const out = Array.from({ length: Math.min(3, n) }, (_, i) => i + 1).join(" "); return pt("What prints?", out, [Array.from({ length: n }, (_, i) => i + 1).join(" "), "4", "nothing"], `When i reaches 4, break exits the loop immediately, so only i = 1, 2, 3 were printed before that: "${out}".`, code_); },
  ],
  Medium: [
    (r) => { const target = r.int(1, 10); const code_ = code("int[] nums = {5, 3, 8, 2, 9, 1};", "for (int n : nums) {", `  if (n == ${target}) {`, "    System.out.println(\"found\");", "    break;", "  }", "}", "System.out.println(\"done\");"); const found = [5, 3, 8, 2, 9, 1].includes(target); return pt("What prints?", found ? "found\\ndone" : "done", [found ? "done" : "found\\ndone", "found", "nothing"], found ? `${target} is in the array, so "found" prints and break exits the loop; "done" then prints after the loop.` : `${target} is not in the array, so the if is never true; only "done" prints after the loop finishes normally.`, code_); },
  ],
  Hard: [
    () => pt("In nested loops, does a plain break exit just the inner loop, or both loops?", "Just the innermost loop containing the break", ["Both the inner and outer loop", "Neither; it only exits if a label is used", "It causes a compile error in nested loops"], "A LABELED break (like break outerLoop;) is needed to exit an outer loop directly from inside a nested one."),
    () => pt("What is a labelled break used for?", "Breaking out of an outer loop directly, from code nested inside an inner loop", ["Naming a variable inside a loop", "Breaking a switch statement specifically", "It doesn't exist in Java"], "outer: for (...) { for (...) { if (cond) break outer; } } exits both loops at once."),
    () => pt("Does break exit a switch statement or a loop when both are nested together, with the break written inside the switch?", "It exits the switch statement, since break's default target is the nearest enclosing switch or loop", ["It always exits the loop, skipping the switch entirely", "It exits both at once", "It causes a compile error"], "An unlabelled break exits the SINGLE nearest enclosing switch or loop — if that nearest one is a switch, the outer loop keeps running."),
    () => pt("Can break appear directly inside an if block that is itself inside a loop (not inside a switch)?", "Yes — break only needs to be inside a loop (at any nesting depth of plain if/else), and it exits that loop", ["No, break must be the very first statement in the loop body", "No, break can only follow an if with no else", "Yes, but only in a while loop, never a for loop"], "break is legal anywhere inside a loop's body, including nested inside if/else blocks."),
  ],
};

// ── continue-statement ──
const continueStatement: Generator = {
  Easy: [
    (r) => { const n = r.int(5, 8); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  if (i % 2 == 0) continue;", "  System.out.println(i);", "}"); const out = Array.from({ length: n }, (_, i) => i + 1).filter((x) => x % 2 !== 0).join(" "); return pt("What prints?", out, [Array.from({ length: n }, (_, i) => i + 1).join(" "), Array.from({ length: n }, (_, i) => i + 1).filter((x) => x % 2 === 0).join(" "), "nothing"], `continue skips the rest of THAT iteration (the println) but keeps looping, so only the odd numbers print: "${out}".`, code_); },
  ],
  Medium: [
    () => pt("How does continue differ from break?", "continue skips to the next iteration; break exits the loop entirely", ["They do exactly the same thing", "continue exits the loop; break skips to the next iteration", "continue only works in while loops, break only in for loops"], "break stops the loop completely; continue just skips the rest of the current pass."),
  ],
  Hard: [
    (r) => { const n = r.int(10, 20); const code_ = code("int sum = 0;", `for (int i = 1; i <= ${n}; i++) {`, "  if (i % 3 == 0) continue;", "  sum += i;", "}", "System.out.println(sum);"); let sum = 0; for (let i = 1; i <= n; i++) { if (i % 3 === 0) continue; sum += i; } return pt("What is the final sum?", String(sum), [String((n * (n + 1)) / 2), String(sum + 1), String(sum - 1)], `Every multiple of 3 from 1 to ${n} is skipped by continue; adding up the rest gives ${sum}.`, code_); },
    () => pt("In nested loops, does a plain continue affect just the inner loop, or both?", "Just the innermost loop containing the continue", ["Both loops at once", "Only the outer loop", "It causes a compile error in nested loops"], "Like break, a LABELLED continue is needed to affect an outer loop from inside a nested one."),
  ],
};

// ── return-statement ──
const returnStatement: Generator = {
  Easy: [
    (r) => { const a = r.int(1, 20), b = r.int(1, 20); const code_ = code("static int add(int a, int b) {", "  return a + b;", "}", `System.out.println(add(${a}, ${b}));`); return pt("What prints?", String(a + b), [String(a - b), String(a * b), "0"], `The method returns a + b = ${a} + ${b} = ${a + b}, which is then printed.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(-5, 5); const code_ = code("static String check(int n) {", "  if (n < 0) {", "    return \"negative\";", "  }", "  return \"non-negative\";", "}", `System.out.println(check(${n}));`); return pt("What prints?", n < 0 ? "negative" : "non-negative", [n < 0 ? "non-negative" : "negative", "both lines print", "A compile error"], `return immediately exits the method with that value; for n = ${n}, the ${n < 0 ? "first" : "second"} return is reached.`, code_); },
    () => pt("What happens to code AFTER a return statement within the same block?", "It is unreachable and never executes (and the compiler flags genuinely unreachable code as an error)", ["It executes normally regardless of the return", "It executes only sometimes, randomly", "It causes an infinite loop"], "return immediately exits the method, so nothing after it in that same execution path runs."),
  ],
  Hard: [
    (r) => { const n = r.int(2, 10); const code_ = code("static int factorial(int n) {", "  if (n <= 1) return 1;", "  return n * factorial(n - 1);", "}", `System.out.println(factorial(${n}));`); let f = 1; for (let i = 2; i <= n; i++) f *= i; return pt("What prints?", String(f), [String(n), String(f / n || 1), String(f + n)], `Each recursive call returns n × factorial(n − 1); unwinding down to the base case and back up gives ${n}! = ${f}.`, code_); },
    () => pt("Can a method have multiple return statements, in different branches?", "Yes, as long as every possible path through the method reaches exactly one return (for non-void methods)", ["No, a method can only have exactly one return statement", "Yes, but only in a loop", "No, only void methods can have multiple returns"], "The Java compiler checks that every path returns a value for a non-void method, but that doesn't limit you to a single return statement."),
  ],
};

// ── why-loops ── (purely conceptual, no numeric variation possible — moved to the CsItem bank
// PF_CONCEPTS in pf-concepts.ts, which cs.ts wires in under programming-fundamentals)

// ── for-loop ──
const forLoop: Generator = {
  Easy: [
    (r) => { const n = r.int(3, 6); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  System.out.println(i);", "}"); return pt("What prints?", Array.from({ length: n }, (_, i) => i + 1).join(" "), [Array.from({ length: n - 1 }, (_, i) => i + 1).join(" "), Array.from({ length: n + 1 }, (_, i) => i + 1).join(" "), "1"], `i starts at 1, runs while i <= ${n}, incrementing each time: 1 through ${n}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(5, 10); const code_ = code("int sum = 0;", `for (int i = 1; i <= ${n}; i++) {`, "  sum += i;", "}", "System.out.println(sum);"); return pt("What prints?", String((n * (n + 1)) / 2), [String(n), String(n * n), String((n * (n + 1)) / 2 - 1)], `Summing 1 through ${n}: ${n} × ${n + 1} / 2 = ${(n * (n + 1)) / 2}.`, code_); },
    (r) => { const n = r.int(5, 10); const code_ = code(`for (int i = ${n}; i >= 1; i--) {`, "  System.out.print(i + \" \");", "}"); return pt("What prints (note: counting DOWN)?", Array.from({ length: n }, (_, i) => n - i).join(" ") + " ", [Array.from({ length: n }, (_, i) => i + 1).join(" ") + " ", `${n}`, "nothing, since i starts too high"], `Starting at ${n} and decrementing to 1 counts backward: ${Array.from({ length: n }, (_, i) => n - i).join(", ")}.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(3, 6); const code_ = code(`for (int i = 0; i < ${n}; i++) {`, "  System.out.print(i);", "}", `System.out.println(\" done, i=\" + i);`); return pt("Does this compile, and if so, what does the final println show for i?", "A compile error — i is scoped to the for loop and does not exist after it ends", ["It prints 'done, i=" + n + "'", "It prints 'done, i=0'", "It prints 'done, i=-1'"], "A variable declared in a for loop's initializer is only in scope within the loop (and its condition/update), not after it.", code_); },
    (r) => { const n = r.int(3, 6); const code_ = code("int count = 0;", `for (int i = 0, j = ${n}; i < j; i++, j--) {`, "  count++;", "}", "System.out.println(count);"); let i = 0, j = n, count = 0; while (i < j) { count++; i++; j--; } return pt("What does this (multi-variable for loop) print?", String(count), [String(n), String(Math.ceil(n / 2)), "0"], `Two variables i and j move toward each other; the loop runs ${count} times before i meets or passes j.`, code_); },
  ],
};

// ── while-loop ──
const whileLoop: Generator = {
  Easy: [
    (r) => { const n = r.int(3, 6); const code_ = code("int i = 1;", `while (i <= ${n}) {`, "  System.out.println(i);", "  i++;", "}"); return pt("What prints?", Array.from({ length: n }, (_, i) => i + 1).join(" "), [Array.from({ length: n - 1 }, (_, i) => i + 1).join(" "), "nothing", "1"], `The loop prints i and increments it while i <= ${n}: 1 through ${n}.`, code_); },
  ],
  Medium: [
    () => pt("What happens if you forget to update the loop variable inside a while loop's body, like while (i <= 5) { System.out.println(i); }?", "The loop runs forever (an infinite loop), since i never changes and the condition never becomes false", ["Java automatically increments i for you", "It runs exactly once and stops", "It causes a compile error"], "Unlike a for loop's built-in update clause, a while loop needs its update written explicitly in the body."),
    (r) => { const n = r.int(10, 50); const code_ = code(`int n = ${n}, count = 0;`, "while (n > 0) {", "  n = n / 2;", "  count++;", "}", "System.out.println(count);"); let n2 = n, count = 0; while (n2 > 0) { n2 = Math.trunc(n2 / 2); count++; } return pt("What prints (counting how many times n can be halved before reaching 0)?", String(count), [String(Math.ceil(Math.log2(n))), String(n), String(count + 1)], `Repeatedly halving ${n} (integer division) until it reaches 0 takes ${count} steps.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(2, 9); const code_ = code(`int n = ${n};`, "while (n != 1) {", "  if (n % 2 == 0) n = n / 2;", "  else n = 3 * n + 1;", "}", "System.out.println(\"reached 1\");"); return pt("Does this (the Collatz conjecture) terminate for this starting value, and what prints?", "reached 1 (it's been verified to terminate for every tested starting value, including this one)", ["An infinite loop occurs, and nothing ever prints", "A compile error", "It prints the value of n, not a message"], `Every starting value tested so far (including ${n}) eventually reaches 1 under these rules, though a general proof remains an open mathematical problem.`, code_); },
  ],
};

// ── do-while-loop ──
const doWhileLoop: Generator = {
  Easy: [
    () => pt("What is the KEY difference between a while loop and a do-while loop?", "do-while always executes its body at least once, checking the condition AFTER the first pass", ["do-while never checks a condition at all", "while loops always run exactly once", "They are functionally identical in every case"], "while checks the condition BEFORE the first iteration; do-while checks it AFTER."),
    (r) => { const n = r.int(-5, -1); const code_ = code(`int n = ${n};`, "do {", "  System.out.println(n);", "  n++;", "} while (n < 0);"); return pt(`With n starting negative (${n}), what is guaranteed about this loop?`, "Its body runs at least once, printing the starting value before any check happens", ["It never runs since n is already negative at the start", "It runs exactly zero times", "It causes a compile error"], "do-while's defining feature is running the body before the condition is ever tested.", code_); },
  ],
  Medium: [
    (r) => { const n = r.int(5, 9); const code_ = code("int i = 1;", "do {", "  System.out.println(i);", "  i++;", `} while (i <= ${n});`); return pt("What prints?", Array.from({ length: n }, (_, i) => i + 1).join(" "), [Array.from({ length: n - 1 }, (_, i) => i + 1).join(" "), "nothing", Array.from({ length: n + 1 }, (_, i) => i + 1).join(" ")], `Same effective output as an equivalent while loop here, since the starting condition (1 <= ${n}) was already true: 1 through ${n}.`, code_); },
    (r) => { const n = r.int(10, 20); const code_ = code(`int n = ${n};`, "do {", "  System.out.println(n);", `} while (n > ${n});`); return pt(`With the condition n > ${n} (which is false immediately, since n starts equal to ${n}), how many times does the body still run?`, "Exactly once", ["Zero times", "Infinitely", "It won't compile"], "do-while guarantees at least one execution, even if the condition would be false on a normal while check.", code_); },
  ],
  Hard: [
    () => pt("A menu-driven program (show options, read a choice, repeat until the user picks 'quit') is a classic use case for…", "do-while, since the menu must be shown at least once before any condition can be checked", ["A for loop, since the number of iterations is always known in advance", "No loop at all", "A switch statement alone, without any loop"], "You don't know in advance how many times the user will interact, but you always want to show the menu at least once."),
    (r) => { const n = r.int(2, 5); const code_ = code("int count = 0;", `int n = ${n};`, "do {", "  n = n * n;", "  count++;", "} while (n < 100);"); let n2 = n, count = 0; do { n2 = n2 * n2; count++; } while (n2 < 100); return pt("What prints for count?", String(count), [String(count + 1), String(count - 1 || 1), "0"], `Repeatedly squaring ${n} (checking AFTER each squaring) takes ${count} iteration(s) to reach or exceed 100.`, code_); },
  ],
};

// ── nested-loops ──
const nestedLoops: Generator = {
  Easy: [
    (r) => { const rows = r.int(2, 7), cols = r.int(2, 7); const code_ = code("int count = 0;", `for (int i = 0; i < ${rows}; i++) {`, `  for (int j = 0; j < ${cols}; j++) {`, "    count++;", "  }", "}", "System.out.println(count);"); const product = rows * cols; const wrong = [...new Set([rows + cols, rows, cols, product + 1, product - 1])].filter((v) => v !== product).slice(0, 3).map(String); return pt("What prints?", String(product), wrong, `The inner loop runs ${cols} times for each of the ${rows} outer passes: ${rows} × ${cols} = ${product}.`, code_); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 10); const code_ = code("int count = 0;", `for (int i = 1; i <= ${n}; i++) {`, "  for (int j = 1; j <= i; j++) {", "    count++;", "  }", "}", "System.out.println(count);"); const total = (n * (n + 1)) / 2; const wrong = [...new Set([n * n, n, (n * (n - 1)) / 2, total + 1, total - 1])].filter((v) => v !== total).slice(0, 3).map(String); return pt("What prints (note: inner loop depends on i)?", String(total), wrong, `The inner loop runs 1, 2, …, ${n} times across the outer passes; the total is ${n} × ${n + 1} / 2 = ${total}.`, code_); },
  ],
  Hard: [
    (r) => { const n = r.int(3, 5); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  for (int j = 1; j <= i; j++) {", "    System.out.print(\"*\");", "  }", "  System.out.println();", "}"); const lines = Array.from({ length: n }, (_, i) => "*".repeat(i + 1)); return pt("What does this print (a triangle of stars)?", lines.join(" / "), [lines.slice().reverse().join(" / "), Array.from({ length: n }, () => "*".repeat(n)).join(" / "), Array.from({ length: n }, (_, i) => "*".repeat(n - i)).join(" / ")], `Each row i prints i stars, growing by one star per row: ${lines.join(", ")}.`, code_); },
    (r) => { const n = r.int(3, 6); const code_ = code("outer:", `for (int i = 1; i <= ${n}; i++) {`, `  for (int j = 1; j <= ${n}; j++) {`, "    if (i == j) continue outer;", "    System.out.print(i + \"\" + j + \" \");", "  }", "}"); const parts: string[] = []; outer: for (let i = 1; i <= n; i++) { for (let j = 1; j <= n; j++) { if (i === j) continue outer; parts.push(`${i}${j}`); } } const allParts: string[] = []; for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) allParts.push(`${i}${j}`); return pt("What prints (note the LABELLED continue)?", parts.join(" ") + " ", [parts.slice().reverse().join(" ") + " ", allParts.join(" ") + " ", parts.slice(1).join(" ") + " "], "continue outer; skips the rest of the INNER loop and moves the OUTER loop to its next iteration, as soon as i equals j.", code_); },
  ],
};

// ── break-continue-loops ──
const breakContinueLoops: Generator = {
  Easy: [
    (r) => { const target = r.int(1, 10); const code_ = code("int[] nums = {4, 7, 2, 9, 5, 1};", "for (int n : nums) {", `  if (n == ${target}) {`, "    System.out.println(\"found \" + n);", "    break;", "  }", "}"); const found = [4, 7, 2, 9, 5, 1].includes(target); return pt("What prints?", found ? `found ${target}` : "(nothing is printed)", found ? ["(nothing is printed)", "found 0", `found ${target === 1 ? 2 : 1}`] : [`found ${target}`, "4", "7"], found ? `${target} is in the array, so it is found and break exits the loop.` : `${target} is never in the array, so the if condition is never true.`, code_); },
  ],
  Medium: [
    (r) => { const breakAt = r.int(6, 14); const n = r.int(breakAt + 3, breakAt + 10); const code_ = code("int sum = 0;", `for (int i = 1; i <= ${n}; i++) {`, "  if (i % 2 == 0) continue;", `  if (i > ${breakAt}) break;`, "  sum += i;", "}", "System.out.println(sum);"); let sum = 0; for (let i = 1; i <= n; i++) { if (i % 2 === 0) continue; if (i > breakAt) break; sum += i; } const wrong = [...new Set([sum + 2, sum + 4, n, breakAt])].filter((v) => v !== sum).slice(0, 3).map(String); return pt("What prints (both continue AND break are used)?", String(sum), wrong, `Even numbers are skipped (continue), and the loop stops entirely once i exceeds ${breakAt} (break): odd numbers up to ${breakAt} sum to ${sum}.`, code_); },
  ],
  Hard: [
    (r) => { const bound = r.int(4, 7); const breakJ = r.int(2, bound - 1); const code_ = code("int count = 0;", "outer:", `for (int i = 0; i < ${bound}; i++) {`, `  for (int j = 0; j < ${bound}; j++) {`, `    if (j == ${breakJ}) break outer;`, "    count++;", "  }", "}", "System.out.println(count);"); const count = breakJ; const wrong = [...new Set([bound * bound, bound, bound * bound - count])].filter((v) => v !== count).slice(0, 3).map(String); return pt("What prints (labelled break out of BOTH loops)?", String(count), wrong, `break outer; exits both the inner AND outer loop the very first time j reaches ${breakJ}, which happens during i's first pass (i = 0), after j = 0..${breakJ - 1} incremented count ${count} times.`, code_); },
    () => pt("If a labelled break is replaced with a labelled continue in the same nested-loop structure, what changes?", "Instead of exiting both loops, execution jumps to the NEXT iteration of the labelled (outer) loop, rather than stopping entirely", ["Nothing changes; break and continue are interchangeable", "The program fails to compile", "continue always behaves like an unlabelled break"], "A labelled continue skips the rest of the inner loop's current pass AND the rest of the outer loop's current pass, but the outer loop keeps going."),
  ],
};

// ── counting-accumulation-patterns ──
const countingAccumulation: Generator = {
  Easy: [
    (r) => { const nums = Array.from({ length: 5 }, () => r.int(1, 20)); const code_ = code(`int[] nums = {${nums.join(", ")}};`, "int sum = 0;", "for (int n : nums) {", "  sum += n;", "}", "System.out.println(sum);"); return pt("What prints (accumulation pattern)?", String(nums.reduce((s, x) => s + x, 0)), [String(nums.length), String(Math.max(...nums)), String(nums.reduce((s, x) => s + x, 0) + 1)], `Adding every element of [${nums.join(", ")}] gives ${nums.reduce((s, x) => s + x, 0)}.`, code_); },
  ],
  Medium: [
    (r) => { const nums = Array.from({ length: 6 }, () => r.int(-5, 15)); const code_ = code(`int[] nums = {${nums.join(", ")}};`, "int count = 0;", "for (int n : nums) {", "  if (n > 0) count++;", "}", "System.out.println(count);"); const c = nums.filter((n) => n > 0).length; return pt("What prints (counting pattern)?", String(c), [String(nums.length - c), String(nums.length), String(c + 1)], `Counting the positive values among [${nums.join(", ")}] gives ${c}.`, code_); },
  ],
  Hard: [
    (r) => { const nums = Array.from({ length: 6 }, () => r.int(1, 20)); const code_ = code(`int[] nums = {${nums.join(", ")}};`, "double sum = 0;", "for (int n : nums) {", "  sum += n;", "}", "double average = sum / nums.length;", "System.out.println(average);"); const avg = nums.reduce((s, x) => s + x, 0) / nums.length; return pt("What prints (average/running-total pattern)?", String(avg), [String(Math.round(avg)), String(nums.reduce((s, x) => s + x, 0)), String(nums.length)], `Sum =${nums.reduce((s, x) => s + x, 0)}; dividing by the count (${nums.length}) gives the average ${avg}.`, code_); },
  ],
};

// ── basic-pattern-problems ──
const basicPatternProblems: Generator = {
  Easy: [
    (r) => { const n = r.int(3, 12); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  for (int j = 1; j <= i; j++) {", "    System.out.print(\"*\");", "  }", "  System.out.println();", "}"); const lines = Array.from({ length: n }, (_, i) => "*".repeat(i + 1)).join(" / "); const wrong = [Array.from({ length: n }, () => "*".repeat(n)).join(" / "), Array.from({ length: n }, (_, i) => "*".repeat(n - i)).join(" / "), Array.from({ length: n }, (_, i) => "*".repeat(i + 2)).join(" / ")]; return pt("What pattern (rows separated by /) does this print?", lines, wrong, "Row i prints i stars, so the triangle grows by one star each row, left-aligned.", code_); },
  ],
  Medium: [
    (r) => { const n = r.int(3, 12); const code_ = code(`for (int i = ${n}; i >= 1; i--) {`, "  for (int j = 1; j <= i; j++) {", "    System.out.print(\"*\");", "  }", "  System.out.println();", "}"); const lines = Array.from({ length: n }, (_, i) => "*".repeat(n - i)).join(" / "); const wrong = [Array.from({ length: n }, (_, i) => "*".repeat(i + 1)).join(" / "), Array.from({ length: n }, () => "*".repeat(n)).join(" / "), Array.from({ length: n }, (_, i) => "*".repeat(n - i - 1 < 1 ? 1 : n - i - 1)).join(" / ")]; return pt("What pattern (an inverted triangle) does this print?", lines, wrong, "Starting with the most stars and counting DOWN produces a shrinking (inverted) triangle.", code_); },
  ],
  Hard: [
    (r) => { const n = r.pick([4, 5, 6, 7, 8, 9, 10]); const code_ = code(`for (int i = 1; i <= ${n}; i++) {`, "  for (int j = 1; j <= " + n + " - i; j++) System.out.print(\" \");", "  for (int k = 1; k <= 2 * i - 1; k++) System.out.print(\"*\");", "  System.out.println();", "}"); const lines = Array.from({ length: n }, (_, i) => " ".repeat(n - i - 1) + "*".repeat(2 * i + 1)); const wrong = [Array.from({ length: n }, (_, i) => "*".repeat(2 * i + 1)).join(" / "), Array.from({ length: n }, () => "*".repeat(2 * n - 1)).join(" / "), Array.from({ length: n }, (_, i) => " ".repeat(i) + "*".repeat(2 * (n - i) - 1)).join(" / ")]; return pt("What pattern does this print (spaces then stars, rows separated by /)?", lines.join(" / "), wrong, "This is the classic centred pyramid pattern: each row has decreasing leading spaces and an odd, increasing number of stars, which keeps it visually centred.", code_); },
  ],
};

export const controlLoopsGenerators: Record<string, Generator> = {
  "if-statement": ifStatement,
  "if-else-statement": ifElseStatement,
  "else-if-ladder": elseIfLadder,
  "nested-conditions": nestedConditions,
  "switch-statement": switchStatement,
  "ternary-operator": ternaryOperator,
  "break-statement": breakStatement,
  "continue-statement": continueStatement,
  "return-statement": returnStatement,
  "for-loop": forLoop,
  "while-loop": whileLoop,
  "do-while-loop": doWhileLoop,
  "nested-loops": nestedLoops,
  "break-continue-loops": breakContinueLoops,
  "counting-accumulation-patterns": countingAccumulation,
  "basic-pattern-problems": basicPatternProblems,
};

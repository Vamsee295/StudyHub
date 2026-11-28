// Practice for Operators & Expressions and Input/Output. Every traced value is computed in TS
// using the SAME Java arithmetic rules (int truncation, operator precedence), so the stored
// answer always matches what javac + the JVM would actually produce.
import type { Generator, RawQ } from "./core";

const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });
const idiv = (a: number, b: number) => Math.trunc(a / b);

// ── arithmetic-operators ──
const arithmeticOperators: Generator = {
  Easy: [
    (r) => { const a = r.int(2, 20), b = r.int(2, 9); return pt(`int a = ${a}, b = ${b}; System.out.println(a + b);`, String(a + b), [String(a - b), String(a * b), String(idiv(a, b))], `The + operator adds the two values: ${a} + ${b} = ${a + b}.`); },
    (r) => { const a = r.int(10, 30), b = r.int(2, 9); return pt(`int a = ${a}, b = ${b}; System.out.println(a - b);`, String(a - b), [String(a + b), String(b - a), String(idiv(a, b))], `The - operator subtracts b from a: ${a} − ${b} = ${a - b}.`); },
  ],
  Medium: [
    (r) => { const a = r.int(2, 9), b = r.int(2, 9); return pt(`int a = ${a}, b = ${b}; System.out.println(a * b);`, String(a * b), [String(a + b), String(idiv(a, b)), String(a * b + 1)], `The * operator multiplies the two values: ${a} × ${b} = ${a * b}.`); },
    (r) => { let a = r.int(10, 50); const b = r.int(2, 9); if (a % b === 0) a++; return pt(`int a = ${a}, b = ${b}; System.out.println(a / b);`, String(idiv(a, b)), [String(Math.round((a / b) * 100) / 100), String(idiv(a, b) + 1), String(a % b)], `Integer division truncates: ${a} / ${b} = ${idiv(a, b)} (dropping the fraction, not rounding).`); },
    (r) => { const a = r.int(10, 50), b = r.int(2, 9); return pt(`int a = ${a}, b = ${b}; System.out.println(a % b);`, String(a % b), [String(idiv(a, b)), String(b % a), String(a % b === 0 ? 1 : 0)], `The remainder of ${a} ÷ ${b} is ${a % b}.`); },
  ],
  Hard: [
    (r) => { const a = r.int(-30, -5), b = r.int(2, 9); return pt(`int a = ${a}, b = ${b}; System.out.println(a % b);`, String(a % b), [String(Math.abs(a % b)), String(idiv(a, b)), "0"], `Java's % keeps the sign of the DIVIDEND (a), not the divisor: ${a} % ${b} = ${a % b}.`); },
    (r) => { const a = r.int(2, 9); return pt(`double d = ${a} / 2; System.out.println(d);`, `${idiv(a, 2)}.0`, [`${a / 2}`, `${idiv(a, 2)}`, "2.0"], `${a} and 2 are both int, so ${a} / 2 truncates to ${idiv(a, 2)} FIRST, then widens to ${idiv(a, 2)}.0 when stored in a double.`); },
    (r) => { const a = r.int(2, 9); return pt(`double d = ${a} / 2.0; System.out.println(d);`, `${a / 2}`, [`${idiv(a, 2)}.0`, `${a / 2 + 1}`, "2.0"], `Since 2.0 is a double, the division is floating-point: ${a} / 2.0 = ${a / 2}.`); },
  ],
};

// ── assignment-operators ──
const assignmentOperators: Generator = {
  Easy: [
    (r) => { const a = r.int(5, 20), b = r.int(2, 9); return pt(`int x = ${a}; x += ${b}; System.out.println(x);`, String(a + b), [String(a - b), String(a), String(b)], `x += ${b} means x = x + ${b} = ${a} + ${b} = ${a + b}.`); },
    (r) => { const a = r.int(10, 30), b = r.int(2, 9); return pt(`int x = ${a}; x -= ${b}; System.out.println(x);`, String(a - b), [String(a + b), String(a), String(b - a)], `x -= ${b} means x = x − ${b} = ${a - b}.`); },
  ],
  Medium: [
    (r) => { const a = r.int(2, 9), b = r.int(2, 9); return pt(`int x = ${a}; x *= ${b}; System.out.println(x);`, String(a * b), [String(a + b), String(a), String(idiv(a, b))], `x *= ${b} means x = x × ${b} = ${a * b}.`); },
    (r) => { let a = r.int(10, 50); const b = r.int(2, 9); if (a % b === 0) a++; return pt(`int x = ${a}; x /= ${b}; System.out.println(x);`, String(idiv(a, b)), [String(a), String(Math.round((a / b) * 100) / 100), String(a % b)], `x /= ${b} means x = x / ${b}; with int x, this truncates: ${idiv(a, b)}.`); },
  ],
  Hard: [
    (r) => { const a = r.int(200, 250); return pt(`byte b = (byte) ${a}; b += 10; System.out.println(b);`, String(((((a + 10) % 256) + 256) % 256) - (((((a + 10) % 256) + 256) % 256) >= 128 ? 256 : 0)), [String(a + 10), "127", "-128"], `Compound assignment operators (+=) include an IMPLICIT cast back to byte, unlike plain b = b + 10 (which would need an explicit cast); the result wraps within byte's range.`); },
    (r) => { const a = r.int(3, 9); return pt(`int x = ${a}; x = x++ + ++x; System.out.println(x);`, String(a + (a + 2)), [String(2 * a + 1), String(2 * a), String(3 * a)], `x++ returns ${a} then x becomes ${a + 1}; ++x then makes x ${a + 2} and returns that: ${a} + ${a + 2} = ${a + (a + 2)}. (Some languages leave this ordering unspecified, but Java guarantees strict left-to-right evaluation.)`); },
  ],
};

// ── unary-operators ──
const unaryOperators: Generator = {
  Easy: [
    (r) => { const a = r.int(5, 20); return pt(`int x = ${a}; x++; System.out.println(x);`, String(a + 1), [String(a), String(a + 2), String(a - 1)], `x++ (post-increment, as a standalone statement) increases x by 1: ${a} → ${a + 1}.`); },
    (r) => { const a = r.int(5, 20); return pt(`int x = ${a}; x--; System.out.println(x);`, String(a - 1), [String(a), String(a + 1), String(a - 2)], `x-- decreases x by 1: ${a} → ${a - 1}.`); },
  ],
  Medium: [
    (r) => { const a = r.int(5, 20); return pt(`int x = ${a}; int y = x++; System.out.println(y + " " + x);`, `${a} ${a + 1}`, [`${a + 1} ${a + 1}`, `${a} ${a}`, `${a + 1} ${a}`], `Post-increment x++ returns the OLD value (${a}) for y, THEN increments x to ${a + 1}.`); },
    (r) => { const a = r.int(5, 20); return pt(`int x = ${a}; int y = ++x; System.out.println(y + " " + x);`, `${a + 1} ${a + 1}`, [`${a} ${a + 1}`, `${a} ${a}`, `${a + 1} ${a}`], `Pre-increment ++x increments x FIRST (to ${a + 1}), then returns that new value for y.`); },
  ],
  Hard: [
    (r) => { const a = r.int(3, 9); return pt(`int x = ${a}; int y = x++ + x++; System.out.println(y);`, String(a + (a + 1)), [String(2 * a), String(2 * (a + 1)), String(3 * a)], `The first x++ gives ${a} (then x becomes ${a + 1}); the second x++ gives ${a + 1} (then x becomes ${a + 2}). y = ${a} + ${a + 1} = ${a + (a + 1)}.`); },
    (r) => { const a = r.int(3, 9); return pt(`int x = ${a}; x = x++; System.out.println(x);`, String(a), [String(a + 1), String(a - 1), "0"], `x++ evaluates to the OLD value (${a}), and that old value is what gets assigned back to x — the increment's effect is overwritten by the assignment itself.`); },
  ],
};

// ── bitwise-operators ──
const bitwiseOperators: Generator = {
  Easy: [
    (r) => { const a = r.int(1, 15), b = r.int(1, 15); return pt(`int a = ${a}, b = ${b}; System.out.println(a & b);`, String(a & b), [String(a | b), String(a ^ b), String(a + b)], `& (bitwise AND): ${a.toString(2)} & ${b.toString(2)} = ${(a & b).toString(2)} = ${a & b}.`); },
    (r) => { const a = r.int(1, 15), b = r.int(1, 15); return pt(`int a = ${a}, b = ${b}; System.out.println(a | b);`, String(a | b), [String(a & b), String(a ^ b), String(a - b)], `| (bitwise OR): ${a.toString(2)} | ${b.toString(2)} = ${(a | b).toString(2)} = ${a | b}.`); },
  ],
  Medium: [
    (r) => { const a = r.int(1, 15), b = r.int(1, 15); return pt(`int a = ${a}, b = ${b}; System.out.println(a ^ b);`, String(a ^ b), [String(a & b), String(a | b), String(a * b)], `^ (bitwise XOR) is 1 where the bits DIFFER: ${a} ^ ${b} = ${a ^ b}.`); },
    (r) => { const a = r.int(2, 20), k = r.int(1, 3); return pt(`int a = ${a}; System.out.println(a << ${k});`, String(a << k), [String(a >> k), String(a * k), String(a + k)], `Left shift by ${k} multiplies by 2^${k}: ${a} × ${2 ** k} = ${a << k}.`); },
  ],
  Hard: [
    (r) => { const a = r.int(20, 100), k = r.int(1, 3); return pt(`int a = ${a}; System.out.println(a >> ${k});`, String(a >> k), [String(a << k), String(idiv(a, k)), String(a - k)], `Right shift by ${k} divides by 2^${k}, dropping the remainder: ${a} / ${2 ** k} = ${a >> k}.`); },
    (r) => { const a = r.int(1, 15); return pt(`int a = ${a}; System.out.println(~a);`, String(~a), [String(-a), String(a), String(-a - 2)], `~ (bitwise NOT) flips every bit, which for two's-complement integers equals −(a + 1): ~${a} = ${~a}.`); },
  ],
};

// ── operator-precedence ──
const operatorPrecedence: Generator = {
  Easy: [
    (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9); return pt(`System.out.println(${a} + ${b} * ${c});`, String(a + b * c), [String((a + b) * c), String(a * b + c), String(a + b + c)], `Multiplication runs before addition: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}.`); },
  ],
  Medium: [
    (r) => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6); return pt(`System.out.println((${a} + ${b}) * ${c});`, String((a + b) * c), [String(a + b * c), String(a * c + b), String(a + b + c)], `Parentheses run first: ${a} + ${b} = ${a + b}; then × ${c} = ${(a + b) * c}.`); },
    (r) => { const a = r.int(10, 30), b = r.int(2, 9), c = r.int(2, 9); return pt(`System.out.println(${a} - ${b} - ${c});`, String(a - b - c), [String(a - (b - c)), String(a + b - c), String(a + b + c)], `Same-precedence operators run left to right: (${a} − ${b}) − ${c} = ${a - b - c}.`); },
  ],
  Hard: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(2, 6), d = r.int(1, 9); return pt(`System.out.println(${a} + ${b} % ${c} * ${d});`, String(a + (b % c) * d), [String((a + b) % (c * d)), String(a + b % (c * d)), String((a + b) % c * d)], `% and * share the same precedence as each other (above +), and run left to right: ${b} % ${c} = ${b % c}, then × ${d} = ${(b % c) * d}, then + ${a} = ${a + (b % c) * d}.`); },
    (r) => { const a = r.pick([true, false]), b = r.pick([true, false]), c = r.pick([true, false]); return pt(`boolean a = ${a}, b = ${b}, c = ${c}; System.out.println(a || b && c);`, String(a || (b && c)), [String((a || b) && c), String(a && (b || c)), String(!a && !b && !c)], `&& has higher precedence than ||, so this means a || (b && c): ${a} || (${b} && ${c}) = ${a || (b && c)}.`); },
  ],
};

// ── printing-output ──
const printingOutput: Generator = {
  Easy: [
    (r) => { const v = r.int(1, 100); return pt(`System.out.println(${v});`, `${v} (followed by a new line)`, [`${v} (no new line)`, `"${v}"`, "A compile error"], "println always adds a newline after printing its argument."); },
    () => pt("Which statement correctly prints the text Hello?", "System.out.println(\"Hello\");", ["System.out.println(Hello);", "print(\"Hello\")", "System.out.print(\"Hello\")();"], "String literals must be in double quotes, and the statement must end with a semicolon."),
  ],
  Medium: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9); return pt(`System.out.println(${a} + ${b} + "!");`, `"${a + b}!"`, [`"${a}${b}!"`, `"${a}+${b}!"`, `"${a + b}"`], `Both operands before the string are numbers, so + adds them numerically first (${a} + ${b} = ${a + b}), THEN concatenates with "!": "${a + b}!".`); },
    (r) => { const a = r.int(1, 9), b = r.int(1, 9); return pt(`System.out.println("" + ${a} + ${b});`, `"${a}${b}"`, [`"${a + b}"`, `"${a}+${b}"`, `"${b}${a}"`], `Once a String appears first, + becomes concatenation left to right: "" + ${a} gives "${a}", then + ${b} gives "${a}${b}" (text, not arithmetic).`); },
  ],
  Hard: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9); return pt(`System.out.println(${a} + ${b} + ${c} + "");`, `"${a + b + c}"`, [`"${a}${b}${c}"`, `"${a + b}${c}"`, `"${a}${b + c}"`], `All three are numbers before the empty string, so they add numerically first: ${a} + ${b} + ${c} = ${a + b + c}, then concatenated with "".`); },
    () => pt("Why does print() followed by more print() calls on separate lines put output all on ONE console line?", "print() (unlike println()) does not add a newline after its output", ["print() always adds two newlines", "Java merges all print statements into one automatically", "This never actually happens in real programs"], "Each print() just appends text; only println() (or an explicit \\n) starts a new line."),
  ],
};

// ── print-vs-println ──
const printVsPrintln: Generator = {
  Easy: [
    () => pt("What is the key difference between print() and println()?", "println() adds a newline after printing; print() does not", ["print() adds a newline; println() does not", "They are completely identical", "print() only works with numbers"], "The 'ln' in println stands for 'line'."),
    (r) => { const a = r.int(1, 9), b = r.int(1, 9); return pt(`System.out.print(${a}); System.out.print(${b});`, `${a}${b} (on the same line)`, [`${a}\\n${b}`, `${a} ${b}`, "A compile error"], "Neither call adds a newline, so the output runs together on one line with no space."); },
  ],
  Medium: [
    (r) => { const a = r.int(1, 9), b = r.int(1, 9); return pt(`System.out.println(${a}); System.out.println(${b});`, `${a}\\n${b} (on two separate lines)`, [`${a}${b} (one line)`, `${a} ${b}`, "A compile error"], "Each println() ends with a newline, pushing the next output to a new line."); },
    () => pt("System.out.println(); with no arguments does what?", "Prints just a blank line (a newline with nothing before it)", ["Causes a compile error, since println needs an argument", "Prints the word 'null'", "Does nothing at all, not even a newline"], "println() is overloaded to accept zero arguments, printing an empty line."),
  ],
  Hard: [
    (r) => { const a = r.int(1, 9); return pt(`System.out.printf("%d", ${a});`, `${a} (no newline, formatted like print)`, [`${a}\\n`, `"${a}"`, "A compile error"], "printf behaves like print (no automatic newline) but supports format specifiers like %d for formatted output."); },
    () => pt("Why might mixing print() and println() carelessly in a loop produce confusing output?", "Forgetting a println() can leave several pieces of output running together on the same line unexpectedly", ["print() and println() can never be used in the same program", "println() always overwrites previous output", "print() cannot be called more than once"], "Consistently choosing one or the other (or being deliberate about newlines) avoids this common beginner mix-up."),
  ],
};

export const operatorsIoGenerators: Record<string, Generator> = {
  "arithmetic-operators": arithmeticOperators,
  "assignment-operators": assignmentOperators,
  "unary-operators": unaryOperators,
  "bitwise-operators": bitwiseOperators,
  "operator-precedence": operatorPrecedence,
  "printing-output": printingOutput,
  "print-vs-println": printVsPrintln,
};

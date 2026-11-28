// Practice for the Strings module. Every traced value is computed in TS by literally running
// the same String logic (charAt, substring, equality, etc.) the Java snippet describes.
import type { Generator, RawQ } from "./core";

const code = (...lines: string[]) => lines.join("\n");
const pt = (q: string, correct: string, wrong: string[], e: string, src?: string): RawQ => ({ q, correct, wrong, explanation: e, code: src });
const wrongNums = (correct: number, candidates: number[]): string[] =>
  [...new Set(candidates)].filter((v) => v !== correct).slice(0, 3).map(String);
const WORDS = ["banana", "elephant", "programming", "keyboard", "sunshine", "mountain", "javascript", "umbrella", "notebook", "triangle"];

// ── string-indexing ──
const stringIndexing: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS); const i = r.int(0, w.length - 1); const code_ = code(`String s = "${w}";`, `System.out.println(s.charAt(${i}));`); return pt("What prints?", w[i], [w[(i + 1) % w.length], w[(i + 2) % w.length], String(i)], `charAt(${i}) returns the character at the zero-based index ${i} of "${w}", which is '${w[i]}'.`, code_); },
  ],
  Medium: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String s = "${w}";`, "System.out.println(s.charAt(s.length() - 1));"); return pt("What prints (the LAST character)?", w[w.length - 1], [w[0], String(w.length), w[w.length - 2]], `s.length() - 1 is the last valid index of "${w}" (length ${w.length}), giving its final character, '${w[w.length - 1]}'.`, code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String s = "${w}";`, "System.out.println(s.charAt(s.length()));"); return pt("What happens?", "StringIndexOutOfBoundsException is thrown — valid indices only go up to length() - 1", ["It prints a space", "It prints the first character again", "It silently returns null"], `A String of length ${w.length} has valid indices 0 through ${w.length - 1}; index ${w.length} is one past the end, so charAt throws an exception rather than returning anything.`, code_); },
  ],
};

// ── length-method ──
const lengthMethod: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String s = "${w}";`, "System.out.println(s.length());"); return pt("What prints?", String(w.length), wrongNums(w.length, [w.length + 1, w.length - 1, 0]), `"${w}" has ${w.length} characters, so s.length() returns ${w.length}.`, code_); },
  ],
  Medium: [
    (r) => { const w1 = r.pick(WORDS), w2 = r.pick(WORDS); const combined = w1 + w2; const code_ = code(`String s = "${w1}" + "${w2}";`, "System.out.println(s.length());"); return pt("What prints (length after concatenation)?", String(combined.length), wrongNums(combined.length, [w1.length, w2.length, combined.length + 1]), `Concatenating "${w1}" (${w1.length} chars) and "${w2}" (${w2.length} chars) gives a combined length of ${combined.length}.`, code_); },
    () => { const code_ = code("String s = \"\";", "System.out.println(s.length());"); return pt("What prints (an empty String, not null)?", "0", ["1", "A NullPointerException is thrown", "-1"], "An empty String \"\" is a valid object containing zero characters, so length() correctly reports 0 (this is different from s being null).", code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String s = "${w}";`, "String t = null;", "System.out.println(s.length());", "System.out.println(t.length());"); return pt("What happens on the SECOND println?", "A NullPointerException is thrown, since t doesn't reference any String object to call length() on", [`It prints 0`, `It prints ${w.length}`, "It prints null"], "Calling a method like length() on a null reference always throws a NullPointerException — null means 'no object', not 'an empty String'.", code_); },
  ],
};

// ── charat-method ──
const charatMethod: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS); const i = r.int(0, w.length - 1); const code_ = code(`String s = "${w}";`, `char c = s.charAt(${i});`, "System.out.println(c);"); return pt("What prints?", w[i], [w[(i + 2) % w.length], w[(i + 3) % w.length], String(i)], `charAt(${i}) retrieves the single character at index ${i}, which is '${w[i]}'.`, code_); },
  ],
  Medium: [
    (r) => { const w = r.pick(WORDS); const i = r.int(0, w.length - 1); const code_ = code(`String s = "${w}";`, `int code = (int) s.charAt(${i});`, "System.out.println(code);"); return pt("What prints (casting a char to int)?", String(w.charCodeAt(i)), wrongNums(w.charCodeAt(i), [i, w.length, w.charCodeAt(i) + 1]), `Casting the char '${w[i]}' to int gives its underlying Unicode/ASCII code point, ${w.charCodeAt(i)}.`, code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String s = "${w}";`, "int vowels = 0;", "for (int i = 0; i < s.length(); i++) {", "  char c = s.charAt(i);", "  if (\"aeiou\".indexOf(c) >= 0) vowels++;", "}", "System.out.println(vowels);"); const vowelCount = w.split("").filter((c) => "aeiou".includes(c)).length; return pt("What prints (counting vowels using charAt in a loop)?", String(vowelCount), wrongNums(vowelCount, [w.length, w.length - vowelCount, vowelCount + 1]), `Checking every character of "${w}" with charAt, the vowels (a, e, i, o, u) total ${vowelCount}.`, code_); },
  ],
};

// ── substring-method ──
const substringMethod: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS.filter((x) => x.length >= 6)); const start = r.int(0, 2); const code_ = code(`String s = "${w}";`, `System.out.println(s.substring(${start}));`); return pt("What prints (substring from an index to the end)?", w.substring(start), [w.substring(start + 1), w.substring(0, start), w], `s.substring(${start}) returns everything from index ${start} to the end of the String: "${w.substring(start)}".`, code_); },
  ],
  Medium: [
    (r) => { const w = r.pick(WORDS.filter((x) => x.length >= 6)); const start = r.int(0, 2), end = r.int(start + 2, Math.min(start + 4, w.length)); const code_ = code(`String s = "${w}";`, `System.out.println(s.substring(${start}, ${end}));`); return pt("What prints (note: the END index is EXCLUSIVE)?", w.substring(start, end), [w.substring(start, end + 1), w.substring(start, end - 1), w.substring(start)], `s.substring(${start}, ${end}) includes index ${start} up to but NOT including index ${end}: "${w.substring(start, end)}".`, code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS.filter((x) => x.length >= 6)); const code_ = code(`String s = "${w}";`, `System.out.println(s.substring(${w.length + 1}));`); return pt("What happens (note: the start index exceeds the String's length)?", "StringIndexOutOfBoundsException is thrown", [`It prints an empty string`, `It prints "${w}"`, "It prints null"], `A valid substring start index can be at most s.length() (${w.length}); ${w.length + 1} is beyond that, so this throws an exception rather than returning anything.`, code_); },
    (r) => { const w = r.pick(WORDS.filter((x) => x.length >= 6)); const mid = Math.floor(w.length / 2); const code_ = code(`String s = "${w}";`, "int mid = s.length() / 2;", "String first = s.substring(0, mid);", "String second = s.substring(mid);", "System.out.println(first + \"|\" + second);"); return pt("What prints (splitting a String into two halves)?", `${w.substring(0, mid)}|${w.substring(mid)}`, [`${w.substring(0, mid + 1)}|${w.substring(mid + 1)}`, `${w}|`, `|${w}`], `Splitting "${w}" at its midpoint (index ${mid}) gives "${w.substring(0, mid)}" and "${w.substring(mid)}", joined here with a |.`, code_); },
  ],
};

// ── string-comparison ──
const stringComparison: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String a = "${w}";`, `String b = "${w}";`, "System.out.println(a.equals(b));"); return pt("What prints?", "true", ["false", `"${w}"`, "null"], `.equals() compares the actual CONTENT of two Strings; "${w}" and "${w}" have identical content, so it returns true.`, code_); },
    (r) => { const w1 = r.pick(WORDS), w2 = r.pick(WORDS.filter((x) => x !== w1)); const code_ = code(`String a = "${w1}";`, `String b = "${w2}";`, "System.out.println(a.equals(b));"); return pt("What prints?", "false", ["true", `"${w1}"`, "An error"], `"${w1}" and "${w2}" have different content, so .equals() correctly returns false.`, code_); },
  ],
  Medium: [
    (r) => { const w = r.pick(WORDS); const code_ = code(`String a = "${w}";`, `String b = new String("${w}");`, "System.out.println(a == b);", "System.out.println(a.equals(b));"); return pt("What prints (two lines)?", "false\\ntrue", ["true\\ntrue", "false\\nfalse", "true\\nfalse"], "new String(...) always creates a distinct object, so == (reference comparison) is false even though .equals() (content comparison) is true.", code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS); const upper = w.toUpperCase(); const code_ = code(`String a = "${w}";`, `String b = "${upper}";`, "System.out.println(a.equals(b));", "System.out.println(a.equalsIgnoreCase(b));"); return pt("What prints (two lines)?", "false\\ntrue", ["true\\ntrue", "false\\nfalse", "true\\nfalse"], `.equals() is case-sensitive, so "${w}" and "${upper}" (different case) are not equal; .equalsIgnoreCase() ignores case and correctly reports them as matching.`, code_); },
    (r) => { const w1 = r.pick(WORDS), w2 = r.pick(WORDS.filter((x) => x !== w1)); const cmp = w1 < w2 ? "a negative number" : w1 > w2 ? "a positive number" : "0"; const code_ = code(`String a = "${w1}";`, `String b = "${w2}";`, "System.out.println(a.compareTo(b) < 0);"); return pt(`What prints (does "${w1}" come before "${w2}" alphabetically)?`, String(w1 < w2), [String(w1 >= w2), w1, w2], `compareTo returns ${cmp} when comparing "${w1}" to "${w2}" lexicographically, so a.compareTo(b) < 0 evaluates to ${w1 < w2}.`, code_); },
  ],
};

// ── basic-string-problems ──
const basicStringProblems: Generator = {
  Easy: [
    (r) => { const w = r.pick(WORDS); const rev = w.split("").reverse().join(""); const code_ = code(`String s = "${w}";`, "String rev = \"\";", "for (int i = s.length() - 1; i >= 0; i--) {", "  rev += s.charAt(i);", "}", "System.out.println(rev);"); return pt("What prints (building the reverse of a String)?", rev, [w, w.toUpperCase(), rev.slice(1)], `Appending characters from the last index down to 0 builds "${w}" reversed: "${rev}".`, code_); },
  ],
  Medium: [
    (r) => { const base = r.pick(["level", "radar", "civic", "noon", "stats"]); const notPal = r.pick(WORDS.filter((w) => w.split("").reverse().join("") !== w)); const w = r.pick([base, notPal]); const rev = w.split("").reverse().join(""); const isPal = w === rev; const code_ = code(`String s = "${w}";`, "boolean isPalindrome = s.equals(new StringBuilder(s).reverse().toString());", "System.out.println(isPalindrome);"); return pt("What prints (checking if a String reads the same forwards and backwards)?", String(isPal), [String(!isPal), w, rev], isPal ? `"${w}" reversed is still "${rev}", the same string, so it IS a palindrome.` : `"${w}" reversed is "${rev}", which differs from the original, so it is NOT a palindrome.`, code_); },
  ],
  Hard: [
    (r) => { const w = r.pick(WORDS); const counts: Record<string, number> = {}; for (const c of w) counts[c] = (counts[c] ?? 0) + 1; const target = r.pick(Object.keys(counts)); const code_ = code(`String s = "${w}";`, `char target = '${target}';`, "int count = 0;", "for (int i = 0; i < s.length(); i++) {", "  if (s.charAt(i) == target) count++;", "}", "System.out.println(count);"); return pt(`What prints (counting how many times '${target}' appears)?`, String(counts[target]), wrongNums(counts[target], [w.length, counts[target] + 1, 1]), `Scanning "${w}" character by character, '${target}' appears ${counts[target]} time(s).`, code_); },
    (r) => { const sentence = r.pick(["the quick brown fox", "hello world again", "java is quite fun", "practice makes perfect"]); const words = sentence.split(" "); const code_ = code(`String s = "${sentence}";`, "String[] words = s.split(\" \");", "System.out.println(words.length);"); return pt("What prints (splitting a sentence into words)?", String(words.length), wrongNums(words.length, [sentence.length, words.length + 1, words.length - 1]), `split(" ") breaks "${sentence}" apart at each space, producing ${words.length} word(s): [${words.join(", ")}].`, code_); },
  ],
};

export const stringsGenerators: Record<string, Generator> = {
  "string-indexing": stringIndexing,
  "length-method": lengthMethod,
  "charat-method": charatMethod,
  "substring-method": substringMethod,
  "string-comparison": stringComparison,
  "basic-string-problems": basicStringProblems,
};

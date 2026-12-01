// Glue between the LaTeX editor and the resume AI endpoint: find the bullet or summary the student means,
// ask for proposals, and write an accepted proposal back into the source. The AI never edits the source itself.
import { apiClient } from "@/lib/api/client";
import { tex } from "@/lib/resumeLatex";

export interface Proposal {
  text: string;
  why: string;
}
export interface AssistResult {
  proposals: Proposal[];
  notes: string[];
  rejected: number;
  sources: { n: number; id: string; title: string }[];
}
export type AssistAction = "improve" | "shorten" | "summary";

/** Reverse of tex(): the plain text a student wrote, from what is in the LaTeX source. */
export function unTex(s: string): string {
  return s
    .replace(/\\textbackslash\{\}/g, "\\")
    .replace(/\\textasciitilde\{\}/g, "~")
    .replace(/\\textasciicircum\{\}/g, "^")
    .replace(/\s*\$\\cdot\$\s*/g, " · ")
    .replace(/\\([&%$#_{}])/g, "$1")
    .replace(/--/g, "–")
    .trim();
}

interface LineModel {
  getLineContent(n: number): string;
  getLineCount(): number;
}

/** The text inside the braces that start at index `open`, balanced, or null. */
function braced(s: string, open: number): { text: string; end: number } | null {
  if (s[open] !== "{") return null;
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "\\") {
      i++; // an escaped brace does not count
      continue;
    }
    if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return { text: s.slice(open + 1, i), end: i };
  }
  return null;
}

export interface BulletRef {
  line: number;
  original: string; // plain text
  context: string; // "Project · stack" it belongs to
}

/** The `\resumeItem{...}` bullet on a line, with the heading above it as context. */
export function bulletAt(model: LineModel, line: number): BulletRef | null {
  const raw = model.getLineContent(line);
  const m = raw.match(/^(\s*)\\resumeItem\{/);
  if (!m) return null;
  const body = braced(raw, raw.indexOf("{", m[1].length));
  if (!body) return null;
  let context = "";
  for (let n = line - 1; n >= 1; n--) {
    const h = model.getLineContent(n);
    const sub = h.match(/\\resumeSubheading\{/);
    const proj = h.match(/\\resumeProjectHeading\{/);
    if (sub || proj) {
      const parts: string[] = [];
      let at = h.indexOf("{", (sub ?? proj)!.index!);
      for (let k = 0; k < (sub ? 4 : 2) && at >= 0; k++) {
        const arg = braced(h, at);
        if (!arg) break;
        parts.push(unTex(arg.text.replace(/\\textbf\{([^}]*)\}/g, "$1")));
        at = h.indexOf("{", arg.end);
      }
      // title and the subtitle (tech stack) are the context; dates are not
      context = (sub ? [parts[0], parts[2]] : [parts[0]]).filter(Boolean).join(" · ");
      break;
    }
    if (/\\section\{/.test(h)) break;
  }
  return { line, original: unTex(body.text), context };
}

/** The line that holds the Summary paragraph, if the resume has one. */
export function summaryAt(model: LineModel): { line: number; original: string } | null {
  for (let n = 1; n <= model.getLineCount(); n++) {
    if (/^\s*\\section\{Summary\}/.test(model.getLineContent(n))) {
      for (let k = n + 1; k <= Math.min(n + 4, model.getLineCount()); k++) {
        const t = model.getLineContent(k);
        const m = t.match(/^(\s*)\\small\s+(.*)$/);
        if (m) return { line: k, original: unTex(m[2]) };
        if (/\\section\{/.test(t)) break;
      }
    }
  }
  return null;
}

/** All bullets in the document, longest first, for "shorten to fit one page". */
export function longestBullets(model: LineModel, count: number): BulletRef[] {
  const all: BulletRef[] = [];
  for (let n = 1; n <= model.getLineCount(); n++) {
    const b = bulletAt(model, n);
    if (b) all.push(b);
  }
  return all.sort((a, b) => b.original.length - a.original.length).slice(0, count);
}

/** LaTeX for the replaced line, keeping its indentation and command. */
export function replacementLine(oldLine: string, kind: "bullet" | "summary", text: string): string {
  const indent = oldLine.match(/^\s*/)![0];
  return kind === "bullet" ? `${indent}\\resumeItem{${tex(text)}}` : `${indent}\\small ${tex(text)}`;
}

export async function requestAssist(body: {
  action: AssistAction;
  text: string;
  context?: string;
  resume_text?: string;
  role?: string;
  job?: string;
}): Promise<AssistResult> {
  return (await apiClient.post("/ai/resume/assist", body)) as AssistResult;
}

// --- word diff for showing original beside the proposal ----------------------------------------------

export type DiffPart = { text: string; kind: "same" | "add" | "del" };
/** Word-level diff (longest common subsequence), so the student sees exactly what changed. */
export function wordDiff(a: string, b: string): { before: DiffPart[]; after: DiffPart[] } {
  const x = a.split(/(\s+)/).filter(Boolean);
  const y = b.split(/(\s+)/).filter(Boolean);
  const dp = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const before: DiffPart[] = [];
  const after: DiffPart[] = [];
  let i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) {
      before.push({ text: x[i], kind: "same" });
      after.push({ text: y[j], kind: "same" });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) before.push({ text: x[i++], kind: "del" });
    else after.push({ text: y[j++], kind: "add" });
  }
  while (i < x.length) before.push({ text: x[i++], kind: "del" });
  while (j < y.length) after.push({ text: y[j++], kind: "add" });
  return { before, after };
}

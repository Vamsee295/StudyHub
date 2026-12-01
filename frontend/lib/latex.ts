// LaTeX support for the Resume Studio: Monaco highlighting, the compile call, synced document storage,
// and a plain-text view of the source for the ATS check.
import type { BeforeMount } from "@monaco-editor/react";
import { getAuthToken } from "@/lib/api/client";
import { markChanged, SYNCED_EVENT } from "@/lib/sync/userSync";
import { defineMonacoTheme } from "@/lib/monacoTheme";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

/** Registers the "latex" language (commands, comments, math, braces) once, plus the app theme. */
export const setupLatexMonaco: BeforeMount = (monaco) => {
  defineMonacoTheme(monaco);
  if (monaco.languages.getLanguages().some((l: { id: string }) => l.id === "latex")) return;
  monaco.languages.register({ id: "latex", extensions: [".tex"] });
  monaco.languages.setMonarchTokensProvider("latex", {
    tokenizer: {
      root: [
        [/%.*$/, "comment"],
        [/\\(begin|end)(?=\s*\{)/, "keyword"],
        [/\\(section|subsection|textbf|textit|underline|href|item|usepackage|documentclass|newcommand|renewcommand)\b/, "type"],
        [/\\[a-zA-Z@]+\*?/, "keyword"],
        [/\\./, "keyword"],
        [/\$\$?/, { token: "string", next: "@math" }],
        [/[{}]/, "delimiter"],
        [/[[\]]/, "delimiter"],
        [/\d+(\.\d+)?(pt|in|cm|mm|em|ex)?/, "number"],
      ],
      math: [
        [/\$\$?/, { token: "string", next: "@pop" }],
        [/\\[a-zA-Z]+/, "string"],
        [/[^$\\]+/, "string"],
      ],
    },
  });
  monaco.languages.setLanguageConfiguration("latex", {
    comments: { lineComment: "%" },
    brackets: [["{", "}"], ["[", "]"]],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "$", close: "$" },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "$", close: "$" },
    ],
  });
};

export type CompileOk = { ok: true; pdf: Blob; pages: number };
export type CompileFail = { ok: false; errors: { line: number | null; message: string }[]; log?: string; unavailable?: boolean };

/** Compile on the server. Abort with the signal when a newer edit supersedes this one. */
export async function compileLatex(source: string, signal?: AbortSignal): Promise<CompileOk | CompileFail> {
  const token = await getAuthToken();
  let res: Response;
  try {
    res = await fetch(`${API_URL}/resume/latex/compile`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ source }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    return { ok: false, errors: [{ line: null, message: "Could not reach the compile server. Check your connection." }] };
  }
  if (res.ok) return { ok: true, pdf: await res.blob(), pages: Number(res.headers.get("X-Page-Count") || 0) };
  const body = await res.json().catch(() => ({}));
  if (res.status === 422) return { ok: false, errors: body.errors ?? [], log: body.log };
  const detail = typeof body.detail === "string" ? body.detail : `Compile failed (HTTP ${res.status}).`;
  return { ok: false, errors: [{ line: null, message: detail }], unavailable: res.status === 503 };
}

// --- documents: one LaTeX source per template, synced to the account ("last write wins") ----------
export const LATEX_DOCS_KEY = "studyhub_latex_docs_v1";
type Docs = Record<string, { source: string; updatedAt: number }>;

function readDocs(): Docs {
  try {
    return JSON.parse(localStorage.getItem(LATEX_DOCS_KEY) ?? "{}") as Docs;
  } catch {
    return {};
  }
}
export function getLatexDocMeta(id: string): { updatedAt: number } | null {
  const d = readDocs()[id];
  return d ? { updatedAt: d.updatedAt } : null;
}
export function getLatexDoc(id: string): string | null {
  return readDocs()[id]?.source ?? null;
}
export function saveLatexDoc(id: string, source: string) {
  const docs = readDocs();
  docs[id] = { source, updatedAt: Date.now() };
  try {
    localStorage.setItem(LATEX_DOCS_KEY, JSON.stringify(docs));
  } catch {
    return;
  }
  markChanged(LATEX_DOCS_KEY);
}
export function deleteLatexDoc(id: string) {
  const docs = readDocs();
  delete docs[id];
  localStorage.setItem(LATEX_DOCS_KEY, JSON.stringify(docs));
  markChanged(LATEX_DOCS_KEY);
}
export { SYNCED_EVENT };

/** Readable text of a LaTeX resume (commands dropped, arguments kept), for keyword checks. */
export function latexToText(src: string): string {
  const body = src.includes("\\begin{document}") ? src.slice(src.indexOf("\\begin{document}")) : src;
  return body
    .replace(/(?<!\\)%.*$/gm, "")
    .replace(/\\href\{[^}]*\}/g, "")
    .replace(/\\(begin|end)\{[^}]*\}(\[[^\]]*\])?(\{[^}]*\})?/g, " ")
    .replace(/\\(vspace|hspace)\*?\{[^}]*\}/g, " ")
    .replace(/\$\\cdot\$|\$\|\$/g, " | ")
    .replace(/\\\\/g, "\n")
    .replace(/\\[a-zA-Z@]+\*?(\[[^\]]*\])?/g, " ")
    .replace(/\\([&%$#_{}])/g, "$1")
    .replace(/[{}$~]/g, " ")
    .replace(/--/g, "-")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

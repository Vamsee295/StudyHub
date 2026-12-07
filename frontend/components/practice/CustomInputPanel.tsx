"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";
import { executeCode } from "@/lib/execution/executionClient";
import type { ProblemDefinition } from "@/lib/problems/problemRegistry";
import { buttonClass } from "@/components/ui/Button";
import { errorMessage } from "@/lib/utils";

/** Run the code on your own input and see what it returns. There is no expected answer here, so it never counts as
 *  a pass, a fail or an attempt; it only uses the public Run endpoint, and no hidden test is involved. */
export function CustomInputPanel({ problem, code, language }: { problem: ProblemDefinition; code: string; language: string }) {
  const params = problem.functionSignature.parameters;
  const first = problem.visibleTests[0]?.input ?? {};
  // one JSON value per parameter, starting from Example 1 so the format is obvious
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(params.map((p) => [p.name, JSON.stringify(first[p.name] ?? null)]))
  );
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: true; output: unknown; ms?: number } | { ok: false; error: string } | null>(null);

  const run = async () => {
    const input: Record<string, unknown> = {};
    for (const p of params) {
      try {
        input[p.name] = JSON.parse(values[p.name]);
      } catch {
        setResult({ ok: false, error: `${p.name} isn't valid JSON. Write it the way Example 1 shows it, e.g. [1, 2, 3] or "text".` });
        return;
      }
    }
    setBusy(true);
    setResult(null);
    try {
      const r = await executeCode(
        { code, problemId: problem.id, functionSignature: { ...problem.functionSignature, language }, testCases: [{ id: "custom", input, expectedOutput: null }] },
        false
      );
      const tc = r.testResults[0];
      const error = r.compilerError || r.runtimeError || (tc && (tc.status === "runtime_error" || tc.status === "time_limit" || tc.status === "compile_error") ? tc.error || tc.status : undefined);
      setResult(error ? { ok: false, error } : { ok: true, output: tc?.actualOutput, ms: tc?.runtimeMs ?? r.runtimeMs });
    } catch (err) {
      setResult({ ok: false, error: errorMessage(err) || "Execution service unavailable. Is the backend running?" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-[13px] text-body">Try your own input. Values are JSON, written like the examples. Nothing here is graded.</p>
      {params.map((p) => (
        <label key={p.name} className="block">
          <span className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-mute">
            {p.name} <span className="normal-case">({p.type})</span>
          </span>
          <textarea
            value={values[p.name]}
            onChange={(e) => setValues((v) => ({ ...v, [p.name]: e.target.value }))}
            rows={1}
            spellCheck={false}
            className="field w-full resize-y font-mono text-[13px]"
          />
        </label>
      ))}
      <button type="button" onClick={run} disabled={busy} className={buttonClass("secondary", "sm")}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />} Run with this input
      </button>
      {result && (
        <div className={result.ok ? "rounded-lg border-[1.5px] border-hair bg-paper-2 p-3" : "rounded-lg border border-danger-line bg-danger-soft p-3 text-danger"}>
          <p className="mb-1 font-mono text-[11px] uppercase tracking-wider">{result.ok ? `Your output${result.ms !== undefined ? ` · ${result.ms} ms` : ""}` : "Error"}</p>
          <pre className="whitespace-pre-wrap font-mono text-[13px]">{result.ok ? JSON.stringify(result.output) : result.error}</pre>
        </div>
      )}
    </div>
  );
}

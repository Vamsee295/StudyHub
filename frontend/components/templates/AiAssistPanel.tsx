"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { Check, Loader2, Scissors, Sparkles, TextCursorInput, Wand2, X } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { aiApi } from "@/lib/api/ai";
import { longestBullets, bulletAt, replacementLine, requestAssist, summaryAt, wordDiff, type AssistAction, type AssistResult, type DiffPart } from "@/lib/resumeAi";

type EditorLike = {
  getModel(): {
    getLineContent(n: number): string;
    getLineCount(): number;
    getLineMaxColumn(n: number): number;
    getValue(): string;
  } | null;
  getPosition(): { lineNumber: number } | null;
  executeEdits(source: string, edits: { range: { startLineNumber: number; startColumn: number; endLineNumber: number; endColumn: number }; text: string }[]): boolean;
  revealLineInCenter(n: number): void;
  focus(): void;
};

type Card = {
  id: number;
  action: AssistAction;
  line: number;
  kind: "bullet" | "summary";
  original: string; // plain text the proposal was made for
  rawLine: string; // the LaTeX line it will replace, to detect edits made since
  result: AssistResult;
  done: Record<number, "accepted" | "rejected">;
};

let seq = 0;
const nextId = (extra = 0) => (seq += 1) * 1000 + extra; // unique per card, stable keys
const KEY = "studyhub_ats_v1"; // the ATS panel keeps the target role and pasted job description here
const prefsFor = (id: string): { role: string; jd: string } => {
  try {
    return { role: "", jd: "", ...(JSON.parse(localStorage.getItem(KEY) ?? "{}")[id] ?? {}) };
  } catch {
    return { role: "", jd: "" };
  }
};

function Diff({ parts, tone }: { parts: DiffPart[]; tone: "del" | "add" }) {
  return (
    <p className="text-[13.5px] leading-relaxed">
      {parts.map((p, i) => (
        <span key={i} className={clsx(p.kind === tone && (tone === "del" ? "bg-danger/15 line-through decoration-danger/50" : "bg-note/20"))}>
          {p.text}
        </span>
      ))}
    </p>
  );
}

/** AI suggestions for the line under the cursor or the summary. Nothing changes until the student accepts it. */
export function AiAssistPanel({
  templateId,
  getEditor,
  resumeText,
  onJump,
}: {
  templateId: string;
  getEditor: () => EditorLike | null;
  resumeText: string;
  onJump?: () => void;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<AssistAction | null>(null);
  const [error, setError] = useState("");
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    aiApi.status().then((s) => setAvailable(!!s.available)).catch(() => setAvailable(false));
  }, []);

  const model = () => getEditor()?.getModel() ?? null;

  const run = async (action: AssistAction) => {
    setError("");
    const ed = getEditor();
    const m = model();
    if (!ed || !m) return;
    const { role, jd } = prefsFor(templateId);
    const common = { role: role || undefined, job: jd || undefined };
    setBusy(action);
    try {
      if (action === "summary") {
        const cur = summaryAt(m);
        const result = await requestAssist({ action, text: cur?.original ?? "", resume_text: resumeText, ...common });
        if (!cur) {
          setError("This resume has no Summary section to rewrite. Add \\section{Summary} with a \\small line below it, then try again.");
          return;
        }
        setCards((c) => [{ id: nextId(), action, line: cur.line, kind: "summary", original: cur.original, rawLine: m.getLineContent(cur.line), result, done: {} }, ...c]);
        return;
      }
      if (action === "shorten" && !(ed.getPosition() && bulletAt(m, ed.getPosition()!.lineNumber))) {
        // no bullet selected: shorten the three longest, the usual way to win back a few lines
        const targets = longestBullets(m, 3);
        if (!targets.length) return setError("No bullets found in this resume.");
        const made: Card[] = [];
        for (const t of targets) {
          const result = await requestAssist({ action, text: t.original, context: t.context, ...common });
          made.push({ id: nextId(t.line), action, line: t.line, kind: "bullet", original: t.original, rawLine: m.getLineContent(t.line), result, done: {} });
        }
        setCards((c) => [...made, ...c]);
        return;
      }
      const line = ed.getPosition()?.lineNumber ?? 1;
      const b = bulletAt(m, line);
      if (!b) return setError("Click inside a bullet in the LaTeX (a line starting with \\resumeItem) and try again.");
      const result = await requestAssist({ action, text: b.original, context: b.context, ...common });
      setCards((c) => [{ id: nextId(), action, line: b.line, kind: "bullet", original: b.original, rawLine: m.getLineContent(b.line), result, done: {} }, ...c]);
    } catch (e) {
      const msg = (e as { message?: string }).message ?? "";
      setError(msg || "The AI could not respond. Try again in a moment.");
    } finally {
      setBusy(null);
    }
  };

  const accept = (card: Card, idx: number) => {
    const ed = getEditor();
    const m = model();
    if (!ed || !m) return;
    if (m.getLineContent(card.line) !== card.rawLine) {
      setError("That line has changed since the suggestion was made. Ask again for a fresh one.");
      return;
    }
    const text = card.result.proposals[idx].text;
    ed.executeEdits("ai-assist", [{ range: { startLineNumber: card.line, startColumn: 1, endLineNumber: card.line, endColumn: m.getLineMaxColumn(card.line) }, text: replacementLine(card.rawLine, card.kind, text) }]);
    ed.revealLineInCenter(card.line);
    // the other proposals for this line no longer apply
    setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, rawLine: replacementLine(card.rawLine, card.kind, text), done: Object.fromEntries(c.result.proposals.map((_, i) => [i, i === idx ? "accepted" : "rejected"])) as Card["done"] } : c)));
    onJump?.();
  };
  const reject = (card: Card, idx: number) => setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, done: { ...c.done, [idx]: "rejected" } } : c)));

  const actions: { id: AssistAction; label: string; hint: string; icon: typeof Wand2 }[] = [
    { id: "improve", label: "Improve this bullet", hint: "Click a bullet in the LaTeX first", icon: Wand2 },
    { id: "shorten", label: "Shorten to fit", hint: "A selected bullet, or your three longest", icon: Scissors },
    { id: "summary", label: "Write summary", hint: "Uses your whole resume", icon: TextCursorInput },
  ];

  return (
    <div className="h-full min-h-0 overflow-auto p-4">
      <p className="flex items-start gap-1.5 text-[12.5px] text-mute">
        <Sparkles className="mt-0.5 size-3.5 shrink-0" />
        Suggestions reword what you wrote. They are checked so they never add numbers, skills or claims you did not state, and nothing changes until you accept it.
      </p>
      {available === false && (
        <p className="mt-3 rounded-xl border-[1.5px] border-hair bg-paper-2 px-3 py-2 text-[13px]">The AI is not available on this server right now. The editor, PDF and ATS report still work.</p>
      )}
      <div className="mt-3 grid gap-2">
        {actions.map(({ id, label, hint, icon: Icon }) => (
          <button key={id} type="button" disabled={!!busy || available === false} onClick={() => void run(id)} className={clsx(buttonClass("secondary", "sm"), "!justify-start")}>
            {busy === id ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
            <span className="flex-1 text-left">{label}</span>
            <span className="hidden text-[11px] font-normal text-mute sm:inline">{hint}</span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] font-medium text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-4">
        {cards.map((card) => (
          <section key={card.id} className="rounded-2xl border-[1.5px] border-hair bg-card p-3">
            <h3 className="eyebrow">{card.action === "summary" ? "Summary" : card.action === "shorten" ? "Shorter bullet" : "Improved bullet"} · line {card.line}</h3>
            {card.result.proposals.length === 0 && (
              <p className="mt-2 text-[13px] text-body">
                No safe rewrite found{card.result.rejected ? ` (${card.result.rejected} suggestion${card.result.rejected > 1 ? "s" : ""} added facts you did not state and ${card.result.rejected > 1 ? "were" : "was"} dropped)` : ""}. Add the missing detail yourself, then ask again.
              </p>
            )}
            {card.result.proposals.map((p, i) => {
              const d = wordDiff(card.original, p.text);
              const state = card.done[i];
              return (
                <div key={i} className={clsx("mt-3 border-t-[1.5px] border-hair pt-3", state === "rejected" && "opacity-50")}>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Original</p>
                  <Diff parts={d.before} tone="del" />
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-mute">Suggestion</p>
                  <Diff parts={d.after} tone="add" />
                  {p.why && <p className="mt-1.5 text-[12.5px] text-body">{p.why}</p>}
                  {state ? (
                    <p className="mt-2 flex items-center gap-1 text-[12.5px] font-medium">
                      {state === "accepted" ? <><Check className="size-3.5 text-note" /> Applied to the LaTeX (Ctrl+Z in the editor undoes it)</> : "Dismissed"}
                    </p>
                  ) : (
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => accept(card, i)} className={buttonClass("primary", "sm")}>
                        <Check className="size-4" /> Accept
                      </button>
                      <button type="button" onClick={() => reject(card, i)} className={buttonClass("ghost", "sm")}>
                        <X className="size-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {card.result.notes.length > 0 && (
              <div className="mt-3 border-t-[1.5px] border-hair pt-2 text-[12.5px]">
                <p className="font-semibold">To make it stronger, tell the AI more (only if true):</p>
                <ul className="mt-1 list-disc pl-5 text-body">
                  {card.result.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            )}
            {card.result.sources.length > 0 && <p className="mt-2 text-[11.5px] text-mute">Guidance used: {card.result.sources.map((s) => s.title).join("; ")}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}

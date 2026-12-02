"use client";

// The client-side parts of a lab page: remembering what the learner has done, the practice questions, and the
// status line on the labs index.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { clsx } from "clsx";
import { Check as CheckIcon, ChevronDown, RotateCcw, X } from "lucide-react";
import { SYNCED_EVENT } from "@/lib/sync/userSync";
import { loadAll, loadLab, markAnswered, markChecked, markOpened, stateOf, type LabProgress } from "@/lib/labs/progress";
import { isRight, makeChallenge, type Challenge } from "@/lib/labs/challenges";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function OpenTracker({ slug }: { slug: string }) {
  useEffect(() => markOpened(slug), [slug]);
  return null;
}

/** "Check yourself": each answer is revealed on request, and the ones the learner opened are remembered. */
export function TrackedCheck({ slug, items }: { slug: string; items: { q: string; a: ReactNode }[] }) {
  const [seen, setSeen] = useState<number[]>(() => loadLab(slug).checked);
  useEffect(() => {
    const sync = () => setSeen(loadLab(slug).checked);
    window.addEventListener(SYNCED_EVENT, sync);
    return () => window.removeEventListener(SYNCED_EVENT, sync);
  }, [slug]);
  return (
    <>
      <p className="mb-3 text-[13px] text-mute">Try each one in your head first. {seen.length} of {items.length} answers revealed.</p>
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={it.q} className="rounded-xl border-[1.5px] border-hair bg-card">
            <details
              className="group"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) {
                  markChecked(slug, i);
                  setSeen(loadLab(slug).checked);
                }
              }}
            >
              <summary className={clsx("flex cursor-pointer list-none items-start justify-between gap-3 rounded-xl px-4 py-3.5 [&::-webkit-details-marker]:hidden", focusRing)}>
                <span className="flex gap-3 text-[15px] font-semibold leading-snug text-ink">
                  <span className="font-mono text-[12px] leading-6 text-accent-ink">Q{i + 1}</span>
                  {it.q}
                </span>
                <span className="flex shrink-0 items-center gap-1 pt-0.5 font-mono text-[11px] uppercase tracking-wider text-mute">
                  {seen.includes(i) && <CheckIcon aria-label="Answer already revealed" className="size-3.5 text-note" />}
                  <span className="group-open:hidden">Answer</span>
                  <span className="hidden group-open:inline">Hide</span>
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                </span>
              </summary>
              <div className="border-t-[1.5px] border-hair px-4 py-3.5 text-[15px] leading-relaxed text-body">{it.a}</div>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Practice questions: a new one each time, answered by the same engine the visualizer runs on. */
export function LabChallenge({ slug }: { slug: string }) {
  const [seed, setSeed] = useState(() => 1 + (Date.now() % 100000));
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | boolean>(null);
  const [stats, setStats] = useState<LabProgress>(() => loadLab(slug));
  const c: Challenge = useMemo(() => makeChallenge(slug, seed), [slug, seed]);

  const submit = (value: string) => {
    if (result !== null || !value.trim()) return;
    const ok = isRight(c, value);
    setResult(ok);
    markAnswered(slug, ok);
    setStats(loadLab(slug));
  };
  const next = () => {
    setSeed((s) => s + 1);
    setInput("");
    setResult(null);
  };

  return (
    <section className="rounded-2xl border-[1.5px] border-hair bg-card p-5" aria-labelledby="practice">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow mb-1">Practice</p>
          <h2 id="practice" className="display text-[26px] md:text-[30px]">Try one on paper</h2>
        </div>
        <p className="font-mono text-[12px] tabular-nums text-mute">
          {stats.tried ? `${stats.right} of ${stats.tried} right${stats.streak > 1 ? ` · streak ${stats.streak}` : ""}` : "Not tried yet"}
        </p>
      </div>
      <p className="mt-3 text-[15.5px] leading-relaxed text-ink">{c.prompt}</p>
      {c.data && <pre className="mt-3 overflow-x-auto rounded-xl bg-paper-2 p-3 font-mono text-[13px] leading-relaxed text-ink">{c.data}</pre>}

      {c.kind === "choice" ? (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Your answer">
          {c.options!.map((o) => (
            <button key={o} type="button" disabled={result !== null} onClick={() => { setInput(o); submit(o); }}
              className={clsx("rounded-lg border-[1.5px] px-4 py-2 text-[14px] font-semibold", focusRing,
                result === null ? "border-hair hover:border-ink" : o === String(c.answer) ? "border-note bg-success-soft" : input === o ? "border-danger bg-danger/5" : "border-hair opacity-60")}>
              {o}
            </button>
          ))}
        </div>
      ) : (
        <form className="mt-4 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
          <label className="sr-only" htmlFor="answer">Your answer</label>
          <input id="answer" value={input} onChange={(e) => setInput(e.target.value)} disabled={result !== null} inputMode={c.kind === "number" ? "decimal" : "text"}
            autoComplete="off" spellCheck={false} placeholder={c.kind === "number" ? "A number" : "Type your answer"}
            className={clsx("w-48 rounded-xl border-2 border-hair bg-card px-3 py-2 font-mono text-[15px] text-ink", focusRing)} />
          <button type="submit" disabled={result !== null || !input.trim()} className={clsx("rounded-lg bg-ink px-4 py-2 text-[14px] font-semibold text-paper disabled:opacity-50", focusRing)}>Check</button>
        </form>
      )}

      {result !== null && (
        <div className="mt-4 flex flex-col gap-3" role="status">
          <p className={clsx("flex items-center gap-2 text-[15px] font-semibold", result ? "text-note" : "text-danger")}>
            {result ? <CheckIcon aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
            {result ? "Right." : <>Not quite. The answer is <span className="font-mono">{String(c.answer)}</span>.</>}
          </p>
          <p className="text-[14.5px] leading-relaxed text-body">{c.explain}</p>
          <button type="button" onClick={next} autoFocus className={clsx("inline-flex items-center gap-1.5 self-start rounded-lg border-[1.5px] border-hair px-3.5 py-1.5 text-[14px] font-semibold hover:border-ink", focusRing)}>
            <RotateCcw aria-hidden className="size-3.5" /> Another question
          </button>
        </div>
      )}
    </section>
  );
}

/** One line on a lab card: not opened, in progress, or what has been done. */
export function LabStatus({ slug, checks }: { slug: string; checks: number }) {
  const [p, setP] = useState<LabProgress | undefined>(undefined);
  useEffect(() => {
    const read = () => setP(loadAll()[slug]);
    read();
    window.addEventListener(SYNCED_EVENT, read);
    return () => window.removeEventListener(SYNCED_EVENT, read);
  }, [slug]);
  const state = stateOf(p, checks);
  if (state === "new") return <>Start from scratch</>;
  const bits = [`${p!.checked.length}/${checks} checked`, p!.tried ? `${p!.right}/${p!.tried} practice right` : null].filter(Boolean).join(" · ");
  return <>{state === "practised" ? "Practised" : "In progress"} · {bits}</>;
}

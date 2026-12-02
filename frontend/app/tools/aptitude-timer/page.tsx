"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Flag, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { ToolWorkspaceHeader } from "@/components/tools/shared/ToolWorkspaceHeader";
import { AnimatedNumber, MeterBar } from "@/components/tools/shared/ResultMotion";
import { TEST_PRESETS, type TestPreset } from "@/lib/data/testPresets";
import { clearSessions, loadCurrent, loadSessions, paceTrend, saveCurrent, saveSession, type Lap, type SavedSession } from "@/lib/tools/aptitudeSessions";
import { SYNCED_EVENT } from "@/lib/sync/userSync";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};


const paceColor = (ms: number, target: number) => (ms > 2 * target ? "var(--accent)" : ms > target ? "var(--gold)" : "var(--note)");

/** End-of-section report: the one place this tool animates (a rare moment, explaining where the time went). */
function SectionReport({ laps, target, limit, elapsed }: { laps: Lap[]; target: number; limit: number; elapsed: number }) {
  const answered = laps.filter((l) => !l.skipped);
  const used = laps.reduce((n, l) => n + l.ms, 0);
  const sorted = [...laps].map((l, i) => ({ ...l, i })).sort((a, b) => b.ms - a.ms);
  const slowest3 = sorted.slice(0, 3);
  const share = used ? Math.round((100 * slowest3.reduce((n, l) => n + l.ms, 0)) / used) : 0;
  const onPace = laps.filter((l) => l.ms <= target).length;
  const maxMs = Math.max(target * 2, ...laps.map((l) => l.ms));
  const stats: [string, number, (n: number) => string][] = [
    ["Answered", answered.length, (n) => String(Math.round(n))],
    ["Skipped", laps.length - answered.length, (n) => String(Math.round(n))],
    ["On pace", onPace, (n) => `${Math.round(n)}/${laps.length}`],
    ["Time used", Math.min(elapsed, limit) / 1000, (n) => fmt(n * 1000)],
  ];

  return (
    <section aria-labelledby="report" className="brut mt-8 rounded-2xl bg-card p-6 md:p-8">
      <p className="eyebrow">Section report</p>
      <h2 id="report" className="display mt-1 text-[32px] md:text-[40px]">Where your minutes went</h2>

      <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([label, value, show], k) => (
          <div key={label} className="rounded-xl border-[1.5px] border-hair p-4">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-mute">{label}</dt>
            <dd className="display mt-1 text-[36px] tabular-nums">
              <span className="sr-only">{show(value)}</span>
              <span aria-hidden>
                <AnimatedNumber value={value} format={show} fromZero duration={0.6} delay={k * 0.06} />
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-mute">
          <span>Per question</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-note" /> on pace</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-gold" /> over target</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-accent" /> over 2× target</span>
        </div>
        <ol className="grid gap-1.5">
          {laps.map((l, i) => (
            <li key={i} className="grid grid-cols-[2.5rem_1fr_3.5rem] items-center gap-3 text-[13px] tabular-nums">
              <span className="text-mute">Q{i + 1}</span>
              <MeterBar
                pct={(100 * l.ms) / maxMs}
                color={paceColor(l.ms, target)}
                className="h-3"
                duration={0.4}
                delay={0.25 + Math.min(i, 30) * 0.04}
                label={`Question ${i + 1}: ${fmt(l.ms)}${l.skipped ? ", skipped" : ""}`}
              />
              <span className="text-right">
                {fmt(l.ms)}
                {l.skipped && <span className="ml-1 text-[10px] text-mute">skip</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {laps.length >= 6 && ( /* with fewer questions "the slowest three" is most of the section, so it says nothing */
        <p className="mt-6 max-w-[64ch] text-[15px] leading-relaxed text-body">
          Your three slowest questions (Q{slowest3.map((l) => l.i + 1).join(", Q")}) took <strong className="text-ink">{share}%</strong> of
          the time you spent. {share > 40 ? "In the next section, skip a question once it passes twice the target and come back if time is left." : "Your time was spread fairly evenly."}
        </p>
      )}
    </section>
  );
}

export default function AptitudeTimerPage() {
  // a section in progress survives a reload (it comes back paused); finished sections are kept in the history below
  const [restored] = useState(loadCurrent);
  const [label, setLabel] = useState(restored?.label ?? "");
  const [questions, setQuestions] = useState(restored?.questions ?? 20);
  const [minutes, setMinutes] = useState(restored?.minutes ?? 25);
  const [wantRun, setRunning] = useState(false); // the learner pressed start; the clock also stops itself when done
  const [elapsed, setElapsed] = useState(restored?.elapsed ?? 0);      // total ms
  const [lapStart, setLapStart] = useState(restored?.lapStart ?? 0);    // elapsed value when the current question began
  const [laps, setLaps] = useState<Lap[]>(restored?.laps ?? []);
  const [history, setHistory] = useState<SavedSession[]>(loadSessions);
  const savedRef = useRef(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const last = useRef(0);

  const target = (minutes * 60_000) / Math.max(1, questions);
  const limit = minutes * 60_000;
  const done = laps.length >= questions || elapsed >= limit;
  const running = wantRun && !done;

  useEffect(() => {
    if (!running) return;
    last.current = performance.now();
    tick.current = setInterval(() => {
      const now = performance.now();
      setElapsed((e) => e + (now - last.current));
      last.current = now;
    }, 200);
    return () => { if (tick.current) clearInterval(tick.current); };
  }, [running]);


  const lap = (skipped: boolean) => {
    if (done || elapsed === 0) return;
    setLaps((l) => [...l, { ms: elapsed - lapStart, skipped }]);
    setLapStart(elapsed);
  };

  const reset = () => { setRunning(false); setElapsed(0); setLapStart(0); setLaps([]); saveCurrent(null); };
  const applyPreset = (p: TestPreset) => {
    setLabel(`${p.company}: ${p.section}`);
    setMinutes(p.minutes);
    if (p.questions) setQuestions(p.questions);
  };

  // Keyboard: Space starts/pauses, Enter records an answered question, S records a skip.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      if (e.code === "Space") { e.preventDefault(); if (!done) setRunning((r) => !r); }
      else if (e.key === "Enter" && running) lap(false);
      else if (e.key.toLowerCase() === "s" && running) lap(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // keep the section in progress across a reload (about once a second, not on every tick)
  const sec = Math.floor(elapsed / 1000);
  useEffect(() => {
    if (!done) saveCurrent({ label, questions, minutes, elapsed, lapStart, laps });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sec`, not `elapsed`, is the write trigger
  }, [sec, laps, label, questions, minutes, done]);

  // a finished section goes into the history once
  useEffect(() => {
    if (!done || laps.length === 0) { savedRef.current = false; return; }
    if (savedRef.current) return;
    savedRef.current = true;
    const answeredLaps = laps.filter((l) => !l.skipped);
    saveSession({
      id: `${Date.now()}`, at: Date.now(), label: label || `${questions} questions in ${minutes} min`, questions, minutes,
      answered: answeredLaps.length, skipped: laps.length - answeredLaps.length,
      avgMs: answeredLaps.length ? answeredLaps.reduce((n, l) => n + l.ms, 0) / answeredLaps.length : 0, usedMs: Math.min(elapsed, minutes * 60_000),
    });
    saveCurrent(null);
    setHistory(loadSessions());
  }, [done, laps, label, questions, minutes, elapsed]);

  // sessions finished on another device arrive with the account sync
  useEffect(() => {
    const onSync = () => setHistory(loadSessions());
    window.addEventListener(SYNCED_EVENT, onSync);
    return () => window.removeEventListener(SYNCED_EVENT, onSync);
  }, []);

  const trend = paceTrend(history);
  const current = elapsed - lapStart;
  const answered = laps.filter((l) => !l.skipped);
  const avg = answered.length ? answered.reduce((n, l) => n + l.ms, 0) / answered.length : 0;
  const slow = laps.filter((l) => l.ms > 2 * target).length;
  const remainingQ = Math.max(0, questions - laps.length);
  const remainingT = Math.max(0, limit - elapsed);
  const pacePerQ = remainingQ ? remainingT / remainingQ : 0;

  return (
    <div className="w-full max-w-[960px] mx-auto pb-20">
      <ToolWorkspaceHeader
        title="Aptitude Pacing Timer"
        description="Set a section's question count and time limit, then record each question as you finish or skip it. You'll see where the minutes went and which questions to skip faster next time."
        icon={<Timer className="w-5 h-5" />}
      />

      {elapsed === 0 && (
        <section aria-labelledby="presets" className="mb-6 rounded-xl border-[1.5px] border-hair bg-card p-5">
          <h2 id="presets" className="text-[12px] font-bold uppercase tracking-wider text-ink">Practise a real test&apos;s pace</h2>
          <p className="mb-3 mt-1 text-[13px] text-body">Section formats reported for campus tests. Pick one to set the clock; your drive may differ, so check the admit card.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {TEST_PRESETS.map((p) => (
              <li key={p.id} className="flex flex-col gap-1 rounded-lg border-[1.5px] border-hair bg-paper p-3">
                <button type="button" onClick={() => applyPreset(p)} className={`text-left ${focusRing} rounded`}>
                  <span className="block text-[14px] font-semibold text-ink">{p.company}: {p.section}</span>
                  <span className="block font-mono text-[11.5px] text-mute">
                    {p.minutes} min · {p.questions ? `${p.questions} questions · ${Math.round((p.minutes * 60) / p.questions)} s each` : "question count not published"}
                  </span>
                </button>
                <p className="text-[12.5px] leading-relaxed text-body">{p.note}</p>
                <a href={p.source.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 self-start text-[12px] text-accent-ink underline ${focusRing} rounded`}>
                  {p.source.title} <ExternalLink aria-hidden className="size-3" /><span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid md:grid-cols-[1fr_320px] gap-6">
        <section aria-label="Timer" className="p-6 rounded-xl border-[1.5px] border-hair bg-card flex flex-col gap-6">
          {label && <p className="text-[13px] font-semibold text-ink">{label}</p>}
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-[13px]">
              <span className="font-semibold text-ink">Questions</span>
              <input type="number" min={1} max={200} value={questions} disabled={elapsed > 0}
                onChange={(e) => setQuestions(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                className={`px-3 py-2 rounded-lg border-[1.5px] border-hair bg-card tabular-nums disabled:opacity-60 ${focusRing}`} />
            </label>
            <label className="flex flex-col gap-1.5 text-[13px]">
              <span className="font-semibold text-ink">Minutes</span>
              <input type="number" min={1} max={300} value={minutes} disabled={elapsed > 0}
                onChange={(e) => setMinutes(Math.max(1, Math.min(300, Number(e.target.value) || 1)))}
                className={`px-3 py-2 rounded-lg border-[1.5px] border-hair bg-card tabular-nums disabled:opacity-60 ${focusRing}`} />
            </label>
          </div>

          <div className="text-center flex flex-col gap-1">
            <p className="text-[12px] uppercase tracking-wider text-mute">Question {Math.min(laps.length + 1, questions)} of {questions}</p>
            <p className={`display text-[72px] leading-none tabular-nums ${current > target ? "text-warning" : "text-ink"}`} aria-live="off">{fmt(current)}</p>
            <p className="text-[13px] text-body tabular-nums">Target {fmt(target)} per question · {fmt(remainingT)} left in section</p>
            {done && <p className="text-[14px] font-semibold text-accent-ink mt-2" role="status">{elapsed >= limit ? "Time's up." : "Section complete."}</p>}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setRunning((r) => !r)} disabled={done}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-ink text-paper font-semibold text-[14px] hover:bg-ink/85 disabled:opacity-50 ${focusRing}`}>
              {running ? <><Pause aria-hidden="true" className="w-4 h-4" /> Pause</> : <><Play aria-hidden="true" className="w-4 h-4" /> {elapsed ? "Resume" : "Start"}</>}
            </button>
            <button type="button" onClick={() => lap(false)} disabled={!running}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border-[1.5px] border-hair font-semibold text-[14px] text-ink disabled:opacity-50 ${focusRing}`}>
              <Flag aria-hidden="true" className="w-4 h-4" /> Answered
            </button>
            <button type="button" onClick={() => lap(true)} disabled={!running}
              className={`px-5 py-2.5 rounded-lg border-[1.5px] border-hair font-semibold text-[14px] text-body disabled:opacity-50 ${focusRing}`}>
              Skip
            </button>
            <button type="button" onClick={reset} disabled={elapsed === 0}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14px] text-body hover:text-ink disabled:opacity-50 ${focusRing}`}>
              <RotateCcw aria-hidden="true" className="w-4 h-4" /> Reset
            </button>
          </div>
          <p className="text-center text-[12px] text-mute">Keyboard: Space start/pause · Enter answered · S skip</p>
        </section>

        <aside aria-label="Pacing summary" className="p-6 rounded-xl border-[1.5px] border-hair bg-card flex flex-col gap-4">
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Pacing</h2>
          <dl className="grid grid-cols-2 gap-3 text-[13px]">
            <div><dt className="text-mute">Answered</dt><dd className="display text-[26px] tabular-nums">{answered.length}</dd></div>
            <div><dt className="text-mute">Skipped</dt><dd className="display text-[26px] tabular-nums">{laps.length - answered.length}</dd></div>
            <div><dt className="text-mute">Average</dt><dd className="display text-[26px] tabular-nums">{answered.length ? fmt(avg) : "—"}</dd></div>
            <div><dt className="text-mute">Over 2× target</dt><dd className="display text-[26px] tabular-nums">{slow}</dd></div>
          </dl>
          {elapsed > 0 && !done && remainingQ > 0 && (
            <p className={`text-[13px] ${pacePerQ < target ? "text-warning" : "text-body"}`}>
              To finish, you need {fmt(pacePerQ)} per remaining question{pacePerQ < target ? ", faster than your target" : ""}.
            </p>
          )}
          {laps.length > 0 && (
            <ol className="flex flex-col gap-1 max-h-72 overflow-y-auto text-[13px] tabular-nums">
              {laps.map((l, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-8 text-mute">Q{i + 1}</span>
                  <MeterBar pct={Math.min(100, (50 * l.ms) / target)} color={paceColor(l.ms, target)} className="h-1.5 flex-1" duration={0.2} />
                  <span className="w-12 text-right">{fmt(l.ms)}</span>
                  {l.skipped && <span className="text-[11px] text-mute">skip</span>}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      {done && laps.length > 0 && <SectionReport laps={laps} target={target} limit={limit} elapsed={elapsed} />}

      {history.length > 0 && (
        <section aria-labelledby="history" className="mt-8 rounded-xl border-[1.5px] border-hair bg-card p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="history" className="text-[12px] font-bold uppercase tracking-wider text-ink">Your sections</h2>
              {trend ? (
                <p className="mt-1 text-[13.5px] text-body">
                  Average pace {trend.recent < trend.before ? "improved" : "slowed"} from <strong className="text-ink">{Math.round(trend.before)} s</strong> to <strong className="text-ink">{Math.round(trend.recent)} s</strong> per answered question across your last {history.filter((s) => s.answered >= 3).length} sections.
                </p>
              ) : (
                <p className="mt-1 text-[13.5px] text-body">Finish a few sections and your pace trend appears here.</p>
              )}
            </div>
            <button type="button" onClick={() => { clearSessions(); setHistory([]); }} className={`text-[12.5px] text-mute underline hover:text-ink ${focusRing} rounded`}>Clear history</button>
          </div>
          <ol className="mt-4 flex flex-col divide-y divide-hair text-[13px]">
            {history.slice(0, 8).map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                <span className="min-w-0 font-semibold text-ink">{s.label}</span>
                <span className="font-mono text-[11.5px] text-mute tabular-nums">
                  {new Date(s.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })} · {s.answered}/{s.questions} answered · {s.answered ? `${Math.round(s.avgMs / 1000)} s avg` : "no answers"} · {Math.round(s.avgMs / ((s.minutes * 60_000) / s.questions) * 100) || 0}% of target
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

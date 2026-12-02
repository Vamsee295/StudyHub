"use client";

import { useState } from "react";
import { LabShell, cardCls } from "@/components/labs/LabShell";
import { BANKERS_EXAMPLE, bankersContent } from "@/components/labs/theory/BankersTheory";
import { request, safety, type BankersState } from "@/lib/labs/bankers";

const PRESETS: { label: string; state: BankersState }[] = [
  { label: "Textbook (safe)", state: BANKERS_EXAMPLE },
  { label: "Unsafe", state: { allocation: [[1, 0], [0, 1], [1, 1]], max: [[3, 2], [2, 3], [3, 3]], available: [0, 0] } },
  { label: "Tight but safe", state: { allocation: [[1, 0], [0, 1]], max: [[2, 1], [1, 2]], available: [1, 1] } },
];
const RES = ["A", "B", "C", "D"];

const cell = "h-9 w-12 rounded-lg border-[1.5px] border-hair bg-card text-center font-mono text-[14px] text-ink tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const clamp = (v: string) => Math.max(0, Math.min(99, Math.round(Number(v) || 0)));

function Matrix({ title, rows, onChange, label }: { title: string; rows: number[][]; label: string; onChange: (i: number, j: number, v: number) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-ink">{title}</p>
      <div className="flex flex-col gap-1">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center gap-1">
            <span className="w-7 font-mono text-[12px] text-mute">P{i}</span>
            {row.map((v, j) => <input key={j} type="number" min={0} max={99} value={v} aria-label={`${label} of P${i}, resource ${RES[j]}`} onChange={(e) => onChange(i, j, clamp(e.target.value))} className={cell} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BankersLab() {
  const [s, setS] = useState<BankersState>(BANKERS_EXAMPLE);
  const [who, setWho] = useState(1);
  const [note, setNote] = useState("");
  const [ask, setAsk] = useState<number[]>([1, 0, 2]);
  const n = s.allocation.length, m = s.available.length;

  // keep Max at least as large as Allocation, so Need is never negative
  const setCell = (key: "allocation" | "max") => (i: number, j: number, v: number) => {
    const raised = key === "allocation" && v > s.max[i][j];
    const lowered = key === "max" && v < s.allocation[i][j];
    setNote(raised ? `Max for P${i}, ${RES[j]} was raised to ${v}: a process cannot hold more than its Max.` : lowered ? `Allocation for P${i}, ${RES[j]} was lowered to ${v}: it cannot be above Max.` : "");
    setS((cur) => {
      const next = { ...cur, allocation: cur.allocation.map((r) => [...r]), max: cur.max.map((r) => [...r]) };
      next[key][i][j] = v;
      if (key === "allocation" && next.max[i][j] < v) next.max[i][j] = v;
      if (key === "max" && v < next.allocation[i][j]) next.allocation[i][j] = v;
      return next;
    });
  };
  const addProcess = () => setS((c) => ({ ...c, allocation: [...c.allocation, Array(m).fill(0)], max: [...c.max, Array(m).fill(0)] }));
  const dropProcess = () => setS((c) => (c.allocation.length > 1 ? { ...c, allocation: c.allocation.slice(0, -1), max: c.max.slice(0, -1) } : c));
  const resize = (delta: number) => setS((c) => {
    const k = Math.max(1, Math.min(4, m + delta));
    const fit = (r: number[]) => Array.from({ length: k }, (_, j) => r[j] ?? 0);
    return { allocation: c.allocation.map(fit), max: c.max.map(fit), available: fit(c.available) };
  });

  const res = safety(s);
  const reqVec = Array.from({ length: m }, (_, j) => ask[j] ?? 0);
  const outcome = who < n ? request(s, Math.min(who, n - 1), reqVec) : null;

  return (
    <LabShell slug="deadlock-bankers" content={bankersContent}>
      <section className={cardCls}>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples and size">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => { setS(p.state); setAsk(Array(p.state.available.length).fill(0)); setWho(0); }} className="rounded-full border-[1.5px] border-hair px-3 py-1 text-[13px] font-medium hover:border-ink">{p.label}</button>
          ))}
          <span className="mx-2 h-5 w-px bg-hair" aria-hidden />
          <button type="button" onClick={addProcess} disabled={n >= 6} className="rounded-lg border-[1.5px] border-hair px-2.5 py-1 text-[13px] font-medium disabled:opacity-40">+ process</button>
          <button type="button" onClick={dropProcess} disabled={n <= 1} className="rounded-lg border-[1.5px] border-hair px-2.5 py-1 text-[13px] font-medium disabled:opacity-40">− process</button>
          <button type="button" onClick={() => resize(1)} disabled={m >= 4} className="rounded-lg border-[1.5px] border-hair px-2.5 py-1 text-[13px] font-medium disabled:opacity-40">+ resource</button>
          <button type="button" onClick={() => resize(-1)} disabled={m <= 1} className="rounded-lg border-[1.5px] border-hair px-2.5 py-1 text-[13px] font-medium disabled:opacity-40">− resource</button>
        </div>
        {note && <p role="status" className="mt-3 text-[13px] text-body">{note}</p>}
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Matrix title={`Allocation (${RES.slice(0, m).join(" ")})`} rows={s.allocation} label="Allocation" onChange={setCell("allocation")} />
          <Matrix title="Max" rows={s.max} label="Max" onChange={setCell("max")} />
          <div>
            <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-ink">Need = Max − Alloc</p>
            <div className="flex flex-col gap-1">
              {res.need.map((row, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="w-7 font-mono text-[12px] text-mute">P{i}</span>
                  {row.map((v, j) => <span key={j} className="grid h-9 w-12 place-items-center rounded-lg bg-paper-2 font-mono text-[14px] tabular-nums text-ink">{v}</span>)}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-ink">Available</p>
            <div className="flex gap-1">
              {s.available.map((v, j) => <input key={j} type="number" min={0} max={99} value={v} aria-label={`Available, resource ${RES[j]}`} onChange={(e) => setS((c) => ({ ...c, available: c.available.map((x, k) => (k === j ? clamp(e.target.value) : x)) }))} className={cell} />)}
            </div>
          </div>
        </div>
      </section>

      <section className={cardCls}>
        <p className="text-[13px] text-body">Verdict</p>
        <p className={`display text-[40px] leading-none ${res.safe ? "text-note" : "text-danger"}`}>{res.safe ? "Safe state" : "Unsafe state"}</p>
        <p className="mt-2 text-[15px] text-body">
          {res.safe ? <>Safe sequence: <strong className="font-mono text-ink">{res.sequence.map((p) => "P" + p).join(" → ")}</strong></> : <>No process among <strong className="font-mono text-ink">{res.stuck.map((p) => "P" + p).join(", ")}</strong> has a Need that fits in the free resources, so no order lets everyone finish.</>}
        </p>
        <ol className="mt-4 divide-y divide-hair text-[14px]">
          {res.steps.map((st, i) => (
            <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 font-mono tabular-nums">
              <span className="w-6 text-mute">{i + 1}.</span>
              <span className="font-semibold text-ink">P{st.process}</span>
              <span className="text-body">Need ({res.need[st.process].join(", ")}) ≤ Work ({st.workBefore.join(", ")})</span>
              <span className="text-body">→ Work ({st.workAfter.join(", ")})</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={cardCls}>
        <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Test a request</h2>
        <div className="mt-3 flex flex-wrap items-end gap-4">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
            Process
            <select value={Math.min(who, n - 1)} onChange={(e) => setWho(Number(e.target.value))} className="h-9 rounded-lg border-[1.5px] border-hair bg-card px-2 font-mono">
              {s.allocation.map((_, i) => <option key={i} value={i}>P{i}</option>)}
            </select>
          </label>
          <div className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
            Asks for
            <div className="flex gap-1">
              {reqVec.map((v, j) => <input key={j} type="number" min={0} max={99} value={v} aria-label={`Request, resource ${RES[j]}`} onChange={(e) => setAsk(reqVec.map((x, k) => (k === j ? clamp(e.target.value) : x)))} className={cell} />)}
            </div>
          </div>
        </div>
        {outcome && (
          <p className={`mt-4 text-[15px] ${outcome.granted ? "text-note" : "text-danger"}`} role="status">
            {outcome.granted ? <>Granted. The state after granting is safe: {outcome.after.sequence.map((p) => "P" + p).join(" → ")}.</>
              : outcome.reason === "exceeds-need" ? <>Refused: the request is larger than the process&apos;s remaining Need, more than it declared.</>
              : outcome.reason === "not-available" ? <>Refused for now: the resources are not free, so the process must wait.</>
              : <>Refused: the resources are free, but granting them leaves the system in an unsafe state.</>}
          </p>
        )}
      </section>
    </LabShell>
  );
}

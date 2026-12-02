"use client";

import { useState } from "react";
import { LabShell, cardCls, inputCls } from "@/components/labs/LabShell";
import { serializabilityContent } from "@/components/labs/theory/SerializabilityTheory";
import { analyse, parseSchedule } from "@/lib/labs/serializability";
import { plural } from "@/lib/labs/format";

const PRESETS = [
  { label: "Serializable", text: "R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B)" },
  { label: "Lost update (cycle)", text: "R1(A) R2(A) W1(A) W2(A)" },
  { label: "Three transactions", text: "R1(A) W2(A) W1(B) R3(B) W3(A) R2(B)" },
  { label: "Reads only", text: "R1(A) R2(A) R3(A)" },
];

/** Nodes on a circle with arrows for the edges; a node on a cycle is drawn in red. */
function Graph({ txns, edges, cycle }: { txns: number[]; edges: { from: number; to: number }[]; cycle: number[] | null }) {
  const W = 360, H = 260, cx = W / 2, cy = H / 2, R = txns.length === 1 ? 0 : 88, r = 24;
  const at = (t: number) => {
    const i = txns.indexOf(t);
    const a = -Math.PI / 2 + (2 * Math.PI * i) / txns.length;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full max-w-md" role="img" aria-label={`Precedence graph with ${txns.length} transactions and ${edges.length} edges: ${edges.map((e) => `T${e.from} to T${e.to}`).join(", ") || "none"}`}>
      <defs>
        <marker id="ser-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--ink)" />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const a = at(e.from), b = at(e.to);
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const rev = edges.some((o) => o.from === e.to && o.to === e.from);
        // two-way pairs bow apart so both arrows show
        const nx = (-dy / len) * (rev ? 14 : 0), ny = (dx / len) * (rev ? 14 : 0);
        const x1 = a.x + (dx / len) * r + nx, y1 = a.y + (dy / len) * r + ny, x2 = b.x - (dx / len) * (r + 4) + nx, y2 = b.y - (dy / len) * (r + 4) + ny;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth="2" markerEnd="url(#ser-arrow)" />;
      })}
      {txns.map((t) => {
        const p = at(t);
        const bad = cycle?.includes(t);
        return (
          <g key={t}>
            <circle cx={p.x} cy={p.y} r={r} fill="var(--card-2)" stroke={bad ? "var(--danger)" : "var(--ink)"} strokeWidth="2.4" />
            <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" style={{ fontFamily: "var(--font-mono-jb), monospace", fill: "var(--ink)" }}>T{t}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function SerializabilityLab() {
  const [text, setText] = useState(PRESETS[0].text);
  const { ops, errors } = parseSchedule(text);
  const ok = ops.length > 0 && !errors.length;
  const rep = ok ? analyse(ops) : null;

  return (
    <LabShell slug="serializability" content={serializabilityContent}>
      <section className={cardCls}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => setText(p.text)} className="rounded-full border-[1.5px] border-hair px-3 py-1 text-[13px] font-medium hover:border-ink">{p.label}</button>
          ))}
        </div>
        <label className="mt-4 flex flex-col gap-1.5 text-[13px] font-medium text-ink">
          Schedule (operations in order, separated by spaces)
          <input value={text} onChange={(e) => setText(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} autoComplete="off" aria-describedby="sched-help" />
        </label>
        <p id="sched-help" role={errors.length ? "alert" : undefined} className={`mt-1.5 text-[12.5px] ${errors.length || !ops.length ? "text-danger" : "text-mute"}`}>
          {errors.length ? `Cannot read: ${errors.join(", ")}. Write each operation as R1(A) or W2(B).` : !ops.length ? "Enter at least one operation, like R1(A) W2(A)." : "R = read, W = write, the number is the transaction, the letter is the data item."}
        </p>
      </section>

      {rep && (
        <>
          <section className={cardCls}>
            <p className="text-[13px] text-body">Verdict</p>
            <p className={`display text-[40px] leading-none ${rep.serializable ? "text-note" : "text-danger"}`}>{rep.serializable ? "Conflict serializable" : "Not conflict serializable"}</p>
            <p className="mt-2 text-[15px] text-body">
              {rep.serializable ? <>Equivalent serial order: <strong className="font-mono text-ink">{rep.order.map((t) => "T" + t).join(" → ")}</strong>.</> : <>The graph has a cycle through {rep.cycle!.map((t) => "T" + t).join(", ")}, so no serial order gives the same result.</>}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="text-center font-mono text-[13px]">
                <caption className="pb-2 text-left font-sans text-[12px] text-mute">Time runs left to right</caption>
                <tbody>
                  {rep.txns.map((t) => (
                    <tr key={t}>
                      <th scope="row" className="pr-3 text-left font-semibold text-ink">T{t}</th>
                      {rep.ops.map((o) => (
                        <td key={o.index} className={`h-8 min-w-14 border border-hair px-2 ${o.txn === t ? (o.kind === "W" ? "bg-accent/15 text-ink" : "bg-note/10 text-ink") : "text-transparent"}`}>{o.txn === t ? `${o.kind}(${o.item})` : "."}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cardCls}>
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Precedence graph</h2>
            <div className="mt-3 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
              <Graph txns={rep.txns} edges={rep.edges} cycle={rep.cycle} />
              <div>
                <p className="text-[13px] text-body">{plural(rep.edges.length, "conflict edge")}</p>
                {rep.edges.length === 0 ? (
                  <p className="mt-1 text-[14px] text-body">No two operations conflict, so the transactions do not get in each other&apos;s way.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-hair text-[14px]">
                    {rep.edges.map((e, i) => (
                      <li key={i} className="py-1.5"><span className="font-mono font-semibold text-ink">T{e.from} → T{e.to}</span> <span className="text-body">because {e.because}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </LabShell>
  );
}

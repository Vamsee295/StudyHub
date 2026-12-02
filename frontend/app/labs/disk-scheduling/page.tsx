"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { LabShell, cardCls, inputCls } from "@/components/labs/LabShell";
import { DISK_EXAMPLE, diskContent } from "@/components/labs/theory/DiskTheory";
import { diskSchedule, type DiskAlgo } from "@/lib/labs/disk";
import { num } from "@/lib/labs/format";

const ALGOS: { id: DiskAlgo; label: string }[] = [
  { id: "FCFS", label: "FCFS" }, { id: "SSTF", label: "SSTF" }, { id: "SCAN", label: "SCAN" },
  { id: "CSCAN", label: "C-SCAN" }, { id: "LOOK", label: "LOOK" }, { id: "CLOOK", label: "C-LOOK" },
];

export default function DiskLab() {
  const [reqText, setReqText] = useState(DISK_EXAMPLE.requests.join(", "));
  const [head, setHead] = useState(String(DISK_EXAMPLE.head));
  const [cyl, setCyl] = useState(String(DISK_EXAMPLE.cylinders));
  const [up, setUp] = useState(false);
  const [algo, setAlgo] = useState<DiskAlgo>("SCAN");

  const tokens = reqText.split(/[,\s]+/).filter(Boolean);
  const reqs = tokens.map(Number);
  const cylinders = Math.round(Number(cyl));
  const h = Math.round(Number(head));
  const problem =
    !tokens.length ? "Enter at least one cylinder number."
    : tokens.some((t) => !/^\d+$/.test(t)) ? "Requests must be whole numbers, like 98, 183, 37."
    : !(cylinders >= 2 && cylinders <= 10000) ? "The disk needs between 2 and 10,000 cylinders."
    : !(h >= 0 && h < cylinders) || !/^\d+$/.test(head.trim()) ? `The head must be on a cylinder from 0 to ${cylinders - 1}.`
    : reqs.some((r) => r >= cylinders) ? `Every request must be below ${cylinders}, the number of cylinders.`
    : reqs.length > 40 ? "Up to 40 requests."
    : "";
  // both directions side by side, since textbook answers differ by which way the head starts
  const all = problem ? null : ALGOS.map((a) => ({ ...a, down: diskSchedule(reqs, h, a.id, cylinders, false), upward: diskSchedule(reqs, h, a.id, cylinders, true), directional: a.id !== "FCFS" && a.id !== "SSTF" }));
  const bestDown = all ? Math.min(...all.map((a) => a.down.movement)) : 0;
  const bestUp = all ? Math.min(...all.map((a) => a.upward.movement)) : 0;
  const pick = all?.find((a) => a.id === algo);
  const shown = pick ? (up ? pick.upward : pick.down) : undefined;

  // path chart: step on the x axis, cylinder on the y axis (cylinder 0 at the top, as on a disk diagram)
  const W = 640, H = 300, PX = 44, PY = 24;

  return (
    <LabShell slug="disk-scheduling" content={diskContent}>
      <section className={cardCls}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Example">
          <button type="button" onClick={() => { setReqText(DISK_EXAMPLE.requests.join(", ")); setHead(String(DISK_EXAMPLE.head)); setCyl(String(DISK_EXAMPLE.cylinders)); }} className="rounded-full border-[1.5px] border-hair px-3 py-1 text-[13px] font-medium hover:border-ink">Textbook example</button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">Requests (cylinders, in arrival order)
            <input value={reqText} onChange={(e) => setReqText(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} autoComplete="off" aria-describedby="disk-help" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">Head starts at
            <input value={head} onChange={(e) => setHead(e.target.value)} inputMode="numeric" className={`${inputCls} font-mono`} autoComplete="off" aria-describedby="disk-help" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">Cylinders on the disk
            <input value={cyl} onChange={(e) => setCyl(e.target.value)} inputMode="numeric" className={`${inputCls} font-mono`} autoComplete="off" aria-describedby="disk-help" />
          </label>
        </div>
        <fieldset className="mt-4 flex flex-wrap items-center gap-4 text-[13px]">
          <legend className="sr-only">Direction the head moves first</legend>
          <span className="font-medium text-ink">Moving first toward</span>
          <label className="flex items-center gap-1.5"><input type="radio" name="dir" checked={!up} onChange={() => setUp(false)} /> lower cylinders (0)</label>
          <label className="flex items-center gap-1.5"><input type="radio" name="dir" checked={up} onChange={() => setUp(true)} /> higher cylinders</label>
          <span className="text-mute">(for the path below and the order column; the table shows both. FCFS and SSTF do not depend on it.)</span>
        </fieldset>
        <p id="disk-help" role={problem ? "alert" : undefined} className={`mt-2 text-[12.5px] ${problem ? "text-danger" : "text-mute"}`}>{problem || "Cylinders are numbered from 0. SCAN and C-SCAN go to the last cylinder; the circular return jump counts as movement."}</p>
      </section>

      {all && shown && (
        <>
          <section className={cardCls}>
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Total head movement, all six</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-[14px] tabular-nums">
                <thead><tr className="border-b border-hair text-body"><th className="py-2 pr-4 font-semibold">Algorithm</th><th className="py-2 pr-4 font-semibold">Moved, toward 0 first</th><th className="py-2 pr-4 font-semibold">Moved, toward {cylinders - 1} first</th><th className="py-2 font-semibold">Order served (direction chosen above)</th></tr></thead>
                <tbody>
                  {all.map((a) => (
                    <tr key={a.id} className={clsx("border-b border-hair/60", a.id === algo && "bg-paper-2")}>
                      <td className="py-2 pr-4"><button type="button" aria-pressed={a.id === algo} onClick={() => setAlgo(a.id)} className="font-semibold text-ink underline-offset-2 hover:underline">{a.label}</button></td>
                      <td className="py-2 pr-4 font-mono text-ink">{num(a.down.movement)}{a.down.movement === bestDown && <span className="ml-2 rounded bg-note/15 px-1.5 text-[11px] font-semibold text-note">least</span>}</td>
                      <td className="py-2 pr-4 font-mono text-ink">{num(a.upward.movement)}{a.upward.movement === bestUp && <span className="ml-2 rounded bg-note/15 px-1.5 text-[11px] font-semibold text-note">least</span>}</td>
                      <td className="py-2 font-mono text-[12.5px] text-body">{(up ? a.upward : a.down).path.slice(1).join(" ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cardCls}>
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Path of {ALGOS.find((a) => a.id === algo)!.label}: {num(shown.movement)} cylinders</h2>
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label={`Head path: ${shown.path.join(", then ")}`}>
              {[0, Math.round((cylinders - 1) / 2), cylinders - 1].map((c) => {
                const y = PY + (c / (cylinders - 1)) * (H - 2 * PY);
                return (<g key={c}><line x1={PX} x2={W - 10} y1={y} y2={y} stroke="var(--hair)" strokeDasharray="3 3" /><text x={PX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="var(--mute)">{c}</text></g>);
              })}
              {(() => {
                const pts = shown.path.map((c, i) => ({ x: PX + (i / Math.max(1, shown.path.length - 1)) * (W - PX - 20), y: PY + (c / (cylinders - 1)) * (H - 2 * PY), c }));
                return (
                  <>
                    {pts.slice(1).map((p, i) => <line key={i} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke={shown.steps[i].jump ? "var(--mute)" : "var(--accent)"} strokeWidth="2.2" strokeDasharray={shown.steps[i].jump ? "5 4" : undefined} />)}
                    {pts.map((p, i) => (<g key={i}><circle cx={p.x} cy={p.y} r={i === 0 ? 5 : 3.5} fill={i === 0 ? "var(--ink)" : "var(--card)"} stroke="var(--accent)" strokeWidth="2" /><text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="10" fill="var(--ink)" style={{ fontFamily: "var(--font-mono-jb), monospace" }}>{p.c}</text></g>))}
                  </>
                );
              })()}
            </svg>
            <p className="mt-2 text-[12.5px] text-mute">Time runs left to right; the start is the filled dot. A dashed grey line is the circular return jump. Cylinder 0 is at the top.</p>
            <p className="mt-2 font-mono text-[13px] text-body">{shown.steps.map((s) => s.dist).join(" + ")} = {num(shown.movement)}</p>
          </section>
        </>
      )}
    </LabShell>
  );
}

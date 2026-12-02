"use client";

import { useState } from "react";
import { LabShell, cardCls, inputCls } from "@/components/labs/LabShell";
import { normalizationContent } from "@/components/labs/theory/NormalizationTheory";
import { analyse, closure, fmt, parseFds } from "@/lib/labs/fd";
import { plural } from "@/lib/labs/format";

const PRESETS = [
  { label: "Chain A→B→C→D", attrs: "A,B,C,D", fds: "A->B; B->C; C->D" },
  { label: "3NF, not BCNF", attrs: "A,B,C", fds: "AB->C; C->B" },
  { label: "Partial dependency", attrs: "A,B,C", fds: "AB->C; A->C" },
  { label: "Student table", attrs: "roll,name,dept,head", fds: "roll->name; roll->dept; dept->head" },
];
const FORM_TONE: Record<string, string> = { BCNF: "text-note", "3NF": "text-note", "2NF": "text-ink", "1NF": "text-danger" };

export default function NormalizationLab() {
  const [attrText, setAttrText] = useState(PRESETS[0].attrs);
  const [fdText, setFdText] = useState(PRESETS[0].fds);
  const [probe, setProbe] = useState("A");

  const attrs = [...new Set(attrText.split(/[,\s]+/).filter(Boolean).flatMap((a) => (attrText.includes(",") || /\s/.test(attrText.trim()) ? [a] : [...a])))];
  const { fds, errors } = parseFds(fdText, attrs.some((a) => a.length > 1));
  const unknown = [...new Set(fds.flatMap((f) => [...f.lhs, ...f.rhs]).filter((a) => !attrs.includes(a)))];
  const tooMany = attrs.length > 8;
  const ready = attrs.length > 0 && fds.length > 0 && !errors.length && !unknown.length && !tooMany;
  const report = ready ? analyse(attrs, fds) : null;

  const probeAttrs = probe.includes(",") || /\s/.test(probe.trim()) ? probe.split(/[,\s]+/).filter(Boolean) : [...probe.trim()];
  const probeKnown = probeAttrs.length > 0 && probeAttrs.every((a) => attrs.includes(a));
  const reach = ready && probeKnown ? closure(probeAttrs, fds) : null;

  return (
    <LabShell slug="normalization" content={normalizationContent}>
      <section className={cardCls}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => { setAttrText(p.attrs); setFdText(p.fds); setProbe(p.attrs.split(",")[0]); }}
              className="rounded-full border-[1.5px] border-hair px-3 py-1 text-[13px] font-medium hover:border-ink">{p.label}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
            Attributes of the relation
            <input value={attrText} onChange={(e) => setAttrText(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} autoComplete="off" aria-describedby="fd-help" />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink">
            Functional dependencies
            <textarea value={fdText} onChange={(e) => setFdText(e.target.value)} rows={3} className={`${inputCls} font-mono`} spellCheck={false} aria-describedby="fd-help" />
          </label>
        </div>
        <p id="fd-help" role={ready || (!errors.length && !unknown.length && !tooMany) ? undefined : "alert"} className={`mt-2 text-[12.5px] ${errors.length || unknown.length || tooMany ? "text-danger" : "text-mute"}`}>
          {errors.length ? `Cannot read: ${errors.join("; ")}. Write each as left->right, like AB->C.`
            : unknown.length ? `${unknown.join(", ")} appear${unknown.length === 1 ? "s" : ""} in a dependency but not in the attribute list.`
            : tooMany ? "Up to 8 attributes, so the key search stays instant."
            : "Single letters run together (AB) or names separated by commas (roll, dept). Separate dependencies with semicolons or new lines."}
        </p>
      </section>

      {report && (
        <>
          <section className={cardCls}>
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <p className="text-[13px] text-body">Highest normal form</p>
              <p className={`display text-[44px] leading-none ${FORM_TONE[report.form]}`}>{report.form}</p>
            </div>
            <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              <div className="flex justify-between gap-4 border-b border-hair/60 py-1.5"><dt className="text-[13px] text-body">{plural(report.keys.length, "candidate key")}</dt><dd className="font-mono text-[14px] text-ink">{report.keys.map(fmt).join(", ")}</dd></div>
              <div className="flex justify-between gap-4 border-b border-hair/60 py-1.5"><dt className="text-[13px] text-body">Prime attributes</dt><dd className="font-mono text-[14px] text-ink">{report.prime.join(", ") || "none"}</dd></div>
              <div className="flex justify-between gap-4 border-b border-hair/60 py-1.5"><dt className="text-[13px] text-body">Non-prime attributes</dt><dd className="font-mono text-[14px] text-ink">{attrs.filter((a) => !report.prime.includes(a)).join(", ") || "none"}</dd></div>
            </dl>
            {report.violations.length === 0 ? (
              <p className="mt-4 text-[14px] text-body">Every dependency&apos;s left side is a key, so nothing breaks BCNF.</p>
            ) : (
              <div className="mt-4">
                <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">What breaks</h2>
                <ul className="mt-2 divide-y divide-hair text-[14px]">
                  {report.violations.map((v, i) => (
                    <li key={i} className="flex flex-wrap gap-x-3 gap-y-1 py-2">
                      <span className="font-mono text-[12px] font-bold text-danger">{v.form}</span>
                      <span className="font-mono text-ink">{v.fd}</span>
                      <span className="text-body">{v.why}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className={cardCls}>
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Closure calculator</h2>
            <label className="mt-3 flex max-w-xs flex-col gap-1.5 text-[13px] font-medium text-ink">
              Attributes to start from
              <input value={probe} onChange={(e) => setProbe(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} autoComplete="off" />
            </label>
            {reach ? (
              <p className="mt-3 text-[15px] text-ink">
                {probeAttrs.join("")}⁺ = <span className="font-mono font-bold">{"{"}{[...reach].sort().join(", ")}{"}"}</span>{" "}
                <span className="text-body">{reach.size === attrs.length ? "— every attribute, so this set is a superkey." : `— ${plural(attrs.length - reach.size, "attribute")} not reached.`}</span>
              </p>
            ) : (
              <p className="mt-3 text-[13px] text-mute">Enter attributes from the relation above.</p>
            )}
          </section>
        </>
      )}
    </LabShell>
  );
}

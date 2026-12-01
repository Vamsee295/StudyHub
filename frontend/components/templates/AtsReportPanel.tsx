"use client";

import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { AlertTriangle, CheckCircle2, CircleDashed, Info, XCircle } from "lucide-react";
import {
  analyseResume,
  ROLE_PRESETS,
  SECTION_LABEL,
  type AtsCheckResult,
  type ParsedResume,
  type SkillFinding,
} from "@/lib/ats";

const KEY = "studyhub_ats_v1"; // { [templateId]: { role, jd } }, kept on this device
type Saved = Record<string, { role: string; jd: string }>;
const load = (): Saved => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Saved;
  } catch {
    return {};
  }
};

/** The role preset that suits a template, used until the student picks one or pastes a job description. */
const roleForTemplate = (id: string) =>
  ROLE_PRESETS.find((r) => id.startsWith(r.id))?.id ?? (id.startsWith("fullstack") ? "fullstack" : "sde");

const tone = { pass: "text-note", warn: "text-gold", fail: "text-danger" } as const;
const StatusIcon = ({ status }: { status: AtsCheckResult["status"] }) =>
  status === "pass" ? (
    <CheckCircle2 className={clsx("size-4 shrink-0", tone.pass)} aria-label="Pass" />
  ) : status === "warn" ? (
    <AlertTriangle className={clsx("size-4 shrink-0", tone.warn)} aria-label="Warning" />
  ) : (
    <XCircle className={clsx("size-4 shrink-0", tone.fail)} aria-label="Fails" />
  );

function SkillRow({ f, onJump }: { f: SkillFinding; onJump: (line: string) => void }) {
  const where = f.sections.filter((s) => s !== "header").map((s) => SECTION_LABEL[s]);
  return (
    <li className="border-b-[1.5px] border-hair py-2 last:border-b-0">
      <div className="flex items-center gap-2">
        {f.evidence === "demonstrated" ? (
          <CheckCircle2 className={clsx("size-4 shrink-0", tone.pass)} aria-hidden />
        ) : f.evidence === "listed" ? (
          <CircleDashed className={clsx("size-4 shrink-0", tone.warn)} aria-hidden />
        ) : (
          <XCircle className={clsx("size-4 shrink-0", tone.fail)} aria-hidden />
        )}
        <span className="text-[14px] font-semibold">{f.skill}</span>
        <span className="ml-auto font-mono text-[11px] uppercase tracking-wider text-mute">
          {f.evidence === "demonstrated" ? where.join(", ") : f.evidence === "listed" ? "Skills only" : "Not found"}
        </span>
      </div>
      {f.evidence === "demonstrated" && f.example && (
        <button type="button" onClick={() => onJump(f.example!)} className="mt-1 block w-full truncate pl-6 text-left text-[12.5px] text-body hover:underline">
          “{f.example}”
        </button>
      )}
      {f.evidence === "listed" && (
        <p className="mt-1 pl-6 text-[12.5px] text-body">Listed but not shown in use. If you have used it, add a bullet in Experience or Projects that shows how.</p>
      )}
      {f.evidence === "missing" && (
        <p className="mt-1 pl-6 text-[12.5px] text-body">Add it only if you genuinely have this skill; never claim it to raise the score.</p>
      )}
    </li>
  );
}

/**
 * ATS report for the compiled resume: skills from a pasted job description (or the role's usual skills)
 * with the line that proves each one, and the formatting rules parsers depend on.
 */
export function AtsReportPanel({
  templateId,
  resume,
  pages,
  onJump,
}: {
  templateId: string;
  resume: ParsedResume | null;
  pages: number;
  onJump: (line: string) => void;
}) {
  const [role, setRole] = useState(() => load()[templateId]?.role ?? roleForTemplate(templateId));
  const [jd, setJd] = useState(() => load()[templateId]?.jd ?? "");
  const save = (next: { role: string; jd: string }) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...load(), [templateId]: next }));
    } catch {}
  };

  const report = useMemo(() => (resume ? analyseResume(resume, { jd, roleId: role, pages }) : null), [resume, jd, role, pages]);
  const required = report?.skills.filter((f) => f.required) ?? [];
  const preferred = report?.skills.filter((f) => !f.required) ?? [];
  const failing = report?.checks.filter((c) => c.status !== "pass") ?? [];
  const passing = report?.checks.filter((c) => c.status === "pass") ?? [];

  return (
    <div className="h-full min-h-0 overflow-auto p-4">
      <div className="space-y-3">
        <label className="block">
          <span className="eyebrow mb-1 block">Target role</span>
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              save({ role: e.target.value, jd });
            }}
            className="w-full rounded-xl border-2 border-hair bg-paper px-3 py-2 text-[14px] outline-none focus:border-accent"
          >
            {ROLE_PRESETS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="eyebrow mb-1 block">Job description (optional)</span>
          <textarea
            value={jd}
            onChange={(e) => {
              setJd(e.target.value);
              save({ role, jd: e.target.value });
            }}
            rows={4}
            placeholder="Paste the job posting to compare against its exact skills. Lines under 'Nice to have' count as preferred."
            className="w-full resize-y rounded-xl border-2 border-hair bg-paper px-3 py-2 text-[14px] outline-none placeholder:text-mute focus:border-accent"
          />
        </label>
      </div>

      {!report ? (
        <p className="mt-8 text-center text-[14px] text-mute">The report appears once the resume compiles.</p>
      ) : (
        <>
          <div className="mt-5 flex items-end gap-4 border-t-[1.5px] border-hair pt-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-mute">StudyHub ATS estimate</p>
              <p className="display text-[44px] leading-none">
                {report.score}
                <span className="text-[18px] text-mute"> / 100</span>
              </p>
            </div>
            <dl className="mb-1 grid grid-cols-2 gap-x-4 text-[13px]">
              <dt className="text-mute">Skills match</dt>
              <dd className="font-semibold">{report.keywordScore}%</dd>
              <dt className="text-mute">Format</dt>
              <dd className="font-semibold">{report.formatScore}%</dd>
            </dl>
          </div>
          <p className="mt-2 flex gap-1.5 text-[12px] text-mute">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            Compared against {report.source === "job" ? "the job description you pasted" : `the usual skills for ${ROLE_PRESETS.find((r) => r.id === role)?.label}`}. Employers use different screening systems, so treat this as a guide, not their score.
          </p>

          <section className="mt-5">
            <h3 className="label-cond text-[16px]">
              {report.source === "job" ? "Required skills" : "Role skills"}{" "}
              <span className="font-mono text-[12px] text-mute">
                {required.filter((f) => f.evidence === "demonstrated").length}/{required.length} shown in use
              </span>
            </h3>
            <ul className="mt-1">{required.map((f) => <SkillRow key={f.skill} f={f} onJump={onJump} />)}</ul>
          </section>
          {preferred.length > 0 && (
            <section className="mt-4">
              <h3 className="label-cond text-[16px]">Preferred skills</h3>
              <ul className="mt-1">{preferred.map((f) => <SkillRow key={f.skill} f={f} onJump={onJump} />)}</ul>
            </section>
          )}

          <section className="mt-5">
            <h3 className="label-cond text-[16px]">
              Format and writing{" "}
              <span className="font-mono text-[12px] text-mute">
                {passing.length}/{report.checks.length} pass
              </span>
            </h3>
            <ul className="mt-1">
              {failing.map((c) => (
                <li key={c.id} className="border-b-[1.5px] border-hair py-2.5">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={c.status} />
                    <span className="text-[14px] font-semibold">{c.label}</span>
                  </div>
                  <p className="mt-0.5 pl-6 text-[13px] text-body">{c.detail}</p>
                  {c.fix && <p className="mt-0.5 pl-6 text-[13px] font-medium">{c.fix}</p>}
                  {c.lines?.map((l) => (
                    <button key={l} type="button" onClick={() => onJump(l)} className="mt-1 block w-full truncate pl-6 text-left text-[12.5px] text-mute hover:text-ink hover:underline">
                      “{l}”
                    </button>
                  ))}
                </li>
              ))}
              {passing.map((c) => (
                <li key={c.id} className="flex items-start gap-2 border-b-[1.5px] border-hair py-2 last:border-b-0">
                  <StatusIcon status={c.status} />
                  <span className="text-[13.5px]">
                    <span className="font-semibold">{c.label}.</span> <span className="text-body">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

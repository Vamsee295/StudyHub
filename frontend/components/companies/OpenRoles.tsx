"use client";

import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { ExternalLink, Loader2, MapPin } from "lucide-react";
import { boardUrl, type CompanyEntry } from "@/lib/data/companyData";
import type { JobsResult, Role } from "@/lib/server/jobs";

const SHOW = 8;
type Scope = "early" | "tech" | "all";
const SCOPES: { id: Scope; label: string }[] = [
  { id: "early", label: "Fresher & internships" },
  { id: "tech", label: "All tech roles" },
  { id: "all", label: "Everything" },
];

const ago = (ms?: number) => {
  if (!ms) return "";
  const d = Math.floor((Date.now() - ms) / 86_400_000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 60 ? `${d} days ago` : `${Math.round(d / 30)} months ago`;
};
const minutes = (t: number) => Math.max(0, Math.round((Date.now() - t) / 60_000));

/** Openings read live from the company's public job board by our server, filtered for students. */
export function OpenRoles({ company }: { company: CompanyEntry & { jobs: NonNullable<CompanyEntry["jobs"]> } }) {
  const [state, setState] = useState<{ id: string; data: JobsResult | null }>({ id: "", data: null });
  const [scope, setScope] = useState<Scope>("early");
  const [indiaOnly, setIndiaOnly] = useState(true);

  useEffect(() => {
    let live = true;
    fetch(`/api/companies/${company.id}/jobs`)
      .then((r) => (r.ok ? (r.json() as Promise<JobsResult>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => live && setState({ id: company.id, data }))
      .catch(() => live && setState({ id: company.id, data: null }));
    return () => {
      live = false;
    };
  }, [company.id]);

  const ready = state.id === company.id;
  const all: Role[] = state.data?.roles ?? [];
  const inScope = (r: Role) => (scope === "early" ? r.tech && r.early : scope === "tech" ? r.tech : true);
  const counts = { early: all.filter((r) => r.tech && r.early).length, tech: all.filter((r) => r.tech).length, all: all.length };
  const hasIndia = all.some((r) => r.india);
  const list = all.filter((r) => inScope(r) && (!indiaOnly || !hasIndia || r.india));

  return (
    <section aria-labelledby="open-roles" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id="open-roles" className="label-cond flex items-center gap-2 text-[20px]">
            Open right now
            <span className="rounded-full bg-note/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-note">Live</span>
          </h3>
          <p className="text-[13px] text-body">
            From {company.name}&apos;s public job board
            {ready && state.data ? `, checked ${minutes(state.data.fetchedAt) < 1 ? "just now" : `${minutes(state.data.fetchedAt)} min ago`}` : ""}. We re-check every 15 minutes.
          </p>
        </div>
        {ready && state.data && hasIndia && (
          <label className="flex items-center gap-2 text-[13px] text-body">
            <input type="checkbox" checked={indiaOnly} onChange={(e) => setIndiaOnly(e.target.checked)} className="size-4 accent-[var(--accent)]" />
            India only
          </label>
        )}
      </div>

      {ready && state.data && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which roles">
          {SCOPES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scope === s.id}
              onClick={() => setScope(s.id)}
              className={clsx("h-8 rounded-full border-2 px-3 text-[13px] font-semibold transition-colors", scope === s.id ? "border-ink bg-ink text-paper" : "border-hair text-body hover:border-line hover:text-ink")}
            >
              {s.label} <span className="font-mono text-[11px] opacity-70">{counts[s.id]}</span>
            </button>
          ))}
        </div>
      )}

      {!ready ? (
        <p className="flex items-center gap-2 text-[14px] text-mute">
          <Loader2 aria-hidden className="size-4 animate-spin" /> Checking openings…
        </p>
      ) : !state.data ? (
        <p className="text-[14px] text-body">
          Couldn&apos;t reach the job board right now.{" "}
          <a href={boardUrl(company)} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline">
            Open it directly
          </a>
          .
        </p>
      ) : list.length === 0 ? (
        <p className="text-[14px] text-body">
          No matching openings listed right now{scope === "early" ? ` (${counts.tech} tech roles are open for experienced hires)` : ""}.{" "}
          <button type="button" className="text-accent-ink underline" onClick={() => setScope(scope === "early" ? "tech" : "all")}>
            Widen the search
          </button>
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.slice(0, SHOW).map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col gap-1 rounded-xl border-[1.5px] border-hair bg-paper p-3 hover:border-ink/40">
                <span className="flex items-start justify-between gap-2 text-[14px] font-semibold leading-snug group-hover:text-accent-ink">
                  {r.title}
                  <ExternalLink aria-hidden className="mt-0.5 size-3.5 shrink-0 text-mute" />
                </span>
                <span className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-mute">
                  {r.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden className="size-3" /> {r.location}
                    </span>
                  )}
                  {r.team && <span>{r.team}</span>}
                  {r.updated && <span>{ago(r.updated)}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {ready && state.data && list.length > 0 && (
        <a href={boardUrl(company)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 self-start text-[13.5px] font-semibold text-accent-ink hover:underline">
          {list.length > SHOW ? `See all ${list.length} openings` : "Open the job board"} <ExternalLink aria-hidden className="size-3.5" />
        </a>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { BadgeCheck, ExternalLink, TrendingUp } from "lucide-react";
import { clsx } from "clsx";
import { getCourseBySlug } from "@/lib/data/courses/index";
import type { CompanyEntry, TopicShare } from "@/lib/data/companyData";
import { AREA_STUDY, PATTERNS_CHECKED, patternFor, type Area, type HiringPattern } from "@/lib/data/hiringPatterns";
import { categoryOf } from "@/lib/problems/problemRegistry";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const when = new Date(PATTERNS_CHECKED).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

/** Where a LeetCode topic tag is practised on StudyHub. */
function practiceHref(tag: string): string | null {
  if (/^database$/i.test(tag)) return "/practice/sql";
  if (/depth-first|breadth-first/i.test(tag)) return `/practice/problems?topic=${encodeURIComponent("Graphs")}`;
  const cat = categoryOf({ topics: [tag] });
  return cat === "Basics" && !/math|simulation|number theory|geometry|counting/i.test(tag) ? null : `/practice/problems?topic=${encodeURIComponent(cat)}`;
}

function TopicBars({ mix, recent }: { mix: TopicShare[]; recent: TopicShare[] }) {
  const recentPct = new Map(recent.map((t) => [t.t, t.pct]));
  const max = Math.max(...mix.map((t) => t.pct), 1);
  return (
    <ul className="flex flex-col gap-1.5">
      {mix.slice(0, 10).map((t) => {
        const href = practiceHref(t.t);
        const rising = (recentPct.get(t.t) ?? 0) >= t.pct + 4;
        return (
          <li key={t.t} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_auto] items-center gap-3 text-[13.5px]">
            {href ? (
              <Link href={href} className={clsx("truncate font-semibold text-ink hover:text-accent-ink hover:underline", focusRing)}>
                {t.t}
              </Link>
            ) : (
              <span className="truncate font-semibold text-ink">{t.t}</span>
            )}
            <span aria-hidden className="h-2 overflow-hidden rounded-full bg-paper-2">
              <span className="block h-full rounded-full bg-note" style={{ width: `${(100 * t.pct) / max}%` }} />
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[11.5px] text-mute tabular-nums">
              {rising && (
                <span title="Reported more often in the last 3 months than overall" className="inline-flex items-center gap-0.5 text-accent-ink">
                  <TrendingUp aria-hidden className="size-3.5" />
                  <span className="sr-only">Rising lately</span>
                </span>
              )}
              {t.pct}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function AreaCard({ area }: { area: Area }) {
  const study = AREA_STUDY[area];
  if (area === "behavioural") {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-[13px] font-semibold text-ink">{study.label}</p>
        <p className="text-[13.5px] text-body">Prepare five or six stories in the STAR format that answer many questions.</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/tools/star-builder" className={clsx("text-[13px] font-semibold text-accent-ink hover:underline", focusRing)}>STAR story builder</Link>
          <Link href="/tools/interview-simulator" className={clsx("text-[13px] font-semibold text-accent-ink hover:underline", focusRing)}>Mock interview</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      {study.courses.map((c) => {
        const course = getCourseBySlug(c.slug);
        if (!course) return null;
        // aptitude, reasoning and verbal list their topics; the larger courses just link
        const topics = ["aptitude", "reasoning", "verbal", "programming"].includes(area) ? course.modules : [];
        return (
          <div key={c.slug} className="flex flex-col gap-1.5">
            <Link href={`/learn/${course.slug}`} className={clsx("self-start text-[13px] font-semibold text-ink hover:text-accent-ink", focusRing)}>
              {study.courses.length > 1 ? course.title : study.label}
            </Link>
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {topics.map((m) => (
                  <Link key={m.slug} href={`/learn/${course.slug}/${m.lessons[0]?.slug ?? ""}`} className={clsx("rounded-md border-[1.5px] border-hair px-2 py-0.5 text-[12px] text-body hover:border-accent hover:text-ink", focusRing)}>
                    {m.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Pattern({ company, pattern }: { company: CompanyEntry; pattern: HiringPattern }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="label-cond text-[20px]">How {company.name} hires freshers</h3>
          <p className="text-[13px] text-body">{pattern.roles}</p>
        </div>
        <span className={clsx("rounded-full px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider", pattern.agreement === "consistent" ? "bg-note/15 text-note" : "bg-warning/15 text-ink")}>
          {pattern.agreement === "consistent" ? "Sources agree" : "Sources differ in places"}
        </span>
      </div>

      <ol className="flex flex-col gap-2.5">
        {pattern.rounds.map((r, i) => (
          <li key={r.name} className="grid gap-x-4 gap-y-1.5 rounded-2xl border-[1.5px] border-hair bg-card p-4 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Step {i + 1}</p>
              <p className="text-[15px] font-semibold">{r.name}</p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-[14px] leading-relaxed text-body">{r.detail}</p>
              <p className="flex flex-wrap gap-1.5">
                {r.areas.map((a) => (
                  <span key={a} className="rounded border-[1.5px] border-hair bg-paper-2 px-1.5 py-0.5 text-[11px] text-body">
                    {AREA_STUDY[a].label}
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {pattern.eligibility && <p className="text-[13.5px] text-body"><span className="font-semibold text-ink">Eligibility: </span>{pattern.eligibility}</p>}
      <p className="rounded-xl border-[1.5px] border-hair bg-paper px-3.5 py-2.5 text-[13px] text-body">
        <span className="font-semibold text-ink">Check before you rely on it: </span>
        {pattern.watch}
      </p>

      <div className="flex flex-col gap-1.5">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-mute">Sources · researched {when}</h4>
        <ul className="flex flex-col gap-1">
          {pattern.sources.map((s) => (
            <li key={s.url} className="text-[13px]">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className={clsx("inline-flex items-center gap-1 rounded text-accent-ink underline underline-offset-2", focusRing)}>
                {s.title} <ExternalLink aria-hidden className="size-3" />
              </a>
              {s.official && (
                <span className="ml-2 inline-flex items-center gap-0.5 text-[11px] font-medium text-note">
                  <BadgeCheck aria-hidden className="size-3.5" /> Official
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Researched hiring pattern plus a study guide: coding topics computed from real reports, other areas from the pattern. */
export function CompanyPlaybook({ company }: { company: CompanyEntry }) {
  const pattern = patternFor(company.id);
  const areas = pattern ? ([...new Set(pattern.rounds.flatMap((r) => r.areas))].filter((a) => a !== "dsa") as Area[]) : [];
  const hasMix = company.mix && company.mix.length > 0;

  return (
    <div className="flex flex-col gap-8">
      {pattern && <Pattern company={company} pattern={pattern} />}

      <div className="flex flex-col gap-4">
        <div>
          <h3 className="label-cond text-[20px]">What to study for {company.name}</h3>
          <p className="text-[13px] text-body">
            {pattern ? "Coding topics come from real reported questions; the other areas from the rounds above." : "Coding topics come from real reported questions. We haven't mapped this company's non-coding rounds yet."}
          </p>
        </div>

        {hasMix && (
          <div className="rounded-2xl border-[1.5px] border-hair bg-card p-4 md:p-5">
            <h4 className="text-[15px] font-semibold">Data structures & algorithms</h4>
            <p className="mb-3 text-[12.5px] text-mute">
              Share of the {company.counts.total.toLocaleString()} reported questions that touch each topic. <TrendingUp aria-hidden className="inline size-3.5 align-text-bottom text-accent-ink" /> marks topics reported more often in the last 3 months.
            </p>
            <TopicBars mix={company.mix} recent={company.recentMix ?? []} />
          </div>
        )}

        {areas.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {areas.map((a) => (
              <div key={a} className="rounded-2xl border-[1.5px] border-hair bg-card p-4">
                <AreaCard area={a} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

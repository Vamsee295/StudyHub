"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  CodeXml,
  Database,
  FileText,
  Network,
  PlaySquare,
  Server,
  TerminalSquare,
} from "lucide-react";
import { DailyCard } from "@/components/learn/DailyCard";
import { courseProgress, lastReadLesson, lessonsCompletedSince, withServerCounts } from "@/lib/learn/progress";
import { learnService } from "@/lib/services/learnService";
import { problemStorage } from "@/lib/problems/problemStorage";
import { PageHeader, Section, Progress } from "@/components/ui/Page";
import { buttonClass } from "@/components/ui/Button";
import { dashboardApi } from "@/lib/api/dashboard";
import { useStudyPrefs } from "@/lib/prefs";
import { companyWorkspaces } from "@/lib/data/companiesData";

const MASS_HIRERS = Object.values(companyWorkspaces).filter((c) => c.category === "High-Volume IT");
import { useAuth } from "@/components/providers/AuthProvider";
import { useProfile } from "@/components/providers/ProfileProvider";

/* eslint-disable @typescript-eslint/no-explicit-any -- the /dashboard payload is untyped on the API side */

const CACHE_KEY = "pathward-dashboard-cache";
const quickTools = [
  { name: "SQL Lab", icon: Database, href: "/practice/sql" },
  { name: "DSA Visualizer", icon: PlaySquare, href: "/tools/dsa-visualizer" },
  { name: "Resume Analyzer", icon: FileText, href: "/tools/resume-analyzer" },
  { name: "Interview Simulator", icon: Briefcase, href: "/tools/interview-simulator" },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { draftProfile: profile } = useProfile();
  // Rendered only on the client (AppLayout holds children until mounted), so browser values are safe to read here.
  const [data, setData] = useState<any>(() => {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    } catch {
      return null;
    }
  });
  const [hello] = useState(greeting);

  useEffect(() => {
    dashboardApi
      .getDashboard()
      .then((d) => {
        if (!d) return;
        setData(d);
        localStorage.setItem(CACHE_KEY, JSON.stringify(d));
      })
      .catch((err) => console.warn("Backend dashboard fetch failed, using cached record:", err));
  }, []);

  const fullName = profile?.identity?.fullName || (user?.email ? user.email.split("@")[0] : "Learner");
  const firstName = fullName.split(" ")[0];
  const track = data?.current_track || profile?.identity?.targetRole || profile?.careerTracks?.[0] || "Software Development Engineer";
  // Real progress: lessons completed across every course (this device's store, synced to the account).
  const [courses, setCourses] = useState(courseProgress); // AppLayout renders pages only on the client
  // same as Your path: lift to the server's counts where they are higher
  useEffect(() => {
    learnService.getSubjects().then((s) => setCourses((c) => withServerCounts(c, s))).catch(() => {});
  }, []);
  const lessonsDone = courses.reduce((n, c) => n + c.done, 0);
  const lessonsTotal = courses.reduce((n, c) => n + c.total, 0);
  const overallPct = lessonsTotal ? Math.round((100 * lessonsDone) / lessonsTotal) : 0;

  // where you left off: worked out locally (same as Learn's Continue card), the server's answer when there's none
  const [last] = useState(lastReadLesson);
  const cont = last
    ? { module: last.moduleTitle, topic: last.title, progress: last.progress, has_started: true, subject_slug: last.courseSlug, topic_slug: last.lessonSlug }
    : data?.continue_learning || { module: "Start your first module", topic: `Begin your ${track} path`, progress: 0, has_started: false };
  const contHref = cont.has_started && cont.subject_slug && cont.topic_slug ? `/learn/${cont.subject_slug}/${cont.topic_slug}` : "/learn";
  // courses you've started first (most done first), topped up with the rest
  const subjects = [...courses].sort((a, b) => b.pct - a.pct || b.done - a.done).slice(0, 6);
  const iconFor = (slug: string) =>
    /dsa|algorithm/.test(slug) ? CodeXml : /sql|dbms/.test(slug) ? Database : /os|network|cn/.test(slug) ? Server : /apt/.test(slug) ? Network : TerminalSquare;
  const plan = data?.today_plan || { tasks: [], completion: 0 };
  const company = profile?.targets?.companies?.[0];
  const target = data?.upcoming_target || {
    title: company ? `${company} prep` : "Pick your target companies",
    subtitle: company ? `Rounds, topics and practice for ${company}.` : "Track companies to tailor your interview prep.",
  };

  // "Placement updates" (hiring news) on in Settings → show the mass recruiters instead of the single target
  const [studyPrefs] = useStudyPrefs();
  const hiringNews = !studyPrefs.mutedNotifications.includes("PLACEMENT_UPDATE");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const dayStartMs = startOfDay.getTime();
  const todayProblems = Object.values(problemStorage.getSolvedAt()).filter((t) => t >= dayStartMs).length;
  const todayLessons = lessonsCompletedSince(dayStartMs);
  const driveDaysLeft = (() => {
    if (!studyPrefs.driveDate) return null;
    const targetMs = Date.parse(`${studyPrefs.driveDate}T00:00:00`);
    if (!Number.isFinite(targetMs)) return null;
    return Math.ceil((targetMs - dayStartMs) / 86_400_000);
  })();

  const toggleTask = async (taskId: number) => {
    setData((prev: any) => {
      if (!prev?.today_plan?.tasks) return prev;
      const tasks = prev.today_plan.tasks.map((t: any) => (t.id === taskId ? { ...t, completed: !t.completed } : t));
      const done = tasks.filter((t: any) => t.completed).length;
      const next = { ...prev, today_plan: { ...prev.today_plan, tasks, completion: tasks.length ? Math.floor((done / tasks.length) * 100) : 0 } };
      localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      return next;
    });
    try {
      await dashboardApi.toggleTaskStatus(taskId);
    } catch (err) {
      console.error("Failed to toggle task", err);
    }
  };

  return (
    <>
      <PageHeader eyebrow={track} title={`${hello},`} hl={firstName}>
        <div className="text-right max-md:text-left">
          <p className="display text-[56px] leading-none">{overallPct}%</p>
          <p className="font-mono text-[11px] uppercase tracking-wider text-mute">
            {lessonsDone} of {lessonsTotal} lessons done
          </p>
        </div>
      </PageHeader>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {/* continue: the one thing to do next */}
          <div className="brut mb-12 rounded-2xl bg-card p-6 md:p-8">
            <p className="eyebrow mb-3">Pick up where you left off</p>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="min-w-0">
                <h2 className="display text-[34px] md:text-[44px]">{cont.module}</h2>
                <p className="mt-2 text-[15px] text-body">{cont.topic}</p>
              </div>
              <Link href={contHref} className={buttonClass("accent", "lg")}>
                {cont.has_started ? "Continue" : "Start learning"} <ArrowRight className="size-5" />
              </Link>
            </div>
            <Progress value={cont.progress} label="Lesson read" className="mt-6" />
          </div>

          <Section title="Your subjects" kicker="Progress" href="/learn">
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
              {subjects.map((s) => {
                const Icon = iconFor(s.slug);
                return (
                  <Link key={s.slug} href={`/learn/${s.slug}`} className="brut brut-hover no-press flex flex-col rounded-2xl bg-card p-4">
                    <span className="flex items-center justify-between">
                      <Icon className="size-5 text-accent" aria-hidden />
                      <span className="display text-[28px]">{s.pct}%</span>
                    </span>
                    <span className="label-cond mb-1 mt-4 text-[17px] leading-tight">{s.title}</span>
                    <span className="mb-3 font-mono text-[11px] text-mute">{s.done} of {s.total} lessons</span>
                    <Progress value={s.pct} className="mt-auto" />
                  </Link>
                );
              })}
            </div>
          </Section>
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <DailyCard />

          <section className="rounded-2xl border-[1.5px] border-hair bg-card p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="eyebrow">Daily goals</h3>
              <Link href="/settings?tab=learning" className="font-mono text-[11px] uppercase tracking-wider text-accent-ink hover:underline">
                Edit
              </Link>
            </div>
            <div className="space-y-3.5">
              <Progress
                value={Math.min(100, (todayProblems / Math.max(1, studyPrefs.dailyProblemGoal)) * 100)}
                label={`Problems · ${todayProblems}/${studyPrefs.dailyProblemGoal}`}
              />
              <Progress
                value={Math.min(100, (todayLessons / Math.max(1, studyPrefs.dailyLessonGoal)) * 100)}
                label={`Lessons · ${todayLessons}/${studyPrefs.dailyLessonGoal}`}
              />
            </div>
            {driveDaysLeft !== null && (
              <p className="mt-4 border-t-[1.5px] border-hair pt-3 font-mono text-[11.5px] uppercase tracking-wider text-ink">
                {driveDaysLeft > 0
                  ? `${driveDaysLeft} day${driveDaysLeft === 1 ? "" : "s"} to placement drive`
                  : driveDaysLeft === 0
                    ? "Target placement drive is today"
                    : "Target placement drive passed"}
              </p>
            )}
          </section>

          <section className="rounded-2xl border-[1.5px] border-hair bg-card p-5">
            <h3 className="eyebrow mb-3">Today&apos;s plan</h3>
            {plan.tasks?.length ? (
              <ul className="-mx-2">
                {plan.tasks.map((t: any) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      aria-pressed={t.completed}
                      className="no-press flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-card-2"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-note" aria-hidden />
                      ) : (
                        <Circle className="mt-0.5 size-5 shrink-0 text-mute" aria-hidden />
                      )}
                      <span className={t.completed ? "text-[14px] text-mute line-through" : "text-[14px] font-medium"}>{t.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-body">
                Nothing scheduled.{" "}
                <Link href="/practice" className="font-semibold text-accent-ink hover:underline">
                  Start a practice session →
                </Link>
              </p>
            )}
            <Progress value={plan.completion} label="Done" className="mt-4 border-t-[1.5px] border-hair pt-4" />
          </section>

          <section className="rounded-2xl bg-night p-5 text-[#f5efe6]">
            {hiringNews ? (
              <>
                <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#e07a52]">Mass hiring</p>
                <h3 className="display mt-2 text-[28px]">Big fresher recruiters</h3>
                <p className="mt-1 text-[14px] text-[#f5efe6]/70">They hire thousands of freshers every cycle. Know their tests before the drive opens.</p>
                <ul className="mt-3 divide-y divide-[#f5efe6]/15">
                  {MASS_HIRERS.map((c) => (
                    <li key={c.id}>
                      <Link href={`/companies?company=${c.id}`} className="group flex items-center gap-3 py-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f5efe6]/10 font-mono text-[11px] font-bold">{c.monogram}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px] font-semibold group-hover:text-[#e07a52]">{c.name}</span>
                          <span className="block truncate text-[12px] text-[#f5efe6]/60">
                            {c.targetRole} · {c.hiringStages[0]?.title}
                          </span>
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-[#e07a52] transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11.5px] text-[#f5efe6]/50">
                  Shown because hiring news is on.{" "}
                  <Link href="/settings" className="underline hover:text-[#e07a52]">
                    Change
                  </Link>
                </p>
              </>
            ) : (
              <>
                <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#e07a52]">Upcoming target</p>
                <h3 className="display mt-2 text-[28px]">{target.title}</h3>
                <p className="mt-1 text-[14px] text-[#f5efe6]/70">{target.subtitle}</p>
                <Link
                  href={company ? "/roadmaps" : "/profile/target-companies"}
                  className="label-cond mt-4 inline-flex items-center gap-1 text-[16px] text-[#e07a52] hover:underline"
                >
                  {company ? "View roadmap" : "Choose companies"} <ArrowRight className="size-4" />
                </Link>
              </>
            )}
          </section>

          <section>
            <h3 className="eyebrow mb-2">Quick tools</h3>
            <ul className="border-t-[1.5px] border-hair">
              {quickTools.map(({ name, icon: Icon, href }) => (
                <li key={name} className="border-b-[1.5px] border-hair">
                  <Link href={href} className="group flex items-center gap-3 px-1 py-3 text-[14px] font-medium hover:text-accent-ink">
                    <Icon className="size-4 text-accent" aria-hidden />
                    <span className="flex-1">{name}</span>
                    <ArrowRight className="size-4 text-mute transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}

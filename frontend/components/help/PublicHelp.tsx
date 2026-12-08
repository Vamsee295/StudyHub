"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  CalendarCheck,
  Code2,
  Database,
  Mail,
  Map as MapIcon,
  Plus,
  Search,
  ShieldCheck,
  Terminal,
  Users,
  type LucideIcon,
} from "lucide-react";
import { StudyHubLogo } from "@/components/ui/StudyHubLogo";
import { buttonClass } from "@/components/ui/Button";
import { LEGAL_CONTACT_EMAIL } from "@/components/legal/LegalPage";

const features: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpen, title: "Structured lessons", text: "DSA, OOP, OS, DBMS, computer networks, SQL, system design, aptitude and more, each lesson followed by a quiz." },
  { icon: Code2, title: "625 coding problems", text: "Interview problems in Java, Python and C++ with hidden tests, step-by-step hints and worked examples." },
  { icon: Database, title: "SQL Lab", text: "Write and run SQL on sample tables, right in your browser. Nothing to install." },
  { icon: Terminal, title: "Code Playground", text: "A multi-file editor for Python, Java, C++ and C, with input and output panels." },
  { icon: Building2, title: "Company guides", text: "Hiring rounds, topics and the problems candidates report for the companies you're targeting." },
  { icon: MapIcon, title: "Roadmaps and your path", text: "A week-by-week plan built from your target role, companies and timeline." },
  { icon: Bot, title: "AI study assistant", text: "Ask about any lesson or error and get hints that teach rather than hand over answers. Plus resume feedback." },
  { icon: CalendarCheck, title: "Daily Question and community", text: "One problem a day to keep a streak, and a community to ask questions and share wins." },
];

const steps: { title: string; text: string }[] = [
  { title: "Create a free account", text: "Sign up with your email or continue with Google. It takes under a minute." },
  { title: "Tell us your goal", text: "Choose a role such as Software Engineer or Data Analyst, your target companies and how much time you have." },
  { title: "Follow your plan", text: "Your dashboard shows what to learn next. Read the lesson, take the quiz, then solve the matching problems." },
  { title: "Review and get ready", text: "Missed questions come back until they stick. Check company rounds, polish your resume, and keep your Daily streak going." },
];

type Faq = { q: string; a: string };
const faqGroups: { title: string; icon: LucideIcon; faqs: Faq[] }[] = [
  {
    title: "About StudyHub",
    icon: BookOpen,
    faqs: [
      {
        q: "What is StudyHub?",
        a: "StudyHub is a free placement-preparation platform for college students and early-career job seekers. Lessons, coding practice, SQL, company guides, roadmaps, an AI assistant, resume tools and a community live in one place, so you don't have to stitch together a dozen websites.",
      },
      {
        q: "Who is it for?",
        a: "Students preparing for campus placements, off-campus drives and internships, and anyone getting ready for technical interviews. Tracks cover Software Engineer, Data Scientist, Data Analyst, Cloud & DevOps, Cybersecurity and Product Manager roles.",
      },
      {
        q: "Is it really free?",
        a: "Yes. Every feature is free right now, and there are no ads. If paid features are ever added, you'll see the price before paying anything.",
      },
      {
        q: "Do I need to know how to code already?",
        a: "No. Programming fundamentals and pseudocode courses start from the basics, and practice problems run from warm-ups to interview level.",
      },
      {
        q: "Which programming languages can I use?",
        a: "Practice problems support Java, Python and C++. The Code Playground also runs C. The SQL Lab uses SQLite.",
      },
      {
        q: "Can I look around before signing up?",
        a: "Yes. The home page tours the main features, and the community feed is open to read. Lessons, practice and your personal plan need a free account so your progress can be saved.",
      },
    ],
  },
  {
    title: "Accounts & sign-in",
    icon: Users,
    faqs: [
      {
        q: "How do I create an account?",
        a: "Choose Create account, then sign up with your email and a password, or continue with Google. If you use email, we'll send a link to verify your address.",
      },
      {
        q: "I forgot my password.",
        a: "On the sign-in page, choose Forgot password and enter your email. We'll send you a link to set a new one. Links expire after a while, so request a new one if yours doesn't work.",
      },
      {
        q: "I didn't get the verification or reset email.",
        a: "Check your spam or promotions folder and make sure the address is spelled correctly. Wait a minute before asking again, because emails are rate-limited. If you signed up with Google, use Continue with Google; that account has no separate password.",
      },
      {
        q: "I can't sign in.",
        a: "Check that you're using the same method you signed up with, email or Google. Make sure cookies are allowed for StudyHub, since sign-in depends on them, and try a private window if an extension might be interfering. Still stuck? Email us from the address on your account.",
      },
    ],
  },
  {
    title: "Privacy & safety",
    icon: ShieldCheck,
    faqs: [
      {
        q: "Do you sell my data or show ads?",
        a: "No. StudyHub doesn't sell personal data, show ads or use third-party trackers. The Privacy Policy lists every service that handles your data and why.",
      },
      {
        q: "What's visible to other people?",
        a: "Only what you post in the community: posts, comments, likes, follows and study logs you share. Your email, code, notes, resume and progress stay private.",
      },
      {
        q: "Can I delete my account?",
        a: "Yes, at any time from Settings → Your data. You can download a copy of your data first.",
      },
    ],
  },
];

export function PublicHelp() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = faqGroups
    .map((g) => ({ ...g, faqs: g.faqs.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)) }))
    .filter((g) => g.faqs.length > 0);
  const total = groups.reduce((n, g) => n + g.faqs.length, 0);

  return (
    <div className="min-h-dvh text-ink">
      <header className="border-b-[2.4px] border-line">
        <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-4 px-4 md:px-8">
          <StudyHubLogo href="/" size="sm" />
          <nav aria-label="Help" className="flex items-center gap-4">
            <a href="#how-it-works" className="hidden font-mono text-[12px] uppercase tracking-wider text-mute hover:text-ink sm:inline">How it works</a>
            <a href="#faq" className="hidden font-mono text-[12px] uppercase tracking-wider text-mute hover:text-ink sm:inline">FAQ</a>
            <Link href="/login?redirect=%2Fhelp" className="font-mono text-[12px] uppercase tracking-wider text-mute hover:text-ink">Sign in</Link>
            <Link href="/signup" className={buttonClass("primary", "sm")}>Create account</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1120px] px-4 py-12 md:px-8 md:py-16">
        {/* hero */}
        <p className="eyebrow">Help Center</p>
        <h1 className="display mt-2 max-w-[18ch] text-[44px] leading-[0.95] md:text-[64px]">
          New to StudyHub? <span className="text-accent-ink">Start here.</span>
        </h1>
        <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed text-body">
          StudyHub is a free placement-preparation platform. This page explains what it does, how it works and how to get into your account. Already
          a member? <Link href="/login?redirect=%2Fhelp" className="font-semibold text-accent-ink hover:underline">Sign in</Link> for help with your
          own study workflow.
        </p>
        <label className="relative mt-8 block max-w-2xl">
          <span className="sr-only">Search help</span>
          <Search aria-hidden className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. free, forgot password, languages"
            className="field w-full pl-10"
          />
        </label>

        {!q && (
          <>
            {/* what you get */}
            <section aria-labelledby="features-title" className="mt-16">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">What&apos;s inside</p>
              <h2 id="features-title" className="display mt-2 text-[32px] md:text-[40px]">Everything for placement prep, in one place</h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {features.map((f) => (
                  <div key={f.title} className="rounded-[10px] border border-hair bg-card p-5">
                    <f.icon className="size-5 text-accent" aria-hidden />
                    <p className="mt-3 font-semibold text-ink">{f.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-body">{f.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* how it works */}
            <section id="how-it-works" aria-labelledby="how-title" className="mt-16 scroll-mt-24">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">How it works</p>
              <h2 id="how-title" className="display mt-2 text-[32px] md:text-[40px]">From sign-up to interview-ready</h2>
              <ol className="mt-6 grid gap-6 border-t-[2.4px] border-line pt-6 md:grid-cols-4">
                {steps.map((s, i) => (
                  <li key={s.title}>
                    <span className="display text-[40px] leading-none text-accent-ink">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 font-semibold text-ink">{s.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-body">{s.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {/* FAQ + contact */}
        <div id="faq" className="mt-16 grid scroll-mt-24 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-12">
            {q && (
              <p className="text-[14px] text-mute" aria-live="polite">
                {total} {total === 1 ? "answer" : "answers"} for &ldquo;{query}&rdquo;
              </p>
            )}
            {groups.length ? (
              groups.map((g) => (
                <section key={g.title}>
                  <h2 className="flex items-center gap-2.5 text-[22px] font-semibold text-ink">
                    <g.icon className="size-5 text-accent" aria-hidden /> {g.title}
                  </h2>
                  <div className="mt-3 border-t-[2.4px] border-line">
                    {g.faqs.map((f) => (
                      <details key={f.q} className="group border-b-[1.5px] border-hair" open={!!q}>
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                          {f.q}
                          <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-line transition-transform group-open:rotate-45">
                            <Plus className="size-4" aria-hidden />
                          </span>
                        </summary>
                        <p className="max-w-[65ch] pb-5 text-[16px] leading-relaxed text-body">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <p className="rounded-2xl border-[1.5px] border-dashed border-hair p-8 text-center text-body">
                No answer matches &ldquo;{query}&rdquo;. Try fewer words, or email us.
              </p>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6">
            <div className="brut rounded-2xl bg-card p-6">
              <p className="display text-[28px] leading-tight">Ready to start?</p>
              <p className="mt-2 text-[15px] leading-relaxed text-body">Create a free account and get a study plan built around your target role.</p>
              <Link href="/signup" className={`${buttonClass("primary", "sm")} mt-5`}>
                Create free account <ArrowRight className="size-4" />
              </Link>
              <p className="mt-3 text-[13px] text-mute">
                Have an account? <Link href="/login?redirect=%2Fhelp" className="font-semibold text-accent-ink hover:underline">Sign in</Link>
              </p>
            </div>
            <div className="rounded-2xl border-[1.5px] border-hair p-5">
              <Mail className="size-5 text-accent" aria-hidden />
              <p className="mt-2 font-semibold text-ink">Questions?</p>
              <p className="mt-1 text-[14px] leading-relaxed text-body">Email us and we&apos;ll usually reply within 2 working days.</p>
              <a href={`mailto:${LEGAL_CONTACT_EMAIL}?subject=StudyHub%20question`} className="mt-2 block break-all text-[14px] font-semibold text-accent-ink hover:underline">
                {LEGAL_CONTACT_EMAIL}
              </a>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t-[1.5px] border-hair">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap justify-between gap-4 px-4 py-6 font-mono text-[12px] uppercase tracking-wider text-mute md:px-8">
          <span>© {new Date().getFullYear()} StudyHub</span>
          <span className="flex gap-5">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/" className="hover:text-ink">Home</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

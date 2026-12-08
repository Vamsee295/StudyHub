"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  Code2,
  Database,
  FileText,
  Keyboard,
  LifeBuoy,
  Mail,
  Plus,
  Rocket,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/ui/Page";
import { buttonClass } from "@/components/ui/Button";
import { lastVerified } from "@/lib/data/companies";
import { LEGAL_CONTACT_EMAIL } from "@/components/legal/LegalPage";

type Faq = { q: string; a: string };
type Topic = { id: string; title: string; blurb: string; icon: LucideIcon; faqs: Faq[] };

// Answers describe what the app actually does today; update them when behaviour changes.
const topics: Topic[] = [
  {
    id: "getting-started",
    title: "Getting started",
    blurb: "Setup, your path and where to begin",
    icon: Rocket,
    faqs: [
      {
        q: "What is StudyHub?",
        a: "StudyHub is a free placement-preparation app. It brings lessons (DSA, OOP, OS, DBMS, networks, system design, aptitude and more), practice problems with a code editor, an SQL lab, company guides, roadmaps, a Daily Question, an AI study assistant, resume tools and a community into one place.",
      },
      {
        q: "Where should I start?",
        a: "Finish the short setup after signing up. StudyHub uses your target role, companies and timeline to build Your path on the dashboard. Open the next item there, or try the Daily Question for a quick win.",
      },
      {
        q: "Can I change my target role or companies?",
        a: "Yes. Edit them any time under Profile: About you for your role, Targets for companies. You can also redo the setup from the About you page. Your path and recommendations update straight away.",
      },
      {
        q: "Is StudyHub free?",
        a: "Yes, everything is free right now. If paid features are ever added, you'll see the price before paying anything, as our Terms of Service explain.",
      },
    ],
  },
  {
    id: "account",
    title: "Account & sign-in",
    blurb: "Passwords, Google sign-in, sessions",
    icon: UserRound,
    faqs: [
      {
        q: "How do I reset my password?",
        a: "On the sign-in page, choose Forgot password and we'll email you a reset link. If you're already signed in, go to Settings → Password. Links expire after a while, so request a new one if yours doesn't work.",
      },
      {
        q: "I didn't get the verification or reset email.",
        a: "Check your spam or promotions folder and make sure you typed the right address. Wait a minute before asking again, because emails are rate-limited. If you signed up with Google, sign in with Google instead; that account has no separate password.",
      },
      {
        q: "How do I sign out of other devices?",
        a: "Go to Settings → Account → Sign out of all devices. Every session ends, including the one you're using, so you'll need to sign in again.",
      },
      {
        q: "How do I delete my account?",
        a: "Go to Settings → Your data → Delete account. This permanently removes your profile, progress, submissions and posts and can't be undone. Download your data first if you want a copy.",
      },
    ],
  },
  {
    id: "learning",
    title: "Learning & progress",
    blurb: "Lessons, review queue, streaks, sync",
    icon: BookOpen,
    faqs: [
      {
        q: "Where is my progress saved?",
        a: "When you're signed in, lesson progress and study data sync to your account, so they follow you to other devices. Theme, editor settings and code drafts stay in the browser where you made them.",
      },
      {
        q: "Why do some lessons list prerequisites?",
        a: "Lessons that build on earlier ones show a \"Before this lesson\" list so you can fill gaps first. Nothing is locked; you can open any lesson.",
      },
      {
        q: "How does the review queue work?",
        a: "Questions you miss in quizzes, mock tests or the Daily Question are due straight away. Each correct answer pushes a question further out: 1, 3, 7, 14, then 30 days. A miss starts it over.",
      },
      {
        q: "How do I save a lesson for later?",
        a: "Use the bookmark on any lesson. Saved lessons appear under Saved in the sidebar, together with your notes.",
      },
      {
        q: "My progress looks different on two devices.",
        a: "Progress syncs when you're online and signed in to the same account. Open StudyHub on the device that's behind and give it a few seconds. Settings → Your data shows whether everything is synced.",
      },
    ],
  },
  {
    id: "practice",
    title: "Practice & code",
    blurb: "Problems, tests, drafts, playground",
    icon: Code2,
    faqs: [
      {
        q: "What's the difference between Run and Submit?",
        a: "Run checks your code against the example tests shown in the problem (Ctrl/⌘ + Enter). Submit runs it against all tests, including hidden ones, and records the attempt (Ctrl/⌘ + Shift + Enter). A problem is marked solved only when a submission passes every test.",
      },
      {
        q: "What is the Custom input tab?",
        a: "It runs your code on any input you type, so you can try edge cases. It isn't graded and doesn't count as an attempt.",
      },
      {
        q: "Is my code saved if I close the tab?",
        a: "Yes. Your draft is saved in this browser for each problem and each language, so switching between Java, Python and C++ keeps all three. Reset restores the starter code for the current language.",
      },
      {
        q: "How do hints work?",
        a: "Each problem has hints that go from a gentle nudge to the key idea. Open them one at a time from the Hints chip. The Explanation under each example shows why the output is what it is.",
      },
      {
        q: "Where do the practice problems come from?",
        a: "They're classic interview problems with tests, hints and explanations. Some warm-up problems are adapted from Exercism under the MIT License and credit it on the page. Company tags mean the company is reported to ask that topic, not that it asked this exact question.",
      },
      {
        q: "How do I use the Code Playground?",
        a: "Open Code in the sidebar, pick a language, and write in main or add files and folders in the explorer. Run Code executes it; use Stdin to feed input. Projects are saved in your browser.",
      },
      {
        q: "My code works on my machine but fails here.",
        a: "Check that you return or print the output in the exact expected format, read input as the problem describes, and stay within the time limit. Code runs in a sandbox with no network or file access beyond its own folder.",
      },
    ],
  },
  {
    id: "sql",
    title: "SQL Lab",
    blurb: "Queries, tables, resetting",
    icon: Database,
    faqs: [
      {
        q: "What database does the SQL Lab use?",
        a: "It runs SQLite entirely in your browser, so your queries never leave your device. Most standard SQL works. A few database-specific features, such as some PostgreSQL functions, behave differently.",
      },
      {
        q: "I broke the sample tables. How do I get them back?",
        a: "Click Reset DB in the top bar. It restores the original tables and removes any you created. Your .sql files aren't touched.",
      },
      {
        q: "Can I export my results?",
        a: "Yes. After a query runs, use Copy to paste into a spreadsheet or Export CSV to download a file. History shows the queries you ran this session; click one to insert it into the editor.",
      },
    ],
  },
  {
    id: "daily",
    title: "Daily Question",
    blurb: "Streaks, timing, sharing",
    icon: FileText,
    faqs: [
      {
        q: "When does the Daily Question change?",
        a: "A new question appears at midnight in your local time. The countdown in the top bar shows how long is left.",
      },
      {
        q: "Does the Daily Question count for my streak?",
        a: "Yes. Solve it with Submit before midnight to keep your Daily streak going. Run alone doesn't count, because it only checks the example tests.",
      },
      {
        q: "What does Share do?",
        a: "It creates an image of today's question and your result in your browser. You can then share it or save it. Nothing is posted anywhere automatically.",
      },
    ],
  },
  {
    id: "community",
    title: "Community",
    blurb: "Posts, study logs, reporting",
    icon: Users,
    faqs: [
      {
        q: "Who can see what I post?",
        a: "Community posts, comments, likes, follows and shared study logs are visible to other learners, and the feed can be read without signing in. Your email, code, notes and resume are never shown. Treat posts as public.",
      },
      {
        q: "How do I report a post?",
        a: "Use Report in the post's menu and say briefly what's wrong. An admin reviews every report and removes content that breaks the community guidelines in our Terms of Service.",
      },
      {
        q: "Can I delete something I posted?",
        a: "Yes. Open the menu on your post and choose Delete. The post, its replies and its votes are removed for everyone straight away.",
      },
    ],
  },
  {
    id: "ai",
    title: "AI assistant & resume",
    blurb: "Ask StudyHub, explanations, resume tools",
    icon: Bot,
    faqs: [
      {
        q: "What can Ask StudyHub do?",
        a: "It answers questions about the lesson or problem you're on, explains errors and gives hints without handing over the full solution. Change its teaching style in Settings → AI Assistant.",
      },
      {
        q: "Can I trust the AI's answers?",
        a: "Treat them as a helpful study partner, not an authority. AI can be wrong or out of date, so check important facts against the lesson or official docs.",
      },
      {
        q: "What happens to my resume?",
        a: "The resume tools extract the text from your file to analyse it for your target role and company. The analysis is saved to your account so you can come back to it. See the Privacy Policy for details, and delete it any time.",
      },
      {
        q: "The assistant says it's unavailable.",
        a: "The AI service may be busy or briefly down, or you may have hit the request limit. Wait a minute and try again.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy & data",
    blurb: "Export, delete, what's stored",
    icon: ShieldCheck,
    faqs: [
      {
        q: "How do I download my data?",
        a: "Go to Settings → Your data → Download your data. You get a JSON file with your profile and progress, which you can also use to restore from a backup.",
      },
      {
        q: "Do you sell my data or show ads?",
        a: "No. StudyHub doesn't sell personal data, show ads or use third-party trackers. The Privacy Policy lists every service that handles your data and why.",
      },
      {
        q: "How do I clear StudyHub from a shared computer?",
        a: "Go to Settings → Your data → Sign out and clear this device. It removes StudyHub's local data from that browser; your account stays.",
      },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    blurb: "Loading issues, stuck pages, errors",
    icon: Wrench,
    faqs: [
      {
        q: "A page is blank or stuck loading.",
        a: "Reload the page first. If that doesn't help, try a private window or turn off browser extensions such as ad blockers, which can block the code editor. StudyHub works best in a recent version of Chrome, Edge, Firefox or Safari.",
      },
      {
        q: "Run or Submit shows an execution service error.",
        a: "The code runner couldn't be reached or timed out. Check your connection and try again in a minute. If it keeps happening, email us with the problem name and the time.",
      },
      {
        q: "How current is the company information?",
        a: `Rounds and topics are compiled from public sources such as company prep pages and candidate reports, and reviewed periodically. Last checked: ${lastVerified}. Formats change by year and role, so check the official listing too.`,
      },
    ],
  },
];

// The study loop, in order, each step pointing at the page where it happens.
const workflow: { step: string; what: string; links: [string, string][] }[] = [
  { step: "Set your target", what: "Pick your role, companies and timeline so StudyHub can plan for you.", links: [["/profile", "Profile"], ["/profile/target-companies", "Targets"]] },
  { step: "Follow your path", what: "Your dashboard shows the next lesson or problem in your plan.", links: [["/dashboard", "Dashboard"], ["/roadmaps", "Roadmaps"]] },
  { step: "Learn the concept", what: "Read the lesson, then take its quiz. Bookmark anything to revisit.", links: [["/learn", "Learn"], ["/learn/saved", "Saved"]] },
  { step: "Practise it", what: "Solve problems with hints, then try SQL and the playground.", links: [["/practice/problems", "Problems"], ["/practice/sql", "SQL"], ["/practice/code", "Code"]] },
  { step: "Review what you missed", what: "Missed questions come back on a schedule until they stick.", links: [["/profile/progress", "Due for review"], ["/practice/submissions", "Submissions"]] },
  { step: "Prepare for the company", what: "Check rounds and topics, polish your resume and rehearse interviews.", links: [["/companies", "Companies"], ["/tools/resume-analyzer", "Resume"], ["/tools/interview-simulator", "Interview"]] },
  { step: "Keep the habit", what: "Solve the Daily Question and share progress with other learners.", links: [["/learn/daily", "Daily"], ["/community", "Community"]] },
];

const shortcuts: [string, string][] = [
  ["Ctrl / ⌘ + K", "Search lessons and notes"],
  ["Ctrl / ⌘ + B", "Collapse or expand the sidebar"],
  ["Esc", "Close a dialog or menu"],
  ["Ctrl / ⌘ + Enter", "Run code, or run a query in the SQL Lab"],
  ["Ctrl / ⌘ + Shift + Enter", "Submit against all tests"],
  ["Ctrl / ⌘ + F", "Find in the editor, or search companies"],
];

export function MemberHelp() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = topics
    .map((t) => ({ ...t, faqs: t.faqs.filter((f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)) }))
    .filter((t) => t.faqs.length > 0);
  const total = filtered.reduce((n, t) => n + t.faqs.length, 0);

  return (
    <div className="w-full min-w-0">
      <PageHeader eyebrow="Help Center" title="How can we" hl="help?" />

      <label className="relative mb-8 block max-w-2xl">
        <span className="sr-only">Search help articles</span>
        <Search aria-hidden className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for answers, e.g. reset password, hidden tests, export"
          className="field w-full pl-10"
        />
      </label>

      {!q && (
        <section aria-labelledby="workflow-title" className="mb-12">
          <h2 id="workflow-title" className="text-[22px] font-semibold text-ink">Your workflow</h2>
          <p className="mt-1 text-[15px] text-body">The loop most learners follow. Jump straight to any step.</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {workflow.map((w, i) => (
              <li key={w.step} className="rounded-[10px] border border-hair bg-card p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-ink">Step {i + 1}</p>
                <p className="mt-1 font-semibold text-ink">{w.step}</p>
                <p className="mt-1 text-[13px] leading-snug text-body">{w.what}</p>
                <p className="mt-3 flex flex-wrap gap-1.5">
                  {w.links.map(([href, label]) => (
                    <Link key={href} href={href} className="rounded-[6px] border border-hair bg-paper-2/60 px-2 py-0.5 text-[12px] font-medium text-ink hover:border-ink/30">
                      {label} →
                    </Link>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {!q && (
        <nav aria-label="Help topics" className="mb-12 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {topics.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className="group rounded-[10px] border border-hair bg-card p-4 transition-colors hover:border-ink/30"
            >
              <t.icon className="size-5 text-accent" aria-hidden />
              <p className="mt-3 font-semibold text-ink group-hover:text-accent-ink">{t.title}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-mute">{t.blurb}</p>
            </a>
          ))}
        </nav>
      )}

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-12">
          {q && (
            <p className="text-[14px] text-mute" aria-live="polite">
              {total} {total === 1 ? "answer" : "answers"} for &ldquo;{query}&rdquo;
            </p>
          )}

          {filtered.length ? (
            filtered.map((t) => (
              <section key={t.id} id={t.id} className="scroll-mt-24">
                <h2 className="flex items-center gap-2.5 text-[22px] font-semibold text-ink">
                  <t.icon className="size-5 text-accent" aria-hidden /> {t.title}
                </h2>
                <div className="mt-3 border-t-[2.4px] border-line">
                  {t.faqs.map((f) => (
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
              No answer matches &ldquo;{query}&rdquo;. Try fewer words, or email us below.
            </p>
          )}

          {!q && (
            <section id="shortcuts" className="scroll-mt-24">
              <h2 className="flex items-center gap-2.5 text-[22px] font-semibold text-ink">
                <Keyboard className="size-5 text-accent" aria-hidden /> Keyboard shortcuts
              </h2>
              <dl className="mt-3 border-t-[2.4px] border-line">
                {shortcuts.map(([keys, what]) => (
                  <div key={keys} className="flex items-center justify-between gap-4 border-b-[1.5px] border-hair py-3">
                    <dt className="text-[15px] text-body">{what}</dt>
                    <dd>
                      <kbd className="rounded-md border border-hair bg-paper-2 px-2 py-0.5 font-mono text-[12px] text-ink">{keys}</kbd>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[13px] text-mute">
                The full list is in <Link href="/settings?tab=shortcuts" className="font-semibold text-accent-ink hover:underline">Settings → Shortcuts</Link>.
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className="brut rounded-2xl bg-card p-6">
            <Mail className="size-6 text-accent" aria-hidden />
            <h2 className="display mt-3 text-[28px]">Still need help?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-body">
              Email us about bugs, feature ideas, or your account and data. We usually reply within 2 working days.
            </p>
            <p className="mt-3 text-[13px] font-semibold text-ink">To help us help you faster, include:</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13px] text-body">
              <li>the page or problem you were on</li>
              <li>what you did, what you expected and what happened</li>
              <li>your browser and device</li>
              <li>a screenshot, if you can</li>
            </ul>
            <a href={`mailto:${LEGAL_CONTACT_EMAIL}?subject=StudyHub%20support`} className={`${buttonClass("primary", "sm")} mt-5`}>
              Email support
            </a>
            <p className="mt-3 break-all font-mono text-[12px] text-mute">{LEGAL_CONTACT_EMAIL}</p>
          </div>

          <div className="rounded-2xl border-[1.5px] border-hair p-5">
            <LifeBuoy className="size-5 text-accent" aria-hidden />
            <p className="mt-2 font-semibold text-ink">Policies</p>
            <ul className="mt-2 space-y-1.5 text-[14px]">
              <li>
                <Link href="/privacy" className="text-accent-ink hover:underline">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms" className="text-accent-ink hover:underline">Terms of Service</Link>
              </li>
              <li>
                <Link href="/terms#community" className="text-accent-ink hover:underline">Community guidelines</Link>
              </li>
              <li>
                <Link href="/settings?tab=data" className="text-accent-ink hover:underline">Download or delete your data</Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { StudyHubLogo } from "@/components/ui/StudyHubLogo";

// Who to write to about privacy or these terms. Empty = point people at the Help page instead.
export const LEGAL_CONTACT_EMAIL = "kvamsee692@gmail.com";
export const LEGAL_UPDATED = "8 December 2026";
export const LEGAL_EFFECTIVE = "8 December 2026";

export function ContactLine() {
  return LEGAL_CONTACT_EMAIL ? (
    <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>
  ) : (
    <>
      the <Link href="/help">Help page</Link>
    </>
  );
}

/** A numbered section; its id is what the contents list links to. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** Public, readable shell for the Privacy Policy and Terms (no sign-in needed). */
export function LegalPage({
  title,
  intro,
  summary,
  toc,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** short "at a glance" points shown above the full text */
  summary?: ReactNode[];
  /** [id, title] for each Section, in order */
  toc?: [string, string][];
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh text-ink">
      <header className="border-b-[2.4px] border-line">
        <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between px-4 md:px-8">
          <StudyHubLogo href="/" size="sm" />
          <nav aria-label="Legal" className="flex gap-5 font-mono text-[12px] uppercase tracking-wider text-mute">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/help" className="hover:text-ink">Help</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1120px] px-4 py-12 md:px-8 md:py-16">
        <p className="eyebrow">Legal</p>
        <h1 className="display mt-2 text-[44px] leading-none md:text-[64px]">{title}</h1>
        <p className="mt-3 font-mono text-[12px] uppercase tracking-wider text-mute">
          Last updated {LEGAL_UPDATED} · Effective {LEGAL_EFFECTIVE}
        </p>
        <div className="mt-6 max-w-[68ch] text-[17px] leading-relaxed text-body">{intro}</div>

        {summary && summary.length > 0 && (
          <div className="mt-8 max-w-[68ch] rounded-[10px] border border-hair bg-card p-5 md:p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">At a glance</p>
            <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-body">
              {summary.map((s, i) => (
                <li key={i} className="flex gap-2.5">
                  <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          {toc && toc.length > 0 && (
            <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">On this page</p>
              <ol className="mt-3 space-y-1.5 border-l border-hair text-[14px]">
                {toc.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="-ml-px block border-l border-transparent py-0.5 pl-3 text-body hover:border-accent hover:text-ink">
                      {label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="max-w-[68ch] border-t-[2.4px] border-line text-[16px] leading-relaxed text-body [&_a]:font-semibold [&_a]:text-accent-ink [&_a:hover]:underline [&_h2]:mt-10 [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:text-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_strong]:text-ink [&_table]:mt-4 [&_table]:w-full [&_table]:text-[14px] [&_td]:border-t [&_td]:border-hair [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </main>

      <footer className="border-t-[1.5px] border-hair">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap justify-between gap-4 px-4 py-6 font-mono text-[12px] uppercase tracking-wider text-mute md:px-8">
          <span>© {new Date().getFullYear()} StudyHub</span>
          <span className="flex gap-5">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/help" className="hover:text-ink">Help</Link>
            <Link href="/" className="hover:text-ink">Back to StudyHub</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

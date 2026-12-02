# Companies page: making it real

Goal: every company shows how it hires, what to study for each kind of round, and what is open right now, from data
that can be traced to a source and refreshed. Nothing invented, nothing static pretending to be live.

## What is real data, and what is not

| Thing | Source | Refresh | Honest limit |
|---|---|---|---|
| Coding questions, difficulty, recency, topic share | github.com/liquidslr/leetcode-company-wise-problems (LeetCode company tags) | `python scripts/import-company-data.py` (rerun weekly) | Candidate-reported, not official; frequency is relative |
| Company facts | Wikidata / Wikipedia | same script | Employee counts can be a year old |
| Open roles | Public job APIs read by our server: Greenhouse, Lever, Ashby, SmartRecruiters, Workday, amazon.jobs | every 15 minutes (server cache) | Only companies with a public API; others link to their careers page |
| Hiring pattern (rounds, aptitude, verbal, communication, eligibility) | Candidate reports and prep guides, each cited | by hand, `lib/data/hiringPatterns.ts`, dated | Company pages are thin; sources often disagree and the entry says so |
| Campus CTC, deadlines, drive status | No reliable public feed | not shown | Needs a licensed source or student submissions (phase 3) |

Rule: where sources disagree the entry says "sources differ" and links them; a number is shown only if a source gave it.

## Audit items and where they stand

Done in this change:
- Tech-roles filter let HR, finance and design through. New `lib/data/roles.ts` classifies by title and department; `scripts/check-roles.ts` locks in the audit's three false positives.
- Question count mismatch (Microsoft 1,371 vs 360). The totals were all reported questions while the file kept the top 300 plus recent ones. Difficulty and topic stats are now computed from all questions and the page says how many are listed.
- Company and tab reset on reload: the open company is written to `?company=`.
- No target control: star on every directory card and a Target button in the workspace, saved to the profile.
- No sort: sort by most questions, most active in 90 days, hardest, name.
- Directory cards were `div`s: now buttons with a visible focus ring.
- Mobile filter pills clipped: they wrap.
- Logos: a local copy per company in `public/logos`, no Wikimedia redirect at page load.
- Live roles beyond two companies: Amazon, Nvidia, Adobe, PayPal, ServiceNow and Swiggy added (verified against the live APIs), read server-side because Workday and others block browsers.

Not done here (and why):
- Hydration over 10s, aborted prefetches, floating-button overlap, sidebar clipping: layout and bundle work that needs measuring in the browser, listed for the next pass.
- Mermaid direction vs caption: the source is `flowchart LR` with a left-to-right caption; could not reproduce, left alone.

## Phases

1. **Data and honesty (this change).** Pipeline fixes, live roles via the server route, researched patterns for 16 companies, study guide computed from real topic data.
2. **Coverage.** Patterns for the rest of the 49 (start with Oracle, Salesforce, Atlassian, Walmart, Paytm, Meesho, Razorpay, PhonePe, Swiggy), more job adapters (Salesforce, Walmart and Qualcomm returned HTTP 429 when probed; retry with backoff), a weekly GitHub Action that reruns the import and opens a pull request.
3. **Community data.** A "share your interview" form (company, role, rounds, questions, CTC) with light moderation, stored per user. This is the only honest source for CTC and drive dates.
4. **Per-user progress.** Readiness per target company (solved in its top topics over total), synced through the profile instead of local storage.
5. **SaaS layer** (from the audit; each needs its own decision): server-side persistence everywhere, plans and gated data with a payment provider, email alerts for new roles at target companies, rate limits on the AI endpoints, analytics and error monitoring, a college cohort model.

## Verification

`npx tsx scripts/check-roles.ts`, `npx tsc --noEmit -p .`, `npm run lint`, and the page in a browser with the dev server and backend running.

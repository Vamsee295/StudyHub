# Tools page: from static to real

Aim: every tool uses data that is real, sourced or the learner's own, and remembers what they did.

## Audit claims, checked against the code

| Claim | Result |
|---|---|
| Drill review count stays stale after a session | True. The count was re-read only when the deck changed; it now re-reads after answers are recorded |
| Visualizer guide promises custom arrays, none exist | True. Added a numbers box and a size menu; transport buttons got labels |
| Mock Interview and Timer lose state on reload | True. In-progress state now survives a reload (sessionStorage) and finished sessions are kept and synced |
| Dangling questions ("this", "the loop") | True for two questions; they are kept out of the Drill and Mock Interview (they stay in their lessons). `lib/tools/questionQuality.ts` |
| No search on /tools | True. Search box added |
| Counts "8 courses" and "13 courses" | True. Counts are now read from the question banks (285 interview questions in 9 subjects; 2,389 drill questions in 14 courses) |
| STAR subtitle says "saved in this browser" | True. Fixed |
| "visualiser" vs "Visualizer" | True in four places. Fixed |
| Nested `<main>` in Resume Analyzer | True (`ResumeAnalyzerPage`). Now a section |
| SQL page has no `<h1>` | False. It has a screen-reader-only `<h1>` |
| Duplicate POST /api/resume/analyses, hydration over 10s, aborted requests | Not reproduced here; needs the network panel with the backend running |
| Floating button overlap, sidebar clipping | Layout items shared with the Companies audit; not changed here |
| Billing, quotas, rate limits, B2B cohorts | SaaS decisions, not built; listed below |

## What is now real

- **Question Drill** draws on the 564 rebuilt DSA questions (each answer recomputed or run on Java/Python) with code shown, on top of the lesson check questions. Tagged "verified".
- **Company Prep Sheet** covers all 49 companies: real reported questions and topic mix, researched hiring pattern with sources, live openings, and progress on the lessons it names.
- **Aptitude Pacing Timer** has presets from real test formats (only numbers a source stated, each linked), keeps a history, and shows whether pace improved.
- **Mock Interview** keeps finished sessions and shows the subjects missed most often.
- **/tools** counts come from the banks; search across tools, labs and external links.

## Next

1. Readiness calculator to include timer pace and interview ratings.
2. Tool history in the database (`tool_sessions`) once a backend table exists; today it syncs through the existing account sync.
3. Resume Analyzer against a pasted job description (needs the backend pipeline).
4. SaaS layer: per-user quotas on the AI and resume routes, rate limiting, plans, billing, telemetry. Each needs its own decision.

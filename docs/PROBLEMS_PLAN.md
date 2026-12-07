# Problem set: plan for all 625 problems

The Daily Question is drawn from the same 625 problems (`lib/learn/dailyCode.ts`, fixed seed), so everything here
reaches the Daily page too. Rule kept throughout: problem content, user drafts, submissions and grading stay in
separate places, so content work never touches execution or saved code.

## Where content lives

| Problems | Count | Statement, tests | Teaching notes (explanations, edge cases, hints) | Check |
|---|---|---|---|---|
| Core (`c-*`) | 571 | `scripts/core_problems/NN_topic.py` -> `build-core-problems.py` -> `core.json` | `scripts/core_problems/notes.py` | `python frontend/scripts/check-core-notes.py` (against the reference solutions) |
| Warm-ups (`ex-*`) | 42 shown (75 imported) | `import-exercism.py` -> `ladder.json` | `lib/problems/extraNotes.ts` | `npx tsx scripts/check-problem-notes.ts` |
| Hand-written | 12 | `problemRegistry.ts` | `lib/problems/extraNotes.ts` | same |

Hidden tests live only in `backend/data/*_hidden_tests.json` and `backend/app/services/problem_registry.py`. A rebuild
must leave those files byte-identical.

## Status (7 Dec 2026)

| Item | Coverage | How |
|---|---|---|
| Constraints | 625 / 625 | hand-written where they existed (91 core + 12 hand-written); the rest read off all graded tests, labelled on the page (`derived_constraints.py`) |
| Progressive hints | 625 / 625 | pattern nudge, then the problem's own hint (`lib/problems/learning.ts`); `hints` in the notes overrides |
| Related problems | 625 / 625 | same pattern topic, ranked by shared topics and difficulty (`learning.ts`) |
| Custom input | 625 / 625 | console tab, public Run endpoint, never graded or counted (`CustomInputPanel.tsx`) |
| Language drafts | all | per problem and language in one draft (`ProblemWorkspace.tsx`) |
| Example explanations + edge cases | 625 / 625 | written by hand for every problem (13 batches, in daily-question order) |
| Clearer descriptions | 8 rewritten; 69 core descriptions still under 80 characters | `desc` in `notes.py` |

## Keeping it complete

Every problem now has example explanations and edge cases. When a problem is added or its examples change, add its
notes in the same change (`notes.py` for core, `extraNotes.ts` otherwise) and run both checks. Still open: 69 short
core descriptions, and 3-step hints for Hard problems (`hints` in the notes).

## Not started (later phases, in order)

- Editorial tab (brute force, better, optimal, with code in Java/Python/C++) revealed on request
- Editor settings (font size, word wrap, minimap), fullscreen, resizable panels
- Bookmarks / revision list, per-problem history (first accepted, language, attempts)
- Discussion, leaderboards, topic analytics

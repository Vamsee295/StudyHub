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
| Example explanations + edge cases | 60 / 625 | written by hand: every daily question from 7 Dec 2026 to 4 Feb 2027 |
| Clearer descriptions | 8 rewritten; 69 core descriptions still under 80 characters | `desc` in `notes.py` |

## Next batches (content)

Explanations need writing per problem, so they go in batches of about 30, checked before each commit:

1. **Daily order first** (what students see next): 5 Feb 2027 onward, 30 at a time. List the dates with the
   snippet in `scripts/` history (dailyProblem over a date range).
2. **Then by topic** for the remaining core problems, easiest topics first (Basics, Arrays, Strings, ...), so a
   learner working through a topic finds every problem explained.
3. **Short descriptions**: fold the 69 into the batches above as their problems come up.
4. **3-step hints** (observation, pattern, key trick) for Hard problems first, via `hints` in the notes.

Per batch: write the notes, run both checks, rebuild with `build-core-problems.py`, confirm the hidden-test files
are unchanged, look at one problem in the browser, commit.

## Not started (later phases, in order)

- Editorial tab (brute force, better, optimal, with code in Java/Python/C++) revealed on request
- Editor settings (font size, word wrap, minimap), fullscreen, resizable panels
- Bookmarks / revision list, per-problem history (first accepted, language, attempts)
- Discussion, leaderboards, topic analytics

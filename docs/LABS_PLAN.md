# Labs: is the material enough, and what changed

## Is each lab enough to learn the topic?

The five original labs (Big-O, CPU scheduling, page replacement, subnetting, capacity estimation) already teach well: a beginner theory
page with an analogy, key terms, a worked example whose numbers are computed by the same engine the lab uses, three check questions, and
a visualizer. Their engines match textbook answers (`npx tsx scripts/check-labs.ts`, 37 checks).

What was missing:
1. **Active recall.** Three reveal-the-answer questions is not practice. Now every lab has a practice section that makes a new
   problem each time (random processes, reference strings, CIDR blocks, matrices, schedules), answered by the lab's own engine, with a
   worked explanation after each answer.
2. **Memory of progress.** Nothing recorded what a learner had done. Now the lab opened, check answers revealed and practice score are
   saved (synced with the account) and shown on each lab card.
3. **Topics.** The labs covered 3 courses. Four more were added where a simulator genuinely helps and exams ask for the same
   procedure by hand: Keys and Normal Forms and Serializability Checker (DBMS), Banker's Algorithm and Disk Scheduling (OS).
4. Still thin: VLSM is only mentioned in the subnet lab; it has no worked example of splitting by host requirements.

## New labs (all engines verified against textbook examples)

| Lab | Teaches | Checked against |
|---|---|---|
| Keys and Normal Forms | closure, candidate keys, 2NF/3NF/BCNF with the reason for each violation | standard chain, AB→C/C→B, partial dependency |
| Serializability Checker | conflicts, precedence graph, cycle, serial order | the classic serial and lost-update schedules |
| Banker's Algorithm | Need matrix, safe sequence step by step, request test | Silberschatz example (safe sequence P1,P3,P4,P0,P2; P1 granted; later P4 waits, P0 refused) |
| Disk Scheduling | FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK, both directions | Silberschatz example: 640, 236, 236, 382, 208, 322 |

## Audit claims, checked

| Claim | Result |
|---|---|
| "1 hits", "1 subnets of 1 usable hosts" | True. Fixed with shared plural and number helpers |
| Mixed Indian and Western number grouping | True (Big-O theory table). Fixed, one format everywhere |
| Silent failure on invalid CIDR | Partly true: a red hint appeared but was not announced. It now has `role="alert"` |
| Missing `aria-expanded` on reveal buttons | The reveals are native `<details>`, which expose their state to assistive tech; no change needed |
| Q1 stuck on Big-O | Not reproducible; all three open and close |
| Broken lesson link / 404 API calls | Every lab's lesson link resolves in the course data. The background 404s come from the backend lacking those topics while the static content is used; not changed here |
| Sidebar stuck narrow after resizing | The sidebar already follows a media query; not reproduced |
| Tables overflow on mobile | They already scroll inside their own container |
| "Diagram" pointer cursor on /labs | There is no diagram on that page |
| Floating button overlap, slow hydration | Shared layout items, not measured here |

## Next

- A VLSM worked example and challenge in the subnet lab.
- Scenario permalinks (lab inputs in the URL) so a learner can share an exact case.
- Lab results into the Placement Readiness score.
- More labs worth building: B+ tree insertion, TCP congestion window, CRC, hash table collisions, process synchronisation (producer-consumer).

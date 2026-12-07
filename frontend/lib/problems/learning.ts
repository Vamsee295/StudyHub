// Learning aids built from each problem's own data, so every problem in the set gets them:
// step-by-step hints and genuinely related problems. Kept apart from execution, drafts and submissions.
import { categoryOf, problems, type ProblemDefinition } from "./problemRegistry";

/** Hints in the order to reveal them. Written ones (core_problems/notes.py) win; otherwise a nudge towards the
 *  topics to think about, then the problem's own hint. */
export function hintSteps(p: ProblemDefinition): string[] {
  if (p.hints?.length) return p.hints;
  const cat = categoryOf(p);
  // generic topics ("Arrays", "Math") say nothing about how to solve it, so only name the specific ones
  const topics = (p.topics ?? []).filter((t) => t.toLowerCase() !== String(cat).toLowerCase() && !GENERIC.has(t));
  const nudge = topics.length
    ? `This is a ${cat} problem. Ask yourself how ${topics.slice(0, 3).join(", ")} could help with the input you're given.`
    : `This is a ${cat} problem. Before coding, work one example by hand and notice what you repeat.`;
  return p.hint ? [nudge, p.hint] : [nudge];
}

const GENERIC = new Set(["Arrays", "Strings", "Math", "Basics", "Loops", "Conditionals"]);
const DIFF = { Easy: 0, Medium: 1, Hard: 2 } as const;

/** Up to `n` problems that share this one's pattern topic, ranked by how many topics they share and how close the
 *  difficulty is. Nothing from another topic is suggested, so every link is a real "practise the same idea". */
export function relatedProblems(p: ProblemDefinition, n = 4): ProblemDefinition[] {
  const cat = categoryOf(p);
  const mine = new Set(p.topics ?? []);
  return Object.values(problems)
    .filter((q) => q.id !== p.id && categoryOf(q) === cat)
    .map((q) => ({
      q,
      score: (q.topics ?? []).filter((t) => mine.has(t)).length * 2 - Math.abs(DIFF[q.difficulty] - DIFF[p.difficulty]),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.q);
}

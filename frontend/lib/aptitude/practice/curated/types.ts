// Curated questions: written one at a time, each with a learning objective, worked solution and (where it can be
// computed) an independent proof. Unlike generated sets, nothing here is the same question with new numbers.
import { rng, type Level, type PracticeQ, type QuestionType } from "../core";

export interface CuratedQ {
  level: Level;
  type: QuestionType;
  subtopic: string;
  /** What the student can do after answering: "Decide whether an output order is possible for a stack". */
  objective: string;
  q: string;
  code?: string;
  correct: string;
  wrong: [string, string, string];
  /** The worked solution: the steps, not just the answer. Name the mistake the best distractor represents. */
  explanation: string;
  /** Provenance. "Original" unless the pattern comes from a named public syllabus or paper. */
  source?: string;
  /** Recomputes the answer by a different route than the one used to write it; run by scripts/verify-curated.ts. Never shipped. */
  proof?: () => boolean;
  /**
   * For code questions: a complete runnable program that contains the displayed code, and what it prints.
   * scripts/verify-curated.ts runs it with the real compiler or interpreter and compares, so a code answer is
   * checked by the language itself rather than by the person who wrote it.
   */
  run?: { lang: "java" | "python"; program: string; expect: string };
}

/** Build a lesson's set from authored questions: Easy → Hard, options shuffled so the answer position is balanced. */
export function curatedSet(key: string, items: CuratedQ[]): PracticeQ[] {
  const r = rng(key);
  const order: Level[] = ["Easy", "Medium", "Hard"];
  const sorted = [...items].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
  // balanced answer positions, in an order nobody can guess
  const slots = r.shuffle(Array.from({ length: sorted.length }, (_, i) => i % 4));
  return sorted.map((it, i) => {
    const wrongs = r.shuffle([...it.wrong]);
    const options = [...wrongs.slice(0, slots[i]), it.correct, ...wrongs.slice(slots[i])];
    return {
      id: `${key}#${i}`,
      level: it.level,
      q: it.q,
      code: it.code,
      options,
      answer: slots[i],
      explanation: it.explanation,
      type: it.type,
      subtopic: it.subtopic,
      objective: it.objective,
      source: it.source ?? "Original",
    };
  });
}

const LEVELS = { E: "Easy", M: "Medium", H: "Hard" } as const;
export const java = (body: string) => `import java.util.*;\npublic class Main {\n${body}\n}`;
export const SRC_GATE = "Original; pattern from the GATE CSE data-structures syllabus";
/** Compact constructor for a curated question (see CuratedQ for the fields). */
export const Q = (
  level: keyof typeof LEVELS,
  type: CuratedQ["type"],
  subtopic: string,
  objective: string,
  q: string,
  correct: string,
  wrong: [string, string, string],
  explanation: string,
  extra: Partial<CuratedQ> = {},
): CuratedQ => ({ level: LEVELS[level], type, subtopic, objective, q, correct, wrong, explanation, ...extra });

// The question bank plus the rebuilt, machine-checked question sets (practice/curated). Kept apart from study.ts so
// pages that only need counts or review helpers (the landing page, roadmaps) do not download every curated question.
import { getCourseBySlug } from "@/lib/data/courses/index";
import { CURATED } from "@/lib/aptitude/practice/curated";
import { curatedSet } from "@/lib/aptitude/practice/curated/types";
import { questionBank, type BankQuestion } from "@/lib/learn/study";

export function fullQuestionBank(subjectSlug: string): BankQuestion[] {
  const out = questionBank(subjectSlug);
  const course = getCourseBySlug(subjectSlug);
  if (!course) return out;
  for (const m of course.modules) {
    for (const l of m.lessons) {
      const key = `${subjectSlug}/${l.slug}`;
      const curated = CURATED[key];
      if (!curated) continue;
      curatedSet(key, curated).forEach((p, i) =>
        out.push({
          id: `${l.slug}#c${i}`, moduleSlug: m.slug, moduleTitle: m.title, lessonSlug: l.slug, lessonTitle: l.title,
          question: p.q, options: p.options, answer: p.answer, explanation: p.explanation, code: p.code, verified: true, level: p.level,
        }),
      );
    }
  }
  return out;
}

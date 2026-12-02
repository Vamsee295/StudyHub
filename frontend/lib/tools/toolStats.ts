// Counts shown on the Tools page, read from the question banks themselves so they cannot drift from the tools.
import { ALL_COURSES } from "@/lib/data/courses/index";
import { allInterviewQuestions, interviewSubjects } from "@/lib/services/tools/interviewService";
import { fullQuestionBank } from "@/lib/learn/fullBank";

export interface ToolStats {
  interviewQuestions: number;
  interviewSubjects: number;
  drillQuestions: number;
  drillCourses: number;
  verifiedQuestions: number;
}

export function computeToolStats(): ToolStats {
  const banks = ALL_COURSES.map((c) => fullQuestionBank(c.slug));
  return {
    interviewQuestions: allInterviewQuestions().length,
    interviewSubjects: interviewSubjects().length,
    drillQuestions: banks.reduce((n, b) => n + b.length, 0),
    drillCourses: banks.filter((b) => b.length > 0).length,
    verifiedQuestions: banks.reduce((n, b) => n + b.filter((q) => q.verified).length, 0),
  };
}

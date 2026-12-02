// Run: npx tsx scripts/check-roles.ts
// The role filter must keep HR, finance and design postings out of "tech" and recognise freshers' roles.
import { inIndia, isEarlyCareer, isTechRole } from "../lib/data/roles";

const tech: [string, string | undefined, boolean][] = [
  ["Software Engineer", undefined, true],
  ["Senior Backend Engineer", "Engineering", true],
  ["SDE Intern", undefined, true],
  ["Data Analyst", "Analytics", true],
  ["Machine Learning Engineer", undefined, true],
  ["QA Engineer", undefined, true],
  // the audit's three false positives (Paytm board)
  ["Talent Acquisition Intern", undefined, false],
  ["Talent Acquisition Internship (HR)", "HR", false],
  ["Learning Experience Design Intern", undefined, false],
  ["Financial Analyst - AM - Lending", "Finance", false],
  ["Marketing Intern", undefined, false],
  ["2027 Intern - Product Manager, Adobe.com (AI Acquisition Growth)", undefined, false],
  ["Business Analyst Intern", "Sales", false],
  ["Customer Support Specialist", undefined, false],
];
const early: [string, boolean][] = [
  ["Software Engineer Intern", true],
  ["Software Development Engineer I", true],
  ["SDE 1", true],
  ["University Graduate - Software Engineer", true],
  ["Associate Software Engineer", true],
  ["Graduate Engineer Trainee", true],
  ["Senior Software Engineer", false],
  ["Software Engineer II", false],
  ["Staff Software Engineer", false],
  ["Engineering Manager", false],
  ["Principal Engineer", false],
];

let bad = 0;
const check = (name: string, got: boolean, want: boolean) => {
  if (got !== want) {
    bad++;
    console.error(`FAIL ${name}: got ${got}, want ${want}`);
  }
};
for (const [title, team, want] of tech) check(`tech "${title}"`, isTechRole({ title, team }), want);
for (const [title, want] of early) check(`early "${title}"`, isEarlyCareer({ title }), want);
check("india Bengaluru", inIndia("Bengaluru, Karnataka"), true);
check("india Seattle", inIndia("Seattle, WA"), false);
check("india Hyderabad, IN", inIndia("Hyderabad, IN"), true);

if (bad) {
  console.error(`${bad} role check(s) failed`);
  process.exit(1);
}
console.log(`role checks passed (${tech.length + early.length + 3})`);

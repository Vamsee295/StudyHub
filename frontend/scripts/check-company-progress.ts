// Run: npx tsx scripts/check-company-progress.ts
// /companies ("N of M solved", questions joined to our problems by title) and companySolved (Practice's
// target-company cards and Profile → Targets: problems tagged with the company) must count the same problems.
import { readFileSync } from "fs";
import { problems } from "../lib/problems/problemRegistry";
import { companySolved, problemIdForTitle } from "../lib/data/companyPrep";
import { COMPANIES } from "../lib/data/companyData";

let bad = 0;
for (const c of COMPANIES) {
  const qs: { t: string }[] = JSON.parse(readFileSync(`public/data/companies/${c.id}.json`, "utf8")).questions;
  const page = new Set(qs.map((q) => problemIdForTitle(q.t)).filter(Boolean));
  const tagged = new Set(Object.values(problems).filter((p) => p.companies?.includes(c.name)).map((p) => p.id));
  const diff = [...page].filter((p) => !tagged.has(p!)).concat([...tagged].filter((p) => !page.has(p)));
  if (companySolved(c.name, {}).total !== tagged.size) diff.push("companySolved total");
  if (diff.length) {
    bad++;
    console.error(`FAIL ${c.name}: companies page ${page.size}, practice ${tagged.size}; differ on ${diff.join(", ")}`);
  }
}
if (bad) process.exit(1);
console.log(`ok, all ${COMPANIES.length} companies count the same problems on /companies and /practice`);

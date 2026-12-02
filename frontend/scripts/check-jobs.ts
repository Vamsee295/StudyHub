// Run: npx tsx scripts/check-jobs.ts [companyId ...]
// Calls the same server code as /api/companies/[id]/jobs against the live job boards and prints what a student would see.
import { COMPANIES } from "../lib/data/companyData";
import { openingsFor } from "../lib/server/jobs";

const only = process.argv.slice(2);
const targets = COMPANIES.filter((c) => c.jobs && (!only.length || only.includes(c.id)));

async function main() {
let failed = 0;
for (const c of targets) {
  const t0 = Date.now();
  try {
    const r = await openingsFor(c.id, c.jobs!);
    const early = r.roles.filter((x) => x.tech && x.early);
    console.log(
      `${c.name.padEnd(12)} ${r.source.padEnd(16)} ${String(r.total).padStart(4)} roles, ${String(r.roles.filter((x) => x.tech).length).padStart(4)} tech, ${String(early.length).padStart(3)} early-career, ${String(r.roles.filter((x) => x.india).length).padStart(4)} in India${r.partial ? " (partial)" : ""}  ${Date.now() - t0}ms`,
    );
    for (const x of early.slice(0, 2)) console.log(`   · ${x.title} | ${x.location}${x.updated ? ` | ${new Date(x.updated).toISOString().slice(0, 10)}` : ""}`);
    if (r.total === 0) failed++;
  } catch (e) {
    failed++;
    console.log(`${c.name.padEnd(12)} FAILED ${(e as Error).message}`);
  }
}
if (failed) process.exit(1);
}
main();

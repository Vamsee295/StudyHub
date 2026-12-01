// Evaluation for the ATS engine (lib/ats.ts). Fixed cases with expected findings, so a change that makes
// the engine claim a missing skill, miss a weak bullet or misread a job description fails loudly.
// Usage: npx tsx scripts/check-ats.ts [folder of compiled resume PDFs to grade as well]
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { analyseResume, parseJobDescription, parseResume, pdfLines, type PdfLine } from "../lib/ats";

let failed = 0;
const ok = (cond: boolean, msg: string) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failed++;
};

// lines as pdf.js gives them: headings at the margin, bullets indented, wrapped bullet text further right
let y = 800;
const L = (text: string, x = 36): PdfLine => ({ text, x, y: (y -= 12), page: 1 });
const B = (text: string, wrap?: string) => [L(`• ${text}`, 62), ...(wrap ? [L(wrap, 71)] : [])];

const resumeLines: PdfLine[] = [
  L("Riya Sen", 200),
  L("riya.sen@example.com | +91 98765 00000 | github.com/riyasen", 72),
  L("Summary"),
  L("Backend developer who builds Java services."),
  L("Education"),
  L("ABC Institute of Technology 2022 – 2026", 47),
  L("Experience"),
  L("Software Intern, Acme May 2025 – Jul 2025", 47),
  ...B("Built a REST API in Java that served 2,000 requests per second for the billing", "team's reconciliation jobs"),
  ...B("Responsible for writing unit tests"),
  ...B("I fixed bugs in my team's code reported by 30 customers"),
  L("Projects"),
  L("Ledger 06/2024", 47),
  ...B("Designed a double-entry ledger with 12 tables and 40 integration tests"),
  L("Technical Skills"),
  L("Languages: Java, Python, SQL", 47),
  L("Databases: MySQL, PostgreSQL", 47),
];

const parsed = parseResume(resumeLines);
ok(parsed.name === "Riya Sen", "name is the first header line");
ok(parsed.sections.map((s) => s.kind).join(",") === "summary,education,experience,projects,skills", "sections are recognised in order");
ok(parsed.bullets.length === 4, `4 bullets found (got ${parsed.bullets.length})`);
ok(parsed.bullets[0].text.endsWith("reconciliation jobs"), "a wrapped bullet line is stitched back onto its bullet");

const jd = `Backend Engineer
We need strong Java, Spring Boot and REST APIs.
Experience with MySQL is required.
Nice to have:
Docker
Kubernetes`;
const reqs = parseJobDescription(jd);
const req = (s: string) => reqs.find((r) => r.skill === s);
ok(req("Java")?.required === true, "Java is a required skill");
ok(req("Spring Boot")?.required === true, "Spring Boot is required");
ok(req("Docker")?.required === false && req("Kubernetes")?.required === false, "skills under 'Nice to have' are preferred");
ok(parseJobDescription("Python is a plus. Python is required.").find((r) => r.skill === "Python")?.required === true, "a skill required anywhere stays required");

const report = analyseResume(parsed, { jd, pages: 1 });
const finding = (s: string) => report.skills.find((f) => f.skill === s);
ok(report.source === "job", "a pasted job description is used instead of the role preset");
ok(finding("Java")?.evidence === "demonstrated" && finding("Java")!.sections.includes("experience"), "Java is demonstrated, with Experience as evidence");
ok(finding("REST")?.evidence === "demonstrated", "REST is demonstrated in a bullet");
ok(finding("MySQL")?.evidence === "listed", "MySQL appears only in Skills, so it is listed, not demonstrated");
ok(finding("Spring Boot")?.evidence === "missing", "Spring Boot is missing");
ok(finding("Docker")?.evidence === "missing" && finding("Docker")?.required === false, "Docker is a missing preferred skill");
ok(report.skills.every((f) => f.evidence === "missing" || (f.example && f.example.length > 0)), "every found skill quotes the line that shows it");

const check = (id: string) => report.checks.find((c) => c.id === id)!;
ok(check("weak").status === "warn" && check("weak").lines!.some((l) => l.startsWith("Responsible for")), "'Responsible for' is flagged as weak");
ok(check("first-person").status === "warn", "first person ('I', 'my') is flagged");
ok(check("dates").status === "warn" && check("dates").detail.includes("MM/YYYY"), "mixed date formats are flagged");
ok(check("contact").status === "pass", "email, phone and GitHub link are found in the header");
ok(check("sections").status === "pass", "standard headings pass");
ok(check("pages").status === "pass", "one page passes");
ok(analyseResume(parsed, { jd, pages: 2 }).checks.find((c) => c.id === "pages")!.status === "fail", "two pages fail the one-page check");
ok(analyseResume(parsed, { pages: 1, roleId: "backend" }).source === "role", "without a job description the role preset is used");
ok(report.score >= 0 && report.score <= 100, `score is a percentage (${report.score})`);

const noContact = parseResume([L("Sam"), L("Education"), L("XYZ College")]);
const nc = analyseResume(noContact, { pages: 1 });
ok(nc.checks.find((c) => c.id === "contact")!.status === "fail", "a header without email and phone fails");
ok(nc.checks.find((c) => c.id === "sections")!.status === "fail", "missing Skills and Experience/Projects fails");

// Optional: grade real compiled PDFs (e.g. every template) and require them to pass the formatting rules.
async function gradePdfs(dir: string) {
  const pdfjs = await import(pathToFileURL(join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.mjs")).href);
  const roleOf = (f: string) =>
    f.startsWith("frontend") ? "frontend" : f.startsWith("backend") ? "backend" : f.startsWith("fullstack") ? "fullstack" : f.startsWith("data") ? "data-analyst" : f.startsWith("ml") ? "ml" : f.startsWith("business") ? "business-analyst" : "sde";
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".pdf"))) {
    const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(join(dir, f))), verbosity: 0 }).promise;
    const r = analyseResume(parseResume(await pdfLines(doc)), { pages: doc.numPages, roleId: roleOf(f) });
    const bad = r.checks.filter((c) => c.status === "fail").map((c) => c.id);
    const warns = r.checks.filter((c) => c.status === "warn").map((c) => c.id);
    ok(!bad.length && r.formatScore >= 85, `${f}: format ${r.formatScore}, keywords ${r.keywordScore}, score ${r.score}${warns.length ? `, warnings: ${warns.join(", ")}` : ""}${bad.length ? `, FAILS: ${bad.join(", ")}` : ""}`);
  }
}

void (async () => {
  if (process.argv[2]) await gradePdfs(process.argv[2]);
  console.log(failed ? `\n${failed} ATS check(s) failed` : "\nats checks passed");
  process.exit(failed ? 1 : 0);
})();

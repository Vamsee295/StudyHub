// A keyword and formatting check for a resume against a job role or a pasted job description.
// It estimates what keyword-based screening looks for; real applicant tracking systems differ by
// vendor and employer, so the page presents this as a guide, not a guaranteed score.
/** A keyword and the other spellings that count as the same thing. */
export type Term = { name: string; alts?: string[] };
const T = (name: string, ...alts: string[]): Term => ({ name, alts });

// Dictionary used to pull skills out of a job description. Grouped only for readability.
export const TERMS: Term[] = [
  // languages
  T("Java"), T("Python"), T("JavaScript", "JS", "ECMAScript"), T("TypeScript", "TS"), T("C++", "CPP"), T("C#", "C sharp"), T("C"),
  T("Go", "Golang"), T("Rust"), T("Kotlin"), T("Swift"), T("Ruby"), T("PHP"), T("Scala"), T("R"), T("SQL"), T("Bash", "Shell scripting"),
  // web and backend
  T("React", "React.js", "ReactJS"), T("Next.js", "NextJS"), T("Angular"), T("Vue", "Vue.js"), T("HTML", "HTML5"), T("CSS", "CSS3"),
  T("Tailwind", "Tailwind CSS"), T("Redux"), T("Node.js", "Node", "NodeJS"), T("Express", "Express.js"), T("Spring Boot", "Spring"),
  T("Django"), T("Flask"), T("FastAPI"), T(".NET", "ASP.NET", "dotnet"), T("REST", "REST API", "RESTful"), T("GraphQL"), T("gRPC"),
  T("Microservices", "microservice"), T("WebSockets", "WebSocket"),
  // data
  T("PostgreSQL", "Postgres"), T("MySQL"), T("MongoDB", "Mongo"), T("Redis"), T("Kafka"), T("Elasticsearch"), T("DynamoDB"),
  T("NoSQL"), T("Spark", "Apache Spark"), T("Hadoop"), T("Airflow"), T("ETL"), T("Data warehouse", "data warehousing"), T("Snowflake"),
  T("Pandas"), T("NumPy"), T("Excel"), T("Power BI"), T("Tableau"), T("Statistics", "statistical"),
  // ML
  T("Machine learning", "ML"), T("Deep learning"), T("TensorFlow"), T("PyTorch"), T("scikit-learn", "sklearn"), T("NLP", "natural language processing"),
  T("Computer vision"), T("LLM", "large language models"), T("MLOps"),
  // cloud and devops
  T("AWS", "Amazon Web Services"), T("Azure"), T("GCP", "Google Cloud"), T("Docker"), T("Kubernetes", "k8s"), T("Terraform"),
  T("CI/CD", "continuous integration", "continuous delivery"), T("Jenkins"), T("GitHub Actions"), T("Linux"), T("Git"), T("Ansible"),
  T("Prometheus"), T("Grafana"), T("Nginx"),
  // practices and fundamentals
  T("Data structures", "data structure", "DSA"), T("Algorithms", "algorithm"), T("OOP", "object-oriented", "object oriented"),
  T("System design"), T("Distributed systems"), T("Unit testing", "unit tests", "testing"), T("Agile", "Scrum"), T("Operating systems", "OS"),
  T("DBMS", "database management"), T("Computer networks", "networking"), T("Debugging"), T("Problem solving", "problem-solving"),
  // business and analyst roles
  T("Market research"), T("Lead generation", "lead gen", "prospecting"), T("CRM"), T("HubSpot"), T("Salesforce"), T("Sales pipeline", "pipeline management"),
  T("KPI", "KPIs", "key performance indicators"), T("Stakeholder management", "stakeholders", "stakeholder communication"), T("Financial modelling", "financial modeling"),
  T("A/B testing", "AB testing", "experimentation"), T("Data visualization", "data visualisation", "dashboards", "dashboard"), T("Google Analytics"),
  T("Communication", "communication skills"), T("Presentation", "presentations", "PowerPoint"), T("Requirements gathering", "business requirements", "BRD"),
];

export interface RolePreset {
  id: string;
  label: string;
  keywords: string[]; // names from TERMS
}

// Keywords that commonly appear in entry-level postings for each role.
export const ROLE_PRESETS: RolePreset[] = [
  { id: "sde", label: "Software Engineer", keywords: ["Data structures", "Algorithms", "OOP", "Java", "Python", "C++", "SQL", "Git", "REST", "System design", "Unit testing", "Problem solving"] },
  { id: "frontend", label: "Frontend Developer", keywords: ["JavaScript", "TypeScript", "React", "HTML", "CSS", "Next.js", "Redux", "REST", "Git", "Unit testing", "Tailwind"] },
  { id: "backend", label: "Backend Developer", keywords: ["Java", "Python", "Node.js", "Spring Boot", "REST", "SQL", "PostgreSQL", "Redis", "Microservices", "Docker", "Git", "System design"] },
  { id: "fullstack", label: "Full Stack Developer", keywords: ["JavaScript", "TypeScript", "React", "Node.js", "Express", "REST", "SQL", "MongoDB", "HTML", "CSS", "Git", "Docker"] },
  { id: "data-analyst", label: "Data Analyst", keywords: ["SQL", "Python", "Excel", "Pandas", "Statistics", "Power BI", "Tableau", "ETL", "Data warehouse"] },
  { id: "ml", label: "Machine Learning Engineer", keywords: ["Python", "Machine learning", "Deep learning", "PyTorch", "TensorFlow", "scikit-learn", "Pandas", "NumPy", "SQL", "MLOps"] },
  { id: "business-analyst", label: "Business Analyst / BDE", keywords: ["Excel", "SQL", "Market research", "Lead generation", "CRM", "KPI", "Stakeholder management", "Data visualization", "Presentation", "Communication", "A/B testing"] },
  { id: "devops", label: "DevOps / Cloud Engineer", keywords: ["Linux", "AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "Bash", "Python", "Prometheus"] },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole-word match that also works for C++, C#, .NET and Node.js. */
function has(text: string, word: string): boolean {
  const w = esc(word);
  return new RegExp(`(^|[^A-Za-z0-9+#.])${w}(?![A-Za-z0-9+#])`, word.length <= 2 ? "" : "i").test(text);
}
export const termFor = (name: string) => TERMS.find((t) => t.name === name) ?? { name };
export const termPresent = (text: string, t: Term) => [t.name, ...(t.alts ?? [])].some((w) => has(text, w));

/** Skills mentioned in a job description, from the dictionary above. */
export function keywordsFromJD(jd: string): string[] {
  return TERMS.filter((t) => termPresent(jd, t)).map((t) => t.name);
}

// ---------------------------------------------------------------------------------------------------
// ATS engine. Works on the text of the compiled PDF (what a parser actually reads), not on the source.
// Every finding carries its evidence. The score is StudyHub's estimate, never an employer's ATS score.
// ---------------------------------------------------------------------------------------------------

/** One text line of the PDF, with its left edge (x) and baseline (y) in points. */
export interface PdfLine {
  text: string;
  x: number;
  y: number;
  page: number;
}

export type SectionKind = "header" | "summary" | "education" | "experience" | "projects" | "skills" | "certifications" | "achievements" | "activities" | "other";

const HEADINGS: [RegExp, SectionKind][] = [
  [/^(professional |career )?(summary|profile|objective|about me)$/i, "summary"],
  [/^(education|academics?|academic background)$/i, "education"],
  [/^((work |professional |relevant )?experience|internships?|employment( history)?|work history)$/i, "experience"],
  [/^((academic |personal |key |technical )?projects?)$/i, "projects"],
  [/^((technical |core |key )?skills|skills (and|&) tools|technologies|tech stack)$/i, "skills"],
  [/^(certifications?|licen[cs]es( (and|&) certifications)?|courses)$/i, "certifications"],
  [/^(achievements?|awards?|honou?rs|accomplishments)( (and|&) (activities|awards|certifications))?$/i, "achievements"],
  [/^(activities|extracurricular( activities)?|positions? of responsibility|leadership|volunteering|publications)$/i, "activities"],
];

export const SECTION_LABEL: Record<SectionKind, string> = {
  header: "Header",
  summary: "Summary",
  education: "Education",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  achievements: "Achievements",
  activities: "Activities",
  other: "Other",
};

export interface ParsedSection {
  kind: SectionKind;
  title: string;
  lines: string[]; // every line, with wrapped bullets joined back into one line each
  bullets: string[];
}
export interface ParsedResume {
  name: string;
  header: string[];
  sections: ParsedSection[];
  bullets: { text: string; section: SectionKind }[];
  text: string;
}

const BULLET = /^[•◦▪‣∙●○■\-–*]\s*/;

/** Groups lines into header and sections, and stitches wrapped bullet lines back together. */
export function parseResume(lines: PdfLine[]): ParsedResume {
  const sections: ParsedSection[] = [];
  const header: string[] = [];
  let current: ParsedSection | null = null;
  let bulletIndent = -1; // x of the current bullet glyph; its wrapped lines start to the right of it

  for (const ln of lines) {
    const text = ln.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    const kind = HEADINGS.find(([re]) => re.test(text))?.[1];
    if (kind) {
      current = { kind, title: text, lines: [], bullets: [] };
      sections.push(current);
      bulletIndent = -1;
      continue;
    }
    if (!current) {
      header.push(text);
      continue;
    }
    if (BULLET.test(text)) {
      const body = text.replace(BULLET, "");
      current.bullets.push(body);
      current.lines.push(body);
      bulletIndent = ln.x;
      continue;
    }
    if (bulletIndent >= 0 && ln.x > bulletIndent + 2 && current.bullets.length) {
      const i = current.bullets.length - 1;
      current.bullets[i] += " " + text;
      current.lines[current.lines.length - 1] = current.bullets[i];
      continue;
    }
    bulletIndent = -1;
    current.lines.push(text);
  }
  const bullets = sections.flatMap((s) => s.bullets.map((b) => ({ text: b, section: s.kind })));
  const text = [...header, ...sections.flatMap((s) => [s.title, ...s.lines])].join("\n");
  return { name: header[0] ?? "", header, sections, bullets, text };
}

type PdfDocLike = {
  numPages: number;
  getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: unknown[] }> }>;
};

/** Text lines of a PDF via pdf.js: items on the same baseline become one line, left to right. */
export async function pdfLines(doc: PdfDocLike): Promise<PdfLine[]> {
  const out: PdfLine[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const { items } = await page.getTextContent();
    const rows: { y: number; parts: { x: number; s: string }[] }[] = [];
    for (const raw of items as { str?: string; transform?: number[] }[]) {
      if (!raw.str || !raw.transform) continue;
      const x = raw.transform[4];
      const y = raw.transform[5];
      let row = rows.find((r) => Math.abs(r.y - y) <= 2);
      if (!row) {
        row = { y, parts: [] };
        rows.push(row);
      }
      row.parts.push({ x, s: raw.str });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) {
      r.parts.sort((a, b) => a.x - b.x);
      out.push({ text: r.parts.map((q) => q.s).join(""), x: r.parts[0].x, y: r.y, page: p });
    }
  }
  return out;
}

// --- job description --------------------------------------------------------------------------------

export interface JobRequirement {
  skill: string;
  required: boolean; // false: "preferred", "nice to have", "bonus"
}
const PREFERRED = /\b(prefer(red|ably)?|nice[- ]to[- ]have|good[- ]to[- ]have|bonus|plus|desirable|advantage|optional|familiarity)\b/i;

/** Skills a job description asks for, split into required and preferred by the wording around them. */
export function parseJobDescription(jd: string): JobRequirement[] {
  const found = new Map<string, boolean>();
  let preferredBlock = false;
  for (const raw of jd.split(/\n|(?<=[.;])\s+/)) {
    const line = raw.trim();
    if (!line) continue;
    // a heading like "Nice to have:" makes the lines under it preferred, until the next heading
    if (/:\s*$/.test(line) && line.length < 60) preferredBlock = PREFERRED.test(line);
    const preferred = preferredBlock || PREFERRED.test(line);
    for (const t of TERMS) {
      if (!termPresent(line, t)) continue;
      found.set(t.name, (found.get(t.name) ?? false) || !preferred); // required wins if asked for anywhere
    }
  }
  return [...found].map(([skill, required]) => ({ skill, required }));
}

// --- analysis -------------------------------------------------------------------------------------------

export type Evidence = "demonstrated" | "listed" | "missing";
export interface SkillFinding {
  skill: string;
  required: boolean;
  evidence: Evidence;
  sections: SectionKind[];
  example?: string; // the line that best shows it
}
export type CheckStatus = "pass" | "warn" | "fail";
export interface AtsCheckResult {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  fix?: string;
  lines?: string[]; // offending lines, quoted
}
export interface AtsReport {
  score: number; // 0–100, StudyHub's estimate
  keywordScore: number;
  formatScore: number;
  source: "job" | "role";
  skills: SkillFinding[];
  checks: AtsCheckResult[];
  sectionsFound: SectionKind[];
  wordCount: number;
  bulletCount: number;
}

export const ACTION_VERBS =
  /^(accelerated|achieved|added|adopted|analy[sz]ed|animated|architected|audited|authored|automated|benchmarked|boosted|built|calculated|captured|championed|cleaned|closed|coached|collaborated|compiled|completed|conducted|configured|consolidated|containeri[sz]ed|contributed|converted|coordinated|created|curated|customi[sz]ed|cut|debugged|decreased|defined|delivered|deployed|designed|detected|developed|devised|documented|doubled|drafted|drove|earned|eliminated|enabled|engineered|enhanced|ensured|established|estimated|evaluated|executed|expanded|extracted|facilitated|fine-tuned|fixed|forecasted|formulated|founded|generated|grew|guided|halved|handled|hosted|identified|implemented|improved|increased|initiated|instrumented|integrated|interviewed|introduced|investigated|joined|kept|launched|led|leveraged|lifted|lowered|maintained|managed|mapped|measured|mentored|merged|migrated|modelled|modeled|monitored|negotiated|onboarded|operated|optimi[sz]ed|orchestrated|organi[sz]ed|outperformed|overhauled|owned|packaged|parallelized|partnered|piloted|planned|predicted|prepared|presented|prioriti[sz]ed|processed|produced|profiled|programmed|prototyped|proposed|provisioned|published|qualified|queried|raised|ran|ranked|reached|rebuilt|recommended|reconciled|recruited|redesigned|reduced|refactored|released|removed|replaced|reported|researched|resolved|restructured|reviewed|revamped|rewrote|saved|scaled|scheduled|scoped|scraped|secured|segmented|served|set\s+up|shipped|shortened|simplified|sized|solved|sourced|spearheaded|standardi[sz]ed|stored|streamlined|strengthened|structured|supported|surveyed|synthesi[sz]ed|taught|tested|tracked|trained|transformed|translated|triaged|tuned|unified|updated|upgraded|validated|verified|visuali[sz]ed|won|wrote)\b/i;
const WEAK = /\b(responsible for|worked on|helped( with)?|assisted (in|with)|involved in|participated in|familiar with|various|etc\.?|duties included|tasked with)\b/i;
const FIRST_PERSON = /\b(I|my|me|myself)\b/;
const DATE_STYLES: [string, RegExp][] = [
  ["Mon YYYY", /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? \d{4}\b/g],
  ["MM/YYYY", /\b(0?[1-9]|1[0-2])\/(19|20)\d{2}\b/g],
  ["YYYY-MM", /\b(19|20)\d{2}-(0[1-9]|1[0-2])\b/g],
  ["Season YYYY", /\b(Summer|Winter|Spring|Fall|Autumn) \d{4}\b/g],
];

const weight = (f: SkillFinding) => (f.required ? 2 : 1);
const CREDIT: Record<Evidence, number> = { demonstrated: 1, listed: 0.6, missing: 0 };
const POINTS: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };

/**
 * Compares a parsed resume with a job description (or a role's usual skills when there is none)
 * and checks the formatting rules ATS parsers and recruiters depend on.
 */
export function analyseResume(resume: ParsedResume, opts: { jd?: string; roleId?: string; pages: number }): AtsReport {
  const jdReqs = opts.jd?.trim() ? parseJobDescription(opts.jd) : [];
  const source: AtsReport["source"] = jdReqs.length ? "job" : "role";
  const reqs = jdReqs.length
    ? jdReqs
    : (ROLE_PRESETS.find((r) => r.id === opts.roleId) ?? ROLE_PRESETS[0]).keywords.map((skill) => ({ skill, required: true }));

  // a skill counts as demonstrated when a line outside the Skills list shows it in use
  const proofSections: SectionKind[] = ["experience", "projects", "summary", "achievements", "activities", "certifications", "education"];
  const skills: SkillFinding[] = reqs.map(({ skill, required }) => {
    const t = termFor(skill);
    const hits: { section: SectionKind; line: string; bullet: boolean }[] = [];
    for (const s of resume.sections)
      for (const line of s.lines) if (termPresent(line, t)) hits.push({ section: s.kind, line, bullet: s.bullets.includes(line) });
    for (const line of resume.header) if (termPresent(line, t)) hits.push({ section: "header", line, bullet: false });
    const sections = [...new Set(hits.map((h) => h.section))];
    const work = (h: (typeof hits)[number]) => h.section === "experience" || h.section === "projects";
    // best proof: a bullet that uses the skill, then a project's tech-stack line, then other sections
    const proof = hits.find((h) => work(h) && h.bullet) ?? hits.find(work) ?? hits.find((h) => proofSections.includes(h.section));
    const evidence: Evidence = proof ? "demonstrated" : hits.length ? "listed" : "missing";
    return { skill, required, evidence, sections, example: (proof ?? hits[0])?.line };
  });
  const totalW = skills.reduce((a, f) => a + weight(f), 0);
  const keywordScore = totalW ? Math.round((100 * skills.reduce((a, f) => a + weight(f) * CREDIT[f.evidence], 0)) / totalW) : 0;

  const checks: AtsCheckResult[] = [];
  const kinds = resume.sections.map((s) => s.kind);
  // achievement bullets only: Education and Skills bullets ("Relevant coursework: ...") are facts, not achievements
  const bullets = resume.bullets.filter((b) => b.section !== "education" && b.section !== "skills").map((b) => b.text);
  const words = resume.text.split(/\s+/).filter(Boolean).length;
  const headerText = resume.header.join(" ");
  const share = (n: number) => (bullets.length ? n / bullets.length : 0);
  const grade = (r: number, good: number, ok: number): CheckStatus => (r >= good ? "pass" : r >= ok ? "warn" : "fail");

  checks.push({
    id: "pages",
    label: "One page",
    status: opts.pages <= 1 ? "pass" : "fail",
    detail: opts.pages <= 1 ? "The PDF is a single A4 page." : `The PDF runs to ${opts.pages} pages.`,
    fix: opts.pages > 1 ? "Cut the weakest bullets and older projects first, then tighten spacing." : undefined,
  });
  checks.push({
    id: "text",
    label: "Text is machine-readable",
    status: words >= 150 ? "pass" : "fail",
    detail:
      words >= 150
        ? `A parser can read ${words} words from the PDF.`
        : `Only ${words} words could be read; text in images or unusual fonts is invisible to ATS parsers.`,
  });
  const email = /[^\s@|]+@[^\s@|]+\.[a-z]{2,}/i.test(headerText);
  const phone = /\+?\d[\d\s-]{8,}\d/.test(headerText);
  const profile = /linkedin|github|gitlab|portfolio|behance|\.dev\b|\.io\b/i.test(headerText);
  checks.push({
    id: "contact",
    label: "Contact details in the header",
    status: email && phone ? (profile ? "pass" : "warn") : "fail",
    detail: [email ? "Email" : "No email", phone ? "phone" : "no phone", profile ? "profile link" : "no LinkedIn or GitHub link"].join(", ") + ".",
    fix: !(email && phone)
      ? "Put email and phone on the line under your name."
      : !profile
        ? "Add a LinkedIn or GitHub link so reviewers can check your work."
        : undefined,
  });
  const missingSecs = (["education", "skills"] as SectionKind[]).filter((k) => !kinds.includes(k));
  const hasWork = kinds.includes("experience") || kinds.includes("projects");
  checks.push({
    id: "sections",
    label: "Standard section headings",
    status: !missingSecs.length && hasWork ? "pass" : "fail",
    detail: `Found: ${kinds.map((k) => SECTION_LABEL[k]).join(", ") || "none"}.`,
    fix:
      missingSecs.length || !hasWork
        ? `Add ${[...missingSecs.map((k) => SECTION_LABEL[k]), ...(hasWork ? [] : ["Experience or Projects"])].join(" and ")} under plain headings parsers recognise.`
        : undefined,
  });
  checks.push({
    id: "summary",
    label: "Summary",
    status: kinds.includes("summary") ? "pass" : "warn",
    detail: kinds.includes("summary") ? "A summary names your target role in two lines." : "No summary section.",
    fix: kinds.includes("summary") ? undefined : "Add two lines naming your target role, your strongest skills and one proof point.",
  });
  const noVerb = bullets.filter((b) => !ACTION_VERBS.test(b));
  checks.push({
    id: "verbs",
    label: "Bullets start with an action verb",
    status: bullets.length ? grade(share(bullets.length - noVerb.length), 0.7, 0.5) : "fail",
    detail: `${bullets.length - noVerb.length} of ${bullets.length} bullets start with a verb such as Built, Reduced or Led.`,
    lines: noVerb.slice(0, 4),
    fix: noVerb.length ? "Lead with what you did: Built, Designed, Reduced, Automated." : undefined,
  });
  const noNumber = bullets.filter((b) => !/\d/.test(b));
  checks.push({
    id: "numbers",
    label: "Results with numbers",
    status: bullets.length ? grade(share(bullets.length - noNumber.length), 0.5, 0.3) : "fail",
    detail: `${bullets.length - noNumber.length} of ${bullets.length} bullets include a number (users, %, time, size).`,
    lines: noNumber.slice(0, 4),
    fix: noNumber.length ? "Add a real number where you have one: how many, how much faster, what percentage. Never invent one." : undefined,
  });
  const weak = bullets.filter((b) => WEAK.test(b));
  checks.push({
    id: "weak",
    label: "No weak phrases",
    status: weak.length ? "warn" : "pass",
    detail: weak.length
      ? `${weak.length} bullet${weak.length > 1 ? "s use" : " uses"} phrases like "responsible for" or "worked on".`
      : "No filler phrases found.",
    lines: weak.slice(0, 4),
    fix: weak.length ? 'Replace "responsible for" or "worked on" with the action and its result.' : undefined,
  });
  const long = bullets.filter((b) => b.split(/\s+/).length > 35);
  const short = bullets.filter((b) => b.split(/\s+/).length < 6);
  checks.push({
    id: "length",
    label: "Bullet length",
    status: long.length || short.length ? "warn" : "pass",
    detail:
      long.length || short.length
        ? `${long.length} too long (over 35 words), ${short.length} too short (under 6 words).`
        : "Every bullet is one to two lines.",
    lines: [...long, ...short].slice(0, 4),
    fix: long.length || short.length ? "Keep each bullet to one or two lines: action, how, result." : undefined,
  });
  const firstPerson = bullets.filter((b) => FIRST_PERSON.test(b));
  checks.push({
    id: "first-person",
    label: 'No "I" or "my"',
    status: firstPerson.length ? "warn" : "pass",
    detail: firstPerson.length
      ? `${firstPerson.length} bullet${firstPerson.length > 1 ? "s use" : " uses"} first person.`
      : "Bullets are written without first person.",
    lines: firstPerson.slice(0, 4),
  });
  const styles = DATE_STYLES.filter(([, re]) => (resume.text.match(re) ?? []).length > 0).map(([n]) => n);
  checks.push({
    id: "dates",
    label: "Consistent date format",
    status: styles.length <= 1 ? "pass" : "warn",
    detail: styles.length <= 1 ? `Dates use one style${styles[0] ? ` (${styles[0]})` : ""}.` : `Dates mix ${styles.join(", ")}.`,
    fix: styles.length > 1 ? 'Pick one style, for example "May 2025 – Jul 2025", and use it everywhere.' : undefined,
  });
  const starts = new Map<string, number>();
  for (const b of bullets) {
    const w = b.split(/\s+/)[0]?.toLowerCase();
    if (w && ACTION_VERBS.test(w)) starts.set(w, (starts.get(w) ?? 0) + 1);
  }
  const repeated = [...starts].filter(([, n]) => n >= 4).map(([w]) => w);
  checks.push({
    id: "variety",
    label: "Varied verbs",
    status: repeated.length ? "warn" : "pass",
    detail: repeated.length ? `"${repeated.join('", "')}" starts four or more bullets.` : "Bullets open with a range of verbs.",
  });
  checks.push({
    id: "words",
    label: "Length for one page",
    status: words >= 250 && words <= 700 ? "pass" : "warn",
    detail: `About ${words} words; a full one-page resume in this layout is usually 250 to 650.`,
    fix: words < 250 ? "There is room for another project or more detail on results." : words > 700 ? "Trim older or less relevant entries." : undefined,
  });

  const formatScore = Math.round((100 * checks.reduce((a, c) => a + POINTS[c.status], 0)) / checks.length);
  const score = Math.round(keywordScore * 0.6 + formatScore * 0.4);
  return { score, keywordScore, formatScore, source, skills, checks, sectionsFound: kinds, wordCount: words, bulletCount: bullets.length };
}

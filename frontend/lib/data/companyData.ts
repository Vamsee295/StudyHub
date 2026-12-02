// Real company data for /companies, produced by scripts/import-company-data.py:
// interview questions reported per company (LeetCode company tags, via github.com/liquidslr/leetcode-company-wise-problems),
// facts from Wikidata/Wikipedia, and which companies have a public job board we can read live.
import index from "./companyIndex.json";

/** Where a company's openings are read from (server side, see lib/server/jobs.ts). */
export type JobSource =
  | { type: "greenhouse" | "lever" | "ashby" | "smartrecruiters"; slug: string }
  | { type: "workday"; host: string; tenant: string; site: string }
  | { type: "amazon" };

export type Segment = "Product" | "FinTech & Trading" | "Startup" | "Service & IT";
export const SEGMENTS: Segment[] = ["Product", "FinTech & Trading", "Startup", "Service & IT"];

export interface TopicShare { t: string; n: number; pct: number }

export interface CompanyEntry {
  id: string;
  name: string;
  segment: Segment;
  careers: string;
  jobs: JobSource | null;
  facts: {
    summary?: string;
    wikipedia?: string;
    founded?: string;
    hq?: string;
    employees?: number;
    employeesYear?: string;
    website?: string;
    logo?: string; // Wikimedia Commons file name
    logoLocal?: boolean; // a copy is bundled at /logos/<id>.png
  };
  counts: { total: number; easy: number; medium: number; hard: number; d30: number; d90: number; kept: number };
  topTopics: string[];
  mix: TopicShare[]; // share of reported questions touching each topic, all time
  recentMix: TopicShare[]; // the same over the last 3 months
}

export interface CompanyQuestion {
  t: string; // title
  s: string; // LeetCode slug
  d: "E" | "M" | "H";
  f: number; // how often it's reported, 0–100
  r: 0 | 1 | 2 | 3; // most recently reported: last 30 days, 3 months, 6 months, older
  tp: string[]; // topics
}

export const COMPANY_DATA_AS_OF: string = index.asOf;
export const COMPANY_DATA_SOURCE: string = index.source;
export const COMPANIES = index.companies as CompanyEntry[];
export const companyById = (id: string) => COMPANIES.find((c) => c.id === id);
export const companyByName = (name: string) => {
  const n = name.trim().toLowerCase();
  return COMPANIES.find((c) => c.name.toLowerCase() === n || c.id === n || n.startsWith(c.name.toLowerCase()));
};

export const monogram = (name: string) =>
  name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** The company's logo from Wikimedia Commons, rendered at the given width. */
export const logoUrl = (file: string, width = 96) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;

export const PERIODS = ["Last 30 days", "Last 3 months", "Last 6 months", "All time"] as const;
export const DIFFICULTY = { E: "Easy", M: "Medium", H: "Hard" } as const;

const cache = new Map<string, Promise<{ asOf: string; questions: CompanyQuestion[] }>>();
/** A company's questions, most often reported first. Loaded on demand (a few kB to ~60 kB each). */
export function loadCompanyQuestions(id: string) {
  if (!cache.has(id)) {
    const p = fetch(`/data/companies/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(id)); // let a later visit retry
    cache.set(id, p);
  }
  return cache.get(id)!;
}

/** Public job-board page for a company's openings (where "see all" goes). */
export function boardUrl(c: Pick<CompanyEntry, "careers" | "jobs">): string {
  const j = c.jobs;
  if (!j) return c.careers;
  switch (j.type) {
    case "greenhouse": return `https://job-boards.greenhouse.io/${j.slug}`;
    case "lever": return `https://jobs.lever.co/${j.slug}`;
    case "ashby": return `https://jobs.ashbyhq.com/${j.slug}`;
    case "smartrecruiters": return `https://jobs.smartrecruiters.com/${j.slug}`;
    case "workday": return `https://${j.host}.myworkdayjobs.com/${j.site}`;
    case "amazon": return "https://www.amazon.jobs/en/search?country=IND";
  }
}

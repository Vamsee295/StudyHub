// Live openings for a company, read server-side from its public job board and cached for a few minutes.
// Greenhouse, Lever, Ashby, SmartRecruiters, Workday and amazon.jobs all publish JSON; most block browsers (CORS) or
// rate-limit them, so the page calls /api/companies/[id]/jobs and this module talks to them once per TTL.
import type { JobSource } from "@/lib/data/companyData";
import { inIndia, isEarlyCareer, isTechRole } from "@/lib/data/roles";

export interface Role {
  title: string;
  location: string;
  team?: string;
  url: string;
  updated?: number; // ms
  tech: boolean;
  early: boolean;
  india: boolean;
}
export interface JobsResult {
  source: string;
  fetchedAt: number;
  total: number;
  roles: Role[];
  partial?: boolean;
}
type Raw = Omit<Role, "tech" | "early" | "india">;

const UA = { "User-Agent": "StudyHub-jobs/1.0 (student placement prep)", Accept: "application/json" };
const TTL = 15 * 60_000;
const MAX_ROLES = 400;

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(12_000), cache: "no-store" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json() as Promise<T>;
}
async function postJson<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { ...UA, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(12_000), cache: "no-store" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json() as Promise<T>;
}

async function greenhouse(slug: string): Promise<Raw[]> {
  const d = await getJson<{ jobs?: { title: string; location?: { name?: string }; absolute_url: string; updated_at?: string }[] }>(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
  return (d.jobs ?? []).map((j) => ({ title: j.title.trim(), location: j.location?.name ?? "", url: j.absolute_url, updated: j.updated_at ? Date.parse(j.updated_at) : undefined }));
}

async function lever(slug: string): Promise<Raw[]> {
  const d = await getJson<{ text: string; categories?: { location?: string; team?: string }; hostedUrl: string; createdAt?: number }[]>(`https://api.lever.co/v0/postings/${slug}?mode=json`);
  return (Array.isArray(d) ? d : []).map((j) => ({ title: j.text.trim(), location: j.categories?.location ?? "", team: j.categories?.team, url: j.hostedUrl, updated: j.createdAt }));
}

async function ashby(slug: string): Promise<Raw[]> {
  const d = await getJson<{ jobs?: { title: string; location?: string; department?: string; jobUrl: string; publishedAt?: string }[] }>(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
  return (d.jobs ?? []).map((j) => ({ title: j.title.trim(), location: j.location ?? "", team: j.department, url: j.jobUrl, updated: j.publishedAt ? Date.parse(j.publishedAt) : undefined }));
}

async function smartrecruiters(slug: string): Promise<Raw[]> {
  type P = { id: string; name: string; releasedDate?: string; department?: { label?: string }; location?: { city?: string; country?: string; remote?: boolean } };
  const out: Raw[] = [];
  for (let offset = 0; offset < 300; offset += 100) {
    const d = await getJson<{ totalFound: number; content: P[] }>(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?limit=100&offset=${offset}`);
    for (const j of d.content) {
      out.push({
        title: j.name.trim(),
        location: [j.location?.city, j.location?.country?.toUpperCase()].filter(Boolean).join(", ") + (j.location?.remote ? " (Remote)" : ""),
        team: j.department?.label,
        url: `https://jobs.smartrecruiters.com/${slug}/${j.id}`,
        updated: j.releasedDate ? Date.parse(j.releasedDate) : undefined,
      });
    }
    if (offset + 100 >= d.totalFound) break;
  }
  return out;
}

/** "Posted 3 Days Ago", "Posted Today", "Posted 30+ Days Ago" → a timestamp. */
function workdayDate(s?: string): number | undefined {
  if (!s) return undefined;
  const now = Date.now();
  if (/today/i.test(s)) return now;
  if (/yesterday/i.test(s)) return now - 86_400_000;
  const m = s.match(/(\d+)\+?\s*days?/i);
  return m ? now - Number(m[1]) * 86_400_000 : undefined;
}

async function workday(src: Extract<JobSource, { type: "workday" }>): Promise<{ roles: Raw[]; partial: boolean }> {
  type P = { title: string; externalPath: string; locationsText?: string; postedOn?: string };
  const seen = new Map<string, Raw>();
  let partial = false;
  // Workday only searches by text; a few queries cover what a student looks for
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  for (const [searchText, offsets] of [["software engineer India", [0, 20]], ["graduate intern India", [0]], ["software engineer", [0]]] as [string, number[]][]) {
    for (const offset of offsets) {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt) await wait(2000); // Workday answers 429 when asked too fast: back off once
        try {
          const d = await postJson<{ jobPostings?: P[] }>(`https://${src.host}.myworkdayjobs.com/wday/cxs/${src.tenant}/${src.site}/jobs`, { limit: 20, offset, searchText });
          for (const j of d.jobPostings ?? []) {
            seen.set(j.externalPath, { title: j.title.trim(), location: j.locationsText ?? "", url: `https://${src.host}.myworkdayjobs.com/en-US/${src.site}${j.externalPath}`, updated: workdayDate(j.postedOn) });
          }
          break;
        } catch {
          if (attempt) partial = true; // still failing after a retry; keep what we have
        }
      }
    }
  }
  if (!seen.size && partial) throw new Error("Workday board is rate limiting us"); // do not cache an empty answer
  return { roles: [...seen.values()], partial };
}

async function amazon(): Promise<Raw[]> {
  type P = { title: string; location?: string; job_path: string; posted_date?: string; job_category?: string };
  const seen = new Map<string, Raw>();
  for (const q of ["software development engineer", "sde intern", "university graduate software"]) {
    const d = await getJson<{ jobs?: P[] }>(`https://www.amazon.jobs/en/search.json?base_query=${encodeURIComponent(q)}&country=IND&result_limit=100&sort=recent`);
    for (const j of d.jobs ?? []) seen.set(j.job_path, { title: j.title.trim(), location: j.location ?? "India", team: j.job_category, url: `https://www.amazon.jobs${j.job_path}`, updated: j.posted_date ? Date.parse(j.posted_date) : undefined });
  }
  return [...seen.values()];
}

async function fetchRaw(src: JobSource): Promise<{ roles: Raw[]; partial?: boolean }> {
  switch (src.type) {
    case "greenhouse": return { roles: await greenhouse(src.slug) };
    case "lever": return { roles: await lever(src.slug) };
    case "ashby": return { roles: await ashby(src.slug) };
    case "smartrecruiters": return { roles: await smartrecruiters(src.slug) };
    case "workday": return workday(src);
    case "amazon": return { roles: await amazon() };
  }
}

const cache = new Map<string, { at: number; value: Promise<JobsResult> }>();

/** Normalised openings for a company, newest first, cached for 15 minutes (and shared by concurrent callers). */
export function openingsFor(companyId: string, src: JobSource): Promise<JobsResult> {
  const hit = cache.get(companyId);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const value = fetchRaw(src).then(({ roles, partial }) => {
    const tagged = roles
      .map((r) => ({ ...r, tech: isTechRole(r), early: isEarlyCareer(r), india: inIndia(r.location) }))
      .sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0));
    return { source: src.type, fetchedAt: Date.now(), total: tagged.length, roles: tagged.slice(0, MAX_ROLES), partial } satisfies JobsResult;
  });
  cache.set(companyId, { at: Date.now(), value });
  // a list missing some searches (rate limited) is kept for a minute only, so the next visit retries
  value.then((r) => {
    const e = cache.get(companyId);
    if (r.partial && e && e.value === value) e.at = Date.now() - (TTL - 60_000);
  }).catch(() => {});
  value.catch(() => cache.delete(companyId)); // a failure is not cached
  return value;
}

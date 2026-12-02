// Which job postings matter to a CS student. Used by the server (to tag roles) and by tests.

export interface RoleLike {
  title: string;
  team?: string;
}

// Departments and titles that are never software roles, even when they say "intern" or "analyst".
const NON_TECH =
  /talent|recruit|human resources|\bhr\b|people (partner|operations|ops)|finance|financial|lending|accounting|accountant|payroll|\btax\b|audit|compliance|legal|counsel|paralegal|sales|account (executive|manager)|business development|marketing|brand|content (writer|strategist|designer|marketing)|copywrit|communications|public relations|\bpr\b|design(er)?\b|\bux\b|\bui\/ux\b|customer (success|support|service|experience)|support (specialist|associate|agent)|operations (manager|associate|analyst)|product manager|program manager|project manager|procurement|supply chain|facilities|workplace|office manager|executive assistant|administrative|real estate|investor|learning experience|training (specialist|coordinator)|community manager|merchandis|logistics|warehouse|fulfil/i;

// Titles that name an engineering job outright.
const STRONG_TECH = /engineer|developer|\bsde\b|\bsdet\b|software|programmer|\bsre\b|devops|data scientist|research scientist|applied scientist|machine learning|\bml\b|\bai (engineer|scientist|researcher)|\bai\/ml|architect/i;
// Roles that are technical when the department is not clearly something else.
const SOFT_TECH = /data (analyst|analytics)|analytics|\bqa\b|quality assurance|test(er|ing)?\b|security (analyst|researcher)|technical (program|product)|solutions? (consultant|architect)|system(s)? (analyst|administrator)|network|cloud|database|\bdba\b/i;

/** Software, data, ML, QA and similar roles. "Talent Acquisition Intern" and "Financial Analyst" are not. */
export function isTechRole(r: RoleLike): boolean {
  const title = r.title;
  if (/talent acquisition|recruit/i.test(title)) return false;
  if (STRONG_TECH.test(title)) return !/sales engineer|support engineer/i.test(title) || /software/i.test(title);
  if (NON_TECH.test(`${title} ${r.team ?? ""}`)) return false;
  return SOFT_TECH.test(title);
}

const SENIOR = /\b(senior|sr\.?|staff|principal|lead|head|manager|director|vp|vice president|distinguished|fellow)\b|\b(ii|iii|iv|l[4-9])\b|\bsde[ -]?(2|3|ii|iii)\b|\b(2|3)\+? years/i;
const EARLY = /\b(intern(ship)?s?|graduate|grads?|new[ -]?grad|fresher|freshers|entry[ -]level|trainee|apprentice|early (career|talent)|campus|university|junior|jr\.?)\b|\bsde[ -]?(1|i|intern)\b|\b(software( development)?|systems?) engineer[ -]?(1|i)\b|\bassociate (software|engineer)|\bmember of technical staff[ -]?(1|i)\b/i;

/** Roles a fresher can apply for: internships, graduate programmes and level-one engineering jobs. */
export function isEarlyCareer(r: RoleLike): boolean {
  return EARLY.test(r.title) && !SENIOR.test(r.title.replace(/\bintern\b.*\b(lead|manager)\b/i, ""));
}

const INDIA = /\b(india|bengaluru|bangalore|hyderabad|pune|chennai|mumbai|gurugram|gurgaon|noida|delhi|kolkata|ahmedabad|kochi|coimbatore|thiruvananthapuram|remote[ -]india)\b|\bIN\b/i;
export const inIndia = (location: string) => INDIA.test(location);

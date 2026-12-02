// Functional dependencies: attribute closure, candidate keys and normal form. Attributes are single letters or
// comma-separated names; a dependency is written A->B, AB->C or "emp_id, dept -> name".
export interface FD { lhs: string[]; rhs: string[] }

/** "AB" is two attributes when the relation uses single letters; with longer names ("roll", "dept") each token is one attribute. */
const names = (s: string, whole: boolean) => {
  const t = s.trim();
  if (!t) return [];
  return (whole || t.includes(",") || /\s/.test(t) ? t.split(/[,\s]+/) : [...t]).filter(Boolean);
};

/** Parse "A->B; B->C" (or one per line). Returns the dependencies and any text that could not be read. */
export function parseFds(text: string, whole = false): { fds: FD[]; errors: string[] } {
  const fds: FD[] = [];
  const errors: string[] = [];
  for (const part of text.split(/[;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.split(/->|→/);
    if (m.length !== 2) { errors.push(part); continue; }
    const lhs = names(m[0], whole), rhs = names(m[1], whole);
    if (!lhs.length || !rhs.length) { errors.push(part); continue; }
    fds.push({ lhs, rhs });
  }
  return { fds, errors };
}

/** AB for single letters, "roll, dept" for longer names. */
export const fmt = (a: Iterable<string>) => {
  const xs = [...a];
  return xs.every((x) => x.length === 1) ? xs.join("") : xs.join(", ");
};

/** Every attribute that X determines, adding right-hand sides until nothing new appears. */
export function closure(x: Iterable<string>, fds: FD[]): Set<string> {
  const out = new Set(x);
  for (let grew = true; grew; ) {
    grew = false;
    for (const f of fds) if (f.lhs.every((a) => out.has(a)) && f.rhs.some((a) => !out.has(a))) { f.rhs.forEach((a) => out.add(a)); grew = true; }
  }
  return out;
}

const subsets = <T,>(a: T[]): T[][] => a.reduce<T[][]>((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]]);

/** Minimal sets of attributes whose closure is the whole relation. */
export function candidateKeys(attrs: string[], fds: FD[]): string[][] {
  const supers = subsets(attrs).filter((s) => s.length && closure(s, fds).size === attrs.length);
  return supers.filter((s) => !supers.some((t) => t.length < s.length && t.every((a) => s.includes(a))));
}

export type NormalForm = "BCNF" | "3NF" | "2NF" | "1NF";
export interface NormalFormReport { form: NormalForm; keys: string[][]; prime: string[]; violations: { form: "2NF" | "3NF" | "BCNF"; fd: string; why: string }[] }

export function analyse(attrs: string[], fds: FD[]): NormalFormReport {
  const keys = candidateKeys(attrs, fds);
  const prime = [...new Set(keys.flat())];
  const nonPrime = attrs.filter((a) => !prime.includes(a));
  const violations: NormalFormReport["violations"] = [];

  // 2NF: a non-prime attribute must depend on the whole of every key, not part of it
  for (const k of keys.filter((k) => k.length > 1)) {
    for (const part of subsets(k).filter((s) => s.length && s.length < k.length)) {
      const reach = closure(part, fds);
      for (const a of nonPrime) if (reach.has(a) && !part.includes(a)) violations.push({ form: "2NF", fd: `${fmt(part)} → ${a}`, why: `${a} depends on ${fmt(part)}, only part of the key ${fmt(k)}` });
    }
  }
  // 3NF and BCNF: look at every given dependency X → A
  for (const f of fds) for (const a of f.rhs.filter((r) => !f.lhs.includes(r))) {
    const isSuper = closure(f.lhs, fds).size === attrs.length;
    if (isSuper) continue;
    const text = `${fmt(f.lhs)} → ${a}`;
    if (!prime.includes(a)) violations.push({ form: "3NF", fd: text, why: `${fmt(f.lhs)} is not a key and ${a} is not a key attribute` });
    else violations.push({ form: "BCNF", fd: text, why: `${fmt(f.lhs)} is not a key (${a} is a key attribute, so 3NF allows it)` });
  }
  const has = (f: string) => violations.some((v) => v.form === f);
  const form: NormalForm = has("2NF") ? "1NF" : has("3NF") ? "2NF" : has("BCNF") ? "3NF" : "BCNF";
  return { form, keys, prime, violations };
}

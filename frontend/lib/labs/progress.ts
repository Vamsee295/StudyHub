// What a learner has done in each lab: when it was opened, which "Check yourself" answers were revealed, and how the
// practice questions went. Kept on the device and synced with the account like the other study data.
import { markChanged } from "@/lib/sync/userSync";

export const LAB_PROGRESS_KEY = "studyhub_lab_progress_v1";

export interface LabProgress {
  opened: number; // last opened, ms
  checked: number[]; // indexes of the check questions revealed
  tried: number; // practice questions answered
  right: number; // ...of which right
  streak: number; // current run of right answers
  at: number; // last activity, ms
}

export const EMPTY: LabProgress = { opened: 0, checked: [], tried: 0, right: 0, streak: 0, at: 0 };

export function loadAll(): Record<string, LabProgress> {
  try {
    const v = JSON.parse(localStorage.getItem(LAB_PROGRESS_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

export const loadLab = (slug: string): LabProgress => ({ ...EMPTY, ...loadAll()[slug] });

function update(slug: string, change: (p: LabProgress) => LabProgress) {
  const all = loadAll();
  all[slug] = { ...change({ ...EMPTY, ...all[slug] }), at: Date.now() };
  try { localStorage.setItem(LAB_PROGRESS_KEY, JSON.stringify(all)); } catch { /* not persisted */ }
  markChanged(LAB_PROGRESS_KEY);
}

export const markOpened = (slug: string) => update(slug, (p) => ({ ...p, opened: Date.now() }));
export const markChecked = (slug: string, i: number) => update(slug, (p) => (p.checked.includes(i) ? p : { ...p, checked: [...p.checked, i].sort() }));
export const markAnswered = (slug: string, right: boolean) =>
  update(slug, (p) => ({ ...p, tried: p.tried + 1, right: p.right + (right ? 1 : 0), streak: right ? p.streak + 1 : 0 }));

export type LabState = "new" | "started" | "practised";
/** new: never opened; started: opened; practised: all check questions revealed or at least 3 practice answers. */
export function stateOf(p: LabProgress | undefined, checks: number): LabState {
  if (!p || !p.opened) return "new";
  return p.checked.length >= checks || p.tried >= 3 ? "practised" : "started";
}

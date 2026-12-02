// Banker's algorithm: is the system in a safe state, and is a request safe to grant?
export interface BankersState { allocation: number[][]; max: number[][]; available: number[] }
export interface SafetyStep { process: number; workBefore: number[]; workAfter: number[] }
export interface SafetyResult { safe: boolean; sequence: number[]; steps: SafetyStep[]; stuck: number[]; need: number[][] }

export const needOf = (s: BankersState) => s.max.map((row, i) => row.map((m, j) => m - s.allocation[i][j]));
const le = (a: number[], b: number[]) => a.every((x, i) => x <= b[i]);

/** The textbook scan: pass over the processes in order, finishing every one whose need fits in what is free, until a pass finds none. */
export function safety(s: BankersState): SafetyResult {
  const need = needOf(s);
  const done = s.allocation.map(() => false);
  let work = [...s.available];
  const steps: SafetyStep[] = [];
  const sequence: number[] = [];
  for (let progress = true; progress; ) {
    progress = false;
    for (let i = 0; i < done.length; i++) {
      if (!done[i] && le(need[i], work)) {
        const after = work.map((w, j) => w + s.allocation[i][j]);
        steps.push({ process: i, workBefore: work, workAfter: after });
        work = after;
        done[i] = true;
        sequence.push(i);
        progress = true;
      }
    }
  }
  return { safe: done.every(Boolean), sequence, steps, stuck: done.flatMap((d, i) => (d ? [] : [i])), need };
}

export type RequestOutcome = { granted: true; after: SafetyResult } | { granted: false; reason: "exceeds-need" | "not-available" | "unsafe"; after?: SafetyResult };

/** Process p asks for `req`: check it is within its stated need, then free, then pretend to grant it and test safety. */
export function request(s: BankersState, p: number, req: number[]): RequestOutcome {
  const need = needOf(s);
  if (!le(req, need[p])) return { granted: false, reason: "exceeds-need" };
  if (!le(req, s.available)) return { granted: false, reason: "not-available" };
  const next: BankersState = {
    available: s.available.map((a, j) => a - req[j]),
    allocation: s.allocation.map((row, i) => (i === p ? row.map((x, j) => x + req[j]) : row)),
    max: s.max,
  };
  const after = safety(next);
  return after.safe ? { granted: true, after } : { granted: false, reason: "unsafe", after };
}

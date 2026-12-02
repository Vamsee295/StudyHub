// Disk-head scheduling: FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK over cylinder numbers 0..(cylinders - 1).
export type DiskAlgo = "FCFS" | "SSTF" | "SCAN" | "CSCAN" | "LOOK" | "CLOOK";
export interface DiskResult { path: number[]; movement: number; steps: { from: number; to: number; dist: number; jump?: boolean }[] }

type Move = { to: number; jump?: boolean };
const moves = (xs: number[]): Move[] => xs.map((to) => ({ to }));

/**
 * `up` is the direction the head is moving first. Convention used by most textbooks and GATE solutions: SCAN and C-SCAN
 * go all the way to the end of the disk, LOOK and C-LOOK only to the last request, and the return jump of the circular
 * variants counts as head movement.
 */
export function diskSchedule(requests: number[], head: number, algo: DiskAlgo, cylinders = 200, up = true): DiskResult {
  const reqs = requests.filter((r) => r >= 0 && r < cylinders);
  const lo = reqs.filter((r) => r < head).sort((a, b) => a - b); // below the head, ascending
  const hi = reqs.filter((r) => r >= head).sort((a, b) => a - b); // at or above the head, ascending
  const loDesc = [...lo].reverse(); // nearest first when going down
  const hiDesc = [...hi].reverse();
  const last = cylinders - 1;
  let order: Move[] = [];

  if (algo === "FCFS") order = moves(reqs);
  else if (algo === "SSTF") {
    const left = [...reqs];
    let at = head;
    while (left.length) {
      let k = 0;
      for (let i = 1; i < left.length; i++) if (Math.abs(left[i] - at) < Math.abs(left[k] - at)) k = i;
      at = left.splice(k, 1)[0];
      order.push({ to: at });
    }
  } else if (algo === "SCAN") {
    order = up ? [...moves(hi), ...(lo.length ? [{ to: last }] : []), ...moves(loDesc)] : [...moves(loDesc), ...(hi.length ? [{ to: 0 }] : []), ...moves(hi)];
  } else if (algo === "LOOK") {
    order = up ? moves([...hi, ...loDesc]) : moves([...loDesc, ...hi]);
  } else if (algo === "CSCAN") {
    order = up
      ? [...moves(hi), ...(lo.length ? [{ to: last }, { to: 0, jump: true }] : []), ...moves(lo)]
      : [...moves(loDesc), ...(hi.length ? [{ to: 0 }, { to: last, jump: true }] : []), ...moves(hiDesc)];
  } else {
    // CLOOK
    order = up
      ? [...moves(hi), ...(lo.length ? [{ to: lo[0], jump: true }, ...moves(lo.slice(1))] : [])]
      : [...moves(loDesc), ...(hi.length ? [{ to: hiDesc[0], jump: true }, ...moves(hiDesc.slice(1))] : [])];
  }

  const steps: DiskResult["steps"] = [];
  let at = head;
  for (const o of order) {
    steps.push({ from: at, to: o.to, dist: Math.abs(o.to - at), jump: o.jump });
    at = o.to;
  }
  return { path: [head, ...order.map((o) => o.to)], movement: steps.reduce((n, s) => n + s.dist, 0), steps };
}

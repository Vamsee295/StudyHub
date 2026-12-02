// Run: npx tsx scripts/check-labs.ts
// The lab engines against textbook answers, so the numbers a student sees match what an exam expects.
import { analyse as normalForm, candidateKeys, closure, fmt, parseFds } from "../lib/labs/fd";
import { request, safety, type BankersState } from "../lib/labs/bankers";
import { diskSchedule } from "../lib/labs/disk";
import { analyse as serial, parseSchedule } from "../lib/labs/serializability";
import { schedule } from "../lib/labs/scheduling";
import { simulatePaging } from "../lib/labs/paging";
import { parseCidr, prefixFor, subnetInfo, vlsm } from "../lib/labs/subnet";

let bad = 0, n = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  n++;
  if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.error(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); }
};

// ---- functional dependencies
const fd = (t: string) => parseFds(t).fds;
eq("closure", fmt([...closure(["A"], fd("A->B; B->C; C->D")), ].sort()), "ABCD");
eq("keys chain", candidateKeys(["A", "B", "C", "D"], fd("A->B; B->C; C->D")), [["A"]]);
eq("keys AB->C, C->B", candidateKeys(["A", "B", "C"], fd("AB->C; C->B")).map(fmt).sort(), ["AB", "AC"]);
eq("2NF transitive", normalForm(["A", "B", "C", "D"], fd("A->B; B->C; C->D")).form, "2NF");
eq("3NF not BCNF", normalForm(["A", "B", "C"], fd("AB->C; C->B")).form, "3NF");
eq("BCNF", normalForm(["A", "B", "C"], fd("A->B; A->C")).form, "BCNF");
eq("partial dependency", normalForm(["A", "B", "C"], fd("AB->C; A->C")).form, "1NF");
eq("names with commas", parseFds("emp_id, dept -> name").fds[0].lhs, ["emp_id", "dept"]);

// ---- banker's algorithm (Silberschatz example)
const bank: BankersState = {
  allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
  max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
  available: [3, 3, 2],
};
eq("banker safe sequence", safety(bank).sequence, [1, 3, 4, 0, 2]);
eq("banker request P1 (1,0,2) granted", request(bank, 1, [1, 0, 2]).granted, true);
// the textbook asks the next two requests after P1's has been granted
const afterP1: BankersState = { ...bank, available: [2, 3, 0], allocation: bank.allocation.map((r, i) => (i === 1 ? [3, 0, 2] : r)) };
eq("banker request P4 (3,3,0) not available", (request(afterP1, 4, [3, 3, 0]) as { reason: string }).reason, "not-available");
eq("banker request P0 (0,2,0) unsafe", (request(afterP1, 0, [0, 2, 0]) as { reason: string }).reason, "unsafe");
eq("banker unsafe state", safety({ ...bank, available: [0, 0, 0] }).safe, false);

// ---- disk scheduling (Silberschatz: 200 cylinders, head at 53)
const reqs = [98, 183, 37, 122, 14, 124, 65, 67];
eq("FCFS", diskSchedule(reqs, 53, "FCFS").movement, 640);
eq("SSTF", diskSchedule(reqs, 53, "SSTF").movement, 236);
eq("SCAN toward 0", diskSchedule(reqs, 53, "SCAN", 200, false).movement, 236);
eq("C-SCAN up", diskSchedule(reqs, 53, "CSCAN", 200, true).movement, 382);
eq("LOOK toward 0", diskSchedule(reqs, 53, "LOOK", 200, false).movement, 208);
eq("C-LOOK up", diskSchedule(reqs, 53, "CLOOK", 200, true).movement, 322);

// ---- serializability
const s1 = serial(parseSchedule("R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B)").ops);
eq("serializable", [s1.serializable, s1.order], [true, [1, 2]]);
const s2 = serial(parseSchedule("R1(A) R2(A) W1(A) W2(A)").ops);
eq("not serializable", [s2.serializable, s2.cycle], [false, [1, 2]]);
eq("bad token", parseSchedule("R1(A) X2(B)").errors, ["X2(B)"]);

// ---- the existing labs, on classic examples
const procs = [
  { id: "P1", arrival: 0, burst: 24, priority: 1 },
  { id: "P2", arrival: 0, burst: 3, priority: 1 },
  { id: "P3", arrival: 0, burst: 3, priority: 1 },
];
eq("FCFS avg waiting", schedule(procs, "FCFS").avgWaiting, 17);
eq("SJF avg waiting", schedule(procs, "SJF").avgWaiting, 3);
eq("RR q=4 avg waiting", Math.round(schedule(procs, "RR", 4).avgWaiting * 100) / 100, 5.67);
const ref = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
eq("Belady FIFO 3 frames", simulatePaging(ref, 3, "FIFO").faults, 9);
eq("Belady FIFO 4 frames", simulatePaging(ref, 4, "FIFO").faults, 10);
const sub = subnetInfo(parseCidr("192.168.10.77/27")!.ip, 27);
eq("subnet /27", [sub.network, sub.broadcast, sub.usableHosts], ["192.168.10.64", "192.168.10.95", 30]);

// ---- VLSM: 192.168.1.0/24 for 100, 50, 25 and 10 hosts
const v = vlsm(parseCidr("192.168.1.0/24")!.ip, 24, [{ label: "A", hosts: 10 }, { label: "B", hosts: 100 }, { label: "C", hosts: 25 }, { label: "D", hosts: 50 }]);
eq("vlsm blocks", v.allocations.map((a) => `${a.label} ${a.info.network}/${a.prefix}`), ["B 192.168.1.0/25", "D 192.168.1.128/26", "C 192.168.1.192/27", "A 192.168.1.224/28"]);
eq("vlsm used", [v.fits, v.usedAddresses], [true, 240]);
eq("vlsm spare", v.allocations.map((a) => a.spare), [26, 12, 5, 4]);
eq("vlsm does not fit", vlsm(parseCidr("192.168.1.0/25")!.ip, 25, [{ label: "A", hosts: 127 }]).fits, false);
eq("prefixFor", [prefixFor(2), prefixFor(30), prefixFor(31), prefixFor(126), prefixFor(127)], [30, 27, 26, 25, 24]);

// ---- every challenge generator: never throws, and its own answer is accepted
import { hasChallenge, isRight, makeChallenge } from "../lib/labs/challenges";
for (const slug of ["big-o", "cpu-scheduling", "page-replacement", "subnet-calculator", "capacity-estimator", "normalization", "deadlock-bankers", "disk-scheduling", "serializability"]) {
  let ok = true;
  const seen = new Set<string>();
  for (let seed = 1; seed <= 300; seed++) {
    try {
      const c = makeChallenge(slug, seed);
      seen.add(c.prompt + (c.data ?? ""));
      if (!isRight(c, String(c.answer)) || isRight(c, "")) ok = false;
    } catch (e) { ok = false; console.error(slug, seed, e); break; }
  }
  eq(`challenge ${slug}`, [hasChallenge(slug), ok, seen.size > 40], [true, true, true]);
}

if (bad) { console.error(`${bad} of ${n} lab checks failed`); process.exit(1); }
console.log(`lab checks passed (${n})`);

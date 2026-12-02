// Practice questions for every lab. Each one is generated from a seed and its answer is computed by the same engine the
// visualizer uses, so the "check" button is always right and a new question is one click away.
import { schedule, type Algorithm, type Proc } from "@/lib/labs/scheduling";
import { simulatePaging, type PagingAlgorithm } from "@/lib/labs/paging";
import { parseCidr, subnetInfo, vlsm } from "@/lib/labs/subnet";
import { analyse as normalForm, candidateKeys, fmt, type FD } from "@/lib/labs/fd";
import { safety, type BankersState } from "@/lib/labs/bankers";
import { diskSchedule, type DiskAlgo } from "@/lib/labs/disk";
import { analyse as serial, parseSchedule } from "@/lib/labs/serializability";

export interface Challenge {
  prompt: string;
  /** What the learner sees under the prompt: a table, a schedule, a list. Plain text, shown in mono. */
  data?: string;
  kind: "number" | "choice" | "text";
  options?: string[];
  answer: string | number;
  /** For numbers: how far off still counts (absolute). */
  tolerance?: number;
  explain: string;
}

/** Small seeded generator so a question can be reproduced from its number. */
export function rng(seed: number) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T,>(xs: readonly T[]) => xs[int(0, xs.length - 1)];
  return { next, int, pick };
}

export const isRight = (c: Challenge, input: string): boolean => {
  const t = input.trim();
  if (!t) return false;
  if (c.kind === "number") return Math.abs(Number(t.replace(/,/g, "")) - Number(c.answer)) <= (c.tolerance ?? 0) + 1e-9;
  return t.toLowerCase().replace(/\s+/g, "") === String(c.answer).toLowerCase().replace(/\s+/g, "");
};

const r2 = (x: number) => Math.round(x * 100) / 100;

function bigO(seed: number): Challenge {
  const r = rng(seed);
  const k = r.int(6, 12);
  const n = 2 ** k;
  const cls = r.pick(["n", "n log n", "n squared", "log n", "n cubed", "n times 10"] as const);
  const steps = cls === "n" ? n : cls === "log n" ? k : cls === "n log n" ? n * k : cls === "n cubed" ? n ** 3 : cls === "n times 10" ? 10 * n : n * n;
  const text = { n: "n", "log n": "log₂ n", "n log n": "n · log₂ n", "n squared": "n²", "n cubed": "n³", "n times 10": "10n" }[cls];
  return {
    prompt: `An algorithm takes exactly ${text} basic steps. How many steps does it take when n = ${n.toLocaleString("en-US")}?`,
    kind: "number", answer: steps,
    explain: `n = 2^${k}, so log₂ n = ${k}. ${cls === "n" ? `n = ${n}` : cls === "log n" ? `log₂ n = ${k}` : cls === "n log n" ? `n · log₂ n = ${n} × ${k} = ${steps}` : cls === "n cubed" ? `n³ = ${n}³ = ${steps}` : cls === "n times 10" ? `10n = 10 × ${n} = ${steps}` : `n² = ${n} × ${n} = ${steps}`}.`,
  };
}

function cpu(seed: number): Challenge {
  const r = rng(seed);
  const n = r.int(3, 4);
  const procs: Proc[] = Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, arrival: r.int(0, 4), burst: r.int(1, 8), priority: 1 }));
  const algo = r.pick(["FCFS", "SJF", "SRTF", "RR"] as const) as Algorithm;
  const q = r.int(2, 3);
  const res = schedule(procs, algo, q);
  const name = { FCFS: "First Come First Served", SJF: "Shortest Job First (non-preemptive)", SRTF: "Shortest Remaining Time First", RR: `Round Robin, quantum ${q}` }[algo as "FCFS" | "SJF" | "SRTF" | "RR"];
  return {
    prompt: `What is the average waiting time under ${name}? (Two decimals; waiting = turnaround − burst.)`,
    data: procs.map((p) => `${p.id}  arrives ${p.arrival}  burst ${p.burst}`).join("\n"),
    kind: "number", answer: r2(res.avgWaiting), tolerance: 0.01,
    explain: "Gantt order: " + res.gantt.map((s) => `${s.id ?? "idle"} ${s.start}-${s.end}`).join(", ") + ". Waiting times: " + res.procs.map((p) => `${p.id} = ${p.waiting}`).join(", ") + `. Average = ${r2(res.avgWaiting)}.`,
  };
}

function paging(seed: number): Challenge {
  const r = rng(seed);
  const refs = Array.from({ length: 10 }, () => r.int(1, 5));
  const frames = r.int(3, 4);
  const algo = r.pick(["FIFO", "LRU", "OPT"] as const);
  const faults = simulatePaging(refs, frames, algo as PagingAlgorithm).faults;
  return {
    prompt: `How many page faults does ${algo === "OPT" ? "Optimal" : algo} cause with ${frames} frames (all frames start empty)?`,
    data: refs.join(" "), kind: "number", answer: faults,
    explain: `Simulating ${algo} on ${refs.join(" ")} with ${frames} frames gives ${faults} faults and ${refs.length - faults} hits. Every first use of a page is a fault, because the frames start empty.`,
  };
}

/** VLSM: three groups on a /24, ask for the network address of the smallest group's block, or the prefix of the largest. */
function vlsmQuestion(r: ReturnType<typeof rng>): Challenge {
  const third = r.int(1, 250);
  const hosts = [r.int(60, 120), r.int(25, 58), r.int(5, 24)].sort(() => r.next() - 0.5);
  const names = ["Sales", "Support", "Lab"];
  const needs = hosts.map((h, i) => ({ label: names[i], hosts: h }));
  const parent = parseCidr(`192.168.${third}.0/24`)!;
  const res = vlsm(parent.ip, 24, needs);
  const smallest = [...res.allocations].sort((a, b) => a.hosts - b.hosts)[0];
  const largest = [...res.allocations].sort((a, b) => b.hosts - a.hosts)[0];
  const table = res.allocations.map((a) => `${a.label} /${a.prefix} ${a.info.network}`).join("\n");
  if (r.next() < 0.5) {
    return { prompt: `192.168.${third}.0/24 is shared by three groups: ${needs.map((n) => `${n.label} ${n.hosts} hosts`).join(", ")}. With VLSM (largest block first), what is the network address of the block given to ${smallest.label}?`, kind: "text", answer: smallest.info.network,
      explain: `Blocks, largest first:\n${table}\nEach group gets the smallest block holding its hosts + 2, placed one after another from 192.168.${third}.0.` };
  }
  return { prompt: `A group needs ${largest.hosts} hosts. With VLSM, what prefix length does its block get? (Answer like 26 for /26.)`, kind: "number", answer: largest.prefix,
    explain: `${largest.hosts} + 2 = ${largest.hosts + 2} addresses, rounded up to ${largest.info.totalAddresses} (${32 - largest.prefix} host bits), so the prefix is 32 − ${32 - largest.prefix} = /${largest.prefix}.` };
}

function subnet(seed: number): Challenge {
  const r = rng(seed);
  if (r.next() < 0.3) return vlsmQuestion(r);
  const prefix = r.int(20, 28);
  const base = [r.pick([10, 172, 192]), r.int(1, 200), r.int(1, 250), r.int(1, 250)];
  const parsed = parseCidr(`${base.join(".")}/${prefix}`)!;
  const info = subnetInfo(parsed.ip, prefix);
  const ask = r.pick(["network", "broadcast", "hosts", "first"] as const);
  const what = { network: "network address", broadcast: "broadcast address", hosts: "number of usable hosts", first: "first usable host address" }[ask];
  const answer = ask === "network" ? info.network : ask === "broadcast" ? info.broadcast : ask === "first" ? info.firstHost : info.usableHosts;
  return {
    prompt: `For ${info.address}/${prefix}, what is the ${what}?`, kind: ask === "hosts" ? "number" : "text", answer,
    explain: `Host bits = 32 − ${prefix} = ${32 - prefix}, so each block has ${info.totalAddresses} addresses. The block holding ${info.address} runs from ${info.network} to ${info.broadcast}; usable hosts = ${info.totalAddresses} − 2 = ${info.usableHosts}, from ${info.firstHost} to ${info.lastHost}.`,
  };
}

function capacity(seed: number): Challenge {
  const r = rng(seed);
  const dau = r.pick([1, 2, 5, 10, 20, 50]) * 1_000_000;
  const actions = r.pick([5, 10, 20, 40]);
  const factor = r.pick([2, 3]);
  const avg = (dau * actions) / 86_400;
  return {
    prompt: `${(dau / 1e6).toLocaleString("en-US")} million daily users each make ${actions} requests a day. Peak traffic is ${factor}× the average. About how many requests per second at peak? (Within 2%.)`,
    kind: "number", answer: Math.round(avg * factor), tolerance: Math.round(avg * factor * 0.02),
    explain: `Requests a day = ${dau.toLocaleString("en-US")} × ${actions} = ${(dau * actions).toLocaleString("en-US")}. ÷ 86,400 seconds ≈ ${Math.round(avg).toLocaleString("en-US")} per second on average. × ${factor} for the peak ≈ ${Math.round(avg * factor).toLocaleString("en-US")}.`,
  };
}

const SCHEMAS: { attrs: string[]; fds: string }[] = [
  { attrs: ["A", "B", "C", "D"], fds: "A->B; B->C; C->D" },
  { attrs: ["A", "B", "C"], fds: "AB->C; C->B" },
  { attrs: ["A", "B", "C"], fds: "A->B; A->C" },
  { attrs: ["A", "B", "C"], fds: "AB->C; A->C" },
  { attrs: ["A", "B", "C", "D"], fds: "AB->C; C->D; D->A" },
  { attrs: ["A", "B", "C", "D", "E"], fds: "A->B; BC->D; D->E" },
  { attrs: ["A", "B", "C", "D"], fds: "A->BCD; C->A" },
];

function fdLab(seed: number): Challenge {
  const r = rng(seed);
  const base = r.pick(SCHEMAS);
  // rename the attributes so the same shape does not look the same twice
  const letters = ["A", "B", "C", "D", "E", "F", "G", "H"].sort(() => r.next() - 0.5).slice(0, base.attrs.length);
  const rename = (t: string) => t.replace(/[A-E]/g, (c) => letters[c.charCodeAt(0) - 65]);
  const s = { attrs: base.attrs.map(rename), fds: rename(base.fds) };
  const fds = s.fds.split(";").map((t) => t.trim()).map((t) => { const [l, rr] = t.split("->"); return { lhs: [...l], rhs: [...rr] } as FD; });
  const rep = normalForm(s.attrs, fds);
  const keys = candidateKeys(s.attrs, fds).map(fmt).sort();
  if (r.next() < 0.5) {
    return { prompt: `R(${s.attrs.join(", ")}) with ${s.fds}. What is the highest normal form of R?`, kind: "choice", options: ["1NF", "2NF", "3NF", "BCNF"], answer: rep.form,
      explain: `Candidate keys: ${keys.join(", ")}. ${rep.violations.length ? "Violations: " + rep.violations.map((v) => `${v.fd} (${v.form}: ${v.why})`).join("; ") + "." : "Every dependency's left side is a key, so there are no violations."}` };
  }
  return { prompt: `R(${s.attrs.join(", ")}) with ${s.fds}. How many candidate keys does R have?`, kind: "number", answer: keys.length,
    explain: `The candidate keys are ${keys.join(", ")}: minimal attribute sets whose closure is every attribute.` };
}

function bankers(seed: number): Challenge {
  const r = rng(seed);
  let state: BankersState;
  let res;
  let tries = 0;
  const wantSafe = r.next() < 0.5;
  do {
    const n = 4, m = 3;
    const alloc = Array.from({ length: n }, () => Array.from({ length: m }, () => r.int(0, 3)));
    const max = alloc.map((row) => row.map((a) => a + r.int(0, 4)));
    state = { allocation: alloc, max, available: Array.from({ length: m }, () => r.int(0, 3)) };
    res = safety(state);
    tries++;
  } while (res.safe !== wantSafe && tries < 200);
  const fmtRow = (xs: number[]) => xs.join(" ");
  const data = ["     Alloc   Max   Need", ...state.allocation.map((a, i) => `P${i}   ${fmtRow(a)}     ${fmtRow(state.max[i])}   ${fmtRow(res.need[i])}`), `Available: ${fmtRow(state.available)}`].join("\n");
  return {
    prompt: "Is this state safe? (Resources A, B, C. Need = Max − Allocation.)", data, kind: "choice", options: ["safe", "unsafe"], answer: res.safe ? "safe" : "unsafe",
    explain: res.safe ? `Safe sequence: ${res.sequence.map((p) => "P" + p).join(" → ")}. Each process in turn has a need that fits in what is free, then returns its allocation.` : `Work starts at ${fmtRow(state.available)}; no remaining process (${res.stuck.map((p) => "P" + p).join(", ")}) has a need that fits, so no order lets everyone finish: the state is unsafe.`,
  };
}

function disk(seed: number): Challenge {
  const r = rng(seed);
  const reqs = Array.from(new Set(Array.from({ length: 6 }, () => r.int(0, 199))));
  const head = r.int(10, 190);
  const algo = r.pick(["FCFS", "SSTF", "SCAN", "LOOK", "CSCAN", "CLOOK"] as const) as DiskAlgo;
  const up = r.next() < 0.5;
  const res = diskSchedule(reqs, head, algo, 200, up);
  const dir = algo === "FCFS" || algo === "SSTF" ? "" : `, head moving ${up ? "toward higher" : "toward lower"} cylinders first`;
  return {
    prompt: `Disk with cylinders 0 to 199, head at ${head}${dir}. What is the total head movement under ${algo.replace("CSCAN", "C-SCAN").replace("CLOOK", "C-LOOK")}? (SCAN and C-SCAN go to the disk's end; the circular return jump counts.)`,
    data: `Requests: ${reqs.join(", ")}`, kind: "number", answer: res.movement,
    explain: `Path: ${res.path.join(" → ")}. Distances: ${res.steps.map((s) => s.dist).join(" + ")} = ${res.movement}.`,
  };
}

function serialLab(seed: number): Challenge {
  const r = rng(seed);
  let text = "";
  let rep;
  const want = r.next() < 0.5;
  for (let tries = 0; tries < 200; tries++) {
    const len = r.int(5, 7);
    text = Array.from({ length: len }, () => `${r.pick(["R", "W"])}${r.int(1, 3)}(${r.pick(["A", "B"])})`).join(" ");
    rep = serial(parseSchedule(text).ops);
    if (rep.serializable === want && rep.txns.length >= 2) break;
  }
  const res = rep!;
  return {
    prompt: "Is this schedule conflict serializable?", data: text, kind: "choice", options: ["yes", "no"], answer: res.serializable ? "yes" : "no",
    explain: `Conflicts (different transactions, same item, at least one write): ${res.edges.map((e) => `T${e.from} → T${e.to}`).join(", ") || "none"}. ${res.serializable ? `The graph has no cycle, so it is equivalent to the serial order ${res.order.map((t) => "T" + t).join(", ")}.` : `Transactions ${res.cycle!.map((t) => "T" + t).join(", ")} lie on a cycle, so no serial order matches.`}`,
  };
}

const GENERATORS: Record<string, (seed: number) => Challenge> = {
  "big-o": bigO, "cpu-scheduling": cpu, "page-replacement": paging, "subnet-calculator": subnet, "capacity-estimator": capacity,
  normalization: fdLab, "deadlock-bankers": bankers, "disk-scheduling": disk, serializability: serialLab,
};

export const hasChallenge = (slug: string) => slug in GENERATORS;
export const makeChallenge = (slug: string, seed: number): Challenge => GENERATORS[slug](seed);

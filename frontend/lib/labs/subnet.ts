// IPv4 subnet calculator and equal-size subnet splitter.
export interface SubnetInfo {
  address: string; prefix: number; mask: string; wildcard: string;
  network: string; broadcast: string; firstHost: string; lastHost: string;
  totalAddresses: number; usableHosts: number; ipClass: string; isPrivate: boolean;
}

export function parseIp(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

export const toIp = (n: number) => [24, 16, 8, 0].map((s) => (Math.floor(n / 2 ** s) % 256)).join(".");

// Unsigned 32-bit mask arithmetic without bitwise sign issues.
const maskOf = (prefix: number) => (prefix === 0 ? 0 : (2 ** 32 - 2 ** (32 - prefix)));

export function parseCidr(input: string): { ip: number; prefix: number } | null {
  const m = input.trim().match(/^([\d.]+)\s*\/\s*(\d{1,2})$/);
  if (!m) return null;
  const ip = parseIp(m[1]);
  const prefix = Number(m[2]);
  if (ip === null || prefix > 32) return null;
  return { ip, prefix };
}

export function subnetInfo(ip: number, prefix: number): SubnetInfo {
  const size = 2 ** (32 - prefix);
  const network = Math.floor(ip / size) * size;
  const broadcast = network + size - 1;
  // RFC 3021: /31 links use both addresses; /32 is a single host.
  const usable = prefix === 32 ? 1 : prefix === 31 ? 2 : size - 2;
  const first = prefix >= 31 ? network : network + 1;
  const last = prefix >= 31 ? broadcast : broadcast - 1;
  const firstOctet = Math.floor(ip / 2 ** 24);
  const ipClass = firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D (multicast)" : "E (reserved)";
  const inRange = (base: string, bits: number) => {
    const b = parseIp(base)!;
    const s = 2 ** (32 - bits);
    return Math.floor(ip / s) * s === b;
  };
  return {
    address: toIp(ip), prefix,
    mask: toIp(maskOf(prefix)), wildcard: toIp(2 ** 32 - 1 - maskOf(prefix)),
    network: toIp(network), broadcast: toIp(broadcast),
    firstHost: toIp(first), lastHost: toIp(last),
    totalAddresses: size, usableHosts: usable, ipClass,
    isPrivate: inRange("10.0.0.0", 8) || inRange("172.16.0.0", 12) || inRange("192.168.0.0", 16),
  };
}

/** Split a network into 2^k equal subnets of the new prefix (capped for display). */
export function splitSubnet(ip: number, prefix: number, newPrefix: number, limit = 64): SubnetInfo[] {
  if (newPrefix < prefix || newPrefix > 32) return [];
  const base = Math.floor(ip / 2 ** (32 - prefix)) * 2 ** (32 - prefix);
  const step = 2 ** (32 - newPrefix);
  const count = Math.min(2 ** (newPrefix - prefix), limit);
  return Array.from({ length: count }, (_, i) => subnetInfo(base + i * step, newPrefix));
}

export interface VlsmNeed { label: string; hosts: number }
export interface VlsmAllocation { label: string; hosts: number; prefix: number; info: SubnetInfo; spare: number }
export interface VlsmResult { allocations: VlsmAllocation[]; fits: boolean; usedAddresses: number; totalAddresses: number; problem?: string }

/** Smallest prefix whose block holds `hosts` devices plus the network and broadcast addresses (a /31 or /32 only when asked for 2 or 1 on a link). */
export const prefixFor = (hosts: number) => 32 - Math.ceil(Math.log2(hosts + 2));

/**
 * Variable-length subnet masks: give each requirement a block just big enough, largest first so every block starts on
 * its own boundary, one after another from the start of the parent network.
 */
export function vlsm(ip: number, prefix: number, needs: VlsmNeed[]): VlsmResult {
  const size = 2 ** (32 - prefix);
  const base = Math.floor(ip / size) * size;
  const sorted = [...needs].sort((a, b) => b.hosts - a.hosts);
  const out: VlsmAllocation[] = [];
  let next = base;
  for (const n of sorted) {
    if (!Number.isInteger(n.hosts) || n.hosts < 1) return { allocations: out, fits: false, usedAddresses: next - base, totalAddresses: size, problem: `${n.label}: hosts must be a whole number of at least 1.` };
    const p = prefixFor(n.hosts);
    if (p < prefix) return { allocations: out, fits: false, usedAddresses: next - base, totalAddresses: size, problem: `${n.label} needs ${n.hosts} hosts, more than the whole /${prefix} network can hold.` };
    const block = 2 ** (32 - p);
    if (next + block > base + size) return { allocations: out, fits: false, usedAddresses: next - base, totalAddresses: size, problem: `Out of space at ${n.label}: the blocks so far use ${next - base} of ${size} addresses and it needs ${block} more.` };
    const info = subnetInfo(next, p);
    out.push({ label: n.label, hosts: n.hosts, prefix: p, info, spare: info.usableHosts - n.hosts });
    next += block;
  }
  return { allocations: out, fits: true, usedAddresses: next - base, totalAddresses: size };
}

"use client";

import { useState } from "react";
import { LabShell, cardCls, inputCls } from "@/components/labs/LabShell";
import { subnetContent } from "@/components/labs/theory/SubnetTheory";
import { parseCidr, splitSubnet, subnetInfo, vlsm, type VlsmNeed } from "@/lib/labs/subnet";
import { num, plural } from "@/lib/labs/format";

const toBinary = (ip: string) => ip.split(".").map((o) => Number(o).toString(2).padStart(8, "0")).join(".");

export default function SubnetLab() {
  const [cidr, setCidr] = useState("192.168.10.77/27");
  const parsed = parseCidr(cidr);
  const info = parsed ? subnetInfo(parsed.ip, parsed.prefix) : null;
  const [needs, setNeeds] = useState<{ label: string; hosts: string }[]>([
    { label: "Sales", hosts: "100" }, { label: "Engineering", hosts: "50" }, { label: "Support", hosts: "25" }, { label: "Lab", hosts: "10" },
  ]);
  const [splitTo, setSplitTo] = useState(parsed ? Math.min(32, parsed.prefix + 2) : 26);
  // Keep the split prefix valid when the CIDR's own prefix changes.
  const split = parsed ? Math.min(32, Math.max(splitTo, parsed.prefix)) : splitTo;
  const subnets = parsed ? splitSubnet(parsed.ip, parsed.prefix, split) : [];
  const totalSplits = parsed ? 2 ** (split - parsed.prefix) : 0;

  const vlsmInput: VlsmNeed[] = needs.map((n, i) => ({ label: n.label.trim() || `Group ${i + 1}`, hosts: /^\d+$/.test(n.hosts.trim()) ? Number(n.hosts) : 0 }));
  const vlsmResult = parsed ? vlsm(parsed.ip, parsed.prefix, vlsmInput) : null;
  const setNeed = (i: number, patch: Partial<{ label: string; hosts: string }>) => setNeeds((cur) => cur.map((n, k) => (k === i ? { ...n, ...patch } : n)));

  const rows: [string, string][] = info ? [
    ["Network address", info.network], ["Broadcast address", info.broadcast],
    ["First usable host", info.firstHost], ["Last usable host", info.lastHost],
    ["Subnet mask", `${info.mask}  (/${info.prefix})`], ["Wildcard mask", info.wildcard],
    ["Total addresses", num(info.totalAddresses)], ["Usable hosts", num(info.usableHosts)],
    ["Class (historical)", info.ipClass], ["Private (RFC 1918)", info.isPrivate ? "Yes" : "No"],
  ] : [];

  return (
    <LabShell slug="subnet-calculator" content={subnetContent}>
      <section className={cardCls}>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink max-w-md">
          IPv4 address with prefix (CIDR)
          <input value={cidr} onChange={(e) => setCidr(e.target.value)} className={`${inputCls} font-mono`} spellCheck={false} autoComplete="off"
            aria-invalid={!parsed} aria-describedby="cidr-help" />
        </label>
        <p id="cidr-help" role={parsed ? undefined : "alert"} className={`text-[12px] mt-1.5 ${parsed ? "text-mute" : "text-danger"}`}>
          {parsed ? "For example 10.0.5.0/23 or 172.16.4.9/20." : "Enter four numbers from 0 to 255 and a prefix from 0 to 32, like 192.168.1.0/24."}
        </p>
      </section>

      {info && (
        <>
          <section className={cardCls}>
            <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-hair/60 py-1.5">
                  <dt className="text-[13px] text-body">{k}</dt>
                  <dd className="text-[14px] font-mono tabular-nums text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {info.prefix >= 31 && (
              <p className="text-[12px] text-mute mt-3">/31 networks use both addresses for point-to-point links (RFC 3021); /32 is a single host.</p>
            )}
          </section>

          <section className={cardCls}>
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink mb-3">In binary</h2>
            <div className="overflow-x-auto font-mono text-[13px] tabular-nums leading-7">
              {[["Address", info.address], ["Mask", info.mask], ["Network", info.network]].map(([k, v]) => {
                const bits = toBinary(v);
                let seen = 0;
                return (
                  <div key={k} className="flex gap-4 whitespace-nowrap">
                    <span className="w-20 text-mute font-sans text-[12px]">{k}</span>
                    <span>{[...bits].map((ch, i) => {
                      if (ch === ".") return <span key={i} className="text-mute">.</span>;
                      const isNet = seen++ < info.prefix;
                      return <span key={i} className={isNet ? "text-accent-ink font-bold" : "text-body"}>{ch}</span>;
                    })}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-[12px] text-mute mt-2">Highlighted bits are the network part ({info.prefix} bits); the rest identify hosts.</p>
          </section>

          <section className={cardCls}>
            <div className="flex flex-wrap items-end gap-4 mb-3">
              <h2 className="text-[12px] font-bold uppercase tracking-wider text-ink">Split into equal subnets</h2>
              <label className="flex items-center gap-2 text-[13px] text-ink">
                New prefix /
                <input type="number" min={info.prefix} max={32} value={split} onChange={(e) => setSplitTo(Math.min(32, Math.max(info.prefix, Number(e.target.value) || info.prefix)))} className={`${inputCls} w-20`} />
              </label>
              <span className="text-[13px] text-body tabular-nums">{plural(totalSplits, "subnet")} of {plural(subnets[0]?.usableHosts ?? 0, "usable host")}</span>
            </div>
            <div className="overflow-x-auto max-h-80">
              <table className="w-full text-left text-[13px] font-mono tabular-nums">
                <thead><tr className="border-b border-hair text-body font-sans"><th className="py-1.5 pr-4 font-semibold">#</th><th className="py-1.5 pr-4 font-semibold">Network</th><th className="py-1.5 pr-4 font-semibold">Host range</th><th className="py-1.5 font-semibold">Broadcast</th></tr></thead>
                <tbody>
                  {subnets.map((s, i) => (
                    <tr key={s.network} className="border-b border-hair/60 text-ink">
                      <td className="py-1.5 pr-4 text-mute">{i + 1}</td><td className="py-1.5 pr-4">{s.network}/{s.prefix}</td>
                      <td className="py-1.5 pr-4">{s.firstHost} – {s.lastHost}</td><td className="py-1.5">{s.broadcast}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalSplits > subnets.length && <p className="text-[12px] text-mute mt-2">Showing the first {subnets.length} of {num(totalSplits)}.</p>}
          </section>

          <section className={cardCls} aria-labelledby="vlsm-h">
            <h2 id="vlsm-h" className="text-[12px] font-bold uppercase tracking-wider text-ink">VLSM: give each group the block it needs</h2>
            <p className="mt-1 text-[13px] text-body">Uses the network above ({info.network}/{info.prefix}). Each group gets the smallest block that holds its hosts plus 2, largest first.</p>
            <ul className="mt-3 flex flex-col gap-2">
              {needs.map((n, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2">
                  <input value={n.label} onChange={(e) => setNeed(i, { label: e.target.value })} aria-label={`Group ${i + 1} name`} className={`${inputCls} w-44`} placeholder={`Group ${i + 1}`} />
                  <input value={n.hosts} onChange={(e) => setNeed(i, { hosts: e.target.value })} inputMode="numeric" aria-label={`Hosts needed by ${n.label || `group ${i + 1}`}`} className={`${inputCls} w-28 font-mono`} />
                  <span className="text-[13px] text-mute">hosts</span>
                  <button type="button" onClick={() => setNeeds((cur) => cur.filter((_, k) => k !== i))} disabled={needs.length <= 1} className="rounded-lg border-[1.5px] border-hair px-2.5 py-1 text-[12.5px] disabled:opacity-40" aria-label={`Remove ${n.label || `group ${i + 1}`}`}>Remove</button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setNeeds((cur) => [...cur, { label: `Group ${cur.length + 1}`, hosts: "10" }])} disabled={needs.length >= 8} className="mt-2 rounded-lg border-[1.5px] border-hair px-3 py-1 text-[13px] font-medium disabled:opacity-40">+ Add a group</button>

            {vlsmResult && vlsmResult.problem && <p role="alert" className="mt-3 text-[13.5px] text-danger">{vlsmResult.problem}</p>}
            {vlsmResult && vlsmResult.allocations.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-[13px] font-mono tabular-nums">
                  <thead><tr className="border-b border-hair font-sans text-body">{["Group", "Needs", "Block", "Network", "Usable range", "Broadcast", "Spare"].map((h) => <th key={h} className="py-1.5 pr-4 font-semibold">{h}</th>)}</tr></thead>
                  <tbody>
                    {vlsmResult.allocations.map((a) => (
                      <tr key={a.label + a.info.network} className="border-b border-hair/60 text-ink">
                        <td className="py-1.5 pr-4 font-sans">{a.label}</td><td className="py-1.5 pr-4">{num(a.hosts)}</td>
                        <td className="py-1.5 pr-4">/{a.prefix} ({num(a.info.totalAddresses)})</td><td className="py-1.5 pr-4">{a.info.network}</td>
                        <td className="py-1.5 pr-4">{a.info.firstHost} – {a.info.lastHost}</td><td className="py-1.5 pr-4">{a.info.broadcast}</td><td className="py-1.5">{num(a.spare)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {vlsmResult && vlsmResult.fits && (
              <p className="mt-3 text-[13px] text-body">
                Uses {num(vlsmResult.usedAddresses)} of {num(vlsmResult.totalAddresses)} addresses; {num(vlsmResult.totalAddresses - vlsmResult.usedAddresses)} left free after the last block.
              </p>
            )}
          </section>
        </>
      )}
    </LabShell>
  );
}

// Conflict serializability: the precedence graph of a schedule written like "R1(A) W1(A) R2(A) W2(B)".
export interface Op { txn: number; kind: "R" | "W"; item: string; index: number }
export interface Edge { from: number; to: number; because: string }
export interface SerialReport { ops: Op[]; txns: number[]; edges: Edge[]; serializable: boolean; order: number[]; cycle: number[] | null }

export function parseSchedule(text: string): { ops: Op[]; errors: string[] } {
  const ops: Op[] = [];
  const errors: string[] = [];
  for (const tok of text.trim().split(/[\s;,]+/).filter(Boolean)) {
    const m = tok.match(/^([RW])(\d+)\(([A-Za-z_]\w*)\)$/i);
    if (!m) { errors.push(tok); continue; }
    ops.push({ kind: m[1].toUpperCase() as "R" | "W", txn: Number(m[2]), item: m[3], index: ops.length });
  }
  return { ops, errors };
}

export function analyse(ops: Op[]): SerialReport {
  const txns = [...new Set(ops.map((o) => o.txn))].sort((a, b) => a - b);
  const edges: Edge[] = [];
  for (let i = 0; i < ops.length; i++) {
    for (let j = i + 1; j < ops.length; j++) {
      const a = ops[i], b = ops[j];
      if (a.txn !== b.txn && a.item === b.item && (a.kind === "W" || b.kind === "W") && !edges.some((e) => e.from === a.txn && e.to === b.txn)) {
        edges.push({ from: a.txn, to: b.txn, because: `${a.kind}${a.txn}(${a.item}) comes before ${b.kind}${b.txn}(${b.item})` });
      }
    }
  }
  // Kahn's algorithm: peel off transactions with no incoming edge; whatever is left lies on or behind a cycle
  const indeg = new Map(txns.map((t) => [t, 0]));
  for (const e of edges) indeg.set(e.to, indeg.get(e.to)! + 1);
  const order: number[] = [];
  const ready = txns.filter((t) => indeg.get(t) === 0);
  while (ready.length) {
    const t = ready.shift()!;
    order.push(t);
    for (const e of edges.filter((x) => x.from === t)) {
      indeg.set(e.to, indeg.get(e.to)! - 1);
      if (indeg.get(e.to) === 0) ready.push(e.to);
    }
  }
  const serializable = order.length === txns.length;
  return { ops, txns, edges, serializable, order: serializable ? order : [], cycle: serializable ? null : txns.filter((t) => !order.includes(t)) };
}

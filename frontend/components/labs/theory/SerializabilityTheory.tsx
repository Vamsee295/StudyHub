import { Analogy, Formula, Step, Terms, Worked, type LabContent } from "@/components/labs/LabTheory";
import { analyse, parseSchedule } from "@/lib/labs/serializability";

const GOOD = "R1(A) W1(A) R2(A) W2(A) R1(B) W1(B) R2(B) W2(B)";
const BAD = "R1(A) R2(A) W1(A) W2(A)";
const good = analyse(parseSchedule(GOOD).ops);
const bad = analyse(parseSchedule(BAD).ops);

function Theory() {
  return (
    <>
      <Step n={1} title="Many transactions at once">
        <p>
          A database runs many <strong>transactions</strong> at the same time. A <strong>schedule</strong> is the exact order in which their reads and writes
          happen. Interleaving gives speed, but it can also give wrong answers: two transactions can both read a balance, both add to it, and one update
          is lost.
        </p>
        <Analogy>two people editing the same shared document at the same time. It is only safe if the result matches what you would get if they took turns.</Analogy>
        <p>
          That is the whole idea. A schedule is <strong>serializable</strong> if its result is always the same as running the transactions one after another
          in some order.
        </p>
      </Step>

      <Step n={2} title="Reading a schedule">
        <p>
          We write <code className="rounded bg-paper-2 px-1 font-mono">R1(A)</code> for &quot;transaction 1 reads item A&quot; and{" "}
          <code className="rounded bg-paper-2 px-1 font-mono">W2(B)</code> for &quot;transaction 2 writes item B&quot;. The schedule is read left to right.
        </p>
        <Terms
          items={[
            ["Conflict", "Two operations conflict when they come from different transactions, touch the same item, and at least one is a write."],
            ["Conflicting pairs", "Read–write, write–read and write–write on the same item. Two reads never conflict."],
            ["Conflict equivalent", "Two schedules are conflict equivalent if every conflicting pair appears in the same order in both."],
            ["Conflict serializable", "Conflict equivalent to some serial schedule."],
          ]}
        />
      </Step>

      <Step n={3} title="The precedence graph test">
        <p>This is the exam method. It is quick and always gives the answer for conflict serializability:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Draw one node for each transaction.</li>
          <li>For every conflicting pair where the first operation is Ti&apos;s and the later one is Tj&apos;s, draw an arrow <strong>Ti → Tj</strong>.</li>
          <li>If the graph has a <strong>cycle</strong>, the schedule is not conflict serializable. If it has no cycle, it is, and a topological order of the nodes is an equivalent serial schedule.</li>
        </ol>
        <Formula>serializable ⇔ the precedence graph has no cycle</Formula>
        <Worked title={GOOD}>
          <p>
            T1 touches A and B first; every conflict points the same way. Edges: {good.edges.map((e) => `T${e.from} → T${e.to}`).join(", ")}. No cycle, so the
            schedule is serializable, equivalent to <strong>{good.order.map((t) => "T" + t).join(" then ")}</strong>.
          </p>
        </Worked>
        <Worked title={BAD}>
          <p>
            R1(A) comes before W2(A), giving T1 → T2. R2(A) comes before W1(A), giving T2 → T1. Edges: {bad.edges.map((e) => `T${e.from} → T${e.to}`).join(", ")}.
            That is a cycle, so the schedule is <strong>not</strong> serializable. It is the classic lost update.
          </p>
        </Worked>
      </Step>

      <Step n={4} title="Common mistakes">
        <ul className="list-disc space-y-2 pl-5">
          <li>Drawing an edge for two reads. Reads on the same item never conflict.</li>
          <li>Drawing an edge between operations of the same transaction.</li>
          <li>Pointing the arrow the wrong way. The arrow goes from the transaction whose operation comes <em>first</em>.</li>
          <li>Saying &quot;not conflict serializable&quot; means &quot;not serializable&quot;. A rarer kind, view serializability, accepts some schedules this test rejects; exam questions say which one they mean.</li>
        </ul>
      </Step>
    </>
  );
}

export const serializabilityContent: LabContent = {
  minutes: 8,
  learn: [
    "Spot conflicting operations in a schedule",
    "Build a precedence graph and find a cycle",
    "Say whether a schedule is conflict serializable and give an equivalent serial order",
  ],
  guide: [
    "Type a schedule such as R1(A) W1(A) R2(A), or pick an example.",
    "Read the conflicts the checker found and why each is one.",
    "Look at the graph: a cycle means not serializable.",
    "If it is serializable, the serial order is shown.",
  ],
  check: [
    { q: "Do R1(A) and R2(A) conflict?", a: <>No. Both are reads. A conflict needs at least one write.</> },
    { q: "In the schedule R1(A) W2(A) W1(A), is there an edge T1 → T2, T2 → T1, or both?", a: <>Both. R1(A) before W2(A) gives T1 → T2. W2(A) before W1(A) gives T2 → T1. That is a cycle, so it is not conflict serializable.</> },
    { q: "A precedence graph has edges T1 → T2 and T1 → T3 only. Give an equivalent serial schedule.", a: <>There is no cycle. T1 must come first; T2 and T3 may follow in either order, so T1, T2, T3 and T1, T3, T2 both work.</> },
  ],
  Theory,
};

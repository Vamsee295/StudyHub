import { Analogy, Formula, Step, Terms, Worked, type LabContent } from "@/components/labs/LabTheory";
import { request, safety, type BankersState } from "@/lib/labs/bankers";

// The textbook example (Silberschatz): 5 processes, resources A, B, C.
export const BANKERS_EXAMPLE: BankersState = {
  allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
  max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
  available: [3, 3, 2],
};
const res = safety(BANKERS_EXAMPLE);
const afterP1 = request(BANKERS_EXAMPLE, 1, [1, 0, 2]);
const unsafeAsk = request({ ...BANKERS_EXAMPLE, available: [2, 3, 0], allocation: BANKERS_EXAMPLE.allocation.map((r, i) => (i === 1 ? [3, 0, 2] : r)) }, 0, [0, 2, 0]);
const P = (i: number) => `P${i}`;
const v = (a: number[]) => `(${a.join(", ")})`;

function Theory() {
  return (
    <>
      <Step n={1} title="Deadlock, and a way to avoid it">
        <p>
          A <strong>deadlock</strong> is when processes wait for each other forever: each holds something another needs. Instead of letting it happen and
          repairing it, the <strong>Banker&apos;s algorithm</strong> refuses to give out resources if doing so could lead to a deadlock later.
        </p>
        <Analogy>a bank that lends only if it can still pay every customer&apos;s full credit limit in some order, even if all of them asked for their limit.</Analogy>
        <p>It needs each process to declare in advance the most it will ever ask for. Then it can check, before every grant, that there is still a safe way out.</p>
      </Step>

      <Step n={2} title="The four things it tracks">
        <Terms
          items={[
            ["Allocation", "What each process holds right now, one row per process and one column per resource type."],
            ["Max", "The most each process may ever need, declared in advance."],
            ["Need", "What each process may still ask for: Max − Allocation."],
            ["Available", "What is free right now, in each resource type."],
          ]}
        />
        <Formula>Need[i][j] = Max[i][j] − Allocation[i][j]</Formula>
        <p>
          A <strong>safe state</strong> is one where there is an order (a <strong>safe sequence</strong>) in which every process can run to completion, even if it
          asks for its whole Need. An <strong>unsafe</strong> state does not mean deadlock has happened; it means it is no longer guaranteed to be avoidable.
        </p>
      </Step>

      <Step n={3} title="Is the state safe?">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Start with <strong>Work = Available</strong>.</li>
          <li>Find a process that has not finished and whose Need ≤ Work in every column.</li>
          <li>Pretend it runs to the end and returns what it holds: <strong>Work = Work + Allocation</strong>. Mark it finished.</li>
          <li>Repeat. If every process finishes, the state is safe and the finishing order is a safe sequence. If you get stuck, it is unsafe.</li>
        </ol>
        <Worked title="five processes, three resources">
          <p>
            Available = {v(BANKERS_EXAMPLE.available)}. The scan finishes the processes in the order{" "}
            <strong>{res.sequence.map(P).join(" → ")}</strong>. For example {P(res.steps[0].process)} needs {v(res.need[res.steps[0].process])}, which fits in{" "}
            {v(res.steps[0].workBefore)}; when it finishes, Work becomes {v(res.steps[0].workAfter)}. The state is <strong>{res.safe ? "safe" : "unsafe"}</strong>.
          </p>
          <p>Safe sequences are not unique: any valid order proves safety, and exam answers may list a different one from the scan above.</p>
        </Worked>
      </Step>

      <Step n={4} title="Should a request be granted?">
        <p>When process Pi asks for a vector Request, the system checks three things in order:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Request ≤ Need of Pi. If not, the process is asking for more than it declared: an error.</li>
          <li>Request ≤ Available. If not, Pi must wait, because the resources are not free.</li>
          <li>Pretend to grant it (Available − Request, Allocation + Request) and run the safety check. Grant it only if the new state is safe.</li>
        </ol>
        <Worked title="two requests">
          <p>
            P1 asks for {v([1, 0, 2])}: within its need, within Available, and the new state is safe, so it is{" "}
            <strong>{afterP1.granted ? "granted" : "refused"}</strong>. Later P0 asks for {v([0, 2, 0])}: the resources are free, but granting them leaves the
            system {unsafeAsk.granted ? "safe" : "unsafe"}, so it is <strong>{unsafeAsk.granted ? "granted" : "refused"}</strong>.
          </p>
        </Worked>
      </Step>

      <Step n={5} title="Common mistakes">
        <ul className="list-disc space-y-2 pl-5">
          <li>Comparing Max with Work instead of Need. It is the <em>remaining</em> need that must fit.</li>
          <li>Forgetting to add the finished process&apos;s Allocation back to Work.</li>
          <li>Comparing only one column. Every resource type must fit.</li>
          <li>Treating &quot;unsafe&quot; as &quot;deadlocked&quot;. Unsafe only means deadlock can no longer be ruled out.</li>
        </ul>
      </Step>
    </>
  );
}

export const bankersContent: LabContent = {
  minutes: 10,
  learn: [
    "Compute the Need matrix from Max and Allocation",
    "Find a safe sequence, or show that none exists",
    "Decide whether a new resource request can be granted",
  ],
  guide: [
    "Edit Allocation, Max and Available, or load an example.",
    "Check the Need matrix, then follow the safety steps one by one.",
    "Read the verdict and the safe sequence (or which processes are stuck).",
    "Try a request for one process to see if granting it keeps the system safe.",
  ],
  check: [
    { q: "A process has Max (7, 5, 3) and Allocation (0, 1, 0). What is its Need?", a: <>Need = Max − Allocation = (7 − 0, 5 − 1, 3 − 0) = (7, 4, 3).</> },
    { q: "Available is (1, 1) and every process has a Need larger than that in some column. Is the state safe?", a: <>No. No process can finish, so Work never grows. A state is safe only if at least one process can finish first, and then the others in turn.</> },
    { q: "A request is within the process's Need and within Available. Does that mean it is granted?", a: <>No. The system must also check that the state after granting is safe. A request can be free and within Need and still be refused.</> },
  ],
  Theory,
};

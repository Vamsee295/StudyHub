import { Analogy, Formula, Step, Terms, Worked, type LabContent } from "@/components/labs/LabTheory";
import { diskSchedule } from "@/lib/labs/disk";

// The textbook example (Silberschatz): 200 cylinders, head at 53.
export const DISK_EXAMPLE = { requests: [98, 183, 37, 122, 14, 124, 65, 67], head: 53, cylinders: 200 };
const at = (a: Parameters<typeof diskSchedule>[2], up = true) => diskSchedule(DISK_EXAMPLE.requests, DISK_EXAMPLE.head, a, DISK_EXAMPLE.cylinders, up);
const fcfs = at("FCFS"), sstf = at("SSTF"), scan = at("SCAN", false), cscan = at("CSCAN"), look = at("LOOK", false), clook = at("CLOOK");

function Theory() {
  return (
    <>
      <Step n={1} title="Why the order of disk requests matters">
        <p>
          A hard disk reads data with a <strong>head</strong> that moves across the platter to the right <strong>cylinder</strong> (a ring of data). Moving the
          head, called a <strong>seek</strong>, is by far the slowest part of a read. If requests arrive for cylinders 98, 183, 37, 122 and so on, the order the
          operating system serves them in decides how far the head travels.
        </p>
        <Analogy>a lift with buttons pressed on different floors. Serving them in the order pressed wastes trips; sweeping up then down serves everyone with far less travel.</Analogy>
        <Formula>total head movement = the sum of |next cylinder − current cylinder| over every move</Formula>
      </Step>

      <Step n={2} title="The six algorithms">
        <Terms
          items={[
            ["FCFS", "First come, first served: in the order requests arrived. Fair, but the head may zigzag."],
            ["SSTF", "Shortest seek time first: always the nearest request. Less movement, but far requests can starve."],
            ["SCAN (elevator)", "The head sweeps in one direction to the very end of the disk, serving requests on the way, then reverses."],
            ["C-SCAN", "Like SCAN but serves only on the way up: at the end the head jumps back to cylinder 0 and sweeps up again. Waiting times are more even."],
            ["LOOK", "SCAN that turns around at the last request instead of the disk's edge."],
            ["C-LOOK", "C-SCAN that jumps back from the last request to the first, not to the disk edges."],
          ]}
        />
        <p>
          <strong>Convention.</strong> Most textbooks and GATE solutions count the jump back in C-SCAN and C-LOOK as head movement, and send SCAN and C-SCAN all
          the way to the disk&apos;s last cylinder. This lab does the same; a question that says otherwise wins.
        </p>
      </Step>

      <Step n={3} title="One example, six answers">
        <Worked title="200 cylinders, head at 53">
          <p>
            Requests: {DISK_EXAMPLE.requests.join(", ")}. Total head movement:
          </p>
          <ul className="list-disc space-y-1 pl-5 font-mono text-[14px]">
            <li>FCFS: {fcfs.movement} (path {fcfs.path.join(" → ")})</li>
            <li>SSTF: {sstf.movement} (path {sstf.path.join(" → ")})</li>
            <li>SCAN, moving toward 0 first: {scan.movement}</li>
            <li>C-SCAN, moving up first: {cscan.movement}</li>
            <li>LOOK, moving toward 0 first: {look.movement}</li>
            <li>C-LOOK, moving up first: {clook.movement}</li>
          </ul>
          <p>
            FCFS is the worst here at {fcfs.movement}. SSTF and SCAN both reach {sstf.movement}, but SSTF can leave a far request waiting while nearer ones keep arriving.
          </p>
        </Worked>
      </Step>

      <Step n={4} title="Common mistakes">
        <ul className="list-disc space-y-2 pl-5">
          <li>Sending SCAN only to the last request. That is LOOK; SCAN goes to the disk edge.</li>
          <li>Forgetting the direction. The same requests give different totals for up-first and down-first.</li>
          <li>Leaving out the return jump in C-SCAN and C-LOOK when the question counts it.</li>
          <li>Using the wrong last cylinder: a disk with 200 cylinders ends at 199, not 200.</li>
        </ul>
      </Step>
    </>
  );
}

export const diskContent: LabContent = {
  minutes: 8,
  learn: [
    "Compute total head movement for FCFS and SSTF",
    "Trace SCAN, C-SCAN, LOOK and C-LOOK and say how they differ",
    "Choose an algorithm and explain the trade-off (distance against fairness)",
  ],
  guide: [
    "Enter the requests, the head position and the number of cylinders, or load the textbook example.",
    "Choose the direction the head is moving first.",
    "Read the comparison table for all six algorithms.",
    "Pick one to see its path drawn step by step.",
  ],
  check: [
    { q: "Head at 50, requests 10 and 90. What is the FCFS movement if 10 comes first?", a: <>|10 − 50| + |90 − 10| = 40 + 80 = 120 cylinders.</> },
    { q: "What is the difference between SCAN and LOOK?", a: <>SCAN always goes to the end of the disk before turning back. LOOK turns around at the last request in that direction, so it never travels the empty stretch.</> },
    { q: "Why can SSTF cause starvation?", a: <>It always picks the nearest request. If new requests keep arriving near the head, a request far away can wait indefinitely.</> },
  ],
  Theory,
};

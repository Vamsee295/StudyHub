// Interactive labs: browser-only simulators linked from Learn lessons.
export interface LabEntry {
  slug: string;
  title: string;
  description: string;
  icon: "chart" | "cpu" | "layers" | "network" | "gauge" | "table" | "lock" | "disk" | "graph";
  course: string;
  lessons: { subject: string; slug: string; title: string }[];
}

export const LABS: LabEntry[] = [
  {
    slug: "big-o", title: "Big-O Growth Visualizer", icon: "chart", course: "DSA",
    description: "Compare how O(1) to O(2ⁿ) grow as input size rises, and see which complexities fit a time limit.",
    lessons: [
      { subject: "dsa", slug: "big-o-notation", title: "Big-O Notation" },
      { subject: "dsa", slug: "problem-solving-framework", title: "How to Approach Any DSA Problem" },
    ],
  },
  {
    slug: "cpu-scheduling", title: "CPU Scheduling Simulator", icon: "cpu", course: "Operating Systems",
    description: "Run FCFS, SJF, SRTF, Round Robin and Priority on your own processes, with a Gantt chart and timing table.",
    lessons: [
      { subject: "os", slug: "fcfs-sjf-srtf", title: "FCFS, SJF and SRTF" },
      { subject: "os", slug: "round-robin-and-priority", title: "Round Robin and Priority Scheduling" },
    ],
  },
  {
    slug: "page-replacement", title: "Page Replacement Simulator", icon: "layers", course: "Operating Systems",
    description: "Step through FIFO, LRU and Optimal on any reference string, count faults, and reproduce Belady's anomaly.",
    lessons: [
      { subject: "os", slug: "page-replacement-algorithms", title: "Page Replacement Algorithms" },
      { subject: "os", slug: "demand-paging-page-faults", title: "Demand Paging and Page Faults" },
    ],
  },
  {
    slug: "subnet-calculator", title: "Subnet Calculator", icon: "network", course: "Computer Networks",
    description: "Turn any IPv4 CIDR into its mask, network, broadcast and host range, and split it into equal subnets.",
    lessons: [
      { subject: "computer-networks", slug: "subnet-masks-and-cidr", title: "Subnet Masks and CIDR" },
      { subject: "computer-networks", slug: "subnetting-and-vlsm", title: "Subnetting and VLSM" },
    ],
  },
  {
    slug: "capacity-estimator", title: "Capacity Estimator", icon: "gauge", course: "System Design",
    description: "Back-of-the-envelope maths for system design: QPS, storage, bandwidth and server counts from a few inputs.",
    lessons: [
      { subject: "system-design", slug: "back-of-the-envelope-estimation", title: "Back-of-the-Envelope Estimation" },
      { subject: "system-design", slug: "design-url-shortener", title: "Design a URL Shortener" },
    ],
  },
  {
    slug: "normalization", title: "Keys and Normal Forms", icon: "table", course: "DBMS",
    description: "Type a relation and its functional dependencies, then see attribute closures, candidate keys and the highest normal form, with the reason for every violation.",
    lessons: [
      { subject: "dbms", slug: "functional-dependencies", title: "Functional Dependencies" },
      { subject: "dbms", slug: "normal-forms-1nf-2nf-3nf", title: "1NF, 2NF and 3NF" },
      { subject: "dbms", slug: "bcnf-and-decomposition", title: "BCNF and Decomposition" },
    ],
  },
  {
    slug: "serializability", title: "Serializability Checker", icon: "graph", course: "DBMS",
    description: "Write a schedule of reads and writes, and see the conflicts, the precedence graph and whether an equivalent serial order exists.",
    lessons: [
      { subject: "dbms", slug: "schedules-and-serializability", title: "Schedules and Serializability" },
      { subject: "dbms", slug: "locking-and-2pl", title: "Locking and Two-Phase Locking" },
    ],
  },
  {
    slug: "deadlock-bankers", title: "Banker's Algorithm", icon: "lock", course: "Operating Systems",
    description: "Edit the allocation, maximum and available matrices, find a safe sequence step by step, and test whether a new request is safe to grant.",
    lessons: [
      { subject: "os", slug: "deadlock-prevention-and-avoidance", title: "Deadlock Prevention and Avoidance" },
      { subject: "os", slug: "deadlock-detection-and-recovery", title: "Deadlock Detection and Recovery" },
    ],
  },
  {
    slug: "disk-scheduling", title: "Disk Scheduling Simulator", icon: "disk", course: "Operating Systems",
    description: "Move the disk head with FCFS, SSTF, SCAN, C-SCAN, LOOK and C-LOOK, see the path it takes and compare the total head movement.",
    lessons: [{ subject: "os", slug: "disk-scheduling", title: "Disk Scheduling" }],
  },
];

export const labForLesson = (subject: string, lessonSlug: string) =>
  LABS.filter((l) => l.lessons.some((x) => x.subject === subject && x.slug === lessonSlug));

import { Analogy, Formula, Step, Terms, Worked, type LabContent } from "@/components/labs/LabTheory";
import { analyse, closure, fmt, parseFds } from "@/lib/labs/fd";

// Every result below is computed by the same engine the lab uses, so the theory and the visualizer cannot disagree.
const CHAIN = parseFds("A->B; B->C; C->D").fds;
const ATTRS = ["A", "B", "C", "D"];
const chainReport = analyse(ATTRS, CHAIN);
const CYCLE = parseFds("AB->C; C->B").fds;
const cycleReport = analyse(["A", "B", "C"], CYCLE);

function Theory() {
  return (
    <>
      <Step n={1} title="Why bad table design hurts">
        <p>
          Imagine one big table of students, with the student&apos;s department and the head of that department repeated on every row. Three things go wrong,
          and databases call them <strong>anomalies</strong>:
        </p>
        <Terms
          items={[
            ["Update anomaly", "The head of the department changes, so you must change it on every student's row. Miss one and the table disagrees with itself."],
            ["Insert anomaly", "You cannot record a new department until it has at least one student."],
            ["Delete anomaly", "Deleting the last student of a department also deletes the fact that the department exists."],
          ]}
        />
        <Analogy>a phone contacts list where every entry for a company repeats the company&apos;s address. Change offices and you edit fifty entries.</Analogy>
        <p>Normalization is the method for splitting a table so each fact is stored once. To do it, we first need to describe which facts determine which.</p>
      </Step>

      <Step n={2} title="Functional dependencies">
        <p>
          A <strong>functional dependency</strong> X → Y says: if two rows have the same X, they must have the same Y. Roll number → name is one: knowing the
          roll number tells you the name.
        </p>
        <Terms
          items={[
            ["Determinant", "The left side X. It decides the right side."],
            ["Trivial dependency", "X → Y where Y is part of X, like AB → A. It is always true and teaches nothing."],
            ["Closure X⁺", "Everything X determines, directly or through a chain. Start with X, then keep adding the right side of any dependency whose left side you already have."],
            ["Candidate key", "A smallest set of attributes whose closure is the whole table. It identifies a row."],
            ["Prime attribute", "An attribute that belongs to at least one candidate key. The others are non-prime."],
          ]}
        />
        <Worked title="closure of A">
          <p>
            Table R(A, B, C, D) with <strong>A → B, B → C, C → D</strong>. Start with {"{A}"}. A → B adds B. B → C adds C. C → D adds D. So A⁺ ={" "}
            <strong>{fmt([...closure(["A"], CHAIN)].sort())}</strong>, the whole table, so A is a candidate key. {fmt(["B"])} alone only reaches{" "}
            {fmt([...closure(["B"], CHAIN)].sort())}, so B is not a key.
          </p>
        </Worked>
        <Formula>X is a key when closure(X) = every attribute, and no smaller set of X works.</Formula>
      </Step>

      <Step n={3} title="The normal forms, one rule each">
        <p>Each form adds one rule, and each includes the ones before it. Assume the table is already in 1NF (every cell holds one value).</p>
        <Terms
          items={[
            ["2NF", "No non-prime attribute depends on only part of a key. This matters only when the key has two or more attributes."],
            ["3NF", "For every dependency X → A: X is a key, or A is a prime attribute. In plain words, no non-key attribute depends on another non-key attribute (a transitive dependency)."],
            ["BCNF", "For every dependency X → A: X is a key. Stricter than 3NF: the exception for prime attributes is gone."],
          ]}
        />
        <Worked title="a chain: A → B → C → D">
          <p>
            The only key is A. B → C has a left side B that is not a key and C is not prime, so 3NF fails. No key has two attributes, so 2NF holds.
            Highest form: <strong>{chainReport.form}</strong>. Fix it by splitting into R1(A, B), R2(B, C), R3(C, D).
          </p>
        </Worked>
        <Worked title="3NF but not BCNF: AB → C and C → B">
          <p>
            Keys: {cycleReport.keys.map(fmt).join(" and ")}. Every attribute is prime, so 3NF allows C → B. But C is not a key, so BCNF fails. Highest form:{" "}
            <strong>{cycleReport.form}</strong>.
          </p>
        </Worked>
      </Step>

      <Step n={4} title="Common mistakes">
        <ul className="list-disc space-y-2 pl-5">
          <li>Calling an attribute prime when it is only in a superset of a key. Prime means in a <em>minimal</em> key.</li>
          <li>Checking only the dependencies given. Candidate keys come from closures, and a dependency can be hidden in a chain.</li>
          <li>Forgetting that 2NF cannot fail for a table whose keys are all single attributes.</li>
          <li>Stopping at 3NF when the question asks about BCNF: compare each left side with the keys one more time.</li>
        </ul>
      </Step>
    </>
  );
}

export const normalizationContent: LabContent = {
  minutes: 9,
  learn: [
    "Compute the closure of an attribute set from functional dependencies",
    "Find every candidate key and tell prime from non-prime attributes",
    "Decide whether a table is in 2NF, 3NF or BCNF, and say which dependency breaks it",
  ],
  guide: [
    "Type the attributes, or pick an example.",
    "Write the dependencies as A->B; AB->C (use semicolons or new lines).",
    "Read the candidate keys and the highest normal form, with the reason.",
    "Use the closure box to test any set of attributes yourself.",
  ],
  check: [
    { q: "R(A, B, C) with A → B and B → C. What is the closure of A?", a: <>Start with A. A → B adds B; B → C adds C. A⁺ = {"{A, B, C}"}, so A is a candidate key.</> },
    { q: "In R(A, B, C) with AB → C and C → B, is the table in BCNF?", a: <>No. The candidate keys are AB and AC. The dependency C → B has left side C, which is not a key. It is still in 3NF because B is a prime attribute.</> },
    { q: "A table has the key (A, B) and the dependency A → C. Which normal form is broken?", a: <>2NF. C is non-prime and depends on A, only part of the key (A, B): a partial dependency.</> },
  ],
  Theory,
};

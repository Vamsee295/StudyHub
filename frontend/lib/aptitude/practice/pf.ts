// Aggregates every Programming Fundamentals lesson's computed-practice generator (the
// conceptual lessons live in pf-basics.ts / pf-memory.ts as CsItem banks instead, via cs.ts).
import type { Generator } from "./core";
import { operatorsIoGenerators } from "./pf-operators-io";
import { controlLoopsGenerators } from "./pf-control-loops";
import { arraysGenerators } from "./pf-arrays";
import { stringsGenerators } from "./pf-strings";
import { methodsGenerators } from "./pf-methods";
import { recursionGenerators } from "./pf-recursion";

export const pfGenerators: Record<string, Generator> = {
  ...operatorsIoGenerators,
  ...controlLoopsGenerators,
  ...arraysGenerators,
  ...stringsGenerators,
  ...methodsGenerators,
  ...recursionGenerators,
};

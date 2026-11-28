// Aggregates every DSA lesson's practice generator, split across files that mirror the
// course's own content-file split (basics / arrays / linear / nonlinear / paradigms).
import type { Generator } from "./core";
import { basicsGenerators } from "./dsa-basics";
import { arraysGenerators } from "./dsa-arrays";
import { linearGenerators } from "./dsa-linear";
import { nonlinearGenerators } from "./dsa-nonlinear";
import { paradigmsGenerators } from "./dsa-paradigms";

export const dsaGenerators: Record<string, Generator> = {
  ...basicsGenerators,
  ...arraysGenerators,
  ...linearGenerators,
  ...nonlinearGenerators,
  ...paradigmsGenerators,
};

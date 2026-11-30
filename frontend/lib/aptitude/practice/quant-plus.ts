// Upgraded Quantitative Aptitude templates (multi-step, scenario-based, mistake-driven distractors).
// Each topic's Medium/Hard (and any extra Easy) templates replace the basic ones in quant.ts; see mergeQuant().
import type { Generator } from "./core";
import { quantPlusA } from "./quant-plus-a";
import { quantPlusB } from "./quant-plus-b";
import { quantPlusC } from "./quant-plus-c";
import { quantPlusD } from "./quant-plus-d";
import { quantPlusE } from "./quant-plus-e";

const groups = [quantPlusA, quantPlusB, quantPlusC, quantPlusD, quantPlusE];

/** Later groups add templates to a lesson's levels instead of replacing earlier ones. */
export const quantPlus: Record<string, Generator> = {};
for (const g of groups) {
  for (const [lesson, gen] of Object.entries(g)) {
    const into = (quantPlus[lesson] ??= {});
    for (const level of ["Easy", "Medium", "Hard"] as const) if (gen[level]) into[level] = [...(into[level] ?? []), ...gen[level]!];
  }
}

// Upgraded Logical Reasoning templates (simulation- and enumeration-checked). Merged over the basic ones in reasoning.ts.
import type { Generator } from "./core";
import { reasoningPlusA } from "./reasoning-plus-a";
import { reasoningPlusB } from "./reasoning-plus-b";
import { reasoningPlusC } from "./reasoning-plus-c";
import { reasoningPlusD } from "./reasoning-plus-d";

const groups = [reasoningPlusA, reasoningPlusB, reasoningPlusC, reasoningPlusD];

export const reasoningPlus: Record<string, Generator> = {};
for (const g of groups) {
  for (const [lesson, gen] of Object.entries(g)) {
    const into = (reasoningPlus[lesson] ??= {});
    for (const level of ["Easy", "Medium", "Hard"] as const) if (gen[level]) into[level] = [...(into[level] ?? []), ...gen[level]!];
  }
}

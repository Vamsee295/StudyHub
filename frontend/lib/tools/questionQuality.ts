// A question that points at something the learner cannot see ("After the loop ends, why can the remaining list be
// attached directly?") is useless on its own in a drill or mock interview. Such questions stay in their lessons, where the
// code is right above them, but are kept out of the standalone tools.
const HAS_CONTEXT = /[`;{}=()\[\]<>]|\bO\(|\n/; // code, an expression or a complexity in the text itself
const POINTS_AT_HIDDEN_CONTEXT = [
  /\b(this|that|these|those) (relate|relates|happen|happens|affect|affects|differ|differs|apply|applies|change|changes|compare|compares)\b/i,
  /^(why|how|what|when|where) (does|do|did|can|could|would) (this|that|these|those)\b/i,
  /\b(after|when|once|before) the (loop|loops|iteration|iterations|pass|passes)\b/i,
  /\bthe (remaining|above|previous) (list|array|code|snippet|nodes|elements|step|loop)\b/i,
  /\b(in|from|of) the (code|snippet|example|diagram|figure|table|program) (above|below|shown)\b/i,
  /\b(the|this) (code|snippet|program) (above|below)\b/i,
];

/** True when the question refers to code, a diagram or an earlier sentence that is not part of it. */
export const needsHiddenContext = (question: string) => !HAS_CONTEXT.test(question) && POINTS_AT_HIDDEN_CONTEXT.some((r) => r.test(question));

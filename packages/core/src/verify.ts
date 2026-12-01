import type { OutcomeEvaluation, OutcomeEvaluationInput } from "./lifecycle-types.js";
import { evaluateOutcome } from "./lifecycle.js";

/**
 * Bounded Phase 9 verification slice.
 *
 * Reuses the existing `evaluateOutcome` contract. Adds one honesty rule:
 * without acceptance criteria, test/build success alone cannot prove the requested outcome.
 */
export function evaluateVerification(input: OutcomeEvaluationInput): OutcomeEvaluation {
  const evaluated = evaluateOutcome(input);
  if (evaluated.decision === "FAIL") return evaluated;

  const hasAcceptanceCriteria = input.requirements.some((r) => r.required);
  if (!hasAcceptanceCriteria) {
    return {
      decision: "UNCERTAIN",
      reasons: ["No acceptance criteria are recorded; verification evidence cannot prove the requested outcome."],
      unmetRequirements: evaluated.unmetRequirements,
      evidence: evaluated.evidence,
      nextAction: "escalate",
    };
  }

  return evaluated;
}

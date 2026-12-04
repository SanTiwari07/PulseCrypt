import type { PackageTelemetry, RiskSignal } from "@/types/scan";

export function evaluateBotMask(
  telemetry: PackageTelemetry,
  observedAt: string
): RiskSignal {
  if (telemetry.botCommitRatio === null) {
    return {
      id: "bot-mask",
      label: "Bot-Mask Activity Unavailable",
      explanation:
        "Commit authorship history was unavailable to determine whether automated bots mask human inactivity.",
      evidence: "No commit-author telemetry sampled for repository.",
      source: "heuristic",
      observedAt,
      confidence: "unavailable",
      classification: "unavailable_evidence",
      riskContribution: 0,
    };
  }

  if (telemetry.botCommitRatio >= 0.85) {
    return {
      id: "bot-mask",
      label: "Bot-Masked Maintenance Illusion",
      explanation:
        "Heuristic warning: over 85% of recent repository activity comes from automated dependency bots while human engineering commits stalled.",
      evidence: `Observed bot commit ratio: ${Math.round(telemetry.botCommitRatio * 100)}%`,
      source: "heuristic",
      observedAt,
      confidence: "heuristic",
      classification: "heuristic_warning",
      riskContribution: 15,
    };
  }

  return {
    id: "bot-mask",
    label: "Human Maintenance Activity Present",
    explanation: "Recent repository updates include non-bot maintainer commits.",
    evidence: `Observed bot commit ratio: ${Math.round(telemetry.botCommitRatio * 100)}%`,
    source: "heuristic",
    observedAt,
    confidence: "observed",
    classification: "observed_risk_indicator",
    riskContribution: 0,
  };
}

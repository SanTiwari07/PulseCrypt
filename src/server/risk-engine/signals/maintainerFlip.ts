import type { PackageTelemetry, RiskSignal } from "@/types/scan";

export function evaluateMaintainerFlip(
  telemetry: PackageTelemetry,
  observedAt: string
): RiskSignal {
  if (telemetry.maintainerChangeDetected === null) {
    return {
      id: "maintainer-flip",
      label: "Maintainer History Unavailable",
      explanation:
        "Historical release maintainer metadata was not available for comparison.",
      evidence: "Requires current and prior release maintainer lists from npm registry.",
      source: "npm-registry",
      observedAt,
      confidence: "unavailable",
      classification: "unavailable_evidence",
      riskContribution: 0,
    };
  }

  if (telemetry.maintainerChangeDetected) {
    const added = telemetry.maintainersCurrent.filter(
      (m) => !telemetry.maintainersPrevious.includes(m)
    );
    return {
      id: "maintainer-flip",
      label: "Maintainer Ownership Shift Detected",
      explanation:
        "Heuristic warning: maintainer handles changed compared to the earlier baseline release. Verify publisher legitimacy before trusting updates.",
      evidence: `Previous: [${telemetry.maintainersPrevious.join(", ") || "none"}] -> Current: [${
        telemetry.maintainersCurrent.join(", ") || "none"
      }]${added.length ? ` (Added: ${added.join(", ")})` : ""}`,
      source: "npm-registry",
      observedAt,
      confidence: "heuristic",
      classification: "heuristic_warning",
      riskContribution: 30,
    };
  }

  return {
    id: "maintainer-flip",
    label: "Consistent Maintainer Set",
    explanation: "Current maintainer handles match the inspected baseline release.",
    evidence: `Maintainers: ${telemetry.maintainersCurrent.join(", ") || "unknown"}`,
    source: "npm-registry",
    observedAt,
    confidence: "observed",
    classification: "observed_risk_indicator",
    riskContribution: 0,
  };
}

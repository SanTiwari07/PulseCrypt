import type { PackageTelemetry, ParsedDependency, RiskSignal } from "@/types/scan";

export function monthsBetween(isoDate: string, nowIso: string): number | null {
  const then = Date.parse(isoDate);
  const now = Date.parse(nowIso);
  if (Number.isNaN(then) || Number.isNaN(now)) return null;
  const diffMs = Math.max(0, now - then);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24 * 30.4375));
}

export function evaluateStaleness(
  node: ParsedDependency,
  telemetry: PackageTelemetry,
  observedAt: string
): RiskSignal {
  if (telemetry.deprecatedMessage) {
    return {
      id: "package-staleness",
      label: "Officially Deprecated on npm",
      explanation:
        "Maintainers explicitly marked this package version as deprecated on the npm registry.",
      evidence: telemetry.deprecatedMessage,
      source: "npm-registry",
      observedAt,
      confidence: "observed",
      classification: "observed_risk_indicator",
      riskContribution: 35,
    };
  }

  if (!telemetry.lastPublishIso) {
    return {
      id: "package-staleness",
      label: "Release Cadence Unavailable",
      explanation:
        "Publish timestamp could not be verified from registry metadata; safety is unconfirmed.",
      evidence: "Missing release timestamp from npm packument.",
      source: "npm-registry",
      observedAt,
      confidence: "unavailable",
      classification: "unavailable_evidence",
      riskContribution: 0,
    };
  }

  const months = monthsBetween(telemetry.lastPublishIso, observedAt) ?? 0;
  const maintainedScore = telemetry.openSsfMaintainedScore;

  // Suppress false positives on stable zero-issue tiny utilities
  const isStableMinimalUtility =
    node.dependencies.length <= 1 &&
    telemetry.osvAdvisories.length === 0 &&
    !telemetry.maintainerChangeDetected &&
    !telemetry.hasInstallScript &&
    (maintainedScore === null || maintainedScore >= 3);

  if (months >= 24 && (maintainedScore === null || maintainedScore < 3) && !isStableMinimalUtility) {
    return {
      id: "package-staleness",
      label: `Dormant ${months} Months`,
      explanation:
        "No new release in at least 24 months combined with low or missing active-maintenance signals.",
      evidence: `Last publish: ${telemetry.lastPublishIso.slice(0, 10)}; OpenSSF Maintained: ${
        maintainedScore !== null ? `${maintainedScore}/10` : "unavailable"
      }`,
      source: "npm-registry / deps.dev",
      observedAt,
      confidence: "observed",
      classification: "observed_risk_indicator",
      riskContribution: 25,
    };
  }

  if (months >= 12 && !isStableMinimalUtility) {
    return {
      id: "package-staleness",
      label: `Aging Release (${months} Months)`,
      explanation:
        "Package has not published updates in over a year; inspect upstream issue responsiveness.",
      evidence: `Last publish: ${telemetry.lastPublishIso.slice(0, 10)}`,
      source: "npm-registry",
      observedAt,
      confidence: "heuristic",
      classification: "heuristic_warning",
      riskContribution: 10,
    };
  }

  return {
    id: "package-staleness",
    label: isStableMinimalUtility && months >= 12 ? "Stable Low-Footprint Utility" : "Recently Published",
    explanation:
      isStableMinimalUtility && months >= 12
        ? "Low dependency footprint with zero OSV advisories or ownership shifts."
        : "Package received updates within the last 12 months.",
    evidence: `Last publish: ${telemetry.lastPublishIso.slice(0, 10)}`,
    source: "npm-registry",
    observedAt,
    confidence: "observed",
    classification: "observed_risk_indicator",
    riskContribution: 0,
  };
}

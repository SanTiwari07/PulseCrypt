import type { PackageTelemetry, RiskSignal } from "@/types/scan";

export function evaluateInstallScript(
  telemetry: PackageTelemetry,
  observedAt: string
): RiskSignal {
  if (telemetry.hasInstallScript === null) {
    return {
      id: "install-script",
      label: "Lifecycle Script Check Unavailable",
      explanation: "Package manifest scripts could not be inspected.",
      evidence: "Missing version manifest scripts field.",
      source: "npm-registry",
      observedAt,
      confidence: "unavailable",
      classification: "unavailable_evidence",
      riskContribution: 0,
    };
  }

  if (telemetry.hasInstallScript && telemetry.installScriptAddedInLatest) {
    return {
      id: "install-script",
      label: "Newly Added Install Lifecycle Script",
      explanation:
        "Heuristic warning: preinstall/postinstall script executes shell commands during installation and was not present in the earlier baseline. Presence alone does not prove malicious intent.",
      evidence: telemetry.installScriptSnippet ?? "install hook defined in package.json scripts",
      source: "npm-registry",
      observedAt,
      confidence: "heuristic",
      classification: "heuristic_warning",
      riskContribution: 25,
    };
  }

  if (telemetry.hasInstallScript) {
    return {
      id: "install-script",
      label: "Install Lifecycle Script Present",
      explanation:
        "Package defines an install script (also present in baseline). Review script behavior; presence alone is not proof of malice.",
      evidence: telemetry.installScriptSnippet ?? "install hook defined",
      source: "npm-registry",
      observedAt,
      confidence: "observed",
      classification: "observed_risk_indicator",
      riskContribution: 10,
    };
  }

  return {
    id: "install-script",
    label: "No Install Lifecycle Scripts",
    explanation: "No preinstall, install, or postinstall shell hooks declared.",
    evidence: "scripts.preinstall and scripts.postinstall absent.",
    source: "npm-registry",
    observedAt,
    confidence: "observed",
    classification: "observed_risk_indicator",
    riskContribution: 0,
  };
}

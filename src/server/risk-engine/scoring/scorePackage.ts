import type {
  AnalyzedPackage,
  PackageTelemetry,
  ParsedDependency,
  RiskCategory,
  RiskSignal,
} from "@/types/scan";
import { getRemediationSuggestion } from "@/server/risk-engine/evidence/remediationMap";
import { evaluateBotMask } from "@/server/risk-engine/signals/botMask";
import { evaluateInstallScript } from "@/server/risk-engine/signals/installScript";
import { evaluateMaintainerFlip } from "@/server/risk-engine/signals/maintainerFlip";
import { evaluateOsvVulnerability } from "@/server/risk-engine/signals/osvVulnerability";
import { evaluateStaleness } from "@/server/risk-engine/signals/staleness";

export function classifyRiskCategory(
  riskScore: number,
  signals: RiskSignal[],
  availability: PackageTelemetry["availability"]
): RiskCategory {
  const byId = new Map(signals.map((s) => [s.id, s]));
  const osv = byId.get("osv-vulnerability");
  const flip = byId.get("maintainer-flip");
  const script = byId.get("install-script");
  const stale = byId.get("package-staleness");
  const bot = byId.get("bot-mask");

  if (osv && osv.riskContribution > 0) return "Cursed";
  if ((flip && flip.riskContribution > 0) || (script && script.riskContribution >= 25)) {
    return "Possessed";
  }
  if (stale && stale.riskContribution >= 25) return "Zombie";
  if (bot && bot.riskContribution > 0) return "Bot-Masked";

  if (
    availability === "unavailable" ||
    (osv?.confidence === "unavailable" && stale?.confidence === "unavailable")
  ) {
    return "Unknown";
  }

  if (riskScore >= 25) return "Zombie";
  return "Healthy";
}

export function scorePackage(
  node: ParsedDependency,
  telemetry: PackageTelemetry,
  evaluatedAtIso: string
): AnalyzedPackage {
  const signals: RiskSignal[] = [
    evaluateOsvVulnerability(telemetry, evaluatedAtIso),
    evaluateStaleness(node, telemetry, evaluatedAtIso),
    evaluateMaintainerFlip(telemetry, evaluatedAtIso),
    evaluateInstallScript(telemetry, evaluatedAtIso),
    evaluateBotMask(telemetry, evaluatedAtIso),
  ];

  const rawTotal = signals.reduce((sum, s) => sum + s.riskContribution, 0);
  const riskScore = Math.max(0, Math.min(100, rawTotal));
  const category = classifyRiskCategory(riskScore, signals, telemetry.availability);

  return {
    id: node.id,
    name: node.name,
    declaredRange: node.declaredRange,
    resolvedVersion: node.resolvedVersion,
    latestVersion: telemetry.latestVersion,
    versionStatus: node.versionStatus,
    isDirect: node.isDirect,
    dependentCount: node.dependentCount,
    riskScore,
    category,
    telemetryAvailability: telemetry.availability,
    signals,
    osvAdvisories: telemetry.osvAdvisories,
    deprecatedMessage: telemetry.deprecatedMessage,
    lastPublishIso: telemetry.lastPublishIso,
    openSsfMaintainedScore: telemetry.openSsfMaintainedScore,
    repositoryUrl: telemetry.repositoryUrl,
    license: telemetry.license,
    maintainers: telemetry.maintainersCurrent,
    installScriptSnippet: telemetry.installScriptSnippet,
    remediation: riskScore >= 20 ? getRemediationSuggestion(node.name) : null,
  };
}

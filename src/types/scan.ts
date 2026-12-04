export type VersionStatus = "resolved" | "range_only" | "unknown";

export type SignalConfidence =
  | "confirmed"
  | "observed"
  | "heuristic"
  | "unavailable";

export type SignalClassification =
  | "confirmed_vulnerability"
  | "observed_risk_indicator"
  | "heuristic_warning"
  | "unavailable_evidence";

export type RiskCategory =
  | "Cursed"
  | "Possessed"
  | "Zombie"
  | "Bot-Masked"
  | "Unknown"
  | "Healthy";

export interface ParsedDependency {
  id: string;
  name: string;
  declaredRange: string | null;
  resolvedVersion: string | null;
  versionStatus: VersionStatus;
  isDirect: boolean;
  dependentCount: number;
  dependencies: string[];
}

export interface ParsedManifest {
  rootName: string;
  manifestType: "package-lock-v3" | "package-lock-v2" | "package-lock-v1" | "package-json";
  totalPackages: number;
  nodes: ParsedDependency[];
  edges: Array<{ from: string; to: string }>;
}

export interface OsvAdvisorySummary {
  id: string;
  summary: string;
  severity: "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | "UNKNOWN";
  url: string;
}

export interface PackageTelemetry {
  name: string;
  version: string | null;
  availability: "live" | "cached" | "partial" | "unavailable";
  deprecatedMessage: string | null;
  lastPublishIso: string | null;
  latestVersion: string | null;
  openSsfMaintainedScore: number | null;
  repositoryUrl: string | null;
  license: string | null;
  maintainersCurrent: string[];
  maintainersPrevious: string[];
  maintainerChangeDetected: boolean | null;
  hasInstallScript: boolean | null;
  installScriptSnippet: string | null;
  installScriptAddedInLatest: boolean | null;
  botCommitRatio: number | null;
  osvAdvisories: OsvAdvisorySummary[];
  errors: string[];
}

export interface RiskSignal {
  id:
    | "osv-vulnerability"
    | "package-staleness"
    | "maintainer-flip"
    | "install-script"
    | "bot-mask";
  label: string;
  explanation: string;
  evidence: string;
  source: string;
  observedAt: string;
  confidence: SignalConfidence;
  classification: SignalClassification;
  riskContribution: number;
}

export interface RemediationSuggestion {
  recipeId: string;
  targetReplacement: string;
  reasoning: string;
  tradeoffs: string[];
}

export interface AnalyzedPackage {
  id: string;
  name: string;
  declaredRange: string | null;
  resolvedVersion: string | null;
  latestVersion: string | null;
  versionStatus: VersionStatus;
  isDirect: boolean;
  dependentCount: number;
  riskScore: number;
  category: RiskCategory;
  telemetryAvailability: PackageTelemetry["availability"];
  signals: RiskSignal[];
  osvAdvisories: OsvAdvisorySummary[];
  deprecatedMessage: string | null;
  lastPublishIso: string | null;
  openSsfMaintainedScore: number | null;
  repositoryUrl: string | null;
  license: string | null;
  maintainers: string[];
  installScriptSnippet: string | null;
  remediation: RemediationSuggestion | null;
}

export interface ScanResponse {
  meta: {
    rootName: string;
    manifestType: ParsedManifest["manifestType"];
    totalPackages: number;
    renderedPackages: number;
    scanDurationMs: number;
    evaluatedAt: string;
    telemetryMode: "live" | "cached_fallback" | "partial_unavailable";
    isDemonstrationFixture: boolean;
    fixtureLabel: string | null;
    notices: string[];
  };
  summary: {
    cursedCve: number;
    possessed: number;
    zombie: number;
    botMasked: number;
    unknown: number;
    healthy: number;
  };
  nodes: AnalyzedPackage[];
  edges: Array<{ from: string; to: string }>;
}

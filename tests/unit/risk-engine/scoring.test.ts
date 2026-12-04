import { describe, expect, it } from "vitest";
import { scorePackage } from "@/server/risk-engine/scoring/scorePackage";
import type { PackageTelemetry, ParsedDependency } from "@/types/scan";

const NOW = "2026-12-04T19:00:00.000Z";

function makeNode(overrides: Partial<ParsedDependency> = {}): ParsedDependency {
  return {
    id: "pkg@1.0.0",
    name: "pkg",
    declaredRange: "^1.0.0",
    resolvedVersion: "1.0.0",
    versionStatus: "resolved",
    isDirect: true,
    dependentCount: 1,
    dependencies: ["sub-a", "sub-b"],
    ...overrides,
  };
}

function makeTelemetry(overrides: Partial<PackageTelemetry> = {}): PackageTelemetry {
  return {
    name: "pkg",
    version: "1.0.0",
    availability: "live",
    deprecatedMessage: null,
    lastPublishIso: "2026-09-01T00:00:00.000Z",
    latestVersion: "1.0.0",
    openSsfMaintainedScore: 8,
    repositoryUrl: "https://github.com/example/pkg",
    license: "MIT",
    maintainersCurrent: ["alice"],
    maintainersPrevious: ["alice"],
    maintainerChangeDetected: false,
    hasInstallScript: false,
    installScriptSnippet: null,
    installScriptAddedInLatest: false,
    botCommitRatio: 0.1,
    osvAdvisories: [],
    errors: [],
    ...overrides,
  };
}

describe("scorePackage deterministic risk engine", () => {
  it("scores healthy active packages as Healthy (0)", () => {
    const res = scorePackage(makeNode(), makeTelemetry(), NOW);
    expect(res.riskScore).toBe(0);
    expect(res.category).toBe("Healthy");
  });

  it("does not false-flag stable minimal zero-CVE utilities like ms", () => {
    const res = scorePackage(
      makeNode({ name: "ms", dependencies: [] }),
      makeTelemetry({
        name: "ms",
        lastPublishIso: "2022-01-01T00:00:00.000Z",
        openSsfMaintainedScore: null,
      }),
      NOW
    );
    expect(res.riskScore).toBe(0);
    expect(res.category).toBe("Healthy");
  });

  it("flags stale multi-dependency packages with low OpenSSF Maintained as Zombie", () => {
    const res = scorePackage(
      makeNode({ dependencies: ["a", "b", "c"] }),
      makeTelemetry({
        lastPublishIso: "2021-01-01T00:00:00.000Z",
        openSsfMaintainedScore: 0,
      }),
      NOW
    );
    expect(res.riskScore).toBe(25);
    expect(res.category).toBe("Zombie");
  });

  it("flags maintainer ownership flip + new postinstall as Possessed heuristic warnings", () => {
    const res = scorePackage(
      makeNode(),
      makeTelemetry({
        maintainersCurrent: ["new-owner"],
        maintainersPrevious: ["original-author"],
        maintainerChangeDetected: true,
        hasInstallScript: true,
        installScriptAddedInLatest: true,
        installScriptSnippet: "postinstall: node setup.js",
      }),
      NOW
    );
    expect(res.riskScore).toBe(55);
    expect(res.category).toBe("Possessed");
    const flip = res.signals.find((s) => s.id === "maintainer-flip");
    expect(flip?.classification).toBe("heuristic_warning");
  });

  it("flags confirmed OSV advisories as Cursed and clamps max score at 100", () => {
    const res = scorePackage(
      makeNode({ name: "request" }),
      makeTelemetry({
        name: "request",
        deprecatedMessage: "request is deprecated",
        maintainerChangeDetected: true,
        hasInstallScript: true,
        installScriptAddedInLatest: true,
        botCommitRatio: 0.95,
        osvAdvisories: [
          {
            id: "GHSA-p8p7-x288-28g6",
            summary: "SSRF in request",
            severity: "MODERATE",
            url: "https://osv.dev/vulnerability/GHSA-p8p7-x288-28g6",
          },
        ],
      }),
      NOW
    );
    expect(res.riskScore).toBe(100);
    expect(res.category).toBe("Cursed");
    expect(res.remediation?.recipeId).toBe("request-to-native-fetch");
  });

  it("treats completely unavailable telemetry as Unknown rather than Healthy", () => {
    const res = scorePackage(
      makeNode(),
      makeTelemetry({
        availability: "unavailable",
        lastPublishIso: null,
        maintainerChangeDetected: null,
        hasInstallScript: null,
        botCommitRatio: null,
        errors: ["HTTP 429 rate limited"],
      }),
      NOW
    );
    expect(res.category).toBe("Unknown");
    expect(res.signals.every((s) => s.confidence === "unavailable")).toBe(true);
  });

  it("produces identical output across repeated deterministic calls", () => {
    const n = makeNode();
    const t = makeTelemetry({ botCommitRatio: 0.92 });
    const a = scorePackage(n, t, NOW);
    const b = scorePackage(n, t, NOW);
    expect(a).toEqual(b);
  });
});

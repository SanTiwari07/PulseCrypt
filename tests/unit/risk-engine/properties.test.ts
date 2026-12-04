import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { ManifestParseError, parseNpmManifest } from "@/server/parsers/lockfile";
import { scorePackage } from "@/server/risk-engine/scoring/scorePackage";
import type { PackageTelemetry, ParsedDependency } from "@/types/scan";

const OBSERVED_AT = "2026-12-04T12:00:00.000Z";

const arbNode: fc.Arbitrary<ParsedDependency> = fc.record({
  id: fc.string({ minLength: 3, maxLength: 40 }).map((s) => `${s.replace(/\s+/g, "a")}@1.0.0`),
  name: fc.string({ minLength: 1, maxLength: 30 }).map((s) => s.replace(/\s+/g, "a") || "pkg"),
  declaredRange: fc.option(fc.constant("^1.0.0"), { nil: null }),
  resolvedVersion: fc.option(fc.constant("1.0.0"), { nil: null }),
  versionStatus: fc.constantFrom("resolved" as const, "range_only" as const, "unknown" as const),
  isDirect: fc.boolean(),
  dependentCount: fc.integer({ min: 0, max: 25 }),
  dependencies: fc.array(fc.string({ minLength: 1, maxLength: 12 }), { maxLength: 6 }),
});

const arbTelemetry: fc.Arbitrary<PackageTelemetry> = fc.record({
  name: fc.constant("prop-pkg"),
  version: fc.option(fc.constant("1.0.0"), { nil: null }),
  availability: fc.constantFrom(
    "live" as const,
    "partial" as const,
    "cached" as const,
    "unavailable" as const
  ),
  deprecatedMessage: fc.option(fc.constant("Deprecated test package"), { nil: null }),
  lastPublishIso: fc.option(
    fc.constantFrom("2026-10-01T00:00:00.000Z", "2023-01-01T00:00:00.000Z", "bad-date"),
    { nil: null }
  ),
  latestVersion: fc.option(fc.constant("1.0.0"), { nil: null }),
  openSsfMaintainedScore: fc.option(fc.integer({ min: 0, max: 10 }), { nil: null }),
  repositoryUrl: fc.option(fc.constant("https://github.com/example/repo"), { nil: null }),
  license: fc.option(fc.constant("MIT"), { nil: null }),
  maintainersCurrent: fc.array(fc.string({ minLength: 1, maxLength: 10 }), { maxLength: 4 }),
  maintainersPrevious: fc.array(fc.string({ minLength: 1, maxLength: 10 }), { maxLength: 4 }),
  maintainerChangeDetected: fc.option(fc.boolean(), { nil: null }),
  hasInstallScript: fc.option(fc.boolean(), { nil: null }),
  installScriptSnippet: fc.option(fc.constant("postinstall: node index.js"), { nil: null }),
  installScriptAddedInLatest: fc.option(fc.boolean(), { nil: null }),
  botCommitRatio: fc.option(fc.double({ min: 0, max: 1, noNaN: true }), { nil: null }),
  osvAdvisories: fc.array(
    fc.record({
      id: fc.constant("GHSA-test-0001"),
      summary: fc.constant("Generated property advisory"),
      severity: fc.constantFrom("CRITICAL" as const, "HIGH" as const, "MODERATE" as const),
      url: fc.constant("https://osv.dev/vulnerability/GHSA-test-0001"),
    }),
    { maxLength: 3 }
  ),
  errors: fc.constant([]),
});

describe("PulseCrypt Kiro Spec Correctness Properties (fast-check)", () => {
  it("PROP-1: scorePackage always returns integer riskScore within [0, 100] and stays strictly deterministic", () => {
    fc.assert(
      fc.property(arbNode, arbTelemetry, (node, tel) => {
        const first = scorePackage(node, tel, OBSERVED_AT);
        const second = scorePackage(node, tel, OBSERVED_AT);

        expect(Number.isInteger(first.riskScore)).toBe(true);
        expect(first.riskScore).toBeGreaterThanOrEqual(0);
        expect(first.riskScore).toBeLessThanOrEqual(100);
        expect(first.riskScore).toBe(second.riskScore);
        expect(first.category).toBe(second.category);
      }),
      { numRuns: 150 }
    );
  });

  it("PROP-2: unavailable telemetry with zero confirmed issues never classifies as Healthy", () => {
    fc.assert(
      fc.property(arbNode, (node) => {
        const cleanUnavailable: PackageTelemetry = {
          name: node.name,
          version: node.resolvedVersion,
          availability: "unavailable",
          deprecatedMessage: null,
          lastPublishIso: null,
          latestVersion: null,
          openSsfMaintainedScore: null,
          repositoryUrl: null,
          license: null,
          maintainersCurrent: [],
          maintainersPrevious: [],
          maintainerChangeDetected: null,
          hasInstallScript: null,
          installScriptSnippet: null,
          installScriptAddedInLatest: null,
          botCommitRatio: null,
          osvAdvisories: [],
          errors: ["timeout"],
        };
        const scored = scorePackage(node, cleanUnavailable, OBSERVED_AT);
        expect(scored.category).toBe("Unknown");
      }),
      { numRuns: 60 }
    );
  });

  it("PROP-3: declared direct dependencies retain isDirect=true across duplicate lockfile paths", () => {
    fc.assert(
      fc.property(
        fc.array(fc.stringMatching(/^[a-z][a-z0-9-]{2,12}$/), { minLength: 1, maxLength: 5 }),
        (rawNames) => {
          const unique = Array.from(new Set(rawNames));
          const packages: Record<string, { version?: string; dependencies?: Record<string, string> }> = {
            "": {
              dependencies: Object.fromEntries(unique.map((n) => [n, "^1.0.0"])),
            },
          };
          for (const n of unique) {
            packages[`node_modules/${n}`] = { version: "1.0.0" };
            packages[`node_modules/helper/node_modules/${n}`] = { version: "1.0.0" };
          }
          const parsed = parseNpmManifest(
            JSON.stringify({ name: "prop-app", lockfileVersion: 3, packages })
          );
          for (const directName of unique) {
            const match = parsed.nodes.find(
              (x) => x.name === directName && x.resolvedVersion === "1.0.0"
            );
            expect(match?.isDirect).toBe(true);
          }
        }
      ),
      { numRuns: 40 }
    );
  });

  it("PROP-4: malformed arbitrary manifest strings fail closed with ManifestParseError without crashing", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 120 }), (raw) => {
        try {
          const out = parseNpmManifest(raw);
          expect(Array.isArray(out.nodes)).toBe(true);
        } catch (err) {
          expect(err).toBeInstanceOf(ManifestParseError);
        }
      }),
      { numRuns: 100 }
    );
  });
});

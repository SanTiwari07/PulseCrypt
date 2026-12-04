import { describe, expect, it } from "vitest";
import { POST as remediationPost } from "@/app/api/remediation/route";
import { POST as scanPost } from "@/app/api/scan/route";
import { ManifestParseError, parseNpmManifest } from "@/server/parsers/lockfile";
import { scorePackage } from "@/server/risk-engine/scoring/scorePackage";
import { enrichParsedDependencies } from "@/server/services/enricher";
import { fetchNpmPackument } from "@/server/services/npm-registry/client";

describe("Extended Regression & Edge-Case Matrix", () => {
  it("parses scoped packages (@babel/core) and deduplicates hoisted/nested entries deterministically", () => {
    const manifest = JSON.stringify({
      name: "scoped-app",
      lockfileVersion: 3,
      packages: {
        "": {
          dependencies: { "@babel/core": "^7.25.0" },
        },
        "node_modules/@babel/core": {
          version: "7.25.2",
          dependencies: { "@babel/parser": "^7.25.0" },
        },
        "node_modules/@babel/parser": {
          version: "7.25.3",
        },
        "node_modules/legacy/node_modules/@babel/core": {
          version: "7.25.2",
        },
      },
    });

    const parsed = parseNpmManifest(manifest);
    const babelCore = parsed.nodes.filter((n) => n.name === "@babel/core");
    expect(babelCore).toHaveLength(1);
    expect(babelCore[0].isDirect).toBe(true);
    expect(babelCore[0].resolvedVersion).toBe("7.25.2");
  });

  it("URL-encodes scoped package names properly when querying npm registry", async () => {
    let requestedUrl = "";
    const mockFetch = (async (input: RequestInfo | URL) => {
      requestedUrl = input.toString();
      return new Response(
        JSON.stringify({
          "dist-tags": { latest: "7.25.2" },
          time: { "7.25.2": "2026-10-01T00:00:00.000Z" },
          versions: { "7.25.2": { maintainers: [{ name: "nicolo-ribaudo" }] } },
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const res = await fetchNpmPackument("@babel/core", "7.25.2", mockFetch);
    expect(res.error).toBeNull();
    expect(requestedUrl).toBe("https://registry.npmjs.org/@babel%2Fcore");
  });

  it("rejects empty or unsupported manifest structures with ManifestParseError", () => {
    const emptyObj = JSON.stringify({ name: "empty-lockfile", lockfileVersion: 99 });
    expect(() => parseNpmManifest(emptyObj)).toThrow(ManifestParseError);
  });

  it("assigns Cursed priority even with conflicting healthy maintenance metrics when OSV confirms CVE", () => {
    const scored = scorePackage(
      {
        id: "conflict-pkg@1.2.3",
        name: "conflict-pkg",
        declaredRange: "^1.2.3",
        resolvedVersion: "1.2.3",
        versionStatus: "resolved",
        isDirect: true,
        dependentCount: 2,
        dependencies: [],
      },
      {
        name: "conflict-pkg",
        version: "1.2.3",
        availability: "live",
        deprecatedMessage: null,
        lastPublishIso: "2026-11-28T00:00:00.000Z",
        latestVersion: "1.2.3",
        openSsfMaintainedScore: 10,
        repositoryUrl: "https://github.com/example/conflict",
        license: "MIT",
        maintainersCurrent: ["alice"],
        maintainersPrevious: ["alice"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptSnippet: null,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.05,
        osvAdvisories: [
          {
            id: "GHSA-crit-1",
            summary: "Critical RCE",
            severity: "CRITICAL",
            url: "https://osv.dev/vulnerability/GHSA-crit-1",
          },
        ],
        errors: [],
      },
      "2026-12-04T00:00:00.000Z"
    );

    expect(scored.category).toBe("Cursed");
    expect(scored.riskScore).toBe(30);
  });

  it("handles concurrent /api/scan requests cleanly without cross-scan state leakage", async () => {
    const reqA = new Request("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fixtureId: "mixed-signals-demo" }),
    });
    const reqB = new Request("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        manifestJson: JSON.stringify({
          name: "isolated-check",
          dependencies: { "custom-nonexistent-pkg-999": "^1.0.0" },
        }),
      }),
    });

    const [resA, resB] = await Promise.all([scanPost(reqA), scanPost(reqB)]);
    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);

    const dataA = await resA.json();
    const dataB = await resB.json();
    expect(dataA.meta.rootName).toBe("signal-calibration-sample");
    expect(dataB.meta.rootName).toBe("isolated-check");
  });

  it("surfaces HTTP 429 rate-limit failures explicitly in telemetry notices", async () => {
    const rateLimited = (async () => new Response("Too Many Requests", { status: 429 })) as typeof fetch;
    const res = await enrichParsedDependencies(
      [
        {
          id: "unknown-rate-limited@1.0.0",
          name: "unknown-rate-limited",
          declaredRange: "^1.0.0",
          resolvedVersion: "1.0.0",
          versionStatus: "resolved",
          isDirect: true,
          dependentCount: 0,
          dependencies: [],
        },
      ],
      { fetchImpl: rateLimited }
    );
    expect(res.telemetryMode).toBe("partial_unavailable");
    expect(res.notices.some((n) => n.includes("429"))).toBe(true);
  });

  it("rejects failed/invalid remediation payloads with clean HTTP 400 responses", async () => {
    const badJsonReq = new Request("http://localhost/api/remediation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ not-json",
    });
    const badRes = await remediationPost(badJsonReq);
    expect(badRes.status).toBe(400);

    const emptyPkgReq = new Request("http://localhost/api/remediation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packageName: "" }),
    });
    const emptyRes = await remediationPost(emptyPkgReq);
    expect(emptyRes.status).toBe(400);
  });
});

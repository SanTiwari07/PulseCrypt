import { describe, expect, it } from "vitest";
import { ManifestParseError, parseNpmManifest } from "@/server/parsers/lockfile";

describe("parseNpmManifest", () => {
  it("parses lockfileVersion 3 with scoped packages and reverse dependent counts", () => {
    const raw = JSON.stringify({
      name: "sample-app",
      lockfileVersion: 3,
      packages: {
        "": {
          dependencies: { express: "^4.18.2", "@scope/core": "^1.0.0" },
        },
        "node_modules/express": {
          version: "4.18.2",
          dependencies: { ms: "2.1.2" },
        },
        "node_modules/@scope/core": {
          version: "1.0.0",
          dependencies: { ms: "2.1.2" },
        },
        "node_modules/ms": {
          version: "2.1.2",
        },
      },
    });

    const parsed = parseNpmManifest(raw);
    expect(parsed.manifestType).toBe("package-lock-v3");
    expect(parsed.totalPackages).toBe(3);

    const ms = parsed.nodes.find((n) => n.name === "ms");
    expect(ms?.resolvedVersion).toBe("2.1.2");
    expect(ms?.versionStatus).toBe("resolved");
    expect(ms?.isDirect).toBe(false);
    expect(ms?.dependentCount).toBe(2);

    const scoped = parsed.nodes.find((n) => n.name === "@scope/core");
    expect(scoped?.isDirect).toBe(true);
    expect(scoped?.declaredRange).toBe("^1.0.0");
  });

  it("parses lockfileVersion 1 nested dependencies", () => {
    const raw = JSON.stringify({
      name: "legacy-v1",
      lockfileVersion: 1,
      dependencies: {
        request: {
          version: "2.88.2",
          requires: { "mime-types": "~2.1.19" },
          dependencies: {
            "mime-types": { version: "2.1.35" },
          },
        },
      },
    });

    const parsed = parseNpmManifest(raw);
    expect(parsed.manifestType).toBe("package-lock-v1");
    expect(parsed.nodes.find((n) => n.name === "request")?.isDirect).toBe(true);
    expect(parsed.nodes.find((n) => n.name === "mime-types")?.isDirect).toBe(false);
  });

  it("marks package.json semver ranges as range_only rather than pinned versions", () => {
    const raw = JSON.stringify({
      name: "range-app",
      dependencies: {
        express: "^4.18.2",
        ms: "2.1.2",
      },
    });

    const parsed = parseNpmManifest(raw);
    expect(parsed.manifestType).toBe("package-json");
    const express = parsed.nodes.find((n) => n.name === "express");
    expect(express?.resolvedVersion).toBeNull();
    expect(express?.versionStatus).toBe("range_only");
    expect(express?.declaredRange).toBe("^4.18.2");

    const ms = parsed.nodes.find((n) => n.name === "ms");
    expect(ms?.resolvedVersion).toBe("2.1.2");
    expect(ms?.versionStatus).toBe("resolved");
  });

  it("rejects empty files, malformed JSON, and Pipfile lockfiles", () => {
    expect(() => parseNpmManifest("")).toThrow(ManifestParseError);
    expect(() => parseNpmManifest("{bad")).toThrow(ManifestParseError);
    expect(() =>
      parseNpmManifest(JSON.stringify({ _meta: {}, requires: {}, packages: {} }))
    ).toThrow(ManifestParseError);
    expect(() => parseNpmManifest(JSON.stringify({ name: "empty" }))).toThrow(
      ManifestParseError
    );
  });
});

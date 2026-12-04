import { describe, expect, it } from "vitest";
import { safeJsonFetch } from "@/server/services/httpClient";
import { enrichParsedDependencies } from "@/server/services/enricher";
import type { ParsedDependency } from "@/types/scan";

function makeMockFetch(
  handler: (url: string) => Promise<Response> | Response
): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    return handler(url);
  }) as typeof fetch;
}

describe("httpClient failure scenarios", () => {
  it("handles HTTP 400, 404, 429, 500, empty body, invalid JSON, and network failure", async () => {
    const r400 = await safeJsonFetch("https://api.osv.dev/v1/querybatch", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("bad", { status: 400 })),
    });
    expect(r400.ok).toBe(false);
    expect(r400.status).toBe(400);

    const r404 = await safeJsonFetch("https://registry.npmjs.org/missing-pkg", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("not found", { status: 404 })),
    });
    expect(r404.ok).toBe(false);
    expect(r404.status).toBe(404);

    const r429 = await safeJsonFetch("https://api.deps.dev/v3/versionbatch", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("rate limited", { status: 429 })),
    });
    expect(r429.ok).toBe(false);
    expect(r429.status).toBe(429);

    const r500 = await safeJsonFetch("https://api.deps.dev/v3/versionbatch", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("error", { status: 500 })),
    });
    expect(r500.ok).toBe(false);
    expect(r500.status).toBe(500);

    const emptyRes = await safeJsonFetch("https://registry.npmjs.org/empty", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("", { status: 200 })),
    });
    expect(emptyRes.ok).toBe(false);
    expect(emptyRes.error).toContain("Empty JSON");

    const invalidJson = await safeJsonFetch("https://registry.npmjs.org/broken", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => new Response("{broken", { status: 200 })),
    });
    expect(invalidJson.ok).toBe(false);
    expect(invalidJson.error).toContain("Invalid JSON");

    const netErr = await safeJsonFetch("https://api.osv.dev/v1/querybatch", {
      maxRetries: 0,
      fetchImpl: makeMockFetch(() => {
        throw new Error("ECONNRESET");
      }),
    });
    expect(netErr.ok).toBe(false);
    expect(netErr.error).toContain("Network failure");
  });

  it("handles request timeout cleanly via AbortController", async () => {
    const slowFetch = ((_: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const err = new Error("Aborted");
          err.name = "AbortError";
          reject(err);
        });
      })) as typeof fetch;

    const timedOut = await safeJsonFetch("https://api.deps.dev/v3/versionbatch", {
      timeoutMs: 25,
      maxRetries: 0,
      fetchImpl: slowFetch,
    });
    expect(timedOut.ok).toBe(false);
    expect(timedOut.error).toContain("Request timeout");
  });
});

describe("enrichParsedDependencies resilience", () => {
  const sampleNodes: ParsedDependency[] = [
    {
      id: "request@2.88.2",
      name: "request",
      declaredRange: "^2.88.2",
      resolvedVersion: "2.88.2",
      versionStatus: "resolved",
      isDirect: true,
      dependentCount: 1,
      dependencies: [],
    },
  ];

  it("falls back to cached fixture snapshot when all live upstreams fail", async () => {
    const offlineFetch = makeMockFetch(() => new Response("unavailable", { status: 500 }));
    const res = await enrichParsedDependencies(sampleNodes, {
      fixtureId: "express-legacy",
      fetchImpl: offlineFetch,
    });
    expect(res.telemetryMode).toBe("cached_fallback");
    const reqTel = res.telemetryById.get("request@2.88.2");
    expect(reqTel?.availability).toBe("cached");
    expect(reqTel?.deprecatedMessage).toContain("deprecated");
  });

  it("marks arbitrary unknown package telemetry as unavailable on partial/total failure", async () => {
    const partialFetch = makeMockFetch((url) => {
      if (url.includes("osv.dev")) {
        return new Response(JSON.stringify({ results: [{ vulns: [] }] }), { status: 200 });
      }
      return new Response("unexpected schema", { status: 500 });
    });
    const res = await enrichParsedDependencies(
      [{ ...sampleNodes[0], id: "custom-unknown@1.0.0", name: "custom-unknown" }],
      { fetchImpl: partialFetch }
    );
    expect(res.telemetryMode).toBe("partial_unavailable");
    expect(res.notices.length).toBeGreaterThan(0);
  });
});

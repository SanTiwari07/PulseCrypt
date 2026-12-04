import { describe, expect, it } from "vitest";
import { POST as scanPost } from "@/app/api/scan/route";
import { POST as remPost } from "@/app/api/remediation/route";

describe("POST /api/scan route integration", () => {
  it("evaluates the signal-calibration fixture deterministically across all categories", async () => {
    const req = new Request("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fixtureId: "mixed-signals-demo" }),
    });
    const res = await scanPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.meta.isDemonstrationFixture).toBe(true);
    expect(data.summary.cursedCve).toBeGreaterThanOrEqual(1);
    expect(data.summary.possessed).toBeGreaterThanOrEqual(1);
    expect(data.summary.zombie).toBeGreaterThanOrEqual(1);
    expect(data.summary.botMasked).toBeGreaterThanOrEqual(1);
    expect(data.summary.healthy).toBeGreaterThanOrEqual(1);
  });

  it("returns 400 on malformed JSON or empty request body", async () => {
    const badJson = new Request("http://localhost/api/scan", {
      method: "POST",
      body: "{not-json",
    });
    expect((await scanPost(badJson)).status).toBe(400);

    const empty = new Request("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    expect((await scanPost(empty)).status).toBe(400);
  });

  it("returns 413 when Content-Length exceeds 5 MB", async () => {
    const oversized = new Request("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": "9000000" },
      body: JSON.stringify({ fixtureId: "express-legacy" }),
    });
    expect((await scanPost(oversized)).status).toBe(413);
  });

  it("serves static remediation diff preview with explicit runtime disclaimer", async () => {
    const req = new Request("http://localhost/api/remediation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packageName: "request" }),
    });
    const res = await remPost(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.diffPreview.unifiedDiff).toContain("fetch(");
    expect(body.runtimeVerificationStatus).toBe("unavailable_in_web_server");
  });
});

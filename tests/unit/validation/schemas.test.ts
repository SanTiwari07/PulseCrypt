import { describe, expect, it } from "vitest";
import { assertAllowedExternalUrl, sanitizeExternalText } from "@/lib/security/allowlist";
import { MAX_MANIFEST_BYTES, ScanRequestSchema } from "@/schemas/scan";

describe("Security allowlist & input validation", () => {
  it("allows only HTTPS requests to approved registry intelligence hosts", () => {
    expect(assertAllowedExternalUrl("https://api.deps.dev/v3/versionbatch").hostname).toBe(
      "api.deps.dev"
    );
    expect(assertAllowedExternalUrl("https://api.osv.dev/v1/querybatch").hostname).toBe(
      "api.osv.dev"
    );
    expect(assertAllowedExternalUrl("https://registry.npmjs.org/express").hostname).toBe(
      "registry.npmjs.org"
    );
    expect(() => assertAllowedExternalUrl("http://api.deps.dev/v3/versionbatch")).toThrow();
    expect(() => assertAllowedExternalUrl("https://169.254.169.254/latest/meta-data")).toThrow();
    expect(() => assertAllowedExternalUrl("https://evil.example.com/payload")).toThrow();
  });

  it("strips control characters and truncates oversized registry descriptions", () => {
    expect(sanitizeExternalText("hello\u0000world")).toBe("helloworld");
    expect(sanitizeExternalText("a".repeat(400), 20)).toBe("aaaaaaaaaaaaaaaaaaaa...");
    expect(sanitizeExternalText("   ")).toBeNull();
  });

  it("enforces ScanRequestSchema payload constraints", () => {
    expect(ScanRequestSchema.safeParse({ fixtureId: "express-legacy" }).success).toBe(true);
    expect(ScanRequestSchema.safeParse({}).success).toBe(false);
    expect(
      ScanRequestSchema.safeParse({ manifestJson: "x".repeat(MAX_MANIFEST_BYTES + 1) }).success
    ).toBe(false);
  });
});

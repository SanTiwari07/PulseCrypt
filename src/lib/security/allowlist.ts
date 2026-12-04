const ALLOWED_INTELLIGENCE_HOSTS = new Set([
  "api.deps.dev",
  "api.osv.dev",
  "registry.npmjs.org",
]);

export function assertAllowedExternalUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid external URL rejected: ${rawUrl}`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`Non-HTTPS external URL rejected: ${parsed.protocol}`);
  }
  if (!ALLOWED_INTELLIGENCE_HOSTS.has(parsed.hostname)) {
    throw new Error(`Disallowed external host rejected: ${parsed.hostname}`);
  }
  return parsed;
}

export function sanitizeExternalText(input: unknown, maxLength = 320): string | null {
  if (typeof input !== "string") return null;
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (!cleaned) return null;
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength)}...` : cleaned;
}

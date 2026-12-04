import { BoundedTtlCache } from "@/lib/cache/ttlCache";
import { sanitizeExternalText } from "@/lib/security/allowlist";
import { safeJsonFetch } from "@/server/services/httpClient";

export interface NpmPackumentTelemetry {
  latestVersion: string | null;
  lastPublishIso: string | null;
  deprecatedMessage: string | null;
  license: string | null;
  maintainersCurrent: string[];
  maintainersPrevious: string[];
  maintainerChangeDetected: boolean | null;
  hasInstallScript: boolean | null;
  installScriptSnippet: string | null;
  installScriptAddedInLatest: boolean | null;
}

interface RawNpmPackument {
  "dist-tags"?: { latest?: string };
  time?: Record<string, string>;
  license?: string | { type?: string };
  versions?: Record<
    string,
    {
      deprecated?: string;
      scripts?: Record<string, string>;
      maintainers?: Array<{ name?: string; email?: string }>;
    }
  >;
}

const packumentCache = new BoundedTtlCache<NpmPackumentTelemetry>(400, 60 * 60 * 1000);

function extractMaintainers(
  verObj?: { maintainers?: Array<{ name?: string }> }
): string[] {
  if (!verObj?.maintainers || !Array.isArray(verObj.maintainers)) return [];
  return verObj.maintainers
    .map((m) => (typeof m?.name === "string" ? m.name.trim() : ""))
    .filter(Boolean)
    .sort();
}

function extractInstallScript(
  verObj?: { scripts?: Record<string, string> }
): { has: boolean; snippet: string | null } {
  const scripts = verObj?.scripts;
  if (!scripts || typeof scripts !== "object") {
    return { has: false, snippet: null };
  }
  const hooks: string[] = [];
  for (const key of ["preinstall", "install", "postinstall"]) {
    const val = sanitizeExternalText(scripts[key], 180);
    if (val) hooks.push(`${key}: ${val}`);
  }
  return {
    has: hooks.length > 0,
    snippet: hooks.length > 0 ? hooks.join(" | ") : null,
  };
}

export async function fetchNpmPackument(
  packageName: string,
  targetVersion: string | null,
  fetchImpl?: typeof fetch
): Promise<{ data: NpmPackumentTelemetry | null; error: string | null }> {
  const cacheKey = `${packageName}@${targetVersion ?? "latest"}`;
  if (!fetchImpl) {
    const cached = packumentCache.get(cacheKey);
    if (cached) return { data: cached, error: null };
  }

  const encoded = packageName.startsWith("@")
    ? `@${encodeURIComponent(packageName.slice(1))}`
    : encodeURIComponent(packageName);

  const res = await safeJsonFetch<RawNpmPackument>(
    `https://registry.npmjs.org/${encoded}`,
    { method: "GET", fetchImpl, timeoutMs: 4500, maxRetries: 1 }
  );

  if (!res.ok || !res.data || typeof res.data !== "object") {
    return { data: null, error: res.error ?? "npm registry unavailable" };
  }

  const raw = res.data;
  const latestVersion = raw["dist-tags"]?.latest ?? null;
  const versionsMap = raw.versions ?? {};
  const orderedVersions = Object.keys(versionsMap);
  const inspectedKey =
    (targetVersion && versionsMap[targetVersion] ? targetVersion : latestVersion) ??
    orderedVersions[orderedVersions.length - 1] ??
    null;

  const inspected = inspectedKey ? versionsMap[inspectedKey] : undefined;
  const inspectedIdx = inspectedKey ? orderedVersions.indexOf(inspectedKey) : -1;
  const previousKey = inspectedIdx > 0 ? orderedVersions[inspectedIdx - 1] : null;
  const previous = previousKey ? versionsMap[previousKey] : undefined;

  const currentMaintainers = extractMaintainers(inspected);
  const previousMaintainers = extractMaintainers(previous);

  let maintainerChangeDetected: boolean | null = null;
  if (currentMaintainers.length > 0 && previousMaintainers.length > 0) {
    const added = currentMaintainers.some((m) => !previousMaintainers.includes(m));
    maintainerChangeDetected = added;
  }

  const curScript = extractInstallScript(inspected);
  const prevScript = extractInstallScript(previous);
  const installScriptAddedInLatest =
    previous !== undefined ? curScript.has && !prevScript.has : curScript.has ? null : false;

  const timeMap = raw.time ?? {};
  const lastPublishIso =
    (inspectedKey && timeMap[inspectedKey]) ||
    (latestVersion && timeMap[latestVersion]) ||
    timeMap.modified ||
    null;

  const license =
    typeof raw.license === "string"
      ? sanitizeExternalText(raw.license, 40)
      : sanitizeExternalText(raw.license?.type, 40);

  const result: NpmPackumentTelemetry = {
    latestVersion,
    lastPublishIso,
    deprecatedMessage: sanitizeExternalText(inspected?.deprecated, 240),
    license,
    maintainersCurrent: currentMaintainers,
    maintainersPrevious: previousMaintainers,
    maintainerChangeDetected,
    hasInstallScript: inspected ? curScript.has : null,
    installScriptSnippet: curScript.snippet,
    installScriptAddedInLatest,
  };

  if (!fetchImpl) {
    packumentCache.set(cacheKey, result);
  }
  return { data: result, error: null };
}

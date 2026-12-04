import { DEMONSTRATION_FIXTURES } from "@/lib/cache/fixtures";
import type { FixtureId } from "@/schemas/scan";
import { fetchDepsDevBatch } from "@/server/services/deps-dev/client";
import { fetchNpmPackument } from "@/server/services/npm-registry/client";
import { fetchOsvBatch } from "@/server/services/osv/client";
import type { PackageTelemetry, ParsedDependency } from "@/types/scan";

export interface EnrichmentResult {
  telemetryById: Map<string, PackageTelemetry>;
  telemetryMode: "live" | "cached_fallback" | "partial_unavailable";
  notices: string[];
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function runWorker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => runWorker())
  );
  return results;
}

export async function enrichParsedDependencies(
  nodes: ParsedDependency[],
  options: {
    fixtureId?: FixtureId | null;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<EnrichmentResult> {
  const fixture = options.fixtureId ? DEMONSTRATION_FIXTURES[options.fixtureId] : null;
  const telemetryById = new Map<string, PackageTelemetry>();
  const notices: string[] = [];

  // Synthetic calibration demonstration skips live npm network calls for deterministic calibration
  if (fixture?.isSyntheticSignalDemo) {
    for (const node of nodes) {
      const snap = fixture.cachedFallbackTelemetry[node.id] ?? {};
      telemetryById.set(node.id, {
        name: node.name,
        version: node.resolvedVersion,
        availability: "cached",
        deprecatedMessage: snap.deprecatedMessage ?? null,
        lastPublishIso: snap.lastPublishIso ?? null,
        latestVersion: snap.latestVersion ?? node.resolvedVersion,
        openSsfMaintainedScore: snap.openSsfMaintainedScore ?? null,
        repositoryUrl: snap.repositoryUrl ?? null,
        license: snap.license ?? null,
        maintainersCurrent: snap.maintainersCurrent ?? [],
        maintainersPrevious: snap.maintainersPrevious ?? [],
        maintainerChangeDetected: snap.maintainerChangeDetected ?? null,
        hasInstallScript: snap.hasInstallScript ?? null,
        installScriptSnippet: snap.installScriptSnippet ?? null,
        installScriptAddedInLatest: snap.installScriptAddedInLatest ?? null,
        botCommitRatio: snap.botCommitRatio ?? null,
        osvAdvisories: snap.osvAdvisories ?? [],
        errors: [],
      });
    }
    notices.push(
      "Demonstration calibration fixture active: signals reflect fixed snapshot data rather than live npm registry events."
    );
    return { telemetryById, telemetryMode: "cached_fallback", notices };
  }

  // Live batch queries for deps.dev & osv.dev
  const [depsRes, osvRes] = await Promise.all([
    fetchDepsDevBatch(nodes, options.fetchImpl),
    fetchOsvBatch(nodes, options.fetchImpl),
  ]);

  if (depsRes.error) notices.push(`deps.dev: ${depsRes.error}`);
  if (osvRes.error) notices.push(`OSV: ${osvRes.error}`);

  // Prioritize direct dependencies + OSV-flagged nodes for detailed packument inspection (capped at 30)
  const prioritized = [...nodes]
    .sort((a, b) => {
      const aFlag = (osvRes.map.get(a.id)?.length ?? 0) > 0 ? 1 : 0;
      const bFlag = (osvRes.map.get(b.id)?.length ?? 0) > 0 ? 1 : 0;
      if (aFlag !== bFlag) return bFlag - aFlag;
      if (a.isDirect !== b.isDirect) return a.isDirect ? -1 : 1;
      return b.dependentCount - a.dependentCount;
    })
    .slice(0, 30);

  const npmResults = await mapWithConcurrency(prioritized, 6, async (node) => ({
    id: node.id,
    res: await fetchNpmPackument(node.name, node.resolvedVersion, options.fetchImpl),
  }));

  const npmMap = new Map<string, Awaited<ReturnType<typeof fetchNpmPackument>>>();
  let npmFailures = 0;
  for (const entry of npmResults) {
    npmMap.set(entry.id, entry.res);
    if (entry.res.error) npmFailures += 1;
  }
  if (npmFailures > 0) {
    notices.push(
      `npm registry lookups unavailable for ${npmFailures} package(s); missing fields marked unavailable.`
    );
  }

  let usedFallback = false;
  const anyLive = !depsRes.error || !osvRes.error || npmFailures < npmResults.length;

  for (const node of nodes) {
    const deps = depsRes.map.get(node.id);
    const osv = osvRes.map.get(node.id) ?? [];
    const npm = npmMap.get(node.id)?.data ?? null;
    const npmErr = npmMap.get(node.id)?.error ?? null;
    const cachedSnap = fixture?.cachedFallbackTelemetry[node.id] ?? null;

    const errors: string[] = [];
    if (depsRes.error && !cachedSnap) errors.push(depsRes.error);
    if (osvRes.error && !cachedSnap) errors.push(osvRes.error);
    if (npmErr && !cachedSnap) errors.push(npmErr);

    const hasLiveRecord = Boolean(deps || npm || (!osvRes.error && node.resolvedVersion));
    let availability: PackageTelemetry["availability"] = "live";
    if (!hasLiveRecord && cachedSnap) {
      availability = "cached";
      usedFallback = true;
    } else if (!hasLiveRecord && !cachedSnap) {
      availability = "unavailable";
    } else if (depsRes.error || osvRes.error || npmErr) {
      availability = "partial";
    }

    telemetryById.set(node.id, {
      name: node.name,
      version: node.resolvedVersion,
      availability,
      deprecatedMessage:
        npm?.deprecatedMessage ?? cachedSnap?.deprecatedMessage ?? null,
      lastPublishIso:
        npm?.lastPublishIso ?? deps?.publishedAt ?? cachedSnap?.lastPublishIso ?? null,
      latestVersion:
        npm?.latestVersion ?? cachedSnap?.latestVersion ?? null,
      openSsfMaintainedScore:
        deps?.openSsfMaintainedScore ?? cachedSnap?.openSsfMaintainedScore ?? null,
      repositoryUrl: deps?.repositoryUrl ?? cachedSnap?.repositoryUrl ?? null,
      license: npm?.license ?? deps?.license ?? cachedSnap?.license ?? null,
      maintainersCurrent: npm?.maintainersCurrent ?? cachedSnap?.maintainersCurrent ?? [],
      maintainersPrevious: npm?.maintainersPrevious ?? cachedSnap?.maintainersPrevious ?? [],
      maintainerChangeDetected:
        npm?.maintainerChangeDetected ?? cachedSnap?.maintainerChangeDetected ?? null,
      hasInstallScript: npm?.hasInstallScript ?? cachedSnap?.hasInstallScript ?? null,
      installScriptSnippet:
        npm?.installScriptSnippet ?? cachedSnap?.installScriptSnippet ?? null,
      installScriptAddedInLatest:
        npm?.installScriptAddedInLatest ?? cachedSnap?.installScriptAddedInLatest ?? null,
      botCommitRatio: cachedSnap?.botCommitRatio ?? null,
      osvAdvisories: osv.length > 0 ? osv : (cachedSnap?.osvAdvisories ?? []),
      errors,
    });
  }

  if (usedFallback && !anyLive) {
    notices.push(
      "Upstream registry APIs unreachable; displaying dated cached snapshot telemetry for demonstration reliability."
    );
  }

  const telemetryMode =
    usedFallback && !anyLive
      ? "cached_fallback"
      : notices.length > 0
      ? "partial_unavailable"
      : "live";

  return { telemetryById, telemetryMode, notices };
}

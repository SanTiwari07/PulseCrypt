import { DepsDevBatchResponseSchema } from "@/schemas/scan";
import { safeJsonFetch } from "@/server/services/httpClient";
import type { ParsedDependency } from "@/types/scan";

export interface DepsDevVersionMetadata {
  publishedAt: string | null;
  isDeprecated: boolean;
  license: string | null;
  repositoryUrl: string | null;
  openSsfMaintainedScore: number | null;
}

export async function fetchDepsDevBatch(
  nodes: ParsedDependency[],
  fetchImpl?: typeof fetch
): Promise<{
  map: Map<string, DepsDevVersionMetadata>;
  error: string | null;
}> {
  const map = new Map<string, DepsDevVersionMetadata>();
  const pinned = nodes.filter((n) => n.resolvedVersion !== null).slice(0, 250);
  if (pinned.length === 0) {
    return { map, error: null };
  }

  const payload = {
    requests: pinned.map((n) => ({
      versionKey: {
        system: "NPM",
        name: n.name,
        version: n.resolvedVersion!,
      },
    })),
  };

  const res = await safeJsonFetch<unknown>(
    "https://api.deps.dev/v3alpha/versionbatch",
    { method: "POST", body: payload, fetchImpl }
  );

  if (!res.ok || !res.data) {
    return { map, error: res.error ?? "deps.dev unavailable" };
  }

  const validated = DepsDevBatchResponseSchema.safeParse(res.data);
  if (!validated.success) {
    return { map, error: "Unexpected deps.dev response schema" };
  }

  const projectIds = new Set<string>();
  const keyToProject = new Map<string, string>();

  for (const item of validated.data.responses ?? []) {
    const v = item.version;
    if (!v?.versionKey?.name || !v.versionKey.version) continue;
    const key = `${v.versionKey.name}@${v.versionKey.version}`;
    const repoLink =
      v.links?.find((l) => l.label === "SOURCE_REPO")?.url ??
      v.links?.find((l) => l.label === "HOMEPAGE")?.url ??
      null;
    const projectId = v.relatedProjects?.[0]?.projectKey?.id ?? null;
    if (projectId) {
      projectIds.add(projectId);
      keyToProject.set(key, projectId);
    }
    map.set(key, {
      publishedAt: v.publishedAt ?? null,
      isDeprecated: Boolean(v.isDeprecated),
      license: v.licenses?.[0] ?? null,
      repositoryUrl: repoLink,
      openSsfMaintainedScore: null,
    });
  }

  // Optional single batch lookup for OpenSSF Scorecard Maintained check
  if (projectIds.size > 0 && projectIds.size <= 120) {
    const projRes = await safeJsonFetch<{
      responses?: Array<{
        project?: {
          projectKey?: { id?: string };
          scorecard?: {
            checks?: Array<{ name?: string; score?: number }>;
          };
        };
      }>;
    }>("https://api.deps.dev/v3alpha/projectbatch", {
      method: "POST",
      body: {
        requests: Array.from(projectIds).map((id) => ({ projectKey: { id } })),
      },
      fetchImpl,
    });

    if (projRes.ok && projRes.data?.responses) {
      const scoreByProj = new Map<string, number>();
      for (const r of projRes.data.responses) {
        const pid = r.project?.projectKey?.id;
        const maintained = r.project?.scorecard?.checks?.find(
          (c) => c.name === "Maintained"
        )?.score;
        if (pid && typeof maintained === "number") {
          scoreByProj.set(pid, maintained);
        }
      }
      for (const [pkgKey, pid] of keyToProject.entries()) {
        const score = scoreByProj.get(pid);
        const existing = map.get(pkgKey);
        if (existing && typeof score === "number") {
          existing.openSsfMaintainedScore = score;
        }
      }
    }
  }

  return { map, error: null };
}

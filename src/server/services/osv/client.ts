import { OsvBatchResponseSchema } from "@/schemas/scan";
import { safeJsonFetch } from "@/server/services/httpClient";
import type { OsvAdvisorySummary, ParsedDependency } from "@/types/scan";

export async function fetchOsvBatch(
  nodes: ParsedDependency[],
  fetchImpl?: typeof fetch
): Promise<{
  map: Map<string, OsvAdvisorySummary[]>;
  error: string | null;
}> {
  const map = new Map<string, OsvAdvisorySummary[]>();
  const pinned = nodes.filter((n) => n.resolvedVersion !== null).slice(0, 250);
  if (pinned.length === 0) {
    return { map, error: null };
  }

  const queries = pinned.map((n) => ({
    package: { name: n.name, ecosystem: "npm" },
    version: n.resolvedVersion!,
  }));

  const res = await safeJsonFetch<unknown>("https://api.osv.dev/v1/querybatch", {
    method: "POST",
    body: { queries },
    fetchImpl,
  });

  if (!res.ok || !res.data) {
    return { map, error: res.error ?? "osv.dev unavailable" };
  }

  const validated = OsvBatchResponseSchema.safeParse(res.data);
  if (!validated.success) {
    return { map, error: "Unexpected OSV response schema" };
  }

  const results = validated.data.results ?? [];
  pinned.forEach((node, idx) => {
    const vulns = results[idx]?.vulns ?? [];
    if (vulns.length > 0) {
      map.set(
        node.id,
        vulns.map((v) => ({
          id: v.id,
          summary: `Published advisory ${v.id}`,
          severity: "HIGH",
          url: `https://osv.dev/vulnerability/${encodeURIComponent(v.id)}`,
        }))
      );
    }
  });

  return { map, error: null };
}

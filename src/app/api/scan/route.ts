import { NextResponse } from "next/server";
import { DEMONSTRATION_FIXTURES } from "@/lib/cache/fixtures";
import { MAX_MANIFEST_BYTES, ScanRequestSchema } from "@/schemas/scan";
import { ManifestParseError, parseNpmManifest } from "@/server/parsers/lockfile";
import { scorePackage } from "@/server/risk-engine/scoring/scorePackage";
import { enrichParsedDependencies } from "@/server/services/enricher";
import type { ScanResponse } from "@/types/scan";

export async function POST(request: Request) {
  const startedAt = Date.now();
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_MANIFEST_BYTES) {
    return NextResponse.json(
      { error: "Uploaded manifest exceeds the 5 MB safety limit." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedInput = ScanRequestSchema.safeParse(body);
  if (!parsedInput.success) {
    return NextResponse.json(
      { error: parsedInput.error.issues[0]?.message ?? "Invalid scan request." },
      { status: 400 }
    );
  }

  const { fixtureId, manifestJson } = parsedInput.data;
  const fixture = fixtureId ? DEMONSTRATION_FIXTURES[fixtureId] : null;
  const rawManifest = fixture ? fixture.manifestJson : manifestJson!;

  let parsedManifest;
  try {
    parsedManifest = parseNpmManifest(rawManifest);
  } catch (err) {
    const msg =
      err instanceof ManifestParseError
        ? err.message
        : "Failed to parse dependency manifest.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const evaluatedAt = new Date().toISOString();
  const enrichment = await enrichParsedDependencies(parsedManifest.nodes, {
    fixtureId: fixture?.id ?? null,
  });

  const analyzed = parsedManifest.nodes
    .map((node) => {
      const telemetry = enrichment.telemetryById.get(node.id)!;
      return scorePackage(node, telemetry, evaluatedAt);
    })
    .sort((a, b) => b.riskScore - a.riskScore || a.name.localeCompare(b.name));

  // Cap Crypt canvas payload to 60 highest-risk/direct nodes while preserving summary over all nodes
  const summary = {
    cursedCve: analyzed.filter((n) => n.category === "Cursed").length,
    possessed: analyzed.filter((n) => n.category === "Possessed").length,
    zombie: analyzed.filter((n) => n.category === "Zombie").length,
    botMasked: analyzed.filter((n) => n.category === "Bot-Masked").length,
    unknown: analyzed.filter((n) => n.category === "Unknown").length,
    healthy: analyzed.filter((n) => n.category === "Healthy").length,
  };

  const renderedNodes = analyzed.slice(0, 60);
  const renderedIds = new Set(renderedNodes.map((n) => n.id));
  const filteredEdges = parsedManifest.edges.filter(
    (e) => (e.from === "root" || renderedIds.has(e.from)) && renderedIds.has(e.to)
  );

  const responsePayload: ScanResponse = {
    meta: {
      rootName: parsedManifest.rootName,
      manifestType: parsedManifest.manifestType,
      totalPackages: analyzed.length,
      renderedPackages: renderedNodes.length,
      scanDurationMs: Date.now() - startedAt,
      evaluatedAt,
      telemetryMode: enrichment.telemetryMode,
      isDemonstrationFixture: Boolean(fixture),
      fixtureLabel: fixture?.label ?? null,
      notices: enrichment.notices,
    },
    summary,
    nodes: renderedNodes,
    edges: filteredEdges,
  };

  return NextResponse.json(responsePayload, { status: 200 });
}

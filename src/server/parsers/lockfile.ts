import { isValidNpmPackageName } from "@/schemas/scan";
import type { ParsedDependency, ParsedManifest } from "@/types/scan";

export class ManifestParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ManifestParseError";
  }
}

interface LockfileV3PackageEntry {
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

interface LegacyDependencyNode {
  version?: string;
  requires?: Record<string, string>;
  dependencies?: Record<string, LegacyDependencyNode>;
}

function extractNameFromModulePath(modulePath: string): string | null {
  if (!modulePath || modulePath === "") return null;
  const idx = modulePath.lastIndexOf("node_modules/");
  const candidate = idx >= 0 ? modulePath.slice(idx + "node_modules/".length) : modulePath;
  return isValidNpmPackageName(candidate) ? candidate : null;
}

export function parseNpmManifest(rawJson: string): ParsedManifest {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    throw new ManifestParseError("Manifest file is empty.");
  }

  let parsed: Record<string, unknown>;
  try {
    const obj = JSON.parse(trimmed);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
      throw new ManifestParseError("Manifest must be a valid JSON object.");
    }
    parsed = obj as Record<string, unknown>;
  } catch (err) {
    if (err instanceof ManifestParseError) throw err;
    throw new ManifestParseError("Invalid JSON syntax in uploaded manifest.");
  }

  // Detect unsupported non-npm formats early
  if ("requires" in parsed && "packages" in parsed && "_meta" in parsed) {
    throw new ManifestParseError("Pipenv lockfiles are unsupported; upload an npm package-lock.json or package.json.");
  }

  const rootName =
    typeof parsed.name === "string" && parsed.name.trim().length > 0
      ? parsed.name.trim()
      : "unnamed-project";

  // Lockfile v2 / v3 (`packages` map)
  if (
    parsed.packages &&
    typeof parsed.packages === "object" &&
    !Array.isArray(parsed.packages)
  ) {
    const lockVersion = Number(parsed.lockfileVersion ?? 3);
    const manifestType = lockVersion === 2 ? "package-lock-v2" : "package-lock-v3";
    const packagesMap = parsed.packages as Record<string, LockfileV3PackageEntry>;
    const rootEntry = packagesMap[""] ?? {};
    const directDeclared = new Map<string, string>();
    for (const section of [rootEntry.dependencies, rootEntry.devDependencies, rootEntry.optionalDependencies]) {
      if (section && typeof section === "object") {
        for (const [k, v] of Object.entries(section)) {
          if (isValidNpmPackageName(k) && typeof v === "string") {
            directDeclared.set(k, v);
          }
        }
      }
    }

    const nodeMap = new Map<string, ParsedDependency>();
    const edgeSet = new Set<string>();
    const edges: Array<{ from: string; to: string }> = [];

    for (const [pkgPath, entry] of Object.entries(packagesMap)) {
      if (pkgPath === "" || !entry || typeof entry !== "object") continue;
      const pkgName = extractNameFromModulePath(pkgPath);
      if (!pkgName) continue;

      const version =
        typeof entry.version === "string" && entry.version.trim().length > 0
          ? entry.version.trim()
          : null;
      const id = `${pkgName}@${version ?? "unknown"}`;
      const isDirect =
        directDeclared.size > 0
          ? directDeclared.has(pkgName)
          : pkgPath === `node_modules/${pkgName}`;

      const childNames = new Set<string>();
      for (const depObj of [entry.dependencies, entry.optionalDependencies]) {
        if (depObj && typeof depObj === "object") {
          for (const depName of Object.keys(depObj)) {
            if (isValidNpmPackageName(depName)) {
              childNames.add(depName);
            }
          }
        }
      }

      const existing = nodeMap.get(id);
      if (!existing) {
        nodeMap.set(id, {
          id,
          name: pkgName,
          declaredRange: directDeclared.get(pkgName) ?? null,
          resolvedVersion: version,
          versionStatus: version ? "resolved" : "unknown",
          isDirect,
          dependentCount: 0,
          dependencies: Array.from(childNames),
        });
      } else {
        existing.isDirect = existing.isDirect || isDirect;
        existing.dependencies = Array.from(
          new Set([...existing.dependencies, ...childNames])
        );
      }
    }

    if (nodeMap.size === 0) {
      throw new ManifestParseError(
        "No valid npm dependencies found inside lockfile packages map."
      );
    }

    // Resolve edges and reverse dependent counts
    const byNameFirstMatch = new Map<string, string>();
    for (const node of nodeMap.values()) {
      if (!byNameFirstMatch.has(node.name)) {
        byNameFirstMatch.set(node.name, node.id);
      }
    }

    for (const node of nodeMap.values()) {
      if (node.isDirect) {
        const key = `root->${node.id}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push({ from: "root", to: node.id });
        }
      }
      for (const childName of node.dependencies) {
        const childId = byNameFirstMatch.get(childName);
        if (childId && childId !== node.id) {
          const key = `${node.id}->${childId}`;
          if (!edgeSet.has(key)) {
            edgeSet.add(key);
            edges.push({ from: node.id, to: childId });
            const childNode = nodeMap.get(childId);
            if (childNode) {
              childNode.dependentCount += 1;
            }
          }
        }
      }
    }

    const nodes = Array.from(nodeMap.values());
    return {
      rootName,
      manifestType,
      totalPackages: nodes.length,
      nodes,
      edges,
    };
  }

  // Lockfile v1 (`dependencies` nested object)
  if (
    parsed.lockfileVersion === 1 &&
    parsed.dependencies &&
    typeof parsed.dependencies === "object" &&
    !Array.isArray(parsed.dependencies)
  ) {
    const nodeMap = new Map<string, ParsedDependency>();
    const edgeSet = new Set<string>();
    const edges: Array<{ from: string; to: string }> = [];

    const visit = (
      deps: Record<string, LegacyDependencyNode>,
      parentId: string,
      isTopLevel: boolean
    ) => {
      for (const [name, info] of Object.entries(deps)) {
        if (!isValidNpmPackageName(name) || !info || typeof info !== "object") continue;
        const version =
          typeof info.version === "string" && info.version.trim().length > 0
            ? info.version.trim()
            : null;
        const id = `${name}@${version ?? "unknown"}`;
        const reqNames = info.requires ? Object.keys(info.requires).filter(isValidNpmPackageName) : [];
        if (!nodeMap.has(id)) {
          nodeMap.set(id, {
            id,
            name,
            declaredRange: null,
            resolvedVersion: version,
            versionStatus: version ? "resolved" : "unknown",
            isDirect: isTopLevel,
            dependentCount: isTopLevel ? 0 : 1,
            dependencies: reqNames,
          });
        } else {
          const existing = nodeMap.get(id)!;
          existing.isDirect = existing.isDirect || isTopLevel;
          if (!isTopLevel) existing.dependentCount += 1;
        }
        const key = `${parentId}->${id}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push({ from: parentId, to: id });
        }
        if (info.dependencies && typeof info.dependencies === "object") {
          visit(info.dependencies, id, false);
        }
      }
    };

    visit(parsed.dependencies as Record<string, LegacyDependencyNode>, "root", true);
    if (nodeMap.size === 0) {
      throw new ManifestParseError("No valid dependencies found in lockfile v1.");
    }
    const nodes = Array.from(nodeMap.values());
    return {
      rootName,
      manifestType: "package-lock-v1",
      totalPackages: nodes.length,
      nodes,
      edges,
    };
  }

  // Fallback: package.json declared dependencies (explicitly range_only, never pretending pinned!)
  const deps = parsed.dependencies;
  const devDeps = parsed.devDependencies;
  if (
    (deps && typeof deps === "object" && !Array.isArray(deps)) ||
    (devDeps && typeof devDeps === "object" && !Array.isArray(devDeps))
  ) {
    const nodes: ParsedDependency[] = [];
    const edges: Array<{ from: string; to: string }> = [];
    const seen = new Set<string>();
    for (const group of [deps, devDeps]) {
      if (!group || typeof group !== "object") continue;
      for (const [name, rawRange] of Object.entries(group as Record<string, unknown>)) {
        if (!isValidNpmPackageName(name) || typeof rawRange !== "string" || seen.has(name)) continue;
        seen.add(name);
        const trimmedRange = rawRange.trim();
        const isExact = /^\d+\.\d+\.\d+$/.test(trimmedRange);
        const id = `${name}@${trimmedRange}`;
        nodes.push({
          id,
          name,
          declaredRange: trimmedRange,
          resolvedVersion: isExact ? trimmedRange : null,
          versionStatus: isExact ? "resolved" : "range_only",
          isDirect: true,
          dependentCount: 0,
          dependencies: [],
        });
        edges.push({ from: "root", to: id });
      }
    }
    if (nodes.length === 0) {
      throw new ManifestParseError("package.json contains no valid dependencies.");
    }
    return {
      rootName,
      manifestType: "package-json",
      totalPackages: nodes.length,
      nodes,
      edges,
    };
  }

  throw new ManifestParseError(
    "Unrecognized manifest format. Upload an npm package-lock.json (v1/v2/v3) or package.json."
  );
}

"use client";

import { Download, FileCode2, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { AnalyzedPackage, RiskSignal } from "@/types/scan";

const CLASSIFICATION_LABELS: Record<RiskSignal["classification"], string> = {
  confirmed_vulnerability: "Confirmed CVE",
  observed_risk_indicator: "Observed Signal",
  heuristic_warning: "Heuristic Warning",
  unavailable_evidence: "Unavailable Data",
};

interface StaticDiffResponse {
  suggestion?: {
    reasoning: string;
  } | null;
  diffPreview: {
    changedFiles: string[];
    unifiedDiff: string;
    limitations: string[];
  } | null;
  runtimeVerificationStatus: string;
  note: string;
}

export function SeanceDrawer({
  pkg,
  rootProjectName,
  onClose,
}: {
  pkg: AnalyzedPackage | null;
  rootProjectName: string;
  onClose: () => void;
}) {
  const [diffState, setDiffState] = useState<StaticDiffResponse | null>(null);
  const [loadingDiff, setLoadingDiff] = useState(false);

  useEffect(() => {
    setDiffState(null);
  }, [pkg?.id]);

  if (!pkg) {
    return (
      <aside
        aria-label="Seance Evidence Drawer"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
      >
        <p className="font-[family-name:var(--font-montserrat)] text-sm font-semibold text-[var(--accent-secondary)]">
          Seance Evidence Drawer
        </p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Select any Tombstone node or Ledger row to inspect deterministic signal contributions, maintainer metadata, and remediation guidance.
        </p>
      </aside>
    );
  }

  const handleExportManifest = () => {
    const manifest = {
      schemaVersion: "1.0",
      generatedAt: new Date().toISOString(),
      sourceProject: rootProjectName,
      targetPackage: {
        name: pkg.name,
        declaredRange: pkg.declaredRange,
        resolvedVersion: pkg.resolvedVersion,
        latestVersion: pkg.latestVersion,
        riskScore: pkg.riskScore,
        category: pkg.category,
      },
      signals: pkg.signals.filter((s) => s.riskContribution > 0 || s.confidence === "unavailable"),
      recommendedRecipe: pkg.remediation?.recipeId ?? "manual-audit",
      targetReplacement: pkg.remediation?.targetReplacement ?? null,
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulsecrypt-manifest-${pkg.name.replace(/[^a-z0-9-_]/gi, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadDiffPreview = async () => {
    setLoadingDiff(true);
    try {
      const res = await fetch("/api/remediation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageName: pkg.name }),
      });
      if (res.ok) {
        setDiffState((await res.json()) as StaticDiffResponse);
      }
    } finally {
      setLoadingDiff(false);
    }
  };

  return (
    <aside
      aria-label="Seance Evidence Drawer"
      className="rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-secondary)] p-5"
    >
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-secondary)]">
            Seance Evidence &middot; {pkg.category}
          </p>
          <h3 className="mt-1 break-all font-mono text-base font-bold text-[var(--text-primary)]">
            {pkg.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close evidence drawer"
          className="rounded border border-[var(--border-subtle)] p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Deterministic Score & Version Distinction */}
      <dl className="mt-3 grid grid-cols-2 gap-2 border-b border-[var(--border-subtle)] pb-3 font-mono text-xs">
        <div>
          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Risk Score</dt>
          <dd className="font-bold text-[var(--accent-secondary)]">{pkg.riskScore} / 100</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Telemetry</dt>
          <dd className="text-[var(--text-primary)]">{pkg.telemetryAvailability}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Resolved Version</dt>
          <dd className="text-[var(--text-primary)]">
            {pkg.resolvedVersion ?? `Not pinned (${pkg.versionStatus})`}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Declared / Latest</dt>
          <dd className="text-[var(--text-primary)]">
            {pkg.declaredRange ?? "transitive"} / {pkg.latestVersion ?? "unknown"}
          </dd>
        </div>
      </dl>

      {/* Untrusted metadata displayed strictly escaped */}
      {pkg.deprecatedMessage && (
        <div className="mt-3 rounded border border-[var(--accent-secondary)]/50 bg-[var(--bg-crypt)] p-2.5 text-xs">
          <p className="font-mono text-[10px] font-bold uppercase text-[var(--accent-secondary)]">
            npm Deprecation Notice
          </p>
          <p className="mt-1 break-words font-mono text-[11px] text-[var(--text-primary)]">
            {pkg.deprecatedMessage}
          </p>
        </div>
      )}

      {pkg.installScriptSnippet && (
        <div className="mt-3 rounded border border-[var(--accent-primary)]/60 bg-[var(--bg-crypt)] p-2.5 text-xs">
          <p className="font-mono text-[10px] font-bold uppercase text-[var(--accent-primary)]">
            Observed Install Script (Review Required)
          </p>
          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-[11px] text-[var(--text-primary)]">
            {pkg.installScriptSnippet}
          </pre>
        </div>
      )}

      {/* Signal Breakdown */}
      <div className="mt-4 space-y-2.5">
        <p className="font-[family-name:var(--font-montserrat)] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Signal Breakdown
        </p>
        {pkg.signals.map((sig) => (
          <div
            key={sig.id}
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[var(--text-primary)]">{sig.label}</span>
              <span className="font-mono font-bold text-[var(--accent-secondary)]">
                +{sig.riskContribution}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">{sig.explanation}</p>
            <p className="mt-1.5 [overflow-wrap:anywhere] font-mono text-[10px] leading-relaxed text-[var(--text-muted)]">
              [{CLASSIFICATION_LABELS[sig.classification]} &middot; {sig.source}] {sig.evidence}
            </p>
          </div>
        ))}
      </div>

      {/* Remediation & Exorcism Manifest */}
      <div className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
        {pkg.remediation && (
          <div className="rounded border border-[var(--state-success)]/50 bg-[#1B2620] p-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--state-success)]">
              <ShieldAlert className="h-4 w-4" />
              Recommended Target: {pkg.remediation.targetReplacement}
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-primary)]">
              {pkg.remediation.reasoning}
            </p>
            <ul className="mt-1.5 list-disc pl-4 text-[11px] text-[var(--text-muted)]">
              {pkg.remediation.tradeoffs.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportManifest}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 font-[family-name:var(--font-montserrat)] text-xs font-bold text-[var(--text-ink)] hover:bg-[var(--state-hover)]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Exorcism Manifest
          </button>

          {pkg.remediation && (
            <button
              type="button"
              disabled={loadingDiff}
              onClick={handleLoadDiffPreview}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--text-muted)] px-3 py-2 font-[family-name:var(--font-montserrat)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              {loadingDiff ? "Loading..." : "Static Diff"}
            </button>
          )}
        </div>

        {diffState && (
          <div className="mt-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-2.5 text-xs">
            <p className="font-mono text-[10px] uppercase text-[var(--accent-secondary)]">
              Static Migration Diff ({diffState.runtimeVerificationStatus})
            </p>
            {diffState.diffPreview ? (
              <pre
                aria-label="Static migration unified diff"
                className="mt-1.5 overflow-x-auto font-mono text-[10.5px] leading-relaxed"
              >
                {diffState.diffPreview.unifiedDiff.split("\n").map((line, i) => {
                  const tone = line.startsWith("+") && !line.startsWith("+++")
                    ? "bg-[#1A2D23] text-[#72E3AD]"
                    : line.startsWith("-") && !line.startsWith("---")
                    ? "bg-[#351F1F] text-[#FF8A80]"
                    : line.startsWith("---") || line.startsWith("+++")
                    ? "text-[var(--accent-secondary)]"
                    : "text-[var(--text-muted)]";
                  return (
                    <span key={`${i}-${line.slice(0, 12)}`} className={`block px-1 ${tone}`}>
                      {line}
                    </span>
                  );
                })}
              </pre>
            ) : (
              <p className="mt-1.5 text-[11px] text-[var(--text-primary)]">
                {diffState.suggestion?.reasoning ??
                  "No automated patch recipe registered for this package yet. Review the recommended migration target above."}
              </p>
            )}
            <p className="mt-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-1 font-mono text-[10px] text-[var(--text-primary)]">
              npm run exorcise -- --manifest pulsecrypt-manifest-{pkg.name.replace(/[^a-z0-9-_]/gi, "_")}.json --target ./your-repo
            </p>
            <p className="mt-1.5 text-[10px] text-[var(--text-muted)]">{diffState.note}</p>
          </div>
        )}
      </div>
    </aside>
  );
}

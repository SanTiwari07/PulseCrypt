"use client";

import { Check, Copy, Download, FileCode2, ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { AnalyzedPackage, RiskSignal } from "@/types/scan";

const CLASSIFICATION_LABELS: Record<RiskSignal["classification"], string> = {
  confirmed_vulnerability: "Confirmed vulnerability",
  observed_risk_indicator: "Observed signal",
  heuristic_warning: "Heuristic warning",
  unavailable_evidence: "Telemetry unavailable",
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
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    setDiffState(null);
    setCopiedCmd(false);
  }, [pkg?.id]);

  if (!pkg) {
    return (
      <aside
        aria-label="Evidence dossier"
        className="vellum-dossier rounded-sm border-l-4 border-[var(--accent-primary)] p-6"
      >
        <p className="font-display text-xl text-[var(--ink-charcoal)]">
          Evidence dossier
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-sepia)]">
          Select any monument in the Crypt or row in the Ledger to inspect signal scoring math, maintainer records, and safe remediation steps.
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

  const spineColor =
    pkg.category === "Cursed"
      ? "border-[var(--state-oxblood)]"
      : pkg.category === "Healthy"
      ? "border-[var(--state-moss)]"
      : "border-[var(--accent-primary)]";

  return (
    <aside
      key={pkg.id}
      aria-label="Evidence dossier"
      className={`vellum-dossier animate-dossier-enter rounded-sm border-l-4 ${spineColor} p-6 shadow-md`}
    >
      {/* Dossier Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-vellum)] pb-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--ink-sepia)]">
            Investigative dossier, {pkg.category}
          </p>
          <h3 className="mt-1 [overflow-wrap:anywhere] font-mono text-lg font-medium text-[var(--ink-charcoal)]">
            {pkg.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close evidence dossier"
          className="rounded-sm border border-[var(--border-vellum)] p-1.5 text-[var(--ink-sepia)] hover:bg-[var(--ink-charcoal)] hover:text-[var(--bg-parchment)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Archival Metadata Grid (typographic rules, zero boxes-in-boxes) */}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-[var(--border-vellum)] pb-4 text-xs">
        <div>
          <dt className="font-medium text-[var(--ink-sepia)]">Risk score</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold text-[var(--state-oxblood)]">
            {pkg.riskScore} / 100
          </dd>
        </div>
        <div>
          <dt className="font-medium text-[var(--ink-sepia)]">Telemetry coverage</dt>
          <dd className="mt-0.5 font-mono text-sm font-medium text-[var(--ink-charcoal)]">
            {pkg.telemetryAvailability}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-[var(--ink-sepia)]">Resolved version</dt>
          <dd className="mt-0.5 font-mono text-xs text-[var(--ink-charcoal)]">
            {pkg.resolvedVersion ?? `Not pinned (${pkg.versionStatus})`}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-[var(--ink-sepia)]">Declared vs latest</dt>
          <dd className="mt-0.5 font-mono text-xs text-[var(--ink-charcoal)]">
            {pkg.declaredRange ?? "transitive"} to {pkg.latestVersion ?? "unknown"}
          </dd>
        </div>
      </dl>

      {/* Untrusted metadata rendered strictly escaped on indented spine rules */}
      {pkg.deprecatedMessage && (
        <div className="mt-4 border-l-2 border-[var(--state-warning)] pl-3 text-xs">
          <p className="font-semibold text-[var(--ink-charcoal)]">npm deprecation notice</p>
          <p className="mt-1 [overflow-wrap:anywhere] font-mono text-[11px] text-[var(--ink-sepia)]">
            {pkg.deprecatedMessage}
          </p>
        </div>
      )}

      {pkg.installScriptSnippet && (
        <div className="mt-4 border-l-2 border-[var(--state-oxblood)] pl-3 text-xs">
          <p className="font-semibold text-[var(--state-oxblood)]">
            Observed install script (not executed)
          </p>
          <pre className="no-scrollbar mt-1 overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] bg-[var(--ink-charcoal)] p-2 font-mono text-[11px] text-[var(--bg-parchment)]">
            {pkg.installScriptSnippet}
          </pre>
        </div>
      )}

      {/* Clean Editorial Signal List separated by hairlines instead of heavy dark cards */}
      <div className="mt-5">
        <p className="font-display text-base text-[var(--ink-charcoal)]">
          Recorded risk signals
        </p>
        <div className="mt-2 divide-y divide-[var(--border-vellum)]">
          {pkg.signals.map((sig) => (
            <div key={sig.id} className="py-3 text-xs">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-[var(--ink-charcoal)]">{sig.label}</span>
                <span
                  className={`font-mono font-semibold ${
                    sig.riskContribution > 0 ? "text-[var(--state-oxblood)]" : "text-[var(--ink-sepia)]"
                  }`}
                >
                  +{sig.riskContribution}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-[var(--ink-sepia)]">{sig.explanation}</p>
              <p className="mt-1.5 [overflow-wrap:anywhere] font-mono text-[10.5px] leading-relaxed text-[var(--ink-charcoal)]/80">
                [{CLASSIFICATION_LABELS[sig.classification]} via {sig.source}] {sig.evidence}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Remediation & Exorcism Workflow */}
      <div className="mt-5 space-y-3 border-t border-[var(--border-vellum)] pt-4">
        {pkg.remediation && (
          <div className="border-l-2 border-[var(--state-moss)] pl-3 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--state-moss)]">
              <ShieldAlert className="h-4 w-4" />
              Recommended target: {pkg.remediation.targetReplacement}
            </div>
            <p className="mt-1 leading-relaxed text-[var(--ink-charcoal)]">
              {pkg.remediation.reasoning}
            </p>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] text-[var(--ink-sepia)]">
              {pkg.remediation.tradeoffs.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleExportManifest}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-[var(--text-ink)] transition-all duration-150 hover:bg-[var(--state-hover)] active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            Export exorcism manifest
          </button>

          {pkg.remediation && (
            <button
              type="button"
              disabled={loadingDiff}
              onClick={handleLoadDiffPreview}
              className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[var(--ink-charcoal)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-charcoal)] transition-all duration-150 hover:bg-[var(--ink-charcoal)] hover:text-[var(--bg-parchment)] active:scale-[0.98] disabled:opacity-50"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              {loadingDiff ? "Drafting..." : "Preview migration diff"}
            </button>
          )}
        </div>

        {diffState && (
          <div className="animate-hero-rise mt-3 rounded-sm bg-[var(--ink-charcoal)] p-3 text-xs text-[var(--bg-parchment)]">
            <p className="font-mono text-[10px] font-medium text-[var(--accent-secondary)]">
              Static migration preview ({diffState.runtimeVerificationStatus})
            </p>
            {diffState.diffPreview ? (
              <pre
                aria-label="Static migration unified diff"
                className="no-scrollbar mt-2 overflow-x-auto font-mono text-[10.5px] leading-relaxed"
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
              <p className="mt-2 text-[11px] text-[var(--bg-parchment)]">
                {diffState.suggestion?.reasoning ??
                  "No automated patch recipe is registered for this package yet. Review the recommended migration target above."}
              </p>
            )}
            <div className="mt-2.5 flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5">
              <p className="no-scrollbar flex-1 overflow-x-auto whitespace-nowrap font-mono text-[10px] text-[var(--bg-parchment)]">
                npm run exorcise -- --manifest pulsecrypt-manifest-{pkg.name.replace(/[^a-z0-9-_]/gi, "_")}.json --target ./your-repo
              </p>
              <button
                type="button"
                aria-label={copiedCmd ? "Copied command" : "Copy command"}
                onClick={() => {
                  const cmd = `npm run exorcise -- --manifest pulsecrypt-manifest-${pkg.name.replace(/[^a-z0-9-_]/gi, "_")}.json --target ./your-repo`;
                  void navigator.clipboard?.writeText(cmd);
                  setCopiedCmd(true);
                  setTimeout(() => setCopiedCmd(false), 1800);
                }}
                className="shrink-0 rounded-sm p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-secondary)]"
              >
                {copiedCmd ? <Check className="h-3.5 w-3.5 text-[#72E3AD]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <p className="mt-1.5 text-[10px] text-[var(--text-muted)]">{diffState.note}</p>
          </div>
        )}
      </div>
    </aside>
  );
}

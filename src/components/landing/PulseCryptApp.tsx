"use client";

import { LayoutGrid, Search, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CryptCanvas } from "@/components/crypt/CryptCanvas";
import { StorybookMoonScene } from "@/components/illustrations/StorybookMoonScene";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { LedgerTable } from "@/components/ledger/LedgerTable";
import { SeanceDrawer } from "@/components/remediation/SeanceDrawer";
import { ManifestDropzone } from "@/components/scanner/ManifestDropzone";
import type { FixtureId } from "@/schemas/scan";
import type { AnalyzedPackage, RiskCategory, ScanResponse } from "@/types/scan";

const FILTER_OPTIONS: Array<"All" | RiskCategory> = [
  "All",
  "Cursed",
  "Possessed",
  "Zombie",
  "Bot-Masked",
  "Unknown",
  "Healthy",
];

export function PulseCryptApp() {
  const [scanResult, setScanResult] = useState<ScanResponse | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<AnalyzedPackage | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"crypt" | "ledger">("crypt");
  const [categoryFilter, setCategoryFilter] = useState<"All" | RiskCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceLabel, setSourceLabel] = useState<string>("");

  const runScan = async (
    payload: { fixtureId?: FixtureId; manifestJson?: string },
    label: string
  ) => {
    setIsScanning(true);
    setError(null);
    setSelectedPkg(null);
    setCategoryFilter("All");
    setSearchQuery("");

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Scan request failed.");
        setScanResult(null);
        return;
      }
      const typed = json as ScanResponse;
      setScanResult(typed);
      setSourceLabel(label);
      if (typed.nodes.length > 0) {
        setSelectedPkg(typed.nodes[0]);
      }
    } catch {
      setError("Network error communicating with PulseCrypt scan API.");
      setScanResult(null);
    } finally {
      setIsScanning(false);
    }
  };

  const filteredNodes = useMemo(() => {
    if (!scanResult) return [];
    return scanResult.nodes.filter((n) => {
      if (categoryFilter !== "All" && n.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!n.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [scanResult, categoryFilter, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-8 md:px-8 md:pt-12">
        {/* Haunted Storybook Hero & Intake */}
        <section className="grid grid-cols-1 items-center gap-8 border-b border-[var(--border-subtle)] pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-[family-name:var(--font-montserrat)] text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
              Supply-Chain Risk &amp; Dependency Health
            </p>
            <h1 className="mt-3 text-4xl leading-[1.08] text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem]">
              Exhume Silent Dependencies Before Trouble Strikes
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-muted)]">
              Vulnerability scanners pass silently when an abandoned package has zero published CVEs. PulseCrypt inspects lockfiles against{" "}
              <code className="text-[var(--text-primary)]">deps.dev</code>,{" "}
              <code className="text-[var(--text-primary)]">osv.dev</code>, and npm maintainer history to expose stale trees, install-script additions, and ownership shifts.
            </p>

            <ManifestDropzone
              isScanning={isScanning}
              error={error}
              onScanFixture={(id) =>
                void runScan({ fixtureId: id }, `Fixture: ${id}`)
              }
              onScanRawManifest={(raw, name) =>
                void runScan({ manifestJson: raw }, `Uploaded: ${name}`)
              }
            />
          </div>

          <div className="lg:col-span-5">
            <StorybookMoonScene isScanning={isScanning} />
          </div>
        </section>

        {/* Active Loading Feedback */}
        {isScanning && (
          <section
            aria-live="polite"
            aria-busy="true"
            className="mt-8 rounded-lg border border-[var(--accent-secondary)]/60 bg-[var(--bg-secondary)] px-5 py-6"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
              Exhuming Manifest &amp; Querying Public Registries...
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Fetching OSV advisories, npm release/maintainer history, and deps.dev OpenSSF Scorecard signals. Private source code stays local.
            </p>
          </section>
        )}

        {/* Live Scan Workspace */}
        {scanResult ? (
          <section aria-live="polite" className="mt-10 space-y-5">
            {/* Transparency & Mode Notice */}
            {scanResult.meta.notices.length > 0 && (
              <div className="rounded-md border border-[var(--accent-secondary)]/50 bg-[var(--bg-secondary)] px-4 py-3 text-xs text-[var(--text-primary)]">
                <span className="font-mono font-bold uppercase text-[var(--accent-secondary)]">
                  Telemetry Notice ({scanResult.meta.telemetryMode}):
                </span>{" "}
                {scanResult.meta.notices.join(" ")}
              </div>
            )}

            {/* Workspace Header & Summary Strip */}
            <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  {sourceLabel} &middot; {scanResult.meta.manifestType} &middot;{" "}
                  {scanResult.meta.totalPackages} packages analyzed in{" "}
                  {scanResult.meta.scanDurationMs}ms
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-montserrat)] text-xl font-bold text-[var(--text-primary)]">
                  {scanResult.meta.rootName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="rounded border border-[#D94436] px-2.5 py-1 text-[#FEEDCD]">
                  CVE: {scanResult.summary.cursedCve}
                </span>
                <span className="rounded border border-[#E95D06] px-2.5 py-1 text-[#FEEDCD]">
                  Shift: {scanResult.summary.possessed}
                </span>
                <span className="rounded border border-[#FFCE34] px-2.5 py-1 text-[#FFCE34]">
                  Stale: {scanResult.summary.zombie}
                </span>
                <span className="rounded border border-[#4E9A76] px-2.5 py-1 text-[#FEEDCD]">
                  Healthy: {scanResult.summary.healthy}
                </span>
              </div>
            </div>

            {/* Filter Chips, Search, and Map/Ledger Toggle */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter dependencies by risk category">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCategoryFilter(opt)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                      categoryFilter === opt
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] font-bold text-[var(--text-ink)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter package..."
                    aria-label="Filter packages by name"
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-crypt)] py-1.5 pl-8 pr-3 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
                  />
                </div>

                <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("crypt")}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs ${
                      viewMode === "crypt"
                        ? "bg-[var(--accent-primary)] font-bold text-[var(--text-ink)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Crypt Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("ledger")}
                    className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-xs ${
                      viewMode === "ledger"
                        ? "bg-[var(--accent-primary)] font-bold text-[var(--text-ink)]"
                        : "text-[var(--text-muted)]"
                    }`}
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    Ledger Table
                  </button>
                </div>
              </div>
            </div>

            {/* Split Workspace: Crypt/Ledger (62%) + Seance Drawer (38%) */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 xl:col-span-8">
                {viewMode === "crypt" ? (
                  <CryptCanvas
                    nodes={filteredNodes}
                    selectedId={selectedPkg?.id ?? null}
                    onSelect={setSelectedPkg}
                  />
                ) : (
                  <LedgerTable
                    nodes={filteredNodes}
                    selectedId={selectedPkg?.id ?? null}
                    onSelect={setSelectedPkg}
                  />
                )}
              </div>
              <div className="lg:col-span-5 xl:col-span-4">
                <SeanceDrawer
                  pkg={selectedPkg}
                  rootProjectName={scanResult.meta.rootName}
                  onClose={() => setSelectedPkg(null)}
                />
              </div>
            </div>
          </section>
        ) : (
          /* Clean Editorial Rule Strip when idle (replaces generic SaaS 3-card grids) */
          <section className="mt-10 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            <div className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline">
              <span className="font-mono text-xs font-bold text-[var(--accent-secondary)] md:col-span-2">
                01 / SIGNALS
              </span>
              <h2 className="font-[family-name:var(--font-montserrat)] text-base font-semibold text-[var(--text-primary)] md:col-span-4">
                Deterministic Pre-CVE Inspection
              </h2>
              <p className="text-sm text-[var(--text-muted)] md:col-span-6">
                Every risk score combines reproducible checks for OSV advisories, release staleness, maintainer shifts, and newly added install scripts. Missing data is marked unverified rather than safe.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline">
              <span className="font-mono text-xs font-bold text-[var(--accent-secondary)] md:col-span-2">
                02 / CRYPT &amp; LEDGER
              </span>
              <h2 className="font-[family-name:var(--font-montserrat)] text-base font-semibold text-[var(--text-primary)] md:col-span-4">
                Meaningful Visual Encoding
              </h2>
              <p className="text-sm text-[var(--text-muted)] md:col-span-6">
                Tombstone dimensions, stone fractures, and warning seals map 1:1 to dependency risk metrics, paired with a full-parity sortable Ledger Table for keyboard and screen-reader users.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline">
              <span className="font-mono text-xs font-bold text-[var(--accent-secondary)] md:col-span-2">
                03 / REMEDIATION
              </span>
              <h2 className="font-[family-name:var(--font-montserrat)] text-base font-semibold text-[var(--text-primary)] md:col-span-4">
                Isolated Kiro Crew Handoff
              </h2>
              <p className="text-sm text-[var(--text-muted)] md:col-span-6">
                Export an Exorcism Manifest from any flagged package to generate migration diffs inside the companion CLI without ever executing untrusted scripts on the web server.
              </p>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

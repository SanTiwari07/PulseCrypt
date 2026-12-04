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

      <main className="flex-1">
        {/* Night Stage: Asymmetric Storybook Hero + Field Intake */}
        <section className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-8 px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-12 lg:grid-cols-12">
          {/* Show compact visual focal owl right at top on mobile too, or crisp hierarchy */}
          <div className="animate-hero-rise order-2 lg:order-1 lg:col-span-7">
            <h1 className="text-[2.6rem] leading-[1.06] text-[var(--text-primary)] sm:text-5xl lg:text-[3.85rem]">
              Every dependency has a dark side.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Investigate abandoned packages, known vulnerabilities, and hidden supply-chain risks before they compromise your project.
            </p>

            <ManifestDropzone
              isScanning={isScanning}
              error={error}
              onScanFixture={(id) => void runScan({ fixtureId: id }, `Sample: ${id}`)}
              onScanRawManifest={(raw, name) =>
                void runScan({ manifestJson: raw }, `Manifest: ${name}`)
              }
            />
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5">
            <StorybookMoonScene isScanning={isScanning} />
          </div>
        </section>

        {/* Active Loading Progress State */}
        {isScanning && (
          <section
            aria-live="polite"
            aria-busy="true"
            className="mx-auto mb-10 max-w-[1240px] px-5 md:px-8"
          >
            <div className="border-y border-[var(--accent-secondary)]/50 bg-[var(--bg-secondary)] px-5 py-5">
              <p className="font-display text-lg text-[var(--accent-secondary)]">
                Inspecting lockfile records across public registries
              </p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Querying osv.dev advisories, npm maintainer revisions, and deps.dev OpenSSF Maintained scores. Private code stays local.
              </p>
            </div>
          </section>
        )}

        {/* Active Scan Workspace: Crypt & Investigative Dossier */}
        {scanResult ? (
          <section
            aria-live="polite"
            className="mx-auto w-full max-w-[1240px] space-y-6 px-5 pb-14 md:px-8"
          >
            {scanResult.meta.notices.length > 0 && (
              <div className="border-l-4 border-[var(--accent-secondary)] bg-[var(--bg-secondary)] px-4 py-3 text-xs text-[var(--text-primary)]">
                <span className="font-semibold text-[var(--accent-secondary)]">
                  Telemetry note ({scanResult.meta.telemetryMode}):
                </span>{" "}
                {scanResult.meta.notices.join(" ")}
              </div>
            )}

            {/* Archival Scan Header */}
            <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  {sourceLabel}, format {scanResult.meta.manifestType}, {scanResult.meta.totalPackages}{" "}
                  packages inspected in {scanResult.meta.scanDurationMs}ms
                </p>
                <h2 className="font-display mt-1 text-2xl text-[var(--text-primary)] md:text-3xl">
                  {scanResult.meta.rootName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs">
                <span className="text-[#FF7A6E]">CVE: {scanResult.summary.cursedCve}</span>
                <span className="text-[#FF8C42]">Shift: {scanResult.summary.possessed}</span>
                <span className="text-[var(--accent-secondary)]">Stale: {scanResult.summary.zombie}</span>
                <span className="text-[#5CE0A0]">Healthy: {scanResult.summary.healthy}</span>
              </div>
            </div>

            {/* Clean Typographic Filter Strip + View Switch */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
                role="group"
                aria-label="Filter dependencies by risk category"
              >
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCategoryFilter(opt)}
                    className={`border-b-2 pb-1 text-xs font-semibold transition-colors ${
                      categoryFilter === opt
                        ? "border-[var(--accent-primary)] text-[var(--accent-secondary)]"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find package..."
                    aria-label="Filter packages by name"
                    className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-crypt)] py-1.5 pl-8 pr-3 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
                  />
                </div>

                <div className="inline-flex border-b border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setViewMode("crypt")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-1.5 text-xs font-semibold transition-colors ${
                      viewMode === "crypt"
                        ? "border-[var(--accent-primary)] text-[var(--text-primary)]"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Crypt map
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("ledger")}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-1.5 text-xs font-semibold transition-colors ${
                      viewMode === "ledger"
                        ? "border-[var(--accent-primary)] text-[var(--text-primary)]"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Table2 className="h-3.5 w-3.5" />
                    Ledger archive
                  </button>
                </div>
              </div>
            </div>

            {/* Split Stage: Crypt/Ledger Left (60%), Parchment Evidence Dossier Right (40%) */}
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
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
          /* Warm Archival Parchment Field Guide Section (Idle Landing State) */
          <section className="parchment-sheet border-t-4 border-[var(--accent-primary)] py-14 md:py-16">
            <div className="mx-auto max-w-[1240px] px-5 md:px-8">
              <div className="max-w-2xl border-b border-[var(--border-vellum)] pb-6">
                <h2 className="font-display text-3xl text-[var(--ink-charcoal)] md:text-4xl">
                  Field notes on silent package failure
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--ink-sepia)]">
                  Advisories only tell half the story. PulseCrypt pairs deterministic telemetry with bespoke stone taxonomy so teams spot subtle maintenance shifts before they turn critical.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3">
                {/* Specimen 1 */}
                <article className="animate-hero-rise border-t-2 border-[var(--state-oxblood)] pt-4" style={{ animationDelay: "60ms" }}>
                  <svg viewBox="0 0 48 48" className="mb-3 h-10 w-10" aria-hidden="true">
                    <path
                      d="M8 14 L24 4 L40 14 L42 44 L6 44 Z"
                      fill="#E5C898"
                      stroke="#9D120D"
                      strokeWidth="2.2"
                    />
                    <path d="M28 8 L24 18 L29 24 L25 32" stroke="#9D120D" strokeWidth="1.8" fill="none" />
                  </svg>
                  <h3 className="font-display text-xl text-[var(--ink-charcoal)]">
                    Confirmed advisories
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-sepia)]">
                    Version-exact matching against <code className="font-mono text-xs text-[var(--ink-charcoal)]">osv.dev</code> flags active CVE exposures clearly with fractured obelisk stones and direct severity math.
                  </p>
                </article>

                {/* Specimen 2 */}
                <article className="animate-hero-rise border-t-2 border-[var(--accent-primary)] pt-4" style={{ animationDelay: "140ms" }}>
                  <svg viewBox="0 0 48 48" className="mb-3 h-10 w-10" aria-hidden="true">
                    <path
                      d="M11 8 H37 L42 16 V44 H6 V16 Z"
                      fill="#E5C898"
                      stroke="#E95D06"
                      strokeWidth="2.2"
                    />
                    <path d="M12 18 H18 M30 18 H36" stroke="#E95D06" strokeWidth="2" />
                  </svg>
                  <h3 className="font-display text-xl text-[var(--ink-charcoal)]">
                    Maintainer and hook shifts
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-sepia)]">
                    Compares npm publisher lists between versions and extracts new <code className="font-mono text-xs text-[var(--ink-charcoal)]">postinstall</code> hooks as heuristic warnings, keeping speculative risk cleanly separated from confirmed CVEs.
                  </p>
                </article>

                {/* Specimen 3 */}
                <article className="animate-hero-rise border-t-2 border-[var(--state-moss)] pt-4" style={{ animationDelay: "220ms" }}>
                  <svg viewBox="0 0 48 48" className="mb-3 h-10 w-10" aria-hidden="true">
                    <path
                      d="M9 18 C9 6 39 6 39 18 L40 44 H8 Z"
                      fill="#E5C898"
                      stroke="#285D44"
                      strokeWidth="2.2"
                    />
                    <path d="M16 18 C20 14 28 14 32 18" stroke="#285D44" strokeWidth="1.8" fill="none" />
                  </svg>
                  <h3 className="font-display text-xl text-[var(--ink-charcoal)]">
                    Safe offline refactoring
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-sepia)]">
                    Untrusted packages never run inside PulseCrypt. Export any flagged node as an Exorcism Manifest for deterministic migration diffs via the companion CLI.
                  </p>
                </article>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

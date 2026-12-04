import { TombstoneNode } from "@/components/illustrations/TombstoneNode";
import type { AnalyzedPackage } from "@/types/scan";

export function CryptCanvas({
  nodes,
  selectedId,
  onSelect,
}: {
  nodes: AnalyzedPackage[];
  selectedId: string | null;
  onSelect: (pkg: AnalyzedPackage) => void;
}) {
  const directNodes = nodes.filter((n) => n.isDirect);
  const transitiveNodes = nodes.filter((n) => !n.isDirect);

  if (nodes.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-10 text-center">
        <p className="font-[family-name:var(--font-montserrat)] text-sm font-semibold text-[var(--text-primary)]">
          No dependencies match the active filter.
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Reset filters or clear the search query to inspect all tombstones.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-4 md:p-6">
      {/* Subtle Storybook hillside horizon silhouette */}
      <svg
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full opacity-35"
        aria-hidden="true"
      >
        <path
          d="M0 54C220 20 420 64 680 34C890 10 1050 48 1200 26V0H0V54Z"
          fill="#2D2725"
        />
      </svg>

      {/* Upper Ridge: Direct Dependencies */}
      {directNodes.length > 0 && (
        <section aria-label="Direct Dependencies">
          <div className="relative mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h3 className="font-[family-name:var(--font-montserrat)] text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
              Upper Ridge &middot; Direct Dependencies ({directNodes.length})
            </h3>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Height scales with reverse dependents
            </span>
          </div>
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {directNodes.map((pkg) => (
              <TombstoneNode
                key={pkg.id}
                pkg={pkg}
                isSelected={pkg.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lower Crypt: Transitive Dependencies */}
      {transitiveNodes.length > 0 && (
        <section aria-label="Transitive Dependencies" className="mt-7">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <h3 className="font-[family-name:var(--font-montserrat)] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Lower Vault &middot; Transitive Dependencies ({transitiveNodes.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {transitiveNodes.map((pkg) => (
              <TombstoneNode
                key={pkg.id}
                pkg={pkg}
                isSelected={pkg.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}

      {/* Explicit Non-Color-Only Visual Encoding Legend */}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)]">
        <span className="font-mono font-bold text-[var(--text-primary)]">Legend:</span>
        <span>
          <strong className="text-[#D94436]">CVE</strong> Confirmed OSV Advisory
        </span>
        <span>
          <strong className="text-[#E95D06]">SHIFT</strong> Heuristic MaintainerFlip / InstallScript
        </span>
        <span>
          <strong className="text-[#FFCE34]">STALE</strong> Dormant &ge;24m or Deprecated
        </span>
        <span>
          <strong className="text-[#B8AA99]">BOT</strong> Bot-Masked Maintenance
        </span>
        <span>
          <strong className="text-[#78675C]">UNVERIFIED</strong> Missing Telemetry (Not Safe)
        </span>
        <span>
          <strong className="text-[#4E9A76]">OK</strong> Healthy &amp; Active
        </span>
      </div>
    </div>
  );
}

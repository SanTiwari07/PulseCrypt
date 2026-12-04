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
      <div className="border-y border-[var(--border-subtle)] bg-[var(--bg-crypt)] px-6 py-12 text-center">
        <p className="font-display text-xl text-[var(--text-primary)]">
          No monuments match this specimen filter
        </p>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Reset the category selector or clear your package filter to inspect all dependencies.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-5 md:p-7">
      {/* Subtle subterranean ridge profile */}
      <svg
        viewBox="0 0 1200 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-12 w-full opacity-35"
        aria-hidden="true"
      >
        <path
          d="M0 44C210 18 430 58 700 28C910 8 1060 44 1200 22V0H0V44Z"
          fill="#2B2523"
        />
      </svg>

      {directNodes.length > 0 && (
        <section aria-label="Direct dependencies">
          <div className="relative mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
            <h3 className="text-sm font-semibold text-[var(--accent-secondary)]">
              Upper ridge, {directNodes.length} direct {directNodes.length === 1 ? "dependency" : "dependencies"}
            </h3>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Stone stature scales with reverse references
            </span>
          </div>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {directNodes.map((pkg, idx) => (
              <TombstoneNode
                key={pkg.id}
                pkg={pkg}
                index={idx}
                isSelected={pkg.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}

      {transitiveNodes.length > 0 && (
        <section aria-label="Transitive dependencies" className="mt-8">
          <div className="mb-4 flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Lower vault, {transitiveNodes.length} transitive {transitiveNodes.length === 1 ? "dependency" : "dependencies"}
            </h3>
          </div>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {transitiveNodes.map((pkg, idx) => (
              <TombstoneNode
                key={pkg.id}
                pkg={pkg}
                index={directNodes.length + idx}
                isSelected={pkg.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      )}

      {/* Visual Shape + Category Field Key */}
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
        <span className="font-semibold text-[var(--text-primary)]">Monument key:</span>
        <span>
          <strong className="text-[#E96256]">CVE</strong> Fractured obelisk
        </span>
        <span>
          <strong className="text-[#E95D06]">SHIFT</strong> Iron monolith
        </span>
        <span>
          <strong className="text-[#FFCE34]">STALE</strong> Weathered slab
        </span>
        <span>
          <strong className="text-[#BFB1A0]">BOT</strong> Clockwork tablet
        </span>
        <span>
          <strong className="text-[#8C7D6F]">UNVERIFIED</strong> Dashed stone
        </span>
        <span>
          <strong className="text-[#58A881]">OK</strong> Intact arch
        </span>
      </div>
    </div>
  );
}

import type { AnalyzedPackage, RiskCategory } from "@/types/scan";

const CATEGORY_STYLE: Record<
  RiskCategory,
  { stroke: string; badgeBg: string; badgeText: string; symbol: string; cracks: number }
> = {
  Cursed: {
    stroke: "#D94436",
    badgeBg: "#D94436",
    badgeText: "#FEEDCD",
    symbol: "CVE",
    cracks: 3,
  },
  Possessed: {
    stroke: "#E95D06",
    badgeBg: "#E95D06",
    badgeText: "#1B1615",
    symbol: "SHIFT",
    cracks: 2,
  },
  Zombie: {
    stroke: "#FFCE34",
    badgeBg: "#FFCE34",
    badgeText: "#1B1615",
    symbol: "STALE",
    cracks: 2,
  },
  "Bot-Masked": {
    stroke: "#B8AA99",
    badgeBg: "#51463E",
    badgeText: "#FEEDCD",
    symbol: "BOT",
    cracks: 1,
  },
  Unknown: {
    stroke: "#78675C",
    badgeBg: "#3D3532",
    badgeText: "#B8AA99",
    symbol: "UNVERIFIED",
    cracks: 1,
  },
  Healthy: {
    stroke: "#4E9A76",
    badgeBg: "#4E9A76",
    badgeText: "#1B1615",
    symbol: "OK",
    cracks: 0,
  },
};

export function TombstoneNode({
  pkg,
  isSelected,
  onSelect,
}: {
  pkg: AnalyzedPackage;
  isSelected: boolean;
  onSelect: (pkg: AnalyzedPackage) => void;
}) {
  const cfg = CATEGORY_STYLE[pkg.category];
  // Encode blast radius subtly into tombstone height padding
  const tallClass =
    pkg.dependentCount >= 3
      ? "min-h-[146px]"
      : pkg.dependentCount >= 1
      ? "min-h-[126px]"
      : "min-h-[108px]";

  return (
    <button
      type="button"
      onClick={() => onSelect(pkg)}
      aria-pressed={isSelected}
      aria-label={`${pkg.name} version ${pkg.resolvedVersion ?? pkg.declaredRange ?? "unknown"}, risk score ${pkg.riskScore} of 100, category ${pkg.category}`}
      className={`group relative flex w-full flex-col justify-between rounded-t-[26px] rounded-b-md border-2 bg-[var(--bg-secondary)] p-3 text-left transition-transform duration-150 hover:-translate-y-0.5 ${tallClass} ${
        isSelected ? "ring-2 ring-[var(--accent-secondary)] ring-offset-2 ring-offset-[var(--bg-crypt)]" : ""
      }`}
      style={{
        borderColor: cfg.stroke,
        borderStyle: pkg.category === "Unknown" ? "dashed" : "solid",
      }}
    >
      {/* Subtle fracture notch lines for aged/risky stones */}
      {cfg.cracks > 0 && (
        <svg
          viewBox="0 0 80 20"
          className="pointer-events-none absolute right-2 top-1.5 h-4 w-12 opacity-65"
          aria-hidden="true"
        >
          <path
            d="M12 0L18 8L14 14L20 19"
            stroke={cfg.stroke}
            strokeWidth="1.5"
            fill="none"
          />
          {cfg.cracks >= 2 && (
            <path
              d="M46 0L42 7L49 12"
              stroke={cfg.stroke}
              strokeWidth="1.3"
              fill="none"
            />
          )}
        </svg>
      )}

      <div className="flex items-start justify-between gap-2">
        <span
          className="inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider"
          style={{ backgroundColor: cfg.badgeBg, color: cfg.badgeText }}
        >
          {cfg.symbol}
        </span>
        <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
          {pkg.riskScore}
        </span>
      </div>

      <div className="mt-2">
        <p className="truncate font-mono text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-secondary)]">
          {pkg.name}
        </p>
        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-muted)]">
          {pkg.resolvedVersion
            ? `v${pkg.resolvedVersion}`
            : pkg.declaredRange
            ? `range ${pkg.declaredRange}`
            : "unknown"}
        </p>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[var(--border-subtle)] pt-1.5 font-mono text-[10px] text-[var(--text-muted)]">
        <span>{pkg.isDirect ? "Direct" : "Transitive"}</span>
        <span>{pkg.dependentCount} dep{pkg.dependentCount === 1 ? "" : "s"}</span>
      </div>
    </button>
  );
}

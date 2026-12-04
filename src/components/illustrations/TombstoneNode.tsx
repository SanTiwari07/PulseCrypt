import type { AnalyzedPackage, RiskCategory } from "@/types/scan";

const CATEGORY_SPEC: Record<
  RiskCategory,
  {
    stroke: string;
    fill: string;
    badgeBg: string;
    badgeText: string;
    symbol: string;
    silhouettePath: string;
    accentPath?: string;
    rivets?: Array<[number, number]>;
    isDashed?: boolean;
  }
> = {
  Cursed: {
    stroke: "#D94436",
    fill: "#2A1F1E",
    badgeBg: "#D94436",
    badgeText: "#FEEDCD",
    symbol: "CVE",
    // Pointed fractured obelisk: entire rectangular text chamber stays safely inside x=3..97, y=20..97
    silhouettePath: "M3 20 L50 3 L97 20 L97 97 L3 97 Z",
    accentPath: "M50 5 L45 13 L53 18",
  },
  Possessed: {
    stroke: "#E95D06",
    fill: "#2D2420",
    badgeBg: "#E95D06",
    badgeText: "#1B1615",
    symbol: "SHIFT",
    // Iron-clasped beveled monolith: corners chamfered at top y=6..18, wide base y=18..97
    silhouettePath: "M12 6 L88 6 L97 18 L97 97 L3 97 L3 18 Z",
    accentPath: "M24 12 H76",
    rivets: [
      [15, 13],
      [85, 13],
    ],
  },
  Zombie: {
    stroke: "#FFCE34",
    fill: "#2A2520",
    badgeBg: "#FFCE34",
    badgeText: "#1B1615",
    symbol: "STALE",
    // Tilted weathered slab: slanted top stays above y=18 across entire x=3..97 width
    silhouettePath: "M3 10 C32 4 68 9 97 18 L97 97 L3 97 Z",
    accentPath: "M28 11 L24 17 M66 13 L63 18",
  },
  "Bot-Masked": {
    stroke: "#A89B8C",
    fill: "#282321",
    badgeBg: "#51463E",
    badgeText: "#FEEDCD",
    symbol: "BOT",
    // Clockwork-stepped crown keeping full width from y=16..97
    silhouettePath: "M18 4 H82 L82 11 H91 V17 H97 V97 H3 V17 H9 V11 H18 Z",
    accentPath: "M34 10 H66",
  },
  Unknown: {
    stroke: "#8C7D6F",
    fill: "#1E1918",
    badgeBg: "#3D3532",
    badgeText: "#FEEDCD",
    symbol: "UNVERIFIED",
    // Misted arched silhouette kept safely clear above y=18
    silhouettePath: "M3 21 C3 4 97 4 97 21 V97 H3 Z",
    isDashed: true,
  },
  Healthy: {
    stroke: "#4E9A76",
    fill: "#222925",
    badgeBg: "#4E9A76",
    badgeText: "#1B1615",
    symbol: "OK",
    // Classic rounded arch headstone with wide base shoulders
    silhouettePath: "M3 21 C3 4 97 4 97 21 V97 H3 Z",
    accentPath: "M22 14 C36 7 64 7 78 14",
  },
};

export function TombstoneNode({
  pkg,
  isSelected,
  index = 0,
  onSelect,
}: {
  pkg: AnalyzedPackage;
  isSelected: boolean;
  index?: number;
  onSelect: (pkg: AnalyzedPackage) => void;
}) {
  const cfg = CATEGORY_SPEC[pkg.category];
  // Scale monument vertical stature from 158px to 204px using reverse dependents
  const extraHeight = Math.min(pkg.dependentCount, 5) * 9;
  const minHeightPx = 160 + extraHeight;
  const revealDelay = `${Math.min(index, 8) * 45}ms`;

  return (
    <button
      type="button"
      onClick={() => onSelect(pkg)}
      aria-pressed={isSelected}
      aria-label={`${pkg.name} version ${pkg.resolvedVersion ?? pkg.declaredRange ?? "unknown"}, risk score ${pkg.riskScore} of 100, status ${pkg.category}`}
      style={{ minHeight: `${minHeightPx}px`, animationDelay: revealDelay }}
      className={`animate-stone-reveal group relative flex w-full flex-col justify-between px-4 pb-3.5 pt-10 text-left transition-all duration-200 ease-out hover:-translate-y-1.5 hover:drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-secondary)] ${
        isSelected
          ? "-translate-y-1 drop-shadow-[0_10px_18px_rgba(233,93,6,0.24)]"
          : ""
      }`}
    >
      {/* Hand-drawn monument SVG silhouette backdrop */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d={cfg.silhouettePath}
          fill={cfg.fill}
          stroke={isSelected ? "#FFCE34" : cfg.stroke}
          strokeWidth={isSelected ? "2.6" : "1.8"}
          strokeDasharray={cfg.isDashed ? "4 3" : undefined}
          vectorEffect="non-scaling-stroke"
        />
        {cfg.accentPath && (
          <path
            d={cfg.accentPath}
            fill="none"
            stroke={cfg.stroke}
            strokeWidth="1.4"
            opacity="0.75"
            vectorEffect="non-scaling-stroke"
          />
        )}
        {cfg.rivets?.map(([cx, cy]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.4"
            fill={cfg.stroke}
            opacity="0.85"
          />
        ))}
      </svg>

      {/* Top Stone Seal & Risk Numerals (seated inside chamber below SVG crown) */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className="inline-block rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide"
          style={{ backgroundColor: cfg.badgeBg, color: cfg.badgeText }}
        >
          {cfg.symbol}
        </span>
        <span className="font-mono text-sm font-medium text-[var(--text-primary)]">
          {pkg.riskScore}
        </span>
      </div>

      {/* Engraved Package Name & Version */}
      <div className="relative z-10 my-2">
        <p className="truncate font-mono text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-secondary)]">
          {pkg.name}
        </p>
        <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-muted)]">
          {pkg.resolvedVersion
            ? `v${pkg.resolvedVersion}`
            : pkg.declaredRange ?? "unpinned"}
        </p>
      </div>

      {/* Ground Plinth Metadata */}
      <div className="relative z-10 flex items-center justify-between border-t border-[var(--border-subtle)]/60 pt-1.5 font-mono text-[10px] text-[var(--text-muted)]">
        <span>{pkg.isDirect ? "Direct" : "Transitive"}</span>
        <span>
          {pkg.dependentCount} {pkg.dependentCount === 1 ? "ref" : "refs"}
        </span>
      </div>
    </button>
  );
}

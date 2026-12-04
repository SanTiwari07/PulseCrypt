"use client";

import { ArrowDownUp } from "lucide-react";
import { useMemo, useState } from "react";
import type { AnalyzedPackage, RiskCategory } from "@/types/scan";

type SortKey = "riskScore" | "name" | "dependentCount";

const CATEGORY_TEXT_CLASS: Record<RiskCategory, string> = {
  Cursed: "text-[#FF7A6E]",
  Possessed: "text-[#FF8C42]",
  Zombie: "text-[#FFCE34]",
  "Bot-Masked": "text-[#BFB1A0]",
  Unknown: "text-[var(--text-muted)]",
  Healthy: "text-[#5CE0A0]",
};

export function LedgerTable({
  nodes,
  selectedId,
  onSelect,
}: {
  nodes: AnalyzedPackage[];
  selectedId: string | null;
  onSelect: (pkg: AnalyzedPackage) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("riskScore");
  const [ascending, setAscending] = useState(false);

  const sorted = useMemo(() => {
    return [...nodes].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "dependentCount") cmp = a.dependentCount - b.dependentCount;
      else cmp = a.riskScore - b.riskScore;
      return ascending ? cmp : -cmp;
    });
  }, [nodes, sortKey, ascending]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setAscending((v) => !v);
    else {
      setSortKey(key);
      setAscending(key === "name");
    }
  };

  return (
    <div className="no-scrollbar animate-hero-rise overflow-x-auto rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-crypt)]">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] font-semibold text-[var(--text-muted)]">
            <th className="px-3.5 py-3">
              <button
                type="button"
                onClick={() => toggleSort("name")}
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-secondary)]"
              >
                Package <ArrowDownUp className="h-3 w-3" />
              </button>
            </th>
            <th className="px-3.5 py-3">Version</th>
            <th className="px-3.5 py-3">Classification</th>
            <th className="px-3.5 py-3">
              <button
                type="button"
                onClick={() => toggleSort("riskScore")}
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-secondary)]"
              >
                Risk score <ArrowDownUp className="h-3 w-3" />
              </button>
            </th>
            <th className="px-3.5 py-3">
              <button
                type="button"
                onClick={() => toggleSort("dependentCount")}
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-secondary)]"
              >
                Dependents <ArrowDownUp className="h-3 w-3" />
              </button>
            </th>
            <th className="px-3.5 py-3">Telemetry</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)]/70">
          {sorted.map((pkg) => {
            const isSel = pkg.id === selectedId;
            return (
              <tr
                key={pkg.id}
                onClick={() => onSelect(pkg)}
                className={`cursor-pointer transition-colors hover:bg-[var(--bg-secondary)] ${
                  isSel ? "bg-[#352C28]" : ""
                }`}
              >
                <td className="px-3.5 py-2.5 font-mono font-medium text-[var(--text-primary)]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(pkg);
                    }}
                    className="text-left underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)]"
                  >
                    {pkg.name}
                  </button>
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[var(--text-muted)]">
                  {pkg.resolvedVersion
                    ? `v${pkg.resolvedVersion}`
                    : pkg.declaredRange
                    ? `range ${pkg.declaredRange}`
                    : "unknown"}
                </td>
                <td className={`px-3.5 py-2.5 font-mono font-semibold ${CATEGORY_TEXT_CLASS[pkg.category]}`}>
                  {pkg.category}
                </td>
                <td className="px-3.5 py-2.5 font-mono font-medium text-[var(--text-primary)]">
                  {pkg.riskScore}/100
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[var(--text-muted)]">
                  {pkg.dependentCount} ({pkg.isDirect ? "Direct" : "Transitive"})
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[var(--text-muted)]">
                  {pkg.telemetryAvailability}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

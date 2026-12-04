import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-crypt)] text-[var(--text-muted)]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-5 py-8 text-xs md:flex-row md:items-center md:justify-between md:px-8">
        <div className="max-w-lg">
          <p className="font-semibold text-[var(--text-primary)]">
            PulseCrypt Archival Dependency Radar
          </p>
          <p className="mt-1 leading-relaxed text-[var(--text-muted)]">
            Deterministic telemetry highlights packages that merit review. Heuristic alerts identify behavioral shifts and do not assert malicious intent.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/about" className="underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)]">
            Methodology and limits
          </Link>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)]"
          >
            Exorcist CLI
          </a>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt/blob/main/docs/ATTRIBUTIONS.md"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)]"
          >
            Attributions
          </a>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)]"
          >
            MIT License
          </a>
        </div>
      </div>
    </footer>
  );
}

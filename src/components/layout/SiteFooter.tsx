import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-crypt)]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 py-8 text-xs text-[var(--text-muted)] md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="font-semibold text-[var(--text-primary)]">
            PulseCrypt &middot; Deterministic Dependency Intelligence
          </p>
          <p className="mt-1">
            Heuristic risk signals highlight review priorities and do not constitute confirmed proof of malicious intent.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 font-mono">
          <Link href="/about" className="hover:text-[var(--accent-secondary)]">
            Methodology &amp; Limits
          </Link>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt/blob/main/docs/ATTRIBUTIONS.md"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--accent-secondary)]"
          >
            Attributions
          </a>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--accent-secondary)]"
          >
            MIT License
          </a>
        </div>
      </div>
    </footer>
  );
}

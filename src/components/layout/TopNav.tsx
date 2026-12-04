"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { PulseCryptMark } from "@/components/illustrations/PulseCryptMark";

export function TopNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <PulseCryptMark className="h-7 w-7" />
          <span className="font-[family-name:var(--font-berkshire)] text-xl tracking-wide text-[var(--text-primary)]">
            PulseCrypt
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <Link
            href="/#scanner"
            className="font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] hover:text-[var(--accent-secondary)]"
          >
            Crypt Scanner
          </Link>
          <Link
            href="/about"
            className="font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] hover:text-[var(--accent-secondary)]"
          >
            Methodology
          </Link>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt"
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-[var(--border-subtle)] px-3 py-1.5 font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-secondary)]"
          >
            GitHub
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-md border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            <Link
              href="/#scanner"
              onClick={() => setOpen(false)}
              className="font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
            >
              Crypt Scanner
            </Link>
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
            >
              Methodology
            </Link>
            <a
              href="https://github.com/SanTiwari07/PulseCrypt"
              target="_blank"
              rel="noreferrer"
              className="font-[family-name:var(--font-montserrat)] text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]"
            >
              GitHub Repository
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

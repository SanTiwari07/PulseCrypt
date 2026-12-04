"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { PulseCryptMark } from "@/components/illustrations/PulseCryptMark";

export function TopNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <PulseCryptMark className="h-7 w-7 transition-transform duration-300 ease-out group-hover:rotate-[-4deg] group-hover:scale-105" />
          <span className="font-display text-[22px] text-[var(--text-primary)]">
            PulseCrypt
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <Link
            href="/#scanner"
            className="text-sm font-medium text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--accent-secondary)]"
          >
            Scanner
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--accent-secondary)]"
          >
            Methodology
          </Link>
          <Link
            href="/#scanner"
            className="rounded-sm bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-bold text-[var(--text-ink)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--state-hover)] active:translate-y-0 active:scale-[0.98]"
          >
            Run audit
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-sm border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="animate-hero-rise border-t border-[var(--border-subtle)] bg-[var(--bg-crypt)] px-5 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            <Link
              href="/#scanner"
              onClick={() => setOpen(false)}
              className="py-1 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-secondary)]"
            >
              Scanner
            </Link>
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="py-1 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-secondary)]"
            >
              Methodology
            </Link>
            <Link
              href="/#scanner"
              onClick={() => setOpen(false)}
              className="mt-1 inline-block w-fit rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--text-ink)]"
            >
              Run audit
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

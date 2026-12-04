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
        <Link href="/" className="flex items-center gap-2.5 group">
          <PulseCryptMark className="h-7 w-7 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-[22px] text-[var(--text-primary)]">
            PulseCrypt
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          <Link
            href="/#scanner"
            className="text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-secondary)]"
          >
            Scanner
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-secondary)]"
          >
            Field methodology
          </Link>
          <a
            href="https://github.com/SanTiwari07/PulseCrypt"
            target="_blank"
            rel="noreferrer"
            className="border-b border-[var(--border-subtle)] pb-0.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]"
          >
            GitHub source
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-crypt)] px-5 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            <Link
              href="/#scanner"
              onClick={() => setOpen(false)}
              className="py-1 text-sm font-medium text-[var(--text-primary)]"
            >
              Scanner
            </Link>
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="py-1 text-sm font-medium text-[var(--text-primary)]"
            >
              Field methodology
            </Link>
            <a
              href="https://github.com/SanTiwari07/PulseCrypt"
              target="_blank"
              rel="noreferrer"
              className="py-1 text-sm font-medium text-[var(--accent-secondary)]"
            >
              GitHub source
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

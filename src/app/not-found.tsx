import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="text-4xl text-[var(--accent-secondary)]">Tomb Not Found</h1>
      <p className="mt-4 text-base text-[var(--text-muted)]">
        The requested route does not exist inside PulseCrypt.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--text-ink)] hover:bg-[var(--state-hover)]"
      >
        Return to Scanner
      </Link>
    </main>
  );
}

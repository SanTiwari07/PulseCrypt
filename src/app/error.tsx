"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20 text-center">
      <h1 className="text-3xl text-[var(--accent-secondary)]">
        Something Disturbed the Crypt
      </h1>
      <p className="mt-4 text-sm text-[var(--text-muted)]">
        {error.message || "An unexpected error occurred while rendering PulseCrypt."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-[var(--text-ink)] hover:bg-[var(--state-hover)]"
      >
        Try Again
      </button>
    </main>
  );
}

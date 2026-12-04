"use client";

import { FileUp, FlaskConical, Play } from "lucide-react";
import { useRef, useState } from "react";
import type { FixtureId } from "@/schemas/scan";

export function ManifestDropzone({
  isScanning,
  error,
  onScanFixture,
  onScanRawManifest,
}: {
  isScanning: boolean;
  error: string | null;
  onScanFixture: (fixtureId: FixtureId) => void;
  onScanRawManifest: (rawJson: string, fileName: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pastedText, setPastedText] = useState("");

  const handleFile = async (file: File) => {
    const text = await file.text();
    onScanRawManifest(text, file.name);
  };

  return (
    <div id="scanner" className="mt-6 space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        className={`rounded-lg border-2 border-dashed p-5 transition-colors ${
          isDragging
            ? "border-[var(--accent-secondary)] bg-[#3A312D]"
            : "border-[var(--accent-primary)] bg-[var(--bg-secondary)]"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FileUp className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
            <div>
              <p className="font-[family-name:var(--font-montserrat)] text-sm font-semibold text-[var(--text-primary)]">
                Drop <code className="text-[var(--accent-secondary)]">package-lock.json</code> or{" "}
                <code className="text-[var(--accent-secondary)]">package.json</code>
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Only package names and versions are sent to public registries. Private code stays local.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
            <button
              type="button"
              disabled={isScanning}
              onClick={() => inputRef.current?.click()}
              className="rounded-md border border-[var(--text-muted)] px-3.5 py-2 font-[family-name:var(--font-montserrat)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)] disabled:opacity-50"
            >
              Choose File
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => setShowPaste((v) => !v)}
              className="rounded-md border border-[var(--border-subtle)] px-3.5 py-2 font-[family-name:var(--font-montserrat)] text-xs font-semibold text-[var(--text-muted)] hover:border-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              {showPaste ? "Hide Paste" : "Paste JSON"}
            </button>
          </div>
        </div>

        {showPaste && (
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
            <label htmlFor="manifest-paste" className="sr-only">
              Paste package-lock.json or package.json contents
            </label>
            <textarea
              id="manifest-paste"
              rows={5}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder='{"name":"my-app","lockfileVersion":3,"packages":{...}}'
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-2.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                disabled={isScanning || !pastedText.trim()}
                onClick={() => onScanRawManifest(pastedText, "pasted-manifest.json")}
                className="rounded-md bg-[var(--accent-primary)] px-4 py-1.5 font-[family-name:var(--font-montserrat)] text-xs font-bold text-[var(--text-ink)] hover:bg-[var(--state-hover)] disabled:opacity-50"
              >
                Scan Pasted Manifest
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Primary Action & Reproducible Fixtures */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("express-legacy")}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-2.5 font-[family-name:var(--font-montserrat)] text-sm font-bold text-[var(--text-ink)] hover:bg-[var(--state-hover)] disabled:opacity-60"
        >
          <Play className="h-4 w-4 fill-current" />
          {isScanning ? "Scanning Crypt..." : "Scan Legacy Express Demo"}
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("react-workspace")}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 font-[family-name:var(--font-montserrat)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)] disabled:opacity-50"
        >
          Scan Modern React Sample
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("mixed-signals-demo")}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 font-[family-name:var(--font-montserrat)] text-xs font-semibold text-[var(--accent-secondary)] hover:border-[var(--accent-secondary)] disabled:opacity-50"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Signal Calibration Fixture (Demo Data)
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-[var(--state-error)] bg-[#2F1A18] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          <strong className="font-[family-name:var(--font-montserrat)] text-[var(--state-error)]">
            Manifest Rejected:
          </strong>{" "}
          {error}
        </div>
      )}
    </div>
  );
}

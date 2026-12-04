"use client";

import { FileUp } from "lucide-react";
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
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setSelectedLabel(file.name);
    const text = await file.text();
    onScanRawManifest(text, file.name);
  };

  return (
    <div id="scanner" className="mt-7 space-y-4">
      {/* Unified Field Intake Strip */}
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
        className={`rounded-sm border-l-4 p-4 transition-colors ${
          isDragging
            ? "border-[var(--accent-secondary)] bg-[#352C28]"
            : "border-[var(--accent-primary)] bg-[var(--bg-secondary)]"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FileUp className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-secondary)]" />
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Drop or select <code className="text-[var(--accent-secondary)]">package-lock.json</code> or{" "}
                <code className="text-[var(--accent-secondary)]">package.json</code>
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {selectedLabel
                  ? `Selected manifest: ${selectedLabel}. Only package names and versions query public registries.`
                  : "Private source files remain local. Only package names and versions query public registries."}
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
              className="rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-[var(--text-ink)] transition-all duration-150 hover:bg-[var(--state-hover)] active:scale-[0.98] disabled:opacity-50"
            >
              Scan dependencies
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => setShowPaste((v) => !v)}
              className="border-b border-[var(--border-subtle)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] disabled:opacity-50"
            >
              {showPaste ? "Hide JSON editor" : "Paste manifest JSON"}
            </button>
          </div>
        </div>

        {showPaste && (
          <div className="animate-hero-rise mt-4 border-t border-[var(--border-subtle)] pt-3">
            <label htmlFor="manifest-paste" className="block text-xs font-medium text-[var(--text-muted)]">
              Paste raw manifest contents
            </label>
            <textarea
              id="manifest-paste"
              rows={5}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder='{"name":"my-app","lockfileVersion":3,"packages":{...}}'
              className="no-scrollbar mt-1.5 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-crypt)] p-3 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60"
            />
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                disabled={isScanning || !pastedText.trim()}
                onClick={() => onScanRawManifest(pastedText, "pasted-manifest.json")}
                className="rounded-sm bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-bold text-[var(--text-ink)] transition-all duration-150 hover:bg-[var(--state-hover)] active:scale-[0.98] disabled:opacity-50"
              >
                Analyze pasted manifest
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Primary Demo Action + Concise Specimen Links */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("express-legacy")}
          className="rounded-sm border border-[var(--accent-secondary)] px-4 py-2 text-xs font-semibold text-[var(--accent-secondary)] transition-all duration-150 hover:bg-[var(--accent-secondary)] hover:text-[var(--text-ink)] active:scale-[0.98] disabled:opacity-50"
        >
          {isScanning ? "Inspecting registries..." : "Explore the demo"}
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("react-workspace")}
          className="text-xs font-medium text-[var(--text-muted)] underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          Modern React sample
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => onScanFixture("mixed-signals-demo")}
          className="text-xs font-medium text-[var(--text-muted)] underline decoration-[var(--border-subtle)] underline-offset-4 hover:text-[var(--accent-secondary)] disabled:opacity-50"
        >
          Calibration specimen (all risk states)
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="border-l-4 border-[var(--state-error)] bg-[#2F1A18] px-4 py-3 text-sm text-[var(--text-primary)]"
        >
          <span className="font-semibold text-[#FF8A80]">Manifest validation failed:</span> {error}{" "}
          Check that the file is valid JSON containing <code className="text-[var(--accent-secondary)]">packages</code> or{" "}
          <code className="text-[var(--accent-secondary)]">dependencies</code>.
        </div>
      )}
    </div>
  );
}

# PulseCrypt Core Requirements (EARS + Spec It Safe)

## Functional Requirements

1. **REQ-1 (Lockfile Ingestion):** WHEN a user uploads a `package-lock.json` (v2/v3) or selects a demonstration fixture, THE SYSTEM SHALL parse direct and transitive dependencies into a deduplicated directed graph within 50ms for up to 500 packages.
2. **REQ-2 (Server-Side Intelligence Enrichment):** WHEN a valid dependency graph is parsed, THE SYSTEM SHALL query `api.deps.dev/v3alpha/versionbatch`, `api.deps.dev/v3alpha/projectbatch`, `api.osv.dev/v1/querybatch`, and `registry.npmjs.org` server-side with bounded concurrency and fall back gracefully to cached fixture telemetry only if an explicit demo fixture experiences upstream outages.
3. **REQ-3 (Deterministic Risk Engine):** THE SYSTEM SHALL compute a deterministic `0-100` risk score per package strictly from observable registry and advisory signals (`Decay`, `MaintainerFlip`, `InstallScript`, `OSV`), attaching an explainable evidence array with availability confidence (`observed`, `heuristic`, `unavailable`).
4. **REQ-4 (Haunted Storybook Crypt & Ledger):** THE SYSTEM SHALL render every analyzed dependency inside both a risk-encoded SVG Crypt canvas and an accessible sortable HTML Ledger Table, preserving full functionality under `prefers-reduced-motion`.
5. **REQ-5 (Seance Evidence & Exorcism Manifest):** WHEN a user selects a dependency node, THE SYSTEM SHALL display raw supporting evidence, clearly separate confirmed vulnerabilities from heuristic warnings, and export a structured Exorcism Manifest for the Kiro Crew companion workflow.

## Security Requirements (Spec It Safe)

1. **SEC-1 (Upload Size & DoS Cap):** IF a request body exceeds 5 MB or lacks valid lockfile fields, THE SYSTEM SHALL reject it with HTTP `413` or `400` prior to external network calls.
2. **SEC-2 (No Arbitrary Execution):** THE SYSTEM SHALL NEVER execute `eval()`, `new Function()`, `npm install`, or package lifecycle scripts on the Next.js server.
3. **SEC-3 (No SSRF):** THE SYSTEM SHALL restrict outbound server requests strictly to allowlisted hosts (`api.deps.dev`, `api.osv.dev`, `registry.npmjs.org`).
4. **SEC-4 (XSS Containment):** THE SYSTEM SHALL treat all third-party registry strings (`deprecated`, `description`, `scripts`) as untrusted text rendered via React escaping only.

## Correctness Properties (Property-Based Verification Invariants)

1. **PROP-1 (Score Boundedness & Determinism):** FOR ALL generated `ParsedDependency` and `PackageTelemetry` inputs, `scorePackage()` SHALL produce an integer score strictly in `[0, 100]` and return identical outputs across repeated evaluations with the same `observedAt` timestamp.
2. **PROP-2 (No False Safety on Missing Telemetry):** WHEN `telemetry.availability === "unavailable"` AND zero risk signals fired positively, THE SYSTEM SHALL classify `category === "Unknown"` rather than `"Healthy"`.
3. **PROP-3 (Direct-Dependency Hoisting Monotonicity):** FOR ALL deduplicated dependency graphs produced by `parseDependencyManifest()`, declaring a package directly under root `dependencies` SHALL preserve `isDirect === true` even when the lockfile hoists a shallow node or lists duplicate transitive edges.
4. **PROP-4 (Parser Fail-Closed Behavior):** FOR ALL malformed, empty, or oversized strings, `parseDependencyManifest()` SHALL either return a structured parse failure or throw a clean domain error without unhandled process crashes.

# Kiro Spec-Driven Workflow & Audit Log

This document records the exact `.kiro/` artifacts, engineering rules, property-based invariants, and bugs identified and verified during PulseCrypt development.

## Tracked `.kiro/` Artifacts

1. **Specification (`.kiro/specs/pulsecrypt-core/`):**
   - `requirements.md`: Defines EARS-syntax functional requirements (`REQ-1` to `REQ-5`), Spec It Safe security constraints (`SEC-1` to `SEC-4`), and formal correctness properties (`PROP-1` to `PROP-4`).
   - `design.md`: Establishes strict server/client separation, deterministic scoring rules without LLM risk invention, and Haunted Storybook tokens.
   - `tasks.md`: Tracks delivery waves across parser, live telemetry services, Crypt/Ledger UI, companion CLI, and release verification.
2. **Steering (`.kiro/steering/pulsecrypt-standards.md`):**
   - Prevents purple-blue gradients, glassmorphism, generic 3-column feature grids, emoji chrome, or conflating heuristic warnings (`MaintainerFlip`, `InstallScript`, `Bot-Mask`) with confirmed attacks.
3. **Hooks (`.kiro/hooks/vitest-on-save.kiro.hook`):**
   - Triggers Vitest runs on edits to `src/server/**/*.ts` to enforce continuous deterministic signal correctness.
4. **Companion Spec (`../PulseCrypt-Crew-Exorcist/.kiro/specs/exorcist-agent/`):**
   - Governs Exorcism Manifest Zod schema validation, dry-run static AST/text transformations (`request -> native fetch`, `moment -> dayjs`, `lodash -> native ES helpers`), and fail-closed container isolation checks.

## How Spec-Driven Review & Property-Based Testing Caught Real Bugs

- **REQ-1 (`isDirect` hoisting defect):** Initial lockfile tests revealed that when `package-lock.json` v3 hoists `request` or `lodash` cleanly to `node_modules/<name>`, relying purely on nested path depth misclassified transitive packages if `directDeclared` wasn't checked. Fixed in `src/server/parsers/lockfile.ts` and guarded by property `PROP-3`.
- **REQ-2 (`api.deps.dev/v3alpha` batch endpoint 404):** Independent live API audit discovered `https://api.deps.dev/v3/versionbatch` returned HTTP 404 while Google's batch endpoints live on `https://api.deps.dev/v3alpha/versionbatch` and `https://api.deps.dev/v3alpha/projectbatch`. Updating `src/server/services/deps-dev/client.ts` restored live OpenSSF Maintained scores (`lodash`, `express`, `zod`, `next`) without false `partial_unavailable` warnings.
- **PROP-1 & PROP-2 (`tests/unit/risk-engine/properties.test.ts`):** Derived directly from `requirements.md`, `fast-check` runs randomized sweeps verifying `[0, 100]` score clamping, strict determinism on fixed `observedAt`, and fail-safe `Unknown` categorization when upstream telemetry is `unavailable`.
- **UI & Companion Defects Caught in Closed-Loop QA:** Fixed `"4 Confirmed OSV Advisorys"` -> `"4 Confirmed OSV Advisories"`, added syntax-colored diff output and fallback messages in `SeanceDrawer.tsx`, replaced `break-all` with `[overflow-wrap:anywhere]`, color-coded `LedgerTable.tsx` categories, and replaced non-greedy callback regex in `PulseCrypt-Crew-Exorcist/src/migration/recipes.ts` with balanced-brace function parsing.

## Environment Transparency

The versioned `.kiro/` specs, steering rules, save hooks, and `fast-check` property suites run cleanly in standard Node.js / CI (`npm test`). Standalone Kiro Desktop / `kiro-cli` binaries were not installed in this Windows build environment, so verification and code review were executed directly under versioned `.kiro/` specifications, Vitest/TypeScript/ESLint/Playwright gates, and GitHub Actions CI rather than via a host Kiro binary.

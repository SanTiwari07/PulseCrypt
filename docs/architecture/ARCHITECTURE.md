# PulseCrypt Architecture

PulseCrypt separates deterministic dependency intelligence in the web application from offline migration execution in the companion **PulseCrypt Crew Exorcist** CLI.

## Web Pipeline (`src/`)

1. **Manifest Ingestion (`src/server/parsers/lockfile.ts`)**
   - Supports `package-lock.json` (`lockfileVersion` 2 and 3) and `package.json`.
   - Enforces a 5 MB payload guard and distinguishes resolved pinned versions from declared unpinned ranges (`unpinned_range`).
   - Correctly maps direct dependencies even when hoisted to flat top-level lockfile paths.

2. **Live Telemetry Enrichment (`src/server/services/`)**
   - Fetches batch advisory matches from `https://api.osv.dev/v1/querybatch`.
   - Fetches package freshness, npm deprecation messages, lifecycle hooks (`preinstall`, `install`, `postinstall`), and maintainer sets across releases from `https://registry.npmjs.org/`.
   - Queries `https://api.deps.dev/v3alpha` (`versionbatch` and `projectbatch`) for OpenSSF Scorecard metrics (`Maintained` score).
   - Enforces domain allowlisting (`src/lib/security/allowlist.ts`) and bounded timeouts.
   - Falls back cleanly to a verified cached calibration snapshot when an explicit fixture fails upstream, and labels unverified custom packages `unavailable` rather than safe.

3. **Deterministic Risk Engine (`src/server/risk-engine/`)**
   - Combines transparent rules into a `0..100` score and category (`Cursed`, `Possessed`, `Zombie`, `Bot-Masked`, `Unknown`, `Healthy`):
     - **OSV Advisory:** Confirmed CVE match (`+15` to `+30`)
     - **Deprecation / Stagnation:** Deprecated or dormant `>=24` months with low OpenSSF Maintained score (`+25` to `+35`, excluding minimal stable utilities such as `ms`)
     - **Maintainer Shift (Heuristic):** Current vs. prior release maintainer handle mismatch (`+30`)
     - **Install Lifecycle Scripts (Heuristic):** Presence of `preinstall` or `postinstall` (`+10` to `+25`)
     - **Bot-Mask (Heuristic):** Bot-only commit signals when repository commit authorship is available (`+15`)

4. **Haunted Storybook Interface (`src/components/`)**
   - **Crypt Map (`CryptCanvas.tsx` + `TombstoneNode.tsx`):** Upper Ridge (direct dependencies) and Lower Vault (transitive dependencies) with height encoding reverse-dependent blast radius and shape/seal badges avoiding color-only reliance.
   - **Ledger Table (`LedgerTable.tsx`):** Sortable, high-contrast keyboard/screen-reader table with full parity.
   - **Seance Evidence Drawer (`SeanceDrawer.tsx`):** Untrusted npm metadata rendered strictly escaped, signal provenance breakdown, Exorcism Manifest JSON export, and server-side static migration diff preview.

See [`docs/diagrams/system_architecture.mmd`](../diagrams/system_architecture.mmd) and [`docs/diagrams/user_journey.mmd`](../diagrams/user_journey.mmd).

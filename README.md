# PulseCrypt

> **Exhume silent dependencies before trouble strikes.** Deterministic pre-CVE supply-chain risk radar and Haunted Storybook Crypt built with Next.js 15, TypeScript, Tailwind CSS v4, and live public registry intelligence (`osv.dev`, `registry.npmjs.org`, `deps.dev`).

![PulseCrypt Desktop Landing and Dropzone](docs/screenshots/hero-desktop.png)

## Why PulseCrypt Exists

Standard vulnerability scanners stay green until a CVE is formally filed. Long before an exploit publishes, abandoned packages accumulate unmaintained surface area, ship surprise `preinstall` / `postinstall` scripts, lose original maintainers (`MaintainerFlip`), or mask stagnation behind automated dependency-bump bots (`Bot-Mask`).

PulseCrypt pairs an editorial **Haunted Storybook Crypt** interface with a strictly non-LLM, reproducible scoring engine (`0..100`) and full keyboard/screen-reader table parity so security engineers can triage blast radius, inspect exact registry evidence, and export an Exorcism Manifest for offline remediation.

## Key Capabilities

- **Live Registry Enrichment with Honest Degradation:** Scans uploaded or pasted `package-lock.json` (v2/v3) and `package.json` manifests against `api.osv.dev/v1/querybatch`, `registry.npmjs.org`, and `api.deps.dev/v3`. Missing upstream telemetry is explicitly surfaced as `unavailable` or `partial` and never misclassified as healthy.
- **Confirmed vs. Heuristic Provenance:** Separates verified OSV advisories and npm deprecation notices from heuristic warnings (`MaintainerFlip`, `InstallScript`, `Bot-Mask`) and excluded benign micro-utilities (`ms`).
- **Dual Crypt Map & Sortable Ledger Table:** Visualizes direct dependencies on the Upper Ridge and transitive dependencies in the Lower Vault, alongside a full-parity sortable Ledger Table with category filter pills and package search.
- **Seance Evidence Drawer & Static Diff Previews:** Displays per-signal risk contributions, untrusted metadata escaped strictly as text, static migration diff previews (`/api/remediation`), and downloadable `pulsecrypt-manifest-*.json` files.
- **Isolated Companion Handoff (`PulseCrypt-Crew-Exorcist`):** A standalone CLI companion consumes exported Exorcism Manifests locally without ever executing third-party install scripts inside the web application.

## Visual Showcase

| Signal Calibration Crypt Map | Ledger Table & Evidence Drawer | Static Diff Preview |
| :---: | :---: | :---: |
| ![Signal Calibration Crypt Map](docs/screenshots/crypt-map-calibration.png) | ![Ledger Table and Evidence Drawer](docs/screenshots/ledger-table-drawer.png) | ![Static Diff Preview in Seance Drawer](docs/screenshots/static-diff-drawer.png) |

## Architecture Summary

```text
package-lock.json / package.json
   │
   ▼  (max 5 MB, no private code transmitted)
Lockfile Parser (src/server/parsers/lockfile.ts)
   │
   ▼  (allowlisted external hosts only)
Telemetry Enricher ──► osv.dev ──► registry.npmjs.org ──► deps.dev
   │
   ▼  (deterministic 0..100 rule engine)
Risk Engine (src/server/risk-engine/)
   │
   ├──► Crypt Map + Sortable Ledger Table + Seance Evidence Drawer
   └──► Exorcism Manifest JSON ──► PulseCrypt-Crew-Exorcist (offline CLI)
```

For full module contracts and data boundaries, read [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md), [docs/LIMITATIONS.md](docs/LIMITATIONS.md), and [SECURITY.md](SECURITY.md).

## Getting Started

```bash
# 1. Install dependencies (Node 20+ recommended)
npm install

# 2. Verify types, lint rules, unit + integration tests, and production build
npm run typecheck
npm run lint
npm run test
npm run build

# 3. Start PulseCrypt locally
npm run dev
```

Open `http://localhost:3000` and try any of the three built-in modes:
1. **Scan Legacy Express Demo** — inspects a realistic Express 4 tree (`lodash`, `request`, `moment`, `express`, `ms`, `debug`, `dotenv`) live against public registries.
2. **Scan Modern React Sample** — inspects a modern Next/React/Zod sample.
3. **Signal Calibration Fixture (Demo Data)** — inspects fixed snapshot cases showcasing `Cursed`, `Possessed`, `Zombie`, `Bot-Masked`, and `Healthy` categories together.

## Quality Checks & Companion CLI

- **Web App Verification:** `tsc --noEmit`, `eslint .`, `vitest run` (unit & integration suites under `tests/`), and `next build`.
- **Companion CLI (`../PulseCrypt-Crew-Exorcist`):** Consumes `pulsecrypt-manifest-*.json`, produces unified diffs (`request -> native fetch`, `moment -> dayjs`, `lodash -> native ES helpers`), probes `docker info`, and refuses host execution of third-party lifecycle scripts when container isolation is inactive.

## Attributions & License

- Built by [Sanskar Tiwari](https://github.com/SanTiwari07) for **Kiroween 2026** (Costume Contest & Kiro Crew tracks).
- Asset & API attributions are documented in [docs/ATTRIBUTIONS.md](docs/ATTRIBUTIONS.md).
- Released under the [MIT License](LICENSE).

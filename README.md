<p align="center">
  <img src="docs/brand/banner.png" alt="PulseCrypt: Pre-CVE dependency risk and supply-chain necromancy inside a Haunted Storybook Crypt. Warm charcoal card paired with burnt orange owl silhouette illustration and signal legend chips." width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/telemetry-osv.dev%20%C2%B7%20npm%20%C2%B7%20deps.dev-123232?style=flat-square" alt="Live osv.dev, npm, and deps.dev telemetry">
  <img src="https://img.shields.io/badge/tests-34%20web%20%2B%205%20CLI%20passing-065f2c?style=flat-square" alt="34 web and 5 CLI tests passing">
  <img src="https://img.shields.io/badge/kiro-specs%20%C2%B7%20steering%20%C2%B7%20hooks-E95D06?style=flat-square" alt="Kiro specs, steering, and hooks">
  <img src="https://img.shields.io/badge/license-MIT-4d5c58?style=flat-square" alt="MIT License">
</p>

<p align="center">
  <a href="#thursday-1142-pm-release-night">The problem</a> &middot;
  <a href="#what-pulsecrypt-does">What it does</a> &middot;
  <a href="#a-walk-through-the-app">Screens</a> &middot;
  <a href="#how-pulsecrypt-thinks">How it thinks</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#kiro-workflow-and-companion-cli">Kiro &amp; CLI</a> &middot;
  <a href="#run-it">Run it</a>
</p>

---

## Thursday, 11:42 pm, release night

Your CI pipeline passes `npm audit` with zero red blockers on a forty-package lockfile. Three transitive packages have no published CVE yet, so every traditional dashboard glows green.

Look closer inside `package-lock.json` and a different picture emerges. One direct package has not pushed a non-bot commit in three years. A maintainer handle disappeared two patch releases ago and was replaced by an unverified account. A deep utility silently added a `postinstall` shell script last quarter. Another package is deprecated on npm while teams keep importing its legacy API.

A binary pass/fail security badge cannot separate an urgent supply-chain shift from a harmless stable helper like `ms`. Engineers either ignore alert fatigue or ship silent single points of failure.

**PulseCrypt was built for that audit.**

### Why binary scanners miss early risk

| Signal Surface | What Traditional CVE Tools Do | What PulseCrypt Measures |
|---|---|---|
| **Dormant packages without CVEs** | Report clean / zero vulnerabilities | Scores release age paired with `deps.dev` OpenSSF Maintained score (`Zombie`) |
| **Sudden maintainer ownership changes** | Ignore npm publisher deltas | Compares current release maintainers with the prior release (`Possessed`, heuristic warning) |
| **New lifecycle scripts** | Silent unless a known IOC database hits | Inspects `preinstall`, `install`, and `postinstall` additions cleanly without running them |
| **Missing upstream metadata** | Either skip silently or assume safe | Labels missing endpoints `unavailable` (`Unknown`), never conflating absent data with safety |

## What PulseCrypt does

PulseCrypt treats dependency auditing as inspectable evidence rather than opaque magic numbers. Every package node inside a `package-lock.json` (v1, v2, v3) or `package.json` passes through deterministic verification stages:

1. **Local Lockfile Parsing (`src/server/parsers/lockfile.ts`):** Builds a deduplicated directed dependency graph client-protected up to 5 MB. Private source files never leave your machine; only package names and versions query public registries.
2. **Live Registry Enrichment (`src/server/services/`):** Concurrently queries `api.osv.dev/v1/querybatch`, `registry.npmjs.org`, and `api.deps.dev/v3alpha`. Failed or partial upstream calls degrade gracefully with explicit telemetry notices.
3. **Deterministic Risk Scoring (`0..100`):** Combines confirmed OSV advisories, npm deprecation notices, release staleness calibrated against OpenSSF Maintained scores, and heuristic warnings (`MaintainerFlip`, `InstallScript`, `Bot-Mask`).

### Three promises

- **The language model never invents a risk score.** Every integer point contribution is computed by deterministic unit-tested TypeScript rules (`scorePackage()`), with exact signal source citations attached.
- **Heuristic warnings stay distinct from confirmed compromise.** Maintainer shifts and install scripts prompt human review as heuristic indicators rather than falsely claiming malicious proof.
- **Untrusted package code never runs on the host or web server.** Migration diffs are drafted statically and handed off via Exorcism Manifests to the standalone companion CLI ([PulseCrypt-Crew-Exorcist](https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist)).

## A walk through the app

Every image below captures the running Next.js 15 application against real `osv.dev`, `npm`, and `deps.dev/v3alpha` responses.

<table>
<tr>
<td width="50%">
  <img src="docs/screenshots/landing-desktop.png" alt="PulseCrypt Haunted Field Guide landing page with Berkshire Swash headline, moonlit owl artwork, and left-accented lockfile intake"><br>
  <b>Haunted Field Guide intake.</b> Drop or paste a lockfile, or launch any of the three inspection samples in one click. Private source stays local.
</td>
<td width="50%">
  <img src="docs/screenshots/crypt-desktop.png" alt="Calibration specimen Crypt Map showing distinct SVG monument silhouettes alongside the warm parchment Investigative Dossier"><br>
  <b>Six stone silhouettes and Parchment Dossier.</b> Stature scales with reverse-dependent blast radius while fractured obelisks, riveted monoliths, slanted slabs, and clockwork tablets encode risk independent of color.
</td>
</tr>
<tr>
<td width="50%">
  <img src="docs/screenshots/ledger-desktop.png" alt="Full-parity archival Ledger table next to live lodash dossier on express-legacy fixture"><br>
  <b>Archival Ledger and live scoring.</b> Sortable dependency register paired with real-time <code>osv.dev</code>, <code>npm</code>, and <code>deps.dev</code> evidence.
</td>
<td width="50%">
  <img src="docs/screenshots/remediation.png" alt="Warm parchment Evidence Dossier with syntax-highlighted static lodash migration diff and Exorcist CLI command"><br>
  <b>Safe static migration diffs.</b> Preview exact replacement diffs in-browser and copy deterministic handoff commands for the offline companion CLI.
</td>
</tr>
</table>

Additional full-page, scanner drawer, methodology, and mobile views (`390x844` across landing, scanner, Crypt map, ledger, and dossier) are archived in [docs/screenshots/](docs/screenshots/).

A full-parity sortable **Ledger archive** sits one toggle away alongside category filters and live search so keyboard and screen-reader users inspect identical telemetry cleanly.

## How PulseCrypt thinks

- **Confirmed Vulnerability (`+15` to `+30`):** Direct version match from `api.osv.dev/v1/querybatch` (`Cursed`).
- **Observed Deprecation or Stagnation (`+25` to `+35`):** Official npm deprecation notice or `>=24` months without releases paired with low OpenSSF Maintained scores (`Zombie`). Minimal zero-CVE micro-utilities with at most one dependency (such as `ms`) remain `Healthy` to avoid false-positive age penalties.
- **Maintainer Ownership Shift (`+30`, Heuristic):** Compares maintainer handles on the inspected version against the prior release (`Possessed`).
- **Install Lifecycle Hooks (`+10` to `+25`, Heuristic):** Surfaces `preinstall`, `install`, or `postinstall` commands escaped strictly as text.

## Architecture

<p align="center">
  <img src="docs/architecture/architecture-overview.png" alt="PulseCrypt four-stage pipeline from lockfile parser through allowlisted APIs and deterministic engine to the isolated PulseCrypt-Crew-Exorcist CLI companion" width="100%">
</p>

Detailed module boundaries and security notes live in [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) and [SECURITY.md](SECURITY.md).

## Kiro workflow and companion CLI

- **Kiro Spec-Driven Engineering ([docs/KIRO_WORKFLOW.md](docs/KIRO_WORKFLOW.md)):** Root `.kiro/specs/pulsecrypt-core/`, `.kiro/steering/pulsecrypt-standards.md`, and `.kiro/hooks/vitest-on-save.kiro.hook` codify EARS requirements, Spec It Safe security constraints, and `fast-check` property invariants verified across 150+ randomized runs per assertion.
- **Standalone Kiro Crew Companion ([PulseCrypt-Crew-Exorcist](https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist)):** Separate MIT repository exposing both an offline migration CLI (`npm run exorcise`) and a stdio MCP server (`.mcp.json`) for automated `request -> fetch()`, `moment -> dayjs`, and `lodash -> structuredClone()` static diffs. It probes Docker before allowing container test execution and marks runtime tests unavailable whenever the container daemon is inactive.

## Run it

```bash
# 1. Clone and install dependencies
git clone https://github.com/SanTiwari07/PulseCrypt.git
cd PulseCrypt
npm install

# 2. Run typecheck, ESLint, 34 unit/property/regression tests, and Next.js build
npm run typecheck
npm run lint
npm run test
npm run build

# 3. Launch locally
npm run dev
```

Open `http://localhost:3000` and try **Explore the demo**, **Modern React sample**, or **Calibration specimen (all risk states)**, or upload any local `package-lock.json`.

## Deployment status

The production Next.js build (`npm run build`) and headless Chromium end-to-end suite (`npm run start`) pass cleanly on all endpoints (`/`, `/about`, `/api/scan`, `/api/remediation`). Public cloud hosting via Vercel can be linked directly from this GitHub repository (`SanTiwari07/PulseCrypt`) with zero paid services or custom secrets required.

## Known limitations

- **External API rate limits:** Heavy unauthenticated lockfiles querying `registry.npmjs.org` are capped cleanly (`30` prioritized packuments per request) with explicit `partial` / `unavailable` markers rather than hanging.
- **Runtime container sandboxing:** Isolated verification inside `PulseCrypt-Crew-Exorcist` requires a running Docker Engine daemon on the host; when inactive, only static AST/text migration diffs are emitted and labeled honestly (`unavailable (container isolation daemon inactive)`).

## Attributions and license

Built by [Sanskar Tiwari](https://github.com/SanTiwari07) for **Kiroween 2026**. Visual inspiration, font attributions, and public registry data sources are listed in [docs/ATTRIBUTIONS.md](docs/ATTRIBUTIONS.md). Released under the [MIT License](LICENSE).

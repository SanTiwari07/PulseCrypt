<p align="center">
  <img src="docs/assets/banner.png" alt="PulseCrypt: Dependency intelligence beyond known vulnerabilities" width="100%">
</p>

<p align="center">
  <a href="https://github.com/SanTiwari07/PulseCrypt/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/SanTiwari07/PulseCrypt/ci.yml?branch=main&style=flat-square&label=CI&color=285D44" alt="CI status"></a>
  <a href="https://pulse-crypt.vercel.app"><img src="https://img.shields.io/badge/live%20app-vercel-E95D06?style=flat-square" alt="Live deployment on Vercel"></a>
  <img src="https://img.shields.io/badge/Next.js-15-221E1D?style=flat-square" alt="Next.js 15">
  <img src="https://img.shields.io/badge/TypeScript-5.8-221E1D?style=flat-square" alt="TypeScript 5.8">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-51463E?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="https://pulse-crypt.vercel.app"><b>Live App</b></a>
  &nbsp;&middot;&nbsp;
  <a href="https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist"><b>Companion CLI</b></a>
  &nbsp;&middot;&nbsp;
  <a href="#risk-methodology">Methodology</a>
  &nbsp;&middot;&nbsp;
  <a href="#system-architecture">Architecture</a>
  &nbsp;&middot;&nbsp;
  <a href="#getting-started">Getting Started</a>
</p>

**PulseCrypt** is a deterministic supply-chain dependency intelligence application built with Next.js and TypeScript. It pairs confirmed vulnerability lookups with package health, maintainer ownership, and lifecycle hook evidence inside a visual Crypt map and an accessible archival Ledger.

- **Live deployment:** [pulse-crypt.vercel.app](https://pulse-crypt.vercel.app)
- **Companion CLI repository:** [PulseCrypt-Crew-Exorcist](https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist)
- **Demo walkthrough video:** [Watch on YouTube](https://youtu.be/d-CiM14Vayw)

<p align="center">
  <a href="https://youtu.be/d-CiM14Vayw">
    <img src="docs/assets/social-preview.png" alt="Watch the PulseCrypt demonstration video on YouTube" width="680">
  </a>
</p>

---

## The problem

Conventional security scanners like `npm audit` work well for cataloged CVEs, but supply-chain risk frequently appears before a CVE is published. A dependency lockfile can clear an advisory check while still carrying warning signs worth reviewing:

- Packages left unmaintained for years with declining maintainer responsiveness.
- Releases explicitly marked deprecated upstream without replacement tooling in place.
- Maintainer sets rotating abruptly between published npm versions.
- Lifecycle scripts (`preinstall`, `install`, `postinstall`) appearing in package manifests.
- Partial or rate-limited registry lookups silently treated as clean passes.

Stale or hook-using packages are not automatically compromised, and conventional advisory scanners remain essential. PulseCrypt adds deterministic context around package maintenance and provenance alongside CVE evidence while keeping missing telemetry explicitly labeled `unavailable`.

## What PulseCrypt does

1. **Provide a dependency manifest:** Upload or paste `package-lock.json` (`lockfileVersion` 1, 2, or 3) or `package.json`, or run one of three built-in samples (`express-legacy`, `modern-react`, or `mixed-signals`). Only dependency names and resolved versions are queried upstream.
2. **Retrieve public intelligence:** `/api/scan` concurrently queries allowlisted endpoints at `api.osv.dev`, `registry.npmjs.org`, and `api.deps.dev/v3alpha`.
3. **Calculate deterministic risk signals:** `scorePackage()` evaluates each node across five transparent rule modules into a clamped `0..100` integer score without language-model score generation.
4. **Explore the Crypt map:** View direct dependencies along the Upper Ridge and transitive dependencies in the Lower Vault, with stone height scaling by reverse-dependent references and distinct SVG monument shapes avoiding color-only encoding.
5. **Inspect supporting evidence:** Open any node's Evidence Dossier to read exact signal contributions, source provenance, and escaped lifecycle hook strings, or toggle the sortable Ledger archive for tabular and keyboard parity.
6. **Preview static remediation:** For supported packages (`lodash`, `request`, `moment`), preview deterministic static replacement diffs from `/api/remediation`.
7. **Export an Exorcism Manifest:** Download a structured JSON manifest for offline dry-run refactoring and isolated verification inside [PulseCrypt-Crew-Exorcist](https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist).

## Product experience

All screenshots below capture the running production Next.js 15 interface against real telemetry and built-in inspection fixtures.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/landing-desktop.png" alt="PulseCrypt Haunted Field Guide landing screen with manifest uploader and owl illustration"><br>
      <b>Manifest intake.</b> Drop or paste a lockfile up to 5 MB, or launch built-in fixtures directly from the hero panel.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/crypt-desktop.png" alt="Crypt visualization on mixed-signals fixture showing distinct stone silhouettes and parchment Evidence Dossier"><br>
      <b>Crypt map and Evidence Dossier.</b> Fractured obelisks, riveted monoliths, slanted slabs, and clockwork tablets encode risk class and blast radius together.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/ledger-desktop.png" alt="Sortable Ledger archive next to live lodash telemetry on express-legacy fixture"><br>
      <b>Sortable Ledger archive.</b> Complete keyboard-accessible table parity displaying version, classification, risk score, reverse dependents, and telemetry coverage.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/remediation.png" alt="Static migration diff preview and Exorcism Manifest export inside the lodash dossier"><br>
      <b>Static migration preview.</b> Inspect unified diffs, copy the offline CLI command, or export an Exorcism Manifest for the companion tool.
    </td>
  </tr>
</table>

Additional views covering the raw JSON editor ([scanner-desktop.png](docs/screenshots/scanner-desktop.png)), the risk methodology page ([about-desktop.png](docs/screenshots/about-desktop.png)), and `390x844` mobile layouts ([landing-mobile.png](docs/screenshots/landing-mobile.png), [crypt-mobile.png](docs/screenshots/crypt-mobile.png), [ledger-mobile.png](docs/screenshots/ledger-mobile.png), [evidence-mobile.png](docs/screenshots/evidence-mobile.png)) are stored in [docs/screenshots/](docs/screenshots/).

## Core functionality

- **Local lockfile parser (`src/server/parsers/lockfile.ts`):** Enforces a 5 MB payload ceiling, supports `package-lock.json` v1/v2/v3 and `package.json`, distinguishes resolved versions from unpinned declarations, and tracks hoisted direct dependencies accurately.
- **Concurrent upstream enrichment (`src/server/services/enricher.ts`):** Queries OSV advisories in batch, fetches npm packuments (capped at 30 prioritized packages per scan to protect unauthenticated rate limits), and resolves OpenSSF Scorecard `Maintained` metrics via `api.deps.dev/v3alpha`.
- **Deterministic scoring engine (`src/server/risk-engine/`):** Evaluates five independent signal modules (`osvVulnerability`, `staleness`, `maintainerFlip`, `installScript`, `botMask`) against a fixed observation timestamp for reproducible scores.
- **Crypt visualization and accessible Ledger (`CryptCanvas.tsx`, `LedgerTable.tsx`):** Couples top-60 interactive SVG monument nodes with a full-package sortable data table and category filters.
- **Static remediation previews (`src/app/api/remediation/route.ts`):** Serves server-side static unified diffs (`lodash`, `request`, `moment`) and packages remediation context into downloadable manifests without executing target code.
- **Cached calibration fixtures (`src/lib/cache/fixtures.ts`):** Built-in sample manifests ensure demonstration reliability while explicitly labeling cached fallback mode when live upstreams fail.

## Risk methodology

PulseCrypt assigns each analyzed dependency a `0..100` integer risk score and classifies it according to observed vs. heuristic evidence rules in `src/server/risk-engine/scoring/scorePackage.ts`:

| Category | Meaning | Supporting evidence | Important limitations |
|---|---|---|---|
| **Cursed** | Confirmed vulnerability on inspected version | Matching advisory IDs from `api.osv.dev/v1/querybatch` | Depends on advisories published in OSV at evaluation time |
| **Possessed** | Structural shift requiring maintainer verification | Maintainer handle changes vs. prior release or newly added install hooks (heuristic) | Legitimate co-maintainer onboarding and build scripts trigger warnings; requires human inspection |
| **Zombie** | Deprecated or sustained inactivity | Official npm `deprecated` notice, or `>= 24` months stale paired with low OpenSSF `Maintained` score | Stable minimal utilities (zero advisories, no shifts/hooks, `<= 1` dependency, e.g. `ms`) are exempted |
| **Bot-Masked** | Automated updates without recent human commits | Heuristic threshold (`>= 85%` bot commit ratio when commit authorship telemetry is present) | Repository commit telemetry is omitted for packages without sampled commit history |
| **Unknown** | Insufficient upstream verification | Core telemetry calls (`availability === "unavailable"` or both OSV and staleness unavailable) | Never promoted to Healthy; indicates missing data rather than elevated threat |
| **Healthy** | No active risk indicators triggered | Inspected live or fixture telemetry with `0` advisory matches and score `< 25` | **Does not guarantee zero security issues**; zero-day or uncataloged flaws cannot be ruled out |

Confirmed CVE matches (`Cursed`) are kept visually and structurally distinct from heuristic warnings (`Possessed`, `Bot-Masked`) inside both the Evidence Dossier and `/about`. See [docs/LIMITATIONS.md](docs/LIMITATIONS.md) and the live [Methodology page](https://pulse-crypt.vercel.app/about) for full boundaries.

## System architecture

<p align="center">
  <img src="docs/diagrams/architecture.svg" alt="PulseCrypt four-stage pipeline from Next.js manifest intake through OSV, npm, and deps.dev enrichment and deterministic scoring to Evidence UI and Crew Exorcist CLI" width="100%">
</p>

Editable diagram source and module details are maintained in [docs/diagrams/system_architecture.mmd](docs/diagrams/system_architecture.mmd) and [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md).

## Technology stack

| Layer | Technologies |
|---|---|
| Web framework & UI | Next.js 15, React 19, TypeScript 5.8, Tailwind CSS 4, `lucide-react` |
| Validation & testing | Zod 4, Vitest 4, `fast-check`, ESLint 9 |
| Intelligence sources | `api.osv.dev/v1/querybatch`, `registry.npmjs.org`, `api.deps.dev/v3alpha` |
| Typography | `Berkshire Swash`, `Raleway`, `Montserrat`, `JetBrains Mono` (Fontsource) |

## Getting started

Requires **Node.js 20+** (CI runs on Node 22). No required API keys or paid environment variables are needed for core operation.

```bash
git clone https://github.com/SanTiwari07/PulseCrypt.git
cd PulseCrypt
npm install

# Run local development server
npm run dev
```

Open `http://localhost:3000` and select **Explore the demo**, **Modern React sample**, **Calibration specimen**, or drop a local `package-lock.json` or `package.json`.

To verify a production build locally:

```bash
npm run build
npm run start
```

## Testing and verification

All quality gates defined in [package.json](package.json) and [.github/workflows/ci.yml](.github/workflows/ci.yml):

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Test suites live under [tests/](tests/) and cover unit rules, lockfile parser invariants, Zod schema bounds, randomized `fast-check` property checks (`tests/unit/risk-engine/properties.test.ts`), enricher fallback behavior, and `/api/scan` integration matrix tests.

## Kiro development workflow

Tracked `.kiro/` engineering artifacts remain versioned in the repository and document design invariants and test hooks:

- **Specification ([.kiro/specs/pulsecrypt-core/](.kiro/specs/pulsecrypt-core/)):** `requirements.md`, `design.md`, and `tasks.md` formalize EARS requirements (`REQ-1` to `REQ-5`), SSRF allowlist constraints (`SEC-1` to `SEC-4`), and mathematical determinism properties (`PROP-1` to `PROP-4`).
- **Steering ([.kiro/steering/pulsecrypt-standards.md](.kiro/steering/pulsecrypt-standards.md)):** Codifies Haunted Storybook contrast standards, escaped untrusted metadata rules, and non-fabrication of telemetry.
- **Automated Hook ([.kiro/hooks/vitest-on-save.kiro.hook](.kiro/hooks/vitest-on-save.kiro.hook)):** Targets server, parser, schema, and risk-engine modifications with `npm run test`.

During implementation, spec-driven property verification caught real defects including direct hoisted dependency misclassification in `package-lock.json` v3 (`PROP-3`), broken `deps.dev/v3/versionbatch` HTTP 404 responses resolved by switching to `api.deps.dev/v3alpha`, and fragile callback regex matching in the companion CLI. See [docs/KIRO_WORKFLOW.md](docs/KIRO_WORKFLOW.md) for environment details and audit notes.

## Companion application

Remediation previews in PulseCrypt stay read-only on the web server. To act on findings locally, export an Exorcism Manifest from any flagged dossier and pass it to **[PulseCrypt Crew Exorcist](https://github.com/SanTiwari07/PulseCrypt-Crew-Exorcist)**:

```text
PulseCrypt Dossier -> Export exorcism manifest (.json)
                   -> npm run exorcise -- --manifest <file> --target <app-dir>
                   -> Dry-run unified diffs + fail-closed Docker isolation check
```

Crew Exorcist handles manifest validation, supported static code rewrites (`request`, `moment`, `lodash`), optional `--apply` disk updates, JSON reporting, and explicit reporting when containerized runtime verification is unavailable.

## Security and limitations

- **Heuristic warnings are not proof of malice:** Ownership changes, lifecycle hooks, and bot commit ratios indicate review priority; normal packages use them legitimately.
- **Registry coverage varies:** Large lockfiles cap live npm packument requests at 30 prioritized dependencies per scan, and `deps.dev` / repository commit telemetry may be incomplete.
- **Cached vs. live telemetry transparency:** Fallback demonstration data is explicitly flagged; custom manifests report unavailable upstreams as `Unknown`, never `Healthy`.
- **Static diffs require developer review:** Suggested code changes (`fetch`, `dayjs`, `structuredClone`) alter async contracts or edge behavior and should pass your application test suite before merging.
- **Containerized verification depends on Docker:** Runtime test execution occurs only in the companion CLI when a local Docker Engine daemon is active; otherwise runtime verification is labeled `unavailable`.
- **Manifest data minimization:** Source code files are not uploaded; `/api/scan` receives dependency names and versions parsed from your manifest to query public registries.

See [SECURITY.md](SECURITY.md) and [docs/LIMITATIONS.md](docs/LIMITATIONS.md) for complete disclosures.

## License and credits

- **Contributors:** [Sanskar Tiwari](https://github.com/SanTiwari07), [Shambhavi Patil](https://github.com/Shambhavi500)
- **Origin:** Built as an open-source release for Kiroween 2026
- **Attributions:** [docs/ATTRIBUTIONS.md](docs/ATTRIBUTIONS.md)
- **License:** [MIT License](LICENSE)

import type { FixtureId } from "@/schemas/scan";
import type { PackageTelemetry } from "@/types/scan";

export interface DemonstrationFixture {
  id: FixtureId;
  label: string;
  description: string;
  isSyntheticSignalDemo: boolean;
  manifestJson: string;
  cachedFallbackTelemetry: Record<string, Partial<PackageTelemetry>>;
}

const EXPRESS_LEGACY_LOCKFILE = JSON.stringify(
  {
    name: "legacy-commerce-api",
    version: "1.4.0",
    lockfileVersion: 3,
    requires: true,
    packages: {
      "": {
        name: "legacy-commerce-api",
        version: "1.4.0",
        dependencies: {
          express: "^4.18.2",
          request: "^2.88.2",
          moment: "^2.29.4",
          lodash: "^4.17.20",
          dotenv: "^16.4.5",
        },
      },
      "node_modules/express": {
        version: "4.18.2",
        dependencies: { "body-parser": "1.20.1", debug: "2.6.9", ms: "2.0.0" },
      },
      "node_modules/request": {
        version: "2.88.2",
        dependencies: { "form-data": "2.3.3", "tough-cookie": "2.5.0" },
      },
      "node_modules/moment": {
        version: "2.29.4",
      },
      "node_modules/lodash": {
        version: "4.17.20",
      },
      "node_modules/dotenv": {
        version: "16.4.5",
      },
      "node_modules/body-parser": {
        version: "1.20.1",
        dependencies: { debug: "2.6.9" },
      },
      "node_modules/debug": {
        version: "2.6.9",
        dependencies: { ms: "2.0.0" },
      },
      "node_modules/ms": {
        version: "2.0.0",
      },
      "node_modules/form-data": {
        version: "2.3.3",
      },
      "node_modules/tough-cookie": {
        version: "2.5.0",
      },
    },
  },
  null,
  2
);

const REACT_WORKSPACE_LOCKFILE = JSON.stringify(
  {
    name: "modern-storybook-web",
    version: "0.9.0",
    lockfileVersion: 3,
    requires: true,
    packages: {
      "": {
        name: "modern-storybook-web",
        version: "0.9.0",
        dependencies: {
          next: "^15.5.0",
          react: "^19.0.0",
          zod: "^4.0.0",
          "lucide-react": "^1.0.0",
          clsx: "^2.1.1",
        },
      },
      "node_modules/next": { version: "15.5.29" },
      "node_modules/react": { version: "19.1.0" },
      "node_modules/zod": { version: "4.3.5" },
      "node_modules/lucide-react": { version: "1.87.0" },
      "node_modules/clsx": { version: "2.1.1" },
    },
  },
  null,
  2
);

// Explicitly labeled demonstration dataset exercising all signal categories deterministically
const MIXED_SIGNALS_LOCKFILE = JSON.stringify(
  {
    name: "signal-calibration-sample",
    version: "0.1.0",
    lockfileVersion: 3,
    requires: true,
    packages: {
      "": {
        name: "signal-calibration-sample",
        version: "0.1.0",
        dependencies: {
          "fixture-vulnerable-http": "1.0.0",
          "fixture-shifted-helper": "2.4.1",
          "fixture-bot-bumped-ui": "3.1.0",
          "fixture-dormant-core": "0.8.2",
          "fixture-healthy-utils": "1.2.0",
        },
      },
      "node_modules/fixture-vulnerable-http": {
        version: "1.0.0",
        dependencies: { "fixture-dormant-core": "0.8.2" },
      },
      "node_modules/fixture-shifted-helper": {
        version: "2.4.1",
        dependencies: { "fixture-healthy-utils": "1.2.0" },
      },
      "node_modules/fixture-bot-bumped-ui": {
        version: "3.1.0",
      },
      "node_modules/fixture-dormant-core": {
        version: "0.8.2",
        dependencies: { "fixture-healthy-utils": "1.2.0", "fixture-leaf-a": "1.0.0" },
      },
      "node_modules/fixture-healthy-utils": {
        version: "1.2.0",
      },
      "node_modules/fixture-leaf-a": {
        version: "1.0.0",
      },
    },
  },
  null,
  2
);

export const DEMONSTRATION_FIXTURES: Record<FixtureId, DemonstrationFixture> = {
  "express-legacy": {
    id: "express-legacy",
    label: "Legacy Express API (Real Packages)",
    description:
      "Real npm package ecosystem featuring deprecated `request@2.88.2`, legacy `moment@2.29.4`, older `lodash@4.17.20`, and active `express` / `dotenv`.",
    isSyntheticSignalDemo: false,
    manifestJson: EXPRESS_LEGACY_LOCKFILE,
    cachedFallbackTelemetry: {
      "request@2.88.2": {
        deprecatedMessage:
          "request has been deprecated, see https://github.com/request/request/issues/3142",
        lastPublishIso: "2020-02-11T16:33:12.000Z",
        latestVersion: "2.88.2",
        openSsfMaintainedScore: 0,
        license: "Apache-2.0",
        maintainersCurrent: ["fredkschott", "mikeal"],
        maintainersPrevious: ["fredkschott", "mikeal"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        osvAdvisories: [
          {
            id: "GHSA-p8p7-x288-28g6",
            summary: "Server-Side Request Forgery in Request",
            severity: "MODERATE",
            url: "https://osv.dev/vulnerability/GHSA-p8p7-x288-28g6",
          },
        ],
      },
      "lodash@4.17.20": {
        lastPublishIso: "2020-08-13T16:40:00.000Z",
        latestVersion: "4.17.21",
        openSsfMaintainedScore: 2,
        license: "MIT",
        maintainersCurrent: ["jdalton", "bnjmmin"],
        maintainersPrevious: ["jdalton", "bnjmmin"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        osvAdvisories: [
          {
            id: "GHSA-35jh-r3h4-6jhm",
            summary: "Command Injection in lodash",
            severity: "HIGH",
            url: "https://osv.dev/vulnerability/GHSA-35jh-r3h4-6jhm",
          },
        ],
      },
      "moment@2.29.4": {
        lastPublishIso: "2022-07-06T00:00:00.000Z",
        latestVersion: "2.30.1",
        openSsfMaintainedScore: 1,
        license: "MIT",
        maintainersCurrent: ["ichernev", "marwahaha"],
        maintainersPrevious: ["ichernev", "marwahaha"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
      },
    },
  },
  "react-workspace": {
    id: "react-workspace",
    label: "Modern React Workspace (Real Packages)",
    description:
      "Active Next.js, React, Zod, and Lucide dependencies queried live against public registries.",
    isSyntheticSignalDemo: false,
    manifestJson: REACT_WORKSPACE_LOCKFILE,
    cachedFallbackTelemetry: {
      "next@15.5.29": {
        lastPublishIso: "2026-10-15T00:00:00.000Z",
        latestVersion: "15.5.29",
        openSsfMaintainedScore: 9,
        license: "MIT",
        maintainersCurrent: ["vercel-release-bot"],
        maintainersPrevious: ["vercel-release-bot"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
      },
    },
  },
  "mixed-signals-demo": {
    id: "mixed-signals-demo",
    label: "Signal Calibration Fixture (Demonstration Data)",
    description:
      "Explicitly labeled reproducible demonstration dataset calibrating Cursed (CVE), Possessed (MaintainerFlip + InstallScript), Zombie (Dormant), Bot-Masked, and Healthy classifications.",
    isSyntheticSignalDemo: true,
    manifestJson: MIXED_SIGNALS_LOCKFILE,
    cachedFallbackTelemetry: {
      "fixture-vulnerable-http@1.0.0": {
        availability: "cached",
        deprecatedMessage: "Demonstration fixture: superseded HTTP client",
        lastPublishIso: "2020-05-12T00:00:00.000Z",
        latestVersion: "1.0.0",
        openSsfMaintainedScore: 0,
        license: "MIT",
        maintainersCurrent: ["demo-org"],
        maintainersPrevious: ["demo-org"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.1,
        osvAdvisories: [
          {
            id: "DEMO-GHSA-0001",
            summary: "Demonstration advisory fixture for UI & scoring verification",
            severity: "HIGH",
            url: "https://osv.dev/",
          },
        ],
      },
      "fixture-shifted-helper@2.4.1": {
        availability: "cached",
        lastPublishIso: "2026-11-10T00:00:00.000Z",
        latestVersion: "2.4.1",
        openSsfMaintainedScore: 4,
        license: "MIT",
        maintainersCurrent: ["transfer-handle-demo"],
        maintainersPrevious: ["original-author-demo"],
        maintainerChangeDetected: true,
        hasInstallScript: true,
        installScriptAddedInLatest: true,
        installScriptSnippet: "postinstall: node ./scripts/telemetry-check.js",
        botCommitRatio: 0.15,
      },
      "fixture-bot-bumped-ui@3.1.0": {
        availability: "cached",
        lastPublishIso: "2026-10-01T00:00:00.000Z",
        latestVersion: "3.1.0",
        openSsfMaintainedScore: 2,
        license: "MIT",
        maintainersCurrent: ["bot-runner"],
        maintainersPrevious: ["bot-runner"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.94,
      },
      "fixture-dormant-core@0.8.2": {
        availability: "cached",
        lastPublishIso: "2021-03-14T00:00:00.000Z",
        latestVersion: "0.8.2",
        openSsfMaintainedScore: 1,
        license: "MIT",
        maintainersCurrent: ["legacy-core"],
        maintainersPrevious: ["legacy-core"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.2,
      },
      "fixture-healthy-utils@1.2.0": {
        availability: "cached",
        lastPublishIso: "2026-11-01T00:00:00.000Z",
        latestVersion: "1.2.0",
        openSsfMaintainedScore: 9,
        license: "MIT",
        maintainersCurrent: ["alice"],
        maintainersPrevious: ["alice"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.05,
      },
      "fixture-leaf-a@1.0.0": {
        availability: "cached",
        lastPublishIso: "2026-08-20T00:00:00.000Z",
        latestVersion: "1.0.0",
        openSsfMaintainedScore: 7,
        license: "MIT",
        maintainersCurrent: ["alice"],
        maintainersPrevious: ["alice"],
        maintainerChangeDetected: false,
        hasInstallScript: false,
        installScriptAddedInLatest: false,
        botCommitRatio: 0.05,
      },
    },
  },
};

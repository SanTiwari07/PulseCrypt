import type { RemediationSuggestion } from "@/types/scan";

const KNOWN_REMEDIATION_RECIPES: Record<string, RemediationSuggestion> = {
  request: {
    recipeId: "request-to-native-fetch",
    targetReplacement: "Node native fetch (built-in since Node 18)",
    reasoning:
      "The `request` package was officially deprecated in 2020 and receives no upstream security fixes. Migrating HTTP calls to native `fetch()` removes transitive request/form-data vulnerabilities with zero new third-party dependencies.",
    tradeoffs: [
      "Requires Node.js >= 18 runtime",
      "Callback-style `request(url, cb)` calls convert to async/await `fetch()`",
    ],
  },
  moment: {
    recipeId: "moment-to-dayjs",
    targetReplacement: "dayjs",
    reasoning:
      "Moment.js is in legacy maintenance mode with large bundle footprint. `dayjs` offers a ~2 KB immutable API largely compatible with common formatting patterns.",
    tradeoffs: [
      "Mutable Moment setter methods require refactoring to immutable Day.js return values",
      "Specialized timezone plugins must be imported explicitly",
    ],
  },
  lodash: {
    recipeId: "lodash-audit-native",
    targetReplacement: "Native ES2022 Array/Object helpers or targeted per-method migration",
    reasoning:
      "Full `lodash` imports add unnecessary transitive surface when only `pick`, `omit`, or `debounce` are used.",
    tradeoffs: [
      "Deep-merge or `cloneDeep` edge cases should be covered by unit tests before swapping",
    ],
  },
};

export function getRemediationSuggestion(packageName: string): RemediationSuggestion | null {
  return KNOWN_REMEDIATION_RECIPES[packageName] ?? null;
}

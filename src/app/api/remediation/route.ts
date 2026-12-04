import { NextResponse } from "next/server";
import { z } from "zod";
import { getRemediationSuggestion } from "@/server/risk-engine/evidence/remediationMap";

const RemediationQuerySchema = z.object({
  packageName: z.string().min(1).max(214),
});

const STATIC_DIFF_PREVIEWS: Record<
  string,
  { changedFiles: string[]; unifiedDiff: string; limitations: string[] }
> = {
  lodash: {
    changedFiles: ["package.json", "src/utils/pickFields.js"],
    unifiedDiff: `--- a/src/utils/pickFields.js
+++ b/src/utils/pickFields.js
-const _ = require("lodash");
-module.exports.pickKeys = (obj, keys) => _.pick(obj, keys);
+module.exports.pickKeys = (obj, keys) =>
+  Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));`,
    limitations: [
      "Verify edge-case semantics for deep clones (`cloneDeep` -> `structuredClone`) or custom comparators with unit tests.",
    ],
  },
  request: {
    changedFiles: ["package.json", "src/weatherClient.js"],
    unifiedDiff: `--- a/src/weatherClient.js
+++ b/src/weatherClient.js
-const request = require("request");
-
-function fetchAlertSummary(url, callback) {
-  request({ url, json: true, timeout: 4000 }, (err, res, body) => {
-    if (err) return callback(err);
-    if (res.statusCode !== 200) return callback(new Error(\`HTTP \${res.statusCode}\`));
-    callback(null, body);
-  });
-}
+async function fetchAlertSummary(url) {
+  const controller = new AbortController();
+  const timer = setTimeout(() => controller.abort(), 4000);
+  try {
+    const res = await fetch(url, { signal: controller.signal });
+    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
+    return await res.json();
+  } finally {
+    clearTimeout(timer);
+  }
+}`,
    limitations: [
      "Static migration diff preview only; callers must await fetchAlertSummary() instead of passing a Node error-first callback.",
      "Runtime verification executes inside the companion PulseCrypt-Crew-Exorcist CLI when container isolation is active.",
    ],
  },
  moment: {
    changedFiles: ["package.json", "src/formatDate.js"],
    unifiedDiff: `--- a/src/formatDate.js
+++ b/src/formatDate.js
-const moment = require("moment");
-module.exports.formatIso = (ts) => moment(ts).utc().format("YYYY-MM-DD");
+const dayjs = require("dayjs");
+const utc = require("dayjs/plugin/utc");
+dayjs.extend(utc);
+module.exports.formatIso = (ts) => dayjs(ts).utc().format("YYYY-MM-DD");`,
    limitations: [
      "Target replacement `dayjs` should be verified against local time-zone plugins and test suites.",
    ],
  },
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = RemediationQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "packageName is required." }, { status: 400 });
  }

  const suggestion = getRemediationSuggestion(parsed.data.packageName);
  const diffPreview = STATIC_DIFF_PREVIEWS[parsed.data.packageName] ?? null;

  return NextResponse.json({
    originalDependency: parsed.data.packageName,
    suggestion,
    diffPreview,
    runtimeVerificationStatus: "unavailable_in_web_server",
    note: "Static migration preview generated on server; run PulseCrypt-Crew-Exorcist locally for isolated test verification.",
  });
}

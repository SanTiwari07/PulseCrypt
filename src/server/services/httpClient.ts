import { assertAllowedExternalUrl } from "@/lib/security/allowlist";

export interface HttpFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

const DEFAULT_TIMEOUT_MS = Number(process.env.PULSECRYPT_FETCH_TIMEOUT_MS || 5000);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function safeJsonFetch<T>(
  url: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    timeoutMs?: number;
    maxRetries?: number;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<HttpFetchResult<T>> {
  const safeUrl = assertAllowedExternalUrl(url).toString();
  const method = options.method ?? "GET";
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? 1;
  const fetchFn = options.fetchImpl ?? fetch;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchFn(safeUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": "PulseCrypt-Scanner/0.1",
        },
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.status === 429 || response.status >= 500) {
        if (attempt < maxRetries) {
          const jitter = Math.floor(Math.random() * 150);
          await sleep(250 * 2 ** attempt + jitter);
          continue;
        }
        return {
          ok: false,
          status: response.status,
          data: null,
          error: `Upstream HTTP ${response.status} from ${new URL(safeUrl).hostname}`,
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          status: response.status,
          data: null,
          error: `HTTP ${response.status} from ${new URL(safeUrl).hostname}`,
        };
      }

      const text = await response.text();
      if (!text.trim()) {
        return {
          ok: false,
          status: response.status,
          data: null,
          error: `Empty JSON body from ${new URL(safeUrl).hostname}`,
        };
      }

      try {
        const json = JSON.parse(text) as T;
        return { ok: true, status: response.status, data: json, error: null };
      } catch {
        return {
          ok: false,
          status: response.status,
          data: null,
          error: `Invalid JSON response from ${new URL(safeUrl).hostname}`,
        };
      }
    } catch (err) {
      clearTimeout(timer);
      const isAbort = err instanceof Error && err.name === "AbortError";
      if (attempt < maxRetries) {
        const jitter = Math.floor(Math.random() * 120);
        await sleep(200 * 2 ** attempt + jitter);
        continue;
      }
      return {
        ok: false,
        status: 0,
        data: null,
        error: isAbort
          ? `Request timeout (${timeoutMs}ms) contacting ${new URL(safeUrl).hostname}`
          : `Network failure contacting ${new URL(safeUrl).hostname}`,
      };
    }
  }

  return { ok: false, status: 0, data: null, error: "Exceeded retries" };
}

// Helpers shared by the HPE tool files (hpe.ts, hpe-aoscx.ts). Kept apart so neither
// tool file imports the other.

import { DEFAULT_BROWSER_TIMEOUT_MS, fetchViaChrome, findChrome } from "./browser.js";

export const DEFAULT_MAX_CHARS = 20_000;

type Text = { type: "text"; text: string };
export const ok = (text: string) => ({ content: [{ type: "text", text } as Text] });
export const fail = (text: string) => ({ isError: true, content: [{ type: "text", text } as Text] });
export const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err));

export function requireChrome(): string {
  const chromePath = findChrome();
  if (!chromePath) {
    throw new Error(
      "HPE tools need a local Chrome (HPE's sites refuse non-browser clients). " +
        "Install Chrome or set CHROME_PATH; see mcp/doc-fetcher/README.md.",
    );
  }
  return chromePath;
}

/** Load pageUrl, run script in it, and return the script's result. */
export async function runInPage(pageUrl: string, script: string, timeoutMs = DEFAULT_BROWSER_TIMEOUT_MS): Promise<string> {
  const doc = await fetchViaChrome(requireChrome(), pageUrl, timeoutMs, script);
  if (doc.status >= 400) throw new Error(`HTTP ${doc.status} from ${pageUrl}`);
  return doc.evalResult ?? "";
}

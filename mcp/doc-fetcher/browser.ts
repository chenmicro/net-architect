// Headless Chrome driven over the Chrome DevTools Protocol, shared by fetch_doc and
// the vendor modules. No npm dependency: Node 22+ has a built-in WebSocket.

import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024; // guard against accidentally fetching huge files

// ---- Headless Chrome over the DevTools protocol (used by fetch_doc) ----
//
// Some vendor sites (www.hpe.com behind Akamai, for example) reset or stall every
// connection that doesn't come from a real browser, whatever its User-Agent or
// headers. fetch_doc therefore loads the URL in a local headless Chrome, driven over
// the Chrome DevTools Protocol (CDP). Node 22+ has a built-in WebSocket, so this
// needs no extra npm dependency. Each call starts its own Chrome with a throwaway
// profile and removes it afterwards.

export const DEFAULT_BROWSER_TIMEOUT_MS = 45_000;
// Quiet time after the last main-frame load before the DOM is read, so that a page
// which reloads itself (a bot-check page, for example) is read after it settles.
const PAGE_SETTLE_MS = 1_500;

// Node 22+ provides WebSocket as a global; @types/node 20 does not declare it.
interface CdpSocket {
  send(data: string): void;
  close(): void;
  addEventListener(type: "open" | "error" | "close", listener: () => void): void;
  addEventListener(type: "message", listener: (ev: { data: unknown }) => void): void;
}
declare const WebSocket: (new (url: string) => CdpSocket) | undefined;

interface CdpMessage {
  id?: number;
  method?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  result?: Record<string, any>;
  error?: { message: string };
  sessionId?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CdpResult = Record<string, any>;

/** A fetched document: either rendered HTML or the raw bytes of a non-HTML body. */
export interface FetchedDoc {
  status: number;
  contentType: string;
  finalUrl: string;
  html?: string;
  body?: Buffer;
  /** Result of the in-page script, when one was given (as JSON text unless it was a string). */
  evalResult?: string;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Path of a local Chrome, Chromium or Edge binary, or undefined when there is none or
 * the browser is switched off. Chrome is optional: without it fetch_doc falls back to
 * a plain HTTP GET (many Docker images ship no browser). DOC_FETCHER_BROWSER=off turns
 * the browser off; CHROME_PATH overrides the search.
 */
export function findChrome(): string | undefined {
  if (/^(off|0|false|no)$/i.test(process.env.DOC_FETCHER_BROWSER ?? "")) return undefined;
  if (typeof WebSocket === "undefined") return undefined; // Node < 22 has no built-in WebSocket
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates: string[] = [];
  if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    );
  } else if (process.platform === "win32") {
    for (const base of [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA]) {
      if (!base) continue;
      candidates.push(
        path.join(base, "Google", "Chrome", "Application", "chrome.exe"),
        path.join(base, "Microsoft", "Edge", "Application", "msedge.exe"),
      );
    }
  } else {
    for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
      if (!dir) continue;
      for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge"]) {
        candidates.push(path.join(dir, name));
      }
    }
  }
  return candidates.find((p) => existsSync(p));
}

/** Minimal CDP client: request/response by id, plus an event stream. */
class Cdp {
  closed = false;
  private nextId = 0;
  private readonly pending = new Map<number, { resolve: (r: CdpResult) => void; reject: (e: Error) => void }>();
  private readonly listeners = new Set<(m: CdpMessage) => void>();

  private constructor(private readonly ws: CdpSocket) {
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data)) as CdpMessage;
      if (msg.id === undefined) {
        for (const listener of this.listeners) listener(msg);
        return;
      }
      const waiter = this.pending.get(msg.id);
      if (!waiter) return;
      this.pending.delete(msg.id);
      if (msg.error) waiter.reject(new Error(`CDP error: ${msg.error.message}`));
      else waiter.resolve(msg.result ?? {});
    });
    ws.addEventListener("close", () => this.shutdown());
  }

  static connect(url: string): Promise<Cdp> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket!(url);
      ws.addEventListener("open", () => resolve(new Cdp(ws)));
      ws.addEventListener("error", () => reject(new Error("could not connect to Chrome's DevTools endpoint")));
    });
  }

  send(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<CdpResult> {
    if (this.closed) return Promise.reject(new Error("Chrome connection closed"));
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }

  on(listener: (m: CdpMessage) => void): void {
    this.listeners.add(listener);
  }

  close(): void {
    try {
      this.ws.close();
    } catch {
      // already closed
    }
    this.shutdown();
  }

  private shutdown(): void {
    if (this.closed) return;
    this.closed = true;
    for (const waiter of this.pending.values()) waiter.reject(new Error("Chrome connection closed"));
    this.pending.clear();
    this.listeners.clear();
  }
}

/** Resolve with Chrome's browser WebSocket URL, printed on stderr at startup. */
function waitForDevToolsUrl(proc: ChildProcess): Promise<string> {
  return new Promise((resolve, reject) => {
    let stderr = "";
    proc.stderr?.on("data", (chunk) => {
      stderr = (stderr + String(chunk)).slice(-4000);
      const match = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    proc.once("error", (err) => reject(new Error(`could not start Chrome: ${err.message}`)));
    proc.once("exit", (code) =>
      reject(new Error(`Chrome exited (code ${code}) before opening DevTools: ${stderr.trim().slice(-300)}`)),
    );
  });
}

/**
 * Navigate a new tab to url. Every document response is paused before Chrome
 * renders it: a non-HTML main-frame body (PDF, text, JSON) is read raw and the
 * navigation aborted; an HTML page is rendered, and its DOM is read once it settles.
 */
async function loadPage(cdp: Cdp, url: string, script?: string): Promise<FetchedDoc> {
  const { userAgent } = await cdp.send("Browser.getVersion");
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method: string, params: Record<string, unknown> = {}) => cdp.send(method, params, sessionId);
  const fire = (method: string, params: Record<string, unknown>) => void send(method, params).catch(() => {});

  // Headless Chrome announces itself as "HeadlessChrome"; present the normal Chrome UA.
  await send("Network.setUserAgentOverride", { userAgent: String(userAgent).replace("HeadlessChrome", "Chrome") });
  await send("Page.enable");
  await send("Fetch.enable", { patterns: [{ urlPattern: "*", resourceType: "Document", requestStage: "Response" }] });

  const state: {
    doc?: Omit<FetchedDoc, "html" | "body">;
    lastDocAt: number;
    lastLoadAt: number;
    raw?: Promise<FetchedDoc>;
    failure?: Error;
  } = { lastDocAt: 0, lastLoadAt: 0 };

  cdp.on((m) => {
    if (m.sessionId !== sessionId || !m.params) return;
    if (m.method === "Page.loadEventFired") {
      state.lastLoadAt = Date.now();
      return;
    }
    if (m.method !== "Fetch.requestPaused") return;

    const p = m.params;
    const requestId = String(p.requestId);
    // iframes and network errors pass straight through; a failed main-frame
    // navigation shows up in Page.navigate's errorText.
    if (p.frameId !== targetId || p.responseErrorReason) {
      fire("Fetch.continueRequest", { requestId });
      return;
    }
    const headers = new Map<string, string>(
      ((p.responseHeaders ?? []) as Array<{ name: string; value: string }>).map((h) => [h.name.toLowerCase(), h.value]),
    );
    const status = Number(p.responseStatusCode);
    if (status >= 300 && status < 400 && headers.has("location")) {
      fire("Fetch.continueRequest", { requestId }); // Chrome follows the redirect
      return;
    }

    const contentType = (headers.get("content-type") ?? "").toLowerCase();
    const finalUrl = String(p.request?.url ?? url);
    state.doc = { status, contentType, finalUrl };
    state.lastDocAt = Date.now();

    const looksLikePdf = finalUrl.toLowerCase().split(/[?#]/)[0].endsWith(".pdf");
    if (contentType.includes("html") || (contentType === "" && !looksLikePdf)) {
      fire("Fetch.continueRequest", { requestId }); // let Chrome render it
      return;
    }

    const size = Number(headers.get("content-length") ?? "0");
    if (size > MAX_DOWNLOAD_BYTES) {
      state.failure = new Error(`reported size ${size} bytes exceeds the ${MAX_DOWNLOAD_BYTES}-byte limit for this tool`);
      fire("Fetch.failRequest", { requestId, errorReason: "Aborted" });
      return;
    }
    const doc = state.doc;
    state.raw = send("Fetch.getResponseBody", { requestId }).then((r) => {
      fire("Fetch.failRequest", { requestId, errorReason: "Aborted" });
      return { ...doc, body: Buffer.from(String(r.body), r.base64Encoded ? "base64" : "utf8") };
    });
    state.raw.catch(() => {}); // awaited below; avoid an unhandled rejection meanwhile
  });

  const nav = await send("Page.navigate", { url });

  // Wait for a raw non-HTML body, or for an HTML page that has loaded and stopped navigating.
  while (!cdp.closed) {
    if (state.failure) throw state.failure;
    if (state.raw) return await state.raw;
    if (!state.doc && nav.errorText) throw new Error(`navigation failed: ${nav.errorText}`);
    if (state.doc && state.lastLoadAt > state.lastDocAt && Date.now() - state.lastLoadAt >= PAGE_SETTLE_MS) break;
    await sleep(200);
  }
  if (cdp.closed || !state.doc) throw new Error("Chrome connection closed");

  const { result } = await send("Runtime.evaluate", {
    expression: "[location.href, document.documentElement ? document.documentElement.outerHTML : '']",
    returnByValue: true,
  });
  const [finalUrl, html] = result.value as [string, string];
  if (script === undefined) return { ...state.doc, finalUrl, html };

  // Run the caller's script in the page, so its requests carry the page's origin and
  // cookies (some sites refuse API calls from anything else). A promise is awaited.
  const evaluated = await send("Runtime.evaluate", { expression: script, awaitPromise: true, returnByValue: true });
  if (evaluated.exceptionDetails) {
    const detail = evaluated.exceptionDetails.exception?.description ?? evaluated.exceptionDetails.text;
    throw new Error(`in-page script failed: ${String(detail).split("\n")[0]}`);
  }
  const value = evaluated.result?.value;
  return { ...state.doc, finalUrl, html, evalResult: typeof value === "string" ? value : JSON.stringify(value) };
}

/**
 * Load url in a fresh headless Chrome; the browser and its profile are removed
 * afterwards. With script, an HTML page is loaded and the script's result returned in
 * evalResult.
 */
export async function fetchViaChrome(
  chromePath: string,
  url: string,
  timeoutMs: number,
  script?: string,
): Promise<FetchedDoc> {
  const profile = mkdtempSync(path.join(tmpdir(), "doc-fetcher-chrome-"));
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--disable-sync",
      "--mute-audio",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  const exited = new Promise<void>((r) => {
    proc.once("exit", () => r());
    proc.once("error", () => r());
  });

  let cdp: Cdp | undefined;
  let timer: NodeJS.Timeout | undefined;
  const work = (async () => {
    cdp = await Cdp.connect(await waitForDevToolsUrl(proc));
    return loadPage(cdp, url, script);
  })();
  work.catch(() => {}); // the race below reports it; avoid an unhandled rejection after a timeout
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timed out after ${timeoutMs} ms`)), timeoutMs);
  });

  try {
    return await Promise.race([work, deadline]);
  } finally {
    clearTimeout(timer);
    cdp?.close();
    proc.kill();
    await Promise.race([exited, sleep(5_000)]);
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // Chromium's child processes can still be writing to the profile (ENOTEMPTY on Linux);
      // a leftover temp folder must not discard a fetch that succeeded.
    }
  }
}

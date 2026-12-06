#!/usr/bin/env -S npx tsx
// MCP server: pure retrieval of external specs and documentation — IETF RFCs/
// drafts by number/name, general web search to locate a vendor's own docs, and
// arbitrary vendor spec sheets, datasheets, and whitepapers (HTML or PDF) by
// URL, normalized to plain text. No write path: every tool here is a GET,
// nothing here can push config or state anywhere. fetch_doc loads pages in a
// local headless Chrome so that sites which block non-browser clients still work.

import { fileURLToPath } from "node:url";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { config as loadEnv } from "dotenv";
import { z } from "zod";
import { DEFAULT_BROWSER_TIMEOUT_MS, MAX_DOWNLOAD_BYTES, type FetchedDoc, fetchViaChrome, findChrome } from "./browser.js";
import { UnsupportedTypeError, docToTextAndMeta, pageDate, pdfLinks, pdfNamedAfter, type PdfMeta } from "./doc-text.js";
import { registerCiscoTools } from "./cisco.js";
import { registerHpeAoscxTools } from "./hpe-aoscx.js";
import { registerHpeTools } from "./hpe.js";

// stdout carries JSON-RPC to the MCP client, and the transport writes to it directly.
// Libraries that print with console.log (pdf-parse's PDF.js warns "Warning: TT: ..."
// on some fonts) would corrupt that stream, so send their output to stderr.
console.log = console.error;
console.info = console.error;
console.debug = console.error;

// Load API keys from a .env file at the repo root, regardless of the cwd
// this server is launched from.
loadEnv({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env") });

const RFC_EDITOR_BASE = "https://www.rfc-editor.org/rfc";
const IETF_ARCHIVE_BASE = "https://www.ietf.org/archive/id";
const DATATRACKER_API_BASE = "https://datatracker.ietf.org/api/v1";
const BRAVE_SEARCH_API = "https://api.search.brave.com/res/v1/web/search";
const DEFAULT_MAX_CHARS = 20_000;
const DEFAULT_SEARCH_COUNT = 8;


function truncate(text: string, max: number): { text: string; truncated: boolean } {
  if (text.length <= max) return { text, truncated: false };
  return { text: text.slice(0, max), truncated: true };
}

function truncationNote(url: string, max: number): string {
  return `\n\n[... truncated at ${max} characters — fetch ${url} directly for the full text, or raise max_chars ...]`;
}

// ---- HTTP helpers (timeout + retry) ----

const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_RETRIES = 2;

async function fetchWithRetry(
  url: string,
  options: RequestInit & { timeoutMs?: number; retries?: number } = {},
): Promise<Response> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, retries = DEFAULT_RETRIES, ...fetchOptions } = options;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...fetchOptions, signal: controller.signal });
      clearTimeout(timer);
      // Retry on server errors (5xx) and rate limits (429)
      if ((res.status >= 500 || res.status === 429) && attempt < retries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
        console.error(
          `doc-fetcher: ${url} returned ${res.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`,
        );
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
        const reason = err instanceof Error ? err.message : String(err);
        console.error(
          `doc-fetcher: ${url} failed (${reason}), retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`,
        );
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }
  throw lastError;
}

/** Plain HTTP GET, used only when no Chrome is available. */
async function fetchPlain(url: string): Promise<FetchedDoc> {
  const res = await fetchWithRetry(url);
  const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
  const size = Number(res.headers.get("content-length") ?? "0");
  if (size > MAX_DOWNLOAD_BYTES) {
    throw new Error(`reported size ${size} bytes exceeds the ${MAX_DOWNLOAD_BYTES}-byte limit for this tool`);
  }
  return { status: res.status, contentType, finalUrl: res.url || url, body: Buffer.from(await res.arrayBuffer()) };
}

// ---- MCP server ----

const server = new McpServer({ name: "doc-fetcher", version: "0.1.0" });

server.registerTool(
  "fetch_rfc",
  {
    description:
      "Fetch the plaintext of an IETF RFC by number from rfc-editor.org. Use this " +
      "whenever a design claim hinges on a specific RFC's normative language " +
      "(MUST/SHOULD/MAY) or section structure, instead of relying on recall.",
    inputSchema: z.object({
      number: z.number().int().positive().describe("RFC number, e.g. 7432 for RFC 7432"),
      max_chars: z
        .number()
        .int()
        .positive()
        .max(100_000)
        .optional()
        .describe("Max characters to return before truncating (default 20000)"),
    }),
  },
  async ({ number, max_chars }) => {
    const url = `${RFC_EDITOR_BASE}/rfc${number}.txt`;
    let res: Response;
    try {
      res = await fetchWithRetry(url);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Failed to fetch RFC ${number}: ${err instanceof Error ? err.message : String(err)} (timeout: ${DEFAULT_TIMEOUT_MS}ms)`,
          },
        ],
      };
    }
    if (!res.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: `Failed to fetch RFC ${number}: HTTP ${res.status} from ${url}` }],
      };
    }
    const body = await res.text();
    const max = max_chars ?? DEFAULT_MAX_CHARS;
    const { text, truncated } = truncate(body, max);
    return {
      content: [{ type: "text", text: truncated ? text + truncationNote(url, max) : text }],
    };
  },
);

server.registerTool(
  "fetch_draft",
  {
    description:
      "Fetch the plaintext of an IETF Internet-Draft from the IETF archive. Requires " +
      "the full draft name including its revision (e.g. draft-ietf-bess-evpn-overlay-12) " +
      "— use search_ietf first if the exact revision isn't known, since drafts (unlike " +
      "RFCs) are revised and old revisions can be superseded or expired.",
    inputSchema: z.object({
      name: z.string().min(1).describe("Full draft name with revision, e.g. draft-ietf-bess-evpn-overlay-12"),
      max_chars: z.number().int().positive().max(100_000).optional(),
    }),
  },
  async ({ name, max_chars }) => {
    const draftName = name.endsWith(".txt") ? name.slice(0, -4) : name;
    const url = `${IETF_ARCHIVE_BASE}/${draftName}.txt`;
    let res: Response;
    try {
      res = await fetchWithRetry(url);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Failed to fetch draft "${name}": ${err instanceof Error ? err.message : String(err)} (timeout: ${DEFAULT_TIMEOUT_MS}ms).`,
          },
        ],
      };
    }
    if (!res.ok) {
      const base = draftName.replace(/-\d+$/, "");
      return {
        isError: true,
        content: [
          {
            type: "text",
            text:
              `Failed to fetch draft "${name}": HTTP ${res.status} from ${url}. ` +
              `If the revision number is wrong or omitted, check the current revision at ` +
              `https://datatracker.ietf.org/doc/${base}/ or via search_ietf.`,
          },
        ],
      };
    }
    const body = await res.text();
    const max = max_chars ?? DEFAULT_MAX_CHARS;
    const { text, truncated } = truncate(body, max);
    return {
      content: [{ type: "text", text: truncated ? text + truncationNote(url, max) : text }],
    };
  },
);

server.registerTool(
  "search_ietf",
  {
    description:
      "Search the IETF Datatracker for RFCs and Internet-Drafts by name/title keyword. " +
      "Returns name, revision, status, and a datatracker link per match — use this to " +
      "resolve an informal reference (e.g. 'EVPN overlay') to an exact RFC number or " +
      "current draft revision before calling fetch_rfc / fetch_draft.",
    inputSchema: z.object({
      query: z.string().min(1).describe("Keyword to search for, e.g. 'evpn overlay'"),
      limit: z.number().int().positive().max(50).optional().describe("Max results (default 10)"),
    }),
  },
  async ({ query, limit }) => {
    const params = new URLSearchParams({
      name__icontains: query.trim().toLowerCase().replace(/\s+/g, "-"),
      format: "json",
      limit: String(limit ?? 10),
    });
    const url = `${DATATRACKER_API_BASE}/doc/document/?${params.toString()}`;
    let res: Response;
    try {
      res = await fetchWithRetry(url);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Datatracker search failed: ${err instanceof Error ? err.message : String(err)} (timeout: ${DEFAULT_TIMEOUT_MS}ms)`,
          },
        ],
      };
    }
    if (!res.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: `Datatracker search failed: HTTP ${res.status} from ${url}` }],
      };
    }
    const data = (await res.json()) as { objects?: Array<Record<string, unknown>> };
    const objects = data.objects ?? [];
    if (objects.length === 0) {
      return { content: [{ type: "text", text: `No datatracker matches for "${query}".` }] };
    }
    const lines = objects.map((doc) => {
      const name = String(doc.name ?? "?");
      const title = String(doc.title ?? "(no title)");
      const rev = String(doc.rev ?? "?");
      return `- ${name} (rev ${rev}) — ${title} — https://datatracker.ietf.org/doc/${name}/`;
    });
    return { content: [{ type: "text", text: lines.join("\n") }] };
  },
);

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

async function searchBrave(query: string, count: number): Promise<SearchResult[]> {
  const params = new URLSearchParams({ q: query, count: String(count) });
  const res = await fetchWithRetry(`${BRAVE_SEARCH_API}?${params.toString()}`, {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": process.env.BRAVE_API_KEY as string,
    },
  });
  if (!res.ok) {
    throw new Error(`Brave Search API error: HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    web?: { results?: Array<{ title: string; url: string; description?: string }> };
  };
  return (data.web?.results ?? []).map((r) => ({
    title: r.title,
    url: r.url,
    snippet: r.description ?? "",
  }));
}

server.registerTool(
  "search_web",
  {
    description:
      "General-purpose web search via the Brave Search API. Use this to locate a " +
      "vendor's own documentation, datasheet, or spec sheet when the exact URL isn't " +
      "already known (e.g. 'Cisco Nexus 9364C-GX datasheet', or 'site:arista.com " +
      "7800R4 buffer architecture'). Returns title, URL, and snippet per result; feed " +
      "a result's URL into fetch_doc (or mcp-server-fetch for HTML pages) to retrieve " +
      "and read the actual page content — this tool only searches, it doesn't return " +
      "full document text. Requires BRAVE_API_KEY in the environment; fails with a " +
      "clear error if it isn't set.",
    inputSchema: z.object({
      query: z.string().min(1).describe("Search query, e.g. 'Arista 7800R4 datasheet' or 'site:cisco.com Silicon One'"),
      count: z.number().int().positive().max(20).optional().describe("Max results to return (default 8)"),
    }),
  },
  async ({ query, count }) => {
    const n = count ?? DEFAULT_SEARCH_COUNT;
    if (!process.env.BRAVE_API_KEY) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: "Web search requires BRAVE_API_KEY to be set in .env. Get a free key at https://brave.com/search/api/ — the DuckDuckGo HTML scraping fallback was removed because it is consistently blocked from cloud/server IPs.",
          },
        ],
      };
    }
    let results: SearchResult[];
    try {
      results = await searchBrave(query, n);
    } catch (err) {
      return {
        isError: true,
        content: [{ type: "text", text: `Web search failed: ${err instanceof Error ? err.message : String(err)}` }],
      };
    }
    if (results.length === 0) {
      return { content: [{ type: "text", text: `No results for "${query}".` }] };
    }
    const lines = results.slice(0, n).map((r, i) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet}`);
    return { content: [{ type: "text", text: lines.join("\n\n") }] };
  },
);

server.registerTool(
  "fetch_doc",
  {
    description:
      "Fetch a vendor document by URL (datasheet, spec sheet, product page, whitepaper, " +
      "end-of-sale notice; HTML or PDF) and return it as plain text. When a local Chrome " +
      "is available, the URL is loaded in headless Chrome, so it works on sites that block " +
      "non-browser clients (e.g. www.hpe.com) and on pages rendered by JavaScript; HTML is " +
      "read from the rendered page. Without Chrome it falls back to a plain HTTP GET and " +
      "says so. A browser load takes several seconds: for ordinary HTML pages use the " +
      "`fetch` tool from `mcp-server-fetch` first, and use this tool for PDFs, " +
      "JavaScript-rendered pages, or sites where that tool fails or times out. Content " +
      "types other than HTML, PDF, text and JSON are rejected. The text is preceded by a " +
      "header with the document's own date: for an HTML page, its 'Updated' date (or date " +
      "meta tag) and the PDF links on the page, the one named after the page first; for a " +
      "PDF, its title, page count and created/modified dates from the PDF metadata. Use " +
      "them to check that a cited document is the current revision.",
    inputSchema: z.object({
      url: z.url().describe("Full http(s) URL of the document, e.g. a vendor datasheet PDF or HTML page"),
      max_chars: z
        .number()
        .int()
        .positive()
        .max(100_000)
        .optional()
        .describe("Max characters to return before truncating (default 20000)"),
      timeout_ms: z
        .number()
        .int()
        .min(5_000)
        .max(180_000)
        .optional()
        .describe(`Browser load timeout in ms (default ${DEFAULT_BROWSER_TIMEOUT_MS}); raise it for slow sites`),
    }),
  },
  async ({ url, max_chars, timeout_ms }) => {
    const max = max_chars ?? DEFAULT_MAX_CHARS;
    const fail = (text: string) => ({ isError: true, content: [{ type: "text" as const, text }] });

    const protocol = new URL(url).protocol;
    if (protocol !== "http:" && protocol !== "https:") {
      return fail(`Refusing to fetch ${url}: only http and https URLs are supported.`);
    }

    const chromePath = findChrome();
    const timeoutMs = timeout_ms ?? DEFAULT_BROWSER_TIMEOUT_MS;
    let doc: FetchedDoc;
    try {
      doc = chromePath ? await fetchViaChrome(chromePath, url, timeoutMs) : await fetchPlain(url);
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      const how = chromePath ? `headless Chrome, timeout ${timeoutMs}ms` : `plain HTTP, timeout ${DEFAULT_TIMEOUT_MS}ms`;
      return fail(`Failed to fetch ${url}: ${reason} (${how})`);
    }
    if (doc.status >= 400) return fail(`Failed to fetch ${url}: HTTP ${doc.status}`);

    let text: string;
    let pdf: PdfMeta | undefined;
    try {
      ({ text, pdf } = await docToTextAndMeta(doc));
    } catch (err) {
      if (err instanceof UnsupportedTypeError) {
        return fail(`Unsupported content type "${err.message}" at ${url}. This tool handles HTML, PDF, text and JSON only.`);
      }
      return fail(`Failed to read ${url}: ${err instanceof Error ? err.message : String(err)}`);
    }

    const { text: truncatedText, truncated } = truncate(text.trim(), max);
    const note = chromePath
      ? ""
      : "\n\n[fetched with a plain HTTP GET: no browser available (install Chrome or set CHROME_PATH); " +
        "JavaScript-rendered content and sites that block non-browser clients will be missing]";
    const header = docHeader(url, doc, pdf);
    return {
      content: [
        {
          type: "text",
          text: header + (truncated ? truncatedText + truncationNote(url, max) : truncatedText) + note,
        },
      ],
    };
  },
);

const MAX_PDF_LINKS = 10;

/** The dates and PDF links a document carries, as a few lines ahead of its text. */
function docHeader(url: string, doc: FetchedDoc, pdf?: PdfMeta): string {
  const lines: string[] = [];
  if (doc.finalUrl && doc.finalUrl !== url) lines.push(`Final URL: ${doc.finalUrl}`);
  if (pdf) {
    lines.push(
      `PDF: ${pdf.title ? `"${pdf.title}", ` : ""}${pdf.pages} pages; metadata created ${pdf.created ?? "—"}, ` +
        `modified ${pdf.modified ?? "—"}`,
    );
  } else if (doc.html !== undefined) {
    const date = pageDate(doc.html);
    lines.push(date ? `Page date: ${date.date} (${date.source})` : "Page date: none found");
    const links = pdfLinks(doc.html, doc.finalUrl || url);
    const own = pdfNamedAfter(doc.finalUrl || url, links);
    const ordered = own ? [own, ...links.filter((l) => l !== own)] : links;
    if (ordered.length) {
      const more = ordered.length > MAX_PDF_LINKS ? ` (first ${MAX_PDF_LINKS})` : "";
      lines.push(`PDF links on the page: ${ordered.length}${more}`);
      ordered.slice(0, MAX_PDF_LINKS).forEach((l) => lines.push(`  ${l === own ? "* named after the page: " : "- "}${l}`));
    } else {
      lines.push("PDF links on the page: none");
    }
  }
  return lines.length ? `${lines.join("\n")}\n---\n\n` : "";
}

// ---- Vendor modules ----

registerHpeTools(server);
registerHpeAoscxTools(server);
registerCiscoTools(server);

// ---- Startup diagnostics ----

{
  const chromePath = findChrome();
  console.error(
    chromePath
      ? `doc-fetcher: fetch_doc uses headless Chrome at ${chromePath}`
      : "doc-fetcher: no browser for fetch_doc (Chrome not found, Node < 22, or DOC_FETCHER_BROWSER=off); falling back to plain HTTP GET",
  );
}

if (!process.env.BRAVE_API_KEY) {
  console.error("doc-fetcher: WARNING — BRAVE_API_KEY not set; search_web will refuse all requests (get a free key at https://brave.com/search/api/)");
}

const transport = new StdioServerTransport();
await server.connect(transport);
// stderr, not stdout — stdout is the JSON-RPC channel to the MCP client and
// any extra text written there would corrupt the protocol stream.
console.error("doc-fetcher MCP server running on stdio");

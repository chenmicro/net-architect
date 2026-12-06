// HPE (Aruba Networking) documentation tools: QuickSpecs search and retrieval, and the
// Product End of Life notices of the HPE Networking Support Portal.
//
// Every HPE host used here refuses non-browser clients (Akamai) or renders with
// JavaScript, so all calls go through headless Chrome. The endpoints are the ones HPE's
// own pages call; they are undocumented and may change. When a call breaks, the manual
// method is in skills/vendor-matrix/hpe/hpe.md, "Documentation sources". The AOS-CX
// software guide tools are in hpe-aoscx.ts.

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { DEFAULT_BROWSER_TIMEOUT_MS, fetchViaChrome } from "./browser.js";
import { docToText, htmlToText, toIsoDate } from "./doc-text.js";
import { DEFAULT_MAX_CHARS, errorText, fail, ok, requireChrome, runInPage } from "./hpe-common.js";

const RESOURCE_LIBRARY_API =
  "https://www.hpe.com/us/en/resource-library/_jcr_content/polaris-body-zone/medialibrary.model.json";
const COLLATERAL_BASE = "https://www.hpe.com/us/en/collaterals/collateral.";
const PSNOW = "https://www.hpe.com/psnow";
const SUPPORT_PORTAL = "https://networkingsupport.hpe.com";
const QUICKSPECS_TIMEOUT_MS = 120_000;

// Top-level QuickSpecs sections in document order. A page header repeats the current
// section name on every page, so a section runs from its first occurrence to the first
// occurrence of the next section.
const QUICKSPECS_SECTIONS = [
  "Overview",
  "Standard Features",
  "Configuration Information",
  "Technical Specifications",
  "Summary of Changes",
];

/** An HPE document ID: a00…enw, a50…enw, or an older c0… number. */
const docIdSchema = z
  .string()
  .regex(/^[ac][0-9]{5,9}[a-z]{0,4}$/i, "expected an HPE document ID such as a00073540enw or c05052929");

/** Load a URL whose body is JSON and parse it. */
async function fetchJson(url: string): Promise<unknown> {
  const doc = await fetchViaChrome(requireChrome(), url, DEFAULT_BROWSER_TIMEOUT_MS);
  if (doc.status >= 400) throw new Error(`HTTP ${doc.status} from ${url}`);
  const raw = doc.body?.toString("utf8") ?? "";
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`expected JSON from ${url}, got ${doc.contentType || "an unknown type"}`);
  }
}

/** The text from the first occurrence of section to the first occurrence of the next one. */
function sliceSection(text: string, section: string): string | undefined {
  const lines = text.split("\n");
  const first = new Map<string, number>();
  lines.forEach((line, i) => {
    const t = line.trim();
    if (QUICKSPECS_SECTIONS.includes(t) && !first.has(t)) first.set(t, i);
  });
  const wanted = QUICKSPECS_SECTIONS.find((s) => s.toLowerCase() === section.trim().toLowerCase());
  const start = wanted === undefined ? undefined : first.get(wanted);
  if (start === undefined) return undefined;
  const later = [...first.values()].filter((i) => i > start);
  const end = later.length ? Math.min(...later) : lines.length;
  return lines.slice(start, end).join("\n");
}

/**
 * A psnow document's PDF, named after its ID. The ID must also go in id= with ".pdf";
 * without it HPE returns an empty body. ver= picks a version; without it HPE serves the
 * newest it has published.
 */
const downloadDocUrl = (id: string, ver?: number) =>
  `${PSNOW}/downloadDoc/${encodeURIComponent(id)}.pdf?id=${encodeURIComponent(id)}.pdf&isFutureVersion=true` +
  `${ver ? `&ver=${ver}` : ""}&contentDisposition=attachment`;

interface DocVersion {
  ver: number;
  date?: string;
  label: string;
}

/**
 * The version history the psnow viewer page (psnow/doc/<id>) offers in its
 * #selectVersionHistory list, newest first. Empty when the page has none: PSN digital
 * data sheets are generated per request (psnow/generateDDS) and have no versions.
 */
async function docVersions(id: string): Promise<DocVersion[]> {
  const script = `new Promise(r => { let n = 0; const t = setInterval(() => {
    const s = document.querySelector("#selectVersionHistory");
    if (s || ++n > 40) { clearInterval(t); r(JSON.stringify({
      viewer: !!document.querySelector('meta[property="og:url"][content*="/psnow/doc/"]'),
      rows: s ? [...s.options].map(o => [o.value, o.textContent.trim()]) : [] })); }
  }, 250); })`;
  const raw = await runInPage(`${PSNOW}/doc/${encodeURIComponent(id)}`, script, QUICKSPECS_TIMEOUT_MS);
  const { viewer, rows } = JSON.parse(raw || "{}") as { viewer?: boolean; rows?: Array<[string, string]> };
  // Without the viewer's own og:url, HPE served something else (Akamai's bot check
  // after many requests in a row): that says nothing about the document's versions.
  if (!viewer) throw new Error("HPE served no viewer page (likely its bot check after many requests); retry later");
  return (rows ?? [])
    .map(([value, label]) => {
      const date = label.match(/-\s*([A-Z][a-z]+ \d{1,2}, \d{4})/)?.[1];
      return { ver: Number(value), date: date ? toIsoDate(date) : undefined, label };
    })
    .filter((v) => Number.isInteger(v.ver) && v.ver > 0)
    .sort((a, b) => b.ver - a.ver);
}

/** The version and date a QuickSpecs footer prints: "c05052929 - 15576 - Worldwide - V34 - 19-October-2026". */
function footerVersion(text: string): { ver: number; date?: string } | undefined {
  const all = [...text.matchAll(/\bV(\d+) - (\d{1,2}-[A-Z][a-z]+-\d{4})\b/g)];
  const last = all.at(-1);
  return last ? { ver: Number(last[1]), date: toIsoDate(last[2]) } : undefined;
}

const NOTIFICATION_QUERY = `query NotificationList($notificationAfter: String, $notificationFirst: Int, $notificationFilterBy: NotificationsFilterByInput, $notificationOrderBy: [NotificationsOrderBy!], $notificationSearch: String) {
  entities: notifications(after: $notificationAfter, first: $notificationFirst, filterBy: $notificationFilterBy, orderBy: $notificationOrderBy, search: $notificationSearch) {
    edges { node { id subject product { name } endSaleAnnouncementDate endSaleDate endSupportDate endSaleAnnouncementLink revisionDate revisionComments } }
    totalCount
  }
}`;

interface NotificationNode {
  id: string;
  subject?: string;
  product?: Array<{ name: string }> | null;
  endSaleAnnouncementDate?: string | null;
  endSaleDate?: string | null;
  endSupportDate?: string | null;
  endSaleAnnouncementLink?: string | null;
  revisionDate?: string | null;
  revisionComments?: string | null;
}

/** "Nov 30, 2026 08:00" → "Nov 30, 2026"; the portal shows dates in Pacific Time. */
const day = (d?: string | null) => (d ? d.replace(/\s+\d{1,2}:\d{2}$/, "") : "—");

const eolDetailUrl = (id: string) => `${SUPPORT_PORTAL}/notification/product-eol/${encodeURIComponent(id)}`;

export function registerHpeTools(server: McpServer): void {
  server.registerTool(
    "hpe_search_quickspecs",
    {
      description:
        "Search HPE QuickSpecs (the official per-series product specification documents for " +
        "HPE and HPE Aruba Networking hardware) in the HPE Resource Library. Returns each " +
        "match's title, document ID, last-updated date and URL; pass the ID to " +
        "hpe_quickspecs to read it. Search on the series number plus 'Switch Series' " +
        "(e.g. '6400 Switch Series'): short terms such as 'CX 6400' can miss. Needs a local Chrome.",
      inputSchema: z.object({
        query: z.string().min(1).describe("Search terms, e.g. '6300 Switch Series' or '5400R zl2'"),
        include_retired: z
          .boolean()
          .optional()
          .describe("Also return retired QuickSpecs (default false: active only)"),
        limit: z.number().int().min(1).max(50).optional().describe("Max results (default 10)"),
      }),
    },
    async ({ query, include_retired, limit }) => {
      // The library sorts by date, not relevance, and matches loosely ("6400 Switch
      // Series" also returns servers). Fetch a full page, then keep titles that contain
      // the query's words, most words first.
      const params = new URLSearchParams({
        restype: "quickspecs",
        topic: "all-topic",
        product: "all-product",
        status: include_retired ? "" : "active",
        search: query,
        offset: "0",
        limit: "50",
        sort: "date",
      });
      const url = `${RESOURCE_LIBRARY_API}?${params}`;
      try {
        const data = (await fetchJson(url)) as {
          stat?: { total?: number };
          items?: Array<{ title?: string; lastUpdated?: string; cta?: { link?: string } }>;
        };
        const words = query.toLowerCase().split(/\s+/).filter(Boolean);
        const score = (title = "") => words.filter((w) => title.toLowerCase().includes(w)).length;
        const items = (data.items ?? [])
          .map((it, order) => ({ it, order, s: score(it.title) }))
          .filter((x) => x.s > 0)
          .sort((a, b) => b.s - a.s || a.order - b.order)
          .slice(0, limit ?? 10)
          .map((x) => x.it);
        if (!items.length) return ok(`No QuickSpecs titles match "${query}".`);
        const rows = items.map((it, i) => {
          const link = it.cta?.link ?? "";
          const id = link.match(/\.([ac][0-9]{5,9}[a-z]{0,4})\.html/i)?.[1] ?? "?";
          const page = id === "?" ? `https://www.hpe.com${link}` : `${COLLATERAL_BASE}${id}.html`;
          return `${i + 1}. ${it.title ?? "(untitled)"}\n   id: ${id} | updated: ${it.lastUpdated ?? "—"} | ${page}`;
        });
        return ok(
          `${items.length} title match(es) for "${query}" (from ${data.stat?.total ?? "?"} library hits, ` +
            `ranked by query words in the title):\n\n${rows.join("\n")}`,
        );
      } catch (err) {
        return fail(`QuickSpecs search failed: ${errorText(err)}`);
      }
    },
  );

  server.registerTool(
    "hpe_quickspecs",
    {
      description:
        "Read an HPE QuickSpecs document by ID (from hpe_search_quickspecs): downloads the " +
        "latest version's PDF (HPE serves the newest when no version is named) and returns its " +
        "text; the header gives the version and date printed in the PDF footer. verify_latest " +
        "also reads the version history on the psnow viewer page (one more request), asks for " +
        "the newest version by number, and warns if the footer differs. QuickSpecs " +
        "list every orderable model, power supplies and PoE budgets, transceivers, modules and " +
        `technical specifications; they are long, so pick a section (${QUICKSPECS_SECTIONS.join(", ")}) ` +
        "and page with offset. save_pdf_to also writes the PDF there as <save_as>-<version " +
        "date>.pdf. Needs a local Chrome.",
      inputSchema: z.object({
        id: docIdSchema.describe("QuickSpecs document ID, e.g. a00073540enw or c05052929"),
        section: z
          .string()
          .optional()
          .describe(`Return only this top-level section: ${QUICKSPECS_SECTIONS.join(", ")}`),
        offset: z.number().int().min(0).optional().describe("Character offset to start from (default 0)"),
        max_chars: z
          .number()
          .int()
          .positive()
          .max(100_000)
          .optional()
          .describe(`Max characters to return (default ${DEFAULT_MAX_CHARS})`),
        save_pdf_to: z.string().optional().describe("Absolute directory path to save the PDF in"),
        save_as: z
          .string()
          .regex(/^[A-Za-z0-9._-]+$/)
          .optional()
          .describe("File name without date or extension, e.g. 'QuickSpecs-2930F-c05052929' (default QuickSpecs-<id>)"),
        verify_latest: z
          .boolean()
          .optional()
          .describe("Also check the viewer page's version history and request the newest by number (one more request)"),
      }),
    },
    async ({ id, section, offset, max_chars, save_pdf_to, save_as, verify_latest }) => {
      if (save_pdf_to && !path.isAbsolute(save_pdf_to)) return fail("save_pdf_to must be an absolute directory path");
      // Without ver= HPE serves the newest version, so one request is enough. verify_latest
      // reads the version history first and names the newest version explicitly.
      let versions: DocVersion[] = [];
      let versionNote = "";
      if (verify_latest) {
        try {
          versions = await docVersions(id);
          if (!versions.length) versionNote = "no version history on the viewer page; downloaded HPE's default (newest)";
        } catch (err) {
          versionNote = `version history unavailable (${errorText(err)}); downloaded HPE's default (newest)`;
        }
      }
      const latest = versions[0];

      let text: string;
      let savedTo = "";
      let footer: { ver: number; date?: string } | undefined;
      try {
        const doc = await fetchViaChrome(requireChrome(), downloadDocUrl(id, latest?.ver), QUICKSPECS_TIMEOUT_MS);
        if (doc.status >= 400) return fail(`QuickSpecs ${id}: HTTP ${doc.status}`);
        if (!doc.body?.length) return fail(`QuickSpecs ${id}: empty response; check the ID with hpe_search_quickspecs`);
        text = (await docToText(doc)).trim();
        footer = footerVersion(text);
        if (save_pdf_to) {
          const date = footer?.date ?? latest?.date ?? "undated";
          const name = `${save_as ?? `QuickSpecs-${id}`}-${date}.pdf`;
          mkdirSync(save_pdf_to, { recursive: true });
          writeFileSync(path.join(save_pdf_to, name), doc.body);
          savedTo = path.join(save_pdf_to, name);
        }
      } catch (err) {
        return fail(`QuickSpecs ${id} failed: ${errorText(err)}`);
      }

      const versionLines: string[] = [];
      if (footer) versionLines.push(`Version V${footer.ver}, ${footer.date ?? "date not read"} (PDF footer)`);
      if (latest) {
        const same = footer?.ver === latest.ver;
        versionLines.push(
          `Latest on the viewer page: ${latest.label} (${versions.length} versions)` +
            (footer && !same ? ` — WARNING: the PDF footer says V${footer.ver}, not V${latest.ver}` : ""),
        );
      }
      if (versionNote) versionLines.push(versionNote);

      let body = text;
      if (section) {
        const part = sliceSection(text, section);
        if (part === undefined) {
          return fail(`Section "${section}" not found in QuickSpecs ${id}. Sections: ${QUICKSPECS_SECTIONS.join(", ")}`);
        }
        body = part;
      }
      const start = offset ?? 0;
      const max = max_chars ?? DEFAULT_MAX_CHARS;
      const chunk = body.slice(start, start + max);
      const next = start + chunk.length;
      const header =
        `QuickSpecs ${id}${section ? `, section "${section}"` : ""}: characters ${start}-${next} of ${body.length}. ` +
        `Page: ${COLLATERAL_BASE}${id}.html` +
        (versionLines.length ? `\n${versionLines.join("\n")}` : "") +
        (savedTo ? `\nPDF saved to ${savedTo}` : "");
      const more = next < body.length ? `\n\n[... more text: call again with offset ${next} ...]` : "";
      return ok(`${header}\n\n${chunk}${more}`);
    },
  );

  server.registerTool(
    "hpe_eol_notices",
    {
      description:
        "List HPE Aruba Networking end-of-life notices from the HPE Networking Support Portal, " +
        "newest announcement first: product family, subject, announcement, end-of-sale and " +
        "end-of-support dates, and the notice ID. Pass an ID to hpe_eol_notice for its SKU and " +
        "replacement tables. Use query to narrow by text (e.g. '6200F', '8320'). Needs a local Chrome.",
      inputSchema: z.object({
        query: z
          .string()
          .optional()
          .describe("Text to find in a notice's subject, product family or PDF link, e.g. '6200F' or '8320'"),
        category: z
          .string()
          .optional()
          .describe("Notification category (default 'Product End of Life'; 'Software Release End of Life' also exists)"),
        limit: z.number().int().min(1).max(300).optional().describe("Max notices (default 50)"),
      }),
    },
    async ({ query, category, limit }) => {
      const body = {
        operationName: "NotificationList",
        query: NOTIFICATION_QUERY,
        variables: {
          notificationFilterBy: { categoryName: category ?? "Product End of Life", productIdAndProductSeriesIds: [] },
          notificationOrderBy: "ANNOUNCEMENTDATE_DESC",
          // The API ignores its search variable, so a query filters locally over all notices.
          notificationFirst: query ? 1000 : (limit ?? 50),
        },
      };
      // The API only answers requests from the portal's own pages, so run it from one.
      const script = `fetch("/graphql/?NotificationList", {method: "POST", headers: {"content-type": "application/json"}, body: ${JSON.stringify(
        JSON.stringify(body),
      )}}).then(r => r.text())`;
      try {
        const raw = await runInPage(`${SUPPORT_PORTAL}/notifications`, script);
        const parsed = JSON.parse(raw) as {
          data?: { entities?: { totalCount?: number; edges?: Array<{ node: NotificationNode }> } };
          errors?: Array<{ message: string }>;
        };
        if (parsed.errors?.length) return fail(`End-of-life query failed: ${parsed.errors.map((e) => e.message).join("; ")}`);
        const needle = query?.toLowerCase();
        const edges = (parsed.data?.entities?.edges ?? [])
          .filter(({ node: n }) =>
            !needle ||
            [n.subject, n.endSaleAnnouncementLink, ...(n.product ?? []).map((p) => p.name)]
              .some((f) => (f ?? "").toLowerCase().includes(needle)),
          )
          .slice(0, limit ?? 50);
        if (!edges.length) return ok(`No notices found${query ? ` for "${query}"` : ""}.`);
        const rows = edges.map(({ node: n }, i) => {
          const product = (n.product ?? []).map((p) => p.name).join(", ") || "—";
          const pdf = n.endSaleAnnouncementLink ? `\n   PDF: ${n.endSaleAnnouncementLink}` : "";
          return (
            `${i + 1}. ${n.subject ?? "(no subject)"} [${product}]\n` +
            `   announced: ${day(n.endSaleAnnouncementDate)} | end of sale: ${day(n.endSaleDate)} | end of support: ${day(n.endSupportDate)}\n` +
            `   id: ${n.id} | ${eolDetailUrl(n.id)}${pdf}`
          );
        });
        const total = parsed.data?.entities?.totalCount ?? edges.length;
        const scope = query ? `matching "${query}" among ${total}` : `of ${total}`;
        return ok(`${edges.length} notice(s) ${scope}, newest first (dates in Pacific Time):\n\n${rows.join("\n")}`);
      } catch (err) {
        return fail(`End-of-life query failed: ${errorText(err)}`);
      }
    },
  );

  server.registerTool(
    "hpe_eol_notice",
    {
      description:
        "Read one HPE Networking Support Portal end-of-life notice by ID (from hpe_eol_notices): " +
        "milestones, the SKU table with end-of-sale and end-of-support dates, and the " +
        "replacement SKUs. Needs a local Chrome.",
      inputSchema: z.object({
        id: z.string().min(8).describe("Notice ID from hpe_eol_notices, e.g. Tm90aWZpY2F0aW9uOjIxNjI5NQ=="),
        max_chars: z
          .number()
          .int()
          .positive()
          .max(100_000)
          .optional()
          .describe(`Max characters to return (default ${DEFAULT_MAX_CHARS})`),
      }),
    },
    async ({ id, max_chars }) => {
      // The notice renders after the page's own API call, into collapsed sections that
      // innerText skips; wait for its end marker in the HTML and convert the HTML.
      const script = `new Promise((resolve) => {
        const t0 = Date.now();
        (function poll() {
          const html = document.documentElement ? document.documentElement.outerHTML : "";
          if (/Back to top/.test(html) || Date.now() - t0 > 20000) resolve(html);
          else setTimeout(poll, 500);
        })();
      })`;
      try {
        const text = htmlToText(await runInPage(eolDetailUrl(id), script, 90_000));
        const start = text.search(/Product End of Life Details/i);
        const end = text.indexOf("Back to top", start);
        if (start < 0) return fail(`Notice ${id}: no notice details on the page; check the ID with hpe_eol_notices`);
        const details = text.slice(start, end > start ? end : undefined).trim();
        const max = max_chars ?? DEFAULT_MAX_CHARS;
        const more = details.length > max ? `\n\n[... truncated at ${max} characters; raise max_chars ...]` : "";
        return ok(`${eolDetailUrl(id)}\n\n${details.slice(0, max)}${more}`);
      } catch (err) {
        return fail(`Notice ${id} failed: ${errorText(err)}`);
      }
    },
  );
}

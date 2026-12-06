// Cisco data-sheet tools: find a product series on Cisco's support pages, then get its
// data sheets as Cisco's own PDFs, with dates.
//
// Cisco answers non-browser clients with 403, so every request is a headless-Chrome
// load, which is slow; and Cisco's bot defenses notice bursts. The tools therefore try
// the most specific URL first and go up one level only when it fails:
//   1. the PDF itself, /c/dam/en/us/products/collateral/<category>/<series>/<series>-ds.pdf
//   2. the series support page, /c/en/us/support/<category>/<series>/series.html, whose
//      "Data Sheets" section links the current data sheet(s)
//   3. the category page, /c/en/us/support/<category>/category.html, searched for the series
//   4. Support > All Products, searched for the category
// A data sheet the series page lists as an HTML page is tried at the same path with .pdf,
// then at its /c/dam/ twin; the HTML page is loaded only when both fail or when its date
// is asked for. Newer
// /site/us/en/ pages often link no PDF; the series page or the /c/dam/ path has it.

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { type FetchedDoc, fetchViaChrome } from "./browser.js";
import { type PdfMeta, isPdfDoc, pageDate, pdfLinks, pdfNamedAfter, readPdf, toIsoDate } from "./doc-text.js";
import { errorText, fail, ok, requireChrome } from "./hpe-common.js";

const CISCO = "https://www.cisco.com";
const SUPPORT = `${CISCO}/c/en/us/support`;
const ALL_PRODUCTS = `${SUPPORT}/all-products.html`;
const CISCO_TIMEOUT_MS = 90_000;
const MAX_RESOLVE = 10;
// A web page this many days newer than its PDF's modified date is flagged.
const WEB_NEWER_DAYS = 7;

const SLUG = /^[a-z0-9-]+$/;
// A series slug always has a hyphen ("c9350-series-smart-switches"); model text such as
// "9350" goes straight to the category search instead of two URLs that can't exist.
const SERIES_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

/** Counts the browser loads of one tool call, so the result can say what it cost. */
class Session {
  requests = 0;
  readonly trail: string[] = [];

  private chrome(): string {
    return requireChrome("Cisco tools need a local Chrome (cisco.com answers non-browser clients with 403)");
  }

  async load(url: string): Promise<FetchedDoc> {
    this.requests++;
    return fetchViaChrome(this.chrome(), url, CISCO_TIMEOUT_MS);
  }

  /** An HTML page, or undefined when it is missing (HTTP error, empty, or not HTML). */
  async html(url: string): Promise<{ html: string; finalUrl: string } | undefined> {
    try {
      const doc = await this.load(url);
      if (doc.status >= 400 || !doc.html?.length) return undefined;
      return { html: doc.html, finalUrl: doc.finalUrl || url };
    } catch {
      return undefined;
    }
  }

  /** A PDF and its metadata, or undefined when url holds no PDF. */
  async pdf(url: string): Promise<{ body: Buffer; meta: PdfMeta; head: string } | undefined> {
    try {
      const doc = await this.load(url);
      if (doc.status >= 400 || !doc.body?.length || !isPdfDoc(doc)) return undefined;
      const { text, meta } = await readPdf(doc.body);
      return { body: doc.body, meta, head: text.slice(0, 600) };
    } catch {
      return undefined;
    }
  }
}

const clean = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const abs = (href: string, base: string) => new URL(href.replace(/&amp;/g, "&"), base).href;

/** Links on html whose path matches `pathRe`, as { label, url }, deduplicated by URL. */
function linksMatching(html: string, base: string, pathRe: RegExp): Array<{ label: string; url: string }> {
  const seen = new Map<string, string>();
  for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    let url: string;
    try {
      url = abs(m[1], base);
    } catch {
      continue;
    }
    if (!pathRe.test(new URL(url).pathname)) continue;
    const label = clean(m[2]).replace(/^-\s*/, "");
    if (label && !seen.has(url)) seen.set(url, label);
  }
  return [...seen].map(([url, label]) => ({ label, url }));
}

const CATEGORY_PATH = /\/support\/[a-z0-9-]+\/category\.html$/;
const SERIES_PATH = /\/support\/[a-z0-9-]+\/[a-z0-9-]+\/series\.html$/;

/** All Products → the category page for a label ("Wireless") or slug. */
async function categoryFromAllProducts(s: Session, category: string): Promise<{ html: string; finalUrl: string }> {
  const page = await s.html(ALL_PRODUCTS);
  if (!page) throw new Error(`could not load ${ALL_PRODUCTS}`);
  const cats = linksMatching(page.html, page.finalUrl, CATEGORY_PATH);
  const key = category.trim().toLowerCase();
  const hit =
    cats.find((c) => c.url.includes(`/support/${key}/category.html`)) ??
    cats.find((c) => c.label.toLowerCase() === key) ??
    cats.find((c) => c.label.toLowerCase().includes(key));
  if (!hit) throw new Error(`no category "${category}" on All Products. Categories: ${cats.map((c) => c.label).join(", ")}`);
  s.trail.push(`category from All Products: ${hit.url}`);
  const cat = await s.html(hit.url);
  if (!cat) throw new Error(`could not load ${hit.url}`);
  return cat;
}

/** The category page: its slug URL directly, else found on All Products. */
async function categoryPage(s: Session, category: string): Promise<{ html: string; finalUrl: string }> {
  const c = category.trim();
  if (/^https?:\/\//.test(c)) {
    const page = await s.html(c);
    if (!page) throw new Error(`could not load ${c}`);
    return page;
  }
  if (SLUG.test(c)) {
    const url = `${SUPPORT}/${c}/category.html`;
    const page = await s.html(url);
    if (page && linksMatching(page.html, page.finalUrl, SERIES_PATH).length) {
      s.trail.push(`category page: ${url}`);
      return page;
    }
    s.trail.push(`no category page at ${url}; going up to All Products`);
  }
  return categoryFromAllProducts(s, c);
}

/** Series on a category page whose name or URL contains text. */
function findSeries(cat: { html: string; finalUrl: string }, text?: string) {
  const needle = text?.toLowerCase();
  return linksMatching(cat.html, cat.finalUrl, SERIES_PATH).filter(
    (x) => !needle || x.label.toLowerCase().includes(needle) || x.url.toLowerCase().includes(needle),
  );
}

/** "Data Sheets" items of a series page: title, URL, the date Cisco lists, and size note. */
interface ListedSheet {
  title: string;
  url: string;
  listed?: string;
  note?: string;
}

function seriesDatasheets(html: string, base: string): ListedSheet[] {
  const items: ListedSheet[] = [];
  const itemRe =
    /<li[^>]*>\s*<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*(?:<span[^>]*most_recent_link_date[^>]*>([^<]*)<\/span>)?\s*(?:<span[^>]*is-new-link[^>]*>\s*\(([^)]*)\)\s*<\/span>)?/gi;
  for (const m of html.matchAll(/<ul[^>]*doc-sublist[^>]*>\s*<h4>([^<]*)<\/h4>([\s\S]*?)<\/ul>/gi)) {
    if (!/data sheet/i.test(m[1])) continue;
    for (const it of m[2].matchAll(itemRe)) {
      if (it[1].startsWith("#")) continue;
      items.push({
        title: clean(it[2]),
        url: abs(it[1], base),
        listed: it[3] ? toIsoDate(it[3]) : undefined,
        note: it[4]?.trim(),
      });
    }
  }
  if (!items.length) {
    // No "Data Sheets" sublist: fall back to any link titled as a data sheet.
    for (const l of linksMatching(html, base, /\.(html|pdf)$/)) {
      if (/data ?sheet/i.test(l.label)) items.push({ title: l.label, url: l.url });
    }
  }
  const seen = new Set<string>();
  return items.filter((i) => !seen.has(i.url) && seen.add(i.url));
}

/**
 * Where a /c/en/us/ data-sheet page's PDF usually is, most likely first: the same path
 * with .pdf (40 of the 48 campus data sheets fetched on 2026-12-06), then its /c/dam/ twin.
 */
function pdfTwins(pageUrl: string): Array<{ url: string; how: string }> {
  const u = new URL(pageUrl);
  if (!u.pathname.startsWith("/c/en/us/") || !/\.html$/.test(u.pathname)) return [];
  const pdf = u.pathname.replace(/\.html$/, ".pdf");
  return [
    { url: `${CISCO}${pdf}`, how: "the data-sheet page's path with .pdf" },
    { url: `${CISCO}${pdf.replace(/^\/c\/en\/us\//, "/c/dam/en/us/")}`, how: "the data-sheet page's /c/dam/ twin" },
  ];
}

const saysDatasheet = (head: string) => /data ?sheet/i.test(head);

interface Resolved {
  title: string;
  listedUrl?: string;
  listed?: string;
  note?: string;
  pageDate?: { date: string; source: string };
  pdfUrl?: string;
  how?: string;
  meta?: PdfMeta;
  body?: Buffer;
  problem?: string;
}

/** Cisco's own PDF for a listed data sheet, trying the cheapest source first. */
async function resolveSheet(s: Session, sheet: ListedSheet, checkPageDate: boolean): Promise<Resolved> {
  const r: Resolved = { title: sheet.title, listedUrl: sheet.url, listed: sheet.listed, note: sheet.note };
  const isPdf = /\.pdf$/i.test(new URL(sheet.url).pathname);
  const tryPdf = async (url: string, how: string, mustSay: boolean) => {
    const got = await s.pdf(url);
    if (!got || (mustSay && !saysDatasheet(got.head))) return false;
    Object.assign(r, { pdfUrl: url, how, meta: got.meta, body: got.body });
    return true;
  };

  if (isPdf) {
    if (!(await tryPdf(sheet.url, "linked from the series page", false))) r.problem = "the linked PDF did not load";
    return r;
  }
  let found = false;
  for (const t of pdfTwins(sheet.url)) {
    if ((found = await tryPdf(t.url, t.how, true))) break;
  }
  if (found && !checkPageDate) return r;

  const page = await s.html(sheet.url);
  if (page) {
    r.pageDate = pageDate(page.html);
    if (!found) {
      const own = pdfNamedAfter(page.finalUrl, pdfLinks(page.html, page.finalUrl));
      if (!own || !(await tryPdf(own, "linked from the data-sheet page", false))) {
        r.problem = "no PDF: the data-sheet page links none, and neither its .pdf path nor its /c/dam/ twin has one";
      }
    }
  } else if (!found) {
    r.problem = `no PDF, and the data-sheet page ${sheet.url} did not load`;
  }
  return r;
}

const daysBetween = (later: string, earlier: string) =>
  Math.round((Date.parse(later) - Date.parse(earlier)) / 86_400_000);

function describe(r: Resolved, i: number, saved?: string): string {
  const lines = [`${i + 1}. ${r.title}`];
  if (r.listedUrl) {
    lines.push(
      `   listed: ${r.listedUrl}${r.listed ? ` (series page date ${r.listed})` : ""}${r.note ? ` [${r.note}]` : ""}`,
    );
  }
  if (r.pageDate) lines.push(`   page date: ${r.pageDate.date} (${r.pageDate.source})`);
  if (r.pdfUrl && r.meta) {
    const m = r.meta;
    lines.push(`   PDF: ${r.pdfUrl} (${r.how})`);
    lines.push(
      `   ${m.pages} pages; metadata created ${m.created ?? "—"}, modified ${m.modified ?? "—"}` +
        (m.title ? `; title "${m.title}"` : ""),
    );
    if (r.pageDate && m.modified && daysBetween(r.pageDate.date, m.modified) > WEB_NEWER_DAYS) {
      lines.push(
        `   NOTE: the web page is ${daysBetween(r.pageDate.date, m.modified)} days newer than the PDF; ` +
          "the PDF may lack its latest changes",
      );
    }
  }
  if (r.problem) lines.push(`   PDF: ${r.problem}`);
  if (saved) lines.push(`   ${saved}`);
  return lines.join("\n");
}

export function registerCiscoTools(server: McpServer): void {
  server.registerTool(
    "cisco_support_series",
    {
      description:
        "Find Cisco product series on Cisco's support pages. Without category, lists the " +
        "categories on Support > All Products. With category (a slug such as 'switches' or " +
        "'wireless' is loaded directly; a label such as 'Wireless' goes through All Products), " +
        "lists its series and their series-page URLs; query narrows by name ('9350', 'IE3400'). " +
        "Usually unnecessary: cisco_datasheets takes a category and series directly. Needs a local Chrome.",
      inputSchema: z.object({
        category: z.string().optional().describe("Category slug or label, e.g. 'switches' or 'Wireless'"),
        query: z.string().optional().describe("Text to find in a series name or URL, e.g. '9350'"),
      }),
    },
    async ({ category, query }) => {
      const s = new Session();
      try {
        if (!category) {
          const page = await s.html(ALL_PRODUCTS);
          const cats = page ? linksMatching(page.html, page.finalUrl, CATEGORY_PATH) : [];
          if (!cats.length) return fail(`No categories found on ${ALL_PRODUCTS}; the page layout may have changed.`);
          return ok(`${cats.length} categories on ${ALL_PRODUCTS}:\n\n` + cats.map((c) => `- ${c.label}: ${c.url}`).join("\n"));
        }
        const cat = await categoryPage(s, category);
        const series = findSeries(cat, query);
        if (!series.length) return ok(`No series${query ? ` matching "${query}"` : ""} on ${cat.finalUrl}.`);
        return ok(
          `${series.length} series${query ? ` matching "${query}"` : ""} on ${cat.finalUrl} (${s.requests} request(s)):\n\n` +
            series.map((x) => `- ${x.label}: ${x.url}`).join("\n"),
        );
      } catch (err) {
        return fail(`Cisco series lookup failed: ${errorText(err)}`);
      }
    },
  );

  server.registerTool(
    "cisco_datasheets",
    {
      description:
        "Get a Cisco series' data sheet(s) as Cisco's own PDF, with the PDF's page count and " +
        "metadata created/modified dates. Give category and series (slugs from the support URL " +
        "…/support/<category>/<series>/series.html, e.g. 'switches' + 'c9350-series-smart-switches'), " +
        "or a series-page URL. To make as few requests as possible it tries the most specific " +
        "URL first and goes up a level only when that fails: the PDF at " +
        "/c/dam/en/us/products/collateral/<category>/<series>/<series>-ds.pdf (one request; " +
        "kept only if it is a data sheet), then the series page (all its data sheets), then " +
        "the category page searched for series as text (so 'c9350' or '9350' also works), " +
        "then All Products. match lists the series page's data sheets whose title contains it " +
        "(skipping the direct PDF). check_page_date also loads each HTML data-sheet page, " +
        `reports its 'Updated' date and flags a page more than ${WEB_NEWER_DAYS} days newer than ` +
        "its PDF. save_pdf_to saves each PDF as <save_as or PDF name>-<modified date>.pdf. " +
        "The result says which route was taken and how many requests it used. Needs a local Chrome.",
      inputSchema: z.object({
        series: z
          .string()
          .min(1)
          .describe("Series slug ('c9350-series-smart-switches'), model text ('9350'), or a series-page URL"),
        category: z
          .string()
          .optional()
          .describe("Category slug or label, e.g. 'switches' or 'wireless'; required unless series is a URL"),
        match: z.string().optional().describe("Only data sheets whose title contains this, e.g. 'CW9800M'"),
        check_page_date: z
          .boolean()
          .optional()
          .describe("Also load each HTML data-sheet page for its date (default false: one request fewer per sheet)"),
        save_pdf_to: z.string().optional().describe("Absolute directory path to save the PDFs in"),
        save_as: z
          .string()
          .regex(/^[A-Za-z0-9._-]+$/)
          .optional()
          .describe("File name without date or extension, e.g. 'Datasheet-Cisco-C9350' (one data sheet only)"),
      }),
    },
    async ({ series, category, match, check_page_date, save_pdf_to, save_as }) => {
      if (save_pdf_to && !path.isAbsolute(save_pdf_to)) return fail("save_pdf_to must be an absolute directory path");
      const isUrl = /^https?:\/\//.test(series);
      if (!isUrl && !category) return fail("Give category with series (or a series-page URL); see cisco_support_series.");
      const s = new Session();
      const results: Resolved[] = [];
      const needle = match?.toLowerCase();

      try {
        // 1. The PDF itself, when category and series are slugs and no title filter is set.
        const slug = series.trim().toLowerCase();
        if (!isUrl && !needle && SERIES_SLUG.test(slug) && category && SLUG.test(category.trim())) {
          const url = `${CISCO}/c/dam/en/us/products/collateral/${category.trim()}/${slug}/${slug}-ds.pdf`;
          const got = await s.pdf(url);
          if (got && saysDatasheet(got.head)) {
            s.trail.push(`direct PDF path: ${url} (series page not loaded; it may list more data sheets)`);
            results.push({ title: got.meta.title ?? slug, pdfUrl: url, how: "direct /c/dam/ path", meta: got.meta, body: got.body });
          } else {
            s.trail.push(`no data sheet at ${url}`);
          }
        }

        if (!results.length) {
          // 2. The series page directly; 3./4. found through the category page.
          let seriesPage: { html: string; finalUrl: string } | undefined;
          if (isUrl) {
            seriesPage = await s.html(series);
          } else if (SERIES_SLUG.test(slug) && SLUG.test(category!.trim())) {
            const url = `${SUPPORT}/${category!.trim()}/${slug}/series.html`;
            seriesPage = await s.html(url);
            if (seriesPage && !seriesDatasheets(seriesPage.html, seriesPage.finalUrl).length) seriesPage = undefined;
            s.trail.push(seriesPage ? `series page: ${url}` : `no series page at ${url}`);
          }
          if (!seriesPage && !isUrl) {
            const cat = await categoryPage(s, category!);
            const hits = findSeries(cat, series.trim());
            if (hits.length !== 1) {
              const list = hits.map((h) => `- ${h.label}: ${h.url}`).join("\n");
              return ok(
                hits.length
                  ? `"${series}" matches ${hits.length} series on ${cat.finalUrl}; pass one of their URLs:\n\n${list}`
                  : `No series matching "${series}" on ${cat.finalUrl}. Trail:\n- ${s.trail.join("\n- ")}`,
              );
            }
            s.trail.push(`series from the category page: ${hits[0].url}`);
            seriesPage = await s.html(hits[0].url);
          }
          if (!seriesPage) return fail(`Could not load the series page. Trail:\n- ${s.trail.join("\n- ")}`);

          let sheets = seriesDatasheets(seriesPage.html, seriesPage.finalUrl);
          if (needle) sheets = sheets.filter((x) => x.title.toLowerCase().includes(needle));
          if (!sheets.length) return ok(`No data sheets${match ? ` matching "${match}"` : ""} on ${seriesPage.finalUrl}.`);
          if (save_as && sheets.length > 1) {
            return fail(`save_as names one file, but ${sheets.length} data sheets match; narrow with match.`);
          }
          for (const [i, sheet] of sheets.entries()) {
            if (i >= MAX_RESOLVE) {
              results.push({ ...sheet, title: sheet.title, problem: `not resolved: more than ${MAX_RESOLVE}; narrow with match` });
              continue;
            }
            results.push(await resolveSheet(s, sheet, check_page_date ?? false));
          }
        }
      } catch (err) {
        return fail(`Cisco data-sheet lookup failed: ${errorText(err)}${s.trail.length ? `\nTrail:\n- ${s.trail.join("\n- ")}` : ""}`);
      }

      const rows = results.map((r, i) => {
        let saved: string | undefined;
        if (save_pdf_to && r.body && r.pdfUrl) {
          const name = `${save_as ?? path.basename(new URL(r.pdfUrl).pathname, ".pdf")}-${r.meta?.modified ?? "undated"}.pdf`;
          try {
            mkdirSync(save_pdf_to, { recursive: true });
            writeFileSync(path.join(save_pdf_to, name), r.body);
            saved = `saved: ${path.join(save_pdf_to, name)}`;
          } catch (err) {
            saved = `save failed: ${errorText(err)}`;
          }
        }
        return describe(r, i, saved);
      });
      return ok(
        `${results.length} data sheet(s); ${s.requests} request(s). Route:\n- ${s.trail.join("\n- ") || "series page URL given"}\n\n` +
          rows.join("\n\n"),
      );
    },
  );
}

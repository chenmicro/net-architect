// Normalize fetched documents to plain text, and read the dates and links a document
// carries. Shared by index.ts and the vendor modules.

import { compile as compileHtmlToText } from "html-to-text";
import pdfParse from "pdf-parse";
import { MAX_DOWNLOAD_BYTES, type FetchedDoc } from "./browser.js";

export const htmlToText = compileHtmlToText({
  wordwrap: false,
  selectors: [
    { selector: "a", options: { ignoreHref: true } },
    { selector: "img", format: "skip" },
  ],
});


export class UnsupportedTypeError extends Error {}

/** What a PDF says about itself: Info-dictionary title and dates (YYYY-MM-DD), page count. */
export interface PdfMeta {
  title?: string;
  pages: number;
  created?: string;
  modified?: string;
}

/** True when the fetched body is a PDF, by content type, URL or magic bytes. */
export function isPdfDoc(doc: FetchedDoc): boolean {
  const body = doc.body ?? Buffer.alloc(0);
  return (
    doc.contentType.includes("application/pdf") ||
    doc.finalUrl.toLowerCase().split(/[?#]/)[0].endsWith(".pdf") ||
    body.subarray(0, 5).toString("latin1") === "%PDF-"
  );
}

/** "D:20261027170531Z" (PDF date string) → "2026-10-27". */
function pdfDate(value: unknown): string | undefined {
  const m = String(value ?? "").match(/^(?:D:)?(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : undefined;
}

/** Parse a PDF once for its text and its metadata. */
export async function readPdf(body: Buffer): Promise<{ text: string; meta: PdfMeta }> {
  const parsed = await pdfParse(body);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const info = (parsed.info ?? {}) as Record<string, any>;
  const title = typeof info.Title === "string" && info.Title.trim() ? info.Title.trim() : undefined;
  const created = pdfDate(info.CreationDate);
  return {
    text: parsed.text,
    meta: { title, pages: parsed.numpages, created, modified: pdfDate(info.ModDate) ?? created },
  };
}

/** Normalize a fetched document to plain text: HTML via html-to-text, PDF via pdf-parse. */
export async function docToText(doc: FetchedDoc): Promise<string> {
  return (await docToTextAndMeta(doc)).text;
}

/** docToText, plus the PDF's metadata when the document is a PDF. */
export async function docToTextAndMeta(doc: FetchedDoc): Promise<{ text: string; pdf?: PdfMeta }> {
  if (doc.html !== undefined) return { text: htmlToText(doc.html) };
  const body = doc.body ?? Buffer.alloc(0);
  if (body.length > MAX_DOWNLOAD_BYTES) {
    throw new Error(`size ${body.length} bytes exceeds the ${MAX_DOWNLOAD_BYTES}-byte limit for this tool`);
  }
  const ct = doc.contentType;
  if (isPdfDoc(doc)) {
    const { text, meta } = await readPdf(body);
    return { text, pdf: meta };
  }
  if (ct.includes("html")) return { text: htmlToText(body.toString("utf8")) };
  if (ct.startsWith("text/") || ct.includes("json") || ct === "") return { text: body.toString("utf8") };
  throw new UnsupportedTypeError(ct);
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * A date as YYYY-MM-DD, from "October 27, 2026", "Oct. 27, 2026", "27-Oct-2026",
 * "19-October-2026" or anything Date parses ("Mon Oct 19 10:19:47 UTC 2026", ISO).
 */
export function toIsoDate(value: string): string | undefined {
  const s = value.trim();
  const pad = (n: number) => String(n).padStart(2, "0");
  const month = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;
  let m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (m && month(m[1])) return `${m[3]}-${pad(month(m[1]))}-${pad(Number(m[2]))}`;
  m = s.match(/^(\d{1,2})[-\s]([A-Za-z]+)[-\s](\d{4})$/);
  if (m && month(m[2])) return `${m[3]}-${pad(month(m[2]))}-${pad(Number(m[1]))}`;
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return undefined;
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/**
 * The date a web page gives for itself, and where it came from: a visible "Updated:" or
 * "Last updated:" line (a tag may sit between label and date), else a date meta tag, else
 * JSON-LD dateModified.
 */
export function pageDate(html: string): { date: string; source: string } | undefined {
  const visible = html.match(
    /\b(Last updated|Updated|Revised|Published)\s*:?\s*(?:<[^>]*>\s*)*([A-Z][a-z]+\.?\s+\d{1,2},\s*\d{4})/,
  );
  if (visible) {
    const date = toIsoDate(visible[2]);
    if (date) return { date, source: `"${visible[1]}" on the page` };
  }
  const metas: Array<[RegExp, string]> = [
    [/<meta[^>]+(?:name|property)="(?:date|article:modified_time|last-modified)"[^>]+content="([^"]+)"/i, "date meta tag"],
    [/<meta[^>]+content="([^"]+)"[^>]+(?:name|property)="(?:date|article:modified_time|last-modified)"/i, "date meta tag"],
    [/"dateModified"\s*:\s*"([^"]+)"/, "JSON-LD dateModified"],
  ];
  for (const [re, source] of metas) {
    const m = html.match(re);
    const date = m ? toIsoDate(m[1]) : undefined;
    if (date) return { date, source };
  }
  return undefined;
}

/** Every PDF link on a page, absolute (relative hrefs resolved against baseUrl), deduplicated. */
export function pdfLinks(html: string, baseUrl: string): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/href\s*=\s*"([^"]+?\.pdf(?:[?#][^"]*)?)"/gi)) {
    try {
      out.add(new URL(m[1].replace(/&amp;/g, "&"), baseUrl).href);
    } catch {
      // not a URL
    }
  }
  return [...out];
}

/** The PDF named after the page (same file name, .pdf for .html), if the page links one. */
export function pdfNamedAfter(pageUrl: string, links: string[]): string | undefined {
  const base = new URL(pageUrl).pathname.split("/").pop()?.replace(/\.html?$/i, "");
  if (!base) return undefined;
  return links.find((l) => new URL(l).pathname.split("/").pop()?.toLowerCase() === `${base.toLowerCase()}.pdf`);
}

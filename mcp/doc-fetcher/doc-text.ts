// Normalize fetched documents to plain text. Shared by index.ts and the vendor modules.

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

/** Normalize a fetched document to plain text: HTML via html-to-text, PDF via pdf-parse. */
export async function docToText(doc: FetchedDoc): Promise<string> {
  if (doc.html !== undefined) return htmlToText(doc.html);
  const body = doc.body ?? Buffer.alloc(0);
  if (body.length > MAX_DOWNLOAD_BYTES) {
    throw new Error(`size ${body.length} bytes exceeds the ${MAX_DOWNLOAD_BYTES}-byte limit for this tool`);
  }
  const ct = doc.contentType;
  const isPdf =
    ct.includes("application/pdf") ||
    doc.finalUrl.toLowerCase().split(/[?#]/)[0].endsWith(".pdf") ||
    body.subarray(0, 5).toString("latin1") === "%PDF-";
  if (isPdf) return (await pdfParse(body)).text;
  if (ct.includes("html")) return htmlToText(body.toString("utf8"));
  if (ct.startsWith("text/") || ct.includes("json") || ct === "") return body.toString("utf8");
  throw new UnsupportedTypeError(ct);
}

// AOS-CX software guides (CLI, Fundamentals, L2 Bridging, Security, VSX, ...) from the
// HPE Aruba Networking TechDocs site, read from their HTML editions.
//
// HTML first: a new release ships as HTML only (10.18 has no PDFs), and even within a
// release the HTML at <version>.xxxx/HTML/ is kept current with maintenance releases
// while the PDF stays at its first publication. Each topic is its own page, so a topic
// can be returned and cited on its own.
//
// How it works (the same calls the TechDocs AOS-CX portal makes):
// - models/aoscx/product.json lists the guide keys and switch platforms;
// - new-portal/json/aoscx/<guide>.json maps release -> platform -> guide folder name;
// - each guide is an Oxygen WebHelp build whose search data lists every topic
//   (htmlFileInfoList.js: "path@@@title@@@summary"), each topic's parent
//   (link-to-parent.js) and a full-text word index (index-<n>.js: word ->
//   "topic*weight*positions,...").
// The host refuses non-browser clients, so every call runs as fetch() inside a page
// loaded from it in headless Chrome. Manual method: skills/vendor-matrix/hpe/hpe.md.

import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { htmlToText } from "./doc-text.js";
import { DEFAULT_MAX_CHARS, errorText, fail, ok, runInPage } from "./hpe-common.js";

const TECHDOCS = "https://arubanetworking.hpe.com/techdocs/";
// The portal's AOS-CX page: an HTML page on the same origin to run the scripts from
// (fetchViaChrome runs scripts only in HTML pages).
const HOST_PAGE = `${TECHDOCS}ArubaDocPortal/content/new-portal/aoscx.html`;
const GUIDE_TIMEOUT_MS = 120_000;

// Runs in the page. resolveGuide({guide, platform, version}) finds the guide's HTML
// folder for that platform and release (default: newest release with WebHelp HTML).
const RESOLVER_JS = `
const ROOT = ${JSON.stringify(TECHDOCS)};
const cmpVer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
const norm = (s) => String(s || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/[\\u2010\\u2011\\u2012\\u2013]/g, "-")
  .replace(/\\s+/g, " ").trim().toLowerCase();
async function resolveGuide(a) {
  const prod = await (await fetch(ROOT + "aruba-web-portal-ux/models/aoscx/product.json")).json();
  const guides = prod.resources.filter((r) => r.source && r.source.type === "catalog")
    .map((r) => ({ key: r.source.key, title: r.title }));
  const platforms = prod.selectors.find((s) => s.id === "platform").options.map((o) => o.value);
  const want = norm(a.guide);
  const g = guides.find((x) => norm(x.key) === want || norm(x.title) === want || norm(x.title).replace(/ guide$/, "") === want);
  if (!g) return { error: "Unknown guide " + JSON.stringify(a.guide), guides, platforms };
  if (!platforms.includes(a.platform)) return { error: "Unknown platform " + JSON.stringify(a.platform), guides, platforms };
  const r = await fetch(ROOT + "ArubaDocPortal/content/new-portal/json/aoscx/" + encodeURIComponent(g.key) + ".json");
  if (!r.ok) return { error: "Guide mapping for " + g.key + ": HTTP " + r.status };
  const map = await r.json();
  const versions = Object.keys(map).filter((v) => map[v] && map[v][a.platform]).sort(cmpVer);
  const html = versions.filter((v) => cmpVer(v, "10.17") >= 0);
  const v = a.version || html[html.length - 1];
  if (!v || !versions.includes(v)) return { error: g.title + " has no " + (a.version || "WebHelp HTML") + " edition for the " + a.platform + "; editions: " + versions.join(", ") };
  const target = map[v][a.platform];
  if (cmpVer(v, "10.17") < 0) return { error: "Release " + v + " is not WebHelp HTML; these tools read 10.17 and later. Its guide folder is " + target + " (see hpe.md, AOS-CX software guides, step 4, for the PDF of 10.13 to 10.17)." };
  return { guide: g, platform: a.platform, version: v, versions, target,
    base: ROOT + "AOS-CX/" + v + ".xxxx/HTML/" + encodeURI(target) + "/" };
}
async function loadTopics(base) {
  const ix = base + "oxygen-webhelp/app/search/index/";
  const t = await (await fetch(ix + "htmlFileInfoList.js")).text();
  const list = JSON.parse(t.slice(t.indexOf("["), t.lastIndexOf("]") + 1)).map((s) => {
    const [path, title, summary] = s.split("@@@"); return { path, title: norm(title) === "" ? path : title, summary: summary || "" }; });
  const parent = {};
  const p = await (await fetch(ix + "link-to-parent.js")).text();
  for (const m of p.matchAll(/(\\d+):(-?\\d+)/g)) parent[+m[1]] = +m[2];
  return { list, parent };
}
const unescapeTitle = (s) => String(s || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");
function chapterPath(list, parent, i) {
  const out = []; let c = parent[i];
  while (c !== undefined && c !== -1 && out.length < 12) { out.unshift(unescapeTitle(list[c] && list[c].title)); c = parent[c]; }
  return out;
}
`;

const SEARCH_JS = (args: object) => `(async () => {
${RESOLVER_JS}
const a = ${JSON.stringify(args)};
const g = await resolveGuide(a);
if (g.error) return JSON.stringify(g);
const { list, parent } = await loadTopics(g.base);
const row = (i, extra) => ({ i, path: list[i].path, title: unescapeTitle(list[i].title),
  summary: unescapeTitle(list[i].summary).slice(0, 220), chapter: chapterPath(list, parent, i), ...extra });

if (a.toc) {
  let ids;
  if (!a.chapter) {
    // Top-level chapters in the order of the guide's landing page.
    const idx = await (await fetch(g.base + "index.html")).text();
    const byPath = new Map(list.map((t, i) => [t.path, i]));
    const seen = new Set(); ids = [];
    for (const m of idx.matchAll(/href="([^"#?]+\\.html)"/g)) {
      const i = byPath.get(m[1]); if (i !== undefined && parent[i] === -1 && !seen.has(i)) { seen.add(i); ids.push(i); } }
    for (const [i, p] of Object.entries(parent)) if (p === -1 && !seen.has(+i)) ids.push(+i);
  } else {
    const c = list.findIndex((t) => t.path === a.chapter);
    if (c < 0) return JSON.stringify({ error: "No topic with path " + a.chapter });
    ids = Object.entries(parent).filter(([, p]) => p === c).map(([i]) => +i)
      .sort((x, y) => norm(list[x].title).localeCompare(norm(list[y].title)));
  }
  const kids = (i) => Object.values(parent).filter((p) => p === i).length;
  return JSON.stringify({ meta: g, total: ids.length, results: ids.map((i) => row(i, { children: kids(i) })) });
}

const q = norm(a.query);
const stop = new Set(["a","an","and","the","of","or","to","in","on","for","is","with"]);
const words = q.split(/[\\s,]+/).filter((w) => w && !stop.has(w));
const score = new Map();
const add = (i, s) => score.set(i, (score.get(i) || 0) + s);
list.forEach((t, i) => {
  const title = norm(t.title), bare = title.replace(/\\s*\\([^)]*\\)\\s*$/, ""), sum = norm(t.summary);
  if (title === q || bare === q) add(i, 1000);
  else if (title.startsWith(q)) add(i, 300);
  else if (title.includes(q)) add(i, 200);
  const inTitle = words.filter((w) => title.includes(w)).length;
  add(i, inTitle * 40 + (words.length && inTitle === words.length ? 100 : 0));
  if (q && sum.includes(q)) add(i, 50);
  add(i, words.filter((w) => sum.includes(w)).length * 5);
});
let fullText = "not used";
if (a.full_text !== false && words.length) {
  // Merge the word index files (index-1.js, index-2.js, ...) until one is missing.
  const hits = new Map();
  let files = 0;
  for (let n = 1; n <= 20; n++) {
    const r = await fetch(g.base + "oxygen-webhelp/app/search/index/index-" + n + ".js");
    if (!r.ok) break;
    files++;
    const t = await r.text();
    const ix = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
    for (const w of words) {
      const v = ix[w]; if (!v) continue;
      for (const e of v.split(",")) {
        const [ti, wt] = e.split("*"); const k = +ti;
        const h = hits.get(k) || { words: new Set(), weight: 0 };
        h.words.add(w); h.weight += +wt || 0; hits.set(k, h);
      }
    }
  }
  for (const [i, h] of hits) if (list[i]) add(i, h.words.size * 20 + (h.words.size === words.length ? 60 : 0) + Math.min(h.weight, 100) / 5);
  fullText = files + " index file(s)";
}
const ranked = [...score.entries()].filter(([, s]) => s > 0).sort((x, y) => y[1] - x[1]);
return JSON.stringify({ meta: g, fullText, total: ranked.length,
  results: ranked.slice(0, a.limit).map(([i, s]) => row(i, { score: Math.round(s) })) });
})()`;

const TOPIC_JS = (args: object) => `(async () => {
${RESOLVER_JS}
const a = ${JSON.stringify(args)};
const g = await resolveGuide(a);
if (g.error) return JSON.stringify(g);
const r = await fetch(g.base + a.path);
if (!r.ok) return JSON.stringify({ error: "HTTP " + r.status + " for " + g.base + a.path });
const doc = new DOMParser().parseFromString(await r.text(), "text/html");
const body = doc.querySelector(".wh_topic_content") || doc.querySelector("article") || doc.body;
const crumbs = [...doc.querySelectorAll(".wh_breadcrumb li, .wh_breadcrumb a")].map((e) => e.textContent.trim()).filter(Boolean);
return JSON.stringify({ meta: g, title: (doc.querySelector("title") || {}).textContent || "",
  breadcrumb: [...new Set(crumbs)], html: body ? body.innerHTML : "" });
})()`;

interface GuideMeta {
  guide: { key: string; title: string };
  platform: string;
  version: string;
  versions: string[];
  target: string;
  base: string;
}
interface ErrorResult {
  error: string;
  guides?: Array<{ key: string; title: string }>;
  platforms?: string[];
}

function explainError(e: ErrorResult): string {
  let s = e.error;
  if (e.guides) s += `\n\nGuides (key: title): ${e.guides.map((g) => `${g.key}: ${g.title}`).join("; ")}`;
  if (e.platforms) s += `\n\nPlatforms: ${e.platforms.join(", ")}`;
  return s;
}

const metaLine = (m: GuideMeta) =>
  `${m.guide.title}, AOS-CX ${m.version}.xxxx, ${m.platform} (guide folder ${m.target}; editions ${m.versions.join(", ")})\n` +
  `Guide: ${m.base}index.html`;

const guideArgs = {
  guide: z
    .string()
    .min(2)
    .describe(
      "Guide key or title, e.g. 'cli', 'fundamentals', 'l2bridging', 'security', 'vsx', 'vsf', 'vxlan', " +
        "'qos', 'acls', 'iprouting', 'highavailability'. An unknown value returns the full list.",
    ),
  platform: z
    .string()
    .min(3)
    .describe("Switch series as the portal names it, e.g. '6300', '6400', '8360', '4100i', '9300'"),
  version: z
    .string()
    .regex(/^10\.\d{2}$/, "expected a release such as 10.18")
    .optional()
    .describe("AOS-CX release, e.g. '10.17' (default: newest release with an HTML edition)"),
};

const pathSchema = z
  .string()
  .regex(/^[A-Za-z0-9][\w\-./]*\.html$/, "expected a topic path such as vsx-commands/keepalive-peer.html")
  .refine((p) => !p.includes(".."), "path must not contain ..");

export function registerHpeAoscxTools(server: McpServer): void {
  server.registerTool(
    "hpe_aoscx_guide_search",
    {
      description:
        "Search an AOS-CX software guide (CLI, Fundamentals, L2 Bridging, Security, VSX, ...) for one " +
        "switch series, in the HTML edition on HPE Aruba Networking TechDocs. Newest release by " +
        "default: new releases ship as HTML first, and the HTML is kept more current than the PDFs. " +
        "Ranks topics on the title (with or without its '(ospf)'-style qualifier), the summary and " +
        "the guide's full-text index; returns each topic's path, chapter and summary. Pass a path to " +
        "hpe_aoscx_guide_topic to read it. With toc=true it lists the top-level chapters, or the " +
        "children of `chapter`. Needs a local Chrome.",
      inputSchema: z.object({
        ...guideArgs,
        query: z.string().optional().describe("Command, keyword or phrase, e.g. 'keepalive peer' or 'vsx-sync'"),
        toc: z.boolean().optional().describe("List the table of contents instead of searching"),
        chapter: pathSchema.optional().describe("With toc: list this topic's children (path from a previous result)"),
        full_text: z.boolean().optional().describe("Also use the full-text index (default true; false is faster)"),
        limit: z.number().int().min(1).max(100).optional().describe("Max results (default 15)"),
      }),
    },
    async ({ guide, platform, version, query, toc, chapter, full_text, limit }) => {
      if (!toc && !query?.trim()) return fail("Give a query, or toc=true for the table of contents.");
      try {
        const raw = await runInPage(
          HOST_PAGE,
          SEARCH_JS({ guide, platform, version, query: query ?? "", toc: !!toc, chapter, full_text, limit: limit ?? 15 }),
          GUIDE_TIMEOUT_MS,
        );
        const res = JSON.parse(raw) as ErrorResult & {
          meta: GuideMeta;
          fullText?: string;
          total: number;
          results: Array<{ path: string; title: string; summary: string; chapter: string[]; score?: number; children?: number }>;
        };
        if (res.error) return fail(explainError(res));
        const m = res.meta;
        const rows = res.results.map((r, i) => {
          const where = r.chapter.length ? `   chapter: ${r.chapter.join(" > ")}\n` : "";
          const kids = r.children ? ` | ${r.children} subtopic(s)` : "";
          const sum = !toc && r.summary ? `   ${r.summary}${r.summary.length >= 220 ? "…" : ""}\n` : "";
          return `${i + 1}. ${r.title}${kids}\n${where}   path: ${r.path}\n${sum}`.trimEnd();
        });
        const what = toc
          ? `${res.total} ${chapter ? `subtopic(s) of ${chapter}` : "top-level chapter(s)"}`
          : `${res.results.length} of ${res.total} matching topic(s) for "${query}" (full text: ${res.fullText})`;
        return ok(`${metaLine(m)}\n\n${what}:\n\n${rows.join("\n")}`);
      } catch (err) {
        return fail(`AOS-CX guide search failed: ${errorText(err)}`);
      }
    },
  );

  server.registerTool(
    "hpe_aoscx_guide_topic",
    {
      description:
        "Read one topic of an AOS-CX software guide (HTML edition on HPE Aruba Networking TechDocs) by " +
        "its path from hpe_aoscx_guide_search: command syntax, description, parameters, examples. " +
        "Returns the topic URL to cite. Needs a local Chrome.",
      inputSchema: z.object({
        ...guideArgs,
        path: pathSchema.describe("Topic path, e.g. vsx-commands/keepalive-peer.html"),
        max_chars: z
          .number()
          .int()
          .positive()
          .max(100_000)
          .optional()
          .describe(`Max characters to return (default ${DEFAULT_MAX_CHARS})`),
      }),
    },
    async ({ guide, platform, version, path, max_chars }) => {
      try {
        const raw = await runInPage(HOST_PAGE, TOPIC_JS({ guide, platform, version, path }), GUIDE_TIMEOUT_MS);
        const res = JSON.parse(raw) as ErrorResult & { meta: GuideMeta; title: string; breadcrumb: string[]; html: string };
        if (res.error) return fail(explainError(res));
        // Unicode hyphens (U+2010-2013) in syntax lines break copy-paste; table cells leave
        // whitespace-only lines.
        const text = htmlToText(res.html)
          .replace(/[\u2010-\u2013]/g, "-")
          .replace(/[ \t]+$/gm, "")
          .replace(/\n{3,}/g, "\n\n")
          .trim();
        if (!text) return fail(`Topic ${path} has no content; check the path with hpe_aoscx_guide_search.`);
        const max = max_chars ?? DEFAULT_MAX_CHARS;
        const more = text.length > max ? `\n\n[... truncated at ${max} of ${text.length} characters; raise max_chars ...]` : "";
        const crumbs = res.breadcrumb.length ? `\nChapter: ${res.breadcrumb.join(" > ")}` : "";
        return ok(`${metaLine(res.meta)}\nTopic: ${res.meta.base}${path}${crumbs}\n\n${text.slice(0, max)}${more}`);
      } catch (err) {
        return fail(`AOS-CX guide topic failed: ${errorText(err)}`);
      }
    },
  );
}

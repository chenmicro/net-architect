# doc-fetcher setup

`doc-fetcher` is a pure-retrieval MCP server for IETF RFCs and drafts, web search, and
vendor documents. It runs as a local subprocess that your MCP client launches over
stdio. It isn't installed by cloning the repo alone, because it has its own dependencies.

## Install

You need Node.js 20+ (the MCP SDK v2 minimum) and outbound internet access (see
[Network access](#network-access)).
Node.js 22+ and a local Chrome are optional; see [Optional browser](#optional-browser).

```bash
cd mcp/doc-fetcher
npm install
```

Every clone needs its own `npm install`, because `node_modules/` is gitignored.

## Optional API key

`search_web` needs `BRAVE_API_KEY` from [brave.com/search/api](https://brave.com/search/api/)
(free tier available). Without it, `search_web` refuses every request; the other tools
don't use it. The server reads the key from the repo-root `.env` or the environment.

```bash
export BRAVE_API_KEY="your-key-here"
```

## Optional browser

`fetch_doc` loads each URL in a local headless Chrome, driven over the Chrome DevTools
Protocol, when one is available. A real browser gets through sites that reset or stall
every non-browser connection whatever its headers (www.hpe.com is one), and it reads
JavaScript-rendered pages after they render. Each call starts its own Chrome with a
throwaway profile, so a call takes a few seconds.

The browser is optional. Without it, `fetch_doc` falls back to a plain HTTP GET and adds a
note to its output saying so; this is the expected mode in Docker images without Chrome.

| Variable | Effect |
|---|---|
| `CHROME_PATH` | Path to the Chrome, Chromium or Edge binary. Without it the server looks in the standard install locations, and on Linux for `google-chrome`, `chromium` and similar on `PATH` |
| `DOC_FETCHER_BROWSER=off` | Never start a browser; always use the plain HTTP GET |

The browser also needs Node.js 22+, which has a built-in WebSocket; on older Node the
server uses the plain HTTP GET. The server logs which mode it uses on stderr at startup.

## Verify

The MCP Inspector lets you call the tools without registering anything:

```bash
npx -y @modelcontextprotocol/inspector npx tsx index.ts
```

Try `fetch_rfc` with `number: 2119`. Getting RFC 2119's text back confirms the server
starts and can reach the internet.

## Register

Any MCP client can run this server. The root `.mcp.json` lists it alongside `fetch`
(`mcp-server-fetch`, which needs `uvx`), and clients that read that file can use it
directly.

For other clients, add this to the client's MCP configuration, keeping the keys you have:

```json
{
  "mcpServers": {
    "doc-fetcher": {
      "command": "npx",
      "args": ["tsx", "index.ts"],
      "cwd": "/absolute/path/to/net-architect/mcp/doc-fetcher",
      "env": {
        "BRAVE_API_KEY": "your-key-here"
      }
    }
  }
}
```

For example, in Claude Code, from the repo root:

```bash
claude mcp add doc-fetcher \
  --env BRAVE_API_KEY="$BRAVE_API_KEY" \
  -- npx tsx mcp/doc-fetcher/index.ts
```

## Tools

| Tool | Example arguments | Returns |
|---|---|---|
| `fetch_rfc` | `{ "number": 2119, "max_chars": 300 }` | RFC plaintext, truncated with a note pointing at the full URL |
| `fetch_draft` | `{ "name": "draft-sajassi-drake-l2vpn-evpn-overlay-00" }` | Draft text. Needs the exact revision; call `search_ietf` if you only know the topic |
| `search_ietf` | `{ "query": "evpn overlay", "limit": 3 }` | Matching drafts and RFCs by name, revision, title, and datatracker link |
| `search_web` | `{ "query": "Cisco Nexus 9364C-GX datasheet", "count": 5 }` | Numbered title, URL, and snippet results. Use it to find a URL for `fetch_doc` |
| `fetch_doc` | `{ "url": "https://www.rfc-editor.org/rfc/rfc9000.pdf", "timeout_ms": 60000 }` | Plain text from an HTML, PDF, text or JSON URL, loaded in headless Chrome when available, after a header with the document's own date: for HTML, the page's "Updated" date (or date meta tag) and its PDF links, the one named after the page first; for a PDF, its title, page count and metadata created/modified dates. An unsupported type returns an error naming the type |
| `hpe_search_quickspecs` | `{ "query": "6400 Switch Series" }` | HPE QuickSpecs whose titles match, with document ID, last-updated date and page URL. `include_retired` adds retired ones |
| `hpe_quickspecs` | `{ "id": "a00073540enw", "section": "Technical Specifications" }` | The latest QuickSpecs PDF as text, with the version and date from its footer: one section, or all, paged with `offset` and `max_chars`. `verify_latest` also checks the viewer page's version history (one more request). `save_pdf_to` saves the PDF as `<save_as>-<version date>.pdf` |
| `hpe_eol_notices` | `{ "query": "8320" }` | HPE Networking Support Portal end-of-life notices, newest first, with announcement, end-of-sale and end-of-support dates and the notice ID |
| `hpe_eol_notice` | `{ "id": "Tm90aWZpY2F0aW9uOjE3MzA4NA==" }` | One notice: milestones, SKU table and replacement SKUs |
| `hpe_aoscx_guide_search` | `{ "guide": "cli", "platform": "6300", "query": "keepalive peer" }` | Topics of an AOS-CX software guide (HTML edition, newest release by default) ranked on title, summary and the guide's full-text index, with path and chapter. `toc` lists chapters, or a `chapter`'s subtopics; `version` picks a release (10.17 or later) |
| `cisco_support_series` | `{ "category": "switches", "query": "9350" }` | Cisco support categories (from All Products), or a category's series with their series-page URLs |
| `cisco_datasheets` | `{ "category": "switches", "series": "c9350-series-smart-switches" }` | A series' data sheet(s) as Cisco's own PDF, with page count and metadata dates, trying the PDF path, then the series page, then the category page, so most calls take one or two requests. `match` picks data sheets by title, `check_page_date` also compares the web page's date, `save_pdf_to` saves `<save_as>-<modified date>.pdf` |
| `hpe_aoscx_guide_topic` | `{ "guide": "cli", "platform": "6300", "path": "vsx-commands/keepalive-peer.html" }` | One guide topic as text, with its URL to cite |

The `hpe_*` and `cisco_*` tools need the browser (see [Optional browser](#optional-browser)):
every HPE host they use refuses non-browser clients, and cisco.com answers them with 403.
Each browser load is slow and both sites notice bursts, so the tools make as few requests
as they can: the most specific URL first, a parent page only when that fails. They call the endpoints that HPE's own pages
use, which are undocumented and can change; the manual method is in
[hpe.md](../../skills/vendor-matrix/hpe/hpe.md#sources-and-references). The code is in
`hpe.ts` (QuickSpecs, end-of-life notices), `hpe-aoscx.ts` (AOS-CX guides) and `cisco.ts`
(Cisco data sheets), with their shared helpers in `hpe-common.ts`; the shared Chrome client is `browser.ts`, and text
conversion `doc-text.ts`.

## Network access

There is no offline mode and no cached copy. Every call is a live HTTPS request, and it
fails outright rather than returning stale data if the host is unreachable.

| Host | Used by |
|---|---|
| `www.rfc-editor.org` | `fetch_rfc` |
| `www.ietf.org` | `fetch_draft` |
| `datatracker.ietf.org` | `search_ietf` |
| `api.search.brave.com` | `search_web` |
| The vendor's own domain | `fetch_doc`, so it needs unrestricted HTTPS egress. In browser mode, Chrome also loads the page's scripts, styles and images from their own hosts |
| `www.hpe.com`, `networkingsupport.hpe.com` | `hpe_*` QuickSpecs and end-of-life tools |
| `www.cisco.com` | `cisco_*` data-sheet tools |
| `arubanetworking.hpe.com` | `hpe_aoscx_guide_*` tools |

Huawei product documentation requires a login, so this tool can't retrieve it.

## Troubleshooting

- **`getaddrinfo ENOTFOUND` or DNS errors on `npm install`**: a transient resolver issue,
  so retry. Check connectivity with
  `curl -sS -o /dev/null -w "%{http_code}\n" https://www.rfc-editor.org/`.
- **`fetch_draft` returns HTTP 404**: the revision is wrong, or the draft was superseded
  or expired. Use `search_ietf` to find the current name.
- **`search_web` says `BRAVE_API_KEY` is required**: set the key in the repo-root `.env`
  or the environment and restart the server.
- **`fetch_doc` output ends with "fetched with a plain HTTP GET"**: no browser was used.
  Install Chrome, set `CHROME_PATH`, or check that Node.js is 22+ and
  `DOC_FETCHER_BROWSER` isn't `off`. The startup line on stderr says which mode is active.
- **`fetch_doc` fails with "fetch failed" or a timeout on a site that opens in a
  browser**: the site blocks non-browser clients, which only browser mode gets past.
- **`fetch_doc` times out in browser mode**: the page didn't finish loading within
  `timeout_ms` (default 45000); raise it for slow sites.
- **`fetch_doc` returns a PDF parse error**: the PDF is malformed or image-only;
  `pdf-parse` can't OCR it.
- **`fetch_doc` returns "Unsupported content type"**: it handles HTML, PDF, text and
  JSON. The message names the type it saw, so check the URL.

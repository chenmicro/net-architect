# HPE

Hub for HPE Networking: the HPE Aruba Networking lines and the HPE Juniper Networking
lines that came with Juniper Networks. Series and device detail live in the linked files.

| Domain | Device line | Operating system | Management / fabric |
|---|---|---|---|
| Campus | [CX switches](aruba-campus-switch.md) | AOS-CX | [HPE Aruba Networking Central](aruba-central.md); Central NetConductor builds the campus BGP EVPN-VXLAN fabric [1]. The whole: [campus solution](aruba-campus-solution.md) with [ClearPass](aruba-clearpass.md) and [User Experience Insight](aruba-uxi.md) |
| Campus, older generation | [2930F, 2930M, 5400R zl2](aruba-campus-switch.md) | AOS-S | [HPE Aruba Networking Central](aruba-central.md) [2] |
| Campus WLAN | [Gateways, controllers and access points](aruba-campus-wlan.md) | AOS-10; AOS-8 and AOS-8 Instant | [HPE Aruba Networking Central](aruba-central.md) (AOS-10); Mobility Conductor (AOS-8) |
| Campus | [EX switches](juniper-campus-switch.md) | Junos OS | [HPE Mist](juniper-mist.md) Wired Assurance; the Mist campus fabric workflow builds EVPN-VXLAN [9]. The whole: [campus solution](juniper-campus-solution.md) with [Access Assurance](juniper-access-assurance.md) |
| Campus WLAN | [Mist access points and Mist Edge](juniper-campus-wlan.md) | Mist AP firmware | [HPE Mist](juniper-mist.md) Wi-Fi Assurance (cloud, no controller); Mist Edge for tunnelled WLANs |
| Data center | CX 10000 (not yet covered here) | AOS-CX | HPE Networking Fabric Composer [3] |
| Data center, WAN | QFX switches, PTX and MX routers (not yet covered here) | Junos OS, Junos OS Evolved | See [Junos and Junos OS Evolved](#junos-and-junos-os-evolved) |

Instant On and the Comware switches are separate lines, not covered here.

## Sources and references

How this folder cites HPE Aruba Networking and HPE Juniper Networking documents. The
library-wide rules (numbered citations, verification paths, ordering by trust) are in
[docs/authoring.md](../../../docs/authoring.md#source-annotations); this section adds what
is specific to HPE.

### Reference format

Every entry gives the title as HPE writes it, "HPE" (or "HPE Aruba Networking" for
TechDocs) as publisher, the URL, the date accessed, and a verification path naming the
section or table that holds the fact.

- **QuickSpecs**: `"<Title> QuickSpecs," HPE, <id>, V<n>, <Mon. D, YYYY>. [Online].
  Available: https://www.hpe.com/us/en/collaterals/collateral.<id>.html (accessed
  <YYYY-MM-DD>). Verification: <QuickSpecs section and table>.` The version and its date
  are the ones the PDF footer prints ("V34 - 19-October-2026"; `hpe_quickspecs` reports
  them) or the viewer's version list shows. A PDF link, when given, is
  `https://www.hpe.com/psnow/downloadDoc/<id>.pdf?id=<id>.pdf&isFutureVersion=true&contentDisposition=attachment`,
  without `ver=`, so it always serves the newest version.
- **Data sheets with a document number** (`a00…enw`): `"<Title>," data sheet, HPE, <id>.
  [Online]. Available: https://www.hpe.com/psnow/doc/<id> (accessed <YYYY-MM-DD>).
  Verification: <section>.` Add the version and date as for QuickSpecs when the viewer
  lists versions.
- **Digital data sheets** (`PSN…WWEN`): as above, with the PSN number and no revision
  date. HPE builds the PDF when it is requested, so the date it prints and its metadata
  dates are the download date; the access date dates the copy.
- **AOS-CX software guides**: `"AOS-CX <release> <Guide>," HPE Aruba Networking.
  [Online]. Available: <topic URL> (accessed <YYYY-MM-DD>). Verification: <topic path>.`
  The release folder (`10.19.xxxx`) is the version; see
  [AOS-CX software guides](#aos-cx-software-guides).
- **End-of-life notices**: the notice subject, its announcement date, and its detail page
  on the HPE Networking Support Portal [6]; the verification path names the SKU or
  replacement table.
- **Juniper sources**: hardware guides by series and chapter [11]; the Hardware
  Compatibility Tool by series and model column [10]; Feature Explorer by release and
  platform queried [14]; the end-of-life page by product line and bulletin row [12].

### Trust order

- **QuickSpecs over data sheets.** A series' QuickSpecs lists every orderable model and
  the technical specifications; its data sheet is a marketing summary. Cite a data sheet
  only where no QuickSpecs exists, or for what only it states.
- **A per-platform feature list is not a denial.** Feature Explorer omits some
  long-standing features on some platforms; see [Juniper sources](#juniper-sources).

### Finding documents

Both lines are documented on HPE sites, except Juniper's end-of-life lists, which stay on
support.juniper.net.

| Need | HPE Aruba Networking | HPE Juniper Networking |
|---|---|---|
| Series list | Hardware documentation portal, per category [5] | HPE product page per line, for example "HPE Networking EX Switches" [9] |
| End of sale | HPE Networking Support Portal, Notifications, Product End of Life [6]; each notice has its own detail page with the SKU and replacement tables | Juniper "Hardware Dates & Milestones" page per product line [12]; the HPE notices [6] carry none |
| Hardware specifications | QuickSpecs, one per series, in the HPE Resource Library [7]. Cite these, not data sheets | Hardware guide per series on networkingdocs.hpe.com [11]; Pathfinder Hardware Compatibility Tool per model [10]; QuickSpecs where a series has them (the EX5200) [7] |
| Data sheets | `https://www.hpe.com/psnow/doc/<id>`, where the ID is an `a00…enw` document number or a `PSN…WWEN` digital data sheet number. Marketing summary only; use when no QuickSpecs exists | Same psnow pattern [13] |
| Software guides | AOS-CX help portal on HPE Aruba Networking TechDocs [8]; read the HTML edition, see [AOS-CX software guides](#aos-cx-software-guides) | Per-platform feature support in Feature Explorer [14]; licence tiers in the licensing guide [15] |
| Validated designs | VSG site [4] | [JVDs](#juniper-validated-designs-jvds) |

Most of these sites refuse non-browser clients or render their lists with JavaScript:
fetch them with `doc-fetcher` `fetch_doc`, which loads the page in headless Chrome. The
Juniper hardware guides on networkingdocs.hpe.com are the exception; see
[Juniper sources](#juniper-sources).

`doc-fetcher` has tools for the three most used sources: `hpe_search_quickspecs` and
`hpe_quickspecs` for QuickSpecs, `hpe_eol_notices` and `hpe_eol_notice` for end-of-life
notices, `hpe_aoscx_guide_search` and `hpe_aoscx_guide_topic` for AOS-CX software guides.
They implement the methods below; use a method by hand when a tool fails, because the
endpoints are HPE's own, undocumented ones and can change.

#### QuickSpecs

QuickSpecs are HPE's product specification documents [7]. A series' QuickSpecs lists
every orderable model (sections "BTO Models" and "Rack Level Integration CTO Models"),
the power supplies with their PoE budgets, transceivers, modules, software and technical
specifications, and a revision history; the data sheet has only a summary. Models a data
sheet omits can appear only in the QuickSpecs (the CX 6300L, for example).

1. **Find the document ID.** HPE's site search does not find QuickSpecs reliably. Query the
   Resource Library API instead, as a page in `fetch_doc`:
   `https://www.hpe.com/us/en/resource-library/_jcr_content/polaris-body-zone/medialibrary.model.json?restype=quickspecs&topic=all-topic&product=all-product&status=active&search=<terms>&offset=0&limit=50&sort=date`.
   It returns JSON: each item has a `title`, a `lastUpdated` date and a `cta.link` that
   ends in the ID (`a00…enw`, `a50…enw` or an older `c0…` number). Search on the series
   number with "Switch Series" ("6400 Switch Series"); "CX 6400" alone can miss. Set
   `status=` empty to include retired QuickSpecs.
2. **Read the document** at `https://www.hpe.com/us/en/collaterals/collateral.<id>.html`.
   The page is long: `fetch_doc` stops at 100,000 characters, which can cut off the
   power-supply and technical-specification sections, so save the full rendered text
   or the PDF when those are needed.
   - **PDF**: `https://www.hpe.com/psnow/downloadDoc/<id>.pdf?id=<id>.pdf&isFutureVersion=true&contentDisposition=attachment`.
     The ID in `id=` must end in `.pdf`; without it the response body is empty. Without
     `ver=` HPE serves the newest version; add `ver=<n>` for an earlier one. The PDF
     footer prints the version and its date ("c05052929 - 15576 - Worldwide - V34 -
     19-October-2026"). The viewer page, `https://www.hpe.com/psnow/doc/<id>`, lists every
     version with its date in its version selector. The page's "Download" link,
     `https://www.hpe.com/psnow/doc/<id>.pdf`, opens a viewer, not the file.
3. **Cite** the collateral URL with the version and date from the PDF footer or the
   viewer's version list, as in [Reference format](#reference-format), and name the
   QuickSpecs section in the verification path.

A data sheet's PDF is at
`https://www.hpe.com/psnow/downloadDoc/<a00…enw>.pdf?id=<a00…enw>.pdf&isFutureVersion=true`
for document numbers, and at
`https://www.hpe.com/psnow/generateDDS/<PSN…WWEN>.pdf?oid=<number>&cc=WW&lc=EN` for `PSN`
numbers (the digits between `PSN` and the country code). HPE builds a `PSN` data sheet
when it is requested: it has no version history, and the date it prints ("December, 2026")
and its PDF metadata dates are the download date, not a revision date.

#### AOS-CX software guides

HPE publishes each AOS-CX guide (CLI, Fundamentals, L2 Bridging, Security, VSX and others)
per platform group and per release, through the AOS-CX help portal [8]. Read the HTML
edition, not the PDF:

- A new release ships as HTML only: 10.18 has no PDFs.
- Within a release, the HTML at `<release>.xxxx/HTML/` follows the maintenance releases,
  while the PDF stays at its first publication. The 10.17 CLI guide for the 6300 and 6400
  has topics in HTML that its PDF ("Version 1, Published: November 2025") lacks, such
  as `transport-vrf`.
- Each topic has its own URL, which a citation can point to.

1. **Find the guide folder.** The portal reads
   `https://arubanetworking.hpe.com/techdocs/ArubaDocPortal/content/new-portal/json/aoscx/<guide>.json`,
   which maps release, then switch series, to a folder name (`cli` → `10.19` → `6300` →
   `CLI_6300-6400`). The guide keys are in
   `https://arubanetworking.hpe.com/techdocs/aruba-web-portal-ux/models/aoscx/product.json`.
   Both refuse non-browser clients: load them in `fetch_doc`.
2. **Open the guide** at
   `https://arubanetworking.hpe.com/techdocs/AOS-CX/<release>.xxxx/HTML/<folder>/index.html`
   for 10.17 and later. Its search data, under `oxygen-webhelp/app/search/index/`, lists
   every topic (`htmlFileInfoList.js`: path, title, summary), each topic's parent
   (`link-to-parent.js`) and a full-text word index (`index-1.js` and up).
3. **Titles carry a qualifier** the PDF does not: "authentication (ospf)" in HTML is
   "authentication" under the OSPF chapter in the PDF. Search with and without it.
4. **PDF**, when the whole file is needed: `https://arubanetworking.hpe.com/techdocs/AOS-CX/<release>/PDF/<name>.pdf`
   for 10.13 to 10.17. The PDF name often differs from the folder name: lower case,
   spaces as `_`, and platform lists rewritten (`ACLs_4100_6000_6100` is
   `acls_4100i-6000-6100.pdf`; `Fundamentals_8100-83xx-93xx-10000` is
   `fundamentals_8100-83xx-93xx-100xx.pdf`). Some guides have no PDF (9300 CLI, 8325 and
   9300 Security), and some PDFs in the 10.17 folder are 10.16 inside (ACLs): check the
   title page.
5. **Cite** the topic URL, with the release folder (`10.19.xxxx`) as the version.

#### Juniper sources

1. **Redirects**: `www.juniper.net/documentation/...` redirects to the same path on
   `networkingdocs.hpe.com`, and `www.juniper.net/us/en/products/...` to
   `www.hpe.com/us/en/...` [9], [11]. `mcp-server-fetch` is refused by juniper.net's
   robots.txt; `networkingdocs.hpe.com` downloads with `curl`.
2. **End-of-life list** [12]: `https://support.juniper.net/support/eol/product/<line>_series/`
   (for example `ex_series`) is rendered by JavaScript; read it with `doc-fetcher`
   `fetch_doc`. It has one row per Technical Support Bulletin (TSB) with its SKUs, then EOL
   Announced, Last Order, End of Hardware Failure Analysis, End of Engineering, Last
   Software Version and End of Support. A series is off sale when the Last Order date has
   passed for every chassis SKU. The TSB articles themselves need a support login.
3. **Hardware guides** [11]: `https://networkingdocs.hpe.com/documentation/us/en/hardware/<series>/<series>.pdf`,
   series in lower case with its suffix (`ex4100-f`, `ex4100-h`); topic pages are HTML
   under `.../hardware/<series>/topics/...`. The EX9200 has no PDF at that path. Convert
   with `pdftotext -raw` for per-model lists.
4. **Data sheets** [13]: find the document ID with `doc-fetcher` `search_web`
   (`site:hpe.com/psnow <series> data sheet`; the English ID ends in `enw`), then download
   the PDF as for HPE Aruba Networking data sheets (above), through headless Chrome.
   QuickSpecs, where a series has them, are found with `hpe_search_quickspecs`.
5. **Hardware Compatibility Tool** [10]: `https://apps.juniper.net/hct/product/<SERIES>/hwspecs`
   is rendered by JavaScript, with one column per model (ports, PoE, power). Some series
   show "Hardware Specifications not available" (EX4650, EX9200, EX4100-H on the access
   date).
6. **Feature Explorer** [14]: the page is a JavaScript app, but its data endpoints answer
   plain `curl` POSTs with a JSON body and `Content-Type: application/json`:
   - `https://apps.juniper.net/feature-explorer/software-release` with
     `{"software":"Junos OS"}` lists the releases (26.2R1-S1 the newest on the access
     date).
   - `.../getFeaturesForProductOnAReleaseAndSoftware.html` with
     `{"software":"Junos OS","release":"26.2R1-S1","platform":"EX4400"}` returns the feature
     tree for one platform (about 1.7 MB); leaves carry `featureKey`, `featureName` and
     `introRelease`. Platform names are those in the Switching list of
     `.../select-platform.html?typ=1&category=Switching` (`data-platform`), for example
     "EX4400 Multigigabit" and "EX4650-48Y"; the EX4600 is not listed.
   - `.../compareProducts` takes a list of `{productKey, software, platform}`, but timed
     out (HTTP 504) for 25 platforms; call the single-platform endpoint per platform
     instead and compare the `featureKey` sets.
   Feature Explorer leaves out some long-standing features on some platforms (it lists
   RIP and J-Web for the EX4100 but not the EX4400), so a feature missing from one
   platform's list is not proof the platform lacks it. It carries no licence tier; the
   Flex licence tables are in the licensing guide [15].

## HPE Aruba Networking

The campus solution (business model, components and how the products work together) is in
[aruba-campus-solution.md](aruba-campus-solution.md), with one file per software product:
[aruba-central.md](aruba-central.md) (management in the cloud or on premises, fabric automation,
subscriptions), [aruba-clearpass.md](aruba-clearpass.md) (NAC) and [aruba-uxi.md](aruba-uxi.md)
(experience monitoring).

Campus switches run AOS-CX, with AOS-S on the older generation; see
[aruba-campus-switch.md](aruba-campus-switch.md). The gateways, controllers and access points
(software trains, Instant, Wi-Fi 7 and Wi-Fi 6 APs by group and rate class) are in
[aruba-campus-wlan.md](aruba-campus-wlan.md).

### Validated Solution Guides (VSGs)

HPE's validated designs, with design and deploy guides for campus, data center, and
SD-WAN and branch [4]. Use them as Cisco CVDs are used: to check a
design and a platform choice against what HPE validated. The NetConductor Architecture
Guide [1] gives the fabric personas each CX series supports, which
[aruba-campus-switch.md](aruba-campus-switch.md) uses for its fabric role column.

## HPE Juniper Networking

The Juniper Networks lines, now sold as HPE Juniper Networking [9]. The campus solution (business
model, components, feature names, LAN and fabric, WLAN, NAC, security, IoT discovery and threat
detection with SRX and ATP Cloud, joining sites, application experience, O&M, site models, scale and
limits) is in
[juniper-campus-solution.md](juniper-campus-solution.md), with one file per cloud product:
[juniper-mist.md](juniper-mist.md) (management, regions, what works without the cloud, subscriptions
and licence tiers, fabric workflow, location services, switch policy, onboarding, monitoring, the
Marvis assistant and what it may change by itself) and
[juniper-access-assurance.md](juniper-access-assurance.md) (NAC: policy, login methods, compliance,
onboarding). The EX switches are in
[juniper-campus-switch.md](juniper-campus-switch.md). The Mist access points and Mist Edge
appliances (cloud management without a controller, Wi-Fi 7 and Wi-Fi 6 APs by group and rate class)
are in [juniper-campus-wlan.md](juniper-campus-wlan.md).

### Junos and Junos OS Evolved

- **Junos** is Juniper's long-standing, FreeBSD-derived NOS with a consistent
  CLI and configuration model (structured, transactional config with commit/
  rollback) across routing and switching platforms — the commit-confirm/
  rollback model is a genuine operational strength worth calling out in change-
  management-sensitive designs, since a bad config auto-reverts if not
  confirmed within a timer.
- **Junos Evolved** is the Linux-based, containerized re-platforming of Junos
  used on newer high-end platforms (e.g. PTX, some QFX) — same config model and
  CLI experience as classic Junos, but with a Linux-native underlying OS
  enabling better container/microservices packaging of routing protocol
  daemons and third-party app hosting. Check per-platform whether it's classic
  Junos or Junos Evolved, since supported features and third-party app hosting
  capability differ. No EX switch on sale runs Junos OS Evolved: the Pathfinder
  hardware specifications give "Junos OS" for them [10], and the EX hardware
  guides do not mention Junos OS Evolved [11].
- One consistent config/CLI model across the whole portfolio (contrast with
  Cisco's IOS-XE/NX-OS split) is Juniper's traditional differentiator — relevant
  when a design spans multiple Juniper platform families and operational
  consistency across them is a stated goal.

### Mist AI

- Juniper's AI-driven operations layer (from the Mist Systems acquisition),
  originally wireless-focused and now extended across wired/campus and
  increasingly DC — cloud-managed, with a strong emphasis on proactive
  anomaly detection and automated root-cause analysis rather than
  dashboard-and-alert-only monitoring.
- **Marvis** is Mist's virtual network assistant — a conversational/AI
  interface over the collected telemetry, aimed at reducing time-to-root-cause
  for common issues (client connectivity failures, RF problems, DHCP/AAA
  failures) by correlating telemetry automatically rather than requiring an
  engineer to manually cross-reference logs across systems.
- Wireless assurance (SLE — Service Level Expectations — metrics: time-to-
  connect, throughput, roaming, coverage) is Mist's most mature area given its
  origin as a wireless company — a strong fit when a campus wireless design
  explicitly prioritizes measurable, AI-driven assurance over traditional
  WLC dashboards (see [juniper-campus-wlan.md](juniper-campus-wlan.md)).

### MX vs. PTX

- **MX series**: Juniper's services/edge routing platform — broad feature
  depth for L3VPN/L2VPN, subscriber management, and WAN-edge functions;
  the default choice for a service-provider-edge or enterprise WAN-edge role — see
  [techniques/mpls.md](../../techniques/mpls.md).
- **PTX series**: Juniper's core/DC-oriented high-density routing platform —
  optimized for raw throughput and port density (core transit, DC
  interconnect, high-radix DC fabric spine) over the deep services feature set
  MX carries; typically Junos Evolved-based on current generations.
- Choosing between them is a role question, not a raw-performance one: MX
  where rich edge services (VPN termination, subscriber policy) are required,
  PTX where the role is high-throughput transit/core/DCI without that services
  depth — using PTX in an edge-services role (or MX where pure high-radix
  core throughput is the ask) is usually a sign of a role mismatch worth
  flagging.

### Juniper Validated Designs (JVDs)

- Juniper's equivalent of a tested reference architecture per use case (DC
  fabric, campus, WAN edge) — same role as Cisco's CVDs: use for
  compatibility/scale sanity-checking, not as a substitute for sizing against
  the actual deployment's numbers.
- JVDs for DC fabric lean heavily on EVPN-VXLAN with Juniper's own
  automation/orchestration layer (historically Apstra, now integrated into
  Juniper's broader AI-Native Networking Platform) — worth checking whether a
  given JVD assumes Apstra-based intent-driven fabric management or a
  manually-configured EVPN-VXLAN build, since the operational model differs
  substantially.

## References

[1] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-02). Verification: "General Terms", entry "HPE Aruba Central" (NetConductor, BGP EVPN VXLAN fabric).

[2] "HPE Aruba Networking 2930M Switch Series Data sheet," HPE, PSN1009875107WWEN. [Online]. Available: https://www.hpe.com/psnow/doc/PSN1009875107WWEN (accessed 2026-12-02). Verification: overview ("cloud-based HPE Aruba Networking Central").

[3] "HPE Networking CX10000 Switch Series," data sheet, HPE, a00119682enw. [Online]. Available: https://www.hpe.com/psnow/doc/a00119682enw (accessed 2026-12-02). Verification: overview, HPE Networking Fabric Composer.

[4] "Validated Solution Guides," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/nc-arch-050-Single-Fabric-Designs/ (accessed 2026-12-02). Verification: the left navigation of any VSG page ("Campus Design", "Campus Deploy", "Data Center Design", "Data Center Deploy", "SD-WAN & Branch Design").

[5] "HPE Aruba Networking Hardware," HPE Aruba Networking documentation portal. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaDocPortal/content/new-portal/hardware.html?category=switches (accessed 2026-12-02). Verification: "Select a hardware category", then "Select a platform".

[6] "Notifications: Product End of Life," HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notifications;notificationSortBy=announcementDate;notificationCategory=Product%20End%20of%20Life (accessed 2026-12-02). Verification: filter Product by "Switches".

[7] "HPE QuickSpecs," HPE. [Online]. Available: https://quickspecs.hpe.com/overview.html (accessed 2026-12-02). Verification: "Search active QuickSpecs" opens the Resource Library filtered to QuickSpecs (https://www.hpe.com/us/en/resource-library.html/restype/quickspecs/status/active/sort/date); the FAQ covers retired QuickSpecs and the version history.

[8] "HPE Networking CX Switch Operating System," AOS-CX help portal, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaDocPortal/content/new-portal/aoscx.html (accessed 2026-12-23). Verification: "Select Product Context" (Switch Series, AOS-CX Release 10.10 to 10.19.xxxx), then "Pick the guide or resource".

[9] "HPE Networking EX Switches," HPE. [Online]. Available: https://www.hpe.com/us/en/juniper-ex-series-switches.html (accessed 2026-12-03). Verification: "Explore the HPE Networking EX Switches" carousel, one card per series with its data sheet link; "Simplify campus fabrics" (campus fabric workflow, EVPN/VXLAN); www.juniper.net/us/en/products/switches/ex-series.html redirects here.

[10] "EX4400 Hardware Specifications," Pathfinder Hardware Compatibility Tool, HPE Juniper Networking. [Online]. Available: https://apps.juniper.net/hct/product/EX4400/hwspecs (accessed 2026-12-03). Verification: page needs JavaScript; Overview, row "OS Supported"; the same path with another series name serves the others.

[11] "EX4400 Switch Hardware Guide," HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/hardware/ex4400/ex4400.pdf (accessed 2026-12-03). Verification: www.juniper.net/documentation/us/en/hardware/ex4400/ex4400.pdf redirects here; the same path pattern serves the other EX series.

[12] "EX Series Hardware Dates & Milestones," Juniper Networks. [Online]. Available: https://support.juniper.net/support/eol/product/ex_series/ (accessed 2026-12-03). Verification: page needs JavaScript; "Last updated: 13 Nov 2026"; TSB table, Last Order column.

[13] "HPE Networking EX4400 Switch Series," data sheet, HPE, a00150783enw. [Online]. Available: https://www.hpe.com/psnow/doc/a00150783enw (accessed 2026-12-03). Verification: PDF download through a browser; the same psnow pattern serves the other EX data sheets.

[14] "Feature Explorer," Pathfinder, HPE Juniper Networking. [Online]. Available: https://apps.juniper.net/feature-explorer/ (accessed 2026-12-03). Verification: "Explore By Product", Switching, a platform and a Junos OS release; the data endpoints in "Juniper sources" item 6 return the same feature tree.

[15] "Software Licenses for HPE Networking EX Switches," Licensing User Guide, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/license/juniper-licensing-user-guide/topics/concept/licenses-for-ex.html (accessed 2026-12-03). Verification: Tables 1 to 8 (Flex SKUs, EX hardware classes, Flex features, MACsec and FBT SKUs, pre-Flex EX4650 and EX92XX).

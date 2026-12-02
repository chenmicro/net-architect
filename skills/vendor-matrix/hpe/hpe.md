# HPE

Hub for HPE Aruba Networking switching. Series and device detail live in the linked
files.

| Domain | Device line | Operating system | Management / fabric |
|---|---|---|---|
| Campus | [CX switches](campus-switch.md) | AOS-CX | HPE Aruba Networking Central; Central NetConductor builds the campus BGP EVPN-VXLAN fabric [1] |
| Campus, older generation | [2930F, 2930M, 5400R zl2](campus-switch.md) | AOS-S | HPE Aruba Networking Central [2] |
| Data center | CX 10000 (not yet covered here) | AOS-CX | HPE Networking Fabric Composer [3] |

Instant On, the Comware switches and Juniper-origin products are separate lines; Juniper
is in [juniper.md](../juniper.md).

## Validated Solution Guides (VSGs)

HPE's validated designs, with design and deploy guides for campus, data center, and
SD-WAN and branch [4]. Use them as Cisco CVDs are used: to check a
design and a platform choice against what HPE validated. The NetConductor Architecture
Guide [1] gives the fabric personas each CX series supports, which
[campus-switch.md](campus-switch.md) uses for its fabric role column.

## Documentation sources

| Need | Source |
|---|---|
| Series list per category | HPE Aruba Networking hardware documentation portal [5] |
| End of sale | HPE Networking Support Portal, Notifications, Product End of Life [6]; each notice has its own detail page with the SKU and replacement tables |
| Hardware specifications | QuickSpecs, one per series, in the HPE Resource Library [7]. Cite these, not data sheets |
| Data sheets | `https://www.hpe.com/psnow/doc/<id>`, where the ID is an `a00…enw` document number or a `PSN…WWEN` digital data sheet number. Marketing summary only; use when no QuickSpecs exists |
| Validated designs | VSG site [4] |

These sites refuse non-browser clients or render their lists with JavaScript: fetch them
with `doc-fetcher` `fetch_doc`, which loads the page in headless Chrome.

`doc-fetcher` has tools for the two most used sources: `hpe_search_quickspecs` and
`hpe_quickspecs` for QuickSpecs, `hpe_eol_notices` and `hpe_eol_notice` for end-of-life
notices. They implement the method below; use the method by hand when a tool fails,
because the endpoints are HPE's own, undocumented ones and can change.

### QuickSpecs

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
   - **PDF**: `https://www.hpe.com/psnow/downloadDoc/x.pdf?id=<id>.pdf&isFutureVersion=true&contentDisposition=attachment`.
     The ID in `id=` must end in `.pdf`; without it the response body is empty. Add
     `ver=<n>` for an earlier version. The page's "Download" link,
     `https://www.hpe.com/psnow/doc/<id>.pdf`, opens a viewer, not the file.
3. **Cite** the collateral URL with the "Updated" date from the search result or the page's
   version selector, and name the QuickSpecs section in the verification path.

A data sheet's PDF is at
`https://www.hpe.com/psnow/downloadDoc/x.pdf?id=<a00…enw>` for document numbers, and at
`https://www.hpe.com/psnow/generateDDS/x.pdf?oid=<number>&cc=WW&lc=EN` for `PSN` numbers
(the digits between `PSN` and the country code).

## References

[1] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-02). Verification: "General Terms", entry "HPE Aruba Central" (NetConductor, BGP EVPN VXLAN fabric).

[2] "HPE Aruba Networking 2930M Switch Series Data sheet," HPE, PSN1009875107WWEN. [Online]. Available: https://www.hpe.com/psnow/doc/PSN1009875107WWEN (accessed 2026-12-02). Verification: overview ("cloud-based HPE Aruba Networking Central").

[3] "HPE Networking CX10000 Switch Series," data sheet, HPE, a00119682enw. [Online]. Available: https://www.hpe.com/psnow/doc/a00119682enw (accessed 2026-12-02). Verification: overview, HPE Networking Fabric Composer.

[4] "Validated Solution Guides," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/nc-arch-050-Single-Fabric-Designs/ (accessed 2026-12-02). Verification: the left navigation of any VSG page ("Campus Design", "Campus Deploy", "Data Center Design", "Data Center Deploy", "SD-WAN & Branch Design").

[5] "HPE Aruba Networking Hardware," HPE Aruba Networking documentation portal. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaDocPortal/content/new-portal/hardware.html?category=switches (accessed 2026-12-02). Verification: "Select a hardware category", then "Select a platform".

[6] "Notifications: Product End of Life," HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notifications;notificationSortBy=announcementDate;notificationCategory=Product%20End%20of%20Life (accessed 2026-12-02). Verification: filter Product by "Switches".

[7] "HPE QuickSpecs," HPE. [Online]. Available: https://quickspecs.hpe.com/overview.html (accessed 2026-12-02). Verification: "Search active QuickSpecs" opens the Resource Library filtered to QuickSpecs (https://www.hpe.com/us/en/resource-library.html/restype/quickspecs/status/active/sort/date); the FAQ covers retired QuickSpecs and the version history.

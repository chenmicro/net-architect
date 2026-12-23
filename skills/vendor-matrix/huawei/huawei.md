# Huawei

Hub for Huawei's product lines. Each line belongs to one network domain; solution
and device detail live in the linked files.

| Domain | Device line | Current software | Legacy (do not reference) | Solution / controller |
|---|---|---|---|---|
| Data center fabric | [CloudEngine (CE series)](cloudengine.md) | V300 (V300R026C00 for the CE9800/8800/6800 and CE16800 families) | V200 | [CloudFabric](cloudfabric.md) with iMaster NCE-Fabric |
| Campus | [CloudEngine S series](campus-switch.md) | V600 (V600R026C00) | V200 | [CloudCampus](campus-solution.md) with [iMaster NCE-Campus](nce-campus.md), [iMaster NCE-CampusInsight](campusinsight.md) and the [HiSec Endpoint](hisec-endpoint.md) agent |
| Campus WLAN | [AirEngine controllers and access points](campus-wlan.md) | V600 (V600R026C00) for Wi-Fi 7; V200 (V200R026C00) for Wi-Fi 6 | — | AirEngine controllers, native AC on S switches, or [iMaster NCE-Campus](nce-campus.md) |
| WAN | NetEngine (NE series) | — | — | iMaster NCE-IP |
| Security | [HiSecEngine USG6000F / USG6000G firewalls](hisecengine-usg.md) | V600 (V600R026C00) | — | [Xinghe AI Network Security](xinghe-security.md) (solution V100R026C00) |
| Enterprise wireless | eLTE base stations (BBU3910 / BBU5900) | Core: UEN 25.1.0; eCore (eLTE 6.0) | — | [eLTE Industry Solution 6.0](enterprise-wireless.md) with eCore / UEN, eAPP, eOMC |
| Anti-DDoS | [HiSecEngine AntiDDoS1900](antiddos.md) | V600 (V600R026C00) | — | SecoManager V500R026C00; [Xinghe AI Network Security](xinghe-security.md) |
| Storage network | CloudEngine SAN models (box: CE6885-SAN, CE8855H-SAN, CE8865-SAN; chassis: CE16800-X) | Solution V100R026C00 (Stellar AI Fabric, Intelligent Lossless Scenario) | V100R025C10 (titled Xinghe Intelligent Fabric) | [NoF+](nof-plus.md) with OceanStor Dorado |

Version rule: see [SKILL.md](../../../SKILL.md#3-vendors). CloudEngine version
sources are in [cloudengine.md](cloudengine.md#version-line-v300).

Campus and data center product lines run different OS trains — do not conflate
them. V600 on campus S-series is not the same CLI or feature set as V300 on
CloudEngine.

## Sources and references

How this folder, and every other file that cites Huawei, cites Huawei documents. The
library-wide rules (numbered citations, verification paths, ordering by trust) are in
[docs/authoring.md](../../../docs/authoring.md#source-annotations); this section adds what
is specific to Huawei.

Huawei's documentation sits on support.huawei.com behind a login, so a URL cannot verify
it. A Huawei document is identified by its document ID instead: the one exception to the
URL requirement in [docs/authoring.md](../../../docs/authoring.md#source-annotations).

### Identifiers

- **`EDOC…`**: after-sales documentation (support portal, product and solution
  documentation). One EDOC ID names one deliverable, which can be a HedEx library, a PDF,
  CHM, DOCX or XLSX file, or a package of such files.
- **`itemId`**: pre-sales material (solution design guides, technical presentations), a
  32-character hex string.
- **Never invent an identifier.** If an ID, a library or an origin is missing, ask the
  user for it rather than searching for one; do not fall back to a local mirror's folder
  name or write "supplied by the user".

### Reference format

Every entry records the title, the identifier and the kind of file it names, the version,
issue and date the file states, the section path, and the date last confirmed:

- **Only what the file states.** Not every file has a version or an issue (a CHM has
  neither); leave such a field out, with no placeholder such as "no issue number".
- **One paragraph per entry**, with no sub-list: join the parts with "; ".
- **Dates**: document and confirmation dates as "Mon. D, YYYY"; access dates of public web
  pages as YYYY-MM-DD.
- **Section paths** follow "Verify in:" (public web pages: "Verification:"). Parts confirmed
  on different dates each end with their own "Confirmed <date>.": "Confirmed Nov. 4, 2026.
  For inter-DC Layer 2: … Confirmed Nov. 12, 2026."
- **Notes on the document** ("supersedes …", "Chinese only") go inside the identifier's
  parentheses, after the ID.

The forms, by kind of source:

- **HedEx library**: `"<Title>," Huawei, <version>, <Issue nn | Library Version nn>, <Mon.
  D, YYYY> (HedEx library <EDOC…>[; <note>]). Verify in: <table-of-contents path>; <path>.
  Confirmed <Mon. D, YYYY>.` Write "Issue" or "Library Version" as the library's cover
  does.
- **File with an EDOC ID**: `"<Title>," Huawei[, <version>][, Issue <nn>][, <Mon. D, YYYY>]
  (<PDF | CHM | DOCX | XLSX> file <EDOC…>[, <note>]). Verify in: <section path>. Confirmed
  <Mon. D, YYYY>.` Bracketed parts appear only when the file states them.
- **File inside a package**: as above, naming the package: "(XLSX file in the V100R026C00
  Digital Map Best Practices package, EDOC1100614770)".
- **Pre-sales material**: as for a file, with `itemId <hex>` in place of the EDOC ID and a
  slide number in the section path.
- **Public product pages** (e.huawei.com): `"<Title>," Huawei Enterprise. [Online].
  Available: <URL> (accessed <YYYY-MM-DD>). Verification: <section or table>.` Pages that
  share one layout can share an entry, with the URL pattern and one example.
- **Data sheets** (e-file.huawei.com): `"<Title>," Huawei. [Online]. Available: <PDF URL>
  (accessed <YYYY-MM-DD>). Verification: <section or table>.` The URL carries the data
  sheet's asset ID (`…/Material/<asset id>/…`).
- **Other public Huawei pages** (IP Encyclopedia, hiascend.com, version mapping): the
  library-wide web form, as for any vendor page.

### Trust order

**After-sales outranks pre-sales** whenever both cover the same claim, as
[ordering sources by trust](../../../docs/authoring.md#ordering-sources-by-trust) requires:

- Read after-sales first. Inside after-sales, **solution documentation outranks product
  documentation**: the solution guide states what the solution deploys and supports, and
  the product documentation for the version and model supplies the published behaviour
  behind it. Where the two differ, follow the solution document, and keep the product
  document's wording only when it adds a constraint the solution text omits.
- Pre-sales material is written ahead of the product and often not revisited when the
  product changes, so cite it only for what it alone can state: solution version history,
  compatibility matrices, positioning and cost comparisons, reference customers, and
  design-level recommendations the product documentation does not carry.
- Never repeat a pre-sales figure that an after-sales document contradicts or narrows.
  Replace it from the after-sales source, or record both and mark which is which; in a
  file that mixes the tiers, mark the tier per claim.
- **Model lists**: state a document's supported-model list as written, without hedging.

### Finding documents

- **Product documentation**: read the section in a local copy of the HedEx library; that
  read is the verification. Do not fetch or search the web for Huawei product
  documentation.
- **Converting a library**: a library ships as one `.hdx` file. Convert it with
  [huawei-hdx-converter.py](https://gist.github.com/chenmicro/3f1008e180af05f7ee45fa739cfa133f)
  (`python3 huawei-hdx-converter.py library.hdx`), which writes a `library_web/` folder:
  topics under `content/`, the table of contents in `toc.js`.
- **Data sheets**: an e.huawei.com product page's source holds
  `documents/products/enterprise-network/<asset id>`; that document page's source holds
  `Material/<asset id>/<M2T…|M3T…>/<file>.pdf` (any `M<digit>T` prefix), served from
  `https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/…`. Both download
  without a browser.

## VRP (Versatile Routing Platform)

- Huawei's unified network OS across its routing and switching portfolio —
  broadly analogous in role to Cisco IOS or Juniper Junos: one config
  model/CLI family spanning CloudEngine and NetEngine product lines, which
  simplifies operational training across a mixed Huawei fleet compared to
  vendors that split OS trains by product line.
- VRP's command syntax and structured config model will be unfamiliar to
  Cisco/Juniper-trained operators even though the underlying concepts
  (interfaces, VRFs, routing protocols, ACLs) map directly — factor in
  operator retraining time when a design proposes introducing Huawei gear into
  a previously Cisco/Juniper/Arista-only environment, it's a real but often
  underestimated cost.

## CloudEngine vs. NetEngine

- **CloudEngine (CE series)**: Huawei's data-center switching line. See
  [cloudengine.md](cloudengine.md).
- **NetEngine (NE series)**: Huawei's routing line — WAN edge, service-provider
  core, MPLS/SR — the default choice for
  [techniques/mpls.md](../../techniques/mpls.md) and
  [segment-routing.md](../../techniques/segment-routing.md). Don't conflate the two
  lines by name alone; "NetEngine" routers and "CloudEngine" switches serve
  distinct roles even though both run VRP.

## iMaster NCE

- Huawei's SDN controller / network-cloud-automation platform — spans
  intent-based fabric provisioning, telemetry, and closed-loop automation,
  broadly playing the same role Cisco ACI/APIC or Juniper Apstra play for
  their respective DC fabrics, with additional variants/modules extending into
  campus ([NCE-Campus](nce-campus.md)) and WAN (NCE-IP) domains. The data center variant,
  NCE-Fabric, is covered in [cloudfabric.md](cloudfabric.md). Digital Map data sources are
  covered in [digital-map.md](digital-map.md), its third-party device drivers in
  [digital-map-driver.md](digital-map-driver.md), and Runbook workflow orchestration in
  [digital-map-runbook.md](digital-map-runbook.md).
- FabricInsight, the NCE analyzer for the data center (for the campus it is
  [CampusInsight](campusinsight.md)), is a separate product with its own documentation and
  its own release line. It owns the O&M claims in [nof-plus.md](nof-plus.md): read it for
  what the analyzer reports, and the switch documentation for what the switch measures and
  exports.
- Procurement note relevant to design conversations rather than technical
  ones: Huawei networking equipment is subject to restrictions or outright
  bans in a number of jurisdictions and for certain customer sectors
  (government, critical infrastructure, telecom in several countries) —
  worth flagging early in a vendor-selection conversation rather than
  discovering it after a design is otherwise finalized.

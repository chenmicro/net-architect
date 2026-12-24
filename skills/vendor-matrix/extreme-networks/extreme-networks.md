# Extreme Networks

Hub for Extreme Networks. Series detail lives in the linked files.

| Domain | Device line | Operating system |
|---|---|---|
| Campus | [Universal switches](campus-switch.md) (4120 to 7830) | Switch Engine or Fabric Engine, per series |
| Campus, older generation | [X435, X440-G2, X465, VSP 4900](campus-switch.md) | ExtremeXOS; VOSS on the VSP 4900 |
| Industrial | [ISW](campus-switch.md) | ISW software |
| Data center | [SLX 9540, SLX 9640, 8000 series](campus-switch.md) | SLX-OS or Extreme ONE OS, per series |
| Campus solution | [Extreme campus](extreme-campus-solution.md): designs, business model, components, feature names | — |
| Management | [Extreme Platform ONE](extreme-platform-one.md) (cloud), [Site Engine](site-engine.md) (on-premises) | — |
| NAC | [Platform ONE Security and ExtremeControl](extreme-nac.md) | — |
| Campus WLAN | [Access points and controllers](campus-wlan.md) (universal APs, AP360i/e; IQ Controller on UCP or virtual) | IQ Engine (ExtremeCloud IQ, Platform ONE) or ExtremeCloud IQ Controller, per AP |

## Sources and references

How this folder cites Extreme Networks documents. The library-wide rules (numbered
citations, verification paths, ordering by trust) are in
[docs/authoring.md](../../../docs/authoring.md#source-annotations); this section adds what
is specific to Extreme.

### Reference format

Every entry gives the title as Extreme writes it, "Extreme Networks" as publisher, the
URL, the date accessed, and a verification path naming the section or table that holds the
fact.

- **Data sheets**: `"<Title>," data sheet, Extreme Networks, PDF dated <Month D, YYYY>.
  [Online]. Available: <product page URL> ("View Data Sheet": <PDF URL>) (accessed
  <YYYY-MM-DD>). Verification: <section or table>.` A data sheet prints no date or version,
  so the date is the PDF's own (`pdfinfo` CreationDate). Give the product page as well as
  the PDF: the page is where a reader finds the current data sheet.
- **Guides and release notes** (documentation.extremenetworks.com): the guide title with
  its software version, the topic page URL, and the chapter or topic in the verification
  path.
- **End-of-sale notices**: the notice PDF and its "Affected Products and Key Milestones"
  table, found through the End of Sale and End of Service Life list [21].
- **Product and listing pages**: the page title and URL; where the page is drawn by
  JavaScript, the verification path says how it was read (the site map, a browser).

### Finding documents

| Need | Source |
|---|---|
| Series list | Product pages on extremenetworks.com, found through the site map [22] |
| End of sale | End of Sale and End of Service Life list [21]; one PDF notice per announcement |
| Hardware specifications | The per-series data sheet, from the "View Data Sheet" link on each product page. Extreme has no separate specification document like HPE QuickSpecs; installation guides add power and environmental detail |
| Software guides and release notes | documentation.extremenetworks.com, HTML first; the index is the Product Documentation page [23] |

No login is needed for any of them.

1. **End-of-sale list** [21]: static HTML of about 0.5 MB, readable with `curl` or
   `mcp-server-fetch` (page through it with `start_index`). Each table row has four cells:
   date (with a hidden `yyyymmdd` span that sorts correctly), product line, product, and
   the notice link. Some links are written `href= "` with a space, so match `href=\s*"`
   when parsing. The notice PDFs are on `extr-p-001.sitecorecontenthub.cloud` and
   download without a browser; the dates and replacements are in the table "Affected
   Products and Key Milestones" (EOS, EOSM, EOSL, Replacement).
2. **Series list** [22]: the product catalogue (`/products#f-productcategorytitle=Switches`)
   is rendered by a search widget, and its results do not appear even in `fetch_doc`. Read
   `https://www.extremenetworks.com/sitemap.xml` and keep the `/products/switches/` and
   `/products/routers/` paths; the second path segment is Extreme's product family
   (universal-switches, extremexos-switches, vsp-and-voss-switches, industrial-switches,
   slx-switches, trusted-delivery-switches). The site map also keeps pages of series that
   are off sale, so check each against the end-of-sale list.
3. **Data sheets**: each product page is static HTML with a "View Data Sheet" anchor whose
   `href` is the PDF on `extr-p-001.sitecorecontenthub.cloud`. Convert it with `pdftotext
   -layout` for tables, and with `pdftotext -raw` for the per-model interface lists: the
   two-column layout puts each model name in the middle of its port list, so `-layout`
   mixes neighbouring models, while `-raw` keeps each model followed by its own ports. Data sheets made in 2026 come out with spaces around hyphens in model numbers
   ("5520 - 48T"), so normalise those before searching. A data sheet has no printed date or
   version; cite the PDF file date (`pdfinfo` CreationDate).
4. **Documentation** [23]: the index page is static HTML; each series or software page
   behind it is rendered by JavaScript, so read it with `doc-fetcher` `fetch_doc`. Guides
   and release notes live on `documentation.extremenetworks.com` as HTML topic pages under
   `/<Guide Name>/...`, with the PDF at `/<Guide Name>/downloads/<file>.pdf`. To find a
   topic, use `search_web` with `site:documentation.extremenetworks.com <terms>`.

## Product portfolio & platform strategy

- Extreme Networks positions as an end-to-end enterprise networking vendor
  spanning wired access, wireless, data center, SD-WAN, and cloud management
  under a single vendor umbrella — with the stated differentiator of having
  no third-party bolt-on acquisitions in the management plane; everything
  integrates into ExtremeCloud IQ or Extreme Platform ONE [1].
- **Extreme Platform ONE** is a unified networking, security, and AI platform
  that incorporates conversational, multimodal, and agentic AI for
  operations, positioned as a single-pane-of-glass replacement for fragmented
  tooling [2].
- The portfolio is organized into: Universal Wired (campus switching),
  Data Center (SLX/8000 series), Wireless (ExtremeWireless APs),
  SD-WAN (Extreme Platform ONE SD-WAN), NAC (Extreme Platform ONE Security and
  ExtremeControl), and management (Extreme Platform ONE / Site Engine) [1][3].

## Operating systems

- **Switch Engine** (formerly EXOS/ExtremeXOS): the default OS for Universal
  Hardware campus switches. CLI and web-managed, covers L2/L3 campus and
  access switching, with features like stacking, PoE, and multi-gigabit [4][5].
- **Fabric Engine** (formerly VOSS — Virtual Operating System Software, from
  the Avaya/Nortel networking acquisition): the SPBm-based fabric OS. Packages
  IEEE 802.1aq Shortest Path Bridging — MAC-in-MAC — with automated service
  provisioning, L2/L3 VPNs, and sub-second convergence. Since switching to
  Fabric Engine is selectable at boot on Universal Hardware, a single hardware
  SKU can serve as either a traditional campus switch (Switch Engine) or a
  fabric node (Fabric Engine) [4][5][6].
- **SLX-OS**: the data center switch/router OS for the SLX series. Covers IP
  fabric, VXLAN, and carrier-grade routing features [7][8].
- **ExtremeXOS** stays the name of the release train for the non-Universal X-series
  (X435, X440-G2, X465): Extreme's documentation index lists ExtremeXOS and Switch
  Engine as separate entries [23].
- **Extreme ONE OS** (Extreme OS ONE): a microservices-based network OS that "powers
  Extreme 8000 series devices". Release 22.2.3.0 supports the 8520, 8720, 8730 and 8820,
  and documents migration from SLX-OS and back [24].

## Universal Hardware

- Universal Hardware switches can run either Switch Engine (default) or
  Fabric Engine, selected during initial boot. This lets customers change
  the OS personality of a deployed switch without replacing hardware —
  an architectural departure from vendors that ship separate hardware
  SKUs per OS platform [4][5].
- The Universal Wired portfolio spans:
  - **4000 Series**: entry/campus access — L2 switching, 90W PoE
    (802.3bt), multi-gigabit access, Extreme Fabric, stacking, and
    ExtremeCloud Universal ZTNA policy services [9].
  - **5000 Series**: campus aggregation/distribution, supports Fabric
    Engine QSFP28 uplinks as Ethernet ports when in non-Fabric mode or
    without a VIM module (as of VOSS 8.4.2) [10].
  - **7000 Series** (e.g., 7720): campus core/aggregation, Universal
    Hardware — high-density multi-gigabit with SFP28/QSFP28 options.
    Example: 48 × 1/10/25GbE SFP28 + 8 × 40/100GbE QSFP28 [11][12].
- The Universal series on sale, with the operating systems each one supports, are listed
  in [campus-switch.md](campus-switch.md).

## Data center (SLX & 8000 series)

- The SLX and 8000 series cover leaf, spine, super-spine, and border
  routing for enterprise data centers and service-provider edge/mobile
  backhaul, including US federal certified use cases [7].
- Key platforms:
  - **SLX 9030**: leaf switch — 48-port 10GbE (SFP+ or 10GBASE-T),
    6 × 40/100GbE QSFP28 uplinks, ~880 Gbps nonblocking switching
    capacity [8][13].
  - **SLX 9640**: border router / DCI — 24 × 10GE/1GE + 4 × 100GE/40GE,
    with ports-on-demand licensing [14][15].
  - **SLX 9540**: spine/super-spine (higher-radix, SLX-OS) [16].
  - **SLX 9140**: compact 1U leaf [17].
  - **SLX 9850**: modular chassis spine/super-spine [14].
- Of these, the SLX 9030, SLX 9140 and SLX 9850 are off sale [21]. The series on sale
  (SLX 9540, SLX 9640, 8000 series) are listed in [campus-switch.md](campus-switch.md).
- SLX-OS supports integrated Extreme Fabric Automation for provisioning,
  validation, troubleshooting, and remediation, plus on-box application
  hosting for third-party or Extreme-supplied apps [7].

## Extreme Fabric (SPBm / IEEE 802.1aq)

The campus design with this fabric (roles, gateways, segmentation, links between sites, scale) is in
[extreme-campus-solution.md](extreme-campus-solution.md#lan); how the protocol works, and which other
vendors use it, is in [spb.md](../../techniques/spb.md).

- Extreme Fabric is built on **Shortest Path Bridging — MAC-in-MAC**
  (SPBm, IEEE 802.1aq), not EVPN-VXLAN. This is Extreme's core
  architectural differentiator from the Cisco/Arista/Juniper EVPN-VXLAN
  mainstream [6][18].
- SPBm provides:
  - **Single control plane** — IS-IS (not BGP) learns the topology and
    computes shortest-path trees. No MP-BGP, no route reflectors, no
    multicast-RP infrastructure required for L2 extension.
  - **Automated service provisioning** — an L2 or L3 VPN (I-SID in
    SPBm terminology) is created by assigning a service identifier at
    the edge; the fabric automatically establishes the tree.
  - **Sub-second convergence** — IS-IS link-state convergence is
    faster than BGP-based recovery in typical EVPN fabrics [6][18].
  - **End-to-end fabric** across campus, data center, and branch —
    Extreme claims this is the industry's only fabric that spans all
    three domains, including wired, wireless, and third-party devices,
    with integrated microsegmentation [3][6].
- **Licensing model**: Extreme positions Fabric as "free with purchase"
  — no separate fabric license required [3]. Layer 3 virtual networks across the
  fabric still need the Premier licence; see
  [extreme-campus-solution.md](extreme-campus-solution.md#business-model).
- **Caveats and tradeoffs**:
  - SPBm is a smaller ecosystem than EVPN-VXLAN — fewer engineers are
    trained on it, and interoperability with multi-vendor EVPN-VXLAN
    fabrics is effectively nonexistent (SPBm does not natively
    interoperate with EVPN). This makes Extreme Fabric a strong fit
    for single-vendor end-to-end designs but a poor fit for
    multi-vendor data-center fabrics.
  - In the data center, Extreme also supports standard IP fabric /
    VXLAN on SLX-OS, so customers are not locked into SPBm for DC
    leaf-spine if they prefer EVPN-VXLAN [7].

## Cloud management

- **Extreme Platform ONE Networking**: the current cloud management for wired
  and wireless; see [extreme-platform-one.md](extreme-platform-one.md).
- **ExtremeCloud IQ** (formerly Aerohive HiveManager): the earlier cloud
  management, on the same cloud, for customers with Pilot subscriptions [1].
- **ExtremeCloud IQ Site Engine**: on-premises management for Extreme and
  third-party devices, with or without a connection to the cloud [19]; see
  [site-engine.md](site-engine.md).
- **SD-WAN**: application-aware routing over hybrid WAN [6]. The
  ExtremeCloud SD-WAN subscriptions are being replaced by SD-WAN subscriptions
  for Platform ONE [25].
- **Universal ZTNA**: application access for remote users, part of
  Extreme Platform ONE Security in its Secure Plus subscription [26].

## NAC

- **Extreme Platform ONE Security** (cloud) and **ExtremeControl** (on-premises,
  managed from Site Engine) share one subscription [26]; see
  [extreme-nac.md](extreme-nac.md).

## Wireless

- **ExtremeWireless**: Wi-Fi 6E/7 access points managed through
  Platform ONE, ExtremeCloud IQ or the IQ Controller. Extreme was named a Leader in the IDC
  MarketScape:
  Worldwide Enterprise Wireless LAN 2025 Vendor Assessment [20]. The access points
  and controllers on sale, their software trains and their uplink and PoE are in
  [campus-wlan.md](campus-wlan.md).

## Design judgment — when to reach for Extreme

- **Strong fit**: single-vendor campus-to-branch designs where
  operational simplicity (single management plane, single fabric
  technology, universal hardware sparing) is the top priority, and
  the organization is comfortable committing to the SPBm ecosystem.
  Greenfield campus/branch builds with limited existing EVPN-VXLAN
  investment or training. Organizations with small IT teams that
  value automated fabric provisioning over protocol-level
  customization.
- **Weak fit**: multi-vendor data-center fabrics (SPBm doesn't
  interoperate with EVPN). Organizations with deep in-house BGP/EVPN
  expertise that want full control-plane visibility and tuning.
  Large-scale service-provider MPLS/SR networks where Juniper/Cisco/
  Nokia have deeper routing features and proven scale.
- **Comparison to incumbents in this matrix**:
  - vs. Cisco Catalyst: Extreme's Universal Hardware + single
    fabric OS story is simpler than Cisco's IOS-XE / NX-OS / ACI
    split, but Cisco has broader portfolio depth and larger
    certified engineer base.
  - vs. Arista: Arista wins on DC programmability (EOS/SysDB) and
    merchant-silicon pacing; Extreme wins on end-to-end fabric
    simplicity and campus-native portfolio (Arista's campus play is
    newer).
  - vs. Juniper: Juniper's Mist AI is more mature for wireless/AIOps;
    Extreme Fabric (SPBm) is simpler to deploy and operate than
    Juniper's EVPN-VXLAN campus fabric for small/medium campus use
    cases.

## References

[1] Extreme Networks, "Products," https://www.extremenetworks.com/products (accessed 2026-07-28).
[2] Extreme Networks, "About Extreme Networks — Why Extreme Networks," https://www.extremenetworks.com/about-extreme-networks/why-extreme-networks (accessed 2026-07-28).
[3] Extreme Networks, "Networking Solutions: Discover Cloud Services," https://www.extremenetworks.com/ (accessed 2026-07-28).
[4] Extreme Networks, "Switch Engine Release Notes — Changing the Network Operating System," https://documentation.extremenetworks.com/release_notes/switchengine/32.5/GUID-EEE4A4A1-99DC-4691-B6B5-F88A6FA8042F.shtml (accessed 2026-07-28).
[5] Extreme Networks, "ExtremeXOS and Switch Engine Release Notes," v31.6, https://documentation.extremenetworks.com/release_notes/ExtremeXOS_SwitchEngine/31.6/GUID-B9E1FB64-8351-44DA-A8E0-45A7AF5608F0.shtml (accessed 2026-07-28).
[6] Extreme Networks, "Network Fabric — Simplify Network Operations," https://www.extremenetworks.com/solutions/network-fabric (accessed 2026-07-28).
[7] Extreme Networks, "Extreme Networks SLX and 8000 Series Switching and Routing Portfolio," https://www.extremenetworks.com/resources/at-a-glance/slx-agile-data-center-portfolio (accessed 2026-07-28).
[8] Extreme Networks, "ExtremeSwitching SLX 9030 Hardware Installation Guide," https://documentation.extremenetworks.com/slxos/HW/SLX-9030/slxx-9030-installguide.pdf (accessed 2026-07-28).
[9] Extreme Networks, "4000 Series Universal Switches," https://www.extremenetworks.com/resources/at-a-glance/4000-series-universal-switches (accessed 2026-07-28).
[10] Extreme Networks Community, "5000 Series Uplink Ports to 7520 — Module Interoperability," https://community.extremenetworks.com/t5/extremeswitching-vsp-fabric/5000-series-uplink-ports-to-7520-module-interoperability/m-p/113768 (accessed 2026-07-28).
[11] Extreme Networks, "New Hardware Supported in Switch Engine 32.4," https://documentation.extremenetworks.com/release_notes/switchengine/32.4/GUID-4A9D0687-8D81-4DE5-AAA2-2770C935799D.shtml (accessed 2026-07-28).
[12] Extreme Networks, "7720," https://www.extremenetworks.com/products/switches/universal-switches/7720 (accessed 2026-07-28).
[13] Extreme Networks, "ExtremeSwitching SLX 9030 Technical Specifications," https://documentation.extremenetworks.com/slxos/HW/18xx/slxx-9030-technicalspecification.pdf (accessed 2026-07-28).
[14] Extreme Networks, "SLX-OS 18r.2.00a for SLX 9850, SLX 9640, and SLX 9540 — Release Notes," https://documentation.extremenetworks.com/Release_Notes/slxos/18r.2.00a/SLX-OS_18r.2.00a_ReleaseNotes.pdf (accessed 2026-07-28).
[15] Extreme Networks, "SLX 9640," https://www.extremenetworks.com/product/slx-9640/ (accessed 2026-07-28).
[16] Extreme Networks, "SLX 9540," https://www.extremenetworks.com/product/slx-9540/ (accessed 2026-07-28).
[17] Extreme Networks, "ExtremeSwitching SLX 9140 Technical Specifications," https://documentation.extremenetworks.com/slxos/HW/53-1005014-02_9140SLX-techspec_Jul2017.pdf (accessed 2026-07-28).
[18] Extreme Networks, "Data Center Networking Solutions," https://www.extremenetworks.com/solutions/data-center (accessed 2026-07-28).
[19] Extreme Networks, "ExtremeCloud IQ Site Engine," https://www.extremenetworks.com/products/network-management/extremecloud-iq-site-engine/extremecloud-iq---site-engine (accessed 2026-07-28).
[20] Extreme Networks, "Extreme Networks is a Leader in the IDC MarketScape: Worldwide Enterprise Wireless LAN 2025 Vendor Assessment," https://www.extremenetworks.com/resources/report/idc-marketscape-worldwide-enterprise-wireless-lan-2025-vendor-assessment (referenced on https://www.extremenetworks.com/products, accessed 2026-07-28).
[21] "End of Sale and End of Service Life," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/support/end-of-sale-and-end-of-support-products (accessed 2026-12-03). Verification: the table of notices; SLX 9030 (Jan. 12, 2021), SLX 9140 (Mar. 4, 2022) and SLX 9850 (July 29, 2022) notices.

[22] "Sitemap," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/sitemap.xml (accessed 2026-12-03). Verification: `<loc>` entries under /products/switches/ and /products/routers/.

[23] "Product Documentation," Extreme Networks support documentation. [Online]. Available: https://supportdocs.extremenetworks.com/support/documentation/ (accessed 2026-12-03). Verification: "Routing & Switching" list, separate "ExtremeXOS" and "Switch Engine" entries.

[24] "Extreme OS ONE Switching and Routing v22.2.3.0 Release Notes," 9041130-00 Rev AA, Extreme Networks, Aug. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_OS_ONE_Switching_and_Routing_22_2_3_0_Release_Notes.pdf (accessed 2026-12-03). Verification: "Introduction to Extreme OS ONE"; "Hardware Support"; "SLX-OS to OS ONE Migration" and "OS ONE to SLX-OS Migration".

[25] "End-of-Sale Notification for ExtremeCloud SDWAN subscriptions and associated appliances,"
    Extreme Networks, May 12, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/e17b6c7d5d6d4a5db5f4f8c029e0bc2d?v=98601bea
    (accessed 2026-12-24). Verification: "Summary"; "Affected Products and Key Milestones".

[26] "End-of-Sale Announcement: ExtremeControl NAC Subscriptions and ExtremeCloud UZTNA
    Subscriptions," Extreme Networks, Oct. 7, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/61223d44a2b74ea099066558174a2498?v=f2026b19
    (accessed 2026-12-24). Verification: first page (one entitlement for on-premises, cloud and
    hybrid; cloud PKI in both tiers); "Affected Subscription Part Numbers"; "Replacement
    Subscription Part Numbers".

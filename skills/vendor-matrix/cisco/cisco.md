# Cisco

## Sources and references

How this folder cites Cisco documents. The library-wide rules (numbered citations,
verification paths, ordering by trust) are in
[docs/authoring.md](../../../docs/authoring.md#source-annotations); this section adds what
is specific to Cisco.

### Reference format

Every entry gives the title as Cisco writes it, "Cisco" as publisher, the URL, the date
accessed, and a verification path naming the table or section that holds the fact.

- **Data sheets**: `"<Title>," Cisco, updated <Mon. D, YYYY>. [Online]. Available: <data-sheet
  page URL> (accessed <YYYY-MM-DD>). Verification: <table or section names>.` Cite the HTML
  data-sheet page, not its PDF. The date is the page's "Updated" (or "Last updated") line;
  where the page shows none, its date meta tag. `doc-fetcher` `fetch_doc` reports either.
  Cisco's PDF of the same data sheet is the copy for tenders: its metadata modified date
  usually matches the page date. When the page is newer than the PDF, check the cited
  values in the PDF too, and say so in the verification path if they differ.
- **Configuration guides and release notes**: `"<Title>," Cisco. [Online]. Available: <URL>
  (accessed <YYYY-MM-DD>). Verification: <chapter, section or table>.` The release goes in
  the title as Cisco writes it ("Cisco IOS XE 26.2.x").
- **End-of-sale notices**: the notice title, its URL, and the milestone table (End-of-Sale
  Date, Last Date of Support) in the verification path.
- **Support pages** (series lists, Support and Downloads): the page title and URL; the
  verification path names the list or icon read.
- **Cisco Feature Navigator**: platform, release and feature set as queried, with the API
  method below as the verification path.
- **Meraki documentation** (documentation.meraki.com): `"<Title>," Cisco Meraki Documentation,
  updated <Mon. D, YYYY>. [Online]. Available: <URL> (accessed <YYYY-MM-DD>). Verification:
  <section or table>.` The pages carry no version, so the date matters: take it from the page's
  `dateModified` metadata.

### Finding documents

- **Data sheets**: `doc-fetcher` `cisco_datasheets` takes the category and series slugs of
  the support URL (`…/support/<category>/<series>/series.html`, for example `switches` and
  `c9350-series-smart-switches`) and returns Cisco's own PDF with its page count and
  metadata dates. It tries the PDF path first, then the series page's "Data Sheets"
  section, then the category page, so most calls take one or two requests;
  `cisco_support_series` lists categories and series. By hand: Support > All Products >
  category > series; the series page links the current data sheet. A data-sheet page
  usually links its PDF at the same path with `.pdf`, or under `/c/dam/`; newer
  `/site/us/en/` pages often link none, and the series page has it.
- **HTML pages**: www.cisco.com HTML pages return 403 to plain HTTP
  clients; read them with a fetch tool that renders or proxies the page, in slices by
  character offset. PDFs under `/c/dam/` download directly.
- **Cisco Feature Navigator** (per-platform feature lists for IOS XE switches): the web app at
  https://cfnng.cisco.com/ calls a JSON API at `https://cfnngws.cisco.com/api/v1/` that
  needs no login. POST `platform` with `{"mdf_product_type": "Switches"}` for platform IDs,
  `release` with `{"platform_id": N, "mdf_product_type": "Switches", "release_id": null,
  "feature_set_id": null}` for releases, and `by_product_result` with the same body (a
  `release_id`, or null for all releases) for the features. Per-release results are
  cumulative. Catalyst 1200/1300 are not covered, and CAT9300LM returned no features
  (Dec. 2026).

- **Meraki documentation**: plain HTTP clients can read the pages. The site map
  (https://documentation.meraki.com/sitemap.xml) lists every page, and robots.txt asks for 5
  seconds between requests. It closes the "Save as PDF" links to automated tools, so read the HTML.
  The family data sheets list models that are off sale; the end-of-life page decides.

## Campus: Catalyst or Meraki

Cisco sells two campus solutions. They share the access points and most Catalyst switches, but a
switch or access point has one manager at a time, and the two fabrics do not mix.

| | Catalyst: [catalyst-campus-solution.md](catalyst-campus-solution.md) | Meraki: [meraki-campus-solution.md](meraki-campus-solution.md) |
|---|---|---|
| Managed by | Catalyst Center, on premises | Meraki dashboard, in Cisco's cloud only |
| Fabric | SD-Access: LISP and VXLAN | Cloud fabric: BGP EVPN and VXLAN |
| Fabric size | See [Fabric scale](catalyst-campus-solution.md#fabric-scale) | 32 leaf switches, 1,000 access points ([Fabric scale](meraki-campus-solution.md#fabric-scale)) |
| Joining sites with group tags | SD-Access transit | One fabric over the sites, or a WAN that carries the tag; no transit ([Transits](meraki-campus-solution.md#transits)) |
| Group policy | SGT, written in Catalyst Center | SGT (*Adaptive Policy*), written in the dashboard; at most 60 groups |
| NAC | ISE | Access Manager, a cloud service, or ISE |
| Wireless data path | Fabric, or a Catalyst 9800 controller | Bridged at the access point, or a Campus Gateway |
| Access points in one roaming area | See [Access controllers](campus-wlan.md#access-controllers) | About 300 bridged; 12,000 with a Campus Gateway ([Control model](meraki-campus-solution.md#control-model)) |
| Multicast to tunnelled Wi-Fi clients | Yes, through the controller | No, except mDNS |
| MACsec between switches | Yes ([Link encryption](catalyst-campus-solution.md#link-encryption)) | Not under cloud configuration, which the fabric needs ([Link encryption](meraki-campus-solution.md#link-encryption)) |
| Protection against foreign IPv6 routers and DHCPv6 servers | Yes | Not on Catalyst switches under cloud configuration ([First-hop security](meraki-campus-solution.md#first-hop-security)) |
| Quarantine of a connected client | By ISE | By ISE; Access Manager acts at the next login only |
| Voice priority on switches | Priority queue, set by the application policy ([Application policy](catalyst-center.md#application-policy)) | Off until a rule is added; weighted queues; none on port channels of the C9350 and C9550 ([Application experience](meraki-campus-solution.md#application-experience)) |
| Software upgrades | When the customer starts them | Cisco sets a date; the customer can move it by a month at a time |
| Repairs without a person | None by the AI Assistant | Four kinds of port and VLAN faults, if permitted; release state open ([AI assistant](meraki-dashboard.md#ai-assistant)) |
| Tier for the fabric | Advantage | Advantage |
| Fits | Large fabrics; sites that cannot use a cloud; posture checks and other ISE functions | Many sites with few network staff; campuses without a fabric, or with one of moderate size |

**A customer with both** can watch them on one page, *Global Overview* in the Meraki dashboard; each
side is still configured in its own manager
([Several Catalyst Centers](catalyst-center.md#several-catalyst-centers)).

**Rule of thumb:** if the devices may not be managed from a cloud, the answer is Catalyst. If they
may, choose by the size of the fabric and by what the NAC must do; the limits are in
[Business model](meraki-campus-solution.md#business-model) and
[access-manager.md](access-manager.md#scale).

## CVDs (Cisco Validated Designs)

- CVDs are Cisco's published, tested reference architectures for a given use case
  (campus, DC fabric, SD-WAN, etc.) — treat them as a strong starting point and a
  way to sanity-check a design against what Cisco has actually tested at scale,
  not as a substitute for sizing to the customer's real numbers.
- They're most useful for validating component compatibility (which platform/OS
  version combinations are tested together) and for borrowing scale/timer
  guidance (e.g. max APs per WLC, max leafs per spine pair) rather than for
  novel or edge-case designs, which often fall outside what a CVD covers.
- SD-Access is the campus fabric of the Catalyst solution: routed access with a LISP and VXLAN
  overlay and SGT segmentation, managed by Catalyst Center. Its CVD is the design guide. The
  solution's business model, components and fabric are in
  [catalyst-campus-solution.md](catalyst-campus-solution.md), with one file per product sold on its
  own: [catalyst-center.md](catalyst-center.md),
  [ise.md](ise.md), [spaces.md](spaces.md), [thousandeyes.md](thousandeyes.md),
  [secure-client.md](secure-client.md) and
  [secure-network-analytics.md](secure-network-analytics.md). See
  [scenarios/network-design.md](../../scenarios/network-design.md#solution-selection).
- The cloud-managed campus has its own files: [meraki-campus-solution.md](meraki-campus-solution.md),
  [meraki-dashboard.md](meraki-dashboard.md), [access-manager.md](access-manager.md),
  [meraki-campus-switch.md](meraki-campus-switch.md) and
  [meraki-campus-wlan.md](meraki-campus-wlan.md).

## Silicon One

- Cisco's custom, merchant-silicon-competing ASIC family, used across both
  service-provider routing (8000 series) and, increasingly, DC switching — a
  departure from Cisco's historical practice of separate custom ASICs per product
  line (e.g. UADP for Catalyst, Cloud Scale for Nexus).
- The pitch is a unified silicon/software base spanning routing and switching, so
  features and forwarding behavior converge across what used to be very different
  platforms — worth checking current-generation Nexus/Catalyst hardware for
  whether it's Silicon One-based or legacy ASIC, since it affects feature parity
  and buffer/telemetry capabilities relevant to AI fabric and DC design.

## Catalyst vs. Nexus

- **Catalyst** is the campus/enterprise-access product line — IOS-XE based,
  optimized for port density, PoE, wireless integration (Catalyst 9800 controllers, embedded wireless),
  and NAC/802.1X feature depth. Default choice for
  [scenarios/network-design.md](../../scenarios/network-design.md#architecture),
  [campus-wlan.md](campus-wlan.md), [nac.md](../../techniques/nac.md), and
  [poe.md](../../techniques/poe.md). Series on sale and their generations (chassis,
  enterprise fixed, industrial), and the Catalyst 9300 application recognition and QoS, are in
  [campus-switch.md](campus-switch.md); wireless
  controllers and access points (Catalyst 9800 and CW9800, Cisco Wireless and Catalyst 9100
  APs by group and rate class), with the 9800 application recognition and wireless QoS, are in
  [campus-wlan.md](campus-wlan.md).
- **Nexus** is the data-center switching line — NX-OS based, optimized for
  low-latency, high-radix spine-leaf fabrics, VXLAN/EVPN, and DC-specific
  telemetry (e.g. buffer/queue visibility for AI fabric tuning). Default choice for
  [techniques/spine-leaf-clos.md](../../techniques/spine-leaf-clos.md),
  [vxlan.md](../../techniques/vxlan.md), [evpn.md](../../techniques/evpn.md), and
  [roce.md](../../techniques/roce.md). Nexus Dynamic Load Balancing for AI fabrics is
  compared with other vendors' methods in
  [multipath-load-balancing.md](../../techniques/multipath-load-balancing.md).
- Using Catalyst gear in a DC fabric role (or vice versa) is usually a sign the
  design inherited the wrong product line rather than a deliberate choice — flag
  it if seen, since feature sets (EVPN maturity, buffer architecture, PoE) diverge
  meaningfully between the lines.

## IOS-XE vs. NX-OS

- **IOS-XE**: the modern, Linux-based successor to classic IOS, used across
  Catalyst (campus) and ISR/ASR (routing/WAN edge) — one control-plane OS across
  a broad hardware range, with model-driven telemetry (YANG/NETCONF/gNMI)
  layered on top of traditional CLI.
- **NX-OS**: Nexus's OS, purpose-built for DC switching workloads — has native
  strengths in VXLAN/EVPN configuration model, VDC/multi-tenancy at the OS level,
  and DC-specific automation hooks (NX-API). Not the same OS lineage as IOS-XE,
  so config syntax and automation tooling don't transfer directly between them —
  plan operational training/tooling per platform, not as one Cisco skillset.

## AgenticOps (AI-driven network operations)

Cisco's agent-first IT operating model — Cloud Control, AI Canvas, the Deep
Network Model, MCP/A2A integration surfaces, and the governance model around
autonomous action. It gets its own file because it spans campus, branch, data
center, service provider, security, and observability rather than belonging to
one OS or product line: **[agenticops.md](agenticops.md)**. Relevant when a
design touches AI-driven assurance, agent access to the management plane, or
where "who can change the network" is being redefined to include non-human
actors.

## DC fabric: ACI vs. NX-OS-native EVPN-VXLAN

Two distinct, non-interoperable solutions for the same DC fabric role, each with
its own release cadence and architecture — this is why each gets its own file
rather than being a paragraph here.

- **[ACI](aci.md)** (Application Centric Infrastructure) is Cisco's SDN/policy-
  controller overlay for Nexus DC fabrics (APIC as the controller) — a declarative,
  application-profile-based policy model (EPGs/contracts) trading some flexibility
  for centralized management.
- **[NX-OS-native EVPN-VXLAN](nxos-vxlan.md)** is the standards-based (RFC 7432/
  8365), box-by-box BGP EVPN control plane over VXLAN — see
  [techniques/vxlan.md](../../techniques/vxlan.md) and
  [techniques/evpn.md](../../techniques/evpn.md) for the vendor-neutral mechanics
  either solution rides on. Its microsegmentation feature,
  **[GPO](nxos-gpo.md)** (Group Policy Option), gets its own file — it has its
  own dedicated whitepaper, and unlike the RFC 7432/8365 baseline it rides on,
  GPO itself is based on still-unratified IETF drafts.
- Relevant whenever a DC design question is really "should the fabric be
  controller-managed" rather than just "what topology" — this is a real fork in
  the road, not a minor implementation detail, since operational model,
  multi-vendor interop, and lock-in profile differ substantially between them.
  See **[aci-vs-nxos-vxlan.md](aci-vs-nxos-vxlan.md)** for the full head-to-head
  comparison, judgment call, and the 2026 Cisco convergence ("Nexus One") update.

## SD-WAN

The Catalyst SD-WAN as a whole, with business model, security, overlay, routing, internet and cloud
access, failover, path selection by application, operations and sizing:
[catalyst-sd-wan-solution.md](catalyst-sd-wan-solution.md). Its control components, hosted by Cisco or
on premises, with sizes, ports, recovery, onboarding, policies, monitoring and the AI assistant:
[catalyst-sd-wan-manager.md](catalyst-sd-wan-manager.md).

The routers with IOS XE that form the edge of the Catalyst SD-WAN: 8000 Series Secure Routers,
Catalyst 8000V, the older Catalyst 8000, ISR and ASR models, and the industrial routers, with ports,
performance, tunnel limits, roles and licences: [secure-router.md](secure-router.md).

The Meraki SD-WAN as a whole, with business model, limits, Auto VPN, hubs, internet access with Secure
Access, the interconnect with the Catalyst SD-WAN, and Secure Routers with IOS XE run from the
dashboard: [meraki-sd-wan-solution.md](meraki-sd-wan-solution.md). It is managed by the
[Meraki dashboard](meraki-dashboard.md).

The WAN edge of the Meraki SD-WAN: the MX appliances, the 8000 Series Secure Routers with MX OS, the
virtual vMX, the Z4 for home offices and the MG cellular gateways: [meraki-mx.md](meraki-mx.md).

The Secure Firewalls have a simple hub-and-spoke SD-WAN of their own, for sites that need the firewall
anyway: [When to choose it](secure-firewall.md#when-to-choose-it).

## Secure Firewall (Threat Defense)

FTD clustering on the Secure Firewall 3100/4200/6100: cluster sizes, Spanned EtherChannel vs.
Individual interface mode, inter-site clustering, and site-to-site VPN in a cluster. SD-WAN on the
firewalls: overlay, path selection, breakout, models and limits:
[secure-firewall.md](secure-firewall.md).

## Nexus hardware (platform models, specs & lifecycle)

Nexus switch hardware across the portfolio — models, port counts, NX-OS trains,
and lifecycle/EOL data, including the current Nexus 9500 entry and the 7-5-2-era
platforms (N7K/N5K/N2K): [nexus-hardware.md](nexus-hardware.md).

## Classic DC three-tier — Nexus "7-5-2" (N7K / N5K / N2K)

The pre-VXLAN/EVPN data center stack (N7K core + N5K aggregation + N2K FEX
access). **Obsolete for new builds** — the successor is Nexus 9000 spine-leaf
with EVPN-VXLAN (ACI or NX-OS-native; see the DC fabric section above). Still
widely deployed, but retired piece-by-piece by official signals: N2K FEX EOL
(official replacement = 9300 leaf), N2K FEX dropped from NX-OS 10.6(3)F, N7700
EOL (replacement = Nexus 9500/9800). The FEX access model cannot be continued on
any current platform.

- **Design, limitations, upgrade path** (options A/B, operating premise):
  [nexus-752-architecture.md](nexus-752-architecture.md)
  (platform hardware and EOL data for these platforms: see the Nexus hardware
  section above)

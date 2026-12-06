# Cisco Catalyst Center

**Scope: Cisco Catalyst Center, the on-premises controller of the Cisco campus solution, as
documented for Catalyst Center 3.3.x, checked Dec. 6, 2026.** The file covers the release, the
appliances and virtual appliance, Catalyst Assurance, the scale that sizes an appliance, the
latency it needs and the licence tiers of its features. It applies the controller layout in
[campus-network.md](../../scenarios/campus-network.md#applying-the-solution-in-a-vendor-file).
The fabric it builds, and the business model of the whole solution, are in
[campus-solution.md](campus-solution.md); see the [Cisco hub](cisco.md) for other product lines.

- **Release.** Catalyst Center 3.3.1 and 3.3.2 are both controlled availability releases,
  ordered through a Cisco sales representative [1], [2]. The scale figures here come
  from the 3.3.1 data sheet, the latest Cisco publishes; no 3.3.2 data sheet exists, and the
  3.3.2 release notes refer to the data sheet for scale [3], [1].
- **Left out:** Catalyst Center as a manager of non-fabric networks beyond its scale, its APIs
  and integrations other than ISE and ThousandEyes, and the AI agent features.

## Platforms

Catalyst Center 3.3.1 supports the third-generation (DN3) and fourth-generation (DN4)
appliances [3]. The DN4 appliances need Catalyst Center 3.3.1 or later [4].

| Appliance | Hardware | Size |
|---|---|---|
| DN3-HW-APL | Cisco UCS C220 M6, 32 cores [3] | Medium |
| DN3-HW-APL-L | Cisco UCS C220 M6, 56 cores [3] | Large |
| DN3-HW-APL-XL | Cisco UCS C240 M6, 80 cores [3] | Extra large; also as a 3-node cluster |
| DN4-HW-APL, DN4-HW-APL-L, DN4-HW-APL-XL | Cisco UCS C225 M8, 1RU, 2 × 1200 W, 2 × 10GBASE-T [4] | Three sizes; scale not published, see [Open items](#open-items) |
| DN-SW-APL (virtual appliance) | 32 vCPU, 256 GB RAM, 3 TB storage on VMware ESXi 7.0 or later or Ubuntu KVM; r5a.8xlarge on AWS; E32s_v4 on Azure [3] | Medium scale |

## Catalyst Assurance

Catalyst Assurance is the monitoring and analytics part of Catalyst Center, not a separate
product: it runs on the same appliance, and its load is part of the appliance scale (concurrent
and transient endpoints, NetFlow flows a second, wireless sensors; see [Scale](#scale)) [3].

- **What it covers:** health dashboards for the network, clients, devices and applications;
  Client 360 and Device 360; intelligent capture of packets, statistics and spectrum from APs;
  a machine-reasoning engine and AI Network Analytics (baselines, anomaly detection, root cause)
  on premises and in the Cisco cloud; reports; PoE and energy analytics [3].
- **Fabric checks:** an SD-Access Assurance page with the health of each fabric site, and KPIs for
  reachability from edges and borders to the control plane nodes, AAA reachability from edges
  and policy extended nodes to ISE, and connectivity from edges to borders and extended nodes;
  ThousandEyes agents run on Catalyst 9000 switches in fabric roles [3] (see
  [thousandeyes.md](thousandeyes.md)). From 3.3.2, Assurance monitors the LISP sessions between
  control plane nodes and shared wireless controllers [1].
- **Several Catalyst Centers:** Catalyst Center Global Manager gives one view and one access
  control across several on-premises Catalyst Center instances; Cisco Cloud Control, Cisco's
  cloud platform, connects Catalyst Center with Meraki, ThousandEyes and other Cisco products.
  Both are included in any networking device subscription [3]. Their scale is not covered
  here.

## Scale

**Per appliance** (3.3.1 data sheet, Tables 19 and 20) [3]. A switch stack, StackWise
Virtual pair or WLC HA SSO pair counts as one device. Adding fabric sites does not add system
scale: the endpoints of all sites count together [3].

| | Virtual appliance or DN3-HW-APL | DN3-HW-APL-L | DN3-HW-APL-XL | 3-node DN3-HW-APL-XL cluster |
|---|---|---|---|---|
| Network devices, total | 5,000 | 8,000 | 18,000 | 10,000 + 25,000 APs |
| Fabric profile | 1,000 + 4,000 APs, or 2,000 + 3,000 APs | 4,000 + 4,000 APs | 8,000 + 10,000 APs | — |
| Concurrent endpoints | 25,000 | 40,000 | 100,000 | 300,000 |
| Transient endpoints (14 days) | 75,000 | 120,000 | 250,000 | 750,000 |
| Wireless controllers | 500 | 1,000 | 2,000 | — |
| Wireless sensors | 600 | 800 | 1,600 | — |
| NetFlow flows a second | 30,000 | 48,000 | 120,000 | 250,000 |
| Fabric sites | 500 | 1,000 | 2,000 | — |
| Fabric devices per site | 500 | 600 | 3,000 | — |
| Layer 3 virtual networks per site | 64 | 128 | 256 | — |
| IP pools / Layer 2 virtual networks per site | 100 / 200, together at most 200 | 300 / 600, together at most 600 | 2,000 / 2,000; at most 1,000 together per access switch | — |
| Scalable groups / access contracts / group-based policies | 4,000 / 500 / 25,000 | same | same | — |

A fabric site with more than 1,200 devices must use fabric zones of at most 600 fabric devices
each; within a site of more than 1,000 IP pools and Layer 2 virtual networks, every access switch
must be in a fabric zone [3]. The site models that each size fits are in
[campus-solution.md](campus-solution.md#site-models); per-role scale on the switches is in
[campus-solution.md](campus-solution.md#fabric-scale).

## Latency

Round trip, from the data sheet's latency figure [3]:

- Catalyst Center to ISE: at most 300 ms.
- Catalyst Center to the fabric devices and WLCs: at most 200 ms, with slower events above
  100 ms.
- ISE to network devices: 100 ms; see [ise.md](ise.md#placement).
- Inside a fabric site (control plane node to WLC, WLC to AP): in
  [campus-solution.md](campus-solution.md#fabric-scale).

## Licensing

Catalyst Center's features are unlocked by the licence tier of each managed device; whether the
appliance needs a licence of its own is open (see [Open items](#open-items)). The tiers and
models are in [campus-solution.md](campus-solution.md#business-model). The assurance features
split as follows:

- **Switches** (Cisco Switching): Essentials includes the health dashboards, basic Device 360,
  Client 360 and Network Health Insights, the out-of-box reports and basic packet capture;
  Advantage adds AI Network Analytics, AI Endpoint Analytics, Group-Based Policy Analytics, AI
  Trust Analytics, controller packet capture and advanced compliance [5].
- **Wireless, on premises** (Cisco Wireless): Essentials includes the overall, network, client
  and application health dashboards, the wireless sensor dashboard, the wireless map and the
  out-of-box reports; Advantage adds issues, events and guided remediation, AI Network
  Analytics, App, AP, WLC and Client 360, Site Analytics, Intelligent Capture and Spectrum
  Analyzer, the Wireless 3D Analyzer, the machine-reasoning engine, aWIPS and the Network
  Services Analytics dashboard [6].

## Open items

- **Current release.** Catalyst Center 3.3.1 and 3.3.2 are controlled availability [1],
  [2]; Cisco's suggested release is shown on the software download page, which needs a
  login. The file follows 3.3.x until a general availability release is confirmed.
- **DN4 scale.** The DN4 data sheet refers to the Catalyst Center data sheet for scale [4],
  whose scale table lists the DN3 appliances only [3]. Table 12 of the same sheet names
  "DNx" models for Campus Automation, which suggests DN4 matches DN3, but no scale figure is
  stated for DN4.
- **Catalyst Center's own licence.** No after-sales document read states whether the appliance or
  virtual appliance needs a software licence of its own beyond the device subscriptions.

## References

[1] "Release Notes for Cisco Catalyst Center, Release 3.3.2," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/3-3-2/cisco-catalyst-center-release-notes-3-3-2.html (accessed 2026-12-06). Verification: opening note ("available as a controlled availability release"); Table 3, "Support for monitoring the health of fabric sites with shared wireless controllers"; "Scalability" (refers to the data sheet).

[2] "Release Notes for Cisco Catalyst Center, Release 3.3.1," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/cisco-catalyst-center-release-notes-3-3-x.html (accessed 2026-12-06). Verification: opening note ("Catalyst Center 3.3.1 is available as a controlled availability release"), read in the PDF of the same page.

[3] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: "1. AI and AgenticOps", "Catalyst Center Assurance capabilities" (Monitoring, Troubleshooting, Sustainability) and "Cisco AI Network Analytics"; Table 2 "Cisco SD-Access features and benefits" ("Simplified fabric operations" with SD-Access Assurance and ThousandEyes); "5. Global network management" (Catalyst Center Global Manager, Cisco Cloud Control); Table 12; "Latency requirements", Figure 1; "Appliance scale", Table 19 (DN-SW-APL, DN3-HW-APL, -L, -XL scale and footnotes 1 to 9) and Table 20 (3-node cluster); "Hardware appliance specifications" (DN3 and DN4); "Virtual appliance requirements", Tables 21 to 24.

[4] "Cisco Catalyst Center DN4 Data Sheet," Cisco, updated Aug. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/cloud-systems-management/dna-center/catalyst-center-dn4-ds.html (accessed 2026-12-06). Verification: Table 1, Hardware specifications (Cisco UCS C225 M8, 1RU, power supply, network I/O); "Scale" (refers to the Catalyst Center data sheet); "Supported Cisco Catalyst Center versions" (3.3.1 or newer).

[5] "Cisco Switching Licensing Feature Matrix," Cisco, Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/switching-licensing-feature-matrix.html (accessed 2026-12-06). Verification: the Essentials and Advantage columns (ticks are images; read them in the linked PDF, C83-5102906-01 10/26), assurance and analytics rows: health dashboards, Basic Device 360, Client 360 and Network Health Insights, Out-of-box reports, Basic Packet Capture, Cisco AI Network Analytics, AI Endpoint Analytics, Group-Based Policy Analytics, AI Trust Analytics, Controller-PCAP, Compliance – Advanced.

[6] "Cisco Wireless Licensing Feature Matrix," Cisco, PDF modified Jun. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/m/en_us/products/software/wireless-licensing-feature-matrix.pdf (accessed 2026-12-06). Verification: page 2, "On-premises", Cisco Wireless Essentials and Advantage columns (ticks are images): the health dashboards, wireless sensor dashboard, wireless map and out-of-box reports ticked for both tiers; "Issues, events, and guided remediation", "Cisco AI Network Analytics", "App 360, AP 360, WLC 360, and Client 360", "Site Analytics", "Intelligent Capture and Spectrum Analyzer", "Wireless 3D Analyzer", "Machine Reasoning Engine (MRE) for wireless serviceability", "Adaptive Wireless Intrusion Prevention System (aWIPS)" and "Network Services Analytics dashboard" ticked for Advantage only.

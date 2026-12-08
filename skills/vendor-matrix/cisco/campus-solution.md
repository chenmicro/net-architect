# Cisco Campus Solution

**Scope: Cisco's on-premises campus solution, the SD-Access fabric managed by Catalyst Center,
as documented for Catalyst Center 3.3.x, checked Dec. 6, 2026.** The file covers the business
model (how the solution is licensed and which services come with it), the components and
their files, and the SD-Access fabric: roles by level, the handoff to a Cisco ACI data center,
site models, per-role scale and design limits. It applies the solution layout in
[campus-network.md](../../scenarios/campus-network.md#applying-the-solution-in-a-vendor-file).
Each component that Cisco sells and runs on its own has its own file, listed in
[Components](#components). See the [Cisco hub](cisco.md) for other product lines.

- **Fabric control plane.** SD-Access runs LISP for the control plane and VXLAN for the data
  plane. Cisco recommends LISP Pub/Sub for all new fabrics over the original LISP/BGP [1].
- **Left out:** Catalyst Center as a manager of non-fabric networks, SD-WAN, and Meraki cloud
  management, which gets its own file. Catalyst Center does not yet automate a BGP EVPN campus
  fabric: the switching licence matrix marks its EVPN-VXLAN rows "coming in a future release"
  [2].

## Business model

SD-Access needs the Advantage tier on every fabric switch and on the wireless network, and a
Catalyst Center to manage it. Cisco sells two licensing models side by side.

**Unified licensing (Cisco Networking Subscription).** Cisco Switching and Cisco Wireless
licences, each Essentials or Advantage, in one subscription with a 36-month minimum term
[3]:

- **Switches:** "Fabric, segmentation, and eWC", LAN automation, controller-orchestrated fabric
  management and Group-Based Policy Analytics are in Cisco Switching Advantage only, as
  subscription features through Catalyst Center. Essentials covers SWIM, Plug and Play, the
  health dashboards and basic compliance through Catalyst Center or the Meraki dashboard. On the
  device, Advantage adds VRF, VXLAN, LISP, SGT, MPLS and BGP EVPN ("Flexible network
  segmentation") over Essentials' Layer 2, OSPF and 802.1X [2].
- **Wireless:** on premises, "SD-Access and Network Health insights" and "Flexible network
  segmentation" (VXLAN, wireless fabric) are in Cisco Wireless Advantage only [4].
- **Assurance** features are split between the same tiers; see
  [catalyst-center.md](catalyst-center.md#licensing).
- **Platforms:** all Catalyst 9000 switches (new orders exclude the off-sale C9500-12Q, -16X,
  -24Q, -40X and C9400 Sup-1), C9350, C9550 and C9610; the Cisco Wireless and Wi-Fi 6E APs; the
  9800 and CW9800 controllers [3]. The C9610 core licence is Cisco Switching Advantage only
  (LIC-CS-CO-MO-A) [3].
- **Expiry:** features on the switch keep working; management through Catalyst Center or the
  Meraki dashboard and the included support stop [3].
- **Minimum release** for unified switching licences: the three Cisco documents disagree (‡, see
  [Open items](#open-items)) [2], [3], [5].

**Switching: network stack and Catalyst or DNA subscription.** A perpetual Network Essentials or
Network Advantage licence on the switch plus a Cisco Catalyst or Cisco DNA subscription of the
same tier for 3, 5 or 7 years; SD-Access needs Advantage. Which features each tier gates on a
series is recorded in the feature gates of [campus-switch.md](campus-switch.md#access)
("Licence for A3"). A Catalyst Advantage subscription includes ISE Advantage endpoint licences:
10 per licence on the 9300 and 9500, 40 on the 9400 and 9600; a DNA subscription includes none
[5].

**Wireless: Cisco DNA for Wireless.** The wireless counterpart is named Cisco DNA, not Catalyst:
term licences per AP in Essentials, Advantage and Premier tiers, each On-Prem (AIR-DNA-E, -A,
-P) or Cloud (AIR-DCL-E, -A, -P), with a perpetual wireless network stack in Essentials and
Advantage (AIR-DNA-NWSTACK-E, -A); Premier carries an ISE add-on (listed as "ISE Base and PLS")
and a Stealthwatch add-on [6]. SD-Access wireless needs Advantage, as in the unified
tiers above.

**Services included in the subscription.** The Advantage tiers bundle services that are also
sold on their own; Secure Client is not bundled. The details are in each service's file:

| Service | Unified licensing | Catalyst or DNA subscription (switching), Cisco DNA for Wireless | Otherwise |
|---|---|---|---|
| Cisco ISE | Not listed per tier; the Networking Subscription names ISE among the entitlements that stop when it lapses, "where applicable" [3] | ISE Advantage endpoint licences with Catalyst Advantage only, not on the Catalyst 9200; none with DNA Advantage [5], [7]; an ISE add-on with Cisco DNA Premier for Wireless [6] | Sold on its own; see [ise.md](ise.md#licensing) |
| Cisco Spaces | Spaces Essentials with Cisco Wireless Essentials and Advantage; Spaces Advantage with Cisco Wireless Advantage [4]; the Spaces Connector on the switch with Cisco Switching Advantage [2] | Spaces Extend with Catalyst or DNA Advantage, on the Catalyst 9300 and 9400 [7] | Sold on its own; see [spaces.md](spaces.md#licensing) |
| Cisco ThousandEyes | Not listed in the switching or wireless matrix; named among the entitlements, "where applicable" [3] | Network and Application Synthetics with Catalyst or DNA Advantage, on the Catalyst 9300 and 9400 [7] | Sold on its own; see [thousandeyes.md](thousandeyes.md#licensing) |
| Cisco Secure Client | Not included | Not included | Licences per unique user; see [secure-client.md](secure-client.md#licensing) |

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| Catalyst Center | Design, automation, policy and assurance for every fabric site [1] | 3.3.x, controlled availability; DN3 or DN4 appliances or a virtual appliance [8], [9] | [catalyst-center.md](catalyst-center.md) |
| Cisco ISE | Authentication and group-based policy (scalable groups, SGTs) [1] | ISE 3.0 to 3.5.x are compatible with Catalyst Center 3.3.2 [10] | [ise.md](ise.md) |
| Fabric switches | Edge, border, control plane, extended node; see [Fabric roles by level](#fabric-roles-by-level) | Catalyst 9000 and C9000 Smart Switches [10] | [campus-switch.md](campus-switch.md) |
| Fabric wireless | Fabric WLC or embedded wireless on a fabric switch; fabric-mode APs tunnel client traffic in VXLAN to their edge node [1] | Catalyst 9800 and CW9800 controllers on IOS XE 16.12.x to 26.2.x, by model [10] | [campus-wlan.md](campus-wlan.md#access-controllers) |
| Cisco Spaces | Location services and IoT on the access points: BLE gateway, asset tracking, occupancy | Cloud service | [spaces.md](spaces.md) |
| Cisco ThousandEyes | Synthetic tests from agents hosted on Catalyst switches; feeds Catalyst Center Assurance | Cloud service; Enterprise Agent on the switch | [thousandeyes.md](thousandeyes.md) |
| Cisco Secure Client | Endpoint agent: 802.1X supplicant (Network Access Manager) and ISE posture | Secure Client 5.1 | [secure-client.md](secure-client.md) |

## Fabric roles by level

A fabric site has its own control plane, border and edge nodes, and for wireless a fabric WLC
dedicated to the site [1]. The table places each role on the
[switch levels](../../scenarios/campus-network.md#switch-levels); the series that can carry
each role are in the SD-Access rows of the gate tables in
[campus-switch.md](campus-switch.md) ([Chassis ladder](campus-switch.md#chassis-ladder),
[Distribution and core](campus-switch.md#distribution-and-core), [Access](campus-switch.md#access)).

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Edge node | A3 | Access switch in Layer 3 routed access: registers endpoints with the control plane, holds the anycast gateway [1] | Dual-homed endpoints are active/standby only [1] |
| Control plane node | D or C | LISP map server and map resolver: the host tracking database of the site [1] | Two per site for redundancy, of the same type; at most two with fabric wireless [1]. Usually colocated with the border; a dedicated node where clients roam often [1] |
| Border node, Layer 3 | D or C | Exit of the fabric site: external (gateway of last resort), internal (registers known prefixes such as the data center) or both [1] | Most deployments use the external type; at most four external borders per site [1] |
| Border node, Layer 2 | D or C | Hands a fabric segment to a traditional VLAN, for migration or a gateway outside the fabric [1] | A dedicated device, not colocated with other roles [1] |
| Fabric in a Box | A3, D or C | Border, control plane, edge and optionally embedded wireless on one switch, stack or StackWise Virtual pair [1] | Small sites; see [Site models](#site-models) |
| Intermediate node | Any routed switch | Underlay between fabric roles, such as distribution between core borders and access edges [1] | No VXLAN, LISP or SGT support needed; MTU of at least 1550 bytes, 9100 recommended; does not count as a fabric device [1] |
| Extended node (classic, policy, supplicant-based) | Below A3 | Layer 2 switch on a single edge node; a policy extended node adds SGT tagging and enforcement, a supplicant-based node onboards with 802.1X EAP-TLS [1] | Supplicant-based: Catalyst 9200 and 9300 [1] |
| Transit control plane node | D or C | Carries site prefixes between fabric sites over an SD-Access transit [1] | Dedicated, never colocated with another role; out of the data path; up to four with LISP Pub/Sub, two with LISP/BGP [1] |
| Fabric WLC | Services block | Controls fabric-mode APs and registers wireless clients with the control plane nodes [1] | Within 20 ms RTT of its APs; a site behind a slower WAN needs its own WLC [1] |
| Embedded wireless | On a fabric switch | Catalyst 9800 controller on a fabric switch, in any fabric role [8] | At most two embedded controllers per site [1]; capacity in [Fabric scale](#fabric-scale) |

**Transits.** An IP-based transit hands off to native IP with VRF-lite and BGP, which Catalyst
Center automates on the border; it does not carry SGTs. An SD-Access transit carries VXLAN with
VRF and SGT between sites, is used only in SD-Access for Distributed Campus, needs the transit
control plane nodes and jumbo frames, and its fabric sites must all run the same control plane
(LISP Pub/Sub or LISP/BGP) [1].

**Wireless.** Cisco recommends fabric-enabled wireless; over-the-top wireless (CAPWAP across
the fabric) gives up common wired and wireless segmentation and subnets and the distributed data
plane, and suits a migration [1]. In Catalyst Center 3.3.2 a Catalyst 9800 controller can be
shared by up to 16 fabric sites, as a beta feature [11].

**Without ISE.** Catalyst Center can build a fabric that segments by virtual network only, for a
fabric at distribution that connects downstream to a Layer 2 switching domain [8].
Group-based policy (SGTs) needs ISE; see [ise.md](ise.md).

## Data center handoff

An SD-Access site reaches the data center through an external border over an IP-based transit:
VRF-lite and BGP, automated by Catalyst Center on the border. The transit carries no SGT [1].
Toward a Cisco ACI data center the two fabrics stay independent, and three things are built
separately:

| Plane | How | Where |
|---|---|---|
| Routing | Each VN is handed off as its own VRF with eBGP (VRF-lite) [12], and reaches ACI on an L3Out [13] | Border configuration from Catalyst Center; L3Outs in APIC |
| Groups and bindings | ISE's ACI connection: DC groups and their bindings to the borders over SXP, campus groups to ACI as external EPGs [13] | [ise.md](ise.md#aci-integration-common-policy), [aci.md](aci.md#ise-integration-common-policy) |
| Policy | The campus policy in Catalyst Center, contracts in APIC [13] | Each controller |

- **What Catalyst Center configures on the border.** The Layer 3 handoff makes the border's
  external interface an 802.1Q trunk with one VLAN and SVI per VN on a switch, or a
  subinterface per VN on a router, with eBGP per VN [14], [12]. Per external interface and VN
  you enter the VLAN ID, and either pick an IP pool from which Catalyst Center assigns the /30s,
  or enter the local and peer addresses yourself, not both [14], [12]. No access or routed port
  is offered, so a peer that cannot be changed must accept an 802.1Q trunk; matching its VLANs
  and addresses is done by entering them by hand. The peer side, including any route leaking
  to shared services, is configured manually [12].
- **Campus to DC is enforced on the border.** The border learns DC bindings over SXP as a
  listener of the ISE PSNs, one connection per VN sourced from a loopback in that VN, and
  enforces SGACLs on the handoff SVIs toward the DC with `cts role-based enforcement vlan-list`
  [13]. With these bindings the borders filter traffic from the campus toward the ACI data
  center [13].
- **A DC core between the fabrics.** A Nexus 9000 in NX-OS mode forwards SGT-tagged packets
  without stripping or changing the tag but does no SGT enforcement [15], so a DC core running
  VRF-lite between the border and the ACI border leaves is transit only.
- **Routing automation (NDO).** Nexus Dashboard Orchestrator 4.4 can automate the routing
  plane: it reads the VNs from Catalyst Center with read-only access, creates a "shadow" VRF and
  L3Out per VN in tenant `common` with a contract to the DC VRF's vzAny, and leaks the chosen
  DC subnets into it [16]. It provisions only ACI; devices in between (an IPN) are configured
  from its sample configuration [16]. Limits: limited availability, up to 32 VNs, up to two
  ACI fabrics, up to 10 ACI VRFs per VN, no multicast, no IPv6 automation, and when a VN maps
  to several ACI VRFs only non-overlapping prefixes can be shared [16]. It shares no groups;
  ISE does that.

## Site models

Cisco's design strategy is fewer, larger fabric sites; survivability, availability, endpoint
count, services and geography decide where to split [1]. The site models are guidelines, not
device limits [1]:

| Model | Endpoints | APs | Fabric nodes | Control plane nodes | Border nodes | Typical network | Catalyst Center |
|---|---|---|---|---|---|---|---|
| Fabric in a Box | under 1,000 | under 50 | — | 1 | 1 external | One switch stack or StackWise Virtual pair; embedded wireless | — |
| Small | under 10,000 | under 500 | under 100 | 2 | 2 external | Collapsed core with border and control plane on the core pair; dedicated WLCs on a services block | — |
| Medium | under 50,000 | under 2,500 | under 500 | 2 to 6 (2 with fabric wireless) | 2 external | Three-tier; border and control plane colocated or separate; WLC HA SSO pair | Large at least, possibly extra large |
| Large | up to 100,000 | up to 10,000 | under 1,200 | 2 to 6 (2 with fabric wireless) | 2 to 4 (2 internal, 2 external) | Three-tier; dedicated border and control plane pairs; several WLC HA SSO pairs; under 1,000 IP pools | Extra large at least, possibly a 3-node cluster |

Source: [1], "SD-Access site reference models", Tables 1 to 4. The Catalyst Center sizes are
in [catalyst-center.md](catalyst-center.md#scale). **SD-Access for Distributed Campus** joins
independent fabric sites, such as the buildings of a large campus, over an SD-Access transit
with campus-like latency and jumbo frames [1].

## Fabric scale

**Fabric roles per series** (3.3.1 data sheet, Tables 3 to 9) [8]. Endpoints count per
address: an endpoint with several IPv4 or IPv6 addresses takes one entry per address [8].
What a Catalyst Center manages in total (devices, endpoints, fabric sites, devices per site,
virtual networks) is in [catalyst-center.md](catalyst-center.md#scale).

| Series | Control plane endpoints | Border: VNs / host entries | Edge: VNs / endpoints | Edge: APs / wireless endpoints | Embedded wireless: APs / endpoints |
|---|---|---|---|---|---|
| Catalyst 9200CX | — | — | 16 / 4,000 | — | — |
| Catalyst 9200L | — | — | 1 / 2,000 | Not supported | Not supported |
| Catalyst 9200 | — | — | 4 (32 on Enhanced VN models) / 4,000 | 25 / 500 | Not supported |
| Catalyst 9300, 9300L | 16,000 | 256 / 16,000 | 256 / 6,000 | 200 / 4,000 (9300L: 50 / 1,000) | 200 / 4,000 (9300L: 50 / 1,000) |
| Catalyst 9300X | 32,000 | 256 / 32,000 | 256 / 18,000 | 200 / 4,000 | Not listed, see [Open items](#open-items) |
| C9350 | — | — | 256 / 24,000 | — | 200 / 4,000 |
| Catalyst 9400 (Sup-1XL/-Y) | 80,000 | 256 / 70,000 | 256 / 6,000 | 200 / 4,000 | 200 / 4,000 |
| Catalyst 9400X | 112,000 | 1,000 / 96,000 | 1,000 / 70,000 | 200 / 4,000 | Not listed |
| Catalyst 9500 | 80,000 | 256 / 70,000 | 256 / 6,000 | 200 / 4,000 | 200 / 4,000 |
| Catalyst 9500H | 150,000 | 256 / 150,000 | 256 / 6,000 | 200 / 4,000 | 200 / 4,000 |
| Catalyst 9500X | 1,000,000 | 1,000 / 512,000 | — | — | — |
| Catalyst 9600 | 150,000 | 256 / 150,000 | — | — | — |
| Catalyst 9600X | 1,000,000 | 1,000 / 512,000 | — | — | — |

- "—" = the data sheet gives no figure for that series in that role; which roles a series can
  take comes from the compatibility matrix, in [campus-switch.md](campus-switch.md).
- The border and edge tables also give IPv4 routes, SGT bindings, SGT/DGT policies and SG-ACEs
  per series [8]. Control plane scale uses memory, not TCAM [8].
- A border with a Layer 2 handoff holds the endpoints inside and outside the fabric together:
  8,000 on a 9300, 16,000 on a 9400 or 9500, 32,000 on a 9300X, 9500H or 9600, 100,000 on a
  9400X [8].
- Wireless endpoints on an edge are limited by the access tunnels to directly attached
  fabric-mode APs; a stack has the same scale as a single switch [8].

**Fabric WLC** (Table 7) [8]: 9800-L 250 APs and 5,000 clients (500 and 10,000 with the
Performance licence); CW9800M 3,000 and 32,000; CW9800H1 and CW9800H2 6,000 and 64,000; 9800-CL
1,000, 3,000 or 6,000 APs by VM size. The table also lists the 9800-40 and 9800-80, which are off
sale ([campus-wlan.md](campus-wlan.md#access-controllers)).

**Latency inside a site** (round trip) [8]: control plane node to WLC 100 ms; WLC to AP
20 ms. The limits to Catalyst Center and ISE are in
[catalyst-center.md](catalyst-center.md#latency).

## Design limits

- At most two control plane nodes per fabric site when the site has fabric wireless, because a
  WLC holds LISP sessions with two control plane nodes only [1].
- At most four external border nodes per site; internal borders are limited only by the site's
  fabric devices [1].
- At most two embedded wireless controllers per site; use appliance or virtual WLCs where more
  are needed [1].
- Fabric WLC within 20 ms RTT of its APs [1].
- MTU of at least 1550 bytes on every underlay link, 9100 recommended and provisioned by LAN
  Automation; VXLAN adds 50 bytes [1].
- Fabric zones of at most 600 fabric devices above 1,200 devices per site [8]; see
  [catalyst-center.md](catalyst-center.md#scale).
- Catalyst Center 3.3.2 does not support security service insertion on 9500X and 9600 Sup-2
  borders, C9350 edges or Fabric in a Box, or C9550 and C9610 borders or Fabric in a Box
  [11].

## Open items

- **Unified switching licence, minimum release (‡).** The Networking Subscription data sheet
  gives IOS XE 17.18.1 [3]; the switching licensing feature matrix says support for Catalyst
  switches "was introduced in IOS XE 26.2.1" [2]; the Catalyst 9600 ordering guide lists
  26.2.1, 17.18.5 and 26.1.3 [5].
- **ISE and ThousandEyes under unified licensing.** The Networking Subscription names both only
  "where applicable" [3]; no after-sales document read gives the quantity included per
  Cisco Switching or Cisco Wireless licence.
- **Embedded wireless on Catalyst 9300X, 9400X and C9550.** The compatibility matrix lists
  embedded wireless on these series [10], but the data sheet's embedded wireless table gives
  no capacity for them [8].

## References

[1] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-06). Verification: "SD-Access fabric roles" (Edge node, Control plane node with LISP Pub/Sub, Intermediate node and its MTU tech tip, Border node, Fabric in a Box, Extended node); "Fabric wireless integration design" (20 ms RTT, two LISP sessions per WLC, EWC limit of two per site); "Transit and peer networks"; "Fabric site"; "Nonfabric wireless design"; "SD-Access site reference models", Tables 1 to 4 and the tech tip on border node counts; "SD-Access for Distributed Campus reference model". The HTML page is cut short when fetched; the PDF at the same path ending in .pdf is complete.

[2] "Cisco Switching Licensing Feature Matrix," Cisco, Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/switching-licensing-feature-matrix.html (accessed 2026-12-06). Verification: the Essentials and Advantage columns (ticks are images; read them in the linked PDF, C83-5102906-01 10/26): "Fabric, segmentation, and eWC", "LAN automation", "Group-Based Policy Analytics", "Controller-orchestrated fabric management and configuration", "Flexible network segmentation", "Cisco Spaces Connector", the EVPN VXLAN rows marked "**Coming in a future release", and the note "Support for Catalyst switches was introduced in IOS XE 26.2.1".

[3] "Cisco Networking Subscription Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/software/networking-subscription-ds.html (accessed 2026-12-06). Verification: "Licensing" (unified Wireless, Switching and WAN licences; 36-month minimum term; the entitlements, including ISE and ThousandEyes "where applicable"); "Switching Licensing Enforcement"; "Product specifications" (supported switches, access points and controllers; unified licensing SKUs; minimum firmware requirements, "Switching: IOS-XE 17.18.1").

[4] "Cisco Wireless Licensing Feature Matrix," Cisco, PDF modified Jun. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/m/en_us/products/software/wireless-licensing-feature-matrix.pdf (accessed 2026-12-06). Verification: page 2, "On-premises", Cisco Wireless Essentials and Advantage columns (ticks are images): "SD-Access and Network Health insights" and "Flexible network segmentation" ticked for Advantage only; the Cisco Spaces Essentials and Cisco Spaces Advantage rows.

[5] "Cisco Catalyst 9600 Series Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-swit-ser-cte-en.html (accessed 2026-12-06). Verification: Table 1, "Cisco ISE licenses included with Advantage term licenses"; "Hardware and software order overview" (Cisco DNA subscription "does not include ISE licenses"); "Unified licensing with the Cisco Networking Subscription" ("Unified licensing support is available for the following releases: 26.2.1, 17.18.5, and 26.1.3").

[6] "Cisco Products Enterprise Technology Contract, California: Price List," Cisco, effective Nov. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/solutions/industries/government/us-government-solutions-services/resources/government-contracts-funding-vehicles/state-local-government-contracts/cisco-products-enterprise-technology-ca/pricelist.html (accessed 2026-12-06). Verification: the linked 2026-11-15_Cisco_CA_Enterprise_Technology_Pricelist_Final.xlsb, sheet CORE, product IDs AIR-DNA-E/-A/-P ("Wireless Cisco DNA On-Prem Essential/Advantage/Premier"), AIR-DCL-E/-A/-P ("Wireless Cisco DNA Cloud …"), AIR-DNA-NWSTACK-E/-A ("Wireless DNA Perpetual Network Stack"), AIR-DNA-P-A1-* ("Cisco DNA Premier Wireless Add-On ISE Base and PLS") and AIR-DNA-P-A2-* ("… Add-On Stealthwatch"); names and part numbers only, the prices are a contract's.

[7] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco, Sep. 16, 2024. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-06). Verification: the tier columns (ticks are images; read them in the linked PDF, modified Sep. 17, 2024): "Cisco Spaces Extend", "Cisco ThousandEyes Network and Application Synthetics**" and "ISE Advantage Licenses (included in Catalyst software subscription only)****", with footnote **** "Not applicable for Catalyst 9200 series"; the feature notes "Available for Cisco Catalyst 9300 and 9400 Series Switches".

[8] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: Table 2 "Cisco SD-Access features and benefits" (macrosegmentation without Cisco ISE, Fabric in a Box, embedded wireless in any fabric role); "Cisco SD-Access platform scale", Tables 3 to 9 (control plane, border, Layer 2 handoff border, edge, WLC, edge AP and embedded wireless scale; column order checked against the PDF of the same date); "Latency requirements", Figure 1; "Appliance scale", Table 19 footnotes (fabric zones); "Hardware appliance specifications".

[9] "Cisco Catalyst Center DN4 Data Sheet," Cisco, updated Aug. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/cloud-systems-management/dna-center/catalyst-center-dn4-ds.html (accessed 2026-12-06). Verification: "Supported Cisco Catalyst Center versions" (3.3.1 or newer).

[10] "Cisco Catalyst Center Compatibility Matrix," SD-Access, Catalyst Center release 3.3.2, Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/Website/enterprise/catalyst_center_compatibility_matrix/index-sda.html (accessed 2026-12-06). Verification: select release 3.3.2 and read the "ISE" and "Wireless" sections (Catalyst 9800 and CW9800 controllers and embedded wireless platforms with compatible IOS XE releases); the same data is in resources/data-sda-min.json under "DNAC SDA Compatibility Matrix" → "3.3.2".

[11] "Release Notes for Cisco Catalyst Center, Release 3.3.2," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/3-3-2/cisco-catalyst-center-release-notes-3-3-2.html (accessed 2026-12-06). Verification: Table 5, "Shared wireless controller for multiple fabric sites" (beta, maximum 16 fabric sites); Table 6, "Security service insertion" limitation.

[12] "SD-Access Deployment Using Cisco Catalyst Center," Cisco Validated Solution Profile, Cisco, updated Dec. 11, 2025. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/validated-profile-sda-deployment.html (accessed 2026-12-09). Verification: "Peer device and shared services routing" (each SVI on switching platforms or subinterface on router platforms tied to a VN, eBGP); the layer 3 handoff procedure (steps a and b manual on the peer device; table "Information required": the interface as a trunk port on a switch platform, a VLAN and SVI per VN, a /30 from a predefined pool or a customized peer address).

[13] "Cisco Common Policy Integration Guide," Cisco, updated Jan. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/common-policy-integration-guide.html (accessed 2026-12-08). Verification: "Policy enforcement in SD-Access Border Nodes" (SXP listener per VN from a loopback in the VN, `cts role-based enforcement vlan-list` on the SVIs toward the fusion router, Figure 3).

[14] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Provision SD-Access LISP Fabric Network," Cisco, updated Nov. 2, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/b_cisco_catalyst_center_ug_3_1_x_chapter_01110.html (accessed 2026-12-09). Verification: "Add a device as a border node", steps 7 to 11 (Layer 3 handoff: local AS number, TCP MSS on the handoff SVIs, Add External Interface, VLAN ID per virtual network, IP address pool or manual Local and Peer IP Address, not both).

[15] "Cisco Nexus 9000 Series NX-OS Security Configuration Guide, Release 10.6(x)," chapter "Configuring Cisco TrustSec," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/security/cisco-nexus-9000-series-nx-os-security-configuration-guide-release-106x.pdf (accessed 2026-12-08). Verification: "SGT Tagged Packet" (N9K passes SGT-tagged packets unchanged; "NX-OS N9K does not do any SGT enforcement").

[16] "Nexus Dashboard Orchestrator SD-Access and ACI Integration for ACI Fabrics, Release 4.4.x," Cisco, updated Jul. 29, 2024. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/ndo/4x/articles-441/nexus-dashboard-orchestrator-aci-sd-access-and-aci-integration-441.html (accessed 2026-12-08). Verification: "SD-Access and Cisco ACI Integration" (limited availability, shadow VRFs, read-only template in tenant common, contract to vzAny, IPN not provisioned); "SD-Access and Cisco ACI Integration Guidelines" (non-overlapping prefixes across mapped ACI VRFs, no IPv6 automation, no multicast); "Scalability of SD-Access and ACI Integration" (32 VNs, two ACI fabrics, 10 VRFs per VN); prerequisites (read-only Catalyst Center access).

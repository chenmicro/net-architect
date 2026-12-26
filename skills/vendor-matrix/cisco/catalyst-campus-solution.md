# Cisco Catalyst Campus Solution

**Scope: Cisco's on-premises campus solution, the SD-Access fabric managed by Catalyst Center,
as documented for Catalyst Center 3.3.x, checked Dec. 6, 2026.** The file covers the business
model (how the solution is licensed and which services come with it), the components and
their files, and the SD-Access fabric: overlay, roles by level, virtual networks, transits, the
handoff to a Cisco ACI data center, wireless forwarding, fabric wireless and roaming, RF optimization, power saving, location and IoT, the Security sections across products,
application recognition and QoS end to
end, site models, per-role scale and design limits. It applies the solution layout in
[network-design.md](../../scenarios/network-design.md#solution-file).
Each component that Cisco sells and runs on its own has its own file, listed in
[Components](#components). See the [Cisco hub](cisco.md) for other product lines and for
[choosing between the two campus solutions](cisco.md#campus-catalyst-or-meraki).

Left out: Catalyst Center as a manager of non-fabric networks, SD-WAN, and the cloud-managed
campus, which is in [meraki-campus-solution.md](meraki-campus-solution.md). Catalyst Center does not yet automate a BGP EVPN campus
fabric: the switching licence matrix marks its EVPN-VXLAN rows "coming in a future release"
[1].

## Business model

SD-Access needs the Advantage tier on every fabric switch and on the wireless network, and a
Catalyst Center to manage it. Cisco sells two licensing models side by side.

**Unified licensing (Cisco Networking Subscription).** Cisco Switching and Cisco Wireless
licences, each Essentials or Advantage, in one subscription with a 36-month minimum term
[2]:

- **Switches:** "Fabric, segmentation, and eWC", LAN automation, controller-orchestrated fabric
  management and Group-Based Policy Analytics are in Cisco Switching Advantage only, as
  subscription features through Catalyst Center. Essentials covers SWIM, Plug and Play, the
  health dashboards and basic compliance through Catalyst Center or the Meraki dashboard. On the
  device, Advantage adds VRF, VXLAN, LISP, SGT, MPLS and BGP EVPN ("Flexible network
  segmentation") over Essentials' Layer 2, OSPF and 802.1X [1].
- **Wireless:** on premises, "SD-Access and Network Health insights" and "Flexible network
  segmentation" (VXLAN, wireless fabric) are in Cisco Wireless Advantage only [3].
- **Assurance** features are split between the same tiers; see
  [catalyst-center.md](catalyst-center.md#licensing).
- **Platforms:** all Catalyst 9000 switches (new orders exclude the off-sale C9500-12Q, -16X,
  -24Q, -40X and C9400 Sup-1), C9350, C9550 and C9610; the Cisco Wireless and Wi-Fi 6E APs; the
  9800 and CW9800 controllers [2]. The C9610 core licence is Cisco Switching Advantage only
  (LIC-CS-CO-MO-A) [2].
- **Expiry:** features on the switch keep working; management through Catalyst Center or the
  Meraki dashboard and the included support stop [2].
- **Minimum release** for unified switching licences: the three Cisco documents disagree (‡, see
  [Open items](#open-items)) [1], [2], [4].

**Switching: network stack and Catalyst or DNA subscription.** A perpetual Network Essentials or
Network Advantage licence on the switch plus a Cisco Catalyst or Cisco DNA subscription of the
same tier for 3, 5 or 7 years; SD-Access needs Advantage. Which features each tier gates on a
series is recorded in the feature gates of [campus-switch.md](campus-switch.md#access)
("Licence for A3"). A Catalyst Advantage subscription includes ISE Advantage endpoint licences:
10 per licence on the 9300 and 9500, 40 on the 9400 and 9600; a DNA subscription includes none
[4].

**Wireless: Cisco DNA for Wireless.** The wireless counterpart is named Cisco DNA, not Catalyst:
term licences per AP in Essentials, Advantage and Premier tiers, each On-Prem (AIR-DNA-E, -A,
-P) or Cloud (AIR-DCL-E, -A, -P), with a perpetual wireless network stack in Essentials and
Advantage (AIR-DNA-NWSTACK-E, -A); Premier carries an ISE add-on (listed as "ISE Base and PLS")
and a Stealthwatch add-on [5]. SD-Access wireless needs Advantage, as in the unified
tiers above.

**Services included in the subscription.** The Advantage tiers bundle services that are also
sold on their own; Secure Client is not bundled. The details are in each service's file:

| Service | Unified licensing | Catalyst or DNA subscription (switching), Cisco DNA for Wireless | Otherwise |
|---|---|---|---|
| Cisco ISE | Not listed per tier; the Networking Subscription names ISE among the entitlements that stop when it lapses, "where applicable" [2] | ISE Advantage endpoint licences with Catalyst Advantage only, not on the Catalyst 9200; none with DNA Advantage [4], [6]; an ISE add-on with Cisco DNA Premier for Wireless [5] | Sold on its own; see [ise.md](ise.md#licensing) |
| Cisco Spaces | Spaces Essentials with Cisco Wireless Essentials and Advantage; Spaces Advantage with Cisco Wireless Advantage [3]; the Spaces Connector on the switch with Cisco Switching Advantage [1] | Spaces Extend with Catalyst or DNA Advantage, on the Catalyst 9300 and 9400 [6] | Sold on its own; see [spaces.md](spaces.md#licensing) |
| Cisco ThousandEyes | Not listed in the switching or wireless matrix; named among the entitlements, "where applicable" [2] | Network and Application Synthetics with Catalyst or DNA Advantage, on the Catalyst 9300 and 9400 [6] | Sold on its own; see [thousandeyes.md](thousandeyes.md#licensing) |
| Cisco Secure Client | Not included | Not included | Licences per unique user; see [secure-client.md](secure-client.md#licensing) |

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| Catalyst Center | Design, automation, policy and assurance for every fabric site [7] | 3.3.x, controlled availability; DN3 or DN4 appliances or a virtual appliance [8], [9] | [catalyst-center.md](catalyst-center.md) |
| Cisco ISE | Authentication and group-based policy (scalable groups, SGTs) [7] | ISE 3.0 to 3.5.x are compatible with Catalyst Center 3.3.2 [10] | [ise.md](ise.md) |
| Fabric switches | Edge, border, control plane, extended node; see [Fabric roles by level](#fabric-roles-by-level) | Catalyst 9000 and C9000 Smart Switches [10] | [campus-switch.md](campus-switch.md) |
| Fabric wireless | Fabric WLC or embedded wireless on a fabric switch; fabric-mode APs tunnel client traffic in VXLAN to their edge node [7] | Catalyst 9800 and CW9800 controllers on IOS XE 16.12.x to 26.2.x, by model [10] | [campus-wlan.md](campus-wlan.md#access-controllers) |
| Cisco Spaces | Location services and IoT on the access points: BLE gateway, asset tracking, occupancy | Cloud service | [spaces.md](spaces.md) |
| Cisco ThousandEyes | Synthetic tests from agents hosted on Catalyst switches; feeds Catalyst Center Assurance | Cloud service; Enterprise Agent on the switch | [thousandeyes.md](thousandeyes.md) |
| Cisco Secure Client | Endpoint agent: 802.1X supplicant (Network Access Manager) and ISE posture | Secure Client 5.1 | [secure-client.md](secure-client.md) |
| Cisco Secure Network Analytics | Flow analytics: identifies users and devices behind flows through ISE, and quarantines through ISE ANC | 7.6.1; hardware or Virtual Edition appliances | [secure-network-analytics.md](secure-network-analytics.md) |

## Feature names

The vendor's own names for its features, so that a name from a brochure or a tender can be found.
The sources are in the linked sections.

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | SD-Access | The fabric: LISP, VXLAN and group policy, run by Catalyst Center | [Overlay](#overlay) |
| LAN | TrustSec, SGT, SGACL | Policy by group: the tag of a group, and the rules between groups | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | Fabric in a Box | Border, control plane and edge on one switch or stack | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Extended node | Layer 2 switch attached to a fabric edge node | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | SD-Access transit | Joins fabric sites and keeps the group tag | [Transits](#transits) |
| LAN | Common Policy | Exchange of groups between ISE and Cisco ACI | [ACI integration (Common Policy)](ise.md#aci-integration-common-policy) |
| LAN | StackWise, StackWise Virtual | Stacking of access switches; two larger switches run as one | [Access](campus-switch.md#access) |
| LAN | StackPower | Shares power supplies in a stack | [Access](campus-switch.md#access) |
| LAN | UPOE, UPOE+ | PoE of 60 W and 90 W per port | [Ports and PoE](campus-switch.md#ports-and-poe) |
| WLAN | FlexConnect | The access point switches traffic locally | [Forwarding](campus-wlan.md#forwarding) |
| WLAN | RRM, AI-enhanced RRM | Channel, width and power, on the controller or computed in Cisco's cloud | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | Flexible radio assignment (FRA) | Moves a redundant radio to another band or task | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | CleanAir, event-driven RRM | Detects interference and changes the channel within 30 seconds | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | FastLocate | Locates clients from data packets, not only probes | [Location](campus-wlan.md#location) |
| WLAN | Cisco Spaces | Cloud service for location and IoT | [spaces.md](spaces.md) |
| Security | Easy Connect (PassiveID) | Learns the wired user from the Active Directory login | [Endpoint authentication](ise.md#endpoint-authentication) |
| Security | IBNS 2.0 | Port authentication framework of the switches | [Endpoint authentication](campus-switch.md#endpoint-authentication) |
| Security | Identity PSK | One Wi-Fi key per device or group | [Endpoint authentication](campus-wlan.md#endpoint-authentication) |
| Security | NEAT | A compact switch authenticates to the switch above | [Infrastructure device authentication](campus-switch.md#infrastructure-device-authentication) |
| Security | SISF | Device tracking on switches, the basis of first-hop security | [First-hop security](campus-switch.md#first-hop-security) |
| Security | AI Endpoint Analytics | Classifies endpoints and detects spoofing, in Catalyst Center | [Endpoint identification](catalyst-center.md#endpoint-identification) |
| Security | Multi-factor classification (MFC) | Endpoint attributes of ISE for authorization rules | [Endpoint identification](ise.md#endpoint-identification) |
| Security | pxGrid | Shares sessions and groups of ISE with other products | [pxGrid](ise.md#pxgrid) |
| Security | Adaptive Network Control (ANC) | Quarantines an endpoint from ISE | [Threat containment](ise.md#threat-containment) |
| Security | aWIPS | Detects wireless attacks | [WLAN security](campus-wlan.md#wlan-security) |
| Application | NBAR2, AVC | Recognises applications | [Application recognition](campus-switch.md#application-recognition) |
| Application | Fastlane+ | Schedules the uplink of clients that report their buffers | [Queuing and scheduling](campus-wlan.md#queuing-and-scheduling) |
| Application | Air Time Fairness | Shares airtime by percentage | [Queuing and scheduling](campus-wlan.md#queuing-and-scheduling) |
| O&M | Plug and Play (PnP) | First configuration of a new device | [Zero-touch onboarding](catalyst-center.md#zero-touch-onboarding) |
| O&M | Catalyst Assurance | Health of clients, devices and applications | [Monitoring and troubleshooting](catalyst-center.md#monitoring-and-troubleshooting) |
| O&M | Global Overview | Page in the Meraki dashboard that also shows Catalyst Centers | [Several Catalyst Centers](catalyst-center.md#several-catalyst-centers) |
| O&M | Tracked clients | Reports when a listed client connects or disconnects | [Client health](catalyst-center.md#client-health) |
| O&M | Intelligent Capture | Packet and spectrum capture by access points | [Intelligent Capture](catalyst-center.md#intelligent-capture) |
| O&M | AI Network Analytics | Baselines and comparisons from Cisco's cloud | [AI Network Analytics](catalyst-center.md#ai-network-analytics) |
| O&M | Machine Reasoning Engine | Works through the cause of an issue | [Issues and events](catalyst-center.md#issues-and-events) |
| O&M | ThousandEyes | Tests from agents on switches | [thousandeyes.md](thousandeyes.md) |
| O&M | Cisco AI Assistant | The assistant in Catalyst Center | [AI assistant](#ai-assistant) |

## LAN

### Overlay

SD-Access runs LISP ([lisp.md](../../techniques/lisp.md)) for the control plane and VXLAN
([vxlan.md](../../techniques/vxlan.md)) for the data plane. Cisco recommends LISP Pub/Sub for
all new fabrics over the original LISP/BGP [7].

### Fabric roles by level

A fabric site has its own control plane, border and edge nodes, and for wireless a fabric WLC
dedicated to the site [7]. The table places each role on the
[switch levels](../../scenarios/network-design.md#switch-levels); the series that can carry
each role are in the SD-Access rows of the gate tables in
[campus-switch.md](campus-switch.md) ([Chassis ladder](campus-switch.md#chassis-ladder),
[Distribution and core](campus-switch.md#distribution-and-core), [Access](campus-switch.md#access)).

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Edge node | A3 | Access switch in Layer 3 routed access: registers endpoints with the control plane, holds the anycast gateway [7] | Dual-homed endpoints are active/standby only [7] |
| Control plane node | D or C | LISP map server and map resolver: the host tracking database of the site [7] | Two per site for redundancy, of the same type; at most two with fabric wireless [7]. Usually colocated with the border; a dedicated node where clients roam often [7] |
| Border node, Layer 3 | D or C | Exit of the fabric site: external (gateway of last resort), internal (registers known prefixes such as the data center) or both [7] | Most deployments use the external type; at most four external borders per site [7] |
| Border node, Layer 2 | D or C | Hands a fabric segment to a traditional VLAN, for migration or a gateway outside the fabric [7] | A dedicated device, not colocated with other roles [7] |
| Fabric in a Box | A3, D or C | Border, control plane, edge and optionally embedded wireless on one switch, stack or StackWise Virtual pair [7] | Small sites; see [Site models](#site-models) |
| Intermediate node | Any routed switch | Underlay between fabric roles, such as distribution between core borders and access edges [7] | No VXLAN, LISP or SGT support needed; MTU of at least 1550 bytes, 9100 recommended; does not count as a fabric device [7] |
| Extended node (classic, policy, supplicant-based) | Below A3 | Layer 2 switch on a single edge node; a policy extended node adds SGT tagging and enforcement, a supplicant-based node onboards with 802.1X EAP-TLS [7] | Supplicant-based: Catalyst 9200 and 9300 [7] |
| Transit control plane node | D or C | Carries site prefixes between fabric sites over an SD-Access transit [7] | Dedicated, never colocated with another role; out of the data path; up to four with LISP Pub/Sub, two with LISP/BGP [7] |
| Fabric WLC | Services block | Controls fabric-mode APs and registers wireless clients with the control plane nodes [7] | Within 20 ms RTT of its APs; a site behind a slower WAN needs its own WLC [7] |
| Embedded wireless | On a fabric switch | Catalyst 9800 controller on a fabric switch, in any fabric role [8] | At most two embedded controllers per site [7]; capacity in [Fabric scale](#fabric-scale) |

### Virtual networks

Catalyst Center can build a fabric that segments by virtual network only, for a fabric at
distribution that connects downstream to a Layer 2 switching domain [8].

### Wired policy enforcement

Group-based policy (SGTs) needs ISE. An endpoint gets its group from the ISE authorization rule
that matches its session; see [ise.md](ise.md#policy-model).

### Data center handoff

An SD-Access site reaches the data center through an external border over an IP-based transit:
VRF-lite and BGP, automated by Catalyst Center on the border. The transit carries no SGT [7].
Toward a Cisco ACI data center the two fabrics stay independent, and three things are built
separately:

| Plane | How | Where |
|---|---|---|
| Routing | Each VN is handed off as its own VRF with eBGP (VRF-lite) [11], and reaches ACI on an L3Out [12] | Border configuration from Catalyst Center; L3Outs in APIC |
| Groups and bindings | ISE's ACI connection: DC groups and their bindings to the borders over SXP, campus groups to ACI as external EPGs [12] | [ise.md](ise.md#aci-integration-common-policy), [aci.md](aci.md#ise-integration-common-policy) |
| Policy | The campus policy in Catalyst Center, contracts in APIC [12] | Each controller |

- **NX-OS VXLAN EVPN data center: no automatic group exchange.** The Common Policy validation
  (ISE 3.4 Patch 1) connects ISE to no NX-OS VXLAN EVPN fabric and to none of its security
  groups ([nxos-gpo.md](nxos-gpo.md)): ISE learns data center groups only through its ACI
  connector, and its other connectors read workloads from vCenter, AWS, Azure and GCP [12].
  Toward NX-OS the routing handoff is the same VRF-lite and eBGP per VN [7].
- **What Catalyst Center configures on the border.** The Layer 3 handoff makes the border's
  external interface an 802.1Q trunk with one VLAN and SVI per VN on a switch, or a
  subinterface per VN on a router, with eBGP per VN [13], [11]. Per external interface and VN
  you enter the VLAN ID, and either pick an IP pool from which Catalyst Center assigns the /30s,
  or enter the local and peer addresses yourself, not both [13], [11]. No access or routed port
  is offered, so a peer that cannot be changed must accept an 802.1Q trunk; matching its VLANs
  and addresses is done by entering them by hand. The peer side, including any route leaking
  to shared services, is configured manually [11].
- **The handoff is VRF-lite only.** Over an IP-based transit the border hands each VN off as
  its own 802.1Q VLAN with eBGP, one session per VN [7], [11]. The border cannot terminate an
  MPLS circuit [7]. A single multiprotocol BGP session for all VNs is possible only on a peer
  beyond the border, such as an MPLS provider edge, which still receives one VLAN per VN from
  the border; SD-WAN, GRE, DMVPN and IPsec peers are fed the same way [7]. Only the SD-Access
  transit carries VNs natively, and it connects SD-Access sites only [7].
- **Campus to DC is enforced on the border.** The border learns DC bindings over SXP as a
  listener of the ISE PSNs, one connection per VN sourced from a loopback in that VN, and
  enforces SGACLs on the handoff SVIs toward the DC with `cts role-based enforcement vlan-list`
  [12]. With these bindings the borders filter traffic from the campus toward the ACI data
  center [12].
- **A DC core between the fabrics.** A Nexus 9000 in NX-OS mode forwards SGT-tagged packets
  without stripping or changing the tag but does no SGT enforcement [14], so a DC core running
  VRF-lite between the border and the ACI border leaves is transit only.
- **Routing automation (NDO).** Nexus Dashboard Orchestrator 4.4 can automate the routing
  plane: it reads the VNs from Catalyst Center with read-only access, creates a "shadow" VRF and
  L3Out per VN in tenant `common` with a contract to the DC VRF's vzAny, and leaks the chosen
  DC subnets into it [15]. It provisions only ACI; devices in between (an IPN) are configured
  from its sample configuration [15]. Limits: limited availability, up to 32 VNs, up to two
  ACI fabrics, up to 10 ACI VRFs per VN, no multicast, no IPv6 automation, and when a VN maps
  to several ACI VRFs only non-overlapping prefixes can be shared [15]. It shares no groups;
  ISE does that.

## WLAN

### Control model

Fabric wireless uses a fabric WLC or embedded wireless on a fabric switch [7]: Catalyst 9800
and CW9800 controllers [10]. The controller models and their scale are in
[campus-wlan.md](campus-wlan.md#access-controllers), their latency to the access points in
[Latency](campus-wlan.md#latency) and their SSO pairs and backup controllers in
[High availability](campus-wlan.md#high-availability).

### Forwarding

Which forwarding mode each design uses; the modes are in
[campus-wlan.md](campus-wlan.md#forwarding), CAPWAP in
[techniques/capwap.md](../../techniques/capwap.md).

- **Fabric site:** fabric wireless, with client data in VXLAN from the AP to its edge node and
  CAPWAP for control only; see [Fabric wireless](#fabric-wireless). Cisco recommends it over an
  over-the-top design [7].
- **Over the top:** local-mode APs tunnel client data in CAPWAP across the fabric to a
  controller outside it, for a migration [7].
- **Remote and branch sites without a controller:** FlexConnect, with data switched at the AP,
  managed over the WAN within 300 ms round trip [19]. Local authentication keeps clients
  working when the WAN is down; see
  [campus-wlan.md](campus-wlan.md#forwarding).

### Fabric wireless

Fabric wireless splits the two CAPWAP channels across different paths [7]. CAPWAP itself, and
the over-the-top and local forwarding modes, are in
[techniques/capwap.md](../../techniques/capwap.md).

- **Control stays CAPWAP.** Fabric APs join the fabric WLC as local-mode APs over a CAPWAP
  control tunnel. The WLC registers wireless clients with the LISP control plane nodes.
- **Data moves to VXLAN.** Client data does not go to the WLC. The fabric AP encapsulates it
  in VXLAN to its first-hop fabric edge node, which gives wireless clients the anycast
  gateway and group policy that wired clients get. Traffic then takes the best path across
  the fabric to its destination. Fabric APs must connect directly to a fabric edge or
  extended node.
- **Roaming.** The control plane tracks the client across edge nodes; see
  [Roaming](#roaming).
- **Over the top.** In an over-the-top design, CAPWAP tunnels cross the fabric as ordinary
  traffic to a WLC outside it. It gives up common wired and wireless segmentation and subnets
  and the distributed data plane, and suits a migration; Cisco recommends fabric wireless [7].
- **Shared controller.** In Catalyst Center 3.3.2 a Catalyst 9800 controller can be shared by
  up to 16 fabric sites, as a beta feature [16].

**The access tunnel.** Cisco calls the VXLAN tunnel between a fabric AP and its edge node the
*access tunnel*:
- **Endpoints and port.** It runs on UDP 4789 [17]. It always ends on a fabric edge node. An
  AP behind an extended node or policy extended node tunnels to the edge node that the
  extended node uplinks to [17].
- **Payload and header.** The AP converts the client's 802.11 frame to 802.3 and encapsulates
  it in VXLAN, encoding the client's VNI and SGT. The AP inserts the SGT into the VXLAN
  header, so segmentation is kept up to the access point [17].
- **Where the client's VNI comes from.** Catalyst Center provisions each wireless pool on the
  WLC with its Layer 2 VNID [17].
- **How the tunnel is built** (Cisco lab, IOS XE 17.12) [18]:
  1. The AP gets its address by DHCP in INFRA_VN, which uses Layer 3 instance ID 4097.
     INFRA_VN is tied to the global routing table, so the WLC reaches the APs without route
     leaking [7].
  2. The edge node registers the AP's IP and MAC with the control plane node.
  3. The WLC queries the control plane node and learns that the AP sits behind a fabric
     node, then registers the AP's radio MAC with metadata that marks it as an AP.
  4. The control plane node passes that metadata to the edge node, which creates the access
     tunnel.
- **QoS.** The AP maps the client's 802.11e UP or DSCP to the outer DSCP. The edge node copies
  that DSCP into the fabric VXLAN header it builds next [17]. The end-to-end view is in
  [Classification and marking](#classification-and-marking).
- **Policy.** SGT- and VRF-based policy for fabric SSIDs is applied at the edge node, as for
  wired clients [17]. For a fabric SSID, all security policy is enforced at the edge node, not
  at the access point [7]:
  - Traffic between two clients on the same AP and VLAN also goes to the edge node and back.
  - The WLC's own peer-to-peer blocking on the WLAN has no effect. To block peer-to-peer
    traffic, use an SGACL that denies traffic from an SGT to the same SGT. The edge node
    downloads it from ISE [7], [17].
  - Without the fabric, the controller or the AP enforces instead; see
    [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement).
- **Fabric tunnels.** Between fabric nodes, SD-Access carries the SGT in a modified VXLAN-GPO
  header: 16 reserved bits become the group field, for up to 64,000 SGTs [7]. The layout is
  in [techniques/vxlan.md](../../techniques/vxlan.md).

### Roaming

Roaming between controllers outside a fabric (mobility groups, anchors, fast transition) is in
[campus-wlan.md](campus-wlan.md#roaming). In a fabric site:

- **How the fabric follows the client.** The WLC registers each client's MAC address, SGT and
  Layer 2 VNI with the control plane nodes [7]. A roam between two APs on the same edge node
  updates only that node's tables. A roam to an AP behind another edge node also updates the
  control plane with the client's new RLOC [19].
- **What the client keeps.** Subnets stretch across the fabric site, so the client keeps its
  address, segment and policy [7].
- **Layer 2 only.** Intersubnet (Layer 3) roaming is not supported in SD-Access; roaming
  between controllers in a fabric is Layer 2 mobility, since the VLAN is stretched across the
  fabric [19].
- **Policy profiles.** Seamless roaming across different policy profiles of one WLAN is not
  supported in a fabric [19].
- **Fast roaming.** 802.11r, OKC and the other key-caching methods are set on the WLAN; see
  [campus-wlan.md](campus-wlan.md#roaming).

### Wireless policy enforcement

For a fabric SSID the edge node enforces; see [Fabric wireless](#fabric-wireless). Without the
fabric, where the controller or the access point enforces, by AP mode, and the scale are in
[campus-wlan.md](campus-wlan.md#wireless-policy-enforcement).

### RF optimization

- **On the controller.** RRM (channel, power, bandwidth, coverage holes, flexible radio
  assignment) runs on the RF group leader among the Catalyst 9800 controllers, and client
  steering (band select, load balancing, 802.11k and 802.11v, optimized roaming) on each WLAN
  [19]; see [campus-wlan.md](campus-wlan.md#rf-optimization).
- **Across products: AI-enhanced RRM.** Catalyst Center relays the controllers' RF telemetry to
  Cisco's AI Analytics Cloud, where channel, power, bandwidth and FRA are computed; Catalyst
  Center then acts as RF group leader and pushes the changes [19], [22]. It needs the AI Network
  Analytics package (Advantage) and HTTPS from Catalyst Center to the Cisco cloud; the releases
  and AP models are in [campus-wlan.md](campus-wlan.md#rf-optimization).

### Power saving

Device features only: client power save (U-APSD, TWT, BSS max idle period) and AP power save
(calendar-driven low-power profiles, PoE policies) on the Catalyst 9800 and its APs; see
[campus-wlan.md](campus-wlan.md#power-saving). Catalyst Center reports PoE and energy; see
[catalyst-center.md](catalyst-center.md#other-views).

### Location

The APs measure (RSSI, FTM, UWB), the controller relays, and Cisco Spaces computes and shows
the location: see [campus-wlan.md](campus-wlan.md#location) and
[spaces.md](spaces.md#location). Spaces comes with the wireless licences under unified
licensing (Spaces Essentials or Advantage) or is bought on its own; see
[Business model](#business-model).

### IoT

The APs' BLE and 802.15.4 radios and hosted IOx applications act as gateways, configured by
Cisco Spaces IoT Service through the controller and the Spaces connector: see
[campus-wlan.md](campus-wlan.md#iot) and [spaces.md](spaces.md#iot). The IoT Service needs a
Spaces licence that includes it (Smart Operations, Advantage, Unlimited or Premier); see
[spaces.md](spaces.md#licensing).

## NAC

### Deployment

Cisco ISE provides authentication and group-based policy [7]. Its deployment models,
platforms, scale and placement are in [ise.md](ise.md#deployment-models).

### How policy reaches the network devices

See [ise.md](ise.md#how-policy-reaches-the-network-devices).

### Policy model

In SD-Access the groups, contracts and matrix are written in Catalyst Center and served to the
devices by ISE ([catalyst-center.md](catalyst-center.md#policy-model)); the authorization rules
that assign the groups, and the matrix semantics, are in [ise.md](ise.md#policy-model).

## Security

Each product's part is in its own file under `## Security`; this part holds what spans
products.

### Endpoint authentication

- **Methods and policy.** ISE runs the policy sets, methods (including TEAP chaining), failure
  handling and RADIUS hardening ([ise.md](ise.md#endpoint-authentication)).
- **Enforcement.**
  - Catalyst 9300: IBNS 2.0 concurrent 802.1X, MAB and web authentication, host modes,
    critical VLAN when ISE is unreachable
    ([campus-switch.md](campus-switch.md#endpoint-authentication)).
  - Catalyst 9800: 802.1X, MAB, identity PSK and central web authentication
    ([campus-wlan.md](campus-wlan.md#endpoint-authentication)).
  - Secure Client NAM: the supplicant, with EAP chaining over EAP-FAST
    ([secure-client.md](secure-client.md#endpoint-authentication)).
- **Access modes in a fabric.** Catalyst Center sets one authentication template per fabric
  site (Closed, Low Impact, Open or None), and can change it hitlessly
  ([catalyst-center.md](catalyst-center.md#endpoint-authentication)).
- **RadSec across the solution.** The three products differ:
  - ISE 3.5 documents RADIUS over DTLS only ([ise.md](ise.md#endpoint-authentication)).
  - The Catalyst 9800 supports only DTLS ([campus-wlan.md](campus-wlan.md#endpoint-authentication)).
  - The Catalyst 9300 supports TLS and DTLS, but receives CoA on the authentication channel
    only over TLS ([campus-switch.md](campus-switch.md#endpoint-authentication)).

  A Cisco-only RadSec design therefore runs DTLS end to end, with CoA on its own port.
- **Other vendors' devices.** ISE serves them through network device profiles; guest, BYOD
  and posture need RFC 5176 CoA and URL redirect, or the Auth VLAN on wired devices
  ([ise.md](ise.md#endpoint-authentication)).
- **Private 5G.** ISE authorizes Cisco Private 5G devices through the 5G core's SMF
  ([ise.md](ise.md#endpoint-authentication)).

### Endpoint identification

Three products classify endpoints, with the same four multifactor labels:
- **ISE profiling.** From probes and the switch and controller device sensors, with anomaly
  detection against MAC spoofing ([ise.md](ise.md#endpoint-identification),
  [campus-switch.md](campus-switch.md#endpoint-identification),
  [campus-wlan.md](campus-wlan.md#endpoint-identification)).
- **AI Endpoint Analytics.** In Catalyst Center: NBAR deep packet inspection on Catalyst 9000
  switches, and a trust score that it publishes to ISE
  ([catalyst-center.md](catalyst-center.md#endpoint-identification)).
- **Secure Network Analytics.** It takes sessions and SGT bindings from ISE to name the users
  and devices behind flows
  ([secure-network-analytics.md](secure-network-analytics.md#endpoint-identification)).

### Posture

ISE Premier with the Secure Client posture module (agent or stealth), the temporal agent, or
agentless posture, in which ISE logs on to the endpoint and runs a plug-in; plus MDM
compliance; see [ise.md](ise.md#posture) and
[secure-client.md](secure-client.md#posture).

### Guest and BYOD onboarding

ISE hosts the guest and BYOD portals and its own certificate authority; the network device
redirects and applies the CoA ([ise.md](ise.md#guest-and-byod-onboarding),
[campus-wlan.md](campus-wlan.md#endpoint-authentication)). The BYOD flow does not work through
the Secure Client NAM ([secure-client.md](secure-client.md#endpoint-authentication)).

### Infrastructure device authentication

- **Switches.** A compact switch authenticates to its upstream switch with NEAT
  ([campus-switch.md](campus-switch.md#infrastructure-device-authentication)); in a fabric,
  the supplicant-based extended node does this with EAP-TLS
  ([Fabric roles by level](#fabric-roles-by-level)).
- **APs** authenticate to their switch port with EAP-FAST, EAP-TLS or PEAP
  ([campus-wlan.md](campus-wlan.md#infrastructure-device-authentication)).
- **Rogue APs** are detected by the APs and the controller (same file).

### Link encryption

MACsec on the Catalyst 9300, switch to host and switch to switch
([campus-switch.md](campus-switch.md#link-encryption)). The switch-to-host case is not
supported in SD-Access deployments, so in this solution MACsec applies to switch-to-switch
links, or to a campus without the fabric. The standards and the interoperability checks (MKA
version, cipher suite) are in [macsec.md](../../techniques/macsec.md).

### First-hop security

SISF device tracking, IPv6 first-hop security, dynamic ARP inspection and IP source guard on
the Catalyst 9300; see [campus-switch.md](campus-switch.md#first-hop-security). The
standards they map to are in [first-hop-security.md](../../techniques/first-hop-security.md).

### WLAN security

WPA3 (SAE, OWE, Suite-B-192), protected management frames and aWIPS on the Catalyst 9800;
Catalyst Center sets the aWIPS policy; see
[campus-wlan.md](campus-wlan.md#wlan-security).

### Threat containment

ISE's Adaptive Network Control quarantines, reauthenticates, bounces or shuts the port of an
endpoint. An administrator triggers it, or another product over pxGrid: Secure Network
Analytics, AI Endpoint Analytics, or the Threat-Centric NAC adapters
([ise.md](ise.md#threat-containment),
[secure-network-analytics.md](secure-network-analytics.md#threat-containment),
[catalyst-center.md](catalyst-center.md#endpoint-identification)).

## WAN

### Transits

An IP-based transit hands off to native IP with VRF-lite and BGP, which Catalyst
Center automates on the border; it does not carry SGTs. An SD-Access transit carries VXLAN with
VRF and SGT between sites, is used only in SD-Access for Distributed Campus, needs the transit
control plane nodes and jumbo frames, and its fabric sites must all run the same control plane
(LISP Pub/Sub or LISP/BGP) [7]. It does not join a Meraki cloud fabric, which runs BGP EVPN; use
an IP-based transit there ([Transits](meraki-campus-solution.md#transits)).

## Application experience

### Application recognition

NBAR2 recognises applications at the edge of the path: on the fabric edge node's downlinks for
wired clients [7]; on the Catalyst 9800 for local-mode SSIDs, and on the AP for FlexConnect and
fabric SSIDs [19]. Catalyst Center keeps the application list the same on all of them: one
application registry, custom applications pushed with the policy, and protocol-pack updates on
the devices that run CBAR [13]. The 9800 and its APs can also join an SD-AVC service per
locally switched WLAN, which collects application data from many devices and distributes
protocol packs [19]. Per device: [campus-switch.md](campus-switch.md#application-recognition),
[campus-wlan.md](campus-wlan.md#application-recognition),
[catalyst-center.md](catalyst-center.md#application-recognition).

### Classification and marking

- **Trust boundary**: wired traffic is classified and marked on the edge node's downlinks, by
  NBAR2 or by trusting the CoS or DSCP it arrives with; wireless traffic is marked at the fabric
  AP by SSID [7]. From IOS XE 17.4.1 the AP trusts the client's upstream DSCP by default [19].
- **Across the fabric**: the edge node copies the marking of wired and wireless traffic into the
  outer IP header of the VXLAN packet, so every fabric node queues on it [7]; for fabric
  wireless, through the access tunnel (see [Fabric wireless](#fabric-wireless)).
- **Class model**: Catalyst Center's default application policy sets one class model for wired
  and wireless, with twelve classes from the Cisco Enterprise Medianet QoS design [13] (table in
  [catalyst-center.md](catalyst-center.md#application-policy)). It marks broadcast video CS5,
  signaling CS3 and scavenger CS1 [13]; RFC 4594 gives broadcast video CS3 and signaling CS5
  [20], and RFC 8622 moves low-priority data from CS1 to LE (DSCP 1) [21].

### Queuing and scheduling

Each device queues with its own built-in model on every uplink from the edge node to the border
nodes [7]; the queues, buffers and drop thresholds are in
[campus-switch.md](campus-switch.md#queuing-and-scheduling) and
[campus-wlan.md](campus-wlan.md#queuing-and-scheduling).

### Application policy

Catalyst Center writes one application policy per site for the wired devices and one per site
and SSID for the wireless, and turns it into each device's QoS configuration [13]; for wireless
it pushes the marking policy only [13]. See
[catalyst-center.md](catalyst-center.md#application-policy).

**Priority users (VIPs).** The documents read have no VIP type. The parts are:

- **Priority.** ISE returns a QoS policy or rate limit for the user, which the controller applies to
  that client. The limits, such as dropped TCP packets on some SSIDs and rules per flow instead of
  per client in the fabric, are in [campus-wlan.md](campus-wlan.md#application-policy) and
  [campus-wlan.md](campus-wlan.md#queuing-and-scheduling). It raises priority and reserves no
  airtime.
- **Watching.** Catalyst Assurance keeps a list of tracked clients. It reports when one connects or
  disconnects, not when its experience is poor; see
  [catalyst-center.md](catalyst-center.md#client-health).

## O&M

### Management platform

Catalyst Center provides design, automation, policy and assurance for every fabric site [7],
on DN3 or DN4 appliances or a virtual appliance [8], [9]. Its platforms, scale and latency are
in [catalyst-center.md](catalyst-center.md).

### Zero-touch onboarding

Catalyst Center onboards switches and access points with Plug and Play; see
[catalyst-center.md](catalyst-center.md#zero-touch-onboarding).

### Monitoring and troubleshooting

Catalyst Assurance, part of Catalyst Center, monitors devices, clients, applications, network
services and the fabric; see
[catalyst-center.md](catalyst-center.md#monitoring-and-troubleshooting). ThousandEyes agents on
the switches add network, DNS and BGP tests, with or without Catalyst Center; see
[thousandeyes.md](thousandeyes.md#monitoring-and-troubleshooting).

### AI assistant

Catalyst Center has its own AI Assistant; AI Canvas in Cisco Cloud Control works across Cisco's
products.

| Question for the design | Answer |
|---|---|
| What does it do? | Answers questions, investigates faults and recommends the next steps |
| Does it change the network? | The AI Assistant recommends; AI Canvas can run a workflow once an operator confirms it |
| Cloud or on premises? | Both need Cisco's cloud, also with an on-premises Catalyst Center |
| Where does the data go? | Mainly to the United States, for the AI Assistant wherever the customer is |
| What does it cost? | No licence of its own; the answers depend on the tier of the features behind them |

- **Ask the customer about the data location first.** Where network data may not leave the country,
  leave both out; Catalyst Assurance on site does the analysis.
- **Do not plan AI Canvas outside the United States** until Cisco releases it there.
- **Opt out of training in writing** if the customer wants it: the permission is on by default,
  although Cisco does not use it today.

Details and sources are in [catalyst-center.md](catalyst-center.md#ai-assistant).

## Sizing

### Site models

Cisco's design strategy is fewer, larger fabric sites; survivability, availability, endpoint
count, services and geography decide where to split [7]. The site models are guidelines, not
device limits [7]:

| Model | Endpoints | APs | Fabric nodes | Control plane nodes | Border nodes | Typical network | Catalyst Center |
|---|---|---|---|---|---|---|---|
| Fabric in a Box | under 1,000 | under 50 | — | 1 | 1 external | One switch stack or StackWise Virtual pair; embedded wireless | — |
| Small | under 10,000 | under 500 | under 100 | 2 | 2 external | Collapsed core with border and control plane on the core pair; dedicated WLCs on a services block | — |
| Medium | under 50,000 | under 2,500 | under 500 | 2 to 6 (2 with fabric wireless) | 2 external | Three-tier; border and control plane colocated or separate; WLC HA SSO pair | Large at least, possibly extra large |
| Large | up to 100,000 | up to 10,000 | under 1,200 | 2 to 6 (2 with fabric wireless) | 2 to 4 (2 internal, 2 external) | Three-tier; dedicated border and control plane pairs; several WLC HA SSO pairs; under 1,000 IP pools | Extra large at least, possibly a 3-node cluster |

Source: [7], "SD-Access site reference models", Tables 1 to 4. The Catalyst Center sizes are
in [catalyst-center.md](catalyst-center.md#scale). **SD-Access for Distributed Campus** joins
independent fabric sites, such as the buildings of a large campus, over an SD-Access transit
with campus-like latency and jumbo frames [7].

### Fabric scale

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

### Design limits

- At most two control plane nodes per fabric site when the site has fabric wireless, because a
  WLC holds LISP sessions with two control plane nodes only [7].
- At most four external border nodes per site; internal borders are limited only by the site's
  fabric devices [7].
- At most two embedded wireless controllers per site; use appliance or virtual WLCs where more
  are needed [7].
- Fabric WLC within 20 ms RTT of its APs [7].
- MTU of at least 1550 bytes on every underlay link, 9100 recommended and provisioned by LAN
  Automation; VXLAN adds 50 bytes [7].
- Fabric zones of at most 600 fabric devices above 1,200 devices per site [8]; see
  [catalyst-center.md](catalyst-center.md#scale).
- Catalyst Center 3.3.2 does not support security service insertion on 9500X and 9600 Sup-2
  borders, C9350 edges or Fabric in a Box, or C9550 and C9610 borders or Fabric in a Box
  [16].

## Open items

- **Unified switching licence, minimum release (‡).** The Networking Subscription data sheet
  gives IOS XE 17.18.1 [2]; the switching licensing feature matrix says support for Catalyst
  switches "was introduced in IOS XE 26.2.1" [1]; the Catalyst 9600 ordering guide lists
  26.2.1, 17.18.5 and 26.1.3 [4].
- **ISE and ThousandEyes under unified licensing.** The Networking Subscription names both only
  "where applicable" [2]; no after-sales document read gives the quantity included per
  Cisco Switching or Cisco Wireless licence.
- **Embedded wireless on Catalyst 9300X, 9400X and C9550.** The compatibility matrix lists
  embedded wireless on these series [10], but the data sheet's embedded wireless table gives
  no capacity for them [8].

## References

[1] "Cisco Switching Licensing Feature Matrix," Cisco, Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/switching-licensing-feature-matrix.html (accessed 2026-12-06). Verification: the Essentials and Advantage columns (ticks are images; read them in the linked PDF, C83-5102906-01 10/26): "Fabric, segmentation, and eWC", "LAN automation", "Group-Based Policy Analytics", "Controller-orchestrated fabric management and configuration", "Flexible network segmentation", "Cisco Spaces Connector", the EVPN VXLAN rows marked "**Coming in a future release", and the note "Support for Catalyst switches was introduced in IOS XE 26.2.1".

[2] "Cisco Networking Subscription Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/software/networking-subscription-ds.html (accessed 2026-12-06). Verification: "Licensing" (unified Wireless, Switching and WAN licences; 36-month minimum term; the entitlements, including ISE and ThousandEyes "where applicable"); "Switching Licensing Enforcement"; "Product specifications" (supported switches, access points and controllers; unified licensing SKUs; minimum firmware requirements, "Switching: IOS-XE 17.18.1").

[3] "Cisco Wireless Licensing Feature Matrix," Cisco, PDF modified Jun. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/m/en_us/products/software/wireless-licensing-feature-matrix.pdf (accessed 2026-12-06). Verification: page 2, "On-premises", Cisco Wireless Essentials and Advantage columns (ticks are images): "SD-Access and Network Health insights" and "Flexible network segmentation" ticked for Advantage only; the Cisco Spaces Essentials and Cisco Spaces Advantage rows.

[4] "Cisco Catalyst 9600 Series Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-swit-ser-cte-en.html (accessed 2026-12-06). Verification: Table 1, "Cisco ISE licenses included with Advantage term licenses"; "Hardware and software order overview" (Cisco DNA subscription "does not include ISE licenses"); "Unified licensing with the Cisco Networking Subscription" ("Unified licensing support is available for the following releases: 26.2.1, 17.18.5, and 26.1.3").

[5] "Cisco Products Enterprise Technology Contract, California: Price List," Cisco, effective Nov. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/solutions/industries/government/us-government-solutions-services/resources/government-contracts-funding-vehicles/state-local-government-contracts/cisco-products-enterprise-technology-ca/pricelist.html (accessed 2026-12-06). Verification: the linked 2026-11-15_Cisco_CA_Enterprise_Technology_Pricelist_Final.xlsb, sheet CORE, product IDs AIR-DNA-E/-A/-P ("Wireless Cisco DNA On-Prem Essential/Advantage/Premier"), AIR-DCL-E/-A/-P ("Wireless Cisco DNA Cloud …"), AIR-DNA-NWSTACK-E/-A ("Wireless DNA Perpetual Network Stack"), AIR-DNA-P-A1-* ("Cisco DNA Premier Wireless Add-On ISE Base and PLS") and AIR-DNA-P-A2-* ("… Add-On Stealthwatch"); names and part numbers only, the prices are a contract's.

[6] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco, Sep. 16, 2024. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-06). Verification: the tier columns (ticks are images; read them in the linked PDF, modified Sep. 17, 2024): "Cisco Spaces Extend", "Cisco ThousandEyes Network and Application Synthetics**" and "ISE Advantage Licenses (included in Catalyst software subscription only)****", with footnote **** "Not applicable for Catalyst 9200 series"; the feature notes "Available for Cisco Catalyst 9300 and 9400 Series Switches".

[7] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-06). Verification: "SD-Access fabric roles" (Edge node, Control plane node with LISP Pub/Sub, Intermediate node and its MTU tech tip, Border node, Fabric in a Box, Extended node); "Fabric wireless" (client traffic not tunnelled to the WLC, VXLAN from the fabric AP to the first-hop edge node, CAPWAP control to the WLC, WLC registration of client MAC, SGT and Layer 2 VNI, RLOC updated on roaming, stretched subnets, optimal path; read in the PDF, 2026-12-11); "Fabric wireless integration design" (INFRA_VN in the global routing table; 20 ms RTT, two LISP sessions per WLC, EWC limit of two per site); "Fabric-mode access points" (local-mode join, direct connection to an edge or extended node; PDF, 2026-12-11); "Over-the-top centralized wireless design" (CAPWAP across the fabric; PDF, 2026-12-11); Appendix A, "Fabric data plane" (modified VXLAN-GPO, 16 reserved bits for up to 64,000 SGTs; PDF, 2026-12-11); "Guest as a dedicated VN" (all security policy for a fabric SSID enforced at the edge node, not the AP; same-AP traffic forwarded to the edge; WLC peer-to-peer blocking not effective; same-SGT deny; PDF, 2026-12-11); "Transit and peer networks" (IP-based transits); the "Border node" tech tip (no MPLS termination on a border); "End-to-end macro-segmentation (VRFs)" (SD-WAN, GRE, DMVPN, IPsec and MP-BGP peers, one VLAN per VN); "Fabric site"; "Nonfabric wireless design"; "SD-Access site reference models", Tables 1 to 4 and the tech tip on border node counts; "SD-Access for Distributed Campus reference model". The HTML page is cut short when fetched; the PDF at the same path ending in .pdf is complete.

[8] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: Table 2 "Cisco SD-Access features and benefits" (macrosegmentation without Cisco ISE, Fabric in a Box, embedded wireless in any fabric role); "Cisco SD-Access platform scale", Tables 3 to 9 (control plane, border, Layer 2 handoff border, edge, WLC, edge AP and embedded wireless scale; column order checked against the PDF of the same date); "Latency requirements", Figure 1; "Appliance scale", Table 19 footnotes (fabric zones); "Hardware appliance specifications".

[9] "Cisco Catalyst Center DN4 Data Sheet," Cisco, updated Aug. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/cloud-systems-management/dna-center/catalyst-center-dn4-ds.html (accessed 2026-12-06). Verification: "Supported Cisco Catalyst Center versions" (3.3.1 or newer).

[10] "Cisco Catalyst Center Compatibility Matrix," SD-Access, Catalyst Center release 3.3.2, Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/Website/enterprise/catalyst_center_compatibility_matrix/index-sda.html (accessed 2026-12-06). Verification: select release 3.3.2 and read the "ISE" and "Wireless" sections (Catalyst 9800 and CW9800 controllers and embedded wireless platforms with compatible IOS XE releases); the same data is in resources/data-sda-min.json under "DNAC SDA Compatibility Matrix" → "3.3.2".

[11] "SD-Access Deployment Using Cisco Catalyst Center," Cisco Validated Solution Profile, Cisco, updated Dec. 11, 2025. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/validated-profile-sda-deployment.html (accessed 2026-12-09). Verification: "Peer device and shared services routing" (each SVI on switching platforms or subinterface on router platforms tied to a VN, eBGP); the layer 3 handoff procedure (steps a and b manual on the peer device; table "Information required": the interface as a trunk port on a switch platform, a VLAN and SVI per VN, a /30 from a predefined pool or a customized peer address).

[12] "Cisco Common Policy Integration Guide," Cisco, updated Jan. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/common-policy-integration-guide.html (accessed 2026-12-08). Verification: "Document purpose and use" (Catalyst Center, SD-WAN Manager, APIC, Secure Firewall Management Center); "Common policy overview" (ISE ACI Connector for EPGs and ESGs, ISE Cloud Connector for vCenter, AWS, Azure and GCP; checked 2026-12-10); "Policy enforcement in SD-Access Border Nodes" (SXP listener per VN from a loopback in the VN, `cts role-based enforcement vlan-list` on the SVIs toward the fusion router, Figure 3).

[13] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Provision SD-Access LISP Fabric Network," Cisco, updated Nov. 2, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/b_cisco_catalyst_center_ug_3_1_x_chapter_01110.html (accessed 2026-12-09). Verification: "Add a device as a border node", steps 7 to 11 (Layer 3 handoff: local AS number, TCP MSS on the handoff SVIs, Add External Interface, VLAN ID per virtual network, IP address pool or manual Local and Peer IP Address, not both). Same guide (accessed 2026-12-11): chapter "Configure Application Policies" (https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_configure-application-policies.html), "Application policies overview", "CVD-based settings", "Marking, queuing, and dropping treatments" (Table 1), "Application policy guidelines and limitations" (wireless: marking policy only), "Create an application policy" (one policy per site, per SSID); chapter "Provision Services", "About Application Visibility", "Update the protocol pack on a CBAR-enabled device", "Custom applications".

[14] "Cisco Nexus 9000 Series NX-OS Security Configuration Guide, Release 10.6(x)," chapter "Configuring Cisco TrustSec," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/security/cisco-nexus-9000-series-nx-os-security-configuration-guide-release-106x.pdf (accessed 2026-12-08). Verification: "SGT Tagged Packet" (N9K passes SGT-tagged packets unchanged; "NX-OS N9K does not do any SGT enforcement").

[15] "Nexus Dashboard Orchestrator SD-Access and ACI Integration for ACI Fabrics, Release 4.4.x," Cisco, updated Jul. 29, 2024. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/ndo/4x/articles-441/nexus-dashboard-orchestrator-aci-sd-access-and-aci-integration-441.html (accessed 2026-12-08). Verification: "SD-Access and Cisco ACI Integration" (limited availability, shadow VRFs, read-only template in tenant common, contract to vzAny, IPN not provisioned); "SD-Access and Cisco ACI Integration Guidelines" (non-overlapping prefixes across mapped ACI VRFs, no IPv6 automation, no multicast); "Scalability of SD-Access and ACI Integration" (32 VNs, two ACI fabrics, 10 VRFs per VN); prerequisites (read-only Catalyst Center access).

[16] "Release Notes for Cisco Catalyst Center, Release 3.3.2," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/3-3-2/cisco-catalyst-center-release-notes-3-3-2.html (accessed 2026-12-06). Verification: Table 5, "Shared wireless controller for multiple fabric sites" (beta, maximum 16 fabric sites); Table 6, "Security service insertion" limitation.

[17] "SD-Access Wireless Design and Deployment Guide, Cisco DNA Center 2.1.1," Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/cloud-systems-management/network-automation-and-management/dna-center/deploy-guide/cisco-dna-center-sd-access-wl-dg.pdf (accessed 2026-12-11). Verification: "Fabric APs" (802.11 to 802.3, VXLAN encoding the client VNI and SGT, tunnel always ends on the fabric edge, extended node case, SGT and VRF policy at the edge); "SD-Access Wireless protocols and communication interfaces" (UDP 4789); IP pool settings ("Wireless pool" option, Layer 2 VNID provisioned on the WLC); "Fabric AP Access Tunnel" (AP inserts the SGT; segmentation kept up to the AP); "Peer to Peer Blocking" (native peer-to-peer blocking not supported; same-AP, same-VLAN traffic switched at the edge; SGACL downloaded from ISE); "QoS profile on SSID" (outer DSCP from 802.11e UP or DSCP; DSCP copied at the edge node). PDF modified Mar. 11, 2022.

[18] "Understand Access Tunnel Creation in SD-Access," Cisco, Doc ID 225165, updated Oct. 23, 2025. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/catalyst-center/225165-understand-access-tunnel-creation-in-sd.html (accessed 2026-12-11). Verification: "Overview"; "Access-tunnel Creation Process", steps 1 to 8; note "APs always use the INFRA_VN for Layer 3 … instance ID 4097". Lab: C9800-CL and C9300 on IOS XE 17.12.

[19] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-11). Verification: Application Visibility and Control (guidelines: NBAR on the controller in local mode, on the AP in FlexConnect and fabric mode); Software-Defined Application Visibility and Control (per WLAN, local switching; protocol pack distribution); Quality of Service > Configure trust upstream DSCP value (default from 17.4.1); "Configure the controller for FlexConnect", guidelines (300 ms round trip); "Mobility", intercontroller roaming (intersubnet roaming not supported for SDA) and SDA roaming (intra-xTR and inter-xTR, map server updated with the RLOC); "Software-Defined Access Wireless", Table 179 (inter-WLC roam: only Layer 2 mobility, VLAN stretched across the fabric); "Client Roaming Across Policy Profile" (not supported on fabric); "Radio Resource Management" (RF group leader, algorithms, Cisco AI enhanced RRM: Catalyst Center coordinated, cloud algorithms, becomes RF group leader).

[20] J. Babiarz, K. Chan, and F. Baker, "Configuration Guidelines for DiffServ Service Classes," RFC 4594, Aug. 2006; Informational, updated by RFC 5865 and 8622. [Online]. Available: https://www.rfc-editor.org/rfc/rfc4594 — Figure 3 (Broadcast Video CS3, Signaling CS5, Low-Priority Data CS1).

[21] R. Bless, "A Lower-Effort Per-Hop Behavior (LE PHB) for Differentiated Services," RFC 8622, June 2019; Proposed Standard, updates RFC 4594 and 8325. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8622 — §6 (LE codepoint `000001` replaces CS1).

[22] "Cisco Catalyst Center AI-Enhanced RRM Deployment Guide," Cisco, Apr. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/ai-enhanced-rrm-dg.html (accessed 2026-12-22). Verification: "Cisco AI-Enhanced RRM Data Flows and Functional Components" (telemetry through Catalyst Center to the AI Analytics Cloud; DCA, TPC, FRA and DBS in the cloud; edge functions on the controller); "Day-0 configuration" (AI Network Analytics package).

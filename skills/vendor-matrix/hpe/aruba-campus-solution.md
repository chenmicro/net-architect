# HPE Aruba Networking Campus Solution

**Scope: the HPE Aruba Networking campus: AOS-CX switches and AOS-10 wireless managed by HPE Aruba
Networking Central, with ClearPass or Central NAC**, checked Dec. 23, 2026. Cloud-managed Central is
the baseline; Central On-Premises 3.x (3.0.4.5) is covered beside it. The file covers the business
model, the components, the wired LAN, the WLAN, NAC and security, the transits between sites,
application experience, O&M and the sizing. It follows the solution layout in
[campus-network.md](../../scenarios/campus-network.md#solution-file). Each product has its own file,
listed in
[Components](#components); see the [HPE hub](hpe.md) for other product lines.

Named only where a choice depends on them: Central On-Premises 2.x, AOS-8 with its Mobility
Conductor, and AirWave. Left out: SD-Branch and EdgeConnect SD-WAN, secure access from the cloud
(SSE), private 5G, Instant On, the CX 10000, Central for service providers, migration from AOS-8,
and Aruba hardware managed by HPE Mist, a separate platform.

## Business model

**Central subscriptions carry the solution.** Every switch, access point and gateway takes a
subscription for 1 to 10 years, Foundation or Advanced [1]. ClearPass and User Experience Insight
are bought apart.

**First choice: where Central runs.** It decides which functions the campus can have:

| Question | Answer | Use | What it means |
|---|---|---|---|
| May HPE's cloud manage the devices? | Yes | Cloud Central | All functions in this file |
| | No, and no fabric is needed | Central On-Premises 3.x with ClearPass | AOS-10 wireless and AOS-CX, but no NetConductor fabric [2] |
| | No, and a fabric is needed | Central On-Premises 2.x | The only on-premises form with the fabric [2]; the previous generation [3], with AOS-8 wireless; see [Open items](#open-items) |

**A fabric in the cloud is built in Classic Central,** the previous generation; no workflow for it
was found in the current Central. See [Open items](#open-items) before choosing the fabric.

The three forms, their servers and their limits are in
[aruba-central.md](aruba-central.md#deployment-models).

**Second choice: which segmentation design.** It decides the tier:

| Design | How it works | Tier |
|---|---|---|
| Distributed fabric (NetConductor) | BGP EVPN and VXLAN between the switches; policy enforced by role on every edge switch [4] | Advanced on every switch and gateway [4]; for access points see [Open items](#open-items) |
| Centralized (user-based tunneling) | Access switches tunnel user traffic to a gateway cluster, which enforces policy [4] | Foundation is enough on switches [4] |
| No overlay | VLANs and VRFs | Foundation |

- **Centralized** suits small and midsize sites whose traffic goes mostly to a data center or the
  internet, and sites that keep another vendor's core. It is a poor fit for heavy traffic between
  users on the campus, which all crosses the gateways [4].
- **A gateway for the WLAN has no Foundation tier.** It needs Advanced in either design [5].
- **Extended Edge needs HPE.** The larger fabric design (Scaled-Access), and with it the CX 6200 as
  a fabric access switch, works only after HPE enables it for the customer [4]. Get that confirmed
  before quoting the 6200 in a fabric.

**Services and the subscription that includes them:**

| Service | Foundation | Advanced | Otherwise |
|---|---|---|---|
| Network access control in the cloud (Central NAC) | Core functions | Core functions | Pro, per concurrent client [1]; see [aruba-central.md](aruba-central.md#licensing) |
| Network access control on premises (ClearPass) | — | — | Its own licences, by concurrent endpoints [6]; see [aruba-clearpass.md](aruba-clearpass.md) |
| Endpoint profiling (Client Insights) | Profiling | Adds machine-learning classification, tags and behaviour analysis [7] | — |
| Location (Open Locate) | Automatic access point placement, REST API | Adds the streaming API [8] | Meridian, for indoor navigation, has its own subscription [9], [10] |
| IoT on the access points | Included | Needed by some partner integrations [1] | — |
| Experience monitoring (User Experience Insight) | Its data shown in Central [11] | Same | Its own subscription, per sensor and per agent [12]; see [aruba-uxi.md](aruba-uxi.md) |
| Endpoint agent (ClearPass OnGuard) | — | — | Per endpoint, only with ClearPass Access licences [6] |

Licence terms, switch classes and expiry are in [aruba-central.md](aruba-central.md#licensing).

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| HPE Aruba Networking Central | Management, fabric automation (NetConductor), role policy, Central NAC, Client Insights, location and IoT services | Cloud; On-Premises 3.0.4.5 [13] and 2.5.8 [14] | [aruba-central.md](aruba-central.md) |
| ClearPass Policy Manager | NAC server: RADIUS, TACACS+, guest, onboarding, posture | N1000, N3000 and N3001 appliances, virtual appliance [15] | [aruba-clearpass.md](aruba-clearpass.md) |
| User Experience Insight (UXI) | Tests the network and applications as a user would, from sensors and endpoints | UX-7 (Wi-Fi 7) and UX-G6E sensors; agents [12] | [aruba-uxi.md](aruba-uxi.md) |
| CX switches | Every wired level; fabric personas | AOS-CX 10.19 [16] | [aruba-campus-switch.md](aruba-campus-switch.md) |
| Access points | Wi-Fi, IoT radios | AOS-10 10.8 [17] | [aruba-campus-wlan.md](aruba-campus-wlan.md) |
| Gateways (9000, 9100, 9200) | Tunnelled WLANs, user-based tunneling, policy enforcement | AOS-10 10.8 [17] | [aruba-campus-wlan.md](aruba-campus-wlan.md) |
| Meridian | Cloud service for indoor navigation over BLE [9] | One-year subscriptions only, since Jan. 31, 2025 [10] | — |

- **No gateway is required.** Access points managed by Central work without one; gateways add
  tunnelled forwarding, roaming at large scale and central enforcement [1].
- **ClearPass Device Insight is off sale** since Mar. 31, 2026; Client Insights in Central takes
  over its function [18].
- **AirWave appliances are off sale** since Oct. 31, 2025; the virtual machine remains [19]. A new
  design uses Central.

## Feature names

The vendor's own names for its features, so that a name from a brochure or a tender can be found.
The sources are in the linked sections.

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | NetConductor | The fabric (EVPN VXLAN) and the Central workflows that build it | [LAN](#lan) |
| LAN | Dynamic Segmentation | Policy by role instead of address, in either design: fabric or user-based tunneling | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | User-based tunneling (UBT) | Access switches tunnel users to a gateway cluster, which enforces policy | [Overlay](#overlay) |
| LAN | Persona | The role of a switch in the fabric: edge, border, stub, Extended Edge | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | VSX | Two switches as a pair, each with its own control plane | [Distribution and core](aruba-campus-switch.md#distribution-and-core) |
| LAN | VSF | Stacking: several switches run as one | [Access](aruba-campus-switch.md#access) |
| LAN | Smart Rate | Multigigabit copper ports, up to 5G or 10G | [Ports and PoE](aruba-campus-switch.md#ports-and-poe) |
| WLAN | AirMatch | Daily plan of channel, width and power by Central | [RF optimization](aruba-campus-wlan.md#rf-optimization) |
| WLAN | ClientMatch | Steers clients to a better access point or band | [RF optimization](aruba-campus-wlan.md#rf-optimization) |
| WLAN | Green AP, Power Save Mode, deep sleep | Puts idle access points to sleep | [Power saving](aruba-campus-wlan.md#power-saving) |
| WLAN | Intelligent Power Monitoring (IPM) | Cuts access point functions only when the PoE budget is exceeded | [Power saving](aruba-campus-wlan.md#power-saving) |
| WLAN | Open Locate | Access points find their own position, for apps and clients to use | [Location](aruba-campus-wlan.md#location) |
| WLAN | Meridian | Indoor navigation, a separate subscription | [Location](#location) |
| WLAN | AirGroup | Makes printers and screens of other VLANs visible to Wi-Fi users (mDNS, SSDP) | [Service discovery (AirGroup)](aruba-campus-wlan.md#service-discovery-airgroup) |
| WLAN | MultiZone | WLANs of one access point end on different gateway clusters | [Gateway clusters](aruba-campus-wlan.md#gateway-clusters) |
| WLAN | Live Upgrade | Upgrades gateways and access points in groups, so that clients can move | [High availability](aruba-campus-wlan.md#high-availability) |
| WLAN | IoT Operations, IoT connector | BLE and Zigbee data from access points to a partner's server | [IoT](aruba-campus-wlan.md#iot) |
| Security | Central NAC | Authentication service in Central | [Endpoint authentication](aruba-central.md#endpoint-authentication) |
| Security | MPSK | One Wi-Fi key per device or user | [WLAN security](aruba-campus-wlan.md#wlan-security) |
| Security | Client Insights | Classifies clients and reports unusual behaviour | [Endpoint identification](aruba-central.md#endpoint-identification) |
| Security | Network Detection, IoT NDR | Flags unusual client traffic against a 30-day baseline | [Threat containment](aruba-central.md#threat-containment) |
| Security | IoT Policy Optimization | Suggests firewall rules per type of IoT client | [Threat containment](aruba-central.md#threat-containment) |
| Security | OnGuard | Agent of ClearPass that checks the endpoint | [Posture](aruba-clearpass.md#posture) |
| Security | Onboard | Gives personal devices a certificate and network settings | [Guest and BYOD onboarding](aruba-clearpass.md#guest-and-byod-onboarding) |
| Security | OnConnect | Admission by SNMP, for switches without 802.1X | [Endpoint authentication](aruba-clearpass.md#endpoint-authentication) |
| Security | Downloadable user role | The device fetches the role's definition from ClearPass | [How policy reaches the network devices](aruba-clearpass.md#how-policy-reaches-the-network-devices) |
| Security | Air Pass | Guests join by SIM card or OpenRoaming, without a login page | [Guest and BYOD onboarding](aruba-central.md#guest-and-byod-onboarding) |
| Security | Wi-Fi Easy Connect (DPP) | IoT devices join without a typed password; the name is the Wi-Fi Alliance's | [Guest and BYOD onboarding](aruba-central.md#guest-and-byod-onboarding) |
| Security | RAPIDS | Finds rogue access points and wireless attacks | [WLAN security](aruba-campus-wlan.md#wlan-security) |
| Security | Traffic inspection | Signature check of clients' TLS traffic on the switch; reports only | [Threat containment](aruba-campus-switch.md#threat-containment) |
| Application | Dynamic Application Prioritization | Prioritises recognised applications on Wi-Fi | [Queuing and scheduling](aruba-campus-wlan.md#queuing-and-scheduling) |
| Application | Unified communications (UCC) | Recognises and scores voice and video calls | [Application recognition](aruba-campus-wlan.md#application-recognition) |
| Application | Traffic Insight | Flow data kept on the switch | [Application recognition](aruba-campus-switch.md#application-recognition) |
| O&M | User Experience Insight (UXI) | Tests from sensors and endpoints | [aruba-uxi.md](aruba-uxi.md) |
| O&M | Copilot, Agentic Mesh | The assistant, and its agents that look for issues | [AI assistant](#ai-assistant) |
| O&M | MultiEdit | Edits the CLI configuration of many switches in Central | [Overlay](aruba-central.md#overlay) |
| O&M | Network Analytics Engine (NAE) | Scripts on the switch that watch values and raise alarms | [Active tests (IP-SLA)](aruba-campus-switch.md#active-tests-ip-sla) |
| Withdrawn | Air Slice | Airtime per application; gone from AOS 10.6 | [Queuing and scheduling](aruba-campus-wlan.md#queuing-and-scheduling) |
| Withdrawn | IntroSpect | Behaviour analytics; off sale | [Endpoint identification](aruba-clearpass.md#endpoint-identification) |
| Withdrawn | ClearPass Device Insight | Profiling; off sale, replaced by Client Insights | [Components](#components) |

## LAN

Two designs carry the segmentation, chosen in [Business model](#business-model): the **distributed
fabric** (NetConductor) and the **centralized** one (user-based tunneling, UBT). Each section below
covers both.

### Overlay

| | Distributed fabric | Centralized (user-based tunneling) |
|---|---|---|
| Control plane | iBGP EVPN with route reflectors on the core; symmetric IRB, route types 2 and 5 [4] ([evpn.md](../../techniques/evpn.md)) | None between switches; each switch registers with the gateway cluster [26] |
| Data plane | VXLAN ([vxlan.md](../../techniques/vxlan.md)) over a routed OSPF underlay [4] | GRE from the switch to a gateway [26], over a Layer 2 or Layer 3 underlay [24] ([gre.md](../../techniques/gre.md)) |
| Policy plane | The user's role travels in the VXLAN header and is enforced at the switch [4] | The switch assigns the role, the gateway enforces it [24] |
| User gateway | Distributed anycast gateway | A VLAN on the gateway that ends at the service aggregation switches [24] |
| Fits | Much traffic between users, or much broadcast and multicast [21] | Mostly traffic to a data center or the internet, little broadcast and multicast [21] |
| Inspection | Stateless, stateful for selected traffic [21] | Stateful firewall for every client [21] |

**The distributed fabric comes in two designs** [4]:

| | Routed-Access | Scaled-Access |
|---|---|---|
| Where EVPN ends | At the access switch | At the aggregation switch; static VXLAN from there to the access |
| Anycast gateway | Access switches | Aggregation switches, in VSX pairs |
| Uplinks from the access | Routed, ECMP | Layer 2 LAG to both switches of the pair |
| Access switch | A3 | A2 is enough (6200) |
| Size | Preferred up to 250 VTEPs | Up to 1,000 access switches |
| Availability | Open | HPE must enable it for the customer |

- **MTU.** The fabric needs jumbo frames on every underlay link [21]. UBT needs at least 1,600
  bytes on the path; HPE recommends 9,198 on switches and gateways [24].
- **Both can be mixed by role.** The user's role decides whether a port's traffic is switched
  locally or tunnelled to a gateway [35]. One packet cannot use both: AOS-CX does not put UBT
  inside VXLAN (10.19) [26].

How Central builds the fabric, and which form of Central can, is in
[aruba-central.md](aruba-central.md#overlay).

### Fabric roles by level

Levels are the [switch levels](../../scenarios/campus-network.md#switch-levels). HPE calls a fabric
role a *persona*; the series that can take each one are in the persona columns of
[aruba-campus-switch.md](aruba-campus-switch.md) ([Chassis
ladder](aruba-campus-switch.md#chassis-ladder), [Distribution and
core](aruba-campus-switch.md#distribution-and-core), [Access](aruba-campus-switch.md#access)).

**Distributed fabric:**

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Edge | A3 or chassis | Authenticates clients, assigns the role, holds the anycast gateway, enforces policy [4] | VSF stack counts as one switch |
| Extended Edge | A2, A3 or chassis | Authenticates and enforces like an edge, but over static VXLAN to the switch above, without EVPN [4] | Scaled-Access only [29]; the 6200 cannot do application-based policy or several VRFs [4] |
| Access-Aggregation Stub | D or C | Ends EVPN, holds the anycast gateway, relays the role between EVPN and the static VXLAN of the extended edges [4] | VSX pair [4]; plan the 8360, see [Open items](#open-items) |
| WLAN-Aggregation Stub | D, C or chassis | Joins the gateway cluster to the fabric over static VXLAN; gateway of wireless clients [4] | VSX pair, gateways attached by LAG to both [21] |
| Route Reflector | D, C or chassis | Distributes EVPN routes, on the core [4] | Two core switches [21]; the 8100 only below 64 VTEPs, the 6300 only in a lab [4] |
| Border | D, C or chassis | Exit of the fabric [4] | VSX pair, both active; without VSX one border stands by [4] |
| Border Leader | C or chassis | Joins groups of fabrics [4] | 8325 or 9300 [4]; see [Transits](#transits) |
| Intermediate | Any routed switch | Aggregation in Routed-Access: routes the underlay, no VXLAN [4] | Jumbo frames [21]; another vendor's switch works, with the underlay configured by hand [4] |

- **Roles can share a switch** in small and midsize sites: border, route reflector and WLAN stub
  together on the 6400 or 8360 [4], [22].
- **Switches without VXLAN** (4100i, third-party) attach to a stub over plain VLANs. Role policy
  does not reach them [4].

**Centralized:**

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Access switch | 6300L (A1), A2 and up; also the 4100i | Authenticates clients, tunnels the chosen ones [26] | Clients per port and switch in [aruba-campus-switch.md](aruba-campus-switch.md#wired-policy-enforcement) |
| Aggregation and core | Any | Carries the tunnels [24] | Can stay another vendor's or an older switch [4] |
| Gateway cluster | Service aggregation | Ends the tunnels, enforces policy, places users in VLANs [24] | Size it again when UBT is added to a WLAN cluster [24]; see [Fabric scale](#fabric-scale) |

### Virtual networks

**Distributed fabric:**
- **What a virtual network is.** An *overlay network* is a VRF with its own Layer 3 VNI. Its
  *segments* are VLANs, each with a Layer 2 VNI [4].
- **How many to use.** HPE recommends one overlay network, and more only for groups that must be
  fully isolated, such as guests, IT and OT; roles do the rest [21].
- **How endpoints map to one.** The role returned at authentication places the client in a VLAN,
  and the VLAN belongs to a VRF [4].
- **Gateway outside the fabric.** A Layer 2 only segment serves a gateway on a firewall or router;
  anycast segments are preferred [21].
- **Between VRFs.** Routes are leaked on the device outside the border, a firewall for example [4].

**Centralized:**
- **Segmentation is by VLAN,** not by VRF [21]. With the recommended *reserved VLAN* mode the
  switch needs no user VLANs, and the gateway places each user [24], [26].
- **Extended VLAN mode** puts the VLAN on the switches too. Use it for heavy broadcast and
  multicast [24], or for several devices behind one port in the same VLAN [26]. HPE asks for its
  account team where IP multicast is needed [24].
- **Zones** send users to different clusters, for example guests to one in the DMZ: up to eight per
  switch or stack, one on the 4100i, all in the same VLAN mode (AOS-CX 10.19) [26].

**No overlay:** VRFs and VLANs are configured as on any campus. A campus that segments by VRF alone
needs switches with several VRFs, which excludes the 5420 and 6200
([Access](aruba-campus-switch.md#access), [Chassis ladder](aruba-campus-switch.md#chassis-ladder)).

### Wired policy enforcement

**How an endpoint gets its role.** ClearPass, Central NAC or another RADIUS server returns the role
name in the attribute Aruba-User-Role [4]. With both designs the same role can serve wired and
wireless users.

**Where policy is enforced:**

| Traffic | Distributed fabric [4] | Centralized [24] |
|---|---|---|
| Wired to wired | Egress: the switch of the destination | Gateway cluster |
| Wireless to wired | Egress: the switch of the destination | Gateway cluster |
| Wired to wireless, and between wireless users | Gateway cluster | Gateway cluster |
| Role to an address or application | Ingress: the switch of the source | Gateway cluster |

**How the role travels in the fabric.** Each role has a number, the group policy ID, carried in the
VXLAN header (VXLAN-GBP) [21]. AOS-CX uses 13 of the field's 16 bits [4], so a group tag above
8,191 from another vendor's fabric is not read correctly.

**Fabric rules and limits:**
- **Denied by default,** even inside one role [27]. Write the rules for a role talking to itself.
- **The role must exist on the switches.** A role downloaded from ClearPass cannot be used for
  group policy; roles are configured on the switch, by Central or by hand (AOS-CX 10.19) [27].
- **Role-to-role rules without protocol or port** in Classic Central's fabric [30], although the
  switches can match both [27]; see [Open items](#open-items).
- **Bridged WLANs lose the role.** An access point that bridges traffic locally does not pass the
  role to the switch [4]. Use tunnelled WLANs where role policy must cover wireless.
- **Multicast** is not supported with group policy on the 5420 and 6200 (AOS-CX 10.19) [27].

**Tunneling rules and limits** (AOS-CX 10.19) [26]:
- **No first-hop security on the tunnelled VLANs and ports.** DHCP snooping, ARP inspection, RA
  guard, and IGMP and MLD snooping are not supported there.
- **Not over a WAN.** The cluster belongs in the same campus as the switch.
- **When the cluster is lost,** the switch turns to a backup cluster if one is configured, or gives
  clients a fallback role. The change is not seamless.
- **VSX does not copy the tunneling configuration.** Configure both switches of a pair.

The part each switch series plays is in
[aruba-campus-switch.md](aruba-campus-switch.md#wired-policy-enforcement), and how Central writes
the policy is in [aruba-central.md](aruba-central.md#policy-model).

### Data center handoff

| Way | Carries VRF | Carries role | Use |
|---|---|---|---|
| Layer 3, one OSPF or eBGP session per VRF, over a VLAN or subinterface each [4] | Yes, if the peer has VRFs | No | Any data center, any vendor, or a firewall |
| Layer 2, a trunk or LAG with spanning tree [4] | — | No | The gateway is outside the fabric |
| EVPN VXLAN between the fabrics (multi-fabric) [21] | Yes, and stretched VLANs | Yes | An AOS-CX data center fabric |

- **HPE's own data center design does not use roles.** Its fabrics are built with Fabric Composer,
  and roles "are not currently used for policy enforcement" there [25]. Joining the fabrics carries
  the VRFs; policy toward servers is still written against their addresses, on the campus side.
- **Cisco ACI, NX-OS and Huawei CloudFabric:** none of the documents read describes an exchange of
  roles with them (Dec. 2026). Use the Layer 3 way.
- **Advertise prefixes only.** The border announces every client's host route unless a route map
  filters it [21].
- **By hand.** The fabric workflow does not configure the external links; they are written in
  Central's MultiEdit on the border, and separately on the peer [4].
- **Centralized design:** there is nothing to hand off. The gateway has enforced the policy, and
  the traffic leaves as plain VLANs or routes.

## WLAN

The gateways' and access points' own behaviour is in [aruba-campus-wlan.md](aruba-campus-wlan.md);
this part holds what the solution adds.

### Control model

**Central is the controller.** It configures the access points, plans the radio and hands out
roaming keys; there is no controller appliance in the control path [36], [38]. A gateway cluster is
an option for the traffic, and decides how far the WLAN scales:

| | Access points only | With a gateway cluster |
|---|---|---|
| Traffic | Bridged at the access point | Tunnelled to the cluster, or both by VLAN |
| One area without a change of address | 500 access points or 5,000 clients, in shared VLANs [37] | The whole campus, up to the cluster's limits [36] |
| Policy | Firewall on the access point | Firewall on the gateway |
| RADIUS clients | Every access point | The gateways only [37] |
| Subscription | Foundation is enough | Advanced on the gateways, see [Business model](#business-model) |
| Fits | Small sites, warehouses, buildings that are routed apart | Large campuses, hospitals, sites that tunnel wired users too |

- **Take a gateway cluster** above 500 access points or 5,000 clients in one roaming area [35],
  where the LAN cannot stretch VLANs between access points, or where role policy must cover wireless
  users.
- **On-premises 3.x** uses the same access points and gateways without the cloud. Two functions are
  missing in 3.0.4.0: client steering (ClientMatch), and location on small clusters; its guide does
  not describe IoT Operations [41].
- **AOS-8** with Mobility Conductor is the previous generation, and the only wireless listed for
  on-premises 2.x; see [Open items](#open-items).

Models, cluster rules, latency and what works without Central are in
[aruba-campus-wlan.md](aruba-campus-wlan.md#gateway-clusters).

### Forwarding

The mode is set per WLAN [36]. For a campus with gateways, tunnel the users and bridge only what
must stay local. Mixed mode, where the client's VLAN decides, saves a network name but takes 802.1X
only [35]. Details are in [aruba-campus-wlan.md](aruba-campus-wlan.md#forwarding).

### Fabric wireless

The access points are not VXLAN endpoints. Their traffic enters the fabric in one of two ways:

| | Tunnelled WLAN | Bridged WLAN |
|---|---|---|
| Path | GRE to the gateway cluster, then static VXLAN to the WLAN-Aggregation Stub [4] | From the access point into a VLAN of the edge switch [4] |
| Client's gateway | On the WLAN-Aggregation Stub [4] | Anycast gateway on the edge switches [4] |
| Authentication and role | Gateway cluster [4] | Access point [4] |
| Role seen by the fabric | Yes [4] | No: no role-to-role policy [37] |
| Roaming | The whole campus, also across several fabrics that share the cluster [4] | Within the fabric; AOS-CX 10.13.1000 or later [4] |

- **Use tunnelled WLANs in a fabric.** Bridged ones are supported, but lose the reason for having
  the fabric's role policy. This settles HPE's sentence that only tunnel mode is supported in the
  distributed model [25]: it holds for role policy.
- **Where the access points connect.** In the overlay, in a segment of their own in the same virtual
  network as the gateways, or in the underlay. HPE recommends the overlay [21].
- **All tunnelled traffic crosses the stub and the cluster,** however many edge switches there are.
  Size both for the total wireless load.
- **One cluster or two.** One cluster fails over without loss inside itself. Two clusters survive
  the loss of a site or a cluster, but clients then get a new address [21]: about two minutes
  without service, see [aruba-campus-wlan.md](aruba-campus-wlan.md#high-availability).
- **Two clusters, both active.** Divide them by WLAN or by building, and give a WLAN the same
  primary cluster within one area of continuous coverage [21].

### Roaming

- **Tunnelled:** the address and the gateway stay, wherever the client goes, as long as the primary
  cluster is the same [36].
- **Bridged:** the address stays only among access points that share VLANs. Between routed buildings
  the client gets a new one, and there is no plan for Layer 3 roaming without gateways [37].
- **Central hands out the keys** for fast roaming [38]. From AOS 10.8 the gateway cluster keeps them
  too, so tunnelled 802.11r WLANs keep roaming fast when Central is lost [41].

Settings and limits are in [aruba-campus-wlan.md](aruba-campus-wlan.md#roaming).

### Wireless policy enforcement

The same roles as for wired users; see [Wired policy enforcement](#wired-policy-enforcement). The
enforcement point differs:

- **Tunnelled:** the gateway enforces traffic between wireless users and toward them. In a fabric
  the switch of the destination enforces wireless to wired [4].
- **Bridged:** the access point enforces rules on addresses and applications. It cannot enforce the
  fabric's role-to-role policy: global roles go to gateways and switches, never to access points
  [39], [30]. The NetConductor guide's sentence that a policy applies from the access point to the
  switch [4] is therefore not to be relied on.
- **Same name, two places.** A role used by both kinds of WLAN must be created for the access points
  as well as for the gateways [39].

Details are in [aruba-campus-wlan.md](aruba-campus-wlan.md#wireless-policy-enforcement).

### RF optimization

Central plans channel, width and power once a day (AirMatch) and steers clients to better access
points (ClientMatch). Both stop when Central is lost; the last plan stays [40]. On-premises 3.x has
AirMatch only (3.0.4.0) [41], so cell design and data rates carry more there. Details are in
[aruba-campus-wlan.md](aruba-campus-wlan.md#rf-optimization).

### Power saving

Access points of some series can sleep at quiet hours, by schedule or on Central's recommendation.
HPE must enable the function for the account, and an access point with 802.1X enabled does not
sleep. HPE states no saving in percent in the documents read. Details are in
[aruba-campus-wlan.md](aruba-campus-wlan.md#power-saving).

### Location

| Need | Use |
|---|---|
| Where clients are, visitor flow | Central's location service: signal strength, 5 to 7 m typical [42] |
| Correct positions of the access points | Open Locate, by ranging between them |
| Tags on assets | BLE tags and Central's asset tracking, or a partner through the IoT connector |
| Indoor navigation | Meridian, a separate subscription |

Central keeps a position for about 17 minutes and no history [42]; a partner is needed for reports
over time. Layout rules are in [aruba-campus-wlan.md](aruba-campus-wlan.md#location).

### IoT

The access points receive BLE and Zigbee and hand the data to an **IoT connector**, a virtual
machine or an access point, which sends it to the partner's server; Central manages it and sees the
metadata only [43]. Plan a virtual machine for Zigbee door locks and larger sites. Details are in
[aruba-campus-wlan.md](aruba-campus-wlan.md#iot).

## NAC

Two products can assign the roles. Both work with either segmentation design.

### Deployment

| | ClearPass 6.14 | Central NAC |
|---|---|---|
| Runs on | Your servers, virtual machines, AWS or Azure [44] | HPE's cloud, as part of Central [45] |
| With Central On-Premises | Yes | No [46] |
| 802.1X methods | EAP-TLS, PEAP, TEAP and others [15] | EAP-TLS [45] |
| Identity stores | Active Directory, LDAP, SQL and cloud ones [15] | Entra ID, Google, Okta [47] |
| Posture agent, TACACS+ | Yes [6] | None listed [45] |
| Other vendors' devices | Directly, by RADIUS [15] | With Pro, through an Aruba gateway [48] |
| Licence | By concurrent endpoints, bought apart [6] | Core in every subscription; Pro by concurrent clients [1] |

**How to choose:**
- **Central NAC** suits a cloud-managed campus where users are in a cloud directory and devices
  already have certificates, or can get them.
- **ClearPass** is needed for any of these: no cloud, password logins, posture, device
  administration by TACACS+, many devices of other vendors without a gateway, or logins that must
  work without the internet.
- **Logins depend on the internet with Central NAC.** Size the caches in
  [Endpoint authentication](#endpoint-authentication) before choosing it for a large site.

Servers, sizes and latency are in [aruba-clearpass.md](aruba-clearpass.md#deployment-models); tiers
and limits of Central NAC in [aruba-central.md](aruba-central.md#endpoint-authentication).

### How policy reaches the network devices

- **Central pushes** the roles and the rules between them to switches and gateways.
- **The NAC returns the name** of the role at login, over RADIUS or RadSec.
- **The role must exist on the device.** An unknown name gives the default role or none.

Details are in [aruba-central.md](aruba-central.md#how-policy-reaches-the-network-devices) and
[aruba-clearpass.md](aruba-clearpass.md#how-policy-reaches-the-network-devices).

### Policy model

- **Two decisions, two places.** The NAC decides who gets which role. Central holds what the roles
  may do ([aruba-central.md](aruba-central.md#policy-model)).
- **Both deny by default:** a new Central NAC policy, and a role in the fabric, even toward itself
  ([Wired policy enforcement](#wired-policy-enforcement)).
- **Roll out in steps.** Give everyone one open role first, then move groups to their own. No
  document read describes a monitor mode for role-to-role rules; see [Open items](#open-items).

ClearPass rules are in [aruba-clearpass.md](aruba-clearpass.md#policy-model).

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

**Methods by endpoint:**

| Endpoint | Method |
|---|---|
| Managed PC | 802.1X with EAP-TLS; TEAP for machine and user together needs ClearPass |
| Printer, camera, phone | MAC address, with profiling |
| IoT on Wi-Fi | One key per device (MPSK), WPA2 only |
| Guest | Portal, on Enhanced Open |

**When the NAC cannot be reached,** each device helps itself:

| Device | Known clients | Unknown clients | Limit |
|---|---|---|---|
| AOS-CX switch | Their last role, from the cache | The critical role | 1,024 clients per switch or stack; off by default |
| Access points | Join, from the cache their site shares | Refused, unless another WLAN is open to them | AOS 10.8.2.0 |
| Gateway cluster | See [Open items](#open-items) | | |

Sources: [49], [50]. Details are in
[aruba-campus-switch.md](aruba-campus-switch.md#endpoint-authentication) and
[aruba-campus-wlan.md](aruba-campus-wlan.md#endpoint-authentication).

- **Turn the switch cache on, with persistent storage,** before the first client connects. Add a
  critical role that reaches at least phones and emergency services.
- **RadSec runs end to end.** ClearPass, AOS-CX, access points and gateways all use TLS on TCP 2083,
  so one design fits all. Central NAC always uses it.
- **Bridged WLANs make every access point a RADIUS client.** Enter their management subnet in the
  NAC, not single addresses.

**Another vendor's NAC or devices:**

| Mix | Works | Lost |
|---|---|---|
| Aruba devices, another RADIUS server | 802.1X and MAC authentication; the server returns the role name in Aruba-User-Role [4], [51] | Downloadable roles; profiles from Client Insights |
| Other vendors' devices, ClearPass | RADIUS with their own attributes [15] | Aruba roles; group policy stops at that switch |
| Other vendors' devices, Central NAC | Through a gateway on AOS 10.7.2 or later, with Pro [48] | As above |

**With Cisco ISE:** define Aruba-User-Role in a device profile and list the same role names in both
systems. None of the documents read describes an exchange of security group tags. RadSec does not
join them: ISE 3.5 documents DTLS only [62], AOS-CX documents TLS only. Protect that path in another
way, IPsec for example.

### Endpoint identification

- **Client Insights** in Central classifies from the devices' own reports, with no collector
  ([aruba-central.md](aruba-central.md#endpoint-identification)).
- **ClearPass** has its own profiler, or uses Client Insights
  ([aruba-clearpass.md](aruba-clearpass.md#endpoint-identification)). Use one source for policy.
- **Tunnelled wired users are the gap.** The switch's client insight ignores them [52]. In the
  centralized design the gateway must supply the data; see [Open items](#open-items).
- **MAC spoofing.** ClearPass flags a device whose profile changes, and Central NAC logs it in again
  when its tags change. Neither happens by itself without a rule that uses it. Two devices of the
  same model cannot be told apart.

### Posture

OnGuard, with ClearPass Access and OnGuard licences, on Windows, macOS and, with fewer checks, Linux
([aruba-clearpass.md](aruba-clearpass.md#posture)). Central NAC uses the state from device
management and endpoint security products instead ([aruba-central.md](aruba-central.md#posture)).

### Guest and BYOD onboarding

Both products host the portal and issue certificates to personal devices
([aruba-clearpass.md](aruba-clearpass.md#guest-and-byod-onboarding),
[aruba-central.md](aruba-central.md#guest-and-byod-onboarding)). The switch, access point or gateway
redirects the browser. Guests can be tunnelled to a gateway in the DMZ
([Virtual networks](#virtual-networks)).

### Infrastructure device authentication

- **Access points** log in to their switch port with PEAP or a certificate
  ([aruba-campus-wlan.md](aruba-campus-wlan.md#infrastructure-device-authentication)).
- **Switches** can log in to the switch above with EAP-TLS
  ([aruba-campus-switch.md](aruba-campus-switch.md#infrastructure-device-authentication)). This
  works on single links, so not on the LAG uplinks of a Scaled-Access fabric. Use MACsec there.
- **Unknown access points** are found by radio and by comparing with the switches' address tables
  ([aruba-campus-wlan.md](aruba-campus-wlan.md#wlan-security)).

### Link encryption

MACsec between switches, and from switch to host on supported models. Check the model, not the
series: on the 6300 and 5420 some have none
([aruba-campus-switch.md](aruba-campus-switch.md#link-encryption)). The tunnels of WLANs
have no encryption of their own on the campus LAN; whether client data can be read there is open
([aruba-campus-wlan.md](aruba-campus-wlan.md#open-items)). MACsec closes the question.

### First-hop security

| Design | Where it works |
|---|---|
| Distributed fabric | On the edge switch, over VXLAN |
| Centralized | Not on tunnelled VLANs and ports [26]; the gateway sees the traffic first |
| No overlay | On the access switch |

This is a reason to prefer the distributed design where address spoofing by wired users is a
concern. Functions and sizes are in
[aruba-campus-switch.md](aruba-campus-switch.md#first-hop-security).

### WLAN security

WPA3, keys per device, Enhanced Open and rogue detection are in
[aruba-campus-wlan.md](aruba-campus-wlan.md#wlan-security). Two points shape the design: keys per
device do not work at 6 GHz, and blocking rogues needs dedicated radios and legal approval.

### Threat containment

| Detected by | Acts through | Action |
|---|---|---|
| Firewall or other product | ClearPass, by syslog or an extension | CoA: another role, or disconnect |
| Client Insights, endpoint security products | Tags, then Central NAC or ClearPass | Another role |
| Gateway intrusion detection | The gateway | Blocks the session, for tunnelled traffic only |
| Rogue detection | Access points, or the switch port by hand | Blocking where allowed |
| Switch traffic inspection | — | Report only |

Details are in [aruba-clearpass.md](aruba-clearpass.md#threat-containment),
[aruba-central.md](aruba-central.md#threat-containment) and
[aruba-campus-wlan.md](aruba-campus-wlan.md#threat-containment).

## WAN

### Transits

| Way to join sites | Carries VRF | Carries role | Needs |
|---|---|---|---|
| Multi-fabric: EVPN VXLAN between the borders [4] | Yes, and stretched VLANs | Yes | Metro Ethernet or dark fiber, MTU above 1,550 bytes |
| EdgeConnect SD-WAN [4], [33] | Yes, Layer 3 only [34] | Yes | Orchestrator 9.4.1 or later, eBGP EVPN from the border |
| EdgeConnect SD-Branch, sites with the centralized design [4] | Not stated | Yes | AOS-10 gateways at each site; no change of MTU |
| Any other WAN, sites with the centralized design [4] | Not stated | Yes, in VXLAN and IPsec between the gateways | As above |
| Any other WAN, sites with a fabric | One session per VRF from the border, as in [Data center handoff](#data-center-handoff) | No | A WAN that keeps VRFs apart |

**Multi-fabric:**
- **Up to 32 fabrics** in a full mesh between the borders. Beyond that, border leaders group them
  by region [4].
- **A joined fabric is smaller:** 64 VTEPs each, validated on the 8325 and 9300 as border leaders,
  against 256 for a fabric on its own [4], [28].
- **One gateway cluster can serve several fabrics,** which gives roaming across them [4].
- **Series:** plan the 8325 or 9300 as border leader; for the 6400 and 8360 see [Open
  items](#open-items).

**EdgeConnect SD-WAN:**
- **Roles are created twice.** The names and numbers in Orchestrator must match those in Central
  exactly [33].
- **No stretched VLANs:** it takes only type 5 EVPN routes (release 9.5) [34]. The EVPN session
  runs in its default segment [34].
- **At most 64 VRF segments** per gateway (release 9.5) [34].

**Role propagation between AOS-10 gateways** can be switched on per subnet [4] or per group [32].

**Policy between sites** is enforced where the destination is: at its switch for wired users, at
its gateway cluster for wireless ones [4].

EdgeConnect itself is outside this file; the table gives only what it carries for the campus.

## Application experience

HPE gives the parts (recognition, marking, queues, automatic Wi-Fi priority) and an example class
model, but nothing that sets them all from one policy. Four defaults work against voice and business
applications. Settle these first:

| Where | Default | Change to |
|---|---|---|
| Access, aggregation and core switch | Every packet is best effort [53]; the 6000, 6100 and 4100i go by CoS [54] | Trust DSCP everywhere |
| Switch queues | Voice has its own queue, but no priority | Strict priority for the voice queue |
| Access point, voice (DSCP 46) | Sent as Wi-Fi video [24] | Map to voice |
| Access point, business applications (DSCP 18) | Sent as Wi-Fi background, below unmarked traffic [24] | Map to best effort or video |

### Application recognition

- **At the edge of the path:** wired traffic on the access switch, wireless traffic on the access
  point or the gateway.
- **It decides the access switch.** Only the 5420, 6200, 6300 (not the 6300L) and 6400 recognise
  applications [57]. The 6000, 6100, 4100i and the 8000 and 9000 series do not. A 6300 or 6400
  above them is no substitute where the uplinks are aggregated, which excludes recognition.
- **It decides the port design.** It does not work on link aggregation groups or routed ports; see
  [aruba-campus-switch.md](aruba-campus-switch.md#application-recognition).
- **Usage is not quality.** All these devices show which applications run. Only gateways and Wi-Fi 7
  access points measure their latency [58].
- **The same everywhere?** All use the same engine, but its signatures come with the device
  software. Upgrade the three kinds of device together
  ([aruba-central.md](aruba-central.md#application-recognition)).

### Classification and marking

- **Trust boundary.** HPE marks on the access switch and sets everything it does not recognise to
  zero [24]. Trust managed phones and PCs; mark the rest.
- **Class model.** Four classes are enough to start. This table follows HPE's example [24] in number
  and uses the values that its Wi-Fi function already sets for voice and video:

  | Class | DSCP | Switch queue by default | Wi-Fi class |
  |---|---|---|---|
  | Voice | 46 | 5; move to 7 and make it strict | Voice, after the change above |
  | Video meetings | 34 | 4 | Video |
  | Business applications | 18 | 2 | Best effort or video, after the change above |
  | Everything else | 0 | 0 | Best effort |

- **HPE's own example differs** for video: it puts multimedia at DSCP 26 (AF31) [24], which the
  access point sends as best effort. The service classes behind the values are in
  [qos.md](../../techniques/qos.md#service-classes-and-dscp).
- **Across tunnels:**

  | Tunnel | Outer DSCP |
  |---|---|
  | Access point to gateway | Copied from the client's packet [24] |
  | Switch to gateway (user-based tunneling) | Set by a QoS policy in the role; see [aruba-campus-switch.md](aruba-campus-switch.md#classification-and-marking) |
  | Fabric (VXLAN) | Not stated for IP packets; see [Open items](#open-items) |

### Queuing and scheduling

- **Congestion is mostly in the air.** HPE says that a well-planned LAN rarely needs queues [24]. Do
  the Wi-Fi changes first, then the uplinks of the access layer and the WAN edge.
- **Switches** have eight queues without priority; **access points** have the four Wi-Fi classes
  and, on Wi-Fi 7, automatic prioritization by measured quality [56]. Details are in
  [aruba-campus-switch.md](aruba-campus-switch.md#queuing-and-scheduling) and
  [aruba-campus-wlan.md](aruba-campus-wlan.md#queuing-and-scheduling).

### Application policy

One intent is entered up to three times: in the prioritization profile of the access points, in the
role policy of the gateways, and in role policy and queues of the switches. Compare them by hand;
see [aruba-central.md](aruba-central.md#application-policy).

- **Voice without a policy.** Calls of Teams, Zoom and unencrypted SIP are recognised and marked by
  the access point on its own. HPE's documents disagree on whether this takes Advanced [55], [24];
  see [aruba-campus-wlan.md](aruba-campus-wlan.md#open-items).

**Priority users (VIPs).** None of the documents read describes a function for them. Build it from
the role:

| Need | How | Limit |
|---|---|---|
| Recognize them | A directory group; ClearPass or Central NAC returns a role of its own | The group must be kept up to date |
| Priority in the air | A rule in the role sets the DSCP of their business applications, which selects the Wi-Fi class ([aruba-campus-wlan.md](aruba-campus-wlan.md#classification-and-marking)) | Better chances only; nothing is reserved |
| Bandwidth | Rate limits on the other roles ([aruba-campus-wlan.md](aruba-campus-wlan.md#queuing-and-scheduling)) | Holds others back; guarantees nothing |
| Priority on the LAN | The switches trust the DSCP, or mark by role ([aruba-campus-switch.md](aruba-campus-switch.md#classification-and-marking)) | Most series do not trust it by default |
| See them | A client tag groups them in the client list [60]; tags need Advanced | No score for the group found |
| Alarm | Stricter thresholds on the access points of their rooms: alerts can be set per site, device or label, not per client [61] | Watches the place, not the person |

- **Do not mark all their traffic as voice.** Their downloads would compete with calls.
- **Plan the radio first.** Coverage, spare capacity and 5 or 6 GHz in the executive rooms help more
  than marking.

## O&M

### Management platform

**Central manages everything:** switches, access points, gateways, and the fabric in the cloud form.
ClearPass and UXI have their own consoles.

| | Cloud Central | Central On-Premises 3.x |
|---|---|---|
| Smallest redundant form | Run by HPE | 3 nodes; 5 nodes on DL360 for all functions |
| Two sites | Run by HPE | Pair of clusters, 200 ms at most |
| Kept data | 30 days; reports 90 days | Not stated; not copied to the second site |

Details and sources are in [aruba-central.md](aruba-central.md). **Two versions are in use at
once:** the current Central still needs Classic Central for groups, some settings and the fabric
workflow. Train the team on both.

### Zero-touch onboarding

| | Cloud Central | Central On-Premises 3.x |
|---|---|---|
| How a device finds it | HPE's cloud, by serial number | DHCP options 43 and 60 |
| How it is accepted | It is in the inventory, with a subscription | It knows the shared key |
| Set up by hand | Core and VSX pairs; the first path to the internet | Core and VSX pairs; the DHCP server |

Work from the core outwards: aggregation and access switches need a way to Central before they can
be configured. The steps are in [aruba-central.md](aruba-central.md#zero-touch-onboarding).

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | Central: health, alerts, topology |
| Why can this client not connect? | Central: client connection times, live events; the NAC's log for the reason of a refusal |
| Is the Wi-Fi of this floor good enough? | Central: insights on coverage and roaming; a UXI sensor for the user's view |
| Is it the application or the network? | Application health, on tunnelled WLANs or Wi-Fi 7; UXI |
| Which switch drops the traffic? | Traffic Insight on the switches, one by one |
| Did last night's change break something? | UXI: tests run without users |
| Does the path between two switches hold its delay and loss? | IP-SLA on the switches |
| What is in the packets? | Capture from Central |

- **Wired users without tunnels are the blind spot:** Central shows their connection times and which
  applications they use, not how well those run. UXI sensors on a wired port fill it, but report to
  their own dashboard only [59].
- **DHCP snooping** on the access switches feeds the client's data as well as [First-hop
  security](#first-hop-security); enable it in both cases.
- **Several vendors.** Central shows other vendors' switches with few functions; UXI tests any
  network.

**Active tests**, with traffic made for the test:

| | From | Runs | Use it for |
|---|---|---|---|
| UXI | Sensor, or agent on an endpoint | All the time | What the user gets: joining, applications, voice |
| IP-SLA | 5420, 6200 and larger AOS-CX switches | All the time | Delay, jitter and loss between core, aggregation and WAN edge |
| Tests in Central | Switch, access point or gateway | When an operator starts them | Finding a fault: ping, trace, DNS, web, RADIUS, throughput, cable |

Without internet access there is no UXI. IP-SLA is then the only continuous test, and nothing tests
the Wi-Fi as a user would.

See [aruba-central.md](aruba-central.md#monitoring-and-troubleshooting),
[aruba-uxi.md](aruba-uxi.md#monitoring-and-troubleshooting) and
[aruba-campus-switch.md](aruba-campus-switch.md#active-tests-ip-sla).

### AI assistant

HPE Networking Copilot, in Central, is the only assistant of the solution.

| Question for the design | Answer |
|---|---|
| What does it do? | Answers questions, explains alerts, drafts AOS-CX commands; its Agentic Mesh finds some issues unasked |
| Does it change the network? | None of the documents read describes it; it recommends |
| Cloud or on premises? | Cloud Central only |
| What does it cost? | Advanced for every device of the account; 90-day trial |
| May it be used with strict data rules? | Open: ask HPE where the models run and what trains them; see [Open items](#open-items) |

- **Do not buy Advanced for Copilot alone.** Choose the tier for the fabric, roles and insights;
  Copilot then comes with it. A mixed estate goes without.
- **Do not count on it in operations planning.** It needs the internet and cloud Central, so it is
  gone in the outage where help is needed most. Keep the troubleshooting steps above.

Details and sources are in [aruba-central.md](aruba-central.md#ai-assistant).

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| Internet, or cloud Central | Traffic, tunnels, roles, clusters; logins through ClearPass on site | Logins of unknown clients through Central NAC; configuration, monitoring, location, client steering, alerts [40] | An on-site NAC where nobody may be locked out; AOS 10.8 with 802.11r for fast roaming |
| Central on premises | As above | As above, without the NAC | A second cluster; plan 6 to 8 hours for an unattended failover |
| The NAC | Clients already connected; known clients, from the caches [49], [50] | Unknown clients, unless a critical role lets them in | Two servers; the switch cache, off by default; AOS 10.8.2.0 for the site cache |
| One gateway of a cluster | All clients, without a new login | — | Spare capacity for one gateway |
| The whole gateway cluster | Bridged WLANs, wired users without tunnels | Tunnelled WLANs, about 2 minutes with a second cluster, otherwise until repair; tunnelled wired users fall back to a local role, if one is set | A second cluster with the same VLANs; the UBT fallback role |

- **The caches need setting up before the outage.** The switch keeps up to 1,024 clients.
- **The centralized design depends on one more thing** than the fabric: without the cluster, its
  wired users have only the fallback role.
- **A combined failure is the real test.** When the internet link of a site fails, Central, Central
  NAC and UXI are lost together. POC check: pull that link for an hour, connect a known client, an
  unknown client and a phone, roam between floors, and restart one switch and one access point.

Details are in [aruba-central.md](aruba-central.md#high-availability),
[aruba-campus-wlan.md](aruba-campus-wlan.md#high-availability),
[aruba-clearpass.md](aruba-clearpass.md#high-availability) and [Endpoint
authentication](#endpoint-authentication).

## Sizing

### Site models

HPE's reference campuses go by endpoints (Nov. 17, 2026) [22]:

| Model | Endpoints | Topology | Policy point | HPE's example |
|---|---|---|---|---|
| Small | 500 to 1,500 | Two tiers, Layer 2, routing on the WAN gateway | Access points, WAN gateway | 75 APs; 6300M access; 6300M or 8360 aggregation; no WLAN gateway |
| Medium | 5,000 to 15,000 | Three tiers, routing at aggregation | Gateway cluster; UBT optional | 500 APs; 6300M access; 8360 aggregation and core; 2 × 9240 |
| Large | Over 15,000 | Three tiers and a service aggregation block | Gateway cluster; UBT optional | 1,500 APs, 50,000 endpoints; 6300M access; 8360 aggregation; 8325 core; 4 × 9240 |
| NetConductor fabric | Not stated | Routed to the access | Access switch; gateway cluster for wireless | None |

- **Between 1,500 and 5,000 endpoints** HPE gives no model. Take the small design with gateways and
  routing on the collapsed core, which HPE describes as its extension [22].
- **Size a fabric by switches, not endpoints.** HPE says only that more than 100 access stacks can
  serve tens of thousands of devices [4]; use the figures below.

### Fabric scale

**One fabric, Routed-Access.** Validated values, not device limits, with AOS-CX 10.14 or later. HPE
publishes two sets that differ:

| | NetConductor guide [4] | Reference architectures [22] | Plan to |
|---|---|---|---|
| VTEPs | 256 | 168 | 168 |
| VRFs | 16 | 32 | 16 |
| VLANs (Layer 2 VNIs) | 32 | 64; 32 on the 6200 | 32 |
| Overlay hosts | 30,000 | 20,000 | 20,000 |

- **Plan to the last column** unless HPE confirms more for the design; see [Open
  items](#open-items).
- **A VSX pair is one VTEP** [4], and so is a VSF stack, which runs as one switch.
- **Models behind the first set:** 6300 as edge, 8360 as border, stub and route reflector. The
  route reflector holds a BGP session with each of the 256 VTEPs [4].
- **Beyond this size,** split into several fabrics [21] or ask HPE for Scaled-Access.

**One fabric, Scaled-Access:** 32 VRFs, 32 aggregation nodes and 1,000 extended edges (Classic
Central) [29]. The NetConductor guide gives no validated table for it [4].

**Several fabrics, per border leader** (8325 or 9300) [4], [28]:

| Fabrics | VTEPs per fabric | VRFs shared | VLANs, local | VLANs stretched to all fabrics | IPv4 routes, with host routes |
|---|---|---|---|---|---|
| 32 | 64 | 16 | 512 | 386 | 45,000 |

**Gateway cluster.** Wired users of UBT count as clients, and each switch or stack as a device, in
the same cluster limits as the WLAN [24]:

| Gateway | Nodes (max) | Clients per gateway | Clients per cluster | Devices per gateway | Devices per cluster |
|---|---|---|---|---|---|
| 9004, 9004-LTE | 4 | 2,048 | 8,192 | 128 | 512 |
| 9012 | 4 | 2,048 | 8,192 | 256 | 768 |
| 9106 | 6 | 8,192 | 32,768 | 2,048 | 4,096 |
| 9114 | 6 | 10,240 | 40,960 | 4,096 | 8,192 |
| 9240 | 6 | 32,768 | 131,072 | 4,096 | 8,192 |
| 9240 Silver | 6 | 49,152 | 196,608 | 8,192 | 16,384 |
| 9240 Gold | 6 | 65,536 | 262,144 | 16,384 | 32,768 |

Source: [23]. A cluster holds less than its nodes added up. HPE's cluster scale calculator, on the
same page, gives the nodes to add for redundancy.

### Design limits

- **Fabric:** all switches of a fabric in the same Central group [30]; OSPF underlay when Central
  builds it [4].
- **VSX pairs** must be complete before they join. An existing fabric switch cannot be turned into
  a pair [30].
- **Access points in the overlay:** segments no larger than a /23, about 500 access points; use
  several for more [4].
- **Two gateway clusters** cannot share a VLAN stretched through the fabric. A failover to the
  other cluster gives wireless clients a new address [21].
- **UBT and WAN, first-hop security, zones:** see [Wired policy
  enforcement](#wired-policy-enforcement) and [Virtual networks](#virtual-networks).
- **UBT clients per switch:** about 1,000 on any series, see
  [aruba-campus-switch.md](aruba-campus-switch.md#wired-policy-enforcement). A stack is one switch,
  so a tall stack reaches it first.
- **Mixed gateway models** cannot form one cluster [25].

## Open items

- **Priority users.** No function for them was found in the documents of Central, AOS 10 and
  ClearPass that were read. Ask HPE if a tender requires one. POC check: load a radio with ordinary
  clients, then compare delay and loss of a client with and without the priority role. See
  [Application policy](#application-policy).
- **Access point tier in a fabric.** Two HPE documents disagree, Advanced [4] or Foundation [2];
  the check is in [aruba-central.md](aruba-central.md#open-items).
- **Wireless in an on-premises 2.x fabric.** The 2.5.8 documents list AOS-8 wireless only [20],
  while fabric wireless uses AOS-10 [4]. A site that must stay off the cloud and wants wired and
  wireless users in one fabric may have no Aruba answer today; the check is in
  [aruba-central.md](aruba-central.md#open-items).
- **Validated size of one fabric.** The NetConductor guide gives 256 VTEPs with 16 VRFs, 32 VLANs
  and 30,000 hosts [4]; the reference architectures 168 with 32, 64 and 20,000 [22]. They may be
  two tests with a different balance. The lowest value of each is safe; ask HPE before exceeding
  it.
- **Fabric policy by protocol and port.** Classic Central says its fabric takes role-to-role rules
  only [30]; the NetConductor guide speaks of application, address and port policies too [4]. POC
  check: write a rule between two roles that permits TCP 443 only, and read the class on the egress
  switch. Also in [aruba-central.md](aruba-central.md#open-items).
- **Where the fabric workflow lives.** It is documented in Classic Central, not in the current
  Central; see [aruba-central.md](aruba-central.md#open-items) before starting a new fabric.
- **Series per role.** HPE's lists differ:
  - *Border leader:* the NetConductor guide [4] and Classic Central [31] include the 6400, and
    Classic Central the 8360; the AOS-CX 10.19 guide allows neither, and leaves the 6400 out as a
    border between fabrics too [28]. The 8325 and 9300 are on every list.
  - *Access-Aggregation Stub:* the guide's firmware table has the 6300 and 6400, its persona table
    only the 8100 and 8360 [4], the reference architectures only the 8360 [22].
- **5420 in a fabric.** Its place is unclear; see
  [aruba-campus-switch.md](aruba-campus-switch.md#wired-policy-enforcement).
- **Client data for tunnelled wired users.** The switch's client insight ignores them [52]. No
  document read says whether the gateway's reports classify them as well. POC check: tunnel a
  printer and a PC, and compare their type in Central with untunnelled ones. Also in
  [aruba-campus-switch.md](aruba-campus-switch.md#endpoint-identification).
- **Gateway authentication cache.** Documented for the branch gateway only; the check is in
  [aruba-campus-wlan.md](aruba-campus-wlan.md#open-items).
- **Monitor mode for role policy.** None of the documents read describes counting without dropping
  for role-to-role rules. POC check: look for a log-only action in Central's policy rule, and read
  the counters on the egress switch.
- **DSCP in the fabric.** No document read says whether an edge switch copies the DSCP of an IP
  packet to the VXLAN header. The POC check is in
  [aruba-campus-switch.md](aruba-campus-switch.md#open-items).
- **Tier for automatic voice priority on Wi-Fi.** Foundation or Advanced; the check is in
  [aruba-campus-wlan.md](aruba-campus-wlan.md#open-items).
- **Copilot and customer data.** Where its language models run and what trains them is not stated;
  see [aruba-central.md](aruba-central.md#open-items).
- **PEAP and TEAP with Central NAC,** and tunnelled WLANs with it; see
  [aruba-central.md](aruba-central.md#open-items).

## References

[1] "HPE Aruba Networking Central SaaS subscriptions," ordering guide, HPE, a00125615enw, Rev. 13. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00125615enw (accessed 2026-12-23). Verification: introduction to Table 1 (services that need a gateway); Table 1 (features by tier); Table 3 (switch classes); "HPE Aruba Networking Central SaaS subscriptions for wireless gateways", Tables 6 and 8; "Support features and optional add-ons" (grace period).

[2] "HPE Aruba Central on-premises," ordering guide, HPE, a00111266enw, Rev. 16. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00111266enw (accessed 2026-12-23). Verification: Table 1 (servers); Tables 2 and 3 (scale); Table 4 (features by tier, with the NetConductor and Copilot notes); Tables 6 and 7 (order numbers, switch classes); closing paragraph (grace period).

[3] "Central On-Premises," Validated Solution Guide, Nov. 30, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/002-central/central-090-central-on-premises/ (accessed 2026-12-23). Verification: introduction (3.x based on HPE Aruba Central, 2.x on Classic Central); "Hardware Requirements"; "Network Requirements"; "AP Onboarding Prerequisites" (AOS-10).

[4] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-23). Verification: "NetConductor Solution Components"; the centralized fabric and "Distributed Campus Fabrics" sections, each ending with its subscription tier; "Scaled-Access" design (allow-listed); "Licensing"; "Central Cloud vs. Central On-Prem (COP)"; "Hardware and Software Minimum Firmware Support Matrices".

[5] "Lifecycle Management," Classic Central FAQ, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/faqs/lifecycle-mgt.htm (accessed 2026-12-23). Verification: Table 1, row "Wireless Gateway"; "What happens to a device on Classic Central when its subscription expires?".

[6] "HPE Aruba Networking ClearPass Policy Manager," ordering guide, HPE, a00136883enw. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00136883enw (accessed 2026-12-23). Verification: "ClearPass license overview"; "ClearPass OnGuard licenses".

[7] "Network Monitoring FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/network-monitoring-faq.html (accessed 2026-12-23). Verification: "Which subscriptions provide access to the client visibility features?".

[8] "Overview," Open Locate, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/overview/ (accessed 2026-12-23). Verification: "Licensing" table.

[9] "Overview," Central location services, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/overview/ (accessed 2026-12-23). Verification: "Understanding CLE, ALE and Meridian".

[10] "HPE Aruba Networking Meridian 3 year Subscription End of Sale Announcement," Aug. 31, 2024, HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjIyNzY5 (accessed 2026-12-23). Verification: introduction and replacement table.

[11] "Subscriptions FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/subscriptions-faq.html (accessed 2026-12-23). Verification: the questions on Copilot, on UXI and on insights (note above Table 1).

[12] "HPE Aruba Networking User Experience Insight QuickSpecs," HPE, a00067750enw, V18, Jul. 6, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00067750enw.html (accessed 2026-12-23). Verification: Overview; Standard Features ("Integration with HPE Aruba Networking Central", components, "Ordering Information"); Configuration Information, "BTO Models".

[13] "HPE Aruba Networking Central On-Premises 3.0.4.5 Release Notes," Dec. 14, 2026 (PDF date), HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.5/HPE-Aruba-Networking-Central-On-Premises-3.0.4.5-Release-Notes.pdf (accessed 2026-12-23). Verification: "3.0.4.5 What's New" (no new features; the upgrade deadline under "Attention").

[14] "Release Overview," HPE Aruba Networking Central On-Premises 2.5.8 consolidated release notes, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/Consolidated_RN/Content/2.5.8/10/overview.htm (accessed 2026-12-23). Verification: release date, supported device types, largest cluster.

[15] "HPE Networking ClearPass Policy Manager QuickSpecs," HPE, c05272683, V22, Dec. 14, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05272683.html (accessed 2026-12-23). Verification: Overview; Standard Features ("HPE Aruba Networking Central Net Conductor"); Configuration Information, "BTO Models"; Technical Specifications, "Framework and Protocol Support".

[16] "AOS-CX 10.19 Command Line Interface Guide, 6300, 6400 Switch Series," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/CLI_6300-6400/index.html (accessed 2026-12-23). Verification: the release folder (10.19.xxxx), the newest in the AOS-CX documentation portal.

[17] "Supported Devices," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/supported-devices.html (accessed 2026-12-23). Verification: Tables 1 to 4 (access points, gateways, AOS-CX, AOS-S); the note that AOS-S configuration is in early access.

[18] "HPE Aruba Networking Clearpass Device Insight End of Sale Announcement," Dec. 31, 2025, HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjEyMTY2MA%3D%3D (accessed 2026-12-23). Verification: milestones; closing paragraph (Client Insights).

[19] "HPE Aruba Networking Airwave Appliance End of Sale Announcement (Rev-5)," Jul. 31, 2024, HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjY1MzE4 (accessed 2026-12-23). Verification: milestones and replacement table.

[20] "Scale Devices for Cluster," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/getting_started/nodes.htm (accessed 2026-12-23). Verification: Tables 1 and 2; "Limitations" (single node).

[21] "NetConductor Design," Campus Design, Validated Solution Guide, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-058-netconductor/ (accessed 2026-12-23). Verification: "Choosing the Fabric Deployment Model" (table); "Distributed Fabric Design" (single fabric size); "Overlay Design"; "Wireless Design", "Dual Cluster"; "IP Connectivity"; "Multi Fabric".

[22] "Campus Reference Architectures," Campus Design, Validated Solution Guide, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-060-reference-architectures/ (accessed 2026-12-23). Verification: "Small Campus", "Medium Campus", "Large Campus" with their example designs; "NetConductor", tables "Platform Support", "Platform Collocation" and "Validated Multi-Dimension Values for Routed-Access Design".

[23] "Capacity Planning," Campus Design, Validated Solution Guide, Apr. 7, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-062-reference-architectures-capacity/ (accessed 2026-12-23). Verification: "AOS 10 Gateway Scaling" (90XX/91XX and 92XX tables); "AOS 10 Cluster Scale Calculator".

[24] "Campus Design," Validated Solution Guide (PDF), Dec. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf (accessed 2026-12-23). Verification: chapter "User Based Tunneling Design" ("Gateway Design and Scaling", "Multizone Considerations", "Underlay Requirements", "Reserved vs. Extended Client VLAN", "User-Defined Roles"); "Quality of Service"; "WLAN Quality of Service".

[25] "Enforcement Models," Policy Design, Validated Solution Guide, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/110-policy-design/esp-policy-design-045-policy%20enforcement/ (accessed 2026-12-23). Verification: "Distributed Enforcement" (roles in data center fabrics). Cluster rule: the same guide as PDF, https://arubanetworking.hpe.com/techdocs/VSG/docs/110-policy-design/Media/PDF/Aruba_VSG_Policy_Design.pdf, the paragraph on homogeneous clusters.

[26] "User-based tunneling," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/index.html (accessed 2026-12-23). Verification: chapter "Dynamic Segmentation", topics "User-based tunneling", "Protocol and feature details" (multi-zone, fallback role), "Supported platforms and standards", "Unsupported features and restrictions", "Caveats", "FAQs" (questions 5, 12 and 20).

[27] "Group based policy (GBP)," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/index.html (accessed 2026-12-23). Verification: chapter introduction (deny by default, multicast note, local user roles); "GBP scenarios", "GBP limitations"; command "class gbp-ip" (protocol and port).

[28] "EVPN VXLAN multi-fabric solution," AOS-CX 10.19 VXLAN Guide, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/VXLAN/index.html (accessed 2026-12-23). Verification: topics "Supported platforms" and "VXLAN-EVPN Multi-fabric Scale Information".

[29] "Overlay Fabric Overview," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/nms/apps/acn/overlay-fabric/overlay_fabric.htm (accessed 2026-12-23). Verification: "Fabric Design"; "Fabric Personas".

[30] "Prerequisites," NetConductor, Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/acn/get-started/prerequisites.htm (accessed 2026-12-23). Verification: prerequisites; "NetConductor Caveats"; "NetConductor Fabric VSX Caveats".

[31] "Setting up the Multi-Fabric EVPN," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/acn/multi-fabric/setting_multi_fabric.htm (accessed 2026-12-23). Verification: "Selecting Border Leader for Multi-Fabric EVPN" (series and minimum releases).

[32] "Deployment Scenarios," NetConductor, Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/acn/acn-overview/deployment.htm (accessed 2026-12-23). Verification: the two "Centralized Multi-site Fabric" sections.

[33] "HPE Networking EdgeConnect SD-WAN Multi-Site," Campus Deploy, Validated Solution Guide, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/020-campus-deploy/campus-netconductor-deploy-154-distributed-overlay-external-ec/ (accessed 2026-12-23). Verification: "Prerequisites"; "Define Roles" (note); "Configure BGP EVPN on EdgeConnect".

[34] "EdgeConnect SD-WAN Gateway - Security Features Guide," technical white paper, release 9.5, Feb. 2025 (PDF date), HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/sdwan-PDFs/docs/tips/Security-Guide-9.5-Release-latest.pdf (accessed 2026-12-23). Verification: "VRF Segments and Limits"; the VXLAN integration part, "L2 Extension Limitations" and the BGP EVPN peering note.

[35] "Segmentation Design," Campus Policy Design, Validated Solution Guide, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-052-segmentation/ (accessed 2026-12-23). Verification: "Role Assignment" (basic principles).

[36] "Forwarding modes of operation," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/ (accessed 2026-12-23). Verification: "Traffic Forwarding Modes"; "Tunnel forwarding", "Roaming".

[37] "Access point deployments," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/ap-only/ (accessed 2026-12-23). Verification: "Roaming domain scaling"; "Hard roaming"; FAQ (Layer 3 mobility, bridged WLANs with EVPN-VXLAN). RADIUS proxy: "Gateway deployments," same site, https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gateway/, "Use cases".

[38] "Roaming and the key management service," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/roaming/ (accessed 2026-12-23). Verification: introduction; "Workflows".

[39] "Fundamentals," Roles, AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/fundamentals/ (accessed 2026-12-23). Verification: "User defined roles"; "Global client roles".

[40] "Survivability," AOS 10, Oct. 22, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/ (accessed 2026-12-23). Verification: "Client devices" (ClientMatch); "Managed devices" (AirMatch).

[41] "HPE Aruba Networking Central On-Premises 3.0.4.0 User Guide," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-Aruba-Networking-Central-On-Premises-3.0.4.0-User-Guide.pdf (accessed 2026-12-23). Verification: "HPE Aruba Networking Central On-Premises Unavailability Impact on AOS-10 Services", Tables 2 (ClientMatch) and 3 (roaming); "Feature Availability on HPE DL360"; "What's New in AOS-10.8.0.0". IoT Operations: search of the whole guide.

[42] "Architecture," Central location services, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/architecture/ (accessed 2026-12-23). Verification: "Data retention"; "Accuracy".

[43] "HPE Aruba Networking IoT Operations," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/iot/iot.htm (accessed 2026-12-23). Verification: introduction; "Terminology"; Tables 2 and 5.

[44] "ClearPass 6.14 Installation Guide," HPE Support Center, sd00007984en_us, revised Nov. 11, 2026. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007984en_us (accessed 2026-12-23). Verification: "Virtual Appliance Requirements"; "Cloud Instance Deployment Requirements".

[45] "Core vs Subscriptions Capabilities," Central NAC, HPE Networking NAC, Jun. 4, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-understanding-foundation-vs-advanced-subscriptions/ (accessed 2026-12-23). Verification: comparison table (EAP-TLS; no posture or TACACS+ row).

[46] "Get Started with Central NAC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/get-started-with-central-nac.html (accessed 2026-12-23). Verification: the notes.

[47] "Identity Providers," Central NAC, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-idps/ (accessed 2026-12-23). Verification: the list of supported providers.

[48] "Central NAC with Third-Party Network Access Devices (NADs)," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-with-3rd-party-vendor-nad/ (accessed 2026-12-23). Verification: "Introduction"; "Configuration for third-party NADs".

[49] "Cached-critical role," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/port-access/cached-critical-role.html (accessed 2026-12-23). Verification: "Syntax"; "Restrictions".

[50] "What's New," AOS-10 10.8.2.0, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/wireless/what-s-new.html (accessed 2026-12-23). Verification: "Site-Wide Authentication Survivability and Denylist Synchronization".

[51] "Port access," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/index.html (accessed 2026-12-23). Verification: chapter "Port access", topic "Port access 802.1X authentication" (third-party RADIUS servers such as Microsoft NPS and FreeRADIUS).

[52] "FAQs," User-based tunneling, AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/index.html (accessed 2026-12-23). Verification: chapter "Dynamic Segmentation", topic "FAQs", question 23.

[53] "qos trust," AOS-CX 10.19 Quality of Service Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/QoS_5420-6200-6300-6400/qos-commands/qos-trust.html (accessed 2026-12-23). Verification: QoS commands > qos trust (parameter "none", default). The same default in the guides for the 8100 and 8360 and for the 832x and 9300.

[54] "qos trust," AOS-CX 10.19 Quality of Service Guide, 2550, 2560, 4100i, 6000, 6100 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/QoS_2550-2560-4100i-6000-6100/qos-commands/qos-trust.html (accessed 2026-12-23). Verification: QoS commands > qos trust (parameter "cos", default).

[55] "Co-existence with UCC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/co-existence-with-ucc.html (accessed 2026-12-23). Verification: "Licensing requirements".

[56] "Dynamic Application Prioritization Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/dynamic-application-prioritization-profile.html (accessed 2026-12-23). Verification: introduction and note.

[57] "Supported Platforms," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/application-recognition-and-control/supported-platforms.html (accessed 2026-12-23). Verification: Application Recognition and Control > Table 1.

[58] "Requirements to Measure Application Health," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/requirements-to-measure-application-health.html (accessed 2026-12-23). Verification: Table 1.

[59] "User Experience Insight (UXI) Integration FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/user-experience-insight-uxi-integration-faq.html (accessed 2026-12-23). Verification: the question on sensors connected through a wired switch.

[60] "Client Tags," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/client-tags.html (accessed 2026-12-23). Verification: the opening sentence (collections of clients).

[61] "Configuring Alerts," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/configuring-alerts.html (accessed 2026-12-23). Verification: the list of alert types (access point, bridge, gateway, switch, third-party switch); Table 1, "Inherits From" (global, site and device level) and "Labels"; Table 2, "Criteria" (threshold, observation period).

[62] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Secure Access," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_secure_wired_access.html (accessed 2026-12-23). Verification: the RADIUS DTLS settings of a network device; no RADIUS over TLS on TCP.

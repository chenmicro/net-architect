# HPE Juniper Networking Campus Solution

**Scope: the HPE Juniper Networking campus: EX switches and Mist access points managed by the HPE
Mist cloud, with Mist Access Assurance as the NAC**, checked Dec. 23, 2026. It follows the solution
layout in
[network-design.md](../../scenarios/network-design.md#solution-file). Each product has its own file,
listed in [Components](#components); see the [HPE hub](hpe.md) for other product lines.

Named only for their role in the campus fabric: QFX switches and the MX204, MX301 and MX304
routers. SRX firewalls appear as the fabric's WAN router and as the sensor of ATP Cloud. Left out:
their own functions and sizes, SD-WAN, Mist Routing Assurance and Data Center Assurance, Apstra, and
Mist for managed service providers. Mist also manages AOS-CX switches, from AOS-CX 10.18.1002 or
10.19.0001 depending on the model [1]; that mix is not covered.

## Business model

**Mist subscriptions carry the solution.** Every access point needs a Wi-Fi Assurance subscription
and every Mist-managed switch a Wired Assurance one, for 1, 3 or 5 years [2]. NAC, the assistant,
location and long-term analytics are bought on top.

**First choice: may HPE's cloud manage the devices?**

| Answer | Use | What it means |
|---|---|---|
| Yes | The Mist cloud | All functions in this file |
| No | EX switches without Mist | The switches also run standalone, with their own licences [2]; Mist wireless, the fabric workflow, Marvis and Access Assurance are all cloud functions |

No on-premises form of Mist was found in the documents read; see [Open items](#open-items). A
Mist Edge appliance on the site carries user traffic or relays authentication, but does not replace
the cloud ([juniper-campus-wlan.md](juniper-campus-wlan.md#access-controllers)).

**Second choice: which fabric.** It decides which switches need the highest licence tier. Mist
builds three types [1]:

| Design | Where the fabric ends | Fits | Licence tier of an EX access switch |
|---|---|---|---|
| No fabric | — | VLANs, or routed access | Standard for basic Layer 2 and 3; Advanced for OSPF, VRF and VRRP [2], [3] |
| EVPN multihoming | Collapsed core, up to four switches; one site only [1] | Small and midsize sites that keep their access switches | Standard: the switch attaches by LACP and runs no EVPN |
| Core-distribution (CRB or ERB) | Distribution [1] | Three tiers that keep their access switches | Standard, for the same reason |
| IP Clos | Access [1] | Segmentation between users at the access port | Premium: EVPN-VXLAN and group-based policy are in no lower tier [3] |

- **CRB or ERB.** The default gateway sits on the core (CRB, centrally routed) for traffic that
  mostly leaves the campus, or on the distribution (ERB, edge-routed) for traffic between users and
  for multicast [1].
- **Only IP Clos segments at the access switch.** In the other two, the fabric starts one level
  higher, so two users on one access switch and VLAN are not separated by the fabric; ZTIS can add
  it.
- **Zero Trust Inline Segmentation (ZTIS)** is a separate choice: group rules between users of one
  VLAN, and from users to outside prefixes and ports, with or without a fabric [4], [5]. It is what
  brings policy into the first two designs. It needs EX4100 or EX4400 access switches and, in a
  fabric, EX4650 or QFX5120 switches above them [6]; see
  [Wired policy enforcement](#wired-policy-enforcement).
- **A QFX5110 or QFX5120 fabric node needs Advanced 2.** Its tiers are A1, A2 and P1; EVPN-VXLAN,
  ESI-LAG and group-based policy start at A2, and L3 VPN at P1. The QFX5130 and QFX5700 have no
  group-based policy in any tier [3].
- **Every member of a Virtual Chassis needs its own licence**, all of the same tier [3]. A
  four-switch IP Clos access stack takes four Premium licences.

**Third choice: where wireless traffic enters the network.** Access points bridge it locally by
default. A central data path adds Mist Edge appliances and one Mist Edge subscription for each
access point that tunnels [2]. The IP Clos, CRB and ERB validated designs advise considering a Mist
Edge above 2,000 wireless clients [7], [8], [9]; see [Control model](#control-model).

**Services and how they are bought** [2]:

| Service | Included in | Otherwise |
|---|---|---|
| Network access control (Access Assurance) | — | Per active client, Standard or Advanced; see [juniper-access-assurance.md](juniper-access-assurance.md#licensing) |
| Pre-shared keys per device (IoT Assurance) | Access Assurance | — |
| Local authentication when the cloud is out of reach (Site Survivability) | — | Per client, on top of Access Assurance |
| Assistant (Marvis) | Switches: the Flex and 2S bundles. Access points: the AI bundle | Per access point or switch |
| Endpoint agent (Marvis Client) | — | Per client |
| Asset location (Asset Visibility) and indoor navigation (User Engagement) | The access point AI bundle | Each per access point, for every access point of the site |
| Reports over more than 13 months (Premium Analytics) | The access point AI bundle | Per access point or switch |
| IoT discovery and threat detection (ATP Cloud) | The Premium tier of an SRX firewall; the infected host feed already in Advanced [3] | Not a Mist subscription |

Order numbers, bundles, switch classes and expiry are in
[juniper-mist.md](juniper-mist.md#licensing).

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| HPE Mist cloud | Management of access points and switches, fabric workflow, Marvis, location services | Cloud service, continuous | [juniper-mist.md](juniper-mist.md) |
| Access Assurance | NAC as a cloud service: 802.1X, MAC authentication, keys per device | Cloud service, continuous | [juniper-access-assurance.md](juniper-access-assurance.md) |
| EX switches | Access, distribution and core; fabric roles by series | Junos OS 26.2R1 [10] | [juniper-campus-switch.md](juniper-campus-switch.md) |
| Access points | Wi-Fi, Bluetooth location | Wi-Fi 7 and Wi-Fi 6 models | [juniper-campus-wlan.md](juniper-campus-wlan.md) |
| Mist Edge | Ends the tunnels of centrally forwarded WLANs; relays other vendors' authentication to Access Assurance | ME-X6, ME-X2-M, ME-VM; ME-VM-OC-PROXY for the relay | [juniper-campus-wlan.md](juniper-campus-wlan.md#access-controllers) |
| QFX5110, QFX5120, QFX5130, QFX5700, QFX10000 | Fabric core, distribution or services block; the QFX5120 also access [1] | — | — |
| SRX firewall with ATP Cloud, optional | IoT discovery from traffic, malware and threat detection; see [Threat containment](#threat-containment) | IoT discovery from Junos OS 22.1R1 [11] | — |
| MX204, MX301, MX304 | Fabric core, collapsed core or border; **beta** [1] | Junos OS 24.4R2-S4 or later [1] | — |

- **No wireless controller is required.** The cloud holds the control functions; a Mist Edge is
  added only for a central data path.
- **Do not plan on the MX as a fabric node yet.** Its onboarding for campus fabrics is a beta
  feature that HPE enables on request (Nov. 30, 2026) [1], [12].

## Feature names

The vendor's own names for its features, so that a name from a brochure or a tender can be found.
Documents of 2026 write "HPE Mist" or "HPE Mist Networking" where older ones have "Juniper Mist".

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | Wired Assurance | Switch management in the Mist cloud, and its subscription | [Licensing](juniper-mist.md#licensing) |
| LAN | Campus fabric | The EVPN-VXLAN fabric that Mist builds: EVPN multihoming, core-distribution, IP Clos | [Overlay](#overlay) |
| LAN | CRB, ERB | Centrally routed and edge-routed bridging: default gateway on the core or on the distribution | [Overlay](#overlay) |
| LAN | Service block | The border switches of a fabric | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Pod | A building's access and distribution switches in the fabric workflow | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Bridged overlay | A fabric that only switches, with the gateways on the WAN router | [Virtual networks](#virtual-networks) |
| LAN | Group-based policy (GBP), Scalable Group Tag (SGT) | Rules between groups; the tag is the number of the group | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | Zero Trust Inline Segmentation (ZTIS), Unified Access Policy (UAP) | Group rules at the access switch, also without a fabric. UAP is the name in HPE's design guide of Nov. 2026 [6] and in the Junos CLI, `unified-access-policy` [4] | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | Virtual Chassis | Stacking: several switches run as one | [Access](juniper-campus-switch.md#access) |
| LAN | EZ-LAG | Two switches as an EVPN pair without a full fabric, instead of MC-LAG; in the Advanced tier | [Licensing](juniper-mist.md#licensing) |
| WLAN | Wi-Fi Assurance, Wireless Assurance | Access point management in the Mist cloud, and its subscription (SUB-MAN) | [Licensing](juniper-mist.md#licensing) |
| WLAN | Mist Edge | Appliance that ends the access points' tunnels | [Access controllers](juniper-campus-wlan.md#access-controllers) |
| WLAN | Configuration persistence | The access point keeps its full configuration and restarts from it without the cloud; off until enabled per site | [High availability](juniper-mist.md#high-availability) |
| WLAN | Custom forwarding | Setting of a WLAN: local, or tunnelled to a *Site* or *Org Mist Edge* | [Forwarding](juniper-campus-wlan.md#forwarding) |
| WLAN | Shuffle, Shuffle by Site | How access points spread over the Mist Edges of a cluster | [Mist Edge clusters](juniper-campus-wlan.md#mist-edge-clusters) |
| WLAN | WxLAN | The wireless access rules, enforced on the access point | [Wireless policy enforcement](#wireless-policy-enforcement) |
| WLAN | Personal WLAN | A client reaches only devices with the same key or user name | [Wireless policy enforcement](juniper-campus-wlan.md#wireless-policy-enforcement) |
| WLAN | Radio Resource Management (RRM) | Channel and power planning in the cloud | [RF optimization](#rf-optimization) |
| WLAN | Auto cancellation, auto conversion | Turning surplus 2.4 GHz radios off, or into 5 GHz radios | [RF optimization](juniper-campus-wlan.md#rf-optimization) |
| WLAN | Bonjour gateway | Finds Apple and Google devices across VLANs | [Service discovery](juniper-campus-wlan.md#service-discovery-bonjour-gateway) |
| WLAN | Virtual BLE (vBLE) | Antenna array in the access points for Bluetooth location | [Access points](juniper-campus-wlan.md#access-points) |
| WLAN | Asset Visibility, User Engagement | Location of tagged assets; indoor navigation and proximity messages | [Location](juniper-mist.md#location) |
| WLAN | Live View, autoplacement | The floor plan with live positions; finding the positions of the access points | [Location](juniper-campus-wlan.md#location) |
| Security | Access Assurance | NAC as a cloud service | [juniper-access-assurance.md](juniper-access-assurance.md) |
| Security | IoT Assurance | Pre-shared keys per device or user (MPSK, PPSK) | [Licensing](juniper-access-assurance.md#licensing) |
| Security | Site Survivability, NAC Edge | Authentication from a cache on the Mist Edge while the cloud is out of reach | [High availability](juniper-access-assurance.md#high-availability) |
| Security | Auth Proxy | Mist Edge function that connects other vendors' devices to Access Assurance | [Deployment models](juniper-access-assurance.md#deployment-models) |
| Security | Mist Auth | The setting that selects Access Assurance as the server of a WLAN or switch | [Endpoint authentication](juniper-campus-wlan.md#endpoint-authentication) |
| Security | Auth policy, auth policy label | The NAC's ordered rules, and the conditions and results they are built from | [Policy model](juniper-access-assurance.md#policy-model) |
| Security | Dry Run | A rule that only counts the clients it would match | [Policy model](juniper-access-assurance.md#policy-model) |
| Security | Onboard CA | Certificate authority in the cloud for client certificates, also by SCEP | [Endpoint authentication](juniper-access-assurance.md#endpoint-authentication) |
| Security | PSK portal, NAC portal | Self-service for personal devices: a key, or a certificate. "Personal Network Experience" is a name of the first | [Guest and BYOD onboarding](juniper-access-assurance.md#guest-and-byod-onboarding) |
| Security | Wi-Fi 7 Security | WLAN option with GCMP-256 and beacon protection, needed for Wi-Fi 7 | [WLAN security](juniper-campus-wlan.md#wlan-security) |
| Security | Honeypot, evil twin | A foreign access point that sends your WLAN name | [WLAN security](juniper-campus-wlan.md#wlan-security) |
| Security | Advanced Threat Prevention Cloud (ATP Cloud), Sky ATP | HPE's threat detection in the cloud for SRX firewalls | [Threat containment](#threat-containment) |
| Security | Security IoT | Recognition of IoT devices from their traffic, by SRX and ATP Cloud | [Endpoint identification](#endpoint-identification) |
| Security | SecIntel, infected host feed | Lists of dangerous servers and of own hosts that seem infected, for firewalls, routers and switches | [Threat containment](#threat-containment) |
| Application | Override QoS | One Wi-Fi class for all traffic of a WLAN | [Classification and marking](juniper-campus-wlan.md#classification-and-marking) |
| Application | Marvis Large Experience Model (LEM), Shapley ranking | Prediction of poor call minutes, and the order of their causes | [Application recognition](juniper-mist.md#application-recognition) |
| O&M | Claim, adopt | Taking a new device into Mist by its code; taking in one already in service | [Zero-touch onboarding](juniper-mist.md#zero-touch-onboarding) |
| O&M | CloudX | The switches' newer connection to Mist, over TCP 443 only | [Zero-touch onboarding](juniper-mist.md#zero-touch-onboarding) |
| O&M | Service Level Expectations (SLE) | The share of user time that met a target, with the causes of the rest | [Monitoring and troubleshooting](juniper-mist.md#monitoring-and-troubleshooting) |
| O&M | Marvis, Virtual Network Assistant (VNA) | The assistant and its troubleshooting functions | [AI assistant](juniper-mist.md#ai-assistant) |
| O&M | Marvis Actions; driver-assist, self-driving | List of detected faults; repaired by people, or by Marvis itself | [AI assistant](juniper-mist.md#ai-assistant) |
| O&M | Marvis Minis, digital twin | Tests of login, DHCP, DNS and applications without users | [Monitoring and troubleshooting](juniper-mist.md#monitoring-and-troubleshooting) |
| O&M | Marvis Client | Agent on Android, Windows and macOS that reports the endpoint's view of the Wi-Fi. The iOS and Linux forms install certificates | [Monitoring and troubleshooting](juniper-mist.md#monitoring-and-troubleshooting) |
| O&M | HPE Mist MCP Server | Read-only access to Mist for the customer's own AI assistant | [AI assistant](juniper-mist.md#ai-assistant) |
| O&M | Premium Analytics | Reports over more than 13 months of data | [Licensing](juniper-mist.md#licensing) |
| O&M | Flex | The three software tiers of a switch: Standard, Advanced, Premium | [Licensing](juniper-mist.md#licensing) |

## LAN

Three fabrics share one technology and differ in where it starts, chosen in
[Business model](#business-model). In this part, *upper-layer fabrics* are EVPN multihoming, CRB and
ERB, whose access switches are outside the fabric.

### Overlay

| | EVPN multihoming | CRB | ERB | IP Clos |
|---|---|---|---|---|
| Underlay and control plane | eBGP for both, over /31 links [1], [7] ([evpn.md](../../techniques/evpn.md)) | Same | Same | Same |
| Data plane | VXLAN between the collapsed cores ([vxlan.md](../../techniques/vxlan.md)) | VXLAN between distribution and core | Same as CRB | VXLAN from access to access |
| User gateway | Collapsed core, virtual gateway [13] | Core, virtual gateway [1] | Distribution, anycast [1] | Access, anycast [1] |
| Access switch | LACP to an ESI-LAG [1] | Same | Same | Routed, ECMP [1] |
| IPv6 underlay | Yes | No [7] | Yes | Yes |
| Policy inside a VLAN | ZTIS | ZTIS | ZTIS | Group-based policy, with or without ZTIS |

- **Addresses per VLAN.** A virtual gateway needs one address of its own on each core besides the
  shared one, so keep four free in every user subnet. An anycast gateway needs none [13].
- **IPv6 users need an IPv6 underlay,** so CRB cannot serve them. Give the addresses by DHCPv6, not
  SLAAC: every extra address takes a route in the fabric [7], [13].
- **MTU.** The validated configuration sets 9,192 bytes on the fabric links and 9,000 on the user
  gateways [7]. Any transmission equipment between buildings must carry it.
- **VLAN and VNI.** Mist sets the VNI to the VLAN ID plus 10,000, and it cannot be chosen [7]. Agree
  the VLAN plan before two fabrics are joined.
- **Fabrics created since July 2026 use MAC-VRF** instances; older ones stay as they are [14].
  Expect two configurations in a customer with both.

What Mist configures and what stays manual is in [juniper-mist.md](juniper-mist.md#overlay).

### Fabric roles by level

Levels are the [switch levels](../../scenarios/network-design.md#switch-levels). The EX series of
each role are in [juniper-campus-switch.md](juniper-campus-switch.md)
([Distribution and core](juniper-campus-switch.md#distribution-and-core),
[Access](juniper-campus-switch.md#access)); the QFX5120 can take every role [1].

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Access, IP Clos | A3 | Ends VXLAN, holds the gateway, enforces policy [1] | Premium licence on every member; no group-based policy on the EX4300-MP [7] |
| Access, upper-layer fabrics | A2 or A3 | Layer 2 switch with a LAG to the fabric [1] | A3 if ZTIS is wanted; another vendor's switch works, over standard LACP [1] |
| Distribution | C, or EX4400-24X and EX4400-48F [1] | ERB: gateway. CRB: Layer 2 VXLAN only. IP Clos: routes [1] | In pairs, one pair for each building (*pod*) |
| Core | C or chassis [1] | Joins the pods; gateway in CRB [1] | At most four [13] |
| Collapsed core | C, chassis or EX4400-24X [15] | Core and distribution in one [1] | At most four, in a full mesh rather than a ring [15] |
| Border (*service block*) | C, chassis or EX4400 [1] | Attaches WAN routers, firewalls, servers and Mist Edge [1] | On the core by default; one or two dedicated switches instead [1] |

- **More than two cores need a dedicated border pair** [13]. HPE recommends the pair for smaller
  production fabrics too. Size it for the traffic between VRFs, which all crosses it.
- **Virtual Chassis at the access only,** with about half the maximum number of members. The ring
  between the members is the bottleneck [7].
- **Links.** Each distribution switch needs one link to each core it uses. Not every pod has to
  reach every core [1].
- **Pods** can be buildings. In CRB and ERB each pod can have its own set of VLANs toward the access
  switches [16].

### Virtual networks

- **What a virtual network is.** A VRF, with its VLANs as Layer 2 VNIs. Mist puts every VLAN in one
  default VRF unless told otherwise [1].
- **How many to use.** With group-based policy HPE recommends a single VRF, and lets the groups do
  the rest [17]. Add VRFs for what must be inspected, guests and OT for example. The validated
  designs were tested with 10 to 20; see [Fabric scale](#fabric-scale).
- **How endpoints map to one.** The port profile or the RADIUS server gives the VLAN, and the VLAN
  belongs to a VRF. HPE prefers RADIUS to Mist's own dynamic port profiles [7].
- **Between VRFs.** Mist allows no route leaking inside the fabric. The traffic goes to the WAN
  router or firewall and comes back [17], [13]. A route can be added to a VRF to point at that
  device [1].
- **Gateway outside the fabric** (*bridged overlay*). The fabric only switches, and the WAN router
  holds the gateways. Use it to replace an MC-LAG core without moving gateways. It stops at about
  250 VLANs, Mist shows no client addresses, and group policy works only inside a VLAN [13].

**No fabric:** VLANs and VRFs as on any campus. VRFs need the Advanced tier
([Licensing](juniper-mist.md#licensing)).

### Wired policy enforcement

**How an endpoint gets its group.** The RADIUS server returns a group tag, a number from 1 to
65,535, after 802.1X or MAC authentication [4]. Any server that can send Juniper's vendor attributes
will do; the attributes are in
[juniper-campus-switch.md](juniper-campus-switch.md#wired-policy-enforcement). Static tags are the
fallback.

**What each design can do** [6]:

| | Upper-layer fabric with ZTIS | IP Clos | No fabric, with ZTIS |
|---|---|---|---|
| Group to group, same VLAN | Yes | Yes | Yes |
| Group to group, between VLANs of a VRF | No | Yes | No |
| Group to an address prefix | Yes | No; see [Open items](#open-items) | Yes |
| Match on protocol and port | Yes | Yes | Yes |
| Deny by default | No | Yes, by CLI | No |
| Static group by source prefix | No | Yes | No |
| Groups of locally bridged wireless clients | Yes, from the access point | Only with ZTIS | Yes, from the access point |
| Rules | 1,500 | 250 | 1,500 |

**How the group travels:**
- **IP Clos.** Mist always enforces at the ingress switch. The switches learn each other's groups
  from EVPN routes, by a Juniper extension, and **the group field in the VXLAN header stays zero**
  [17]. A VTEP of another vendor therefore receives no group from a Mist fabric.
- **ZTIS.** Access points and switches announce the group of each MAC address in Juniper's own
  Layer 2 messages [4]. The WAN router needs no support for it.

**Hardware for ZTIS** (Junos OS 24.4R2-S3 in that train, or 25.4R1-S1) [6]:
- **Access switch:** EX4100 or EX4400, which enforce.
- **First fabric layer above it:** EX4650 or QFX5120 on every collapsed core or distribution switch,
  since it has to pass the messages into the fabric. The same holds for the border switches where a
  Mist Edge connects.
- **Access points:** not the AP21, AP41 or AP61.

**Rules and limits:**
- **Permitted by default.** Write the denials, or add a default deny by CLI in IP Clos. With ZTIS,
  close the way to other networks with prefix rules [6].
- **Broadcast, multicast and unknown unicast are never filtered** by group [4].
- **Groups end at the VRF.** Traffic that leaves for the WAN router and returns has lost its
  group [17].
- **A desktop switch hides its clients from each other.** Clients behind an unmanaged switch talk
  without passing the access switch, and need a second MAC authentication there to get a group
  [17].
- **Turning it on interrupts traffic.** The first tag restarts the forwarding engine of a standalone
  switch, and a Virtual Chassis has to be rebooted by hand [17]. Plan one maintenance window for the
  whole fabric, and always keep at least one tag and one rule afterwards [17].
- **Junos OS 24.2R2 or later** for group policy on the access switches of a Mist IP Clos [17].

### Data center handoff

HPE recommends eBGP wherever the WAN router can do it [13].

| Way | Carries VRF | Carries group | Use |
|---|---|---|---|
| Layer 3: one eBGP or OSPF session per VRF, each on its own VLAN of the link [13] | Yes, if the peer has VRFs | No | Any data center, any vendor, or a firewall |
| Layer 2: one transport VLAN per VRF over an ESI-LAG, with static routes [13] | Yes, if the peer has VRFs | No | Small sites, where the peer has no routing protocol |
| EVPN VXLAN joined at the border (Junos OS *DCI stitching*) [4] | Yes, and stretched VLANs | From Junos OS 26.4R1 [4]; see [Open items](#open-items) | A Junos data center fabric, configured by CLI |

- **Mist has no workflow for the third way.** HPE's design guide speaks of data center interconnect
  as a future feature of the eBGP attachment [13].
- **AS numbers.** Choose the peer's below the range Mist uses for the fabric, and one for all VRFs
  [13].
- **OSPF needs CLI** for its route filters; with eBGP everything is in the portal [13].
- **Two WAN routers** need VRRP and LACP in the Layer 2 way. Firewalls must also synchronize their
  sessions [13].
- **Announce the loopback range of each VRF** to the data center in ERB and IP Clos, or the replies
  of the DHCP server do not come back [13].
- **Cisco ACI, NX-OS and Huawei CloudFabric:** none of the documents read describes an exchange of
  groups with them (Dec. 2026). Use the Layer 3 way.

## WLAN

The access points' and Mist Edges' own behaviour is in
[juniper-campus-wlan.md](juniper-campus-wlan.md); this part holds what the solution adds.

### Control model

**The Mist cloud is the controller.** It configures the access points and plans the radio; the site
has no controller appliance [18]. A Mist Edge adds a central path for the traffic, not control [19]:

| | Access points only | With Mist Edge |
|---|---|---|
| Traffic | Bridged at the access point | Tunnelled to the Mist Edge, or both by VLAN |
| One area without a change of address | The access switches that share the client VLANs | Every access point of the cluster |
| Policy | Access point | Access point; the Mist Edge has none |
| RADIUS clients | Every access point | Every access point, or the Mist Edge as a proxy |
| Added cost | None | Appliances, and a subscription per access point that tunnels |
| Fits | Small sites, buildings that are routed apart | Large campuses, guests to a DMZ |

- **Take Mist Edges** above 2,000 wireless clients in one Layer 2 network [19], where clients must
  keep their address across routed buildings, or where guests must leave through a DMZ.
- **Plan for the loss of the cloud.** Turn on configuration persistence on every site. What
  continues is in [juniper-mist.md](juniper-mist.md#high-availability).

Models, clusters, failover times and latency are in
[juniper-campus-wlan.md](juniper-campus-wlan.md#access-controllers).

### Forwarding

Local or tunnelled (L2TPv3), set per WLAN or per VLAN [18]. The tunnel is not encrypted by default
[7]. Details are in [juniper-campus-wlan.md](juniper-campus-wlan.md#forwarding); other vendors'
tunnels are in [capwap.md](../../techniques/capwap.md#cross-vendor--variants).

### Fabric wireless

The access points are not VXLAN endpoints. Their traffic enters the fabric in one of two ways [7]:

| | Local WLAN | Tunnelled WLAN |
|---|---|---|
| Path | From the access point into a VLAN of the access switch | L2TPv3 to a Mist Edge at the border, and from there into the fabric |
| Client's gateway | Same as for wired users | In the VRF of the wireless VLANs, reached at the border |
| What the fabric sees when a client roams | Its MAC address moves to another switch | Nothing: the MAC address stays behind the Mist Edge |
| Group of each client seen by the fabric | Only with ZTIS | Only with ZTIS, on the border switches too [20] |

- **Choose tunnelled** above 2,000 wireless clients in the fabric, or where clients must roam fast
  [7]. Otherwise stay local.
- **All tunnelled traffic crosses the border.** Size the border switches for the total wireless
  load.

**Local WLANs: check the protection against duplicate MAC addresses.** The fabric can take a roaming
client for a loop and block it. Fabrics created since May 29, 2025 have relaxed values. Older ones
need CLI lines from HPE's design [7].

**Connecting the Mist Edges** [7]:
- **At the border, never at access switches.** Each Mist Edge has one LAG to both border switches,
  which see it as an ESI-LAG. One HPE text says one switch only; see [Open items](#open-items).
- **Keep each area on one Mist Edge.** Two active ones would make addresses jump between them.
  Either put two in one cluster with *Shuffle by Site* [7], or one each in a primary and a secondary
  cluster [13].
- **To grow, divide the clients:** by site, by VLAN or by building, each with its own pair. Plan at
  most 4,000 access points for one pair [7]. Clients should not roam between two parts.
- **Give wireless clients their own VLANs,** present at the border only. Wired and wireless users
  can still share a VRF.
- **Two more VLANs:** one for the access points at the access switches, one for the Mist Edges'
  tunnel addresses at the border. Put both in the same VRF, or the tunnels run through the WAN
  router.
- **DHCP relay** stays in the fabric, not on the Mist Edge.

### Roaming

- **Local:** the address stays only among access points that share the client VLAN. Between routed
  buildings the client gets a new one [18]. In an IP Clos, a VLAN can span all access switches.
- **Tunnelled:** the address stays within one cluster.
- **Fast roaming.** By default the access points do not share keys, so a client authenticates in
  full at each new one. Turn on 802.11r [18].

Settings and limits are in [juniper-campus-wlan.md](juniper-campus-wlan.md#roaming).

### Wireless policy enforcement

Wireless users have two kinds of rules, written in different places:

| | WxLAN | Group rules of the switches |
|---|---|---|
| Enforced by | The access point, on what the client sends [18] | The access switch; the border switch for tunnelled WLANs [20] |
| User known by | RADIUS attribute or role of the key [18] | Group tag from RADIUS, announced by the access point [4] |
| Good for | Client to applications, networks and host names | Client to other clients, wired and wireless, by group |
| Needs | Nothing more | ZTIS |

- **Use WxLAN for what a user may reach,** and the group rules between users.
- **Without ZTIS** the fabric does not know the group of a wireless client. The switch can only give
  one group to all clients of a WLAN's VLAN or prefix, by a static rule [17].
- **Tunnelled WLANs and ZTIS.** The access point sends the group through the tunnel. The border
  switch at the Mist Edge is then the first to enforce it, and must support ZTIS [20].

Rule order and defaults are in
[juniper-campus-wlan.md](juniper-campus-wlan.md#wireless-policy-enforcement).

### RF optimization

RRM in the cloud plans channel and power once a night, and learns from 30 days of data [18]. It does
not set channel widths, and Mist steers clients between bands only [18]. Cell design and data rates
therefore carry more weight. Details are in
[juniper-campus-wlan.md](juniper-campus-wlan.md#rf-optimization).

### Power saving

No sleep mode for access points was found, and no documented setting for target wake time. Do not
count on energy savings from Mist without a statement from HPE. Details are in
[juniper-campus-wlan.md](juniper-campus-wlan.md#power-saving).

### Location

| Need | Use |
|---|---|
| Where clients are, visitor flow | Wi-Fi clients on the floor plan; HPE states no accuracy |
| Assets | BLE tags and Asset Visibility, 3 to 5 m [21] |
| Assets, under 1 m | UWB tags with SICK's location engine, on AP47 models only [21] |
| Indoor navigation | An app of the customer's with the Mist SDK, 1 to 3 m [18]; User Engagement |

Virtual BLE and UWB are built into certain models only, so decide on location before the access
points are chosen. Layout rules are in [juniper-campus-wlan.md](juniper-campus-wlan.md#location).

### IoT

The access points forward BLE tag data to a server of yours, connect Zigbee door locks of one maker
(AP36 only) and drive electronic shelf labels [18]. There is no general Zigbee gateway for other
devices in the documents read. Details are in [juniper-campus-wlan.md](juniper-campus-wlan.md#iot).

## NAC

HPE's own NAC for this campus is Access Assurance, a cloud service. The switches and access points
also work with any RADIUS server.

### Deployment

| | Access Assurance | A RADIUS server of your own |
|---|---|---|
| Runs on | HPE's cloud; nothing on the site for Mist-managed devices [22] | Your servers |
| Logins without the internet | Only with Site Survivability, a Mist Edge on the site, in part [22] | Yes |
| Password logins | EAP-TTLS with PAP; no PEAP with MSCHAPv2 [22] | As the server allows |
| Administration of devices by TACACS+ | No [23] | As the server allows |
| Rules by detected device type | Not described; see [Open items](#open-items) | As the server allows |
| Posture | From device management and CrowdStrike; no agent [22] | As the server allows |
| Keys per device with self-service | Yes [22] | Keys by RADIUS; no Mist portal |
| Other vendors' devices | Through a Mist Edge [22] | Directly |
| Licence | Per active client, averaged over 7 days [22] | The server's |

**How to choose:**
- **Access Assurance** suits a campus whose users are in a cloud directory and whose devices have
  certificates, or can get them from Intune or Jamf.
- **Take another server** for any of these: Windows password logins that cannot be changed, command
  authorization by TACACS+, rules by detected device type, or full policy during an internet outage.
- **Confirm that it can be bought.** The guide still speaks of limited availability; see
  [Open items](#open-items).
- **Budget the Advanced tier** where compliance, certificates for personal devices or the firewall
  link are wanted [2].

Placement, licences and high availability are in
[juniper-access-assurance.md](juniper-access-assurance.md#deployment-models).

### How policy reaches the network devices

- **Mist pushes the rules** to switches and access points. They are the same whichever NAC is used.
- **The NAC returns a VLAN, a role or a group tag** at login. Access Assurance does so over RadSec.
- **Two languages.** The wireless rules (WxLAN) use a role by name, the group rules of the switches
  a number. A project that uses both kinds of rules must return both at login.
- **Write the numbers down once.** The tag in the NAC must equal the tag in the switch rules. Keep
  one table of groups for the whole project.

Details are in
[juniper-access-assurance.md](juniper-access-assurance.md#how-policy-reaches-the-network-devices)
and [juniper-mist.md](juniper-mist.md#how-policy-reaches-the-network-devices).

### Policy model

Three rule sets meet, and their defaults differ:

| Rule set | Decides | When nothing matches |
|---|---|---|
| Auth policy, in Access Assurance | Who gets in, with which VLAN, role and group | Refused [22] |
| Switch rules by group tag | Which group reaches which | Permitted [4] |
| WxLAN, on the access point | What a wireless user reaches | Depends on the rules that match; see [juniper-campus-wlan.md](juniper-campus-wlan.md#wireless-policy-enforcement) |

**Rollout:**
1. Register the devices without 802.1X, and add rules for them.
2. Test the login rules with *Dry Run*, above a last rule that lets everybody in.
3. Turn on 802.1X site by site, with a server-fail network on the ports.
4. Add the denials between groups last. They have no test mode in the documents read, so start with
   one pair of groups.

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

**Methods by endpoint:**

| Endpoint | Method |
|---|---|
| Managed PC | EAP-TLS; TEAP on Windows for machine and user together |
| Phone | EAP-TLS or MAC address, on a port in *multiple* mode |
| Printer, camera | MAC address, registered beforehand |
| IoT on Wi-Fi | A key per device; WPA2 is the simpler way |
| Personal device | Certificate through the NAC portal, or a personal key |
| Guest | Portal, on Enhanced Open |

**When the NAC cannot be reached:**

| | Clients already on | New or returning clients |
|---|---|---|
| Access point | Stay and roam [22] | Refused, except on a WLAN with keys stored on the access point |
| Switch | Stay until the next login is due [24] | Refused by default; a VLAN of your choice if set [24] |
| Either, with Site Survivability | Stay | Known ones as before; unknown ones get a default VLAN; no password logins [22] |

- **Set the server-fail network, and the voice setting,** on every switch. Without the second,
  phones lose their voice VLAN
  ([juniper-campus-switch.md](juniper-campus-switch.md#endpoint-authentication)).
- **The repeat login decides how long an outage is harmless.** With 6 to 12 hours, HPE's advice [1],
  part of the clients comes up for renewal during a long outage.
- **Buy Site Survivability** for sites that must admit clients without the internet, and set its
  memory longer than a holiday (30 days at most).

**Another vendor's NAC or devices:**

| Mix | Works | Lost |
|---|---|---|
| Juniper devices, another RADIUS server | 802.1X, MAC authentication, CoA, keys by RADIUS, roles, group tags by Juniper's attributes [18], [24] | Dry Run, self-service portals, one view of login and Wi-Fi faults |
| Other vendors' devices, Access Assurance | VLAN, role and session time, through a Mist Edge [22] | Group policy; it stops at that switch |

**With Cisco ISE:** protect the path in another way than RadSec, IPsec for example. Juniper
documents RadSec over TLS on TCP [24], and ISE 3.5 over DTLS; see
[nac.md](../../techniques/nac.md#cross-vendor--variants). No exchange of security group tags is
described.

### Endpoint identification

- **Mist recognises wireless devices** for its monitoring
  ([juniper-mist.md](juniper-mist.md#endpoint-identification)). The NAC works from registered
  addresses and labels
  ([juniper-access-assurance.md](juniper-access-assurance.md#endpoint-identification)).
- **Plan the inventory as a task.** Every wired device without 802.1X must be listed, by address or
  by vendor prefix.
- **A copied MAC address** raises an alert on Wi-Fi at most
  ([juniper-campus-wlan.md](juniper-campus-wlan.md#wlan-security)); nothing was found for wired
  ports. Limit the damage: a narrow group, and rules between groups that let such a device reach its
  own server only.

**IoT discovery from traffic needs an SRX firewall with ATP Cloud.** Mist, the switches and the
access points have no such function in the guides read.

| Point | Fact |
|---|---|
| How it works | The SRX sends metadata and packet contents of the traffic to ATP Cloud, which names type, brand, model and system of the device, from HTTP, DNS, DHCP, SSL and UPnP [11] |
| What it is used for | A list of addresses per device type, which the SRX uses in its rules [11]; at most 64 lists [25] |
| Behaviour | HPE says that the SRX goes on watching where a device connects and how much it sends [11] |
| Needs | Junos OS 22.1R1, and Premium 1 or Premium 2 on the SRX [11] |
| Limits | No IPv6 [26] |

- **It sees only what passes the SRX.** Traffic inside a VRF stays in the fabric. Give IoT devices a
  VRF of their own, with the SRX as its exit.
- **Its result stays on the firewall.** No way from the detected type to a group tag or to a rule of
  Access Assurance was found.
- **Addresses grow old.** Once a device is recognised, the SRX stops sending its data. If another
  device then takes the address, the list is wrong. From Junos OS 26.4R1 the option
  `override-stream-off` keeps the discovery running [26]. Before that, give IoT devices fixed
  addresses.
- **Data protection.** Packet contents leave the site. The portal has the locations United States,
  European Union, Asia Pacific and Canada [25].

### Posture

From Intune, Jamf, Workspace ONE, SOTI and CrowdStrike, with the Advanced subscription
([juniper-access-assurance.md](juniper-access-assurance.md#posture)). The check follows the login,
so a new device needs a quarantine network. Without webhooks, a
change takes up to two hours to act. Quarantine of wired clients is an open item.

### Guest and BYOD onboarding

- **Guests on Wi-Fi:** the portal is part of the WLAN
  ([juniper-campus-wlan.md](juniper-campus-wlan.md#guest-and-byod-onboarding)). Decide what happens
  when it cannot be reached: nobody gets in, or everybody.
- **Guests on cable:** only the switch's own page or that of your own RADIUS server, by CLI
  ([juniper-campus-switch.md](juniper-campus-switch.md#endpoint-authentication)). Prefer to offer
  guests Wi-Fi only.
- **Where their traffic goes:** a VRF of their own to the firewall, or a tunnel to a Mist Edge in
  the DMZ ([Virtual networks](#virtual-networks)).
- **Personal devices:** certificate or personal key, by self-service
  ([juniper-access-assurance.md](juniper-access-assurance.md#guest-and-byod-onboarding)).

### Infrastructure device authentication

- **Access points** log in to their switch port with a certificate that every access point has from
  Mist. With Access Assurance, one rule on the certificate's issuer admits them all [18].
- **Switches** can log in to the switch above, also over an aggregated link, by CLI [24].
- **Fabric links** are cabled by plan. MACsec protects them where the hardware allows it.
- **Foreign devices:** BPDU protection and a MAC limit on the port
  ([juniper-campus-switch.md](juniper-campus-switch.md#infrastructure-device-authentication)), rogue
  detection on the air ([juniper-campus-wlan.md](juniper-campus-wlan.md#wlan-security)).

### Link encryption

| Path | Protection |
|---|---|
| Access switch to distribution or core | MACsec, if **both** have it: not the EX4000, EX4100-F, EX4650 or QFX5120-48Y |
| Switch to PC | MACsec with 802.1X and EAP-TLS |
| Access point to Mist Edge | None by default; IPsec as an option [19] |
| Switch and access point to the cloud NAC | RadSec |

**MACsec changes the choice of switches.** HPE's CRB design was built with the QFX5120 in the
distribution [8], and of that series only the QFX5120-48YM is in the MACsec licence table. Where the
links must be encrypted, order that model from the start. Models and licences are in
[juniper-campus-switch.md](juniper-campus-switch.md#link-encryption).

### First-hop security

| Design | Where it works |
|---|---|
| No fabric, EVPN multihoming, CRB, ERB | On the access switch, which is outside the fabric |
| IP Clos | Documents disagree; see [Open items](#open-items) |

DHCP snooping is worth turning on everywhere: Mist needs it to show the names of wired clients and
DHCP faults [1]. IP source guard does not fit ports with a phone and a PC. Functions and limits are
in [juniper-campus-switch.md](juniper-campus-switch.md#first-hop-security).

### WLAN security

WPA3, keys per device, Enhanced Open and rogue detection are in
[juniper-campus-wlan.md](juniper-campus-wlan.md#wlan-security). Three points shape the design:
- **One WLAN cannot serve everybody.** 6 GHz and Wi-Fi 7 exclude WPA2, so old devices and most keys
  per device need a WLAN of their own.
- **Scanning needs no extra access points,** since each has a radio for it.
- **Stopping a rogue is manual,** and needs legal approval.

### Threat containment

| Detected by | Acts through | Action |
|---|---|---|
| CrowdStrike, device management | Access Assurance | CoA: another role or VLAN, or disconnect |
| DHCP snooping on the switch | Marvis | Turns the port off, if allowed |
| Repeated failed logins on Wi-Fi | The access point | Locks the client out for a set time |
| Rogue detection | Access points, by hand | Disconnects its clients |
| ATP Cloud, on an SRX | The SRX | Blocks the infected host, by a security policy [25] |
| ATP Cloud, on an SRX | EX and QFX switches that take the infected host feed | Block the host at the switch port [25] |
| ATP Cloud, on an SRX | Policy Enforcer, a separate management product | Quarantine VLAN, or no Internet [25] |
| Any firewall | Access Assurance | Nothing described; the NAC informs the firewall, not the reverse |

Neither switches nor access points inspect traffic for attacks, so place a firewall where the VRFs
meet.

**ATP Cloud** finds malware in files and e-mail attachments, contacts to command servers, and
threats in DNS and encrypted traffic [25]. It judges what passes the SRX, not what two clients of
one VRF exchange. Whether the switch port can be blocked in a campus that Mist manages is open; see
[Open items](#open-items).

Details of the other rows are in [juniper-access-assurance.md](juniper-access-assurance.md#threat-containment),
[juniper-campus-switch.md](juniper-campus-switch.md#threat-containment) and
[juniper-campus-wlan.md](juniper-campus-wlan.md#threat-containment).

## WAN

### Transits

| Way to join sites | Carries VRF | Carries group | Needs |
|---|---|---|---|
| One fabric over several sites [1] | Yes, and stretched VLANs | IP Clos: yes | Direct links from each site to one common pair of cores; not with EVPN multihoming |
| Separate fabrics, any WAN | One session per VRF at the border, as in [Data center handoff](#data-center-handoff) | No | A WAN that keeps VRFs apart |
| Separate fabrics joined by EVPN VXLAN [4] | Yes, and stretched VLANs | As in [Data center handoff](#data-center-handoff) | CLI on the borders; no Mist workflow |

- **EVPN multihoming stays on its site.** Several sites each get their own fabric, and no VLAN can
  stretch between them [15].
- **Groups across a WAN.** Without the group, a remote site sees only addresses. Give each group of
  users its own prefix where a remote site has to filter.
- SRX and Session Smart routers attach like any WAN router. Whether their SD-WAN keeps the campus
  VRFs apart is outside this file.

## Application experience

Mist sorts and measures traffic, but has no policy that covers the whole path. Three defaults work
against voice and business applications. Settle these first:

| Where | Default | Change to |
|---|---|---|
| Switch ports | Every application is best effort [27] | *QoS* on, in every port profile, uplinks too |
| Access point, voice (DSCP 46) | Sent as Wi-Fi video [18] | A WLAN of its own for phones, set to voice; elsewhere accept video |
| Access point, DSCP 18 | Sent as Wi-Fi background, below unmarked traffic [18] | Mark business applications 26, not 18 |

### Application recognition

- **Access points name applications,** from DNS answers [18]. The EX switches do not
  ([juniper-campus-switch.md](juniper-campus-switch.md#application-recognition)).
- **Naming is for reports and rules,** not for priority. No device of the campus marks traffic
  because it recognised the application.
- **Marks must therefore come from the endpoint,** or from a firewall filter by address and port.
  Set them on PCs by group policy or device management.
- **Call quality** of Teams and Zoom comes from Marvis
  ([juniper-mist.md](juniper-mist.md#application-recognition)).

### Classification and marking

- **Trust boundary.** With *QoS* on, a port trusts the DSCP of whatever is connected [1]. Turn it on
  for managed PCs, phones, access points and uplinks. Leave it off for guests and unknown devices:
  the access switch then treats their traffic as best effort. By the rewrite rule in Mist's sample
  configuration, an uplink with *QoS* on also sets their mark to 0.
- **Class model.** Four classes are enough to start. The values are chosen so that switch and access
  point treat them alike:

  | Class | DSCP | Switch class with *QoS* on [1] | Wi-Fi class [18] |
  |---|---|---|---|
  | Voice | 46 | voice, strict, 10% | Video; voice on a WLAN with the override |
  | Video meetings | 34 | video, 8% | Video |
  | Business applications | 26 | bizapp-af3, 10% | Best effort |
  | Everything else | 0 | default-app, the rest | Best effort |

  The service classes behind the values are in
  [qos.md](../../techniques/qos.md#service-classes-and-dscp).
- **Across tunnels:**

  | Tunnel | Outer DSCP |
  |---|---|
  | Access point to Mist Edge | Copied from the packet, as the Mist Edge guide states [19] |
  | Fabric (VXLAN) | Copied from the packet; exceptions on some QFX models are in [juniper-campus-switch.md](juniper-campus-switch.md#classification-and-marking) [27] |

- **One port profile without *QoS* breaks the chain** from the phone through access switch and
  fabric to the WAN edge.

### Queuing and scheduling

- **Switches:** seven classes, voice strict but capped at 10 percent of the port
  ([juniper-campus-switch.md](juniper-campus-switch.md#queuing-and-scheduling)).
- **Access points:** the four Wi-Fi classes, without automatic prioritization by application
  ([juniper-campus-wlan.md](juniper-campus-wlan.md#queuing-and-scheduling)).
- **Air first.** Channel plan, 5 and 6 GHz and few WLANs help calls more than any mark.

### Application policy

One intent is entered three times: marks at the endpoint, *QoS* in the port profiles, override and
limits in the WLAN. Compare them by hand
([juniper-mist.md](juniper-mist.md#application-policy)).

**Priority users (VIPs).** None of the documents read describes a function for them:

| Need | How | Limit |
|---|---|---|
| Recognize them | A directory group; the NAC returns a role | The group must be kept up to date |
| Priority in the air | Their devices mark the traffic; or a WLAN of their own with the override | The override lifts all their traffic, downloads too |
| Bandwidth | Rate limits on the other WLANs | HPE warns that limits can cost air time [18] |
| Priority on the LAN | *QoS* on their ports | Follows the marks, not the person |
| See them | Look the client up; Marvis Client on their devices | No score for a group found |
| Alarm | Stricter limits for the site | Watches the place, not the person |

- **Prefer good radio to privileges:** a close access point with 6 GHz in the rooms concerned.
- **Avoid the extra WLAN** unless a tender demands it. Every WLAN costs air time.

## O&M

### Management platform

**Mist manages everything:** access points, switches, fabric, Mist Edges and the NAC, in one portal
and one API. There is no second console, and no on-premises form was found.

| Question for the design | Answer |
|---|---|
| Size and redundancy | HPE's task; no limit per organization was found |
| Kept data | 30 days; more than 13 months with Premium Analytics [28] |
| Settings outside the portal | CLI lines in the switch template: default deny, OSPF filters, classes other than Mist's |

**Keep CLI lines few and in templates.** They are the part that nobody sees in the portal. Details
are in [juniper-mist.md](juniper-mist.md).

### Zero-touch onboarding

| | Switch | Access point |
|---|---|---|
| Finds Mist by | HPE's redirect server, at first start [1] | Its own connection to Mist |
| Is accepted because | Claimed by code or order [1] | Claimed by code or order [18] |
| Gets its site | By hand | By rule, from subnet or switch name [2] |
| Set up by hand | Core and its way to the internet; the fabric's border | — |

A site needs a working internet path before anything can be set up. The steps are in
[juniper-mist.md](juniper-mist.md#zero-touch-onboarding).

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | Alerts; Marvis Actions |
| Why can this client not connect? | Client page with its events; the NAC's log; for Wi-Fi the automatic capture |
| Is the Wi-Fi of this floor good enough? | Service levels for coverage, roaming and capacity |
| Is it the application or the network? | Application service level, for calls; Marvis Minis for reachability |
| Is the fabric healthy? | Fabric health service level |
| Did last night's change break something? | Marvis Minis: tests run without users |
| Which switch drops the traffic? | Bandwidth service level; on the EX4100, flow export with the reason for drops |
| What is in the packets? | Capture on access points and switches |

- **Two gaps.** What wired users do is not shown by application. Nothing tests the Wi-Fi from a
  user's seat except the Marvis Client.
- **Three switches to turn on** in every access profile: DHCP snooping, 802.1X and *QoS*. The first
  two also feed the monitoring.
- **Marvis Minis for wired networks** need Junos OS 25.4R2 [29]. Weigh this against the release
  HPE suggests for the model.

See [juniper-mist.md](juniper-mist.md#monitoring-and-troubleshooting).

### AI assistant

| Question for the design | Answer |
|---|---|
| What does it do? | Marvis answers questions, finds causes, lists faults with their repair [29] |
| Does it change the network? | **Yes, if permitted.** Restarting a stuck port and avoiding radar channels are on at delivery [29] |
| Who approves? | A permission per action, for the organization or a site; no approval for the single repair is described |
| Cloud or on premises? | Cloud only |
| What does it cost? | Marvis per access point and per switch, on top of the base |
| May it be used with strict data rules? | Open: ask HPE; see [Open items](#open-items) |

- **Write the list of permitted actions into the design,** and agree it with those who run the
  network.
- **Buy Marvis for access points first.** Call quality, wireless tests and most Wi-Fi faults come
  with it. For switches, the bundles already contain it
  ([juniper-mist.md](juniper-mist.md#licensing)).
- **The customer's own assistant** can read Mist through HPE's MCP server, which can expose keys and
  passwords [29].

Details are in [juniper-mist.md](juniper-mist.md#ai-assistant).

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| Internet, or the Mist cloud | Clients already on; Wi-Fi rules; logins with your own RADIUS server or keys stored on the access point | Logins through Access Assurance, configuration, monitoring, Marvis, location | Configuration persistence on every site; Site Survivability, or your own RADIUS server |
| The NAC | Clients already on, until their login is due again | New clients | Server-fail VLAN and voice setting on every switch |
| One Mist Edge of a cluster | Clients, after their access points have moved to another one | — | Spare capacity in the cluster |
| All Mist Edges | Bridged WLANs, wired users | Tunnelled WLANs | A second cluster |
| One core or border switch | Everything, over the other one | — | Two of each; links to both |

- **Switches without the cloud:** HPE makes no statement. Mist writes its settings into the
  configuration of Junos OS, so expect them to keep running, and have HPE confirm it. See
  [juniper-mist.md](juniper-mist.md#open-items).
- **A long outage is different from a short one.** Logins that come due are refused one after the
  other, so set the interval of the repeat login with this in mind.

Details are in [juniper-mist.md](juniper-mist.md#high-availability),
[juniper-access-assurance.md](juniper-access-assurance.md#high-availability),
[juniper-campus-wlan.md](juniper-campus-wlan.md#high-availability) and
[Endpoint authentication](#endpoint-authentication).

## Sizing

### Site models

HPE publishes no reference sites with numbers of users, access points and switches for this
solution. Its validated designs describe the fabrics by structure. The table orders them by size,
from their descriptions; the last two columns are this file's advice:

| Site | Design | Wireless | Policy between users |
|---|---|---|---|
| One building, two tiers | No fabric, or EVPN multihoming if the core pair must be active on both sides | Access points only | ZTIS, if needed |
| One site, small to midsize [1] | EVPN multihoming, two to four collapsed cores | Access points only | ZTIS |
| Several buildings, three tiers | ERB; CRB where most traffic leaves the campus | Mist Edge above 2,000 clients | ZTIS |
| Several buildings, segmentation at every port | IP Clos | Mist Edge above 2,000 clients | Group-based policy |

- **Decide by structure and policy,** not by the number of users. The tested size of each fabric is
  below.
- **Beyond the tested size,** build several fabrics and join them at the borders
  ([Transits](#transits)).

### Fabric scale

**Tested values, not limits** [30], [31], [32], [33]. The test beds were small; HPE states
that the figures are not the maximum of a device [32].

| | EVPN multihoming | CRB | ERB | IP Clos |
|---|---|---|---|---|
| Junos OS | 24.4R2 | 22.4R3-S2 | 22.4R3-S2 | 24.2R2 |
| Hosts in the fabric, IPv4 | 80,000 | 45,000 per core | 45,000 per distribution switch | 84,000 |
| Hosts, IPv4 and IPv6 | 36,000 | — | — | 23,000 |
| Hosts with group-based policy, IPv4 | — | — | — | 30,000 |
| Per access switch | — | — | — | 15,000 |
| VRFs | 10 | 15 | 20 | 15 |
| VLANs, all with a gateway | 500 | 500 | 500 | 500 |
| Other VTEPs seen by each | 3 | 3 | 5 | 7 |

- **The IP Clos host figures need EX4400 access switches and a Layer 3 table profile** [30]. When
  tested, Mist did not set the profile; it was announced for fabrics created from Jan. 2026. Check
  it on the switches.
- **Group policy cuts the IP Clos to about a third** [30]. Size for the lower figure if policy may
  come later.
- **Number of switches.** HPE publishes no maximum and tested six access switches at most; see
  [Open items](#open-items).
- **Clients with a group:** 100 per port [34].

### Design limits

| Limit | Value | Applies to |
|---|---|---|
| Core or collapsed-core switches | 4 [13] | Every Mist fabric |
| EVPN multihoming | One site [1] | No VLAN stretched to another site |
| VLANs with gateways outside the fabric | About 250 [13] | Bridged overlay |
| Addresses to keep free in each user subnet | 4 [13] | EVPN multihoming, CRB |
| Local AS numbers on a QFX | 16 [13] | Use one for all VRFs |
| Rules between groups | 250 in IP Clos, 1,500 with ZTIS [6] | See [Wired policy enforcement](#wired-policy-enforcement) |
| Clients with a group | 100 per port [34] | IP Clos |
| Virtual Chassis | About half the maximum number of members [7] | Access switches of a fabric |
| Wireless clients in one Layer 2 network without a Mist Edge | About 2,000 [19] | Recommendation |
| Path MTU | 9,192 bytes on the fabric links [7] | Transmission between buildings |

- **IPv6 users exclude CRB** [7].
- **VNI is VLAN plus 10,000,** and cannot be chosen [7]. Two fabrics with different VLAN plans
  cannot be joined at Layer 2 without renumbering.
- **Group policy starts with an interruption.** Turn it on before the site goes into service.
- **Scale per switch, access point and Mist Edge** is in
  [juniper-campus-switch.md](juniper-campus-switch.md) and
  [juniper-campus-wlan.md](juniper-campus-wlan.md#access-controllers).

## Open items

- **On-premises Mist.** None was found in the Mist guides of Dec. 2026, which describe regional
  clouds and a US government cloud only. Ask HPE if a customer cannot use a cloud. Also in
  [juniper-mist.md](juniper-mist.md#open-items).
- **Access Assurance availability.** The guide still says "limited availability"; see
  [juniper-access-assurance.md](juniper-access-assurance.md#open-items) before offering it.
- **Rules by device type.** Access Assurance's guide mentions them among its use cases, but not
  among the conditions of a rule; see
  [juniper-access-assurance.md](juniper-access-assurance.md#open-items).
- **Quarantine of wired clients.** The guide's topics disagree on whether a change of authorization
  goes to switches; see [juniper-access-assurance.md](juniper-access-assurance.md#open-items).
- **First-hop security in an IP Clos.** The EVPN guide allows it with VXLAN for centrally routed
  overlays [4]; HPE's IP Clos design lists DHCP snooping and MAC limits among its tested functions
  [7]. Also in [juniper-campus-switch.md](juniper-campus-switch.md#open-conflicts).
- **ZTIS in an IP Clos: rules to a prefix.** HPE's guide of Nov. 2026 says in its text that ZTIS
  adds them, and "No" in its table [20], [6]. The table is used in [Wired policy
  enforcement](#wired-policy-enforcement).
- **Licence for ZTIS.** The licensing guide puts group-based policy in Premium and does not name
  ZTIS [3]. Ask HPE for the tier before pricing a Layer 2 access with it.
- **Groups over a fabric interconnect.** The EVPN guide dates this to Junos OS 26.4R1 [4]; the
  newest release notes found were those of 26.2R1 [10]. It also describes the group in the VXLAN
  header, which a Mist fabric leaves at zero [17]. Ask HPE whether it works from a Mist-managed
  campus.
- **How a Mist Edge connects to the border.** HPE's IP Clos design says in its component list that
  each one attaches to one border switch, and in its recommendations and appendix to both [7]. The
  CRB, ERB and WAN router designs say both [8], [9], [13]. The web version of Nov. 2026 changes the
  recommendation to one switch, but still asks for an ESI-LAG [35], which needs two. This file uses
  both.
- **Priority users.** No function for them was found in the guides of Mist, Access Assurance and
  Junos OS that were read. Ask HPE if a tender requires one. See [Application
  policy](#application-policy).
- **ATP Cloud in a campus managed by Mist.** Its guide lets EX and QFX switches block infected hosts
  at the port, and does not mention Mist [25]. The Mist guides do not describe that function; Mist
  only lists an alert "SecIntel threat detected" [29]. Ask HPE whether the switch function can be
  used together with Mist, and which series support it.
- **Marvis and customer data.** Where its language models run, and whether customer data trains
  them, is not stated. Also in [juniper-mist.md](juniper-mist.md#open-items).
- **What Marvis may change by itself.** HPE's product page lists more actions than the guide, among
  them action against rogue access points; see [juniper-mist.md](juniper-mist.md#open-items).
- **Switches without the cloud.** No statement was found; see
  [juniper-mist.md](juniper-mist.md#open-items).
- **VRFs on a QFX border.** HPE's WAN router design speaks of 16 local VRFs in one place and of 16
  local AS numbers in another [13], while the ERB fabric was tested with 20 VRFs [33]. The limit is
  taken as one on AS numbers.
- **Reference sites.** None with numbers of users or access points was found.
- **Switches per fabric.** No maximum was found in the Mist guide [1] or the validated designs. Ask
  HPE for a fabric larger than the tested ones in [Fabric scale](#fabric-scale).

## References

[1] "HPE Mist Wired Assurance Configuration Guide," HPE Juniper Networking, published Dec. 16, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wired/mist-wired.pdf (accessed 2026-12-23). Verification: "Firmware and Management Options" (Junos OS and AOS-CX minimum releases); "Determine a Campus Fabric Topology" (three types, organization or site level, up to four core devices, CRB and ERB, device list per IP Clos layer); "Onboard Routers for Campus Fabric Deployments" (MX models, roles, release, beta note); Table 4 (DHCP snooping for the Successful Connect SLE); Table 6 (reauthentication interval); "Wired Clients" (DHCP host names).

[2] "HPE Mist Management Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-management/mist-management.pdf (accessed 2026-12-23). Verification: chapter "Subscriptions and Orders", "Subscription Types for HPE Mist" (Tables 27 to 35 and 49 to 56) and "HPE Mist Subscriptions Scope"; Table 49 (Standard and Advanced access).

[3] "Juniper Licensing User Guide," HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/license/juniper-licensing-user-guide/juniper-licensing-user-guide.pdf (accessed 2026-12-23). Verification: Table 17, "Flex Three-Tier License Features for All EX-classes" (OSPF, Virtual Router, VRRP in Advanced; BGP, EVPN-VXLAN, esi-lag, GBP in Premium only), and the Virtual Chassis note before it; Tables 61 and 62 (QFX classes 1 to 3).

[4] "EVPN User Guide," Junos OS, HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/evpn/evpn.pdf (accessed 2026-12-23). Verification: "Zero Trust Inline Segmentation" (platforms, release, fabric and Layer 2 use, `unified-access-policy`, ZTIS GBP messages); "Assigning GBP Tags Using RADIUS" (range 1 to 65535); "Packets Excluded from Enforcement"; "GBP in DCI Gateway Applications" (26.4R1); "Seamless VXLAN Stitching"; "Explicit Default Discard"; "VXLAN Constraints on EX Series, QFX Series, PTX Series, and ACX Series Devices".

[5] "April 15, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/april-15th-2026-updates.html (accessed 2026-12-23). Verification: "Zero Trust Inline Segmentation" (platforms, releases, match conditions).

[6] "UAP Policy Considerations," Validated Solution Guide, Mist companion guides, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/040-mist-companions/010-uap-nce/uap-nce-040-policy-considerations/ (accessed 2026-12-23). Verification: hardware and firmware lists (access switches, layers per fabric type, access points, releases); Table 2, "Supported GBP features and limits".

[7] "Campus Fabric IP Clos Using Mist Wired Assurance," Juniper Validated Design, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-ip-clos-wired-assurance/jvd-campus-fabric-ip-clos-wired-assurance.pdf (accessed 2026-12-23). Verification: "Recommendations" (Mist Edge above 2,000 wireless clients; Virtual Chassis; RADIUS for VLANs; IPv6 underlay, not in CRB); the note on EX4300-MP; the note on the VNI; Junos configuration appendix (MTU); "APPENDIX: Mist Edge Integration into IP-Clos Fabric" (both forwarding models, connection, VLANs, duplicate MAC detection, cluster scaling, 4,000 APs per pair). The version of Nov. 17, 2026 in the Validated Solution Guide has the same recommendations except for the Mist Edge connection; "Testing Fabric Features" (DHCP snooping, MAC limit).

[8] "Campus Fabric Core-Distribution CRB Using Juniper Mist Wired Assurance," Juniper Validated Design, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-core-distribution-crb-wired-assurance/jvd-campus-fabric-core-distribution-crb-wired-assurance.pdf (accessed 2026-12-23). Verification: "Recommendations" (Mist Edge above 2,000 wireless clients, connected to both service block switches; eBGP toward the WAN router); test bed ("Two QFX5120 switches as distribution devices").

[9] "Campus Fabric Core-Distribution ERB Using Juniper Mist Wired Assurance," Juniper Validated Design, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-core-distribution-erb-wired-assurance/jvd-campus-fabric-core-distribution-erb-wired-assurance.pdf (accessed 2026-12-23). Verification: "Recommendations" (Mist Edge above 2,000 wireless clients, connected to both service block switches; eBGP toward the WAN router).

[10] "Release Notes: Junos OS Release 26.2R1," HPE Juniper Networking, published Nov. 26, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/rne/us/en/release-notes/Junos%20OS/26.2R1/junos-os-release-notes-26.2r1.pdf (accessed 2026-12-23). Verification: title page; the newest feature release found on the access date.

[11] "Security Policies User Guide for Security Devices," Junos OS, HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/security-policies/security-policies.pdf (accessed 2026-12-23). Verification: "IoT Security Overview" (Table 41, workflow); "Example: Configure IoT Device Discovery and Policy Enforcement" (requirements).

[12] "November 30, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/november-30th-2026-updates.html (accessed 2026-12-23). Verification: "Scale large campus deployments with MX204, MX301, and MX304 routers (beta)".

[13] "Campus Fabric WAN Router Integration," Juniper Validated Design Extension, HPE Juniper Networking, published May 22, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-wan-router-integration/jvd-campus-fabric-wan-router-integration.pdf (accessed 2026-12-23). Verification: "Virtual Gateway Fabric Versus Anycast Fabric" (types, four core switches, addresses per VLAN); "WAN Router Integration Using Service Block Function"; "Layer 2 WAN Router Attach Details" (bridged overlay, transport VLAN); "Recommendations" (also one Mist Edge per cluster, by ESI-LAG to both switches).

[14] "July 23, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/july-23rd-2026-updates.html (accessed 2026-12-23). Verification: "MAC-VRF Architecture for New Campus Fabrics".

[15] "Campus Fabric EVPN Multihoming," Juniper Validated Design, HPE Juniper Networking, JVD-ENTWIRED-EVPNMH-02-01, Apr. 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-evpn-multihoming/jvd-campus-fabric-evpn-multihoming.pdf (accessed 2026-12-23). Verification: Table 1 (platforms); "Single or Multi PoD Design" (no stretched VLANs between sites); "Recommendations" (mesh for four switches).

[16] "February 16, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/february-16th-2026-updates.html (accessed 2026-12-23). Verification: "Pod-based VLAN configuration for campus fabric".

[17] "Microsegmentation with VXLAN Group-Based Policies in IP Clos Fabric," Juniper Validated Design Extension, HPE Juniper Networking, published June 5, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp.pdf (accessed 2026-12-23). Verification: "GBP ingress enforcement" (EVPN Type 2 attribute, header field zero, Mist default); "No Support for VRF-to-VRF GBP Tag Distribution"; "Known Junos OS Switch Firmware Notes"; "Test Goals" (wireless clients by static VLAN or address); "Recommendations".

[18] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Migration Options"; "WLAN Options", Table 26; "Roaming Domain"; "Fast Roaming"; "Create the WxLAN Access Policy"; "Radio Resource Management (RRM)"; "Configure BLE Settings on an AP"; "Configure Zigbee Settings on an AP"; "Enable Electronic Shelf Labels on an AP"; "HPE Mist RADIUS Attributes"; "Change of Authorization (CoA)"; the topic on the 802.1X supplicant of the access point (label by certificate issuer).

[19] "Juniper Mist Edge Guide," HPE Juniper Networking, published Dec. 18, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-edge-guide/mist-edge-guide.pdf (accessed 2026-12-23). Verification: "Juniper Mist Edge Overview"; "Mist Edge Considerations" (over 2000 clients within the same Layer 2 network).

[20] "UAP Campus Fabric Designs," Validated Solution Guide, Mist companion guides, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/040-mist-companions/010-uap-nce/uap-nce-030-campus-design/ (accessed 2026-12-23). Verification: the paragraph on an existing IP Clos fabric (destination IP prefixes, tags from access points); the paragraph on Mist Edge (messages in the tunnel, first enforcement point).

[21] "HPE Mist Location Services Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/location-services/location-services.pdf (accessed 2026-12-23). Verification: "Find Equipment Use Case" (3 to 5 meters); "Ultrawideband".

[22] "HPE Mist Networking Access Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf (accessed 2026-12-23). Verification: "Frequently Asked Questions"; "Configure Authentication Policy Labels", Table 10; "Site Survivability"; the topics on Intune and CrowdStrike; "HPE Mist Networking Authentication Proxy: Third-Party Device Support"; "Configure Certificate-Based (EAP-TLS) Authentication for Wireless Network" (no policy, all refused).

[23] "Juniper Mist Access Assurance," Juniper Validated Design, HPE Juniper Networking, published June 4, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-mist-access-assurance-nac/jvd-mist-access-assurance-nac.pdf (accessed 2026-12-23). Verification: "Architecture: Why Use the RADIUS Protocol?".

[24] "User Access and Authentication Administration Guide for Junos OS," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/user-access/user-access.pdf (accessed 2026-12-23). Verification: "Understanding Server Fail Fallback and Authentication on Switches"; "RADIUS over TLS (RADSEC)"; "802.1X for Switches Overview"; the topic on the 802.1X wired supplicant.

[25] "ATP Cloud User Guide," HPE Networking Advanced Threat Prevention Cloud, HPE Juniper Networking, published Dec. 23, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/atp-cloud/atp-cloud-user-guide/atp-cloud-user-guide.pdf (accessed 2026-12-23). Verification: "About HPE Networking ATP Cloud"; "About Policy Enforcer"; Table 4 (portal locations); "Compromised Hosts: More Information"; "Create Threat Feeds for IoT Devices" (64 feeds); "SecIntel Feeds Overview" (EX and QFX switches).

[26] "Continuous IoT Discovery and Automatic Feed Refresh," Security Policies User Guide for Security Devices, Junos OS, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/security-policies/topics/topic-map/continuous-IoT-discoveryfor-automatic-feed-updates.html (accessed 2026-12-23). Verification: "Understand Stream-off Behavior"; "Understand Automatic Feed Update Scenarios"; `override-stream-off` (release 26.4R1).

[27] "Class of Service User Guide (EX Series Switches Except EX4600 Switches)," Junos OS, HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/cos-ex/cos-ex.pdf (accessed 2026-12-23). Verification: "Default BA Classification" and the note after it; "Understanding CoS on VXLAN Interfaces".

[28] "HPE Mist Networking Premium Analytics Guide," HPE Juniper Networking, published Nov. 2, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-analytics/mist-analytics.pdf (accessed 2026-12-23). Verification: Table 8, "Feature Comparison" (30 days; more than 13 months).

[29] "HPE Mist AI-Native Operations Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-aiops/mist-aiops.pdf (accessed 2026-12-23). Verification: "Self-Driving Marvis Actions", Table 17; "Virtual Network Assistant Overview" and "Subscription Requirements"; "HPE Marvis Minis Overview"; "Application SLEs"; "HPE Mist MCP Server" (security considerations, read-only).

[30] "JVD Test Report Brief: Campus Fabric IP Clos Using Mist Wired Assurance," V3.0/251208, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/testreportbrief-campus-fabric-ip-clos-wired-assurance.pdf (accessed 2026-12-23). Verification: "Scale" (per role; EX4400 with the L3 profile; group-based policies; note on the profile).

[31] "JVD Test Report Brief: Campus Fabric EVPN Multihoming," V1.2/260522, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/test-report-brief-campus-fabric-evpn-multihoming.pdf (accessed 2026-12-23). Verification: "Scale".

[32] "JVD Test Report Brief: Campus Fabric Core-Distribution CRB Using Juniper Mist Wired Assurance," V2.0/240722, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/campusfabric-coredistribution-crb-testreportbrief.pdf (accessed 2026-12-23). Verification: "Scale Testing" (note on key performance indexes) and Table 2.

[33] "JVD Test Report Brief: Campus Fabric Core-Distribution ERB Using Juniper Mist Wired Assurance," V2.0/240723, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/campusfabric-coredistribution-erb-testreportbrief.pdf (accessed 2026-12-23). Verification: Table 2.

[34] "JVD Test Report Brief: Microsegmentation with VXLAN Group-Based Policies in IP Clos Fabric," test-report-brief-IPCLOS-GBP-01-01, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/test-report-brief-campus-fabric-ipclos-microsegmentation-vxlan-gbp.pdf (accessed 2026-12-23). Verification: "Known limitations" (100 clients per port, 256 policies).

[35] "Campus Fabric IP Clos Using Mist Wired Assurance," Validated Solution Guide, Mist companion guides, Nov. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/040-mist-companions/020-campus-ipclose/entwired-ipclos-03-01-5/ (accessed 2026-12-23). Verification: "Recommendations" (Mist Edge to only one service block function, by a LAG with a corresponding ESI-LAG).

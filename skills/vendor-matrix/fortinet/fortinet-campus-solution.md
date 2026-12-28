# Fortinet Campus Solution

**Scope: the Fortinet campus: a FortiGate that is firewall, switch controller and WLAN controller at
once, with FortiSwitch switches and FortiAP access points behind it, and FortiManager above several
FortiGates**, FortiOS 8.0, checked Dec. 24, 2026. The file follows the solution layout in
[network-design.md](../../scenarios/network-design.md#solution-file). Each product has its own file,
listed in [Components](#components); see the [Fortinet hub](fortinet.md) for other product lines.

The WAN between the sites is in [fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md). Covered in brief:
switches without a FortiGate. Left out: data center designs, rugged FortiGates, FortiSASE, managed
service providers, and detailed firewall policy.

## Business model

**The controller costs nothing extra; the FortiGate is the price.** A FortiGate manages switches and
access points without a licence for them, up to the limits of its model [1]. What is bought is the
FortiGate with its security subscription, support for each device, and the management above it.

**First choice: does the campus traffic go through a FortiGate?** It decides what the switches can do.

| Answer | Design | What it means |
|---|---|---|
| Yes | Switches and access points managed by the FortiGate (*FortiLink*) | The baseline of this file. One policy for wired and wireless users, enforced by the firewall. The FortiGate must be sized for the campus traffic |
| Yes, but only for Wi-Fi | A FortiGate as controller for the access points, on top of another vendor's or an existing switch network (*dedicated controller*) | Fortinet's design for campuses with a switch network in place [1] |
| No | Switches and access points managed from the cloud without a FortiGate (*Edge mode*) | A subscription for each device, no Security Fabric functions [2]. The switches run standalone, so they can route with OSPF ([Managed or standalone](fortinet.md#managed-or-standalone)) |

**Second choice: what manages the FortiGates.** The FortiGate keeps controlling its switches and
access points in every case.

| | The FortiGate itself | FortiManager | FortiManager Cloud | FortiManagement Cloud, *Cloud mode* |
|---|---|---|---|---|
| Fits | One site, one FortiGate or cluster | Many sites, or several FortiGates in one campus | The same, without a server of one's own | Smaller customers, simple sites [3] |
| Runs on | — | Appliance or virtual machine | An instance for this customer in Fortinet's cloud [3] | A platform shared by customers [3] |
| Licensed by | Nothing | FortiGates or virtual domains | FortiGates or virtual domains | FortiGate, by size class [4] |
| Switches and access points | Included | Not counted [3] | Not counted [3] | Not charged behind a FortiGate [4] |
| Works without internet | Yes | Yes, with files loaded by hand [5] | No | No |
| OSPF and BGP in the templates | — | Yes | Yes | No [2] |

- **Take FortiManager as soon as there is a second FortiGate cluster.** A large campus needs several
  clusters ([Roles by level](#roles-by-level)), and their VLANs, SSIDs and policies must stay the
  same.
- **The two cloud products have almost the same name.** FortiManager Cloud is
  FortiManager, hosted. FortiManagement Cloud is the former FortiGate Cloud and FortiEdge Cloud in one
  portal [6].
- **FortiManager Cloud and FortiOS 8.0**: its release notes for 8.0.3 list FortiOS 7.0 to 7.6 only
  [7]. Settle this before choosing it for a new site on 8.0; see [Open items](#open-items).

**Third choice: which traffic the switches may route themselves.** By default the FortiGate routes
and inspects everything between VLANs.

| | FortiGate routes all | Routing offload for named VLANs | Standalone switches |
|---|---|---|---|
| Traffic between VLANs | Inspected | Not inspected between the named VLANs [8] | Filtered by switch ACLs at most |
| Where it is routed | On the FortiGate | On the supported switch closest to the FortiGate [8] | On any switch, with OSPF or BGP |
| Licence on the switch | None | Advanced Features [8] | Advanced Features [9] |
| Managed by the FortiGate | Yes | Yes | No |

- **Start with the first column.** It is the reason to buy this solution. Use offload for large flows
  that need no inspection, such as cameras to their recorder.

**Services and how they are bought:**

| Service | Included in | Otherwise |
|---|---|---|
| Switch and access point controller | Every FortiGate [1] | — |
| Device profiling and VLAN assignment (*FortiLink NAC*) | The FortiGate [1] | — |
| RADIUS server, certificates, guest portal | — | FortiAuthenticator, by user; see [fortiauthenticator.md](fortiauthenticator.md#licensing) |
| NAC with checks of the endpoint, other vendors' switches | — | FortiNAC-F, by endpoint online; see [fortinac.md](fortinac.md#licensing) |
| Endpoint agent, posture tags | — | FortiClient with EMS, by device [10] |
| Traffic inspection | — | A FortiGate bundle; Fortinet's campus examples use the Enterprise bundle [1] |
| Logs and reports | FortiManagement Cloud: 7 days without a subscription, 1 year with it [2] | FortiAnalyzer, by gigabytes a day; see [fortimanager.md](fortimanager.md#licensing) |
| Inspection on the access point (*UTP*) | — | A subscription for each access point [1] |
| Visitor analytics (*FortiPresence*) | — | A licence for each access point [11] |
| Ratings and causes for clients, switches and Wi-Fi | — | FortiAIOps, by FortiSwitch and FortiAP; see [fortiaiops.md](fortiaiops.md#licensing) |
| Assistant (*FortiAI*) | FortiGates with more than 2 GB of memory and FortiCare Premium [12]; FortiAIOps with insights [13] | A subscription for each FortiManager and FortiAnalyzer; see [fortimanager.md](fortimanager.md#licensing) |
| Routing licence for switches | — | Advanced Features, one for each switch |

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| FortiGate | Firewall, router between VLANs, controller of switches and access points | FortiOS 8.0.3 [14] | [fortigate.md](fortigate.md) |
| FortiSwitch | Access, distribution and core, as an extension of the FortiGate | 100 to 3000 series; FortiSwitchOS 8.0.2 [15] | [campus-switch.md](campus-switch.md) |
| FortiAP | Wi-Fi | Wi-Fi 7 and Wi-Fi 6 models; FortiAP 8.0.1 [16] | [campus-wlan.md](campus-wlan.md) |
| FortiManager | Management of many FortiGates with their switches and access points | 8.0.3 [17] | [fortimanager.md](fortimanager.md) |
| FortiAnalyzer | Logs, reports and alerts | 8.0.3 [18] | [fortimanager.md](fortimanager.md) |
| FortiNAC-F | NAC server: profiling, checks, other vendors' switches | 7.6.8, **not for FortiOS 8.0** [19] | [fortinac.md](fortinac.md) |
| FortiAuthenticator | RADIUS server, certificate authority, guest portal | 8.0.5; lists FortiOS up to 7.6 [20] | [fortiauthenticator.md](fortiauthenticator.md) |
| FortiAIOps | Ratings, causes and channel choice for switches and Wi-Fi; optional | 3.6.1 [21] | [fortiaiops.md](fortiaiops.md) |
| FortiManagement Cloud | Management from the cloud, with or without a FortiGate | 26.4.a [22] | [fortimanagement-cloud.md](fortimanagement-cloud.md) |

- **FortiSwitchManager is not a choice.** It managed switches on the site without a FortiGate. Its
  end of order was Oct. 29, 2026 [23].
- **Nothing but the FortiGate is needed on a single site.**

## Feature names

The vendor's own names, so that a name from a brochure or a tender can be found.

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | FortiLink | The link and protocol by which a FortiGate manages FortiSwitch switches | [Overlay](#overlay) |
| LAN | Switch controller, WiFi & Switch Controller | The function and the menu of the FortiGate that manage switches and access points | [Overlay](#overlay) |
| LAN | Secure LAN, LAN Edge | Fortinet's name for this solution | [Business model](#business-model) |
| LAN | FortiLink split interface | One active and one standby uplink from the FortiGate to two switches | [Roles by level](#roles-by-level) |
| LAN | MCLAG, ICL, ISL | Two switches as one end of a LAG; the links between the two; any link between switches | [Roles by level](#roles-by-level) |
| LAN | Tier 1, 2, 3 | Core, aggregation and access pairs in an MCLAG design | [Roles by level](#roles-by-level) |
| LAN | FortiSwitch stacking | Up to four 600F switches as one | [Roles by level](#roles-by-level) |
| LAN | FortiSwitch island | Switches behind a routed network that the FortiGate still manages | [Overlay](#overlay) |
| LAN | Inter-VLAN routing offload | A switch routes between named VLANs in place of the FortiGate | [Virtual networks](#virtual-networks) |
| LAN | VDOM | Virtual domain: a FortiGate divided into independent firewalls | [Virtual networks](#virtual-networks) |
| LAN | Block intra-VLAN traffic, access VLAN | Hosts of one VLAN reach each other through the FortiGate only | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | LAN segment | Several VLANs that share one subnet, so that a device can change VLAN and keep its address | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | DACL | Dynamic access control list: filters for one user from the RADIUS server | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | FortiLink secure fabric | Authentication and MACsec on links between switches | [campus-switch.md](campus-switch.md#access) |
| LAN | Advanced Features licence | The routing licence of a switch | [campus-switch.md](campus-switch.md#access) |
| WLAN | Traffic mode: tunnel, bridge, mesh | The path of the client traffic, set for each SSID | [Control model](#control-model) |
| WLAN | Local standalone | A bridge mode SSID that also admits new clients without the FortiGate | [campus-wlan.md](campus-wlan.md#high-availability) |
| WLAN | Wireless 1+1 fast failover | Two FortiGates as controllers without being a cluster | [campus-wlan.md](campus-wlan.md#high-availability) |
| WLAN | UTP | Security profiles that run on the access point | [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement) |
| WLAN | L3 firewall profile | Address and port filter on the access point | [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement) |
| WLAN | WSSO | Wi-Fi single sign-on: the user group from RADIUS used in the firewall policy | [Wireless policy enforcement](#wireless-policy-enforcement) |
| WLAN | DARRP, DRMA | Automatic channel choice; automatic change of surplus radios into scanners | [campus-wlan.md](campus-wlan.md#rf-optimization) |
| WLAN | Frequency handoff, AP handoff | Steering between bands, and between access points | [campus-wlan.md](campus-wlan.md#rf-optimization) |
| WLAN | LoWi | The position of an access point, for 6 GHz at standard power | [campus-wlan.md](campus-wlan.md#rf-optimization) |
| WLAN | FortiPresence | Cloud service for visitor analytics | [Location](#location) |
| NAC | FortiLink NAC | NAC policies on the FortiGate, for switches and access points | [Policy model](#policy-model) |
| NAC | Onboarding VLAN | The network of devices that no NAC policy knows | [Policy model](#policy-model) |
| NAC | FortiNAC-F, CA, Manager | The NAC server on its current system; its working unit; the unit above several | [fortinac.md](fortinac.md#deployment-models) |
| NAC | EMS tag, security posture tag, ZTNA tag | A mark that FortiClient EMS gives to a device by its state | [Posture](#posture) |
| Security | MPSK | A key for each device on Wi-Fi | [campus-wlan.md](campus-wlan.md#wlan-security) |
| Security | FSSO | Fortinet Single Sign-On: user names and groups reported to the FortiGate | [fortiauthenticator.md](fortiauthenticator.md#how-policy-reaches-the-network-devices) |
| Security | Access Layer Quarantine | Isolation of a device at switches and access points by the FortiGate | [Threat containment](#threat-containment) |
| Security | Smart Connect | FortiAuthenticator's setup of personal devices | [fortiauthenticator.md](fortiauthenticator.md#guest-and-byod-onboarding) |
| Security | Security Fabric | Fortinet products that share state and events, with one FortiGate as the root | [Management platform](#management-platform) |
| O&M | FortiManager Cloud | FortiManager as a hosted instance | [fortimanager.md](fortimanager.md#platforms) |
| O&M | FortiManagement Cloud, FortiGate Cloud, FortiEdge Cloud, FortiLAN Cloud | The shared cloud platform and its older names | [fortimanagement-cloud.md](fortimanagement-cloud.md) |
| O&M | ADOM | Administrative domain: a part of FortiManager or FortiAnalyzer with its own devices and administrators | [fortimanager.md](fortimanager.md#deployment-models) |
| O&M | FGFM | The protocol between FortiGate and FortiManager, TCP 541 | [fortimanager.md](fortimanager.md#placement) |
| O&M | FortiZTP, FortiDeploy | Cloud redirect for new devices; bulk registration by one key | [Zero-touch onboarding](#zero-touch-onboarding) |
| Application | Application control | Recognition of applications by content on the FortiGate | [Application recognition](#application-recognition) |
| Application | QoS policy; QoS profile; shaping policy, shaping profile | The settings of the switch, of the SSID, and of the FortiGate | [Queuing and scheduling](#queuing-and-scheduling) |
| O&M | FortiAI, FortiAI-Assist | The assistants of several products | [AI assistant](#ai-assistant) |
| O&M | AI-ARRP, AI-DARRP | Channel choice by FortiAIOps | [fortiaiops.md](fortiaiops.md#rf-optimization) |
| O&M | SAM | Service Assurance Manager: an access point tests as a client | [fortiaiops.md](fortiaiops.md#monitoring-and-troubleshooting) |
| O&M | Automation stitch | A trigger and its actions on the FortiGate | [fortigate.md](fortigate.md#monitoring-and-troubleshooting) |
| Withdrawn | FortiPresence VM | Visitor analytics on a server of one's own; off sale since Dec. 30, 2025 [24] | [Location](#location) |
| Withdrawn | FortiAuthenticator Cloud, FortiTrust Identity | Hosted FortiAuthenticator; off sale since Sep. 30, 2026 [25] | [fortiauthenticator.md](fortiauthenticator.md#deployment-models) |
| Withdrawn | FortiSwitchManager | On-site management of switches without a FortiGate; off sale since Oct. 29, 2026 [23] | [Components](#components) |

## LAN

### Overlay

**There is no campus fabric.** The campus is a Layer 2 network of FortiSwitch switches below one
FortiGate, and the segmentation happens on the firewall. In place of a fabric, *FortiLink* extends the
FortiGate to the switch ports.

| Plane | How it works |
|---|---|
| Management | The FortiGate finds, configures and upgrades the switches, over CAPWAP or, since FortiOS 7.4.2, HTTPS [8] |
| Data | VLANs on trunks. Links between switches form by themselves and carry the defined VLANs [8] |
| Routing | On the FortiGate. The switches run no dynamic routing in this mode [26] |
| Policy | Firewall policies between VLANs; see [Wired policy enforcement](#wired-policy-enforcement) |

- **All managed switches form one Layer 2 network** [8]. The spanning tree and the MAC tables span
  the campus below the FortiGate. MCLAG keeps the links active and out of spanning tree.
- **Turn on VLAN pruning.** By default a trunk between switches carries every defined VLAN. Pruning,
  from FortiOS 7.6.1, limits it to the VLANs in use behind the link and is off by default [8].
- **Configure on the FortiGate only.** It does not learn of changes made on a switch, and they are lost
  at a restart [8]. The one exception is the port group for lower MCLAG tiers, set on the switch or
  by a script [8].

**Switches behind a routed network** can stay under the same FortiGate in two ways:

| | FortiLink over Layer 3 | FortiSwitch VLANs over VXLAN |
|---|---|---|
| Carries | Management only: no VLAN reaches the FortiGate [8] | Management and user traffic, as a Layer 2 overlay [8] |
| User traffic is inspected | Only where it meets the FortiGate as routed traffic | Yes |
| Switches | All | 1000 to 3000 series [26] |
| Limits | No FortiSwitch NAC, no NAT between switch and FortiGate [8] | Switches named above only |

- **Better: a FortiGate in each remote building,** all under one FortiManager. Policy then stays the
  same everywhere, and a broken link does not cut the controller off.
- **EVPN** exists on FortiSwitch in standalone mode only [26] and belongs to Fortinet's data center
  design. The protocol is in [vxlan.md](../../techniques/vxlan.md).

### Roles by level

Levels are the [switch levels](../../scenarios/network-design.md#switch-levels). The series for each
role are in [campus-switch.md](campus-switch.md) ([Distribution and
core](campus-switch.md#distribution-and-core), [Access](campus-switch.md#access)).

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Controller and gateway | FortiGate | Gateway of all VLANs, firewall, controller | A cluster of two; up to four are possible [8]. Same model and release |
| Core (*tier 1*) | C | Joins the buildings, connects to the FortiGates | One MCLAG pair, in a full mesh with the FortiGates [27] |
| Distribution (*tier 2*) | D or C | Collects the floors of a building | MCLAG pairs. No users or access points here [27] |
| Access (*tier 3*) | A1 or A2 | Users, access points, 802.1X | Connected to both switches of the pair above. An MCLAG pair at this tier rules out the 100 series, which has no MCLAG [26] |

- **Small site:** access switches directly at the FortiGate, or behind one MCLAG pair.
- **Three tiers of MCLAG are the maximum**, with two switches of the same model and release in each
  pair [8].
- **Use an aggregate interface** toward the switches. It starts as a *split interface* with only one
  active link. After the MCLAG pair is formed, turn the split off to use both links [8].
- **Rings at the access:** up to eight switches, both ends at different switches of the pair above
  [27]. Never put the FortiGate into a ring [8].
- **Stacks:** up to four 600F switches of one model, managed as one switch [8]. All members restart
  at an upgrade [8], so do not connect an access point or server that must stay up to one stack
  only.
- **Oversubscription:** 10:1 from access to distribution and 2:1 from distribution to core [27].

**The FortiGate sets the size of the campus.** Three limits apply to each cluster:

| Limit | Value | Answer when it is reached |
|---|---|---|
| Switches | 8 to 300, by model ([Controller limits](fortigate.md#controller-limits)) | A second cluster, split by building |
| Access points | 16 to 8,192, half of them in tunnel mode | Bridge mode, or a second cluster |
| Inspected traffic | By model ([Performance](fortigate.md#performance)) | Offload trusted VLANs, a larger model, or a second cluster |

- **Order FortiGates for twice the number** of switches and tunnelled access points planned; this is
  Fortinet's own rule [1]. For 300 switches that already means more than one cluster.
- **Do not plan with the 2,300 access switches** of Fortinet's reference architecture [27]. One
  FortiGate controls 300, so such a campus is at least eight clusters.
- **Clusters do not share VLANs.** Each cluster is its own Layer 2 network with its own gateways. Route
  between the clusters, and keep one building in one cluster.
- **Check the FG-400G**: FortiOS 8.0.3 allows it half the switches of its data sheet
  ([Controller limits](fortigate.md#controller-limits)).

**Two rooms or buildings for the cluster.** The two FortiGates can stand in different sites, with their
heartbeat carried over the switches in VLANs of its own [8]. Use active-passive mode and give each
site its own MCLAG core pair.

### Virtual networks

A virtual network is a set of VLANs that the FortiGate keeps apart from others. Three strengths:

| | VLANs and firewall policy | VRF on the FortiGate | VDOM |
|---|---|---|---|
| Separates | Traffic, unless a policy allows it | Routing tables too | The whole firewall: policies, routing, administrators [8] |
| How many | By VLAN | See the conflict below | 10 by default, more by licence on larger models [12]; none on the FG-30G [28] |
| Same address range twice | No | Yes [12] | Yes |
| Crossing | A firewall policy | Route leaking and a policy; from FortiOS 8.0 without extra links [12] | A link between the VDOMs and policies in both |
| Use for | Most campuses | A separate network with its own uplink or overlapping addresses | Tenants, or a separate administrator |

- **Start with VLANs and policy.** Unlike in a campus of Layer 3 switches, traffic between two VLANs
  is blocked until a policy allows it, so a VRF adds little.
- **VRF count, open conflict:** the FortiOS 8.0.3 guide gives 512 for each VDOM in one place and 252 in
  another [12]. Plan with 252.
- **VDOMs share the switches.** A port or a VLAN can be given to another VDOM [8]. In FortiManager
  this needs per-device management of the switches [5], and routing offload does not work in such
  tenant VDOMs [8].
- **Mapping endpoints:** by port, by 802.1X or by FortiLink NAC, always into a VLAN.

**Routing offload** moves the gateway of chosen VLANs to a switch. The FortiGate programs it, and
works with an MCLAG pair through VRRP [8].

- **Which switches:** the D and C series and the FS-T1024F-FPOE [26]. An access switch such as the
  600F has no offload [26], so the traffic still climbs to the core.
- **The traffic is not inspected or logged by the FortiGate.** Treat the VLANs as one zone.
- **Change the DHCP gateway** to the switch's address for these VLANs [8].

### Wired policy enforcement

**The FortiGate enforces between VLANs; the switch only sorts devices into them.** Inside a VLAN the
switches forward directly, and the firewall sees nothing. The tools for that part:

| Tool | What it does | Limits |
|---|---|---|
| Block intra-VLAN traffic | The switch passes frames to the FortiGate only. Traffic between two hosts then needs proxy ARP and a policy on the FortiGate | IPv4 only between hosts; up to 256 proxy ARP entries of 1,024 addresses each for a VDOM [8]. VLANs for each switch: 16 to 50 on the 100F, 100G, 300G and 600F ([Access](campus-switch.md#access)) |
| LAN segment | Groups VLANs under one subnet. FortiLink NAC can move a device without a new address | One segment for each FortiGate [8] |
| DACL | The RADIUS server sends filters for the user's session | IPv4 only, 45 entries for each port, 802.1X ports only [8] |
| Static ACL | The same filter for everyone on a port | Not on the 100F, 100G, 300G and 600F under a FortiGate [26] |

- **How a user or device gets its policy:**

| Source | Reaches the firewall policy as |
|---|---|
| Port, 802.1X or FortiLink NAC | The VLAN interface |
| 802.1X with a group from RADIUS (`Fortinet-Group-Name`) | A user group, from FortiOS and FortiSwitchOS 7.6.4 [8] |
| FortiLink NAC policy | A dynamic address that holds the matched devices [8] |

- **No group tag travels in the frame.** The FortiGate knows which address belongs to which user or
  device. This works as long as the traffic reaches that FortiGate; a second cluster does not have the
  knowledge by itself.
- **Few VLANs, many groups:** use VLANs for kinds of device (office, voice, cameras, guests) and user
  groups for differences between people.
- **Set what happens when the FortiGate is lost.** For VLANs with blocked intra-VLAN traffic, choose
  `fail-open` or `fail-close`; the default is `legacy` [8]. Take `fail-close` for cameras and other
  IoT.
- **IPv6 between hosts of one VLAN** does not work with intra-VLAN blocking [8]. Where IPv6 is
  needed there, separate by VLAN.
- **Size for the hairpin.** Blocked VLANs send traffic between neighbours up to the FortiGate and back.

### Data center handoff

| Way | Carries virtual networks | Carries group | Use |
|---|---|---|---|
| Layer 3: a routed link or VLAN for each VRF or VDOM, with OSPF or BGP | Yes | No | Any data center, any vendor. The default |
| Static VXLAN on the FortiGate | One Layer 2 segment for each VXLAN interface, to a tunnel end of any vendor [12] | No | One or two stretched VLANs between two places |
| VXLAN with BGP EVPN on the FortiGate | Layer 2 segments and, by type 5 routes, IP prefixes [12] | No | A few stretched VLANs |
| Cisco group tags (SGT) | — | Read only | See below |

- **Use the Layer 3 way.** The FortiGate is already the border of the campus, and its policies apply to
  the traffic toward the data center.
- **Static VXLAN is a tool for single cases, not a fabric.** No assistant builds it:
  - The VXLAN interface is joined with a LAN port in a *software switch* or a *virtual wire pair*. The
    port may have no address and no other use [12].
  - In a software switch, traffic between the members passes without a policy by default. Set
    `intra-switch-policy explicit` to filter it [12].
  - It is not encrypted. Between sites run it over IPsec, with `net-device` disabled on that tunnel
    [12]. Take a tunnel of its own, not one that the SD-WAN template made.
  - It makes packets about 50 bytes larger, plus IPsec. Test with full-size packets.
  - In FortiManager use a CLI template with variables for each site [5]; its guide describes no
    template for VXLAN.
- **EVPN on the FortiGate has limits** in FortiOS 8.0.3: single-homed connections only, and one section
  of the guide says that it works in VRF 0 only [12]. Test it before a project depends on it.
- **Cisco SGT:** the FortiGate can match tags in frames, but only in policies of a *virtual wire pair*
  in flow mode [12]. That is a FortiGate placed inline without routing, not the campus gateway. It
  matches tags; the guide describes no way to set them.
- **Huawei CloudFabric:** none of the documents read describes an exchange of groups with it
  (Dec. 2026).

## WLAN

The access points' own behaviour is in [campus-wlan.md](campus-wlan.md); this part holds what the
solution adds. There is no fabric, so there is no fabric wireless.

### Control model

**The FortiGate is the controller**, with no licence for it [1]. The real choice is the path of the
client traffic, SSID by SSID:

| | FortiGate, tunnel mode | FortiGate, bridge mode | **Cloud:** Edge mode |
|---|---|---|---|
| Client traffic | To the FortiGate, inside CAPWAP | Into a VLAN at the access switch | Into a VLAN at the access switch |
| Inspected | All of it, also between VLANs | What the FortiGate routes, so also between VLANs where it is their gateway | At the site's own firewall |
| VLANs on the access switches | Management only | Management and all client VLANs | Management and all client VLANs |
| Access points for each FortiGate | Half of the maximum | The maximum, by model | — |
| Without the controller | SSID is down | Clients stay connected; new ones only with *local standalone* [29] | No statement found [2] |
| Added cost | None | UTP subscription, if the access point shall inspect | A subscription for each access point |

- **Default: tunnel mode for users and guests.** Security is the reason to buy this solution, and tunnel
  mode needs no client VLANs on the switches. Size the FortiGate for this traffic
  ([Performance](fortigate.md#performance)).
- **Bridge mode loses less than it seems behind FortiSwitch.** The FortiGate is the gateway of the VLANs
  there too, so its policies still apply between VLANs. Only traffic within a VLAN escapes it. Take
  bridge mode when the tunnel limit or the throughput is reached, and for local flows such as casting
  and printers.
- **On another vendor's switches that route themselves**, bridge mode bypasses the FortiGate. Use tunnel
  mode, or UTP on the access point.
- **Edge mode** without a subscription lacks what a campus needs: 802.11r, 802.11k and 802.11v, Wi-Fi 7,
  automatic channels and dynamic VLANs come only with it [2].

Limits, failover and firmware pairs are in [campus-wlan.md](campus-wlan.md#access-controllers).

### Forwarding

Tunnel mode uses CAPWAP. The data in it is clear text by default, which Fortinet recommends inside the
own network [29]. Between buildings over a foreign line, use IPsec. Details are in
[campus-wlan.md](campus-wlan.md#forwarding); other vendors' tunnels are in
[capwap.md](../../techniques/capwap.md#cross-vendor--variants).

### Roaming

**Roaming works well under one FortiGate, so its area sets the borders of the clusters.**

| Move | Result |
|---|---|
| Under one FortiGate, tunnel mode | The address stays everywhere |
| Under one FortiGate, bridge mode, same VLAN | The address stays |
| Under one FortiGate, bridge mode, a VLAN for each floor | Needs Layer 3 roaming, from FortiOS and FortiAP 8.0.1 [29] |
| To another cluster | Needs Layer 3 roaming between controllers. The old FortiGate carries the traffic until the client is idle for 20 seconds, then the client gets a new address [29] |

- **Draw the cluster borders where nobody walks with a call:** between buildings, not between floors.
  Clusters do not share VLANs ([Roles by level](#roles-by-level)), so a border inside a building always
  costs Layer 3 roaming.
- **Bridge mode in one building:** one client VLAN over all floors is simpler than Layer 3 roaming. Split
  it by building.
- **Voice:** 802.11r is off by default, and its use with WPA3-Enterprise is in doubt. Test it before
  choosing the SSIDs.

Settings and limits are in [campus-wlan.md](campus-wlan.md#roaming).

### Wireless policy enforcement

| | Wireless | Wired |
|---|---|---|
| Enforced by | The FortiGate; also the access point | The FortiGate; also the switch |
| The user is known by | SSID, VLAN, or group from RADIUS [29] | VLAN, or group from RADIUS |
| Rules for one user from RADIUS | `NAS-Filter-Rule`, on the access point [29] | DACL, on the switch, IPv4 only [8] |
| FortiLink NAC | The same policies as on the wire [29] | Yes |
| Neighbours in one VLAN or SSID | Blocked by the access point for its own clients only [30] | Blocked by the switch |
| Security profiles away from the FortiGate | UTP on the access point, bridge mode | None |

- **One user group covers both.** The group from RADIUS has the same name for wired and wireless users, so
  write the policies by group and name both interfaces in them.
- **To isolate clients everywhere** (guests, IoT) in bridge mode, block on the access point and in the
  switch VLAN. In tunnel mode, test that clients of two access points are blocked too; the guide does not
  say so.
- **A new VLAN from FortiLink NAC disconnects the client** once, within about two minutes of the first
  login [29]. For staff with 802.1X, send the VLAN or group from RADIUS instead.

Details are in [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement).

### RF optimization

**Turn it on; it is off by default** [30]. Each access point then chooses its channel, and the FortiGate
sets the power [29]. FortiAIOps can plan the channels centrally [29]. No function that covers for a
failed access point is described, so plan the overlap. For 6 GHz, clarify the country first: in the USA
and Canada standard power needs an online release and the position of each access point [31], and
outdoor 6 GHz stays off in a country without this service [32]. Details are in
[campus-wlan.md](campus-wlan.md#rf-optimization).

### Power saving

No sleep mode for access points was found. Do not count on energy savings from the radios. Details are in
[campus-wlan.md](campus-wlan.md#power-saving).

### Location

| Need | Use |
|---|---|
| Visitor flow, dwell time | FortiPresence, cloud only, a licence for each access point [11]; no accuracy stated |
| Assets with BLE tags | Pole Star or Evresys, with their cloud or server [29] |
| Assets with Wi-Fi tags | AeroScout or Ekahau, with their server [29] |
| Below room level | A partner system with its own receivers |

If data may not leave the site, there is no Fortinet product for visitor analytics: the virtual machine
went off sale in Dec. 2025 [24]. Details are in [campus-wlan.md](campus-wlan.md#location).

### IoT

The access points send BLE data to two partner systems, carry shelf label radios by USB, and the
FAP-222KL is a LoRaWAN gateway [29]. No function for Zigbee or Thread is described. IoT devices with
Wi-Fi are identified by FortiLink NAC, as on the wire. Details are in
[campus-wlan.md](campus-wlan.md#iot).

## NAC

The FortiGate has a simple NAC built in. Two servers can be added:
[FortiAuthenticator](fortiauthenticator.md) for logins and certificates, [FortiNAC-F](fortinac.md) for
profiling and checks. Any RADIUS server works too.

**Neither server is released for FortiOS 8.0.** FortiNAC-F 7.6.8 says so outright [19];
FortiAuthenticator 8.0.5 lists FortiOS up to 7.6 [20]. So the NAC decides the FortiOS release:

| Need | FortiOS |
|---|---|
| FortiNAC-F | 7.6, until a FortiNAC release names 8.0 |
| FortiAuthenticator | 7.6; 8.0 after a test, since RADIUS is a standard |
| FortiLink NAC with another RADIUS server | 8.0 |

### Deployment

| | FortiLink NAC | FortiAuthenticator | FortiNAC-F | A RADIUS server of your own |
|---|---|---|---|---|
| Runs on | The FortiGate | Appliance or VM | Appliance or VM | Your servers |
| Ends 802.1X with certificates | No; it uses the result of another server [8] | Yes [33] | Yes [34] | Yes |
| Recognizes the device type | Yes [8] | No | Yes, by more methods [34] | As the server allows |
| Checks the endpoint | By a tag from FortiClient EMS [8] | No | By its own agents [34] | As the server allows |
| Guest portal | The FortiGate's portal, on an SSID [29] or an interface [12] | Yes [33] | Yes, wired too [34] | As the server allows |
| Other vendors' switches | No | By RADIUS | Yes, by RADIUS, SNMP and CLI [34] | By RADIUS |
| Licence | None; IoT recognition by the cloud service needs a subscription [12] | By user in a month [35] | By endpoint online [34] | The server's |

**How to choose:**
- **Small campus, all Fortinet:** FortiLink NAC for devices, and the RADIUS server that is there
  already (Microsoft NPS, for example) for staff.
- **Certificates wanted, no certificate authority:** add FortiAuthenticator.
- **Several vendors' switches, checks of the endpoint, or many unknown devices:** FortiNAC-F. It can
  end 802.1X itself, so FortiAuthenticator is then needed only as certificate authority.
- **More than one FortiGate cluster:** FortiLink NAC decides on each cluster by itself. Send the
  policies from FortiManager, or take a central server.
- **From the cloud:** nothing to offer now. FortiAuthenticator Cloud is off sale since Sep. 30, 2026
  [25], and no hosted FortiNAC was found.

### How policy reaches the network devices

| Path | Carries | To |
|---|---|---|
| RADIUS, from the FortiSwitch itself | VLAN by number or name, user group, `NAS-Filter-Rule` [8] | The switch port; the group also to the firewall policy |
| RADIUS, from the FortiGate | The same, for wireless clients in tunnel and bridge mode [29] | The FortiGate, and by it the access point |
| FortiLink | VLAN or port settings of a NAC policy [8] | The switch port |
| Tag from FortiNAC-F or EMS | Membership in a group [36], [8] | The firewall policy |

- **A managed switch asks the RADIUS server itself.** The request passes the FortiGate, which needs a
  policy for it [8]. So the server sees two kinds of client: the switches, and the FortiGate for
  Wi-Fi.
- **RADIUS from managed switches is not encrypted.** RadSec exists on FortiSwitch in standalone mode
  only [26]. Keep the server at the same site, or use IPsec between the sites. For Wi-Fi the
  FortiGate offers RadSec over TLS [12].
- **Change of authorization to a switch has a price:** no address translation in that policy, and
  routable addresses in place of the default 169.254.1.x ones [8]. Decide this before the rollout;
  it changes the FortiLink addressing. The function itself is off by default [8].
- **No tag in the frame,** and no exchange of group tags with another vendor's NAC.

### Policy model

- **Two layers.** The NAC puts a device into a VLAN and a group. What it may reach is written in the
  firewall policies of the FortiGate. There is no matrix of groups.
- **FortiLink NAC policies** are a list, first match decides [8]:

| Kind | Matches |
|---|---|
| Device | MAC address with wildcard, maker, family, type, system, user |
| User | The group of a user who logged in by 802.1X |
| EMS tag | A tag set by FortiClient EMS |
| FortiVoice tag | Phones registered at a FortiVoice unit |
| Vulnerability | IoT devices with known weaknesses of a given severity; needs a subscription |

  Source: [8].

- **What it can do:** VLAN, port settings, PoE and QoS settings from 8.0, and a dynamic address for
  the firewall policy [8].
- **Unknown devices** stay in the *onboarding* VLAN [8]. Give it no more than DHCP, DNS and what
  the detection needs.
- **NAC and 802.1X on one port** work together from FortiOS 7.6.4, only with 802.1X by MAC address
  [8]. Then the RADIUS server returns the group and the FortiGate picks the VLAN.
- **Capacity:** 48 devices for each switch that the FortiGate model can manage, so 14,400 on the
  largest [8]. Phones and PCs both count.

**Rollout:**
1. Turn on device detection on the VLANs and read the list on the FortiGate for two weeks.
2. Write NAC policies for printers, phones and cameras; put their VLANs into a LAN segment if they
   shall keep their address.
3. Turn on 802.1X in *monitor mode*: everybody gets in, failures are visible [8].
4. Set the VLANs for failed login and for a silent server, then end monitor mode floor by floor.

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

**Methods by endpoint:**

| Endpoint | Method |
|---|---|
| Company PC | EAP-TLS, on wire and Wi-Fi. Computer and user together (TEAP): FortiAuthenticator or FortiNAC-F; **not named for FortiSwitch**, see below |
| Phone | MAC address, or a FortiLink NAC policy; the voice VLAN by LLDP-MED |
| Printer, camera | FortiLink NAC policy by type and maker, or MAC address at the RADIUS server |
| IoT on Wi-Fi | A key for each device (MPSK) |
| Personal device | Certificate by FortiAuthenticator's *Smart Connect* |
| Guest | Portal on Wi-Fi |

- **TEAP on the wire:** the FortiLink guide names PEAP, EAP-TTLS and EAP-TLS [8]; FortiNAC's guide
  shows TEAP on a FortiSwitch port [34]. The switch only passes EAP on, so it should work. Test
  it.

**When the servers cannot be reached:**

| | New clients | Clients already on |
|---|---|---|
| FortiSwitch, 802.1X or MAC address | The VLAN for server timeout, **if set**; off by default [8]. Phones: a tagged VLAN as well, from FortiOS 7.4.4 [8] | Not described at the next login, which is due every 60 minutes by default [8]; see [Open items](#open-items) |
| FortiLink NAC, FortiGate alive | As before; it needs no server | Stay |
| Wi-Fi with 802.1X | Refused, unless they logged in before and *RADIUS survivability* is on; off by default [29] | Stay until the next login |
| FortiNAC-F unit fails | A second unit takes over in 1 to 5 minutes [37] | Stay |
| FortiGate fails, no cluster | Nothing is routed. See [campus-wlan.md](campus-wlan.md#high-availability) for Wi-Fi | — |

- **Set both options on the first day.** With the defaults, a lost server locks out every new client.
- **The timeout VLAN** should reach what a shop floor needs, not the whole network: anybody who can
  block the server gets into it.
- **Lengthen the login period** on the wire from 60 minutes to several hours, so that a short outage
  does not concern every client.

**Another vendor's NAC:**

| Mix | Works | Lost |
|---|---|---|
| Cisco ISE or Aruba ClearPass with FortiSwitch | 802.1X, MAC address, VLAN, change of authorization; both are named by Fortinet [8] | Downloadable ACLs in Cisco's format; filters come as `NAS-Filter-Rule` |
| Cisco ISE with FortiAP | 802.1X, and the redirect to ISE's own guest portal, tunnel mode only, off by default [29]; one ISE session while roaming, off by default [29] | Group tags |
| FortiNAC-F with another vendor's switches | VLAN; downloadable ACL on Cisco [38] | Firewall tags, unless a FortiGate enforces |

**RadSec with ISE:** ISE 3.5 documents DTLS only
([nac.md](../../techniques/nac.md#cross-vendor--variants)). The FortiGate offers TLS only [12], so
wireless logins cannot use it. A standalone FortiSwitch has both, and Fortinet names ISE as supported
[39].

Settings are in [campus-switch.md](campus-switch.md#endpoint-authentication) and
[campus-wlan.md](campus-wlan.md#endpoint-authentication).

### Endpoint identification

| | FortiGate | FortiNAC-F |
|---|---|---|
| Learns from | Traffic and DHCP that it sees, a local database, the FortiGuard cloud [12] | DHCP, RADIUS, traffic, active scans, logins to the device, the same cloud [34] |
| Must be | In the same Layer 2 network as the device [12] | Reachable from the network devices |
| Checks a known device again | Not described | Yes, as an option [34] |

- **The FortiGate sees its own VLANs only.** Offloaded VLANs and sites behind a router stay in the
  dark.
- **IoT recognition** by signature and cloud needs the *Attack Surface Security Rating* subscription
  [12]; FortiNAC-F has the cloud query in its support contract [34].
- **A copied MAC address** gets the rights of the original. On the FortiGate the answer is a narrow
  firewall policy for each device group, and [intra-VLAN blocking](#wired-policy-enforcement).
  FortiNAC-F can compare the device with its profile at each connection.

### Posture

| | FortiClient with EMS | FortiNAC-F agents | Device management |
|---|---|---|---|
| Acts through | A tag in FortiLink NAC or in the firewall policy [8] | VLAN | FortiNAC-F, by polling [34] |
| Covers | Company devices with FortiClient | Windows, macOS, Linux; visitors with the temporary agent | Managed phones and computers |
| Licence | By device, packs from 25 [10] | FortiNAC Plus | FortiNAC Plus, and the device management |

- **Prefer FortiClient where it is deployed anyway.** The tag works on the wire, on Wi-Fi and for
  remote users, without another server in the login path.
- **Leave a way to EMS** in every VLAN, also before the check, or no device can get its tag [8].

### Guest and BYOD onboarding

- **Guests on Wi-Fi:** the FortiGate's portal is enough for terms, mail address or accounts from its
  *Guest Management* [29]. For self-registration with approval, take FortiAuthenticator or
  FortiNAC-F.
- **Guests on cable:** the FortiGate can put its portal on an interface, such as a guest VLAN [12];
  FortiNAC-F brings the unknown device into that VLAN by itself. Simpler: offer Wi-Fi only.
- **Where their traffic goes:** tunnel mode, straight into a guest interface of the FortiGate with a
  policy to the internet alone.
- **FortiAuthenticator counts every guest of a month** as a licensed user [35]; FortiNAC-F counts
  those online.
- **Personal devices:** FortiAuthenticator installs certificate and Wi-Fi profile
  ([fortiauthenticator.md](fortiauthenticator.md#guest-and-byod-onboarding)).

### Infrastructure device authentication

| Device | How it is checked |
|---|---|
| FortiSwitch at a FortiSwitch | By default, not at all. *FortiLink secure fabric*: Fortinet's factory certificate, from FortiOS 7.4.1 [8] |
| FortiSwitch at the FortiGate | An administrator authorizes the serial number, unless this is automatic |
| FortiAP | 802.1X at the switch port, with certificate or password [29]; authorization at the FortiGate |

- **Mode *relax* first, then *strict*.** In relax mode a switch that fails keeps a link without user
  VLANs; in strict mode it gets no link, and a new switch must be prepared by hand [8].
- **The certificate proves a Fortinet switch, not your switch.** Anybody can buy one. Keep the
  authorization at the FortiGate manual.
- **Foreign switches:** BPDU guard and a limit of MAC addresses
  ([campus-switch.md](campus-switch.md#infrastructure-device-authentication)). **Foreign access
  points:** [campus-wlan.md](campus-wlan.md#wlan-security).

### Link encryption

| Path | Protection |
|---|---|
| FortiSwitch to FortiSwitch | MACsec by *FortiLink secure fabric*, if **both** ends have it: 600F, FS-T1024F-FPOE, FS-1024E, FS-T1024E, FS-1048G [26] |
| FortiGate to FortiSwitch | **Never encrypted** [8]. Lead this link through locked rooms only |
| FortiAP to switch | MACsec on G and K models with 802.1X [29]; under a FortiGate only the FS-T1024F-FPOE has PoE and this mode [26] |
| FortiAP to FortiGate | Clear text by default; IPsec as an option ([Forwarding](#forwarding)) |
| Switch to PC | No statement found |
| Site to site | IPsec between the FortiGates |

**MACsec decides the core.** The FS-2048F and FS-3032G have none in 8.0.2 [26], and at the access the
400E, 200 and 100 series cannot do it, nor the 300G by the feature matrix. An encrypted campus is 600F
or FS-T1024F-FPOE at the access and FS-1048G above. Models and modes are in
[campus-switch.md](campus-switch.md#link-encryption).

### First-hop security

DHCP snooping and blocking of foreign DHCP servers exist on every series. The rest depends on the
model:
- **The newest access switches have less.** The 300G and 600F have no ARP inspection and no IP source
  guard, and snoop DHCP in 16 VLANs only [26].
- **IPv6 guards work in standalone mode only** [26]. In a campus under a FortiGate there is no
  protection against false router advertisements on the switch. The access point can drop them from
  its clients (`ipv6-rules`) [30]. On the wire, block traffic between the hosts of a VLAN.
- **Intra-VLAN blocking is the stronger tool here.** Hosts that cannot reach each other cannot deceive
  each other. It covers IPv4 by policy, and has limits of VLANs by model ([Wired policy
  enforcement](#wired-policy-enforcement)).

Details are in [campus-switch.md](campus-switch.md#first-hop-security).

### WLAN security

WPA3, keys for each device, rogue detection and lockout are in
[campus-wlan.md](campus-wlan.md#wlan-security). Points for the design:
- **Three SSIDs are enough:** WPA3-Enterprise for staff, keys for each device for IoT, one for guests.
- **Keys for each device work with WPA3** and so at 6 GHz too [29].
- **Many protections are off by default:** protected management frames with WPA2, beacon protection,
  lockout after wrong keys and quarantine. Rogue detection needs a WIDS profile on the radios.

### Threat containment

**This is the strength of the solution:** the firewall that finds the threat also controls the port.

| Detected by | Acts through | Action |
|---|---|---|
| FortiGate or FortiAnalyzer (*Compromised Host*) | Automation *Access Layer Quarantine* [12] | The MAC address is quarantined on switches and access points |
| The same | *FortiClient Quarantine*, by EMS [12] | The client blocks its own traffic |
| The same | *Quarantine via FortiNAC* [34] | FortiNAC disables the device, also on other vendors' switches |
| FortiNAC-F Pro, from any product's syslog | Security rule [34] | Disable, or remediation VLAN |
| An administrator | Quarantine in the topology or the client list [8], [29] | The same as the first row |
| Weak IoT device | FortiLink NAC policy *Vulnerability* [8] | A VLAN of its own |

- **The automation starts from an indicator of compromise,** for example from the FortiGate's cloud
  service, which has a licence of its own [12]. Without such a source, quarantine is by hand.
- **On FortiSwitch** the device moves to a quarantine VLAN on the FortiGate, or its traffic is
  redirected [8]. Turn on `bounce-quarantined-link`; without it the device keeps its old address
  and is unreachable until DHCP renews [8].
- **On FortiAP** it works for tunnel mode SSIDs only and is off by default [29]. In bridge mode,
  block at the firewall policy.
- **By MAC address.** A device that changes its address escapes. Use the EMS action as well for
  company computers.
- **Detection needs traffic at the FortiGate,** with decryption for most of it. Offloaded VLANs and
  traffic within a VLAN are not seen.

## Application experience

**The network gives no priority to anything until it is told to.** Three defaults, all to be changed:

| Where | Default | Change to |
|---|---|---|
| FortiSwitch ports, also the links between switches | One queue, no mark trusted [39] | A QoS policy that trusts DSCP, on user ports **and** on the links |
| FortiAP | No map from DSCP to the Wi-Fi queues. When turned on, it leaves out 46 and 34 [30] | A map with lists of your own |
| FortiGate | Marks neither used nor changed [12] | Clear the marks of guests; classes on WAN links |

### Application recognition

| Where | Recognizes by | Used for |
|---|---|---|
| FortiGate | Content of the traffic (*application control*) [12] | Reports, blocking, **class and mark** |
| FortiAP, bridge mode | Its own engine, off by default [29] | A report of volumes |
| FortiSwitch | — | Export of flows only |

- **Everything that crosses the FortiGate is recognized,** wired and wireless alike. This is a
  strength of the design: no licence on switches or access points, one list of names.
- **What stays inside a VLAN is not,** nor traffic between offloaded VLANs.
- **Recognition comes late in the path.** A packet has already passed the air and the access switch
  when the FortiGate names its application. A mark from the FortiGate therefore helps on the way back
  and on the WAN, not on the first hop. Mark on the PC for that.

### Classification and marking

- **Class model.** Four classes are enough to start:

  | Class | DSCP | FortiSwitch queue, to be set | Wi-Fi queue, to be set |
  |---|---|---|---|
  | Voice | 46 | 6 | Voice |
  | Video meetings | 34 | 5 | Video |
  | Business applications, call signalling | 26, 24 | 4 | Video |
  | Everything else | 0 | 1 | Best effort |

  The service classes behind the values are in
  [qos.md](../../techniques/qos.md#service-classes-and-dscp).
- **Trust boundary.** The port of a managed PC, a phone or an access point gets the QoS policy; the
  port of an unknown device keeps the default.
- **The first trap: the links between switches.** They have a policy of their own, which trusts
  nothing by default. The commands are in [campus-switch.md](campus-switch.md#queuing-and-scheduling).
- **The second trap: guests.** Guest traffic enters by an access point, whose port is trusted. Clear
  its marks at the FortiGate, and limit its rate on the SSID.
- **From Wi-Fi to the wire:** let PC and phone set the DSCP. Do not let the access point derive it
  from the Wi-Fi queue ([campus-wlan.md](campus-wlan.md#classification-and-marking)).
- **Tunnel mode:** no document read says whether the outer header of the CAPWAP tunnel carries the
  mark of the packet inside. If it does not, switches treat all tunnelled Wi-Fi as best effort.
  **Capture this before the rollout** ([Open items](#open-items)).

### Queuing and scheduling

- **FortiSwitch:** eight queues on all campus series. The 100F and 100G allow one map for the whole
  switch, the smallest rugged models have no QoS
  ([campus-switch.md](campus-switch.md#queuing-and-scheduling)).
- **FortiAP:** the four Wi-Fi queues; airtime is shared between SSIDs, not between users
  ([campus-wlan.md](campus-wlan.md#queuing-and-scheduling)).
- **FortiGate:** classes on the WAN links, only after the speed of the link is entered
  ([fortigate.md](fortigate.md#queuing-and-scheduling)).

### Application policy

One intent is entered three times, but at one place: maps for the switches, a QoS profile for the
SSIDs and shaping policies are all objects of the FortiGate. No function turns one list of
applications into all three. Keep the class model above as the common sheet.

**Priority users (VIPs).** None of the guides read describes a function for them:

| Need | How | Limit |
|---|---|---|
| Recognize them | A user group from the RADIUS server | Needs 802.1X or another login |
| Priority in the air | An SSID of their own with a higher airtime weight [29] | One more SSID; toward the client only |
| Priority on the LAN | A FortiLink NAC policy that puts a QoS policy on their port, from FortiOS 8.0 [8] | Only if the device is alone on the port |
| Priority at the FortiGate | A shaping policy that names the user, with a guaranteed rate [12] | Helps where a link is full, so on the WAN |
| Reserved air | *Call admission control* [30] | For calls of anyone, not for persons |
| See them | Client page and roaming history in FortiAIOps [40] | One device at a time, no group |
| Alarm | — | No alarm for a person described |

- **Do not build an SSID for VIPs.** It costs air for everyone. Good coverage at 5 and 6 GHz in their
  rooms gives more.

## O&M

### Management platform

Three layers, each usable without the one above:

1. **The FortiGate** holds the configuration of its switches and access points and shows topology,
   ports and clients. If the management above fails, the campus keeps working.
2. **FortiManager** or a cloud platform keeps many FortiGates the same. It pushes switch and access
   point settings to the FortiGate, never to the device itself [17].
3. **FortiAnalyzer** keeps logs and reports.

- **Do not run logs on FortiManager.** FortiManager can include FortiAnalyzer functions, but in 8.0.3
  they fail to show logs [17]. Take a FortiAnalyzer of its own.
- **Security Fabric:** the FortiGates of a campus can join under one root FortiGate. Fortinet
  recommends at most 35 below it [12]. Do not let both the root and FortiManager set the same
  options, since the root wins [17].
- **Upgrade order:** FortiManager, its ADOM, the FortiGates, the switches, then the access points
  [41], [5].
- **Several clusters in one campus** are several devices in FortiManager. Put them into one ADOM, so
  that they share templates, SSIDs and policies. An ADOM holds 1,000 switches
  ([Scale](fortimanager.md#scale)).

Platforms, scale and licences are in [fortimanager.md](fortimanager.md) and
[fortimanagement-cloud.md](fortimanagement-cloud.md).

### Zero-touch onboarding

| Device | Finds its manager by | Gets its settings from |
|---|---|---|
| FortiGate | Fortinet's cloud, DHCP option 240 or 241, or a USB stick [5] | A *model device* prepared in FortiManager |
| FortiSwitch at the FortiGate or behind another FortiSwitch | Detection on the link; every port is ready for it [8] | The FortiGate |
| FortiSwitch behind a router | DHCP option 138, or an address set by hand [8] | The FortiGate |
| FortiAP | Discovery of the FortiGate; see [capwap.md](../../techniques/capwap.md) | The FortiGate |

- **Order of work for a site:** prepare the FortiGate as a model device, prepare its switches and
  access points by serial number or by number of units, ship, plug in. The steps are in
  [fortimanager.md](fortimanager.md#zero-touch-onboarding).
- **Turn off automatic authorization after the rollout.** With it, any FortiSwitch plugged into a
  switch port becomes part of the network.
- **Reset used switches** to factory defaults first; Fortinet asks for this for switches that were
  configured before [8].
- **Build MCLAG from the top.** Connect the core pair, then each lower pair, and wait for each to be
  authorized before connecting the next [8].

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | FortiGate topology; for many sites FortiManager. Alarm by FortiAnalyzer or an automation on the FortiGate |
| Why can this client not connect? | Event logs of the FortiGate, step by step; the log of the NAC. FortiAIOps names the cause, but not for WPA3 [21] |
| Is the Wi-Fi of this floor good enough? | FortiAIOps: rating, coverage, floor map |
| How are the calls? | FortiAIOps: the most affected meeting applications; roaming with an active call [40] |
| Is it the application or the network? | FortiAIOps, by downtime of the application [40]; the firewall log |
| Who uses the bandwidth? | FortiView on the FortiGate |
| Which switch drops the traffic? | Queue counters by command; not on the 100F and 100G |
| What is in the packets? | Capture on the FortiGate; a mirror from any switch port to the FortiGate; a capture in the air |
| What passes inside a VLAN? | Flow export from the switches to a collector |

- **The FortiGate alone is enough for one small site.** FortiAnalyzer adds history and reports.
  FortiAIOps adds causes and ratings, for a campus or many sites.
- **Three gaps:** no permanent test from a user's seat on an 802.1X network, no cause for failed WPA3
  logins in FortiAIOps, no e-mail alarm from FortiAIOps. **Add your own probe** where a tender asks
  for measured service quality.

Details are in [fortiaiops.md](fortiaiops.md#monitoring-and-troubleshooting),
[fortimanager.md](fortimanager.md#monitoring-and-troubleshooting),
[campus-switch.md](campus-switch.md#monitoring-and-troubleshooting),
[campus-wlan.md](campus-wlan.md#monitoring-and-troubleshooting) and
[fortigate.md](fortigate.md#monitoring-and-troubleshooting).

### AI assistant

**There is one assistant for each product, not one for the campus.** All carry the
name *FortiAI*, each with its own data and conditions:

| Product | Good for | Changes the network | Subscription |
|---|---|---|---|
| [FortiAIOps](fortiaiops.md#ai-assistant) | Switches, Wi-Fi, clients | No | In the insights subscription |
| [FortiManager](fortimanager.md#ai-assistant) | Policies, scripts, VPN, SD-WAN | After confirmation | Its own |
| [FortiAnalyzer](fortimanager.md#ai-assistant) | Logs, incidents | No | Its own |
| [FortiGate](fortigate.md#ai-assistant) | Commands and debug output of one unit | After confirmation | 2 million tokens a month with FortiCare Premium |
| [FortiNAC-F](fortinac.md#ai-assistant) | Hosts, users, devices | Questions only | PLUS licence; the model is your own |

- **Cloud or on premises?** The language model is in the cloud for all but FortiNAC-F, which can use a
  model on your own server. The products themselves run on site.
- **May it be used with strict data rules?** Addresses and names are masked in the first four
  products; on the FortiGate this can be switched off in the chat window [12]. Of the documents
  read, only that for FortiManager rules out training on customer data [42]; ask for the same for
  the others.
- **For questions about users in the campus,** FortiAIOps is the one that matters.

## Sizing

### Site models

Fortinet publishes no reference sites with numbers of users, switches and access points in the
documents read, except the architecture for very large campuses in [Roles by level](#roles-by-level).
The table is this file's advice. It applies Fortinet's rule to order for twice the planned number
[1] to the [controller limits](fortigate.md#controller-limits):

| Plan with, for each cluster | Switches | Access points in tunnel mode | Inspected traffic, at most | Fits |
|---|---|---|---|---|
| FG-90G | 12 | 32 | 2.2 Gbps [43] | Branch, small building |
| FG-120G | 24 | 32 | 2.8 Gbps [44] | Building with many ports, few access points |
| FG-200G | 48 | 64 | 6 Gbps [45] | One building |
| FG-400F | 48 | 128 | 9 Gbps [46] | Large building |
| FG-900G | 98 | 512 | 30 Gbps [47] | Campus of several buildings |
| FG-3000G | 150 | 1,024 | 80 Gbps [48] | Large campus, or one part of it |

- **In ports** (this file's arithmetic): 150 switches of 48 ports are 7,200 ports. A campus with more
  needs a second cluster.
- **Three questions decide, in this order:** how much traffic between VLANs is inspected, how many
  access points tunnel, how many switches there are. The number of users is not among them: Fortinet
  gives none.
- **Inspected traffic must be measured** on the old network, between VLANs and to the internet.
  Without a figure, take the larger model.
- **Many small sites:** one small FortiGate for each, all in one FortiManager.

### Design limits

| Limit | Value | Applies to |
|---|---|---|
| Switches for each FortiGate or cluster | 300 at most, by model [49] | Split by building |
| Access points in tunnel mode | Half of the maximum | Bridge mode, or a second cluster |
| Tiers of MCLAG | 3, two switches in each pair [8] | Depth of the LAN |
| MCLAG at the access | Not on the 100F and 100G [26] | Two uplinks to one closet switch pair |
| VLANs with blocked intra-VLAN traffic for each switch | 16 to 50 on the 100F, 100G, 300G and 600F [26] | Number of VLANs in a closet |
| VLANs with DHCP snooping for each switch | 25 on the 100F and 100G, 16 on the 300G and 600F [26] | The same |
| Filters by RADIUS (DACL) | 45 entries for each port, IPv4 only [8] | Policy inside a VLAN |
| QoS maps | One for each 100F or 100G switch [26] | One class model for the whole site |
| Mirror sessions to the FortiGate | One for each FortiLink interface [8] | Troubleshooting |
| Switches in one ADOM | 1,000 [50] | FortiManager |
| FortiGates below one root | 35 recommended [12] | Security Fabric |
| Clients in FortiAIOps with insights | 3,000, 25,000 or 100,000 [21] | Size of the server |
| NAC servers with FortiOS 8.0 | FortiNAC-F 7.6.8 excludes 8.0.0; FortiAuthenticator 8.0.5 does not list it [19], [20] | Choice of release |
| Delay between FortiGate, switches and access points | Not published | Remote sites: a FortiGate of their own |

- **The VLAN limits of the closet switch** are met first in a design with many small VLANs. Use few
  VLANs and user groups instead.
- **Scale for each model** is in [fortigate.md](fortigate.md#controller-limits),
  [campus-switch.md](campus-switch.md#access), [campus-wlan.md](campus-wlan.md#access-controllers) and
  [fortimanager.md](fortimanager.md#scale).

## Open items

- **NAC servers with FortiOS 8.0**: FortiNAC-F 7.6.8 excludes 8.0.0, FortiAuthenticator 8.0.5 does not list it
  [19], [20]. Ask Fortinet for dates before a design on 8.0 depends on either.
- **FortiSwitch client due for a new login while the server is silent**: the FortiLink guide describes the VLAN for
  server timeout, not whether a client that is already on moves into it. Test with a short login period.
- **802.11r with WPA3-Enterprise** is in doubt; see [campus-wlan.md](campus-wlan.md#open-items).
- **FortiManager Cloud with FortiOS 8.0**: the 8.0.3 release notes name FortiOS 7.0 to 7.6 as supported,
  and refer to the FortiManager release notes for the complete list, which includes FortiOS 8.0
  [7], [17]. Support is likely; have Fortinet confirm it.
- **Marks on the CAPWAP tunnel**: not described; see [campus-wlan.md](campus-wlan.md#open-items).
- **VRFs for each VDOM**: 512 or 252 in the same guide.
- **EVPN and VRFs on the FortiGate**: the section on the basic function limits it to VRF 0; the later
  section on type 5 routes describes an instance type for VRFs [12].
- **Behaviour of offloaded VLANs without the FortiGate**: not described in the FortiLink guide for
  8.0.1. Test it if offload is meant to keep local traffic alive.
- **Delay between switch and FortiGate**: no limit is published in the FortiLink guide for 8.0.1.

## References

[1] "FortiGate Secure LAN Controller," ordering guide, Fortinet, SLC-OG-R18-20260903, Sep. 3,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-lan-edge.pdf (accessed
    2026-12-24). Verification: "FortiAP" and "FortiSwitch" (no licences, limits per model);
    "Dedicated vs Perimeter Secure LAN Controller"; "Size the Secure LAN Controller FortiGate"
    (twice the number); example tables; "Top Sellers".

[2] "FortiManagement Cloud 26.4.a Administration Guide," Fortinet, Dec. 16, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/administration-guide (accessed
    2026-12-24). Verification: "Requirements"; "Regions"; "FortiGate subscriptions"; "Edge
    subscriptions"; "Port and access control information"; "Feature comparison by mode";
    "Provisioning" and "Provisioning Targets"; "Firmware Management"; "FortiGate Templates"
    ("Template limitations"); "Frequently Asked Questions"; "SD-WAN Overlay" and its
    prerequisites.

[3] "FortiManager," ordering guide, Fortinet, FMG-OG-R30-20261007, Oct. 7, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortimanager.pdf (accessed
    2026-12-24). Verification: "Product Offerings"; "Order Information Overview"; "Frequently
    asked questions" (FortiManager Cloud against FortiManagement Cloud; high availability; device
    licence count; ADOMs).

[4] "FortiManagement Cloud," data sheet, Fortinet, FMC-DAT-R02-20261005, Oct. 5, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortimanagement-cloud.pdf
    (accessed 2026-12-24). Verification: "Ordering Information" (classes per device and the note
    on devices behind a FortiGate); "Add-on Features" (FortiDeploy).

[5] "FortiManager 8.0.3 Administration Guide," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Adding CLI templates"; "ADOM-level metadata variables"; "Zero-touch
    and low-touch provisioning"; "Using device blueprints
    for model devices"; "Fabric authorization templates"; "Firmware template upgrade sequence";
    "AP Manager"; "FortiSwitch Manager" ("Exporting FortiSwitch ports to another VDOM"); "FortiAI"
    (agents, data privacy, tokens) and Appendix D; "Operating as an FDS in a closed network";
    "ADOM modes"; "ADOM versions"; "High Availability"; "SD-WAN overlay orchestration"; "SD-WAN
    templates" and "SD-WAN rules"; "SD-WAN Monitor" with "Enabling SD-WAN monitoring history".

[6] "FortiManagement Cloud 26.4.a GUI Mapping Guide for Edge," Fortinet, Dec. 4, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/gui-mapping-guide-for-edge
    (accessed 2026-12-24). Verification: "Introduction"; "Accessing FortiManagement Cloud".

[7] "FortiManager Cloud 8.0.3 Release Notes," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager-cloud/8.0.3/release-notes (accessed
    2026-12-24). Verification: "Upgrade information" and "Mandatory upgrades"; "FortiOS support";
    "FortiGate model support".

[8] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "Introduction" (switches per model); "Zero-touch management";
    "FortiLink with HTTPS"; "VLAN pruning"; "Determining the network topology"; "FortiLink mode
    over a layer-3 network" with "Limitations"; "FortiSwitch VLANs over VXLAN"; "FortiSwitch
    stacking"; "MCLAG requirements"; "Configuring inter-VLAN routing offload"; "Multitenancy and
    VDOMs"; "Configuring the FortiSwitch NAC settings" (LAN segments); "Dynamic access control
    lists"; "Using an 802.1X user group in firewall policies"; "Blocking intra-VLAN traffic";
    "FortiLink secure fabric" with "Requirements and limitations"; "FortiSwitch network access
    control"; "FortiSwitch security policies" (802.1X, monitor mode, MAC move, CoA, "Detailed
    deployment notes"); "Configuring the DHCP server access list"; "Configuring dynamic ARP
    inspection (DAI)"; "Configuring STP BPDU guard"; "Dynamic MAC address learning";
    "Quarantines"; "Configuring QoS with managed FortiSwitch units" with "Configuring a voice QoS
    policy"; "Voice device detection"; "Configuring LLDP-MED settings"; "Creating a device policy"
    (QoS policy); "Using automatic network detection and configuration"; "Logging and monitoring"
    (logs, mirroring, SNMP, sFlow, flow tracking, Internal Hubs monitor); "Diagnostics and tools".

[9] "FortiSwitch," ordering guide, Fortinet, FSW-OG-R24-20260921, Sep. 21, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiswitch.pdf
    (accessed 2026-12-24). Verification: model overview tables; "Order Information"; "Add-on
    Licenses" and its footnote on the Advanced Switching license.

[10] "FortiClient," ordering guide, Fortinet, FC-OG-R27-20260429, Apr. 29, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-forticlient.pdf
    (accessed 2026-12-24). Verification: "Order Information: Device-based".

[11] "FortiPresence 26.1 Administration Guide," Fortinet, Oct. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortipresence/26.1.0/fortipresence-cloud-administration-guide
    (accessed 2026-12-24). Verification: "Licensing" and its feature table; "Floor Analytics";
    "Min Count of Observations".

[12] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Virtual routing and forwarding" (VRFs and VDOMs per device) and "VPN
    configuration for BGP" (252 VRFs); "Route leaking between multiple VRFs"; "General VXLAN
    configuration and topologies"; "VXLAN over IPsec using a VXLAN tunnel endpoint"; "VXLAN with
    MP-BGP EVPN"; "EVPN support for VXLAN Anycast gateway and type-5 routing"; "Cisco Security Group Tag
    as policy matching criteria"; "Fortinet Security Fabric" (downstream FortiGates); "Configuring
    a RADSEC client"; "IoT detection service"; "Device detection"; interface option "Security
    Mode" (captive portal); automation "Actions" (Access Layer Quarantine, FortiClient Quarantine)
    and "Triggers" (Compromised Host); "Traffic shaping" (methods, policies, "DSCP matching and
    DSCP marking", "Interface-based traffic shaping with NP acceleration"); "Traffic shaping based
    on dynamic RADIUS VSAs"; "Using the packet capture tool"; "FortiView"; "Automation stitches";
    "FortiAI assistant and CLI Code Lab"; "SD-WAN" chapter: "SD-WAN members and zones"; "Control
    SD-WAN interface usage based on monthly traffic volume"; "Performance SLA overview"; "SD-WAN
    transition timers"; "SD-WAN health-check MTU awareness"; "FortiExtender integration with
    SD-WAN"; "SD-WAN rules" with "Strategy" and "Preserving session stability with
    SLA-Stickiness"; "Speed tests" and "Application performance and configuration" (licences);
    "ADVPN 2.0"; "Deprioritizing the hub-to-hub backbone"; "Self-healing and application
    protection"; "SD-WAN with FGCP HA"; "Interface-based traffic shaping on SD-WAN overlays";
    "peer-egress-shaping". Also "Default SD-WAN configuration on FortiGate models with two WAN
    ports"; "Routing changes"; "Fabric Overlay Orchestrator"; "Configure DSCP for IPsec tunnels";
    "IPsec VPN SA sync"; "IPsec VPN in an HA environment"; "FGSP".

[13] "FortiAIOps," ordering guide, Fortinet, FAIOPS-OG-R13-20260909, Sep. 9, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiaiops.pdf
    (accessed 2026-12-24). Verification: "FortiAIOps Available Features"; "FortiAI Token
    Allowance"; "License Order Information"; "Frequently Asked Questions".

[14] "FortiOS 8.0.3 Release Notes," Fortinet, Dec. 21, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/fortios-release-notes (accessed
    2026-12-24). Verification: "Supported models"; "Special notices" (agentless VPN, 2 GB RAM
    models, WiFi controller support).

[15] "FortiSwitchOS 8.0.2 Release Notes," Fortinet, Dec. 7, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-release-notes (accessed
    2026-12-24). Verification: "Supported models".

[16] "FortiAP 8.0.1 Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiap-release-notes (accessed 2026-12-24).
    Verification: "Supported models"; "New features or enhancements"; "Special notices" (4k-page
    flash); "Product integration support".

[17] "FortiManager 8.0.3 Release Notes," Fortinet, Dec. 17, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/release-notes (accessed 2026-12-24).
    Verification: "Special Notices" (FortiAnalyzer features, Azure, FortiCare, Security Fabric
    root, backup password); "Product Integration and Support" (FortiOS, virtualization, note under
    "Feature support"); "Known issues" by number; Appendix A (ports).

[18] "FortiAnalyzer 8.0.3 Administration Guide," Fortinet, Dec. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortianalyzer/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Operation modes"; "FortiAnalyzer Fabric"; "Log encryption";
    "FortiView monitors" (WiFi); "Predefined basic alert handlers"; "FortiAI" (license, agents,
    data privacy); "High Availability" and "Geo-redundant HA".

[19] "FortiNAC F 7.6.8 Release Notes," Fortinet, Nov. 12, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.8/release-notes (accessed 2026-12-24).
    Verification: "Product integration and support" (FortiOS); "Upgrade Requirements"; "Existing
    known issues" by number; "What's new" (images for FortiNAC 8.0).

[20] "FortiAuthenticator 8.0.5 Release Notes," Fortinet, Dec. 7, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/release-notes (accessed
    2026-12-24). Verification: "FortiOS support"; "Special notices" (PEAP-MAB, SHA-1, mutual
    authentication for RADSec).

[21] "FortiAIOps 3.6.1 Release Notes," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/release-notes (accessed 2026-12-24).
    Verification: "About FortiAIOps 3.6.1"; "Supported Hardware and Software" (software, device
    counts, "VM Sizing Guidelines"); "Recommendations and Special Notes"; "Fixed Issues"; "Known
    Issues".

[22] "FortiManagement Cloud 26.4.a Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/release-notes (accessed
    2026-12-24). Verification: "What's new" (FortiOS releases in templates); "FortiZTP transition
    to FortiManagement Cloud"; "Product integration and support" (two rack units); "Cloud Known
    Issues".

[23] "FortiSwitch end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortiswitch (accessed 2026-12-24). Verification: row per
    model.

[24] "FortiPresence end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortipresence (accessed 2026-12-24). Verification: row
    FortiPresence-VM.

[25] "FortiAuthenticator Cloud: End of Order Announcements," Fortinet Community. [Online].
    Available:
    https://community.fortinet.com/blogs-103/fortiauthenticator-cloud-end-of-order-announcements-228660
    (accessed 2026-12-24). Verification: "Product Life Cycle Milestones"; replacement table.

[26] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: the row named in the text; "Layer 3: Requires Advanced
    Features License"; notes 5 (split ports), 6 (MACsec), 7 (access VLANs), 15 (DHCP snooping), 16
    (ACL in FortiLink mode), 19 (routing offload), 20 and 28 (HSR, PRP, MRP), 22 (PoE power) and
    23 (IGMP snooping). A check mark is standalone only, a chain link standalone and managed;
    "802.1X: RadSec (IPv4)"; "MACsec" rows; "FortiLink encryption"; DHCP snooping, ARP inspection
    and source guard rows; "Quality of Service" rows and note 18 (single QoS map); "sFlow", "Flow
    export"; "TDR".

[27] "FortiSwitchOS 7.6.0 Switching Reference Architecture Guide," Fortinet, Apr. 3, 2025.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/7.6.0/switching-reference-architecture-guide
    (accessed 2026-12-24). Verification: "Tiered architecture"; "Dimensioning" (oversubscription);
    "Aggregation layer"; "Access-layer deployment recommendations" (rings of up to eight
    switches); "Final design" (2,300 access switches).

[28] "FortiGate FortiWiFi 30G Series," data sheet, Fortinet, FGFWF-30G-DAT-R07-20260414, Apr. 14,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-30g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[29] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "How to increase the number of supported FortiAPs"; "How
    to implement multi-processing for large-scale FortiAP management"; "Configuring Wi-Fi 7
    Multi-Link Operation"; "FortiGate WiFi controller 1+1 fast failover example"; "CAPWAP hitless
    failover using FGCP"; the section on bridge mode access points during a controller outage;
    "Data channel security"; "CAPWAP" (frame size, bandwidth formula, offloading); "Configuring
    Layer 2 and Layer 3 roaming"; "Configuring dynamic user VLAN assignment"; "Configuring
    wireless NAC support"; "Advanced SSID options"; "Bridge mode security profiles";
    "Understanding Distributed Automatic Radio Resource Provisioning"; "Features for high-density
    deployments"; "Configuring Zero-Wait DFS"; "IoT services"; "Location-based services"; "Bonjour
    Profiles"; "WPA3 Security"; "MPSK profiles"; "Captive portal types"; "Configure dynamic
    redirect URLs from Cisco ISE"; "Enabling Beacon Protection"; "Configuring 802.1X supplicant on
    LAN" with "Media Access Control Security"; "Configuring EST and SCEP servers for CA requests";
    "RADIUS authentication survivability for 802.1X SSIDs"; "Enabling the manual quarantine of
    devices on FortiAP"; "RADIUS Change of Authorization (CoA) support"; "Wireless Intrusion
    Detection System"; "DHCP address enforcement"; "Suppressing phishing SSID"; "Wireless client
    authentication lockout"; "Monitoring rogue APs"; "Translating WiFi QoS WMM marking to DSCP
    values"; "QoS Profiles"; "Airtime fairness"; "Setting the Application Control feature";
    "Wireless network monitoring" (dashboard, clients, application usage for bridge mode, SNMP,
    temperatures, spectrum analysis); "Packet sniffer".

[30] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "config wireless-controller vap", "wtp-profile",
    "qos-profile" and "timers": defaults of the options named in the text.

[31] "Troubleshooting Tip: 6 GHz channel detection on FortiAP G and K series," Fortinet Community.
    [Online]. Available:
    https://community.fortinet.com/fortiap-5/troubleshooting-tip-6-ghz-channel-detection-on-fortiap-443k-441k-228402
    (accessed 2026-12-24). Verification: "Power mode specification"; "Notes" (USA and Canada, as
    of November 2026).

[32] "Troubleshooting Tip: FortiAP 6GHz radio shows channel 0 and 'channel usable: disabled'
    despite correct configuration," Fortinet Community. [Online]. Available:
    https://community.fortinet.com/fortiap-5/troubleshooting-tip-fortiap-6ghz-radio-shows-channel-0-and-channel-usable-disabled-despite-correct-configuration-229865
    (accessed 2026-12-24). Verification: "Solution" (indoor and outdoor setting).

[33] "FortiAuthenticator 8.0.5 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/administration-guide (accessed
    2026-12-24). Verification: "What's new in FortiAuthenticator"; "High availability";
    "Licensing"; "Portals" with "Captive portal policies"; "Smart Connect profiles"; "Guest
    portals (beta)"; "RADIUS service" ("Clients", "Policies", "RADSEC support", "Authentication
    profiles", "Authorization"); "Port-based network access control" ("Extensible Authentication
    Protocol", "Non-compliant devices"); "MAC devices"; "Fortinet Single Sign-On"; "SCEP".

[34] "FortiNAC F 7.6.8 Administration Guide," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/administration-guide (accessed
    2026-12-24). Verification: "What's new"; "Performance Sizing and Capacity"; "Licenses";
    "Guests & Contractors"; "USB/Thunderbolt external Ethernet adapters"; "Profiled devices";
    "Device profiling rules"; "RADIUS" (MAB warning, local server, TEAP, proxy); "Logical
    networks"; "User/host profiles"; "Network access"; "Endpoint compliance"; "Agent overview";
    "Supplicant EasyConnect"; "Cookie-based MAC correlation"; "Security Incidents"; "MDM Servers";
    "Security Fabric Connection"; "FortiAI Assist".

[35] "FortiAuthenticator 8.0.5 MAU Enforcement," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/monthly-active-usage-mau (accessed
    2026-12-24). Verification: "What is an active user under MAU?"; "How is MAU enforced"; "MAU HA
    handling"; "What is exempt from MAU enforcement"; "Monitoring".

[36] "FortiNAC F 7.x Security Fabric/SSO Integration," Fortinet, PDF dated Feb. 13, 2026.
    [Online]. Available: https://docs.fortinet.com/document/fortinac-f/7.6.0/security-fabric-sso
    (accessed 2026-12-24). Verification: "Overview" (table of the two methods); "Considerations".

[37] "FortiNAC F 7.x High Availability: FortiNAC-OS," Fortinet, PDF dated Sep. 26, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortinac-f/7.6.0/high-availability-fortinac-os
    (accessed 2026-12-24). Verification: "What it Does" (failover times); "Considerations";
    "FortiNAC Manager"; "Where to Install the Secondary Server" (latency, bandwidth);
    "Configuration Options".

[38] "FortiNAC F 7.6.8 Downloadable ACLs Cookbook," Fortinet, Nov. 3, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.8/downloadable-acls (accessed 2026-12-24).
    Verification: "Overview"; "Prerequisites" (Cisco switches).

[39] "FortiSwitchOS 8.0.2 Administration Guide: Standalone Mode," Fortinet, Dec. 4, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-administration-guide
    (accessed 2026-12-24). Verification: "VXLAN interfaces" (requirements list); "Using BGP EVPN
    with VXLAN"; "Configuring PoE in the CLI" (FS-M426E-FPOE note); MCLAG notes (two switches per
    peer group); "Using RadSec", "Using RadSec with FortiAuthenticator"; "Media Access Control
    security (MACsec)" (PSK and dynamic CAK modes); "QoS" with the list of models with
    differences, "Determining the egress queue", "Configuring FortiSwitch QoS" and "Configure CoS
    and DSCP markings".

[40] "FortiAIOps 3.6.1 User Guide," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/user-guide (accessed 2026-12-24).
    Verification: "Overview" (the watched values); "License"; "Enable Log Forwarding"; "Ports and
    Protocols"; "Summary" ("Top 3 Impacted Apps"); "Network Assurance Dashboard"; "Impacted SLA"
    with "Acknowledge"; "SLA"; "FortiAI" with "FortiAI Capabilities", "FortiAI Data Privacy" and
    "Bring Your Own Model (BYOM)"; "Access Points Diagnostics and Tools"; "Wireless Clients
    Diagnostics and Tools" ("Roaming"); "AI-ARRP"; "Applications"; "FortiSwitch Diagnostics and
    Tools"; "Enabling Fabric Access and Configuring Roles"; "Operational Constraints and
    Guidelines"; "Backup and Restore"; "Settings" ("Statistics", "Mail Server"); "SAM"; "SD-WAN"
    (prerequisites, insights, forecast, baselines); "SD-WAN Insights".

[41] "FortiManager 8.0.0 Best Practices," Fortinet, July 23, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/best-practices (accessed 2026-12-24).
    Verification: "1:1 NAT considerations"; "Backing up and restoring the configuration";
    "Configuration Management"; "ADOM Design" (upgrade order); "Allocate quota and set log
    retention policy"; "Denying unknown connections to FortiManager"; "VM Size and License"; "VM
    sizing guidelines".

[42] "FortiAI on FortiManager 1.1 AI Transparency Notes," Fortinet, May 27, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortimanager/8.0.0/ai-transparency-note
    (accessed 2026-12-24). Verification: "Large Language Model"; "Data Flows, Protection, and
    Retention" (user confirmation, AI Proxy logging).

[43] "FortiGate 90G Series," data sheet, Fortinet, FG-90G-DAT-R19-20261119, Nov. 19, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-90g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[44] "FortiGate 120G Series," data sheet, Fortinet, FG-120G-DAT-R19-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-120g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[45] "FortiGate 200G Series," data sheet, Fortinet, FG-200G-DAT-R14-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-200g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[46] "FortiGate 400F Series," data sheet, Fortinet, FG-400F-DAT-R23-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-400f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[47] "FortiGate 900G Series," data sheet, Fortinet, FG-900G-DAT-R23-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-900g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[48] "FortiGate 3000G Series," data sheet, Fortinet, FG-3000G-DAT-R05-20261210, Dec. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3000g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[49] "FortiSwitchOS 8.0.1 FortiLink Release Notes (FortiOS 8.0.1)," Fortinet, Oct. 9, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-release-notes (accessed
    2026-12-24). Verification: "Introduction"; "Upgrade information".

[50] "FortiManager 8.0 Maximum Values," Fortinet, Sep. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/maximum-values (accessed 2026-12-24).
    Verification: "ADOM limits for managed FortiGates", rows "switch-controller managed-switch"
    and "wireless-controller wtp".

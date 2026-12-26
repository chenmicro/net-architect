# Extreme Networks Campus Solution

**Scope: the Extreme Networks campus: Universal switches and access points managed by Extreme
Platform ONE in the cloud, with Extreme Platform ONE Security as the NAC, and the same campus
managed on the site**, checked Dec. 24, 2026. The cloud is the baseline; a line marked
**On-premises** says where a site without it differs. The file follows the solution layout in
[network-design.md](../../scenarios/network-design.md#solution-file). Each product has its own file,
listed in [Components](#components); see the [Extreme Networks hub](extreme-networks.md) for other
product lines.

Covered in brief: ExtremeCloud IQ, the older cloud management, and VXLAN on Switch Engine. Left out:
SD-WAN, application access for remote users (Universal ZTNA), the SLX and 8000 series except as a
core, WiNG, industrial switches, and managed service providers. The Third-Party Management Engine,
which adds other vendors' devices to Platform ONE over SNMP [1], is only named.

## Business model

**One subscription per device carries the solution.** Every managed switch and access point needs an
Extreme Platform ONE Standard Networking subscription, in a tier set by the device family [1]. It
includes management, support for the device's operating system with some exceptions, and the Premier
features of most switches [1]. NAC is bought on top, by the number of endpoints.

**First choice: may Extreme's cloud manage the devices?**

| Answer | Use | What it means |
|---|---|---|
| Yes | Platform ONE, public cloud | The baseline of this file |
| Yes, but the data must stay on the site | ExtremeCloud Edge, managed orchestration | Extreme's cloud software on a cluster at the customer, installed and run remotely by Extreme. It needs the internet [2] |
| No | Site Engine for switches, IQ Controller for access points, ExtremeControl as the NAC | Run by the customer, with the same subscriptions. All work without internet access from licence files [1], [3], [4] |

- **On-premises has two managers, not one.** Site Engine manages the switches and hosts the NAC and
  the traffic analytics. The IQ Controller manages the access points; the switches it lists are
  older models, none of the Universal series (10.21) [5].
- **A mix is possible.** Site Engine and the IQ Controller can report to Platform ONE. It then shows
  their devices but cannot configure them (25.14.0) [6].
- **A fully isolated site** uses the air gap mode of Site Engine and of the IQ Controller. See
  [site-engine.md](site-engine.md#deployment-models).

**Second choice: which fabric.** It decides the operating system of the switches and the features to
license.

| Design | Access switches run | Fits | Licence above the base one |
|---|---|---|---|
| No fabric | Switch Engine | VLANs, or routed access | None for VLANs and for OSPF on up to four interfaces; Premier for full OSPF and BGP [7] |
| Extreme Fabric to the access | Fabric Engine | Segmentation from the access port; the main design here | None for Layer 2 services; Premier for Layer 3 virtual networks between switches (*Layer 3 VSN*) [8] |
| Extreme Fabric above the access | Switch Engine, attached by Fabric Attach | Access switches that cannot run Fabric Engine, such as the 4120 and 5120 ([list](campus-switch.md#generations)) | None at the access; Premier on the fabric switches for Layer 3 VSN [8] |
| VXLAN with EVPN | Switch Engine | A standard fabric instead of Extreme's own | Premier; not on the 4120 and 4220 [7] |

- **The fabric itself is not licensed.** Layer 2 services are in the base licence. Routed virtual
  networks across the fabric are not, so plan Premier on every switch that holds one.
- **The 4220 is a limited fabric node.** Under Fabric Engine it has one active VRF with an IP
  address [9], and no perpetual Premier licence [8].

**Third choice: Premier by subscription or for good.** It matters most for a fabric, since Layer 3
VSNs depend on it.

| | In the Platform ONE subscription | Perpetual Premier licence |
|---|---|---|
| Ends | With the subscription | Never [7] |
| Without the cloud | Switch Engine checks it daily and turns the features off after 30 days offline [7] | No effect [7] |
| Restart after that | Off again unless the switch reaches its manager within 60 minutes [7], [8] | No effect |
| Extreme's advice | Cloud-managed networks [7] | On-premises networks, and as a backup for the subscription [7] |

- **Buy perpetual Premier for the core and distribution of a fabric.** The two can coexist on one
  switch, and the perpetual one stays when the subscription ends [8].
- **MACsec is always a perpetual licence of its own** [7], [8].

**Fourth choice: where wireless traffic enters the network.** Access points under Platform ONE
bridge it locally. A central path adds the Tunnel Concentrator [6], one Tier A subscription for each
instance and one for each access point that uses it [1]. **On-premises:** the IQ Controller can end
the traffic itself; see [campus-wlan.md](campus-wlan.md#access-controllers).

**Services and how they are bought:**

| Service | Included in | Otherwise |
|---|---|---|
| Network access control, cloud or on-premises | — | Platform ONE Security, Secure or Secure Plus, by endpoints; see [extreme-nac.md](extreme-nac.md#licensing) |
| Certificate authority for client certificates | Secure and Secure Plus [10] | — |
| Assistant (Agent ONE Coworker) | Platform ONE Standard Networking [11], [12] | — |
| Guest access, wireless intrusion prevention, client location | Platform ONE; formerly the separate *Essentials* products [13] | — |
| Traffic analytics (ExtremeAnalytics) | Site Engine. Each engine takes a Tier A subscription [1], [3] | — |

Order numbers, tiers and expiry are in [extreme-platform-one.md](extreme-platform-one.md#licensing).

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| Extreme Platform ONE Networking | Cloud management of switches and access points, the assistant, inventory and contracts | 25.14.0 [14] | [extreme-platform-one.md](extreme-platform-one.md) |
| Extreme Platform ONE Security | NAC as a cloud service | 26.11.10 [15] | [extreme-nac.md](extreme-nac.md) |
| ExtremeCloud IQ Site Engine | On-premises management of switches | 26.11.11 [16] | [site-engine.md](site-engine.md) |
| ExtremeControl | On-premises NAC, managed from Site Engine | 26.11.11 [16] | [extreme-nac.md](extreme-nac.md) |
| ExtremeAnalytics | Application and flow analysis, managed from Site Engine | 26.11.11 [16] | [site-engine.md](site-engine.md) |
| Universal switches | Access, distribution and core, with Fabric Engine or Switch Engine | 4120 to 7830; Fabric Engine 9.4, Switch Engine 34.1.1 | [campus-switch.md](campus-switch.md) |
| Access points | Wi-Fi | Wi-Fi 7 and Wi-Fi 6 models | [campus-wlan.md](campus-wlan.md#access-points) |
| ExtremeCloud IQ Controller | On-premises wireless controller | 10.21.01; CE1000 to CE3000, VE6120, VE6125 [5] | [campus-wlan.md](campus-wlan.md#access-controllers) |
| Extreme Tunnel Concentrator, optional | Ends the tunnels of centrally forwarded WLANs | An application on Universal Compute Platform appliances [17] | [campus-wlan.md](campus-wlan.md#access-controllers) |
| Universal Compute Platform (UCP) | Appliances that host the software above. One kind of application per appliance [6] | 1130C, 2130C, 3150C; 3160C for managed orchestration [18] | — |

- **No appliance is needed on the site** in the baseline design: the cloud holds management and NAC,
  and the access points and switches forward the traffic.

## Feature names

The vendor's own names, so that a name from a brochure or a tender can be found.

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | Extreme Fabric, Fabric Connect, SPB, SPBM | Extreme's fabric, built on Shortest Path Bridging (IEEE 802.1aq) | [Overlay](#overlay) |
| LAN | Fabric Engine, VOSS | The switch operating system that makes a switch a fabric node. VOSS is the older name and stays on the VSP series | [campus-switch.md](campus-switch.md#generations) |
| LAN | Switch Engine, ExtremeXOS, EXOS | The other switch operating system. ExtremeXOS stays on the X series | [campus-switch.md](campus-switch.md#generations) |
| LAN | Fabric Attach | How a switch or access point outside the fabric gets its VLANs mapped to fabric services | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | VSN, I-SID | Virtual Services Network: a Layer 2 or Layer 3 service of the fabric, and its number | [Virtual networks](#virtual-networks) |
| LAN | Auto-sense, Zero Touch Fabric | A port that recognizes its neighbour and configures itself; a switch that joins the fabric by itself | [Overlay](#overlay) |
| LAN | BEB, BCB | Backbone edge bridge, where services begin and end, and backbone core bridge, which only forwards | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Anycast IP Gateway | The same user gateway on many routers; the nearest one answers | [Overlay](#overlay) |
| LAN | Distributed Virtual Routing (DvR) | Routing in the access switch, controlled from the switches above | [Overlay](#overlay) |
| LAN | vIST, SMLT, RSMLT | Virtual Inter-Switch Trunk: two Fabric Engine switches as one end of a LAG. SMLT is that LAG, RSMLT its routed form | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Segmented VRF, Segmented Layer 3 VSN | Three trust levels inside one VRF | [Virtual networks](#virtual-networks) |
| LAN | IP Shortcuts | Routing of the global table over the fabric | [Virtual networks](#virtual-networks) |
| LAN | E-Tree | A private VLAN stretched over the fabric | [Virtual networks](#virtual-networks) |
| LAN | Dynamic ACL, RADIUS Dynamic User-Based Policies, per-user ACL | Filters for one client, sent by the RADIUS server to Fabric Engine | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | ONEPolicy, policy roles, policy profiles | Roles stored on a Switch Engine switch | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | VXLAN Gateway | Joins VXLAN segments to the fabric, on the 7520 and 7720 | [Data center handoff](#data-center-handoff) |
| LAN | BGP Auto-peering | Automatic setup of the VXLAN fabric on Switch Engine | [Overlay](#overlay) |
| WAN | Multi-area SPB | A fabric split into IS-IS areas | [Transits](#transits) |
| WAN | Fabric Extend, Fabric IPsec Gateway | The fabric over a WAN, and its encryption | [Transits](#transits) |
| LAN | Premier | The feature licence above the base one | [Licensing](extreme-platform-one.md#licensing) |
| LAN | Universal hardware | Switches and access points that run either of two operating systems | [campus-switch.md](campus-switch.md#generations) |
| WLAN | IQ Engine, HiveOS | The operating system of cloud-managed access points | [Software trains](campus-wlan.md#software-trains) |
| WLAN | ExtremeCloud IQ Controller, Extreme Campus Controller | The on-premises wireless controller and its older name | [Access controllers](campus-wlan.md#access-controllers) |
| WLAN | Tunnel Concentrator | Application that ends the access points' GRE tunnels | [Access controllers](campus-wlan.md#access-controllers) |
| WLAN | User profile | VLAN, firewall, tunnel and QoS of a wireless user, in Platform ONE | [Wireless policy enforcement](#wireless-policy-enforcement) |
| WLAN | Role | The same on the IQ Controller | [Wireless policy enforcement](campus-wlan.md#wireless-policy-enforcement) |
| WLAN | Private Client Group (PCG) | A personal network within an SSID, by the user's key | [Wireless policy enforcement](campus-wlan.md#wireless-policy-enforcement) |
| WLAN | AP Aware | A policy option that logs in the access point and lets its clients pass | [Fabric wireless](#fabric-wireless) |
| WLAN | Hive, AMRP, DNXP | A group of cloud-managed access points that share clients, and its protocols | [Roaming](campus-wlan.md#roaming) |
| WLAN | Layer 3 roaming | Tunnels between access points that keep a client's address | [Roaming](campus-wlan.md#roaming) |
| WLAN | Voice Enterprise | One option for 802.11k, 802.11v and 802.11r | [Roaming](campus-wlan.md#roaming) |
| WLAN | Bridged@AP, Bridged@AC | Local and central forwarding on the IQ Controller | [Forwarding](campus-wlan.md#forwarding) |
| WLAN | WASSP | The IQ Controller's protocol to its access points | [capwap.md](../../techniques/capwap.md#cross-vendor--variants) |
| WLAN | ACSP, Dynamic Channel Switching, SDR profile | Channel choice, channel change, and radios that change band, in Platform ONE | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | Smart RF, Select Shutdown | Radio planning of the IQ Controller, and its switching off of 2.4 GHz radios | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | Geo-Location Agent | Finds the access points' positions for 6 GHz at standard power | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | Wireless Client Tracking, Presence Analytics | Clients on the floor plan, and the function that collects the data | [Location](campus-wlan.md#location) |
| WLAN | Guest Essentials, AirDefense Essentials, Location Essentials | Older names of Guest Access, WIPS and Wireless Client Tracking in Platform ONE [13] | [Business model](#business-model) |
| Security | Extreme Platform ONE Security, ExtremeCloud Universal ZTNA (UZTNA) | The cloud NAC with application access for remote users, and its older name | [extreme-nac.md](extreme-nac.md) |
| Security | ExtremeControl, Access Control, ExtremeNAC | The on-premises NAC | [extreme-nac.md](extreme-nac.md) |
| NAC | Dynamic ACL, Filter-Id | How the NAC sends rules to Fabric Engine, and names a role or user profile | [How policy reaches the network devices](#how-policy-reaches-the-network-devices) |
| NAC | Network policy, hybrid policy | A rule of Platform ONE Security for the network alone, or with applications | [Policy model](extreme-nac.md#policy-model) |
| NAC | RadSec Proxy | A small server on the site for devices without RadSec; it can also log in some clients without the cloud | [Endpoint authentication](extreme-nac.md#endpoint-authentication) |
| Security | EAP and NEAP, MHMV, MHSA | 802.1X and MAC authentication on Fabric Engine, and its two port modes | [Endpoint authentication](campus-switch.md#endpoint-authentication) |
| Security | Guest I-SID, Fail Open I-SID | Where a Fabric Engine port puts clients before login, and when no RADIUS server answers | [Endpoint authentication](campus-switch.md#endpoint-authentication) |
| Security | NetLogin (Network Login) | 802.1X, MAC and web login on Switch Engine | [Endpoint authentication](campus-switch.md#endpoint-authentication) |
| Security | Instant Secure Port Profile (ISPP) | The login settings of Switch Engine ports in Platform ONE | [Endpoint authentication](campus-switch.md#endpoint-authentication) |
| Security | Primary Refresh Token (PRT) authentication | Recognizing a Windows computer by its Entra ID login | [Endpoint authentication](extreme-nac.md#endpoint-authentication) |
| Security | MAC Lock, MAC Locking | In ExtremeControl, a device tied to a switch or port; on a switch, a limit of addresses on a port | [Endpoint identification](extreme-nac.md#endpoint-identification) |
| Security | IP Security, Source IP Lockdown | First-hop security of Switch Engine, and its IP source guard | [First-hop security](campus-switch.md#first-hop-security) |
| Security | Private PSK (PPSK) | A key per user or device on one SSID | [WLAN security](campus-wlan.md#wlan-security) |
| Security | ARP Shield, DHCP Shield | First-hop security of the access points | [WLAN security](campus-wlan.md#wlan-security) |
| Security | WIPS, AirDefense, ADSP | Detection and blocking of foreign access points; AirDefense is also a server of its own | [WLAN security](campus-wlan.md#wlan-security) |
| Security | Guest Access, Secure Guest Access | The guest portal of Platform ONE Networking; in ExtremeControl, guests with a login of their own on an encrypted SSID | [Guest and BYOD onboarding](#guest-and-byod-onboarding) |
| O&M | Extreme Platform ONE | The cloud platform: Networking, Security and SD-WAN behind one login | [extreme-platform-one.md](extreme-platform-one.md) |
| O&M | ExtremeCloud IQ (XIQ), Classic and New | The earlier cloud management, on the same cloud | [Platforms](extreme-platform-one.md#platforms) |
| O&M | Pilot, Navigator, CoPilot, Pilot Twin | Subscriptions of ExtremeCloud IQ | [Licensing](extreme-platform-one.md#licensing) |
| O&M | Tier A to D, Tier 3RD | The device classes of the Platform ONE subscription | [Licensing](extreme-platform-one.md#licensing) |
| O&M | Network policy, device template | The shared configuration of a group of devices in Platform ONE Networking; not the access rule of the same name | [Network policy](extreme-platform-one.md#network-policy) |
| O&M | Site Engine (XIQ-SE), Extreme Management Center, NetSight | The on-premises management and its older names | [site-engine.md](site-engine.md) |
| O&M | ExtremeCloud Edge | Extreme's container platform on UCP appliances: *self orchestration* for single applications, *managed orchestration* for the cloud software | [Deployment models](extreme-platform-one.md#deployment-models) |
| Application | Application Visibility and Control (AVC) | Access points name the applications of wireless users | [Application recognition](#application-recognition) |
| Application | ExtremeAnalytics, Application Telemetry | On-premises analysis of applications, and how switches send it the traffic | [site-engine.md](site-engine.md#application-recognition) |
| Application | Classifier map, marker map | Tables of the access points from traffic to class, and from class to mark | [Classification and marking](campus-wlan.md#classification-and-marking) |
| Application | DiffServ access and core port | On Fabric Engine, a port that does not trust the DSCP, and one that does | [Classification and marking](campus-switch.md#classification-and-marking) |
| Application | QoS profile (QP1 to QP8) | A queue of Switch Engine | [Queuing and scheduling](campus-switch.md#queuing-and-scheduling) |
| Application | Client SLA, airtime boost | A minimum rate for clients of a user profile | [Application policy](#application-policy) |
| Application | Dynamic Airtime Scheduling | Air shared by time, not by bytes | [Queuing and scheduling](campus-wlan.md#queuing-and-scheduling) |
| O&M | Agent ONE Coworker, AI Expert, Nudge, Talk to Data | The assistant in Platform ONE, its older name, and two of its skills | [AI assistant](extreme-platform-one.md#ai-assistant) |
| O&M | Extreme Exchange | Record of what the assistant did | [AI assistant](extreme-platform-one.md#ai-assistant) |
| O&M | IQ Agent | The part of a switch that connects to the cloud | [Data collection](extreme-platform-one.md#data-collection) |
| O&M | ZTP+, Cloud Connector | Onboarding of a new switch to Site Engine | [Zero-touch onboarding](site-engine.md#zero-touch-onboarding) |
| O&M | Client 360, Device 360, Visualize | Pages for one client or device, and the topology | [Monitoring and troubleshooting](extreme-platform-one.md#monitoring-and-troubleshooting) |
| O&M | PortView | The page of Site Engine for one port or client | [Monitoring and troubleshooting](site-engine.md#monitoring-and-troubleshooting) |
| O&M | Fabric RSPAN | Mirrors a port across the fabric | [Monitoring and troubleshooting](extreme-platform-one.md#monitoring-and-troubleshooting) |
| Withdrawn | ExtremeCloud A3 | An earlier NAC; retired with the classic interface of ExtremeCloud IQ [13] | — |
| Withdrawn | ExtremeCompliance, Fabric Manager, Guest and IoT Manager | Parts of Site Engine without maintenance or removed [16] | [Deployment models](site-engine.md#deployment-models) |
| Withdrawn | Assessment (agent-based and agent-less) | ExtremeControl's own posture check, without maintenance [16] | [Posture](#posture) |

## LAN

The main design is Extreme Fabric down to the access switches, all of them on Fabric Engine. Designs
with Switch Engine are named where they differ.

### Overlay

**One protocol does what other fabrics split between several.** Extreme Fabric is Shortest Path
Bridging (SPBM, IEEE 802.1aq). IS-IS finds the topology and announces the services; there is no BGP,
and no IP routing is needed underneath [8]. The protocol, and how it compares with VXLAN and EVPN,
is in [spb.md](../../techniques/spb.md).

| Plane | How it works |
|---|---|
| Control | IS-IS, level 1 only. It carries the topology, the services and the routes of each virtual network [8] |
| Data | MAC-in-MAC (IEEE 802.1ah) over two backbone VLANs. The core never learns a user's MAC address, so a loop at the access does not reach it [8] |
| Services | A 24-bit number, the *I-SID*, per VLAN (Layer 2 VSN) or per VRF (Layer 3 VSN). It is configured only on the switches where the service begins and ends [8] |
| Policy | VLAN and I-SID from the NAC, plus filters per client. No group tag; see [Wired policy enforcement](#wired-policy-enforcement) |

- **Adding a service never touches the core** [8]. This is the main operational gain over VLAN
  trunks.
- **MTU.** Fabric links need 1,950 bytes, the default, or more [8]. Transmission equipment between
  buildings must carry it.
- **Same on every switch of an area:** the IS-IS area and the two backbone VLAN numbers. System IDs
  and nicknames must be unique, also toward a neighbouring area [8], [19].
- **Spanning tree** in RSTP mode does not work with the fabric; use MSTP. It stays at the edge only,
  off the fabric links [8].
- **Multicast** is built into the fabric. PIM cannot run on a fabric switch; the SPB-PIM Gateway
  joins an existing PIM network [8].

**How it builds itself.** With *Auto-sense*, a port finds out what is connected and configures
itself: a fabric link, a Fabric Attach device, a phone or a host [8]. A new switch takes the area
and backbone VLANs from its neighbour and joins (*Zero Touch Fabric*) [19].

- **Set the seed by hand.** Configure area, backbone VLANs and the nickname server on the first one
  or two switches, or the defaults apply [19].
- **Protect the fabric links with an IS-IS key.** A switch without the right key is treated like a
  host [19]. Without a key, any Fabric Engine switch that is plugged in can join.
- **Unknown devices** land in an isolated onboarding service, I-SID 15999999 [8]. DHCP and the
  management must be reachable from it. Since Fabric Engine 9.4 it can be closed to clients that
  failed authentication [8].

**Where the user gateway sits.** The access switches only bridge; the pair above routes. Three ways
to make the gateway redundant:

| | VRRP | Anycast IP Gateway | Distributed Virtual Routing (DvR) |
|---|---|---|---|
| Routing happens at | The distribution pair | The nearest of many routers [8] | The access switch itself, instructed by controllers above it [8] |
| IPv6 | Yes | No [8] | By VRRP beside it [8] |
| Works on | All series | All series, from 9.1 to 9.3 by series [8] | Not on the 4220 and 7830 [9] |
| Licence | Base | Base | Premier on the controllers [8] |
| Use it for | IPv6, few buildings | IPv4 subnets that span several buildings | Heavy multicast or much traffic between subnets of one building [19] |

- **Start with Anycast IP Gateway for IPv4.** Extreme names it as the alternative to the other two
  in a campus [8]. The design guide of 2023 still recommends VRRP, since it is older than the
  feature [19].
- **DvR restricts the access switch:** no Layer 3 of its own, no IGMP snooping, no Fabric Extend,
  and no router connected to a DvR subnet [8]. All switches that share the subnet have to take part
  [8].

**VXLAN on Switch Engine** is a separate fabric, with BGP EVPN as control plane. It suits a site
that must stay on standards, within these limits (34.1.1) [20]:

- No stacking, and no EVPN multihoming; MLAG replaces it.
- No IPv6 host routes.
- With *BGP Auto-peering*, its automatic setup: no other vendor's device in the EVPN, and no route
  leaking between VRFs.
- User policy only with up to 100 users and 63 virtual networks, all created by hand.

Choose Extreme Fabric wherever users are segmented.

What the management configures is in [extreme-platform-one.md](extreme-platform-one.md#overlay).
**On-premises:** Site Engine also creates the services; see
[site-engine.md](site-engine.md#overlay).

### Fabric roles by level

Levels are the [switch levels](../../scenarios/network-design.md#switch-levels). The series for each
role are in [campus-switch.md](campus-switch.md) ([Distribution and
core](campus-switch.md#distribution-and-core), [Access](campus-switch.md#access)).

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Access, in the fabric (*BEB*) | A3; A1 with the 4220 | Authenticates, maps the client to an I-SID, filters | No stacks: every switch is a fabric node of its own [19] |
| Access, attached (*Fabric Attach proxy*) | A2 or A3, Switch Engine | Asks the switch above for its services by LLDP [20] | One uplink LAG to one pair; up to 94 VLANs [20]. Stacks allowed |
| Distribution (*BEB*) | C, or 5520 and 5720 | User gateways, VRFs, nickname server | In pairs. Premier here for Layer 3 VSN |
| Core (*BCB*) | C | Forwards only, knows no service [8] | No VSN configured on it |
| Border | C, or 5520 and 5720 | Hands the VRFs to WAN, firewall and data center | Often the core or distribution pair |
| Area boundary | 5520, 5720, 7520, 7720 | Joins two areas of a large fabric [8] | In pairs, linked directly; see [Transits](#transits) |

- **Clustering (*vIST*) only where a LAG from outside the fabric ends:** Fabric Attach stacks,
  servers, firewalls. Fabric links need none, and Extreme advises to remove it from the core [8]. It
  also lowers the number of services on switches with many fabric links; see
  [campus-switch.md](campus-switch.md#fabric-scale).
- **The 7830 is a core switch, not an access switch.** It has no 802.1X, no Fabric Extend and no DvR
  (9.4) [8], [9].
- **Any topology works.** All links forward, and rings between wiring closets are allowed [8].
  Extreme markets campuses with less distribution, or none [21]. Without it, move the gateways to
  the core and check its ARP table.
- **More switches to manage.** A closet with a stack of five becomes five nodes. Count them against
  [Fabric scale](#fabric-scale), and plan two uplink paths for the closet as a whole.

### Virtual networks

| Tool | Separates | Licence |
|---|---|---|
| Layer 2 VSN | One VLAN from the others, across any distance | Base |
| Layer 3 VSN | One VRF from the others, across the fabric | Premier on each switch that holds the VRF [8] |
| Segmented VRF, from 9.4 | Trusted, unrestricted and untrusted subnets inside one VRF [8] | Premier, if the VRF is a Layer 3 VSN [8] |
| Private VLAN (*E-Tree*) | Clients of one subnet from each other, across the fabric [8] | Base |
| IP Shortcuts | Nothing: routes the global table | Base |

- **Premier at the distribution is enough.** Access switches that only bridge need no VRF and no
  Premier. This also makes the 4220, with its single VRF, usable at the access; its 48-port models
  run Switch Engine only.
- **How many VRFs.** Few: one for users, others for what a firewall must inspect, guests and OT for
  example. The limits per series are in [campus-switch.md](campus-switch.md#fabric-scale).
- **Segmented VRF for IoT.** Put the firewall in the unrestricted part and the devices in the
  untrusted part. They reach the firewall and each other, never the trusted subnets. Add a private
  VLAN to separate them from each other too [8]. The rules are fixed; no filter has to be written.
- **Its limits (9.4):** only the trusted part has IPv6, multicast and DvR. It counts as three VRFs.
  Not on the 7830 or on models with one VRF [8], [22].
- **How endpoints map to one.** The RADIUS server returns the VLAN and the I-SID. Without a NAC,
  Auto-sense picks the service by kind of device (access point, camera, phone, other) or by port
  [8].
- **Between VRFs.** IS-IS accept policies leak routes from one VRF to another, filtered by route
  [8]. Use them for shared services such as DHCP and DNS; send the rest through a firewall.

**No fabric:** VLANs and VRFs as on any campus. Under Switch Engine the 4120 and 4220 have no VRFs
([Feature gates](campus-switch.md#feature-gates)).

### Wired policy enforcement

**Extreme's switches carry no group tag** (Fabric Engine 9.4, Switch Engine 34.1.1). The client's
switch filters the client's traffic as it enters, by address, protocol and port [8], [20]. The
destination's group is unknown there.

| | Fabric Engine | Switch Engine |
|---|---|---|
| Name | Dynamic ACL, *per-user ACL* in Site Engine | ONEPolicy, *roles* |
| The RADIUS server returns | VLAN, I-SID and the rules themselves [8] | The name of a role that is stored on the switch, or an ACL [20] |
| Rules match | Ethernet type, IPv4 address, protocol, port. No IPv6 [8] | Layer 2 to 4 fields, IPv4 and IPv6, and applications by their DNS names [20] |
| Traffic inside a VLAN | Filtered; or blocked by a private VLAN | Filtered |
| Default | Permit or deny, sent with the rules [8] | Set in the role [20] |
| Uses up | Rule entries for each client [8] | Rule entries for each role |

- **Plan addresses for policy.** Since rules name destinations by address, give each class of
  servers and IoT devices a subnet of its own.
- **Prefer segments to rules.** Use a VRF, a Segmented VRF or a private VLAN first, and filters for
  the exceptions.
- **Keep Fabric Engine rules short.** With several clients on a port, each client's rules are stored
  separately [8]. 24 ports with a phone and a PC each, at 20 rules per client, take 960 of the 1,024
  entries of a 4220. The entries per series are in
  [campus-switch.md](campus-switch.md#wired-policy-enforcement).
- **IPv6 clients.** Dynamic ACLs on Fabric Engine do not cover IPv6 [8]. Separate such clients by
  VLAN and VRF, or leave IPv6 off in their subnet.
- **One policy for both systems.** Platform ONE Security writes roles to the Switch Engine switches
  it manages and sends ACLs to Fabric Engine [15]. **On-premises:** ExtremeControl does the same
  from one set of roles; see [site-engine.md](site-engine.md#policy-model).
- **Under Fabric Attach** the Switch Engine switch enforces, and the fabric only sees the VLAN.

### Data center handoff

| Way | Carries VRF | Carries group | Use |
|---|---|---|---|
| The data center is part of Extreme Fabric | Yes, and stretched VLANs | No tag exists | A data center on Fabric Engine switches |
| Layer 3: one BGP or OSPF session per VRF, each on its own VLAN | Yes, if the peer has VRFs | No | Any data center, any vendor, or a firewall |
| VXLAN Gateway on a 7520 or 7720 | Stretched VLANs, mapped one by one | No | A few VLANs in a VXLAN data center, during a migration |

- **Use the Layer 3 way with other vendors.** Premier is needed for more than four OSPF interfaces,
  and for more than 2 BGP peers on the 5000 series or 16 on the 7000 series [8]. The 7830 has no BFD
  [9].
- **Fabric Engine has no EVPN** [9]. Its VXLAN Gateway has static tunnels, or OVSDB with VMware NSX
  as the controller (9.4) [8]. More in [campus-switch.md](campus-switch.md#overlay).
- **Do not attach the peer to a DvR subnet;** use a VLAN without DvR [8].
- **A Segmented VRF forgets its trust levels** when its routes leave by BGP or OSPF [8]. Filter at
  the firewall.
- **Cisco ACI, NX-OS and Huawei CloudFabric:** none of the documents read describes an exchange of
  groups with them (Dec. 2026).

## WLAN

The access points' own behaviour is in [campus-wlan.md](campus-wlan.md); this part holds what the
solution adds.

### Control model

**Platform ONE is the controller.** It configures the access points from the cloud. They forward the
traffic, enforce the policy and handle roaming themselves, so no appliance is needed on the site
[6].

| | Platform ONE | With Tunnel Concentrators | **On-premises:** IQ Controller |
|---|---|---|---|
| Configuration from | The cloud | The cloud | Two appliances on the site |
| Client traffic | Leaves at the access point | Leaves at the concentrator | Either, by VLAN [4] |
| Fast roaming with 802.11r | WPA2 only [6] | The same | WPA3 too [4] |
| Wi-Fi 7 multi-link with 802.1X | Not in the guide [6] | The same | Yes, without 802.11r [4] |
| Access points | No limit found | 1,000 or 5,000 tunnels each [17] | Up to 20,000 on a pair [5] |
| Added cost | None | Appliance, licence, a subscription each | Appliances, activation keys |

- **Stay with Platform ONE alone** where client VLANs can be stretched over the fabric.
- **Take Tunnel Concentrators** where guests must leave through a DMZ, or where the access switches
  cannot carry the client VLANs.
- **Take the IQ Controller** where the cloud is not allowed, or where 802.11r on WPA3, or multi-link
  with 802.1X, is a requirement today.
- **An access point has one manager.** Universal models change sides with another operating system
  ([Software trains](campus-wlan.md#software-trains)). Platform ONE only shows the access points of
  an IQ Controller.

Models, scale and failover are in [campus-wlan.md](campus-wlan.md#access-controllers).

### Forwarding

Local by default; tunnels per user profile, by GRE, with IPsec as an option [6]. The IQ Controller
encrypts its tunnels by default [4]. Details are in [campus-wlan.md](campus-wlan.md#forwarding);
other vendors' tunnels are in [capwap.md](../../techniques/capwap.md#cross-vendor--variants).

### Fabric wireless

The access points are not fabric nodes. Their traffic enters the fabric in one of two ways:

| | Local | Tunnelled |
|---|---|---|
| Enters the fabric at | The access switch, VLAN by VLAN | The switch in front of the Tunnel Concentrator or controller |
| Client's gateway | Same as for wired users | Near the concentrator |
| When a client roams to another switch | The fabric learns its address at the new place | Nothing changes for the fabric |
| Needs | Each client VLAN mapped to its I-SID on the access switches | The management VLAN only at the access |

**Prefer local.** One Layer 2 VSN per client network, present on all access switches, gives one
address across the campus without any tunnel. This is what the fabric does better than a routed
campus.

- **Gateways for stretched networks.** Extreme describes DvR for wireless roaming between buildings,
  to keep traffic from crossing the campus to a distant gateway [8]. An Anycast IP Gateway does this
  for IPv4 too, with fewer restrictions on the access switch; see [Overlay](#overlay).
- **Keep wireless and wired clients in separate I-SIDs,** in the same VRF if they need the same
  access.
- **Keep an eye on broadcast.** A client network over the whole campus sends its broadcasts to every
  access point. Leave ARP proxy on.

**How the switch port configures itself** (Fabric Engine 9.4) [8]:

1. The access point announces itself by LLDP as a Fabric Attach client.
2. An Auto-sense port recognizes it and puts its untagged traffic, the management, into the I-SID
   set for access points; without one, into the onboarding I-SID.
3. If the switch has a RADIUS server, the access point must log in first.

**Decide how the access points log in.** With 802.1X or MAC authentication on, the port also asks
for each wireless client behind it. Two ways out:

| | On the switch | In the NAC |
|---|---|---|
| Setting | `auto-sense fa wap-type1 eapol status authorized` [8] | *AP Aware* in the policy for access points, in Platform ONE Security [15] |
| Effect | Ports with a detected access point need no login | The access point's MAC address is checked, its clients pass |
| Risk | Whoever imitates the LLDP message gets in | A copied MAC address gets in |

Use the NAC way. Add Fabric Attach message authentication where the access point supports it.

**Client VLANs are the weak spot in cloud mode.** The Platform ONE guide says that the access points
take the management VLAN from the switch, but do not set VLAN to I-SID pairs on it [6]. The same
chapter has a profile for such pairs; see [Open items](#open-items). Until this is tested, map the
client VLANs on the switch side: in the policy that the NAC returns for the access point, or by hand
on the port.

**On-premises:** under the IQ Controller, the access point does ask for the pairs. Only one access
point may be connected per switch port, so none behind a small switch [4].

**No fabric, or Switch Engine at the access:** trunks with the client VLANs. A Switch Engine switch
can ask the fabric for them as a Fabric Attach proxy; see [Fabric roles by
level](#fabric-roles-by-level).

### Roaming

- **On the fabric:** the address stays wherever the client VLAN exists, so campus-wide with one VSN.
- **Without it:** *Layer 3 roaming* keeps the address by tunnels between access points [6]. It suits
  few moves between buildings.
- **Fast roaming in the cloud** depends on the security of the SSID: 802.11r needs WPA2 [6], while 6
  GHz and Wi-Fi 7 need WPA3. Settle this for voice handsets before choosing the SSIDs.

Settings and limits are in [campus-wlan.md](campus-wlan.md#roaming).

### Wireless policy enforcement

| | Wireless | Wired, Fabric Engine |
|---|---|---|
| Enforced by | The access point | The access switch |
| Written as | User profile, stored on the access point | Rules sent at each login |
| Rules match | Addresses, host names, applications; also IPv6 [6] | Addresses and ports; no IPv6 [8] |
| The NAC returns | `Filter-Id`, the name of the profile [15] | VLAN, I-SID and rules |

- **One policy covers both.** Platform ONE Security writes the user profile for the access points
  and the rules for the switches from the same policy [15].
- **Tagged VLANs in a policy count for wired ports only.** A wireless client gets the untagged VLAN
  of the policy [15].
- **Between two clients, only the address is known.** There is no group tag. Block traffic between
  clients in the access point, and separate groups by VLAN and VRF.
- **Application rules work on Wi-Fi only** when the wired side is Fabric Engine. Do not promise them
  for both.

Rule limits are in [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement).

### RF optimization

In the cloud, each access point chooses its channel and power from its own scans [6]. The IQ
Controller plans per site and also covers for a failed access point [4]. A cloud design therefore
needs enough overlap from the start. For 6 GHz at standard power indoors, plan four AP5050 per floor
as position sources [6]. Details are in [campus-wlan.md](campus-wlan.md#rf-optimization).

### Power saving

No sleep mode for access points was found, in the cloud or on the IQ Controller. Do not count on
energy savings from the radios. Details are in [campus-wlan.md](campus-wlan.md#power-saving).

### Location

| Need | Use |
|---|---|
| Where clients are, visitor flow | *Wireless Client Tracking* in Platform ONE [6]; Extreme states no accuracy |
| Assets with Wi-Fi tags | AeroScout or Ekahau, with their server [6] |
| Assets with BLE tags | Your own application, fed by the access points [6] |
| Below room level | A partner system with its own receivers |

Wireless Client Tracking does not support the AP3020 series and AP3060 [6]. Decide on location
before the models. Layout rules are in [campus-wlan.md](campus-wlan.md#location).

### IoT

The access points send BLE data to a server, act as Thread border routers (AP5010 and AP5020) and
drive electronic shelf labels [6]. No Zigbee gateway is described. Details are in
[campus-wlan.md](campus-wlan.md#iot).

## NAC

Extreme sells one NAC subscription for two products: Platform ONE Security in the cloud and
ExtremeControl on the site. The switches and access points also work with any RADIUS server.

### Deployment

| | Platform ONE Security | ExtremeControl | A RADIUS server of your own |
|---|---|---|---|
| Runs on | Extreme's cloud; nothing on the site for Extreme devices [15] | Virtual or physical engines, with Site Engine [16] | Your servers |
| Logins without the internet | Only through a RadSec Proxy on the site: MAC addresses and 100 local users [15] | Yes | Yes |
| Windows passwords (PEAP) | No [15] | Yes [3] | As the server allows |
| Rules by detected device type | Not clear; see [extreme-nac.md](extreme-nac.md#open-items) | Yes [3] | As the server allows |
| Compliance | From device management [15] | From Intune or Workspace ONE [3] | As the server allows |
| Wired guests with a portal | Not described | Yes [3] | As the server allows |
| Writes roles to Switch Engine | Yes [15] | Yes [3] | No |
| Licence | Secure, by active device | The same | The server's |

**How to choose:**
- **Platform ONE Security** suits a cloud-managed campus where company devices have certificates.
- **ExtremeControl** suits Windows password logins, many devices without 802.1X, wired guests, and
  sites that must work without the internet. It can run beside a cloud-managed network.
- **Both** can share one subscription by site, but each has its own rules. The cloud shows those of
  ExtremeControl and cannot change them [15].

Placement, scale and licences are in [extreme-nac.md](extreme-nac.md#deployment-models).

### How policy reaches the network devices

| Device | What the NAC decides | Where the rules are |
|---|---|---|
| Fabric Engine | VLAN, I-SID, rules | Sent with each login |
| Switch Engine | A role by name | On the switch, written by the management |
| Access point | A user profile by name | On the access point, written by the management |

- **RadSec to the cloud** from every Universal switch and access point [15]. Open TCP 2083 outward
  from the management network.
- **Fabric Engine needs nothing prepared** but the RADIUS server and the VLANs, so it is the
  simplest to run with any NAC.
- **A change of policy** reaches Fabric Engine at the next login, but Switch Engine and access
  points when the management deploys it.

Details are in [extreme-nac.md](extreme-nac.md#how-policy-reaches-the-network-devices).

### Policy model

- **One list of rules, first match decides** [15].
- **There is no matrix of groups.** A rule says which addresses a user may reach; see [Wired policy
  enforcement](#wired-policy-enforcement).
- **Write policies by segment first:** VLAN and I-SID for each class of device, then a few rules for
  exceptions.

**Rollout:**
1. List the devices without 802.1X, and add rules for them by address or vendor.
2. Add a last rule that lets everybody in, with the network they have today.
3. Turn on 802.1X and MAC authentication floor by floor. Set the outage network on the ports first.
4. Read the client list until only known devices use the last rule. Then narrow it.

No monitor mode is described for the switches or the NAC, so the last rule takes its place.

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

**Methods by endpoint:**

| Endpoint | Method |
|---|---|
| Managed PC | EAP-TLS. Computer and user together (TEAP): ExtremeControl only [3] |
| Phone | EAP-TLS or MAC address |
| Printer, camera | MAC address, registered beforehand |
| IoT on Wi-Fi | A key per device (PPSK), on an SSID that the cloud NAC does not control |
| Personal device | Certificate through Extreme's agent or the portal |
| Guest | Portal on Wi-Fi |

**When the NAC cannot be reached:**

| | Clients already on | New clients |
|---|---|---|
| Fabric Engine, with *Fail Open* set | Stay, and are not asked again [8] | Enter the Fail Open VLAN or I-SID [8] |
| Fabric Engine, Auto-sense port without *Fail Open* | Stay | Remain in the onboarding service if the guest I-SID is on, else get nothing [8] |
| Switch Engine with ONEPolicy | Stay, if that option is set [20] | Enter the network of a port role prepared for it [20] |
| Access point under Platform ONE | Not described | Not described; see [Open items](#open-items) |
| Any switch behind a RadSec Proxy with local authentication | Stay | Known MAC addresses and local users as before [15] |
| **On-premises:** IQ Controller | Stay [4] | 802.1X refused; MAC logins get the timeout role, if set [4] |

- **Do not rely on defaults.** Whether the guest I-SID is on depends on how the switch was first
  started [8], and the other outage networks must be configured. Settle both before the rollout.
- **The onboarding service needs a decision.** It takes unknown and rejected devices too. Connect it
  to what a new switch or access point needs, never to the company network; or close it to rejected
  clients, from Fabric Engine 9.4 [8].
- **Phones:** test that they keep their voice VLAN in an outage.
- **Devices that must always work,** such as scanners: give them an SSID with keys stored on the
  access points.

**Another vendor's NAC or devices:**

| Mix | Works | Lost |
|---|---|---|
| Extreme switches, another RADIUS server | 802.1X, MAC authentication, VLAN, change of authorization, I-SID and dynamic ACL by Extreme's attributes [8], a Switch Engine role by name [20] | Roles are not written to the switches by the NAC |
| Extreme access points, another RADIUS server | 802.1X, MAC authentication, user profile by attribute, keys per device beside it | User profiles must be kept by hand |
| Other vendors' devices, Platform ONE Security | VLAN and dynamic ACL by template; through a RadSec Proxy, if they have no RadSec [15] | Extreme's roles |

**With Cisco ISE:** the protection of the path decides. Fabric Engine offers RadSec over TLS or DTLS
[8]; Switch Engine and the access points over TLS only [20], [6]. ISE 3.5 documents DTLS only
([nac.md](../../techniques/nac.md#cross-vendor--variants)). So Fabric Engine can meet it, on IPv4
[8]; test this. For the others use another protection, IPsec for example. No exchange of security
group tags is described.

Settings per system are in [campus-switch.md](campus-switch.md#endpoint-authentication) and
[campus-wlan.md](campus-wlan.md#endpoint-authentication).

### Endpoint identification

- **Three separate views.** Auto-sense recognizes access points, cameras and phones by LLDP [8],
  ExtremeControl by DHCP and MAC vendor [3], Platform ONE by its own client list. None feeds
  another.
- **LLDP is not proof.** Anyone can send it. Use it to choose a network, not to skip the login.
- **A copied MAC address** is found by ExtremeControl only, when the device type changes, or stopped
  by its *MAC Lock* [3]. With the cloud NAC nothing is described: give such devices a segment that
  reaches their own server only.
- **Plan the inventory as a task.** Every wired device without 802.1X must be listed.

Details are in [extreme-nac.md](extreme-nac.md#endpoint-identification).

### Posture

Compliance comes from device management: Intune, Jamf or Google Workspace in the cloud [15], Intune
or Workspace ONE with ExtremeControl [3]. ExtremeControl's own assessment has had no maintenance
since Sep. 30, 2023 [16]; do not offer it, although the guide still explains it. Details are in
[extreme-nac.md](extreme-nac.md#posture).

### Guest and BYOD onboarding

- **Guests on Wi-Fi, cloud:** *Guest Access* of Platform ONE Networking
  ([campus-wlan.md](campus-wlan.md#guest-and-byod-onboarding)). Give them an SSID of their own,
  since the cloud NAC cannot share it [15].
- **Guests on cable:** ExtremeControl, or the login page of Switch Engine
  ([campus-switch.md](campus-switch.md#guest-and-byod-onboarding)). Prefer to offer guests Wi-Fi
  only.
- **Where their traffic goes:** a VRF of their own to the firewall, or a tunnel to a Tunnel
  Concentrator in the DMZ ([Control model](#control-model)).
- **Personal devices:** certificate and Wi-Fi profile by Extreme's agent
  ([extreme-nac.md](extreme-nac.md#guest-and-byod-onboarding)).

### Infrastructure device authentication

| Device | How it is checked |
|---|---|
| Fabric switch, on a fabric link | A shared IS-IS key [8]. Without it, any Fabric Engine switch can join |
| Switch Engine switch, by Fabric Attach | Message authentication with a shared key. Fabric Engine has a preset key: change it [8] |
| Access point under Platform ONE | MAC address, with *AP Aware*; no 802.1X login of the access point was found in the guide [6] |
| **On-premises:** access point under the IQ Controller | 802.1X with a certificate or PEAP [4] |

- **The weakest door is the access point's port.** A device with a copied address gets the access
  point's networks. Offer only the wireless VLANs there, and keep the management network behind a
  firewall.
- **Set both keys on the first day.** Platform ONE has them in the Auto-sense settings of each
  switch [6].
- **Foreign switches and access points:** BPDU protection on user ports
  ([campus-switch.md](campus-switch.md#infrastructure-device-authentication)), rogue detection on
  the air ([campus-wlan.md](campus-wlan.md#wlan-security)).

### Link encryption

| Path | Protection |
|---|---|
| Access switch to distribution or core | MACsec, if **both** ends have it: not on the 4000 series, the 7720, most 7520 models and two small 5320 |
| Switch to PC | Not usable with 802.1X: Fabric Engine excludes MACsec on such ports [8], and Switch Engine describes shared keys only [20] |
| Access point to Tunnel Concentrator | None by default; IPsec as an option [6] |
| Switch and access point to the cloud NAC | RadSec |
| Site to site over IP | *Fabric IPsec Gateway*; see [Transits](#transits) |

**MACsec changes the choice of switches.** A fabric with 7720 switches in the core cannot encrypt
the links to them. Use the 7520-48YE-8CE or the 7830 there, or the 5720. Each switch needs its
perpetual MACsec licence. On the 5320 and 5420 under Fabric Engine, MACsec turns Fabric Extend off
[8]. Models are in [campus-switch.md](campus-switch.md#link-encryption).

### First-hop security

DHCP snooping, ARP inspection and IP source guard exist on both systems, on the access switch; the
7830 is no access switch and lacks them. Points for the design:
- **IPv6 guards on Switch Engine are new,** from 34.1.1 [20]. Fabric Engine has had them longer.
- **They exclude the private VLAN** on Fabric Engine [8]. A segment for IoT devices gets one or the
  other: isolation, or the check of addresses.
- **Not on the switch that relays DHCP** [8]. This fits the main design, where the access switch
  only bridges.
- **The NAC can turn them on** per client's VLAN and port, by RADIUS attribute [8].

Functions and limits are in [campus-switch.md](campus-switch.md#first-hop-security).

### WLAN security

WPA3, keys per device, Enhanced Open and rogue detection are in
[campus-wlan.md](campus-wlan.md#wlan-security). Points for the design:
- **Three SSIDs at least:** WPA3-Enterprise for staff, WPA2 with keys per device for IoT, one for
  guests. The cloud NAC does not work on an SSID with keys per device or with Guest Access [15].
- **Enhanced Open in the cloud works at 6 GHz only** [6]. Guests at 2.4 and 5 GHz stay unencrypted,
  unless its transition mode proves to work; see [campus-wlan.md](campus-wlan.md#open-items).
- **Rogue detection needs the right access points.** The fourth radio of the AP4020, AP4060, AP5020,
  AP5022 and AP5060 does it without cost to clients [6].

### Threat containment

| Detected by | Acts through | Action |
|---|---|---|
| Device management | The NAC | Another policy, at the next login or at once |
| An administrator | Block list of the NAC | No access |
| DHCP snooping, ARP validation | Switch Engine | Blocks the address or the port, for a time or for good [20] |
| Repeated wrong keys | Platform ONE Networking | Locks the client out for 30 minutes [6] |
| Rogue detection | Access points, by hand or by themselves | Disconnects its clients [6] |
| Any firewall | The NAC | Nothing described |

- **No product in this solution looks for attacks in the traffic.** Place a firewall where the VRFs
  meet.
- **From a firewall to the port** there is no ready path. With ExtremeControl, a project on its
  interface can put an address into the blocked list; in the cloud, blocking is by hand.

Details are in [extreme-nac.md](extreme-nac.md#threat-containment),
[campus-switch.md](campus-switch.md#threat-containment) and
[campus-wlan.md](campus-wlan.md#threat-containment).

## WAN

### Transits

| Way to join sites | Carries VRF | Carries group | Needs |
|---|---|---|---|
| One fabric over fibre or wavelengths | Yes, and stretched VLANs | No tag exists | 1,950 bytes MTU; MACsec possible |
| Several areas (*Multi-area SPB*) | Yes, each service only where permitted [8] | No tag exists | A pair of boundary nodes between two areas |
| *Fabric Extend* over an IP WAN | Yes, and stretched VLANs | No tag exists | 1,594 bytes MTU [8]; any fabric switch except the 7830 and DvR leaves |
| Fabric Extend over a carrier's Layer 2 lines | Yes, and stretched VLANs | No tag exists | 1,544 bytes MTU [8]; point to point |
| Fabric Extend through Extreme's SD-WAN appliance | Yes, and stretched VLANs | No tag exists | Internet is enough; the appliance encrypts and fragments [8] |
| Separate networks | One session per VRF, as in [Data center handoff](#data-center-handoff) | No | A WAN that keeps VRFs apart |

- **Areas are the answer to size and to fault isolation.** Nothing crosses a boundary until it is
  configured [19]. Connect many areas through one transit area rather than in a chain [19].
- **A boundary pair must have links between its two switches,** best direct ones that carry both
  areas [8]. Fabric links to the remote area are configured by hand, without Auto-sense [8].
- **Encryption over IP.** MACsec does not work over Fabric Extend on IP [8]. The *Fabric IPsec
  Gateway*, a virtual machine on the switch, does it on the 5720-24MXW, 5720-48MXW, 7520 and 7720,
  with Premier [8]. It also fragments packets where the WAN has a small MTU.
- **Failover is slow by default:** a lost tunnel is noticed after up to 27 seconds; shorten the
  IS-IS timers [8].
- **No vIST pair across Fabric Extend** [8]. Keep both switches of a cluster on one site.
- **SD-WAN subscriptions changed.** ExtremeCloud SD-WAN could be ordered until Oct. 31, 2026; SD-WAN
  subscriptions for Platform ONE replace it [23]. SD-WAN itself is outside this file.

## Application experience

Extreme gives priority by marks and classes. **Its defaults lose the marks,** in the switches above
all. Settle these first:

| Where | Default | Change to |
|---|---|---|
| Fabric Engine, Auto-sense ports | The DSCP of a connected device is overridden [8]; only phones get a voice class, once a voice service is set [8] | A decision: trust all such ports, or set the ports of access points by hand |
| Switch Engine, all ports | One queue for everything except 802.1p 7 [20] | More queues and *DiffServ examination*, on every port |
| Access points | The guide does not print the table from DSCP to class | A classifier map and a marker map of your own |

### Application recognition

| Where | Recognizes by | Used for |
|---|---|---|
| Access point, Platform ONE | Content of the traffic [6] | Reports; firewall; **class and mark** [6] |
| Access point, IQ Controller | Content of the traffic [4] | Access, rate and class [4] |
| Switch Engine | Names in DNS answers, IPv4 only [20] | Rules in a role |
| Fabric Engine | — | Rules by address and port only |

- **Wireless traffic can be marked where it enters,** by application. This needs no help from the
  PC.
- **Wired traffic cannot,** in the cloud design. Set the marks on the PC, by group policy or device
  management.
- **Who uses what on the wired side** is not shown in the cloud. **On-premises:** ExtremeAnalytics
  shows it; see [site-engine.md](site-engine.md#application-recognition).

### Classification and marking

- **Class model.** Four classes are enough to start:

  | Class | DSCP | Fabric Engine queue [8] | Switch Engine queue, to be set | Access point class, to be set |
  |---|---|---|---|---|
  | Voice | 46 | 6, strict | QP6 | 6, Voice |
  | Video meetings | 34 | 5 | QP5 | 5, Video |
  | Business applications | 26 | 4 | QP4 | 4, Controlled |
  | Everything else | 0 | 1 | QP1 | 2, Best Effort 1 |

  The service classes behind the values are in
  [qos.md](../../techniques/qos.md#service-classes-and-dscp).
- **Trust boundary.** Trust managed PCs, phones and access points; never guests or unknown devices.
- **The trap: an access point on an Auto-sense port.** The access point marks correctly and the
  switch then overrides it. The setting is one for all Auto-sense ports of a switch [8]. Choose:

  | Choice | Good | Bad |
  |---|---|---|
  | Turn the override off (global setting `auto-sense access-diffserv`) | Simple; marks of access points and managed PCs count | Any device can claim voice priority |
  | Leave it on, set the ports of access points by hand | PCs stay untrusted | These ports lose Auto-sense |
  | Leave it on, let the NAC send a class with the dynamic ACL [8] | Trust follows the login | IPv4 only; uses filter entries; Platform ONE Security (26.11.10) describes no field for it |

  **Recommended:** the first, where the 802.1X login keeps unknown devices out; the second
  elsewhere.
- **Phones on Auto-sense ports** need one setting, the voice service (`auto-sense voice`). The
  switch then announces VLAN and DSCP 46 to the phone and puts the voice service into queue 6 [8].
- **Across the fabric.** The outer frame carries the class in its 802.1p bits, set from the queue
  level of the first switch; see [campus-switch.md](campus-switch.md#classification-and-marking).
- **Across a WAN,** check that Fabric Extend carries the marks to the carrier's classes.

### Queuing and scheduling

- **Fabric Engine:** eight queues, ready to use. Voice is strict but held to 50 percent of the port
  [8].
- **Switch Engine:** two queues until more are made
  ([campus-switch.md](campus-switch.md#queuing-and-scheduling)).
- **Access points:** eight classes in the four Wi-Fi queues, with the air shared by time and not by
  bytes, so that slow clients do not hold up fast ones
  ([campus-wlan.md](campus-wlan.md#queuing-and-scheduling)).
- **Air first.** Channel plan, 5 and 6 GHz and few SSIDs help calls more than any mark.

### Application policy

One intent is entered three times: marks at the PC, maps in the network policy of the access points,
commands on the switches ([extreme-platform-one.md](extreme-platform-one.md#application-policy)).
Compare them by hand. **On-premises:** Site Engine writes classes to Switch Engine, the IQ
Controller to the access points; Fabric Engine stays a third place.

**Priority users (VIPs).** None of the guides read describes a function for them:

| Need | How | Limit |
|---|---|---|
| Recognize them | A directory group; the NAC returns a user profile | The group must be kept up to date |
| Priority in the air | A user profile of their own with a higher weight, on the same SSID [6] | Share of the air, not a guarantee |
| A minimum rate | *Client SLA* in that profile: gives more air time when the rate falls below the target [6] | Takes the time from others |
| Reserved air | *Call Admission Control*: half of the air time for voice calls, 20 percent of that for roaming ones [6] | For calls of anyone, not for persons |
| Priority on the LAN | Fabric Engine: a class in the dynamic ACL [8] | Not described in Platform ONE Security |
| See them | *Users*, then *Client 360* | No score for a group |
| Alarm | Log entry of the Client SLA; stricter alert rules for the site | No alarm for a person described |

- **No extra SSID is needed:** the profile follows the login.
- **Prefer good radio to privileges:** a close access point with 6 GHz in the rooms concerned.

## O&M

### Management platform

| | Cloud | On-premises |
|---|---|---|
| Switches | Platform ONE | Site Engine |
| Access points | Platform ONE | IQ Controller |
| NAC | Platform ONE Security, same login | ExtremeControl, inside Site Engine |
| Size and redundancy | Extreme's task | A pair of IQ Controllers; for Site Engine see [site-engine.md](site-engine.md#high-availability) |
| Kept data | Alerts 30 days, analytics 90 days [6] | By your disk |

**The command line stays part of a fabric design.** Layer 3 VSNs, vIST and QoS are not in the
settings of Platform ONE. Keep them in *Supplemental CLI* objects, and list them in the handover
document: nobody sees them in the portal's forms.

### Zero-touch onboarding

| | Fabric Engine switch | Switch Engine switch | Access point |
|---|---|---|---|
| Finds the cloud by | DHCP and DNS | DHCP, also on tagged VLANs, and DNS | DHCP option 43, DNS, subnet, redirect server |
| Accepted because | Serial number in the portal | Serial number in the portal | Serial number in the portal |
| Joins the network by | Auto-sense and Zero Touch Fabric | Its uplink VLAN; Fabric Attach | Auto-sense port |
| By hand | The first two switches; Premier services; QoS | Stacks, QoS | — |

**Order of work:** internet path, the first two fabric switches with the IS-IS key, the onboarding
service with DHCP and DNS, then closets, then access points.

- **A key on the fabric links stops zero touch.** A new switch without it is treated as a host. It
  still reaches the manager through the onboarding service and gets its key there [19]. Test this
  once before the rollout.

The steps are in [extreme-platform-one.md](extreme-platform-one.md#zero-touch-onboarding) and
[site-engine.md](site-engine.md#zero-touch-onboarding).

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | Alerts; the assistant's Nudge |
| Why can this client not connect? | Client 360, step by step; then the client page and policy evaluation of the NAC |
| Is the Wi-Fi of this floor good enough? | Heat map, client quality score, channel use |
| Is it the application or the network? | Web response test from a wireless client's access point. **On-premises:** response times in ExtremeAnalytics |
| Is the fabric healthy? | Fabric and service layers of the topology |
| Which switch drops the traffic? | Queue congestion per port |
| What is in the packets? | Capture on access points; a mirror on switches, also across the fabric |

- **Two gaps.** Applications of wired users are not shown in the cloud, and nothing tests the
  network permanently from a user's seat.
- **Add your own probe** where a tender asks for measured service quality.

See [extreme-platform-one.md](extreme-platform-one.md#monitoring-and-troubleshooting).

### AI assistant

| Question for the design | Answer |
|---|---|
| What does it do? | Agent ONE Coworker answers questions, analyses critical alerts, opens support cases [24] |
| Does it change the network? | **Only after approval, and only the wireless part** [24] |
| Does it know the NAC? | No [24] |
| Cloud or on premises? | Cloud only |
| What does it cost? | Part of the Platform ONE subscription [12] |
| May it be used with strict data rules? | Data is made anonymous, training is for the customer's own solution [25]; the models are not named |

Treat its figures as a hint: Extreme lists cases where they differ from the portal. Details are in
[extreme-platform-one.md](extreme-platform-one.md#ai-assistant).

## Sizing

### Site models

Extreme publishes no reference sites with numbers of users, access points and switches in the
documents read. Its design guide describes the fabric by structure and by the number of switches
[19]. The table is this file's advice, built from the limits below:

| Site | Design | Gateways | Wireless | Watch |
|---|---|---|---|---|
| One building, few closets | No fabric: Switch Engine, stacks and a core pair | Core pair | Local bridging | One subscription per stack member |
| One building, segmentation needed | One fabric area; closets linked to a core pair | Core pair, Premier there | Local bridging | 4220 only as a Layer 2 access switch |
| Campus of several buildings | One area; a distribution pair per building where fibres are short | Distribution pairs, Anycast IP Gateway | Local bridging; Tunnel Concentrator for guests | Every closet switch is a node |
| Large campus, or more than 500 switches | One area per large building, joined by a transit area [19] | Distribution pairs | As above | Boundary pairs on the 7520 or 7720 |
| Many small sites | Fabric Extend, or separate networks with one policy | Local | Local bridging | One VLAN plan; internet at each site |

- **Decide by the number of switches,** not of users. A closet of five switches is five nodes in the
  fabric, and one device as a stack.
- **Moving to areas later is work.** Give each large building its own area from the start if the
  campus may pass 500 switches.

### Fabric scale

**Extreme's figures are tested maximums, not guarantees;** it advises to leave headroom [22]. The
limits per switch are in [campus-switch.md](campus-switch.md#fabric-scale). For the fabric as a
whole (Fabric Engine 9.4):

| Limit | Value |
|---|---|
| Switches in one area | 500 recommended when there are several areas [19]; fewer with some access models, see below |
| Switches seen by a boundary node, both areas together | 650 on the 5520 and 5720, 1,000 on the 7520 and 7720 [22] |
| Boundary nodes between two areas | 2; up to 4 on the 7520 and 7720 without vIST [22] |
| Services passed between areas | 2,000 on the 5520 and 5720, 9,600 on the 7520 and 7720 [22] |
| DvR domain | 8 controllers and 250 leaves; 16 domains in a fabric [22] |
| Whole fabric with areas | "Tens of thousands" of switches, by Extreme's statement [8] |

- **The access model sets the size of an area.** Every switch counts as a node. The 4220 and the
  5320-24T-4X-XT support 128 nodes, the 5320-16P-2MXT-2X 300, and other access switches up to 500
  [22]. Keep an area within the limit of its smallest switch.
- **In ports** (this file's arithmetic): 500 switches of 48 ports are 24,000 ports in one area. 128
  switches of type 4220 are about 3,000, since its Fabric Engine models have 24 ports at most
  ([list](campus-switch.md#generations)).
- **500 nodes on the 5320 and 5420 need the node scaling option.** It lowers the clients per switch
  from 700 or 800 to 400 [22].

### Design limits

| Limit | Value | Applies to |
|---|---|---|
| Switches in one area | 500 recommended [19]; 128 with a 4220 or 5320-24T-4X-XT in it [22] | Extreme Fabric |
| Active VRFs | 1 on the 4220 [9] | Use it as a Layer 2 access switch |
| Filter entries | 1,024 on the 4220 and most 16- and 24-port 5320, shared with QoS [22] | Clients × rules per client |
| RADIUS answer | 4,096 bytes [8] | Length of a dynamic ACL |
| Dynamic ACLs | IPv4 only [8] | IPv6 clients |
| Anycast IP Gateway | IPv4 only [8] | IPv6 subnets need VRRP |
| VLANs on a Fabric Attach uplink | 94 [20] | Switch Engine closets |
| Path MTU | 1,950 bytes in the fabric; 1,594 for Fabric Extend over IP [8] | Transmission between buildings |
| Voice traffic | 50 percent of a port [8] | Fabric Engine |
| Clients per radio | 100 by default, up to 255 [6] | Halls and auditoriums |
| Premier by subscription | 30 days without the cloud, on Switch Engine [7] | Sites with a weak internet line |
| Devices per Site Engine | 8,000 connected, 10,000 in an air gap [16] | On-premises |

- **Rows on size are tested values,** not guarantees.
- **Scale per switch, access point and controller** is in
  [campus-switch.md](campus-switch.md#fabric-scale) and
  [campus-wlan.md](campus-wlan.md#access-controllers).

## Open items

- **Platform ONE on ExtremeCloud Edge.** The deployment guide (5.12.01) installs ExtremeCloud IQ and
  prepares a login redirection for Platform ONE [2]; a product page names Platform ONE on
  ExtremeCloud Edge [26]. Which functions run there, the assistant and the cloud NAC above all, is
  not stated.
- **Subscription Premier in an air gap.** Site Engine accepts Platform ONE subscriptions without
  internet access from 25.05.10 [16], and it can turn on Premier on Fabric Engine switches [8]. No
  document read says that the two work together. Plan perpetual licences there.
- **Older access switches in a large area.** The release notes give the number of nodes each switch
  supports [22]. They do not say what a switch does in an area that exceeds it.
- **Client VLANs of cloud-managed access points in the fabric.** The Platform ONE guide (25.14.0)
  offers a Fabric Attach profile with VLAN and I-SID pairs, and says that the access points do not
  set such pairs on the switch [6]. Test with one access point: connect it to an Auto-sense port,
  assign the profile, and look for the pairs with `show i-sid` on the switch.
- **Wireless logins without the cloud NAC.** The guides read do not say whether an access point
  under Platform ONE keeps its clients when their session time ends and the cloud NAC does not
  answer (25.14.0, 26.11.10) [6], [15]. Test it: block the way to the internet, wait longer than the
  session time, and roam.
- **Access point login by 802.1X in the cloud.** No setting was found in the Platform ONE guide
  (25.14.0) [6]. Until Extreme confirms one, plan MAC authentication with *AP Aware*.
- **Marks of an access point on an Auto-sense port.** The guide (Fabric Engine 9.4) describes the
  DSCP override for all ports in Auto-sense mode, and does not say whether a detected access point
  is an exception [8]. Test it: send DSCP 46 from a wireless client, and read `show qos cosq-stats
  interface` on the uplink.

## References

[1] "Extreme Platform ONE Networking and ExtremeCloud IQ v25.14.0 Licensing Guide: Subscription and
    License Types, Management, and Troubleshooting," Extreme Networks, PDF modified Sep. 25, 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_and_ExtremeCloud_IQ_25_14_0_Subscription_Licensing_Guide.pdf
    (accessed 2026-12-24). Verification: Table 5 (features per subscription); "Unlocking Full
    Features"; "Premier Switch Features"; "MACsec Switch Features"; Table 6 (tiers); "ExtremeCloud
    IQ Pilot Twin Subscription"; Table 7; "Additional Requirements"; "ExtremeCloud IQ Controller";
    "ExtremeCloud IQ Site Engine"; "Subscription Expiration"; "Subscription Part Numbers"; "Trial
    Subscriptions"; "Entitlement Violations".

[2] "ExtremeCloud Edge v5.12.01 Managed Orchestration Deployment Guide," Rev AC, Extreme Networks,
    Oct. 31, 2025. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20Edge%20v5.12.01%20Managed%20Orchestration%20Deployment%20Guide/downloads/ExtremeCloud_Edge_5_12_01_Managed_Orchestration_Deployment_Guide.pdf
    (accessed 2026-12-24). Verification: "Introduction"; "Deployment Responsibilities";
    "ExtremeCloud Edge Planning"; "Service Set 5: Login Redirection"; "Firewall Access for Critical
    Settings"; "Availability Zones"; "Supported Hardware for Managed Orchestration"; Appendix A.

[3] "ExtremeCloud IQ Site Engine v26.11.10 User Guide," 9041348-00 Rev AA, Extreme Networks, PDF
    modified Nov. 16, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/netsight/XIQ-SE/26.11.10/ExtremeCloud_IQ_Site_Engine_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "ExtremeCloud IQ Site Engine Licensing" (tiers, connected
    and air gap mode, violations, ExtremeControl); "ExtremeCloud IQ Site Engine Ports";
    "ExtremeCloud IQ Site Engine Scalability"; "Restore" notes of the database backup; "LDAP
    Authentication"; "Advanced AAA Configuration" (EAP-TEAP); "How to Use Device Type Profiling";
    "MAC Locking"; "Registration"; "How to Integrate and Configure Microsoft MDM Intune/Defender";
    "Workspace ONE UEM Compliance Module Configuration".

[4] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Product Subscription License"; "Air Gap Licensing File";
    "Pilot-only Licensing"; "Grace Periods"; "Availability"; "Session Availability"; "Cloud
    Visibility"; "Multi-Link Operation"; "Configure RF Management"; "Advanced Configuration Profile
    Settings" (Secure Tunnel); "Settings for WPA3–Enterprise (802.1X/EAP)"; "Fabric Attach
    Topology"; "Session Persistence"; "WLAN Service Settings" (MBA Timeout Role); "AP Certificates";
    "Application (Layer 7) Rules".

[5] "ExtremeCloud IQ Controller v10.21.01.0022 Release Notes," 9041316-00 Rev. AA, Extreme Networks,
    Dec. 8, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud_IQ_Controller_10_21_01_0022_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "Introduction" (capacity per model); "Enhancements in
    10.21.01.0022"; "Supported Controller Applications and Appliances, Access Points, and Switches";
    "Network Management Software Support".

[6] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Unified Login Page"; "Extreme Agent ONE Coworker"; "CAPWAP
    Connection"; "Onboarding to Extreme Platform ONE Networking"; "Adding Controllers and Appliances
    for Locally Managed Devices"; "Universal Compute Platform Support"; "Extreme Tunnel Concentrator
    Support"; "Configure Fabric Settings"; "Configuration | Third-Party Management"; "VIQ
    Management"; "Integrations"; "Fabric Attach"; "6 GHz Radio Power AFC"; "Anchor and Non-Anchor
    APs"; "Configure User Profile Security"; "Customize Voice Enterprise Options"; "Settings for
    Multi-Link Operation"; "Configure Tunnel Policies"; "Diagnostics CLI Commands" (DNXP);
    "Configure Radio Profiles"; "IoT Profiles"; "Electronic Shelf Labels"; "Configure Location
    Servers"; "Wireless Client Tracking | Supported Devices"; "Configure MAC Authentication"; "SSID
    Usage in Standard Wireless Networks"; "Auto Sense Settings"; "External RADIUS Server Settings";
    "Unlock Users"; "WIPS Policy Settings"; "Fourth Radio Dedicated Sensor Support"; "Configure
    Classifier Maps"; "Configure Device Data Collection and Monitoring Options"; "Configure User
    Profile QoS"; "Configure User Profile Client SLA"; "System Settings Management Options" (Call
    Admission Control); "Alert Details"; "Filters for On-Demand Analytics and Reports"; "Configure a
    Radio Profile" (clients per radio).

[7] "Switch Engine v34.1.1 Licensing Guide: Comprehensive Licensing Features and Installation,"
    9041282-00 Rev AA, Extreme Networks, PDF modified Oct. 29, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20Licensing%20Guide/downloads/Switch_Engine_34_1_1_Licensing_Guide.pdf
    (accessed 2026-12-24). Verification: "Extreme Platform ONE Licensing"; "Choosing the Right
    License"; Table 5; Tables 9 and 10; "License Validation and Grace Period"; "When Switch Reboots
    After Expiry (Grace Period)"; "Recommended Monitoring Actions"; "License Feature Reference".

[8] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00
    Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf
    (accessed 2026-12-24). Verification: chapter "Licensing": Tables 178 to 181 (perpetual, Premier
    features, MACsec, subscription support); "Pilot or Extreme Platform ONE License"; "Factory
    Default Premier Trial License"; chapters "Zero Touch Capabilities", "Anycast IP Gateway",
    "Distributed Virtual Routing" (DvR restrictions), "Extensible Authentication Protocol over LAN"
    (RADIUS Dynamic User-Based Policies), "Fabric Basics and Layer 2 Services" (SPBM restrictions,
    E-Tree, Fabric Extend and its considerations, Multi-area SPB, campus architecture), "Fabric
    Layer 3 Services" (IS-IS accept policies), "SD-WAN", "Segmented VRF", "VXLAN Gateway"; "Fabric
    IPsec Gateway Fundamentals"; "Extreme-Dynamic-ACL"; "Auto-sense Guest I-SID Control"; "Fail Open
    I-SID with Continuity Mode"; "RADSec"; "IS-IS Authentication"; "FA Authentication"; "Layer 2
    Security"; chapter "MACsec"; "Extreme-Dynamic-Config"; chapter "Quality of Service" (Tables 230,
    234 and 235); "Configure Auto-sense Access Ports"; "Auto-sense Voice"; "List Parameter".

[9] "Fabric Engine and VOSS Version 9.4 Feature Matrix: Configuration and Compatibility," 9039512-00
    Rev AA, Extreme Networks, Apr. 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20and%20VOSS%20v9.4%20Feature%20Matrix/Switch_Operating_Systems/VOSS_and_Fabric_Engine/fabricengine_voss_feature_support_matrix/topics/vspcommonfeaturetableconrefsource_dtof_fabricenginevoss.shtml
    (accessed 2026-12-24). Verification: rows "Fabric BEB mode" and the VRF notes for the 4220 and
    5320; tables on DvR, BFD, Segmented VRF and VXLAN Gateway; no EVPN table.

[10] "End-of-Sale Announcement: ExtremeControl NAC Subscriptions and ExtremeCloud UZTNA
    Subscriptions," Extreme Networks, Oct. 7, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/61223d44a2b74ea099066558174a2498?v=f2026b19
    (accessed 2026-12-24). Verification: first page (one entitlement for on-premises, cloud and
    hybrid; cloud PKI in both tiers); "Affected Subscription Part Numbers"; "Replacement
    Subscription Part Numbers".

[11] "Extreme Platform ONE Service Description," Extreme Networks, July 3, 2025. [Online].
    Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/PlatformOneServiceDescription
    (accessed 2026-12-24). Verification: the feature set of every subscription; "Appendix: Device to
    Tier Mapping".

[12] "Extreme Delivers Industry's First Proactive, Context-Aware AI Agent for Networking," press
    release, Extreme Networks, Sep. 9, 2026. [Online]. Available:
    https://investor.extremenetworks.com/news/news-details/2026/Extreme-Delivers-Industrys-First-Proactive-Context-Aware-AI-Agent-for-Networking/default.aspx
    (accessed 2026-12-24). Verification: first paragraph (part of the subscription); "Talk to RRM".

[13] "ExtremeCloud IQ UI Transition: What You Need to Know," The Hub (community announcement by an
    Extreme employee), Extreme Networks, updated July 2026. [Online]. Available:
    https://community.extremenetworks.com/t5/extremecloud-iq-xiq/extremecloud-iq-ui-transition-what-you-need-to-know/ba-p/121452
    (accessed 2026-12-24). Verification: the retirement quarter; the list of retired features;
    attached "CustomerFAQ_July Update.pdf" (End of Service Life access points, SR and Dell switches,
    Essentials products, ExtremeCloud IQ Connect).

[14] "Extreme Platform ONE Networking v25.14.0-331 Release Notes," Extreme Networks, Sep. 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_331_Release_Notes.pdf
    (accessed 2026-12-24). Verification: supported images per operating system; feature XCP-27334
    (Fabric Engine 9.3.4 on the 7830 and others); "Device Support Information" (minimum versions,
    homogeneous stacks, Tables 4 to 6, Site Engine features).

[15] "Extreme Platform ONE Security v26.11.10 User Guide: Identity-Based Secure Access Configuration
    and Integration," 9041338-00 Rev AD, Extreme Networks, PDF modified Dec. 15, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme%20Platform%20ONE%20Security%20v26.11.10%20User%20Guide/downloads/Extreme_Platform_ONE_Security_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Subscription Tiers"; "License Consumption and Access
    Counting"; "License Overage and Enforcement"; "ExtremeControl" (tab); "Extreme Agent ONE
    Coworker"; "Deploy RadSec Proxies"; "Wired Guidelines" (managed and locally managed mode);
    "Onboarding | Wireless Guidelines"; "Create Network Policies" (Fabric Service Identifier);
    "Hybrid Policy Settings" (AP Aware, tagged VLANs); "Create Network Policies"; "Local User
    Authentication"; "Deploy RadSec Proxies"; "ExtremeControl Policies"; "Mobile Device Management";
    "Manage RADIUS Templates".

[16] "ExtremeCloud IQ Site Engine v26.11.11 Release Notes: Features, Enhancements, and Issues,"
    9041347-01 Rev AA, Extreme Networks, PDF modified Dec. 11, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/release_notes/NetSight/XIQSE/ExtremeCloud_IQ_Site_Engine_26_11_11_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "Licensing Changes"; "End of Software Maintenance";
    "Important Upgrade Information"; "Server and Client System Requirements"; "Virtual Engine
    Requirements"; end of maintenance of Posture Assessment (Sep. 30, 2023).

[17] "Extreme Tunnel Concentrator," data sheet, Extreme Networks, Sep. 18, 2025. [Online].
    Available: https://www.extremenetworks.com/products/tunnel-concentrator (accessed 2026-12-24).
    Verification: data sheet "Deployment/Scaling", "Performance" and "Ordering Information".

[18] "Universal Compute Platform," data sheet, Extreme Networks, PDF dated Aug. 15, 2025. [Online].
    Available:
    https://www.extremenetworks.com/products/universal-compute-platform/universal-appliances/universal-compute-platform
    (data sheet:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/0cfd6c9456c6474595a9059ecefff618?v=525acdf9)
    (accessed 2026-12-24). Verification: platform list (self and managed orchestration).

[19] "Fabric Edge Design and ERS Migration Guide," 9037907-00 Rev AA, Extreme Networks, Oct. 2023.
    [Online]. Available:
    https://documentation.extremenetworks.com/ERSMigration/Fabric_Edge_Design_and_ERS_Migration_Guide.pdf
    (accessed 2026-12-24). Verification: "Fabric Edge Concept"; "Default Gateway and Routing at
    MDF"; "Zero Touch Fabric"; "Scaling VSP Edge Fabric with Multi-Area".

[20] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB,
    Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf
    (accessed 2026-12-24). Verification: "BGP Auto-peering Feature Limitations"; "EVPN Limitations";
    "Policy and VXLAN"; "Fabric Attach Overview" and its limitations; chapter "ONEPolicy"; "Fallback
    VLANs in Policy"; chapter "RADIUS over TLS"; "IP Security"; "IPv6 First-Hop Security"; "MACsec
    (Media Access Control Security)"; chapter "Quality of Service" (Tables 127 and 131); "Layer 7
    Policy/Application Signature".

[21] "Rethinking Campus Networks: Moving Beyond Aggregation with a Fabric-First Approach," blog,
    Extreme Networks, Aug. 12, 2026. [Online]. Available:
    https://www.extremenetworks.com/resources/blogs/rethinking-campus-networks-moving-beyond-aggregation-with-a-fabric-first-approach
    (accessed 2026-12-24). Verification: "A Shift Toward Fabric-First Architecture".

[22] "Fabric Engine 9.4 Release Notes: New Features, Improvements, and Known Issues," 9039510-00 Rev
    AC, Extreme Networks, June 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20Release%20Notes/downloads/Fabric_Engine_9_4_Release_Notes.pdf
    (accessed 2026-12-24). Verification: chapter "Scaling": Table 33 (DvR), Table 41 (fabric
    maximums), Table 42 (node scale), Table 44 (multi-area), "Segmented VRF Impact on Scaling".

[23] "End-of-Sale Notification for ExtremeCloud SDWAN subscriptions and associated appliances,"
    Extreme Networks, May 12, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/e17b6c7d5d6d4a5db5f4f8c029e0bc2d?v=98601bea
    (accessed 2026-12-24). Verification: "Summary"; "Affected Products and Key Milestones".

[24] "Extreme Agent ONE Coworker v10.2.0 User Guide: AI Agent Usage Instructions," Extreme Networks,
    PDF modified Dec. 9, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Agent_ONE_Coworker_10_2_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Extreme Agent ONE Coworker Skills"; "Troubleshooting";
    "Archived Canvas"; "Restrictions and Controls"; "Requirements".

[25] "Extreme Platform ONE Cloud Architecture & Security," Extreme Networks, PDF dated Oct. 3, 2025.
    [Online]. Available:
    https://www.content.shi.com/cms-content/accelerator/media/pdfs/extreme-networks/extreme-networks-121025-extreme-platform-one-cloud-security-and-architecture.pdf
    (accessed 2026-12-24). Verification: "Data Centers"; "Data Protection Overview"; "Data Flow in
    the AI Core"; "Disaster Recovery (DR)"; "Availability and System Monitoring"; "Backup and
    Storage Strategy"; read as the copy of the reseller SHI.

[26] "ExtremeControl for ExtremeCloud IQ Site Engine," product page, Extreme Networks, undated.
    [Online]. Available:
    https://www.extremenetworks.com/product/extremecontrol-for-extremecloud-iq-site-engine/
    (accessed 2026-12-24). Verification: "Transition to Cloud-Based Management" (Extreme-hosted
    public or private clouds, or ExtremeCloud Edge); "Detailed Analytics".

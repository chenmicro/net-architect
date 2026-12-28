# Cisco Meraki Campus Solution

**Scope: Cisco's cloud-managed campus: cloud-managed Catalyst, C9000 Smart and MS switches, Cisco
access points and the Campus Gateway, all run from the Meraki dashboard, with Access Manager or ISE
as the NAC**, checked Dec. 24, 2026. It follows the solution layout in
[network-design.md](../../scenarios/network-design.md#solution-file).
Each product has its own file, listed in [Components](#components).

Cisco's other campus solution, SD-Access with Catalyst Center, is in
[catalyst-campus-solution.md](catalyst-campus-solution.md); the
[Cisco hub](cisco.md#campus-catalyst-or-meraki) compares the two.

Named only for their role in the campus: MX appliances, as a wireless concentrator or as the router
outside the fabric. Their own functions and the WAN are in
[meraki-sd-wan-solution.md](meraki-sd-wan-solution.md). Left out: MV and MT products, Meraki Go, industrial switches and the functions for managed service providers.

## Business model

**One dashboard licence per switch and access point carries the solution,** in two tiers, Essentials
and Advantage. NAC is bought on top. The dashboard itself and the Campus Gateway need no licence of
their own [1], [2].

**First choice: may Cisco's cloud manage the devices?**

| Answer | Use | What it means |
|---|---|---|
| Yes | This solution | — |
| No | [catalyst-campus-solution.md](catalyst-campus-solution.md) | The dashboard has no on-premises form. Wi-Fi 7 access points and the C9350 can change sides under the same licence; MS and MR products cannot [3] |

Then check what the site needs when its Internet link is down. Traffic keeps flowing, but access
points restart after 8 hours without the dashboard
([High availability](meraki-dashboard.md#high-availability)).

**Second choice: a fabric or not.** The dashboard builds one kind of fabric, BGP EVPN with VXLAN,
called *Cloud Fabric*. It can start at two levels [4]:

| Design | Where the fabric ends | Fits | Tier of the switches |
|---|---|---|---|
| No fabric | — | VLANs, or routed access with OSPF or BGP | Essentials; Advantage for Adaptive Policy and NetFlow [5] |
| Fabric at distribution | Distribution | Sites that keep their Layer 2 access switches | Advantage on the fabric switches [4]; see below for the access switches |
| Fabric to the access (*routed access*) | Access | New networks; segmentation at the user's port | Advantage |

- **Access switches below a fabric.** The tier is set for all switches of a dashboard network
  together ([Licensing](meraki-dashboard.md#licensing)). In the fabric's network they need Advantage
  too.
- **Plan the fabric on Catalyst or C9350 switches.** Leaf, spine and border roles run on the
  Catalyst 9300, 9300L, 9300X and 9500 high performance, and on the older MS390, from IOS XE
  17.18.5; on the C9350 from 26.2.1. The MS130 and MS150 can only be Layer 2 access switches outside
  it [4].
- **Size limit.** On IOS XE 17.18.5 one fabric is published for up to 1,000 access points and 32
  leaf switches, with 10,000 clients per distribution block [4]. In routed access every access
  switch or stack is a leaf, so 32 closets are the end. Above that, build several fabrics or choose
  SD-Access ([Fabric scale](#fabric-scale)).
- **Segmentation by group does not need the fabric.** *Adaptive Policy* puts rules between groups
  with or without it [6]. Every switch on the path must carry the tag, which rules out the 1G models
  of the MS130 ([Feature gates](meraki-campus-switch.md#access)).

**Third choice: where wireless traffic enters the network.**

| | Bridged at the access point | Campus Gateway |
|---|---|---|
| How it works | The access point puts clients into VLANs of its switch port | The access point tunnels to an appliance in the core |
| Fits | Up to about 300 access points [7] | Above that; roaming across Layer 3 borders without stretching VLANs [7] |
| With the cloud fabric | Yes: the fabric itself carries the client subnets between leaf switches [4] | **Not in the fabric's support list,** which names only bridged ("distributed") forwarding [4] |
| Extra cost | None | The appliance; no licence [2] |

So a campus takes the fabric *or* a Campus Gateway to solve large-scale roaming, not both. Cisco
advises against an MX appliance as concentrator for a large campus [7].

**Fourth choice: the NAC.** Access Manager if the policy is simple and every device is managed by
the dashboard; ISE otherwise. Access Manager allows 50 rules, does no posture check, cannot change a
client's access while it is connected, and does not serve devices outside the dashboard
([Deployment](#deployment)). The fabric works with both, with ISE from release 3.2 [4].

**Two security demands can rule this solution out,** or at least cloud configuration and with it the
fabric: MACsec between switches ([Link encryption](#link-encryption)), and protection against
foreign IPv6 routers at Catalyst access ports ([First-hop security](#first-hop-security)).

**Services and how they are bought:**

| Service | Included in | Otherwise |
|---|---|---|
| Access Manager | — | Per active endpoint; see [access-manager.md](access-manager.md#licensing) |
| Cisco ISE | — | Sold on its own; see [ise.md](ise.md#licensing) |
| Cisco Spaces | Essentials or Advantage, with the same tier of the access points [8] | Sold on its own; see [spaces.md](spaces.md#licensing) |
| Device management (Systems Manager) | — | **Off sale since Jun. 3, 2026;** support ends Jun. 3, 2029 [9]. Cisco names Ivanti Neurons for MDM as the alternative [10] |

Licensing models, order numbers and expiry are in
[meraki-dashboard.md](meraki-dashboard.md#licensing).

## Components

| Component | Role in the solution | Current release or models | File |
|---|---|---|---|
| Meraki dashboard | Management of all devices, fabric workflow, monitoring | Cloud service, continuous | [meraki-dashboard.md](meraki-dashboard.md) |
| Access Manager | NAC as a cloud service: 802.1X, MAC authentication, keys per device | Cloud service; generally available since Nov. 10, 2025 [11] | [access-manager.md](access-manager.md) |
| Cisco ISE, instead of Access Manager | NAC on the customer's own servers | 3.2 or later for the fabric [4] | [ise.md](ise.md) |
| Catalyst and C9000 Smart switches in cloud configuration | Access, distribution and core; all fabric roles | IOS XE 17.18.5 or 26.2.1 for the fabric [4] | [meraki-campus-switch.md](meraki-campus-switch.md) |
| MS switches | Layer 2 access | MS130, MS150; every larger series is off sale [9] | [meraki-campus-switch.md](meraki-campus-switch.md) |
| Access points | Wi-Fi, Bluetooth | Cisco Wireless (Wi-Fi 7), CW916x (Wi-Fi 6E) and MR (Wi-Fi 6 and 6E) | [meraki-campus-wlan.md](meraki-campus-wlan.md) |
| Campus Gateway, optional | Ends the access points' tunnels in the core | CW9800H1-MCG, CW9800L-MCG [2] | [meraki-campus-wlan.md](meraki-campus-wlan.md#access-controllers) |
| Cisco Spaces, optional | Location and IoT services | Cloud service | [spaces.md](spaces.md) |

- **No wireless controller.** The dashboard and the access points share its work. The Campus Gateway
  runs on controller hardware, but is not a controller [7].
- **Distribution and core are Catalyst only.** The last MS aggregation switch, the MS450, went off
  sale on Oct. 29, 2026 [9].

## Feature names

The vendor's own names for its features, so that a name from a brochure or a tender can be found.

| Area | Name | What it is | Where |
|---|---|---|---|
| LAN | Cloud Fabric, Cloud-Managed Fabric, Cloud EVPN Fabric | The BGP EVPN and VXLAN fabric that the dashboard builds | [Overlay](#overlay) |
| LAN | Fabric leaf, spine, border | The roles in it; one switch can hold spine and border, or border and leaf | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Routed, DAG routed, DAG bridged | The three kinds of user subnet in the fabric; DAG is the distributed anycast gateway | [Overlay](#overlay) |
| LAN | Custom Underlay | Fabric on an underlay you build yourself, such as routed ports | [Overlay](meraki-dashboard.md#overlay) |
| LAN | EVPN Multi-Homing (EVPN-MH) | Two leaf switches that share the port channels to their access switches | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Warm spare | VRRP between two switches | [Fabric roles by level](#fabric-roles-by-level) |
| LAN | Adaptive Policy | Cisco TrustSec in the dashboard: groups (SGT) and the rules between them | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | Peer SGT capable | Port setting that sends and accepts the group tag | [Wired policy enforcement](meraki-campus-switch.md#wired-policy-enforcement) |
| LAN | Policy object binding | Ties a group to addresses, for traffic without a tag | [Policy model](meraki-dashboard.md#policy-model) |
| LAN | Infrastructure group | Group 2, for the traffic of switches and access points themselves | [Policy model](meraki-dashboard.md#policy-model) |
| LAN | Named VLANs, VLAN profiles | VLAN names that RADIUS can return; a group for each VLAN | [Virtual networks](#virtual-networks) |
| LAN | Physical stack, virtual stack | Switches joined by stack cables; only a common view of ports in the dashboard | [Access](meraki-campus-switch.md#access) |
| LAN | StackWise Virtual | Two C9500 or C9550 switches run as one | [Catalyst switches in the dashboard](meraki-campus-switch.md#catalyst-switches-in-the-dashboard) |
| WLAN | Campus Gateway (MCG) | Appliance that ends the access points' tunnels | [Access controllers](meraki-campus-wlan.md#access-controllers) |
| WLAN | Distributed, centralized | Client traffic bridged at the access point, or tunnelled | [Control model](#control-model) |
| WLAN | Network group, SSID profile | Several dashboard networks that share Campus Gateways; the SSID defined once for all of them | [Several networks and clusters](meraki-campus-wlan.md#several-networks-and-clusters) |
| WLAN | Remote site | Network elsewhere that tunnels single SSIDs to a Campus Gateway | [Latency](meraki-campus-wlan.md#latency) |
| WLAN | Disaster recovery cluster | Campus Gateways that take over from a failed cluster | [High availability](meraki-campus-wlan.md#high-availability) |
| WLAN | Distributed Layer 3 roaming | Tunnel between access points that keeps a client's address | [Roaming](meraki-campus-wlan.md#roaming) |
| WLAN | Teleworker VPN, mobility concentrator | SSID tunnelled to an MX appliance | [Forwarding](meraki-campus-wlan.md#forwarding) |
| WLAN | Group policy | Set of firewall, bandwidth and VLAN settings for a client | [Wireless policy enforcement](meraki-campus-wlan.md#wireless-policy-enforcement) |
| WLAN | Flex radio | Radio that works in the 5 or the 6 GHz band | [Wi-Fi 6, indoor](meraki-campus-wlan.md#wi-fi-6-indoor) |
| WLAN | Low power mode | Reduced function of an access point on 802.3af | [Wi-Fi 6, indoor](meraki-campus-wlan.md#wi-fi-6-indoor) |
| WLAN | RRM, formerly Auto RF | Channel and power planning by the dashboard | [RF optimization](meraki-campus-wlan.md#rf-optimization) |
| WLAN | AI-RRM | The same, computed by an AI engine in the cloud; Advantage tier | [RF optimization](meraki-campus-wlan.md#rf-optimization) |
| WLAN | Flexible Radio Assignment, AI channel planning, Busy hour | Parts of AI-RRM: 2.4 GHz radios off, disturbed channels avoided, no changes in working hours | [RF optimization](meraki-campus-wlan.md#rf-optimization) |
| WLAN | Deep sleep | Radios turned off through the API | [Power saving](meraki-campus-wlan.md#power-saving) |
| WLAN | Scanning API | Interface that gives client and tag positions to other systems | [Location](meraki-campus-wlan.md#location) |
| WLAN | AP Auto Locate, Enhanced Client Wayfinding | Access points place themselves on the floor plan; phones find their own position by UWB | [Location](meraki-campus-wlan.md#location) |
| WLAN | Sensor Connect | Two-way Bluetooth for Cisco Spaces and partners; beta | [IoT](meraki-campus-wlan.md#iot) |
| WLAN | Bonjour forwarding, mDNS gateway | Service discovery between VLANs, bridged or through the Campus Gateway | [Service discovery](meraki-campus-wlan.md#service-discovery-bonjour) |
| Security | Access Manager | NAC as a cloud service | [access-manager.md](access-manager.md) |
| Security | Access rules, client group | The policy of Access Manager; a list of MAC addresses used in it | [Policy model](access-manager.md#policy-model) |
| Security | Access policy | Login settings of a switch port | [Endpoint authentication](meraki-campus-switch.md#endpoint-authentication) |
| Security | Open mode, closed mode | Login checked without refusing anybody; login required | [Endpoint authentication](meraki-campus-switch.md#endpoint-authentication) |
| Security | Critical, failed and guest VLAN | Where clients go without a RADIUS server, after a refusal, or without 802.1X | [Endpoint authentication](meraki-campus-switch.md#endpoint-authentication) |
| Security | RADIUS caching | The switch admits known clients from memory | [Endpoint authentication](meraki-campus-switch.md#endpoint-authentication) |
| Security | Group policy ACL (GPACL) | Access list that RADIUS chooses by name | [Endpoint authentication](meraki-campus-switch.md#endpoint-authentication) |
| Security | SecurePort | Admits Cisco access points at switch ports; older MS switches only | [Infrastructure device authentication](meraki-campus-switch.md#infrastructure-device-authentication) |
| Security | SmartPorts | Port settings under a name, applied by hand, by detection or by RADIUS | [Infrastructure device authentication](meraki-campus-switch.md#infrastructure-device-authentication) |
| Security | Extended Local Authentication | Access points check certificates themselves when the cloud is out of reach | [High availability](access-manager.md#high-availability) |
| Security | Air Marshal | Detection of foreign access points and wireless attacks, on a scanning radio | [WLAN security](meraki-campus-wlan.md#wlan-security) |
| Security | Meraki Local Authentication, Local Auth | The access point checks logins itself | [Endpoint authentication](meraki-campus-wlan.md#endpoint-authentication) |
| Security | Identity PSK (iPSK), Easy PSK | A key per device or user on one SSID | [WLAN security](meraki-campus-wlan.md#wlan-security) |
| Security | Wi-Fi Personal Network (WPN) | Each user sees only their own devices | [WLAN security](meraki-campus-wlan.md#wlan-security) |
| Security | Splash page, sponsored guest, walled garden | Guest page; approval by an employee; what is reachable before the login | [Guest and BYOD onboarding](meraki-campus-wlan.md#guest-and-byod-onboarding) |
| Security | Uplink Security, SUDI | 802.1X and MACsec of an access point toward its switch; its factory certificate | [Link encryption](meraki-campus-wlan.md#link-encryption) |
| Security | Client exclusion | Locks Wi-Fi clients out, by hand or after failures | [Threat containment](meraki-campus-wlan.md#threat-containment) |
| Security | DHCP Guard, RA Guard | Blocks foreign DHCP servers and IPv6 routers | [First-hop security](meraki-campus-switch.md#first-hop-security) |
| Application | Traffic analytics, NBAR | List of applications per client; the newer engine that names them | [Application recognition](meraki-dashboard.md#application-recognition) |
| Application | Traffic shaping rules | Mark, limit or prioritize an application on an SSID or for a group | [Classification and marking](meraki-campus-wlan.md#classification-and-marking) |
| Application | SpeedBurst | Short burst above a client's rate limit | [Queuing and scheduling](meraki-campus-wlan.md#queuing-and-scheduling) |
| Application | Fast Lane | Apple devices: the administrator chooses which apps may mark traffic | [Queuing and scheduling](meraki-campus-wlan.md#queuing-and-scheduling) |
| O&M | Organization, network | The customer's account with its licences; the unit of configuration inside it, usually a site | [Scale](meraki-dashboard.md#scale) |
| O&M | Cloud configuration, device configuration | Who holds the settings of a Catalyst switch: the dashboard, or the switch | [Deployment models](meraki-dashboard.md#deployment-models) |
| O&M | Cloud CLI | The switch's command line in the dashboard; read only under cloud configuration | [Deployment models](meraki-dashboard.md#deployment-models) |
| O&M | MS, CS and MR firmware | Software of the MS switches; the older software of cloud-managed Catalyst switches, ended; software of the access points | [Generations](meraki-campus-switch.md#generations) |
| O&M | Uplink Auto-Configuration (UAC) | Finds the VLAN and address through which a Catalyst switch reaches the dashboard | [Catalyst switches in the dashboard](meraki-campus-switch.md#catalyst-switches-in-the-dashboard) |
| O&M | Safe configuration | A configuration that has run for 30 minutes; the device returns to it after a failed change | [High availability](meraki-dashboard.md#high-availability) |
| O&M | Amber Mode | Marketing name: an expired subscription stops management, not traffic | [Licensing](meraki-dashboard.md#licensing) |
| O&M | Unified licence (LIC-CW, LIC-CS) | One licence for a device in the cloud or on premises | [Licensing](meraki-dashboard.md#licensing) |
| O&M | Cloud Monitoring for Catalyst | **Ended Mar. 31, 2026;** replaced by device configuration | [Deployment models](meraki-dashboard.md#deployment-models) |
| O&M | Systems Manager (SM) | Device management (MDM); **off sale since Jun. 3, 2026** | [Business model](#business-model) |
| O&M | Global Overview | One page for Meraki organizations and Catalyst Centers: health, alerts, search | [Several Catalyst Centers](catalyst-center.md#several-catalyst-centers) |
| O&M | Meraki Insight (MI) | Health of web applications, WAN links and calls, measured on MX, Z3 and Z4 only | [Monitoring and troubleshooting](#monitoring-and-troubleshooting) |
| O&M | Assurance Overview, experience metrics | Share of clients with a good experience, with causes; early access | [Features](meraki-dashboard.md#features) |
| O&M | Network services, ThousandEyes Intelligence | State of DHCP, DNS and RADIUS; active tests of them from access points | [Features](meraki-dashboard.md#features) |
| O&M | Meraki Health, Roaming Analytics | Wireless health; quality of roams | [Features](meraki-dashboard.md#features) |
| O&M | Intelligent Capture, Proactive PCAP | Packet capture kept in the cloud; the same by itself when a client fails | [Features](meraki-dashboard.md#features) |
| O&M | AI PCAP Analyzer | Explains such a capture in words | [Features](meraki-dashboard.md#features) |
| O&M | Smart thresholds | Alarms that learn the usual values | [Features](meraki-dashboard.md#features) |
| O&M | Live Protect, shield | Blocks attacks on a known gap in a switch until the upgrade | [Management platform](meraki-dashboard.md#management-platform) |
| O&M | Configuration template | Common settings for many networks | [Management platform](meraki-dashboard.md#management-platform) |
| O&M | Staged upgrades, Recommended Release | Switches upgraded in groups; the release that Cisco advises | [Management platform](meraki-dashboard.md#management-platform) |
| O&M | Cisco Workflows, Agentic Workflows | Automation tool in the dashboard, also for Catalyst Center, ISE and others | [Management platform](meraki-dashboard.md#management-platform) |
| O&M | AP Zero Touch Deployment | Gives new access points their network, name and tags | [Zero-touch onboarding](meraki-dashboard.md#zero-touch-onboarding) |
| AI | AI Assistant for Networking, Deep Reasoning mode | Assistant in the dashboard; its thorough mode | [AI assistant](meraki-dashboard.md#ai-assistant) |
| AI | Actions, formerly Organization Alerts | Alerts and incidents with proposed or automatic repair | [AI assistant](meraki-dashboard.md#ai-assistant) |
| AI | Monitor, Autonomous | Actions only proposes, or repairs by itself | [AI assistant](meraki-dashboard.md#ai-assistant) |
| AI | AI Optimizations | Recommended settings; Advantage tier | [AI assistant](meraki-dashboard.md#ai-assistant) |
| AI | AI Canvas, Cisco Cloud Control | Shared investigation over several Cisco products; the separate platform it runs on, United States only | [Conditions](meraki-dashboard.md#conditions) |
| AI | AgenticOps | Cisco's umbrella name for these functions | [AI assistant](meraki-dashboard.md#ai-assistant) |

## LAN

The cloud fabric starts either at the distribution switches or at the access switches (*routed
access*); [Business model](#business-model) says when to take which.

### Overlay

| Plane | What the dashboard builds |
|---|---|
| Underlay | OSPFv2 between the fabric switches, over routed ports or VLAN interfaces [4] |
| Control plane | BGP EVPN in one AS, with the spines as route reflectors [4] ([evpn.md](../../techniques/evpn.md)) |
| Data plane | VXLAN on UDP 4789, routed at both ends (symmetric IRB) [4] ([vxlan.md](../../techniques/vxlan.md)) |
| Group policy | The group tag in the VXLAN header inside the fabric, and in Cisco's own Ethernet header (CMD) on the links outside it [12] ([nac.md](../../techniques/nac.md#sgt-transport)) |

The two designs [4]:

| | Fabric at distribution | Routed access |
|---|---|---|
| User gateway | Distribution switch | Access switch |
| Access switch | Layer 2, outside the fabric | Fabric leaf |
| Access uplinks | One port channel, to a stack or to an EVPN multihoming pair | Two or more routed links, all in use (ECMP) |
| Where VXLAN ends | Distribution | Access |
| Size | 32 distribution blocks | 32 access switches or stacks [13] |

**Three kinds of user subnet,** chosen per subnet [4]. Take the first one that does the job:

| Kind | Reach | Flooding between leaf switches | Use |
|---|---|---|---|
| Routed | One leaf | None | Default. Clients get a new address when they move to another leaf [12] |
| DAG routed (anycast gateway) | Chosen leaf switches | None | Wi-Fi clients that roam between buildings; wired users who keep their address |
| DAG bridged (anycast gateway and broadcast) | Chosen leaf switches | Yes | Only for silent or non-IP devices, and for the access points' management VLAN if they need Layer 2 discovery |

- **MTU 9100 on every fabric switch.** The dashboard's default is 9,198; Cisco's validated design
  sets 9,100 for the whole network [12]. Any equipment between fabric switches, and the router at
  the border, must match it.
- **Prefer a routed underlay.** Cisco recommends it, but the dashboard automates only the other
  kind, on VLAN interfaces with spanning tree ([Overlay](meraki-dashboard.md#overlay)). Plan the
  hours for the manual work.
- **A DHCP server outside the fabric** is required [4]. How it is reached is in
  [Data center handoff](#data-center-handoff).
- **IPv6 for users is not described** in the fabric documents; see [Open items](#open-items).

### Fabric roles by level

Levels are the [switch levels](../../scenarios/network-design.md#switch-levels). The series and the
first release of each role are in
[meraki-campus-switch.md](meraki-campus-switch.md#catalyst-switches-in-the-dashboard).

| Role | Level | What it does [4] | Design rules |
|---|---|---|---|
| Leaf, routed access | A3 | Ends VXLAN, holds the gateway, enforces policy | A stack counts as one leaf. Not the C9200 series |
| Leaf, distribution | D or C; A3 for a small block | The same, for the access switches below it | A stack of C9300 switches, or an EVPN multihoming pair |
| Spine | D or C | Joins leaf and border switches; route reflector | Two. Every leaf connects to both, and they connect to each other [12] |
| Border | D or C | Connects the fabric to the rest of the network | Two, normally on the spines (*border-spine*) |
| Border on a leaf | D or C | Both roles in one switch | From IOS XE 17.18.5, C9350 from 26.2.1 |
| Intermediate | Any | Carries the underlay between fabric switches; not part of the fabric | Needs the MTU; any vendor |
| Access, below a distribution fabric | A1 or higher | Layer 2 switch with a port channel | Must carry the group tag if policy is wanted ([Wired policy enforcement](#wired-policy-enforcement)) |

**Redundancy at distribution** [14]:

| | Stack (StackWise) | EVPN multihoming pair |
|---|---|---|
| Switches | C9300, 9300L, 9300X, C9350 or MS390 | Two C9300, 9300L, 9300X, 9500 high performance or MS390. **Not the C9350** |
| From | 17.18.2 on the C9300X, 17.18.5 on the others, 26.2.1 on the C9350 [4] | 17.18.5 |
| Control plane | One for the stack | One in each switch |
| Upgrade | The stack together | One switch after the other |
| Extra links | Stack cables | At least two between the pair, routed |

- **Take the pair for a C9500 distribution.** The fabric guide names StackWise and EVPN multihoming
  as the ways to make a leaf redundant, and not StackWise Virtual [4].
- **Use the same model and release in a pair.** Cisco recommends it, without requiring it [14].
- **No chassis takes a fabric role,** and neither does the C9550 [4].

**No fabric.** Three ways to make a pair of distribution switches redundant under cloud
configuration:

| Way | Switches | Limits |
|---|---|---|
| One logical switch: StackWise, StackWise Virtual | C9300 family and C9350; C9500 high performance and C9550 [15] | — |
| VRRP | C9200, C9300 and C9500 high performance from 17.18.2; C9350 from 26.1.1 [16] | No object tracking; not on routed ports; no exchange of DHCP leases [16] |
| EVPN multihoming without a fabric | As in a fabric | **Beta, Dec. 2026** [17]; do not plan on it |

Prefer one logical switch, since no VRRP priority can follow the state of an uplink.

### Virtual networks

- **What a virtual network is.** A VRF with its subnets. The fabric starts with one, and holds up to
  64 [4], [12].
- **Create them in the fabric workflow.** A VRF made elsewhere in the dashboard cannot be used in
  the fabric [4].
- **How many to use.** Few. Adaptive Policy separates groups inside a VRF, so add a VRF only for
  what must pass a firewall, such as guests or building systems. Cisco's validated design has one
  for the campus and one for guests [12].
- **How endpoints map to one.** The port or the RADIUS server gives the VLAN, and the VLAN belongs
  to a VRF. To return VLANs by name, switch on named VLANs in the network's VLAN profiles [4].
- **Between VRFs.** The traffic leaves through the border, crosses a router or firewall and comes
  back. The validated design keeps the VRFs apart up to such a *fusion* device [12].
- **VLAN budget.** With Rapid PVST+, which the fabric needs, a switch keeps 300 VLANs and removes
  the rest [18]. Prune the trunks before switching over.

**No fabric:** VRFs work from IOS XE 17.18.1, on the C9350 from 26.1.1, and the switch must reach
the dashboard through the default VRF [19] or, from 26.1.2, the management port [15]. OSPF can run
in each VRF [19]. BGP is documented for the default VRF only [20], so join VRFs to a router with
OSPF or static routes.

### Wired policy enforcement

**Adaptive Policy** is Cisco TrustSec run from the dashboard: each endpoint gets a group with a
number (SGT), and rules say which group may reach which. It is the same in a fabric and without one.
The rules, their limits and the connection to ISE are in
[meraki-dashboard.md](meraki-dashboard.md#policy-model); what each switch series does is in
[meraki-campus-switch.md](meraki-campus-switch.md#wired-policy-enforcement).

**How an endpoint gets its group** [21], first match wins:

1. RADIUS, from Access Manager or ISE, after 802.1X or MAC authentication; or a fixed group on the
   port. A port has one or the other.
2. The endpoint's address, matched to a prefix.
3. Its VLAN. This is the fallback when the RADIUS servers are down.
4. Group 0, *Unknown*.

**How the group travels, and where rules apply.** Every packet carries its source group, and **the
switch or access point of the destination** applies the rule [6]:

| Section of the path | Carrier |
|---|---|
| Between access point, access switch and leaf | CMD header; switch on *Peer SGT capable* at both ends [21] |
| Between leaf and border | VXLAN header [12] |
| From the border outward | CMD header, if wanted [12] |

**What to design for:**

- **Every device on the path must carry the tag.** Behind one that does not, clients have no group
  and are not protected [6]. Among the switches on sale only the 1G models of the MS130 cannot
  ([Feature gates](meraki-campus-switch.md#feature-gates)).
- **Everything is permitted by default,** and a rule works in one direction [6]. To keep two
  groups apart, write two denials.
- **At most 60 groups** in an organization [22]. Agree the list before the first site; a group's
  number cannot be changed later [22].
- **Switching a link to tagging interrupts it,** and a neighbour that cannot read the tag loses its
  connection [23], [6]. Plan a window, and work from the far end of the network toward the
  core.
- **Set the port before bundling it.** Changing the tag setting on an existing uplink bundle can
  fail and cut the switch off [21].
- **Servers and the Internet** carry no tag. Give their prefixes a group in the dashboard, so that
  rules can name them.
- **No SXP.** Cisco's integration note for ISE 3.2 (Jan. 2024) says that Meraki devices do not
  support it [24], and no document read for IOS XE 26.2.1 or MS 18 describes it (Dec. 2026).

### Data center handoff

The border hands off each VRF, and the underlay beside them:

| What | Way | Carries group | Notes |
|---|---|---|---|
| User VRFs | One eBGP session per VRF (VRF-lite), set in the fabric workflow [4] | Yes, on a trunk with VLAN interfaces; **not on a routed port** (IOS XE 17.18.2) [12] | The normal way |
| User VRFs | Static routes per VRF, set outside the workflow [4] | Same | Few prefixes, or a peer without BGP; they do not follow failures |
| Underlay | OSPF in an area of its own, or static routes [12] | — | Carries management, and DHCP and RADIUS of the leaf switches |

- **OSPF is not redistributed into BGP** on these switches (IOS XE 17.18.2) [12]. The outside
  therefore cannot learn the underlay from the fabric's eBGP sessions; use the ways in the table.
- **Let the data center reach the loopback range** of the fabric. The leaf sends DHCP requests from
  its Loopback100, and the replies must find it [4]. The server must understand VRFs [12]. A
  DHCP server inside a VRF is the alternative, with a loopback in that VRF as the source [4].
- **MTU.** The border's VLAN interfaces to eBGP peers start at 9,100 [12]; set the peer to match.
- **Groups toward the data center.** The tag goes as far as the next devices can read the CMD
  header. For the way back, map the server prefixes to groups in the dashboard.
- **Cisco ACI, NX-OS and other vendors' fabrics:** none of the documents read describes an exchange
  of groups with the cloud fabric (Dec. 2026). ISE can exchange groups with ACI
  ([ise.md](ise.md#aci-integration-common-policy)) and copy groups to the dashboard, but no document
  describes the two together. Use VRF-lite and prefix mappings.

## WLAN

The access points' and the Campus Gateway's own behaviour is in
[meraki-campus-wlan.md](meraki-campus-wlan.md); this part holds what the solution adds.

### Control model

**The dashboard is the controller.** It holds the settings and plans the radio; each access point
authenticates its clients. A Campus Gateway adds a central path for the traffic and shares the
roaming keys. It does not manage anything [7]:

| | Access points only | With a Campus Gateway |
|---|---|---|
| Traffic | Bridged at the access point | Tunnelled to the gateway, or both, by SSID [2] |
| One area without a change of address | The access points that share the client VLAN | Up to 12,000 access points, over several dashboard networks [25] |
| Policy | Access point | Access point; the gateway passes the group tag on [2] |
| RADIUS clients | Every access point | The gateway only [2] |
| Multicast applications | Pass | **Dropped,** except mDNS [7], [26] |
| Loss of the gateway | — | Tunnelled SSIDs stop, bridged ones go on [2] |
| Added cost | None | Appliances |
| Fits | Up to about 300 access points per roaming area [26] | Larger campuses, guests to a DMZ |

- **Decide by the size of the roaming area,** not of the campus. Ten buildings that are routed
  apart, with 100 access points each, need no gateway.
- **Take the gateway in pairs.** One must carry the whole load when the other fails.
- **Check multicast first.** An SSID that needs it must stay bridged [26].

**What to prepare for the loss of the cloud.** The behaviour of each device is in
[meraki-dashboard.md](meraki-dashboard.md#high-availability).

| Risk | Preparation |
|---|---|
| Access points restart after 8 hours [27] | A second Internet link at every site that must not lose its Wi-Fi |
| New clients cannot log in | ISE on site; or, with Access Manager, [Extended Local Authentication](access-manager.md#high-availability) |
| 6 GHz at standard power needs a fresh permit every 24 hours, which the dashboard fetches [28] | Plan 5 GHz to carry the outdoor areas alone. Without the permit, outdoor access points turn 6 GHz off and indoor ones reduce its power [28] |
| Channels and power stay as they are [29] | None needed |
| Behaviour of the Campus Gateway is not documented | Test it; see [Open items](meraki-dashboard.md#open-items) |

Models, clusters, failover times and latency are in
[meraki-campus-wlan.md](meraki-campus-wlan.md#access-controllers).

### Forwarding

Bridged, NAT or tunnelled, set per SSID. The tunnel to a Campus Gateway is VXLAN; the user data in
it is not encrypted by default [30]. Details are in
[meraki-campus-wlan.md](meraki-campus-wlan.md#forwarding); other vendors' tunnels are in
[capwap.md](../../techniques/capwap.md#cross-vendor--variants).

- **Prefer bridged** in small sites and in the cloud fabric, **tunnelled** for a large roaming area.
- **Keep NAT mode for small guest networks.** A client's sessions break at every roam [31].

### Fabric wireless

The access points are not VXLAN endpoints of the fabric. They bridge clients into a VLAN of the
access switch, and the leaf takes over from there. The fabric supports this *distributed* mode only
[4].

| Subnet for | Kind | Reason |
|---|---|---|
| Clients that stay in one leaf's area | Routed | Smallest failure domain. The address changes at the border to the next leaf [12] |
| Clients that roam between leaf switches | DAG routed, on exactly those switches [4] | The address stays, without flooding |
| Access points' management | Routed; DAG bridged only if they must discover each other across leaf switches [4] | Bridging extends flooding |

- **Subnet placement is the roaming design.** Put the client subnet on the leaf switches of one area
  of continuous radio coverage, and on no others [4].
- **Same VLAN number on every leaf of the area** [12], since the SSID names one VLAN.
- **Limits:** 1,000 access points per fabric [4]; in routed access, 32 access switches per area
  [13].
- **Group tags:** switch on *Peer SGT capable* at the access points' switch ports, so that the group
  given by RADIUS reaches the fabric ([Wired policy enforcement](#wired-policy-enforcement)).
- **What stops at the management subnet.** Access points tell each other about load by broadcast
  [32]. With one management subnet per leaf, client balancing therefore works only inside a
  leaf's area.
- **A Campus Gateway beside the fabric** is not in the support list [4]; see
  [Open items](#open-items).

### Roaming

| Design | Address kept | Keys shared, so roaming is fast |
|---|---|---|
| Bridged | Within the client VLAN | Within one dashboard network [25] |
| Bridged, *Layer 3 roaming* | Within one dashboard network | Yes, but not with 802.11r [33] |
| Cloud fabric, DAG routed subnet | Within the leaf switches that have the subnet [4] | Within one dashboard network |
| Campus Gateway | Within all access points of the gateway's network [25] | The same |

- **One building per dashboard network breaks fast roaming between buildings,** unless a Campus
  Gateway with *network groups* joins them [25]. Without one, put every building that clients
  walk between into the same network, up to 5,000 devices ([Scale](meraki-dashboard.md#scale)).
- **Turn on 802.11r,** which is off by default [34]. Cisco advises *Enabled* rather than
  *Adaptive* where clients are mixed [26].

Settings and limits are in [meraki-campus-wlan.md](meraki-campus-wlan.md#roaming).

### Wireless policy enforcement

Two kinds of rules, both enforced by the access point:

| | Firewall rules, by SSID or *group policy* | Adaptive Policy |
|---|---|---|
| Works on | What the client sends, by address, port or application [35] | Packets to the client, by the group of the sender [6] |
| Client known by | SSID, RADIUS attribute, key, device type [36] | SSID, RADIUS, group policy [37] |
| Good for | Internet and server access, guests | Client to client, wired and wireless |
| Tier | Essentials | Advantage [8] |

- **Use both.** Firewall rules for what a client may reach, groups for who may reach a client.
- **One source for the group.** Give the group by RADIUS. A group tag from a group policy wins over
  the one from RADIUS [37].
- **With a Campus Gateway** the access point writes the group into the tunnel header, and the
  gateway copies it to the wired side and back [2]. The switch port above the gateway must carry
  tags too. Plan a window: when one side is switched first, the gateway loses its connection [2].

Rule order, defaults and limits are in
[meraki-campus-wlan.md](meraki-campus-wlan.md#wireless-policy-enforcement).

### RF optimization

The dashboard plans channel and power (*RRM*, until 2026 *Auto RF*) every 30 minutes [29]. *AI-RRM*,
in the Advantage tier, works from 14 days of data and keeps changes out of busy hours [38].

- **AI-RRM is worth the tier in dense offices** with much 2.4 GHz, since only it can turn
  superfluous 2.4 GHz radios off, and avoid channels disturbed by radar one access point at a time
  [38].
- **Set the channel width by hand in dense areas** [39].

Details are in [meraki-campus-wlan.md](meraki-campus-wlan.md#rf-optimization).

### Power saving

Access points can turn their radios off at night, but the dashboard has no switch or timetable for
it: a script must call its API [40]. The alternative is a schedule on the switch ports, which cuts
the power. Details are in [meraki-campus-wlan.md](meraki-campus-wlan.md#power-saving).

### Location

| Need | Use |
|---|---|
| Where clients are, visitor flow | Wi-Fi in the dashboard, or Cisco Spaces; included in the licence |
| Assets, to a few metres | BLE tags; 2.2 m median and 4.1 m for 90 % in Cisco's test [41] |
| Assets and indoor navigation, by UWB | Wi-Fi 7 access points with UWB, and Cisco Spaces. New in MR 32.2 [42]; run a pilot first |

**Location needs more access points than coverage.** Cisco's example floor takes over four times as
many, with a ring along the outer walls [41]. Decide on location before the radio plan is made.
Layout rules are in [meraki-campus-wlan.md](meraki-campus-wlan.md#location).

### IoT

One access point serves one kind of IoT at a time: Bluetooth tags and sensors, electronic shelf
labels or Zigbee door locks [43]. Where a hotel needs door locks and asset tags, for example, plan
two sets of access points. Two-way Bluetooth through Cisco Spaces (*Sensor Connect*) is in **beta,
Dec. 2026** [44]. Details are in [meraki-campus-wlan.md](meraki-campus-wlan.md#iot).

## NAC

Two NACs of Cisco fit this campus: Access Manager, a cloud service in the dashboard, and ISE on
servers of your own. Switches and access points also work with other RADIUS servers.

### Deployment

| | Access Manager | ISE |
|---|---|---|
| Runs on | Cisco's cloud; nothing on the site | Your servers; see [ise.md](ise.md#deployment-models) |
| Network devices | Only those managed by the dashboard [45] | Any with RADIUS |
| Rules | 50, without *or* conditions [45] | See [ise.md](ise.md#scale) |
| Logins without the Internet | In part, by fallbacks in each device ([High availability](access-manager.md#high-availability)) | Yes, with a node that the site still reaches |
| Password logins | EAP-TTLS against Entra ID; no PEAP [45] | Several, PEAP too ([ise.md](ise.md#endpoint-authentication)) |
| Computer and user checked together | No [45] | Yes, by TEAP |
| Detected type of device in a rule | Yes, from the second login on [45] | Yes, with a change during the session |
| Posture | None [45] | Agent or device management |
| Change while connected (CoA) | No [45] | Yes |
| Guests | Terms of use [46]; pages with a login run without it | Portals with login and sponsor |
| Personal devices | Key per device | Certificate portal |
| Command authorization on devices (TACACS+) | Not described | Yes, with a licence of its own |
| Licence | Highest number of endpoints connected in a day [47] | See [ise.md](ise.md#licensing) |

**How to choose:**
- **Access Manager** suits a campus in which the dashboard manages everything, the PCs have
  certificates, the users are in Entra ID and the policy is short.
- **Take ISE** for any one of these: posture, quarantine at once, PEAP logins that must stay, guests
  on cable, devices outside the dashboard, or more than 50 rules.
- **Count the rules before deciding.** A group of users, a type of device and a place that get their
  own treatment each need one.
- **Do not split wired and wireless** between the two. The group list would be common, but rules and
  logs would not.

### How policy reaches the network devices

- **The rules between groups come from the dashboard,** whichever NAC is used. The NAC only returns
  the group, the VLAN or the name of a group policy at login.
- **With ISE, decide where groups and rules are written.** ISE can copy them to the dashboard, one
  way and without deletions
  ([meraki-dashboard.md](meraki-dashboard.md#how-policy-reaches-the-network-devices)). The numbers
  must be equal in both.
- **RADIUS clients.** Access Manager needs no entries. In ISE, enter the management subnets of
  switches and access points; a Campus Gateway is one address for all its tunnelled SSIDs [2].
- **Open the way back for ISE:** UDP 1700 to every switch [48], access point [49] and Campus
  Gateway [2].
- **The path to ISE is not encrypted by RADIUS.** The access points offer RadSec over TLS [50],
  ISE 3.5 documents DTLS, and for the switches neither is described. Keep this traffic in a
  management network, and use certificates (EAP-TLS), which do not depend on the secrecy of RADIUS.

### Policy model

Three rule sets meet, and their defaults differ:

| Rule set | Decides | When nothing matches |
|---|---|---|
| Access rules in Access Manager, or the policy sets in ISE | Who gets in, with which VLAN and group | Access Manager refuses [45]; ISE by its last rule |
| Adaptive Policy | Which group reaches which | Permitted [6] |
| Firewall rules of an SSID or group policy | What a wireless user reaches | Permitted [35] |

**Rollout:**
1. Collect the devices without 802.1X, and put them into groups.
2. Let everybody in and read the log. With Access Manager, set the default rule to *Allow* [46];
   with ISE, end the policy set with a permission. The *open mode* of the switches helps only on the
   MS130 and MS150 with ISE [51].
3. Set the VLANs for an outage and for refused clients on the ports, and try them by cutting the
   path to the NAC.
4. Close site by site: first restricted access, then refusal.
5. Add the denials between groups last, one pair at a time. No test mode for them is described.

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

**Methods by endpoint:**

| Endpoint | Method |
|---|---|
| Managed PC | EAP-TLS. For computer and user together, TEAP with ISE |
| Phone | EAP-TLS or MAC address, in the voice VLAN; switch on *Voice Auth* |
| Printer, camera | MAC address, in a group entered beforehand |
| IoT on Wi-Fi | Key per device, on a WPA2 SSID |
| Personal device | Certificate through ISE's portal, or a personal key |
| Guest | Page with terms or sponsor, on Enhanced Open |

**When the NAC cannot be reached:**

| | Clients already on | New or returning clients | Group tag |
|---|---|---|---|
| Access point, Access Manager | Stay | With a certificate, if *Extended Local Authentication* is on, in the VLAN of the SSID [46]. Passwords: refused | Lost |
| Access point, ISE | Stay | Known ones by certificate or MAC address, if the same function is on, in their own VLAN [52] | Lost [52] |
| Catalyst switch | Stay; the repeat login is suspended [51] | Known ones from the RADIUS cache, others in the critical VLAN, if both are set [51] | By address or VLAN mapping |
| MS130, MS150 | Stay; the repeat login is suspended by default [51] | Critical VLAN, except with several clients per port [51] | Same |

- **None of the fallbacks for new clients is on by default.** Put them into the acceptance test.
- **Map the VLANs to groups** ([Wired policy enforcement](#wired-policy-enforcement)), so that
  clients let in without the NAC still have a group on the switches.
- **An SSID that separates users by group only** loses that separation. Give critical groups an SSID
  or VLAN of their own.

**Another vendor's NAC or devices:**

| Mix | Works | Lost |
|---|---|---|
| Meraki devices, another RADIUS server | 802.1X, MAC login, VLAN, group policy by name, CoA on UDP 3799 [48], [49]; the group tag by Cisco's attribute [21] | Copy of groups to the dashboard |
| Other vendors' devices, Access Manager | Nothing: not supported [45] | — |
| Other vendors' devices beside Meraki, ISE | See [ise.md](ise.md#endpoint-authentication) | Group tags, where the device does not carry Cisco's header |

### Endpoint identification

- **Access Manager** detects type, manufacturer, model and system, and applies them at the second
  login ([access-manager.md](access-manager.md#endpoint-identification)).
- **ISE** profiles with the data that the devices send. The C9300 sends more than the MS130 and
  MS150 ([meraki-campus-switch.md](meraki-campus-switch.md#endpoint-authentication)). Send DHCP to
  ISE as well, by a relay on the gateway.
- **A copied MAC address:** Access Manager has no check for it in the guides; ISE has one
  ([ise.md](ise.md#endpoint-identification)). In both cases limit the damage by a narrow group.

### Posture

| Endpoint on | With ISE |
|---|---|
| Wi-Fi | Redirect and change of authorization [53] |
| C9300, MS390 | Same; both have the redirect [51] |
| MS130, MS150 | No redirect. ISE's agent can find its server without one ([ise.md](ise.md#posture)); a group or VLAN then limits the client until it is checked |
| Other Catalyst series, C9350 | Redirect not confirmed; see [Open items](meraki-campus-switch.md#open-items) |

Access Manager checks no posture. Systems Manager, Cisco's own device management, is off sale
([Business model](#business-model)). Cisco's list of devices validated with ISE (Sep. 2025) names
neither the MS130, the MS150 nor any Wi-Fi 6E or Wi-Fi 7 access point [54]; plan a test.

### Guest and BYOD onboarding

- **Guests on Wi-Fi:** the page is part of the SSID
  ([meraki-campus-wlan.md](meraki-campus-wlan.md#guest-and-byod-onboarding)). A sponsor or SMS page
  needs no NAC at all.
- **Guests on cable:** only ISE's portal on switches with the redirect. Elsewhere a guest VLAN for
  devices that do not log in. Prefer to offer guests Wi-Fi only.
- **Where their traffic goes:** a VRF of their own to the firewall ([Virtual
  networks](#virtual-networks)), or a tunnel to a Campus Gateway in the DMZ.
- **Personal devices:** ISE's portal with certificates, or a key per user. The self-service for keys
  is a partner's product.

### Infrastructure device authentication

- **Access points** can log in with their factory certificate from CWC 27.1.1, with ISE as the
  server [55]. The port must become a trunk for bridged SSIDs, which works on the C9200, C9300
  and C9500 series only
  ([meraki-campus-switch.md](meraki-campus-switch.md#infrastructure-device-authentication)).
- **SecurePort,** the simple way in older Meraki campuses, exists on no switch on sale.
- **Switches** do not log in to each other in the documents read. Fabric links are cabled by plan.
- **Foreign devices:** STP guards and address limits on user ports, Air Marshal on the air.

### Link encryption

| Path | Protection |
|---|---|
| Switch to switch, and inside the fabric | None under cloud configuration |
| Switch to PC | None under cloud configuration |
| Access point to switch | MACsec, if the switch is under device configuration [55] |
| Access point to Campus Gateway | Off by default; DTLS as an option [30] |
| Switch and access point to dashboard and Access Manager | Encrypted management tunnel [45] |

**Where the links must be encrypted, this decides the solution.** Either run the Catalyst switches
under device configuration, without the cloud fabric, or take a campus with Catalyst Center
([catalyst-campus-solution.md](catalyst-campus-solution.md#link-encryption)).

### First-hop security

| Campus | IPv4: foreign DHCP servers, ARP inspection | IPv6: foreign routers and DHCPv6 servers |
|---|---|---|
| MS130 and MS150 only | Yes | Yes |
| MS access, Catalyst above, in one dashboard network | Yes | **No** |
| Catalyst access | Yes | **No** |
| Clients on Wi-Fi, any switch | Yes, on the access point | Yes, on the access point |

**With IPv6 on wired user ports, plan around this gap:** device configuration for the access
switches, or MS access switches in a dashboard network of their own. Functions, defaults and limits
are in [meraki-campus-switch.md](meraki-campus-switch.md#first-hop-security).

### WLAN security

WPA3, keys per device, Enhanced Open and Air Marshal are in
[meraki-campus-wlan.md](meraki-campus-wlan.md#wlan-security). Three points shape the design:
- **Plan the SSID numbers.** Wi-Fi 7 works per group of four SSIDs, and one WPA2 SSID turns it off
  for its group.
- **Keys per device are WPA2 only,** so they need an SSID of their own at 2.4 and 5 GHz.
- **Containing a foreign access point** does not work at 6 GHz or against WPA3, and needs legal
  approval. Finding the switch port is the real remedy.

### Threat containment

| Detected by | Acts through | Action |
|---|---|---|
| Firewall, Secure Network Analytics or another product over pxGrid | ISE ([ise.md](ise.md#threat-containment)) | New login into a quarantine group, or port restart |
| Any product | Access Manager | None described; a blocked group acts at the next login |
| Repeated failed logins on Wi-Fi | The access point | Locks the client out for a set time |
| Air Marshal | Access points | Disconnects the clients of the rogue, if allowed |
| An administrator | Dashboard | Client exclusion on Wi-Fi; switch port off |

- **Quarantine by group, not by VLAN.** The client keeps its address, and the rules change at once
  [6].
- **Give the quarantine group its rules first,** denials in both directions, since everything is
  permitted without a rule.
- **Flow data for the detection** comes from Catalyst switches only, with encrypted traffic
  analytics on the C9300 alone among those on sale
  ([meraki-campus-switch.md](meraki-campus-switch.md#threat-containment)).
- **Traffic inspection:** none in switches, access points or the Campus Gateway. Place a firewall
  where the VRFs meet.

## WAN

### Transits

| Way to join sites | Carries VRF | Carries group | Needs |
|---|---|---|---|
| One fabric over several sites | Yes, and stretched subnets | Yes | An underlay with OSPF and MTU 9100 between the sites; all sites count toward one [fabric's size](#fabric-scale) |
| Separate fabrics, VRF-lite to the WAN | One session per VRF at each border [4] | Only if every hop carries the CMD header [6] | A WAN that keeps VRFs apart. Cisco validated Catalyst SD-WAN routers in this place [12] |
| MX appliances with Auto VPN | Yes, from MX 26.1, on routed hubs only; see [Segmentation across the WAN](meraki-sd-wan-solution.md#segmentation-across-the-wan) | Yes, from MX 18.1 [56] | *Peer SGT capable* at both ends |

- **Separate fabrics cannot be joined by VXLAN from the dashboard.** The workflow offers BGP
  VRF-lite as the only dynamic handoff [4] (Dec. 2026). There is no counterpart to the SD-Access
  transit of the other Cisco solution ([Transits](catalyst-campus-solution.md#transits)). Cisco has
  announced a validated design for several sites, not yet published [18].
- **One fabric can span dashboard networks** [4], so buildings or nearby sites can keep their own
  network and share the fabric. Do it only over links of your own: a cut between the sites splits
  the fabric.
- **Give each fabric its own AS number,** as eBGP between them needs different ones.
- **One group list for all sites.** Groups and rules belong to the organization, not to the fabric
  ([Policy model](meraki-dashboard.md#policy-model)). Where the WAN drops the tag, the prefix
  mappings give the remote sites' users a group again.

## Application experience

The access points do most of it: they recognize applications, mark them and give voice priority in
the air by default. The switches need help. Settle these first:

| Where | Default | Change to |
|---|---|---|
| Switches | No QoS: every packet waits in the same queue [57] | One rule *any traffic, trust DSCP*, in every dashboard network |
| Switches, voice (DSCP 46) | Queue 3 of 5, once QoS is on [57] | Queue 5 |
| SSIDs of older networks | No traffic shaping rules [58] | Default rules on, plus one for the company's meeting application |
| C9350 and C9550 | No QoS on port channels under cloud configuration [59] | Cannot be changed: size the uplinks for it, or take the Catalyst 9300 |

### Application recognition

- **Access points recognize applications** and can mark, limit or block them [60]. This needs a
  network in which every access point is Wi-Fi 6 or newer [60].
- **Switches do not mark by application,** only by VLAN, protocol and port [57]. On wired ports
  the endpoint or a VLAN rule must set the mark.
- **For reports,** the dashboard lists applications per client. Catalyst switches with the Advantage
  tier can also send the names by NetFlow
  ([meraki-campus-switch.md](meraki-campus-switch.md#application-recognition)).
- **Quality of calls** in Teams or Webex has no score in the documents read.

### Classification and marking

- **Trust boundary.** Once QoS is on, switches trust the DSCP on every port, and access points keep
  the mark of the client [61]. Whoever marks gets priority. Set the marks of managed PCs by group
  policy, and overwrite those of guests: by a VLAN rule on the switches and a traffic shaping rule
  on the SSID.
- **Class model.** Values and queues are those of Cisco's validated campus design [62], with
  business applications in the class that it gives to video and music:

  | Class | DSCP | Switch queue [62] | Wi-Fi class [61] |
  |---|---|---|---|
  | Voice | 46 | 5 | Voice |
  | Video meetings | 34 | 4 | Video |
  | Business applications | 18 | 2 | Best effort |
  | Software updates, backup | 10 | 1 | Background |
  | Everything else | 0 | 0 | Best effort |

  The service classes behind the values are in
  [qos.md](../../techniques/qos.md#service-classes-and-dscp).
- **Take video and music out of 18.** The default rules of the access points put streaming there
  [62], beside the business applications. Add a rule of your own that sets it to 0.
- **Across tunnels:**

  | Tunnel | Outer DSCP |
  |---|---|
  | Access point to Campus Gateway | Copied from the packet; the gateway does not change it [7] |
  | Cloud fabric (VXLAN) | Not documented; capture it before voice depends on it ([Open items](meraki-campus-switch.md#open-items)) |

- **One network without the rule breaks the chain.** QoS is a setting of each dashboard network, so
  check it in the acceptance test of every building.

### Queuing and scheduling

- **Switches:** six queues by weight, without strict priority as documented; voice is sure of about
  half a full link ([meraki-campus-switch.md](meraki-campus-switch.md#queuing-and-scheduling)).
- **Access points:** the four Wi-Fi classes
  ([meraki-campus-wlan.md](meraki-campus-wlan.md#queuing-and-scheduling)).
- **Air first.** Coverage, 5 and 6 GHz and few SSIDs help calls more than any mark.

### Application policy

One intent is entered twice: in the traffic shaping rules of the SSIDs, and in the QoS rules of the
switches. Compare them by hand ([meraki-dashboard.md](meraki-dashboard.md#application-policy)).

**Priority users (VIPs).** No function carries this name, but a *group policy* comes close on Wi-Fi:

| Need | How | Limit |
|---|---|---|
| Recognize them | A directory group; the NAC, Access Manager too, returns the name of a group policy | Wi-Fi only; a switch takes no more than access rules from it ([Policy](access-manager.md#how-policy-reaches-the-network-devices)) |
| Priority in the air | Traffic shaping rules in that group policy, with a higher DSCP for their applications [63] | Nothing is reserved. Calls still compete with other calls |
| Bandwidth | The same group policy lifts the limit of the SSID [63] | Useful only where others are limited |
| Priority on the LAN | Their marks, once the switches trust them | Follows the mark, not the person |
| See them | Client page, roaming history, captures | No score for a group found |
| Alarm | Alarms per SSID and network | None for a person found |

- **Prefer good radio to privileges:** a close access point with 6 GHz in the rooms concerned.
- **Raise voice and meetings only,** never all traffic of a person.

## O&M

### Management platform

**One dashboard manages everything:** switches, access points, fabric, Campus Gateway and Access
Manager. ISE, if used, keeps its own console.

| Question for the design | Answer |
|---|---|
| Size and redundancy | Cisco's task. The customer watches the limits per network ([Design limits](#design-limits)) |
| Settings outside the dashboard | None: the command line of a switch is read-only under cloud configuration |
| Who may do what | Rights per organization or network, with single sign-on by SAML |
| Many equal sites | Templates, but not with the Advantage tier; otherwise the API |
| When is software upgraded? | **Cisco sets a date** unless the customer does; it can be moved by a month at a time |

- **A function that the dashboard does not offer cannot be added** by command line. Check a tender
  line by line against the switch file before offering cloud configuration.
- **Settle the upgrade rule before the handover:** who sets the date, in which order the closets
  restart, and who checks after the first group.

Details are in [meraki-dashboard.md](meraki-dashboard.md#management-platform).

### Zero-touch onboarding

| | Switch | Access point |
|---|---|---|
| Is accepted because | Claimed by order or Cloud ID [59] | Claimed by order or number |
| Finds the cloud through | An untagged VLAN with DHCP and internet on its uplink [59] | Its switch port, the same way |
| Gets its site | Added to the network beforehand | After it is plugged in, singly or from a list; not in Canada and India [64] |
| Set up by hand | Core and its way to the internet; port channels; the fabric's underlay | — |

Work from the core outwards. The steps are in
[meraki-dashboard.md](meraki-dashboard.md#zero-touch-onboarding).

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | Alerts, by e-mail or webhook; topology |
| Why can this client not connect? | Client page; the automatic capture, with the Advantage tier; the log of the NAC |
| Is the Wi-Fi of this floor good enough? | Wireless health and roaming health. Experience metrics are in early access |
| Is it the network or DHCP, DNS or RADIUS? | Network services; active tests from Wi-Fi 6E and 7 access points |
| Is it the application or the network? | ThousandEyes: agents on switches are in early access; elsewhere by agents of your own |
| Is the fabric healthy? | No view found; *show* commands in the Cloud CLI |
| Who changed what last night? | Change log |
| Which switch drops the traffic? | Port statistics; NetFlow to a collector, with the Advantage tier |
| What is in the packets? | Capture on access points and switches; stored in the cloud unless shown live |

- **Three gaps:** the fabric, the quality of calls, and CPU and memory of Catalyst switches.
- **Meraki Insight is no tool for this campus.** It rates web applications, WAN links and calls from
  the traffic through an MX, Z3 or Z4, not on switches or access points, and is sold only within the
  SD-WAN Plus licence [65]. Use the wireless health functions of the dashboard and
  [ThousandEyes](thousandeyes.md#agents-on-campus-switches) instead.
- **Do not base an offer on early access.** Several functions in Cisco's brochures were in that
  state in Dec. 2026; the list is in
  [meraki-dashboard.md](meraki-dashboard.md#monitoring-and-troubleshooting).

### AI assistant

| Question for the design | Answer |
|---|---|
| What does it do? | Answers questions, investigates faults, proposes repairs |
| Does it change the network? | **Only if permitted.** As delivered, everything waits for a click. *Actions* can be allowed to repair four kinds of port and VLAN faults alone |
| Who approves? | An administrator, per change or in advance per fault and network |
| Cloud or on premises? | Cloud only |
| What does it cost? | Included in all tiers; Cisco keeps the right to charge for frequent automatic repairs |
| May it be used with strict data rules? | Open: the place of processing is not stated; ask Cisco for its *Offer Disclosure* |

- **Write into the design** which repairs may run alone; none is a good start.
- **Opt out of training in writing** if the customer wants it: the permission is on by default,
  although Cisco does not use it today for the assistant.
- **Packet captures are the sensitive part.** In the US region Cisco may train on the automatic
  ones.

Details and sources are in [meraki-dashboard.md](meraki-dashboard.md#ai-assistant).

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| Internet, or the dashboard | Clients already on; wired and wireless forwarding; logins at a RADIUS server on site | Logins through Access Manager, except by the fallbacks; configuration, monitoring, assistant. **Access points restart after 8 hours** [27] | A second internet link; ISE on site, or the fallbacks |
| The NAC | Clients already on | New clients, except by the fallbacks | RADIUS caching and critical VLAN on switches, local authentication on access points; none is on by default |
| One Campus Gateway of a cluster | Clients, over the other one | — | Two gateways, each able to carry the load |
| The whole gateway cluster | Bridged SSIDs, wired users | Tunnelled SSIDs, unless a recovery cluster exists | A recovery cluster for sites that need it |
| One spine or border switch | Everything, over the other one | — | Two of each; links to both |
| The subscription, 30 days after its end | Forwarding | Configuration, monitoring, support | A date in the customer's calendar |

- **With co-termination licences the last row is different:** the devices stop forwarding
  ([Licensing](meraki-dashboard.md#licensing)).
- **Changes just before an outage may be undone.** A device returns to its last safe configuration
  if it loses the cloud soon after a change ([High
  availability](meraki-dashboard.md#high-availability)).

Details are in [meraki-dashboard.md](meraki-dashboard.md#high-availability), [Endpoint
authentication](#endpoint-authentication), [access-manager.md](access-manager.md#high-availability)
and [meraki-campus-wlan.md](meraki-campus-wlan.md#high-availability).

## Sizing

### Site models

Cisco publishes no reference sites with numbers of users, switches and access points for this
solution. The table is this file's advice, built from the published limits of the fabric [4] and the
Campus Gateway [7]:

| Site | Design | Wireless | Tier |
|---|---|---|---|
| Many small sites | No fabric; one or two switches | Bridged | Essentials, with templates |
| One building, two tiers | No fabric; two core switches as StackWise Virtual | Bridged | Essentials; Advantage for groups |
| Several buildings, one roaming area each, up to about 300 access points | No fabric; routed between buildings | Bridged | As above |
| Campus with VRFs or groups; Layer 2 access switches stay | Fabric at distribution, up to 32 blocks | Bridged, up to 1,000 access points | Advantage |
| New campus, segmentation at every port, up to 32 closets | Fabric to the access | Bridged, up to 1,000 access points | Advantage |
| One roaming area with more than 300 access points, no need for a fabric | Three tiers, routed | Campus Gateway | Essentials; Advantage for groups |
| More than the fabric's limits **and** segmentation everywhere | Several fabrics, or SD-Access ([Site models](catalyst-campus-solution.md#site-models)) | By the design chosen | Advantage |

- **Decide by roaming area, closets and segmentation,** not by the number of users.
- **The gap** is a campus with one roaming area above 1,000 access points and a fabric. Cisco does
  not document the two together ([Open items](#open-items)).

### Fabric scale

Published by Cisco for one fabric [4]:

| | IOS XE 17.18.2 | IOS XE 17.18.5 |
|---|---|---|
| Leaf switches (distribution blocks), a stack or access switch counting as one [13] | 4 | 32 |
| Clients per distribution block | 3,000 | 10,000 |
| Layer 2 access switches, in stacks | 384 | 768 |
| Access points | 300 | 1,000 |
| Subnets | 300 | 300 |
| VRFs | 64 | 64 |

- **Routed access reaches the limit first.** Each closet uses one of the 32 leaf switches. A campus
  with more closets takes the fabric at distribution, several fabrics, or SD-Access
  ([Fabric scale](catalyst-campus-solution.md#fabric-scale)).
- **Seamless roaming in routed access** ends at the same 32 switches [13].
- **1,000 access points** is the limit most campuses meet at distribution. Do not read the table as
  a sum: Cisco gives no figure for clients in the whole fabric.
- **The figures hold for all supported switches alike;** Cisco publishes none per series. Check the
  smallest leaf against its own tables ([campus-switch.md](campus-switch.md)).
- **C9350 fabrics** need IOS XE 26.2.1, for which no separate figures exist (Dec. 2026).

### Design limits

| Limit | Value | Applies to |
|---|---|---|
| Leaf switches, access points per fabric | 32 and 1,000 [4] | IOS XE 17.18.5 |
| Clients per distribution block | 10,000 [4] | Fabric at distribution |
| Devices per dashboard network | 5,000 [66] | All types together |
| Switches per dashboard network | 400, and 8,000 ports [67] | Recommendation, for a dashboard that stays quick |
| Groups; mappings of addresses to groups | 60; 8,000 [22] | Organization |
| Rules in Access Manager | 50 [45] | More: ISE |
| VLANs per switch | 300 [18] | Fabric with Rapid PVST+ |
| VRFs | 64 in a fabric [4] | See [Scale](meraki-dashboard.md#scale) for networks without one |
| Access points per Campus Gateway cluster | 12,000, with 64,000 clients [2] | CW9800H1-MCG from release 32.2.3; the CW9800L-MCG takes 1,000 and 10,000 |
| QoS on port channels | None [59] | C9350, C9550 under cloud configuration |
| MACsec between switches | None | Cloud configuration ([Link encryption](#link-encryption)) |
| IPv6 router and DHCPv6 guard | None | Catalyst under cloud configuration ([First-hop security](#first-hop-security)) |
| Time without the dashboard | 8 hours until access points restart [27] | Every site |
| MTU on the fabric links | 9,100 bytes [18] | Transmission between buildings |

- **400 switches is met before 5,000 devices.** Divide a large campus into networks by building or
  area. Access points in several networks can still share Campus Gateways, and one fabric can span
  networks ([Transits](#transits)).
- **VLAN, VNI and address ranges** that the fabric reserves are in
  [Overlay](meraki-dashboard.md#overlay).

## Open items

- **IPv6 for users in the fabric.** The fabric guide [4] and the validated case study [12] describe
  IPv4 only. Test it, or ask Cisco, before a fabric that has to carry IPv6.
- **BGP in a VRF outside the fabric.** The BGP page limits it to the default VRF [20], while the
  fabric workflow sets BGP in each VRF [4]. Check in the dashboard whether a switch outside a fabric
  now offers it.
- **Groups on a routed border port.** Not possible when Cisco validated the design on IOS XE 17.18.2
  [12]; no later document mentions it. Use a trunk.
- **Fabric together with a Campus Gateway.** The fabric guide lists only distributed wireless [4]
  and the Campus Gateway guides do not mention the fabric. Ask Cisco before proposing both. Also in
  [meraki-campus-wlan.md](meraki-campus-wlan.md#open-items).
- **Tier of access switches in a network of their own.** The documents do not say whether Layer 2
  switches below the fabric may sit in another dashboard network at Essentials. Ask Cisco where the
  price matters.
- **Automatic repair by *Actions*, and data of the AI Assistant.** Cisco's pages disagree on the
  release state, and none names the place of processing; see
  [meraki-dashboard.md](meraki-dashboard.md#open-items).
- **DSCP inside the fabric, and queues on Catalyst switches.** Not documented for cloud
  configuration; see [meraki-campus-switch.md](meraki-campus-switch.md#open-items).
- **Reference sites.** None with numbers of users or access points was found.

## References

[1] "General Licensing FAQs," Cisco Meraki Documentation, updated Sep. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/General_Licensing_Information/General_Licensing_FAQs (accessed 2026-12-23). Verification: "Licensing tiers"; "Licensing and hardware".

[2] "Campus Gateway Deployment Guide," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Campus_Gateway_Deployment_Guide (accessed 2026-12-23). Verification: "Scale and throughput"; "Licensing requirements"; "RADIUS-based SSID and Campus Gateway as a RADIUS proxy".

[3] "Selecting Management Mode for Next Gen Hardware with Unified Licenses," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Selecting_Management_Mode_for_Next_Gen_Hardware_with_Unified_Licenses (accessed 2026-12-23). Verification: "Supported Device Management Mode Per Product Class".

[4] "Cloud Managed EVPN Fabric Technical Guide," Cisco Meraki Documentation, updated Dec. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud_Managed_EVPN_Fabric_Technical_Guide (accessed 2026-12-23). Verification: "Cloud Fabric wired support matrix"; "Cloud Fabric wireless support matrix"; "Software and service requirements"; "Fabric scale"; "Fabric design options"; "Distributed wireless with fabric"; "Fabric roles"; "Multi-role configurations"; "Release support"; "Fabric handoff"; "Network segmentation"; "Fabric Overlay routing"; "DHCP relay for Overlay subnets"; "Cisco Identity Services Engine" (named VLANs); "Fabric creation workflow".

[5] "Subscription - MS Licensing," Cisco Meraki Documentation, updated Sep. 11, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MS_Licensing (accessed 2026-12-23). Verification: "Features Highlights". BGP and VRF at the Enterprise tier: "Cloud Configuration: Release Versions and Highlights", "Features in 17.18.1".

[6] "Adaptive Policy Overview," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Overview (accessed 2026-12-23). Verification: "Identity Classification and Propagation"; "Policy Configuration" (default, one direction); "Adaptive Policy Requirements"; "Policy Enforcement Workflow".

[7] "Campus Gateway Design and Best Practice Guide," Cisco Meraki Documentation, updated Jul. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Campus_Gateway_Design_and_Best_Practice_Guide (accessed 2026-12-23). Verification: "Recommended design principles"; "Architecture components"; "How is Campus Gateway different from MX?".

[8] "Subscription - MR Licensing," Cisco Meraki Documentation, updated Nov. 24, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MR_Licensing (accessed 2026-12-23). Verification: "Features Highlights", the Cisco Spaces rows.

[9] "Meraki End-of-Life (EOL) Products and Dates," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/End-of-Life_Notices/Meraki_End-of-Life_(EOL)_Products_and_Dates (accessed 2026-12-23). Verification: "Switches (MS)"; "Security: Systems Manager (SM)".

[10] "Meraki Systems Manager EOL Migration," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/SM_-_Endpoint_Management/Product_Information/Meraki_Systems_Manager_EOL_Migration (accessed 2026-12-23). Verification: the introduction.

[11] "Cisco Access Manager Release Notes," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Product_Information/Cisco_Access_Manager_Release_Notes (accessed 2026-12-23). Verification: "Cisco Access Manager General Availability".

[12] "Cloud Fabric Cisco Validated Case Study," Cisco, updated Jul. 29, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cloud-fabric-cisco-validated-case-study.html (accessed 2026-12-23). Tested on IOS XE 17.18.2. Verification: "Border-on-spine topology"; "Fabric Overlay(s)"; "DHCP considerations"; "Fabric design best practices"; "Dot1x/Trustsec/Adaptive policy" and its note; "MTU considerations"; "Underlay network IP and VLAN"; "Multiple VRFs".

[13] "Cloud Fabric (BGP EVPN VXLAN Fabric)," Cisco Meraki Documentation, updated Oct. 27, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud_Fabric_(BGP-EVPN_VXLAN_Fabric) (accessed 2026-12-23). Verification: "Fabric at the Access Layer with Routed Access" (current scale, wireless design); "Scale and capacity".

[14] "EVPN Multi-Homing - Cloud Managed Fabric," Cisco Meraki Documentation, updated Nov. 19, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/EVPN_MultiHoming_-_Cloud_Managed_Fabric (accessed 2026-12-23). Verification: "Supported hardware"; "Deployment and upgrade recommendations"; "Configure the EVPN-MH peer settings". StackWise as the other way: [4], "Release support".

[15] "Cloud Configuration: Release Versions and Highlights," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview/Cloud_Configuration%3A_Release_Versions_and_Highlights (accessed 2026-12-23). Verification: "Features in 17.18.1" (StackWise Virtual); "Additional Features in 26.1.2" (management port).

[16] "Cloud Managed IOS XE VRRP Overview," Cisco Meraki Documentation, updated Nov. 9, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud_Managed_IOS_XE_VRRP_Overview (accessed 2026-12-23). Verification: "Supported Models and Firmware Requirements"; the note under "Enabling VRRP".

[17] "EVPN Multihoming - Non-Fabric," Cisco Meraki Documentation, updated Nov. 9, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/EVPN_Multihoming_-_Non-Fabric (accessed 2026-12-23). Verification: the note at the top (Beta/EFT); its software section calls the feature generally available with 17.18.5.

[18] "Cloud-Managed EVPN Fabric Installation // Lab Guide," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud-Managed_EVPN_Fabric_Installation_%2F%2F_Lab_Guide (accessed 2026-12-23). Verification: "Network Switch Settings in Dashboard" (RPVST+ and 300 VLANs); "What's Next" (validated design for several sites).

[19] "VRF," Cisco Meraki Documentation, updated Dec. 11, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Layer_3_Switching/VRF (accessed 2026-12-23). Verification: "VRF Overview"; "Adding OSPF to a VRF".

[20] "BGP Routing for Cloud Management with IOS XE," Cisco Meraki Documentation, updated Dec. 3, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/BGP_Routing_for_Cloud_Management_with_IOS_XE (accessed 2026-12-23). Verification: "Supported Address Families and VRFs" (phase 1: default VRF; several VRFs in a later phase).

[21] "Adaptive Policy MS Configuration Guide," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_MS_Configuration_Guide (accessed 2026-12-23). Verification: "Adaptive Policy Classification Order of Operation"; "Adaptive Policy SGT Propagation Configuration"; "VLAN-Based SGT Assignment"; "RADIUS-Based Assignment"; the note on aggregates in the overview.

[22] "Adaptive Policy Configuration Guide," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Configuration_Guide (accessed 2026-12-23). Verification: "Hardware, licensing, and software requirements"; "Creating or editing user groups"; "Creating Custom ACLs"; "Scaling Considerations".

[23] "Deploying Catalyst Switches as the Core of a Meraki Adaptive Policy Switching Network," Cisco Meraki Documentation, updated Sep. 24, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Deploying_Catalyst_Switches_as_the_Core_of_a_Meraki_Adaptive_Policy_Switching_Network (accessed 2026-12-23). Verification: "Topology Requirements"; "IOS-XE Trunk Port Configuration"; "Meraki Uplink Configuration".

[24] J. Tiwari, "ISE and Meraki Integration for the SGT Policy," Cisco Community, Jan. 18, 2024. [Online]. Available: https://community.cisco.com/t5/security-knowledge-base/ise-and-meraki-integration-for-the-sgt-policy/ta-p/4994519 (accessed 2026-12-23). Written for ISE 3.2 patch 1 by a Cisco employee. Verification: "Limitation".

[25] "Multi-Network Deployment Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Multi-Network_Deployment_Guide (accessed 2026-12-23). Verification: "Deployment Overview"; "Scale"; "Roaming Domains".

[26] "Migration of a Cisco 9800 Wireless LAN Controller deployment to Cloud Managed – Design Best Practices," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Migration_of_a_Cisco_9800_Wireless_LAN_Controller_deployment_to_Cloud_Managed_Design_Best_Practices (accessed 2026-12-23). Verification: section 2.1 (centralized or distributed); 4.4, "Multicast and mDNS"; 7.1, "Fast Roaming Recommendations".

[27] "Troubleshooting Lost Connectivity to Cisco Meraki Cloud," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Troubleshooting/Behavior_during_Connection_Loss_to_Cisco_Meraki_Cloud (accessed 2026-12-23). Verification: "Troubleshooting MR access point connectivity issues".

[28] "Automatic Frequency Coordination," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Automatic_Frequency_Coordination (accessed 2026-12-23). Verification: "AFC Operation".

[29] "RRM: Radio Resource Management for Wi-Fi Channel and Power Management," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/Auto_RF%3A__Wi-Fi_Channel_and_Power_Management (accessed 2026-12-23). Verification: the note on AutoRF and RRM; "RF Metrics" (every 30 minutes); "TPC - Transmit Power Control"; "RRM setting survivability upon AP failure or down".

[30] "Cisco Campus Gateway Data Plane Encryption Configuration Guide," Cisco Meraki Documentation, updated Jul. 30, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Cisco_Campus_Gateway_Data_Plane_Encryption_Configuration_Guide (accessed 2026-12-23). Verification: "Overview and Purpose".

[31] "NAT Mode with Meraki DHCP," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Client_Addressing_and_Bridging/NAT_Mode_with_Meraki_DHCP (accessed 2026-12-23). Verification: "Client Addressing in NAT mode with Meraki DHCP"; "Common Problems" (roaming).

[32] "Client Balancing," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Client_Balancing (accessed 2026-12-23). Verification: "Information Exchange" (broadcast on UDP 61111).

[33] "Wireless Layer 3 Roaming Best Practices," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_Layer_3_Roaming_Best_Practices (accessed 2026-12-23). Verification: "Distributed Layer 3 Roaming"; "Tunneling" (no encryption of data, no 802.11r).

[34] "Roaming Technologies," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Roaming_Technologies (accessed 2026-12-23). Verification: "802.11r".

[35] "MR Firewall Rules," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/MR_Firewall_Rules (accessed 2026-12-23). Verification: the introduction; "Layer 3 Firewall Rules"; "Layer 7 Firewall Rules".

[36] "How to Create and Apply Group Policies," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/How-Tos/Creating_and_Applying_Group_Policies (accessed 2026-12-23). Verification: "Best practices and limitations"; the tables of features and methods per platform; "By device type".

[37] "Adaptive Policy MR Configuration Guide," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_MR_Configuration_Guide (accessed 2026-12-23). Verification: "Configuration for Static Group Assignment"; "Configuration for RADIUS assignment"; "Configuration for Group policy-based SGT assignment" (priorities, roaming).

[38] "AI-RRM," Cisco Meraki Documentation, updated Oct. 25, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/AI_-_RRM (accessed 2026-12-23). Verification: "Benefits of AI-RRM" (14 days); "How to enable AI-RRM"; "Flexible Radio Assignment"; "AI Channel Planning"; "Busy Hour".

[39] "Meraki Wireless for Enterprise Best Practices - RF Design," Cisco Meraki Documentation, updated Oct. 12, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices_-_RF_Design (accessed 2026-12-23). Verification: "Design Solutions".

[40] "MR Radio Turned Off (Deep Sleep)," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/MR_Radio_Turned_Off_(Deep_Sleep) (accessed 2026-12-23). Verification: whole page.

[41] "Location Deployment Guidelines," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Location_Deployment_Guidelines (accessed 2026-12-23). Verification: "Design - For Wi-Fi, BLE, and MQTT location"; "For BLE based location".

[42] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: "MR 32.2.X Firmware Features" (UWB).

[43] "IoT Radio Settings," Cisco Meraki Documentation, updated Oct. 21, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/IoT_Radio_Settings (accessed 2026-12-23). Verification: "Overview" (one role per access point, early access).

[44] "Sensor Connect on Meraki - Deployment Guide," Cisco Meraki Documentation, updated Oct. 23, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Sensor_Connect_on_Meraki_-_Deployment_Guide (accessed 2026-12-23). Verification: "Hardware and Firmware Requirements"; "License Requirements"; "Coexistence"; "Deploying Sensor Connect" (beta).

[45] "Access Manager," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager (accessed 2026-12-24). Verification: "Access Rules"; "Authentication"; "Authorization" (no CoA); "Clients (Endpoints)"; "Unified Endpoint Management (UEM)"; "Devices"; "Switch Port Access Policies"; "Scale".

[46] "Cisco Access Manager Deployment Guide," Cisco Meraki Documentation, updated Nov. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Design_and_Configure/Cisco_Access_Manager_Deployment_Guide (accessed 2026-12-24). Verification: "Monitored vs Enforced"; "Use for Extended Local Authentication" in the certificate settings; "Guest Wireless".

[47] "Cisco Access Manager: Licensing and Ordering Guide," Cisco, updated Apr. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/access-manager/access-manager-licensing-og.html (accessed 2026-12-23). Verification: sections 2.3 and 2.4.

[48] "Change of Authorization with RADIUS (CoA) on MS Switches," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/Change_of_Authorization_with_RADIUS_(CoA)_on_MS_Switches (accessed 2026-12-24). Verification: "Use Cases"; "Dynamic Authorization Port Settings".

[49] "Change of Authorization with RADIUS (CoA) on MR Access Points," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Change_of_Authorization_with_RADIUS_(CoA)_on_MR_Access_Points (accessed 2026-12-24). Verification: "CoA Considerations and Requirements"; "Dynamic Authorization Port Settings"; "CoA Request"; "Roaming with CoA".

[50] "Configuring RadSec (MR)," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MR_RadSec (accessed 2026-12-24). Verification: "Overview"; "Certificates"; "Enable RadSec for SSID" (port 2083).

[51] "MS Switch Access Policies (802.1X)," Cisco Meraki Documentation, updated Nov. 3, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/MS_Switch_Access_Policies_(802.1X) (accessed 2026-12-24). Verification: "Authentication Modes" (open mode); "Host Modes"; "RADIUS Caching for MS390 and C9300-M"; "Access Policy Types"; "Change of Authorization (CoA)"; "Other RADIUS Features"; "Apply Access Policy to Switch Ports".

[52] "Meraki Local Authentication - MR 802.1X," Cisco Meraki Documentation, updated Dec. 1, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Meraki_Local_Authentication_-_MR_802.1X (accessed 2026-12-24). Verification: "Overview"; "Requirements"; "Supported Authentication Types"; "Extended Local Authentication".

[53] "Device Posturing using Cisco ISE," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Device_Posturing_using_Cisco_ISE (accessed 2026-12-24). Verification: whole page.

[54] "Network Access Control Capabilities of Network Devices with Cisco Identity Services Engine," Cisco, revised Sep. 24, 2025. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/nad_capabilities/nad_capabilities_with_ise.pdf (accessed 2026-12-24). Verification: Table 6, "Cisco Meraki access control capabilities with Cisco ISE".

[55] "MACsec Support for Access Points," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MACsec_Support_for_MR_Acces_Points (accessed 2026-12-24). Verification: "Supported hardware"; "Access switch compatibility"; "Authentication methods"; "Cipher suites"; "Fail-safe behavior".

[56] "Adaptive Policy for MX/Z Platforms," Cisco Meraki Documentation, updated Nov. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_for_MX%2F%2FZ_Platforms (accessed 2026-12-23). Verification: "Functionality Breakdown" (AutoVPN transport); "AutoVPN transport".

[57] "MS Switch Quality of Service Defined," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/MS_Switch_Quality_of_Service_Defined (accessed 2026-12-24). Verification: "How does QoS work?" (six weighted queues, all traffic in queue 0 without QoS); "How is DSCP tagging handled?" (rules, trust after the first rule, DSCP 46 in queue 3 by the default map).

[58] "Traffic and Bandwidth Shaping," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/Traffic_and_Bandwidth_Shaping (accessed 2026-12-24). Verification: "Bandwidth Shaping"; "Traffic Shaping" (default rules, four rules of your own, order); "Splash Page Authentication with Traffic Shaping".

[59] "Cisco C9000 Smart Switch Onboarding Guide," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Install_and_Get_Started/Installation_Guides/Cisco_C9000_Smart_Switch_Onboarding_Guide (accessed 2026-12-24). Verification: "Prerequisites to Onboard to Dashboard" (note on QoS for port channels); "Onboarding Flow".

[60] "How to Configure Next-Gen Traffic Analytics With NBAR Integration," Cisco Meraki Documentation, updated Sep. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/How_to_Configure_Next-Gen_Traffic_Analytics_With_NBAR_Integration (accessed 2026-12-24). Verification: "Overview"; "Hardware and software requirements"; "How NBAR is enabled per platform"; "Template and group policy support"; "Disable NBAR validation logic to add Wi-Fi 5 or older APs".

[61] "Wireless QoS and Fast Lane," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wireless_QoS_and_Fast_Lane (accessed 2026-12-24). Verification: "Fast Lane"; "Traffic Shaping Rules"; "Default Downstream QoS"; "Default Upstream QoS"; "Queuing on Meraki MR Access Points".

[62] "Hybrid Campus LAN Design Guide (CVD)," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Deployment_Guides/Hybrid_Campus_LAN_Design_Guide_(CVD) (accessed 2026-12-24). Verification: "Quality of Service" (class table); "Configure QoS in your Campus LAN" (default traffic shaping rules).

[63] "Wireless VoIP QoS Best Practices," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_VoIP_QoS_Best_Practices (accessed 2026-12-24). Verification: "Wireless Voice Best Practices"; "PCP, DSCP, and WMM mapping"; "Apple iPhones" (group policy with traffic shaping rules).

[64] "AP Zero Touch Deployment," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/AP_Zero_Touch_Deployment (accessed 2026-12-24). Verification: the note on clusters; "Prerequisites"; "Deploy new APs"; "Replace existing APs"; "Provisioning via a CSV file".

[65] "Meraki Insight Introduction," Cisco Meraki Documentation, updated Jul. 6, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/Product_Information_and_Configuration/Meraki_Insight_Introduction (accessed 2026-12-24). Verification: "Licensing"; the supported devices; the FAQ.

[66] "Meraki Cloud Sizing and Scaling Considerations and Best Practices," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Cloud_Sizing_and_Scaling_Considerations_and_Best_Practices (accessed 2026-12-23). Verification: "Device Limits".

[67] "Meraki Campus LAN; Planning, Design Guidelines and Best Practices," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Architecture_and_Best_Practices/Meraki_Campus_LAN%3B_Planning%2C_Design_Guidelines_and_Best_Practices (accessed 2026-12-24). Verification: "Oversubscription and QoS"; "Meraki Switches per Dashboard Network".

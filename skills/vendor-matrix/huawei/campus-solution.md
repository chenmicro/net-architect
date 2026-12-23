# Huawei CloudCampus Solution

**Scope: Huawei's on-premises campus solution, the High-Quality 10 Gbps CloudCampus Solution
V100R026C00, managed by iMaster NCE-Campus V300R026C00** [1], checked Dec. 23, 2026. The file covers
the business model, the components and their files, the LAN (overlay, fabric roles by level, virtual
networks, wired policy enforcement, data center handoff), the WLAN (control model, forwarding,
fabric wireless, roaming, wireless policy enforcement, RF optimization, power saving, location,
IoT), NAC (deployment, how policy reaches the devices, policy model), Security (endpoint
authentication to threat containment), application experience (recognition to policy), O&M
(management platform, zero-touch onboarding, monitoring) and sizing (site models, fabric scale,
design limits). It follows the solution layout in
[campus-network.md](../../scenarios/campus-network.md#solution-file); a section is added when it has
been studied. Each product has its own file, listed in [Components](#components); see the [Huawei
hub](huawei.md) for other product lines.

Left out: cloud-managed campuses, except as a licence and deployment model; production (OT)
campuses; SD-WAN and SASE.

## Business model

On premises, Huawei sells the solution under a global perpetual licence with Software
Subscription and Support (SnS), in one of two modes [1]:

- **N1 mode**: licences for iMaster NCE-Campus, iMaster NCE-CampusInsight and the network devices
  are packed into packages bought with the devices. Large on-premises enterprises are the usual
  case.
- **A-la-carte mode**: the NCE-Campus, CampusInsight and device licences are bought separately, by
  function.

**The fabric needs the upper tier.** Automatic virtual network management and free mobility
come with the N1 Advanced packages, not with Foundation; the packages, the MSP and public cloud
models and what happens at expiry are in [nce-campus.md](nce-campus.md#licensing). The switch side
of the VXLAN licence is in [campus-switch.md](campus-switch.md#access). NCE-Campus deducts one
virtual network automation licence for each core or aggregation device given a fabric role,
counting every member of a stack [1].

**Services included in the N1 packages** [1]:

| Service | Foundation | Advanced | Otherwise |
|---|---|---|---|
| Network access control (NCE-Campus access management) | Included | Included | Capacity add-on; see [nce-campus.md](nce-campus.md#licensing) |
| Free mobility, automatic VN management | — | Included | A-la-carte function licences |
| Network analysis (iMaster NCE-CampusInsight) | Basic network analysis | Adds application analysis, energy analysis, the Wi-Fi optimization agent and intelligent radio calibration | Its own function licences |
| Wireless location (CampusInsight) | — | — | Add-on package |

## Components

| Component | Role in the solution | Release matched to the solution [1] | File |
|---|---|---|---|
| iMaster NCE-Campus | Controller: configuration, fabric automation, user admission (built-in RADIUS and Portal servers), policy, monitoring | V300R026C00 | [nce-campus.md](nce-campus.md) |
| iMaster NCE-CampusInsight | Analyzer: client, network and application experience | V100R026C00 | [campusinsight.md](campusinsight.md) |
| CloudEngine S switches | Border, edge and extended access nodes; native WAC | V600R026C00 | [campus-switch.md](campus-switch.md) |
| AirEngine WACs and APs | Standalone controllers and Fit APs | V600R026C00 and V200R026C00 | [campus-wlan.md](campus-wlan.md) |
| HiSecEngine USG | Firewall at the campus egress | V600R026C00 | [hisecengine-usg.md](hisecengine-usg.md) |
| AR routers | Egress of headquarters or branches of small and midsize enterprises | V600R026C00 | — |
| HiSec Endpoint | Endpoint agent: 802.1X, compliance check, antivirus | V100R026C00 | [hisec-endpoint.md](hisec-endpoint.md) |
| WLAN Planner, CloudCampus APP | AP planning in the cloud; importing device information on site | — | — |

DHCP is not among them: neither the controller nor the analyzer provides a DHCP server, so the
campus needs its own [1].

## Feature names

The vendor's own names for its features, so that a name from a brochure or a tender can be found.
The sources are in the linked sections.

| Area | Name | What it is | Where |
|---|---|---|---|
| Licensing | N1 mode | Licence packages for devices, controller and analyzer | [Business model](#business-model) |
| LAN | Free mobility | Policy by security group instead of address | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | IP-Group | Address-to-group entries for a device that did not authenticate the user | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | Policy association | An extended node enforces admission for the edge node above | [Wired policy enforcement](#wired-policy-enforcement) |
| LAN | CSS, M-LAG | Two switches run as one; two switches share link aggregations | [Chassis ladder](campus-switch.md#chassis-ladder) |
| LAN | Remote unit (RU) | Port extension of a central switch | [Access](campus-switch.md#access) |
| WLAN | Native WAC | WLAN controller inside a switch | [Control model](#control-model) |
| WLAN | Leader AP | An access point that controls a small site | [Access controllers](campus-wlan.md#access-controllers) |
| WLAN | Navi AC | A central controller that takes the guest traffic | [Forwarding](campus-wlan.md#forwarding) |
| WLAN | Smart roaming, AI roaming | Moves sticky clients; predicts the move from the client's profile | [Roaming](campus-wlan.md#roaming) |
| WLAN | ASFN | All access points look like one, so clients never roam | [Roaming](campus-wlan.md#roaming) |
| WLAN | Zero-roaming systems | One radio set feeds many rooms | [Zero-roaming systems](campus-wlan.md#zero-roaming-systems) |
| WLAN | Radio calibration, big-data calibration | Channel, width and power, with a forecast from CampusInsight | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | iCSSR | Access points on one channel coordinate, for wide channels in dense sites | [RF optimization](campus-wlan.md#rf-optimization) |
| WLAN | Wi-Fi optimization agent | Tunes the radio network, with or without approval | [AI assistant](campusinsight.md#ai-assistant) |
| WLAN | CSI sensing | Detects people from the Wi-Fi channel | [Power saving](campus-wlan.md#power-saving) |
| Security | PPSK, DPSK, RPSK | One Wi-Fi key per device, kept on the WAC or on the RADIUS server | [WLAN security](campus-wlan.md#wlan-security) |
| Security | Wi-Fi Shield | Jamming signal that stops eavesdropping | [WLAN security](campus-wlan.md#wlan-security) |
| Security | iGuard | An access point model with Wi-Fi Shield | [WLAN security](campus-wlan.md#wlan-security) |
| Security | Terminal identification | Classifies endpoints | [Endpoint identification](campus-switch.md#endpoint-identification) |
| Security | SmartAD, terminal anti-spoofing | Learns the traffic of simple endpoints and reports what departs from it | [Threat containment](campus-switch.md#threat-containment) |
| Security | HiSec Endpoint | Endpoint agent: 802.1X, compliance check, antivirus | [hisec-endpoint.md](hisec-endpoint.md) |
| Application | SAC | Recognises applications | [Application recognition](campus-switch.md#application-recognition) |
| Application | Intelligent multimedia scheduling | Sends voice and video first on Wi-Fi | [Queuing and scheduling](campus-wlan.md#queuing-and-scheduling) |
| Application | VIP users, FastPass | Reserved airtime and time slices for named users | [Queuing and scheduling](campus-wlan.md#queuing-and-scheduling) |
| Application | Intelligent HQoS | Scheduling template per user group | [Application policy](nce-campus.md#application-policy) |
| Application | Key Service Assurance | One page for recognition, policy and measurement | [Application policy](nce-campus.md#application-policy) |
| O&M | iPCA 2.0 | Measures loss and delay of real packets, hop by hop | [Application quality](campusinsight.md#application-quality) |
| O&M | iFlow | Quality of TCP flows, measured on the switch | [Application recognition](campus-switch.md#application-recognition) |
| O&M | AQM | Simulated tests from the switch to a server | [Application recognition](campus-switch.md#application-recognition) |
| O&M | Packet Event | Gives the reason for a drop on the switch | [Application recognition](campus-switch.md#application-recognition) |
| O&M | Digital map | Sites, devices, links and users on one map | [Features](nce-campus.md#features) |
| O&M | Network O&M Copilot, Aico, NetMaster | The assistant, its name on screen, and its server | [AI assistant](#ai-assistant) |

## LAN

### Overlay

- **Control plane:** BGP EVPN ([evpn.md](../../techniques/evpn.md)), with route reflectors that
  NCE-Campus can place and configure [1].
- **Data plane:** VXLAN ([vxlan.md](../../techniques/vxlan.md)) over an OSPF underlay [1].
- **Policy plane:** security groups (free mobility). Between edge nodes the VXLAN header carries
  the user's group [1]; see [Wired policy enforcement](#wired-policy-enforcement).

**Where the gateway sits** decides the design [1]:

| Fabric type | User gateway | Border nodes | Use |
|---|---|---|---|
| Distributed gateway | Wired users on the edge nodes, wireless users on the border | Several, up to eight | Recommended for large and midsize campuses |
| Centralized gateway | Border only; all inter-subnet and external traffic passes it | One only | Also carries VLAN-based virtual networks; the only type that allows a combined border and edge on one switch, for a small branch |
| Layer 2 VXLAN | Outside the fabric (a BRAS, for example) | Hands segments off at Layer 2 | Campuses whose gateway already exists elsewhere |

**How far VXLAN reaches** [1]:
- **Core to aggregation:** the most used in Huawei's projects. The access switches stay Layer 2
  extended nodes, so they need no VXLAN and can be A2.
- **Core to access:** every access switch is an edge node, so the access layer is A3 and
  aggregation is transparent.

How NCE-Campus builds the underlay and the EVPN control plane is in
[nce-campus.md](nce-campus.md#overlay).

### Fabric roles by level

Levels are the [switch levels](../../scenarios/campus-network.md#switch-levels); the series that
support VXLAN are in the gate tables of [campus-switch.md](campus-switch.md#access).

| Role | Level | What it does | Design rules |
|---|---|---|---|
| Border node | Core: D, C or chassis | Exit of the fabric; gateway of wireless users with a distributed gateway, of all users with a centralized one [1] | Stack, M-LAG or several independent nodes. Several borders share the load, or run active/standby per device or per service with at most two active egress devices [1] |
| Edge node | Aggregation (D, C or chassis) or access (A3) | VXLAN tunnel endpoint; gateway of wired users with distributed gateways [1] | Stack or M-LAG [1] |
| Transparent node | Aggregation or regional aggregation | Routes between border and edge; no VXLAN [1] | Must join the fabric if policy association crosses it [1] |
| Extended access node | Access, A1 or A2 | Layer 2 extension of an edge node over VLANs [1] | At most two layers below an edge node with automation [1]; third-party switches can take the role [1] |
| Border and edge combined | One switch | Single-device fabric [1] | Centralized gateway only; cannot be switched off once enabled [1] |
| Wireless controller | At the border | Standalone WAC off-path at the border, or the border's own native WAC [1] | Standalone preferred; native for smaller campuses. Tunnel forwarding is recommended for roaming between edge nodes [1] |

Fixed access switches must run in AS mode and fixed aggregation and core switches in parent mode,
or NCE-Campus fails to deliver policy association and the fabric [1].

### Virtual networks

- **What a VN is.** Each service virtual network is a VRF with its own subnets and external
  networks. The one default VN per fabric serves clients before they authenticate [1].
- **Isolation.** VNs are isolated by default. Border nodes can connect two Layer 3 VNs, for all or
  chosen subnets, where the security requirement is low. The connection is not transitive, and
  the default VN cannot take part [1]. To filter between VNs, use an exclusive egress to a
  firewall ([Data center handoff](#data-center-handoff)).
- **How endpoints map to a VN.** By static VLAN, by the VLAN or VLAN pool that authentication
  returns, or by SSID for wireless; the edge maps the VLAN to a bridge domain [1].
- **Traffic inside a subnet.** Distributed gateways isolate access ports at Layer 2 by default.
  Without proxy ARP/ND, two endpoints of one subnet on the same edge node cannot reach each
  other [1].

The pools, and the gateway mode that decides how many host routes each switch holds, are in
[nce-campus.md](nce-campus.md#virtual-networks).

### Wired policy enforcement

Micro segmentation is called **free mobility**: policy is written between groups, not addresses
[1].

- **How an endpoint gets its group.** NCE-Campus returns a security group in the authorization
  result. Servers are placed in security groups or resource groups by static address; resource
  groups may hold overlapping addresses and serve as policy destinations [1].
- **Where policy is enforced.** On the policy enforcement point, which must know the group of both
  the source and the destination. In a VXLAN campus the edge nodes usually authenticate and
  enforce [1].
- **How the group travels** [1]:
  - Between edge nodes, in the VXLAN header; no subscription is needed.
  - To an enforcement point that did not authenticate the user, as IP-Group entries (address to
    group) that NCE-Campus pushes to devices that subscribe.
- **Cases that need the subscription** [1]:
  - A standalone WAC off-path at the border. The WAC with Fit APs does not support free mobility,
    so the core or border switch enforces. The policy matrix must use the "Site" scenario; with
    the "VXLAN fabric" scenario it has no effect.
  - M-LAG aggregation. Authentication belongs on the access switches below, and the M-LAG pair
    enforces.
- **Limits** (V300R026C00) [1]:
  - Free mobility: IPv4 only. NCE-Campus pushes no IPv6 IP-Group entries.
  - Devices must be managed over NETCONF; free mobility over SNMP is not supported.
  - Viewing traffic in the policy matrix needs CampusInsight, and enforcement and authentication
    points on switches with V600R026C00 or later.

**Policy association** lets an extended node enforce admission for the edge node that
authenticates, over a CAPWAP tunnel between the two [1]. It is not supported when M-LAG members are
the authentication points [1]. Whether it works with VXLAN from core to aggregation is
unresolved; see [Open items](#open-items). The switch series and their limits are in
[campus-switch.md](campus-switch.md#wired-policy-enforcement).

### Data center handoff

The border node hands virtual networks to an external network in one of three ways [1]:

| Egress | VRF on the border | Use |
|---|---|---|
| Layer 3 shared | Traffic of several VNs leaves through one shared VRF | Data center or internet access without a VRF per VN on the peer; the peer then routes between VNs unless it filters |
| Layer 3 exclusive | Each VN keeps its own VRF; one external network per VN | One virtual firewall or MPLS VPN per VN |
| Layer 2 shared | No gateway in the fabric | An external gateway |

- **Routing:** static, BGP or OSPF. With VBDIF interfaces on dual borders, used when the
  firewalls run VRRP in a square topology, only static routes can be configured [1].
- **Policy toward the data center:** enforced on the campus side, usually on the core switch,
  against resource groups that list the data center's addresses [1].

## WLAN

The WAC's and AP's own behaviour is in [campus-wlan.md](campus-wlan.md); this part holds what the
solution adds.

### Control model

- **On premises, the APs are Fit APs** under a WAC: a standalone WAC beside the core or border switch,
  or the native WAC in that switch [1]. Cloud APs are left out with the cloud-managed campus.
- **Which one.** Standalone is preferred; the native WAC suits smaller campuses. No baseline
  uses a native WAC above 10,000 clients (see [Site models](#site-models)). What decides it is
  concurrent authentication, wireless throughput, roaming and AP management load [1].
- **Which model.** In the baselines, the AirEngine 9700-M1 from 2,000 to 10,000 clients and the
  9703-H at 30,000; one group of AC6805 WACs for fewer than 3,600 APs. At most four groups of two
  WACs in hot standby [1].
- **Configuration.** NCE-Campus monitors the WACs but cannot configure all their functions: set up the
  WLAN on the WAC's web system or CLI [1].

The models, their scale, latency and high availability are in
[campus-wlan.md](campus-wlan.md#access-controllers).

### Forwarding

Tunnel forwarding is recommended for roaming between edge nodes [1]. Check two things on the path:
- The access switches S5735-L-V2 and S5735-S-V2 cannot measure CAPWAP packets in band, so experience
  is not visible with tunnel forwarding. Choose the S5755-H or S5732-H-V2, or direct forwarding [1].
- With direct forwarding the client enters the network at the access switch, not at the border, so the
  design below does not apply.

The modes and service survival are in [campus-wlan.md](campus-wlan.md#forwarding).

### Fabric wireless

The APs are not part of the VXLAN fabric: their traffic reaches the border in CAPWAP.

| Step | Distributed gateway fabric [1] |
|---|---|
| AP to WAC | CAPWAP in a wireless management VLAN that runs from the access switch to the border node, which is its gateway |
| WAC to fabric | The border node maps the service VLAN to the virtual network |
| Gateway | On the border node for wireless clients, on the edge nodes for wired ones |
| Authentication | On the WAC for wireless, on the edge nodes for wired |
| Policy | On the border node with a standalone WAC; see [Wireless policy enforcement](#wireless-policy-enforcement) |

- **What this means for size.** All wireless traffic, its gateways and its policy sit on the border
  nodes and the WACs, however many edge nodes there are. Size those two for the total wireless load.
- **WAC pair.** The border port to a WAC is isolated by default, so two WACs that run VRRP need a direct
  link [1].
- **VLANs.** Keep the wireless management VLAN and the VLAN of policy association apart [1].

### Roaming

With tunnel forwarding, the client's gateway stays on the border node wherever it roams, so a move
between edge nodes is not a roam for the fabric. The design question is only between WACs: keep a
building or a walking area on one WAC pair, and plan Layer 2 roaming between pairs. Mobility
groups, 802.11r and AI roaming are in [campus-wlan.md](campus-wlan.md#roaming).

### Wireless policy enforcement

The same security groups as for wired clients; see
[Wired policy enforcement](#wired-policy-enforcement). The enforcement point differs [1]:
- **Standalone WAC:** the core or border switch, with IP-Group subscription and the "Site" scenario
  in the policy matrix. Traffic between two clients of one WAC reaches it only with Layer 2
  isolation on the WAC.
- **Native WAC, VLAN campus:** the core switch.
- **Native WAC, VXLAN campus:** unresolved; see
  [campus-wlan.md](campus-wlan.md#open-items).

The WAC settings are in [campus-wlan.md](campus-wlan.md#wireless-policy-enforcement).

### RF optimization

The WAC calibrates channel, width and power. iMaster NCE-CampusInsight adds a forecast from the
day's data; intelligent radio calibration and the Wi-Fi optimization agent come with the N1 Advanced
packages (see [Business model](#business-model)). Details are in
[campus-wlan.md](campus-wlan.md#rf-optimization).

### Power saving

- **AP sleep** is planned by CampusInsight from client history and applied to the APs: 80 to 90
  percent less energy for a sleeping AP, back within one minute; all of it when the PoE port is
  turned off too [1]. Energy analysis comes with the N1 Advanced packages.
- **IoT gateways stay on.** CampusInsight leaves out the APs it recognizes as such [1].
- **Beyond the network.** APs that sense people (CSI) can drive lighting and air conditioning
  through a third-party system; Huawei recommends acting after 15 minutes without anyone [1].

Details are in [campus-wlan.md](campus-wlan.md#power-saving).

### Location

CampusInsight computes client heatmaps, visitor flow and the position of rogue APs, with the wireless
location add-on. Tag, badge and wayfinding services need a third-party location or IoT server. The
methods and AP layout are in [campus-wlan.md](campus-wlan.md#location).

### IoT

The APs carry BLE, ZigBee, RFID and NearLink and hand the data straight to a third-party IoT
server; neither the WAC nor NCE-Campus is in the data path. Details are in
[campus-wlan.md](campus-wlan.md#iot).

## NAC

### Deployment

The NAC is part of iMaster NCE-Campus: its RADIUS and Portal servers, with optional authentication
components on the campuses. Models and numbers are in [nce-campus.md](nce-campus.md#deployment-models).

**What this means for a design:** the controller and the NAC share one failure and one upgrade. Plan an
authentication component or a bypass from the start, not as an add-on.

### How policy reaches the network devices

RADIUS for each client, NETCONF for the policy matrix, and the IP-Group channel for enforcement points
that did not authenticate the client; see
[nce-campus.md](nce-campus.md#how-policy-reaches-the-network-devices).

### Policy model

Authorization rules assign the security groups; a matrix, permit by default, controls traffic
between them. See [nce-campus.md](nce-campus.md#policy-model). Use one matrix per virtual network
with the "VXLAN fabric" scenario, or the "Site" scenario with a standalone WAC ([Wired policy
enforcement](#wired-policy-enforcement)).

## Security

Each product's part is in its own file under `## Security`; this part holds what spans products.

### Endpoint authentication

- **Who authenticates.** Edge nodes for wired clients, the WAC for wireless ones, NCE-Campus as the
  server ([nce-campus.md](nce-campus.md#endpoint-authentication)).
- **Methods by endpoint:**

  | Endpoint | Method |
  |---|---|
  | Managed PC | 802.1X with EAP-TLS, or TEAP for machine and user, from the operating system or [HiSec Endpoint](hisec-endpoint.md#endpoint-authentication) |
  | Printer, camera, phone | MAC address, with client identification and anti-spoofing |
  | IoT on Wi-Fi | One key per device (PPSK, DPSK or RPSK) |
  | Guest | Portal |

- **HiSec Endpoint and WPA3 do not combine.** Its wireless policy offers WPA2 only. For WPA3 or 6
  GHz, use the operating system's 802.1X client.
- **When NCE-Campus is unreachable.** Wired ports and MAC or Portal SSIDs can give bypass rights; an
  802.1X SSID cannot, and needs a backup SSID or an authentication component
  ([campus-wlan.md](campus-wlan.md#endpoint-authentication)).
- **RadSec covers the WLAN only.** WACs and APs on V600R026C00 support it; switches do not
  ([campus-switch.md](campus-switch.md#endpoint-authentication)).
- **Another vendor's NAC.** The devices can use a third-party RADIUS server directly, but then
  without free mobility. Two ways keep it: relay RADIUS through NCE-Campus, or, for Cisco ISE, let
  NCE-Campus read the groups and sessions over pxGrid
  ([nce-campus.md](nce-campus.md#how-policy-reaches-the-network-devices)).

### Endpoint identification

Switches, APs and WACs collect fingerprints, and NCE-Campus classifies the clients and raises an
alarm when a type changes ([nce-campus.md](nce-campus.md#endpoint-identification)). SmartAD on the
access switch covers the case this misses, a copy of the same type of device
([campus-switch.md](campus-switch.md#threat-containment)).

### Posture

HiSec Endpoint checks PCs, an MDM system checks mobile devices, and NCE-Campus authorizes by the
result ([hisec-endpoint.md](hisec-endpoint.md#posture), [nce-campus.md](nce-campus.md#posture)).
Linux is the gap: the agent offers no 802.1X there and checks only two desktop distributions.

### Guest and BYOD onboarding

NCE-Campus hosts the guest portal and the Boarding function that sets up personal devices for 802.1X
([nce-campus.md](nce-campus.md#guest-and-byod-onboarding)).

### Infrastructure device authentication

- **APs** can authenticate to their switch port with PEAP or EAP-TLS
  ([campus-wlan.md](campus-wlan.md#infrastructure-device-authentication)).
- **Switches.** The switch library describes no switch as an 802.1X client, so an extended node is
  trusted by its port. Protect the link with MACsec where the switch stands in an open area.
- **Unauthorized hubs, routers and Wi-Fi sharing** are detected on the access switch and blocked by
  NCE-Campus ([campus-switch.md](campus-switch.md#infrastructure-device-authentication)).

### Link encryption

| Link | Keys | Check |
|---|---|---|
| Switch to switch | Static | Port support: the common S5735-L-V2 and S5735-S-V2 models have none |
| AP to switch | Static | Some V600 APs only |
| Host to switch | From 802.1X | Cisco AnyConnect as client; GCM-AES-128 |

Details are in [campus-switch.md](campus-switch.md#link-encryption); the standards are in
[macsec.md](../../techniques/macsec.md).

### First-hop security

DHCP snooping, dynamic ARP inspection and IP source guard on the switch the host connects to
([campus-switch.md](campus-switch.md#first-hop-security)). In a fabric:
- **VXLAN to aggregation:** run them on the Layer 2 access switches.
- **VXLAN to access:** run them on the edge node, in the bridge domain. IPv6 is the weak point: ND
  snooping is documented for a centralized gateway only.

### WLAN security

WPA3, OWE, keys per device, wireless intrusion detection and Wi-Fi Shield are in
[campus-wlan.md](campus-wlan.md#wlan-security). Containment of rogue APs does not work against protected
management frames, so rely on the wired side to remove them.

### Threat containment

| Detected by | Acts through | Action |
|---|---|---|
| SmartAD on the access switch | NCE-Campus | Blacklist, restricted network, MAC block or port shutdown |
| Client identification (spoofing, rogue hubs) | NCE-Campus | The same |
| HiSec Endpoint | NCE-Campus authorization rules; or the agent itself | Restricted group or refusal; host isolation |
| HiSec Insight | NCE-Campus to the firewalls | A blocking policy on the firewall |

A client on a WAC can be blacklisted or moved, not blocked by MAC address or port. Details are in
[nce-campus.md](nce-campus.md#threat-containment).

## Application experience

Huawei gives the parts (recognition, marking, queues, measurement), not a finished design: the guides
describe no class model, and three defaults work against voice. Settle these first (sources are in the
linked product files):

| Where | Default | Change to |
|---|---|---|
| Access port, untagged client | DSCP ignored, best effort | Trust DSCP, or mark by application |
| VXLAN outer header | DSCP 0, so best effort inside the fabric | Copy the client's DSCP |
| AP, both directions | Follows the Wi-Fi priority; voice leaves the air interface as video | Trust DSCP, map DSCP 46 to priority 6 |

### Application recognition

- **At the edge of the path**: wired traffic on the access switch or the fabric edge, wireless
  traffic on the AP.
- **It decides the access switch.** The S5735 class cannot recognise applications; the S5755-S is
  the lowest series that can. The core needs a chassis with the experience assurance card, or a
  fixed switch of the listed series ([campus-switch.md](campus-switch.md#application-recognition)).
- **It decides the redundancy too.** Recognition and M-LAG exclude each other, so where a layer must
  recognise applications, build it as a stack or CSS.
- **Keeping it the same everywhere is manual.** Each device has its own signature database, whose
  size varies, and wired and wireless custom applications are entered separately
  ([nce-campus.md](nce-campus.md#application-recognition)). Update all databases together.

### Classification and marking

- **Trust boundary.** At the access port and the AP. Trust managed phones and laptops; remark the
  rest by application or ACL.
- **Class model.** Take it from RFC 4594
  ([qos.md](../../techniques/qos.md#service-classes-and-dscp)) and start with four classes that the
  switch defaults already keep apart:

  | Class | DSCP | Switch queue | Wi-Fi category |
  |---|---|---|---|
  | Voice | 46 | 5 | Voice, after the change above |
  | Video meetings | 34 | 4 | Video |
  | Business applications | 18 | 2 | Background by default; map to priority 3 |
  | Everything else | 0 | 0 | Best effort |

- **The third row needs care.** The default AP mapping puts DSCP 16 to 23 at priority 2, which Wi-Fi
  treats as *background*, below best effort. RFC 8325 maps this class to priority 3.
- **Across the fabric.** The edge switch copies the DSCP only after the change on its VXLAN
  interface; set it on every edge and border node
  ([campus-switch.md](campus-switch.md#classification-and-marking)). With tunnel forwarding, the
  CAPWAP header carries its own value ([campus-wlan.md](campus-wlan.md#classification-and-marking)).

### Queuing and scheduling

Switches have eight queues, all strict priority until you change them; APs have the four Wi-Fi
categories with a scheduler that favours voice and video. Queues, slices and buffers are in
[campus-switch.md](campus-switch.md#queuing-and-scheduling); airtime, VIP users and per-application
help are in [campus-wlan.md](campus-wlan.md#queuing-and-scheduling).

### Application policy

NCE-Campus sends the policy for the switches; for Fit APs it is set on the WAC. One intent is
therefore entered twice, and the two have to be compared by hand; see
[nce-campus.md](nce-campus.md#application-policy).

**Priority users (VIPs)** are a function of the solution:

- **Recognized** by an authorization result of their own on NCE-Campus, for a user, guest or MAC
  address ([nce-campus.md](nce-campus.md#application-policy)).
- **In the air** they share reserved airtime and can join a full SSID. The guaranteed time slices
  cover five users, on one AP per channel and area, so plan them for a boardroom, not a floor
  ([campus-wlan.md](campus-wlan.md#queuing-and-scheduling)).
- **Watched** in CampusInsight, with a list and alarms of their own
  ([campusinsight.md](campusinsight.md#clients)).
- **Not for devices managed through SNMP**
  ([nce-campus.md](nce-campus.md#device-support)).

## O&M

### Management platform

**Plan both NCE-Campus and CampusInsight.** NCE-Campus configures and shows state; CampusInsight
explains. Without it there are no authentication, port or PoE logs, no client history and no
application quality. The N1 Foundation package already includes its basic part ([Business
model](#business-model)).

| | NCE-Campus | CampusInsight |
|---|---|---|
| Smallest redundant form | 3 nodes | 3 nodes, at half the stated scale |
| Between two sites | 20 ms at most | 50 ms at most |
| Kept data | Configuration, state, reports | 7 days raw, 90 days as averages |
| Details | [nce-campus.md](nce-campus.md) | [campusinsight.md](campusinsight.md) |

The two come from different sizing tables. A campus with application analysis for all clients needs
more CampusInsight nodes than the client count alone suggests
([campusinsight.md](campusinsight.md#scale)).

### Zero-touch onboarding

Set up the core and the standalone WAC by hand. Aggregation and access switches then find NCE-Campus
through DHCP option 148 and take their management VLAN from the switch above; Fit APs find the WAC
through option 43. Import the serial numbers in advance; see
[nce-campus.md](nce-campus.md#zero-touch-onboarding).

### Monitoring and troubleshooting

| Question | Tool |
|---|---|
| Is a device or link down? | NCE-Campus alarms and digital map |
| Why did this client fail to connect? | CampusInsight client journey and protocol trace |
| Is the Wi-Fi of this floor good enough? | CampusInsight wireless health |
| Where is the meeting traffic lost? | iPCA 2.0, then Packet Event for the reason |
| Is it the campus or the WAN? | AQM from the core, iFlow for TCP |
| What is in the packets? | Header capture from NCE-Campus |

- **iPCA 2.0 needs measuring points along the path**: start and end on user-side ports, with NTP
  everywhere. The S5735-L-V2 and S5735-S-V2 cannot measure inside CAPWAP, so use local forwarding or
  another access series.
- **DHCP and ARP snooping** on the access switches feed the client history as well as
  [First-hop security](#first-hop-security); enable them in both cases.

See [campusinsight.md](campusinsight.md#monitoring-and-troubleshooting) and
[nce-campus.md](nce-campus.md#monitoring-and-troubleshooting).

### AI assistant

The Network O&M Copilot answers questions; the Wi-Fi optimization agent of CampusInsight changes
radio settings.

| Question for the design | Answer |
|---|---|
| What does it do? | Answers questions on network data and the customer's own documents |
| Does it change the network? | The Copilot does not; the Wi-Fi optimization agent does, with or without approval |
| Cloud or on premises? | On premises, on a NetMaster server of its own |
| Where does the data go? | It can stay on site with the built-in model; with the customer's own model, to where that model runs |
| What does it cost? | A value-added licence, a server, and NCE-Campus as a cluster |

- **It is the option to check where data may not leave the site.** The model can run there, on a
  server of 1,200 to 5,000 W. Settle two points with Huawei first: the use policy allows it to
  collect usage data, and the documents do not say whether an on-premises server sends any.
- **Not for a small campus.** NCE-Campus on a single node cannot run it.
- **Plan upgrades as one step** for NCE-Campus, CampusInsight and NetMaster; with different versions
  the Copilot stops working.

Details and sources are in [campusinsight.md](campusinsight.md#ai-assistant).

## Sizing

### Site models

Huawei publishes recommended networking baselines per client count instead of fabric site sizes.
The table gathers those with V600 devices [1]. Client limits are for dual-stack clients, with
IPv4-only clients in brackets.

| Network | Clients | Core | Aggregation (max) | Access (max) | WAC | NCE-Campus |
|---|---|---|---|---|---|---|
| VLAN | 2,000 (4,000) | S6730-H-V2, S6750-H, S6780-H or S8700-6 | — | 150 | Native | Single node, Lite |
| VLAN | 5,000 (10,000) | As above | — | 150 | Native | Single node |
| VLAN | 10,000 (20,000) | S12700H | 100 | 1,000 | Native | 3 nodes |
| VLAN | 30,000 (50,000) | S12700H or S16700 | 100 | 1,000 | Standalone | 3 nodes |
| VXLAN to access | 2,000 (2,000) | S6730-H-V2, S6750-H, S6780-H | — | 40 | Standalone recommended | Single node |
| VXLAN to access | 10,000 (20,000) | S12700H | 100 | 512 | Standalone recommended | 3 nodes |
| VXLAN to access | 30,000 (60,000) | S12700H or S16700 | 100 | 512 | Standalone | 3 nodes |
| VXLAN to aggregation | 5,000 (10,000) | S6750-H, S6780-H | 60 | 500 | Native recommended | 3 nodes |
| VXLAN to aggregation | 10,000 (20,000) | S12700H | 100 | 3,000 | Native recommended | 3 nodes |
| VXLAN to aggregation | 30,000 (60,000) | S12700H or S16700 | 100 | 3,000 | Standalone | 3 nodes |
| VXLAN to aggregation | 100,000 (200,000) ‡ | S16700, M-LAG | 100 | 3,000 | Standalone | 6 nodes |

- The S8700-6 and S8700-10 with SRUEX5 or SRUFX5 are listed as a "restricted" core option from
  10,000 clients up [1].
- A native WAC can be replaced by standalone WACs, but Huawei advises against the reverse [1].
- ‡ Two baselines contradict their own titles; see [Open items](#open-items).
- The controller sizes behind the last column are in [nce-campus.md](nce-campus.md#scale).

### Fabric scale

- **Edge nodes:** 512 in a distributed gateway fabric. An M-LAG pair counts as two, so 256 pairs
  [1].
- **Border nodes:** eight with load balancing [1].
- **Host routes:** by default every border and edge node holds the routes of all clients in the
  fabric, so the smallest edge switch limits the campus. The exclusive user gateway mode removes
  this; see [nce-campus.md](nce-campus.md#virtual-networks) [1].
- **Underlay:** a single OSPF area up to 100 border, edge and transparent nodes, several areas
  above that [1].
- Client and route capacity per switch series: the library points to Huawei's online
  specification query and gives no table.

### Design limits

- Centralized gateway: a single border node, dual borders not supported [1].
- Underlay automation is not supported with third-party devices between border and edge nodes,
  and with several aggregation layers it supports a single OSPF area only [1].
- VLAN 1 and the service VLANs bound to bridge domains should not cross the links between border
  and edge nodes, or loops can form [1], [2]. Policy association is the exception: it needs VLAN 1
  between extended and edge nodes [1].
- Standalone WACs in VRRP hot standby at the core need a direct link between the pair for VRRP
  packets [1].
- Fixed-switch native WAC and M-LAG are mutually exclusive; see
  [campus-wlan.md](campus-wlan.md#access-controllers).
- NCE-Campus cannot configure every WAC function. Configure the WLAN on the WAC's web system or
  CLI [1].

## Open items

- **Policy association with VXLAN from core to aggregation.** The solution deployment guide's
  baselines list it as supported, and the access management topic describes the CAPWAP tunnel
  between edge and extended nodes; the same topic's feature requirements say that VXLAN across core
  and aggregation "does not support policy association" [1]. Test it before a design depends on
  it.
- **Client figures of two baselines (‡).** The S12700H and S67 baseline with dual borders is
  titled 30K but states 100,000 clients and six nodes; the S12700H and S67 M-LAG baseline is
  titled 100K but states 30,000 clients and six nodes [1]. The 100,000 row uses the S16700
  baseline, whose title and figures agree.
- **Controller size at 100,000 clients.** The baseline pairs up to 200,000 IPv4-only clients with a
  six-node cluster, while the controller's own table limits six nodes to 100,000 online users and
  asks for nine up to 300,000 [1].

## References

[1] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: Learn About Solutions > Version Mapping and Restraints (Table 1); Learn About Solutions > Introduction to iMaster NCE-Campus > Functions > Campus Network Virtualization (Networking Scenario, External Network Management, VN Management); License Usage Guide > License Business Model > License Business Model Classification; > Global Perpetual License (N1 Mode); License Usage Guide > Commercial License > Global Perpetual License Usage Guide in the On-Premises Scenario (N1 Mode) > License Control Item; Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Solution Selection > Networking Solution; > Deployment Wizard (number of users, NCE deployment mode, Table 1 and Table 2 of each baseline); > Deployment Constraints and Precautions > Deployment Precautions; > Deployment Guide > Access Authentication Deployment > Configuring Free Mobility; > Deployment Guide > Site Deployment (management subnet gateways of the APs on the border node); > Deployment Guide > Overlay Configuration > Standalone and Stacking Deployment Scenarios > Configuring a Fabric (management VLANs); Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VLAN Networking) > Deployment Wizard; NCE Function Configuration Guide > VXLAN Fabric Network Management > VXLAN Fabric Management Precautions (Table 1); > VXLAN Fabric Resource Planning; > Managing VXLAN Fabric Networks (Creating a VXLAN Fabric, Configuring an External Network, Configuring Access Management); > VXLAN Virtual Network Configuration; NCE Function Configuration Guide > Admission Management > Free Mobility (Free Mobility Fundamentals, Device and Feature Requirements of Free Mobility, Configuring IP-Group Entry Subscription; Examples for Configuring Free Mobility, standalone and native WAC); Learn About Solutions > Knowledge and Concepts > Campus Energy-Saving (Campus Energy-Saving Solution, Key Technologies). Confirmed Dec. 23, 2026. NAC and Security: NCE Function Configuration Guide > Admission Management (Access Authentication Networking, Tables 1 and 2; Authentication Bypass; Authentication Component Management; Client Management > How to Ensure Client Security; Free Mobility > Configuring Access Control Policies). The product files give the topics behind each statement. Confirmed Dec. 23, 2026.

[2] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > VXLAN Configuration > VXLAN Configuration > Configuration Precautions for VXLAN (Table 2). Confirmed Dec. 23, 2026.

# Huawei iMaster NCE-Campus

**Scope: iMaster NCE-Campus V300R026C00, the management and control system of the
High-Quality 10 Gbps CloudCampus Solution V100R026C00** [1]. It manages network services,
security, user access, monitoring and network quality, and holds the solution's network
access control: client identification and free mobility, with a built-in authentication
component [1]. The file covers deployment models, platforms, scale, latency, high availability and
licensing, how it builds the VXLAN fabric and its virtual networks, how policy is written and
reaches the devices, its part in the solution's Security sections (endpoint authentication and
identification, posture, guest and BYOD onboarding, unauthorized access handling, WLAN PHY
protection, threat containment), application recognition and policy, zero-touch onboarding, and
monitoring and troubleshooting. It follows the product file layout in
[campus-network.md](../../scenarios/campus-network.md#product-files).

The solution as a whole is in [campus-solution.md](campus-solution.md). The network devices
it manages are in [campus-switch.md](campus-switch.md) and
[campus-wlan.md](campus-wlan.md); see the [Huawei hub](huawei.md) for other product lines.

**iMaster NCE-CampusInsight** is a separate product for network analysis; see
[campusinsight.md](campusinsight.md). It has function
licences, points-based licences and SnS, but no platform or device management licence [1].
Devices report some data to both products and some to only one: for switches, for example,
authentication, port, PoE and application experience logs go only to CampusInsight, and
radio logs from APs only to NCE-Campus [1]. None of the Security functions in this file
needs CampusInsight.

## Deployment models

The RADIUS and Portal servers are part of NCE-Campus; there is no separate NAC product to install [1].
What can be added is the **authentication component**, a node that only authenticates users (RADIUS,
Portal, HWTACACS) and takes its accounts and policies from the headquarters system [1]:

| Model | Who authenticates | Online users [1] |
|---|---|---|
| NCE-Campus alone | The cluster at headquarters | As in [Scale](#scale) |
| Component as backup | Headquarters; each component backs up one or more campuses | As headquarters; one component per 30,000 users recommended |
| Component on each campus | The local component, with headquarters as backup | 30,000 per component, 20,000 with a single-node headquarters |
| Load balancing | Headquarters and the components together | The sum of both, with spare components |

- **How many components** [1]:

  | Headquarters | As backups only | Local authentication or load balancing |
  |---|---|---|
  | Single node | 1 | 5 |
  | Minimum cluster, LAN and WAN | 2 | 10 |
  | Minimum cluster, LAN only; six nodes | 4 | 20 |
  | Nine or 17 nodes | 20, or 64 on SSDs | 20, or 64 on SSDs |

- **Restrictions** [1]:
  - Same release as headquarters; global perpetual licence only; one tenant per component.
  - No PPSK authentication and no email verification codes or email approvals. SMS works only with
    servers that need no certificate.
  - With load balancing, all packets of one client must reach the same server, and no load balancer may
    sit in the path.
  - With policy association on wired switches, headquarters and a component cannot back each other up
    as Portal servers.

## Platforms

On premises and in an MSP's cloud, NCE-Campus runs on physical servers or virtual machines [1]:

| Platform | Operating system | Notes |
|---|---|---|
| Huawei TaiShan 200 (2280) servers (Kunpeng 920) | EulerOS | 128 GB model for LAN-only single nodes and minimum clusters, 256 GB for LAN-WAN single nodes and distributed clusters, 64 GB for authentication components and arbitration nodes |
| Customer servers | EulerOS or Kylin OS | Only CPUs, NICs and RAID cards on Huawei's compatibility list (Intel Xeon Gold or Kunpeng 920). No one-click installation, hardware alarms or hardware inspection |
| FusionCompute, Huawei Cloud Stack (HCS), FusionSphere | EulerOS | HCS: no single-node system, two network planes only |
| VMware, Nutanix, Hyper-V, Proxmox VE, SANGFOR HCI | SUSE | x86 servers only |

CPU, memory and disk must not be overcommitted, and disks must be SSDs with redundant RAID [1]. The
hypervisor's own needs come on top of the node sizes in [Scale](#scale).

## Scale

Sizes for on-premises and MSP deployments [1]. *Devices* counts LAN devices, plus five for each WAN
device where the size manages a WAN.

| Deployment | Devices | Online users | Nodes | Per node |
|---|---|---|---|---|
| Single node, LAN only | 5,000 | 20,000 | 1 server or VM | 40 vCPUs, 128 GB |
| Single node, LAN and WAN | 5,000 | 20,000 | 1 server or VM | 80 vCPUs, 256 GB |
| Minimum cluster, LAN only | 30,000 | 100,000 | 3 servers or VMs | 48 vCPUs, 128 GB |
| Minimum cluster, LAN and WAN | 15,000 | 50,000 | 3 servers or VMs | 48 vCPUs, 128 GB |
| Distributed cluster | 30,000 | 100,000 | 6 VMs | 32 vCPUs, 96 or 128 GB by role |
| Distributed cluster | 60,000 | 300,000 | 9 VMs | 20 vCPUs, 64 to 128 GB by role |
| Distributed cluster | 200,000 (20,000 WAN devices at most) | 700,000 | 17 VMs | 20 vCPUs, 64 to 128 GB by role |

- **Users are clients.** A user with two clients counts as two [1].
- **LAN only stops at the minimum cluster.** A distributed cluster always installs the LAN-WAN
  features [1].
- **More memory on a single node:** 192 GB with IoT management, 256 GB with network configuration
  verification and runbooks together. A minimum cluster cannot run those two together [1].
- **Extra nodes:** the PON edge gateway feature adds one node to a minimum cluster and two to a
  distributed one; SRv6 TE Policy adds two more to a distributed one [1].
- The baselines that pair these sizes with campus networks are in
  [campus-solution.md](campus-solution.md#site-models).

## Latency

Maximum latency between NCE-Campus and what it talks to [1]:

| Path | Latency | Bandwidth |
|---|---|---|
| Between cluster nodes | 1 ms | 1 Gbps |
| To managed devices (southbound) | 200 ms | 150 Mbps at least, or the sum of 30 Mbps per 10,000 LAN devices, 150 Mbps per 10,000 WAN devices and 25 Mbps per 10,000 Portal users if larger |
| To administrators and third-party systems (northbound) | 100 ms | 100 Mbps |
| To external identity sources (AD/LDAP, RADIUS) | 5 ms | — |
| Remote authentication component to headquarters | 200 ms | 20 Mbps at the component, 1 Mbps more at headquarters for each |
| Primary to secondary site | 20 ms | 50 to 700 Mbps by size |
| Arbitration node to each site | 50 ms | 10 Mbps |

**The identity source decides the placement:** 5 ms keeps the directory in the same location as
NCE-Campus, or a replica of it.

## High availability

**Inside one site** [1]:
- **Cluster.** It survives the failure of one physical server. For a distributed cluster this holds
  only on Huawei-delivered servers, with two VMs per server and nodes of one type kept apart.
- **Recovery after a node or service fault.** Authentication and configuration within 1 minute;
  dashboards, performance data, reports and device upgrades in 5 to 12 minutes. The database loses
  at most 1 minute of data.
- **Single node.** No redundancy, and not recommended where high availability is required; back it
  up to an external SFTP server.

**Between two sites** (disaster recovery) [1]:
- **How.** Two identical systems, primary and secondary, with real-time database synchronization.
- **Recovery.** Within 15 minutes; at most 1 minute of configuration data and 1 hour of analytics
  data is lost.
- **Switchover.** Automatic with an arbitration node at a third site, or manual with two. In the
  manual design a primary that loses contact with the secondary restarts and initializes, so
  Huawei recommends the automatic one for high availability.

**While NCE-Campus is down** [1]: forwarding continues and online users stay online, but new users
cannot authenticate and no configuration is delivered. An authentication bypass on the access
devices gives users a chosen level of access meanwhile, or an
[authentication component](#deployment-models) keeps authenticating them; see
[Endpoint authentication](#endpoint-authentication).

## Licensing

**Business models.** The licence business model follows the deployment [1]:

- **On-premises**: global perpetual licence, in N1 mode (packages bought with the devices)
  or a-la-carte mode (platform, device management and function licences bought by
  function).
- **MSP-owned cloud**: global subscription licence (TBL subscription mode) or points-based
  licence.
- **Huawei public cloud**: tenant subscription licence (SaaS mode) or points-based licence.

The licence mode can be changed only before a licence is imported, other users exist or an
MSP is created [1].

**Licence types** [1]:
- **Platform licence**: controls adding devices; devices already added keep going online
  after it expires, under their device management licence.
- **Device management licence**: lets NCE-Campus manage a device series. When it expires,
  configuration changes stop, devices that go offline cannot come back, and Portal and
  802.1X through the built-in authentication server stop.
- **Function licence**: enables a function, for example access management, client
  plug-and-play, free mobility or automatic VN management.
- **SnS**: patches, upgrades and remote support; NCE-Campus services keep running when it
  expires.
- **Points-based licence**: deducted per device model by a daily coefficient; NCE-Campus
  then cannot manage devices through SNMP.

**N1 mode (on-premises).** All licence control items are provided by the devices: switches,
WACs, APs and ARs are the device types that support N1, and each device's licence usage
guide lists its packages [1]. The packages:
- **Basic software** (switches only): the switch software, without the native WAC's AP
  resource licence beyond 16 APs or enhanced VXLAN.
- **Foundation**: device management, access management and CampusInsight basic network
  analysis; it includes the switch basic software.
- **Advanced**: Foundation plus automatic virtual network management, free mobility,
  client plug-and-play, and CampusInsight application analysis, energy consumption
  analysis, Wi-Fi optimization agent and intelligent radio calibration.
- **Upgrade**: Foundation to Advanced.
- **Add-On**: access management capacity, client plug-and-play capacity, PHY protection,
  and CampusInsight wireless location [1].

N1 packages are activated on NCE-Campus, not on the switch [2]. The function items that
gate the Security sections:

| Function | N1 function item | Where it comes from |
|---|---|---|
| SmartAD | Management License, AI Terminal Abnormal Detecting, Per Device | Advanced, Advanced non-VXLAN and Foundation to Advanced upgrades for S57XX-H, S57XX-S (S5755-S) and S67XX-S [2] |
| AI identification (later versions) | Management License, Endpoint Plug And Play (per 30 or 50 clients) | Advanced packages and the Endpoints Plug and Play add-on [1], [2] |
| Wi-Fi Shield (PHY protection) | Management License, Wi-Fi Shield, Per Device | N1-CloudCampus, Add-On Package, Secure Campus, AP (88039SYW), from V600R025C00 [2], [3] |

Per-series SmartAD and the other switch packages are in
[campus-switch.md](campus-switch.md#threat-containment); the AP licence routes for Wi-Fi
Shield are in [campus-wlan.md](campus-wlan.md#wlan-security).

## Overlay

How NCE-Campus builds the fabric; the fabric types and roles are in
[campus-solution.md](campus-solution.md#overlay).

- **Underlay.** With automatic routing domain configuration, NCE-Campus takes interconnection
  VLANs, link addresses and loopbacks from a resource pool and configures OSPF between border,
  transparent and edge nodes [1]:
  - One area for up to 100 of these nodes, several areas above.
  - Broadcast, P2MP or P2P links; M-LAG networks only broadcast.
  - Optional BFD, graceful restart and IP FRR, and HMAC-SHA256 authentication (recommended).
  - Not with third-party devices between border and edge nodes, which then need a manual
    underlay.
- **BGP EVPN.** One AS number per fabric, with the route reflectors chosen on the nodes. Two
  reflectors, as on dual borders, need a cluster ID. Peers authenticate by keychain (recommended)
  or password. The guide's list of models with the keychain function (S12700, S12700E and the
  S5731, S5732-H, S6720, S6730-H/-S and S6735-S families) names none of the V600 series in
  [campus-switch.md](campus-switch.md), so plan on a password there [1].
- **Resource pools.** Bridge domains and VNIs map 1:1, and both pools default to 1 to 4095. Pools
  are global or per fabric; per-fabric pools may overlap between fabrics [1]. A fabric's pools
  must not overlap the global ones when fabrics are joined at Layer 2.
- **Border load sharing.** Load balancing over up to eight borders, or active/standby per device
  or per service with two active egress devices at most; distributed gateways only [1].
- **Storm suppression.** Huawei advises 1% of the edge node's tunnel-side uplink rate as the
  starting threshold [1].
- **Changing links.** Moving a fabric device to another neighbour means removing it from the
  fabric and adding it again; only port changes and added Eth-Trunk members are updated in place
  [1].

## Virtual networks

What a virtual network is and how networks reach each other is in
[campus-solution.md](campus-solution.md#virtual-networks).

- **Gateway mode** (distributed gateways) [1]:

  | Mode | Host routes | Limits |
  |---|---|---|
  | Shared user gateway (default) | Every border and edge node holds the routes of all clients in the network | 50,000 clients need 50,000 entries on every border and edge node |
  | Exclusive user gateway | Each subnet sits on chosen edge nodes, and only subnet routes are advertised | Static VLANs, static voice VLANs and VLAN pools only, no dynamic VLANs; the gateway device must be specified |

- **Network types.** A distributed gateway fabric takes Layer 3 and Layer 2 VXLAN networks; a
  centralized one also takes VLAN-based networks [1].
- **Gateway location.** Inside the fabric for a Layer 3 network, outside for a Layer 2 one [1].
- **DHCP.** Relay to external servers: up to 20 per network service resource, eight of them DHCPv6
  [1].
- **Limits per operation or network:** 32 VLAN pools per network; 50 devices per wired service
  group and 2,000 ports per change [1].

## How policy reaches the network devices

| What | Protocol | Notes [1] |
|---|---|---|
| Authorization of one client (VLAN, ACL, security group, rate limit) | RADIUS, with CoA and Disconnect | The security group travels in Huawei attribute 26-160. Dynamic ACLs work on Huawei switches only |
| The same across NAT | HACA (HTTP/2, over a connection the device opens) | Carries nine attributes only, so complex authorizations can fail |
| Policy matrix, groups and ACL templates | NETCONF | Free mobility needs it; SNMP-managed devices are left out |
| Which address belongs to which group | IP-Group channel, to devices that subscribe | IPv4 entries only |

- **ACL or group, not both.** On a switch that receives both, only the ACL takes effect [1].
- **By hand on a V600 WAC:** a UCL group with the name and ID of each security group [1].
- **Third-party devices** receive standard RADIUS authorization. CoA behaviour is set in a template per
  device series: Cisco Catalyst and WLC, Aruba, H3C, Huawei, 5G core, or other [1].
- **Cisco ISE stays as the NAC server (pxGrid).** The Huawei devices authenticate directly against
  ISE. NCE-Campus subscribes to ISE's SGTs and sessions over pxGrid, turns them into IP-Group
  entries and sends them to the switches, which enforce free mobility. ISE releases 3.2 (Patch 4),
  3.3 and 3.4 are listed [1]; ISE 3.5 is not ([Open items](#open-items)). The other way to keep ISE is to relay RADIUS through
  NCE-Campus; see [Endpoint authentication](#endpoint-authentication).

## Policy model

Two layers: rules that give a client its group, and a matrix between groups.

**Authentication and authorization rules** [1]:
- **Matching.** Conditions on who, where, when, which device and how (user group, account, site,
  SSID, device group, client type, operating system, time) are combined with AND. The first rule by
  priority wins.
- **Defaults.** The default authentication rule checks the local accounts. The default authorization
  rule denies access.
- **Limit.** 2,000 authorization rules per tenant.
- **Third-party devices** do not match rules on site, device type or device; use admission device
  groups.

**Policy matrix** [1]:
- **Groups.** A source is a security group; a destination is a security or a resource group. Two are
  built in: *unknown* (clients without a group, used as source) and *any* (used as destination).
- **Default.** Traffic between two groups is permitted until a policy says otherwise. A policy to
  *any* sets the default of a source group.
- **Order.** To a security group, then to a resource group, then to *unknown*, then to *any*; the
  priority can be changed.
- **Rules inside a cell.** Permit or deny by address, protocol, port and TCP flag. Policy reversion
  creates the opposite direction, except toward resource groups.
- **Scope.** "Site" applies to the public network and all VPN instances, or to one of them; "VXLAN
  fabric" applies to one virtual network, with one matrix per virtual network.
- **Dynamic beats static.** The group from authentication overrides the one bound to the address.
- **If the IP-Group channel fails,** traffic can fall into one bypass security group.

**Rolling it out:**
- **Do not start with deny from *unknown* to *any*.** It cuts the devices off from NCE-Campus unless
  a policy permits the controller's southbound address first [1].
- **The guide describes no monitor mode for the matrix.** The closest substitute is to leave the
  defaults at permit, turn on traffic monitoring (CampusInsight, sampled at 1:128 by default) and
  rule logging (V600R025C00 and later) [1], and deny only what the traffic shows is not needed.

## Security

NCE-Campus's part of the campus Security sections. The switch side is in
[campus-switch.md](campus-switch.md#security), the AP side in
[campus-wlan.md](campus-wlan.md#security).

### Endpoint authentication

**Methods** [1]:

| Method | Variants | Use |
|---|---|---|
| 802.1X | EAP-TLS, EAP-TEAP, EAP-PEAP (MSCHAPv2, GTC, TLS), EAP-TTLS (PAP, GTC), EAP-MD5 | Managed PCs and phones |
| MAC address | Account list, or automatic from client identification | Printers, cameras, other devices without 802.1X |
| Portal | Portal 2.0 or HACA; CWA | Guests and users without a supplicant |
| Combined | MAC-prioritized Portal, 802.1X with MAC or Portal, PSK with MAC or Portal | Returning guests; a device whitelist in front of 802.1X |

- **Portal 2.0 or HACA.** On premises without NAT, use Portal 2.0; HACA crosses NAT but takes no
  RADIUS relay and no custom conditions [1].
- **CWA** keeps a portal session when the client moves between access devices. It works with Huawei,
  Cisco and Aruba devices [1].
- **Identity sources.** Local accounts, AD, LDAP, Microsoft Entra ID, SAML identity providers, HTTP
  servers and RADIUS tokens [1].
- **Relay.** NCE-Campus can pass authentication to a third-party RADIUS server and still authorize
  security groups, if that server returns the user group. When devices talk to the third-party
  server directly, free mobility is not available [1], except with Cisco ISE over pxGrid ([How
  policy reaches the network devices](#how-policy-reaches-the-network-devices)).
- **RadSec.** RADIUS over TLS on TCP 2083. For devices managed over NETCONF it works only with WACs and
  APs on V600R026C00 or later, not with switches. NCE-Campus can also relay to a third-party RadSec
  server [1].
- **Private 5G.** NCE-Campus can run the secondary authentication that a 5G core's SMF requests, for IoT
  devices only [1].
- **Licence.** Access management; client identification for authentication also needs client
  plug-and-play [1].

**When authentication is not possible** [1]:

| What fails | Options |
|---|---|
| The path to NCE-Campus, or NCE-Campus | An authentication component; a bypass on the device. Recommended: returning users get their last rights, new users a restricted network. Strict: only users already online continue |
| The external identity source | Bypass for synchronized users or for everyone; or an authentication rule that continues after a failure, which cannot be used with EAP-PEAP-MSCHAPv2 and does not verify the user |
| The access or plug-and-play licence runs out | Emergency mode, seven days at a time, three times at most |
| The authentication system as a whole | One-click removal of authentication, for V200 APs and switches managed over NETCONF |

What each device does in bypass is in [campus-switch.md](campus-switch.md#endpoint-authentication) and
[campus-wlan.md](campus-wlan.md#endpoint-authentication).

### Endpoint identification

**Client identification** [1]:
- **Fingerprints.** User-Agent, DHCP options (such as Option 55), MAC OUI (Apple clients
  only), mDNS, LLDP, TCP ports (printers, IP phones, IP cameras and other IoT clients),
  HTTP URL and DNS.
- **Sources.** WACs and Fit APs, cloud APs, switches, firewalls and ARs report the
  fingerprints. Devices can also scan actively, with proprietary probes for the most common
  dumb terminals and scans of open ports, or collect flow information passively.
- **Process.** Enable identification, enable reporting on the devices, configure scanning,
  then for clients still unknown: AI clustering (similar clients grouped, then labelled by
  hand), AI ledger-based inference (a rule bound to 10 to 5,000 labelled clients of one
  type), customized rules, and full identification.
- **Licence.** AI clustering and AI ledger-based identification consume no licence in
  V300R026C00; the guide states that later versions will need the client plug-and-play
  licence.

**Client anti-spoofing** [1]:
- **What it does.** A client whose identified type changes raises ALM-200039 Client Type
  Changed and can be blacklisted by hand or by an automatic blocking policy; blacklisting
  takes the client offline.
- **Scope.** Only clients identified automatically are covered, not clients created by an
  administrator, taken from a third-party system or edited by hand. The guide recommends it
  for IP cameras, phones and printers, automatic blocking only against type spoofing (not
  vendor or model spoofing), and client identification reporting enabled alongside it.
- **Limit.** A dumb endpoint cloned by one of the same type keeps its type; the switch's
  [SmartAD](campus-switch.md#threat-containment) catches it by behaviour instead.

### Posture

NCE-Campus runs no checks itself. It authorizes by the result of another system [1]:
- **HiSec Endpoint**, for PCs: compliant or not, risk level, threat type. A changed tag triggers a
  new authorization; see [hisec-endpoint.md](hisec-endpoint.md#posture). The rule matches the
  client's MAC address, so random or multiple MAC addresses make it inaccurate if a certificate
  mapping rule is used.
- **MDM**, for mobile devices: registered or not, and the compliance attributes. Systems with their
  own guide: Microsoft Intune, Ivanti, MobileIron, ForeScout and HiSec Insight; others through the
  universal MDM interface. Applies after wireless 802.1X or Portal authentication.
- **If the MDM does not answer,** the rule can be skipped, or matched without the check, with or without
  asking again in the background. Skipping it is the safe choice.

### Guest and BYOD onboarding

**Guests** [1]:
- **Accounts.** Created by an administrator or by the guest; approved automatically, by the receptionist
  by email, by a guest administrator, or by QR code.
- **Login.** Account and password, one click, SMS or email code, QR code, or a social media account.
- **Returning guests.** MAC-prioritized Portal skips the page while the MAC address is valid. It
  needs Layer 2 between client and access device.
- **Limits** per user or group: number of clients, online time and data volume.

**Personal devices: Boarding** [1]:
- **What it does.** A portal page offers a configuration tool (Windows, Android) or a profile (iOS)
  that sets up 802.1X and, for EAP-TLS, requests the certificate.
- **Methods.** EAP-TLS, with the built-in or a third-party CA, or PEAP-MSCHAPv2.
- **SSIDs.** One SSID for both provisioning and access, or a separate one for provisioning. Wired
  access is supported too.
- **Prerequisite.** The clocks of the CA and NCE-Campus must agree.

### Infrastructure device authentication

**Unauthorized client handling** [1]:
- **Detection.** Access switches that run unauthorized access prevention report rogue hub,
  router and Wi-Fi sharing access (see
  [campus-switch.md](campus-switch.md#infrastructure-device-authentication)), and rules on
  identified clients add others: a whitelist or a blacklist of types, vendors, models and
  operating systems, not both, up to 1,000 rules.
- **Configuration.** Detection is set per switch, with the detection types, enhanced hub
  detection and excluded interfaces. NCE-Campus excludes uplink, stack, M-LAG peer-link and
  Layer 3 interfaces, and aggregation downlinks to access switches, and enables ARP
  snooping on the interfaces it checks. Uplink, stack, peer-link and Layer 3 interfaces added
  later must be excluded by hand. Dynamic MAC address collection must not be
  disabled on the switch interfaces.
- **Blocking.** By hand or by an automatic blocking policy: MAC block on the access device,
  MAC block on the reporting device, or port shutdown, which works only when the reporting
  device is the access device.

### WLAN security

**Wi-Fi Shield (PHY protection) licence** [1]:
- **Switching it on.** The licence is switched on per Fit AP under the WAC's security
  settings, or under the switch's Wi-Fi Shield License tab for a native WAC, and per cloud
  AP in the AP device configuration. PHY protection reaches an AP only once its licence is
  on.
- **Configuration.** On V600 the SSID or VIP-user setting is made on NCE-Campus; on V200 it
  is made in the WAC's web system.

The feature, its modes and the AP models are in
[campus-wlan.md](campus-wlan.md#wlan-security).

### Threat containment

**SmartAD** (switch-side anomaly detection for dumb endpoints; the switch part is in
[campus-switch.md](campus-switch.md#threat-containment)) [1]:
- **Licence.** Per-interface detection cannot be enabled without the required licence on
  NCE-Campus; see [Licensing](#licensing).
- **Deployment.** Enable client anomaly reporting on the switches, enable detection on the
  interfaces, and set client group detection objects; by default only clients on
  10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 are learned. Optional: detection parameters
  (clients exempted, learning duration) and a custom intranet zone where the intranet does
  not follow private addressing.
- **Handling.** Abnormal clients are handled per anomaly event or per suspected threat
  label, which combines several atomic events. A baseline whose false positive or false
  negative rate stays high can be adjusted, singly or in batch; a single setting overrides
  a batch one.

**Automatic blocking** [1]. One policy covers spoofed, unauthorized and abnormal clients, chosen by
client type, site, device, address range and anomaly:
- **Client blocking (recommended).** Authenticated clients go to the blacklist, others are blocked
  by MAC address.
- **Permission change.** An authenticated client is moved to a restricted network, and stays there
  when it authenticates again.
- **Port shutdown.** Cuts off everything behind the port; NETCONF- or CoAP-managed switches only.
- **Behind a WAC,** only the blacklist and the permission change work.
- A policy without conditions blocks every client that carries a label, so set the conditions first.

**From other products:**
- **HiSec Endpoint** reports infected endpoints, which authorization rules can isolate; see
  [hisec-endpoint.md](hisec-endpoint.md#threat-containment).
- **HiSec Insight** correlates traffic and logs, and sends a policy to NCE-Campus, which delivers it
  to the **firewalls** that protect the address range [1]. The text describes no quarantine at the
  access port.

## Application experience

The controller's part; the class model and what each device does are in
[campus-solution.md](campus-solution.md#application-experience).

### Application recognition

- **What NCE-Campus holds.** The list of predefined applications, your own applications, and the
  signature database that it loads onto the devices [1].
- **Switches** [1]: set the resource mode to application identification, save and **restart the
  switch**, then enable recognition and traffic statistics on the client ports. Plan the restart
  before go-live.
- **WLAN** [1]: with a standalone or native WAC, recognition is set in the WAC's web system, not on
  NCE-Campus.
- **Two lists of your own applications.** Because of that split, a custom application for wired and
  wireless clients is defined twice, on NCE-Campus and on the WAC. Keep the rules the same.

### Application policy

NCE-Campus sends QoS configuration; it does not translate business intent into classes. The guides
describe no ready-made class model, so write the model first
([campus-solution.md](campus-solution.md#classification-and-marking)) and then enter it [1].

| Tool | What it does [1] | Limits |
|---|---|---|
| Traffic classifier, behaviour and policy templates | Match an application, remark, limit or redirect; applied per switch | On fixed switches, a classifier with an application must hold no other match, or it is sent but has no effect |
| Application-based rules in one policy | One global policy for many applications | S8700-6 and S8700-10 from V600R023C10; one such policy per switch |
| Key Service Assurance page | Recognition, policies, iPCA 2.0 and reporting on one page | Same effect as the separate pages; wireless parts stay on the WAC |
| Digital map | Chooses an application and sends the policy along its path | Switches and cloud APs only, not WACs with Fit APs or firewalls; not devices managed through SNMP |
| VIP users | An authorization result marks a user, guest or MAC address as VIP | The WLAN gives the priority; see [campus-wlan.md](campus-wlan.md#queuing-and-scheduling) |
| Intelligent HQoS | An application scheduling template per user group | V200 devices only |

- **A VIP needs its own authorization result**, or the AP cannot tell the user from the others [1].
- **DSCP for voice and video.** Huawei recommends 46 or 32, which land in queues 5 and 4 of the
  switch [1].

## Zero-touch onboarding

A new switch, WAC or AP finds the southbound address of NCE-Campus, registers over NETCONF with
certificates on both sides, and receives its configuration [1].

| Method | How the device learns the address | Devices | Use when |
|---|---|---|---|
| DHCP option | Option 148 (IPv4) or option 17 (DHCPv6, vendor 2011) | Switches, cloud APs, ARs | Normal case on premises |
| Registration query center | Huawei's cloud service, by the serial number (ESN) entered on NCE-Campus | Switches, cloud APs, ARs, firewalls, V200 WACs; **not V600 WACs** | The devices and NCE-Campus can reach the internet |
| CloudCampus APP | Barcode scan | Cloud APs | A few APs |
| By hand | CLI or web | All | Core switches, egress gateways and standalone WACs; Huawei advises against it for the rest |

All from [1]. Email and USB deployment are for AR routers.

**Option 148** [1]:
- **Format**:
  `agilemode=agile-cloud;agilemanage-mode=ip;agilemanage-domain=<address>;agilemanage-port=10020`.
  V600 devices ignore `agilemode`, and accept only an IP address, not a domain name.
- **Who sends it.** Your DHCP server, or the core switch: with *controller address auto-negotiation*
  on the management subnet, the core generates the option itself.
- **Fit APs are different.** They need **option 43** with the WAC's address, and join the WAC
  ([capwap.md](../../techniques/capwap.md#discovery-and-join)). Option 148 on their subnet can turn
  a Fit AP into a cloud AP; where both must exist, add `ap-agilemode=tradition-fit` [1].

**Management VLAN.** A new switch asks for an address in VLAN 1. If its upstream switch announces a
**PnP VLAN** over LLDP, the new switch uses that one instead, and bundles parallel uplinks into
Eth-Trunk 0. A second PnP VLAN serves the APs [1]. So the order is always core, aggregation, access.

**Claiming** [1]:
- **Known serial numbers.** Import the ESNs into the site before the devices arrive. The strictest way.
- **ESN-free.** New devices appear in a list and an administrator approves them; the function ends
  with the validity period of the site code.
- **Approval-free** adds every device that calls in and takes a licence for it. Turn it off as soon
  as the site is up.
- **Topology verification** compares the LLDP neighbours with the imported plan and refuses a device
  in the wrong place.

**If a device does not come up:** it must have factory settings, and nobody may have typed on its
console [1]. A V600 device interrupted during VLAN negotiation must be restarted with an empty
configuration. A device that was online before uses its cached controller address until it is
restarted.

## Monitoring and troubleshooting

NCE-Campus shows state and runs tests; history, causes and scores are in
[campusinsight.md](campusinsight.md#monitoring-and-troubleshooting).

### Features

| Function | What it gives [1] | Limits |
|---|---|---|
| Site and device monitoring | Site health, device state, CPU, memory, ports, alarms | Performance every 5 minutes |
| Clients | Online and past clients, traffic, top applications | Refreshed every 5 minutes, application data every hour |
| WLAN | APs, SSIDs, radios for the last 24 hours, region map | — |
| Digital map | Sites, devices, links, users and applications on one map | Links need LLDP; the background map needs internet access; third-party devices show no state |
| Tests | Ping and trace; cable test on switches and APs; radio ping and neighbour signals on APs | Online devices only |
| Packet header capture | From switch, AP and AR ports, and from AP radios | 300 seconds or 1,000 packets; on switches from V600R025C10, 24 hours or 100,000 packets. On APs incoming packets only. Not the AirEngine x762 or 5761-10W radios |
| Packet path tracing | Interfaces that a flow crossed | APs and **V200** switches; not V600 switches |
| Configuration files | Backup on schedule or on change, comparison, restore | — |
| Consistency check | Differences between controller and device | — |

- **Without CampusInsight** you see that a client failed, not why: authentication, port and PoE logs
  go to CampusInsight only (below).
- **Several clusters** share one login page (the global cluster); each region keeps its own devices,
  and needs its own CampusInsight [1].

### Data collection

- **Where it is set.** *Network Monitoring > Monitoring Settings > Data Collection Settings*, per
  device type and per receiver, NCE-Campus or CampusInsight [1].
- **NETCONF** carries configuration, **HTTP/2** the reports. Fit APs report to port 10032 of
  NCE-Campus and are set up on the WAC [1].
- **Logs that switches send to one side only** [1]:

  | Only to CampusInsight | Only to NCE-Campus | To both |
  |---|---|---|
  | Authentication, port, PoE, forwarding table use, application experience, stack | Radio | Client login and logout, configuration, DHCP, routing protocols, loops, IP conflicts, M-LAG, CPU protection |

### Device support

- **Through NETCONF**: Huawei V200 and V600 switches, WACs, APs, ARs and firewalls, with the
  functions above.
- **Through SNMP**: performance, alarms, configuration files, upgrades and commands, but no
  application or VIP assurance [1]. Points-based licences do not cover it; see
  [Licensing](#licensing).

## Open items

- **ISE 3.5 over pxGrid.** The library lists ISE 3.2 to 3.4 only [1]. POC check: connect the ISE
  release in use, and confirm that a CoA after a posture change updates the IP-Group entry on the
  enforcing switch.

## References

[1] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in, for platforms, scale, latency, high availability, overlay and virtual networks: Learn About Solutions > Introduction to iMaster NCE-Campus > Software and Hardware Configuration Requirements > Installation Resource Configuration Requirements (Service Specifications and Resource Requirements in the On-premises and MSP-owned Cloud Scenarios, Table 1 to Table 15; Server Requirements, Table 1 and Table 2); > Software and Hardware Configuration Requirements > Bandwidth and Latency Requirements; > High Availability (Local HA Solutions; Disaster Recovery Solutions); NCE Function Configuration Guide > VXLAN Fabric Network Management > VXLAN Fabric Resource Planning; > Managing VXLAN Fabric Networks; > VXLAN Virtual Network Configuration; > Common Change Operations > Configuring a Bypass Policy for VXLAN Fabric Network. Confirmed Dec. 23, 2026. For the rest: Learn About Solutions > Introduction to iMaster NCE-Campus > Product Positioning and Characteristics > Product Positioning; > System Architecture and Installation Networking > System Architecture; License Usage Guide > License Business Model > License Business Model Classification (Table 1 and the licence types after it); License Usage Guide > Commercial License > Global Perpetual License Usage Guide in the On-Premises Scenario (N1 Mode) > License Control Item; Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > O&M Deployment > Configuring Campus Network Devices to Report Data to iMaster NCE-Campus (Table 1 and Table 2); NCE Function Configuration Guide > Admission Management > Client Management > Introduction to Client Identification > Client Identification Principles > Fingerprint Identification > Client Fingerprint; NCE Function Configuration Guide > Admission Management > Client Management > How to Deploy Client Identification > How to Deploy Client Identification on iMaster NCE-Campus > Client Identification Configuration Process; > Configuring AI Clustering-based Identification and > Configuring AI Ledger-based Identification (Prerequisites, notes); > How to Ensure Client Security > Configuring Client Anti-Spoofing; > Configuring Unauthorized Client Access Prevention; NCE Function Configuration Guide > LAN-side and WAN-side Network Configuration > Network Configuration (Expert Mode) > Single-Device Configuration (Expert Mode) > Single-Device Configuration (Full Configuration) > Single Device Configuration (NEs/V600 ARs/LSWs/WACs/APs/Firewalls Running V600R019 and Later Versions) > Configuring the Wi-Fi PHY Protection License > Configuring the Wi-Fi PHY Protection License for APs; Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > Security Deployment > Configuring Campus Intranet Security > Configuring PHY Protection; Solution Deployment Guide > Cloud Managed Campus Network > Deployment Guide > Security Deployment > Deploying SmartAD > Configuring SmartAD > Deployment Process of SmartAD (Table 1). Confirmed Dec. 17, 2026. For the NAC platform and the Security sections added Dec. 23, 2026: NCE Function Configuration Guide > Admission Management > Access Authentication Overview; > Access Authentication Networking (Tables 1 and 2, HACA attributes); > Feature Requirements of Admission Authentication; > Admission Resource > Guest Management; > Access Authentication Configuration (Cloud Platform Built-in Authentication; 802.1X Authentication > Certificate-based 802.1X Authentication > Boarding Certificate Authentication; MAC Address Authentication; CWA; RadSec Authentication; Mixed Authentication); > Client Management > How to Ensure Client Security > Configuring an Automatic Client Blocking Policy; > Admission Device > Admission Device Management; > Admission Policy > Authentication and Authorization; > Free Mobility (Configuring a Security Group; Configuring Access Control Policies, Table 1); > Authentication Bypass (Introduction, Configuration Process of Fast Bypass, How Do I Configure Fast Bypass?); > Authentication Component Management (Overview, Tables 1 to 3; Principles; Feature Requirements); > VAS > Interworking with an MDM System to Implement Authentication and > Interconnecting with the Core Network to Implement Secure Access Authentication for Cellular Network Clients; > Admission O&M > Online User Control; Configuring a Policy for Collaboration Between iMaster NCE-Campus and HiSec Insight; Solution Deployment Guide > Access Authentication Deployment > Configuring Intelligent Endpoint Security > Configuring 802.1X Authentication and > Interconnecting with Third-Party Admission Devices. Also: > Admission Resource > Passive Identity Service > Configuring a pxGrid Connection (Constraints); > VAS > Interworking with an MDM System to Implement Authentication > Configuring Interconnection with an MDM Server. For application experience, onboarding and monitoring: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > Experience Assurance Deployment > Configuring Application Identification; > Configuring Application Analysis (Configuring Traditional QoS Functions, Configuring Intelligent HQoS (V200), Configuring an Application-based Traffic Policy, Configuring VIP User Experience Assurance); > Configuring Key Service Assurance; > O&M Deployment > Configuring Campus Network Devices to Report Data to iMaster NCE-Campus (Table 1 to Table 4); > Performing O&M Through the Digital Map > Digital Map Constraints and Limitations; NCE Function Configuration Guide > Site Deployment > Deployment in the LAN Scenario > Device Requirements and Application Scenarios in Different Deployment Modes (Table 1); > LAN-side Device Deployment (NETCONF) > DHCP Option-based Deployment (Common Scenario, ESN-free Deployment); > Deployment Through the Registration Query Center; > Configuration Before Deployment > Adding Devices > Introduction to NETCONF > Interaction Between Huawei Switches and iMaster NCE-Campus; > NETCONF-based Device Management and Maintenance > Device Fault Detection and Location (Testing and Diagnosing Devices, Obtaining Packet Headers, Tracing Packet Paths); > Device Configuration File Management; Learn About Solutions > Introduction to iMaster NCE-Campus > Functions > Network Service Monitoring > Service Monitoring and Statistics Collection. Confirmed Dec. 23, 2026.

[2] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Installation > License Usage Guide > License Types > N1 License (Precautions for Using N1 Software Packages); > License Control Items > N1 License Control Items (function items, Minimum Version Required and Applicable series of each package). Confirmed Dec. 17, 2026.

[3] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Installation > License Usage Guide > License Control Items > N1 License Control Items (88039SYW, "Package for increasing the number of PHY protection APs on NCE-Campus"). Confirmed Dec. 17, 2026.

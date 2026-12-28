# Cisco Meraki SD-WAN Solution

**Scope: the Cisco Meraki SD-WAN: MX appliances and Secure Routers at every site, joined by Auto
VPN and run from the Meraki dashboard**, release MX 26.2, checked Dec. 28, 2026. It also covers
Secure Routers with IOS XE that are run from the same dashboard. The file follows the solution
layout in [network-design.md](../../scenarios/network-design.md#solution-file). Each product has
its own file, listed in [Components](#components); see the [Cisco hub](cisco.md) for other product
lines. The network inside a site is in [meraki-campus-solution.md](meraki-campus-solution.md).

**Read this first: the dashboard organization is the SD-WAN.** All sites in one organization can
join by themselves; a site in another organization is a stranger that needs a plain IPsec tunnel
[1]. The cloud hands out addresses, keys and routes, and traffic goes directly between the
sites [2]. There is no controller to size or to run. In return, some settings that a large
network needs can only be made by Cisco's support ([WAN routing](#wan-routing)).

Left out: migration from another WAN, voice systems, remote access for users, and the functions for
managed service providers.

## Business model

### What makes a site part of the SD-WAN

| Item | Needed? | What it adds |
|---|---|---|
| MX, Z, vMX, or a Secure Router with MX OS | Yes | See [meraki-mx.md](meraki-mx.md) |
| Licence, any tier | Yes, for each device or pair | Auto VPN, path selection, BGP and VRFs are in every tier ([Licensing](meraki-mx.md#licensing)) |
| Secure SD-WAN Plus, or Advantage | For the functions below | See the list |
| Dashboard | Yes | Included, in Cisco's cloud only |
| Cisco Secure Access | Where a cloud service inspects the internet traffic | Its own subscription |

**Design choices that force Secure SD-WAN Plus or Advantage** [3], [4]:

- local breakout by application (*Smart Breakout*);
- path selection for internet traffic by quality (*SD-Internet*);
- health of WAN lines, web applications and calls (*Meraki Insight*);
- group tags set by the MX itself.

A vMX in a network keeps the MX licences of that network off Advantage [4]. Give each vMX a
network of its own.

### Limits that rule it out

Check these before anything else. Each one is explained further down.

| Need | Meraki SD-WAN |
|---|---|
| Management on your own servers | Not possible |
| VRFs at a hub in the data center | Only with a routed hub; not with the one-armed hub that Cisco recommends ([Segmentation across the WAN](#segmentation-across-the-wan)) |
| More than 10 Gbps of VPN at one hub | Not in one device; several hubs, divided by branch ([SD-WAN scale](#sd-wan-scale)) |
| Tunnels between branches on demand | No. Through the hub, or a full mesh of few sites |
| Repair of lost packets (error correction, duplication) | None described ([Repair](#repair)) |
| Multicast between sites | Forwarded between VLANs of a site only, not over the VPN [5] |

### MX OS or IOS XE

The Secure Routers 8000 come with one of the two systems. Both can be run from the dashboard and
use Auto VPN, but **they do not mix: one organization has Auto VPN either for MX or for IOS XE**
[6].

| | MX OS | IOS XE, from the dashboard |
|---|---|---|
| State | In full use | **Beta access must be switched on; configuration by API** [6]. Auto VPN [7] and traffic rules [8] can be set on the pages as well |
| Models | All in [meraki-mx.md](meraki-mx.md) | C8130, C8131, C8140, C8151, C8161, C8231, C8235, C8355, C8455, C8475, C8550, C8570, all *-G2*; from 26.1.1, 26.1.2 or 26.2.1 by model [9] |
| Encryption of Auto VPN | AES-128 [10] | AES-256-GCM, with a key exchange that resists quantum computers [7] |
| Tunnels between hubs | Yes, a full mesh | **No**, nor anything that needs them [7], [11] |
| Pair of devices | Active/passive; with 26.2 also shared lines | Active/passive from 26.2.1; NAT and firewall sessions are lost [12] |
| Load sharing over two tunnels | Yes | Sources differ; see [Open items](#open-items) |
| BGP toward the LAN | Hubs and branches | Hubs only, at most 10 neighbours [6] |
| IPv6 | With IPv4 beside it | No [6] |
| Traffic rules | — | At most 8 [8] |
| IPS, content filter | Yes | Only in the mode *Service plane heavy*; a change of mode restarts the router [13] |

- **Take MX OS for a Meraki SD-WAN today.** Take the same hardware with IOS XE in the [Catalyst
  SD-WAN](catalyst-sd-wan-solution.md). This is the file's own advice, until the beta ends.
- **"Not listed" means "not supported"** for IOS XE under the dashboard [6].
- **Under the dashboard the console and SSH are closed.** Going back means a factory reset that
  also deletes the software images; have them ready on a USB stick [9].

From here on the file describes MX OS, unless IOS XE is named.

## Components

| Product | Role | Release | File |
|---|---|---|---|
| MX, Secure Routers with MX OS | Edge of a branch, hub | MX 26.2 | [meraki-mx.md](meraki-mx.md) |
| vMX | Hub in a public cloud or on a server | MX 26.2 | The same |
| Z4 | Home office | MX 26.2 | The same |
| MG | Cellular line for any of them | — | The same |
| Secure Routers with IOS XE | The other kind of edge, see above | IOS XE 26.2.1 | [secure-router.md](secure-router.md) |
| Dashboard | Configuration, routes, keys, monitoring | — | [meraki-dashboard.md](meraki-dashboard.md) |
| ThousandEyes | Tests from the MX | — | [thousandeyes.md](thousandeyes.md) |

## Feature names

| Area | Name | What it is | Where |
|---|---|---|---|
| Structure | *Organization* | The customer's account; also the border of the SD-WAN | [SD-WAN control model](#sd-wan-control-model) |
| | *VPN registry* | Cloud service that tells each device the addresses of the others | The same |
| | *Hub (Mesh)*, *Spoke* | The two roles of a site | [Site types and roles](#site-types-and-roles) |
| | *VPN concentrator*, *one-armed*, *passthrough* | A hub with one interface, behind the firewall of the data center | The same |
| | *Exit hub*, *Default route* | The hub that also gets the internet traffic | [Internet and cloud access](#internet-and-cloud-access) |
| Tunnels | *Auto VPN* | Tunnels between Meraki devices, built by the cloud | [WAN overlay](#wan-overlay) |
| | *IPsec VPN*, formerly *non-Meraki VPN* | Tunnels to anything else | [Interworking and migration](#interworking-and-migration) |
| | *Multi-Uplink Auto VPN*, formerly *Active-Active AutoVPN* | Tunnels over all lines at once | [Underlay](#underlay) |
| Failover | *Warm spare* | Two devices as one | [Redundancy and failover](#redundancy-and-failover) |
| | *DC-DC failover* | A second hub with the same networks | The same |
| | *Hub priority*, *concentrator priority* | Order of hubs for a branch; order of hubs for other hubs. From 26.2 the second is *hub to hub priority* | [WAN routing](#wan-routing) |
| Paths | *SD-WAN policies*, *flow preferences* | Path selection by application or address | [Application-aware path selection](#application-aware-path-selection) |
| | *Performance class* | The target for loss, delay and jitter | The same |
| | *SD-Internet* | The same for traffic that goes directly to the internet | The same |
| Internet | *VPN exclusion*, *local internet breakout*, *Smart Breakout* | Traffic that leaves at the branch although the rest goes to the hub | [Internet and cloud access](#internet-and-cloud-access) |
| | *Cisco SASE*, *Secure Access*; before it *Secure Connect* | Cisco's cloud security service | The same |
| | *Cloud hub*, *hybrid spoke*, *enrolled hub* | Roles together with Secure Access | The same |
| Security | *Threat protection*, *AMP* | Snort with Cisco's rules; malware check of downloads | [WAN edge protection](#wan-edge-protection) |
| Segments | *Adaptive Policy* | Group tags, from Cisco TrustSec | [Segmentation across the WAN](#segmentation-across-the-wan) |
| Older | *AutoVPN* | Older spelling of Auto VPN | — |

## Security

### WAN edge protection

**Every branch MX is a full firewall.** That is the main difference from a plain WAN router. A hub
is not: Cisco wants the security functions off there [14].

| Function | Notes | Licence |
|---|---|---|
| Stateful firewall by address and by application | **Lets everything out until you write a rule** [15] | Every tier |
| Intrusion prevention or detection (Snort) | LAN to internet and between VLANs, not within a VLAN [16] | Advanced Security, or Essentials |
| Malware protection | Files over HTTP [16] | The same |
| Content filter by category | By the server name for HTTPS; not for QUIC [17] | The same |
| Decryption of HTTPS, from MX 26.2 | Feeds the IPS only [18] | The same |

- **Block QUIC** (UDP 80 and 443) at the firewall, or the content filter does not see it [17].
- **Rule sets of the IPS:** *Connectivity*, *Balanced* (the default) and *Security* [16]. The
  throughput in the data sheets is for the first one ([Performance](meraki-mx.md#performance)).
- **Changing IPS settings can interrupt the site** for a moment [16].
- **Decryption by group, not for all.** Switch it on in a group policy for managed computers that
  trust your certificate. Send DNS through the MX and block encrypted DNS, or the exceptions do not
  work [18].
- **Protect VRFs separately:** see [Segmentation across the WAN](#segmentation-across-the-wan).

**Rules for traffic between sites** are a list of their own, *Site-to-site outbound firewall*:

- One list for the whole organization, checked **only where traffic enters the tunnel** [19].
  The other firewall rules by address do not apply to VPN traffic.
- A rule therefore works at the site of the source. Traffic that another make's VPN device starts
  toward you cannot be blocked by it [19].
- The list also covers BGP to IPsec peers. A rule that denies everything needs an exception for TCP
  179 [20].
- Rules by application of the local firewall do apply to VPN traffic as well [19].

**Where to inspect:**

| Task | Where |
|---|---|
| Internet access of a branch | The branch MX, or a cloud service |
| Internet through the hub | **At the branch MX, or at a firewall behind the hub.** The exit hub itself does not filter, block or scan traffic that arrives by VPN; it only detects [21] |
| Branches toward the data center | A firewall behind the hub |

**Identity of the devices:** by serial number in the organization; keys come from the cloud. No
shared key is ever typed in.

## WAN

### SD-WAN control model

| Task | Who does it |
|---|---|
| Admission of a device | The dashboard: the device is claimed into the organization |
| Configuration, software | Dashboard |
| Addresses of the other sites | VPN registry, two servers |
| Keys of the tunnels | The cloud, as part of the configuration [21] |
| Routes | The dashboard writes static ones; with BGP the devices exchange them [22] |
| Measuring and choosing the path | Each device |

**What each site must reach, on every line:** the dashboard, and the VPN registry on UDP 9350 to
9381 [21]. The tunnels use UDP ports from 32768 to 61000 at both ends [21].

- **Each line registers on its own.** A private line without a way to Cisco's cloud carries no
  tunnel [14], and the MX takes it for dead ([Underlay](#underlay)).
- **Two organizations are two SD-WANs.** Split only for a reason: data in another region, two
  companies, or a limit. Join them by IPsec with BGP between two hubs [23].

### Site types and roles

| Role | What it does | Design rules |
|---|---|---|
| Spoke | Branch. Tunnels to its hubs only; reaches other branches through them | **The default for every branch** [14] |
| Hub, one-armed | One interface in the data center, behind the edge firewall. No NAT, no VLANs | **Recommended by Cisco for data centers** [14]. A pair with a virtual address |
| Hub, routed | Its own internet lines and LAN | For a head office without a data center, and where VRFs must reach the hub |
| Mesh site | Set as a hub too, so that all of them join directly | At most a few sites: 50 sites with two lines need 196 tunnels each [14] |
| Cloud hub | vMX in the cloud, or Secure Access | See [Internet and cloud access](#internet-and-cloud-access) |
| Home office | Z4 as a spoke | One line |

Which model fits which role is in [meraki-mx.md](meraki-mx.md#roles).

- **Hubs are dedicated devices,** with IPS, content filter and traffic analysis off [14].
- **Never bind a hub to a template.** Branches cannot choose it as their hub then [24].
- **Hubs with a public address or a fixed port.** Behind a strict firewall or a carrier's NAT set
  *Manual: Port forwarding* and a static address [25].
- ***NAT type: Unfriendly*** in the dashboard: the NAT in front changes the port for each destination,
  or uses two public addresses. The tunnels fail. Give the MX one public address, and forward one
  fixed UDP port to it [26]. The principle is in
  [overlay-architecture.md](../../techniques/overlay-architecture.md#nat-between-the-sites).

### Underlay

| Line | How |
|---|---|
| Internet | DHCP, static or PPPoE |
| MPLS | As a WAN line, if the cloud can be reached through it; or on the LAN side with a static route |
| Cellular | Built in, or an MG in front of a WAN port ([Cellular](meraki-mx.md#cellular)) |

- **Turn on *Multi-Uplink Auto VPN*.** Without it the tunnels use the first line only, and there is
  no path selection [27].
- **Enter the true bandwidth of each line.** Load sharing, priorities and the usage alarm are
  calculated from it [27].
- **MPLS as a WAN line:** two sites with the same public address try each other's private address,
  so the tunnel stays inside the MPLS network [28]. The MPLS line needs a route to the internet
  for the registry.
- **MPLS on the LAN side:** a static route that depends on ping comes before Auto VPN. It is
  dropped after 5 lost pings, 15 seconds, and comes back after 3 good ones [29]. Use it for a
  carrier network that cannot reach the internet.

**When is a line dead?** [30]

| Fault | Found after |
|---|---|
| Cable pulled | At once |
| Next router gone (ARP) | About 2 minutes |
| Link up, no internet | **Up to 5 minutes.** DNS, ping and HTTP tests must all fail for 300 seconds |

This decides for internet traffic. Tunnels react much faster ([Redundancy and
failover](#redundancy-and-failover)).

### WAN overlay

| Item | Value |
|---|---|
| Protocol | IPsec in UDP, tunnel mode |
| Encryption | AES-128, always on; cannot be changed [10] |
| Through NAT | By itself: both sides send first, with ports learned from the registry [2]. After 10 minutes without any peer the MX takes new ports [10] |
| Topology | Hub and spoke, or mesh |

- **A customer who demands AES-256** cannot use Auto VPN between MX devices. Ask before the offer.
- **Tunnels form over every pair of lines.** Counting them is in
  [meraki-mx.md](meraki-mx.md#data-plane).
- **Hubs always build a mesh among themselves.** Cisco's support can switch it off for the whole
  organization; branches of different hubs then cannot reach each other [31].
- **Two sites with the same addresses:** *VPN subnet translation*, one to one. Cisco calls it an
  emergency measure and prefers new addresses [14].

### WAN routing

**Two ways to distribute routes:**

| | Static, by the dashboard | BGP |
|---|---|---|
| Default | Yes | Switched on for the organization [22] |
| Who learns what | **Every site gets every network of the organization** [31] | Branches learn from their hubs by iBGP |
| Toward the data center | OSPF, which only announces; or static routes | eBGP, both directions |
| Order of the hubs | The list of hubs at the branch | The same list; the second hub adds its AS number once more, also toward the data center [22] |
| Use | Small networks | **Two data centers, or more than a handful of networks behind the hubs.** This is the file's own advice |

- **One AS number for the whole organization** [22].
- **A hub does not learn the branches of another hub by BGP,** since iBGP does not pass routes on.
  It knows them by the dashboard's static routes, but cannot announce them to the data center
  [22]. So **connect each branch to a hub in every data center.**
- **The order of preference:** connected, remote users, static, Auto VPN, IPsec peers, BGP
  [32]. A static route or an Auto VPN route beats eBGP. From 26.2 eBGP can be put before Auto
  VPN [22].
- **The hub never passes routes from one data center to the other.** *Allow Transit* changes it,
  and Cisco advises against it [22].
- **Filters:** inbound from 26.1.1, outbound from 26.2.1, by exact prefix only [22]. A limit on
  received prefixes ends the session.
- **Not in networks bound to a template** [22]. A branch with BGP toward its LAN has to be
  configured alone or by API.

**Two traps of the static way** [31]:

| Trap | Effect | Remedy |
|---|---|---|
| Two hubs announce overlapping, not identical, networks | The more specific route stays, even with its hub dead | Announce **the same prefixes** from both hubs |
| Branches with a different order of hubs | Request and answer take different ways | The same order in one region |

**What only Cisco's support can change,** each for the whole organization [31]:

| Setting | Use |
|---|---|
| No tunnels between hubs | Regions that need not reach each other |
| No routes between branches | Franchise; or tables too long for small models. A summary route at the hub restores the reachability |
| Tracking of all hub routes | Lets a route to a dead hub disappear when overlapping networks cannot be avoided |
| Summary routes off | They are on by default; off for finding faults |

### Segmentation across the WAN

| Way | From | Limits |
|---|---|---|
| Firewall rules between sites | Always | By address; one list |
| VRF, carried in the tunnel | MX 26.1.4 [33] | See below |
| Group tag, carried in the tunnel | MX 18.1 [34] | See below |

**VRFs** [33]: 29 beside the default one for the organization with 26.2, 7 with 26.1.

- **Not in passthrough mode,** and so not on a one-armed hub. A network with VRFs needs routed hubs.
- **Firewall, content filter and the rules between sites work in the default VRF only.** For the
  others write group policies.
- **At the hub, eBGP in a VRF announces local networks only,** not those of the branches (26.2.1).
  The data center needs static routes for them.
- No OSPF, no IPv6, and remote users end in the default VRF.
- **Path selection** can use the VRF from 26.2.

  With these limits VRFs suit guests and tenants whose traffic ends at the branch or at another
  branch. Where the data center must keep segments apart as well, compare the [Catalyst
  SD-WAN](catalyst-sd-wan-solution.md#segmentation-across-the-wan). This is the file's own advice.

**Group tags** [34]:

| Task | From | Co-termination licence |
|---|---|---|
| Carry the tag between VLANs and over Auto VPN | 18.1 | Advanced Security |
| Carry it out of the WAN port of a one-armed hub | 18.2 | Advanced Security |
| Set it by port or VLAN | 18.2 | Secure SD-WAN Plus |
| Set it by group policy | 26.1.2 | Advanced Security |
| Set it by address; enforce the rules between groups | 26.2.1 | Secure SD-WAN Plus |
| Set it by RADIUS or for remote users | Not yet | — |

- **The switch or access point sets the tag, the MX carries it.** The port between them must be a
  trunk with *Peer SGT capable* at both ends.
- In a subscription, carrying is in Essentials and setting in Advantage [4].

### Internet and cloud access

**Three ways out,** chosen for each branch:

| Way | How | Use |
|---|---|---|
| Local | The branch sends only the networks of the VPN into the tunnel (*split tunnel*) | **Default, and Cisco's recommendation** [10]. The branch MX inspects |
| Central | *Default route* set for one or more hubs | Central firewall; rules that demand it |
| Cloud service | Tunnels to Secure Access or another provider | Many branches, users outside the office, no inspection on the MX |

**Central, with exceptions for good SaaS applications:**

- *VPN exclusion* by address, port or DNS name: every tier. By application (*Smart Breakout*), from
  26.1: Secure SD-WAN Plus or Advantage [35].
- **By DNS name it needs plain DNS over UDP** that passes through the MX. It fails when the name
  points to another domain by CNAME [35].
- **If the only hub is lost, a branch may send its internet traffic out locally,** without the
  central firewall. Write deny rules at the branch if this must not happen [36]. Cisco's pages
  do not agree on this; see [Open items](#open-items).

**Cisco Secure Access,** two ways to connect:

| | Auto VPN to cloud hubs | IPsec tunnels |
|---|---|---|
| Set up | In the dashboard: *SASE > Sites*, by region | By hand at each peer, or by tag |
| From | MX 19.1; new 8000 models 26.1.4 or 26.1.5 [37] | 19.1.4 |
| Internet of the branches | Yes | Yes, with a default route [38] |
| Users to private applications | Yes | Only with BGP [38] |
| Lines used | 1 and 2 [39] | All, with *Multi-Uplink IPsec* [40] |

**Take the Auto VPN way** for new networks. This is the file's own advice. What changes when it is
switched on [41]:

- **Branches no longer reach each other through your own hubs,** but through the cloud. With a
  licence for internet access only, this breaks traffic between branches until support turns it
  back. Plan a maintenance window.
- **Routes come by BGP only.** The static routes of the dashboard disappear.
- **No exit hubs** beside it [42], and no Umbrella DNS integration or Secure Connect in the
  same organization [37].
- **One organization to one Secure Access account** [37].

| Size of the Secure Access design | Limit [41] |
|---|---|
| Routes on an MX hub | 10,000 |
| Routes on a cloud hub | 70,000 |
| Sites in a region | 1,000 with 10 prefixes each; 2,500 with 28 each, if the sites learn only a default route |
| Own hubs, connected to the cloud as well | 2 with many branches; 100 without branches |
| Sites added in one step without a template | 200 |

**Other cloud services** (Zscaler, Netskope, Prisma Access, Microsoft): IPsec with IKEv2.

- **Main and spare tunnel,** from 19.1.4: an HTTP test every 10 seconds, failover within 30
  [43]. **Without such a test there is no failover,** and with it off the traffic of a dead
  tunnel is lost [1].
- **If both are dead,** traffic stops, unless *failover to DIA* is on. Off by default [43].
  Decide it with the security team.
- **Two tunnels at once over both lines,** from 19.2 with static routes, from 26.2.2 with BGP
  [40].
- **No main and spare for a tunnel with BGP** [43]. BGP itself chooses there.

**Public clouds:** a [vMX](meraki-mx.md#virtual) as a hub, two of them with BGP to the cloud's
router, up to 1 Gbps each. For AWS the dashboard can create it [44].

**China:** Auto VPN works inside China on Cisco's Chinese cloud. **Traffic across the border needs
a line from one of the three state carriers,** with BGP or OSPF between the two networks [45].
The devices belong to a separate organization there.

### Redundancy and failover

| Failure | What happens | Time |
|---|---|---|
| Line cut, tunnels on both | Flows move to the other tunnels | Less than 100 ms [10] |
| Line loses packets, with a class for it | The same | About 500 ms, for a loss limit under 5 % [10] |
| Tunnel dead, no policy | The route is dropped | 30 to 40 seconds [25] |
| Line without internet, traffic to the internet | The other line | Up to 5 minutes [30] |
| Device of a pair | The spare takes over | 3 seconds; 30 for a concentrator pair ([High availability](meraki-mx.md#high-availability)) |
| Hub | The next hub of the list | 20 to 30 seconds [25] |

**Cisco's pages differ** here: another one gives up to 30 seconds for path selection [25]. The
short times hold for tunnels on both lines **and** a policy. So write a policy also for ordinary
traffic. This is the file's own advice.

- **BGP holds a dead peer for 240 seconds** by default [22]. From 26.2 the session ends with the
  tunnel. Before it, set a shorter time; toward the data center set it as well, for each neighbour.
- **Return to the first line:** *Graceful* leaves running sessions where they are and is the
  default; *Immediate* cuts them [30]. Networks bound to a template have the first one only.
- **A route from eBGP stays** on a line that has failed the internet test, as long as the neighbour
  answers [22]. Good for MPLS lines.

**Recommended:**

| Site | Design |
|---|---|
| Small branch | One MX, two lines from different carriers, or one and cellular |
| Branch that must survive a device | A pair, both lines to both devices |
| Data centers | A pair in each of two; all branches connected to both, in the order of the region |

### Interworking and migration

| Other side | How |
|---|---|
| Sites on plain MPLS | Through a hub, or on the LAN side of an MX ([Underlay](#underlay)) |
| Partner, other vendor's router, other organization | IPsec with static routes or BGP. No path selection. At most 1,500 peers advised [1] |
| Cisco Catalyst SD-WAN | A workflow in the dashboard, see below |

**An MX does not pass traffic between Auto VPN and an IPsec peer unless BGP runs over the IPsec
tunnel** [32].

**Interconnect with the [Catalyst SD-WAN](catalyst-sd-wan-solution.md)** [46]:

| | |
|---|---|
| Builds | Up to two IPsec tunnels, each with an eBGP session: one MX hub to one or two Catalyst routers of a site |
| Main and spare | By BGP weight and a longer AS path |
| Meraki side | A one-armed hub, MX 19.1 or later; a pair needs the virtual address |
| Catalyst side | **Manager hosted by Cisco**, 20.15 or later; routers with IOS XE 17.15 or later |
| Limits | At most two routers at the Catalyst site; one configuration group, used by no other site; WAN interface with static addresses, not DHCP |
| Between the two | No NAT; put them in the same data center |
| Segments | The workflow asks for one VPN of the Catalyst side |
| Monitoring | Tunnel, BGP, routes and bytes, on the page *Interconnects* |

- **Build it in two data centers,** one interconnect in each. This is the file's own advice.
- **A Manager on your own servers** is ruled out. IPsec and BGP by hand remain.

## Application experience

### Application recognition

**The engine is NBAR,** in every MX and Z from MX 16, with more than 1,500 applications [47].

- **Set *Traffic analysis* to *Detailed*.** With MX 19.1 the list of applications then updates
  itself from Cisco's cloud (*SD-AVC*), also for recognition by the first packet. In return the MX
  sends selected traffic data to that service [47].
- **Networks bound to a template get a much shorter list** [48]. Weigh this before putting
  branches with application rules under a template.
- **Own applications:** by host name, address or port [27].

### Classification and marking

- **The mark survives.** DSCP goes through the tunnel unchanged and is copied to the outer header,
  so that the carrier can use it [49].
- **The campus marks, the MX trusts.** Take over the classes of [Classification and
  marking](meraki-campus-solution.md#classification-and-marking).
- **A traffic rule can set another mark** [27].

### Queuing and scheduling

| Queue | Share under load [27] | Gets |
|---|---|---|
| Realtime | 8 | **Only packets marked EF** |
| High | 4 | By rule |
| Normal | 2 | By rule |
| Low | 1 | By rule |

- From MX 18.2 the shares are weights, and an empty queue gives its share to the others.
- **Voice must arrive marked EF,** or be marked by a rule. No other traffic can enter the first
  queue.
- **There is no guarantee for each branch at the hub.** No function like per-tunnel shaping is
  described. A branch with a slow line can be flooded by the hub; set the priorities at the hub as
  well, and the true bandwidth at the branch.
- **IOS XE from the dashboard:** the same four classes, but chosen by DSCP alone; realtime takes
  CS4 to CS6 and AF4 as well, up to 50 % of the line. **Unmarked traffic goes to *Low*** [8].

### Application policy

**Three separate lists,** all under *SD-WAN & traffic shaping*:

| List | Decides | Order |
|---|---|---|
| SD-WAN policies, VPN | Line for traffic into the tunnel | From the top |
| SD-WAN policies, internet | Line for direct internet traffic | Own rules, major applications, categories [50] |
| Traffic shaping rules | Priority, bandwidth for each client, mark | From the top; own rules before the default ones [27] |

They hold for one network. For many branches use a template or the API ([Management
platform](#management-platform)).

### Application-aware path selection

#### Measurement

| Traffic | Measured by |
|---|---|
| In the tunnel | A packet of about 100 bytes every second in every tunnel; loss, delay, jitter [10] |
| To the internet | A ping to one address, 8.8.8.8 unless changed [50] |

**Change the address** to one of your main SaaS provider or carrier that answers pings. One address
judges the whole line, not the way to each application [50].

#### Selection

The order for a flow in the VPN [10]:

1. Is there a tunnel on more than one line? If not, take the only one.
2. Does a rule with a *performance class* match? If exactly one path is good enough, take it.
3. If several are, or none, take the preferred line of the rule.
4. Without a rule: share over the lines if *load balancing* is on, otherwise use the first line.

| Choice in a rule [51] | Meaning |
|---|---|
| WAN 1, WAN 2 | This line, until it is down or worse than the class |
| *Best for VoIP* | The line with the best voice score at the moment |
| *Load balance* | All lines that meet the class |
| *Global preference* | The first line of the network |

A starting set, the file's own:

| Traffic | Choice | Class |
|---|---|---|
| Voice, video calls | *Best for VoIP* | — |
| Business applications | WAN 1, change on *poor performance* | 150 ms, 2 % loss |
| Everything else | *Load balance* | Own class with 5 % loss |

- **Write your own class for calls to the internet.** The built-in class *VoIP* calls a line bad
  only above 60 % loss, by Cisco's page on internet policies [50].
- **ICMP does not follow these rules** [27]. Do not test them with ping.

#### Switching

- **In the VPN** in about half a second ([Redundancy and failover](#redundancy-and-failover)).
- **To the internet only new sessions move,** within 30 seconds; a running call stays on the bad
  line [50].
- **SD-Internet needs** Secure SD-WAN Plus or Advantage, and does not run on a vMX or Z4 ([Feature
  gates](meraki-mx.md#feature-gates)).

#### Repair

None described: neither error correction nor duplicated packets, nor compression or TCP
optimization. For lines with constant loss, compare the [Catalyst
SD-WAN](catalyst-sd-wan-solution.md#repair).

## O&M

### Management platform

**The [Meraki dashboard](meraki-dashboard.md)** manages the WAN edge together with switches, access
points and sensors of the site. This is the strongest reason for the solution where the campus is
Meraki as well.

| Many branches by | Good for | Not for |
|---|---|---|
| Template | Equal shops, with address ranges given out by the dashboard | BGP; the full list of applications; hubs; functions of Advantage [4] |
| API, or a copied network | Branches with differences; everything above | Teams without a script or tool |

Details are in [meraki-dashboard.md](meraki-dashboard.md#wan-edge).

### Zero-touch onboarding

1. Claim the order number into the organization.
2. Create a network for the branch, from a template or a copy, and add the device.
3. On site somebody connects power and line. With DHCP the MX finds the cloud, loads its
   configuration and builds the tunnels.

- **Without DHCP** somebody on site enters the address on the *local status page* [10].
- **IOS XE from the dashboard:** the router must be in autonomous mode, with its line on the
  highest numbered port, untagged. The first loading takes up to 15 minutes [9].

### Monitoring and troubleshooting

#### Features

| Question | Tool | Note |
|---|---|---|
| Is a site or tunnel down? | *VPN status* for the organization | Alarm for a dead tunnel after 5 minutes [52] |
| How good is a tunnel? | *VPN status*, by peer: loss, delay, jitter, voice score | Up to a month back; two lines needed. Look from the branch, not from a one-armed hub [53] |
| Which path do flows take, and why? | *Uplink decisions* on the same page | — |
| How good are the lines? | *WAN health*, for the whole organization | Secure SD-WAN Plus or Advantage |
| Is it the LAN, the line or the application? | *Web app health* | The same; about 10 applications [54]. At the branch: a hub does not see it for traffic from the VPN [55] |
| Is it the provider's network? | [ThousandEyes](thousandeyes.md) agent on the MX | Routed mode; units in the ThousandEyes account |
| Is the BGP neighbour up? | *Dynamic protocol status* | From 18.2 |
| What is in the packets? | Packet capture in the dashboard | — |

- ***Meraki Insight* on the 8000 needs MX 26.2** [4]. Its introduction page still says that
  these models are not supported [55].
- **WAN alarms by threshold** (loss, delay, use) go by e-mail and webhook, with Insight only
  [56].

#### Data collection

| Method | Feeds |
|---|---|
| Management tunnel to the cloud | Dashboard |
| NetFlow version 9, one collector for a network [57] | Your own collector |
| Syslog: events, IDS alerts, URLs, flows; encrypted from 26.1 [44] | Your own systems |
| API and webhooks | The same |

### AI assistant

| | Asked | Changes the network |
|---|---|---|
| [Dashboard](meraki-dashboard.md#ai-assistant) | Health of sites, reason of a lost tunnel, single points of failure among the lines [58] | Only workflows that you approve |

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| One line of a branch | Everything, over the other line | Internet sessions on that line; new ones up to 5 minutes if the cable stays up | Two carriers |
| Device of a branch, no spare | — | The site's WAN | A pair, or a device in stock |
| Device of a pair | The site | Remote users connect again; sessions as well without a virtual address | Virtual addresses |
| One hub location | The other hubs, by the list | Networks announced by that hub alone | Same prefixes from both |
| All hubs | Local internet access | The data center, **and all traffic between branches** | Two locations |
| Cloud security service | Traffic between sites, if it does not run through the service | The internet, unless *failover to DIA* is on | Decide with the security team |
| **The cloud, for a few hours** | Traffic, and tunnels that are up, as long as no address changes [26] | Changes, monitoring, new tunnels | Static public addresses at the hubs |
| **The cloud, for longer** | Local traffic, with interruptions | **An MX that has not reached the dashboard for 8 hours restarts** [59]. After some hours the registry forgets the devices, and tunnels go down [26] | A second way to the cloud at each hub |
| Licence, co-termination | — | **The devices stop forwarding** after the grace period ([Licensing](meraki-dashboard.md#licensing)) | Subscription; date in the calendar |

- **An isolated network does not suit the solution.** An MX on a private line alone, with no way to
  the cloud, restarts after 8 hours, and builds no tunnel.
- **Let a change settle for 30 minutes.** After it a configuration counts as safe. An MX that loses
  the cloud earlier goes back to the one before [59].

## Sizing

### Design limits

| Limit | Value | Consequence |
|---|---|---|
| MX devices in one organization | 15,000, or 30,000 in pairs [23] | Then a second organization, and a second SD-WAN |
| Devices in one network | One MX, or a pair [23] | One network for each site |
| Lines that are active | 2 on the MX, 3 or 4 on most 8000 ([Hardware](meraki-mx.md#hardware)) | — |
| VRFs | 29 and the default one | — |
| Routes on a branch | 5,000 on a Z4, 10,000 on most models ([Routing plane](meraki-mx.md#routing-plane)) | See below |
| Prefixes from the data center | 1,500 advised [22] | Announce summaries |
| IPsec peers in one organization | 1,500 advised [1] | A cloud service by Auto VPN instead |

**Sites × networks decides, not the number of sites.** By default every branch gets every network
of the organization. 2,500 branches with 4 networks each are 10,000 routes, the limit of a small
MX. Give each branch one block that can be summarized, or have the routes between branches switched
off ([WAN routing](#wan-routing)).

### SD-WAN scale

| Part | Limit | Source of the number |
|---|---|---|
| Control components | None to size | Cisco's cloud |
| Tunnels at a hub | 500 (MX105) to 3,500 (C8455) recommended | [Data plane](meraki-mx.md#data-plane) |
| VPN throughput at a hub | 3.5 Gbps (MX105, MX250) to 10 Gbps (C8455) | [Performance](meraki-mx.md#performance) |
| BGP at a hub | One iBGP session for each branch; limit not published | [Routing plane](meraki-mx.md#routing-plane) |

**How to size a hub,** in this order:

1. **Throughput:** the sum of the branch lines busy at the same time.
2. **Tunnels:** branches × lines of a branch, for a one-armed hub; plus the other hubs.
3. **More than one hub in a location** when one of the two is exceeded. Divide the branches between
   them by the list of hubs. A pair does not add throughput.
4. **Inspection** in a firewall behind the hub.

**Networks by size:**

| Branches, 100 Mbps in use at each | Hubs in each of two data centers, each a pair |
|---|---|
| Up to 50: 5 Gbps | C8355 |
| 50 to 100: 10 Gbps | C8455 |
| 100 to 200: 20 Gbps | Two C8455, branches divided |
| More | Branches with local internet access or Secure Access, so that less traffic reaches the hub; or compare the [Catalyst SD-WAN](catalyst-sd-wan-solution.md#sd-wan-scale), whose largest routers carry more |
| 1,000 with 10 Mbps each | C8455: 10 Gbps, 2,000 tunnels |
| 2,000 with 10 Mbps each | Two C8455 |

- **These rows are the file's own**, from the tables in [meraki-mx.md](meraki-mx.md). Two lines at
  each branch, one-armed hubs with one interface, no inspection.
- **Each data center alone** can carry the load of the row.

## Open items

- **Internet traffic when the hub is lost.** One page says that a branch in full tunnel mode sends
  it out locally, unless deny rules stop it [36]. Another says that the traffic is lost and does
  not change to the open WAN [32]. Test it with the customer's release, and write the deny
  rules in any case.
- **Speed of path selection:** half a second [10] or up to 30 seconds [25], by two of
  Cisco's pages.
- **How long tunnels live without the registry:** "a few hours" [26], without a number.
- **Restart after 8 hours:** the page does not say whether it repeats [59].
- **Encryption of Auto VPN between MX devices:** AES-128 is named in the design guide only
  [10]; the method of integrity protection and the lifetime of keys are not public. Ask Cisco
  for customers with written rules.
- **Load sharing with IOS XE:** the Auto VPN page says that it is not available [7]; the
  overview lists it [6].
- **Quantum-safe keys with IOS XE:** from 26.1.1 by one page [7], from 26.2.1 by another
  [11].
- **End of the beta** of IOS XE routers in the dashboard: no date found.
- **BGP sessions at a hub:** no limit published.
- **The built-in class *VoIP*:** 60 % loss [50] looks too high to be meant; the guide for the VPN
  gives no numbers.

## References

[1] "IPsec VPN Configuration Settings," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/IPsec_VPN_Configuration_Settings
    (accessed 2026-12-28). Verification: "Auto VPN vs IPsec VPN" (same organization); "Configuration
    steps" (1,500 peers; default route without failover).

[2] "Automatic NAT Traversal for Auto VPN Tunneling between Cisco Meraki Peers," Cisco Meraki
    Documentation, updated Sep. 17, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Automatic_NAT_Traversal_for_Auto_VPN_Tunneling_between_Cisco_Meraki_Peers
    (accessed 2026-12-28). Verification: "How does Automatic NAT Traversal Work?" with the note that
    tunnels never traverse the cloud; "Automatic NAT Traversal Requirements".

[3] "Meraki MX/Z Security and SD-WAN Licensing," Cisco Meraki Documentation, updated Dec. 3, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Co-Termination_Licensing/Meraki_MX%2F%2FZ_Security_and_SD-WAN_Licensing
    (accessed 2026-12-28). Verification: "Features by License Option".

[4] "Subscription - MX Licensing," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online].
    Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MX_Licensing
    (accessed 2026-12-28). Verification: "Features Highlights" with the notes on templates, Meraki
    Insight on the 8000 and the vMX.

[5] "Static Multicast Forwarding," Cisco Meraki Documentation, updated Jun. 10, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Static_Multicast_Forwarding
    (accessed 2026-12-28). Verification: the sentence "Multicast traffic is only forwarded between
    VLANs, not VPN".

[6] "Introduction to IOS XE Based Secure Routers Managed by Dashboard," Cisco Meraki Documentation,
    updated Oct. 12, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Introduction_to_IOS_XE_Based_Secure_Routers_Managed_by_Dashboard
    (accessed 2026-12-28). Verification: "Functionality Overview"; "Supported Features"; "Layer-3
    Interface" (IPv6); "eBGP on LAN".

[7] "Auto VPN on IOS XE Based Cisco Secure Routers," Cisco Meraki Documentation, updated Dec. 4,
    2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Architectures_and_Best_Practices/Auto_VPN_on_IOS_XE_Based_Cisco_Secure_Routers
    (accessed 2026-12-28). Verification: "Auto VPN Overview" (hub to hub, ECMP, IKE and IPsec
    parameters); "PQC with Auto VPN".

[8] "Quality of Service, Queueing, & Scheduling on IOS XE Based Secure Routers," Cisco Meraki
    Documentation, updated Oct. 19, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/Quality_of_Service%2C_Queueing%2C_%26_Scheduling_on_IOS_XE_Based_Secure_Routers
    (accessed 2026-12-28). Verification: "Traffic Classification and Scheduling" (table of classes);
    "Limitations".

[9] "Onboarding IOS XE Based Secure Routers into Dashboard," Cisco Meraki Documentation, updated
    Dec. 23, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Onboarding_IOS_XE_Based_Secure_Routers_into_Dashboard
    (accessed 2026-12-28). Verification: "Supported Models and Minimum Required Version"; "WAN
    Interface(s)"; "Configuration Source: Cloud".

[10] "Meraki SD-WAN," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_SD-WAN
    (accessed 2026-12-28). Verification: "High-Level Architecture"; "Performance Probes"; "Failover
    Times" with its notes; "Tunnel Recovery"; "WAN Interface Configuration"; "FAQ" (encryption);
    "Appendix 1" (path decision).

[11] "AutoVPN for Cisco 8000 Series Secure Routers using Cisco Meraki Dashboard," Cisco, updated
    Oct. 30, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/secure-routers/cloud-mgmt/autovpn-using-cisco-meraki-dashboard.html
    (accessed 2026-12-28). Verification: "Feature history for AutoVPN"; "Restrictions".

[12] "High Availability for IOS XE Secure Routers Configuration Guide," Cisco Meraki Documentation,
    updated Sep. 16, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Deployment_Guides/High_Availability_for_IOS_XE_Secure_Routers_Configuration_Guide
    (accessed 2026-12-28). Verification: "Firmware Requirements"; "Limitations".

[13] "Configuration of Resource Modes in IOS XE Cisco Secure Routers," Cisco Meraki Documentation,
    updated Dec. 10, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Configuration_of_Resource_Modes_in_IOS_XE_Cisco_Secure_Routers
    (accessed 2026-12-28). Verification: "Overview and Purpose"; the table "How Resource Modes
    Work".

[14] "Auto VPN Hub Deployment Recommendations," Cisco Meraki Documentation, updated Apr. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Auto_VPN_Hub_Deployment_Best_Practices/Auto_VPN_Hub_Deployment_Recommendations
    (accessed 2026-12-28). Verification: "Datacenter Hub Deployment", "Summary"; the tunnel counts;
    "Global Configuration"; "Local Network Advertisement" (translation); "Testing" (each WAN has to
    reach the registry).

[15] "MX Firewall Settings," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/MX_Firewall_Settings
    (accessed 2026-12-28). Verification: "Outbound Rules", "Considerations and Limitations".

[16] "Threat Protection," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Content_Filtering_and_Threat_Protection/Threat_Protection
    (accessed 2026-12-28). Verification: "Overview" (licence); "Advanced Malware Prevention (AMP)";
    "Traffic Inspection"; "Rulesets"; the note on interruption.

[17] "How to Filter Web Content Using MX and Cisco Talos," Cisco Meraki Documentation, updated Oct.
    29, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Content_Filtering_and_Threat_Protection/Content_Filtering
    (accessed 2026-12-28). Verification: "Overview"; "How block pages behave" (QUIC);
    "Prerequisite".

[18] "HTTPS Inspection," Cisco Meraki Documentation, updated Oct. 15, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Content_Filtering_and_Threat_Protection/HTTPS_Inspection
    (accessed 2026-12-28). Verification: "Requirements and Limitations"; "Recommended Deployment &
    Best Practices".

[19] "Site-to-site VPN Firewall Rule Behavior," Cisco Meraki Documentation, updated Oct. 23, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Site-to-site_VPN_Firewall_Rule_Behavior
    (accessed 2026-12-28). Verification: "Overview"; "Considerations for VPN Firewall Rules"; "Layer
    7 Firewall Rules".

[20] "BGP routing over IPsec VPN," Cisco Meraki Documentation, updated Oct. 15, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/BGP_routing_over_IPsec_VPN
    (accessed 2026-12-28). Verification: "Prerequisites" and "Verifying Connectivity" (TCP port
    179).

[21] "Site-to-Site VPN Settings," Cisco Meraki Documentation, updated Nov. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Site-to-Site_VPN_Settings
    (accessed 2026-12-28). Verification: "Limitations"; "Security features over full-tunnel VPN";
    "How Auto VPN works" (registry, key, ports).

[22] "Border Gateway Protocol (BGP)," Cisco Meraki Documentation, updated Nov. 1, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Border_Gateway_Protocol_(BGP)
    (accessed 2026-12-28). Verification: "Overview" (templates); "Platform Sizing Considerations";
    "Default Update and Timeout Timers"; "iBGP" with its table; "Split horizon"; "Route Table
    Integrity"; scenarios 3 and 4.

[23] "Meraki Cloud Sizing and Scaling Considerations and Best Practices," Cisco Meraki
    Documentation, updated Dec. 10, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Cloud_Sizing_and_Scaling_Considerations_and_Best_Practices
    (accessed 2026-12-28). Verification: "Device Limits"; "Auto VPN Deployments Across Multiple
    Organizations".

[24] "MX Templates Best Practices," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online].
    Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/MX_Templates_Best_Practices
    (accessed 2026-12-28). Verification: "Local Overrides", the note on Auto VPN hubs.

[25] "Meraki Auto VPN General Best Practices," Cisco Meraki Documentation, updated Sep. 17, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Auto_VPN_General_Best_Practices
    (accessed 2026-12-28). Verification: "NAT Traversal"; "Failover Times".

[26] "Meraki Auto VPN - Configuration and Troubleshooting," Cisco Meraki Documentation, updated Nov.
    17, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Meraki_Auto_VPN_-_Configuration_and_Troubleshooting
    (accessed 2026-12-28). Verification: "VPN Registry Disconnected", "Expected behavior".

[27] "SD-WAN and Traffic Shaping," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/SD-WAN_and_Traffic_Shaping
    (accessed 2026-12-28). Verification: "Uplink configuration"; "Uplink selection"; "SD-WAN
    policies"; "Traffic shaping rules" with "Rule Actions".

[28] "Configuring Site-to-site VPN over MPLS," Cisco Meraki Documentation, updated Sep. 22, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Configuring_Site-to-site_VPN_over_MPLS
    (accessed 2026-12-28). Verification: "General Network Design and Considerations"; "Cisco Meraki
    VPN Registry".

[29] "MPLS Failover to Meraki Auto VPN," Cisco Meraki Documentation, updated Sep. 22, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Deployment_Guides/MPLS_Failover_to_Meraki_Auto_VPN
    (accessed 2026-12-28). Verification: "Failover Behavior".

[30] "Connection Monitoring for WAN Failover," Cisco Meraki Documentation, updated Oct. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/Connection_Monitoring_for_WAN_Failover
    (accessed 2026-12-28). Verification: "Connection Monitoring Test Process"; "WAN Failover and
    Failback".

[31] "Auto VPN Static Routing Principles and Scaling Techniques," Cisco Meraki Documentation,
    updated Sep. 10, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Architectures_and_Best_Practices/Auto_VPN_Static_Routing_Principles_and_Scaling_Techniques
    (accessed 2026-12-28). Verification: "Auto VPN Static route propagation"; "Best path selection
    and failover for overlapping networks behind Attached hubs"; the four feature summaries.

[32] "MX Routing Behavior," Cisco Meraki Documentation, updated Dec. 21, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/MX_Routing_Behavior
    (accessed 2026-12-28). Verification: "Route Priority"; "Auto VPN and IPsec VPN peers"; "Use of
    Default Routes and Exit Hubs".

[33] "VRF for WAN Appliances," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/VRF_for_WAN_Appliances
    (accessed 2026-12-28). Verification: "Requirements and Limitations"; "SD-WAN and Routing" with
    the notes on OSPF and eBGP; "FAQ" (security policies, Client VPN, passthrough mode).

[34] "Adaptive Policy for MX/Z Platforms," Cisco Meraki Documentation, updated Nov. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_for_MX%2F%2FZ_Platforms
    (accessed 2026-12-28). Verification: the table of SGT functions with minimum firmware and
    licence; "Inter-VLAN transport" (trunk, "Peer SGT capable").

[35] "VPN Full-Tunnel Exclusion (Application and IP/URL Based Local Internet Breakout)," Cisco
    Meraki Documentation, updated Dec. 1, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/VPN_Full-Tunnel_Exclusion_(Application_and_IP%2F%2FURL_Based_Local_Internet_Breakout)
    (accessed 2026-12-28). Verification: the sections on IP/Port, FQDN and Smart Breakout.

[36] "Site-to-Site VPN Failover Behavior," Cisco Meraki Documentation, updated Sep. 28, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Site-to-Site_VPN_Failover_Behavior
    (accessed 2026-12-28). Verification: "Single WAN Port and Hub", "Full Tunnel vs. Split Tunnel
    Behavior".

[37] "Cisco SASE: Getting Started Guide," Cisco Meraki Documentation, updated Dec. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/SASE/Getting_Started/Cisco_SASE%3A_Getting_Started_Guide
    (accessed 2026-12-28). Verification: "MX Firmware Update"; "Secure Access Considerations";
    "Meraki Considerations".

[38] "Meraki SD-WAN Secure Access Design Guide," Cisco Meraki Documentation, updated Sep. 17, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/Security_Service_Edge_Integrations/Meraki_SD-WAN_Secure_Access_Design_Guide
    (accessed 2026-12-28). Verification: the introduction (two ways to onboard); use cases one and
    three.

[39] "How to Configure MultiWAN Uplinks on Supported MX Appliances," Cisco Meraki Documentation,
    updated Dec. 1, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/How_to_Configure_MultiWAN_Uplinks_on_Supported_MX_Appliances
    (accessed 2026-12-28). Verification: the note on Secure Connect and Secure Access under
    "Requirements for Multi-Uplink".

[40] "Multi-Uplink IPsec VPN," Cisco Meraki Documentation, updated Oct. 13, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Multi-Uplink_IPsec_VPN
    (accessed 2026-12-28). Verification: "Prerequisites"; "Load balancing behavior".

[41] "Cisco Secure Access Integration - Design Best Practices," Cisco Meraki Documentation, updated
    Dec. 14, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/SASE/Getting_Started/Cisco_Secure_Access_Integration_-_Design_Best_Practices
    (accessed 2026-12-28). Verification: "Platform Optimization"; "Scale of Sites and Routes in the
    Meraki Secure Access Solution"; "Do I need a Maintenance Window?"; designs A to D.

[42] "Cisco SASE: Sites Connectivity," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/SASE/Getting_Started/Cisco_SASE%3A_Sites_Connectivity
    (accessed 2026-12-28). Verification: "Prerequisites"; "Exit Hubs Are Not Supported".

[43] "Primary and Secondary IPsec VPN Tunnels," Cisco Meraki Documentation, updated Oct. 23, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Primary_and_Secondary_IPsec_VPN_Tunnels
    (accessed 2026-12-28). Verification: "Prerequisites"; "Tunnel Monitoring"; "Tunnel failover
    criteria".

[44] "Security and SD-WAN (MX,Z) Features Directory," Cisco Meraki Documentation, updated Dec. 16,
    2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Security_and_SD-WAN_(MX%2CZ)_Features_Directory
    (accessed 2026-12-28). Verification: "Encrypted Syslog" in the table for MX 26.1.X; "Cloud
    Integrations (AWS)" in the table for 18.2.X.

[45] "China Auto VPN," Cisco Meraki Documentation, updated Oct. 15, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Architectures_and_Best_Practices/China_Auto_VPN
    (accessed 2026-12-28). Verification: "Overview"; "Architecture".

[46] "Cisco SD-WAN Interconnects," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Cisco_SD-WAN_Interconnects
    (accessed 2026-12-28). Verification: "Prerequisites"; "Automated Deployment Action(s)
    Breakdown"; "Monitoring"; "Interconnect Deployment" (error causes).

[47] "How to Configure Next-Gen Traffic Analytics With NBAR Integration," Cisco Meraki
    Documentation, updated Sep. 15, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/How_to_Configure_Next-Gen_Traffic_Analytics_With_NBAR_Integration
    (accessed 2026-12-28). Verification: "Overview"; "SD-AVC integration for cloud-delivered
    updates"; "Hardware and software requirements".

[48] "Managing Multiple Networks with Configuration Templates," Cisco Meraki Documentation, updated
    Sep. 14, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Organizations_and_Networks/Managing_Multiple_Networks_with_Configuration_Templates
    (accessed 2026-12-28). Verification: the note on the NBAR rule set under "MX - Firewall Rules
    and DHCP Reservations for Templates".

[49] "QoS over a Site-to-site VPN," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/QoS_over_a_Site-to-site_VPN
    (accessed 2026-12-28). Verification: the list "LAN-to-WAN", "LAN-to-AutoVPN".

[50] "SD-WAN Internet Policies (SD-Internet)," Cisco Meraki Documentation, updated Sep. 16, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/SD-WAN_Internet_Policies_(SD-Internet)
    (accessed 2026-12-28). Verification: "SD-WAN Internet policies configuration" (order);
    "Performance Class"; "Path Quality Data"; "Expected Behavior".

[51] "MX Load Balancing and Flow Preferences," Cisco Meraki Documentation, updated Oct. 7, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/MX_Load_Balancing_and_Flow_Preferences
    (accessed 2026-12-28). Verification: "VPN Traffic and Custom Performance Classes".

[52] "Dashboard Alerts - Connectivity Issues," Cisco Meraki Documentation, updated Sep. 16, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Dashboard_Alerts_-_Connectivity_Issues
    (accessed 2026-12-28). Verification: "Site-to-Site Auto VPN Down".

[53] "SD-WAN Monitoring," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Monitoring_and_Reporting/SD-WAN_Monitoring
    (accessed 2026-12-28). Verification: "Prerequisites"; "Set the scope with the navigation pane";
    "Review the statistics".

[54] "MI Web App Health Overview," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/User_Guides/MI_Web_App_Health_Overview
    (accessed 2026-12-28). Verification: "Configure Web Applications" (about 10 applications).

[55] "Meraki Insight Introduction," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/Product_Information_and_Configuration/Meraki_Insight_Introduction
    (accessed 2026-12-28). Verification: "Overview"; "Insight Limitations" (C8000 series, hubs).

[56] "Alerts Management Overview," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/User_Guides/Alerts_Management_Overview
    (accessed 2026-12-28). Verification: "Configuring WAN alerts"; "Webhooks".

[57] "NetFlow Overview," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Monitoring_and_Reporting/NetFlow_Overview
    (accessed 2026-12-28). Verification: "Introduction"; "Meraki Implementation".

[58] "Deep Reasoning Mode," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/AgenticOps_for_Networking/Deep_Reasoning_Mode
    (accessed 2026-12-28). Verification: the example questions on uplink redundancy and on a lost
    Auto VPN tunnel.

[59] "Behavior during Connection Loss to Cisco Meraki Cloud," Cisco Meraki Documentation, updated
    Dec. 18, 2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Troubleshooting/Behavior_during_Connection_Loss_to_Cisco_Meraki_Cloud
    (accessed 2026-12-28). Verification: "Troubleshooting safe configuration issues";
    "Troubleshooting MX security appliance connectivity issues".

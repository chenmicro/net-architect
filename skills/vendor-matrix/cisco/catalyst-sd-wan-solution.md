# Catalyst SD-WAN Solution

**Scope: the Cisco Catalyst SD-WAN: routers with IOS XE at every site, joined by IPsec tunnels and
directed by central controllers**, release 26.2.1, checked Dec. 28, 2026. The file follows the
solution layout in [network-design.md](../../scenarios/network-design.md#solution-file). Each
product has its own file, listed in [Components](#components); see the [Cisco hub](cisco.md) for
other product lines. The network inside a site is in
[catalyst-campus-solution.md](catalyst-campus-solution.md).

**Read this first: routes and keys come from a controller.** A router tells the SD-WAN Controllers
which networks it has and which key opens its tunnels, and learns the same about all other sites
from them. No tunnel needs a negotiation between two sites, so thousands of sites are possible. The
price is that the network lives on borrowed time without any Controller: 12 hours by default
([Redundancy and failover](#redundancy-and-failover)).

Left out: migration from another WAN, vEdge routers, voice, multicast, and networks of service
providers.

## Business model

### What makes a router an SD-WAN edge

| Item | Needed? | What it adds |
|---|---|---|
| Router with IOS XE in controller mode | Yes | See [Software modes](secure-router.md#software-modes) |
| WAN Essentials | Yes, before the first configuration | The whole SD-WAN with **at most 10 VPNs** beside the management one [1] |
| WAN Advantage, instead | For the functions below | More VPNs, regions, tunnels on demand, analytics [1] |
| Manager, Controllers, Validators | Yes | Hosted by Cisco with an add-on for each router, or on your own servers without one; see [Who hosts them](catalyst-sd-wan-manager.md#who-hosts-them) |
| Security add-ons | Where a site reaches the internet directly | Intrusion prevention, URL filter, malware protection [1] |

**Design choices that force WAN Advantage** [1]:

- more than 10 VPNs;
- direct tunnels between branches that are built when needed;
- regions with border routers (*Multi-Region Fabric*);
- analytics, which needs it on every router [2].

**Settle these four points before the order.** A hub and spoke network with a few VPNs runs on
Essentials.

## Components

| Product | Role | Release | File |
|---|---|---|---|
| Routers with IOS XE | Edge at every site, hub, border between regions | 26.2.1 | [secure-router.md](secure-router.md) |
| SD-WAN Manager | Configuration, monitoring, software | 26.2.1 | [catalyst-sd-wan-manager.md](catalyst-sd-wan-manager.md) |
| SD-WAN Controller | Routes, keys, policy | 26.2.1 | The same |
| SD-WAN Validator | Admits devices, helps through NAT | 26.2.1 | The same |
| ThousandEyes | Tests from the router | — | [thousandeyes.md](thousandeyes.md) |

For production take the releases that Cisco recommends, which are older; see
[Releases](catalyst-sd-wan-manager.md#releases).

## Feature names

| Area | Name | What it is | Where |
|---|---|---|---|
| Structure | *Control components*; formerly *vManage*, *vSmart*, *vBond* | Manager, Controller, Validator | [SD-WAN control model](#sd-wan-control-model) |
| | *OMP* | Protocol between routers and Controllers; it carries routes, keys and policy | [WAN routing](#wan-routing) |
| | *System IP*, *site ID* | Name of a router; name of a site. Policy is written for site IDs | [Site types and roles](#site-types-and-roles) |
| Links | *TLOC* | The end of a tunnel: router, line and type of encapsulation | [Underlay](#underlay) |
| | *Color* | The label of a line, such as `mpls` or `biz-internet` | [Underlay](#underlay) |
| | *Restrict*, *tunnel group* | Which lines may build tunnels to each other | [Underlay](#underlay) |
| | *TLOC extension* | A router uses the line of its neighbour | [Site types and roles](#site-types-and-roles) |
| | *Circuit of last resort* | A line that comes up only when all others are down | [Underlay](#underlay) |
| Segments | *VPN*, or *VRF* on the router | A segment. *VPN 0* is the WAN side, *VPN 512* the management | [Segmentation across the WAN](#segmentation-across-the-wan) |
| Topology | *Transport gateway* | A hub that announces the routes of the sites as its own | [WAN overlay](#wan-overlay) |
| | *On-demand tunnels* | Direct tunnels that exist only while there is traffic | [WAN overlay](#wan-overlay) |
| | *Multi-Region Fabric (MRF)*, formerly *Hierarchical SD-WAN* | Regions joined by border routers | [WAN overlay](#wan-overlay) |
| Policy | *Centralized control policy*, *topology* | Changes routes on the Controllers, and so decides who sees whom | [WAN overlay](#wan-overlay) |
| | *Affinity* | Which Controllers, or which border routers, a router prefers | [catalyst-sd-wan-manager.md](catalyst-sd-wan-manager.md#high-availability) |
| | *AAR*, *Enhanced AAR* | Path selection by application; the enhanced form reacts in seconds | [Application-aware path selection](#application-aware-path-selection) |
| | *SLA class* | The target for loss, delay and jitter | [Selection](#selection) |
| | *Data policy* | Central rules for traffic: way to the internet, marks, repair | [Application policy](#application-policy) |
| Internet | *NAT DIA* | Direct internet access of a site | [Internet and cloud access](#internet-and-cloud-access) |
| | *SIG*, *SSE* | Tunnels to a cloud security service | The same |
| | *Cloud OnRamp* | Best way to SaaS; gateways in public clouds | The same |
| Security | *UTD*, *Secure Router NGFW* | The older and the new inspection engine | [WAN edge protection](#wan-edge-protection) |
| Applications | *SAIE*, *SD-AVC*, *NBAR2* | Recognition: the function, its cloud part, its engine | [Application recognition](#application-recognition) |
| Older | *Subregion*, *management region* | Kinds of regions that end; see [WAN overlay](#wan-overlay) | |

## Security

### WAN edge protection

**A router can be the firewall of a branch, not of a data center.** The firewall is in every
router; the inspection above it depends on the model and is sold as add-ons.

| Function | Where it runs | Licence |
|---|---|---|
| Stateful firewall by zone, with applications, users and groups | Every router | In both tiers |
| Intrusion prevention (IPS), URL filter, malware protection | Models with an inspection engine; see [Feature gates](secure-router.md#feature-gates) | One add-on for each [1] |
| Decryption of TLS | Fewer models still; see [Open items](#open-items) for the C8235 | — |
| DNS filter | In Cisco's cloud (Umbrella or Secure Access); the router redirects the queries | Subscription of the service |

**Where to inspect:**

| Task | Where |
|---|---|
| Direct internet access of a branch | The branch router, or a cloud service ([Internet and cloud access](#internet-and-cloud-access)) |
| Internet through the hub | A firewall behind the hub |
| Branches toward the data center, and between VPNs | The same firewall |
| Voice | Nowhere: Cisco advises to keep SIP and H.323 out of the inspection [3] |

- **What it costs:** a C8475 falls from 21.7 to 10.9 Gbps with full inspection, a C8231 from 4 to 1
  ([Performance](secure-router.md#performance)). **The 8500 and 8600 do not inspect.** A large hub
  needs firewalls beside it.
- **One large download does not reach the rated figure.** All traffic between two addresses goes
  through one process of the engine [3]. Exempt trusted backups by a firewall rule.
- **The firewall drops what no rule allows** between two zones [3]. A zone is a VPN or an
  interface.
- **Tunnel traffic is not in the zone of the WAN port.** Interface zones need the tunnel interface
  as well [3].

**Two inspection engines** [3]:

| | Older engine (*UTD*, *V1*) | *Secure Router NGFW* (*V2*), from 26.2.1 |
|---|---|---|
| IPS | Yes | Yes, with the rules of Cisco's firewalls |
| URL filter, malware protection | Yes | Not in 26.2.1 |
| Threats in encrypted traffic without decryption | No | Yes, from the TLS handshake (*EVE*) |
| Detection by machine learning | No | SQL injection only |

  A router runs one of the two. **Take the older engine** wherever a branch needs the URL filter.
  This is the file's own advice.

**TLS decryption,** conditions [3]:

- both directions of a connection through the same router, and one internet line for each
  connection;
- at least 8 GB of memory and 8 virtual processors;
- no IPv6, no client certificates;
- the certificate of the Manager, or of your own CA, on every client.

  For most sites this is work for a cloud service. This is the file's own advice.

**Users and groups in rules** [3]:

- Users come from Cisco ISE 3.2 or later over pxGrid, groups from Active Directory through ISE.
- At most 100,000 users on a router with 8 GB of memory, 10,000 with 4 GB.
- 16 users or groups in one list, one list in a rule. IPv4 only.
- Rules can match security group tags as well.

**Identity of the devices:** by certificate and list of serial numbers, never by a shared key; see
[SD-WAN control model](#sd-wan-control-model).

**Protection of the internet port:**

- **No management over it.** SSH, web login and NETCONF belong in VPN 512 or a VPN of your own.
  This is the file's own advice.
- **A policy to the router itself** uses the *self zone*. Match by address and port there:
  applications are not recognized in it [3].

**Who writes the rules:** the Manager, as part of a policy group, or *Security Cloud Control*,
Cisco's cloud for all its firewalls, from Manager 20.18 [3]. Once connected, the rules can no
longer be changed in the Manager, and edited IPS rule sets are not supported [3]. Take it if the
same team runs Cisco firewalls as well.

## WAN

### SD-WAN control model

| Task | Who does it |
|---|---|
| Admission of a device | Validator, from the list of serial numbers and certificates |
| Configuration, software | Manager |
| Routes and topology | Controllers |
| Keys of the tunnels | Each router makes its own; the Controllers hand them out |
| Measuring and choosing the path | Each router |

**Connections of a router** [4]:

- to one Validator, on each line, only while it joins;
- to **two Controllers**, on each line, for good;
- to **one Manager**, on one line.

- **Authentication:** both sides show a certificate, and the router must be on the list that the
  Manager distributes. Hardware routers carry a certificate from the factory; a Catalyst 8000V gets
  a one-time password and then a certificate from the Manager [4].
- **Three states of a router on the list:** *valid*, *invalid*, and *staging*, in which it connects
  but carries no traffic [4]. Use *staging* to prepare routers before the day of the move.
- **To take a stolen router out**, set it to *invalid*. It knows the keys of the others until these
  are replaced, within 24 hours by default.
- **Where the components are placed,** and which ports they need, is in
  [Placement](catalyst-sd-wan-manager.md#placement).

### Site types and roles

| Role | What it does | Design rules |
|---|---|---|
| Branch (*spoke*, *edge router*) | Builds tunnels to the hubs or to all sites | Tunnels decide the model; see [Data plane](secure-router.md#data-plane) |
| Hub (*transport gateway*) | Way between the branches, to the data center and to sites outside | Two routers at each of two data centers. Beside the existing WAN routers, not in front of everything [4] |
| Regional hub (*border router*) | Joins its region to the core region | IOS XE only; one access region for each router; full mesh between them [5]. Two for each region |
| Route reflector | — | The Controllers do it |
| Gateway to other networks | Joins MPLS sites and partners | A hub, by BGP ([Interworking and migration](#interworking-and-migration)) |

Which model fits which role is in [secure-router.md](secure-router.md#roles).

**Forms of a site:**

| Form | How | Use |
|---|---|---|
| One router, two lines | Both lines active | Most branches |
| Two routers, one line each | The two are joined by a cable or VLAN, and each uses the line of the other as well (*TLOC extension*) | Sites that must survive the loss of a router |
| Two routers, both lines on each | A switch for each carrier, or two ports from the carrier | Data centers; TLOC extension is not common there [4] |

- **Two routers are two devices.** Both are active, and nothing makes them look like one.
- **Limits of the TLOC extension:** a built-in LTE line cannot be shared. An Ethernet port with an
  LTE modem behind it can [4].
- **On a shared internet line** the neighbour translates addresses. The ports then become 5062 to
  6200 and miss firewall rules written for UDP 12346 and up; `ip nat settings preserve-sdwan-ports`
  keeps the usual ones [4].
- **Firewall and NAT sessions** can be kept in step between the two routers. Conditions: the same
  model, a link between them that is always up, and a NAT pool for internet traffic rather than the
  address of the interface. The C8500L cannot do it, and internet access with such a pool works in
  a full mesh only [3].

**Toward the LAN:**

| Site | Edge joins the LAN by |
|---|---|
| Small, hosts directly behind the router | VRRP between the two routers. One is active for each subnet |
| Campus with a core of its own | BGP or OSPF, or EIGRP; both routers active [4] |

- **VRRP looks at the LAN only**, unless told more. Let it follow a list of remote networks (*prefix
  list*): it switches at once, while following OMP waits for the hold time [6].
- **Only on the preferred router.** With tracking on both, a site that loses its Controllers loses
  its default gateway as well [4].
- **No spanning tree on the WAN router** [4]. Connect each router to one switch, or to a stack
  by a bundle of ports.

**Numbering:** a site ID with fixed digits for region and type of site. Policy applies to lists and
ranges of site IDs, without wildcards [4]. A new branch in the right range gets the right policy
without any work.

### Underlay

- **Up to eight lines** on one router [4].
- **The color is more than a name.** It says whether the line is private or public, and with it
  which address the others use [4]:

| Colors | Meaning | Peers connect to |
|---|---|---|
| `mpls`, `metro-ethernet`, `private1` to `private6` | Private; no NAT in between | The address on the interface, if both ends are private |
| `biz-internet`, `public-internet`, `lte`, `gold` and others | Public | The address after NAT |

- **A color can be used once on a router.** Two lines of the same carrier need two colors, or one
  tunnel on a loopback address over both [4].
- **Who may talk to whom:** by default each line builds tunnels to **all** lines of all sites, MPLS
  to internet as well [4].

| Setting | Effect | Use |
|---|---|---|
| None | All to all | Two internet lines with different colors |
| `restrict` | Only to the same color | MPLS that has no way to the internet |
| Tunnel group | Only to the same group, or to lines without one | Several private colors; groups of sites with their own hubs |

  **Always set `restrict` on MPLS.** It halves the tunnels of a site with two lines
  ([Data plane](secure-router.md#data-plane)).

- **NAT:** the Validator tells each router its address and port after NAT (*STUN*), and the
  Controllers pass both on to the other sites [4]. The principle is in
  [overlay-architecture.md](../../techniques/overlay-architecture.md#nat-between-the-sites).
  - **Hubs need a public address or a one-to-one NAT.** Every branch can then reach them, behind any
    NAT [4].
  - **A *symmetric* NAT**, which changes the port for each destination, builds tunnels only to a site
    with a public address or a one-to-one NAT. Two branches behind it talk through the hub [4].
  - **Tunnels that flap behind a symmetric NAT:** the port can change each time the router goes back
    to the Validator, above all with more than two Validators. Corrected in 17.9.5, 17.12.3 and
    17.14 [4].
  - **Several routers behind one address** need different port offsets; see
    [Ports](catalyst-sd-wan-manager.md#placement).
- **MTU** is measured by itself on each line [6]. A firewall that blocks ICMP can disturb it on
  the side of the Manager [6].
- **Routing on the WAN side** has a table of its own (VPN 0). One static default route for each
  line is enough in most branches [4].
- **LTE and 5G:**
  - as *circuit of last resort*: silent, and up only after all other lines have lost their tunnels
    [6];
  - as active line: raise the hello interval, and keep the Manager off it [6].
- **Without encryption:** a line can use GRE instead of IPsec [7]. Cisco names the core
  between regions as a case [5]. Behind NAT, GRE needs one-to-one translation [4]. Elsewhere
  keep IPsec.

### WAN overlay

- **Encryption:** IPsec with AES-256-GCM in UDP [3].
- **Not standard IPsec:** no other vendor's router can join, and a partner needs a separate tunnel.

**Three ways to handle keys:**

| | Default | Pairwise keys | IKEv2, from 26.2.1 |
|---|---|---|---|
| How | Each line has one key; the Controllers give it to all sites | A key for each pair; the Controllers pass on the public parts | The two routers negotiate directly |
| Life of a key | 24 hours, a new one every 12 [4] | The same setting | 12 hours [3] |
| A captured key opens | All traffic toward that line | One pair | One pair |
| Without Controllers | Until the timer ends | Until the timer ends | Keys are renewed; routes still end with the timer |
| Safe against quantum computers | No | No | Optional: ML-KEM, on the 8000 series only, or preshared keys [3] |
| Cost | — | More processor load, fewer tunnels [3]; **no tunnels on demand** [8] | A restart of the router to change [3]; set up from the Manager on the 8000 series only [3] |
| Choose for | **The normal case** | Rules that ask for a key for each pair | Rules that ask for quantum safety |

- **IKEv2 does not mix with the other two.** Cisco's plan is a second hub for the sites with IKEv2
  and a link between the two hubs [9]. Decide before the first site.

**Topologies:**

| | Full mesh | Hub and spoke | Tunnels on demand | Regions (MRF) |
|---|---|---|---|---|
| Tunnels of a branch | To every line of every site | To the hubs only | To the hubs, and to a branch while there is traffic | Inside its region only |
| Between branches | Direct | Through the hub | First through the hub, then direct | Direct in the region; three tunnels between regions [5] |
| Set up by | Nothing, it is the default | *Topology*, or a hub as transport gateway [10] | Policy, or a transport gateway [8] | A role and a region for each router |
| Licence | Essentials | Essentials | Advantage | Advantage |
| Choose for | Up to about 60 sites with the smallest routers | **Most networks** | Voice and video between branches | Several continents, or carriers that do not reach each other |

- **The default is a full mesh, whether you want it or not.** Small routers take 250 tunnels
  ([Data plane](secure-router.md#data-plane)). Set the topology before the network grows.
- **Hub and spoke the short way:** one switch on the Controllers, one on the hub, and the type
  *spoke* on the branches, from 17.12.1. It holds for all VPNs, and does not go together with
  tunnels on demand [10]. For a topology for each VPN use *Topology* in the Manager.

**Tunnels on demand** [8]:

- The first packets go through the hub; the direct tunnel is removed after 10 minutes without
  traffic.
- **The hub must announce every single network of the branches.** A summary is not enough, or the
  tunnel does not come up. This works against summarization.
- Both sites must have the function, and on both routers where there are two.
- Raise the paths that the Controllers send (`send-path-limit`) to the maximum.
- Traffic in one direction only, and multicast, stay on the way through the hub.
- **Switching the function on or off resets all lines** of the router.

**Regions (*Multi-Region Fabric*)** [5]:

- **All or nothing:** routers with and without regions cannot connect. Enabling it later interrupts
  an existing network.
- **Size:** 12 regions, and 7 for one Controller, are validated.
- **Controllers of the core region** serve no other region. Two Controllers that share one region
  must share all.
- **What is missing:** path selection from end to end across regions, multicast, and several
  customers on one router. Each region selects by its own targets.
- **Only border routers** can be transport gateways here, from 17.16.1.
- **Subregions and management regions end.** Release 20.15 with 17.15 is the last with subregions.
  Use tunnel groups, and a VPN for management traffic, instead.
- **Not in Cisco's shared *Cloud*;** see [Who hosts
  them](catalyst-sd-wan-manager.md#who-hosts-them).

**Take regions only when they are needed:** a few hundred sites on one continent run well with two
hubs. This is the file's own advice.

### WAN routing

**One protocol, OMP, between routers and Controllers.** Routers never exchange routes with each
other. Three kinds are carried: networks of the site, the ends of the tunnels with their keys, and
services such as a firewall that other sites may use [4].

| Into the overlay (LAN to OMP) | From the overlay (OMP to LAN) |
|---|---|
| By itself: connected, static, OSPF inside the domain [7] | Never by itself [7] |
| Only when configured: BGP, EIGRP, OSPF external, IS-IS, LISP [7] | Configured for each protocol |

**Settings to change from the default:**

| Setting | Default | Set to | Why |
|---|---|---|---|
| Paths the Controller sends for each network (`send-path-limit`) | 4 | 16; up to 32 are possible [7] | A site with two routers and two lines uses up four [4] |
| Paths a router installs (`ecmp-limit`) | 4 | Up to 16 [7] | The same |
| Backup paths (`send-backup-paths`) | Off | On | Faster change [4] |
| OMP hold time | 300 s; 60 s before release 20.12 | 300 s above 500 routers [4] | Fewer false alarms |

- **OMP has the distance 251** [7]. Any route from the LAN side wins, also one that came from
  the overlay through the other data center.
- **Preferred hub or router:** by the preference of the route or of the line (*TLOC preference*).
  Cisco advises this rather than the metric [4]. In a hub and spoke topology the Manager offers
  priorities for the hubs [10].
- **From the data center toward the branches**, use the tools of the LAN protocol: AS path or MED
  with BGP, cost with OSPF [4].
- **Loops with two routers or two data centers:**

| Protocol | Protection |
|---|---|
| BGP | A community with the site ID stops a route from coming back to its site. Add the AS path to OMP with `propagate-aspath` [4] |
| OSPF | The DN bit. A core switch with VRFs ignores such routes; give it `capability vrf-lite` [4] |
| EIGRP | A mark on routes from the overlay [4] |

- **Two data centers with a link of their own:** no SD-WAN tunnels between them, and no SD-WAN over
  that link [4]. Stop the tunnels by policy.
- **Summaries** can be announced at the hub or the border router, with `aggregate-only` to hide the
  single networks [7]. Not together with tunnels on demand.
- **How the traffic is spread:** over all equal paths by default, by addresses and ports of the
  connection [4]. Lines of different speed get a weight.

### Segmentation across the WAN

Each VPN has its own routing table. The number travels as a label inside the encrypted packet, and
all VPNs share the same tunnels [11].

| | |
|---|---|
| Numbers | 1 to 65525, without 512 [11]; only numbers, no names, on the router [4] |
| How many | 10 with Essentials [1]; 300 in general, more on some large models. See [Routing plane](secure-router.md#routing-plane) |
| Overlapping addresses in two VPNs | Possible |
| Topology for each VPN | Yes, by *Topology* [10] |
| Groups (*SGT*) | Yes; see below |

- **The same numbers everywhere.** Fix the list before the first site.
- **From one VPN into another:** by route leaking on the router, up to 1,000 routes for each VPN,
  IPv4 only. It works inside one router; routes from the overlay are not leaked [7]. The
  Controllers can also export routes into another VPN by policy [10]. **Better: join VPNs at a
  firewall** in the data center.
- **Group tags cross the WAN.** The router takes the tag from the frame of the switch and carries
  it in the tunnel, at a cost of 8 bytes, from 17.3.1. The switch at the other end enforces it
  [3].
  - Not on port channels toward the LAN [3].
  - Where the switch cannot send tags, SXP hands the pairs of address and tag to the router [3].
  - The guide does not list the 8000 series yet ([Feature gates](secure-router.md#feature-gates)).

**From the campus fabric (SD-Access):** the border hands over each virtual network as a VLAN with
BGP, and the WAN router puts each into its VPN ([Transits](catalyst-campus-solution.md#transits)).
That handoff carries no tag, so set up SXP if groups must cross.

**Border and WAN router in one device** was a joint design of both solutions. Its support list
names ASR 1000, ISR 4000 and Catalyst 8300 with releases of 2021 [12]. Do not start a new design
with it.

### Internet and cloud access

| Way | How | Use |
|---|---|---|
| Direct at the branch (*NAT DIA*) | A route or a policy sends traffic to the internet line, with address translation | Default for the web, if the branch router inspects, or for a few trusted services without inspection |
| Through a cloud security service (*SIG*, *SSE*) | IPsec or GRE tunnels, set up by the Manager for Cisco Umbrella, Cisco Secure Access and Zscaler; by hand for others [3] | **Branches with routers too small to inspect**, or one rule set for office and home |
| Through the hub | The default route from the hub | Backup; applications that accept only the company's address |
| Regional hub | The same, near the users | Several continents |

The choice is explained in [dia-local-breakout.md](../../techniques/dia-local-breakout.md) and
[sase.md](../../techniques/sase.md).

**Direct access:**

- **Attach a tracker to every internet line.** Without one, traffic keeps going to a line that is
  up but has no internet, and is lost [13].

| Tracker | Default | Finds a failure after about |
|---|---|---|
| HTTP | Every 60 s, 3 times [13] | 3 minutes |
| ICMP | Every 2 s, 3 times [13] | 6 seconds |

  The last column is this file's calculation. **Take ICMP to two addresses** in a tracker group, so
  that the failure of one target does not take the line down. ICMP trackers need configuration
  groups and an Ethernet port [13].

- **When all lines are down, traffic can go to the hub** (*NAT fallback*). Turn it on in the
  policy; the hub then needs a route to the internet [14].
- **Two routers at a site:** a direct connection does not use the line of the neighbour over a
  routed TLOC extension [13]. A GRE tunnel between the two does it, from 17.16.1, set up by
  command line [13].
- **By application, only from the first packet.** The router keeps a session on the way where it
  began: if the application is recognized later, that session stays in the tunnel [13].
- **DNS queries for the cloud filter follow the routing table** from 26.2.1. Before, they were
  forced to the internet line [15]. Check the routes before an upgrade.
- **One address gives about 55,000 sessions** each for TCP and UDP [13]. Large sites need a pool.

**Cloud security service:**

- **Up to four active tunnels, each with a backup** to a second data center [3].
- **A test by HTTP through the tunnel** decides which tunnel is used: delay, and from 17.14.1 also
  jitter and loss. The Manager sets it up for automatic tunnels; for manual ones you do it [3].
- **Cisco Secure Access takes 1 Gbps for each tunnel**, up to 10 tunnels for a site and data center
  [16]. Zscaler's limits were not studied.
- **It can receive the VPN and the group** of the traffic from the router, from 17.15.1, and use
  them in its rules. The tag needs a command line addition, and the exchange cannot be switched off
  again [3].
- **No IPv6 to Zscaler** in this way [3].
- **When all tunnels are down,** traffic can fall back to the hub [14]. Set this option.

**Best way to SaaS (*Cloud OnRamp for SaaS*):**

- The router measures loss and delay to a service, such as Microsoft 365, over each way: direct,
  through a gateway site, through a tunnel to a security service [17]. Sessions start on the best
  one.
- **It needs the application from the first packet** [17]; that works by the DNS answer and the
  address lists of the cloud service *SD-AVC*.
- **DNS servers must not be behind the overlay** [17].
- **Without a tracker a dead line is found after 2 to 4 minutes** [17].
- **Not** for IPv6, nor on a cellular interface [17].
- For two similar lines direct access with trackers is enough. This is the file's own advice.

**Public clouds (*Cloud OnRamp for Multicloud*)** [17]:

| | AWS | Azure | Google Cloud |
|---|---|---|---|
| What the Manager builds | Two C8000V beside a Transit Gateway, or beside Cloud WAN | Two C8000V inside a Virtual WAN hub | Two C8000V beside Network Connectivity Center |
| Gateways in one region | One | One hub; up to 8 from Manager 20.11 | One |
| VPNs kept apart in the cloud | Yes | **No**; addresses must not overlap | One VPN to the networks in the cloud |
| Throughput | About 6 Gbps over the four IPsec tunnels | By size of the appliance | By size of the machine |
| IPv6 | No | No | — |

- **Branches can also connect straight to an AWS Transit Gateway** by IPsec, without the C8000V.
  That works with the older device templates only, so not with the 8000 series.
- **A private way across a carrier-neutral exchange:** the Manager can start a C8000V at Megaport
  or Equinix and build the connections to the clouds from there [17]. It replaces a leased line
  to each cloud.
- **For a few servers in one cloud** a pair of C8000V set up like any other site is easier to
  understand. This is the file's own advice.

### Redundancy and failover

| Lost | Detected by | Takes over | Time | Sessions |
|---|---|---|---|---|
| Line, no answer at all | BFD in each tunnel, 7 × 1 s [4]; **20 × 1 s on a Catalyst 8000V** [18] | Tunnels over the other line | 7 s; 20 s | Through tunnels: go on. Direct to the internet: break |
| Line too slow or lossy | The same packets, averaged over 10 minutes, six times [4] | Next line that meets the target | **10 to 60 minutes** [4] | Go on |
| One router of two, hosts behind VRRP | 3 × 1 s [6] | The second router | 3 s | Go on; NAT and firewall sessions only if synchronized |
| WAN side of one router | VRRP with a prefix list, after BFD | The second router | About 7 s | As above |
| Hub | BFD | The other hub | 7 s | Go on if the path to the server is still there; stateful firewalls in the data center need care |
| One Controller | Loss of the connection | The second, already connected | None for traffic | Go on |
| **All Controllers** | OMP | Nobody | **12 hours**, then the routes are gone [7] | Go on until then |
| Manager | — | Nothing needed | — | Not affected |

- **The default for a poor line is far too slow for voice.** Ten minutes at best. Turn on *Enhanced
  Application-Aware Routing*, which needs 10 to 60 seconds ([Measurement](#measurement)).
- **To lose nothing in these seconds,** duplicate the critical traffic over two lines
  ([Repair](#repair)).
- **Shorter BFD timers** apply for each color. A lower value on hundreds of tunnels costs the hub
  processor time and can cause false alarms; test it at the hub first.

**Without any Controller:**

- **Traffic goes on for 12 hours** with the last routes and keys (*graceful restart*). It can be
  set up to 7 days [7].
- **The key must live at least twice as long** as this timer [4]. Change both together.
- **The timer is set at the other end:** the router keeps the routes for the time that is
  configured on the Controller [7].
- **A router that restarts meanwhile forgets everything** and is cut off until a Controller answers
  [7]. A power failure at a site during such an outage is the real risk.
- **Changing the timer** resets the connections for a few seconds [7].
- **A way that needs no Controller at all** (*resilient data plane*, 26.2.1) exists for industrial
  routers only: tunnels to a hub with BGP, set up by command line [18].

**The answer in practice:** Controllers at two locations, reachable over two lines, and a timer of
a few days where branches must survive a long outage of the hosting.

### Interworking and migration

| Other side | How |
|---|---|
| Sites on plain MPLS | Through a hub with a leg in the MPLS network; BGP between the hub and the MPLS router [4] |
| Partner or other vendor's router | Standard IPsec or GRE to a hub [3], routes by BGP or static. No path selection |
| Cisco Meraki SD-WAN | IPsec and BGP between a Meraki hub and at most two routers of a site, built from the Meraki dashboard. Needs a Manager hosted by Cisco; see [Interworking](meraki-sd-wan-solution.md#interworking-and-migration) |

## Application experience

### Application recognition

**The engine is NBAR2 on each router**, with about 1,500 applications; 2,500 more come from Cisco's
cloud through *SD-AVC* [19]. Cisco calls the function *SAIE*, formerly *DPI*.

- **First packet:** by address, by the DNS answer the router has seen, and by the lists from the
  cloud. **DNS must pass through the router unencrypted** for this [14].
- **Switch on the cloud connection** (*SD-AVC Cloud Connector*). Without it many SaaS sessions are
  recognized only after some packets, too late for a choice of path.
- **Own applications:** by server name or address and port, up to 1,100 in a network [14].
- **The definitions (*protocol pack*) must match** between Manager and routers. The Manager checks
  it and can update them without new software [19].

### Classification and marking

- **The campus marks, the router checks.** Take over the classes of
  [catalyst-campus-solution.md](catalyst-campus-solution.md#classification-and-marking).
- **A rewrite rule on the WAN port** sets the mark on the outer header of the tunnel to the classes
  of the carrier [14]. The internet ignores it.
- **The packets that measure the path carry DSCP 48** by default. Set them to the best class that
  the carrier really offers, or the measurement and the detection of failures suffer [14].

### Queuing and scheduling

- **Eight queues on each port.** Queue 0 is for control traffic and voice, with priority. The
  others share the rest by weight [20].
- **Without a QoS policy nothing is preferred:** all data goes into queue 2 [20].
- **Set the speed bought from the carrier** on each line (*shaping rate*). The port is usually
  faster than the line, and then the carrier drops at random.

| Place | What it does | Conditions |
|---|---|---|
| WAN port | Shapes the line and shares it among the classes | Every branch |
| Each tunnel (*per-tunnel QoS*) | The hub slows down to the speed of each branch, which the branch announces by itself | Hub and spoke only; up to 10,000 tunnels from 17.13.1. The default is lower, 2,000 in older releases: raise it at a large hub [20] |
| Each VPN | A share of the line for each VPN | WAN Advantage [1] |
| *Adaptive QoS* | Follows the real speed of an internet or LTE line by its losses | WAN Advantage [1]; hub and spoke; set at the branch only [20] |

- **Turn on per-tunnel QoS at every hub.** Otherwise a data center with 10 Gbps floods a branch
  with 100 Mbps. Its guide does not list the 8000 series yet; see [Open items](#open-items).
- **QoS for each VPN can upset the replay check of IPsec,** which then drops late packets. Turn on
  the extended window at both ends [20].

### Application policy

**The order on the router** decides which rule wins [4]:

1. local policy: classification, marking, limits;
2. path selection by application (*AAR policy*);
3. central traffic policy (*data policy*);
4. routing;
5. queues;
6. shaping and access lists on the port.

**The traffic policy comes after the path selection and overrides its choice of line.** Name lines
in one of the two only.

A starting point for a branch with MPLS and internet:

| Order | Traffic | Target class | Preferred line | If no line meets the target |
|---|---|---|---|---|
| 1 | Voice and video between sites | Voice | MPLS | Best tunnel |
| 2 | Business applications in the data center | Business | Both | Best tunnel |
| 3 | SaaS that matters | *Cloud OnRamp*, or direct with a tracker | Internet | Hub |
| 4 | Backup, updates | Default | Internet | Any |
| 5 | Web, guests | None; direct or through the security service | Internet | Guests lose the internet |

  This table is the file's own.

### Application-aware path selection

The principle is in [sla-policies.md](../../techniques/sla-policies.md).

#### Measurement

- **By BFD in each tunnel**, one packet a second, always on. It gives loss, delay and
  jitter [14]. Nobody has to choose a target to probe.
- **The measurement travels in one class** (DSCP 48), so it does not see what happens to other
  classes. *App probe classes*, up to six, send probes with the marks of the traffic [14].
- **Direct internet lines** have no tunnel. Their quality is measured by trackers or *Cloud OnRamp
  for SaaS*.

**Turn on the faster way.** *Enhanced Application-Aware Routing*, from 17.12.1, measures with the
user traffic itself and reacts in seconds. **It is off by default, and both ends must have it**
[14]; otherwise the tunnel is measured the old way.

| Mode | Average over | Leaves a bad line after | Returns after a stable |
|---|---|---|---|
| Old way, default | 10 min, six times | 10 to 60 min | — |
| Old way, Cisco's advice for speed | 2 min, five or six times | 2 to 12 min | — |
| *Aggressive* | 10 s, six times | **10 to 60 s** | 20 min |
| *Moderate* | 60 s, five times | 1 to 5 min | 40 min |
| *Conservative* | 5 min, six times | 5 to 30 min | 60 min |

  Source: [14]. **Use *Aggressive* for voice.** It does not lower the number of tunnels [14].
  This is the file's own advice.

- **Do not shorten the old intervals below 2 minutes.** Too few packets give false alarms [14].
- **Losses in the router's own queues count as losses of the line** in the faster way.
  `ignore-local-loss` leaves them out [14].

#### Selection

- **All lines that meet the target share the traffic** by default. With *preferred color* it takes
  that line as long as it meets the target [14].
- **When no line meets the target,** choose for each class [14]:

| Setting | Effect | Use |
|---|---|---|
| Nothing | Any line | Data |
| *Fallback to best tunnel* | The least bad one | **Voice, business** |
| *Backup preferred color* | A named line | A line paid by volume |
| *Strict* | **Dropped** | Never for users |

- **Set the targets yourself.** Cisco's defaults for voice are 2 percent, 300 ms and 60 ms jitter,
  and since 20.12 they cannot be changed [14]: a line with 250 ms still counts as good. Make
  classes of your own. A starting point: voice 1 percent, 150 ms, 30 ms; business 2 percent, 200
  ms, 50 ms.
- **Six target classes** on a router, 7 on a Catalyst 8300, 15 on a Catalyst 8500 with 16 GB
  [14]. The 8000 series is not named, so plan with six.
- **Only from the LAN to the WAN** [14]. Each end chooses for its own direction; the two
  directions of a call can use different lines. Give both ends the same policy.
- **A central policy holds at most 1,024 rules** [14].

#### Switching

- **When a line dies:** see [Redundancy and failover](#redundancy-and-failover); 7 seconds by BFD,
  with any setting above.
- **Sessions inside tunnels go on.** Direct internet sessions break, since their address changes.
- **The brake for the return** (*SLA dampening*) belongs to the faster way and has its own time in
  each mode.

#### Repair

| | Error correction (*FEC*) | Packet duplication |
|---|---|---|
| How | One extra packet for every four; repairs one lost packet in the group [14] | Each packet also over a second tunnel; the far router forwards one copy and drops the others [14] |
| Bandwidth | About 25 percent more | 100 percent more for each copy |
| When | Always, or only above a loss you set (*adaptive*), from 17.6 [14] | Always |
| Models | All [14] | IOS XE, not every model [14] |
| Not possible | — | At a hub for traffic between two branches; with a named line; together with TCP optimization [14], [21] |

- **Duplication is a tool for reliability:** the copy on the other line arrives even when the first
  line dies, before BFD has noticed. Use it for the few critical applications, at sites with two
  lines from different carriers.
- **Adaptive error correction for ordinary voice** over the internet.
- **Set for each application:** a traffic policy names applications, lists of them or networks, and
  has the action *Loss Correction* with error correction or duplication [14].
- **Which tunnel carries the copy:** the router decides, and no line can be named. From 17.18.1 it
  prefers a tunnel over another line of its own [14]. Before that release, check that the copy does
  not share the line of the original.
- **More than one copy:** from 26.1.1 over 2 to 4 additional tunnels, set by command line [14].
- **From the LAN only:** a router duplicates what enters from its own site, not what arrives through a
  tunnel [14].
- **Large packets:** a packet above the MTU of the second tunnel is not duplicated, unless underlay
  fragmentation is on, from 17.15.1 [14].
- **Tunnels with different delay** can let duplicates through to the application for a moment [14].
- **The Manager does not show error correction;** look on the router [14].

**Optimization of TCP and of repeated data** (*AppQoE*) [21]:

- *TCP optimization* helps large transfers over long delays, such as satellite and other continents.
- *Data redundancy elimination* must run at both ends, needs memory and WAN Advantage, and finds
  nothing in encrypted traffic unless both ends decrypt it. With files in the cloud it has little
  left to do.
- Which models do it is in [Feature gates](secure-router.md#feature-gates).

## O&M

### Management platform

**SD-WAN Manager**, hosted by Cisco or on your own servers. Sizes, placement and high availability
are in [catalyst-sd-wan-manager.md](catalyst-sd-wan-manager.md).

- **It manages the WAN router only.** Switches and access points of the site belong to Catalyst
  Center or the Meraki dashboard
  ([Management platform](catalyst-campus-solution.md#management-platform)).
- **Configuration groups and policy groups** are the way to work, and the only one for the 8000
  series ([Configuration and policies](catalyst-sd-wan-manager.md#configuration-and-policies)).

### Zero-touch onboarding

1. Order the router with the company's *Smart Account*, so that its serial number appears in
   Cisco's *Plug and Play* portal by itself.
2. Prepare the site in the Manager: configuration group, values for the site, licence.
3. On site somebody connects power and the line.
4. The router asks Cisco's portal, learns the address of the Validator, and receives everything
   from the Manager.

| Way | Needs at the site | Use |
|---|---|---|
| Cisco's portal | DHCP, DNS and internet on the line | **Default** |
| Your own server for this (*ZTP server*) | The same, with the name `ztp.cisco.com` answered by your DNS [22] | Networks without internet |
| File on a USB stick (`ciscosdwan.cfg`) | A stick for each router | Fixed addresses, PPPoE, MPLS without DHCP |

- **The file cannot set up a cellular interface** or other interface cards [22].
- **One file for many routers** exists as well; it assumes DHCP and learns the rest later [22].
- **Without DHCP the router can guess its address** from the ARP of the carrier's router, but only
  the Catalyst 8200, 8300 and older ones, in a /30 network [22].
- **IPv6 only:** from 26.2.1 also with an address by prefix delegation [15].
- Details are in [Onboarding](catalyst-sd-wan-manager.md#zero-touch-onboarding).

### Monitoring and troubleshooting

#### Features

| Question | Tool | Note |
|---|---|---|
| Is a site, router or tunnel down? | Manager: overview, site map, alarms | One alarm for a dead site instead of one for each line [23] |
| How good are applications? | Manager: application health; score from 0 to 10, good from 8 | IPv4 only; must be switched on; not for all applications [23] |
| Why does this user have a problem? | *Network-Wide Path Insight*: follows real sessions through all routers | 2 traces on a router, 10 in the network; TCP and UDP; not for the WAN side [24] |
| How was it last month? | [Analytics](catalyst-sd-wan-manager.md#analytics) | WAN Advantage on every router |
| Where in the carrier's network is the loss? | *Underlay Measurement and Tracing* | IPv4 tunnels [23] |
| Does the line give what was bought? | Speed test from the Manager | Runs on the control processor, so the result can be too low [25] |
| Is it the internet or the SaaS? | [ThousandEyes](thousandeyes.md) agent on the router | On the models in [Feature gates](secure-router.md#feature-gates) |
| Which way would this packet take? | Flow simulation in the Manager [23] | — |

- **Let traces start by themselves** (*auto-on*), for example on loss or a change of the path, for
  up to 30 days [24]. A fault is then recorded when it happens.
- **Alarms** go by e-mail or webhook [23].
- **Priority users:** follow them by address, or by name with ISE [24]. No list of important
  users is built in.

#### Data collection

| Method | Feeds |
|---|---|
| Statistics files that the Manager fetches over the control connection | Manager |
| Copy from the Manager to Cisco's cloud over HTTPS | Analytics |
| NetFlow (*cflowd*), directly from the router | Your own collector |
| Syslog, SNMP | Your own systems |

**Switch on application and flow visibility** in the policy, or the application pages stay empty. It
decides the size of the Manager ([Scale](catalyst-sd-wan-manager.md#scale)).

### AI assistant

| | Asked | Changes the network |
|---|---|---|
| [SD-WAN Manager](catalyst-sd-wan-manager.md#ai-assistant) | How to do something; health of the network; support cases | No |

Predictions, such as a better path for next week, come from
[Analytics](catalyst-sd-wan-manager.md#analytics).

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| One line of a branch | Everything, over the other line | Direct internet sessions on that line | Two carriers; ICMP trackers |
| Router of a branch, no second one | — | The site's WAN | A second router, or a spare with a prepared configuration |
| One router of two | The site | Sessions through NAT and firewall, unless synchronized | VRRP that follows a list of networks |
| One hub | Branches to the other hub; direct internet access | The locations behind that hub alone | Each hub sized for all branches |
| All hubs | Direct internet access; tunnels between branches, in a full mesh | The data center; **with hub and spoke also traffic between branches** | Hubs at two locations |
| Cloud security service, or all tunnels to it | The data center and the other sites | The internet, unless a fallback is set | Fallback to the hub |
| One Controller | Everything | — | Two locations |
| **All Controllers, or the site's way to them** | Traffic, for 12 hours by default | New routes, new keys, new tunnels on demand; **routers that restart** | A longer timer ([Redundancy and failover](#redundancy-and-failover)) |
| All Validators | Everything that is up | New routers, and routers that must join again | At least two, behind a DNS name |
| Manager | All traffic, path selection, failover | Changes, monitoring, new sites | A standby; the local login of the routers |
| Cisco's cloud | All traffic | Analytics, AI assistant, onboarding, updates of IPS rules. **If Cisco hosts the Controllers, the row above applies** | — |
| Router licence | Traffic, as far as Cisco describes it: the Manager shows a warning [2] | New configurations need a licence ([Licensing](secure-router.md#licensing)) | Renewal date in the calendar |
| Subscription for the hosted components | — | **The whole network, after a warning** ([Who hosts them](catalyst-sd-wan-manager.md#who-hosts-them)) | The same |

## Sizing

### Design limits

| Limit | Value | Consequence |
|---|---|---|
| VPNs | 10 with WAN Essentials [1]; 300 in general | See [Segmentation across the WAN](#segmentation-across-the-wan) |
| Lines on one router | 8 [4] | — |
| Tunnels | 250 on the 8100, 12,000 on the 8500 | A full mesh ends early on small models |
| Target classes for path selection | 6 on most routers [14] | Few classes: voice, business, default |
| Paths for each network from the Controller | 4; up to 32 [7] | Raise it before the second hub |
| Rules in one central policy | 1,024 [14] | Applications in lists, not one by one |
| Regions | 12; 7 for one Controller [5] | — |
| Routers in one network | 12,500 | Then a second network |

### SD-WAN scale

| Part | Limit | Source of the number |
|---|---|---|
| Routers under one Manager | 12,500 with a cluster of six | [Manager](catalyst-sd-wan-manager.md#manager) |
| Controllers and Validators | By number of routers, 2 to 10 Controllers | [Validator and Controller](catalyst-sd-wan-manager.md#validator-and-controller) |
| Tunnels at a hub | 4,000 on the 8300, 6,000 on the 8400, 12,000 on the 8500 and 8600 | [Data plane](secure-router.md#data-plane) |
| BGP at a hub | Does not count: the branches do not peer with the hub | [Routing plane](secure-router.md#routing-plane) |

**How to size a hub,** in this order:

1. **Throughput:** the sum of the branch lines busy at the same time, for all branches of both hubs.
   Compare it with the SD-WAN column of [Performance](secure-router.md#performance).
2. **Tunnels:** branches × lines of a branch, with `restrict` between line types; twice as many
   without.
3. **More than one pair of routers** when one of the two is exceeded: divide the branches by site
   ID.
4. **Inspection** in a firewall behind the hub, sized for the same throughput.

**Networks by size:**

| Branches, 100 Mbps in use at each | Design | Each hub router | Manager |
|---|---|---|---|
| Up to 50: 5 Gbps | One region, two hubs | C8355 | Hosted by Cisco |
| 50 to 100: 10 Gbps | The same | C8375-E | Hosted by Cisco |
| 100 to 200: 20 Gbps | The same | C8475 | Hosted by Cisco |
| 200 to 800: 80 Gbps | The same | C8650, or up to four pairs of C8475 | Hosted, or one large with a standby |
| More, or several continents | Regions, or hubs for each continent | By region | A cluster of three above 1,500 routers |
| 1,000 to 2,000 with 10 Mbps each | One region | C8475 | One large, or a cluster of three |

- **These rows are the file's own**, from the tables in [secure-router.md](secure-router.md). Two
  lines at each branch, `restrict` set, no inspection at the hub.
- **At each hub location two routers.** Each one alone can carry the load of the row.

## Open items

- **Longest time without Controllers:** the routing guide allows 7 days [7]. The security
  guide speaks of a timer of up to 365 days from 17.18.1, but gives the value in seconds for 7 days
  [3]. Ask Cisco before planning on more than 7 days.
- **Loss of a line:** the high availability guide gives 3 seconds in one place and 7 in another
  [18]. The design guide has 7 [4], which this file uses.
- **Convergence:** Cisco publishes no measured times for the loss of a hub or a router.
- **Tags on the 8000 series:** see [secure-router.md](secure-router.md#open-items).
- **Guides that do not name the 8000 series:** per-tunnel QoS [20] and the number of target
  classes [14] list older routers only. Have Cisco confirm both before a hub is ordered.
- **Failure of the inspection engine:** Cisco describes a choice between passing and dropping for
  TLS decryption only [3]. What happens to other traffic is not stated. Test it.
- **TLS decryption on the C8235:** the security guide lists it [3], the guide on application
  optimization rules it out [21]. The C8231 is in neither list.
- **Expired router licence:** the playbook speaks of a warning in the Manager [2]; no limit on
  traffic is described, nor ruled out.
- **Tunnels to a security service:** the security guide allows four active ones [3], the design
  guide for Secure Access ten [16]. This file plans with four, which the Manager sets up.

## References

[1] "Cisco 8000 Series Secure Routers WAN and Routing License Feature Matrices," Cisco. [Online].
    Available:
    https://www.cisco.com/c/m/en_us/products/software/wan-routing-licensing-feature-matrix.html
    (accessed 2026-12-28). Verification: "Cisco WAN Essentials and Advantage Feature Set" (VPN
    numbers, topology, regions, security add-ons; "Per-Device Management Add-Ons"; notes 1 and 2);
    "Cisco OS Essentials and Routing Advantage Feature Set", management add-ons.

[2] "Cisco Catalyst SD-WAN Licensing Playbook," Cisco, updated July 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/licensing/playbook/cisco-catalyst-sdwan-licensing-playbook.html
    (accessed 2026-12-28). Verification: Scenarios 7 (DNA licences), 9 (offline to online), 12
    (release of a licence), 20 (analytics) and 21 (gateway routers).

[3] "Cisco Catalyst SD-WAN Security Configuration Guide, Release 26.x and Later," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/security/security-configuration-guide.html
    (accessed 2026-12-28). Verification: "Data Plane Authentication and Encryption"; Table 6 (rekey
    time); "IPsec Pairwise Keys"; "SD-WAN IKEv2 and Post-Quantum Encryption"; "Cisco TrustSec
    Integration" (inline tagging, SXP, limitations); "Cisco Catalyst SD-WAN Firewall High
    Availability", restrictions; the chapters on GRE and IPsec tunnels to other devices; "Enterprise
    Firewall with Application Awareness" (default action, interface zones, self zone, identity-based
    policy); "Restrictions for Unified Security Policy" (voice); the note on throughput under
    "Intrusion Prevention System"; "SSL/TLS Proxy", prerequisites and limitations; "Integrate Your
    Devices With Secure Internet Gateways" (high availability, Layer 7 health check, sharing traffic
    information); "Security Cloud Control Integration"; "Secure Router NGFW".

[4] "Cisco Catalyst SD-WAN Design Guide," Cisco, updated Aug. 21, 2024. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/solutions/CVD/SDWAN/cisco-sdwan-design-guide.html
    (accessed 2026-12-28). Verification: "Components"; "Control Connections"; "Authorized List
    Model"; "Identity"; "Data Plane Privacy and Encryption"; "Transport Locators"; "Color";
    "Bidirectional Forwarding Detection"; "NAT Recommendations"; "OMP Overview"; "Graceful Restart";
    "Firewall Port Considerations" with Tables 2 to 6; "Control Components Deployment" (options A to
    C, on premises, redundancy, clustering, disaster recovery, scaling); "TLOC Extension"; "Tunnel
    Groups"; "Service Side" (BGP, OSPF, EIGRP, VRRP); "Data Center"; "Branches"; "Upgrades";
    "Policies", "Order of Operations"; "Site ID".

[5] "Cisco Catalyst SD-WAN Multi-Region Fabric Configuration Guide, Release 26.x and Later," Cisco,
    updated Oct. 19, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/mrf/mrf-configuration-guide.html
    (accessed 2026-12-28). Verification: "Information About Multi-Region Fabric"; "Supported
    Devices"; "Restrictions for Multi-Region Fabric" with the scale table; "Restrictions for
    Transport Gateways"; "End of support for three types of regions".

[6] "Cisco Catalyst SD-WAN Interfaces Configuration Guide, Release 26.x and Later," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/interfaces/interfaces-configuration-guide.html
    (accessed 2026-12-28). Verification: the VRRP parameters (timer, Track OMP, Track Prefix List);
    the guidelines on cellular interfaces (circuit of last resort, active circuit); the text on path
    MTU discovery by BFD.

[7] "Cisco Catalyst SD-WAN Routing Configuration Guide, Release 26.x and Later," Cisco, updated Sep.
    28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/routing/routing-configuration-guide.html
    (accessed 2026-12-28). Verification: "OMP route redistribution"; "Administrative distance";
    "TLOC routes" (encapsulation); "OMP graceful restart timers"; "Configure OMP graceful restart
    using CLI commands"; the sections on path limits and aggregation; "Restrictions for route
    leaking and redistribution".

[8] "Cisco Catalyst SD-WAN Network Configuration Guide, Releases 26.x and Later," Cisco, updated
    Oct. 8, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/network/network-configuration-guide.html
    (accessed 2026-12-28). Verification: "Dynamic On-Demand Tunnels" (how they work, prerequisites,
    restrictions).

[9] "Cisco Catalyst SD-WAN Post-Quantum Cryptography Migration Guide," Cisco, Dec. 21, 2026.
    [Online]. Available:
    https://www.cisco.com/c/dam/en/us/td/docs/routers/sdwan/migration-guide/Cisco_Catalyst_SD-WAN_PQC_Migration_Guide.pdf
    (accessed 2026-12-28). Verification: "Hub Migration Topology for PQC Enablement"; "Inter-Hub
    Connectivity Considerations".

[10] "Cisco Catalyst SD-WAN Network Topology, Releases 26.x and Later," Cisco, updated Sep. 28,
    2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/network-topology/network-topology.html
    (accessed 2026-12-28). Verification: "Topologies"; "Create Topology"; "Hub-and-Spoke
    configuration"; "Restrictions for Hub-and-Spoke".

[11] "Cisco Catalyst SD-WAN Segmentation Configuration Guide, Cisco IOS XE Catalyst SD-WAN Release
    17.x," Cisco, updated Dec. 19, 2025. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/segmentation/ios-xe-17/segmentation-book-xe.html
    (accessed 2026-12-28). Verification: "Segmentation in Cisco Catalyst SD-WAN"; "Configure Basic
    VPN Parameters" (range).

[12] "Release Notes for Cisco SD-Access and Cisco SD-WAN Integrated Domain Solution," Cisco, 2021.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/release/notes/sda-sdwan-integration/sda-sdwan-rel-notes.html
    (accessed 2026-12-28). Verification: Table 1 (hardware and software support matrix).

[13] "Cisco Catalyst SD-WAN NAT Configuration Guide, Release 26.x and Later," Cisco, Sep. 28, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/nat/nat-configuration-guide.html
    (accessed 2026-12-28). Verification: "NAT DIA Flow-Stickiness"; "Restrictions for NAT DIA"; "NAT
    DIA trackers" with the default values; "Restrictions for ICMP trackers"; "Site-local failover
    for NAT DIA".

[14] "Cisco Catalyst SD-WAN Policies Configuration Guide, Release 26.x and Later," Cisco, updated
    Oct. 21, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/policies/policies-configuration-guide.html
    (accessed 2026-12-28). Verification: feature history of centralized policy (NAT fallback, SIG
    fallback); "Expected behavior when data flow matches both AAR and data policies"; Tables 26 to
    28 (SLA components, thresholds, maximum classes); "Per-class application-aware routing";
    "Application probe classes"; "Default DSCP values"; "Data plane tunnel performance monitoring";
    "Enhanced Application-Aware Routing in Cisco SD-WAN" with Table 35; "Forward Error Correction";
    "Packet duplication" (tunnel selection, large packets, additional tunnels) with "Restrictions
    for packet duplication"; the maximum number of sequences; "Restrictions for custom
    applications"; the note on DNS under "Default AAR and QoS policies".

[15] "Release Notes for Cisco Catalyst SD-WAN, Release 26.2.x," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/release/notes/26-x/sdwan-release-26-2-x.html
    (accessed 2026-12-28). Verification: "New software features" (IPv6 day-0 onboarding); "Changes
    in behavior" (DNS packet routing).

[16] "Cisco SASE Design Guide," Cisco, updated Sep. 15, 2025. [Online]. Available:
    https://www.cisco.com/c/en/us/solutions/collateral/enterprise/design-zone-security/sase-design-guide.html
    (accessed 2026-12-28). Verification: "Equal Cost Multi-Path (ECMP) Load Balancing" (throughput
    and number of tunnels).

[17] "Cisco Catalyst SD-WAN Cloud OnRamp Configuration Guide, Release 26.x and Later," Cisco,
    updated June 1, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/cloud-onramp/cloud-onramp-configuration-guide.html
    (accessed 2026-12-28). Verification: "Information About Cloud OnRamp for SaaS"; "Restrictions
    for Cloud OnRamp for SaaS, General"; "Using a Tracker for Faster Failover"; "Restrictions for
    Cloud OnRamp for SaaS Over SIG Tunnels"; the restrictions for AWS, Azure Virtual WAN and Google
    Cloud; "Cisco Catalyst SD-WAN Cloud Interconnect with Megaport" and "with Equinix".

[18] "Cisco Catalyst SD-WAN High Availability Configuration Guide, Release 26.x and Later," Cisco,
    updated Oct. 14, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/high-availability/high-availability-guide.html
    (accessed 2026-12-28). Verification: "Data plane high availability"; "Control components
    redundancy"; "Affinity"; "Configure control plane and data plane high availability parameters"
    (BFD multiplier); "Resilient data plane".

[19] "Cisco Catalyst SD-WAN Application Management Guide, Release 26.x and Later," Cisco, updated
    June 8, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/app-mgmt/application-management-guide.html
    (accessed 2026-12-28). Verification: "Application catalog features" (number of applications);
    "Protocol pack management and compliance".

[20] "Cisco Catalyst SD-WAN Forwarding and QoS Configuration Guide, Release 26.x and Later," Cisco,
    updated Sep. 24, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/forwarding-qos/forwarding-qos-guide.html
    (accessed 2026-12-28). Verification: "Schedule Data Packets"; "Restrictions for Per-Tunnel QoS"
    and its supported platforms; "Adaptive QoS", limitations; "Extended Anti-Replay Window".

[21] "Cisco Catalyst SD-WAN AppQoE Configuration Guide, Release 26.x and Later," Cisco, updated Mar.
    10, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/appqoe/appqoe-configuration-guide.html
    (accessed 2026-12-28). Verification: "Restrictions on TCP optimization"; "Restrictions for DRE";
    the lists of supported devices.

[22] "Cisco Catalyst SD-WAN Onboarding Guide, Release 26.x and Later," Cisco, updated Oct. 12, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/onboarding/sdwan-onboarding-guide.html
    (accessed 2026-12-28). Verification: "Generic bootstrap configurations process"; "Restrictions
    for on-site bootstrap process"; "Plug and Play onboarding workflow"; "Automatic IP address
    detection"; "Start the enterprise ZTP server"; "Quick Connect Workflow".

[23] "Cisco Catalyst SD-WAN Network Monitoring Guide, Release 26.x and Later," Cisco, updated Oct.
    13, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/network-monitoring/network-monitoring-guide.html
    (accessed 2026-12-28). Verification: "View WAN edge health pane"; "Restrictions for application
    performance and site monitoring"; "Alarm generation and suppression"; "Alarm notifications";
    "Data Collection and Telemetry"; "Flow Simulation"; "Restrictions for underlay measurement and
    tracing services".

[24] "Cisco Catalyst SD-WAN Network-Wide Path Insight User Guide, Releases 26.x and Later," Cisco,
    Apr. 7, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/nwpi/network-wide-path-insights-user-guide.html
    (accessed 2026-12-28). Verification: "Restrictions for Network-Wide Path Insight" with the table
    of flows; the trace parameters (duration, users); "Create Auto-On Tasks".

[25] "Cisco Catalyst SD-WAN Monitor and Maintain Configuration Guide," Cisco, updated June 24, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/Monitor-And-Maintain/monitor-maintain-book.html
    (accessed 2026-12-28). Verification: "Restrictions for speed test"; the list of reports and
    "Restrictions for Reports".

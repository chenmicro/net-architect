# Fortinet SD-WAN Solution

**Scope: the Fortinet SD-WAN: FortiGates at every site, joined by IPsec tunnels in hub and spoke with
direct tunnels between branches, managed by FortiManager**, FortiOS 8.0, checked Dec. 26, 2026. The
file follows the solution layout in
[network-design.md](../../scenarios/network-design.md#solution-file). Each product has its own file,
listed in [Components](#components); see the [Fortinet hub](fortinet.md) for other product lines. The
network inside a site is in [fortinet-campus-solution.md](fortinet-campus-solution.md).

**Read this first: there is no SD-WAN controller.** Each FortiGate measures its links and chooses the
path by itself. The hubs hand out the routes by BGP, and FortiManager only writes the configuration.
The network therefore runs on when FortiManager is lost, but the hubs have to be sized as firewall,
tunnel end and router at once.

Left out: FortiSASE, offers for service providers, data center designs, and detailed firewall policy.
In brief: FortiExtender and FortiGates in public clouds.

## Business model

### What makes a FortiGate an SD-WAN edge

Nothing extra. SD-WAN runs on every FortiGate model without a licence and without a bandwidth limit
[1]. The cost is in the hardware, the security subscriptions, the management, and services that
are optional:

| Item | Needed? | What it adds |
|---|---|---|
| FortiGate with support (*FortiCare*) | Yes | Firmware and replacement |
| Security subscription (*FortiGuard*) | Yes, wherever a site reaches the internet directly | Intrusion prevention, malware and web filters |
| FortiManager | In practice yes, from a handful of sites | Templates, onboarding, SD-WAN monitor. Counted by device; see [Licensing](fortimanager.md#licensing) |
| FortiAnalyzer | For history and reports | Logs of all sites; counted by logs a day |
| *SD-WAN Service Bundle*, or the *add-on* for FortiGates that already have a security bundle | Optional | See below |
| FortiAIOps, SD-WAN subscription | Optional | Causes and forecast; see [fortiaiops.md](fortiaiops.md#licensing) |

**The SD-WAN Service Bundle** is a subscription for each FortiGate. The parts are no longer sold one
by one since January 2026 [1]. It is needed for:

- speed tests against Fortinet's servers in the internet [2];
- monitoring of application performance, the database of ready-made quality targets, and the setup
  wizard [2];
- the overlay hosted by Fortinet ([below](#sd-wan-control-model)) [1].

**Not needed for:** path selection, tunnels between branches, error correction, segmentation, and
speed tests between hub and branch [2], [1]. Start without the bundle, and buy it for sites
where one of the points above is wanted.

**When a subscription ends:** SD-WAN itself has no licence that could expire. The effect of an expired
bundle on the functions above is not described ([Open items](#open-items)).

## Components

| Product | Role | Release | File |
|---|---|---|---|
| FortiGate | Edge at every site, hub, firewall; in a branch also controller of switches and access points | FortiOS 8.0.3 | [fortigate.md](fortigate.md) |
| FortiManager | Templates, onboarding, SD-WAN monitor | 8.0.3 | [fortimanager.md](fortimanager.md#sd-wan) |
| FortiAnalyzer | Logs, history, reports | 8.0.3 | [fortimanager.md](fortimanager.md) |
| FortiAIOps | Causes and forecast of link problems | 3.6.1 | [fortiaiops.md](fortiaiops.md) |
| FortiManagement Cloud | Overlay with a hub hosted by Fortinet; small networks | 26.4.a | [fortimanagement-cloud.md](fortimanagement-cloud.md) |
| FortiExtender | LTE or 5G link of a site | — | — |
| FortiMonitor | Tests applications over each link from a server in the cloud | — | — |

FortiExtender and FortiMonitor have no file; what matters for the design is stated here.

## Feature names

| Area | Name | What it is | Where |
|---|---|---|---|
| Structure | *SD-WAN member* | A link or tunnel that SD-WAN may use | [Underlay](#underlay) |
| | *SD-WAN zone* | A group of members; firewall policies name zones only | [Underlay](#underlay) |
| | *Underlay*, *overlay* | The carrier's links; the IPsec tunnels over them | [WAN overlay](#wan-overlay) |
| | *Transport group* | Links that can reach each other, such as all internet lines | [Underlay](#underlay) |
| Path selection | *Performance SLA*, or *health check* | Measures the members | [Measurement](#measurement) |
| | *SD-WAN rule*, or *service* | Which traffic takes which member | [Selection](#selection) |
| | *Lowest Cost (SLA)*, *Best Quality*, *Manual* | The strategies of a rule | [Selection](#selection) |
| | *SLA stickiness*, *hold-down time* | Brakes against moving back and forth | [Switching](#switching) |
| | *Adaptive FEC*, *packet duplication* | Repair of a poor path | [Repair](#repair) |
| Overlay | *ADVPN*, *shortcut* | Direct tunnels between branches, built on demand | [WAN overlay](#wan-overlay) |
| | *ADVPN 2.0* | The version in which the branches choose the best pair of links | [WAN overlay](#wan-overlay) |
| | *Overlay template* | FortiManager's wizard for the whole overlay | [fortimanager.md](fortimanager.md#overlay-template) |
| | *Fabric Overlay Orchestrator* | A wizard on the FortiGates, for one hub | [SD-WAN control model](#sd-wan-control-model) |
| | *SD-WAN Overlay*, formerly *Overlay-as-a-Service (OaaS)* | Hub hosted by Fortinet | [SD-WAN control model](#sd-wan-control-model) |
| Routing | *BGP on loopback* | One BGP session from branch to hub, whatever the number of tunnels | [WAN routing](#wan-routing) |
| | *Dynamic BGP* | Branches exchange routes over the shortcut, so the hub is no route reflector | [WAN routing](#wan-routing) |
| | *Route tag* | A mark from BGP that an SD-WAN rule can match | [WAN routing](#wan-routing) |
| | *Embedded SLA*, or *remote health signaling* | A branch tells the hub which tunnel is good | [Switching](#switching) |
| Segments | *Segmentation over single overlay* | Several VRFs in one tunnel | [Segmentation across the WAN](#segmentation-across-the-wan) |
| Internet | *DIA*, *RIA* | Breakout at the branch; at the hub | [Internet and cloud access](#internet-and-cloud-access) |
| Older | *BGP per overlay* | One BGP session for each tunnel; not for new networks | [WAN routing](#wan-routing) |
| | *Maximize Bandwidth (SLA)* | Now load balancing inside *Lowest Cost (SLA)* or *Manual* | [Selection](#selection) |

## Security

### WAN edge protection

**The edge is a full firewall.** Every session needs a firewall policy, also after an SD-WAN rule has
chosen its path [3]. Rule and policy can use the same applications and users.

| Task | Where |
|---|---|
| Intrusion prevention, malware and web filter for direct internet access | Branch FortiGate |
| Protection of the data center from the branches | Hub |
| Traffic between two branches over a shortcut | Both branches; the hub does not see it |
| Internet through the hub | Hub |

- **What inspection costs:** a desktop FortiGate falls to a quarter of its tunnel throughput or less:
  the FG-50G from 4.5 to 1.1 Gbps, the FG-90G from 25 to 2.2 Gbps
  ([Performance](fortigate.md#performance)). Decrypting TLS costs more in the same way. Choose the
  model by the line with inspection.
- **Two zones, two policies:** the internet links in one zone, the tunnels in another. Links that need
  the same protection go into the same zone [4].
- **Policies for shortcuts:** write the rules for traffic between branches into the policy package of
  the branches, and allow tunnel to tunnel on the hub, or no shortcut comes up [2].

**Identity of the devices:**

| Between | By |
|---|---|
| FortiGate and FortiManager | Serial number; a shared key only if a person enters it on site [3] |
| Branch and hub | Pre-shared key or certificate. The overlay template starts with the shared key [5] |

- **Use certificates** from about 20 sites, or wherever a stolen branch device is a risk: a shared key
  is the same in all branches, and cannot be withdrawn for one. FortiManager can issue them with a
  template [6].
- **Internet ports:** no management access on them. Management comes through the tunnel or through
  FortiManager.

## WAN

### SD-WAN control model

| Task | Who does it |
|---|---|
| Configuration, onboarding, firmware | FortiManager |
| Authentication and keys of the tunnels | Each pair of FortiGates, by IKE |
| Routes | The hubs, by BGP; between branches directly |
| Measuring and choosing the path | Each FortiGate for the sessions that start behind it |
| Tunnels between branches | The branches; the hub introduces them to each other |

**Four ways to set it up:**

| | FortiManager overlay template | Fabric Overlay Orchestrator | SD-WAN Overlay in FortiManagement Cloud | By hand or script |
|---|---|---|---|---|
| Hubs | 1 to 4 [5] | 1 [2] | Hosted by Fortinet, one region [7] | Any |
| Licence | Part of FortiManager [1] | None [1] | Service Bundle for each branch [7] | None |
| Limits | One template for each region | Not with virtual domains [2] | FortiOS 7.4.4 and later, but not 7.6.1 and 7.6.2; not in Japan yet [8] | Your own upkeep |
| Choose for | **The normal case** | One hub, a few branches, no FortiManager | No data center of your own that could be the hub | Designs that the template does not cover |

- **The template builds tunnels and BGP only.** The rules that choose the path come from a second one,
  the *SD-WAN template* [5].
- **What FortiManager needs to reach:** each FortiGate on TCP 541, in either direction
  ([Placement](fortimanager.md#placement)). Reach it over the internet links as well as over the
  tunnel, or a faulty tunnel configuration locks it out.

### Site types and roles

| Role | What it does | Design rules |
|---|---|---|
| Branch (*spoke*, *edge*) | Builds a tunnel to each hub over each link; measures; breaks out to the internet | Tunnels = links × hubs. Two links and two hubs make four |
| Hub (*gateway*) | Answers the tunnels of all branches, learns their routes, introduces branches to each other | Two for each region, at two locations [3]. Each must carry all branches alone |
| Regional hub | Hub of its region, joined to the hubs of the other regions | Full mesh between the hubs [3]; one BGP number for each region |
| Route reflector | — | Not a device of its own. The hub does it, and with *Dynamic BGP* nobody needs to [3] |
| Gateway to other networks | Joins plain MPLS sites and partners | A hub, by BGP ([Interworking and migration](#interworking-and-migration)) |

Which model fits which role is in [fortigate.md](fortigate.md#roles).

**Forms of a site:**

| Form | How | Use |
|---|---|---|
| One FortiGate, two links | Both links are SD-WAN members | Most branches |
| Two FortiGates as a cluster, two links | One is active, both reach both links through a switch before each carrier's modem [2] | Sites that must survive a device failure; hubs |
| Two clusters at two locations | Independent of each other; the branches choose by rule [4] | Hubs of a region |

- **A cluster is one SD-WAN edge.** It has one configuration, one set of tunnels, and appears to the
  others as one device [4]. The two units do not share the load of the links in active-passive
  mode, which Fortinet recommends for hubs [4].
- **Count the small switches** before the modems: two for two links. One switch with two VLANs is
  cheaper and a common point of failure.
- **Internet lines with DHCP or PPPoE:** the guide names such an interface as a reason why a cluster
  does not start [2]. Ask the carrier for a fixed address or a router in front, or test the form
  first.

**Toward the LAN:**

| Site | Edge joins the LAN by |
|---|---|
| Small | The FortiGate is the default gateway and controls switches and access points; see [fortinet-campus-solution.md](fortinet-campus-solution.md) |
| Campus with a core of its own | Routed links with BGP or OSPF; the FortiGate passes the routes to the overlay |

### Underlay

- **Every link becomes a member twice:** as itself, for direct internet access, and as the tunnels
  over it. Interfaces, VLANs, bundles, tunnels and FortiExtender can be members [2].
- **Transport groups.** An internet line cannot reach an MPLS line, so no direct tunnel can join them.
  Give all internet lines, LTE and 5G included, one group number and MPLS another [3].
- **NAT in front of a branch** is no obstacle for the tunnels to the hub: they then use UDP 4500. A hub
  needs a fixed public address.
- **Direct tunnels between two branches behind NAT** need a NAT that keeps the same public port for
  every destination (*endpoint-independent mapping*) [2]. Otherwise this traffic stays on the way
  through the hub. The principle is in
  [overlay-architecture.md](../../techniques/overlay-architecture.md#nat-between-the-sites).
- **MTU:** a tunnel makes packets larger, and a health check with small packets passes a line on which
  full packets are lost. From FortiOS 8.0.1 a ping check can send large packets that must not be
  fragmented [2]. Run one such check at the rollout of each site.
- **Metered lines:** a member can have a monthly quota. Above it, its cost rises and traffic moves to
  another link [2].
- **LTE and 5G:** by a model with a modem ([Variants](fortigate.md#variants)) or by FortiExtender.
  From FortiOS 8.0.1 weak signal and a used-up quota of a FortiExtender count as a bad link; the
  limits are 25 percent signal and 80 percent quota by default [2].
- **MPLS without tunnels** is possible, since rules can choose a plain link too [3]. Do it only
  where the carrier's network may see the traffic; without the tunnel there are no segments and no
  shortcuts.

### WAN overlay

- **Protocol:** IPsec with IKE version 2. The mechanisms are in [ipsec.md](../../techniques/ipsec.md).
  No proprietary tunnel is needed, but the route exchange uses extensions of Fortinet, so both ends
  are FortiGates.
- **Topology:** hub and spoke for each region. The hub has one dial-up entry for each link and learns
  the branches as they call; adding a branch changes nothing on the hub [3].
- **Links to links:**

| | One to one | Full mesh of links |
|---|---|---|
| Tunnels for each hub, two links on both sides | 2 | 4 |
| Survives | One carrier failing on both sides | Also carrier A failing at the branch and B at the hub |
| Fortinet's view | The most common [4] | More paths, more to configure and to order in the rules [4] |

  Take one to one, and the full mesh only between internet lines at sites where the double failure
  matters.

**Direct tunnels between branches (*ADVPN 2.0*):**

1. The first packets go through the hub.
2. The two branches exchange their links, transport groups and measured quality.
3. The branch where the session began picks the best pair of links by its own rule and builds the
   shortcut.
4. The state is refreshed every 5 seconds over the shortcut; an idle one is removed, after 5 minutes
   at the least [2].

- **IPv4 only** (FortiOS 8.0.3) [2]. Branches with IPv6 traffic between them stay on the older
  version or send it through the hub.
- **Existing shortcuts can outlive the hub.** They stay up when the tunnel to the hub goes down, as long
  as `auto-discovery-shortcuts` keeps its default, *independent* [9]. IKE version 2 renews
  their keys between the two branches without the hub; version 1 cannot [10]. The branches
  also need each other's routes, and routes learned from the hub go with it [9].
- **It is off until switched on:** `advpn-select` on the branches, and an idle timeout on the tunnels
  [2]. The overlay template switches it on [5].
- **Leave out shortcuts** where the hub must inspect all traffic between branches, or where branches
  never talk to each other.
- **Shortcuts between regions** need the setting `auto-discovery-forwarder` on the tunnels between the
  hubs [3].
- **Not through the backbone:** with two hubs joined by a fast link, branches can take the way over
  both hubs. From FortiOS 8.0.1 a priority on that tunnel prevents it [2].

### WAN routing

**One design for new networks: BGP on loopback with Dynamic BGP** [3]. The overlay template
starts with it [5].

| | BGP on loopback, Dynamic BGP | BGP on loopback, route reflector | BGP per overlay |
|---|---|---|---|
| Sessions of a branch | One for each hub | One for each hub | One for each tunnel |
| Hub sends to the branches | A default route or summaries | Every prefix of every branch | Every prefix, once for each tunnel |
| Branch learns another branch's routes | Directly, when the shortcut is up | From the hub | From the hub |
| Use | **New networks; several regions** | Existing networks; LAN addresses that cannot be summarized; routes that carry communities | Existing networks only |

Source: [3].

**What is exchanged, and by what:**

| Information | By | Between |
|---|---|---|
| Keys, address after NAT | IKE | Both ends of each tunnel |
| Loopback of each FortiGate | IKE, by an extension of Fortinet (*exchange-ip-addrv4*) that puts a /32 route on both sides [3] | Both ends of each tunnel, shortcuts too |
| LAN networks | BGP, from loopback to loopback [3] | Branch and hub; two branches over a shortcut |
| Links, transport groups, quality | Messages of ADVPN 2.0 inside the overlay, mostly by way of the hub [3] | Two branches |

**Between two branches, with Dynamic BGP** [3]:

1. Both have only a default route or a summary toward the hubs. The first packets go there.
2. The shortcut comes up, and IKE adds the route to the other loopback over it.
3. The branches open one BGP session with each other, also when there are several shortcuts, and
   announce their LAN networks.
4. The LAN route points to the loopback, and the loopback is reached over every shortcut. So all
   shortcuts are in the routing table, and the SD-WAN rule chooses.
5. When the last shortcut ends, these routes go, and traffic takes the hub again.

- **Every loopback must be reachable through the overlay at any time,** also without a shortcut.
  ADVPN 2.0 depends on it [3].
- **Do not choose paths by BGP.** All routes to a site stay in the table side by side, and the SD-WAN
  rules choose. Local preference, MED or a longer AS path inside the overlay hide paths from the rules
  [3]. Use them at the border to other networks.
- **Address plan first:**
  - one loopback for each FortiGate, from a block that can be summarized for each region [3];
  - LAN addresses that can be summarized for each region. If they cannot, that region needs the route
    reflector for the exceptions [3].
- **BGP numbers:** one for each region, iBGP inside and eBGP between the hubs [3].
- **A rule needs a route.** A member is used only if the routing table has a route over it to the
  destination [2]. This is the first thing to check when a rule does not match.
- **LAN side:** BGP or OSPF at hubs and campuses, connected networks in small branches.
- **Loops with two hubs:** routes of the data center that come back from the other hub are stopped by
  route maps with a community or route tag. The template does not do this by itself; write it down in
  the design.
- **Preferred hub:** by the order or the cost of the tunnels in the rule on the branch. For traffic
  from the data center toward the branches, the branch sends its preference as the BGP metric (MED),
  which the hubs pass on [3].

### Segmentation across the WAN

Several VRFs can share one set of tunnels. Each packet carries its VRF inside the encrypted part, and
BGP carries the routes of all VRFs (address family VPNv4) [3].

| | |
|---|---|
| VRFs | 512 for each virtual domain from FortiOS 7.6.1, one of them for the WAN side [3] |
| Overlapping addresses in two VRFs | Possible [3] |
| Shortcuts | Yes [3] |
| In hardware | On all current processors [3] |
| Topology for each VRF | By firewall policy and rules; the tunnels are common to all |

- **The same VRF numbers at every site** [3]. Fix the list before the first site.
- **Internet for the VRFs:** from FortiOS 8.0 the default route is copied into each VRF that needs it,
  and each session is handled once [3]. Older releases need links between the VRFs.
- **Switch it on at the start.** It is an option of the overlay template [5] and changes every
  tunnel; a later change touches all sites.
- **User groups do not cross.** No tag travels in the tunnel. The receiving FortiGate sees address and
  VRF only, so either use one VRF for each group, or check the user at the source site.
- **From a campus fabric of another vendor:** one VLAN for each virtual network to the FortiGate, each
  VLAN in its VRF. EVPN is not used in this overlay.

### Internet and cloud access

| Way | Use |
|---|---|
| Direct at the branch (*DIA*) | Default for SaaS and web; needs inspection on the branch |
| Through the hub (*RIA*) | Backup when the branch's internet is poor; applications that accept only the company's address |
| Regional hub | The same, near the users |
| Cloud security service by IPsec or GRE | Branch models too small for inspection. FortiSASE was not studied |

The choice is explained in [dia-local-breakout.md](../../techniques/dia-local-breakout.md).

- **One rule can hold both ways:** the internet line first, the tunnel over MPLS second, by *Lowest
  Cost (SLA)* [3].
- **SaaS by name:** rules match Fortinet's database of internet services, by address, from the first
  packet. Application control needs the first packets to recognize an application; prefer the database
  where the service is listed.
- **Sessions with address translation do not move.** They keep their link as long as its route exists,
  by default [2]. A better link serves new sessions only.
- **Behind a security service that translates addresses,** a move breaks sessions; turn on SLA
  stickiness [2].
- **Public clouds:** a virtual FortiGate as another branch or hub, on AWS, Azure, Google Cloud, Oracle
  or Alibaba [1].

### Redundancy and failover

With defaults, computed from Fortinet's formula *failures × interval* [2]:

| Lost | Detected by | Takes over | Time | Sessions |
|---|---|---|---|---|
| Link, no answer at all | Health check, 5 × 500 ms | Next member of the rule | 2.5 s | Through tunnels: move. Direct to the internet: break, since the address changes |
| Link too slow or lossy | The same check against its targets | Next member that meets them | 2.5 s after the limit is passed | As above, but internet sessions stay on the link |
| The same with an HTTP or HTTPS check | 5 × **120 s** | — | **10 min** | — |
| Edge of a cluster | Cluster heartbeat | Second unit, which already holds the keys of the tunnels [2] | Not stated for SD-WAN | Survive if *session pickup* is on |
| Hub | Health checks of the branches | Tunnels to the other hub | 2.5 s | Survive only if the second hub's firewall accepts them; plan for a restart |
| FortiManager | — | Nothing needed | — | Not affected |

- **Never use HTTP or HTTPS checks for failover.** FortiOS raises their interval to 120 seconds, and
  the ready-made checks for Office 365, Google Search and FortiGuard use HTTPS [2]. Test links
  with ping, to the hub's loopback for tunnels.
- **To lose nothing in these seconds,** duplicate the critical traffic over two links
  ([Repair](#repair)).
- **Return** needs 5 good answers, so 2.5 s, and loss is averaged over the last 100 probes, which is
  50 s [2].
- **For a cluster:** turn on `session-pickup` and `ha-sync-esp-seqno` [2], and BGP graceful
  restart with `route-ttl`, so that routes stay during the change [4].

### Interworking and migration

| Other side | How |
|---|---|
| Sites on plain MPLS | Through a hub that has a leg in the MPLS network; BGP between hub and carrier [3] |
| Partner or other vendor's router | Plain IPsec to the hub, routes by BGP or static. No path selection at the other end |
| DMVPN | At the hub site, by BGP between the two hubs. Fortinet's SD-WAN guides do not cover DMVPN [3], [4]; the protocol is in [nhrp.md](../../techniques/nhrp.md) |
| Older Fortinet SD-WAN with route reflector | Branch by branch: the hub keeps one BGP group for old and one for new branches [3] |
| Older Fortinet SD-WAN with BGP per overlay | Plan it as a project; Fortinet advises to use its professional services [3] |

**Order of a migration:**
1. Build both hubs beside the old WAN routers, and join them to the data center by BGP.
2. Announce the new sites from the hubs, and the old ones to the new sites. The data center is the
   transit.
3. Move a pilot branch with little risk, then branches in groups by region. Keep the old router for a
   week.
4. Move MPLS from the old router into the FortiGate as its second link.
5. Remove the old hubs last.

**During the migration all traffic between old and new sites crosses the hubs.** Count it when sizing.

## Application experience

### Application recognition

By three means, in this order of preference: Fortinet's database of internet services (known
addresses, from the first packet), application control (by content, needs a profile in the firewall
policy), and the DSCP mark. The engine is described in
[fortigate.md](fortigate.md#application-recognition).

- **Applications are hidden in the rules by default;** make them visible with *Application Detection
  Based SD-WAN* [2].
- **One place recognizes:** the FortiGate at the source site. The hub sees the DSCP that it set.

### Classification and marking

- **The campus marks, the edge checks.** Take over the classes of
  [fortinet-campus-solution.md](fortinet-campus-solution.md#classification-and-marking), and clear
  marks of guests at the FortiGate.
- **Across the tunnel:** the DSCP of the outer header can be set for each tunnel, one value for all
  its traffic [2]. On MPLS, check with the carrier which classes it reads. The internet ignores
  them.

### Queuing and scheduling

- **Enter the speed bought from the carrier** on each link (`outbandwidth`); without it nothing is
  prioritized ([fortigate.md](fortigate.md#queuing-and-scheduling)).
- **Where to shape:**

| Place | Shapes | Use |
|---|---|---|
| The link | Everything, tunnels and direct internet together, with the overhead of IPsec | Every branch |
| Each tunnel | The traffic to one site | The hub, so that it does not flood a small branch |

  Source: [2]. Both can be used at once [2].

- **The speed of each branch at the hub:** a speed test between hub and branch measures it and sets
  the shaper of that tunnel. It needs no licence [2], and the overlay template can plan it
  [5]. Run it at night; it fills the line. Without a test, the branch can tell the hub its speed,
  at the price of hardware acceleration on the hub
  ([fortigate.md](fortigate.md#queuing-and-scheduling)).
- **Give the health checks a class of their own** with guaranteed bandwidth, so that a full line does
  not look like a dead one [2].

### Application policy

FortiManager holds the intent in one *SD-WAN template* for each kind of site: members, checks and
rules. A starting point for a branch with two internet lines and two hubs:

| Order | Traffic | Strategy | Members | Repair |
|---|---|---|---|---|
| 1 | Voice and video between sites | Best Quality, or Lowest Cost with a voice target | All tunnels | Error correction or duplication, for voice only |
| 2 | Business applications in the data center | Lowest Cost (SLA) | Tunnels to hub 1, then hub 2 | — |
| 3 | SaaS that matters | Lowest Cost (SLA) | Both lines, then a tunnel | — |
| 4 | Web and the rest | Lowest Cost with load balancing | Both lines | — |
| 5 | Backup, updates, guests | Manual | The cheaper line, with a speed limit | — |

### Application-aware path selection

The principle is in [sla-policies.md](../../techniques/sla-policies.md), the settings with their
defaults in [fortigate.md](fortigate.md#application-aware-path-selection).

#### Measurement

- **Active probes** from the branch, each 500 ms by default, measure delay, jitter and loss. Passive
  measurement reads live TCP sessions instead; *prefer passive* probes only when there is no traffic
  [2].
- **Probe the loopback of each hub** over every tunnel by ping [3], and one or two addresses in
  the internet for the direct links.
- **The hub does not probe.** It would not scale; the branches write their result into the probes
  [3].
- **Load:** a probe is small, but a hub with 1,000 branches and two tunnels each answers 4,000 a
  second at the default. Name them as an exception in DoS policies [2].

#### Selection

| Strategy | Chooses | Use |
|---|---|---|
| Lowest Cost (SLA) | The cheapest link that meets the target; equal costs by the order in the rule | **The standard** |
| The same with load balancing | All links that meet the target, up to 16 | Much traffic without a preference |
| Best Quality | The best measured value; another link must be 10 percent better by default | Voice, if the links are alike |
| Manual | The first link that is up; quality is not looked at | Traffic of no importance |

Source: [2].

- **Set the targets yourself.** The defaults of 5 ms delay, 5 ms jitter and no loss [2] fit no
  WAN: every link would fail. A starting point: voice 150 ms, 30 ms, 1 percent; business applications
  200 ms, 50 ms, 2 percent. Then adapt them to what the good link measures.
- **When no link meets the target,** traffic still flows over links that are alive [2].

#### Switching

- **When:** see [Redundancy and failover](#redundancy-and-failover). Sessions inside tunnels move with
  the rule; sessions with address translation stay.
- **Brakes, both off by default** [2]: *hold-down time* delays the return to the preferred link;
  *SLA stickiness* leaves running sessions on a link that still meets the target. Set the hold-down
  time to 60 seconds or more on lines that come and go.
- **Both directions:** the answer to a session takes the tunnel on which it came [3]. For
  sessions that start behind the hub, the branch writes a priority for each tunnel into its probes,
  and the hub adopts it for the route [3]. Set this up in every network where servers call the
  branches, for example for telephony; no rules on the hub are then needed.

#### Repair

| | Adaptive error correction (*FEC*) | Packet duplication |
|---|---|---|
| How | Extra packets from which lost ones are computed; more as the loss grows | The packet goes over two links, up to four |
| Bandwidth | From about 10 percent, by your table | 100 percent for each copy |
| Works between | Two FortiGates on one tunnel; from 8.0 the extra packets can take a second tunnel | Two FortiGates with several tunnels |
| New in 8.0 | In hardware, if both ends run 8.0 | Stops above a set load of the line; the hub can duplicate only for branches in trouble |

Source: [2].

- **For voice and the few critical applications only.** Other TCP traffic repairs itself.
- **How duplication finds its traffic:** a duplication rule matches addresses, ports, DSCP (new in 8.0)
  or an SD-WAN rule by its number (`service-id`) [2], [7]. It has no field for an application. To
  duplicate by application, let the SD-WAN rule match the application and name this rule.
- **The receiving FortiGate must drop the copies:** `packet-de-duplication` is off by default [2]. Set it
  at both ends.
- **The links must be in one SD-WAN zone.** Two copies in all is the default; from 8.0 the rule can
  name the links that take part [2], [7]. Name two of different carriers.
- **Duplication on demand** starts only when the chosen link misses its target [2]. It saves bandwidth
  and is enough against a poor line. It does not cover the first seconds of a sudden failure: for
  traffic that must not lose a packet, duplicate always.
- **Error correction in hardware and replay protection** must not be used together [2].

## O&M

### Management platform

**FortiManager, with FortiAnalyzer beside it.** Put both where the branches reach them over the
internet, in the main data center or a cloud. Models, scale and high availability are in
[fortimanager.md](fortimanager.md).

- **One change, many sites:** templates for tunnels, SD-WAN rules and switches, one policy package for
  each kind of site, variables for addresses.
- **Do not edit what the overlay template made.** The next run of the wizard can overwrite it
  [5].

### Zero-touch onboarding

1. Create the site in FortiManager from a *device blueprint*, before the FortiGate is shipped.
2. On site somebody connects power and the internet line.
3. The FortiGate finds FortiManager, by one of the ways below, proves itself by serial number and
   receives everything.

| Way | Needs at the site |
|---|---|
| Fortinet's cloud | Internet with DHCP |
| DHCP option 240 or 241 | Your own DHCP server; for sites on MPLS |
| USB stick with the minimum configuration | A stick for each site; for fixed addresses and PPPoE. It can carry the firmware as well |
| By hand | A person with a laptop; the only way with a shared key |

Source: [3].

- **The first link must have an address by DHCP,** or the USB stick is needed. Ask the carriers early.
- **Switches and access points follow by themselves:** a template in FortiManager lists how many the
  FortiGate may accept [3].

### Monitoring and troubleshooting

#### Features

| Question | Tool | Note |
|---|---|---|
| Is a site or tunnel down? | SD-WAN monitor in FortiManager, map and table | Shows the last 10 minutes only, until history is switched on [5] |
| How was the link last week? | FortiManager history, or FortiAnalyzer | See the log interval below |
| Which application used which link? | FortiAnalyzer, FortiAIOps | Application control must be on |
| Why is it bad, and will it get worse? | [FortiAIOps](fortiaiops.md#sd-wan) | Forecast for one week |
| Does the line give what was bought? | Speed test | Against Fortinet's servers: Service Bundle, up to 1 Gbps, 10 times a day [2] |
| How fast do applications answer? | Application performance monitoring in FortiOS; FortiMonitor | Service Bundle; own subscription |
| Why does this session take this link? | On the FortiGate: `diagnose sys sdwan service`, `diagnose sys sdwan health-check` | — |

- **Alarms:** from FortiAnalyzer or an automation on the FortiGate, on the logs for a member that
  leaves its target.
- **Priority users:** a rule can match a user or group [2], so a manager's calls can have the best
  link. Nothing is reserved for them.

#### Data collection

| Method | Feeds |
|---|---|
| Queries by FortiManager | SD-WAN monitor |
| Logs of the health checks | FortiAnalyzer, FortiAIOps. **They must be switched on in each check** |

**Set the log intervals in the SD-WAN template:** Fortinet's guide shows 30 seconds for good and 10
for bad results [4], and FortiAIOps asks for 60 and 60 [11]. Without them the charts stay
empty. For many sites take 60; it multiplies by checks and tunnels.

### AI assistant

| | Asked | Changes the network |
|---|---|---|
| [FortiManager](fortimanager.md#ai-assistant) | Has an agent for SD-WAN: problems, new overlays | After confirmation |
| [FortiAIOps](fortiaiops.md#ai-assistant) | State of links, clients affected by a bad link | No |
| [FortiGate](fortigate.md#ai-assistant) | Questions about the one device | After confirmation; not on the smallest models |

Data and conditions differ by product and are in the files.

### What keeps working in an outage

| Lost | Keeps working | Stops | Prepare |
|---|---|---|---|
| One link of a branch | Everything, over the other link | Calls to the internet and other sessions with address translation on that link | Two carriers; ping checks ([Redundancy and failover](#redundancy-and-failover)) |
| Edge of a branch, no second one | — | The site, and with it Wi-Fi in tunnel mode, routing between VLANs and the switch management | A cluster, or a spare with a blueprint |
| Edge of a cluster | The site, on the second unit | Sessions for a moment | Session pickup; test it |
| One hub | Branches to the other hub; direct internet access | Sessions through that hub; the locations behind it alone | Each hub sized for all branches |
| All hubs of a region | Direct internet access; the site itself | Data center, new tunnels between branches. Existing shortcuts can stay up, see [WAN overlay](#wan-overlay); routes learned from the hub are lost | Two locations; *Dynamic BGP*; test it |
| FortiManager | All traffic, path selection, failover | Changes, new sites, monitor | Backup; a way to the FortiGate without it |
| FortiAnalyzer | All traffic | History and alarms from it | — |
| Subscription for security | The firewall; IPS, antivirus and application control with their last signatures [12] | Filtering of web and DNS by category. **By default all web and DNS traffic through such a filter is dropped** [12] | Renewal date in the calendar; decide whether the filter profiles allow traffic on a rating error |

FortiGates are autonomous [3]; the rows for FortiManager follow from it.

## Sizing

### Design limits

| Limit | Value | Consequence |
|---|---|---|
| Members of one load-balancing rule | 16 [2] | Four links to four hubs at most |
| Hubs in one overlay template | 4 [5] | More locations: several regions |
| ADVPN 2.0 | IPv4 [2] | IPv6 between branches through the hub |
| VRFs | 512 for each virtual domain [3] | Enough for any segmentation by department |
| Default addresses of the overlay template | 172.16.0.0/16 for loopbacks, 10.10.0.0/16 for tunnels without BGP on loopback [5] | Change them if they are in use |
| Copies of a packet | 4 [2] | — |
| HTTP and HTTPS checks | 120 s interval [2] | Not for failover |

### SD-WAN scale

| Part | Limit | Source of the number |
|---|---|---|
| Sites under one FortiManager | 150 to 100,000 devices by model | [Platforms](fortimanager.md#platforms) |
| Tunnels at a hub | 16,000 on an FG-120G or FG-200G, 50,000 from the FG-400F, 100,000 from the FG-1800F, 200,000 from the FG-3000F | [Data plane](fortigate.md#data-plane) |
| BGP peers at a hub | **1,000 up to the FG-900G**, 5,000 on the FG-1800F and FG-2600F, 13,000 from the FG-3000F | [Routing plane](fortigate.md#routing-plane) |

**How to size a hub,** in this order:
1. **Throughput:** the sum of the branch lines that are busy at the same time, for all branches of
   both hubs. Compare it with the IPsec figure, or with threat protection if the hub inspects.
2. **Tunnels:** branches × links of a branch, twice as many with a full mesh of links.
3. **BGP peers:** one for each branch with BGP on loopback, and one for each other hub. One address range
   takes 1,000 branches at most, see [Routing plane](fortigate.md#routing-plane).
4. **Routes:** the LAN prefixes of all branches × VRFs.

**Networks by size:**

| Branches, 100 Mbps in use at each | Design | Hub without inspection | Hub that inspects everything |
|---|---|---|---|
| Up to 50: 5 Gbps | One region, two hubs | FG-120G | FG-200G |
| 50 to 200: 20 Gbps | The same | FG-200G or FG-400F | FG-700G |
| 200 to 500: 50 Gbps | The same; FortiAIOps worthwhile | FG-3000F; the FG-900G reaches its limit | FG-3000G |
| 500 to 1,000: 100 Gbps | The same | FG-3500F | FG-3800G |
| More, or several continents | Regions of up to 1,000 branches | By region | By region |
| 1,000 to 5,000 with 10 Mbps each | One region, or several | FG-1800F | FG-3000G |

These rows are this file's own, from the tables in [fortigate.md](fortigate.md). Fortinet speaks of
several regions for "thousands of sites" [3] and gives no number of branches for each hub model.
The size of a region is a choice, not a limit of the large models: it bounds what one failure takes
down. Below the FG-1800F the BGP peers bound it too.

## Open items

- **BGP peers:** whether branches that call in count toward the limit of the model is not stated; see
  [Routing plane](fortigate.md#routing-plane).
- **End of the SD-WAN Service Bundle:** the effect on speed tests, monitoring and the hosted overlay
  is not described, and the chapter on expired licences leaves these services out [12]. Ask before a contract with different end dates.
- **Traffic between branches when all hubs are lost:** the shortcuts stay up [9], but Fortinet's
  article does not cover *Dynamic BGP* and *ADVPN 2.0*, where the branches exchange routes over the
  shortcut. This should keep the traffic running; test it.
- **Failover time of a cluster** with many tunnels: no figure in the guides. Measure it on the hub.
- **ADVPN and load balancing:** one chapter of the guide says that load-balancing rules do not support
  ADVPN members, the chapter on ADVPN 2.0 describes load sharing over several shortcuts [2]. The
  first belongs to the older version; test before relying on it.

## References

[1] "Secure SD-WAN," ordering guide, Fortinet, SDWAN-OG-R32-20261007, Oct. 7, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-secure-sdwan.pdf (accessed
    2026-12-26). Verification: "Branches" and "Hubs" (tunnels, SSL inspection, footnotes on the
    tests, Hyperscale licence); cloud support matrices; "Frequently asked questions" (licence and
    bandwidth, bundle and add-on, overlay provisioning).

[2] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Virtual routing and forwarding" (VRFs and VDOMs per device) and "VPN
    configuration for BGP" (252 VRFs); "Route leaking between multiple VRFs"; "VXLAN with MP-BGP
    EVPN"; "EVPN support for VXLAN Anycast gateway and type-5 routing"; "Cisco Security Group Tag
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
    "ADVPN 2.0"; "UDP hole punching for spokes behind NAT"; "Deprioritizing the hub-to-hub
    backbone"; "Self-healing and application protection"; "Duplicate packets based on SD-WAN rules";
    "Duplicate packets on other zone members"; "SD-WAN with FGCP HA"; "Interface-based traffic shaping on SD-WAN overlays";
    "peer-egress-shaping". Also "Default SD-WAN configuration on FortiGate models with two WAN
    ports"; "Routing changes"; "Fabric Overlay Orchestrator"; "Configure DSCP for IPsec tunnels";
    "IPsec VPN SA sync"; "IPsec VPN in an HA environment"; "FGSP".

[3] "SD-WAN/SD-Branch 8.0 Architecture for MSSPs," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/sd-wan-sd-branch-architecture-for-mssps
    (accessed 2026-12-26). Verification: "Secure SD-WAN/SD-Branch Solution" (autonomous devices,
    rules and policies, onboarding methods, "Fabric Authorization Template"); "Overlay Network
    Designs" ("Basic SD-WAN/ADVPN Design", "ADVPN 2.0" with "SD-WAN Node Reachability" and "Routing
    Design", "BGP on Loopback" with "IKE Extension: exchange-ip-addrv4", "Choosing ADVPN Support
    Method", "Segmentation over Single Overlay"); "Hub-to-Edge SD-WAN".

[4] "SD-WAN / SD-Branch 7.6 Architecture for Enterprise," Fortinet, Dec. 15, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortigate/7.6.0/sd-wan-architecture-for-enterprise
    (accessed 2026-12-26). Verification: "Redundancy"; "Utilizing FGCP for intra-datacenter HA";
    "IPsec overlays"; "Multi-region datacenters"; "SD-WAN logging" (log periods).

[5] "FortiManager 8.0.3 Administration Guide," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Zero-touch and low-touch provisioning"; "Using device blueprints
    for model devices"; "Fabric authorization templates"; "Firmware template upgrade sequence";
    "AP Manager"; "FortiSwitch Manager" ("Exporting FortiSwitch ports to another VDOM"); "FortiAI"
    (agents, data privacy, tokens) and Appendix D; "Operating as an FDS in a closed network";
    "ADOM modes"; "ADOM versions"; "High Availability"; "SD-WAN overlay orchestration"; "SD-WAN
    templates" and "SD-WAN rules"; "SD-WAN Monitor" with "Enabling SD-WAN monitoring history".

[6] "Deploying Secure SD-WAN and SD-Branch for MSSPs 8.0," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/sd-wan-deployment-for-mssps (accessed
    2026-12-26). Verification: "Certificate Templates"; "Issue Certificate".

[7] "SD-WAN with FortiOS, FortiManager, and FortiAnalyzer 8.0.x New Features Guide," Fortinet,
    Dec. 16, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/sd-wan-new-features (accessed 2026-12-26).
    Verification: "SD-WAN Overlay in FortiManagement Cloud"; "ToS-based SD-WAN duplication matching";
    "Selective SD-WAN duplication".

[8] "FortiManagement Cloud 26.4.a Administration Guide," Fortinet, Dec. 16, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/administration-guide (accessed
    2026-12-24). Verification: "Requirements"; "Regions"; "FortiGate subscriptions"; "Edge
    subscriptions"; "Port and access control information"; "Feature comparison by mode";
    "Provisioning" and "Provisioning Targets"; "Firmware Management"; "FortiGate Templates"
    ("Template limitations"); "Frequently Asked Questions"; "SD-WAN Overlay" and its
    prerequisites.

[9] "Technical Tip: ADVPN Spoke to Spoke traffic when HUB is down," Fortinet Community, last
    edited Apr. 16, 2026. [Online]. Available:
    https://community.fortinet.com/fortigate-3/technical-tip-advpn-spoke-to-spoke-traffic-when-hub-is-down-206570
    (accessed 2026-12-26). Verification: "Solution" (conditions, "independent" and "dependent",
    key renewal).

[10] "Technical Tip: IKE and IPSec SA rekey for ADVPN shortcut tunnels for IKEv1 and IKEv2,"
    Fortinet Community, last edited Apr. 24, 2026. [Online]. Available:
    https://community.fortinet.com/fortigate-3/technical-tip-ike-and-ipsec-sa-rekey-for-advpn-shortcut-tunnels-for-ikev1-and-ikev2-108100
    (accessed 2026-12-26). Verification: "How does FortiOS handle the rekey of ADVPN shortcut
    tunnels".

[11] "FortiAIOps 3.6.1 User Guide," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/user-guide (accessed 2026-12-24).
    Verification: "Overview" (the watched values); "License"; "Enable Log Forwarding"; "Ports and
    Protocols"; "Summary" ("Top 3 Impacted Apps"); "Network Assurance Dashboard"; "Impacted SLA"
    with "Acknowledge"; "SLA"; "FortiAI" with "FortiAI Capabilities", "FortiAI Data Privacy" and
    "Bring Your Own Model (BYOM)"; "Access Points Diagnostics and Tools"; "Wireless Clients
    Diagnostics and Tools" ("Roaming"); "AI-ARRP"; "Applications"; "FortiSwitch Diagnostics and
    Tools"; "Enabling Fabric Access and Configuring Roles"; "Operational Constraints and
    Guidelines"; "Backup and Restore"; "Settings" ("Statistics", "Mail Server"); "SAM"; "SD-WAN"
    (prerequisites, insights, forecast, baselines); "SD-WAN Insights".

[12] "License expiration," FortiOS 8.0.3 Administration Guide, Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide/289376/license-expiration
    (accessed 2026-12-26). Verification: table "License type" and "Expiration impact"; "Web and
    DNS Filtering".

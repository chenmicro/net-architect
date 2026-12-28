# Enterprise Network Design

**Scope: one design guide for an enterprise network: the campus, the SD-WAN that joins its sites,
and the interconnection between campus, SD-WAN, data center, cloud and partners, built from Huawei,
Cisco, HPE Aruba, HPE Juniper, Extreme or Fortinet products, alone or mixed.** It goes from what the
customer needs to the device that is bought:

1. [Design rules](#design-rules) start from the requirements: what to ask, then how to choose the
   architecture, the solution, the devices and the borders between the domains.
2. [Solution topics](#solution-topics) connect a requirement to a capability: what to look up in each
   vendor's solution, under the same names for every vendor.
3. [Devices](#devices): the specs that decide a design, and the levels and groups that put the
   devices of different vendors side by side.

[Vendor files](#vendor-files) then gives the layout of the files that carry the product facts. Every
point has an ID, such as WAN.5 or Design.5.2; [Point IDs](#point-ids) lists the groups.

Out of scope: industrial switches, and the design of a data center fabric, which is in the vendors'
data center files; only its borders to the other domains are here. Product facts stay in each vendor's
files, which apply the levels and groups to their own products; this file holds the design rules.

## Design rules

Each rule says how to choose, size or connect. Start from the requirements, then work through the
sections in order: the architecture; the solutions, campus and SD-WAN; the switches, the access
points and the WAN edge; and last the interconnection between the domains.

### Requirements

Settle these with the customer first. Each row leads to the rules that use the answer, the solution
topics that show how a vendor meets it, and the device specs that it sets. The order goes from overall
to specific: the organization and its conditions (Need.1 to Need.6), what the whole network must
provide (Need.7 to Need.10), then single areas (Need.11 to Need.14). The table is a checklist of this
guide, not a standard.

| ID | Requirement | What to ask | Design rules | Solution topics | Device specs |
|---|---|---|---|---|---|
| **Need.1** | Sites and buildings | Number, size and distance of sites; buildings and floors; who works on site | Design.1.1, Design.1.2, Design.1.5, Design.1.8, Design.2.5 | WAN.3, Sizing.1, Sizing.4 | Spec.1.5, Spec.3.3, Spec.3.4, Spec.4.2 |
| **Need.2** | Users and endpoints | Number and kind of endpoints per wiring closet, wired and wireless; growth | Design.2.4, Design.3.6 to Design.3.11 | Sizing.1 to Sizing.3 | Spec.1.2 to Spec.1.5, Spec.4.1 |
| **Need.3** | Applications | Which applications matter, where they run, their tolerance for delay and loss; priority users | Design.1.7, Design.1.8, Design.6.16 | Application.1 to Application.5 | Spec.1.6, Spec.3.1, Spec.3.5 |
| **Need.4** | Existing network | What stays, which vendors, what must work together during the migration and for how long | Design.2.6, Design.2.8, Design.6.7, Design.6.8, Design.6.10, Design.6.15 | LAN.5, WAN.1, WAN.10 | Spec.1.6, Spec.3.5 |
| **Need.5** | Budget and licences | Purchase or subscription, contract term, features that may come later | Design.2.1, Design.3.5, Design.3.8 | General.2 | Spec.1.9, Spec.2.7, Spec.3.8, Spec.4.5 |
| **Need.6** | Operations | Who runs the network, with how many people; cloud or on-premises management | Design.2.3, Design.2.8, Design.6.9 | O&M.1 to O&M.5 | Spec.1.8, Spec.3.7, Spec.4.4 |
| **Need.7** | Availability | How long each kind of site may be down, and what must keep working without the WAN or the controller; applications that must not lose a packet when a link fails | Design.1.6, Design.1.7, Design.5.2, Design.5.3, Design.6.18 | O&M.5, WAN.9, Application.5.4, Security.1 | Spec.1.7, Spec.3.6, Spec.4.3 |
| **Need.8** | Security and compliance | Where traffic must be inspected or encrypted; rules on where data is kept; use of cloud services | Design.2.9, Design.6.12, Design.6.14 | Security.6 to Security.10, O&M.1, O&M.4 | Spec.1.6, Spec.3.1, Spec.3.5 |
| **Need.9** | Segmentation | Which groups must be kept apart, and whether they span sites and the data center | Design.1.3, Design.1.4, Design.2.1, Design.3.4, Design.6.12, Design.6.13 | LAN.1 to LAN.5, WLAN.5, NAC.3, WAN.7 | Spec.1.1, Spec.1.6, Spec.3.4 |
| **Need.10** | Access control | Who and what may connect: employees, guests, personal devices, unmanaged devices; the existing directory | Design.2.2 | NAC.1 to NAC.3, Security.1 to Security.5 | Spec.1.6, Spec.4.1, Spec.4.4 |
| **Need.11** | WAN, internet and cloud | Links and carriers at each site, bandwidth, SaaS and public clouds in use; for each link a public address of its own, or NAT, and whose NAT it is | Design.1.7, Design.1.9, Design.1.10, Design.2.9, Design.5.1, Design.5.4, Design.6.5, Design.6.6 | WAN.2 to WAN.8 | Spec.3.1 to Spec.3.4 |
| **Need.12** | Wi-Fi | Areas to cover, clients per area and their Wi-Fi standard, voice or vehicles that move | Design.2.3, Design.2.7, Design.4.1, Design.4.2 | WLAN.1 to WLAN.7, Security.8 | Spec.2.1 to Spec.2.4, Spec.4.1 |
| **Need.13** | Location and IoT | What to locate and how exactly; devices that use BLE or IEEE 802.15.4 | Design.4.1 | WLAN.8, WLAN.9 | Spec.2.6 |
| **Need.14** | Power and surroundings | Power and cooling in the closets, outdoor or hot areas, saving targets | Design.3.9, Design.4.1, Design.4.3 | WLAN.7 | Spec.1.4, Spec.2.3, Spec.2.5 |

### Architecture

The architecture is the shape of the network: its tiers, where routing starts, whether the campus has
an overlay, and how the sites are joined. It follows from the [requirements](#requirements) and names no
vendor or product; [Solution selection](#solution-selection) then chooses what builds it. A vendor's
limit, such as the size of a fabric site, can send the design back to this step.

#### Campus architecture

- **Design.1.1 Three-tier** (core → distribution/aggregation → access) is the traditional model:
  access switches provide port density and PoE to endpoints, distribution aggregates access uplinks
  and is the L2/L3 boundary (SVIs, HSRP/VRRP), core provides high-speed, low-latency transit between
  distribution blocks and to the WAN/DC edge.
- **Design.1.2 Collapsed core** (distribution and core merged into one tier) fits smaller or
  single-building campuses — fewer devices to manage, one less hop, but less headroom to scale out
  by adding distribution blocks later. Use three-tier when there are multiple buildings/large floors
  that each want their own distribution block and fault domain; collapse when there's one building
  or the whole campus is one administrative/fault domain anyway.
- **Design.1.3 L2/L3 boundary.** Its placement is the key design decision: pushing L3 down to access
  (routed access) shrinks STP's blast radius and gives faster convergence via ECMP routing instead
  of spanning-tree recalculation, at the cost of losing L2 adjacency for things that need it (some
  legacy apps, certain VoIP or clustering setups). Modern campus designs increasingly default to
  routed access with a VXLAN or similar overlay for the L2 services that still need to stretch.
- **Design.1.4 Campus fabric or none.** A fabric is an overlay on the campus: segmentation by virtual
  network and group that follows the user, Layer 2 segments stretched without spanning tree, and
  automated provisioning. Choose it where segmentation must follow users across the campus or a
  Layer 2 segment must span a routed one; without that need, routed or Layer 2 access is simpler and
  cheaper. A fabric puts the edge role on the access switches and the border and control-plane roles
  on distribution or core. What it costs is in Design.2.1.
- **Design.1.5 Fabric sites.** Build fewer, larger fabric sites: each site needs its own border and
  control-plane nodes. Split a location into several sites only where survivability, a per-site
  limit or WAN latency calls for it. The vendor files give the site models and the per-site limits.
- **Design.1.6 Redundancy** at each tier: dual-homed access-to-distribution uplinks (or a fabric
  equivalent), distribution/core resiliency via HSRP/VRRP or a stacking/chassis redundancy model,
  sized for N+1 at minimum in anything customer- or life-safety-facing.

#### WAN architecture

- **Design.1.7 Links.** Give each site two links from different carriers. Internet lines carry most
  traffic at the lowest price; keep an MPLS or leased line where an application needs assured
  quality. Sites still on plain MPLS or DMVPN join through a gateway until they are moved (WAN.10).
- **Design.1.8 Topology.** Start with hub and spoke, and add direct tunnels between branches for
  voice, video and other traffic between them. Use regions where branches are far from the hub
  ([overlay-architecture.md](../techniques/overlay-architecture.md)).
- **Design.1.9 WAN edge**: connect it to the core, or to the collapsed core, with routed links, two
  edges to two core switches in a site that needs redundancy. In a campus fabric it connects to the
  border, one link or VLAN per virtual network. In a small branch the edge is the default gateway
  itself, and the switches behind it stay at Layer 2 (A1).
- **Design.1.10 NAT on the links.** Many internet lines, and most LTE or 5G lines, put the edge behind
  NAT: the carrier's router, a firewall, or the carrier's own network. A tunnel then depends on both
  ends ([NAT between the sites](../techniques/overlay-architecture.md#nat-between-the-sites)):
  - **Hubs:** a fixed public address, or a static one-to-one NAT, on every internet link. A line
    behind the carrier's NAT cannot serve a hub.
  - **Branches:** any NAT will do for tunnels to such a hub. No public address is needed.
  - **Direct tunnels between branches:** only where the NAT keeps one public port for all
    destinations. Test this per carrier and per firewall model. Where it fails, change the NAT, or
    send this traffic through the hub and size the hub for it (Design.5.2).
  - **Two edges behind one public address:** give each its own ports, as the vendor file says.
  - **Firewall in front of the edge:** list the ports of the solution, and allow them outbound, and
    inbound at a hub.

### Solution selection

The solution is what builds the [architecture](#architecture): a combination of modules, chosen from
what each vendor offers. Decide what the solution must do, then choose the controller, the platforms
and the devices that do it together. Campus and SD-WAN are designed at the same level and share
modules where the vendor's products serve both.

#### Campus solution

It decides the controller, the NAC and the WLAN control, and with them the licence tier of every
switch and access point. Vendors sell, version and license the three apart, so each is a choice of its
own:

- **Design.2.1 Campus controller and fabric.** Where the architecture has a fabric, it is the vendor's
  controller and its overlay. It costs a controller sized for the network, the vendor's upper licence
  tier on every fabric switch and access point, A3 access switches, and distribution or core switches
  that support the border and control-plane roles; see the vendor's solution file, which starts with
  its business model. Without a fabric the access layer is A1 or A2 and the licences stay at the base
  tier.
- **Design.2.2 Network access control (NAC).** The RADIUS server that authenticates users and
  devices and assigns their VLAN or group ([nac.md](../techniques/nac.md)). A campus needs one with
  or without a fabric; a fabric's group-based policy takes its groups from the NAC, at the NAC's
  upper licence tier. The vendor's NAC file gives its deployment sizes and licences.
- **Design.2.3 WLAN control**: a controller appliance, a switch acting as the controller (native
  AC), an AP acting as the controller for a small site, or cloud management. A native AC removes an
  appliance but ties AP capacity and feature limits to the switch that hosts it; an AP-hosted
  controller removes both appliance and licences but manages a few dozen APs at most, with fewer
  features. The vendor files give the AP capacity of each option and the switch series and AP models
  that can host the role.

The services the solution adds (location and IoT on the access points, experience monitoring,
the endpoint agent) come with some licensing models and not others; the vendor's solution file
lists which, and each service has its own file.

Size the solution before choosing switches:

- **Design.2.4 Controller size.** Size the controller by managed devices, concurrent endpoints and
  fabric sites together, against the sizes in the vendor's controller file.
- **Design.2.5 Latency.** A remote site shares the central controller, NAC and wireless controller
  only within the round-trip limits in the vendor's controller and solution files. Where the WAN's
  round trip exceeds the limit between a wireless controller and its access points, the site needs
  its own wireless controller.

Rules that hold already:

- **Design.2.6 One vendor per fabric.** Each vendor's fabric edge role works with that vendor's
  fabric only. In a mixed-vendor campus, keep each fabric within one vendor and join the vendors
  with routed links, using the smallest common feature set.
- **Design.2.7 Zero-roaming coverage**: where clients move constantly between many small rooms, such
  as hospital wards or warehouses with automated guided vehicles, a zero-roaming system feeds all
  rooms from one radio set on one channel through antenna units, so a client never hands over
  between APs. It is a solution of its own, not an AP choice: it fixes the vendor, needs the
  vendor's antenna units and cabling, and the vendor files list it apart from the access points.

#### SD-WAN solution

It decides the controller, the device family at the edge of every site, and where internet traffic
is inspected:

- **Design.2.8 Same vendor as the campus, or not.** An SD-WAN edge works with its own vendor's
  controller and edges only, as a fabric edge does. The same holds between two SD-WANs of one vendor,
  such as Cisco Catalyst and Cisco Meraki. A different vendor can join the campus with
  routed links; one vendor can be worth more where users' groups must cross the WAN or one
  controller should manage both. Transits (WAN.1) says what crosses.
- **Design.2.9 Router or firewall as the edge.** With local internet breakout every branch needs
  inspection: on the edge itself, on a firewall behind it, or in the cloud
  ([sase.md](../techniques/sase.md)). A firewall that is also the SD-WAN edge saves a device; size
  it on inspected throughput. A router fits where the site needs special interfaces, large routing
  tables or MPLS.

### Switch selection

Choose the level for each place in the [architecture](#architecture), within the
[campus solution](#campus-solution), then compare the series at that level in the vendor files.

- **Design.3.1 Levels on the tiers.** The [switch levels](#switch-levels) map onto the tiers of the
  architecture: the A levels are access switches, D and C the distribution and core switches.

**Access tier**, by where the L2/L3 boundary sits and whether the solution has a fabric:

- **Design.3.2** A1: Layer 2 access, with the L2/L3 boundary at distribution. The access switch
  routes nothing, so OSPF is not needed.
- **Design.3.3** A2: routed access without a fabric. The access switch is the hosts' default gateway
  and runs OSPF to distribution.
- **Design.3.4** A3: routed access as the edge of the vendor's campus fabric, for segmentation and
  Layer 2 services stretched over the overlay. The switch is only one part: a fabric also needs the
  vendor's controller and, usually, a higher licence tier, so an A3 switch on a base licence works
  as A2. Check the licence row in the vendor file's gate tables.
- **Design.3.5** A tier says what a switch can do, not how it is deployed: many large campuses run
  A3 switches without a fabric, which keeps the option open.

**Access speed**, by the endpoints of each wiring closet:

- **Design.3.6** -1G for wired desktops, phones and older access points.
- **Design.3.7** -5G or -10G where most ports serve Wi-Fi 6E or Wi-Fi 7 access points or other
  multigigabit endpoints.
- **Design.3.8** Where only a few ports need multigigabit, consider the mixed-port models named in
  each vendor file before a -5G or -10G model of the same tier.
- **Design.3.9** PoE: check the ports and PoE table of the vendor file. A cell reads budget(n), and
  an n below the port count means the switch cannot power every port at full class.

**Distribution and core:**

- **Design.3.10** Three-tier: a D switch for each distribution block, and a C switch for the core
  when the blocks' uplinks need more capacity than D offers.
- **Design.3.11** Collapsed core: a D or C switch, chosen by the total uplink capacity of the access
  switches it aggregates.
- **Design.3.12** Chassis: an alternative to a fixed D or C switch at distribution or core, where
  the design needs redundant supervisors or fabric modules in one box, or more ports than a fixed
  switch has. Compare chassis in the vendor files' chassis ladders.
- **Design.3.13** An A3 access layer needs its fabric's border and control-plane roles on
  distribution or core. These roles are not part of the level; check them in the vendor file's
  distribution and core gate tables.

### Access point selection

Choose the AP for each area within the [solution](#solution-selection), then check that the
access switch of that area can feed it:

- **Design.4.1 Group**: the Wi-Fi standard the clients and the budget call for, then the form factor
  of the area (indoor, wall plate, outdoor, specialist). Within a group the vendor file orders the
  APs by rate class; see [Access point groups](#access-point-groups).
- **Design.4.2 Uplink**: the AP's fastest copper port sets the access speed of its switch port: a GE
  AP fits -1G, a 2.5GE or 5GE AP fits -5G, a 10GE AP fits -10G. An AP with an optical uplink needs a
  fibre port and power from another source.
- **Design.4.3 PoE**: the AP's PoE class for full function must not exceed what the switch port
  delivers: 15.4 W for 802.3af, 30 W for 802.3at, 60 W for 802.3bt Class 6 and 90 W for Class 8, at
  the switch port [1]. On a lower class most APs still run, with fewer streams, narrower channels or
  a slower port; the vendor file states the cut per model. Count the APs against the switch's PoE
  budget in its ports and PoE table.

### WAN edge selection

Choose the device for each site within the [SD-WAN solution](#sd-wan-solution):

- **Design.5.1 Throughput**: take the figure measured with the functions the site will run
  (encryption, application recognition, inspection), and size it on the sum of the links that are
  active at the same time, in both directions, with room for growth.
- **Design.5.2 Hubs**: a hub is limited by encrypted throughput, the data plane and the routing plane
  together, so check all three (Group.2.7). Count one tunnel per pair of links that can reach each
  other, not one per branch; count the BGP or BGP EVPN peers and the routes of all VRFs. Size each
  hub to carry all branches when the other hub is down.
- **Design.5.3 Redundancy**: two links from different carriers with different paths into the
  building come first, then two edges. Check in the vendor file whether both edges can use both
  links.
- **Design.5.4 Ports**: the carrier's handoff (copper, fibre, DSL, LTE or 5G) and the LAN side. In a
  small branch the edge may also be the switch and the PoE source; compare it with an A1 or A2
  switch.
- **Design.5.5 MTU**: tunnels make packets larger. Where a campus fabric crosses the WAN, add the
  overhead of both; the solution file's Transits section states what the fabric needs.

### Interconnection

Domains (campus, SD-WAN, data center, cloud, partners) meet at borders. Give each pair of domains one
kind of border and use it at every site. The points named here hold the vendor's answer.

| ID | Border | Where they meet | Vendor's answer in |
|---|---|---|---|
| **Design.6.1** | Campus to campus, over links of your own | Border switches, or one fabric over both sites | WAN.1 |
| **Design.6.2** | Campus to SD-WAN | Core or fabric border to the WAN edge | WAN.1, WAN.3, WAN.7 |
| **Design.6.3** | Campus to data center | Core or fabric border to the data center's border leaves, mostly through a firewall | LAN.5 |
| **Design.6.4** | Branch to data center | An SD-WAN hub in or next to the data center | WAN.3, WAN.6, WAN.7 |
| **Design.6.5** | Any site to the internet | The local WAN edge, a central firewall or a cloud security service | WAN.8, Security.10 |
| **Design.6.6** | Any site to a public cloud | A virtual edge in the cloud, or the cloud's own gateway over IPsec or a private line | WAN.8 |
| **Design.6.7** | Partners, and sites not yet on the SD-WAN | A hub or a separate gateway, behind a firewall | WAN.10 |
| **Design.6.8** | Data center to data center | Border gateways; see [cross-vendor-dci-interconnect.md](cross-vendor-dci-interconnect.md) and [multi-site-workload-mobility.md](multi-site-workload-mobility.md) | The vendor's data center files |

**Decide for every border:**

- **Design.6.9 Owner.** Name the team and the controller on each side, and the device where the
  responsibility changes. Two controllers never configure the same device.
- **Design.6.10 Routing.** Use eBGP between domains with their own AS numbers, so that each side
  filters and summarizes what it takes. Where routes cross at two places, tag or filter them so that
  no route comes back into the domain it came from.
- **Design.6.11 Default route.** Decide which domain offers it to which, and what happens to
  internet traffic when that domain is lost.
- **Design.6.12 Segments.** List the virtual networks that cross, and carry each in its own VRF on
  both sides. Traffic between segments passes a firewall, at one place per pair of segments.
- **Design.6.13 Groups.** Check whether the user's group crosses the border. If it does not, the far
  side filters on prefixes: give each group that needs it a prefix of its own, or map prefixes to
  groups again there.
- **Design.6.14 Firewall.** Keep both directions of a session on the same firewall. With two
  borders, that needs a preferred path for each segment, or firewalls that share their sessions.
- **Design.6.15 Layer 2.** Join domains at Layer 3. Stretch a VLAN only for an application that
  cannot do without it, and not over the internet.
- **Design.6.16 Marking.** Agree one DSCP table for all domains, and rewrite at the border where a
  carrier or another vendor uses a different one ([qos.md](../techniques/qos.md); Application.2).
- **Design.6.17 MTU.** Add up all headers on the path (VXLAN, IPsec, GRE) and set the smallest link
  accordingly. Where that is not possible, reduce the TCP segment size at the border.
- **Design.6.18 Failure.** For each border, state what is lost when the link, the device or the
  controller fails, and test it before the first site goes live.

## Solution topics

A topic connects a requirement to a capability: it names one thing a network may need, and each
vendor's solution file states under that name how the vendor provides it, with its limits. Vendors
are compared topic by topic. The order goes from overall to specific, as in the
[requirements](#requirements): the solution as a whole (General, Sizing, O&M), what runs across all
of it (Application experience, Security, NAC), then single areas (LAN, WLAN, WAN).

| Part | The requirement asks | The topics show | Campus | SD-WAN |
|---|---|---|---|---|
| [General](#general) | What does it cost, and what is it made of? | Licensing models, products, feature names | ✓ | ✓ |
| [Sizing](#sizing) | Is it large enough? | Site models, scale, limits | Sizing.1 to Sizing.3 | Sizing.3, Sizing.4 |
| [O&M](#om) | Who runs it, and with what? | Management, onboarding, monitoring, AI assistant, behavior in an outage | ✓ | ✓ |
| [Application experience](#application-experience) | Do the important applications run well? | Recognition, marking, queues, path selection | Application.1 to Application.4 | ✓ |
| [Security](#security) | How are endpoints, links and devices protected? | Authentication, encryption, containment, protection of the WAN edge | Security.1 to Security.9 | Security.10 |
| [NAC](#nac) | Who decides what a user may reach? | The NAC server and how its policy spreads | ✓ | |
| [LAN](#lan) | How are wired users connected and kept apart? | Fabric, virtual networks, groups | ✓ | |
| [WLAN](#wlan) | How are wireless users and things served? | Control, forwarding, roaming, radio, location, IoT | ✓ | |
| [WAN](#wan) | How do sites reach each other, the data center and the cloud? | Overlay, routing, breakout, failover | WAN.1, see there | ✓ |

*Fabric* marks a point that only a campus fabric (an overlay) has; *both* marks one that a fabric and
a traditional campus share; the rest apply to every network that uses the part.

### Modules and solutions

The library is modular, on two levels:

- **A module is one product**: a controller, a platform or a device family that is sold, versioned and
  licensed on its own. Its file holds the facts: models, functions, limits, licences.
- **A solution is a design.** It combines modules into a network that does a job, and holds what
  exists only in the combination: which modules, how they work together, how they are sized
  against each other.

| Kind of module | What it does | Modules | Campus | SD-WAN |
|---|---|---|---|---|
| **Controller** | Configures devices and distributes policy, routes or keys | Campus controller | ✓ | |
| | | WLAN controller | ✓ | |
| | | SD-WAN controller | | ✓ |
| **Platform** | Serves the network or its operators | NAC | ✓ | |
| | | Monitoring and analytics, AI assistant | ✓ | ✓ |
| | | Location and IoT, endpoint agent | ✓ | |
| | | Cloud security | | ✓ |
| **Device** | Forwards traffic and enforces policy | Switches | ✓ | |
| | | Access points | ✓ | |
| | | WAN edges: routers, firewalls, gateways | | ✓ |

- **Campus** is the network inside a site. **SD-WAN** is the enterprise WAN: it joins the sites with
  each other, the data center, the cloud and the internet. Both are at the same level; how they meet
  is in [Interconnection](#interconnection).
- **The table shows the usual combination.** Vendors cut their products differently: one product can
  be several modules (a FortiGate is WLAN controller, switch controller and WAN edge) or serve both
  solutions (Huawei iMaster NCE-Campus). Files are therefore compared through the solution, not
  product by product.
- **A solution can be changed module by module** where the interfaces are standard: a NAC from another
  vendor over RADIUS, for example. A fabric and an SD-WAN overlay each tie controller and devices to
  one vendor.

### General

The first four open a solution file, the last two close it.

- **General.1 Scope**: the release or documentation date covered, its availability (general or
  controlled), the date checked, what is left out, and links to the vendor hub and this guide.
- **General.2 Business model**: first, since it decides the tier or licence of every device. Each
  licensing model the vendor sells, and a table of the services the subscription includes per model,
  each linked to its product file's licensing.
  - **General.2.1 Campus**: the tier that unlocks the fabric on switches, access points and
    controllers; services: NAC, location and IoT, experience monitoring, endpoint agent.
  - **General.2.2 SD-WAN**: what makes a device an SD-WAN edge (a licence, a subscription or
    nothing); whether the licence limits the bandwidth, and in which direction it is counted; what
    the controllers cost; what stops when a subscription ends; services: security on the edge, cloud
    security, analytics.
- **General.3 Components**: one row per product (role in the solution, current release or models,
  file): for the campus including the switches and the wireless, for SD-WAN the controllers and the
  edges.
- **General.4 Feature names**: one table (Area, Name, What it is, Where) of the vendor's own feature
  names, with older and marketing names beside the current one and withdrawn features at the end,
  each linked to the section that covers it. A new feature gets its row when it is written.
- **General.5 Open items**: what the vendor's documents leave unstated or in conflict, and how to
  settle it.
- **General.6 References**.

### Sizing

How large the combination can get.

- **Sizing.1 Site models** (fabric): the vendor's reference sites by endpoints, access points,
  fabric nodes, control-plane and border nodes, and controller size.
- **Sizing.2 Fabric scale** (fabric): each fabric role per series, the fabric wireless
  controllers, and the latency inside a site.
- **Sizing.3 Design limits**: the hard limits that change a design, each with its source.
- **Sizing.4 SD-WAN scale**: sites per controller and per hub, the data plane (tunnels) and routing
  plane (peers, routes, segments) limits that decide them, and the vendor's reference designs by
  number of sites.

### O&M

Operating the network, from the first power-on to daily work.

- **O&M.1 Management platform**: the product or products that manage the solution
  (on-premises, virtual or cloud), with their platforms, scale, latency and high
  availability in their own files.
- **O&M.2 Zero-touch onboarding**: how a new switch, access point or WAN edge finds the
  controller (DHCP, DNS, cloud redirect; for a WAN edge also USB or a link sent by email) and is
  claimed and configured. For a WAN edge: what it needs from the link before it has a
  configuration.
- **O&M.3 Monitoring and troubleshooting**, in this order:
  - **O&M.3.1 Features**: device, client, application, network service, fabric, WAN link and
    tunnel health, packet and RF capture, sensor tests, issues and analytics, management across
    several controllers; each with the data it uses, the devices and minimum releases, and its
    limits; how the experience of priority users is watched, and what raises an alarm.
  - **O&M.3.2 Data collection**: each method (protocol), where it is set and what it feeds.
  - **O&M.3.3 Device support**: the support levels only, since the supported device list changes
    with each release.
- **O&M.4 AI assistant**: the assistant that answers questions, explains alerts or recommends
  changes; other analytics stay in O&M.3. In this order:
  - **O&M.4.1 Functions**: what it does when asked and what it does unasked, and whether it only
    recommends or also changes the network, with who approves the change.
  - **O&M.4.2 Data**: where it runs, what leaves the site, what is kept, and whether customer data
    trains the models.
  - **O&M.4.3 Conditions**: cloud or on-premises, subscription and the share of devices that needs
    it, user roles, releases, and connecting the customer's own assistant.
- **O&M.5 What keeps working in an outage**: one table (Lost, Keeps working, Stops, Prepare), one row
  per part that can fail: the internet or the cloud, the controller, the NAC, one WLAN controller and
  all of them, a core or border switch, a subscription that ends; for SD-WAN one row each for a link,
  an edge, a hub and the controller. It collects the results on one page and links to the sections
  that explain them: high availability in the product files, Security.1 for logins, WAN.9 for how the
  WAN switches over. A part whose behavior the vendor does not state says so.

### Application experience

End to end across LAN, WLAN and WAN: recognizing applications and giving each the treatment it needs.
Each device holds its own part of every section in its own file.

- **Application.1 Application recognition**: where along the path traffic is recognized as an
  application, and how recognition stays the same across devices (shared protocol packs or
  a central recognition service); the engine, protocol pack, releases, licence and limits
  of each device are in its file.
- **Application.2 Classification and marking**: the end-to-end class model, where the trust boundary
  sits and which device marks; how the marking crosses segment boundaries (DSCP to Wi-Fi
  user priority, DSCP to the VXLAN outer header, DSCP across WAN tunnels) is in the file of
  the device that maps it.
- **Application.3 Queuing and scheduling**: the queue structure, priority queue, buffers, congestion
  avoidance, policing and shaping, in each device's file; a few lines and links here. On the
  WAN edge: shaping to the bandwidth bought from the carrier, and per tunnel, so that a hub does
  not overrun a small branch.
- **Application.4 Application policy**: how one intent (applications, their business relevance,
  the classes) becomes the policy on each device, and what each device runs. It ends with:
  - **Application.4.1 Priority users**: how named users (VIPs) are recognized, what they get in
    the air and on the LAN, whether anything is reserved for them, and the limits.
- **Application.5 Application-aware path selection**, in this order; the principle is in
  [sla-policies.md](../techniques/sla-policies.md):
  - **Application.5.1 Measurement**: how the quality of a path is measured (probes, live traffic),
    what is measured (delay, jitter, loss, bandwidth), how often, and the load it adds.
  - **Application.5.2 Selection**: how a rule picks applications and orders the paths, the default
    thresholds, load sharing over several links, and what happens when no path meets the target.
  - **Application.5.3 Switching**: how fast traffic moves, what stops it from moving back and
    forth, whether running sessions move, and whether both directions take the same path.
  - **Application.5.4 Repair**: packet duplication, forward error correction and other means that
    protect an application while a link is poor or fails, with the bandwidth they cost. A change of
    link takes seconds, and minutes on a poor one; packets are lost in that time.
    - **Choose by application**, and agree the critical ones with the customer (Need.3, Need.7):

      | Traffic | Protection |
      |---|---|
      | Must not lose a packet: emergency calls, control of machines, payments | Packet duplication, always on |
      | Ordinary voice and video over the internet | Error correction, above a set loss |
      | Business applications | Path selection only |
      | Downloads, backup, updates, web | None. TCP sends a lost packet again by itself |

    - **Packet duplication** sends each packet over two links, and the far edge forwards one copy. A link
      can fail completely, and the application does not notice. It costs the full bandwidth again, so
      no rule may match all traffic. Started only on demand, it does not cover the first moments of a
      sudden failure.
    - **The copy must take another link,** from another carrier (Design.1.7). Two tunnels over one line
      lose the same packets.
    - **Error correction** sends extra packets from which a lost one is computed. It works on one link
      for a part of the bandwidth, but does not help when the link fails.
    - **Count the copies** in the bandwidth of the links and in the throughput of the edges, above all
      at the hub (Design.5.1).
    - **The vendor file states** whether duplication can be set for each application, how the second
      path is chosen, how many copies are possible, whether it can start on demand, what the
      receiving edge needs, and the traffic and models it excludes.

### Security

Protecting endpoints, links and the network devices themselves. NAC describes the NAC server as a
platform; Security covers the work that the modules do together, plus the protections each device
provides on its own. Each device holds its own part of every section in its own file. Security.1 to
Security.4 run mostly between products; the others are mostly device features, with a few lines and
links in the solution file.

- **Security.1 Endpoint authentication** (both): the methods for each kind of endpoint (802.1X
  with its EAP methods, MAB, web authentication), how the port or SSID handles sessions
  (host modes, order and priority), the access modes (monitor, low-impact, closed) and
  their rollout, what happens when the NAC cannot be reached, the RADIUS transport
  (RadSec), endpoints on other access networks (private 5G), and what works with another
  vendor's network devices or NAC server; the mechanisms are in
  [nac.md](../techniques/nac.md).
- **Security.2 Endpoint identification**: how endpoints are classified (profiling probes, device
  sensors on switches and controllers, analytics-based classification), and how an
  endpoint admitted by its MAC address is protected against spoofing.
- **Security.3 Posture**: compliance checks on the endpoint (agent, agentless, temporary agent),
  the flows, remediation, and compliance taken from a mobile device manager.
- **Security.4 Guest and BYOD onboarding**: guest portals (hotspot, self-registered, sponsored),
  the redirect and Change of Authorization flow, and the provisioning of supplicants and
  certificates on personal devices.
- **Security.5 Infrastructure device authentication** (both): how switches and access points
  authenticate at the port they connect to (802.1X as a supplicant, extended nodes), and
  how unauthorized switches and access points are detected or kept out.
- **Security.6 Link encryption**: MACsec between host and switch and between switches; how keys
  are distributed, and which hardware supports it, in the switch file; the standards are in
  [macsec.md](../techniques/macsec.md).
- **Security.7 First-hop security**: protection against address spoofing at the access port
  (DHCP snooping, dynamic ARP inspection, IP source guard, IPv6 RA guard) in each switch
  file, and what a fabric provides built in; the standards are in
  [first-hop-security.md](../techniques/first-hop-security.md).
- **Security.8 WLAN security**: authentication and key management on the WLAN (WPA3, OWE,
  identity PSK, protected management frames) and the detection of rogue access points
  and wireless intrusion, in the WLAN file.
- **Security.9 Threat containment**: how a detection by another product (firewall, flow
  analytics, endpoint agent) quarantines an endpoint through the NAC.
- **Security.10 WAN edge protection**: the firewall, intrusion prevention and web
  filtering on the WAN edge, and what they cost in throughput; protection of the
  internet-facing ports; and how edges and controllers prove their identity to each other.
  Tunnel encryption is in WAN.5.

### NAC

Kept apart from the LAN and WLAN, since one vendor's NAC can serve another's switches.

- **NAC.1 Deployment**: node roles, deployment sizes with their node counts and concurrent
  sessions, platforms, scale and placement, in the NAC file.
- **NAC.2 How policy reaches the network devices**: the protocols that carry groups and
  policy to switches, controllers and firewalls.
- **NAC.3 Policy model**: how policy is written (the matrix, the default rule, the unknown
  group, the rule syntax) and how it is rolled out.

### LAN

Wired, within a campus.

- **LAN.1 Overlay** (fabric): the control, data and policy planes, linked to their technique
  files ([lisp.md](../techniques/lisp.md), [vxlan.md](../techniques/vxlan.md),
  [spb.md](../techniques/spb.md), [nac.md](../techniques/nac.md)).
- **LAN.2 Fabric roles by level** (fabric): one table (Role, Level, What it does, Design
  rules); the series that carry each role stay in the switch file's gate tables, linked,
  not copied.
- **LAN.3 Virtual networks** (both): macro segmentation; how many virtual networks or VRFs,
  how endpoints map to them, and a campus that segments by virtual network only.
- **LAN.4 Wired policy enforcement** (both): micro segmentation on switches; how endpoints get a
  group, how the group travels, where policy is enforced (including the extended nodes that
  enforce), and what it needs from the NAC.
- **LAN.5 Data center handoff** (both): how virtual networks and groups pass into the data
  center fabric, with the releases each way needs.

### WLAN

Kept apart from the LAN, since one vendor's access points can run on another's switches.

- **WLAN.1 Control model**: on-premises, embedded, AP-hosted or cloud controllers, and which
  the solution uses; the controller models, scale, latency to the access points and high
  availability are in the WLAN file.
- **WLAN.2 Forwarding**: the protocol between access points and controller and the forwarding
  modes (tunnel to the controller, local at the access point), linked to
  [capwap.md](../techniques/capwap.md).
- **WLAN.3 Fabric wireless** (fabric): how access points and controllers join the LAN fabric;
  the control and data paths, roaming and where policy is enforced.
- **WLAN.4 Roaming**: how a client keeps its session, address and policy when it moves:
  roaming between access points and between controllers, the tunnels and anchors between
  controllers, and fast transition; steering clients to a better access point is in
  WLAN.6.
- **WLAN.5 Wireless policy enforcement**: where wireless policy is enforced in each forwarding mode,
  how access points get it, and its scale.
- **WLAN.6 RF optimization**: how the radios are tuned and clients placed: channel, power,
  channel width and coverage holes (radio resource management, which each vendor defines
  for itself, assisted by analytics where the vendor offers it), and client steering (band
  steering, load balancing, 802.11k and 802.11v).
- **WLAN.7 Power saving**: client power save (power save mode, U-APSD, target wake time)
  and what it costs voice and IoT devices; energy saving on the access points (radios or
  the access point turned off on a schedule, reduced function on a lower PoE class) and
  energy reporting.
- **WLAN.8 Location**: how a client or tag is located (Wi-Fi signal strength, fine timing
  measurement, BLE angle of arrival), the accuracy the vendor states, what it needs from
  access point density and placement, and the service that computes it.
- **WLAN.9 IoT**: the access point as a gateway for devices that do not use Wi-Fi (BLE,
  IEEE 802.15.4): gateway modes, applications hosted on the access point, and how it
  connects to the IoT service; the IoT radios and slots per model are in the access point
  tables, and asset tracking locates tags through WLAN.8.

### WAN

Between sites, and from a site to the data center, the cloud and the internet. The enterprise WAN is
an SD-WAN; the links under it (MPLS, internet, leased lines, LTE or 5G) are its underlay.

- **WAN.1 Transits** (fabric): the ways to join fabric sites, and what each carries (virtual
  networks, groups). A campus solution file holds this section until the vendor has an SD-WAN
  solution file; then it links to it.
- **WAN.2 SD-WAN control model**: which product manages the edges, which distributes routes and
  keys, and which brings new edges in; on-premises, cloud or on the hub devices; what each
  needs to reach, and what keeps working when it is lost.
- **WAN.3 Site types and roles**: one table (Role, What it does, Design rules) of the roles a
  device or site can have: branch, hub, regional hub, route reflector, gateway to other
  networks. Then the site forms: one or two edges, one or more links per edge, how two edges
  share their links, and how the edge joins the LAN (Layer 2 with a virtual gateway, Layer 3
  with a routing protocol, or as controller of the switches and access points).
- **WAN.4 Underlay**: the links (MPLS, internet, leased line, LTE or 5G, satellite) and how the
  solution groups them into transport networks; addressing, separate routing for the WAN side,
  MTU, and links that are metered or used only as a backup. **NAT traversal** (Design.1.10): how an
  edge learns its public address, and from what; what a hub needs; which NAT prevents a direct
  tunnel, and what happens then; two edges behind one address; the ports to open.
- **WAN.5 WAN overlay**: the tunnel protocol, encryption and key distribution; how tunnels are
  created; the topologies (hub and spoke, full or partial mesh, regions) and dynamic tunnels
  between branches. The mechanisms are in
  [overlay-architecture.md](../techniques/overlay-architecture.md),
  [ipsec.md](../techniques/ipsec.md) and [nhrp.md](../techniques/nhrp.md).
- **WAN.6 WAN routing**: how routes are distributed over the overlay, the protocols on the LAN
  side, route exchange between the two, loop prevention with two edges or two hubs, how a hub
  is preferred, and summarization.
- **WAN.7 Segmentation across the WAN**: how virtual networks or VRFs, and groups, cross the
  overlay; their number per edge; a topology per segment; overlapping addresses; and what
  enters from the campus fabric.
- **WAN.8 Internet and cloud access**: local, central and regional breakout
  ([dia-local-breakout.md](../techniques/dia-local-breakout.md)), the best path to SaaS,
  virtual edges in public clouds, and the connection to a cloud security service
  ([sase.md](../techniques/sase.md)).
- **WAN.9 Redundancy and failover**: loss of a link, an edge, a hub and a controller: what
  detects it, what takes over, the time the vendor states, and whether sessions survive; whether
  packet duplication bridges that time (Application.5.4).
- **WAN.10 Interworking and migration**: sites and partners outside the overlay (plain MPLS
  sites, third-party IPsec, DMVPN), how both reach each other during a migration, and the
  order of moving hubs and branches.

## Devices

The specs to look at once the solution is chosen, and how to read them across vendors. Each table
says why the spec matters and where the vendor file has it; the values are only in the vendor files.

### Switches

| ID | Spec | Why it matters | In the switch file |
|---|---|---|---|
| **Spec.1.1** | Tier (A1, A2, A3) | Decides whether the access switch can route, and whether it can be a fabric edge | Access |
| **Spec.1.2** | Downlink speed | Must match the access points and the fastest endpoints | Access, Ports and PoE |
| **Spec.1.3** | Port types and number, uplinks | Copper or fibre, mixed-port models, and the uplink speed toward distribution | Ports and PoE |
| **Spec.1.4** | PoE class and budget | The class limits one device, the budget all of them together | Ports and PoE |
| **Spec.1.5** | Switching capacity | Separates distribution from core | Distribution and core, Chassis ladder |
| **Spec.1.6** | Features that differ between series | Border and control-plane roles, routing, MACsec, group policy, queues | Feature gates |
| **Spec.1.7** | Redundancy | Stacking, a pair that acts as one switch, redundant power supplies, supervisors in a chassis | Feature gates, Chassis ladder |
| **Spec.1.8** | Operating mode | A mode or a managing platform can remove functions that the hardware has | Scope, Feature gates |
| **Spec.1.9** | Licence | The tier that unlocks a feature, and ports whose speed needs a licence | Feature gates |

### Switch levels

The switch levels place the fixed campus switch series of different vendors on one scale
(A = access, D = distribution, C = core). Chassis switches are part of the campus design
but not of these levels; each vendor file keeps its own chassis ladder, and
[Switch selection](#switch-selection) says where a chassis fits.

#### Levels

Vendors ladder their access switches on two axes: the feature tier of the series and the
downlink speed of the model. An access level therefore has two parts, tier and speed, written
as one code: A3-10G is an enterprise-tier model with 10G downlinks. Distribution (D) and core
(C) are single levels.

**Tier** (per series):

| Tier | Name | Gate |
|---|---|---|
| A1 | Smart / L2+ | No OSPF: static routes, at most RIP |
| A2 | Basic Layer 3 access | OSPF, without the A3 features |
| A3 | Enterprise access | OSPF, and a fabric edge role in the vendor's campus fabric |

A1 is one tier for switches with static routes only and switches with RIP: neither can run
the routed access of A2, so RIP does not change where a switch fits in the
[architecture](#architecture).

**Market reading.** The tiers follow the vendors' own split between small-business and
enterprise lines:

- **Level.1.1** A1: small business and small sites. Web or cloud management, often on a separate,
  simpler operating system, such as the Catalyst 1200 and 1300 on Cisco Business Dashboard
  ([cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md)); also plain Layer 2 access in
  a larger cloud-managed campus, such as the Meraki MS130 and MS150.
- **Level.1.2** A2: branch and mid-market. Full Layer 3 routing, no campus fabric.
- **Level.1.3** A3: large enterprise; fabric (SDN) capable. The licence that unlocks each A3 feature
  belongs in the vendor file's gate tables.

Vendors also move fabric features down-market with each
generation (a fabric edge role on the Catalyst 9200, EVPN-VXLAN on the economical EX4100-F),
so check the boundary when a new series appears.

**Speed** (per model), from the share of downlink ports at each speed:

| Suffix | Gate |
|---|---|
| -1G | At most 50% of downlink ports faster than 1G |
| -5G | More than 50% at 2.5G or faster, at most 50% at 10G |
| -10G | More than 50% at 10G or faster |

**Distribution and core:**

| Level | Gate |
|---|---|
| D | OSPF and the distribution entry rule below; switching capacity below 3 Tbps |
| C | OSPF and the distribution entry rule below; switching capacity of 3 Tbps or more |

- **Level.1.4** The tier comes from the series' feature support, as recorded in the vendor file's
  gate tables and per-platform source. The fabric edge role is: Cisco SD-Access edge, or leaf of the
  Meraki cloud fabric; Huawei VXLAN; HPE Aruba the NetConductor Edge persona or BGP EVPN; Extreme
  VXLAN with MBGP (Switch Engine), VXLAN with EVPN (ExtremeXOS, X465) or a Fabric Engine (VOSS)
  fabric node; HPE Juniper EVPN-VXLAN. Fortinet has no campus fabric (FortiSwitchOS 8.0.2), so no
  FortiSwitch is A3, even where it supports VXLAN with BGP EVPN; see
  [fortinet/campus-switch.md](../vendor-matrix/fortinet/campus-switch.md#access). An access switch
  attaches users to the fabric as an edge; border, control-plane and route-reflector roles belong to
  distribution and core, so they are not tier gates and go in the gate tables. An extended edge with
  static VXLAN tunnels only, without the fabric control plane (HPE Aruba 6200 Extended Edge), does
  not reach A3.
- **Level.1.5** The speed suffix splits a series by model, because buyers treat 1G, 2.5G/5G and 10G
  access as different products. Count a port at the highest speed it supports; uplink and stacking
  ports do not count. A model with exactly half its downlinks fast stays on the lower speed. A
  series whose models fall on different speeds gets one row per speed in the vendor file (for
  example, "Catalyst 9300, 1G models" and "Catalyst 9300, 2.5G/5G models").
- **Level.1.6** A port that reaches a speed only with a licence (Huawei's RTU for 5G and 10G on
  multi-GE ports) counts at that speed; note the licence.
- **Level.1.7** BGP is not a gate: record it in the vendor file's gate tables.
- **Level.1.8** The tier counts what the switch can do in any operating mode. Where a mode removes a
  function, the vendor file says so: a FortiSwitch managed by a FortiGate runs no OSPF, whatever its
  tier.
- **Level.1.9** D and C differ only in capacity. Feature differences between distribution and core
  series do not line up with capacity, so they go in each vendor file's gate tables, not in the
  level.
- **Level.1.10** Take a feature from the vendor's per-platform support source, as in the vendor
  files. A feature counts only when current shipping software supports it.

#### Distribution and core

**Level.2.1 Entry.** A series enters D or C when the vendor positions it for aggregation or core and
not for access. A series positioned for access, alone or together with aggregation, stays at an
access level whatever its capacity or multi-chassis features.

**Level.2.2 Downlink speed.** A model with more than 50% of its downlink ports at 25G or faster
belongs to distribution, whatever the vendor's positioning. No campus endpoint needs more than 10G;
25G downlinks connect switches and servers. Such models form their own row, as for the access
levels.

**Capacity.** D and C are split by the switching capacity of the series' largest model,
counted in both directions:

- **Level.2.3** Most vendors state capacity for both directions. Where a vendor states one
  direction, double it: Cisco gives the C9550 capacity "(full duplex)" per direction, 3.2 Tbps for a
  1RU model with 32 × 100G ports [2].
- **Level.2.4** Huawei datasheets give two values, "the device's switching capability" before the
  slash and "the system's switching capability" after it [3]. Use the device value.
- **Level.2.5** Where a document does not say which direction it states, compare the figure with the
  sum of the model's port speeds: equal means one direction, twice means both.
- **Level.2.6** The 3 Tbps cut-off sits in the gap between the largest distribution capacity in the
  vendor files, 2.16 Tbps (Huawei S6730-S-V2) [3], and the smallest core capacity, 3.6 Tbps (Huawei
  S6730-H-V2) [4]. Revisit it when a new series lands near it.

### Wi-Fi

| ID | Spec | Why it matters | In the WLAN file |
|---|---|---|---|
| **Spec.2.1** | Standard, form factor and rate class | Places the access point in its group | Access points |
| **Spec.2.2** | Radios: bands, streams, channel width, other modes | Capacity per area; whether 6 GHz and 320 MHz are possible | Access points |
| **Spec.2.3** | PoE class for full function | A lower class cuts streams, width or port speed | Access points |
| **Spec.2.4** | Uplink | Sets the speed of the switch port | Access points |
| **Spec.2.5** | Antennas, temperature, ingress protection | Decide where it can be mounted | Access points |
| **Spec.2.6** | Bluetooth, IoT radios and expansion | Decide location and IoT services without extra gateways | Access points |
| **Spec.2.7** | Licensed streams and modes | The rate without the licence is the one bought by default | Access points |

The access controller's specs are in [Controllers and platforms](#controllers-and-platforms).

#### Access point groups

Access points are not given levels. Within one standard, APs differ mostly in radios and
rate, which a single rate class already orders; a level scale would only cut that order
into bands. Each vendor file groups its APs instead:

- **Group.1.1 Standard**: BE for Wi-Fi 7 (802.11be), AX for Wi-Fi 6 and 6E (802.11ax).
- **Group.1.2 Form factor**: indoor (ceiling or wall mount), wall plate (fits a wall box and often
  adds wired ports for the room), outdoor, and specialist (for example rail transport).
- **Group.1.3 Rate class**, highest first: the standard's prefix and the maximum rate the vendor
  publishes, in Mbps, exactly as published (BE18670 for 18.67 Gbps). Marketing classes such as
  AX3000 are rounded, and not every vendor rounds the same way, so the exact figure is the one that
  compares across vendors.

- **Group.1.4** Where a licence unlocks more streams (Huawei's RTU), the rate without it ranks the
  AP and the rate with it is shown beside it.
- **Group.1.5** A BE AP without a 6 GHz radio cannot use 320 MHz channels, which 802.11be allows
  only in 6 GHz [5]. A 6 GHz radio does not guarantee them either: some are limited to 160 or 80
  MHz. Likewise not every Wi-Fi 6 radio reaches 160 MHz, the widest 802.11ax channel. The vendor
  file's Radios column shows the bands and, where the vendor publishes per-radio rates or widths,
  the widest channel of each 6 GHz radio and of each Wi-Fi 6 5 GHz radio.
- **Group.1.6** A model is listed when the vendor has a current product page for it, the public sign
  that it is on sale. Variants with the radios of a listed model sold through other channels are
  named in the scope note, not listed.

### WAN edge

A WAN edge is the device that ends a site's WAN links and tunnels: a router, or a firewall or
gateway that does a router's work.

| ID | Spec | Why it matters | In the router or firewall file |
|---|---|---|---|
| **Spec.3.1** | Throughput with encryption, SD-WAN and inspection | The plain forwarding figure says little about a site's real load | Performance |
| **Spec.3.2** | WAN and LAN ports, slots, cellular, PoE | Must fit the carrier's handoff; a small site may need no switch | Hardware |
| **Spec.3.3** | Data plane scale: SD-WAN tunnels, sessions and new sessions per second, forwarding table | Tunnels limit a hub, sessions an edge with internet breakout, often before throughput does | Scale |
| **Spec.3.4** | Routing plane scale: BGP and BGP EVPN peers, routes held, VRFs | Limits hubs and route reflectors, which peer with every site or region | Scale |
| **Spec.3.5** | Features that differ between series | Roles, routing, path repair, group tags, firewall functions | Feature gates |
| **Spec.3.6** | Two devices at one site, redundant parts | Decide what survives a failure | High availability |
| **Spec.3.7** | Software modes | Decide the controller that can manage it, and what a change of mode costs | Software modes |
| **Spec.3.8** | Licence and bandwidth class | Can cap the throughput below the hardware's | Licensing, Performance |

#### WAN edge groups

WAN edges are not given levels. What separates them is throughput, which depends on the functions
switched on and on the packet size of the test, so one figure cannot place two vendors' devices on
one scale. Each vendor file groups them instead:

- **Group.2.1 Form factor**: desktop (no rack needed, usually one power supply), rack (fixed ports
  or slots for interface cards), chassis (redundant control or forwarding modules), rugged, and
  virtual (on a hypervisor or in a public cloud).
- **Group.2.2 SD-WAN throughput** inside the group, lowest first: the vendor's figure for encrypted
  traffic with the SD-WAN functions on. Where the vendor gives none, use its IPsec figure and say
  so.

**Roles.** Where a device can be used is not a group but a result. The vendor file states it per model
from three things together: throughput (Spec.3.1), the data plane (Spec.3.3) and the routing plane
(Spec.3.4). The first of them to run out sets the role:

| ID | Role | Throughput | Data plane | Routing plane |
|---|---|---|---|---|
| **Group.2.6** | Branch | The site's links, with inspection where it breaks out locally | Sessions of the site's users; tunnels to the hubs, and to other branches where they connect directly | A few peers: hubs or route reflectors, and the LAN side |
| **Group.2.7** | Hub | Encrypted traffic of all its branches | A tunnel per pair of links to every branch | Routes of all its branches, in every VRF; a peer per branch where the hub also distributes the routes |
| **Group.2.8** | Regional hub | Traffic of its region, plus traffic between regions | Tunnels to its region and to the other hubs | Routes of its region and those of the others, summarized where possible; peers in both directions |
| **Group.2.9** | Route reflector, where the solution uses one | Little, if it carries no user traffic | Only the tunnels its peering needs | A BGP or BGP EVPN peer per client, and every route of the overlay |

What distributes the routes differs by vendor (a controller, the hubs or route reflectors), so take
the peers to count from WAN.2 and WAN.6 of the solution file.

**Comparing throughput across vendors:**

- **Group.2.3** Record the functions switched on, the packet size or traffic mix, and whether both
  directions are added up. Large packets give the highest figure and a mix of sizes (IMIX) one
  closer to real traffic.
- **Group.2.4** Compare only figures of the same kind. Where two vendors share none, say so, and
  leave the comparison to a test.
- **Group.2.5** A licence can cap the throughput below the hardware's. Record both.

### Controllers and platforms

Not devices in the traffic path (except a WLAN controller that ends tunnels), but bought and sized
the same way:

| ID | Spec | Why it matters | In the product file |
|---|---|---|---|
| **Spec.4.1** | Scale: devices, endpoints, sessions, sites | The first limit reached sets the size | Scale; Access controllers for WLAN |
| **Spec.4.2** | Latency to the devices and to the other products | Decides whether a remote site can share it | Latency or Placement |
| **Spec.4.3** | High availability | Number of nodes, and what stops when they are lost | High availability |
| **Spec.4.4** | Platforms | Appliance, virtual or cloud: where it runs and where the data is | Platforms, Deployment models |
| **Spec.4.5** | Licence | What each tier unlocks, and what consumes it | Licensing |

## Vendor files

How the files behind this guide are laid out, for whoever writes or searches them.

### Solution file

One file per solution: `<vendor>/campus-solution.md` and `<vendor>/sd-wan-solution.md`. Where a
vendor has two of a kind, the product line goes before the name (`cisco/meraki-campus-solution.md`).
A solution file holds the [solution topics](#solution-topics) its column of the table there marks, in
this order: Scope, Business model, Components and Feature names; then LAN, WLAN, NAC, Security, WAN,
Application experience, O&M and Sizing; then Open items and References.

- **Layout.1.1 Headings.** Each point is a section under the heading given here. The
  [IDs](#point-ids) are not part of the headings, and every heading is unique in the file, so that a
  link to it never depends on a numbered duplicate.
- **Layout.1.2 Design level only.** A solution file holds what spans several modules. What belongs to
  one module is in that module's file, and the section gives the vendor's answer in a few lines
  and links to it. How a protocol works stays in the technique file, which the section links to.
- **Layout.1.3 One fact, one file.** A module that serves both solutions has one file, and both
  solution files link to it. Neither solution file repeats the other.
- **Layout.1.4 Missing sections.** A section the vendor's documents do not cover yet is left out
  until it is studied, and a parent heading with nothing under it too.
- **Layout.1.5 Extra sections.** A section the vendor needs beyond these (an integration with its
  data center fabric, for example) goes just before Open items.

### Product files

A module has one file, a product file, which stands on its own: it can be read without the solution
file. It names the solutions the product serves. A file for a product, software or hardware, writes
its own sections first and then the solution sections it holds. Software products are those sold and
run on their own (the controller, the NAC, a service such as `cisco/spaces.md`); hardware products
are the switches, the WLAN (access points and their controllers) and the WAN edge (routers, and
firewalls or gateways that do a router's work).

- **Layout.2.1 Scope**: the release covered, its availability, what the product does in the solution
  and what is left out.
- **Layout.2.2 Own sections of a software product**, those it has, in this order:
  - **Layout.2.2.1 How it attaches to the network** (services): connectors, agents hosted on
    switches or access points, or modules on the endpoint, with the platforms and releases they
    need.
  - **Layout.2.2.2 Deployment models** (NAC): node roles, sizes with their node counts and sessions.
  - **Layout.2.2.3 Platforms**: the appliances on sale, and the virtual and cloud platforms.
  - **Layout.2.2.4 Scale**: per appliance or deployment size, and the limits that decide a design.
  - **Layout.2.2.5 Latency** or **Placement**: where it goes and the latency it needs to the other
    products and the network devices.
  - **Layout.2.2.6 High availability**: clustering and recovery.
  - **Layout.2.2.7 Licensing**: the tiers and what each unlocks, what consumes them, the other
    licences, the ways to buy (including licences bundled with switches), and what comes with each
    networking licensing model versus bought on its own.
- **Layout.2.3 Own sections of a hardware product**: the layouts in [Applying the levels in a vendor
  file](#applying-the-levels-in-a-vendor-file) (switches), [Applying the groups in a vendor
  file](#applying-the-groups-in-a-vendor-file) (WLAN) and [Router and WAN edge
  files](#router-and-wan-edge-files).
- **Layout.2.4 The solution sections it holds**, under the same headings and in the solution file's
  order; each holds the product's own part of the section. Application experience and Security keep
  their parent heading, since their sections sit in several device files beside the file's own
  (`## Application experience`, then `### Application recognition`; `## Security`, then
  `### Endpoint authentication`). The sections of the other parts go one heading level up, without
  the parent (`## Policy model` in the NAC file, for example).
- **Layout.2.5 Open items** and **References**.

### Applying the levels in a vendor file

**Layout.3.1 Layout.** A vendor campus file has these sections, in this order: Series on sale,
Generations, Reading a model name, Chassis ladder, Distribution and core, Access, Industrial ladder,
then the solution sections it holds (see [Product files](#product-files)), Open items where there
are any, and References. Skip a ladder the vendor lacks and say so; industrial switches never join
the other ladders.

- **Layout.3.2 Chassis ladder**: the chassis series, with a "Feature gates" subsection under it.
- **Layout.3.3 Distribution and core**: an intro, a table (Level, Series, Capacity, Ports and the
  vendor's own columns) and a "Feature gates" subsection.
- **Layout.3.4 Access**: an intro, a matrix with the tiers (A1, A2, A3) as columns and the speeds
  (1G, 2.5G/5G, 10G) as rows, using continuation rows rather than line breaks in a cell; a series
  details table; a "Ports and PoE" subsection; and a "Feature gates" subsection.
- **Layout.3.5** The "Feature gates" heading repeats, and the site and GitHub number the repeats
  differently, so link to the parent section (for example `#access`), never to `#feature-gates-1`.

**Layout.3.6 Order.** Rows follow level, then capacity. On equal capacity, the series that adds
features over the other in the gate tables comes later. The ports and PoE table and every gate
matrix follow the same order. Rank by documented features, not by the letters in a series name.

**Layout.3.7 Capacity.** Take capacity per switch, not per ASIC; where a document gives it per ASIC
only, use the port check. Record the capacity with its source, and mark a figure whose direction the
document does not state.

**Feature gate matrices**, one per section (chassis, distribution and core, access):

- **Layout.3.8** One row per feature, never grouped, named as the vendor's per-platform source names
  it.
- **Layout.3.9** One column per series, in level order. ✓ = the source lists support, empty = it
  lists none, ✓ \* = some models or source entries only.
- **Layout.3.10** Only the features that differ between the columns; the lead says how many are
  common.
- **Layout.3.11** Where a vendor's series run different operating systems, one matrix per section
  still covers them all: each cell names the operating systems whose source lists the feature (for
  example "SE, FE") instead of ✓, so a series that runs two shows both side by side.
- **Layout.3.12** Where the per-platform source makes the matrix too long to read, keep the features
  a campus design commonly asks for and leave out seldom-used ones (certificate details, automation
  interfaces, service-provider features, OS internals) and rows that differ only because the source
  names a feature differently per platform. The lead says how many rows are kept, which kinds are
  left out, and where the full lists are.
- **Layout.3.13** Tier-gate rows in bold.
- **Layout.3.14** Hardware goes in the ports tables, not the matrix.
- **Layout.3.15** A conflict between the per-platform source and a spec document is marked († or ‡,
  defined in the file) and listed as an open conflict; never guess.
- **Layout.3.16** Licence notes with the matrix. For an A3 series, record which licence tier unlocks
  the A3 features (for example Cisco Network Advantage, Extreme Premier, Juniper Flex Premium).
- **Layout.3.17** No feature-count columns and no vendor-level column, in any table.

**Ports and PoE table:**

- **Layout.3.18** First column Level (the access code, such as A2-1G); one row per series per speed
  level, with cells taken from that row's models only.
- **Layout.3.19** ✓ = at least one model of the row has the port type; an empty cell = no model has
  it. RJ45 columns go by a port's top speed; drop empty columns.
- **Layout.3.20** A PoE cell reads budget(n): the largest PoE budget of a model whose highest class
  is that column, with its best power supplies, and n = ports at full class power (from the spec
  document where it states one, otherwise budget ÷ class, capped at the ports of that class).
- **Layout.3.21** Name the mixed-port models in a "Mixed-port models" note under the table, with the
  port split: models that pair a minority of fast downlinks (2.5G to 10G) with 1G ports, up to
  exactly half, so that a few Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links without an
  all-multigigabit switch. They keep the -1G suffix (Level.1.5).

### Applying the groups in a vendor file

A vendor WLAN file (`<vendor>/campus-wlan.md` and the like) has these sections, in this order:

- **Layout.4.1 Scope**: the software trains and libraries covered, and the models left out with the
  reason.
- **Layout.4.2 Software trains** where the vendor has more than one: which models run which.
- **Layout.4.3 Access controllers**: one table (Controller, Train, Max APs, Max users, Forwarding,
  Ports), ordered by Max APs; then the native AC (switch series that host it, linked to the campus
  switch file), the AP-hosted controller where the vendor has one (the AP models or series that host
  it, with their AP capacity) and cloud management; then, as subsections, the controller's
  **Latency** to the access points and its **High availability** (stateful pairs, N+1, failover
  times for access points and clients).
- **Layout.4.4 Access points**: one subsection per standard and form factor, BE before AX, in the
  order indoor, wall plate, outdoor; specialist APs of every standard last, in one subsection.
  Columns: Rate class (with its source), Model, Radios (band and MIMO per radio in the default
  mode), Modes (the other radio modes, such as dual-5G in place of 6 GHz; licensed modes marked),
  Uplink, PoE (lowest class for full radios and wired ports; USB, IoT slots and PoE-out not
  counted), Max W, Antennas (built-in type or external), Temp °C (long-term operating temperature),
  Bluetooth (BLE version), IoT radios (radios built in besides BLE, which work without an added
  module) and IoT expansion (IoT card slots and the USB port for an added module); outdoor tables
  add IP (ingress protection) after Antennas. Models with the same values share a row. Notes under a
  table state what a lower PoE class cuts.
- **Layout.4.5 Zero-roaming systems**, where the vendor has them: parts, rate, coverage, uplink and
  power, apart from the access points (see [Solution selection](#solution-selection)).
- **Layout.4.6 The solution sections it holds**, as in [Product files](#product-files).
- **Layout.4.7 Open items**, where the vendor's documents leave a value unstated: what is missing,
  where it shows in the tables, and how to settle it.
- **Layout.4.8 References**.

### Router and WAN edge files

`<vendor>/wan-router.md` for routers, or the name of the product line (`cisco/secure-router.md`). A
firewall or gateway that is the vendor's SD-WAN edge keeps its own file (`fortinet/fortigate.md`,
`cisco/meraki-mx.md`) and uses the same sections, beside those for its other work. Skip a
section the product does not have. The sections, in this order:

- **Layout.5.1 Scope**: the software release and the documents covered, and the models left out with
  the reason.
- **Layout.5.2 Series on sale**: one table by form factor, then announced end of sale with the
  replacement.
- **Layout.5.3 Generations** and **Reading a model name**, as in the switch files.
- **Layout.5.4 Software modes**: the operating systems and the modes a device can run in (managed by
  the SD-WAN controller, by another platform, or standalone); what each mode adds or removes, and
  whether changing it erases the configuration.
- **Layout.5.5 Hardware**: one table per form factor (Model, Processor where it decides functions,
  WAN ports, LAN ports, Slots, Power supply, Max W), with ports that can be either counted once.
  Then as subsections, where they exist:
  - **Layout.5.5.1 Interface cards**: the card, its ports, and the models and slots that take it.
  - **Layout.5.5.2 Cellular**: models or modules with LTE or 5G, the category and bands or regions,
    and SIM slots.
  - **Layout.5.5.3 Wi-Fi and PoE**: built-in radios, and PoE ports with the budget as budget(n).
  - **Layout.5.5.4 Virtual**: hypervisors and clouds, sizes (vCPU, memory) and what each size
    reaches.
- **Layout.5.6 Performance**: one table (Model, forwarding, IPsec, SD-WAN, with inspection), with
  the test conditions in the lead and the licence cap where there is one.
- **Layout.5.7 Scale**: two tables, then the [roles](#wan-edge-groups) each model fits, with the
  limit that decides. A limit the vendor does not publish is an open item, not a guess, and a limit
  shared by several functions says so.
  - **Layout.5.7.1 Data plane**: Model, SD-WAN tunnels, other IPsec tunnels, sessions, new sessions
    per second, forwarding table.
  - **Layout.5.7.2 Routing plane**: Model, BGP peers, BGP EVPN peers, routes per address family,
    VRFs, sites as a hub, clients as a route reflector.
- **Layout.5.8 Feature gates**: one matrix by the rules for [switch feature
  gates](#applying-the-levels-in-a-vendor-file): one row per feature, one column per series, only
  the features that differ. It covers at least the SD-WAN roles, routing protocols, MPLS and segment
  routing, VXLAN and EVPN, group tags, dynamic tunnels between branches, path repair, application
  recognition, firewall functions and MACsec, where the series differ in them.
- **Layout.5.9 High availability**: two devices at one site, what is synchronized, and redundant
  parts inside a chassis.
- **Layout.5.10 Licensing**: the tiers and what each unlocks, bandwidth classes, and what runs
  without a licence.
- **Layout.5.11 The solution sections it holds**, as in [Product files](#product-files): the
  device's part of the WAN sections, Security, Application experience and O&M.
- **Layout.5.12 Open items** and **References**.

## Point IDs

Every point of this guide has an ID that exists once, so that a file, a design document or a
question can name it. The first word tells what it is about:

| ID | About | Section |
|---|---|---|
| Need | Requirements | [Requirements](#requirements) |
| Design.1 | Architecture | [Architecture](#architecture) |
| Design.2 | Campus and SD-WAN solutions | [Solution selection](#solution-selection) |
| Design.3 | Switches | [Switch selection](#switch-selection) |
| Design.4 | Access points | [Access point selection](#access-point-selection) |
| Design.5 | WAN edge | [WAN edge selection](#wan-edge-selection) |
| Design.6 | Interconnection | [Interconnection](#interconnection) |
| General, LAN, WLAN, NAC, Security, WAN, Application, O&M, Sizing | Solution topics | [Solution topics](#solution-topics) |
| Spec.1, Level.1, Level.2 | Switches: specs; levels; distribution and core | [Switches](#switches), [Levels](#levels), [Distribution and core](#distribution-and-core) |
| Spec.2, Group.1 | Access points: specs; groups | [Wi-Fi](#wi-fi), [Access point groups](#access-point-groups) |
| Spec.3, Group.2 | WAN edges: specs; groups | [WAN edge](#wan-edge), [WAN edge groups](#wan-edge-groups) |
| Spec.4 | Controllers and platforms: specs | [Controllers and platforms](#controllers-and-platforms) |
| Layout.1, Layout.2 | Solution files; product files | [Solution file](#solution-file), [Product files](#product-files) |
| Layout.3 | Switch files | [Applying the levels in a vendor file](#applying-the-levels-in-a-vendor-file) |
| Layout.4 | WLAN files | [Applying the groups in a vendor file](#applying-the-groups-in-a-vendor-file) |
| Layout.5 | Router and WAN edge files | [Router and WAN edge files](#router-and-wan-edge-files) |

- An ID is never changed or used again. A new point takes the next free number of its section, even
  where it stands between older ones; a withdrawn point leaves a gap.
- IDs are not part of a heading, here or in a vendor file, so links do not depend on them.

## Composes

1. [huawei/campus-switch.md](../vendor-matrix/huawei/campus-switch.md),
   [cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md),
   [hpe/aruba-campus-switch.md](../vendor-matrix/hpe/aruba-campus-switch.md),
   [hpe/juniper-campus-switch.md](../vendor-matrix/hpe/juniper-campus-switch.md),
   [extreme-networks/campus-switch.md](../vendor-matrix/extreme-networks/campus-switch.md) and
   [fortinet/campus-switch.md](../vendor-matrix/fortinet/campus-switch.md):
   the series on sale, their per-platform feature support, positioning and spec documents.
   The [switch levels](#switch-levels) are tested against those sources.
   [cisco/meraki-campus-switch.md](../vendor-matrix/cisco/meraki-campus-switch.md) adds the Meraki
   MS switches and the Catalyst switches under cloud management.
2. Each series' own spec document (data sheet, datasheet or QuickSpecs) for switching
   capacity, which separates distribution from core.
3. [stp.md](../techniques/stp.md), [fhrp.md](../techniques/fhrp.md),
   [vxlan.md](../techniques/vxlan.md) and [spb.md](../techniques/spb.md): the mechanisms behind
   the L2/L3 boundary choice in the architecture.
4. [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md),
   [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md),
   [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md),
   [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md),
   [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md) and
   [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md): the
   access controllers and access points on sale, grouped as in [Wi-Fi](#wi-fi), with their
   uplink and PoE. [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md) adds
   the Meraki MR access points and the Campus Gateway. With Fortinet the firewall is the controller
   of switches and access points: [fortinet/fortigate.md](../vendor-matrix/fortinet/fortigate.md).
5. [capwap.md](../techniques/capwap.md): how access points and controllers talk, the
   tunnel and local forwarding modes behind WLAN control, and controller failover;
   [wlan-roaming.md](../techniques/wlan-roaming.md): the 802.11 roaming mechanisms (fast BSS
   transition, PMKSA caching, neighbor reports, BSS transition management);
   [wlan-power-save.md](../techniques/wlan-power-save.md): client power save (PS mode, U-APSD,
   WNM sleep, BSS max idle period, TWT); [indoor-location.md](../techniques/indoor-location.md):
   the location methods (RSSI, 802.11 FTM, BLE direction finding and Channel Sounding).
6. [cisco/catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md), with
   [cisco/catalyst-center.md](../vendor-matrix/cisco/catalyst-center.md),
   [cisco/ise.md](../vendor-matrix/cisco/ise.md),
   [cisco/spaces.md](../vendor-matrix/cisco/spaces.md),
   [cisco/thousandeyes.md](../vendor-matrix/cisco/thousandeyes.md),
   [cisco/secure-client.md](../vendor-matrix/cisco/secure-client.md) and
   [cisco/secure-network-analytics.md](../vendor-matrix/cisco/secure-network-analytics.md),
   [cisco/meraki-campus-solution.md](../vendor-matrix/cisco/meraki-campus-solution.md) with
   [cisco/meraki-dashboard.md](../vendor-matrix/cisco/meraki-dashboard.md) and
   [cisco/access-manager.md](../vendor-matrix/cisco/access-manager.md),
   [huawei/campus-solution.md](../vendor-matrix/huawei/campus-solution.md) with
   [huawei/nce-campus.md](../vendor-matrix/huawei/nce-campus.md),
   [huawei/campusinsight.md](../vendor-matrix/huawei/campusinsight.md) and
   [huawei/hisec-endpoint.md](../vendor-matrix/huawei/hisec-endpoint.md),
   [hpe/aruba-campus-solution.md](../vendor-matrix/hpe/aruba-campus-solution.md) with
   [hpe/aruba-central.md](../vendor-matrix/hpe/aruba-central.md),
   [hpe/aruba-clearpass.md](../vendor-matrix/hpe/aruba-clearpass.md) and
   [hpe/aruba-uxi.md](../vendor-matrix/hpe/aruba-uxi.md),
   [hpe/juniper-campus-solution.md](../vendor-matrix/hpe/juniper-campus-solution.md) with
   [hpe/juniper-mist.md](../vendor-matrix/hpe/juniper-mist.md) and
   [hpe/juniper-access-assurance.md](../vendor-matrix/hpe/juniper-access-assurance.md),
   [extreme-networks/extreme-campus-solution.md](../vendor-matrix/extreme-networks/extreme-campus-solution.md)
   with
   [extreme-networks/extreme-platform-one.md](../vendor-matrix/extreme-networks/extreme-platform-one.md),
   [extreme-networks/site-engine.md](../vendor-matrix/extreme-networks/site-engine.md) and
   [extreme-networks/extreme-nac.md](../vendor-matrix/extreme-networks/extreme-nac.md), and
   [fortinet/fortinet-campus-solution.md](../vendor-matrix/fortinet/fortinet-campus-solution.md) with
   [fortinet/fortimanager.md](../vendor-matrix/fortinet/fortimanager.md),
   [fortinet/fortimanagement-cloud.md](../vendor-matrix/fortinet/fortimanagement-cloud.md),
   [fortinet/fortinac.md](../vendor-matrix/fortinet/fortinac.md),
   [fortinet/fortiauthenticator.md](../vendor-matrix/fortinet/fortiauthenticator.md) and
   [fortinet/fortiaiops.md](../vendor-matrix/fortinet/fortiaiops.md): the vendors'
   campus solutions, with their business model, fabric roles by level and scale, and one file per
   product, laid out as in [Solution file](#solution-file). The
   [nac.md](../techniques/nac.md) technique holds the authentication mechanisms (802.1X, EAP,
   RADIUS, RadSec), [macsec.md](../techniques/macsec.md) the 802.1AE and MKA standards,
   [wlan-security.md](../techniques/wlan-security.md) the WPA3 modes and
   [first-hop-security.md](../techniques/first-hop-security.md) the SAVI, RA-Guard and
   DHCPv6-Shield standards.
7. [overlay-architecture.md](../techniques/overlay-architecture.md),
   [sla-policies.md](../techniques/sla-policies.md),
   [dia-local-breakout.md](../techniques/dia-local-breakout.md),
   [ipsec.md](../techniques/ipsec.md), [nhrp.md](../techniques/nhrp.md) and
   [sase.md](../techniques/sase.md): the SD-WAN overlay, path selection by measured quality, local
   internet breakout, tunnel encryption, dynamic tunnels between branches, and security from the
   cloud.
8. [fortinet/fortinet-sd-wan-solution.md](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md), with
   [fortinet/fortigate.md](../vendor-matrix/fortinet/fortigate.md) as its WAN edge;
   [cisco/catalyst-sd-wan-solution.md](../vendor-matrix/cisco/catalyst-sd-wan-solution.md), with
   [cisco/catalyst-sd-wan-manager.md](../vendor-matrix/cisco/catalyst-sd-wan-manager.md) as its
   controllers and [cisco/secure-router.md](../vendor-matrix/cisco/secure-router.md) as its WAN edge;
   and [cisco/meraki-sd-wan-solution.md](../vendor-matrix/cisco/meraki-sd-wan-solution.md), with
   [cisco/meraki-dashboard.md](../vendor-matrix/cisco/meraki-dashboard.md) and
   [cisco/meraki-mx.md](../vendor-matrix/cisco/meraki-mx.md): the vendors' SD-WAN solutions, laid out
   as in [Solution file](#solution-file) and [Router and WAN edge files](#router-and-wan-edge-files).
   [cisco/secure-firewall.md](../vendor-matrix/cisco/secure-firewall.md#sd-wan) adds the simple SD-WAN
   of the Cisco firewalls, for sites that need the firewall anyway.

## References

[1] IEEE Standard for Ethernet, IEEE Std 802.3-2022, Clause 33 "Power over Ethernet over 2 pairs" (Type 1 and Type 2: 15.4 W and 30 W at the PSE, from 802.3af-2003 and 802.3at-2009) and Clause 145 "Power over Ethernet" (Type 3 and Type 4: Class 6 at 60 W and Class 8 at 90 W at the PSE, from 802.3bt-2018). [Online]. Available: https://standards.ieee.org/ieee/802.3/10422/

[2] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-04). Verification: Table 5 "Chassis features", maximum chassis bandwidth "6.4 Tbps (full duplex)" for 2RU and "3.2 Tbps (full duplex)" for 1RU.

[3] "Huawei CloudEngine S6730-S-V2 Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bba550180e9e4a07a8e46a7e222eb730/M3T1A590N1245129584197791830/Huawei%20CloudEngine%20S6730-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model and the note on the values before and after the slash.

[4] "Huawei CloudEngine S6730-H-V2 Series 25GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8036f31e691e4211950452c4f13298f5/M3T1A590N1245130265539485950/Huawei%20CloudEngine%20S6730-H-V2%20Series%2025GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6730-H48Y6C-V2 "3.6Tbps/4.8Tbps".

[5] IEEE Standard for Information Technology--Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks--Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications Amendment 8: Enhancements for Extremely High Throughput (EHT), IEEE Std 802.11be-2024. 320 MHz channels are defined for the 6 GHz band only. [Online]. Available: https://standards.ieee.org/ieee/802.11be/7516/

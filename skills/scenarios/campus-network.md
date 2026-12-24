# Campus Network Design

**Scope: an overall design guide for a campus network built from Huawei, Cisco, HPE Aruba,
HPE Juniper or Extreme products, alone or mixed.** It covers so far:

1. [Campus solutions](#campus-solutions): the layout of a vendor's solution file, which
   compares across vendors, and how its product files, software and hardware, follow it.
2. [Network design](#network-design): choosing the campus solution, then the switch level
   for each place in the architecture, then the access points.
3. [Architecture](#architecture): the tiers, the L2/L3 boundary and redundancy.
4. [Switch levels](#switch-levels): one level scale for the fixed campus switch series of
   all vendors, so that a design can compare series by what they do.
5. [Wi-Fi](#wi-fi): the groups that order each vendor's access points, and how an access
   point sets the switch port it needs.

Other parts are to follow. Industrial switches are out of scope. Product facts stay in each
vendor's campus files, which apply the levels and groups to their own products; this file
holds the design rules.

## Composes

1. [huawei/campus-switch.md](../vendor-matrix/huawei/campus-switch.md),
   [cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md),
   [hpe/aruba-campus-switch.md](../vendor-matrix/hpe/aruba-campus-switch.md),
   [hpe/juniper-campus-switch.md](../vendor-matrix/hpe/juniper-campus-switch.md) and
   [extreme-networks/campus-switch.md](../vendor-matrix/extreme-networks/campus-switch.md):
   the series on sale, their per-platform feature support, positioning and spec documents.
   The levels below are tested against those sources.
   [cisco/meraki-campus-switch.md](../vendor-matrix/cisco/meraki-campus-switch.md) adds the Meraki
   MS switches and the Catalyst switches under cloud management.
2. Each series' own spec document (data sheet, datasheet or QuickSpecs) for switching
   capacity, which separates distribution from core.
3. [stp.md](../techniques/stp.md), [fhrp.md](../techniques/fhrp.md),
   [vxlan.md](../techniques/vxlan.md) and [spb.md](../techniques/spb.md): the mechanisms behind the L2/L3 boundary choice in
   the architecture.
4. [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md),
   [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md),
   [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md),
   [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md) and
   [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md): the
   access controllers and access points on sale, grouped as in [Wi-Fi](#wi-fi), with their
   uplink and PoE. [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md) adds
   the Meraki MR access points and the Campus Gateway.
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
   [hpe/juniper-access-assurance.md](../vendor-matrix/hpe/juniper-access-assurance.md), and
   [extreme-networks/extreme-campus-solution.md](../vendor-matrix/extreme-networks/extreme-campus-solution.md)
   with
   [extreme-networks/extreme-platform-one.md](../vendor-matrix/extreme-networks/extreme-platform-one.md),
   [extreme-networks/site-engine.md](../vendor-matrix/extreme-networks/site-engine.md) and
   [extreme-networks/extreme-nac.md](../vendor-matrix/extreme-networks/extreme-nac.md): the vendors'
   campus solutions, with their business model, fabric roles by level and scale, and one file per
   product, laid out as in [Campus solutions](#campus-solutions). The
   [nac.md](../techniques/nac.md) technique holds the authentication mechanisms (802.1X, EAP,
   RADIUS, RadSec), [macsec.md](../techniques/macsec.md) the 802.1AE and MKA standards,
   [wlan-security.md](../techniques/wlan-security.md) the WPA3 modes and
   [first-hop-security.md](../techniques/first-hop-security.md) the SAVI, RA-Guard and
   DHCPv6-Shield standards.

## Campus solutions

A vendor's campus solution is a set of products that the vendor sells, versions and licenses
apart: the controller that builds the fabric, the NAC server, and services such as location and
IoT, experience monitoring and the endpoint agent. Vendors split these products differently
(one controller or separate management and analytics products, an on-premises or a cloud
controller), so the files are compared through the solution, not product by product. Each
campus solution has one solution file, laid out the same for every vendor, and one file per product
that is sold and run on its own; where the vendor builds a product into another (the NAC into
the fabric controller, for example), that product's file covers both.

### Solution file

`<vendor>/campus-solution.md`, with the product line before the name where a vendor has two
solutions (`cisco/meraki-campus-solution.md`), has the sections below, in this order, under these headings. A
section holds what spans several products itself; what belongs to one product is in that
product's file, and the section gives the vendor's answer in a few lines and links to it. How a
protocol works stays in the technique file, which the section links to. *Fabric* marks a section
that only a fabric (an overlay) has; *both* marks one that a fabric and a traditional campus
share; the rest apply to every campus. A section the vendor's documents do not cover yet is
left out until it is studied, and a parent heading with nothing under it too; a section the
vendor needs beyond these (an integration with its data center fabric, for example) goes just
before Open items. A section's ID is its part's name and its place in the part (WLAN.2, for
example); the IDs are not part of the headings, and every heading is unique in the
file, so that a link to it never depends on a numbered duplicate.

- **Scope**: the release or documentation date covered, its availability (general or
  controlled), the date checked, what is left out, and links to the vendor hub and this guide.
- **Business model**: first, since it decides the tier of every switch and access point.
  Each licensing model the vendor sells, the tier that unlocks the fabric on switches, access
  points and controllers, and a table of the services the subscription includes (NAC,
  location and IoT, experience monitoring, endpoint agent) per model, each linked to its
  product file's licensing.
- **Components**: one row per product (role in the solution, current release or models,
  file), including the switches and the wireless.
- **Feature names**: one table (Area, Name, What it is, Where) of the vendor's own feature names,
  with older and marketing names beside the current one and withdrawn features at the end, each
  linked to the section that covers it. A new feature gets its row when it is written.
- **LAN**: wired, within a campus.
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
- **WLAN**: kept apart from the LAN, since one vendor's access points can run on another's
  switches.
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
- **NAC**: kept apart from the LAN and WLAN, since one vendor's NAC can serve another's
  switches.
  - **NAC.1 Deployment**: node roles, deployment sizes with their node counts and concurrent
    sessions, platforms, scale and placement, in the NAC file.
  - **NAC.2 How policy reaches the network devices**: the protocols that carry groups and
    policy to switches, controllers and firewalls.
  - **NAC.3 Policy model**: how policy is written (the matrix, the default rule, the unknown
    group, the rule syntax) and how it is rolled out.
- **Security**: protecting endpoints, links and the network devices themselves. NAC
  describes the NAC server as a platform; Security covers the work that the NAC, the
  switches, the WLAN and the endpoint agent do together, plus the protections each device
  provides on its own. Like Application experience, each device holds its own part of every
  section in its own file, and the solution file holds what spans devices. The first four
  sections run mostly between products; the last five are mostly device features, with a few
  lines and links in the solution file.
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
- **WAN**: between campuses, to be scoped.
  - **WAN.1 Transits** (fabric): the ways to join fabric sites, and what each carries (virtual
    networks, groups); here until a WAN file exists.
- **Application experience**: end to end across LAN, WLAN and WAN; recognizing applications
  and giving each the treatment it needs. Each device holds its own part of every section in
  its own file; the solution file holds what spans devices.
  - **Application.1 Application recognition**: where along the path traffic is recognized as an
    application, and how recognition stays the same across devices (shared protocol packs or
    a central recognition service); the engine, protocol pack, releases, licence and limits
    of each device are in its file.
  - **Application.2 Classification and marking**: the end-to-end class model, where the trust boundary
    sits and which device marks; how the marking crosses segment boundaries (DSCP to Wi-Fi
    user priority, DSCP to the VXLAN outer header, DSCP across WAN tunnels) is in the file of
    the device that maps it.
  - **Application.3 Queuing and scheduling**: the queue structure, priority queue, buffers, congestion
    avoidance, policing and shaping, in each device's file; a few lines and links here.
  - **Application.4 Application policy**: how one intent (applications, their business relevance,
    the classes) becomes the policy on each device, and what each device runs. Ends with
    *priority users*: how named users (VIPs) are recognized, what they get in the air and on the
    LAN, whether anything is reserved for them, and the limits.
  - **Application.5 Application-aware path selection** (WAN): choosing the WAN path per application
    and measured service level; to be scoped with the WAN.
- **O&M**
  - **O&M.1 Management platform**: the product or products that manage the campus
    (on-premises, virtual or cloud), with their platforms, scale, latency and high
    availability in their own files.
  - **O&M.2 Zero-touch onboarding**: how a new switch or access point finds the controller
    (DHCP, DNS, cloud redirect) and is claimed and configured.
  - **O&M.3 Monitoring and troubleshooting**, in this order:
    - *Features*: device, client, application, network service and fabric health, packet and
      RF capture, sensor tests, issues and analytics, management across several controllers;
      each with the data it uses, the devices and minimum releases, and its limits; how the
      experience of priority users is watched, and what raises an alarm.
    - *Data collection*: each method (protocol), where it is set and what it feeds.
    - *Device support*: the support levels only, since the supported device list changes
      with each release.
  - **O&M.4 AI assistant**: the assistant that answers questions, explains alerts or recommends
    changes; other analytics stay in O&M.3. In this order:
    - *Functions*: what it does when asked and what it does unasked, and whether it only
      recommends or also changes the network, with who approves the change.
    - *Data*: where it runs, what leaves the site, what is kept, and whether customer data
      trains the models.
    - *Conditions*: cloud or on-premises, subscription and the share of devices that needs it,
      user roles, releases, and connecting the customer's own assistant.
- **Sizing**
  - **Sizing.1 Site models** (fabric): the vendor's reference sites by endpoints, access points,
    fabric nodes, control-plane and border nodes, and controller size.
  - **Sizing.2 Fabric scale** (fabric): each fabric role per series, the fabric wireless
    controllers, and the latency inside a site.
  - **Sizing.3 Design limits** (both): the hard limits that change a design, each with its source.
- **Open items** and **References**.

### Product files

A file for a product, software or hardware, writes its own sections first and then the
solution sections it holds. Software products are those sold and run on their own (the
controller, the NAC, a service such as `cisco/spaces.md`); hardware products are the switches
and the WLAN (access points and their controllers).

- **Scope**: the release covered, its availability, what the product does in the solution
  and what is left out.
- **The product's own sections**:
  - Software, those it has, in this order:
    - **How it attaches to the network** (services): connectors, agents hosted on switches or
      access points, or modules on the endpoint, with the platforms and releases they need.
    - **Deployment models** (NAC): node roles, sizes with their node counts and sessions.
    - **Platforms**: the appliances on sale, and the virtual and cloud platforms.
    - **Scale**: per appliance or deployment size, and the limits that decide a design.
    - **Latency** or **Placement**: where it goes and the latency it needs to the other
      products and the network devices.
    - **High availability**: clustering and recovery.
    - **Licensing**: the tiers and what each unlocks, what consumes them, the other licences,
      the ways to buy (including licences bundled with switches), and what comes with each
      networking licensing model versus bought on its own.
  - Hardware: the layouts in
    [Applying the levels in a vendor file](#applying-the-levels-in-a-vendor-file) (switches)
    and [Applying the groups in a vendor file](#applying-the-groups-in-a-vendor-file) (WLAN).
- **The solution sections it holds**, under the same headings and in the solution file's
  order; each holds the product's own part of the section. Application experience and
  Security keep their parent heading, since their sections sit in several device files
  beside the file's own (`## Application experience`, then `### Application recognition`;
  `## Security`, then `### Endpoint authentication`). The sections of the
  other parts go one heading level up, without the parent (`## Policy model` in the NAC
  file, for example).
- **Open items** and **References**.

## Network design

A design runs in three steps: first the campus solution, then the switches, then the access
points.

### Solution selection

Choose the campus solution first. It decides the vendors, whether the access layer is a
fabric edge, which roles distribution and core must carry, and the licence tier of every
switch and access point. A solution is three choices, which the vendors sell, version and
license apart, so each is made on its own:

- **Campus fabric or none.** A fabric is the vendor's controller and its overlay: segmentation
  by virtual network and group that follows the user across the campus, Layer 2 segments
  stretched without spanning tree, and automated provisioning. It costs a controller sized for
  the network, the vendor's upper licence tier on every fabric switch and access point, A3 access
  switches and the border and control-plane roles on distribution or core; see the vendor's
  solution file, which starts with its business model. Without a fabric the access layer is A1 or A2 and the licences stay at the base
  tier.
- **Network access control (NAC).** The RADIUS server that authenticates users and devices and
  assigns their VLAN or group ([nac.md](../techniques/nac.md)). A campus needs one with or
  without a fabric; a fabric's group-based policy takes its groups from the NAC, at the NAC's
  upper licence tier. The vendor's NAC file gives its deployment sizes and licences.
- **WLAN control**, below.

The services the solution adds (location and IoT on the access points, experience monitoring,
the endpoint agent) come with some licensing models and not others; the vendor's solution file
lists which, and each service has its own file.

Size the fabric before choosing switches:

- **Controller size.** Size the controller by managed devices, concurrent endpoints and fabric
  sites together, against the sizes in the vendor's controller file.
- **Fabric sites.** Build fewer, larger fabric sites: each site needs its own border and
  control-plane nodes. Split a location into several sites only where survivability, a
  per-site limit or WAN latency calls for it. The vendor files give the site models and the
  per-site limits.
- **Latency.** A remote site shares the central controller, NAC and wireless controller only
  within the round-trip limits in the vendor's controller and solution files. Where the WAN's round trip exceeds
  the limit between a wireless controller and its access points, the site needs its own
  wireless controller.

Rules that hold already:

- Each vendor's fabric edge role works with that vendor's fabric only. In a mixed-vendor
  campus, keep each fabric within one vendor and join the vendors with routed links, using
  the smallest common feature set.
- **WLAN control**: a controller appliance, a switch acting as the controller (native AC), an
  AP acting as the controller for a small site, or cloud management. A native AC removes an
  appliance but ties AP capacity and feature limits to the switch that hosts it; an
  AP-hosted controller removes both appliance and licences but manages a few dozen APs at
  most, with fewer features. The vendor files give the AP capacity of each option and the
  switch series and AP models that can host the role.
- **Zero-roaming coverage**: where clients move constantly between many small rooms, such as
  hospital wards or warehouses with automated guided vehicles, a zero-roaming system feeds
  all rooms from one radio set on one channel through antenna units, so a client never
  hands over between APs. It is a solution of its own, not an AP choice: it fixes the
  vendor, needs the vendor's antenna units and cabling, and the vendor files list it apart
  from the access points.

### Switch selection

Choose the level for each place in the [architecture](#architecture), within the
[solution](#solution-selection), then compare the series at that level in the vendor files.

**Access tier**, by where the L2/L3 boundary sits and whether the solution has a fabric:

- A1: Layer 2 access, with the L2/L3 boundary at distribution. The access switch routes
  nothing, so OSPF is not needed.
- A2: routed access without a fabric. The access switch is the hosts' default gateway and
  runs OSPF to distribution.
- A3: routed access as the edge of the vendor's campus fabric, for segmentation and Layer 2
  services stretched over the overlay. The switch is only one part: a fabric also needs the
  vendor's controller and, usually, a higher licence tier, so an A3 switch on a base licence
  works as A2. Check the licence row in the vendor file's gate tables.
- A tier says what a switch can do, not how it is deployed: many large campuses run A3
  switches without a fabric, which keeps the option open.

**Access speed**, by the endpoints of each wiring closet:

- -1G for wired desktops, phones and older access points.
- -5G or -10G where most ports serve Wi-Fi 6E or Wi-Fi 7 access points or other
  multigigabit endpoints.
- Where only a few ports need multigigabit, consider the mixed-port models named in each
  vendor file before a -5G or -10G model of the same tier.
- PoE: check the ports and PoE table of the vendor file. A cell reads budget(n), and an n
  below the port count means the switch cannot power every port at full class.

**Distribution and core:**

- Three-tier: a D switch for each distribution block, and a C switch for the core when the
  blocks' uplinks need more capacity than D offers.
- Collapsed core: a D or C switch, chosen by the total uplink capacity of the access
  switches it aggregates.
- Chassis: an alternative to a fixed D or C switch at distribution or core, where the
  design needs redundant supervisors or fabric modules in one box, or more ports than a
  fixed switch has. Compare chassis in the vendor files' chassis ladders.
- An A3 access layer needs its fabric's border and control-plane roles on distribution or
  core. These roles are not part of the level; check them in the vendor file's
  distribution and core gate tables.

### Access point selection

Choose the AP for each area within the [solution](#solution-selection), then check that the
access switch of that area can feed it:

- **Group**: the Wi-Fi standard the clients and the budget call for, then the form factor of
  the area (indoor, wall plate, outdoor, specialist). Within a group the vendor file orders
  the APs by rate class; see [Wi-Fi](#wi-fi).
- **Uplink**: the AP's fastest copper port sets the access speed of its switch port: a GE AP
  fits -1G, a 2.5GE or 5GE AP fits -5G, a 10GE AP fits -10G. An AP with an optical uplink
  needs a fibre port and power from another source.
- **PoE**: the AP's PoE class for full function must not exceed what the switch port
  delivers: 15.4 W for 802.3af, 30 W for 802.3at, 60 W for 802.3bt Class 6 and 90 W for
  Class 8, at the switch port [4]. On a lower class most APs still run, with fewer streams,
  narrower channels or a slower port; the vendor file states the cut per model. Count the
  APs against the switch's PoE budget in its ports and PoE table.

## Architecture

- **Three-tier** (core → distribution/aggregation → access) is the traditional model:
  access switches provide port density and PoE to endpoints, distribution aggregates
  access uplinks and is the L2/L3 boundary (SVIs, HSRP/VRRP), core provides high-speed,
  low-latency transit between distribution blocks and to the WAN/DC edge.
- **Collapsed core** (distribution and core merged into one tier) fits smaller or
  single-building campuses — fewer devices to manage, one less hop, but less headroom
  to scale out by adding distribution blocks later. Use three-tier when there are
  multiple buildings/large floors that each want their own distribution block and
  fault domain; collapse when there's one building or the whole campus is one
  administrative/fault domain anyway.
- L2/L3 boundary placement is the key design decision: pushing L3 down to access
  (routed access) shrinks STP's blast radius and gives faster convergence via ECMP
  routing instead of spanning-tree recalculation, at the cost of losing L2 adjacency
  for things that need it (some legacy apps, certain VoIP or clustering setups).
  Modern campus designs (e.g. Cisco SD-Access, fabric-based campus) increasingly
  default to routed access with a VXLAN or similar overlay for the L2 services that
  still need to stretch.
- Redundancy at each tier: dual-homed access-to-distribution uplinks (or a fabric
  equivalent), distribution/core resiliency via HSRP/VRRP or a stacking/chassis
  redundancy model, sized for N+1 at minimum in anything customer- or life-safety-facing.
- The [switch levels](#switch-levels) map onto these tiers: the A levels are access
  switches, D and C the distribution and core switches. See
  [Switch selection](#switch-selection).

## Switch levels

The switch levels place the fixed campus switch series of different vendors on one scale
(A = access, D = distribution, C = core). Chassis switches are part of the campus design
but not of these levels; each vendor file keeps its own chassis ladder, and
[Switch selection](#switch-selection) says where a chassis fits.

### Levels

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

- A1: small business and small sites. Web or cloud management, often on a separate, simpler
  operating system, such as the Catalyst 1200 and 1300 on Cisco Business Dashboard
  ([cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md)); also plain Layer 2 access in a
  larger cloud-managed campus, such as the Meraki MS130 and MS150.
- A2: branch and mid-market. Full Layer 3 routing, no campus fabric.
- A3: large enterprise; fabric (SDN) capable. The licence that unlocks each A3 feature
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

- The tier comes from the series' feature support, as recorded in the vendor file's gate
  tables and per-platform source. The fabric edge role is: Cisco SD-Access edge, or
  leaf of the Meraki cloud fabric; Huawei
  VXLAN; HPE Aruba the NetConductor Edge persona or BGP EVPN; Extreme VXLAN with MBGP (Switch
  Engine), VXLAN with EVPN (ExtremeXOS, X465) or a Fabric Engine (VOSS) fabric node; HPE
  Juniper EVPN-VXLAN. An access switch
  attaches users to the fabric as an edge; border, control-plane and route-reflector roles
  belong to distribution and core, so they are not tier gates and go in the gate tables. An
  extended edge with static VXLAN tunnels only, without the fabric control plane (HPE Aruba
  6200 Extended Edge), does not reach A3.
- The speed suffix splits a series by model, because buyers treat 1G, 2.5G/5G and 10G
  access as different products. Count a port at the highest speed it supports; uplink and
  stacking ports do not count. A model with exactly half its downlinks fast stays on the
  lower speed. A series whose models fall on different speeds gets one row per speed in the
  vendor file (for example, "Catalyst 9300, 1G models" and "Catalyst 9300, 2.5G/5G
  models").
- A port that reaches a speed only with a licence (Huawei's RTU for 5G and 10G on
  multi-GE ports) counts at that speed; note the licence.
- BGP is not a gate: record it in the vendor file's gate tables.
- D and C differ only in capacity. Feature differences between distribution and core
  series do not line up with capacity, so they go in each vendor file's gate tables, not in
  the level.
- Take a feature from the vendor's per-platform support source, as in the vendor files. A
  feature counts only when current shipping software supports it.

### Distribution and core

**Entry.** A series enters D or C when the vendor positions it for aggregation or core
and not for access. A series positioned for access, alone or together with aggregation,
stays at an access level whatever its capacity or multi-chassis features.

**Downlink speed.** A model with more than 50% of its downlink ports at 25G or faster belongs to
distribution, whatever the vendor's positioning. No campus endpoint needs more than 10G;
25G downlinks connect switches and servers. Such models form their own row, as for the
access levels.

**Capacity.** D and C are split by the switching capacity of the series' largest model,
counted in both directions:

- Most vendors state capacity for both directions. Where a vendor states one direction,
  double it: Cisco gives the C9550 capacity "(full duplex)" per direction, 3.2 Tbps for a
  1RU model with 32 × 100G ports [1].
- Huawei datasheets give two values, "the device's switching capability" before the slash
  and "the system's switching capability" after it [2]. Use the device value.
- Where a document does not say which direction it states, compare the figure with the sum
  of the model's port speeds: equal means one direction, twice means both.
- The 3 Tbps cut-off sits in the gap between the largest distribution capacity in the
  vendor files, 2.16 Tbps (Huawei S6730-S-V2) [2], and the smallest core capacity, 3.6 Tbps
  (Huawei S6730-H-V2) [3]. Revisit it when a new series lands near it.

### Applying the levels in a vendor file

**Layout.** A vendor campus file has these sections, in this order: Series on sale,
Generations, Reading a model name, Chassis ladder, Distribution and core, Access, Industrial
ladder, then the solution sections it holds (see [Product files](#product-files)), Open items
where there are any, and References. Skip a ladder the vendor lacks and say so; industrial switches never
join the other ladders.

- **Chassis ladder**: the chassis series, with a "Feature gates" subsection under it.
- **Distribution and core**: an intro, a table (Level, Series, Capacity, Ports and the
  vendor's own columns) and a "Feature gates" subsection.
- **Access**: an intro, a matrix with the tiers (A1, A2, A3) as columns and the speeds (1G,
  2.5G/5G, 10G) as rows, using continuation rows rather than line breaks in a cell; a series
  details table; a "Ports and PoE" subsection; and a "Feature gates" subsection.
- The "Feature gates" heading repeats, and the site and GitHub number the repeats
  differently, so link to the parent section (for example `#access`), never to
  `#feature-gates-1`.

**Order.** Rows follow level, then capacity. On equal capacity, the series that adds features
over the other in the gate tables comes later. The ports and PoE table and every gate
matrix follow the same order. Rank by documented features, not by the letters in a series
name.

**Capacity.** Take capacity per switch, not per ASIC; where a document gives it per ASIC
only, use the port check. Record the capacity with its source, and mark a figure whose
direction the document does not state.

**Feature gate matrices**, one per section (chassis, distribution and core, access):

- One row per feature, never grouped, named as the vendor's per-platform source names it.
- One column per series, in level order. ✓ = the source lists support, empty = it lists
  none, ✓ \* = some models or source entries only.
- Only the features that differ between the columns; the lead says how many are common.
- Where a vendor's series run different operating systems, one matrix per section still
  covers them all: each cell names the operating systems whose source lists the feature (for
  example "SE, FE") instead of ✓, so a series that runs two shows both side by side.
- Where the per-platform source makes the matrix too long to read, keep the features a
  campus design commonly asks for and leave out seldom-used ones (certificate details,
  automation interfaces, service-provider features, OS internals) and rows that differ only
  because the source names a feature differently per platform. The lead says how many rows
  are kept, which kinds are left out, and where the full lists are.
- Tier-gate rows in bold.
- Hardware goes in the ports tables, not the matrix.
- A conflict between the per-platform source and a spec document is marked († or ‡,
  defined in the file) and listed as an open conflict; never guess.
- Licence notes with the matrix. For an A3 series, record which licence tier unlocks the A3
  features (for example Cisco Network Advantage, Extreme Premier, Juniper Flex Premium).
- No feature-count columns and no vendor-level column, in any table.

**Ports and PoE table:**

- First column Level (the access code, such as A2-1G); one row per series per speed level,
  with cells taken from that row's models only.
- ✓ = at least one model of the row has the port type; an empty cell = no model has it.
  RJ45 columns go by a port's top speed; drop empty columns.
- A PoE cell reads budget(n): the largest PoE budget of a model whose highest class is that
  column, with its best power supplies, and n = ports at full class power (from the spec
  document where it states one, otherwise budget ÷ class, capped at the ports of that
  class).
- Name the mixed-port models in a "Mixed-port models" note under the table, with the port
  split: models that pair a minority of fast downlinks (2.5G to 10G) with 1G ports, up to
  exactly half, so that a few Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links
  without an all-multigigabit switch. They keep the -1G suffix by the rule above.

## Wi-Fi

### Access point groups

Access points are not given levels. Within one standard, APs differ mostly in radios and
rate, which a single rate class already orders; a level scale would only cut that order
into bands. Each vendor file groups its APs instead:

1. **Standard**: BE for Wi-Fi 7 (802.11be), AX for Wi-Fi 6 and 6E (802.11ax).
2. **Form factor**: indoor (ceiling or wall mount), wall plate (fits a wall box and often
   adds wired ports for the room), outdoor, and specialist (for example rail transport).
3. **Rate class**, highest first: the standard's prefix and the maximum rate the vendor
   publishes, in Mbps, exactly as published (BE18670 for 18.67 Gbps). Marketing classes
   such as AX3000 are rounded, and not every vendor rounds the same way, so the exact
   figure is the one that compares across vendors.

- Where a licence unlocks more streams (Huawei's RTU), the rate without it ranks the AP and
  the rate with it is shown beside it.
- A BE AP without a 6 GHz radio cannot use 320 MHz channels, which 802.11be allows only in
  6 GHz [5]. A 6 GHz radio does not guarantee them either: some are limited to 160 or 80 MHz.
  Likewise not every Wi-Fi 6 radio reaches 160 MHz, the widest 802.11ax channel. The vendor
  file's Radios column shows the bands and, where the vendor publishes per-radio rates or
  widths, the widest channel of each 6 GHz radio and of each Wi-Fi 6 5 GHz radio.
- A model is listed when the vendor has a current product page for it, the public sign that
  it is on sale. Variants with the radios of a listed model sold through other channels are
  named in the scope note, not listed.

### Applying the groups in a vendor file

A vendor WLAN file (`<vendor>/campus-wlan.md` and the like) has these sections, in this order:

- **Scope**: the software trains and libraries covered, and the models left out with the
  reason.
- **Software trains** where the vendor has more than one: which models run which.
- **Access controllers**: one table (Controller, Train, Max APs, Max users, Forwarding,
  Ports), ordered by Max APs; then the native AC (switch series that host it, linked to the
  campus switch file), the AP-hosted controller where the vendor has one (the AP models or
  series that host it, with their AP capacity) and cloud management; then, as subsections,
  the controller's **Latency** to the access points and its **High availability** (stateful
  pairs, N+1, failover times for access points and clients).
- **Access points**: one subsection per standard and form factor, BE before AX, in the order
  indoor, wall plate, outdoor; specialist APs of every standard last, in one subsection.
  Columns: Rate class (with its source), Model,
  Radios (band and MIMO per radio in the default mode), Modes (the other radio modes, such
  as dual-5G in place of 6 GHz; licensed modes marked), Uplink, PoE (lowest class for full
  radios and wired ports; USB, IoT slots and PoE-out not counted), Max W, Antennas
  (built-in type or external), Temp °C (long-term operating temperature), Bluetooth (BLE
  version), IoT radios (radios built in besides BLE, which work without an added module) and
  IoT expansion (IoT card slots and the USB port for an added module); outdoor tables add
  IP (ingress protection) after Antennas. Models with the same values share a row. Notes under a table
  state what a lower PoE class cuts.
- **Zero-roaming systems**, where the vendor has them: parts, rate, coverage, uplink and
  power, apart from the access points (see [Solution selection](#solution-selection)).
- **The solution sections it holds**, as in [Product files](#product-files).
- **Open items**, where the vendor's documents leave a value unstated: what is missing,
  where it shows in the tables, and how to settle it.
- **References**.

## References

[1] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-04). Verification: Table 5 "Chassis features", maximum chassis bandwidth "6.4 Tbps (full duplex)" for 2RU and "3.2 Tbps (full duplex)" for 1RU.

[2] "Huawei CloudEngine S6730-S-V2 Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bba550180e9e4a07a8e46a7e222eb730/M3T1A590N1245129584197791830/Huawei%20CloudEngine%20S6730-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model and the note on the values before and after the slash.

[3] "Huawei CloudEngine S6730-H-V2 Series 25GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8036f31e691e4211950452c4f13298f5/M3T1A590N1245130265539485950/Huawei%20CloudEngine%20S6730-H-V2%20Series%2025GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6730-H48Y6C-V2 "3.6Tbps/4.8Tbps".

[4] IEEE Standard for Ethernet, IEEE Std 802.3-2022, Clause 33 "Power over Ethernet over 2 pairs" (Type 1 and Type 2: 15.4 W and 30 W at the PSE, from 802.3af-2003 and 802.3at-2009) and Clause 145 "Power over Ethernet" (Type 3 and Type 4: Class 6 at 60 W and Class 8 at 90 W at the PSE, from 802.3bt-2018). [Online]. Available: https://standards.ieee.org/ieee/802.3/10422/

[5] IEEE Standard for Information Technology--Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks--Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications Amendment 8: Enhancements for Extremely High Throughput (EHT), IEEE Std 802.11be-2024. 320 MHz channels are defined for the 6 GHz band only. [Online]. Available: https://standards.ieee.org/ieee/802.11be/7516/

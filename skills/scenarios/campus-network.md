# Campus Network Design

**Scope: an overall design guide for a campus network built from Huawei, Cisco, HPE Aruba,
HPE Juniper or Extreme products, alone or mixed.** It covers so far:

1. [Network design](#network-design): choosing the campus solution, then the switch level
   for each place in the architecture, then the access points.
2. [Architecture](#architecture): the tiers, the L2/L3 boundary and redundancy.
3. [Switch levels](#switch-levels): one level scale for the fixed campus switch series of
   all vendors, so that a design can compare series by what they do.
4. [Wi-Fi](#wi-fi): the groups that order each vendor's access points, and how an access
   point sets the switch port it needs.
5. [Campus solutions](#campus-solutions): what a vendor's solution file and its product
   files record, so that solutions compare across vendors.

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
2. Each series' own spec document (data sheet, datasheet or QuickSpecs) for switching
   capacity, which separates distribution from core.
3. [stp.md](../techniques/stp.md), [fhrp.md](../techniques/fhrp.md) and
   [vxlan.md](../techniques/vxlan.md): the mechanisms behind the L2/L3 boundary choice in
   the architecture.
4. [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md),
   [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md),
   [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md),
   [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md) and
   [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md): the
   access controllers and access points on sale, grouped as in [Wi-Fi](#wi-fi), with their
   uplink and PoE.
5. [wireless.md](../techniques/wireless.md): controller architecture, AP density and RF
   planning behind the Wi-Fi choices.
6. [cisco/campus-solution.md](../vendor-matrix/cisco/campus-solution.md), with
   [cisco/catalyst-center.md](../vendor-matrix/cisco/catalyst-center.md),
   [cisco/ise.md](../vendor-matrix/cisco/ise.md),
   [cisco/spaces.md](../vendor-matrix/cisco/spaces.md),
   [cisco/thousandeyes.md](../vendor-matrix/cisco/thousandeyes.md) and
   [cisco/secure-client.md](../vendor-matrix/cisco/secure-client.md): the vendors' campus
   solutions, with their business model, fabric roles by level and scale, and one file per
   product, laid out as in [Campus solutions](#campus-solutions). The
   [nac.md](../techniques/nac.md) technique holds the mechanisms.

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
  ([cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md)).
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
  tables and per-platform source. The fabric edge role is: Cisco SD-Access edge; Huawei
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
ladder, References. Skip a ladder the vendor lacks and say so; industrial switches never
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
  series that host it, with their AP capacity) and cloud management.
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
- **Open items**, where the vendor's documents leave a value unstated: what is missing,
  where it shows in the tables, and how to settle it.
- **References**.

## Campus solutions

A vendor's campus solution is a set of products that the vendor sells, versions and licenses
apart: the controller that builds the fabric, the NAC server, and services such as location and
IoT, experience monitoring and the endpoint agent. Each vendor therefore has one solution file,
which holds what ties the products together, and one file per product that is sold and run on
its own. Where the vendor builds a product into another (the NAC into the fabric controller, for
example), that product's file covers both. The solution file follows the switch levels and the
Wi-Fi groups: the roles it lists point to the gate tables of the vendor's switch file and to the
controllers of its WLAN file.

### Applying the solution in a vendor file

**Solution file** (`<vendor>/campus-solution.md`), in this order:

- **Scope**: the controller release covered, its availability (general or controlled), and what
  is left out.
- **Business model**: first, since it decides the tier of every switch and access point. Each
  licensing model the vendor sells, the tier that unlocks the fabric on switches, access points
  and controllers, and a table of the services the subscription includes (NAC, location and
  IoT, experience monitoring, endpoint agent) per model, each linked to its product file.
- **Components**: one row per product (role in the solution, current release or models, file),
  including the switches and the wireless.
- **Fabric roles by level**: one table (Role, Level, What it does, Design rules); the series
  that carry each role stay in the switch file's gate tables, linked, not copied. Then the
  transits between sites, the wireless integration, and the fabric without the NAC.
- **Site models**: the vendor's reference sites by endpoints, access points, fabric nodes,
  control-plane and border nodes, and controller size.
- **Fabric scale**: each fabric role per series, the fabric wireless controllers, and the
  latency inside a site.
- **Design limits**: the hard limits that change a design, each with its source.
- **Open items** and **References**.

**Controller file** (such as `cisco/catalyst-center.md`), in this order:

- **Scope**: the release covered, its availability, and what is left out.
- **Platforms**: the appliances and virtual appliance with their hardware.
- **Assurance**: monitoring and analytics, checks of the fabric, management across several
  controllers.
- **Scale**: per appliance size (devices, endpoints, fabric sites, devices per site, virtual
  networks), and the limits that split a site.
- **Latency**: to the NAC and to the managed devices.
- **Licensing**: the tier that unlocks each controller and assurance feature.
- **Open items** and **References**.

**NAC file** (such as `cisco/ise.md`), in this order:

- **Scope**: the release covered and what is left out.
- **Deployment models**: node roles, and the deployment sizes with their node counts and
  concurrent sessions.
- **Platforms**: the appliances on sale and the virtual and cloud platforms.
- **Scale**: sessions per deployment and per node model, and the limits that decide a design.
- **Licensing**: the tiers and what each unlocks, what consumes each tier, the other licences
  (virtual appliance, device administration), and the ways to buy, including licences bundled
  with switches.
- **Placement**: where the nodes go and the latency they need.
- **Open items** and **References**.

**Service file** (location and IoT, experience monitoring, endpoint agent, such as
`cisco/spaces.md`), in this order:

- **Scope**: the release or documentation date covered, what the service does in a campus, and
  what is left out.
- **How it attaches to the network**: connectors, agents hosted on switches or access points,
  or modules on the endpoint, with the platforms and releases they need.
- **Licensing**: the tiers, how the service is counted, and what comes with each networking
  licensing model versus bought on its own.
- **Open items** and **References**.

## References

[1] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-04). Verification: Table 5 "Chassis features", maximum chassis bandwidth "6.4 Tbps (full duplex)" for 2RU and "3.2 Tbps (full duplex)" for 1RU.

[2] "Huawei CloudEngine S6730-S-V2 Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bba550180e9e4a07a8e46a7e222eb730/M3T1A590N1245129584197791830/Huawei%20CloudEngine%20S6730-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model and the note on the values before and after the slash.

[3] "Huawei CloudEngine S6730-H-V2 Series 25GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8036f31e691e4211950452c4f13298f5/M3T1A590N1245130265539485950/Huawei%20CloudEngine%20S6730-H-V2%20Series%2025GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6730-H48Y6C-V2 "3.6Tbps/4.8Tbps".

[4] IEEE Standard for Ethernet, IEEE Std 802.3-2022, Clause 33 "Power over Ethernet over 2 pairs" (Type 1 and Type 2: 15.4 W and 30 W at the PSE, from 802.3af-2003 and 802.3at-2009) and Clause 145 "Power over Ethernet" (Type 3 and Type 4: Class 6 at 60 W and Class 8 at 90 W at the PSE, from 802.3bt-2018). [Online]. Available: https://standards.ieee.org/ieee/802.3/10422/

[5] IEEE Standard for Information Technology--Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks--Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications Amendment 8: Enhancements for Extremely High Throughput (EHT), IEEE Std 802.11be-2024. 320 MHz channels are defined for the 6 GHz band only. [Online]. Available: https://standards.ieee.org/ieee/802.11be/7516/

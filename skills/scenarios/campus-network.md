# Campus Network Design

**Scope: an overall design guide for a campus network built from Huawei, Cisco, HPE Aruba,
HPE Juniper or Extreme products, alone or mixed.** It covers so far:

1. [Network design](#network-design): choosing the campus solution (not written yet),
   then the switch level for each place in the architecture.
2. [Architecture](#architecture): the tiers, the L2/L3 boundary and redundancy.
3. [Switch levels](#switch-levels): one level scale for the fixed campus switch series of
   all vendors, so that a design can compare series by what they do.

Access points and other parts are to follow. Industrial switches are out of scope. Product
facts stay in each vendor's campus file, which applies the levels to its own series; this
file holds the design rules.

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

## Network design

A design runs in two steps: first the campus solution, then the switches.

### Solution selection

Choose the campus solution first: the vendor's campus architecture (fabric or
traditional), its controller and management, and its licensing. The solution decides the
vendors, whether the access layer is a fabric edge, and which roles distribution and core
must carry. This step is not written yet.

One rule holds already: each vendor's fabric edge role works with that vendor's fabric only.
In a mixed-vendor campus, keep each fabric within one vendor and join the vendors with routed
links, using the smallest common feature set.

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

## References

[1] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-04). Verification: Table 5 "Chassis features", maximum chassis bandwidth "6.4 Tbps (full duplex)" for 2RU and "3.2 Tbps (full duplex)" for 1RU.

[2] "Huawei CloudEngine S6730-S-V2 Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bba550180e9e4a07a8e46a7e222eb730/M3T1A590N1245129584197791830/Huawei%20CloudEngine%20S6730-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model and the note on the values before and after the slash.

[3] "Huawei CloudEngine S6730-H-V2 Series 25GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8036f31e691e4211950452c4f13298f5/M3T1A590N1245130265539485950/Huawei%20CloudEngine%20S6730-H-V2%20Series%2025GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6730-H48Y6C-V2 "3.6Tbps/4.8Tbps".

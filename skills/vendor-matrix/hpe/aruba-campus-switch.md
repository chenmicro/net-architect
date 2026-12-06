# HPE Aruba Networking Campus Switches

**Scope: HPE Aruba Networking campus switches still on sale, checked Dec. 2, 2026.** The
file covers the AOS-CX switches and the AOS-S switches still on sale. It groups the
series by generation so a design can tell an older platform from its successor. It has a
chassis ladder, fixed switches by level (distribution and core, then access), and an
industrial ladder. The CX 9300 is in scope as the campus core switch HPE names for 8400
replacements. The CX 10000 data center switch, Instant On, the Comware campus switches and
Juniper-origin EX switches are out of scope; the EX switches are in
[juniper-campus-switch.md](juniper-campus-switch.md). See the [HPE hub](hpe.md) for
the product lines.

## Series on sale

A series is on sale when HPE's Product End of Life notices [1] carry no end-of-sale
notice for the whole series, or when the notice's end-of-sale date has not passed. The
series list comes from the switch category of the HPE Aruba Networking hardware
documentation portal [2], which also lists series that are off sale.

**Whole series off sale:**

| Series | End-of-sale date | HPE replacement |
|---|---|---|
| 3810M | Jan. 31, 2025 [1], [3] | — |
| 6400 v1 chassis and line cards | Feb. 28, 2023 [1], [4] | 6400 v2 |
| 8360 v1 | Feb. 28, 2023 [1], [5] | 8360 v2 |
| 8400 (chassis bundles, management module, fabric module, line cards) | Sep. 30, 2026 [6] | None; HPE names "9300-32D or 6400 as alternative, non-equivalent replacement" |
| 8320 | Nov. 30, 2026 [7] | CX 8100 bundles R9W90A to R9W93A; 8325-32C bundles JL626A and JL627A |

**SKUs replaced inside current series:**

| Series | Off sale | End-of-sale date | Replacement |
|---|---|---|---|
| 6000 | R8N85A to R8N89A, R9Y03A | Mar. 31, 2026 | CX 6000 SKUs R8N85B to R8N89B, R9Y03B, "fully interoperable" with the A SKUs [8] |
| 6200F | JL724A to JL728A | June 30, 2027 worldwide; Jan. 31, 2025 in Europe, Middle East and Africa | CX 6200F SKUs JL724B to JL728B, S0M81A to S0M90A, TAA SKUs S0G13A to S0G17A [9] |

**End of sale announced:** HPE announced the end of sale of the whole 5400R zl2 series on
Nov. 30, 2026: chassis, management module, power supplies, fan tray and v3 modules. The
last order date is July 31, 2027 and end of support is July 31, 2032; the notice names
"CX6300M, CX5420 and CX6400" as the replacements [10]. The series stays in this file
until the end-of-sale date.

### Generations

HPE's QuickSpecs name the forwarding ASIC for the access and chassis series only. The
core and aggregation QuickSpecs give capacity figures but no ASIC.

| Generation | Operating system | Series | QuickSpecs wording |
|---|---|---|---|
| ProVision | AOS-S | 2930F [11], 2930M [12], 5400R zl2 [13] | "ProVision ASIC" |
| HPE ASIC, generation not stated | AOS-CX | 6000 [14], 6100 [15], 4100i [16] | "based on the HPE Aruba Networking ASIC architecture" (6000, 6100); "HPE Aruba Networking ASICs" (4100i) |
| Gen7 | AOS-CX | 6200 [17], 6300 [18], 5420 [19], 6400 [20] | "Gen7 ASIC architecture" |
| ASIC not stated | AOS-CX | 8100 [21], 8325 [22], 8360 v2 [23], 9300 [24] | Capacity only |

HPE positions the 8100, 8325 and 8360 for the "core and aggregation layer" [21]-[23]. The
CX 9300 QuickSpecs describes mainly data center leaf and spine roles, but lists BGP-EVPN
"for deep segmentation in data center and campus networks" and "Layer 3 campus designs"
[24], and the 8400 end-of-sale notice names the 9300-32D as an alternative [6]; it stays
in this file as a campus core switch. The CX 10000 adds an AMD Pensando data processing
unit (DPU) for stateful services at the data center server edge [25] and is out of scope.

## Reading a model name

HPE publishes no naming key. The parts below come from the model names and statements in
the QuickSpecs and end-of-sale notices; for example,
"CX 6300M 48p SR10 1G/2.5G/5G/10G PTP/AVB Class8 PoE and 4p 100G MACsec Switch" [18].

| Part | Meaning |
|---|---|
| CX | AOS-CX switch. AOS-S models carry no prefix ("2930F", "5400R zl2") [11], [13] |
| Four digits | The series. In the series on sale, 4 is the rugged series, 5 the modular access and aggregation chassis, 6 access (the 6400 chassis also aggregation and core), 8 and 9 core and aggregation. This is a pattern, not an HPE definition |
| F / M / L after the series | F = fixed: built-in power supplies. M = modular: hot-swappable power supplies and field-replaceable fans, and on the 6200 and 6300 the higher PoE classes [17], [18]. L = the 6300L, a Layer 2 model with modular power supplies that stacks only with other 6300L switches [18]. The AOS-S pair matches F and M: the 2930F has a built-in supply, the 2930M dual hot-swappable supplies, an uplink module slot and a stacking module slot [11], [12] |
| P / H / S after the series | Model variants: the 8325P supports PTP, the 8325H models are half-width [22], the 9300S-32C8D has 32 × 100G and 8 × 400G ports where the 9300-32D has 32 × 400G [24] |
| v2, v3 | Hardware revision: 6400 v2 and 8360 v2 replaced v1 [4], [5]; v3 zl2 modules are the current 5400R zl2 modules [10] |
| Port count and speed | "24G", "48G" or "48p" = 1GbE copper downlinks; "SR5", "SR10", "SmtRt" or "Smart Rate" = multigigabit copper up to 5G or 10G; "SFP", "SFP+" = fiber downlinks [12], [17], [18] |
| PoE class | "Class4" or "CL4" = 802.3at, 30 W; "Class6" or "CL6" = 802.3bt, 60 W; "Class8" or "CL8" = 802.3bt, 90 W [17], [18] |
| Uplink field | Count and type: "4SFP" (1G), "4SFP+" (10G), "SFP28" (25G), "SFP56" (50G), "QSFP28" (100G); "1-slot" = uplink module slot (2930M) [12], [17], [18] |
| Wattage | PoE budget of the model, such as "370W", "740W" or "4320W" [14], [18] |
| TAA | Trade Agreements Act-compliant government variant of the same model [18], [19] |
| SKU letter | The last letter of the part number changes when HPE replaces a model with an equivalent one: 6000 R8N85A became R8N85B, 6200F JL724A became JL724B [8], [9] |

## Chassis ladder

The management module carries the control plane; the line cards carry the ASICs, so the
chassis generation is the line-card generation.

| Family | Chassis | Management module | ASIC | Bandwidth, as stated | Generation | NetConductor fabric personas [26] |
|---|---|---|---|---|---|---|
| 5400R zl2 (end of sale announced) | 5406R (6 slots), 5412R (12 slots) | J9827A, redundant | ProVision | 2 Tbps crossbar fabric; up to 571.4 Mpps (5406R), 1142.8 Mpps (5412R) [13] | ProVision | |
| 5420 | CX 5420 6-slot (6 half-width line-card slots, 4 RU) | S0U55A; the bundle ships one and leaves "1 open management slot" | Gen7 | Up to 160 Gb/s forwarding per slot; 960 Gbps and 714 Mpps per system [19] | Gen7 | |
| 6400 v2 | CX 6405 v2 (5 slots), CX 6410 v2 (10 slots) | R0X31A, redundant | Gen7 | "Non-blocking 2.8Tb fabric per slot"; 14 Tbps (6405), up to 28 Tbps and 11.4 Bpps (6410) [20] | Gen7 | Edge, Extended Edge, Access-Aggregation Stub, WLAN-Aggregation Stub, Route Reflector, Border, Border Leader, Shared Border |

None of the three QuickSpecs says whether its bandwidth figure counts one direction or
both, so compare the figures only within one family.

HPE positions the 6400 for "access, aggregation and core deployments" [20], the 5420 as
"an enterprise-class access layer solution" [19], and the 5400R zl2 for "scalable
aggregation" [13].

- **6400 v2**: the R0X44C and R0X45C line cards' larger tables need every line card in the
  chassis to be one of the two [20]. It has 60 W and 90 W PoE line cards [20].
- **5420**: 90 W Smart Rate 10G PoE. PoE availability depends on the number of management
  modules, line cards, fan trays and power supplies [19].
- **5400R zl2**: redundant management with failover to a standby module, and VSF stacking
  of chassis [13].
- **NetConductor fabric personas** come from the NetConductor Architecture Guide of
  Nov. 24, 2026 [26]. It lists no persona for the 5420, although the 5420 QuickSpecs says
  it "attaches to the VXLAN Fabric as an Extended-Edge VTEP with static VXLAN" [19]. AOS-S
  switches have no persona.

### Feature gates

The rows list the features that differ between the chassis families. Each column comes from
the family's QuickSpecs feature lists, which are per series; the MPLS row also from the AOS-CX
MPLS Guide, which HPE publishes for the 6400 and 8360 only [27]. An empty cell means the
source lists no support. All three list OSPF, BGP, RIP, PIM and VRRP [13], [19], [20].
NetConductor personas are in the table above.

| Feature | 5400R zl2 [13] | 5420 [19] | 6400 v2 [20] |
|---|---|---|---|
| VSF stacking of chassis | ✓ |  |  |
| VSX |  | ✓ | ✓ |
| ISSU on a single chassis |  |  | ✓ |
| Multiple VRFs |  |  | ✓ |
| MSDP |  |  | ✓ |
| PBR |  |  | ✓ |
| GRE |  |  | ✓ |
| MPLS [27] |  |  | ✓ |
| BGP EVPN |  |  | ✓ |
| Static VXLAN-GBP tunnels |  | ✓ | ✓ |
| MACsec | ✓ |  | ✓ |
| Network Analytics Engine (NAE) |  | ✓ | ✓ |
| Application recognition (CX Edge Insights) |  | ✓ | ✓ |

- **5420**: it has a "single data-plane VRF and management VRF"; MACsec is "Hardware
  capable. Software support available in future releases" [19].
- **6400 v2**: ISSU is "for single chassis (dual management plane)" [20]. Application
  recognition and application-based policies need the 6400 Advanced feature pack; MPLS is a
  native feature [28].
- **5400R zl2**: MACsec software support is "not yet available for modules with Smart
  Rate" [13].

## Distribution and core

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): distribution (D) and core
(C) are split by switching capacity, D below 3 Tbps and C at 3 Tbps or more. HPE positions
the 8100, 8325 and 8360 v2 for the "core and aggregation layer" [21]–[23]; the 9300
is the campus core named for 8400 replacements (see [Generations](#generations)). Capacity
is that of the largest model as stated. The 8100 and 8325 figures equal their port sums in
both directions, and the 9300 figure is "for bidirectional switching" [24]; the 8360 v2
QuickSpecs gives no direction.

| Level | Series | Capacity | Ports | ASIC | Generation | Stacking | NetConductor fabric personas [26] |
|---|---|---|---|---|---|---|---|
| D | 8100 | 1.76 Tbps [21] | 24 or 48 × 10G SFP+, or 24 or 40 × 10GBASE-T Smart Rate with 4 or 8 × 10G SFP+; 4 × 40/100G QSFP28 [21] | Not stated | Not stated | VSX [21] | Edge, Access-Aggregation Stub, WLAN-Aggregation Stub, Route Reflector, Border (no multi-fabric) |
| C | 8360 v2 | 4.8 Tbps [23] | 16, 32 or 48 × 25G SFP28, 24 × 10G SFP+, 48 × 1/10GBASE-T Smart Rate (8360-48XT4C), or 12 × 100G; 2 to 6 × 100G QSFP28 [23] | Not stated | Not stated | VSX [23] | Edge, Access-Aggregation Stub, WLAN-Aggregation Stub, Route Reflector, Border, Shared Border |
| C | 8325, 8325P, 8325H | 6.4 Tbps; 8325H 2.16 Tbps [22] | 48 × 25G SFP28 with 8 × 100G (8325-48Y8C); 32 × 40/100G QSFP28 (8325-32C, 8325P); 16 × 40/100G QSFP28, half-width (8325H) [22] | Not stated | Not stated | VSX [22] | Route Reflector, Border, Shared Border, Border Leader |
| C | 9300-32D, 9300S-32C8D | 25.6 Tbps; 9300S-32C8D 16 Tbps [24] | 32 × 100/200/400G QSFP-DD (9300-32D); 32 × 100G QSFP28 and 8 × 400G QSFP-DD (9300S-32C8D) [24] | Not stated | Not stated | VSX [24] | Route Reflector, Border, Border Leader |

- **NetConductor**: the VSG requires AOS-CX 10.14.x for the 8100 and recommends 10.14 or
  later on all models. The 8100 should be a route reflector only "for lab or small
  deployments (<64 VTEPs)" [26].
- **8325**: PTP (1588v2) is on the 8325P only [22].

### Feature gates

The rows list the features that differ, from each series' QuickSpecs; the MPLS row also from
the AOS-CX MPLS Guide [27], and the feature-pack rows from the AOS-CX Feature Pack guide
[28]. An empty cell means the source lists no support. All four list OSPF, BGP, BGP EVPN with
VXLAN, IPv4 multicast in the VXLAN/EVPN overlay, MSDP, PBR, GRE, NAE and dynamic segmentation
[21]–[24]. NetConductor personas are in the table above.

| Feature | 8100 [21] | 8360 v2 [23] | 8325 [22] | 9300 [24] |
|---|---|---|---|---|
| VXLAN-GBP and role-based policies | ✓ | ✓ |  |  |
| Port PBR VXLAN support | ✓ | ✓ |  |  |
| MACsec |  | ✓ |  |  |
| WAN MACsec (Advanced feature pack) [28] |  | ✓ |  | ✓ |
| MPLS L3 VPN [27] |  | ✓ |  |  |
| PTP |  | ✓ | ✓ |  |
| VSX Live Upgrade with LACP traffic draining |  |  | ✓ | ✓ |
| Queue statistics monitoring (Advanced feature pack) [28] |  |  | ✓ | ✓ |

- **Licence**: the 8xxx/9xxx Advanced feature pack adds hosting HPE-certified applications in
  containers, WAN MACsec "(8360 and 9300-32C8D Switch series only)" and queue statistics
  monitoring "(8325 and 9xxx switch series only)"; "AOS-CX does not enforce the requirement
  to own a feature pack prior to using the container feature" [28]. The 8360 v2 QuickSpecs
  names the pack that "unlocks container infrastructure" [23].
- **8360 v2** has MACsec on its 10GbE and 25GbE ports, and PTP boundary clock on VSX peers
  [23].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): the tier (A1 to A3) comes
from the series' features, the speed (1G, 2.5G/5G, 10G) from each model's downlink ports.
Capacity is the QuickSpecs' "model switching capacity" of the largest model at that speed,
which equals the port sum in both directions.

The A3 series is the 6300 (6300F and 6300M): the NetConductor guide lists it with the Edge
persona, and its QuickSpecs lists BGP EVPN [26], [18]. The 6200 has Access OSPF and the
Extended Edge persona, which forms static VXLAN-GBP tunnels without the BGP EVPN control
plane, so it is A2 [17], [26]. The 2930F and 2930M (AOS-S) have Access OSPF, so they are A2
[11], [12]. The 6000 and 6100 have static routing only, and the 6300L "IPv4 based static
routing" only, so they are A1 [14], [15], [18].

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | 6000 (176 Gbps) [14] | 2930F (176 Gbps) [11] | 6300F (496 Gbps) [18] |
|  | 6100 (176 Gbps) [15] | 6200F, 6200M (272 Gbps) [17] | 6300M, 1G models (496 Gbps) [18] |
|  |  | 2930M, 1G models (320 Gbps) [12] |  |
| 2.5G/5G | 6300L, 5G models: S3L76A, S3L77A (not stated) [18] | 2930M JL324A, R0M68A (320 Gbps) [12] | 6300M, 5G models (880 Gbps) [18] |
| 10G | 6300L S3L75A (not stated) [18] |  | 6300M, 10G models (1.76 Tbps) [18] |

- Speeds are per model. 6300M at 1G: JL661A to JL664A, S4P43A and S4P44A (1G SFP), S6X59A,
  S6X60A, and the mixed-port S4P41A and S6X58A. At 5G: JL659A, JL660A, R8S90A, R8S91A,
  S4P42A (32 × 5G with 8 × 10G SFP+). At 10G: S0E91A, S0E92A, S0X44A, R8S89A
  (Smart Rate 10G) and JL658A, R8S92A, S5Z46A (24 × 10G SFP+) [18]. 2930M at 5G: JL324A and
  R0M68A, 24 × 1/2.5/5G each [12].
- The 6300 QuickSpecs gives a "model switching capacity" for the older models only: 496 Gbps
  for JL661A, 880 Gbps for JL659A and the R8S models, 1760 Gbps for S0E91A [18]. The 6300L
  section gives none [18].
- The 6200 QuickSpecs overview says "up to 176 Gbps", but the 6200M R8Q71A lists a model
  switching capacity of 272 Gbps [17].

Series details:

| Tier | Series | ASIC | Generation | Stacking | NetConductor fabric personas [26] |
|---|---|---|---|---|---|
| A1 | 6000 | HPE ASIC | Not stated | None stated [14] | |
| A1 | 6100 | HPE ASIC | Not stated | VSF, up to 6 [15] | |
| A1 | 6300L | Gen7 | Gen7 | VSF, up to 10, 6300L only [18] | |
| A2 | 2930F (AOS-S) | ProVision | ProVision | VSF, up to 8 [11] | |
| A2 | 2930M (AOS-S) | ProVision | ProVision | Up to 10, through a stacking module [12] | |
| A2 | 6200F, 6200M | Gen7 | Gen7 | VSF, up to 8 [17] | Extended Edge |
| A3 | 6300F, 6300M | Gen7 | Gen7 | VSF, up to 10; or a 2-member VSX cluster [18] | Edge, Extended Edge, Access-Aggregation Stub, WLAN-Aggregation Stub, Route Reflector, Border (no multi-fabric) |

- **Stacking limits**: the 12-port 6100 stacks only with other 12-port 6100 switches
  [15]; the 12-port 6200F does not stack [17]; the 6300 does not stack over 1G ports, and
  the 6300L "does not stack with CX 6300F or CX 6300M switches" [18].
- **6300L**: Layer 2 switching with "IPv4 based static routing", QoS, ACLs and
  user-based tunneling for dynamic segmentation; 24 SR10 or 48 SR5 ports with Class 6 to
  Class 8 PoE and MACsec-256 [18]. The VSG lists it as supporting no fabric persona [26].
- **NetConductor**: the VSG requires AOS-CX 10.10.1020 or later for most personas and 10.12
  for some; it recommends 10.14 or later on all models. The 6300 is "only recommended for
  use as Route Reflector in lab usage" [26]. AOS-S switches have no persona.

### Ports and PoE

Downlink port types and PoE by access level, from each QuickSpecs' model list and technical
specifications [11], [12], [14], [15], [17], [18]. A series whose models fall on different
speeds has one row per speed, as in the access matrix. In the port columns, ✓ = at least one
model of the row has it and an empty cell = no model has it; RJ45 columns go by a port's top
speed. Each PoE column covers the models whose highest class it is: Class 4 30 W
(802.3at), Class 6 60 W or Class 8 90 W (802.3bt). A cell reads **budget(n)**: the largest
PoE budget of such a model with its best supported power supplies, and n = how many ports
that budget runs at full class power. n comes from the QuickSpecs where it states one,
otherwise from budget ÷ class, capped at the model's ports of that class. An n below the port
count means the model cannot power every port at full class. "Not stated" means the class is
supported but the QuickSpecs gives no budget.

| Level | Series | RJ45 up to 1G | RJ45 up to 5G | RJ45 up to 10G, multigigabit | GE SFP | 10GE SFP+ | Class 4 30 W | Class 6 60 W | Class 8 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|
| A1-1G | 6000 | ✓ |  |  |  |  | 740W(24) |  |  | 1GE |
|  | 6100 | ✓ |  |  |  |  | 740W(24) |  |  | 10GE |
| A1-2.5G/5G | 6300L |  | ✓ |  |  |  |  |  | Not stated | 50GE |
| A1-10G | 6300L |  |  | ✓ |  |  |  | Not stated |  | 50GE |
| A2-1G | 2930F | ✓ |  |  |  |  | 740W(24) |  |  | 10GE |
|  | 6200F | ✓ |  |  |  |  | 740W(24) |  |  | 10GE |
|  | 6200M | ✓ | ✓ |  |  |  | 1440W(48) | 1440W(24) |  | 10GE |
|  | 2930M | ✓ |  | ✓ | ✓ |  | 1440W(48) | 1440W(24) |  | 40GE |
| A2-2.5G/5G | 2930M |  | ✓ |  |  |  | 840W(24) | 1440W(24) |  | 40GE |
| A3-1G | 6300F | ✓ |  |  |  |  | 740W(24) |  |  | 50GE |
|  | 6300M | ✓ | ✓ | ✓ | ✓ |  | 1600W(48) |  | Not stated | 50GE |
| A3-2.5G/5G | 6300M |  | ✓ |  |  | ✓ |  | 2880W(48) | 2880W(32) | 50GE |
| A3-10G | 6300M |  |  | ✓ |  | ✓ |  | 2880W(24) | 4320W(48) | 100GE |

- **Multigigabit**: "SR5" and "Smart Rate 5G" ports run 1/2.5/5G, "SR10" and "Smart
  Rate 10G" ports 1/2.5/5/10G [12], [18]. No series has 2.5G-only copper.
- **GE SFP**: on the 2930M, four 10/100/1000 ports per model are combo ports, shared with
  100/1000 SFP ports [12]; the 6300M S4P43A and S4P44A have 48 or 24 × 1G SFP [18].
- **6000** also has 8-port models: S4R22A, and S4R23A with 67 W of Class 4 PoE [14].
- **PoE cells, source models**:
  - 2930F, 6000, 6100, 6200F and 6300F: 740 W is the budget of the 48-port Class 4
    models (2930F JL557A, 6000 R9Y03B, 6100 R9Y04A, 6200F JL728B, 6300F S0G95A); the
    24-port models have 370 W [11], [14], [15], [17], [18].
  - 2930M: at 1G, 1440 W from JL322A (48G PoE+) and R0M67A (all 48 ports Class 6); at 5G,
    840 W from JL324A (PoE+) and 1440 W from R0M68A (Class 6) [12].
  - 6200M: 1440 W, from R8Q70A (48G Class 4) and R8Q71A (36G 12SR5 Class 6) [17].
  - 6300M at 1G: 1600 W from JL661A (S0G06A), 48 × 1G Class 4. The Class 8 1G models
    (S6X58A, S6X59A, S6X60A, S4P41A) have no technical specifications in the QuickSpecs [18].
  - 6300M at 5G: 2880 W from JL659A (S0G04A), 48 Smart Rate 5G Class 6; 2880 W from R8S90A
    and R8S91A, Class 8, which runs 32 ports at 90 W [18].
  - 6300M at 10G: 2880 W from R8S89A (24 Smart Rate 10G Class 6); 4320 W from S0E92A, "48p
    Smart Rate 10G PTP/AVB Class8 PoE 4320W". S0E91A lists 2640 W [18].
  - 6300L: the QuickSpecs lists the three models (S3L75A, S3L76A, S3L77A) with Class 6 and
    Class 8 ports but gives no technical specifications or PoE budget for them [18].
- **Uplinks**: the 2930M reaches 40GE with a QSFP+ uplink module [12]; the 6300F and 6300L
  have SFP56 ports (up to 50G), and the 6300M models with QSFP28 ports reach 100G [18].

Mixed-port models: a minority of multigigabit downlinks next to 1G ports, so that a few
Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links without an all-multigigabit switch.
They keep the 1G speed of their tier:

- 2930M JL323A and R0M67A: 8 × 10G Smart Rate next to 40 × 1G, four of them combo [12].
- 6200M R8Q71A: 12 × 5G Smart Rate next to 36 × 1G [17].
- 6300M S4P41A: 16 × 5G Smart Rate next to 32 × 1G; S6X58A: 8 × 10G Smart Rate next to
  16 × 1G [18].

### Feature gates

The rows list the features that differ between the access series, in tier order. Each column
comes from the series' QuickSpecs feature lists, which are per series; the Edge persona row
from the NetConductor guide [26]. The AOS-CX software guides are shared by several series
(one IP Routing Guide covers 4100i, 5420, 6000, 6100 and 6200), so they cannot separate the
series. The 6300L column lists only what the QuickSpecs' "CX 6300L layer 2 switches" section
states [18]. An empty cell means the source lists no support; † = the QuickSpecs lists it but
the NetConductor guide says it is not supported, an open conflict. All seven list static
routing.

| Feature | 6000 [14] | 6100 [15] | 6300L [18] | 2930F [11] | 2930M [12] | 6200 [17] | 6300 [18] |
|---|---|---|---|---|---|---|---|
| Stacking |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| RIP |  |  |  | ✓ | ✓ | ✓ | ✓ |
| **OSPF** (A2 gate) |  |  |  | ✓ | ✓ | ✓ | ✓ |
| VRRP |  |  |  | ✓ | ✓ | ✓ | ✓ |
| PIM |  |  |  | ✓ | ✓ | ✓ | ✓ |
| Dynamic segmentation |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| MACsec |  |  | ✓ |  | ✓ | ✓ | ✓ |
| PTP |  |  |  |  | ✓ |  | ✓ |
| Static VXLAN-GBP tunnels |  |  |  |  |  | ✓ | ✓ |
| Network Analytics Engine (NAE) |  |  |  |  |  | ✓ | ✓ |
| IPFIX |  |  |  |  |  | ✓ | ✓ |
| Application recognition and application-based policies |  |  |  |  |  | ✓ † | ✓ |
| **NetConductor Edge persona** (A3 gate) [26] |  |  |  |  |  |  | ✓ |
| BGP |  |  |  |  |  |  | ✓ |
| BGP EVPN |  |  |  |  |  |  | ✓ |
| Multiple VRFs |  |  |  |  |  |  | ✓ |
| MSDP |  |  |  |  |  |  | ✓ |
| PBR |  |  |  |  |  |  | ✓ |
| GRE |  |  |  |  |  |  | ✓ |
| VSX |  |  |  |  |  |  | ✓ |
| VSF in-service software upgrade |  |  |  |  |  |  | ✓ |
| AVB |  |  |  |  |  |  | ✓ |

- **Licence**: AOS-CX native features come "at no additional cost", among them OSPF, BGP,
  IS-IS, PIM, VXLAN, user-based tunneling, IPFIX, PTP, ISSU, NAE, and Layer 2 MACsec on the
  6200, 6300 and 8360 [28]. The paid 6300 Advanced feature pack adds application recognition
  and control, application-based policies, reflexive policies for port-access GBP and policy
  clients, and WAN MACsec; an HPE Aruba Networking Central Advanced licence includes it [28].
  The 6300 QuickSpecs says PBR, BFD, MSDP, BSR and IP SLA come "without the need for software
  licenses" [18]; the 6100 QuickSpecs says "no subscription required" [15]. AOS-S needs no
  feature licence: the 2930F QuickSpecs says "no software licensing required" [11].
- **Access OSPF** on the AOS-S 2930F and 2930M provides "OSPFv2 and OSPFv3 protocols for
  routing between access and the next layer"; PIM on the 2930F is "limited to 16
  interfaces" [11], [12].
- **6200**: the 6200F supports up to 30 W per port and has no MACsec, which is on "modular
  switches" only; on the 6200M R8Q71A, MACsec on downlinks is "only on ports 37-48 (SR5
  ports)" [17].
- **Open conflict (†)**: the 6200 QuickSpecs says "Application visibility and
  Application-based policy (ABP) are supported on CX 6200 platforms", while the VSG lists "No
  support for Application recognition and Application-based policies" on the 6200 [17], [26].
- **2930M**: PTP is a transparent clock; "IEEE 1588v2 (PTP) is not supported" on JL323A,
  JL324A, R0M67A and other models the note lists. MACsec needs the JL083A uplink module [12].
- **6300**: the 6300F tops out at 30 W Class 4 PoE and 50G uplinks; Class 6, Class 8,
  multigigabit, fiber downlinks and 100G uplinks are 6300M only [18]. VSX is a 2-member
  cluster; VSX Live Upgrades and VSF in-service upgrades "deliver ISSU orchestration" [18].

## Industrial ladder

| Series | Form | OS | Generation |
|---|---|---|---|
| 4100i | 12-port DIN rail and 24-port 1U rack, both fanless and IP30 | AOS-CX | HPE ASIC, generation not stated [16] |

- **Environment**: -40 °C to +70 °C with HPE industrial transceivers; IEC 61850-3 and IEEE
  1613 for sub-stations; tolerances for railway applications [16].
- **Ports and PoE**: the 24-port model (JL818A) has 4 ports of Class 6 (60 W) and 20 of
  Class 4 (30 W), with an internal power supply "supporting up to 240W PoE power at -40ºC
  to +70ºC". The 12-port DIN-rail model (JL817A) has 4 and 8, powered by external
  supplies that give PoE budgets of 50 W to 360 W, depending on the supply and the
  temperature. Uplinks are 1/10GbE [16].
- **Features**: Layer 2 with static routing, dynamic segmentation; no stacking is
  stated [16].

## References

[1] "Notifications: Product End of Life," HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notifications;notificationSortBy=announcementDate;notificationCategory=Product%20End%20of%20Life (accessed 2026-12-02). Verification: the list needs a browser (JavaScript); filter Product by "Switches" and read "End of Sale Date" per announcement; 215 notices on the access date.


[2] "HPE Aruba Networking Hardware: Switches," HPE Aruba Networking documentation portal. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaDocPortal/content/new-portal/hardware.html?category=switches (accessed 2026-12-02). Verification: "Select a platform" list (21 switch series on the access date); the page needs a browser.


[3] "End of Sale (EoS) External Announcement: Aruba 3810 Switches," HPE Aruba Networking, Nov. 9, 2022 (revised). [Online]. Available: https://asp-documents.arubanetworks.com/portals/0/External%20End%20of%20Sale%20Announcement%20-%20Aruba%203810%20Revisedv5.pdf (accessed 2026-12-02). Verification: the "Aruba Switches" notice of Nov. 9, 2022 in [1] links this file; End of Sale Date Jan. 31, 2025.


[4] "End of Sale (EoS) External Announcement: Aruba 6400 v1 Chassis and Line Cards," HPE Aruba Networking, Aug. 22, 2022. [Online]. Available: https://asp-documents.arubanetworks.com/portals/0/Aruba%206400%20Switch.pdf (accessed 2026-12-02). Verification: the "Aruba Switches" notice of Aug. 22, 2022 in [1] links this file; End of Sale Date Feb. 28, 2023.


[5] "End of Sale (EoS) External Announcement: Aruba 8360 Switch," HPE Aruba Networking, Aug. 22, 2022. [Online]. Available: https://asp-documents.arubanetworks.com/portals/0/Aruba%208360%20Switch.pdf (accessed 2026-12-02). Verification: End of Sale Date Feb. 28, 2023; replacement column (8360 v2 SKUs).


[6] "HPE Aruba Networking 8400 Modules and Accessories End of Sale Announcement," HPE Networking Support Portal, Mar. 31, 2026. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjE0NDM2Mw%3D%3D (accessed 2026-12-02). Verification: End of Sale Milestones; SKU table (JL363A to JL687A, including bundles JL375A and JL376A) and its replacement column.


[7] "HPE Aruba Networking 8320 Switch End of Sale Announcement (Rev-1)," HPE Networking Support Portal, May 31, 2026, revised May 27, 2026. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjE3MzA4NA%3D%3D (accessed 2026-12-02). Verification: End of Sale Milestones; SKU table (JL479A, JL579A, JL581A) and its replacement SKUs.


[8] "HPE Aruba Networking 6000 A Switch End of Sale Announcement (Rev-2)," HPE Networking Support Portal, Nov. 30, 2025, revised Feb. 3, 2026. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjEyODIyMw%3D%3D (accessed 2026-12-02). Verification: End of Sale Milestones; SKU and replacement SKU table; interoperability sentence.


[9] "HPE Aruba Networking 6200F End of Sale Announcement (Rev-2)," HPE Networking Support Portal, May 7, 2024, revised July 31, 2025. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjEwMTcyOA%3D%3D (accessed 2026-12-02). Verification: End of Sale Milestones (worldwide and EMEA dates); "Recommended Replacements" column. This revision supersedes the earlier 6200F notice PDF with an end-of-sale date of July 31, 2024.


[10] "HPE Aruba Networking 54xxR Switch Series End of Sale Announcement," HPE Networking Support Portal, Nov. 30, 2026. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjIxNjI5NQ%3D%3D (accessed 2026-12-02). Verification: End of Sale Milestones; SKU table (21 SKUs) and the replacement text "Position CX6300M, CX5420 and CX6400".


[11] "HPE Aruba Networking 2930F Switch Series QuickSpecs," HPE, c05052929, Version 34, Oct. 19, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05052929.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/c05052929.pdf?id=c05052929.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("ProVision ASIC", "no software licensing required", "Access OSPF routing", "limited to 16 interfaces"); Standard Features (VSF "from up to eight switches", RIP, VRRP, dynamic segmentation); Technical Specifications, "PoE" and "Switching Capacity" per model (JL557A 740 W).


[12] "HPE Aruba Networking 2930M Switch Series QuickSpecs," HPE, a00004551enw, Version 31, Oct. 19, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00004551enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00004551enw.pdf?id=a00004551enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("ProVision ASIC"); Standard Features (stacking topology "up to 10 member stack", "Modular 40Gbps QSFP+ port", dual hot-swappable power supplies); Configuration Information, modules (JL083A); Standard Features (Access OSPF, PIM, VRRP, IEEE 1588v2 note); Technical Specifications, ports, "PoE Power" and "Switching Capacity" per model (JL322A 1440 W and 176 Gbps; JL323A and R0M67A 36 + 4 combo + 8 Smart Rate ports, 320 Gbps; JL324A 24 × 1/2.5/5G, 840 W, 320 Gbps; R0M68A 1440 W).


[13] "HPE Aruba Networking 5400R zl2 Switch Series QuickSpecs," HPE, c04293383, Version 41, Oct. 19, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c04293383.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/c04293383.pdf?id=c04293383.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("ProVision ASIC", "scalable aggregation", VSF, IPv4 BGP); Standard Features ("2 Tbps crossbar switching fabric", redundant management and failover, MACsec and its Smart Rate module note, OSPF, RIP, PIM, VRRP); Technical Specifications, "Throughput" per model.


[14] "HPE Aruba Networking CX 6000 Switch Series QuickSpecs," HPE, a50002592enw, Version 17, May 4, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50002592enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a50002592enw.pdf?id=a50002592enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview (ASIC architecture, static routing, 1GbE uplinks); BTO Models (R8N85B to R9Y03B, S4R20A to S4R29A); Technical Specifications, PoE power per model.


[15] "HPE Aruba Networking CX 6100 Switch Series QuickSpecs," HPE, a00021859enw, Version 27, updated June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00021859enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00021859enw.pdf?id=a00021859enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview (ASIC architecture, "no subscription required"); Standard Features (stacking "up to 6 switches", 12-port stacking limit); Technical Specifications, PoE power per model (R9Y04A 740 W).


[16] "HPE Aruba Networking CX 4100i Switch Series QuickSpecs," HPE, a50002586enw, Version 14, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50002586enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a50002586enw.pdf?id=a50002586enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview (IP30, IEC 61850-3, IEEE 1613, -40 to +70 °C, 360 W budget); Standard Features (port and PoE split per model, "up to 240W PoE power at -40ºC to +70ºC", external supplies 50-360 W); External Power Supply Specification table.


[17] "HPE Aruba Networking CX 6200 Switch Series QuickSpecs," HPE, a00059762enw, Version 37, July 13, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00059762enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00059762enw.pdf?id=a00059762enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("Gen7 ASIC architecture", 8-member VSF, 176 Gbps and 202 Mpps); Key Features (MACsec 256 "on modular switches", "deep visibility and application recognition"); Standard Features (Access OSPF, PIM, VRRP, VXLAN-GBP); MACsec notes (R8Q71A ports 37-48); Standard Features (RIPv2, PIM, VRRP, IPFIX, NAE, "Application visibility and Application-based policy (ABP) are supported on CX 6200 platforms"); Technical Specifications, "Max PoE Power" and "Model Switching Capacity" per model (R8Q71A 272 Gbps) and 12-port stacking note.


[18] "HPE Aruba Networking CX 6300 Switch Series QuickSpecs," HPE, a00073540enw, Version 46, Aug. 3, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00073540enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00073540enw.pdf?id=a00073540enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("Gen7 ASIC architecture", 1760 Gbps and 1310 Mpps); Key Features (VSF and 2-member VSX, MACsec 256, PTP, AVB); "CX 6300L layer 2 switches"; Standard Features (90 W and 2880 W sentence; VSF not on 1G ports); BTO Models (S0E92A, S3L75A to S3L77A); Standard Features (BGP, EVPN, VRF, PBR, MSDP, GRE, IPFIX, "without the need for software licenses"); Configuration Information, BTO models (S4P41A to S4P44A, S6X58A to S6X60A, S0E92A); Technical Specifications, "Max PoE power" and "Model switching capacity" per model (JL661A 1600 W and 496 Gbps; JL659A 2880 W and 880 Gbps; R8S89A, R8S90A, R8S91A 2880 W; S0E91A 2640 W and 1760 Gbps).


[19] "HPE Aruba Networking CX 5420 Switch Series QuickSpecs," HPE, a00073545enw, Version 8, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00073545enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00073545enw.pdf?id=a00073545enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("Gen7 ASIC architecture", 960 Gbps, "single data-plane VRF and management VRF", CX Edge Insights, NAE, "enterprise-class access layer solution", MACsec footnote); Key Features (160 Gb/s per slot, 714 Mpps, VSX live upgrades); Dynamic Segmentation ("Extended-Edge VTEP"); bundle contents ("1 open management slot"); Technical Specifications, PoE note.


[20] "HPE Aruba Networking CX 6400 Switch Series QuickSpecs," HPE, a00073541enw, Version 39, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00073541enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00073541enw.pdf?id=a00073541enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("Gen7 ASIC architecture", "2.8Tb fabric per slot", "access, aggregation and core deployments", BGP, MPLS, EVPN, VXLAN, VRF, PBR, MSDP, GRE, MACsec, CX Edge Insights); In-Service Software Upgrades ("ISSU support for single chassis"); Configuration Information (CX 6405 v2, CX 6410 v2, R0X31A, Redundant Management Module, S1T83A Class 8 module); Technical Specifications (system switching capacity, R0X44C and R0X45C note).


[21] "HPE Aruba Networking CX 8100 Switch Series QuickSpecs," HPE, a50006988enw, Version 16, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50006988enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a50006988enw.pdf?id=a50006988enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("core and aggregation layer of campuses", Smart Rate); Key Features ("1.76Tbps and 1,309 Mpps", VSX); Standard Features (VXLAN GBP, "Port PBR VXLAN support", "IPv4 Multicast in VXLAN/EVPN Overlay", MSDP, GRE); Configuration Information, models R9W91A to R9W97A.


[22] "HPE Aruba Networking CX 8325 Switch Series QuickSpecs," HPE, a00056519enw, Version 48, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00056519enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a00056519enw.pdf?id=a00056519enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("core and aggregation layer", 6.4 Tbps); "CX 8325P Switch Series" (PTP 1588v2); CX 8325H section (half-width, 2.16 Tbps); Performance ("2,000 Mpps"); Standard Features ("VSX Live Upgrade with LACP traffic draining", MSDP, PBR, GRE); Configuration Information, models (8325-48Y8C, 8325-32C, 8325P, 8325H 16p QSFP28).


[23] "HPE Aruba Networking CX 8360 v2 Switch Series QuickSpecs," HPE, a50004274enw, Version 23, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004274enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a50004274enw.pdf?id=a50004274enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview ("core and aggregation layer of campuses", Smart Rate, MACsec on 10GbE and 25GbE); Key Features ("4.8Tbps and 2,678 Mpps", VSX); Standard Features ("MPLS, L3 VPN PE to CE routing", VXLAN GBP, "Port PBR VXLAN support", PTP boundary clock on VSX peers, Advanced Feature Pack containers); Configuration Information, models JL717C to JL722C.


[24] "HPE Aruba Networking CX 9300 Switch Series QuickSpecs," HPE, a50004291enw, Version 26, June 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004291enw.html (accessed 2026-12-02). PDF: https://www.hpe.com/psnow/downloadDoc/a50004291enw.pdf?id=a50004291enw.pdf&isFutureVersion=true&contentDisposition=attachment. Verification: Overview (25.6 Tbps, 400GbE, leaf and spine roles); Key Features (VSX, VSX Live Upgrade, BGP-EVPN "in data center and campus networks", 5Bpps); Standard Features ("Layer 3 campus designs"); Configuration Information (CX 9300S 32p QSFP28 100G 8p QSFP-DD 400G); Technical Specifications (9300S-32C8D, 16 Tbps).


[25] "HPE Networking CX10000 Switch Series," data sheet, HPE, a00119682enw. [Online]. Available: https://www.hpe.com/psnow/doc/a00119682enw (accessed 2026-12-02). Verification: overview ("data center network-server edge", DPU, "AMD Pensando").


[26] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-02). Verification: "CX Switches" table (Platform, Minimum Firmware, Supported Switch Persona(s)); the fabric persona table in "Single Fabric Designs" gives the same platforms by place in the network.


[27] "AOS-CX 10.18 MPLS Guide," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.18.xxxx/HTML/MPLS/index.html (accessed 2026-12-04). Verification: the AOS-CX documentation portal (https://arubanetworking.hpe.com/techdocs/AOS-CX/help_portal/Content/home.htm) maps the MPLS Guide to the 6400 and 8360 platforms only; selecting 6300, 8100, 8325 or 9300 offers no MPLS Guide.


[28] "AOS-CX Feature Pack Types and Supported Features," AOS-CX 10.14 Feature Pack Deployment Guide, HPE Aruba Networking, 2024. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.14/HTML/feature-pack/Content/licenseguide/fp-typ-usg.htm (accessed 2026-12-04). Verification: Table 1, "Features Supported by Each Feature Pack Type" (native enterprise features; 6300, 6400 and 8xxx/9xxx advanced feature packs); container footnote.

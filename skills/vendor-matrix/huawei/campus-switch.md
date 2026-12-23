# Huawei CloudEngine S Campus Switches

**Scope: CloudEngine S series campus switches, V600R026C00** [1], [2], positioned by the
High-Quality 10 Gbps CloudCampus Solution V100R026C00 [3]. This file ranks the series by
level so a design can pick the right one for each layer. It has three independent ladders:
chassis switches, enterprise fixed switches, and industrial switches. See the
[Huawei hub](huawei.md) for other product lines; data center CloudEngine switches are in
[cloudengine.md](cloudengine.md).

Campus S series runs V600, not the V300 train of the data center CE series.

## Reading a model name

Fixed-switch names follow one scheme [1], for example S5735-L24P4X-A-V2:

| Part | Meaning |
|---|---|
| S | S series switch |
| 1st digit | Role: 3 = mid-range access, 5 = high-end access, 6 = aggregation |
| 7 | Enterprise network |
| 3rd and 4th digits | Sub-series. The 3rd digit is the generation (S5755 is newer than S5735); the 4th separates products of one generation |
| Industry letter (optional) | I = industrial or extended-temperature, R = weak-current room, E = education, S = channel distribution (S5731S-L) |
| H / S / L | Level type: H = high-level, S = standard, L = lightweight. Each letter makes a separate series: S5735-L-V2, S5735-S-V2 and S5735I-H-V2 are three series |
| Port fields | Counts and types of downlink and uplink ports |
| Function suffix | Z = pluggable cards, E = independent stack ports, N = DIN rail, RU = remote unit, T = hardware trust module (HTM), Q = natural cooling, HT = twin-engine |
| Power suffix | A or D = sold with an AC or DC power module; empty = pluggable power modules |
| Version suffix | V2 = different software platform from the non-V2 model of the same series; TV2 = V2 with HTM |

The S1731I naming table defines only the industrial (I) and lightweight (L) values [1].

**The level letter ranks models only within one generation.** S3710-H is the least capable series in
the library despite its H, and S5755-S outranks S5735-S-V2 (see the feature gates under
[Access](#access)).

## Chassis ladder

| Level | Family | Chassis | Architecture | Documented role | Baseline position |
|---|---|---|---|---|---|
| Top | S16700 | S16700-4, S16700-8 | MPU (MPUA) + separate SFUs | Core of a large three-layer campus [2] | Core for the largest builds, 30,000 to 100,000 clients, with MPUA and X1E cards [3] |
| High | S12700H | S12700H-4, S12700H-8 (4 or 8 LPU slots) | MPU (MPUA) + separate SFUs, Clos, 1:1 forwarding units | Core or aggregation of a high-end campus [4] | Recommended core for 10,000 to 30,000 clients; aggregation in large builds [3] |
| Mid | S8700 | S8700-4, S8700-6, S8700-10 (2, 4 or 8 LPUs) | SRU: one board for control and switching | Aggregation of a large enterprise campus, core of a small or medium one; native AC for up to 5,000 APs (1,000 on S8700-4) [5] | S8700-6/10 with SRUEX5 or SRUFX5 as a "restricted" alternative to S12700H; S8700-6 with SRUEX1 as core in cloud-managed baselines; S8700-4 with SRUD at the access layer [3] |

**Experience assurance hardware.** The S12700H and S8700 take a high-quality experience
assurance card (LSX700VSX1E0, LSG700VSX1E0) and PEN interface cards; the S16700 has neither
[2], [4], [5].

### S8700 control boards

The SRU sets what an S8700 can do [5]:

| Chassis | SRUs | Limits |
|---|---|---|
| S8700-4 | SRUDX0, SRUDX1, SRUDX2 (SRUDX200) | No application identification, experience assurance, AQM, signature database update or iFlow on any SRU. SRv6 and packet event need SRUDX1 or SRUDX200. MPLS needs SRUDX0 or SRUDX1 |
| S8700-6 | SRUEX1, SRUEX2, SRUEX5 | MPLS needs SRUEX1 or SRUEX5 |
| S8700-10 | SRUFX1, SRUFX5 | No SRU-specific limits |

In the SRU name, the extended flag (00, X1, X5) separates cards of one type, T means clock
and HTM, and H means HTM without clock [5]. SRUEX1 and SRUFX1 come in Standard (T0) and
Enhanced (T1) editions [5].

### S12700H and S16700 cards

On the S12700H, every LPU is X1E, and the SFUs (SFUA for -4, SFUG for -8) carry 2 × 100GE
service ports [4]. Feature restrictions are mostly about card fit: M-LAG, MPLS, URPF and VBST
need MPUA, X1E or PEN cards and the matching SFU; PoE needs the multi-GE PoE++ cards
(LSX7M24VX1E1, LSX7M48VX1E0, LSX7M48VX1E1) or PEN cards [4].

The S16700 has one MPU (MPUA), switch fabric units of the X1 and X2 classes, and three LPU
classes [2]. In an LPU name, X is the card series, the digit the card generation, and E the
enhanced edition [2].

| Class | Port range |
|---|---|
| X1S | GE, 10GE, 40GE (one 40GE card also runs 6 × 100GE) [2] |
| X1E | 10GE to 100GE [2] |
| X2E | 10GE/25GE to 100GE, and the only 400GE card (LSH7D18DX2E0) [2] |

S16700 feature support barely depends on card class: only 1588v2 requires X1E or X2E cards,
and MACsec has no hardware table [2]. Card class appears instead in scale limits, for
example an X2E card has 1192 × 8 VOQ resources, 8 per port [2].

### Feature gates

All three families support the native AC, VXLAN, M-LAG, SRv6, MPLS, VPLS and CSS [2], [4],
[5]. The rows list the features that differ; an empty cell means the family's library lists
no support.

| Feature | S8700 [5] | S12700H [4] | S16700 [2] |
|---|---|---|---|
| 1588v2 |  | ✓ | ✓ |
| Application identification | ✓ except S8700-4 | ✓ |  |
| Experience assurance | ✓ except S8700-4 | ✓ |  |
| AQM | ✓ except S8700-4 | ✓ |  |
| iFlow | ✓ except S8700-4 | ✓ |  |
| Signature database update | ✓ except S8700-4 | ✓ |  |
| PoE | ✓ | ✓ |  |
| UAL | ✓ | ✓ |  |
| Net Assistant | ✓ | ✓ |  |
| Intelligent simplified campus network | ✓ | ✓ |  |

The S16700 is the high-capacity core; experience assurance stays on the S12700H and S8700.
Compared with the fixed S6730-H-V2, the S8700 adds AQM, iFlow, PoE and CSS clustering in
place of stacking, and lacks 1588v2 and unauthorized access prevention [1], [5].

## Distribution and core

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): distribution (D) and core
(C) are split by switching capacity, D below 3 Tbps and C at 3 Tbps or more. Capacity is that
of the largest model, in both directions; Huawei datasheets give it as "device/system", and
the device value is used [6].

| Level | Series | Capacity | Ports | Baseline position |
|---|---|---|---|---|
| D | S6750-S | 1.42 Tbps (S6750-S16X10Y2CZ) [7] | 10GE SFP+, 25GE SFP28, 40GE/100GE QSFP28 (S6750-S16X10Y2CZ) [1] | Aggregation [3] |
| D | S6730-S-V2 | 2.16 Tbps (S6730-S48X6Q-V2) [6] | 10GE SFP+, 40GE/100GE QSFP28; 100GE needs an RTU licence [1] | Aggregation [3] |
| C | S6730-H-V2 | 3.6 Tbps (S6730-H48Y6C-V2) [8] | 25GE SFP28, 40GE/100GE QSFP28 [1] | Aggregation; core in baselines of 5,000 clients or fewer [3] |
| C | S6750-H | 7.2 Tbps (S6750-H36C) [9] | 36 × 40GE/100GE QSFP28 (S6750-H36C) [9]; 10GE SFP+ with 40GE/100GE QSFP28 (S6750-H48X8C) [1] | Aggregation; core in baselines of 5,000 clients or fewer [3] |
| C | S6780-H | 14.4 Tbps (S6780-H4Z) [10] | Four card slots; cards with 10GBASE-T, 10GE SFP+, 25GE SFP28, 40GE QSFP, 100GE QSFP28 or 400GE QSFP-DD ports [1] | Aggregation; core in baselines of 5,000 clients or fewer [3] |

### Feature gates

The rows list the features that differ between the D and C series; the other 152
features in the library's per-feature tables are common to all five, among them VXLAN,
M-LAG, MPLS, VPLS and CAPWAP. An empty cell means the library lists no support [1].

| Feature | S6750-S | S6730-S-V2 | S6730-H-V2 | S6750-H | S6780-H |
|---|---|---|---|---|---|
| Application Identification | ✓ | ✓ | ✓ |  |  |
| Experience Assurance | ✓ | ✓ | ✓ |  |  |
| Signature Database Update | ✓ | ✓ | ✓ |  |  |
| iFlow | ✓ |  |  |  |  |
| SmartAD | ✓ |  |  |  |  |
| 1588v2 |  |  | ✓ | ✓ | ✓ |
| AP Management |  |  | ✓ | ✓ | ✓ |
| Hotspot 2.0 |  |  | ✓ | ✓ | ✓ |
| IoT Interoperability |  |  | ✓ | ✓ | ✓ |
| Roaming |  |  | ✓ | ✓ | ✓ |
| RRM |  |  | ✓ | ✓ | ✓ |
| SSID Management |  |  | ✓ | ✓ | ✓ |
| Wireless Location |  |  | ✓ | ✓ | ✓ |
| WLAN Bridge |  |  | ✓ | ✓ | ✓ |
| WLAN Multicast |  |  | ✓ | ✓ | ✓ |
| WLAN Operation and Maintenance Monitoring |  |  | ✓ | ✓ | ✓ |
| WLAN QoS |  |  | ✓ | ✓ | ✓ |
| WLAN Reliability |  |  | ✓ | ✓ | ✓ |
| WLAN Security |  |  | ✓ | ✓ | ✓ |
| WLAN Service Survival |  |  | ✓ | ✓ | ✓ |
| WLAN STA Management |  |  | ✓ | ✓ | ✓ |
| Zero-Roaming Distributed Wi-Fi |  |  | ✓ | ✓ | ✓ |

MPLS on S6750-S and S6730-S-V2 needs the L-MPLS-S67 licence; on the H series it is not under
licence control [1].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): the tier (A1 to A3) comes
from the series' features, the speed (1G, 2.5G/5G, 10G) from each model's downlink ports.
Capacity is the device value of the largest model at that speed [6].

The A3 series are those the VXLAN configuration precautions list: S5755-S, S5755-H and
S5732-H-V2; S5735-S-V2 and S5735-L-V2 are not listed [1]. S3710-H has no OSPF (see the
feature gates below).

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | S3710-H (104 Gbps) [11] | S5735-L-V2, 1G models (224 Gbps) [12] | S5755-S, 1G models (596 Gbps) [13] |
|  |  | S5735-S-V2, 1G models (224 Gbps) [14] | S5732-H-V2, H44S4X6QZ (648 Gbps) [15] |
|  |  |  | S5755-H, 1G models (696 Gbps) [16] |
| 2.5G/5G |  | S5735-L-V2, 2.5G models: J, HJ, PN (not stated) [1] | S5755-S, 2.5G models: N, UN (740 Gbps) [13] |
|  |  | S5735-S-V2, 2.5G models: J, HJ, PN (not stated) [1] | S5755-H, 2.5G models: N, UN, J, J8T (1.04 Tbps) [17] |
| 10G |  |  | S5732-H-V2, H24S4X6QZ (608 Gbps; RTU) [15] and UM models (not stated; RTU) [1] |
|  |  |  | S5755-H, 10G models: UM, HB, H24UTM (1.96 Tbps; RTU) [18] |

- Speeds are per model, from the model pages [1]: J = 2.5GE SFP; HJ = 2.5GE SFP bundled
  with PoE ports; N, UN and PN = 2.5GBASE-T; J8T = 24 × 2.5GE SFP and 8 × 1G;
  UM = multi-GE up to 10G, sold as a "2.5G bundle" with "optional RTU upgrade" to 5G and
  10G (RTU = right-to-use licence); S5755-H24HB2Y2CZ has 16 × 10GE SFP+ and 8 × 25GE SFP28
  bundled ports; S5755-H24UTM4X4Y2C has 12 × 1G, 12 × 10G and 4 × 10GE SFP+ downlinks.
  The 24 GE SFP ports of S5732-H24S4X6QZ reach 10GE with an RTU licence; the 44-port model
  has no such licence [1], [15].
- "Not stated": the datasheets that cover the S5735 2.5G models and the S5732-H-V2 UM
  models have no download link on e-file.huawei.com, and the model pages give no switching
  capacity.

Series details. Baseline positions come from the CloudCampus networking baselines [3].

| Tier | Series | Baseline position |
|---|---|---|
| A1 | S3710-H | Not in the baselines; product description gives small enterprise campus access [1] |
| A2 | S5735-L-V2 | Basic and Standard wired access [3] |
| A2 | S5735-S-V2 | Basic and Standard wired access [3] |
| A3 | S5755-S | Wired access; supports SAC (application identification) "with a lower cost" than the H models [3] |
| A3 | S5732-H-V2 | Wireless and Premium access; required where experience assurance must measure CAPWAP traffic [3] |
| A3 | S5755-H | Wireless and Premium access; required where experience assurance must measure CAPWAP traffic [3] |
| Not placed | S5731-L, S5751-L (models end in -RUA) | Remote units: port extension of an access switch acting as central switch [1], [3] |

**Variants.** The weak-current room (R) models list fewer features than their base
series: S5735R-S-V2 lacks 1588v2, network slicing, terminal identification and unauthorized
access prevention, and S5735R-L-V2 also lacks all IP multicast [1]. The feature tables do
not list any education (E) series, although the naming table still defines the letter [1].

### Ports and PoE

One row per series and access level: a series whose models fall on different speeds has one
row per speed, as in the access matrix. S3710-H comes from its datasheet [11], the S5700
series from the model pages [1]. In the port columns, ✓ means at least one model of the row
has the port type and an empty cell means no model does; RJ45 columns go by a port's top
speed, licence upgrades included. Each PoE column covers the models whose highest class it
is: PoE+ 802.3at (30 W), PoE++ 802.3bt (60 W or 90 W); no model stops at 802.3af. A cell reads
**budget(n)**: the largest "Available PoE Power" of such a model with its best power
module configuration, and n = the "Maximum Number of Ports (Fully Loaded)" the model page
gives at that class for that budget. An n below the port count means the model cannot
power every port at full class [1].

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 10G (multi-GE) | GE SFP | 2.5GE SFP | 10GE SFP+ | 25GE SFP28 | PoE+ 30 W | PoE++ 60 W | PoE++ 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A1-1G | S3710-H | ✓ |  |  |  |  |  |  | 400W(13) |  |  | GE |
| A2-1G | S5735-L-V2 | ✓ |  | ✓ | ✓ | ✓ | ✓ |  | 846W(28) | 247W(4) | 247W(2) | 10GE |
|  | S5735R-L-V2 | ✓ |  | ✓ |  |  |  |  | 846W(28) |  | 125W(1) | 10GE |
|  | S5735-S-V2 | ✓ |  |  | ✓ | ✓ | ✓ |  | 1680W(48) |  | 2880W(32) | 10GE |
|  | S5735R-S-V2 | ✓ |  |  |  | ✓ | ✓ |  | 1680W(48) |  |  | 10GE |
| A2-2.5G/5G | S5735-L-V2 |  | ✓ |  |  | ✓ |  |  | 828W(27) |  |  | 10GE |
|  | S5735-S-V2 |  | ✓ |  |  | ✓ |  |  | 1680W(48) |  | 1728W(19) | 10GE |
| A3-1G | S5755-S | ✓ |  |  |  | ✓ | ✓ |  | 1680W(48) |  | 2880W(32) | 25GE |
|  | S5732-H-V2 |  |  |  | ✓ |  |  |  |  |  |  | 40GE |
|  | S5755-H | ✓ |  | ✓ |  |  | ✓ |  | 1680W(48) | 2870W(47) | 1640W(18) | 100GE |
| A3-2.5G/5G | S5755-S |  | ✓ |  |  |  |  |  |  |  | 2872W(31) | 25GE |
|  | S5755-H | ✓ | ✓ |  |  | ✓ |  |  |  |  | 2823W(31) | 100GE |
| A3-10G | S5732-H-V2 |  |  | ✓ | ✓ |  |  |  |  |  | 1687W(18) | 100GE |
|  | S5755-H | ✓ |  | ✓ |  |  | ✓ | ✓ |  |  | 2667W(29) | 100GE |
| Not placed | S5731-L, S5731S-L (RU) | ✓ |  |  |  |  |  |  | 131W(4) | 83W(1) |  | GE |
|  | S5751-L, S5751R-L (RU) | ✓ | ✓ |  |  |  |  |  | 400W(13) |  | 125W(1) | 10GE |

Notes [1]:

- PoE cells, source models, in row order: S5735-L48P4XE-A-V2, S5735-L24LU8S4XE-QA-V2 and
  S5735-L16P2UM2X-QA-V2; S5735R-L48P4X-A-V2 and S5735R-L16LP2UM2X-QA-V2; S5735-S48P4XE-V2
  and S5735-S48U4XE-V2; S5735R-S48P4X-V2; S5735-L48PN4XE-A-V2; S5735-S48PN4XE-V2 and
  S5735-S24HJ4XE-V2; S5755-S48P8Y and S5755-S48U8Y; S5755-H48P4Y2CZ, S5755-H48U4Y2CZ and
  S5755-H48UTM4X4Y2C; S5755-S48UN8YZ; S5755-H48UN4Y2CZ; S5732-H24UM4Y2CZ-V2;
  S5755-H48UM4Y2CZ; S5731-L8P2ST-RUA and S5731-L4P2HW-RUA; S5751-L24P2J-RUA and
  S5751-L4LP8UN2X-RUA. The fixed-budget RU and small S5735 models state one built-in budget
  and the ports it powers per class. The S5755-H48U4Y2CZ and -H48UN4Y2CZ pages give two port
  counts for the same budget in different power module rows (48 and 47 at 60 W; 32 and 31 at
  90 W); the table uses the lower, which matches budget ÷ class.
- Every 10GE copper port is a multi-GE port (100M/1G/2.5G/5G/10G); no model has fixed-rate 10GBASE-T
  ports. On S5732-H-V2 and S5755-H, 5GE or 10GE needs an RTU licence. On S5735-L-V2 and S5735R-L-V2
  a few 16-port models have two of them, and those two carry the 90 W PoE.
- 10GE SFP+ downlinks are secondary ports next to the main access ports, never the main
  ports, except on the hybrid model S5755-H24HB2Y2CZ (16 × 10GE SFP+ and 8 × 25GE SFP28,
  bundled with PoE++ connectors). S5755-H UTM models and S5755-S HT models have four. On
  S5735-L-V2, S5735-S-V2, S5735R-S-V2 and S5755-S models with an eight-port 2.5GE SFP block
  (8J in the name), that block can run instead as two 10GE SFP+ ports. All other 10GE SFP+
  ports in the S5700 series are uplinks.
- S5735-L-V2 and S5735-S-V2 have hybrid models (HJ, HS) whose 2.5GE or GE SFP ports are
  bundled with PoE electrical ports.
- S5755-S has 2.5GE SFP only as the eight-port secondary block next to its RJ45 ports.
- The "LP" and "LU" port codes mean PoE with a low total budget, as low as 32 W on the
  smallest remote units.

Mixed-port models: a minority of fast downlinks next to 1G ports, so that a few Wi-Fi 6E or
Wi-Fi 7 access points get multigigabit links without an all-multigigabit switch. They keep
the 1G speed of their tier [1]:

- S5755-H48UTM4X4Y2C: 12 × 10G and 4 × 10GE SFP+ next to 36 × 1G.
- S5735-L-V2, S5735-S-V2 and S5755-S models with an eight-port 2.5GE SFP block (8J in the
  name) next to 24 or 48 × 1G, for example S5735-L24T8J4XE-A-V2 and S5755-S24P8J8YZ.
- S5735-L16P2UM2X-QA-V2 and S5735R-L16LP2UM2X-QA-V2: two multi-GE ports next to 16 × 1G.

### Feature gates

The rows list the features that differ between the access series, in tier order; the other
115 features in the library's per-feature tables are common to all six. An empty cell
means the library lists no support [1]. S5755-H lists every feature of the other access
series [1].

| Feature | S3710-H | S5735-L-V2 | S5735-S-V2 | S5755-S | S5732-H-V2 | S5755-H |
|---|---|---|---|---|---|---|
| IP Multicast Basics |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| IPv4 Multicast Route Management |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| IPv6 Multicast Route Management |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| IPv6 over IPv4 Tunnel |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| IPv6 PIM |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| MLD |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| MSDP |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| **OSPF** (A2 gate) |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| OSPFv3 |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| PIM |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| RIP |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| RIPng |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Routing Policy |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Terminal Identification |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Tunnel Management |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Unauthorized access prevention |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| BGP |  |  | ✓ | ✓ | ✓ | ✓ |
| BGP4+ |  |  | ✓ | ✓ | ✓ | ✓ |
| IS-IS |  |  | ✓ | ✓ | ✓ | ✓ |
| Load Balancing |  |  | ✓ | ✓ | ✓ | ✓ |
| MBGP |  |  | ✓ | ✓ | ✓ | ✓ |
| 1588v2 |  |  | ✓ |  | ✓ | ✓ |
| Application Identification |  |  |  | ✓ | ✓ | ✓ |
| Experience Assurance |  |  |  | ✓ | ✓ | ✓ |
| GRE |  |  |  | ✓ | ✓ | ✓ |
| IP Multicast over VXLAN |  |  |  | ✓ | ✓ | ✓ |
| IPv4 over IPv6 Tunnel |  |  |  | ✓ | ✓ | ✓ |
| M-LAG |  |  |  | ✓ | ✓ | ✓ |
| NetStream |  |  |  | ✓ | ✓ | ✓ |
| Packet Event |  |  |  | ✓ | ✓ | ✓ |
| Rosen MVPN |  |  |  | ✓ | ✓ | ✓ |
| SAID |  |  |  | ✓ | ✓ | ✓ |
| Segment Routing IPv6 |  |  |  | ✓ | ✓ | ✓ |
| Signature Database Update |  |  |  | ✓ | ✓ | ✓ |
| **VXLAN** (A3 gate) |  |  |  | ✓ | ✓ | ✓ |
| iFlow |  |  |  | ✓ |  | ✓ |
| SmartAD |  |  |  | ✓ |  | ✓ |
| AP Management |  |  |  |  | ✓ | ✓ |
| CAPWAP |  |  |  |  | ✓ | ✓ |
| Hotspot 2.0 |  |  |  |  | ✓ | ✓ |
| IoT Interoperability |  |  |  |  | ✓ | ✓ |
| MPLS Basics |  |  |  |  | ✓ | ✓ |
| MPLS LDP |  |  |  |  | ✓ | ✓ |
| MPLS QoS |  |  |  |  | ✓ | ✓ |
| MPLS TE |  |  |  |  | ✓ | ✓ |
| Roaming |  |  |  |  | ✓ | ✓ |
| RRM |  |  |  |  | ✓ | ✓ |
| SSID Management |  |  |  |  | ✓ | ✓ |
| VPLS |  |  |  |  | ✓ | ✓ |
| VPWS |  |  |  |  | ✓ | ✓ |
| Wireless Location |  |  |  |  | ✓ | ✓ |
| WLAN Bridge |  |  |  |  | ✓ | ✓ |
| WLAN Multicast |  |  |  |  | ✓ | ✓ |
| WLAN Operation and Maintenance Monitoring |  |  |  |  | ✓ | ✓ |
| WLAN QoS |  |  |  |  | ✓ | ✓ |
| WLAN Reliability |  |  |  |  | ✓ | ✓ |
| WLAN Security |  |  |  |  | ✓ | ✓ |
| WLAN Service Survival |  |  |  |  | ✓ | ✓ |
| WLAN STA Management |  |  |  |  | ✓ | ✓ |
| Zero-Roaming Distributed Wi-Fi |  |  |  |  | ✓ | ✓ |
| Monitoring interface |  |  |  |  |  | ✓ |

Licences: VXLAN is not under licence control on the device [1], but the enhanced VXLAN function
works only after the iMaster NCE-Campus automatic virtual network management licence or an N1
Advanced package is loaded [3]. The S5755-S and S5755-H datasheets likewise list VXLAN, with free
mobility and endpoint plug-and-play, under N1 Advanced, not under N1 Basic or Foundation [13], [16].
The switch library's multicast-over-VXLAN page also says a VXLAN licence is installed and activated
before delivery [1].

**Native AC.** The fixed series with AP Management, S5732-H-V2 and S5755-H here and
S6730-H-V2, S6750-H and S6780-H in [Distribution and core](#distribution-and-core), each
manage up to 1,024 APs: AP IDs run from 0 to 1023 [1], and the data sheets give "1K" [8],
[9], [10], [15], [16]. The S5732-H-V2 data sheet covers the all-optical models only; the
library lists the multi-GE models (S5732-H24UM4Y2CZ-V2, S5732-H48UM4Y2CZ-V2) among the
native AC hosts as well [1].

- Without a licence a switch manages 16 APs; AP resource licences raise the number up to
  the maximum [1], [10], [16]. The licence control items list S57 and S67 packs of 1, 32,
  64 and 512 APs; the library's licence FAQ names packs of 16, 64, 128 and 512 [1].
- In a stack the master's licence sets the number. After a master/standby switchover it
  falls back to 16 unless a licence with the serial numbers of both members is loaded
  within the 60-day trial period [1].
- The native AC and M-LAG are mutually exclusive on these series (see
  [Solution restrictions by series](#solution-restrictions-by-series)), so a switch hosting
  the AC is made redundant by stacking.

## Industrial ladder

Industrial models are a separate line: eight features are listed only for industrial
series, and no industrial series supports VXLAN, M-LAG or SAC [1]. Industrial series come in
two generations, S5735I and the newer S5755I [1].

| Level | Series | Capability |
|---|---|---|
| Unmanaged | S1731I-L | No web-based or SNMP-based management [1] |
| L, two modes | S5731I-L | Web management mode by default; in simplified management mode it acts as an RU of a central switch [1] |
| L | S5735I-L-V2 | Same feature list as S5735-L-V2 [1] |
| S | S5735I-S-V2 | S5735-S-V2 features plus PROFINET, MRP, IEC 61850, IEC 101/104 conversion, serial-interface transparent transmission and monitoring interface [1] |
| S | S5755I-S | S5735I-S-V2 features plus SmartAD, without tunnel management, IPv6 over IPv4 tunnel and policy association [1] |
| H | S5735I-H-V2 | S5735I-S-V2 features plus HSR and TSN [1] |
| H | S5755I-H | S5755I-S features plus HSR, TSN and PRP; the only series with PRP [1] |

S1731I-L and S5731I-L appear in none of the library's per-feature tables [1]. S5755I models have GE
RJ45 or GE SFP access ports with six or eight 10GE SFP+ ports; PoE models reach 802.3bt 90 W [1].

The industrial ladder joins the enterprise ladder at the S5735 generation: I-L equals
S5735-L-V2, and S5735I-S-V2 and S5735I-H-V2 are supersets of S5735-S-V2 [1]. S5755I-S is
not a superset of S5755-S: it lacks VXLAN, M-LAG and SAC [1]. A plant-floor switch cannot
be a VXLAN fabric edge node.

## Solution restrictions by series

The CloudCampus solution adds these series rules [3]:

- S5735-L-V2 and S5735-S-V2 do not support in-band flow measurement (iPCA) for CAPWAP
  tunnel-encapsulated packets, so experience visualization is unavailable for tunnel
  forwarding; use S5755-H, S5732-H-V2 or S5755-S, or local forwarding.
- S5735-L-V2 and S5735-S-V2 do not support SAC; for application identification at the
  access layer the guide advises S5755-S. See [Application recognition](#application-recognition).
- S5735-L-V2 and S5735-S-V2 acting as authentication access points do not support
  unauthorized access prevention.
- Unauthorized access prevention is supported only on fixed switches, not modular ones.
- Modular switches are recommended with high-quality boards for application
  identification. SAC on high-quality boards works in a stack, not in M-LAG or dual-border
  scenarios. Fixed switches do not take high-quality boards.
- On the H series fixed switches, M-LAG and the native AC are mutually exclusive [1]. Stack
  and M-LAG cannot be deployed together [1].

## Wired policy enforcement

The switch's part of micro segmentation (free mobility); how groups travel and where policy is
enforced across products is in
[campus-solution.md](campus-solution.md#wired-policy-enforcement).

- **Free mobility** is not under licence control on the switch [1]; NCE-Campus needs its own
  licence for it, see [nce-campus.md](nce-campus.md#licensing).
- **No IP-Group subscription on the S5735 class.** S5735-L-V2, S5735-S-V2, their R and I variants,
  S5735I-H-V2, S3710-H, S5755I-H and S5755I-S support only dynamic user groups; NCE-Campus cannot
  deliver security groups to them by subscription (V600R026C00) [1]. They cannot enforce between
  users they did not authenticate; an edge, aggregation or core switch does it.
- **Policy association** (an extended node enforcing for the edge node that authenticates), series on
  V600 [3]: S3710-H, S5735-L-V2, S5735-S-V2, S5735I-S-V2, S5735I-L-V2, S5732-H-V2, S5755-H, S6730-H-V2,
  S6750-H, S6750-S, S8700 and S16700, among the series in this file. The list does not name
  S5755-S, S6730-S-V2, S6780-H or S12700H. Its use in a VXLAN campus has an open conflict, see
  [campus-solution.md](campus-solution.md#open-items).

## Security

The switch's part of the campus Security sections, for the CloudEngine S series on V600R026C00 [1]
in the CloudCampus solution with iMaster NCE-Campus V300R026C00 [3]. None of the features below is
under switch licence control [1]. For terminal identification, unauthorized access prevention and
SmartAD, the switch reports to iMaster NCE-Campus, which shows the events and sends the blocking
action back. The iMaster NCE-Campus side (client identification and anti-spoofing, unauthorized
client handling, SmartAD deployment) is in [nce-campus.md](nce-campus.md#security), the AP side in
[campus-wlan.md](campus-wlan.md#security).

### Endpoint authentication

All fixed and industrial series in this file support 802.1X, MAC address and Portal authentication; the
RADIUS server is normally iMaster NCE-Campus ([nce-campus.md](nce-campus.md#endpoint-authentication)).

**Methods on a port** [1]:
- **802.1X with MAC address bypass.** The switch tries 802.1X first and falls back to the MAC
  address after it times out: for ports that may see PCs or printers. On ports with printers only,
  use MAC authentication alone, which is faster.
- **802.1X and MAC together (wired).** Passing either one is enough.
- **MAC-prioritized Portal.** The MAC address is tried first, then the login page.
- **Where.** 802.1X works on Layer 2 ports and Eth-Trunks only, MAC and Portal also on VLANIF
  interfaces. Never enable NAC on a port and on the VLANIF interface of its VLAN: users come online
  without access.

**Several hosts on one port** [1]:

| Mode | Behaviour |
|---|---|
| multi-authen (default) | Each host authenticates and gets its own rights |
| multi-share | The first host opens the port for all. No group, rate, voice VLAN, DSCP or redirect authorization, and not on VLANIF interfaces |
| single-terminal, single-voice-with-data | One host, or one phone and one PC; required for host MACsec |

A Layer 2 switch between the hosts and the port must tunnel the 802.1X packets [1].

**Rights without a successful login** [1]. The switch holds a separate setting for each state, and
falls back to the next when one is missing: server down, authentication failed, before
authentication (pre-connection).
- **Server down.** Users online keep their rights if reauthentication is disabled for that state;
  users who return can get their last rights (*last-authorization*).
- **For a rollout,** the pre-connection rights take the place of a monitor or low-impact mode: start
  wide, then narrow them. The guide defines no named access modes.
- **Wireless 802.1X** on the native WAC has none of this; see
  [campus-wlan.md](campus-wlan.md#endpoint-authentication).

**Authorization** [1]:
- An ACL by number wins over a downloaded ACL; a downloaded ACL wins over a UCL group. A redirect ACL
  wins over both for wired users.
- 128 rules per ACL or downloaded ACL.
- Do not authorize a VLAN to devices with a static address after MAC authentication: they do not ask
  for a new address.

**Transport and other vendors:**
- **RADIUS over TLS** does not appear in the switch library, and iMaster NCE-Campus supports RadSec
  only with WACs and APs [1], [3]. Protect RADIUS from switches with the management network, or
  IPsec across a WAN.
- **Cisco ISE or ClearPass as server.** For MAC authentication, set service-type 10 and the
  calling-station-id format XX-XX-XX-XX-XX-XX. IPv6 users cannot use Cisco ISE central web
  authentication [1].

### Endpoint identification

**Terminal identification** [1]:
- **What it does.** The switch extracts passive fingerprints from endpoint traffic and
  reports them to the controller; the identification result comes from the controller, not
  from the switch.
- **Series.** The per-feature table lists the fixed series S5735-L-V2, S5735-S-V2, S5755-S,
  S5732-H-V2, S5755-H, S6730-S-V2, S6730-H-V2, S6750-S, S6750-H and S6780-H, and the
  industrial S5735I-L-V2, S5735I-S-V2, S5735I-H-V2, S5755I-S and S5755I-H. The chassis
  S8700, S12700H and S16700 support it too [2], [4], [5]. See the access [feature gates](#access).
- **Limits.** The only PCs identified are Windows and Apple PCs. Endpoints with static
  addresses give no DHCP fingerprint. The service stops
  when CPU usage stays above 80% for one minute and resumes below 70%. On S5735-L-V2,
  S5735-S-V2 and the S5735I and S5755I series, traffic that matches DHCP or HTTP
  fingerprint collection loses the uplink CAR, uplink statistics and priority re-marking of its NAC
  authorization; authentication itself is not affected.

iMaster NCE-Campus identifies the clients from these fingerprints and runs client
anti-spoofing on the result; see
[nce-campus.md](nce-campus.md#endpoint-identification). A dumb endpoint cloned by one of
the same type is caught by [SmartAD](#threat-containment) instead.

### Infrastructure device authentication

**Unauthorized access prevention (UAP)** [1]:
- **What it detects.** Three types, on the access port:
  - **Hub** (an unmanaged switch counts): several IP and MAC addresses on one port. In
    enhanced mode the switch sends ARP probes and flags a port whose ARP replies reach
    twice its requests, which catches cloned endpoints with the same IP, MAC and OS.
  - **Router**: an initial TTL other than 128, 64, 255 or 32, several TTLs in one flow, or
    an operating system that keeps changing in HTTP User-Agent and DNS.
  - **Wi-Fi sharing**: the same User-Agent and DNS checks; a hotspot or proxy masks the TTL.
- **Handling.** The switch reports to iMaster NCE-Campus, which blocks the client or shuts
  the port; see [nce-campus.md](nce-campus.md#infrastructure-device-authentication).
- **Series.** The per-feature table lists the same fixed and industrial series as terminal
  identification and no chassis series [1]; the solution further excludes S5735-L-V2 and
  S5735-S-V2 when they act as authentication points [3] (see
  [Solution restrictions by series](#solution-restrictions-by-series)).
- **Placement.** Enable it on the switch the endpoints connect to: hub detection raises
  false alarms on a switch not directly connected to the endpoints, and router and Wi-Fi
  sharing detection cannot work across a Layer 3 device [1]. The interfaces iMaster
  NCE-Campus excludes from detection are in
  [nce-campus.md](nce-campus.md#infrastructure-device-authentication).
- **Ports facing APs.** With direct forwarding, do not enable hub detection on them (false
  alarms); with tunnel forwarding, nothing behind the AP can be detected [1].
- **Limits.** Only endpoints that send HTTP, TCP-SYN or DNS traffic are judged. Unauthorized
  endpoints that run only Ubuntu or Android are not identified. Endpoints
  running VMs or simulators can be misjudged, rooted or reflashed rogue routers can evade
  detection, and a rogue router's own background traffic can show as Wi-Fi sharing. On
  S5735-L-V2, S5735-S-V2 and the S5735I and S5755I series, traffic matching UAP loses the
  uplink CAR, uplink statistics and priority re-marking of its NAC authorization, and
  packet capture takes the traffic it matches out of UAP [1].

### Link encryption

MACsec needs no licence. From V600R024C10 it is in the base software; before that it is a separate
package [1].

**Hardware** [1], [2], [4], [5]. It is a property of the port, not of the optical module:

| Series | MACsec ports |
|---|---|
| S5755-H, S5755-S, S6750-S, S5755I-H, S5755I-S | All or most panel ports; on several S5755-S models only six of the eight 25GE ports |
| S5732-H-V2, S6730-H-V2 | Panel ports and cards, on most models; S6730-H6FX4Y2CZ-V2 on cards only |
| S6750-H | Part of the ports; some 100GE ports exclude others |
| S6780-H | Card ports; the working mode decides which slots get full coverage |
| S5735-L-V2, S5735-S-V2, S5735I-S-V2 | A few models only: the compact 14- and 16-port ones and the multi-GE ones, not the common 24- and 48-port GE models |
| S8700, S12700H | Main control or fabric board ports and X1E cards; some GE cards on part of the ports |
| S16700 | One X1S, one X1E and the X2E cards, on part of the ports |

S6730-S-V2, S3710-H, S5735I-L-V2 and S5735I-H-V2 are not in the table, so check the model before you
plan encrypted uplinks from S5735 access switches.

**Switch to switch** [1]:
- **Keys.** A pre-shared CAK and CKN on both ends; the guide describes no EAP-based keying between
  switches.
- **Ciphers.** GCM-AES-128 and -256, with and without XPN. SM4 on S6750-H, S6780-H, S5755-S,
  S5755I-H and S5755I-S.
- **Failure behaviour.** Must-secure by default: no traffic until MKA succeeds. Use should-secure
  while rolling out.
- **Eth-Trunk.** The guide says that a MACsec port cannot join an Eth-Trunk, in its rules for links that
  cross intermediate devices; see [Open items](#open-items) for direct links. Intermediate devices must
  tunnel the MKA packets.
- **On a live link,** set the encryption mode to none on both ends, bring up MKA, then change it to
  normal: this shortens the interruption.

**Host to switch** [1]:
- **Keys** come from 802.1X. Only GCM-AES-128, in single-terminal or single-voice-with-data mode,
  with the host directly connected or behind a phone.
- **Client.** The guide recommends Cisco AnyConnect 5.1.2.42 or 4.6.02074;
  [HiSec Endpoint](hisec-endpoint.md#endpoint-authentication) documents no MACsec.
- **Series.** The S8700 lists it too [5]. The S12700H and S16700 precautions mention only device to
  device [2], [4].

**Switch to AP:** a static CAK, with should-secure on the switch; see
[campus-wlan.md](campus-wlan.md#link-encryption).

### First-hop security

All fixed and industrial series support DHCP snooping (IPv4 and IPv6), dynamic ARP inspection (DAI),
IP source guard (IPSG), ND snooping, IPv6 RA guard, SAVI and port security, without a licence [1].
The mapping to the standards is in
[first-hop-security.md](../../techniques/first-hop-security.md#cross-vendor--variants).

- **One binding table.** DHCP snooping fills it; IPSG and DAI check against it. Hosts with a static
  address need a static entry, or both drop their traffic [1].
- **Trust.** All ports are untrusted by default. Mark the uplink toward the DHCP server as trusted;
  ND snooping needs its own trusted port, and then drops RAs from all others [1].
- **IPSG before the table exists** drops all forwarded IP traffic. Turn on DHCP snooping, wait for
  the leases to renew, check the table, then turn on IPSG [1].

**In a fabric** [1]:

| Feature | VXLAN | M-LAG | VRRP |
|---|---|---|---|
| DHCP snooping | On the access side of the edge node, in the BD. With a distributed gateway, relay and snooping on the same device | Entries can be synchronized | Not supported |
| DAI | Configure it in the BD; it does not check ARP inside the tunnel | — | — |
| IPSG | — | IPv6 not supported | — |
| ND snooping | Documented for the centralized gateway only; see [Open items](#open-items) | Not supported | Not supported |
| Port security | Not on ports facing the VXLAN network | Works; the two members can hold different addresses | — |

An empty cell means that the precautions state no limit. With VXLAN from core to aggregation, put
these features on the Layer 2 access switches, the first device that sees the host.

### Threat containment

**SmartAD (Smart Anomaly Detection)** [1]:
- **What it does.** For dumb IP endpoints only (printers, IP phones, cameras), not smart
  terminals. The switch learns a traffic baseline (mean and variance of bytes up and down
  and of flows) and an access-relationship baseline (destinations, ports, protocols). It
  adopts a baseline when it scores above 95% against the last training day, then infers on
  the switch and reports anomaly events by telemetry. iMaster NCE-Campus groups them as
  DDoS, ransomware or malware, intranet penetration, or data leakage.
- **Terminal anti-spoofing.** The solution's Terminal Anti-Spoofing concept describes this
  switch-side function for a dumb terminal, such as a printer, whose MAC or IP address an
  attacker has copied: the switch learns the real terminal's traffic, judges the copy's
  traffic abnormal and isolates it [3]. The switch documents it in its SmartAD
  Configuration chapter [1]. It differs from iMaster NCE-Campus
  [client anti-spoofing](nce-campus.md#endpoint-identification), which compares identified
  types.
- **Handling.** From iMaster NCE-Campus the administrator sends an ACL block, port
  shutdown, MAC blacklist or RADIUS CoA to the switch; marking a false positive corrects
  the switch's baseline.
- **Series.** S5755-S, S5755-H, S5755I-S, S5755I-H and S6750-S; the per-feature table lists
  no other series. See the access [feature gates](#access).
- **Licence.** None on the switch [1]; per-interface detection cannot be enabled without the
  required licence on iMaster NCE-Campus [3]. That licence is the function item
  "Management License, AI Terminal Abnormal Detecting, Per Device". It comes only inside the
  N1 CloudCampus Advanced and Advanced non-VXLAN packages and the matching Foundation to
  Advanced upgrades, for the S57XX-H, S57XX-S and S67XX-S series, not in Foundation; the
  S57XX-S packages that carry it apply to S5755-S. N1 packages are activated on iMaster
  NCE-Campus, not on the switch [1].
- **Prerequisites.** SAC flow-table reporting every 10 s and ARP snooping [1]. The
  iMaster NCE-Campus deployment (detection objects, address ranges, event handling) is in
  [nce-campus.md](nce-campus.md#threat-containment).
- **Limits.** No traffic inside tunnels (VXLAN, CAPWAP, L2TP, GRE); no load balancing
  (M-LAG, ECMP); no wireless dumb endpoints that roam between access switches; no
  time-of-day thresholds. A DHCP address change makes normal lateral traffic look abnormal.
  Running it on access and aggregation switches gives an endpoint two models, of which
  iMaster NCE-Campus keeps the lower-end switch's. A stack switchover loses up to 1 hour of
  training data and a model migration up to 1 day [1].

## Application experience

The switch's part, for V600R026C00. None of it needs a licence on the switch [1].

### Application recognition

The switch compares traffic with a signature database (SA-SDB) and with your own applications, which
win over the predefined ones [1].

| Function | Fixed switches [1] | S8700 [5] | S12700H [4] | S16700 [2] |
|---|---|---|---|---|
| Application recognition | S5755-S, S5755-H, S5732-H-V2, S6730-S-V2, S6730-H-V2, S6750-S | S8700-6, S8700-10 with the experience assurance card | With the card | — |
| iPCA 2.0, loss and delay by address and port | All series | ✓ | ✓ | ✓ |
| iPCA 2.0 by application | The six series above | S8700-6, S8700-10, with SRUEX1, SRUEX5, SRUFX1 or SRUFX5 | ✓ | — |
| iFlow, quality of TCP flows | S5755-H, S6750-S; S5755-S without the loss rate | S8700-6, S8700-10 | ✓ | — |
| AQM, simulated tests to a server | — | S8700-6, S8700-10 with the card | With the card | — |
| Packet Event, reasons for drops | The six series, S6750-H, S6780-H | ✓; S8700-4 needs SRUDX1 or SRUDX200 | ✓ | ✓ |

How the methods differ is in [campusinsight.md](campusinsight.md#application-quality).

- **Where to enable it.** On the ports towards the clients; enabled elsewhere, CampusInsight shows
  the direction of the traffic reversed [1].
- **Restart.** Recognition needs another resource mode: *large-flow* on S6730-H-V2, S5732-H-V2 and
  S12700H, *large-route* on S5755-H and S5755-S, and by card on the S8700 [3]. The switch must
  restart. Check the table sizes of that mode against the design.
- **NetStream too.** S5732-H-V2, S6730-H-V2 and S6730-S-V2 count traffic per application only with
  NetStream on the port [1]. NetStream and sFlow exclude each other on one switch [1].
- **What it does not see** [1]: traffic inside tunnels (GRE, MPLS, SRv6, IPsec, CAPWAP with DTLS),
  fragments, anything but TCP and UDP, and flows whose two directions take different paths. It is
  made for internet applications, not for traffic between hosts on the LAN; define your own
  applications for those, with one rule for the source and one for the destination.
- **Not with M-LAG.** Experience assurance and M-LAG exclude each other [1], [4], [5]. A dual-homed
  core that must recognise applications has to be a stack or CSS.
- **Chassis.** One card per standalone chassis, and one in each member of a CSS; with one missing,
  traffic passes without recognition [4]. Traffic sent through the card gets no iPCA loss or delay
  figures [4], [5].
- **Keep the database current.** Huawei advises weekly updates; databases from before Aug. 20, 2024
  do not load [1].

### Classification and marking

Defaults of the fixed switches without any QoS configuration [1]:

| Step | Default |
|---|---|
| Arriving, forwarded at Layer 2 | Trusts 802.1p; an untagged packet gets the port priority, 0 |
| Arriving, forwarded at Layer 3 | Trusts DSCP |
| Leaving | 802.1p rewritten from the internal priority; DSCP left as it is |
| VXLAN encapsulation | Inner DSCP kept; **outer DSCP set to 0** |

| DSCP | Internal priority | Queue |
|---|---|---|
| 0 to 7 | BE | 0 |
| 8 to 15 | AF1 | 1 |
| 16 to 23 | AF2 | 2 |
| 24 to 31 | AF3 | 3 |
| 32 to 39 | AF4 | 4 |
| 40 to 47 | EF | 5 |
| 48 to 55 | CS6 | 6 |
| 56 to 63 | CS7 | 7 |

- **PCs and phones on access ports.** An access switch forwards at Layer 2, so the DSCP of an
  untagged packet has no effect until you set `trust dscp` on the port. On the S5735 class, S3710-H,
  S5755I-H and S5755I-S, a port priority does not act on untagged packets either; they stay in queue
  0 [1].
- **Copy the DSCP into the VXLAN header.** With the default, the fabric nodes after the edge switch
  queue all overlay traffic as best effort, since they trust the outer DSCP.
  `qos phb marking dscp disable` on the NVE interface copies the original DSCP to the outer header. It exists on
  S5732-H-V2, S5755-H, S5755-S, S6730-H-V2, S6730-S-V2, S6750-H, S6750-S, S6780-H [1] and on the
  chassis [2], [4], [5]. Do not enable `qos phb marking dscp` on the outgoing interface at the same
  time, since it changes the outer value again [1].
- **Marking by application.** Experience assurance remarks the 802.1p or DSCP of a recognised
  application [1].

### Queuing and scheduling

- **Eight queues per port, all strict priority by default** [1]. A busy high queue can then starve
  the ones below. Huawei calls strict priority for some queues and weights (WDRR) for the rest the
  common setup; for example queues 5 to 7 strict, and queues 0 to 4 weighted. Limit what may enter
  the strict queues.
- **S6750-H, S6780-H, S8700-6 with SRUEX5 and S8700-10 with SRUFX5**: bandwidth guaranteed to a
  queue is always served with strict priority; weights share out the rest [1], [5].
- **WRED is off** by default [1]. On S5755-H and S6750-S it cannot run together with burst buffering
  [1].
- **Bursts.** Where many ports send to one, change the burst mode from *standard*; the port then
  copes better with bursts [1].
- **Network slices** reserve bandwidth between switches for one application or VLAN [3]:
  - Needs V600 on all switches. The bandwidth stays unused when the application is quiet, unless you set
    preemptive mode.
  - By application: only with Wi-Fi 6 APs and direct forwarding, not for IPv6, and with an S8700
    with the experience assurance card as core for the downlink. On the chassis with the card,
    slicing switches off application-based marking (SRUEX5, SRUFX5 and S12700H) [4], [5].
  - For a fixed room or a few conference systems, VLAN-based slices are the simpler choice.

### Application policy

Application-based policies come from NCE-Campus; see [nce-campus.md](nce-campus.md#application-policy).

## Open items

- **SmartAD licence for the S5755I series.** The switches support SmartAD, but no N1 package
  in the V600R026C00 licence control items names the S5755I-S or S5755I-H, so the licence that
  enables it on iMaster NCE-Campus is not documented [1]. See
  [Threat containment](#threat-containment).
- **MKA version.** The library does not say which MKA version the switches run [1]. It matters
  between vendors; see [macsec.md](../../techniques/macsec.md#cross-vendor--variants). POC check:
  bring up MACsec with the other vendor's switch and read the version in the EAPOL-MKA packets.
- **MACsec on Eth-Trunk members.** The rule against it is written for links across intermediate
  devices, but ends with a general statement [1]. Uplinks of a stack are normally Eth-Trunks, so
  test it before you plan encrypted uplinks: apply a MACsec profile to the members of a trunk
  between two directly connected switches.
- **ND snooping with a distributed gateway.** The precautions describe VXLAN support for the centralized
  gateway scenario only [1]. POC check: send a forged RA and a forged NA from an edge node port and see
  whether another host on the same subnet receives them.

## References

[1] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Get to Know the Product > Hardware Description > Chassis > Naming Conventions; > Chassis Overview; port speeds and PoE: > [series] > [model] (Overview, Description row; and the PoE power table that gives ports per 802.3at/802.3bt level); > S5731I-L > S5731I-L8T2S2XN (98012423); > S5755I-H and > S5755I-S model pages. Get to Know the Product > Product Description > S3700 Product Description > Application Scenarios. Per-feature series lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1), for example > VXLAN Configuration > VXLAN Configuration > Configuration Precautions for VXLAN and > High Availability Configuration > M-LAG Configuration > Configuration Precautions for M-LAG; > Configuration Precautions for PRP. Native AC: Configuration > CLI Configuration Guide > WLAN-AC (Native AC) Configuration > AP Management Configuration > Configuration Precautions for AP Management (Hardware Requirements, Table 1); References > Command Reference > Command Reference > WLAN > AP Management Configuration Commands > ap-id (WLAN view), AP ID range; Installation > License Usage Guide > License Control Items > Conventional License Control Items (AP Resource License rows); > License FAQs > How Can I Expand the AP Management Capacity of a Device? and > How Many APs Can Connect to a Stack?. Security: Configuration > CLI Configuration Guide > User Access and Authentication Configuration > UAP Configuration > Understanding UAP; > Configuration Precautions for Unauthorized access prevention (Hardware Requirements, Feature Requirements); > Terminal Identification Configuration > Configuration Precautions for Terminal Identification; Configuration > CLI Configuration Guide > Security Configuration > SmartAD Configuration > Overview of SmartAD; > Understanding SmartAD > SmartAD Architecture and > Implementation; > Configuration Precautions for SmartAD; free mobility: Configuration > CLI Configuration Guide > User Access and Authentication Configuration > Free Mobility Configuration (note at the top of the chapter); > Configuration Precautions for Free Mobility; Installation > License Usage Guide > License Types > N1 License (Precautions for Using N1 Software Packages); > License Control Items > N1 License Control Items (function items and Applicable series of each package). Confirmed Dec. 1, 2026; native AC items Dec. 5, 2026; Security and free mobility items Dec. 17 and 23, 2026. Endpoint authentication, link encryption and first-hop security: Configuration > CLI Configuration Guide > User Access and Authentication Configuration > NAC Configuration > Understanding NAC (Pre-connection State, NAC Bypass Mechanism, Understanding Multi-mode Authentication); > Configuration Precautions for NAC (Tables 1 and 2); > Configuring Multi-mode Authentication; Security Configuration > MACsec Configuration (Configuration Precautions for MACsec, Table 1; Default Settings; Enabling Device-to-Client MACsec; Modifying MACsec Parameters); > IPSG Configuration, > Port Security Configuration, and, in the IP addresses and services chapters, DHCP Snooping, ND Snooping, ARP Security, IPv6 RA Guard and SAVI Configuration (Understanding and Configuration Precautions of each). Confirmed Dec. 23, 2026. Application experience: Configuration > CLI Configuration Guide > Security Configuration > Application Identification Configuration > Configuration Precautions for Application Identification; > QoS Configuration > Experience Assurance Configuration > Configuration Precautions for Experience Assurance; > Priority Mapping Configuration > Default Settings for Priority Mapping (Table 1 to Table 6) and Configuration Precautions for Priority Mapping; > Congestion Avoidance and Congestion Management > Default Settings and Configuration Precautions; > VXLAN Configuration > Understanding VXLAN > VXLAN QoS; > Native-IP IFIT, iFlow, Packet Event, NetStream and sFlow chapters > Configuration Precautions; Command Reference > QoS > qos phb marking dscp disable. Confirmed Dec. 23, 2026.







[2] "CloudEngine S16700 Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613065). Verify in: Get to Know the Product > Hardware Description > Cards > Card Introduction > Card Classification; > Card Naming Conventions. Get to Know the Product > Product Description > S16700 Product Description > Application Scenario. Per-feature chassis and card lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature]. Confirmed Dec. 1, 2026; terminal identification Dec. 23, 2026. MACsec: > Security Configuration > MACsec Configuration > Configuration Precautions for MACsec (Table 1), confirmed Dec. 23, 2026. Application experience: > Native-IP IFIT and Packet Event chapters > Configuration Precautions; Command Reference > QoS > qos phb marking dscp disable. Confirmed Dec. 23, 2026.







[3] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VLAN Networking), (VXLAN Networking) and Cloud Managed Campus Network > Deployment Wizard > [networking baseline] > Recommended Models (Table 1) and its notes, for example > Distributed VXLAN Networking and Deployment Wizard > Deployment Wizard: Distributed Gateway + VXLAN Deployed Across Core and Aggregation Layers (Stacking) > [V600-Basic] 5K Clients: S67 + S67 + S57 + Native WAC + Wi-Fi 6/7. Security: Learn About Solutions > Knowledge and Concepts > Terminal Anti-Spoofing > Interaction Process for Terminal Anti-Spoofing?; Solution Deployment Guide > Cloud Managed Campus Network > Deployment Guide > Security Deployment > Deploying SmartAD > Configuring SmartAD > Deployment Process of SmartAD (Table 1). VXLAN licence: License Usage Guide > Commercial License > Global Perpetual License Usage Guide in the On-Premises Scenario (N1 Mode) > License Control Item (Basic software). Policy association: NCE Function Configuration Guide > VXLAN Fabric Network Management > Managing VXLAN Fabric Networks > Configuring Access Management (Feature Requirements). Confirmed Dec. 1, 2026; Security items Dec. 17, 2026; VXLAN licence and policy association Dec. 23, 2026. RadSec: NCE Function Configuration Guide > Admission Management > Access Authentication Networking (Tables 1 and 2), confirmed Dec. 23, 2026. Application experience: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > Experience Assurance Deployment > Configuring Application Identification (resource modes); > Configuring Application Analysis > Configuring VLAN-based Network Slicing (V600) and Configuring Application Identification-based Network Slicing (V600) (Precautions). Confirmed Dec. 23, 2026.







[4] "CloudEngine S12700H Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613062). Verify in: Get to Know the Product > Product Description > S12700H Product Description > Product Characteristics; > Application Scenarios. Get to Know the Product > Hardware Description > Chassis > Chassis Naming Conventions; > Cards > Card Introduction > Card Classification; > Card Naming Conventions; > Value-added service card; > PEN Interface Card. Per-feature chassis and card lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1). Confirmed Dec. 1, 2026; terminal identification Dec. 23, 2026. MACsec: > Security Configuration > MACsec Configuration > Configuration Precautions for MACsec (Table 1), confirmed Dec. 23, 2026. Application experience: > Application Identification, Experience Assurance, AQM, iFlow, Packet Event, Native-IP IFIT and Congestion Management chapters > Configuration Precautions; Command Reference > QoS > qos phb marking dscp disable. Confirmed Dec. 23, 2026.







[5] "CloudEngine S8700 Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613066). Verify in: Get to Know the Product > Product Description > S8700 Product Description > Product Characteristics; > Application Scenarios. Get to Know the Product > Hardware Description > Chassis > Chassis Naming Conventions; > Cards > Card Introduction > Card Classification; > Card Naming Conventions; > MPU; > Value-added service card; > PEN Interface Card. Per-feature chassis and SRU lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1), for example > Configuration Precautions for Application Identification, for M-LAG and for Segment Routing IPv6. Confirmed Dec. 1, 2026; terminal identification Dec. 23, 2026. MACsec: > Security Configuration > MACsec Configuration > Configuration Precautions for MACsec (Table 1), confirmed Dec. 23, 2026. Application experience: > Application Identification, Experience Assurance, AQM, iFlow, Packet Event, Native-IP IFIT and Congestion Management chapters > Configuration Precautions; Command Reference > QoS > qos phb marking dscp disable. Confirmed Dec. 23, 2026.







[6] "Huawei CloudEngine S6730-S-V2 Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bba550180e9e4a07a8e46a7e222eb730/M3T1A590N1245129584197791830/Huawei%20CloudEngine%20S6730-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model and the note "The value before the slash (/) refers to the device's switching capability, while the value after the slash (/) means the system's switching capability".







[7] "Huawei CloudEngine S6750-S Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/7fbd3d5ba8754b7989d7bc66b0be786e/M3T1A590N1089494133801136181/Huawei%20CloudEngine%20S6750-S%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model.







[8] "Huawei CloudEngine S6730-H-V2 Series 25GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8036f31e691e4211950452c4f13298f5/M3T1A590N1245130265539485950/Huawei%20CloudEngine%20S6730-H-V2%20Series%2025GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6730-H48Y6C-V2 "3.6Tbps/4.8Tbps"; "Functions and Features", Wireless management (integrated WLAN AC), "Total number of managed APs: 1K" (checked 2026-12-05).







[9] "Huawei CloudEngine S6750-H Series 100GE Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/1b3e12e7dd55479aa64f2f5a4163e773/M3T1A590N1245128794186534962/Huawei%20CloudEngine%20S6750-H%20Series%20100GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6750-H36C "7.2Tbps/ 8Tbps"; specifications table, Wireless management (integrated WLAN AC), "Total number of managed APs: 1K" (checked 2026-12-05).







[10] "Huawei CloudEngine S6780-H Series Switches Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/d70e835898464d71880f0f6d782bfb4f/M3T1A590N1245128500458700904/Huawei%20CloudEngine%20S6780-H%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S6780-H4Z "14.4Tbps /16Tbps"; "Product Features and Highlights", "can manage up to 1K APs" and the note "can manage 16 APs by default" (checked 2026-12-05).





[11] "Huawei CloudEngine S3710-H Series Switches Datasheet," Huawei, PDF dated Dec. 18, 2024. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/a59001ba2f5a44b7944b26fc33565ab2/M3T1A590N1076187032751476831/Huawei%20CloudEngine%20S3710-H%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model, value before the slash.







[12] "Huawei CloudEngine S5735-L-V2 Series Switches Datasheet," Huawei, PDF dated June 11, 2026. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/3806582b8d6846818d595b690a272f06/M3T1A590N1271837154208620578/Huawei%20CloudEngine%20S5735-L-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model; covers the 1G models only.







[13] "Huawei CloudEngine S5755-S Series Switches Datasheet," Huawei, PDF dated June 22, 2026. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/881498e112f741a09826786d0ad404b8/M3T1A590N1275925482383409279/Huawei%20CloudEngine%20S5755-S%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances": 596 Gbps for the 48-port 1G models with an extended slot, 740 Gbps for S5755-S48N8YZ and -S48UN8YZ.







[14] "Huawei CloudEngine S5735-S-V2 Series Switches Datasheet," Huawei, PDF dated Apr. 15, 2025. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/1c4b2b20575c42ed8622b01adf1d0a25/M3T1A669N1119024565120610372/Huawei%20CloudEngine%20S5735-S-V2%20Series%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model.







[15] "Huawei CloudEngine S5732-H-V2 Series All-Optical Switches Datasheet," Huawei, PDF dated Nov. 17, 2025. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/f868fd821084416eae127984ea826e49/M3T1A590N1197230241557717177/Huawei%20CloudEngine%20S5732-H-V2%20Series%20All-Optical%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", switching capacity per model; "Functions and Features", Wireless management (integrated WLAN AC), "Total number of managed APs: 1K" (checked 2026-12-05).







[16] "Huawei CloudEngine S5755-H Series High-Quality Gigabit Switches Datasheet," Huawei, PDF dated Mar. 29, 2026. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/87cefff9bac646c6b1541ad3f827260d/M3T1A590N1245127033589965043/Huawei%20CloudEngine%20S5755-H%20Series%20High-Quality%20Gigabit%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", 696 Gbps for the 48-port models; product overview, native AC "can manage 1,024 APs" and the note "can manage 16 APs by default" (checked 2026-12-05).







[17] "Huawei CloudEngine S5755-H Series High-Quality 2.5GE Optical Switches Datasheet," Huawei, PDF dated Mar. 29, 2026. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/ac1f2d1d042a4848b3c0c8bd72f12b05/M3T1A590N1245331966541078605/Huawei%20CloudEngine%20S5755-H%20Series%20High-Quality%202_5GE%20Optical%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S5755-H48J4Y2CZ 1.04 Tbps.







[18] "Huawei CloudEngine S5755-H Series High-Quality Multi-GE Switches Datasheet," Huawei, PDF dated June 11, 2026. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/fc04f714c5b94b70812485ce6c831a9c/M3T1A590N1271839247071973466/Huawei%20CloudEngine%20S5755-H%20Series%20High-Quality%20Multi-GE%20Switches%20Datasheet.pdf (accessed 2026-12-04). Verification: "Models and Appearances", S5755-H48UM4Y2CZ "48 ×10/100M/1/2.5/5/10G Base-T", 1.96 Tbps.

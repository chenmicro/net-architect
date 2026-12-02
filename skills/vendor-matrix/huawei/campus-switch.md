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

**The level letter ranks models only within one generation.** S3710-H is the least
capable series in the library despite its H, and S5755-S outranks S5735-S-V2 (see
[Feature gates](#feature-gates)).

## Chassis ladder

| Level | Family | Chassis | Architecture | Features | Documented role | Baseline position |
|---|---|---|---|---|---|---|
| Top | S16700 | S16700-4, S16700-8 | MPU (MPUA) + separate SFUs | 166 | Core of a large three-layer campus [2] | Core for the largest builds, 30,000 to 100,000 clients, with MPUA and X1E cards [3] |
| High | S12700H | S12700H-4, S12700H-8 (4 or 8 LPU slots) | MPU (MPUA) + separate SFUs, Clos, 1:1 forwarding units | 175 | Core or aggregation of a high-end campus [4] | Recommended core for 10,000 to 30,000 clients; aggregation in large builds [3] |
| Mid | S8700 | S8700-4, S8700-6, S8700-10 (2, 4 or 8 LPUs) | SRU: one board for control and switching | 174 | Aggregation of a large enterprise campus, core of a small or medium one; native AC for up to 5,000 APs (1,000 on S8700-4) [5] | S8700-6/10 with SRUEX5 or SRUFX5 as a "restricted" alternative to S12700H; S8700-6 with SRUEX1 as core in cloud-managed baselines; S8700-4 with SRUD at the access layer [3] |

The feature count is the number of the library's per-feature Configuration Precautions
pages; each family's page set lists only its own chassis [2], [4], [5].

**Feature differences between families.** All three support the native AC, VXLAN, M-LAG,
SRv6, MPLS, VPLS and CSS [2], [4], [5]. The S12700H has every S8700 feature plus 1588v2 [4],
[5]. The S16700 lists no feature the S12700H lacks, and lacks application identification,
experience assurance, AQM, PoE, iFlow, signature database update, UAL, Net Assistant and the
intelligent simplified campus network [2], [4]: it is the high-capacity core, and
experience assurance stays on the S12700H and S8700.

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

## Enterprise fixed-switch ladder

Layer positions come from the networking baselines of the CloudCampus solution [3]. The
feature count is the number of the product library's per-feature "Configuration
Precautions" hardware tables, 184 in all, that list the series [1].

| Layer | Level | Series | Features | Baseline position |
|---|---|---|---|---|
| Aggregation | H | S6730-H-V2, S6750-H, S6780-H | 172, 169, 169 | Aggregation; core in baselines of 5,000 clients or fewer [3] |
| Aggregation | S | S6750-S, S6730-S-V2 | 157, 155 | Aggregation [3] |
| Access | H | S5755-H, S5732-H-V2 (multi-GE) | 176, 173 | Wireless and Premium access; required where experience assurance must measure CAPWAP traffic [3] |
| Access | S (new generation) | S5755-S | 151 | Wired access; supports SAC (application identification) "with a lower cost" than the H models [3] |
| Access | S | S5735-S-V2 | 137 | Basic and Standard wired access [3] |
| Access | L | S5735-L-V2 | 131 | Basic and Standard wired access [3] |
| Small-site access | H (old generation) | S3710-H | 115 | Not in the baselines; product description gives small enterprise campus access [1] |
| Remote units | L | S5731-L, S5751-L (models end in -RUA) | — | Port extension: an access switch acting as central switch connects RUs [1], [3] |

**Variants.** The weak-current room (R) models list fewer features than their base
series: S5735R-S-V2 lacks 1588v2, network slicing, terminal identification and unauthorized
access prevention, and S5735R-L-V2 also lacks all IP multicast [1]. The feature tables do
not list any education (E) series, although the naming table still defines the letter [1].

### Ports and PoE

The table covers the S5700 series. In the port columns, ✓ means at least one model of the
series has the port type and an empty cell means no model does; RJ45 columns go by a
port's top speed. Each PoE column covers the models whose ports deliver that class: PoE+
802.3at (30 W), PoE++ 802.3bt (60 W or 90 W); no model stops at 802.3af. A cell reads
**budget(n)**: the largest "Available PoE Power" of such a model with its best power
module configuration, and n = the "Maximum Number of Ports (Fully Loaded)" the model page
gives at that class for that budget. An n below the port count means the model cannot
power every port at full class [1].

| Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 10G (multi-GE) | GE SFP | 2.5GE SFP | 10GE SFP+ | 25GE SFP28 | PoE+ 30 W | PoE++ 60 W | PoE++ 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S5731-L, S5731S-L (RU) | ✓ |  |  |  |  |  |  | 131W(4) | 77W(1) |  | GE |
| S5751-L, S5751R-L (RU) | ✓ | ✓ |  |  |  |  |  | 400W(13) |  | 125W(1) | 10GE |
| S5735-L-V2 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |  | 846W(28) | 247W(4) | 247W(2) | 10GE |
| S5735R-L-V2 | ✓ |  | ✓ |  |  |  |  | 846W(28) |  | 125W(1) | 10GE |
| S5735-S-V2 | ✓ | ✓ |  | ✓ | ✓ | ✓ |  | 1680W(48) |  | 2880W(32) | 10GE |
| S5735R-S-V2 | ✓ |  |  |  |  | ✓ |  | 1680W(48) |  |  | 10GE |
| S5755-S | ✓ | ✓ |  |  | ✓ | ✓ |  | 1680W(48) |  | 2880W(32) | 25GE |
| S5755-H | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ | 1680W(48) | 2870W(47) | 2823W(31) | 100GE |
| S5732-H-V2 |  |  | ✓ | ✓ |  |  |  |  |  | 1687W(18) | 100GE |

Notes [1]:

- PoE cells, source models: S5731-L8P2ST-RUA and S5731-L4P2HW-RUA; S5751-L24P2J-RUA and
  S5751-L4LP8UN2X-RUA; S5735-L48P4XE-A-V2, S5735-L24LU8S4XE-QA-V2 and
  S5735-L16P2UM2X-QA-V2; S5735R-L48P4X-A-V2 and S5735R-L16LP2UM2X-QA-V2; S5735-S48P4XE-V2
  and S5735-S48U4XE-V2; S5755-S48P8Y and S5755-S48U8Y; S5755-H48P4Y2CZ, S5755-H48U4Y2CZ and
  S5755-H48UN4Y2CZ; S5732-H24UM4Y2CZ-V2. The fixed-budget RU and small S5735-L models give
  one built-in figure. The S5755-H48U4Y2CZ and -H48UN4Y2CZ pages give two port counts for
  the same budget in different power module rows (48 and 47 at 60 W; 32 and 31 at 90 W);
  the table uses the lower, which matches budget ÷ class.
- Every 10GE copper port is a multi-GE port (100M/1G/2.5G/5G/10G); no model has
  fixed-rate 10GBASE-T ports. On S5732-H-V2 and S5755-H, 5GE or 10GE needs an RTU licence. On S5735-L-V2 and S5735R-L-V2 a few 16-port models have two of them, and those
  two carry the 90 W PoE.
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

## Industrial ladder

Industrial models are a separate line: eight features are listed only for industrial
series, and no industrial series supports VXLAN, M-LAG or SAC [1]. Industrial series come in
two generations, S5735I and the newer S5755I [1].

| Level | Series | Features | Capability |
|---|---|---|---|
| Unmanaged | S1731I-L | — | No web-based or SNMP-based management [1] |
| L, two modes | S5731I-L | — | Web management mode by default; in simplified management mode it acts as an RU of a central switch [1] |
| L | S5735I-L-V2 | 131 | Same feature list as S5735-L-V2 [1] |
| S | S5735I-S-V2 | 143 | S5735-S-V2 features plus PROFINET, MRP, IEC 61850, IEC 101/104 conversion, serial-interface transparent transmission and monitoring interface [1] |
| S | S5755I-S | 141 | S5735I-S-V2 features plus SmartAD, without tunnel management, IPv6 over IPv4 tunnel and policy association [1] |
| H | S5735I-H-V2 | 145 | S5735I-S-V2 features plus HSR and TSN [1] |
| H | S5755I-H | 144 | S5755I-S features plus HSR, TSN and PRP; the only series with PRP [1] |

The feature count uses the same 184 tables as the enterprise ladder; S1731I-L and S5731I-L
appear in none of them [1]. S5755I models have GE RJ45 or GE SFP access ports with six or
eight 10GE SFP+ ports; PoE models reach 802.3bt 90 W [1].

The industrial ladder joins the enterprise ladder at the S5735 generation: I-L equals
S5735-L-V2, and S5735I-S-V2 and S5735I-H-V2 are supersets of S5735-S-V2 [1]. S5755I-S is
not a superset of S5755-S: it lacks VXLAN, M-LAG and SAC [1]. A plant-floor switch cannot
be a VXLAN fabric edge node.

## Feature gates

Features gained at each step, in two tables: access switches (S3700 and S5700), then
aggregation and core switches (S6700 and the chassis families). The two are different
roles, not one ladder [1], [2], [4], [5].

### Access

| Step | Features gained |
|---|---|
| S3710-H → S5735-L-V2 | OSPF, OSPFv3, RIP, RIPng, routing policy, IP multicast (PIM, MSDP, MLD), tunnel management, IPv6 over IPv4 tunnel, terminal identification, unauthorized access prevention |
| S5735-L-V2 → S5735-S-V2 | BGP, BGP4+, MBGP, IS-IS, load balancing, 1588v2 |
| S5735-S-V2 → S5755-S | VXLAN, IP multicast over VXLAN, M-LAG, SRv6, GRE, IPv4 over IPv6 tunnel, Rosen MVPN, NetStream, iFlow, packet event, SAID, application identification, experience assurance, SmartAD |
| S5755-S → S5755-H | Native AC (AP management, roaming, RRM and the rest of WLAN), zero-roaming distributed Wi-Fi, wireless location, 1588v2, monitoring interface |

Gaps between series [1]:

- S5755-H is the only H series that lists SmartAD, iFlow and the monitoring interface.
  PoE is listed for S5755-H and S5732-H-V2 only.

### Aggregation and core

| Step | Features gained |
|---|---|
| S5755-S → S6750-S | MPLS (LDP, TE, QoS), VPLS, VPWS, CAPWAP |
| S6730-H-V2 → S8700 (chassis) | AQM, iFlow, PoE, and CSS clustering in place of stacking. It lacks 1588v2 and unauthorized access prevention, which S6730-H-V2 has. On S8700-4 the SRU drops application identification, experience assurance, AQM, signature database and iFlow [1], [5] |
| S8700 → S12700H | 1588v2; separate MPU and switch fabric units (Clos) instead of the combined SRU [4], [5] |
| S12700H ↔ S16700 | The S16700 lists no feature the S12700H lacks. It lacks application identification, experience assurance, AQM, PoE, iFlow, signature database update, UAL, Net Assistant, the intelligent simplified campus network, PEN cards and the experience assurance card [2], [4] |

Gaps between series [1]:

- S6750-H and S6780-H lack application identification and experience assurance, which
  S6730-H-V2, S5755-H and S5732-H-V2 have.
- S6730-S-V2 lacks SmartAD and iFlow of S6750-S.

## Solution restrictions by series

The CloudCampus solution adds these series rules [3]:

- S5735-L-V2 and S5735-S-V2 do not support in-band flow measurement (iPCA) for CAPWAP
  tunnel-encapsulated packets, so experience visualization is unavailable for tunnel
  forwarding; use S5755-H, S5732-H-V2 or S5755-S, or local forwarding.
- S5735-L-V2 and S5735-S-V2 do not support SAC; for application identification at the
  access layer the guide advises S5755-S.
- S5735-L-V2 and S5735-S-V2 acting as authentication access points do not support
  unauthorized access prevention.
- Unauthorized access prevention is supported only on fixed switches, not modular ones.
- Modular switches are recommended with high-quality boards for application
  identification. SAC on high-quality boards works in a stack, not in M-LAG or dual-border
  scenarios. Fixed switches do not take high-quality boards.
- On the H series fixed switches, M-LAG and the native AC are mutually exclusive [1]. Stack
  and M-LAG cannot be deployed together [1].

## References

[1] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063, login required). Verify in: Get to Know the Product > Hardware Description > Chassis > Naming Conventions; > Chassis Overview; port speeds and PoE: > [series] > [model] (Overview, Description row; and the PoE power table that gives ports per 802.3at/802.3bt level); > S5731I-L > S5731I-L8T2S2XN (98012423); > S5755I-H and > S5755I-S model pages. Get to Know the Product > Product Description > S3700 Product Description > Application Scenarios. Per-feature series lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1), for example > VXLAN Configuration > VXLAN Configuration > Configuration Precautions for VXLAN and > High Availability Configuration > M-LAG Configuration > Configuration Precautions for M-LAG; > Configuration Precautions for PRP. Confirmed Dec. 1, 2026.

[2] "CloudEngine S16700 Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613065, login required). Verify in: Get to Know the Product > Hardware Description > Cards > Card Introduction > Card Classification; > Card Naming Conventions. Get to Know the Product > Product Description > S16700 Product Description > Application Scenario. Per-feature chassis and card lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature]. Confirmed Dec. 1, 2026.

[3] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669, login required). Verify in: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VLAN Networking), (VXLAN Networking) and Cloud Managed Campus Network > Deployment Wizard > [networking baseline] > Recommended Models (Table 1) and its notes, for example > Distributed VXLAN Networking and Deployment Wizard > Deployment Wizard: Distributed Gateway + VXLAN Deployed Across Core and Aggregation Layers (Stacking) > [V600-Basic] 5K Clients: S67 + S67 + S57 + Native WAC + Wi-Fi 6/7. Confirmed Dec. 1, 2026.

[4] "CloudEngine S12700H Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613062, login required). Verify in: Get to Know the Product > Product Description > S12700H Product Description > Product Characteristics; > Application Scenarios. Get to Know the Product > Hardware Description > Chassis > Chassis Naming Conventions; > Cards > Card Introduction > Card Classification; > Card Naming Conventions; > Value-added service card; > PEN Interface Card. Per-feature chassis and card lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1). Confirmed Dec. 1, 2026.

[5] "CloudEngine S8700 Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613066, login required). Verify in: Get to Know the Product > Product Description > S8700 Product Description > Product Characteristics; > Application Scenarios. Get to Know the Product > Hardware Description > Chassis > Chassis Naming Conventions; > Cards > Card Introduction > Card Classification; > Card Naming Conventions; > MPU; > Value-added service card; > PEN Interface Card. Per-feature chassis and SRU lists: Configuration > CLI Configuration Guide > [feature chapter] > Configuration Precautions for [feature] (Hardware Requirements, Table 1), for example > Configuration Precautions for Application Identification, for M-LAG and for Segment Routing IPv6. Confirmed Dec. 1, 2026.

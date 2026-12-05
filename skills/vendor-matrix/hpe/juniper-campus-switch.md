# HPE Juniper Networking Campus Switches

**Scope: HPE Juniper Networking EX switches still on sale, checked Dec. 3, 2026, plus the
series whose end of life is announced.** Those announced series stay in this file even
where Juniper names a replacement, because customers still run them. The file groups the
series by lifecycle, because Juniper states a forwarding ASIC for the EX9200 only (see
[Generations](#generations)), and places the fixed switches by level (distribution and
core, then access). Every series runs Junos OS; none runs Junos OS Evolved
[1], [2], so each series has one row. The QFX and PTX data center lines are out of scope.
Mist cloud management does not change the scope. HPE's product page names HPE Mist
Networking Wired Assurance for every series it lists except the EX9200 [3]; the EX9204
hardware guide covers onboarding that chassis with Mist and a Wired Assurance licence
[2]. See the [HPE hub](hpe.md) for the
product lines and documentation sources, and [aruba-campus-switch.md](aruba-campus-switch.md) for the
HPE Aruba Networking CX and AOS-S switches.

## Series on sale

A series is on sale when Juniper's EX Series Hardware Dates & Milestones list [4] gives
no Last Order date for its chassis SKUs, or a Last Order date that has not passed. The
series list comes from HPE's EX switch product page [3], which also lists the EX2300 and
EX2300-C after their last order date. HPE's own end-of-life notices [5] carry no EX
notices.

**Whole series off sale:**

| Series | Last order date | Technical Support Bulletin | Recommended replacement |
|---|---|---|---|
| EX2300, EX2300-C | Sep. 30, 2026 [4] | TSB107683 | EX4000 [6] |
| EX4300-32F | Mar. 31, 2026 [4] | TSB105633 | — |
| EX4300 (24T, 24P, 48T, 48P and their variants) | Mar. 31, 2024 [4] | — | — |
| EX9251, EX9253 | Mar. 31, 2022 [4] | — | — |

Off sale before 2022 [4]: EX2200, EX3200, EX3300, EX4200, EX4500, EX4550, EX6200 and
EX8200.

**Models off sale inside current series:** on the EX9200, the EX9200-RE routing engine
and the EX9200-32XS, EX9200-40F, EX9200-40F-M, EX9200-40T, EX9200-6QS and EX9200-2C-8XS
line cards went off sale on Mar. 31, 2022 [4], [7], as did the EX9204, EX9208 and EX9214
bundles with BASE3A or REDUND3A in the SKU [4]. The EX9200-SF switch fabric went off sale
on Jan. 31, 2019 [4].

**End of life announced:**

| Series | Bulletin, announced | Last order date | Last software version | End of support | Recommended replacement |
|---|---|---|---|---|---|
| EX4600 | TSB109286, June 29, 2026 [4] | Dec. 29, 2026 [4] | 21.4 [4] | Dec. 29, 2031 [4] | EX4400-24X [6] |
| EX4300-48MP | TSB109284, June 29, 2026 [6] | Dec. 29, 2026 [6] | 25.4 [6] | Dec. 29, 2031 [6] | EX4400-48MP [6] |
| EX3400 | TSB111598, Oct. 30, 2026 [4] | Apr. 30, 2027 [4] | 26.2 [4] | Apr. 30, 2032 [4] | Not found in a public source |

- **Replacements**: the bulletins name the recommended replacement, but they need a
  Juniper support login. The replacements above come from an HPE partner's summary of
  the bulletins [6], which had no EX3400 entry on the access date.
- **EX4300-48MP**: Juniper's list [4] had no row for TSB109284 or for the EX4300-48MP
  chassis on the access date (only the B-EX4300-48MP-3S-E support bundle, off sale
  since Nov. 20, 2023). The dates are from the partner summary [6]. HPE's EX product
  page [3] no longer lists the EX4300.

## Generations

Juniper states the forwarding ASIC only for the EX9200: it "is based on the One custom
silicon, an ASIC designed by HPE", and each line card is built on it [7]. The data sheets
of the fixed series, their hardware guides [2] and the Pathfinder hardware
specifications [1] name no ASIC. The file therefore groups the series by lifecycle:
newest is the series HPE launched in 2026, current is on sale without an end-of-life
announcement, older has an end-of-life announcement.

| Lifecycle | Series | Form | Positioning, as stated |
|---|---|---|---|
| Newest | EX5200 | Fixed, with expansion module slot (EX5200-EM-8Y, EX5200-EM-2C) | "premium, high-performance access switching platform" for campus and branch [8] |
| Current | EX4000 | Fixed | "access layer deployments in branch and remote offices" [9] |
| Current | EX4100-F | Fixed | "economical solution for access layer deployments" [10] |
| Current | EX4100 | Fixed | "access switches" for "enterprise campus, branch, and data center networks" [11] |
| Current | EX4100-H | Fixed, fanless, hardened | "extreme conditions", "extended operating temperature range for extreme indoor and outdoor" use [12] |
| Current | EX4400 | Fixed, with expansion module slot | "access switches" for "enterprise campus, branch, and data center networks"; the EX4400-24X for "campus distribution" [3], [13] |
| Current | EX4650 | Fixed | "campus distribution deployments" [14] |
| Current | EX9200 (EX9204, EX9208, EX9214) | Chassis | "modular Ethernet core switches" for "campus and data center environments"; One ASIC [7] |
| Older | EX3400 | Fixed | "enterprise access environments" [15] |
| Older | EX4300-48MP | Fixed | "campus and data center Gigabit Ethernet (GbE) access" [16] |
| Older | EX4600 | Fixed | "campus distribution deployments" [17] |

- **EX5200**: HPE's EX product page announces it as "the new HPE Networking EX5200 Switch
  Series" [3]; it is the only EX series with QuickSpecs [8].
- **EX4400**: one data sheet covers the 24T, 48T, 24P, 48P, 48F, 24MP, 48MP, 48XP, 48MXP
  and 24X models [13]; HPE lists the 48XP and 48MXP and the 24X as separate cards [3].
- **EX9200 on sale**: the EX9204 (3 line cards), EX9208 (6) and EX9214 (12) chassis,
  with the EX9200-RE2 routing engine, EX9200-SF2 or EX9200-SF3 switch fabric, and the
  EX9200-15C, EX9200-12QS and EX9200-40XS line cards or the EX9200-MPC with its MICs [7].

## Reading a model name

Juniper publishes no naming key. The parts below come from the model names and the port
lists in the data sheets; for example, the EX4400-48MXP has "12 x 100M/1/2.5/5/10GbE and
36 x 100M/1/2.5GbE PoE access ports" with a 3600 W PoE budget, where the EX4400-48MP has
the same ports and 2200 W [13]. A fixed-switch name is the series, a dash, the access port
count and letters for the port type.

| Part | Meaning |
|---|---|
| Four digits | The series. In the series on sale, 3 and 4 are access and distribution, 5 the newest access series, 9 the chassis. Within the 4000 range the number is not a level: the EX4000 is the entry access series [9], the EX4650 a distribution switch [14]. This is a pattern, not a Juniper definition |
| -F / -H after the series | Separate series, not models: the EX4100-F is the "economical" EX4100 line, with a fixed power supply on the 24- and 48-port models [10]; the EX4100-H is the hardened line for "extreme conditions" [12] |
| T | 1GbE copper without PoE (EX4100-48T). On the EX5200 the T models have 100M to 10GbE multigigabit ports without PoE [8], [11] |
| P | 1GbE copper with PoE. The class depends on the series: 30 W on the EX3400, EX4000, EX4100 and EX4100-F, 90 W on the EX4400 [9], [10], [11], [13], [15] |
| MP | Multigigabit copper with PoE: 2.5GbE ports with 60 W on the EX4000; 2.5GbE or 10GbE ports with 90 W on the EX4100, EX4400 and EX5200; 10GbE ports with up to 95 W pre-standard 802.3bt on the EX4300-48MP [8], [9], [11], [13], [16] |
| XP, MXP | EX4400 models with a 3600 W PoE budget: the EX4400-48XP has the ports of the 48P, the EX4400-48MXP those of the 48MP [13] |
| F after the port count | 1GbE or 10GbE fiber ports: EX4400-48F (12 × SFP+, 36 × SFP), EX4600-40F [13], [17] |
| X | 10GbE SFP+ ports: EX4400-24X [13] |
| Y | 25GbE SFP28 ports: EX4650-48Y [14] |
| EM-4S, EM-4Y, EM-1C, EM-8Y, EM-2C | Extension modules: S = SFP+, Y = SFP28, C = 100GbE QSFP28; the digit is the port count (EX4400-EM-4S, EX5200-EM-2C) [8], [13] |
| EX92x4 chassis digits | The slot count: EX9204 has 4 slots for 3 line cards, EX9208 8 slots for 6, EX9214 14 slots for 12 [7] |
| EX9200 line card names | Port count, then type: 15C = 15 × 100GbE QSFP28, 12QS = 12 × 40GbE QSFP+, 40XS = 40 × 10GbE SFP+; MPC = modular port concentrator for MICs (modular interface cards) [7] |
| -AFI, -AFO; -DC; -TAA | Airflow back to front (AFI) or front to back (AFO); DC power supplies; Trade Agreements Act-compliant variant [1], [4] |
| -S | Spare chassis without power supplies or fans [1], [16] |

## Chassis ladder

The EX9200 is the only chassis series. Every chassis takes any mix of the line cards on
sale, so the three models differ in slots, fabric capacity and redundancy, not in
features [7].

| Chassis | Line cards | Height | Fabric capacity per slot | Backplane capacity | Fabric redundancy | Routing engine | Mist campus fabric roles [18] |
|---|---|---|---|---|---|---|---|
| EX9204 | 3 | 5 U | 480 Gbps with EX9200-SF2, 1.5 Tbps with EX9200-SF3 | Up to 3 Tbps | 1+1 | EX9200-RE2, 1+1 | Core, distribution, services block |
| EX9208 | 6 | 8 U | Same | Up to 7.5 Tbps | 1+1 | EX9200-RE2, 1+1 | Core, distribution, services block |
| EX9214 | 12 | 16 U | Same | Up to 12 Tbps | 2+1 | EX9200-RE2, 1+1 | Core, distribution, services block |

- **Positioning**: "a programmable, flexible, and scalable core" for campus and data
  center. The data sheet names two campus designs: a pair of EX9200 switches with EVPN
  multihoming (ESI-LAG) or MC-LAG as a collapsed core or distribution, and EVPN-VXLAN
  campus fabrics [7].
- **Line cards on sale**: EX9200-15C (15 × 100GbE QSFP28 or 40GbE QSFP+), EX9200-12QS
  (12 × 40GbE QSFP+ or 4 × 100GbE QSFP28), EX9200-40XS (40 × 10GbE SFP+, MACsec), and the
  EX9200-MPC with up to three MICs: EX9200-10XS-MIC (10 × 10GbE), EX9200-20F-MIC
  (20 × 1GbE) and EX9200-40T-MIC (40 × 10/100/1000BASE-T, MACsec). Every line card is
  built on the One ASIC [7].
- **Switch fabric**: the EX9200-SF3 does not work with the EX9200-40T, -40F, -40F-M,
  -24Q, the EX9200-SF2 or the EX9200-SF [7]; all of those cards are off sale [4].
- **Routing engine**: the EX9200-RE2 has a six-core 2 GHz Intel processor, 64 GB of DRAM
  and two 64 GB SSDs [7].
- **Unified ISSU**: the data sheet lists unified ISSU among the high availability
  features, but its footnote limits ISSU to the EX9200-32XS, -40F, -40T, -40F-M, -2C-8XS
  and -6QS [7], all off sale [4]. See [Open conflicts](#open-conflicts).
- **Scale**: up to 1 million MAC addresses and 1 million IPv4 routes in the RIB; 512,000
  ARP and FIB entries with the ML (mid-scale) licence, 256,000 without [7], [19].

### Feature gates

The EX9200 is the only chassis series, and its three chassis take the same line cards and
software, so the file has no chassis gate matrix [7]. Feature Explorer lists VPLS, EVPN-MPLS,
multicast VPN and nonstop active routing for the EX9200 and for no fixed series in this file
[20].

- **Licences** (pre-Flex): EX9200-SFL for MACsec; EX9204-AFL and EX9208-AFL for BGP, IS-IS,
  MPLS and VXLAN; EX9208-ML and EX9214-ML for mid-scale tables [19]. The guide lists no AFL
  for the EX9214.

## Distribution and core

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): distribution (D) and core
(C) are split by switching capacity, D below 3 Tbps and C at 3 Tbps or more. Juniper positions
both series for "campus distribution deployments" [14], [17]; the EX4600 data sheet adds that
it "easily meets enterprise core switch requirements" [17]. Capacity is that of the largest
model, as the data sheets state it in both directions. The EX4650's 4 Tbps puts it at C; its
48 × 25GbE downlinks would also keep it out of access under the downlink-speed rule.

| Level | Series | Capacity | Ports | Virtual Chassis | MC-LAG | Mist campus fabric roles |
|---|---|---|---|---|---|---|
| D | EX4600 | 1.44 Tbps [17] | 24 × 1/10GbE SFP/SFP+ and 4 × 40GbE QSFP+, plus two expansion slots for 8 × 1/10GbE or 4 × 40GbE each [17] | Up to 10 [17] | ✓ [17] | Not named [18] |
| C | EX4650 | 4 Tbps [14] | 48 × 25GbE SFP28 and 8 × 100GbE QSFP28 [14] | Up to 4, since Junos OS 20.1R1 [2], [14] | ✓ [20] | Core, distribution, services block [18]; distribution in the CRB JVD [23] |

- **Mist campus fabric roles** come from HPE's "Determine a Campus Fabric Topology" page
  [18]. It lists the devices that support Campus Fabric IP Clos by layer: core and
  distribution (EX9200, EX4400-48F, EX4400-24X, EX4650 and QFX models), access (EX4100,
  EX4300-MP, EX4400, EX5200 Series and the QFX5120) and services block (EX4650,
  EX4400-24X, EX4400, EX9200 and QFX models). For EVPN multihoming (collapsed core) and
  Campus Fabric Core-Distribution it points to the JVDs' validated platforms instead
  [21]–[23]. In those, the access switches attach with LACP to ESI-LAG and are not fabric
  members; the tested core and collapsed-core switches are QFX5120 models, out of scope
  here [21]–[23].
- **MC-LAG**: among the series in Feature Explorer, only the EX4650 and EX9200 list MC-LAG
  features [20]; the EX4600 data sheet names MC-LAG in the distribution layer [17].

### Feature gates

Feature Explorer has no EX4600 entry, so the EX4600 column comes from its data sheet's
software feature lists [17] and the EX4650 column from Feature Explorer [20]. The rows are
the features one source lists and the other does not; a feature the EX4650 data sheet lists
and Feature Explorer does not is marked ‡ (an open conflict). An empty cell means the source
lists no support. Both list OSPF, IS-IS, BGP and MBGP, MC-LAG, Q-in-Q, dynamic ARP
inspection, filter-based forwarding, MPLS with LDP and RSVP, Layer 3 VPN, Layer 2 circuit,
6PE and MPLS fast reroute [17], [20]. The EX4600 data sheet does not list EVPN-VXLAN among
its features, but its campus distribution section says a pair of EX4600 switches "can provide
EVPN L2 VXLAN gateway support" [17].

| Feature | EX4600 [17] | EX4650 [20] |
|---|---|---|
| IPv4 over GRE, encapsulation and decapsulation | ✓ |  |
| Unified ISSU, in standalone and MC-LAG configurations | ✓ |  |
| Nonstop routing (NSR) in Virtual Chassis | ✓ |  |
| Nonstop bridging (NSB) in Virtual Chassis | ✓ |  |
| Virtual Fibre Channel gateway | ✓ |  |
| Insight technology (microburst monitoring and statistics reporting) | ✓ |  |
| MACsec (EX-QFX-MACSEC-AGG licence) | ✓ ‡ |  |
| Private VLANs (PVLANs) |  | ✓ |
| PIM Source-Specific Multicast (SSM) |  | ✓ |
| Protocol Independent Multicast dense mode (PIM DM) |  | ‡ |
| Dynamic load balancing in an EVPN-VXLAN network |  | ✓ |
| Open vSwitch Database (OVSDB) |  | ✓ |
| OpenConfig |  | ✓ |
| Junos telemetry interface (JTI) |  | ✓ |

- **GRE on the EX4650**: Feature Explorer lists filter-based GRE de-encapsulation and remote
  port mirroring with GRE encapsulation, not GRE tunnels [20].
- **Licences** (pre-Flex): the EX4650 PFL includes BGP, IS-IS, VXLAN, EVPN-VXLAN, ESI-LAG
  and GBP; the AFL adds L3 VPN, LDP, RSVP, Layer 2 circuit, segment routing and static MPLS
  [19]. The EX4600 data sheet orders an EX4600-AFL "advanced feature license for IS-IS, BGP,
  and MPLS" and EX-QFX-MACSEC-AGG, a "MACsec software license for HPE Networking EX4600
  Switch Series as a campus aggregation switch" [17].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): the tier (A1 to A3) comes
from the series' features, the speed (1G, 2.5G/5G, 10G) from each model's downlink ports.
Capacity is the data sheet's packet-switching capacity of the largest model at that speed,
"(bidirectional)" in every data sheet [8], [9], [10], [11], [13], [15], [16].

Feature Explorer lists OSPFv2 for every access series, so none is A1 [20]. The A3 series are
those with EVPN-VXLAN: the EX4100-F, EX4100, EX4400, EX4300-48MP and EX5200. Feature
Explorer lists no VXLAN feature for the EX4000 or EX3400, so they are A2 [20]; they join a
campus fabric only as LACP-attached access switches, as in the JVDs [21]–[23].

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G |  | EX4000 (200 Gbps) [9] | EX4100-F (256 Gbps) [10] |
|  |  | EX3400 (336 Gbps) [15] | EX4100 (472 Gbps) [11] |
|  |  |  | EX4400, 1G models (912 Gbps) [13] |
|  |  |  | EX4300-48MP (928 Gbps) [16] |
| 2.5G/5G |  |  | EX4400-48MP, -48MXP (1.02 Tbps) [13] |
| 10G |  |  | EX4400-24MP, -24X (1.08 Tbps) [13] |
|  |  |  | EX5200 (1.76 Tbps) [8] |

- Speeds are per model. EX4400 at 1G: 24T, 48T, 24P, 48P, 48XP and 48F (12 × SFP+ and
  36 × SFP). At 2.5G/5G: 48MP and 48MXP, 12 × 10GbE and 36 × 2.5GbE. At 10G: 24MP
  (24 × 10GbE) and 24X (24 × SFP+) [13]. Every EX5200 port runs 100M to 10GbE [8].
- **EX4400-24X**: HPE's product page positions it for "campus distribution", and the Mist
  page lists it for core and distribution roles [3], [18]. The data sheet positions the
  EX4400 series for access, and its 24 × 10GbE downlinks are below the 25G rule, so it stays
  at A3-10G with the series. The EX4400-48F is also in the Mist core and distribution list
  [18].
- Capacities of the smaller models: EX4000-48P and 48T 176 Gbps [9]; EX4100-48P and 48T
  376 Gbps [11]; EX4400-48XP and 48T 696 Gbps [13]; EX5200-24MP and 24T 1.28 Tbps [8].

Series details:

| Tier | Series | Virtual Chassis | Mist campus fabric roles |
|---|---|---|---|
| A2 | EX4000 | Up to 6, over 2 × 10GbE SFP+ Virtual Chassis ports [9] | Access in the EVPN multihoming JVD [21]; not in the IP Clos list [18] |
| A2 | EX3400 | Up to 10, over the uplink ports, 160 Gbps with QSFP+ [15] | Access in the CRB and ERB JVDs [22], [23]; not in the IP Clos list [18] |
| A3 | EX4100-F | Up to 10, over 4 × 10GbE SFP+ ports, 80 Gbps [10] | Not named [18] |
| A3 | EX4100 | Up to 10, over 4 × 25GbE SFP28 ports, 200 Gbps [11] | IP Clos access [18]; access in the ERB and EVPN multihoming JVDs [21], [22] |
| A3 | EX4400 | Up to 10, over 2 × 100GbE ports, 400 Gbps; the EX4400-24X over HiGig over Ethernet (HGoE) only [2], [13] | IP Clos access and services block; the EX4400-48F and EX4400-24X also core and distribution [18]; access in all three JVDs [21]–[23] |
| A3 | EX4300-48MP | Up to 10, over dedicated 40GbE ports, 320 Gbps [16] | IP Clos access [18] |
| A3 | EX5200 | Up to 10, over 100GbE stacking ports, 400 Gbps [8] | IP Clos access [18] |

- **EX4400 Virtual Chassis**: the EX4400-24X supports only the HGoE protocol; other EX4400
  models use HiGig by default or HGoE [2].
- **MC-LAG**: Feature Explorer lists no MC-LAG feature for any access series [20].

### Ports and PoE

Downlink port types and PoE by access level, from each data sheet's model list [8], [9],
[10], [11], [13], [15], [16]. A series whose models fall on different speeds has one row per
speed, as in the access matrix. In the port columns, ✓ = at least one model of the row has
it, and an empty cell = no model has it; RJ45 columns go by a port's top speed. Each PoE
column covers the models whose highest class it is: 30 W (802.3at), 60 W or 90 W (802.3bt). A
cell reads **budget(n)**: the largest PoE budget of such a model with its best supported power
supplies, and n = how many ports that budget runs at full class power. n comes from the data
sheet where it states one, otherwise from budget ÷ class, capped at the model's ports of that
class. An n below the port count means the model cannot power every port at full class.

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 10G, multigigabit | GE SFP | 10GE SFP+ | 30 W | 60 W | 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|
| A2-1G | EX4000 | ✓ | ✓ |  |  |  | 740W(24) | 960W(16) |  | 10GE |
|  | EX3400 | ✓ |  |  |  |  | 1440W(48) |  |  | 40GE |
| A3-1G | EX4100-F | ✓ |  |  |  |  | 740W(24) |  |  | 10GE |
|  | EX4100 | ✓ | ✓ | ✓ |  |  | 1440W(48) |  | 1620W(18) | 25GE |
|  | EX4400 | ✓ |  |  | ✓ | ✓ |  |  | 3600W(40) | 100GE |
|  | EX4300-48MP | ✓ |  | ✓ |  |  |  |  | 1100W(11) | 100GE |
| A3-2.5G/5G | EX4400 |  | ✓ | ✓ |  |  |  |  | 3600W(40) | 100GE |
| A3-10G | EX4400 |  |  | ✓ |  | ✓ |  |  | 2160W(24) | 100GE |
|  | EX5200 |  |  | ✓ |  |  |  |  | 3500W(38) | 100GE |

- **Multigigabit**: the EX4000 MP models have 2.5GbE ports (4 of 12 or 24, 8 of 48) [9];
  the EX4100-48MP has 16 × 2.5GbE and the EX4100-24MP 8 × 10GbE [11]; the EX4400-48MP and
  48MXP have 12 × 10GbE and 36 × 2.5GbE, the EX4400-24MP 24 × 10GbE [13]; every EX5200 port
  runs 100M to 10GbE, on the T models without PoE [8]; the EX4300-48MP has 24 × 10GbE and
  24 × 1GbE [16].
- **Fiber downlinks**: the EX4400-48F (12 × SFP+, 36 × SFP) at 1G and the EX4400-24X
  (24 × SFP+) at 10G [13].
- **PoE cells, source models**:
  - EX4000: EX4000-48P (740 W) for 30 W; EX4000-48MP (960 W) for 60 W [9].
  - EX4100-F: EX4100-F-48P, 740 W. The EX4100-F-12P has 180 W from its external adapter,
    up to 300 W with two uplink ports powered by 90 W PoE sources [10].
  - EX4100: EX4100-48P, 1440 W, for 30 W; EX4100-24MP and EX4100-48MP, 1620 W, for 90 W,
    each with two power supplies [11].
  - EX4400: every PoE model delivers up to 90 W. 3600 W is the EX4400-48XP at 1G and the
    48MXP at 2.5G/5G, with two supplies; the 48P and 48MP have 2200 W, the 24P and 24MP
    2160 W with two optional 1600 W supplies [13].
  - EX5200: EX5200-48MP, 3500 W with two 2000 W supplies at 220 V; 1650 W with one, and
    lower at 110 V [8].
  - EX3400: EX3400-48P, 1440 W with two supplies (740 W with one) [15].
  - EX4300-48MP: 1100 W in the model table; its ports give "up to 95 watts" of
    pre-standard IEEE 802.3bt PoE, so n = 1100 ÷ 95 [16].
- **Uplinks**: EX4000 and EX4100-F: 1/10GbE SFP+ [9], [10]. EX4100: 4 × 25GbE SFP28
  Virtual Chassis ports reconfigurable as uplinks [11]. EX4400: 2 × 100GbE Virtual Chassis
  ports reconfigurable as uplinks, and an extension module with 4 × SFP+, 4 × SFP28 or
  1 × 100GbE [13]. EX5200: 100GbE ports and the EX5200-EM-8Y or EX5200-EM-2C module [8].
  EX3400: 4 × SFP+ and 2 × 40GbE QSFP+ [15]. EX4300-48MP: up to 2 × 100GbE with a module
  [16].

Mixed-port models: a minority of multigigabit downlinks next to 1G ports, so that a few
Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links without an all-multigigabit switch.
They keep the 1G speed of their tier:

- EX4000-12MP, -24MP and -48MP: 4, 4 and 8 × 2.5GbE next to 8, 20 and 40 × 1GbE [9].
- EX4100-48MP: 16 × 2.5GbE next to 32 × 1GbE; EX4100-24MP: 8 × 10GbE next to 16 × 1GbE
  [11].
- EX4300-48MP: 24 × 10GbE next to 24 × 1GbE, exactly half [16].

### Feature gates

The rows list features that differ between the access series, from Feature Explorer's
per-platform feature lists for Junos OS 26.2R1-S1 [20]; the columns follow tier, then
capacity. Of the 1,013 features Feature Explorer lists for at least one access series, 360
are listed for all seven, OSPFv2 among them, and 499 differ. The matrix keeps 47 of the 499:
those a campus design commonly asks for, in routing and multicast, EVPN-VXLAN, segmentation,
MACsec and access security, high availability, PoE, and management and monitoring. It leaves
out PKI and certificate details, automation interfaces, service-provider BGP and MPLS
features, Junos internals, and rows that differ only because Feature Explorer files a
feature under another name for some series. The full lists are in Feature Explorer. A series column joins Feature Explorer's entries for
it: the ten EX4000 models; "EX4100" and "EX4100 Multigigabit"; "EX4400", "EX4400
Multigigabit" and "EX4400-24X". ✓ = every entry lists the feature, ✓ \* = some entries
only, empty = no entry lists it. The Area column is Feature Explorer's top-level group.

Feature Explorer leaves out some long-standing features on some platforms: it lists RIP for
the EX4000 to EX4100 but not the EX4400, EX4300-48MP or EX5200, and the J-Web graphical user
interface not for the EX4000, EX4400 or EX5200. So an empty cell says only that Feature
Explorer lists no support. The EX5200 entry dates every feature 26.2R1-S1, its first
release (see [Open conflicts](#open-conflicts)). The bold row in the Overlays area is the A3
gate.

Licences gate features on top of hardware [19]:

- **Flex tiers** (EX3400, EX4000, EX4100, EX4100-F, EX4100-H, EX4300, EX4400, EX5200):
  Standard comes with the switch. **Advanced** adds OSPF, RIP, PIM, IGMP and MLD, VRRP,
  BFD, connectivity fault management, filter-based forwarding, unicast RPF, virtual
  routers, MSDP, "L3 VPN (VXLAN)", firewall microsegmentation and EZ-LAG with a single
  EVPN-VXLAN peer, so the A2 gate needs Advanced. **Premium** adds BGP, IS-IS, EVPN,
  EVPN-VXLAN, VXLAN, ESI-LAG, GBP, MPLS and EVPN-MPLS, so the A3 gate needs Premium. SKUs
  are perpetual per device class: class 1 = 12 ports or fewer, class 2 = 24, class 3 = 32
  or 48. Every Virtual Chassis member needs the same licence [19].
- **Add-on licences**: MACsec on the EX3400, EX4100, EX4100-H-12MP, EX4300, EX4400 and
  EX5200 models listed; flow-based telemetry on the EX4100, EX4400 and EX5200 [19]. The
  EX4000 and EX4100-F are in neither table.
- The guide notes that a feature in a licence "does not guarantee that it is fully
  supported on all hardware models" [19]: Premium lists EVPN-VXLAN for all classes, while
  Feature Explorer lists no VXLAN feature for the EX3400 or EX4000 [20].

| Area | Feature | EX4000 | EX3400 | EX4100-F | EX4100 | EX4400 | EX4300-48MP | EX5200 |
|---|---|---|---|---|---|---|---|---|
| Automation | OpenConfig | ✓ * |  | ✓ | ✓ | ✓ |  | ✓ |
| Automation | SZTP: Secure ZTP | ✓ |  |  |  |  |  |  |
| Automation | ZTP: In-band ZTP management in campus fabrics |  |  | ✓ | ✓ | ✓ |  | ✓ |
| High Availability & Redundancy | Graceful Routing Engine Switchover |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| High Availability & Redundancy | Unified in-service software upgrade, Unified ISSU |  |  |  |  | ✓ |  |  |
| Interfaces & Chassis | Perpetual PoE | ✓ * |  | ✓ | ✓ | ✓ * |  | ✓ |
| Interfaces & Chassis | Power over Ethernet IEEE 802.3bt | ✓ * |  |  | ✓ * | ✓ * | ✓ | ✓ |
| Network Management | 802.1ag Ethernet OAM connectivity fault management (CFM) |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Network Management | Dynamic Load Balancing (DLB) |  |  |  |  | ✓ * |  |  |
| Network Management | J-Web graphical user interface |  | ✓ | ✓ | ✓ |  | ✓ |  |
| Network Management | PTP clocking: Transparent clock |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Network Management | RPM and TWAMP | ✓ |  | ✓ | ✓ | ✓ |  | ✓ |
| Network Monitoring | Flow monitoring version 9 IPFIX |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Network Monitoring | Junos Telemetry Interface | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Network Monitoring | Remote port mirroring with VXLAN encapsulation |  |  |  |  | ✓ |  | ✓ |
| Overlays | **EVPN with VXLAN data plane encapsulation** (A3 gate) |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Overlays | Access Port Security on Private VLANs (PVLANs) | ✓ |  | ✓ | ✓ | ✓ |  | ✓ |
| Overlays | All-active multihoming support for EVPN-VXLAN (ESI-LAG aka EVPN-LAG) |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Overlays | Dynamic activation of VLANs with 802.1X in an EVPN-VXLAN network |  |  | ✓ | ✓ | ✓ | ✓ |  |
| Overlays | Enhanced OISM with IGMPv2, IGMPv3, and IGMP snooping for IPv4 multicast traffic in EVPNVXLAN fabrics |  |  | ✓ | ✓ * | ✓ |  | ✓ |
| Overlays | EVPN pure Type 5 route support |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Overlays | EVPN-VXLAN: IPv6 underlay |  |  |  |  | ✓ |  | ✓ |
| Overlays | EVPN-VXLAN: Symmetric IRB routing with EVPN Route Type 2 |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Overlays | EZ-LAG: EVPN dual homing |  |  | ✓ | ✓ | ✓ | ✓ |  |
| Overlays | MAC VRF with EVPN-VXLAN |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Overlays | Overlay and CE-IP ping and traceroute support for EVPN-VXLAN |  |  |  |  | ✓ | ✓ | ✓ |
| Routing | IGMP Snooping | ✓ |  | ✓ | ✓ | ✓ * |  |  |
| Routing | IPv4 over generic routing encapsulation (GRE) tunnels-encapsulation support |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Routing | Loop Free Alternate (LFA) routes for OSPF |  |  |  |  | ✓ * |  | ✓ |
| Routing | PIM-SM for IPv4 | ✓ * |  |  | ✓ * | ✓ * | ✓ | ✓ |
| Routing | Protocol Independent Multicast (PIM) for IPv6 multicast |  | ✓ |  |  | ✓ * |  | ✓ |
| Routing | Routing Information Protocol (RIP) | ✓ | ✓ | ✓ | ✓ |  |  |  |
| Routing | Virtual router (VRF-lite) - PIM, IGMP |  | ✓ |  |  | ✓ * | ✓ | ✓ |
| Routing | Virtual routing and forwarding (VRF-lite) - IS-IS, BGP | ✓ * |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Security | Control plane Distributed Denial of Service (DDoS) protection |  | ✓ |  | ✓ | ✓ |  | ✓ |
| Security | EVPN-VXLAN: Group-based policies |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Security | Firewall filters: Micro segmentation on VLANs and VXLANs |  |  | ✓ | ✓ | ✓ |  |  |
| Security | GBP filters: MAC-based and IP-based GBP filters |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Security | MACSec: AES-256 encryption |  |  |  | ✓ | ✓ | ✓ | ✓ |
| Security | Media Access Control Security (MACsec) |  | ✓ |  | ✓ | ✓ | ✓ | ✓ |
| Security | Micro and macro segmentation with GBP using Mist Access Assurance | ✓ |  | ✓ | ✓ | ✓ |  | ✓ |
| Security | PKI: Certificate Authorities (CAs) | ✓ |  | ✓ | ✓ | ✓ | ✓ |  |
| Subscriber Services | Flow-Based Telemetry |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Switching | 802.1X assignment of GBP tags using the RADIUS server |  |  | ✓ | ✓ * | ✓ |  | ✓ |
| Switching | Bridging: Loop detection for Layer 2 network |  |  | ✓ | ✓ | ✓ |  | ✓ |
| Switching | LLDP-MED: Power negotiation | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| Switching | RADIUS attributes for dynamic VLAN assignment on colorless ports | ✓ | ✓ | ✓ | ✓ |  | ✓ |  |

## Industrial ladder

The EX4100-H is Juniper's only hardened series on sale. It runs the same Junos OS and "offers
feature parity with the HPE Networking EX4100 Switch Series"; its data sheet lists four
models [12].

| Model | Form | Downlinks | Uplinks | PoE |
|---|---|---|---|---|
| EX4100-H-12T | Compact, external power supplies, 9.6 to 60 VDC input | 12 × 10M/100M/1GbE | 2 × 1/10GbE SFP+, plus 2 × SFP+ Virtual Chassis ports | |
| EX4100-H-12MP | Compact, external power supplies; DIN-rail and wall mounting [2] | 4 × 2.5GbE and 8 × 1GbE | Same | 90 W, 360W(4) |
| EX4100-H-24MP | Rack, internal hot-swappable power supplies | 8 × 2.5GbE and 16 × 1GbE | 4 × 1/10GbE SFP+, plus 4 × SFP+ Virtual Chassis ports | 90 W, 370W(4) |
| EX4100-H-24F | Rack, internal hot-swappable power supplies | 24 × 100M/1GbE | Same | |

- **Environment**: fanless, –40 °C to +75 °C, IP30, 5 % to 95 % relative humidity,
  noncondensing. Certifications include IEEE 1613 and 1613.1, IEC 61850-3 with
  IEC 61000-6-5 (substations), EN 50121-4 (railway) and NEBS GR-1089-CORE [12].
- **Power**: each model takes two power supplies, AC, DC or one of each; the 360 W and
  370 W PoE budgets need both [12].
- **Virtual Chassis**: up to 10 EX4100-H switches, 40 Gbps [12].
- **Features**: Feature Explorer lists a few features on EX4100-H models that it does not
  list for the EX4100, such as 802.1X authentication on Layer 3 interfaces (12MP, 24F,
  24MP) and MACsec AES-128 (12MP) [20]. MACsec is licensed on the EX4100-H-12MP only;
  the licensing guide lists no other EX4100-H model in its MACsec table [19].
- **Mist campus fabric**: not named in the role lists [18].

## Open conflicts

- **EX4000 PoE budgets**: the Hardware Compatibility Tool gives "Maximum PoE Budget"
  values about double the data sheet's: 2880 W against 960 W for the EX4000-48MP, 1440 W
  against 740 W for the 48P, 240 W against 120 W for the 8P [1], [9]. This file uses the
  data sheet.
- **EX9200 unified ISSU**: the data sheet lists it as a high availability feature but
  limits it in a footnote to line cards that are off sale [4], [7]; Feature Explorer lists
  "In-service software upgrade, ISSU" for the EX9200 without a line-card condition [20].
- **EX5200 features**: Feature Explorer dates every EX5200 feature 26.2R1-S1, its first
  release, and lists for it fewer long-standing features than for the EX4400: RIP, J-Web
  and nine more features listed for every other access series are not in its list [20].
  Its empty cells in the access matrix may be gaps in Feature Explorer rather than in the
  switch.
- **EX4600 MACsec** (‡ in the distribution and core matrix): the data sheet orders the
  EX-QFX-MACSEC-AGG licence for the EX4600 [17]; the licensing guide's MACsec table does not
  list the EX4600 [19].
- **EX4650 PIM dense mode** (‡ in the distribution and core matrix): the data sheet lists
  "PIM-SM, PIM-SSM, PIM-DM" [14]; Feature Explorer lists PIM-SSM but no dense mode for the
  EX4650-48Y [20].

## References

[1] "EX4400 Hardware Specifications," Pathfinder Hardware Compatibility Tool, HPE Juniper Networking. [Online]. Available: https://apps.juniper.net/hct/product/EX4400/hwspecs (accessed 2026-12-03). Verification: page needs JavaScript; Overview, row "OS Supported" ("Junos OS" for every model); same path for EX4000, EX4100, EX4100-F, EX4400-24X, EX5200, EX3400 and EX4600 ("Hardware Specifications not available" for EX4650, EX4100-H and EX9200 on the access date).

[2] EX Series hardware guides, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/hardware/ex4400/ex4400.pdf (accessed 2026-12-03). Verification: same path with ex3400, ex4000, ex4100, ex4100-f, ex4100-h, ex4300, ex4600, ex4650, ex5200, ex9204, ex9208 or ex9214 (PDF creation dates July 2025 to Dec. 2, 2026); none names an ASIC or Junos OS Evolved. EX9204 guide: topic on onboarding the switch with Mist ("Mist Wired Assurance license").

[3] "HPE Networking EX Switches," HPE. [Online]. Available: https://www.hpe.com/us/en/juniper-ex-series-switches.html (accessed 2026-12-03). Verification: "Explore the HPE Networking EX Switches" carousel (14 cards; all but the EX9200 card name HPE Mist Networking Wired Assurance); "News and resources" (EX5200 press release); the EX4400-24X card ("campus distribution").

[4] "EX Series Hardware Dates & Milestones," Juniper Networks. [Online]. Available: https://support.juniper.net/support/eol/product/ex_series/ (accessed 2026-12-03). Verification: page needs JavaScript; "Last updated: 13 Nov 2026"; first table (TSB, SKU, EOL Announced, Last Order, ..., Last Software Version, End of Support) and the older table (Product, EOL Announced, Last Order, ...).

[5] "Notifications: Product End of Life," HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notifications;notificationSortBy=announcementDate;notificationCategory=Product%20End%20of%20Life (accessed 2026-12-03). Verification: 215 notices on the access date, none for EX switches.

[6] "EoL des équipements HPE Juniper Networking," Zoréole (HPE partner). [Online]. Available: https://zoreole.com/eol-des-equipements-hpe-juniper-networking (accessed 2026-12-03). Verification: "EOL des commutateurs de la série EX", one card per series with "Remplacements Recommandés", the milestone table and the bulletin number. Third-party summary: the bulletins themselves (https://supportportal.juniper.net/s/article/End-of-Life-Announcement-EX4600, ...-EX4300-48MP, ...-EX2300) need a Juniper support login.

[7] "HPE Networking EX9200 Switch Series," data sheet, HPE, a00150784enw, PDF dated Sep. 25, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150784enw (accessed 2026-12-03). Verification: product description ("modular Ethernet core switches", "One custom silicon, an ASIC designed by HPE"); chassis list; line card list and the footnote "Last order date for EX9200-32XS, ... was March 31, 2022"; "EX9200 switch fabric"; "EX9200 routing engine" (EX9200-RE footnote).

[8] "HPE Networking EX5200 Switch Series QuickSpecs," HPE, a50014660enw, updated Oct. 7, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50014660enw.html (accessed 2026-12-03). Verification: Overview, first paragraph; models EX5200-24T, -48T, -24MP, -48MP and expansion modules EX5200-EM-8Y, EX5200-EM-2C; Technical Specifications, "EX5200-48MP/48T: 880 Gbps (unidirectional)/ 1760 Gbps (bidirectional)" and "EX5200-24MP/24T: 640 Gbps (unidirectional)/ 1280 Gbps (bidirectional)".

[9] "HPE Networking EX4000 Switch Series," data sheet, HPE, a00150799enw, PDF dated Oct. 12, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150799enw (accessed 2026-12-04). Verification: Product overview, first sentence; model list (EX4000-12MP, -24MP and -48MP with 4, 4 and 8 × 2.5 MGig ports); packet switching capacities, "Non-blocking EX4000-48MP: 100 Gbps (unidirectional) /200 Gbps (bidirectional)", 48P/48T 176 Gbps.

[10] "HPE Networking EX4100-F Switch Series," data sheet, HPE, a00150847enw, PDF dated Oct. 12, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150847enw (accessed 2026-12-04). Verification: Product overview, first sentence; packet switching capacities, "Non-blocking EX4100-F-48P/48T: 128 Gbps (unidirectional)/256 Gbps (bidirectional)".

[11] "HPE Networking EX4100 Switch Series," data sheet, HPE, a00150781enw, PDF dated Oct. 13, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150781enw (accessed 2026-12-04). Verification: Product overview, first sentence; packet switching capacities, "EX4100-24MP: 236 Gbps (unidirectional)/472 Gbps (bidirectional)", 48P/48T 376 Gbps.

[12] "HPE Networking EX4100-H Switch Series," data sheet, HPE, a00150788enw, PDF dated Oct. 2, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150788enw (accessed 2026-12-03). Verification: Product description, first sentence.

[13] "EX4400 line of Ethernet switches," data sheet, HPE, a00150783enw, PDF dated May 4, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150783enw (accessed 2026-12-04). Verification: Product overview, first sentence; model list (24X, 48XP, 48MXP among them); packet switching capacities (EX4400-48F 912 Gbps, EX4400-48MXP/48MP 1020 Gbps, EX4400-24X and -24MP 1080 Gbps, 48XP/48T 696 Gbps, all "(bidirectional)").

[14] "HPE Networking EX4650 Switch Series," data sheet, HPE, a00150780enw, PDF dated Sep. 25, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150780enw (accessed 2026-12-04). Verification: Product overview, first sentence; hardware specifications, "2 Tbps (unidirectional)/4 Tbps (bidirectional)"; "Software features supported" lists (Multicast features: "PIM-SM, PIM-SSM, PIM-DM"); ordering information, EX4650-PFL and EX4650-AFL.

[15] "HPE Networking EX3400 Switch Series," data sheet, HPE, a50014095enw, PDF dated Sep. 30, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a50014095enw (accessed 2026-12-04). Verification: Product overview, first sentence; packet-switching capacities, "168 Gbps (unidirectional)/336 Gbps (bidirectional)" for the 48-port models.

[16] "Juniper Networks EX4300 line of Switches," data sheet, HPE, a00150782enw, PDF dated Oct. 15, 2025. [Online]. Available: https://www.hpe.com/psnow/doc/a00150782enw (accessed 2026-12-04). Verification: Product overview, first sentence; EX4300-48MP model entries; packet-switching capacities, "48MP: 464 Gbps (unidirectional)/ 928 Gbps (bidirectional)". The data sheet also lists EX4300 models that are off sale.

[17] "HPE Networking EX4600 Switch Series," data sheet, HPE, a00150785enw, PDF dated Oct. 12, 2026. [Online]. Available: https://www.hpe.com/psnow/doc/a00150785enw (accessed 2026-12-04). Verification: Product overview, first sentence; hardware specifications, "Switching capacity: 720 Gbps (unidirectional)/1.44 Tbps (bidirectional)"; the software feature lists (Layer 2, Link aggregation, Layer 3, High availability, MPLS, Device management, Traffic mirroring); "Campus distribution supporting IP Clos"; ordering information, EX4600-AFL and EX-QFX-MACSEC-AGG.

[18] "Determine a Campus Fabric Topology (EX and QFX Series Switches)," Mist Wired Assurance documentation, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wired/topics/concept/choose-campus-fabric-topology.html (accessed 2026-12-03). Verification: "Campus Fabric IP Clos for Micro-Segmentation at Access Layer", list "The following switches support Campus Fabric IP Clos" (core, distribution, access and services block devices); the EVPN Multihoming and Core-Distribution sections link to the JVD validated platforms.

[19] "Software Licenses for HPE Networking EX Switches," Licensing User Guide, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/license/juniper-licensing-user-guide/topics/concept/licenses-for-ex.html (accessed 2026-12-03). Verification: Table 2 (EX hardware and classes), Table 3 (Flex three-tier features, Advanced and Premium), Table 4 (MACsec SKUs and models), Table 5 (Flow Based Telemetry SKUs), Table 6 (EX4650 PFL and AFL), Tables 7 and 8 (EX92XX SFL, AFL, ML); note on hardware support above Table 1.

[20] "Feature Explorer," Pathfinder, HPE Juniper Networking. [Online]. Available: https://apps.juniper.net/feature-explorer/ (accessed 2026-12-03). Verification: Switching platforms EX3400, EX4000-8P to EX4000-48T, EX4100, EX4100 Multigigabit, EX4100-F, EX4100-H-12MP, -12T, -24F, -24MP, EX4300 Multigigabit, EX4400, EX4400 Multigigabit, EX4400-24X, EX4650-48Y, EX5200 and EX9200, Junos OS 26.2R1-S1 (the EX4600 is not listed); feature trees fetched as described in hpe.md, "Juniper sources" item 6. The gate matrices compare the leaf features (featureKey) of the trees for the ten EX4000 models, EX3400, EX4100-F, EX4100, EX4100 Multigigabit, EX4400, EX4400 Multigigabit, EX4400-24X, EX4300 Multigigabit, EX5200, EX4650-48Y and EX9200, fetched 2026-12-05.

[21] "Validated Platforms and Software," Campus Fabric EVPN Multihoming JVD, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-evpn-multihoming/validated-platforms.html (accessed 2026-12-03). Verification: page needs JavaScript; table Fabric, Role, Platform, OS (access EX4400-48P, EX4100-48P, EX4000 on Junos OS 24.4R2; collapsed core QFX5120-48Y-8C).

[22] "Validated Platforms and Software," Campus Fabric Core-Distribution ERB Using Juniper Mist Wired Assurance JVD, JVD-ENTWIRED-COREERB-02-01, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-core-distribution-erb-wired-assurance/validated-platforms.html (accessed 2026-12-03). Verification: page needs JavaScript; table per Junos OS release, 26.2R1 first (access EX4400-48P, EX3400, EX4100-48P; distribution and core QFX5120-48Y).

[23] "Validated Platforms and Software," Campus Fabric Core-Distribution CRB Using Juniper Mist Wired Assurance JVD, JVD-ENTWIRED-CORECRB-02-01, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-core-distribution-crb-wired-assurance/validated-platforms.html (accessed 2026-12-03). Verification: page needs JavaScript; table per Junos OS release, 26.2R1 first (access EX4400-48P, EX3400-48T; distribution EX4650-48Y-8C and QFX5120-48Y-8C; core QFX5120-48YM-8C).

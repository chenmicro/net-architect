# Cisco Campus Switches

**Scope: Cisco campus switches still on sale, checked Dec. 1, 2026.** The file covers
Catalyst 1200/1300, Catalyst 9000, C9000 Smart Switches and Industrial Ethernet. It
groups the series by generation so a design can tell an older platform from its
successor. It has three independent ladders: chassis switches, enterprise fixed
switches, and industrial switches. Meraki MS switches and embedded switches (ESS) are
out of scope. See the [Cisco hub](cisco.md) for other product lines; data center
Nexus switches are in [nexus-hardware.md](nexus-hardware.md).

## Series on sale

A series is on sale when the Cisco switch support index shows it without an
End-of-Sale or End-of-Support mark [1]. The index marks whole series only, so the
models inside each current series were checked against Cisco's end-of-sale notices.

**Whole series off sale** [1]: Catalyst 1000, 2960 family, 3560-CX, 3650, 3850, 4500,
6500, 6800, Micro, Digital Building and PON; IE2000, IE2000U, IE3000, IE3010, IE4000,
IE4010, IE5000, CGS 2500 and Embedded Services 2020.

**Models off sale inside current series:**

| Series | Off sale | Last order date | Cisco migration product |
|---|---|---|---|
| Catalyst 9500 | C9500-12Q, C9500-24Q, C9500-40X | — | C9500-32QC for C9500-12Q [2]; the data sheet history records the removal "as the switch models are end of sale" [3] |
| Catalyst 9500 | C9500-16X, C9500-NM-8X, C9500-NM-2Q | Apr. 30, 2026 | C9500-24Y4C [4] |
| Catalyst 9400 | C9400-SUP-1, C9400-SUP-1XL, C9400-SUP-1XL-Y | Apr. 30, 2025 | C9400X-SUP-2, C9400X-SUP-2XL [5] |
| Catalyst 9600 | C9600-LC-48S | Apr. 30, 2025 | — [6] |

The C9500 data sheet still lists C9500-16X in its ordering table [3]; the end-of-sale
notice is the later document [4]. With it gone, no UADP 2.0 model remains in the 9500
line.

## Chassis ladder

Cisco names the generation by the forwarding ASIC on the supervisor. A chassis keeps
its slots across generations; the supervisor sets the generation.

| Family | Chassis | Supervisor on sale | ASIC | Bandwidth per slot, as stated | Generation | SD-Access roles [29] |
|---|---|---|---|---|---|---|
| Catalyst 9400 | C9404R, C9407R, C9410R (2, 5, 8 line-card slots) | C9400X-SUP-2, C9400X-SUP-2XL | UADP 3.0sec | 240 / 480 Gbps, direction not stated [7] | UADP 3.0 | Edge, border and control plane, embedded wireless |
| Catalyst 9600 | C9606R (4 line-card slots) | C9600-SUP-1 | 3× UADP 3.0 | 2.4 Tbps (1.2 Tbps full-duplex) [8] | UADP 3.0 | Border and control plane |
| Catalyst 9600 | C9606R | C9600X-SUP-2 | 1× Silicon One Q200 | 6.4 Tbps (3.2 Tbps full-duplex) [8] | Silicon One Q200 | Border and control plane |
| C9610 Smart | C9610R (8 line-card slots) | C9610-SUP-3, C9610-SUP-3XL | 4× Silicon One E100 (SUP-3) or K100 (SUP-3XL), with a Q200L fabric ASIC | 6.4 Tbps (3.2 Tbps full-duplex) [9] | Smart Switch | Border and control plane |

The 9600 and C9610 data sheets give each figure as the sum of both directions, with the
per-direction ("full-duplex") value in brackets [8], [9]. The 9400 data sheet gives
"Gbps/slot" and "up to 9 Tbps of system bandwidth" with no direction [7], so do not
compare its figures with the 9600 numbers directly.

Cisco positions the 9400 as "modular access" and the 9600 as "modular core and
aggregation" [10]; the C9610 is for "large-scale campus core deployments" and is
the upgrade path for Catalyst 6500 and 6800 [11].

- **Catalyst 9400**: 25G, 40G and 100G line-card ports require SUP-2 or SUP-2XL [7].
- **Catalyst 9600**: C9600X line cards (C9600X-LC-56YL4C, C9600X-LC-32CD) require
  C9600X-SUP-2; the C9600-LC line cards work with either supervisor [8].
- **C9610**: C9600 and C9600X line cards fit the C9610R through the C9610-LC-ADPT
  adapter [9].
- **SD-Access roles** come from the Catalyst Center 3.3.2 compatibility matrix [29]. Catalyst
  9400 is the only chassis listed as a fabric edge and for embedded wireless; Catalyst 9600
  and C9610 are listed for border and control plane only. The matrix lists Catalyst 9400 as
  a policy extended node with the end-of-sale SUP-1 supervisors only.

## Enterprise fixed-switch ladder

The Catalyst 9000 and C9000 Smart lines run IOS XE. Catalyst 1200 and 1300/1300X run
a "customized Linux OS" and are managed through Cisco Business Dashboard, the web UI or
a CLI [12], [13]; no IOS XE, Catalyst Center or Meraki support is stated.

| Layer | Series | ASIC | Generation | Stacking | SD-Access roles [29] |
|---|---|---|---|---|---|
| Access, small business | Catalyst 1200 | Not stated | Cisco Business OS (released 2023) | None stated [12] | |
| Access, small business | Catalyst 1300 | Not stated | Cisco Business OS (released 2023) | Up to 8, front panel [13] | |
| Access, small business | Catalyst 1300X | Not stated | Cisco Business OS (released 2025) | Up to 8, own family only [13], [14] | |
| Access, branch | Catalyst 9200CX / 9200L / 9200 | UADP 2.0 Mini | UADP 2.0 | None (9200CX), StackWise-80 (9200L), StackWise-160 (9200) [15] | Edge; extended node |
| Access | Catalyst 9300L / 9300LM / 9300 | UADP 2.0 | UADP 2.0 | StackWise-320 (9300L/LM), StackWise-480 (9300) [16] | Edge, border and control plane, embedded wireless; extended node |
| Access | Catalyst 9300X | UADP 2.0sec | UADP 2.0 | StackWise-1T [16] | Edge, border and control plane, embedded wireless; extended node |
| Access | C9350 Smart | Silicon One A100 | Smart Switch | StackWise 1.6T [17] | Edge, border and control plane, embedded wireless; extended node |
| Core and aggregation | Catalyst 9500 high performance (C9500-32C, -32QC, -48Y4C, -24Y4C) | UADP 3.0 | UADP 3.0 | StackWise Virtual [3] | Edge, border and control plane, embedded wireless; policy extended node |
| Core and aggregation | Catalyst 9500X (C9500X-28C8D, -60L4D) | Silicon One Q200 | Silicon One Q200 | StackWise Virtual [3] | Border and control plane |
| Core and aggregation | C9550 Smart (1RU: -24L4CD, -48L4CD, -32C; 2RU: -96L4D, -64C-XL) | Silicon One E104 (1RU), E100 or K100 (2RU) | Smart Switch | Not stated [18] | Border and control plane, embedded wireless |

- **SD-Access roles** are from the Catalyst Center 3.3.2 compatibility matrix [29]: "Fabric
  Edge", "Fabric Border and Control Plane", "Catalyst 9800 Embedded Wireless", and
  "Extended Node or IOT Extension for SD-Access". The extended-node list names Catalyst
  9200 and 9300 and C9350 as extended, policy extended and supplicant-based extended
  nodes, and Catalyst 9500 as a policy extended node. An empty cell means the series is not
  in the matrix: Catalyst 1200, 1300 and 1300X are absent.
  - Catalyst 9200 is edge-only: it is not listed for border, control plane or embedded
    wireless. Catalyst 9500X and C9550 are not listed as edge.
  - C9350 border and control plane needs IOS XE 26.1 or later; the 24S, 48S, 48HM, 48HXG,
    12Y and 24Y models need 26.2. For a C9350 edge, "the Control Plane node must run on IOS
    XE 17.18.5" [29].
  - C9550 is listed only with IOS XE 26.2.x [29].
  - "IPv6 underlay is not supported on the C9200, C9350, C9550, C9610, IE3550, and IE9300
    Series Switches" [29].
- **Sub-family letters**: the data sheets do not expand "L", "LM", "CX" or "X". They
  describe 9200L, 9300L and 9300LM as fixed-uplink models, 9200 and 9300 as
  modular-uplink models, and 9200CX as compact [15], [16]. The 9300LM differs from the
  9300L in its uplinks (4× 25G instead of 4× 1G, 4× 10G or 2× 40G) and its power
  supplies, which are "different power supplies compared to the Catalyst 9300, 9300X, and
  9300L models"; the two stack together at StackWise-320 [16]. Rows are ordered
  fixed-uplink first, then modular.
- **Catalyst 9300X** adds line-rate crypto, "including 100G hardware-based IPsec," to
  the 9300 [16]. It stacks with the 9300 at StackWise-480 speed. The fixed-uplink
  9300L/LM cannot stack with the modular-uplink 9300 or 9300X [16].
- **Catalyst 1300X** differs from the 1300 in PoE (802.3bt 60 W), OSPF (1300X only),
  route scale (7168 vs. 990 IPv4 routes on 1G 1300 models) and a separate firmware
  line [13], [14].
- **C9000 Smart Switches** share one Silicon One architecture across access (A-series),
  fixed core (E-series) and modular core [11]. Cisco positions C9350 as the migration
  path for Catalyst 3850 and "existing Catalyst 9300 copper and fiber deployments," and
  the 1RU C9550 for Catalyst 9500 [11].
- The C9500-16X was the last UADP 2.0 model in the 9500 line; see
  [Series on sale](#series-on-sale).

### Ports and PoE

Downlink port types and PoE of the access-layer series, from each data sheet's model,
PoE and power-supply tables [12], [13], [15]–[17]. In the port columns, ✓ = at least one
model of the series has it and an empty cell = no model has it; RJ45 columns go by a
port's top speed. Each PoE column covers the models whose ports deliver that class: PoE+
30 W (802.3at), 60 W (Cisco UPOE, 802.3bt Type 3) or 90 W (Cisco UPOE+, 802.3bt Type 4).
A cell reads **budget(n)**: the largest PoE budget of such a model with its best
supported power supplies, and n = how many ports that budget runs at full class power.
n comes from the data sheet where it states one, otherwise from budget ÷ class, capped
at the model's ports of that class. An n below the port count means the model cannot
power every port at full class.

| Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 5G | RJ45 up to 10G, multigigabit | RJ45 10G/1G only | GE SFP | 10GE SFP+ | 25GE SFP28 | PoE+ 30 W | UPOE 60 W | UPOE+ 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Catalyst 1200 | ✓ | | | | | | | | 375W(12) | | | 10GE |
| Catalyst 1300 | ✓ | ✓ | | | ✓ | | ✓ | | 740W(24) | | | 10GE |
| Catalyst 1300X | ✓ | ✓ | ✓ | | | | | | 740W(24) | 740W(8) | | 10GE |
| Catalyst 9200CX | ✓ | | | ✓ | | | | | 240W(8) | 240W(4) | | 10GE |
| Catalyst 9200L | ✓ | | | ✓ | | | | | 1440W(48) | | | 25GE |
| Catalyst 9200 | ✓ | | | ✓ | | | | | 1440W(48) | | | 40GE |
| Catalyst 9300L | ✓ | | | ✓ | | | | | 1440W(48) | 1775W(30) | | 40GE |
| Catalyst 9300LM | ✓ | | | ✓ | | | | | | 1790W(29) | | 25GE |
| Catalyst 9300 | ✓ | ✓ | ✓ | ✓ | | ✓ | | | 1440W(48) | 2880W(48) | 2880W(21) | 40GE |
| Catalyst 9300X | | | ✓ | ✓ | | | | ✓ | | | 3390W(37) | 100GE |
| C9350 Smart | ✓ | ✓ | ✓ | ✓ | | ✓ | | ✓ | 1440W(48) | 2880W(48) | 4320W(48) | 100GE |

- **10GE copper**: on every Catalyst 9000 and C9350 model the 10GE copper ports are
  multigigabit (100M/1G/2.5G/5G/10G) [16], [17]. The Catalyst 9200 sheet says only "mGig
  ports up to 10G" without the speed set [15]. The Catalyst 1300 10GE copper ports
  "support 10 Gigabit and 1 Gigabit speeds" and nothing else is listed, so they are not
  multigigabit; they sit on the 10GE-only models (C1300-12XT-2X, -12XS, -16XTS, -24XS,
  -24XT, -24XTS), which also carry the 10GE SFP+ downlinks [13].
- **Mixed models**: most multigigabit models also carry 1G ports. For example,
  C9200L-48PXG-4X has 12 mGig and 36 1G ports [15], and C9300-48UXM has 36 ports at
  100M/1G/2.5G and 12 at 10G [16]. C9300X-48HXN and C9350-48HXN mix 5G and 10G ports.
- **PoE cells, source models**:
  - Catalyst 1200 and 1300: 375 W and 740 W are fixed budgets [12], [13].
  - Catalyst 1300X: C1300X-48P-4X for 30 W. For 60 W it is C1300X-24MU-4X, -24NGU-4X
    or -48NGU-4X, each with eight 60 W ports [13].
  - 9200CX: 240 W from the internal 315 W supply [15].
  - 9200, 9200L, 9300, 9300L and 9300LM: values are with two power supplies [15], [16].
    "Partial PoE+" models (C9200-48PL, C9200L-48PL-xx) reach 740 W only [15].
  - C9350: values are with three power supplies [17].
- **Ports below full power**:
  - C9300-48U, -48UB and C9300L-48UXG-xx run 60 W on "up to 30 ports" [16].
  - C9300-24H and -48H run UPOE+ 90 W "on 21 ports" [16].
  - The 9300LM and 9300X sheets state no port count. Their n is budget ÷ class, from
    C9300LM-48UX-4Y or -48U-4Y (1790 W) and C9300X-48HXN (3390 W). The C9300X sheet says
    "with 90W UPOE+" only for C9300X-48HX (3290 W). It lists -24HX (2160 W, all 24 ports)
    and -48HXN as "Cisco UPOE+" [16].
  - C9350 HX, HXN, HXG and HM models give 90 W on all 48 ports with 4320 W [17].
- **Uplinks**:
  - C9200 reaches 40GE only with C9200-NM-2Q, which is supported only on C9200-24PXG and
    -48PXG [15].
  - C9300 modules (up to 2× 40G) fit only C9300 and C9300X modules (up to 4× 100G) fit
    only C9300X [16].
  - C9350 reaches 4× 100G with C9350-NM-4C, which is supported only on C9350-24Y and
    -48HX/TX [17].
  - The Catalyst 1300X SFP28 ports are "10G Uplink, 25G available for stacking only"
    [13].

## Industrial ladder

All industrial series below are on sale; no model-level end-of-sale notice was found
in their data sheets or support pages [1].

| Series | Form | OS | Released | Generation |
|---|---|---|---|---|
| IE1000 | DIN rail, "lightly-managed" GUI switch, 4–8 downlinks | Not IOS XE (software release 1.9.x) | 2016 | Lightly managed [19] |
| Catalyst IE3100 Rugged | DIN rail, fixed, up to 18 downlinks | IOS XE | 2023 | IE3x00 [20] |
| Catalyst IE3100 Heavy Duty | IP67, M12, 8 ports | IOS XE | 2025 | IE3x00 [21] |
| Catalyst IE3200 Rugged | DIN rail, fixed, 8 + 2 SFP | IOS XE | 2019 | IE3x00 [22] |
| Catalyst IE3300 Rugged | DIN rail, modular (expansion modules) | IOS XE | 2019 | IE3x00 [23] |
| Catalyst IE3400 Rugged | DIN rail, "Adv. Modular" | IOS XE | 2019 | IE3x00 [24] |
| Catalyst IE3400 Heavy Duty | IP67, M12, 8–24 ports | IOS XE | 2019 | IE3x00 [25] |
| IE3500 / IE3505 Rugged | DIN rail, modular | IOS XE 26.1.1 and later | 2025 | IE3500 [26] |
| IE3500H / IE3505H Heavy Duty | IP67, 8–24 ports | IOS XE 26.x | 2025 | IE3500 [27] |
| Catalyst IE9300 Rugged (IE-9310, IE-9320) | 1RU rack mount, 28 ports, stackable | IOS XE | 2022 | Rack mount [28] |

- The IE3x00 series share one release-notes train ("Catalyst IE3x00, IE3100 Rugged,
  IE3100 Heavy Duty, IE3400 Heavy Duty, and ESS3300") [22]. The IE3400 Heavy Duty uses
  the "same software image as the Cisco Catalyst IE3x00 Rugged Series" [25].
- IE3500 is "the first Cisco IE switch to incorporate IEEE802.1Qbu and IEEE802.3br
  based frame-preemption technology" [26] and has its own IOS XE 26.x guides. Cisco does
  not call it the successor of IE3300 or IE3400; the generation split here follows the
  release date and software train.
- The IE3105, IE3505 and IE3505H models carry advanced features over the IE3100,
  IE3500 and IE3500H in the same chassis [20], [26], [27].

## Feature gates

Features gained at each step, in two tables: access switches, then core and aggregation
switches. The two are different roles, not one ladder. On IOS XE platforms many of these
features also need the Network Advantage licence: the 9300 data sheet lists BGP, full OSPF
and EIGRP, IS-IS, VRF, VXLAN, LISP, TrustSec, MPLS, mVPN, ETA and IPsec as
Advantage-only [16].

### Access

Catalyst 9400 is here: Cisco positions it as "modular access" [10].

| Step | Features gained |
|---|---|
| Catalyst 1200 → 1300 | Front-panel stacking of up to 8 switches, 2.5G and 10G copper models [12], [13] |
| Catalyst 1300 → 1300X | OSPF, 7168 IPv4 routes (990 on 1G Catalyst 1300 models), 60 W PoE, higher stacking bandwidth [13] |
| Catalyst 1300X → 9200 | IOS XE and Catalyst Center management, SD-Access edge and extended node, StackWise, MACsec-128, full Flexible NetFlow, PIM-SM/SSM, OSPF, EIGRP and IS-IS [15], [29] |
| Catalyst 9200 → 9300, 9300L, 9300LM | SD-Access border, control plane and embedded wireless [29]. The 9300 data sheet also lists features the 9200 data sheet does not: BGP, MPLS (L3VPN, VPLS, EoMPLS), BGP EVPN VXLAN, NAT, PBR, AVC/NBAR2, ETA, application hosting, ThousandEyes tests, AVB, xFSU [15], [16] |
| Catalyst 9300 → 9300X | Hardware IPsec up to 100G (HSEC key), StackWise-1T, twice the app-hosting resources, 39,000 IPv4 routes (32,000 on 9300) [16] |
| Catalyst 9300X → C9350 | Silicon One A100, MACsec and IPsec with AES-GCM-256, Rosen MVPN, 192,000 IPv4 routes, StackWise 1.6T [17], [30] |
| Catalyst 9300X → 9400 (C9400X-SUP-2/2XL), modular access | Redundant supervisors and StackWise Virtual "with ISSU"; up to 384 PoE ports in one chassis, with full UPOE+ 90 W on 260 of them at maximum power; Flexible NetFlow "up to 384,000 flows". It keeps 100G hardware IPsec and the SD-Access edge, border, control plane and embedded wireless roles; "ETA is currently not supported in C9400X-SUP-2/2XL" [7], [29] |

Gaps inside a series:

- **9200 sub-families**: only 9200CX has BGP ("basic BGP from IOS-XE 17.13.1"), PTP and
  MACsec-256; C9200 has MACsec-128 [15]. AVC/NBAR2 and ETA are "Not supported on Cisco
  Catalyst 9200 Series switches" [32]. SD-Access virtual networks are 4 on C9200 (32 on
  C9200-24PB/-48PB), 1 on 9200L and 16 on 9200CX; 9200L "is not supported as Fabric Edge
  for SD-Access Wireless" [15].
- **9300 sub-families**: hardware IPsec is on 9300X only; StackPower is on the
  modular-uplink 9300 and 9300X only [16].
- **C9350** data sheet and 26.2 release notes do not mention PTP, AVB, ETA or StackWise
  Virtual, all of which the 9300 lists [16], [17], [30].

### Core and aggregation

Rows marked ↔ compare two options; each lists what one has and the other lacks.

| Step | Features gained |
|---|---|
| Catalyst 9500 high performance ↔ 9500X | 9500X adds WAN MACsec (HSEC key), 2 million IPv4 routes and 2 million sampled NetFlow entries; it lacks VPLS, MPLS over GRE, PIM-BIDIR, MKA high availability ("not available at FCS, but it is hardware capable"), and EVPN centralized gateway, ESI multihoming, SD-Access edge and Layer 2 border ("No") [3] |
| Catalyst 9500X → C9550 | Silicon One E100/E104/K100, StackWise Virtual on all front ports, ISSU, BGP EVPN and SD-Access from IOS XE 26.2.1; MPLS VPN and IPsec "not available at FHS" [18], [31] |
| Catalyst 9600 (C9600-SUP-1), modular core | 256,000 IPv4 routes, PIM-BIDIR, VPLS, MPLS over GRE, MPLS-TE, EVPN centralized gateway, ESI multihoming, Layer 2 border handoff, SD-Access border, control plane and Layer 2 border. Compared with the 9400 it has no PoE, and SD-Access edge is "Not available" [8], [29] |
| C9600-SUP-1 ↔ C9600X-SUP-2 | SUP-2 adds WAN MACsec (HSEC licence), 2 million IPv4 routes, 2 million sampled NetFlow entries, 256,000 MPLS labels. It lacks VPLS, MPLS over GRE, MPLS-TE and PIM-BIDIR ("not available at FCS, but it is hardware capable"), and EVPN centralized gateway, ESI multihoming, Layer 2 border handoff and SD-Access Layer 2 border ("Not available") [8] |
| C9600X-SUP-2 → C9610 (SUP-3/3XL) | Silicon One E100 or K100, up to 2 million IPv4 routes on SUP-3XL (1 million on SUP-3), NAT (26.1.1a), Rosen MVPN (26.2.1). StackWise Virtual, SD-Access and Flexible NetFlow are "not available at FCS, but it is hardware capable"; MPLS VPN labels "will be available in future software releases" [9], [33], [34] |

Gaps inside a series:

- **9500 high performance** has NAT, PTP and AVB; the 9500X column does not list them [3].

## Reading a model name

Cisco publishes no naming key for its campus switches; a search of cisco.com finds only
Cisco Community forum threads. The parts below come from the model names and the model
and ordering tables in the data sheets; for example, the 9300 ordering table lists
C9300L-48PF-4X-A as "48-port 1G copper with fixed 4x10G/1G SFP+ uplinks, full PoE+,
Network Advantage" [16]. A fixed-switch name is C and the series, a dash, the downlink
port count and letters for the port type and PoE, then the fixed uplinks, then the
licence. The same letter can mean different things in different lines, so read a part
against the line it is in.

| Part | Meaning |
|---|---|
| C and four digits | The series: C1200, C1300, C9200 to C9610. The C9000 Smart Switches (C9350, C9550, C9610) keep the C prefix but are not named Catalyst [11], [17]. Industrial names start with IE- (IE-3400, IE-9320); IEM- marks an expansion module (IEM-3300-8T) [24] |
| L, LM, CX, X after the series | Sub-families, not models. L: fixed uplinks (9200L, 9300L) [15], [16]. LM: "Catalyst 9300 mini" in the 9300 ordering table, with 4 × 25G uplinks [16]. CX: compact, fanless 9200 models [15]. X: a separate line with its own hardware or firmware: 9300X (UADP 2.0sec), 9500X (Silicon One Q200), 1300X [3], [13], [16] |
| Last digit 5 of an IE series | The advanced-feature model of the same hardware: IE-3105, IE3505 and IE3505H against IE3100, IE3500 and IE3500H [20], [26], [27] |
| T | 1G copper without PoE: C9300-48T "48 ports data" [16], C1300-24T-4G [13] |
| P, PL, PF, FP | PoE+ 30 W. On C9200 and C9200L, P is "full PoE+" and PL "partial PoE+" [15]. On C9300L, PF is "full PoE+": C9300L-48PF-4X has 890 W with its default power supply, C9300L-48P-4X 505 W [16]. On Catalyst 1200 and 1300, FP models have the larger budget: C1300-48FP-4X 740 W, C1300-48P-4X 375 W [13] |
| U | Cisco UPOE, 60 W: C9300-48U, C9350-48U [16], [17]. On Catalyst 1300X, U marks the models with 802.3bt Type 3 ports (C1300X-24MU-4X) [13] |
| H | Cisco UPOE+, 90 W: C9300-48H, C9300X-48HX, C9350-48HX [16], [17] |
| X after the PoE letter | 10G multigigabit copper: C9300-24UX, C9300X-48HX "48x 10G Multigigabit" [16] |
| XM, XG, XN, N | Mixed or slower multigigabit. C9300-48UXM: 36 ports up to 2.5G and 12 up to 10G. UXG and PXG: some 10G multigigabit ports, the rest 1G (C9300L-48UXG-4X: 12 + 36; C9200L-48PXG-4X: 12 + 36). C9300-48UN: 48 ports up to 5G. C9300X-48HXN: 8 ports up to 10G and 40 up to 5G [15], [16] |
| MGP; MU, NU, NGU (Catalyst 1300, 1300X) | MGP: 2.5G multigigabit with PoE+, mixed with 1G (C1300-48MGP-4X: 32 × 1G + 16 × 2.5G). On 1300X, M = 2.5G (24MU), N = 5G (10NU), NG = 1G plus 8 × 5G (24NGU, 48NGU) [13] |
| S | 1G SFP: C9300-24S, C9350-24S [16], [17]. In an IE name, S is a 100/1000 SFP port: IE-3400-8T2S has 8 copper ports and 2 SFP [24] |
| XT, XS, XTS (Catalyst 1300) | 10G copper, 10G SFP+, or both: C1300-24XT, -24XS, -24XTS [13] |
| Y | 25G SFP28: C9300X-24Y "24 ports 25G/10G/1G SFP28" [16]; C9500-48Y4C has 48 × 1/10/25G [3] |
| L in a core port field | 50G: C9500X-60L4D has 60 × 10/25/50G, C9550-48L4CD 48 × 50/25/10/1G [3], [18] |
| Q | 40G QSFP: C9300L-24UXG-2Q "2x 40G fixed uplinks"; C9500-32QC has 32 × 40G or 16 × 100G [3], [16] |
| C | 100G QSFP28: C9500-32C, C9550-32C, C9300X-NM-2C "2 x 100G/40G" [3], [16], [18] |
| D, CD | D = 400G: C9500X-28C8D has 28 × 40/100G and 8 × 40/100/200/400G [3]. CD = four 100/40G or two 400G uplinks (C9550-24L4CD) [18] |
| Uplink field after the second dash | Fixed uplinks, as count and letter: G = 1G, X = 10G SFP+, Y = 25G, Q = 40G (C9300L-24T-4G, C9300L-24T-4X, C9300LM-48T-4Y, C9300L-48UXG-2Q). A name without it has modular uplinks (C9300-48P) [16]. On C9200CX, 2X2G = 2 × 10G SFP+ and 2 × 1G copper [15]. On core switches the uplinks follow the downlinks without a dash: 48Y4C, 60L4D [3] |
| B | Higher-scale models. C9300-24UB, -24UXB, -48UB: 64,000 MAC addresses, 112,000 IPv4 routes and deeper buffers; they stack only with other higher-scale models [16]. C9200-24PB, -48PB: 32 SD-Access virtual networks instead of 4 [15] |
| H at the end of a 9200CX name | HVDC/AC internal power supply: C9200CX-8P-2XGH, C9200CX-8UXG-2XH [15] |
| -XL | The larger-scale variant: C9550-64C-XL is the K100 model [18]; C9610-SUP-3XL has K100 and up to 2 million IPv4 routes, against 1 million on SUP-3 [9] |
| Chassis digits | The total slot count, supervisor slots included: C9404R, C9407R and C9410R have 2, 5 and 8 line-card slots [7]; C9606R has 4 [8]; C9610R has 8 [9]. This is a pattern, not a Cisco definition |
| -NM-, -NIM-, -LC-, -SUP- | Network module (C9300-NM-8X), C9350 network interface module (C9350-NIM-2C), line card (C9600-LC-48S), supervisor (C9600X-SUP-2). In a module name the digit is the port count and the letter the port type; M is multigigabit copper (C9300-NM-4M "4 x 10G/mGig copper") [8], [16], [17] |
| -E, -A, -M | Licence ordered with the switch: Network Essentials, Network Advantage, or Meraki Advanced or Enterprise (C9300L-48T-4X-E, -A, -M) [16]. IE switches use -E and -A for the same two tiers (IE-3400-8P2S-E) [24] |
| = | Spare part (C9300X-NM-8M=) [16] |
| -D, -E on Catalyst 1200 and 1300 | Not expanded in the data sheets (C1200-8T-D, C1300-8T-E-2G) [12], [13] |

## References

[1] "Switches: Support and Downloads," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/switches/index.html (accessed 2026-12-01). Verification: the End-of-Sale and End-of-Support icons next to each series under "Catalyst Series Campus LAN Switches" and "Industrial Ethernet, Embedded, Heavy Duty, and Rugged"; each series page shows "Status".

[2] "End-of-Sale and End-of-Life Announcement for the Cisco C9500 selected Switch Models: C9500-12Q, C9500-24Q and C9500-40X," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/c9500-12q-c9500-24q-c9500-40x-eol.html (accessed 2026-12-01). Verification: Table 2, migration product per part number.

[3] "Cisco Catalyst 9500 Series Switches Data Sheet," Cisco, updated Oct. 6, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/nb-06-cat9500-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Introduction (UADP and Q200), Table 16 "Performance specifications" ASIC row with the Important notes ("UADP 3.0 based C9500-32C, 32QC, 24Y4C, and 48Y4C"), Table 29 "Ordering information", Document history entry of Dec. 12, 2024.

[4] "End-of-Sale and End-of-Life Announcement for the Cisco C9500-16X Switch and Network Modules C9500-NM-8X and C9500-NM-2Q," EOL15621, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/c9500-16x-switch-nm-c9500-nm-8x-nm-2q-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW"; Table 2 replacement column.

[5] "End-of-Sale and End-of-Life Announcement for Cisco Catalyst 9400 Series Supervisor 1 Module," EOL15392 (amended), Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9400-series-switches/catalyst-9400-series-supervisor-module-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW"; Table 2 replacement part numbers; note on the last supported release (IOS XE 17.18).

[6] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst 9600 Series 48-Port 1G Linecard (C9600-LC-48S)," EOL15383, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/catalyst-9600-series-48-port-1g-linecard-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW".

[7] "Cisco Catalyst 9400 Series Switches Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9400-series-switches/nb-06-cat9400-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights (UADP 3.0sec on C9400X-SUP-2/2XL), Table 1 chassis slots, Table 2 maximum bandwidth per slot, line-card port-density footnotes ("Requires SUP-2/2XL").

[8] "Cisco Catalyst 9600 Series Switches Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/catalyst-9600-series-switches/nb-06-cat9600-series-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Table 6 supervisor ASIC ("3x UADP 3.0", "1x Q200") and bandwidth per slot; line-card supervisor compatibility.

[9] "Cisco C9610 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/c9610-series-smart-switches/c9610-series-smart-switches-ds.html (accessed 2026-12-01). Verification: Table 2 chassis and per-slot bandwidth, Table 7 supervisor ASICs ("4x E100 and 1x Q200L", "4x K100 and 1x Q200L"), line-card table and C9610-LC-ADPT.

[10] "Cisco Catalyst 9000 Switching Platform FAQ," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9000/nb-06-cat9k-swit-plat-faq-cte-en.html (accessed 2026-12-01). Verification: "Product portfolio and positioning", Table 1 "Platform positioning".

[11] "Cisco C9000 Smart Switches At a Glance," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9000-switches/c9000-smart-switches-aag.html (accessed 2026-12-01). Verification: per-series sections and the comparison table (A-series, E-series ASIC architecture; upgrade paths).

[12] "Cisco Catalyst 1200 Series Switches Data Sheet," Cisco, updated Aug. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1200-series-switches/nb-06-cat1200-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Overview ("customized Linux OS software"), management section (Cisco Business Dashboard), model table; series release date 05-JUN-2023 on the 1200 support page.

[13] "Cisco Catalyst 1300 and 1300X Series Switches," data sheet, Cisco, updated Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: OS and management sections, stacking ("up to 8 switches in a stack", "Cross-stacking between Families is not supported"), routing and PoE rows that separate C1300 and C1300X SKUs.

[14] "Cisco Catalyst 1300X Series Switches," support page, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/switches/catalyst-1300x-series-switches/series.html (accessed 2026-12-01). Verification: "Series Release Date 01-NOV-2025", supported models, release notes for firmware 4.10.x.

[15] "Cisco Catalyst 9200 Series Switches Data Sheet," Cisco, updated Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9200-series-switches/nb-06-cat9200-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights ("UADP 2.0 Mini"), Table 1 and Table 2 switch configurations, Table 5 stacking.

[16] "Cisco Catalyst 9300 Series Switches Data Sheet," Cisco, updated Oct. 21, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights (UADP 2.0 for 9300 and 9300L/LM, UADP 2.0sec for 9300X), Table 1 product family configurations, Table 2 switch configurations, Table 5 stacking.

[17] "Cisco C9350 Series Smart Switches Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9350-series-smart-switches/c9350-series-smart-switches-ds.html (accessed 2026-12-01). Verification: "Chassis" section ("Silicon One A100/L"), stack bandwidth, Table 4 model list.

[18] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-01). Verification: Table 6 SKU and rack units, Table 12 SKU-to-ASIC mapping (E104, E100, K100).

[19] "Cisco Industrial Ethernet 1000 Series Switches Data Sheet," Cisco, updated May 3, 2023. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/industrial-ethernet-1000-series-switches/datasheet-c78-737277.html (accessed 2026-12-01). Verification: product overview ("lightly-managed switch"), model table; release notes "Software Release 1.9.6" and series release date on the IE1000 support page.

[20] "Cisco Catalyst IE3100 Rugged Series Data Sheet," Cisco, updated Nov. 20, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/catalyst-ie3100-rugged-series/catalyst-ie3100-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models (IE-3105 "Advanced features"), OS statement; series release date on the support page.

[21] "Cisco Catalyst IE3100 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/catalyst-ie3100-heavy-duty-series/catalyst-ie3100-heavy-duty-series-ds.html (accessed 2026-12-01). Verification: models table, OS statement; series release date on the support page.

[22] "Cisco Catalyst IE3200 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3200-rugged-series/cat-ie3200-rugged-series-ds.html (accessed 2026-12-01). Verification: models table, OS statement; the IE3200 support page lists the shared "Release Notes for Cisco Catalyst IE3x00, IE3100 Rugged, IE3100 Heavy Duty, IE3400 Heavy Duty, and ESS3300 Series Switches".

[23] "Cisco Catalyst IE3300 Rugged Series Data Sheet," Cisco, updated Nov. 17, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3300-rugged-series/catalyst-ie3300-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 base models and expansion modules, OS statement.

[24] "Cisco Catalyst IE3400 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3400-rugged-series/cat-ie3400-rugged-series-ds.html (accessed 2026-12-01). Verification: models and expansion-module tables, ordering labels ("Adv. Modular").

[25] "Cisco Catalyst IE3400 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3400-heavy-duty-series/datasheet-c78-742313.html (accessed 2026-12-01). Verification: Table 3 models; overview ("Same software image as the Cisco Catalyst IE3x00 Rugged Series").

[26] "Cisco IE3500 Rugged Series Data Sheet," Cisco, updated Nov. 20, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/ie3500-rugged-series/ie3500-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models (IE-3500 and IE-3505), frame-preemption statement, footnote "compatible with IOS XE 26.1.1 and later"; series release date on the support page.

[27] "Cisco IE3500 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/ie3500-heavy-duty-series/ie3500-heavy-duty-series-ds.html (accessed 2026-12-01). Verification: Table 3 models; IOS XE 26.2.x configuration guide on the support page.

[28] "Cisco Catalyst IE9300 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie9300-rugged-series/catalyst-ie9300-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models, OS statement; series release date on the support page.

[29] "Cisco Catalyst Center Compatibility Matrix," SD-Access, Catalyst Center release 3.3.2, Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/Website/enterprise/catalyst_center_compatibility_matrix/index-sda.html (accessed 2026-12-01). Verification: select release 3.3.2 and read the Device Role sections "Fabric Edge", "Fabric Border and Control Plane", "Wireless" and "Extended Node or IOT Extension for SD-Access", and the page notes; the same data is in resources/data-sda-min.json under "DNAC SDA Compatibility Matrix" → "3.3.2".

[30] "Release Notes for Cisco C9350 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9350-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: "New features" for 26.2.1 (IPsec ESP tunnel mode, Multicast VPN-Rosen, Flexible NetFlow enhancements) and "Limitations".

[31] "Release Notes for Cisco C9550 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9550-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: "New features" for 26.2.1 and "Limitations"; the C9550 data sheet [18] gives the FHS footnotes in its overview and Table 13.

[32] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-01). Verification: the "AVC (NBAR2)" and "Encrypted Traffic Analytics (ETA)" rows ("Not supported on Cisco Catalyst 9200 Series switches"); the matrix has licence-tier columns only, no platform columns.

[33] "Release Notes for Cisco C9610 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9610-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: Table 1 new software features for 26.2.1 (Multicast VPN-Rosen, switch-to-switch MACsec) and "Limitations".

[34] "Release Notes for Cisco C9610 Series Smart Switches, Cisco IOS XE 26.1.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9610-series-smart-switches-release-notes-261x.html (accessed 2026-12-01). Verification: Table 1 new software features for 26.1.1a (Network Address Translation, TrustSec inline tagging).

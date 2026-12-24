# Cisco Campus Switches

**Scope: Cisco campus switches still on sale, checked Dec. 1, 2026.** The file covers
Catalyst 1200/1300, Catalyst 9000, C9000 Smart Switches and Industrial Ethernet. It
groups the series by generation so a design can tell an older platform from its
successor. It has a chassis ladder, fixed switches by level (distribution and core, then access),
and an industrial ladder, then the switch's part of the campus Security sections (endpoint
authentication and identification, infrastructure device authentication, link encryption,
first-hop security) and Application experience sections
(application recognition, classification and marking, queuing and scheduling, application
policy) as the [campus guide](../../scenarios/campus-network.md#product-files) lays them out,
for the Catalyst 9300 on IOS XE 26.x. The Meraki MS switches, and what the Meraki dashboard manages
on the series below, are in [meraki-campus-switch.md](meraki-campus-switch.md). Embedded switches
(ESS) are out of scope. See the [Cisco hub](cisco.md) for other product lines; data center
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

## Reading a model name

Cisco publishes no naming key for its campus switches; a search of cisco.com finds only
Cisco Community forum threads. The parts below come from the model names and the model
and ordering tables in the data sheets; for example, the 9300 ordering table lists
C9300L-48PF-4X-A as "48-port 1G copper with fixed 4x10G/1G SFP+ uplinks, full PoE+,
Network Advantage" [7]. A fixed-switch name is C and the series, a dash, the downlink
port count and letters for the port type and PoE, then the fixed uplinks, then the
licence. The same letter can mean different things in different lines, so read a part
against the line it is in.

| Part | Meaning |
|---|---|
| C and four digits | The series: C1200, C1300, C9200 to C9610. The C9000 Smart Switches (C9350, C9550, C9610) keep the C prefix but are not named Catalyst [8], [9]. Industrial names start with IE- (IE-3400, IE-9320); IEM- marks an expansion module (IEM-3300-8T) [10] |
| L, LM, CX, X after the series | Sub-families, not models. L: fixed uplinks (9200L, 9300L) [11], [7]. LM: "Catalyst 9300 mini" in the 9300 ordering table, with 4 × 25G uplinks [7]. CX: compact, fanless 9200 models [11]. X: a separate line with its own hardware or firmware: 9300X (UADP 2.0sec), 9500X (Silicon One Q200), 1300X [3], [12], [7] |
| Last digit 5 of an IE series | The advanced-feature model of the same hardware: IE-3105, IE3505 and IE3505H against IE3100, IE3500 and IE3500H [13]–[15] |
| T | 1G copper without PoE: C9300-48T "48 ports data" [7], C1300-24T-4G [12] |
| P, PL, PF, FP | PoE+ 30 W. On C9200 and C9200L, P is "full PoE+" and PL "partial PoE+" [11]. On C9300L, PF is "full PoE+": C9300L-48PF-4X has 890 W with its default power supply, C9300L-48P-4X 505 W [7]. On Catalyst 1200 and 1300, FP models have the larger budget: C1300-48FP-4X 740 W, C1300-48P-4X 375 W [12] |
| U | Cisco UPOE, 60 W: C9300-48U, C9350-48U [7], [9]. On Catalyst 1300X, U marks the models with 802.3bt Type 3 ports (C1300X-24MU-4X) [12] |
| H | Cisco UPOE+, 90 W: C9300-48H, C9300X-48HX, C9350-48HX [7], [9] |
| X after the PoE letter | 10G multigigabit copper: C9300-24UX, C9300X-48HX "48x 10G Multigigabit" [7] |
| XM, XG, XN, N | Mixed or slower multigigabit. C9300-48UXM: 36 ports up to 2.5G and 12 up to 10G. UXG and PXG: some 10G multigigabit ports, the rest 1G (C9300L-48UXG-4X: 12 + 36; C9200L-48PXG-4X: 12 + 36). C9300-48UN: 48 ports up to 5G. C9300X-48HXN: 8 ports up to 10G and 40 up to 5G [11], [7] |
| MGP; MU, NU, NGU (Catalyst 1300, 1300X) | MGP: 2.5G multigigabit with PoE+, mixed with 1G (C1300-48MGP-4X: 32 × 1G + 16 × 2.5G). On 1300X, M = 2.5G (24MU), N = 5G (10NU), NG = 1G plus 8 × 5G (24NGU, 48NGU) [12] |
| S | 1G SFP: C9300-24S, C9350-24S [7], [9]. In an IE name, S is a 100/1000 SFP port: IE-3400-8T2S has 8 copper ports and 2 SFP [10] |
| XT, XS, XTS (Catalyst 1300) | 10G copper, 10G SFP+, or both: C1300-24XT, -24XS, -24XTS [12] |
| Y | 25G SFP28: C9300X-24Y "24 ports 25G/10G/1G SFP28" [7]; C9500-48Y4C has 48 × 1/10/25G [3] |
| L in a core port field | 50G: C9500X-60L4D has 60 × 10/25/50G, C9550-48L4CD 48 × 50/25/10/1G [3], [16] |
| Q | 40G QSFP: C9300L-24UXG-2Q "2x 40G fixed uplinks"; C9500-32QC has 32 × 40G or 16 × 100G [3], [7] |
| C | 100G QSFP28: C9500-32C, C9550-32C, C9300X-NM-2C "2 x 100G/40G" [3], [7], [16] |
| D, CD | D = 400G: C9500X-28C8D has 28 × 40/100G and 8 × 40/100/200/400G [3]. CD = four 100/40G or two 400G uplinks (C9550-24L4CD) [16] |
| Uplink field after the second dash | Fixed uplinks, as count and letter: G = 1G, X = 10G SFP+, Y = 25G, Q = 40G (C9300L-24T-4G, C9300L-24T-4X, C9300LM-48T-4Y, C9300L-48UXG-2Q). A name without it has modular uplinks (C9300-48P) [7]. On C9200CX, 2X2G = 2 × 10G SFP+ and 2 × 1G copper [11]. On core switches the uplinks follow the downlinks without a dash: 48Y4C, 60L4D [3] |
| B | Higher-scale models. C9300-24UB, -24UXB, -48UB: 64,000 MAC addresses, 112,000 IPv4 routes and deeper buffers; they stack only with other higher-scale models [7]. C9200-24PB, -48PB: 32 SD-Access virtual networks instead of 4 [11] |
| H at the end of a 9200CX name | HVDC/AC internal power supply: C9200CX-8P-2XGH, C9200CX-8UXG-2XH [11] |
| -XL | The larger-scale variant: C9550-64C-XL is the K100 model [16]; C9610-SUP-3XL has K100 and up to 2 million IPv4 routes, against 1 million on SUP-3 [17] |
| Chassis digits | The total slot count, supervisor slots included: C9404R, C9407R and C9410R have 2, 5 and 8 line-card slots [18]; C9606R has 4 [19]; C9610R has 8 [17]. This is a pattern, not a Cisco definition |
| -NM-, -NIM-, -LC-, -SUP- | Network module (C9300-NM-8X), C9350 network interface module (C9350-NIM-2C), line card (C9600-LC-48S), supervisor (C9600X-SUP-2). In a module name the digit is the port count and the letter the port type; M is multigigabit copper (C9300-NM-4M "4 x 10G/mGig copper") [19], [7], [9] |
| -E, -A, -M | Licence ordered with the switch: Network Essentials, Network Advantage, or Meraki Advanced or Enterprise (C9300L-48T-4X-E, -A, -M) [7]. IE switches use -E and -A for the same two tiers (IE-3400-8P2S-E) [10] |
| = | Spare part (C9300X-NM-8M=) [7] |
| -D, -E on Catalyst 1200 and 1300 | Not expanded in the data sheets (C1200-8T-D, C1300-8T-E-2G) [20], [12] |

## Chassis ladder

Cisco names the generation by the forwarding ASIC on the supervisor. A chassis keeps
its slots across generations; the supervisor sets the generation.

| Family | Chassis | Supervisor on sale | ASIC | Bandwidth per slot, as stated | Generation | SD-Access roles [21] |
|---|---|---|---|---|---|---|
| Catalyst 9400 | C9404R, C9407R, C9410R (2, 5, 8 line-card slots) | C9400X-SUP-2, C9400X-SUP-2XL | UADP 3.0sec | 240 / 480 Gbps, direction not stated [18] | UADP 3.0 | Edge, border and control plane, embedded wireless |
| Catalyst 9600 | C9606R (4 line-card slots) | C9600-SUP-1 | 3× UADP 3.0 | 2.4 Tbps (1.2 Tbps full-duplex) [19] | UADP 3.0 | Border and control plane |
| Catalyst 9600 | C9606R | C9600X-SUP-2 | 1× Silicon One Q200 | 6.4 Tbps (3.2 Tbps full-duplex) [19] | Silicon One Q200 | Border and control plane |
| C9610 Smart | C9610R (8 line-card slots) | C9610-SUP-3, C9610-SUP-3XL | 4× Silicon One E100 (SUP-3) or K100 (SUP-3XL), with a Q200L fabric ASIC | 6.4 Tbps (3.2 Tbps full-duplex) [17] | Smart Switch | Border and control plane |

The 9600 and C9610 data sheets give each figure as the sum of both directions, with the
per-direction ("full-duplex") value in brackets [19], [17]. The 9400 data sheet gives
"Gbps/slot" and "up to 9 Tbps of system bandwidth" with no direction [18], so do not
compare its figures with the 9600 numbers directly.

Cisco positions the 9400 as "modular access" and the 9600 as "modular core and
aggregation" [22]; the C9610 is for "large-scale campus core deployments" and is
the upgrade path for Catalyst 6500 and 6800 [8].

- **Catalyst 9400**: 25G, 40G and 100G line-card ports require SUP-2 or SUP-2XL [18].
- **Catalyst 9600**: C9600X line cards (C9600X-LC-56YL4C, C9600X-LC-32CD) require
  C9600X-SUP-2; the C9600-LC line cards work with either supervisor [19].
- **C9610**: C9600 and C9600X line cards fit the C9610R through the C9610-LC-ADPT
  adapter [17].
- **SD-Access roles** come from the Catalyst Center 3.3.2 compatibility matrix [21]. Catalyst
  9400 is the only chassis listed as a fabric edge and for embedded wireless; Catalyst 9600
  and C9610 are listed for border and control plane only. The matrix lists Catalyst 9400 as
  a policy extended node with the end-of-sale SUP-1 supervisors only.

### Feature gates

The core chassis differ by supervisor generation. Rows list the features that differ, and
AVC/NBAR2, which the access series and Catalyst 9400 have, from Cisco Feature Navigator, all releases (CAT9600 for SUP-1, C9600X-SUP-2, C9610-SUP-3/3XL)
[23]; the two Layer 2 border rows come from the 9600 data sheet [19]. An empty cell means the
source lists no support; † = Feature Navigator lists it but the data sheet says "not
available".

| Feature | C9600-SUP-1 | C9600X-SUP-2 | C9610 (SUP-3/3XL) |
|---|---|---|---|
| WAN MACsec (HSEC licence) |  | ✓ |  |
| NAT | ✓ |  | ✓ |
| VPLS | ✓ |  |  |
| EoMPLS over GRE | ✓ |  |  |
| MPLS-TE | ✓ | ✓ † |  |
| PIM-BIDIR | ✓ |  |  |
| EVPN centralized gateway | ✓ | ✓ † |  |
| ESI multihoming | ✓ | ✓ † |  |
| Layer 2 border handoff | ✓ |  |  |
| SD-Access Layer 2 border | ✓ |  |  |
| AVC/NBAR2 |  |  |  |

- **Open conflicts**: the 9600 data sheet lists MPLS-TE as "not available at FCS, but it is
  hardware capable" and EVPN centralized gateway and ESI multihoming as "Not available" on
  C9600X-SUP-2; Feature Navigator lists "MPLS-TE: AutoTunnel Mesh Groups", "Asymmetric IRB
  (Centralized Gateway)" and "ESI Multihome" features for it [19], [23].
- **AVC/NBAR2**: the 9600 System Management Configuration Guide for IOS XE 26.x has no
  application recognition chapter [42], and the Cisco C9000 AVC guide lists the C9350 only
  [43].
- C9610: NAT came in IOS XE 26.1.1a. StackWise Virtual, SD-Access and Flexible NetFlow are
  "not available at FCS, but it is hardware capable"; MPLS VPN labels "will be available in
  future software releases" [17], [24], [25]. Rosen MVPN is listed on all three [23].
- Catalyst 9400 (C9400X-SUP-2/2XL), the modular access chassis, has redundant supervisors,
  StackWise Virtual "with ISSU", up to 384 PoE ports (full UPOE+ 90 W on 260 at maximum
  power), 100G hardware IPsec, and the SD-Access edge, border, control plane and embedded
  wireless roles; "ETA is currently not supported in C9400X-SUP-2/2XL" [18], [21]. AVC/NBAR2
  runs on C9400X-SUP-2/2XL from IOS XE 17.7.1 [44]. The 9600
  has no PoE, and its SD-Access edge is "Not available" [19], [21].

## Distribution and core

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): distribution (D) and core
(C) are split by switching capacity, D below 3 Tbps and C at 3 Tbps or more. Capacity is that
of the largest model, in both directions. Cisco gives C9550 capacity "(full duplex)", which
is one direction, so it is doubled; the C9350 sheet gives a per-model "bandwidth
specification" without direction, which equals the port sum in both directions [16], [9]. The 9300X and C9350 fiber
models are distribution: more than half their downlinks are 25G.

| Level | Series | Capacity | Ports | ASIC | Generation | Stacking | SD-Access roles [21] |
|---|---|---|---|---|---|---|---|
| D | Catalyst 9300X, fiber models (C9300X-12Y, -24Y) | 2.0 Tbps (C9300X-24Y) [7] | 12 or 24 × 25G/10G/1G SFP28; network modules up to 4 × 100G [7] | UADP 2.0sec | UADP 2.0 | StackWise-1T [7] | Edge, border and control plane, embedded wireless; extended node |
| D | C9350 Smart, fiber models (C9350-12Y, -24Y) | 2.0 Tbps (C9350-24Y) [9] | 12 or 24 × 25G SFP28; up to 4 × 100G with C9350-NM-4C on C9350-24Y [9] | Silicon One A100 | Smart Switch | StackWise 1.6T [9] | Edge, border and control plane, embedded wireless; extended node |
| C | Catalyst 9500 high performance (C9500-32C, -32QC, -48Y4C, -24Y4C) | 6.4 Tbps (C9500-32C) [3] | 32 × 100G (32C); 32 × 40G or 16 × 100G (32QC); 48 or 24 × 25G with 4 × 100G (48Y4C, 24Y4C) [3] | UADP 3.0 | UADP 3.0 | StackWise Virtual [3] | Edge, border and control plane, embedded wireless; policy extended node |
| C | Catalyst 9500X (C9500X-28C8D, -60L4D) | 12 Tbps (C9500X-28C8D) [3] | 28 × 40/100G with 8 × 400G (28C8D); 60 × 10/25/50G with 4 × 400G (60L4D) [3] | Silicon One Q200 | Silicon One Q200 | StackWise Virtual [3] | Border and control plane |
| C | C9550 Smart (1RU: -24L4CD, -48L4CD, -32C; 2RU: -96L4D, -64C-XL) | 12.8 Tbps (2RU: 6.4 Tbps "full duplex") [16] | 50G (L models), 100G (32C, 64C-XL), 400G uplinks (CD, D) [16] | Silicon One E104 (1RU), E100 or K100 (2RU) | Smart Switch | Not stated [16] | Border and control plane, embedded wireless |

- **C9000 Smart Switches** share one Silicon One architecture across access (A-series),
  fixed core (E-series) and modular core [8]. Cisco positions the 1RU C9550 as the migration
  path for Catalyst 9500 [8].
- The C9500-16X was the last UADP 2.0 model in the 9500 line; see
  [Series on sale](#series-on-sale).

### Feature gates

The D series have the features of the access series in the same data sheet: see the feature
gates under [Access](#access). The core rows list the features that differ, and AVC/NBAR2,
which the access series have, from Cisco Feature Navigator, all releases
[23]; SD-Access rows come from the Catalyst Center compatibility matrix [21] and the Layer 2
border row from the 9500 data sheet [3]. An empty cell means the source lists no support;
† = Feature Navigator lists it but the data sheet says no or "not available"; ‡ = the data
sheet lists it but Feature Navigator does not.

| Feature | 9500 high performance | 9500X | C9550 |
|---|---|---|---|
| WAN MACsec (HSEC key) |  | ✓ |  |
| MPLS VPN | ✓ | ✓ | ✓ † |
| VPLS | ✓ |  |  |
| EoMPLS over GRE | ✓ |  |  |
| PIM-BIDIR | ✓ |  |  |
| EVPN centralized gateway | ✓ | ✓ † |  |
| ESI multihoming | ✓ | ✓ † |  |
| NAT | ✓ |  | ✓ |
| PTP | ✓ | ✓ † |  |
| AVB | ✓ ‡ |  |  |
| SD-Access edge [21] | ✓ |  |  |
| SD-Access Layer 2 border | ✓ |  |  |
| SD-Access embedded wireless [21] | ✓ |  | ✓ |
| AVC/NBAR2 |  |  |  |

- **Open conflicts**: the 9500 data sheet marks EVPN centralized gateway and ESI
  multihoming "No" for 9500X and does not list PTP for it, while Feature Navigator lists
  "Asymmetric IRB (Centralized Gateway)", "ESI Multihome" and PTP features [3], [23]. The
  C9550 data sheet says MPLS VPN is "not available at FHS"; Feature Navigator lists L3VPN and
  MPLS VPNv4/v6 interworking [16], [23]. Feature Navigator lists no AVB for any core switch [23].
  The 9500 System Management Configuration Guide for IOS XE 26.x has the AVC chapter, but its
  feature history gives AVC "only on the C9500-12Q, C9500-16X, C9500-24Q, C9500-40X models";
  for 9500 high performance Feature Navigator lists "SDAVC Support on 9500H" and no NBAR or
  AVC feature [45], [23]. The Cisco C9000 AVC guide lists the C9350 only, not the C9550 [43].
- C9550 adds StackWise Virtual on all front ports and ISSU; BGP EVPN and SD-Access need IOS XE
  26.2.1 [16], [26]. Its "MKA high availability" ("HA/SSO support for MKA") is listed;
  9500X lists it as "not available at FCS, but it is hardware capable" [23], [3].
- 9500X adds 2 million IPv4 routes and 2 million sampled NetFlow entries [3].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): the tier (A1 to A3) comes
from the series' features, the speed (1G, 2.5G/5G, 10G) from each model's downlink ports.
Capacity is that of the largest model at that speed, in both directions; C9350 figures are
the per-model "bandwidth specification" of the C9350 data sheet, which equals the port sum in
both directions [9].

The A3 series are those the Catalyst Center compatibility matrix lists as SD-Access fabric
edge: 9200CX, 9200L, 9200, 9300L, 9300LM, 9300, 9300X and C9350 [21]. The fabric edge is the
access role; border and control plane are distribution and core roles and appear in the feature
gates. Catalyst 1300X has OSPF but no SD-Access role, so it is A2. Catalyst 1200 has static
routes only and Catalyst 1300 RIPv2 only [20], [12].

The Catalyst 9000 and C9000 Smart lines run IOS XE. Catalyst 1200 and 1300/1300X run
a "customized Linux OS" and are managed through Cisco Business Dashboard, the web UI or
a CLI [20], [12]; no IOS XE, Catalyst Center or Meraki support is stated.

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | Catalyst 1200 (176 Gbps) [20] | Catalyst 1300X, 1G models (240 Gbps) [12] | Catalyst 9200CX (128 Gbps) [11] |
|  | Catalyst 1300, 1G models (224 Gbps) [12] |  | Catalyst 9300, 1G models (256 Gbps) [7] |
|  |  |  | Catalyst 9200L (392 Gbps) [11] |
|  |  |  | Catalyst 9200 (400 Gbps) [11] |
|  |  |  | Catalyst 9300LM (440 Gbps) [7] |
|  |  |  | Catalyst 9300L (472 Gbps) [7] |
|  |  |  | C9350, 1G models and -48HXG (928 Gbps) [9] |
| 2.5G/5G |  | Catalyst 1300X-24MU, -10NU (200 Gbps) [12] | Catalyst 9300-48UXM, -48UN (640 Gbps) [7] |
|  |  |  | Catalyst 9300X-48HXN (960 Gbps) [7] |
|  |  |  | C9350-48HM, -48HXN (1.0 Tbps) [9] |
| 10G | Catalyst 1300, 10G models: XT, XS, XTS (480 Gbps) [12] |  | Catalyst 9300-24UX, -24UXB (640 Gbps) [7] |
|  |  |  | Catalyst 9300X-48HX, -48TX, -24HX (1.76 Tbps) [7] |
|  |  |  | C9350-48HX, -48TX, -24HX (1.76 Tbps) [9] |

- Speeds are per model: C9350-48HXG has 24 × 10G and 24 × 1G, exactly half, so it stays 1G;
  C9350-48HXN has 12 × 10G and 36 × 5G; C9350-48HM has 48 × 2.5G [27]. C9300-48UXM has
  36 × 2.5G and 12 × 10G; C9300X-48HXN 8 × 10G and 40 × 5G [7]. C1300X-24MU has 24 × 2.5G
  and -10NU 10 × 5G [12].
- C9350 and C9300X copper tie at 1.76 Tbps; C9350 comes later for its features.

Series details:

| Tier | Series | ASIC | Generation | Stacking | SD-Access roles [21] |
|---|---|---|---|---|---|
| A1 | Catalyst 1200 | Not stated | Cisco Business OS (released 2023) | None stated [20] | |
| A1 | Catalyst 1300 | Not stated | Cisco Business OS (released 2023) | Up to 8, front panel [12] | |
| A2 | Catalyst 1300X | Not stated | Cisco Business OS (released 2025) | Up to 8, own family only [12], [28] | |
| A3 | Catalyst 9200CX / 9200L / 9200 | UADP 2.0 Mini | UADP 2.0 | None (9200CX), StackWise-80 (9200L), StackWise-160 (9200) [11] | Edge; extended node |
| A3 | Catalyst 9300L / 9300LM / 9300 | UADP 2.0 | UADP 2.0 | StackWise-320 (9300L/LM), StackWise-480 (9300) [7] | Edge, border and control plane, embedded wireless; extended node |
| A3 | Catalyst 9300X, copper models | UADP 2.0sec | UADP 2.0 | StackWise-1T [7] | Edge, border and control plane, embedded wireless; extended node |
| A3 | C9350 Smart, copper and 1G fiber models | Silicon One A100 | Smart Switch | StackWise 1.6T [9] | Edge, border and control plane, embedded wireless; extended node |

- **SD-Access roles** are from the Catalyst Center 3.3.2 compatibility matrix [21]: "Fabric
  Edge", "Fabric Border and Control Plane", "Catalyst 9800 Embedded Wireless", and
  "Extended Node or IOT Extension for SD-Access". The extended-node list names Catalyst
  9200 and 9300 and C9350 as extended, policy extended and supplicant-based extended
  nodes, and Catalyst 9500 as a policy extended node. An empty cell means the series is not
  in the matrix: Catalyst 1200, 1300 and 1300X are absent.
  - Catalyst 9200 is edge-only: it is not listed for border, control plane or embedded
    wireless. Catalyst 9500X and C9550 are not listed as edge.
  - C9350 border and control plane needs IOS XE 26.1 or later; the 24S, 48S, 48HM, 48HXG,
    12Y and 24Y models need 26.2. For a C9350 edge, "the Control Plane node must run on IOS
    XE 17.18.5" [21].
  - C9550 is listed only with IOS XE 26.2.x [21].
  - "IPv6 underlay is not supported on the C9200, C9350, C9550, C9610, IE3550, and IE9300
    Series Switches" [21].
- **Sub-family letters**: the data sheets do not expand "L", "CX" or "X"; the 9300
  ordering table calls the 9300LM "Catalyst 9300 mini" [7]. They describe 9200L, 9300L and 9300LM as fixed-uplink models, 9200 and 9300 as
  modular-uplink models, and 9200CX as compact [11], [7]. The 9300LM differs from the
  9300L in its uplinks (4× 25G instead of 4× 1G, 4× 10G or 2× 40G) and its power
  supplies, which are "different power supplies compared to the Catalyst 9300, 9300X, and
  9300L models"; the two stack together at StackWise-320 [7]. Rows are ordered
  fixed-uplink first, then modular.
- **Catalyst 9300X** adds line-rate crypto, "including 100G hardware-based IPsec," to
  the 9300 [7]. It stacks with the 9300 at StackWise-480 speed. The fixed-uplink
  9300L/LM cannot stack with the modular-uplink 9300 or 9300X [7].
- **Catalyst 1300X** differs from the 1300 in PoE (802.3bt 60 W), OSPF (1300X only),
  route scale (7168 vs. 990 IPv4 routes on 1G 1300 models) and a separate firmware
  line [12], [28].

### Ports and PoE

Downlink port types and PoE by access level, from each data sheet's model, PoE and
power-supply tables [20], [12], [11], [7], [9]. A series whose models fall on different speeds
has one row per speed, as in the access matrix. In the port columns, ✓ = at least one model
of the row has it and an empty cell = no model has it; RJ45 columns go by a
port's top speed. Each PoE column covers the models whose highest class it is: PoE+
30 W (802.3at), 60 W (Cisco UPOE, 802.3bt Type 3) or 90 W (Cisco UPOE+, 802.3bt Type 4).
A cell reads **budget(n)**: the largest PoE budget of such a model with its best
supported power supplies, and n = how many ports that budget runs at full class power.
n comes from the data sheet where it states one, otherwise from budget ÷ class, capped
at the model's ports of that class. An n below the port count means the model cannot
power every port at full class.

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 5G | RJ45 up to 10G, multigigabit | RJ45 10G/1G only | GE SFP | 10GE SFP+ | 25GE SFP28 | PoE+ 30 W | UPOE 60 W | UPOE+ 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A1-1G | Catalyst 1200 | ✓ |  |  |  |  |  |  |  | 375W(12) |  |  | 10GE |
|  | Catalyst 1300 | ✓ | ✓ |  |  |  |  |  |  | 740W(24) |  |  | 10GE |
| A1-10G | Catalyst 1300 |  |  |  |  | ✓ |  | ✓ |  |  |  |  | 10GE |
| A2-1G | Catalyst 1300X | ✓ |  | ✓ |  |  |  |  |  | 740W(24) | 740W(8) |  | 10GE |
| A2-2.5G/5G | Catalyst 1300X |  | ✓ | ✓ |  |  |  |  |  |  | 740W(8) |  | 10GE |
| A3-1G | Catalyst 9200CX | ✓ |  |  | ✓ |  |  |  |  | 240W(8) | 240W(4) |  | 10GE |
|  | Catalyst 9300 | ✓ |  |  |  |  | ✓ |  |  | 1440W(48) | 1800W(30) | 2880W(21) | 40GE |
|  | Catalyst 9200L | ✓ |  |  | ✓ |  |  |  |  | 1440W(48) |  |  | 25GE |
|  | Catalyst 9200 | ✓ |  |  | ✓ |  |  |  |  | 1440W(48) |  |  | 40GE |
|  | Catalyst 9300LM | ✓ |  |  | ✓ |  |  |  |  |  | 1790W(29) |  | 25GE |
|  | Catalyst 9300L | ✓ |  |  | ✓ |  |  |  |  | 1440W(48) | 1775W(30) |  | 40GE |
|  | C9350 Smart | ✓ |  |  | ✓ |  | ✓ |  |  | 1440W(48) | 2880W(48) | 4320W(48) | 100GE |
| A3-2.5G/5G | Catalyst 9300 |  | ✓ | ✓ | ✓ |  |  |  |  |  | 2880W(48) |  | 40GE |
|  | Catalyst 9300X |  |  | ✓ | ✓ |  |  |  |  |  |  | 3390W(37) | 100GE |
|  | C9350 Smart |  | ✓ | ✓ | ✓ |  |  |  |  |  |  | 4320W(48) | 100GE |
| A3-10G | Catalyst 9300 |  |  |  | ✓ |  |  |  |  |  | 1440W(24) |  | 40GE |
|  | Catalyst 9300X |  |  |  | ✓ |  |  |  |  |  |  | 3290W(36) | 100GE |
|  | C9350 Smart |  |  |  | ✓ |  |  |  |  |  |  | 4320W(48) | 100GE |

- **10GE copper**: on every Catalyst 9000 and C9350 model the 10GE copper ports are
  multigigabit (100M/1G/2.5G/5G/10G) [7], [9]. The Catalyst 9200 sheet says only "mGig
  ports up to 10G" without the speed set [11]. The Catalyst 1300 10GE copper ports
  "support 10 Gigabit and 1 Gigabit speeds" and nothing else is listed, so they are not
  multigigabit; they sit on the 10GE-only models (C1300-12XT-2X, -12XS, -16XTS, -24XS,
  -24XT, -24XTS), which also carry the 10GE SFP+ downlinks [12].
- **PoE cells, source models**:
  - Catalyst 1200 and 1300: 375 W and 740 W are fixed budgets [20], [12].
  - Catalyst 1300X: C1300X-48P-4X for 30 W. For 60 W it is C1300X-24NGU-4X or -48NGU-4X
    at 1G and C1300X-24MU-4X at 2.5G/5G, each with eight 60 W ports [12].
  - 9200CX: 240 W from the internal 315 W supply [11].
  - 9200, 9200L, 9300, 9300L and 9300LM: values are with two power supplies [11], [7].
    "Partial PoE+" models (C9200-48PL, C9200L-48PL-xx) reach 740 W only [11].
  - C9350: values are with three power supplies [9]. Catalyst 9300 at 1G: C9300-48P,
    -48U and -48H; at 2.5G/5G: C9300-48UXM and -48UN (2880 W); at 10G: C9300-24UX [7].
- **Ports below full power**:
  - C9300-48U, -48UB and C9300L-48UXG-xx run 60 W on "up to 30 ports" [7].
  - C9300-24H and -48H run UPOE+ 90 W "on 21 ports" [7].
  - The 9300LM and 9300X sheets state no port count. Their n is budget ÷ class, from
    C9300LM-48UX-4Y or -48U-4Y (1790 W) and C9300X-48HXN (3390 W). The C9300X sheet says
    "with 90W UPOE+" only for C9300X-48HX (3290 W). It lists -24HX (2160 W, all 24 ports)
    and -48HXN as "Cisco UPOE+" [7].
  - C9350 HX, HXN, HXG and HM models give 90 W on all 48 ports with 4320 W [9].
- **Uplinks**:
  - C9200 reaches 40GE only with C9200-NM-2Q, which is supported only on C9200-24PXG and
    -48PXG [11].
  - C9300 modules (up to 2× 40G) fit only C9300 and C9300X modules (up to 4× 100G) fit
    only C9300X [7].
  - C9350 reaches 4× 100G with C9350-NM-4C, which is supported only on C9350-24Y and
    -48HX/TX [9].
  - The Catalyst 1300X SFP28 ports are "10G Uplink, 25G available for stacking only"
    [12].

Mixed-port models: a minority of multigigabit downlinks next to 1G ports, so that a few
Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links without an all-multigigabit switch.
They keep the 1G speed of their tier:

- C9200L-48PXG-4X and -48PXG-2Y: 12 × 10G mGig next to 36 × 1G; the 24PXG models and C9200
  PXG models likewise [11]. C9200CX-8UXG-2X is the compact version [11].
- C9300L-48UXG: 12 × 10G next to 36 × 1G; C9300L-24UXG: 8 × 10G next to 16 × 1G;
  C9300LM-48UX-4Y: 8 × 10G next to 40 × 1G [7].
- C9350-48HXG: 24 × 10G and 24 × 1G, exactly half [27].
- Catalyst 1300 MGP models: 16 × 2.5G next to 32 × 1G (48MGP); Catalyst 1300X NGU models:
  8 × 5G next to 16 or 40 × 1G [12].

### Feature gates

The rows list the features that differ between the access series, in tier order. For the
IOS XE series the source is Cisco Feature Navigator, all releases, which is the per-platform
list [23]; SD-Access rows come from the Catalyst Center compatibility matrix [21]. Feature
Navigator has no Catalyst 1200, 1300 or 1300X and no data for 9300LM, so those columns come
from the data sheets: the 9300 sheet lists features for the whole series in its licence
tables (Tables 16 and 17) [20], [12], [7]. An empty cell means the source lists no support.
† = Feature Navigator lists it but the data sheet does not, or says it is not supported;
‡ = the data sheet lists it but Feature Navigator does not. Both are open conflicts.

| Feature | C1200 [20] | C1300 [12] | C1300X [12] | 9200CX [11] | 9200L [11] | 9200 [11] | 9300LM [7] | 9300L [7] | 9300 [7] | 9300X [7] | C9350 [9] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Stacking |  | ✓ | ✓ |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **OSPF** (A2 gate) |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| IOS XE and Catalyst Center management |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| EIGRP |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| IS-IS |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| PIM-SM/SSM |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Flexible NetFlow |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MACsec |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MACsec-256 |  |  |  | ✓ |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| **SD-Access edge** (A3 gate) [21] |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| SD-Access extended node [21] |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| SD-Access border and control plane [21] |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| SD-Access embedded wireless [21] |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| BGP |  |  |  | ✓ | ✓ † | ✓ † | ✓ | ✓ | ✓ | ✓ | ✓ |
| PTP |  |  |  | ✓ |  |  | ✓ | ✓ | ✓ | ✓ |  |
| BGP EVPN VXLAN |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| MPLS L3VPN |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| VPLS |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ |  |
| NAT |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| AVC/NBAR2 |  |  |  |  | ✓ † | ✓ † | ✓ | ✓ | ✓ | ✓ | ✓ |
| ETA |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ |  |
| IPsec |  |  |  | ✓ † | ✓ † | ✓ † | ✓ | ✓ | ✓ | ✓ | ✓ |
| Hardware IPsec up to 100G |  |  |  |  |  |  |  |  |  | ✓ |  |
| Application hosting |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| ThousandEyes agent |  |  |  |  |  |  | ✓ | ✓ ‡ | ✓ | ✓ |  |
| AVB |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ |  |
| xFSU |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |
| StackWise Virtual |  |  |  |  |  |  |  | ✓ † | ✓ † |  |  |
| StackPower |  |  |  |  |  |  |  |  | ✓ | ✓ | ✓ |
| Rosen MVPN |  |  |  |  |  |  | ✓ | ✓ | ✓ | ✓ | ✓ |

- **Licence for A3**: on the 9300, BGP, full OSPF and EIGRP, IS-IS, VXLAN, LISP, MPLS, mVPN,
  xFSU, AVB, PTP and MACsec-256 need Network Advantage (Table 16); SD-Access, AVC/NBAR2, ETA,
  IPsec, application hosting and ThousandEyes need Cisco Catalyst or DNA Advantage (Table 17).
  Network Advantage is sold only with the Advantage subscription [7]. Hardware IPsec on 9300X
  also needs an HSEC key [7]. The C9350 data sheet describes only unified licensing through a
  Cisco Networking Subscription, without feature tiers [9].
- **9200 sub-families**: only 9200CX has BGP ("basic BGP from IOS-XE 17.13.1"), PTP and
  MACsec-256; C9200 and 9200L have MACsec-128 [11]. AVC/NBAR2 and ETA are "Not supported on
  Cisco Catalyst 9200 Series switches" [29]. SD-Access virtual networks are 4 on C9200 (32 on
  C9200-24PB/-48PB), 1 on 9200L and 16 on 9200CX; 9200L "is not supported as Fabric Edge for
  SD-Access Wireless" [11].
- **9300 sub-families**: hardware IPsec is on 9300X only; StackPower is on the
  modular-uplink 9300 and 9300X only [7]. 9300X adds StackWise-1T, twice the app-hosting
  resources and 39,000 IPv4 routes (32,000 on 9300) [7].
- **Open conflicts (†, ‡)**: on 9200L and 9200, Feature Navigator lists "Dynamic BGP Peering
  for eVPN", "Wired Application Visibility and Control (Wired AVC) Flexible NetFlow (FNF)" and
  "IPSec Network Security", and on 9200CX "Pre-fragmentation For Ipsec VPNs" [23]; the 9200
  data sheet gives basic BGP to 9200CX only, and the subscription matrix says AVC/NBAR2 is
  "Not supported on Cisco Catalyst 9200 Series switches" [11], [29]. On 9300L and 9300,
  Feature Navigator lists "Stackwise Virtual ISSU" and EVPN interworking "with StackWise
  Virtual Mode"; the 9300 data sheet does not mention StackWise Virtual [23], [7]. The 9300
  data sheet lists ThousandEyes for the series; Feature Navigator lists the "ThousandEyes (TE)
  Enterprise Agent" on 9300 and 9300X only [7], [23].
- **C9350**: release by release, AVC/NBAR2, MPLS L3VPN and the SD-Access fabric edge came in
  17.18.2 [30], MACsec in 26.1.1a [31], and IPsec (IKEv2, ESP with GCM128 or GCM256) in 26.2.1
  [32]. Feature Navigator lists no PTP, AVB, ETA, ThousandEyes or VPLS for it [23].

## Industrial ladder

All industrial series below are on sale; no model-level end-of-sale notice was found
in their data sheets or support pages [1].

| Series | Form | OS | Released | Generation |
|---|---|---|---|---|
| IE1000 | DIN rail, "lightly-managed" GUI switch, 4–8 downlinks | Not IOS XE (software release 1.9.x) | 2016 | Lightly managed [33] |
| Catalyst IE3100 Rugged | DIN rail, fixed, up to 18 downlinks | IOS XE | 2023 | IE3x00 [13] |
| Catalyst IE3100 Heavy Duty | IP67, M12, 8 ports | IOS XE | 2025 | IE3x00 [34] |
| Catalyst IE3200 Rugged | DIN rail, fixed, 8 + 2 SFP | IOS XE | 2019 | IE3x00 [35] |
| Catalyst IE3300 Rugged | DIN rail, modular (expansion modules) | IOS XE | 2019 | IE3x00 [36] |
| Catalyst IE3400 Rugged | DIN rail, "Adv. Modular" | IOS XE | 2019 | IE3x00 [10] |
| Catalyst IE3400 Heavy Duty | IP67, M12, 8–24 ports | IOS XE | 2019 | IE3x00 [37] |
| IE3500 / IE3505 Rugged | DIN rail, modular | IOS XE 26.1.1 and later | 2025 | IE3500 [14] |
| IE3500H / IE3505H Heavy Duty | IP67, 8–24 ports | IOS XE 26.x | 2025 | IE3500 [15] |
| Catalyst IE9300 Rugged (IE-9310, IE-9320) | 1RU rack mount, 28 ports, stackable | IOS XE | 2022 | Rack mount [38] |

- The IE3x00 series share one release-notes train ("Catalyst IE3x00, IE3100 Rugged,
  IE3100 Heavy Duty, IE3400 Heavy Duty, and ESS3300") [35]. The IE3400 Heavy Duty uses
  the "same software image as the Cisco Catalyst IE3x00 Rugged Series" [37].
- IE3500 is "the first Cisco IE switch to incorporate IEEE802.1Qbu and IEEE802.3br
  based frame-preemption technology" [14] and has its own IOS XE 26.x guides. Cisco does
  not call it the successor of IE3300 or IE3400; the generation split here follows the
  release date and software train.
- The IE3105, IE3505 and IE3505H models carry advanced features over the IE3100,
  IE3500 and IE3500H in the same chassis [13]–[15].

## Security

The switch's part of the campus Security sections, for the Catalyst 9300 on IOS XE 26.x
[46]. Which series support MACsec and MACsec-256 is in the feature gates under
[Access](#access). The NAC side is in [ise.md](ise.md#security), the
mechanisms in [nac.md](../../techniques/nac.md).

### Endpoint authentication

**Identity-Based Networking Services (IBNS)** [46]:
- **Concurrent methods.** IBNS 2.0 runs 802.1X, MAB and web authentication at the same time
  on one session, so the method the endpoint supports completes first. The default priority
  is 802.1X, then MAB, then web authentication. Policies are written as identity control
  policies (class maps and policy maps), with service templates that are local or downloaded
  from the RADIUS server.
- **Conversion.** `authentication convert-to new-style` turns a legacy configuration into
  IBNS 2.0 policies, and cannot be undone.
- **Open or closed.** IBNS 1.0 defaults to `access-session closed` (no traffic before
  authentication). IBNS 2.0 defaults to open, where the port passes traffic according to its
  ACL before authentication; `access-session closed` per port closes it. With open
  authentication configured, the port grants access whatever its port-control setting.
- **Flexible ordering.** On multi-auth and multi-domain ports, the order of 802.1X, MAB and
  web authentication can be set, web authentication usually being the last fallback.

**Host modes** [46]:

| Mode | Endpoints on the port |
|---|---|
| Single host | One |
| Multiple hosts | Many; the first to authenticate opens the port for all |
| Multi-domain (MDA) | One in the data domain and one in the voice domain |
| Multiple authentication | Each endpoint authenticated on its own, any number on the data and voice VLANs; a RADIUS-assigned VLAN must match the port's operational VLAN, unless per-user VLAN assignment is on |

An access session limit profile, when set, overrides the host mode with a count of data and
voice sessions per port [46].

**Authorization results** on 802.1X and MAB sessions: VLAN, per-user ACL, Filter-ID,
downloadable ACL and redirect URL; standalone web authentication applies proxy ACLs, Filter-ID
and downloadable ACLs [46].

**When things fail** [46]:
- **No EAPOL answer.** With MAB on, the switch falls back to the endpoint's MAC address. If
  that fails too, the endpoint goes to the guest VLAN if one is set.
- **Bad 802.1X credentials** send the endpoint to the restricted VLAN, on access ports only.
- **ISE unreachable (critical authentication).** When every RADIUS server is dead, a new
  endpoint gets access in the critical VLAN, or the current VLAN on reauthentication. On a
  multi-auth port, `authentication event server dead action reinitialize vlan` moves every
  host on the port to the critical VLAN. The switch can reauthenticate critical ports when
  a server returns. Critical voice VLAN keeps phones working in the same case. The critical
  VLAN must be active on the switch, or the session retries forever and holds memory.
- **Dead-server detection.** A RADIUS server is marked dead only when both the time since the
  last valid packet and the number of consecutive timeouts pass their thresholds.

**RadSec** [46]:
- **Both transports.** IOS XE runs RADIUS over TLS and over DTLS, as a client for
  authentication and as a server for CoA, with per-server trustpoints and idle timeouts.
- **CoA over TLS only.** CoA requests received on the same channel as authentication work
  only over TLS (with the TLS watchdog), not over DTLS or plain RADIUS.
- **Limits.** No high availability; no DTLS ports 1 to 1024; no FQDN for CoA. Cisco
  recommends one transport type per server group.
- **With ISE 3.5**, which documents RADIUS over DTLS only
  ([ise.md](ise.md#endpoint-authentication)), the pair runs DTLS, so CoA cannot arrive on the
  authentication channel.

**Restrictions to design around** [46]:
- Port security does not work together with 802.1X on a port.
- Dynamic VLAN assignment is not supported on private VLAN ports.
- The voice VLAN and the access VLAN must differ.
- A downloadable ACL with duplicate entries fails the session's authorization.

### Endpoint identification

**Device sensor** [46]:
- **What it collects.** CDP, LLDP, DHCP, DHCPv6 and mDNS attributes from directly attached
  endpoints. It sends them to ISE in RADIUS accounting, by default only when a new TLV
  appears in a session.
- **Always on.** It is on by default and cannot be turned off.
- **Limits.** Access ports only (no trunks); one hop only; 32 monitored sessions per port;
  TLVs of at most 1,024 bytes each and 4,096 in total; idle sessions age out after 12 hours.

ISE's use of these attributes is in [ise.md](ise.md#endpoint-identification).

### Infrastructure device authentication

**NEAT (Network Edge Access Topology)** [46]:
- **What it does.** A compact switch outside the wiring closet authenticates as an 802.1X
  supplicant to its upstream switch. On success the upstream port changes from access to
  trunk, and its access VLAN becomes the trunk's native VLAN; the supplicant switch needs its
  trunk configured by hand (CISP).
- **BPDU guard.** If the upstream port has BPDU guard, `dot1x supplicant controlled
  transient` on the supplicant switch blocks its port during authentication, so that a BPDU
  does not error-disable the upstream port. This does not help when BPDU guard is enabled
  globally.
- **Exclusions.** MAB and NEAT are mutually exclusive on a port, and NEAT excludes TrustSec
  NDAC and SAP.

The SD-Access supplicant-based extended node uses the same idea with EAP-TLS; see
[catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-roles-by-level).

### Link encryption

The standards (802.1AE frame protection, 802.1X MKA, cipher suites, MKA versions) are in
[macsec.md](../../techniques/macsec.md).

**MACsec on the Catalyst 9300** [46]:
- **Connection types.**
  - Switch-to-host: MACsec with MKA, the switch acting as authenticator and key server.
  - Switch-to-switch: MKA, which Cisco recommends, or TrustSec SAP. SAP is not for ports
    above 10 Gbps and must not run together with uplink MKA on an interface.
- **Keys.** They come from 802.1X EAP (certificate-based) or a pre-shared key. Certificate-based
  MACsec needs `access-session closed` or multiple-host mode.
- **Ciphers.** GCM-AES-256 and the XPN suites need Network Advantage. XPN is recommended at 40
  Gbps and above, and is not supported switch-to-host.
- **Interoperability.** IOS XE speaks MKA version 1 only, which breaks MACsec with
  third-party devices that require version 2 or later.
- **Not supported:**
  - MACsec switch-to-host in SD-Access deployments or other overlays;
  - should-secure mode switch-to-host (PSK switch-to-switch only);
  - NBAR on MACsec switch-to-host ports;
  - EtherChannel interfaces (configure the member ports instead);
  - the last 32 downlinks of the C9300-48UXM and C9300-48UN.
- **Post-quantum.** ML-KEM key exchange for MACsec with EAP-TLS is configurable.

### First-hop security

The standards behind these features (SAVI, RA-Guard, DHCPv6-Shield) are in
[first-hop-security.md](../../techniques/first-hop-security.md).

**On the Catalyst 9300** [46]:
- **SISF (device tracking).** One binding table of the hosts on each port, which replaces IP
  Device Tracking and IPv6 snooping. It feeds the IPv6 first-hop features and acts as a
  source for 802.1X, web authentication, TrustSec, LISP and EVPN.
- **IPv6 first-hop security.** RA guard, DHCPv6 guard, source guard, prefix guard,
  destination guard and ND inspection, set as policies attached to a port, EtherChannel or
  VLAN.
- **Dynamic ARP inspection.**
  - Checks ARP against the DHCP snooping bindings, or ARP ACLs where there is no DHCP. It
    checks on ingress only, on access, trunk and EtherChannel ports.
  - Hosts on switches without it stay unprotected, so the guide advises separating checked
    and unchecked domains.
  - Rate limits are per stack member, so a cross-stack EtherChannel can exceed its
    configured rate.
- **IP source guard.** On Layer 2 access and trunk ports, it allows only IP traffic from
  addresses in the binding table (DHCP snooping or static), filtered by IP or by IP and MAC
  address. A variant for static hosts learns from device tracking.

## Application experience

### Application recognition

Catalyst 9300, IOS XE 26.x. Which series carry AVC/NBAR2 and the licence it needs are in the
feature gates of [Access](#access), [Distribution and core](#distribution-and-core) and the
[Chassis ladder](#chassis-ladder).

- **Engine**: Application Visibility and Control (AVC) recognises applications by deep packet
  inspection with the NBAR2 engine, on wired access ports of a standalone switch or a stack.
  NBAR2 starts when protocol discovery is enabled on the interface, or when a QoS policy with a
  `match protocol` classifier is attached [40].
- **Protocol packs**: a protocol pack holds the application signatures and attributes; each
  release bundles one, and a newer or older pack loads without a reload. In a stack every
  member needs the same pack file in flash; a member without it reloads when the pack is
  loaded [40].
- **Custom applications**: by HTTP fields, TLS server name (SNI) or certificate common name,
  DNS domain name, a server name in any of these three, Layer 3/4 tuple (addresses, DSCP,
  ports, direction) or payload byte offset; custom applications take precedence over built-in
  ones and carry a selector ID for reporting [40].
- **Flow export**: wired AVC Flexible NetFlow exports client, server and application statistics
  per interface, with a fixed set of fields; four AVC flow monitors per direction, interface and
  IP version [40].
- **Limits** (Catalyst 9300, IOS XE 26.x) [40]:
  - IPv4 unicast TCP and UDP only; no IPv6 classification.
  - About 200 flows per access port: 20,000 bidirectional flows per 48 access ports, 10,000
    per 24; 2,000 new connections per second per stack member at under 50% CPU.
  - Not on the management port; not with transmit SPAN on the same interface; not with ACL
    logging on the same switch; with Encrypted Traffic Analytics on the same port, IPv4
    unicast only.
- **Open conflict**: the same guide says NBAR-based QoS is supported on Layer 2 access and
  trunk ports, and that attachment to trunk ports is not supported [40].

### Classification and marking

Catalyst 9300, IOS XE 26.x.

- **Default**: a port trusts DSCP; a pure Layer 2 packet falls back to CoS, rewritten to 0
  unless a policy keeps it [39] (other vendors in [qos.md](../../techniques/qos.md#trust-models)).
- **Classifiers**: ACLs, DSCP, precedence, CoS, VLAN, TTL, packet length and Layer 2 source or
  destination miss [39]. Source and destination groups (SGT, DGT) classify on ingress only, not
  on tunnel interfaces; up to 4,096 DGTs, an ID pool shared with SGACLs, which take it
  first at startup [39].
- **By application**: a class matches an NBAR2 protocol, or the NBAR attributes
  business-relevance and traffic-class (from IOS XE 16.8.1a); a port takes one of the two kinds
  [40]. Limits (Catalyst 9300, IOS XE 26.x) [40]:
  - Marking and policing only; `match protocol` is refused in a policy that queues.
  - Up to 255 protocols matched at once across all policies.
  - Physical Layer 2 and Layer 3 ports only: not SVIs, sub-interfaces or port-channel members.
  - The first packets of a flow are forwarded before the application is recognised, so they
    miss the application's marking.
- **Policing and marking**: single-rate two-colour and dual-rate three-colour policers; table
  maps translate one marking to another, with up to eight for exceed and eight for violate
  markdown [39].
- **EtherChannel**: QoS is not supported on the EtherChannel interface; policies go on the
  member ports, and members with different policies act independently [39].
- **Fabric edge** (SD-Access): the edge node's downlinks classify and mark with NBAR2 and
  honour CoS and DSCP at the trust boundary; the marking is copied to the outer IP header of
  the VXLAN packet [41].

### Queuing and scheduling

Catalyst 9300, IOS XE 26.x [39].

- **Queues**: eight egress queues per port, two of them priority queues (levels 1 and 2), with
  a single-rate two-colour policer on each. With a priority queue configured, a port carries
  99.6% of line rate, for a latency under 20 µs.
- **Default**: without a policy a port has two queues, control packets in queue 0 and the rest
  in queue 1, and no priority queue.
- **Scheduling**: minimum bandwidth by rate, percentage or remaining percentage, one kind per
  policy; unallocated bandwidth is shared equally between the bandwidth queues.
- **Drops**: weighted tail drop with three thresholds per queue (defaults 80%, 90% and 400% of
  the queue); WRED by DSCP, CoS or precedence.
- **Buffers**: hard buffers reserved per queue and soft buffers shared through Dynamic
  Threshold and Scaling; the egress pool holds 5,705 hard and 27,024 soft buffers, 10.1 MB in
  all. C9300-24UB and -48UB get large buffers when booted in non-stacking mode
  (`qos stack-buffer disable`); C9300-24UXB does not take the command and always boots in
  stacking mode.
- **Shaping**: hierarchical policies give port shapers, aggregate policers and per-VLAN
  policies; hierarchical shaping is a port shaper only (parent class-default with shaping).

### Application policy

Catalyst 9300, IOS XE 26.x.

- **Modular QoS CLI**: class maps and policy maps, attached per interface and direction [39].
- **Auto-QoS**: one interface command (trust, VoIP, video and the like) generates the class
  maps, the input policy, the trust setting and one eight-queue egress policy shared by every
  Auto-QoS port. The generated commands can override existing configuration without warning;
  Auto-QoS compact hides them from the running configuration [39].
- **Attribute-based QoS** (EasyQoS, IOS XE 16.8.1a): classes written against the NBAR
  attributes business-relevance and traffic-class instead of protocol names [40].

## References
[1] "Switches: Support and Downloads," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/switches/index.html (accessed 2026-12-01). Verification: the End-of-Sale and End-of-Support icons next to each series under "Catalyst Series Campus LAN Switches" and "Industrial Ethernet, Embedded, Heavy Duty, and Rugged"; each series page shows "Status".





[2] "End-of-Sale and End-of-Life Announcement for the Cisco C9500 selected Switch Models: C9500-12Q, C9500-24Q and C9500-40X," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/c9500-12q-c9500-24q-c9500-40x-eol.html (accessed 2026-12-01). Verification: Table 2, migration product per part number.





[3] "Cisco Catalyst 9500 Series Switches Data Sheet," Cisco, updated Oct. 6, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/nb-06-cat9500-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Introduction (UADP and Q200), Table 16 "Performance specifications" ASIC row with the Important notes ("UADP 3.0 based C9500-32C, 32QC, 24Y4C, and 48Y4C"), Table 29 "Ordering information", Document history entry of Dec. 12, 2024.





[4] "End-of-Sale and End-of-Life Announcement for the Cisco C9500-16X Switch and Network Modules C9500-NM-8X and C9500-NM-2Q," EOL15621, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9500-series-switches/c9500-16x-switch-nm-c9500-nm-8x-nm-2q-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW"; Table 2 replacement column.





[5] "End-of-Sale and End-of-Life Announcement for Cisco Catalyst 9400 Series Supervisor 1 Module," EOL15392 (amended), Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9400-series-switches/catalyst-9400-series-supervisor-module-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW"; Table 2 replacement part numbers; note on the last supported release (IOS XE 17.18).





[6] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst 9600 Series 48-Port 1G Linecard (C9600-LC-48S)," EOL15383, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/catalyst-9600-series-48-port-1g-linecard-eol.html (accessed 2026-12-01). Verification: Table 1 "End-of-Sale Date: HW".





[7] "Cisco Catalyst 9300 Series Switches Data Sheet," Cisco, updated Oct. 21, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9300-series-switches/nb-06-cat9300-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights (UADP 2.0 for 9300 and 9300L/LM, UADP 2.0sec for 9300X), Table 1 product family configurations, Table 2 switch configurations, Table 5 stacking.





[8] "Cisco C9000 Smart Switches At a Glance," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9000-switches/c9000-smart-switches-aag.html (accessed 2026-12-01). Verification: per-series sections and the comparison table (A-series, E-series ASIC architecture; upgrade paths).





[9] "Cisco C9350 Series Smart Switches Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9350-series-smart-switches/c9350-series-smart-switches-ds.html (accessed 2026-12-01). Verification: "Chassis" section ("Silicon One A100/L"), stack bandwidth, Table 4 model list.





[10] "Cisco Catalyst IE3400 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3400-rugged-series/cat-ie3400-rugged-series-ds.html (accessed 2026-12-01). Verification: models and expansion-module tables, ordering labels ("Adv. Modular").





[11] "Cisco Catalyst 9200 Series Switches Data Sheet," Cisco, updated Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9200-series-switches/nb-06-cat9200-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights ("UADP 2.0 Mini"), Table 1 and Table 2 switch configurations, Table 5 stacking.





[12] "Cisco Catalyst 1300 and 1300X Series Switches," data sheet, Cisco, updated Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: OS and management sections, stacking ("up to 8 switches in a stack", "Cross-stacking between Families is not supported"), routing and PoE rows that separate C1300 and C1300X SKUs.





[13] "Cisco Catalyst IE3100 Rugged Series Data Sheet," Cisco, updated Nov. 20, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/catalyst-ie3100-rugged-series/catalyst-ie3100-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models (IE-3105 "Advanced features"), OS statement; series release date on the support page.





[14] "Cisco IE3500 Rugged Series Data Sheet," Cisco, updated Nov. 20, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/ie3500-rugged-series/ie3500-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models (IE-3500 and IE-3505), frame-preemption statement, footnote "compatible with IOS XE 26.1.1 and later"; series release date on the support page.





[15] "Cisco IE3500 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/ie3500-heavy-duty-series/ie3500-heavy-duty-series-ds.html (accessed 2026-12-01). Verification: Table 3 models; IOS XE 26.2.x configuration guide on the support page.





[16] "Cisco C9550 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/c9550-series-smart-switches/index.html (accessed 2026-12-01). Verification: Table 6 SKU and rack units, Table 12 SKU-to-ASIC mapping (E104, E100, K100).





[17] "Cisco C9610 Series Smart Switches Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/c9610-series-smart-switches/c9610-series-smart-switches-ds.html (accessed 2026-12-01). Verification: Table 2 chassis and per-slot bandwidth, Table 7 supervisor ASICs ("4x E100 and 1x Q200L", "4x K100 and 1x Q200L"), line-card table and C9610-LC-ADPT.





[18] "Cisco Catalyst 9400 Series Switches Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9400-series-switches/nb-06-cat9400-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Product highlights (UADP 3.0sec on C9400X-SUP-2/2XL), Table 1 chassis slots, Table 2 maximum bandwidth per slot, line-card port-density footnotes ("Requires SUP-2/2XL").





[19] "Cisco Catalyst 9600 Series Switches Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/switches/catalyst-9600-series-switches/nb-06-cat9600-series-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Table 6 supervisor ASIC ("3x UADP 3.0", "1x Q200") and bandwidth per slot; line-card supervisor compatibility.





[20] "Cisco Catalyst 1200 Series Switches Data Sheet," Cisco, updated Aug. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1200-series-switches/nb-06-cat1200-ser-data-sheet-cte-en.html (accessed 2026-12-01). Verification: Overview ("customized Linux OS software"), management section (Cisco Business Dashboard), model table; series release date 05-JUN-2023 on the 1200 support page.





[21] "Cisco Catalyst Center Compatibility Matrix," SD-Access, Catalyst Center release 3.3.2, Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/Website/enterprise/catalyst_center_compatibility_matrix/index-sda.html (accessed 2026-12-01). Verification: select release 3.3.2 and read the Device Role sections "Fabric Edge", "Fabric Border and Control Plane", "Wireless" and "Extended Node or IOT Extension for SD-Access", and the page notes; the same data is in resources/data-sda-min.json under "DNAC SDA Compatibility Matrix" → "3.3.2".





[22] "Cisco Catalyst 9000 Switching Platform FAQ," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9000/nb-06-cat9k-swit-plat-faq-cte-en.html (accessed 2026-12-01). Verification: "Product portfolio and positioning", Table 1 "Platform positioning".





[23] "Cisco Feature Navigator," Cisco. [Online]. Available: https://cfnng.cisco.com/ (accessed 2026-12-04). Verify in: Browse > Switching > platform (CAT9200CX, CAT9200L, CAT9200, CAT9300L, CAT9300, CAT9300X, C9350, CAT9500 HIGH PERFORMANCE (32C, 32QC, 48Y4C, 24Y4C), CAT9500X, C9550, CAT9600, C9600X-SUP-2, C9610-SUP-3/3XL), all releases; feature names as quoted. CAT9300LM returns no features for any release.

[24] "Release Notes for Cisco C9610 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9610-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: Table 1 new software features for 26.2.1 (Multicast VPN-Rosen, switch-to-switch MACsec) and "Limitations".





[25] "Release Notes for Cisco C9610 Series Smart Switches, Cisco IOS XE 26.1.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9610-series-smart-switches-release-notes-261x.html (accessed 2026-12-01). Verification: Table 1 new software features for 26.1.1a (Network Address Translation, TrustSec inline tagging).




[26] "Release Notes for Cisco C9550 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9550-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: "New features" for 26.2.1 and "Limitations"; the C9550 data sheet [18] gives the FHS footnotes in its overview and Table 13.





[27] "Cisco C9350 Series Smart Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9000-switches/c9350-series-smart-switches-og.html (accessed 2026-12-04). Verification: Table 1, "Switch ordering information", descriptions of C9350-48HXG ("24-port 10G mGig and 24-port 1G"), C9350-48HXN ("12-port 10G mGig and 36-port 5G mGig") and C9350-48HM ("48-port 2.5G mGig").



[28] "Cisco Catalyst 1300X Series Switches," support page, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/switches/catalyst-1300x-series-switches/series.html (accessed 2026-12-01). Verification: "Series Release Date 01-NOV-2025", supported models, release notes for firmware 4.10.x.





[29] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-01). Verification: the "AVC (NBAR2)" and "Encrypted Traffic Analytics (ETA)" rows ("Not supported on Cisco Catalyst 9200 Series switches"); the matrix has licence-tier columns only, no platform columns.





[30] "Release Notes for Cisco C9350 Series Smart Switches, Cisco IOS XE 17.18.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9350-series-smart-switches-release-notes-1718x.html (accessed 2026-12-04). Verification: Table 1, "New software features for Cisco C9350 Series Smart Switches, Release Cisco IOS XE 17.18.2": Application Visibility and Control, Fabric-SDA, L3VPN MPLS, MPLS QoS.



[31] "Release Notes for Cisco C9350 Series Smart Switches, Cisco IOS XE 26.1.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9350-series-smart-switches-release-notes-261x.html (accessed 2026-12-04). Verification: Table 1, "New software features for Cisco C9350 Series Smart Switches, Release Cisco IOS XE 26.1.1a": MACsec Encryption, ip next-hop recursive and ip next-hop verify availability (PBR).


[32] "Release Notes for Cisco C9350 Series Smart Switches, Cisco IOS XE 26.2.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/release-notes/c9350-series-smart-switches-release-notes-262x.html (accessed 2026-12-01). Verification: "New features" for 26.2.1 (IPsec ESP tunnel mode, Multicast VPN-Rosen, Flexible NetFlow enhancements) and "Limitations".





[33] "Cisco Industrial Ethernet 1000 Series Switches Data Sheet," Cisco, updated May 3, 2023. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/industrial-ethernet-1000-series-switches/datasheet-c78-737277.html (accessed 2026-12-01). Verification: product overview ("lightly-managed switch"), model table; release notes "Software Release 1.9.6" and series release date on the IE1000 support page.





[34] "Cisco Catalyst IE3100 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-switches/catalyst-ie3100-heavy-duty-series/catalyst-ie3100-heavy-duty-series-ds.html (accessed 2026-12-01). Verification: models table, OS statement; series release date on the support page.





[35] "Cisco Catalyst IE3200 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3200-rugged-series/cat-ie3200-rugged-series-ds.html (accessed 2026-12-01). Verification: models table, OS statement; the IE3200 support page lists the shared "Release Notes for Cisco Catalyst IE3x00, IE3100 Rugged, IE3100 Heavy Duty, IE3400 Heavy Duty, and ESS3300 Series Switches".





[36] "Cisco Catalyst IE3300 Rugged Series Data Sheet," Cisco, updated Nov. 17, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3300-rugged-series/catalyst-ie3300-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 base models and expansion modules, OS statement.





[37] "Cisco Catalyst IE3400 Heavy Duty Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie3400-heavy-duty-series/datasheet-c78-742313.html (accessed 2026-12-01). Verification: Table 3 models; overview ("Same software image as the Cisco Catalyst IE3x00 Rugged Series").





[38] "Cisco Catalyst IE9300 Rugged Series Data Sheet," Cisco, updated Nov. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-ie9300-rugged-series/catalyst-ie9300-rugged-series-ds.html (accessed 2026-12-01). Verification: Table 3 models, OS statement; series release date on the support page.

[39] "Quality of Service Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9300 Switches)," Cisco, PDF modified Nov. 3, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/configuration_guide/qos/b_26x_qos_9300_cg.html (accessed 2026-12-11). Verification: Configuring QoS > Restrictions for QoS on Wired Targets (table maps for markdown, hierarchical policies, EtherChannel); > Hierarchical QoS; > Classification and Security Group Classification (SGT based QoS, Sharing DGID with SGACL, Restrictions for SGT Based QoS); > Queuing and Scheduling (Bandwidth, Weighted Tail Drop and Table 5, Priority Queues, Priority Queue Policer, Queue Buffer and Table 6, Queue Buffer Management on C9300-24UB, C9300-24UXB and C9300-48UB, Dynamic Threshold and Scaling); > Trust Behavior for Wired Ports; Examples: Single-Rate Two-Color and Dual-Rate Three-Color Policing; Configuring Auto-QoS > Auto-QoS Overview, Auto-QoS Compact Overview, Auto-QoS Global Configuration Templates, Effects of Auto-QoS on Running Configuration; Configuring Weighted Random Early Detection.

[40] "System Management Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9300 Switches)," Cisco, PDF modified Nov. 25, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/configuration_guide/sys_mgmt/b_26x_sys_mgmt_9300_cg.html (accessed 2026-12-11). Verification: Configuring Application Visibility and Control in a Wired Network > Information About Application Visibility and Control in a Wired Network; Supported AVC Class Map and Policy Map Formats; Restrictions for Wired Application Visibility and Control (ports, trunk-port statements, attributes, 255 protocols, IPv4 unicast, 2000 CPS, flow scale, ETA, four monitors); NBAR2 Custom Applications; NBAR2 Dynamic Hitless Protocol Pack Upgrade (stack warning); Feature History (attribute-based QoS, 16.8.1a).

[41] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-11). Verification: "Quality of service in Cisco SD-Access" (NBAR2 classification and CoS/DSCP trust on edge-node downlinks, markings copied to the VXLAN IP header, queuing on uplinks from edge to border).

[42] "System Management Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9600 Switches)," Cisco, last modified Sep. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9600/software/release/26-x/configuration_guide/sys_mgmt/b_26x_sys_mgmt_9600_cg.pdf (accessed 2026-12-11). Verification: Contents (no "Configuring Application Visibility and Control in a Wired Network" chapter).

[43] "Application Visibility and Control Configuration Guide," Cisco, updated Jul. 17, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/avc/application-visibility-and-control-configuration-guide.html (accessed 2026-12-11). Verification: Feature History tables, "Supported platform" column (Cisco C9350 Series Smart Switches, IOS XE 17.18.2 and 26.1.1); the page lists the C9350 as the only product it applies to.

[44] "System Management Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9400 Switches)," Cisco, last modified Sep. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9400/software/release/26-x/configuration_guide/sys_mgmt/b_26x_sys_mgmt_9400_cg.pdf (accessed 2026-12-11). Verification: Configuring Application Visibility and Control in a Wired Network > Feature History (Cisco IOS XE Cupertino 17.7.1, C9400X-SUP-2 and C9400X-SUP-2XL).

[45] "System Management Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9500 Switches)," Cisco, last modified Sep. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/26-x/configuration_guide/sys_mgmt/b_26x_sys_mgmt_9500_cg.pdf (accessed 2026-12-11). Verification: Configuring Application Visibility and Control in a Wired Network > Feature History (Cisco IOS XE Everest 16.5.1a, models named).

[46] "Security Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9300 Switches)," Cisco, PDF modified Dec. 3, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/configuration_guide/sec/b_26x_sec_9300_cg.html (accessed 2026-12-12). Verification: "Configuring RadSec" (restrictions; information: TLS and DTLS, client and CoA server, CoA on the same channel over TLS only with tls watchdoginterval); "Configuring AAA Dead-Server Detection" (time and tries criteria); "Configuring MACsec Encryption" (restrictions: C9300-48UXM and -48UN ports, EtherChannel, MKA version 1 only, Network Advantage ciphers, XPN not switch-to-host, certificate-based MACsec needs closed or multi-host, no switch-to-host in SD-Access or overlays, should-secure PSK switch-to-switch only, no NBAR; recommendations; Table 18; MKA; PQC ML-KEM); "Device Sensor" (restrictions; protocols, accounting to ISE, 32 sessions, 12-hour idle); "Configuring IP Source Guard"; "Configuring Dynamic ARP Inspection" (restrictions); "Configuring IPv6 First Hop Security"; "Configuring Switch Integrated Security Features" (SISF overview and clients); "Configuring IEEE 802.1x Port-Based Authentication" (restrictions; Table 30; 802.1x host mode; access session limit profile; multiple authentication mode and VLAN conditions; guest and restricted VLAN; inaccessible authentication bypass and its results; flexible authentication ordering; Open1x; NEAT and BPDU guard); "Identity Based Networking Services Overview" (IBNS 1.0 closed, IBNS 2.0 open; features); "Configuring Identity Control Policies" (convert-to new-style, concurrent methods and default priority); "Critical Voice VLAN Support".

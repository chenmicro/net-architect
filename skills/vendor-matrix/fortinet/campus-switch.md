# Fortinet Campus Switches

**Scope: Fortinet campus switches on sale, checked Dec. 24, 2026.** The file covers the
FortiSwitch access, campus and campus core series, the FortiSwitch Rugged industrial switches and
the FortiSwitch AX9000G chassis. The data center use of the 1000 to 3000 series is out of scope.
The fixed FortiSwitch AX series is sold only in Australia, Japan, Malaysia and Taiwan, and its
data sheet lists no management from a FortiGate [1], so it is not in the tables. See the
[Fortinet hub](fortinet.md) for the product lines and documentation sources.

**Read this first: the operating mode decides what a FortiSwitch can do.** A FortiSwitch runs
either *managed*, by a FortiGate over FortiLink, or *standalone*. Many functions, dynamic routing
among them, exist only in standalone mode [2]. The levels below say what the hardware and
FortiSwitchOS can do; the "Feature gates" tables say in which mode. In a FortiGate-managed campus,
every FortiSwitch is a Layer 2 switch, plus static routes, and the FortiGate routes. Only the 1000
to 3000 series can take over routing between VLANs from it [2].

## Series on sale

A model is on sale when it is in a current Fortinet data sheet [3], [4], [5], [6], [7]
and no end-of-order date for it has passed. Fortinet publishes these dates only in its support
portal, which needs a login. The dates here come from lists of two Fortinet distributors [8],
[9] and an independent copy of the portal list [10]. The sources agree on the date of every
model that more than one of them dates.

**On sale:**

| Family | Series | Models |
|---|---|---|
| Secure Access [3] | 100F | FS-108F, -POE, -FPOE; FS-124F, -POE, -FPOE; FS-148F, -POE, -FPOE |
| Secure Access [3] | 100G | FS-110G-FPOE; FS-124G, -FPOE; FS-SASE-124G, -FPOE |
| Secure Access [3] | 200 | FS-224D-FPOE; FS-224E, -POE; FS-248D; FS-248E-POE, -FPOE |
| Secure Campus [4] | 300G | FS-324G, -FPOE; FS-324G-1G, -FPOE-1G, -1G-FIBER; FS-348G, -FPOE |
| Secure Campus [4] | 400E | FS-M426E-FPOE. The FS-424E-FIBER is only in the ordering guide [11]; it has no end-of-order date in the list of Sep. 1, 2026 [8] |
| Secure Campus [4] | 600F | FS-624F, -FPOE; FS-648F, -FPOE |
| Secure Campus and Data Center [4], [5] | 1000 | FS-T1024F-FPOE |
| Campus Core and Data Center [5] | 1000 | FS-1024E, FS-T1024E, FS-1048G |
| Campus Core and Data Center [5] | 2000, 3000 | FS-2048F, FS-2048F-B2F, FS-3032G |
| Rugged [6] | FSR | FSR-108F, FSR-112F-POE, FSR-216F-POE, FSR-424F-POE |
| Chassis [7] | AX9000G | FS-AX9004G, FS-AX9008G |

**End of order announced:** FS-224E on Feb. 7, 2027; the replacement is the FS-324G-1G [9].
Start new designs with the replacement.

**Off sale since 2024:**

| Models | End of order | End of support | Replacement |
|---|---|---|---|
| FS-108E-POE, -FPOE | Jan. 25, 2024 | Jan. 25, 2029 | FS-108F-POE, -FPOE [8] |
| FS-1024D | June 18, 2024 | June 18, 2029 | FS-1024E [8] |
| FS-524D, -FPOE | Sep. 12, 2024 | Sep. 12, 2029 | FS-624F, -FPOE [8] |
| FS-148E-POE | Oct. 3, 2024 | Oct. 3, 2029 | FS-148F-POE [8] |
| FS-124E, -FPOE | Nov. 3, 2024 | Nov. 3, 2029 | FS-124F, -FPOE [8] |
| FS-124E-POE | Jan. 30, 2025 | Jan. 30, 2030 | FS-124F-POE [8] |
| FS-148E | Mar. 13, 2025 | Mar. 13, 2030 | FS-248D [8] |
| FS-548D | May 1, 2025 | May 1, 2030 | FS-648F [8] |
| FSR-112D-POE | July 29, 2025 | July 29, 2030 | None named [10] |
| FS-3032E | Jan. 29, 2026 | Jan. 29, 2031 | FS-3032G [8] |
| FS-1048E | Apr. 23, 2026 | Apr. 23, 2031 | FS-1048G [8] |
| FS-548D-FPOE | July 29, 2026 | July 29, 2031 | FS-648F-FPOE [8] |
| FS-448E, -POE, -FPOE | Sep. 13, 2026 | Sep. 13, 2031 | FS-348G; FS-348G-FPOE for the PoE models [8] |
| FS-424E, -POE | Sep. 24, 2026 | Sep. 24, 2031 | FS-324G; FS-324G-FPOE for the PoE model [8] |
| FS-424E-FPOE | Oct. 29, 2026 | Oct. 29, 2031 | FS-324G-FPOE [8] |

- **500 series**: the whole series is off sale, and FortiSwitchOS 8.0.2 does not support it [12].
  FortiSwitchOS 7.6.8 does [13], so a network that keeps 500 series switches keeps them on 7.6.
- **100E models**: FortiSwitchOS 7.6.8 supports the FS-124E and FS-148E models [13]; 8.0.2 does
  not [12].
- **400E, FS-1048E and FS-3032E**: off sale but supported by FortiSwitchOS 8.0.2 [12].
- The Fortinet ordering guide still lists the FS-424E, FS-1048E and FSR-112D-POE [11]. The dates
  above decide.

### Generations

Fortinet does not name the forwarding ASIC of a FortiSwitch in the data sheets [3], [4],
[5], [6], [7]. The letter at the end of the model number is the hardware generation:

| Letter | On sale | Notes |
|---|---|---|
| D | FS-224D-FPOE, FS-248D | Oldest hardware on sale |
| E | FS-224E, FS-248E, FS-M426E-FPOE, FS-424E-FIBER, FS-1024E, FS-T1024E | |
| F | 100F, 600F, FS-T1024F-FPOE, FS-2048F, all four FSR models | |
| G | 100G, 300G, FS-1048G, FS-3032G, AX9000G | Newest |

**A newer letter does not mean more functions.** The 300G and 600F replace the 400E and 500D, but
some 400E functions are missing on them; see [Access](#access).

**Software:**

| Software | Runs on | Release checked |
|---|---|---|
| FortiSwitchOS | All FortiSwitch and FortiSwitch Rugged models | 8.0.2 [12] |
| FortiSwitch-AX9000-OS | AX9000G chassis only | 1.1.3 [14] |

The 300G is in the FortiSwitchOS 8.0.2 model list [12]. In the 7.6 line, 7.6.8 supports the
FS-324G and FS-348G with their FPOE models, but not the three FS-324G models with 1G ports
[13].

## Reading a model name

Fortinet publishes no naming key. The parts below come from the model names and port lists in the
data sheets [3], [4], [5], [6], [7].

| Part | Meaning |
|---|---|
| FS, FSR, FS-AX | FortiSwitch, FortiSwitch Rugged, FortiSwitch AX (its own operating system) |
| T or M before the number | T: 10GBASE-T copper ports (FS-T1024E; the FS-1024E has SFP+). M: some multigigabit ports (FS-M426E) |
| SASE | A variant that also works with FortiSASE (FS-SASE-124G) |
| First digit, or first two of four | Series: 1, 2, 3, 4, 6, 10, 20, 30 |
| Last two digits | Port count, mostly the downlinks: 24 on the FS-124F, 48 on the FS-1048G, 32 on the FS-3032G. On small models, uplinks can count too: the FSR-112F-POE has 8 copper and 4 SFP ports |
| D, E, F, G | Generation |
| -POE | PoE on half the ports (FS-124F-POE, FS-148F-POE), or on all ports with a smaller budget (FS-108F-POE: 65 W against 130 W on the FPOE model). On the rugged switches it only means that the model has PoE |
| -FPOE | PoE on all copper downlinks |
| -1G | 1G downlinks, where the same model without it has 2.5G (FS-324G-1G) |
| -FIBER | SFP downlinks (FS-324G-1G-FIBER) |
| -B2F | Airflow from back to front (FS-2048F-B2F) |

## Chassis ladder

One chassis family, the **FortiSwitch AX9000G**, with two sizes [7]:

| Chassis | Size | Line cards | Switching capacity, two supervisors active-active | One active supervisor |
|---|---|---|---|---|
| FS-AX9004G | 11 RU | 4 | 25.6 Tbps | 12.8 Tbps |
| FS-AX9008G | 15 RU | 8 | 51.2 Tbps | 25.6 Tbps |

| Line card | Ports |
|---|---|
| LC10P | 48 × 1/2.5/5/10GBASE-T with 802.3bt PoE up to 90 W per port, and 2 × 10G SFP+ |
| LC10S | 48 × 1/10G SFP+, and 2 × 10G SFP+ |
| LC25 | 48 × 10/25G SFP28 and 4 × 40/100G QSFP28. No 1G optics |
| LC100 | 32 × 40/100G QSFP28 |
| LC400 | 8 × 40/100/400G QSFP-DD |

- **PoE**: 4320 W per LC10P, which is 48 ports at 90 W, and 17,280 W per chassis. The FS-AX9008G
  has the same total as the FS-AX9004G, so it runs four LC10P cards at full PoE power [7].
- **Redundancy**: one or two supervisors, up to eight AC or DC power supplies, three fan modules.
  All are hot swappable. The upgrade in service (ISSU) needs release 1.1.1 or later [7]. ISSU
  to 1.1.3 works only with the supervisors in hot standby [14].

### Feature gates

- **Routing**: OSPF, BGP, RIP, VRRP, VRF, PIM-SM and PIM-SSM; 130,000 routes and 64,000 hosts,
  IPv4 and IPv6 together [7]. BFD, sFlow, DHCP snooping and dynamic ARP inspection came with
  1.1.3 [14].
- **AX9000G and FortiLink**: AX9000-OS 1.1.3 supports FortiLink over HTTPS, but on Dec. 15, 2026
  no generally available FortiOS release supported FortiLink with the AX9000G. It needs a special
  FortiOS build from Fortinet sales [14]. Without that build, manage the chassis with
  FortiSwitchNMS [7].
- **AX9000G functions over FortiLink in 1.1.3**: VLANs, link aggregation, MSTP, IGMP snooping,
  LLDP, storm control, IPv4 VLAN interfaces, DHCP snooping, ARP inspection and PoE control. 802.1X
  and NAC are not in the list [14].
- **AX9000G and fabrics**: the data sheet lists no VXLAN, EVPN, MACsec or multi-chassis link
  aggregation [7].

## Distribution and core

Levels follow the cross-vendor rules in
[network-design.md](../../scenarios/network-design.md#switch-levels): D below 3 Tbps of switching
capacity, C at 3 Tbps or more. Fortinet gives the capacity as "Duplex", with both directions
counted [5].

| Level | Model | Capacity | Downlinks | Uplinks | Packet buffer |
|---|---|---|---|---|---|
| D | FS-1024E | 880 Gbps | 24 × 1/10G SFP+ | 2 × 40/100G QSFP28 | 8 MB |
| D | FS-T1024E | 880 Gbps | 24 × 100M/1/2.5/5/10GBASE-T | 2 × 40/100G QSFP28 | 8 MB |
| D | FS-1048G | 2160 Gbps | 48 × 1/10G SFP+ | 6 × 40/100G QSFP28 | 32 MB |
| C | FS-2048F | 4000 Gbps | 48 × 1/10/25G SFP28 and 2 × 1/10G SFP+ | 8 × 40/100G QSFP28 | 32 MB |
| C | FS-3032G | 6440 Gbps | 32 × 40/100G QSFP28 and 2 × 1/10G SFP+ | — | 32 MB |

All values are from the data sheet [5].

- **Redundancy**: every model forms a multichassis link aggregation group (MCLAG) of two switches
  [2], [15]. None of them stacks: stacking is on the 600F only [16].
- **Line rate** needs packets of at least 128 bytes on the FS-1048G, 110 bytes on the FS-2048F
  (with its two 10G ports unused) and 251 bytes on the FS-3032G [5].
- **Splitting 100G ports** into 4 × 25G or 4 × 10G [2]:

| Model | Ports that split |
|---|---|
| FS-1024E, FS-T1024E | 25 and 26 |
| FS-1048G | 53 and 54 |
| FS-2048F | 49 to 55 |
| FS-3032G | 1 to 31 |

### Feature gates

From the FortiSwitchOS 8.0.2 feature matrix [2]. **S** = works in standalone mode, **M** = works
when a FortiGate manages the switch, empty = not supported. The rows are the gate and the features
that differ and matter in a campus.

| Feature | FS-1024E | FS-T1024E | FS-1048G | FS-2048F | FS-3032G |
|---|---|---|---|---|---|
| **OSPF** (distribution and core gate) | S | S | S | S | S |
| MACsec | S, M | S, M | S, M | | |
| FortiLink encryption | M | M | M | | |
| IP source guard | S, M | S, M | | S, M | |
| DHCP snooping on VXLAN | S | S | | S | S |
| Priority-based flow control | | S | | S | S |

- **Common to all five models** [2]:

| Mode | Features |
|---|---|
| Standalone only | BGP, IS-IS, RIP, VRRP, PIM-SSM, policy-based routing, VXLAN with BGP EVPN, EVPN multihoming |
| Managed only | Inter-VLAN routing offload from the FortiGate, FortiSwitch VLANs over VXLAN |
| Both | VRF, MCLAG |

- **Licence**: OSPF, BGP, IS-IS, RIP, VRRP, PIM, VRF, policy-based routing and BGP EVPN need the
  Advanced Features licence of the series (FS-SW-LIC-1000, -2000 or -3000) [2], [5].
  Inter-VLAN routing offload, a managed-mode function, needs it too [2], [17].
- **MACsec ports**: 10G and 100G ports on the FS-1024E, the 100G ports only on the FS-T1024E, all
  ports on the FS-1048G [2]. The FS-2048F and FS-3032G have no MACsec in 8.0.2, so MACsec on a
  core link rules them out.
- **VXLAN on FortiSwitchOS 8.0.2 is a Layer 2 overlay**: the switch cannot route on the VLAN
  interface of a VXLAN access VLAN [15]. In Fortinet's EVPN guide, the FortiGate routes between
  the VXLAN segments, and the design is a data center spine-leaf [18].

## Access

Levels follow the cross-vendor rules in
[network-design.md](../../scenarios/network-design.md#switch-levels): the tier comes from the
functions of the series, the speed from the downlink ports of the model. Capacity is that of the
largest model at that speed.

**No Fortinet switch is A3.** A3 needs a fabric edge role in the vendor's campus fabric, and
Fortinet has none. Its large campus design (FortiSwitchOS 7.6.0) is built from MCLAG pairs and
rings under a FortiGate, without VXLAN [19]. The 600F and the FS-T1024F-FPOE support VXLAN with
BGP EVPN, but only standalone and as a Layer 2 overlay [2], [15], so they stay A2.

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | 100F (176 Gbps) [3] | 200 (104 Gbps) [3] | — |
|  |  | 400E (172 Gbps) [4] | |
|  |  | 300G, 1G models (248 Gbps) [4] | |
| 2.5G/5G | 100G (240 Gbps) [3] | 300G, 2.5G models (200 Gbps) [4] | |
|  |  | 600F (720 Gbps) [4] | |
| 10G |  | FS-T1024F-FPOE (880 Gbps) [4] | |

- **A2 holds in standalone mode only**, and with the Advanced Features licence: OSPF does not run
  when a FortiGate manages the switch [2]. In a FortiGate-managed campus, choose the access
  switch by ports, PoE, MCLAG and security functions, not by its routing tier.
- **300G by speed**: FS-324G and FS-324G-FPOE have 24 × 2.5G. The three FS-324G models with -1G in
  the name have 24 × 1G. The FS-348G models have 24 × 2.5G and 24 × 1G; exactly half is still 1G
  by the level rules [4].
- **FS-T1024F-FPOE** is in both the campus and the data center sheet [4], [5]. Its 24 PoE
  ports make it an access switch.

Series details:

| Tier | Series | Stacking or MCLAG | MAC addresses | Routes, IPv4 / IPv6 | Hosts, IPv4 / IPv6 | Power supplies |
|---|---|---|---|---|---|---|
| A1 | 100F | None | 8K (FS-108F), 32K | Not stated | Not stated | One, built in [3] |
| A1 | 100G | None | 32K | Not stated | Not stated | One; external on the FS-110G-FPOE [3] |
| A2 | 200 | MCLAG | 16K | 64 / 64 | 512 / 512 | One; FRPS-740 external backup for the PoE models; the sheet lists "Redundant AC" for the FS-224E [3] |
| A2 | 400E (FS-M426E-FPOE) | MCLAG | 16K | 1K / 1K | 5K / 2.4K | Two, built in [4] |
| A2 | 300G | MCLAG | 32K | 38K / 38K | 6K / 6K | Two, built in [4] |
| A2 | 600F | MCLAG, or a stack of up to 4 [16] | 64K | 300K / 75K | 16K / 5K | Two, hot swappable [4] |
| A2 | FS-T1024F-FPOE | MCLAG | 64K | 8K / 4K | 16K / 6K | Two, hot swappable [4] |

MCLAG is from the feature matrix [2].

- **"FortiLink stacking" is not stacking.** The data sheets use the name for inter-switch links
  that form by themselves, up to 300 switches per FortiGate [4]. Each switch stays its own
  device.
- **600F stacking** (FortiSwitchOS 8.0.1): up to four switches of the same model in a ring,
  managed as one, standalone or by a FortiGate. Stack ports are 25 to 28 on the FS-624F and 49 to
  56 on the FS-648F, so the uplinks and the stack share the same ports. A stack cannot use MCLAG
  or FortiManagement Cloud, and allows 240 (FS-624F) or 480 (FS-648F) MAC addresses with 802.1X
  [16].

### Ports and PoE

Downlink types and PoE by access level, from the data sheets [3], [4]. ✓ = at least one model
of the row has the port type; RJ45 columns go by a port's top speed. Each PoE column covers the
models whose highest class it is. A cell reads **budget(n)**: the largest PoE budget of such a
model with its best power supplies, and n = how many ports that budget runs at full class power. ‡
marks an open conflict about the class, explained below.

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 5G | RJ45 up to 10G, multigigabit | GE SFP | 30 W | 60 W | 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|
| A1-1G | 100F | ✓ |  |  |  |  | 740W(24) |  |  | 10GE |
| A1-2.5G/5G | 100G |  | ✓ | ✓ |  |  |  |  | 780W(8) ‡ | 10GE |
| A2-1G | 200 | ✓ |  |  |  |  | 740W(24) |  |  | 1GE |
|  | 400E | ✓ | ✓ | ✓ |  | ✓ |  | 421W(7) |  | 10GE |
|  | 300G, 1G models | ✓ | ✓ |  |  | ✓ |  |  | 1560W(17) | 10GE |
| A2-2.5G/5G | 300G, 2.5G models |  | ✓ |  |  |  |  |  | 420W(4) | 10GE |
|  | 600F |  | ✓ | ✓ |  |  |  |  | 1800W(20) ‡ | 25GE |
| A2-10G | FS-T1024F-FPOE |  |  |  | ✓ |  |  |  | 1440W(16) ‡ | 100GE |

- **PoE cells, source models**: FS-148F-FPOE; FS-124G-FPOE; FS-248E-FPOE; FS-M426E-FPOE;
  FS-348G-FPOE with both supplies on AC (780 W with one); FS-324G-FPOE; FS-648F-FPOE with two
  supplies at 200 to 240 V (1600 W at 100 to 120 V); FS-T1024F-FPOE with two supplies (700 W with
  one) [3], [4].
- **Budgets that surprise**: the FS-324G-FPOE has 24 ports of 90 W class but only 420 W, 17.5 W
  per port [4]. The FS-124G-FPOE, a level lower, has 780 W, and the FS-624F-FPOE 1440 W with two
  supplies [3], [4].
- **Open conflict (‡), PoE class**: the data sheets give 802.3bt Type 4 (90 W) for the 600F and
  FS-T1024F-FPOE and "802.3bt (90W)" for eight ports of the FS-124G-FPOE [3], [4]. The feature
  matrix, in its note on the maximum power mode, gives 90 W only for the FS-324G-FPOE and
  FS-348G-FPOE, at most 60 W for the 600F, FS-T1024F-FPOE and FS-110G-FPOE, and neither for the
  FS-124G-FPOE [2]. Plan the first three with 60 W per port and the FS-124G-FPOE with 30 W until
  a test shows more. At 60 W the budgets run 30 ports on the FS-648F-FPOE and all 24 on the
  FS-624F-FPOE and FS-T1024F-FPOE.
- **FS-M426E-FPOE**: 60 W over four pairs, but not to the 802.3bt standard, which the latest
  FortiAP models need [15]. Do not pair it with them. The sheet does not say whether its two 5G
  ports are uplinks; they have no PoE [4].
- **FS-110G-FPOE**: 8 × 2.5G with 30 W and 2 × 5G with 802.3bt, 200 W in total. The sheet's
  ordering table says "8x 1GE" [3]; the quick start guide confirms 2.5G [20].
- **Uplinks**: 4 × 10G SFP+ on the FS-110G-FPOE, FS-124F, FS-148F, FS-324G and FS-348G; 6 × 10G on
  the FS-124G and the FS-324G models with 1G ports; 4 × 25G on the FS-624F, 8 × 25G on the
  FS-648F; 2 × 100G on the FS-T1024F-FPOE. The FS-108F has 2 × 1G SFP, the 200 series 4 × 1G SFP
  [3], [4].

**Mixed-port models**, with a minority of multigigabit ports, up to half, next to 1G ports:

- FS-348G, FS-348G-FPOE: 24 × 2.5G and 24 × 1G [4].
- FS-M426E-FPOE: 8 × 2.5G, 2 × 5G and 16 × 1G [4].

### Feature gates

From the FortiSwitchOS 8.0.2 feature matrix [2]; the stacking row is from the stacking guide
[16]. **S** = works in standalone mode, **M** = works when a FortiGate manages the switch,
empty = not supported, \* = some models only, † = the matrix names no mode. Tier-gate rows are
bold. The rows are the functions that differ between the series and matter in a campus access
design; the matrix has the rest. The FS-SASE-124G models have no column there.

| Feature | 100F | 100G | 200 | 400E | 300G | 600F | FS-T1024F-FPOE |
|---|---|---|---|---|---|---|---|
| Stacking (up to 4 switches) |  |  |  |  |  | S, M |  |
| MCLAG |  |  | S, M | S, M | S, M | S, M | S, M |
| Layer 3 routing in an MCLAG |  |  | VRRP, static † | VRRP, static † |  |  | S |
| Routing in hardware |  |  | S | S | S | S | S |
| **OSPF** (A2 gate) |  |  | S | S | S | S | S |
| RIP |  |  | S | S | S | S | S |
| IS-IS |  |  | S | S | S | S | S |
| VRRP |  |  | S | S | S | S | S |
| BGP |  |  |  | S | S | S | S |
| VRF |  |  |  |  | S, M | S, M | S, M |
| PIM-SSM |  |  |  | S |  | S | S |
| Policy-based routing |  |  | S | S |  |  | S |
| Inter-VLAN routing offload from the FortiGate |  |  |  |  |  |  | M |
| VXLAN with BGP EVPN |  |  |  |  |  | S | S |
| FortiLink management over VXLAN |  |  |  | M |  |  | M |
| MACsec |  |  |  |  | ‡ | S | S, M |
| FortiLink encryption |  |  |  |  |  | M | M |
| ACL (IPv4 ingress) | S | S | S, M | S, M | S | S | S, M |
| Dynamic ACL from RADIUS | S, M | S, M | S, M | S, M | S, M | S, M | S, M |
| Dynamic ACL change through CoA | S, M | S, M | S, M | S, M |  |  | S, M |
| Dynamic ARP inspection | S, M | S, M | S, M | S, M |  |  | S, M |
| IP source guard |  |  | S, M | S, M |  |  | S, M |
| IPv6 RA guard |  |  | S | S | S | S | S |
| DHCPv6 snooping |  |  | S | S | S | S | S |
| MLD snooping |  |  |  |  |  |  | S |
| Private VLAN |  |  | S | S |  |  | S |
| QinQ |  |  | S, M | S, M |  |  | S, M |
| Network device detection |  |  | M | M | M | M | M |
| NAC device telemetry |  |  | M | M | M | M | M |
| PTP transparent clock |  |  | S, M \* | S, M |  |  | S, M |

- **300G and 600F against the 400E they replace**: they have no dynamic ARP inspection, IP source
  guard, private VLAN, QinQ or policy-based routing in 8.0.2, no ACLs when managed by a FortiGate,
  and no Layer 3 routing in an MCLAG [2]. Check these before replacing a 400E or 500D one for
  one.
- **Limits that are easy to hit** (8.0.2) [2]:

| Function | 100F, 100G | 300G, 600F | 200, 400E, FS-T1024F-FPOE |
|---|---|---|---|
| VLANs that block traffic between hosts ("Block intra-VLAN traffic") | 16 (FS-108F, FS-124F) or 32 (FS-148F, 100G) | 50 | 4,095 |
| VLANs with DHCP snooping | 25 | 16 | 4,096 |
| VLANs with IGMP snooping | 5 | No limit stated | No limit stated |

- **Common to all series, standalone and managed**: 802.1X by port and by MAC address, MAC
  authentication bypass, RADIUS CoA, DHCP snooping, STP root guard and BPDU guard. FortiLink NAC
  and host quarantine work on all series when managed [2].
- **Open conflict (‡), MACsec on the 300G**: the data sheet lists MACsec for every 300G model
  [4]; the feature matrix for 8.0.2 lists none [2]. Do not plan on it before Fortinet confirms
  a release.
- **MACsec ports on the 600F**: all ports of the FS-624F; all except ports 53 to 56 on the FS-648F
  [2].
- **Partial support (\*)**: PTP in the 200 series is on the FS-224D and FS-224E [2].
- **100F and 100G**: static routes run in software only [2].
- **Advanced Features licence**: one per switch series, FS-SW-LIC-200, -300, -400, -600 and -1000
  [3], [4]. It unlocks dynamic routing in standalone mode [11]: OSPF, BGP, RIP, IS-IS, VRRP,
  PIM, VRF, policy-based routing and BGP EVPN [2]. The 100 series has no such licence [3].

## Industrial ladder

FortiSwitch Rugged runs FortiSwitchOS and is managed like the other FortiSwitch models [12],
[2]. Industrial switches get no access level.

| Model | Form | Downlinks | Uplinks | Capacity | PoE | Routing |
|---|---|---|---|---|---|---|
| FSR-108F | DIN rail, IP40 | 6 × 1G copper | 2 × 1G SFP | 16 Gbps | None | Static, in software |
| FSR-112F-POE | DIN rail, IP40 | 8 × 1G copper | 4 × 1G SFP | 24 Gbps | 240W(2), 90 W class | Static, in software |
| FSR-216F-POE | DIN rail, IP40 | 16 × 1G copper | 4 × 1/10G SFP+ | 112 Gbps | 360W(4), 90 W class | Static, in software |
| FSR-424F-POE | 1 RU rack, IP40 | 12 × 2.5G copper and 12 × 2.5G SFP | 4 × 10G SFP+ and 2 × 40G QSFP+ | 360 Gbps | 421W(7), 60 W class | OSPF, BGP, IS-IS, RIP, standalone |

Hardware from the data sheet [6], routing from the feature matrix [2]. A PoE cell reads
budget(n), n = ports at full class power. All models are fanless with redundant DC inputs [6].

- **Temperature**: -40 °C to 75 °C on the DIN-rail models; in a sealed enclosure, 65 °C on the
  FSR-108F and FSR-112F-POE. PoE lowers the limit: the FSR-216F-POE reaches 75 °C with 240 W but
  60 °C with 360 W; the FSR-424F-POE reaches 70 °C with 105 W, 60 °C with 315 W and 50 °C with 420
  W [6].
- **Certifications by site type** [6]:

| Model | Substation (IEC 61850-3, IEEE 1613) | Railway (EN 50155, EN 50121) |
|---|---|---|
| FSR-108F | Yes | Yes |
| FSR-112F-POE | Yes | Yes |
| FSR-216F-POE | Not listed | Not listed |
| FSR-424F-POE | Yes | Not listed |

- **Functions that differ** (FortiSwitchOS 8.0.2) [2]:

| Function | FSR-108F, FSR-112F-POE, FSR-216F-POE | FSR-424F-POE |
|---|---|---|
| MRP ring (Media Redundancy Protocol), two rings | S | S |
| HSR and PRP (zero-loss redundancy) | | S |
| PTP transparent clock | | S, M |
| PTP boundary clock | | S |
| MCLAG | | S, M |
| MACsec | S, AES-128 only | |
| Layer 2 NAT | S | |
| Dynamic ARP inspection, IP source guard | | S, M |

  S = standalone, M = managed by a FortiGate, empty = not supported. HSR, PRP and MRP can also be
  used with FortiLink; the FortiLink guide describes how [2].

- **PRP, HSR and PTP** appear in the data sheet for the whole family [6]; only the FSR-424F-POE
  has them [2].
- **Licence**: the FSR-424F-POE uses the FS-SW-LIC-400 for dynamic routing [6].
- **Power supplies** are ordered apart: 240 W and 480 W DIN-rail units, rated -30 °C to 70 °C, so
  they set the lower temperature limit of the site [6].

## Security

The switches' part of the campus Security sections, for FortiSwitchOS 8.0.2 and mainly for switches
managed by a FortiGate. The NAC side is in [fortinac.md](fortinac.md#security) and
[fortiauthenticator.md](fortiauthenticator.md#security), what spans products in
[fortinet-campus-solution.md](fortinet-campus-solution.md#security).

### Endpoint authentication

| | FortiSwitch under a FortiGate |
|---|---|
| Methods | 802.1X with PEAP, EAP-TTLS or EAP-TLS; MAC address (*MAB*). Not EAP-MD5 [21] |
| Several devices on a port | *MAC-based* mode: each logs in. *Port-based* mode: the first login opens the port for **all** |
| Devices on a port | 20 by default, 2 to 20 from FortiOS 8.0 [21] |
| Order | From FortiOS 7.6: 802.1X first, MAC first, or MAC only. The default *legacy* takes both as they arrive, and 802.1X wins [21] |
| Result from RADIUS | VLAN by number or name, user group, filters [21] |
| Change of authorization | Yes; off by default, with conditions; see below |
| Transport | UDP; RadSec over TLS or DTLS in standalone mode only [2] |

- **Use MAC-based mode** wherever a phone, a hub or an access point in bridge mode can be connected.
- **Sessions for each switch** with MAC-based 802.1X: ten times the ports, for example 240 on a
  24-port and 480 on a 48-port model, 80 on the 108 models [21]. Phones and PCs both count.
- **Speed:** Fortinet recommends 5 to 10 logins a second [21]. A 48-port switch full of phones and
  PCs needs 10 to 20 seconds after a restart.
- **Moving to another port** from behind a hub or phone works from FortiOS and FortiSwitchOS 8.0 (*MAC
  move*), on by default [21]. On 7.6 the old port keeps the session.
- **Silent devices:** MAC sessions stay until the link goes down, by default [21].
- **802.1X with sticky or static MAC addresses** on one port must not be combined [21].

**Special networks:**

| Case | Setting | Default |
|---|---|---|
| Device without 802.1X | Guest VLAN, after 30 seconds | Off |
| Login refused | Failure VLAN | Off |
| Server silent | Timeout VLAN, after 3 to 15 seconds; tagged VLAN for phones from FortiOS 7.4.4 | Off |
| Test phase | *Monitor mode* (`open-auth`): traffic flows whatever the result | Off |

  Source: [21].

**Change of authorization** needs all of these [21]:
- routable addresses on the FortiLink, not 169.254.1.x;
- a firewall policy to the RADIUS server **without** address translation;
- `radius-coa` on, and access type `radius-acct` on the switch interface;
- EAP pass-through on, which is the default.

The server can then renew the login, turn the port off and on (for 10 seconds, so that the device asks
for a new address), or shut it.

**FortiLink NAC** on a port is `access-mode nac` [21]. The switch port goes down and up when the
VLAN changes, so that DHCP starts again; with a LAN segment the device keeps its address [21]. An
idle device is forgotten after 15 minutes by default [21].

### Guest and BYOD onboarding

The switch has no portal of its own. The FortiGate can show its portal on the interface of a guest
VLAN [22]; [FortiNAC-F](fortinac.md#guest-and-byod-onboarding) shows its own in an isolation VLAN.

### Infrastructure device authentication

- **Between FortiSwitch switches:** *FortiLink secure fabric*, set in the LLDP profile of the port.
  Off by default. It uses Fortinet's factory certificate or your own, loaded on each switch by hand
  first [21].
- **It rules out** static links between switches (`static-isl`) and VXLAN [21].
- **Access points:** a port with MAC-based 802.1X, where the access point logs in itself
  ([campus-wlan.md](campus-wlan.md#infrastructure-device-authentication)). In tunnel mode no client
  address appears on the port. In bridge mode every client of the access point would have to log in at
  the switch as well, up to 20; take a port with a FortiLink NAC policy for access points, or
  port-based mode.
- **The switch as a client** of another vendor's switch: only as part of MACsec with RADIUS (*dynamic
  CAK*, `supp`) in standalone mode [15].

**Against foreign switches on user ports** [21]:

| Tool | Default |
|---|---|
| BPDU guard: port off for 5 minutes when a switch answers. Needs an edge port with spanning tree | Off |
| Root guard | Off |
| Loop guard | Off |
| Limit of learned MAC addresses, 1 to 128 | No limit |
| *Sticky MAC*: keep the first addresses, saved by command | Off |

### Link encryption

MACsec, by model, from the feature matrix [2]. **S** = standalone, **M** = under a FortiGate.

| Model | Shared key | Key by RADIUS (*dynamic CAK*) | FortiLink secure fabric with encryption |
|---|---|---|---|
| 100, 200, 400E | | | |
| 300G | ‡ | ‡ | |
| 600F | S | S | M |
| FS-T1024F-FPOE, FS-1024E, FS-T1024E, FS-1048G | S, M | S, M | M |
| FS-2048F, FS-3032G | | | |
| FSR-108F, FSR-112F-POE, FSR-216F-POE | S, AES-128 only | S, AES-128 only | |

‡ In the data sheet, not in the matrix; see [Open items](#open-items).

- **Ports with MACsec** are listed under [Distribution and core](#distribution-and-core) and
  [Access](#access).
- **Mode *mixed* or *must*.** In *mixed*, links without MACsec stay up unencrypted. In *must*, such a
  port leaves the link between the switches and works as a user port [21]. Use *must* only after
  checking every port of the path.
- **To the FortiGate** nothing is encrypted [21].
- **To an access point** the port needs dynamic CAK. FortiAP G and K models support only that [23].
  Of the PoE switches, the FS-T1024F-FPOE has it under a FortiGate and the 600F in standalone mode.
- **To a PC:** the standalone guide describes MACsec for links between switches [15]; clients are not
  mentioned.

### First-hop security

**S** = standalone, **M** = under a FortiGate [2]:

| Function | 100F, 100G | 200, 400E, FS-T1024F-FPOE | 300G, 600F |
|---|---|---|---|
| DHCP snooping | S, M; 25 VLANs | S, M; 4,096 VLANs | S, M; **16 VLANs** |
| List of allowed DHCP servers | S, M | S, M | S, M |
| ARP inspection | S, M | S, M | **None** |
| IP source guard, IPv4 | None | S, M | **None** |
| IPv6 RA guard, DHCPv6 snooping | None | S | S |

- **All off by default.** DHCP snooping is set for each VLAN; ports are untrusted until marked as
  trusted [21].
- **The list of allowed servers** is the second lock: up to 255 for each table [21].
- **ARP inspection needs DHCP snooping** in the same VLAN [21]. Devices with fixed addresses need
  entries by hand.
- **Entries:** 64 for each port and kept for 24 hours by default [21]. Raise the number on ports to
  access points in bridge mode.
- **Option 82** can be added with names of the switch and port in clear text [21].

### Threat containment

- **Quarantine by VLAN** (4093, the default) or **by redirect** to a firewall group [21]. Works on
  all series [2].
- **Traffic of quarantined devices** can be dropped at the switch or sent to the FortiGate, with a
  limit on its rate [21]. Send it, so that the user sees a page that explains.
- **Renewing the address:** turn on `bounce-quarantined-link`, off by default [21]. Behind a phone
  this restarts the phone too.
- **With 802.1X** the quarantine works in MAC-based mode; the login stays, the VLAN changes [21].

## Application experience

The switch's part. The class model is in
[fortinet-campus-solution.md](fortinet-campus-solution.md#classification-and-marking).

### Application recognition

None on the switch. It can export samples of the traffic, as sFlow or as NetFlow and IPFIX. Flow
export works in both modes on all campus series except the FS-108F, and not on the small rugged
models; sFlow has the same limit in the 100F [2].

### Classification and marking

**Without a QoS policy, everything lands in one queue.** A port trusts neither 802.1p nor DSCP by
default, and untrusted traffic goes to queue 0 [15]. A managed port starts with the policy `default`
[24], and a policy trusts nothing until a map is named in it [24].

- **Trust either DSCP or 802.1p,** not both. If both are set, DSCP wins [21]. Use DSCP.
- **Links between switches need the policy too.** Links to switches and to the FortiGate also start
  with `default` [24]. They are set in a place of their own (`auto-config policy`). Without this,
  the class is lost at the second switch.
- **The DSCP in the packet is not described as changed** by a port that does not trust it. The mark of
  an unknown device can therefore count again at the next switch that trusts. Clear such marks at the
  FortiGate ([fortigate.md](fortigate.md#classification-and-marking)).
- **Marking on the switch** is an ACL function [15]. The matrix gives it in managed mode only for the
  300G and 600F [2], and the FortiLink guide describes no command for it. Do not plan with it.
- **Phones:** the LLDP profile announces VLAN and DSCP. The ready-made profile `fortivoice.fortilink`
  gives the VLAN *voice* and DSCP 46 [21].
- **By device:** a dynamic port policy or, from FortiOS 8.0, a FortiLink NAC policy can put the QoS
  policy on the port of a recognized device. With NAC only if the device is alone on the port [21],
  so not for a PC behind a phone.

### Queuing and scheduling

| | All series below | Not on |
|---|---|---|
| Queues for each port | 8, tail drop | **FSR-108F, FSR-112F-POE, FSR-216F-POE: no QoS at all** [2] |
| Scheduling | Strict, round robin (default) or weighted [21] | |
| Several maps on one switch | Yes | 100F and 100G: one map, the first one counts [2] |
| Guaranteed rate for a queue | Yes | 100F and 100G, by the standalone guide [15] |
| Counters for each queue | Yes | 100F and 100G [2] |

- **Keep queue 7 free.** The switch uses it for its own control traffic [15].
- **The ready-made policy `voice-qos`** [21]:

| DSCP | Queue | Weight |
|---|---|---|
| 46 | 1 | 0 |
| 24, 26, 48, 56 | 2 | 6 |
| 34 | 3 | 37 |
| All others | 4 by the guide's table, but the DSCP map has no entry for them | 12 |

- **Use it for phones only.** It puts business traffic marked 26 together with call signalling. The
  guide does not say what weight 0 means, and it trusts both marks against the guide's own advice.
- **A policy of your own is clearer.** A starting point from the commands of the guide [21]; try it
  on one switch first:

```text
config switch-controller qos ip-dscp-map
    edit "campus-dscp"
        config map
            edit "voice"
                set cos-queue 6
                set value 46
            next
            edit "video"
                set cos-queue 5
                set value 34
            next
            edit "business"
                set cos-queue 4
                set value 24,26
            next
            edit "other"
                set cos-queue 1
                set value 0
            next
        end
    next
end
config switch-controller qos queue-policy
    edit "campus-egress"
        set schedule weighted
        config cos-queue
            edit "queue-1"
                set weight 20
            next
            edit "queue-4"
                set weight 20
            next
            edit "queue-5"
                set weight 25
            next
            edit "queue-6"
                set weight 35
            next
        end
    next
end
config switch-controller qos qos-policy
    edit "campus-qos"
        set trust-ip-dscp-map "campus-dscp"
        set queue-policy "campus-egress"
    next
end
config switch-controller auto-config policy
    edit "default"
        set qos-policy "campus-qos"
    next
    edit "default-icl"
        set qos-policy "campus-qos"
    next
end
```

- **Then set `qos-policy "campus-qos"`** on the ports of phones, access points and managed computers.
  All other ports keep `default`.
- **Check** with `diagnose switch-controller switch-info qos-stats` for a port [21].

### Application policy

The policy is a set of objects on the FortiGate, used by all its switches. FortiManager copies it to
other FortiGates in the switch templates; see [fortimanager.md](fortimanager.md).

## Monitoring and troubleshooting

### Features

What the FortiGate shows of its switches, without another product [21]:

| Function | Limits |
|---|---|
| Health with thresholds, ports, PoE budget, clients of each port, logs | — |
| Cable test | Interrupts a live link for seconds. Not on the FSR-216F-POE, the FS-T1024F-FPOE and the 1000 to 3000 series [2] |
| Mirror to a port of the same switch | — |
| Mirror to the FortiGate (RSPAN, VLAN 4092) or to an address (ERSPAN) | One session of either kind; for each FortiLink interface from 8.0.1. Limited in rate |
| Queue counters | Command line; not on the 100F and 100G |

- **A capture from any switch port ends as a file on the PC:** mirror by RSPAN and capture the VLAN
  *rspan* on the FortiGate [21]. No analyzer has to be carried to the closet.
- **Mirrored traffic uses the FortiGate's processor** if it is also inspected there (*one-arm
  sniffer*) [21].

### Data collection

| Method | Where it is set | Limits |
|---|---|---|
| Logs | To the FortiGate by default, or to up to two syslog servers [21] | — |
| SNMP | At the FortiGate: processor, memory and port state of the switches [21] | Values every 30 seconds |
| sFlow | One collector; a firewall policy must allow the samples [21] | Loads the switch's processor; keep the sampling low |
| NetFlow, IPFIX | Several collectors; default 1 of 512 packets [21] | — |

- **Traffic inside a VLAN** is not seen by the FortiGate. Flow export is the only view of it. The
  FortiGate can be the collector (*Internal Hubs* monitor), if it has a disk; FortiAnalyzer is not
  supported for this [21].

## Open items

- **PoE class of the 600F, FS-T1024F-FPOE and 100G.** The data sheets say 90 W, the feature matrix
  60 W at most; see [Ports and PoE](#ports-and-poe). Test with an 802.3bt Type 4 load on one port,
  with the maximum power mode set to class-based.
- **MACsec on the 300G.** In the data sheet, not in the 8.0.2 feature matrix; see
  [Access](#access).
- **Queue of unmarked traffic under `voice-qos`.** The guide's table says queue 4, its DSCP map has no
  entry for these values [21]. Read the queue counters, or use a map with an entry for 0.
- **End-of-order dates.** They rest on distributor lists and a copy of Fortinet's list. Check a
  model on the Product Life Cycle page of support.fortinet.com (login) before an order.

## References

[1] "FortiSwitch-AX Series," data sheet, Fortinet, PDF dated Apr. 23, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiswitch-ax-series.pdf
    (accessed 2026-12-24). Verification: note under the title (countries of sale); "Features" of
    the FS-AX3660S, row "Managed from FortiGate" (none), and no FortiLink feature for the other
    series.

[2] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: the row named in the text; "Layer 3: Requires Advanced
    Features License"; notes 5 (split ports), 6 (MACsec), 7 (access VLANs), 15 (DHCP snooping), 16
    (ACL in FortiLink mode), 19 (routing offload), 20 and 28 (HSR, PRP, MRP), 22 (PoE power) and
    23 (IGMP snooping). A check mark is standalone only, a chain link standalone and managed;
    "802.1X: RadSec (IPv4)"; "MACsec" rows; "FortiLink encryption"; DHCP snooping, ARP inspection
    and source guard rows; "Quality of Service" rows and note 18 (single QoS map); "sFlow", "Flow
    export"; "TDR".

[3] "FortiSwitch Secure Access Family," data sheet, Fortinet, FS-SA-DAT-R68-20261008, Oct. 8,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiswitch-secure-access-series.pdf
    (accessed 2026-12-24). Verification: "Product Offerings"; "Specifications" per model;
    "Ordering Information" (licences, accessories).

[4] "FortiSwitch Secure Campus," data sheet, Fortinet, FS-CAM-DAT-R21-20261215, Dec. 15, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiswitch-campus-series.pdf
    (accessed 2026-12-24). Verification: "Product Offerings"; "Features" (reference to the feature
    matrix; FortiLink stacking); "Specifications" per model; "Ordering Information" (MACsec per
    model; licences and the footnote on the cloud licence).

[5] "FortiSwitch Campus Core and Data Center Series," data sheet, Fortinet,
    FS-DC-DAT-R47-20261215, Dec. 15, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/FortiSwitch_Data_Center_Series.pdf
    (accessed 2026-12-24). Verification: "Features" (one column per model group; footnote on the
    Advanced Features licence); "Specifications" and the line-rate footnote; "Ordering
    Information".

[6] "FortiSwitch Rugged," data sheet, Fortinet, FSR-DAT-R36-20260827, Aug. 27, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/FortiSwitchRugged.pdf
    (accessed 2026-12-24). Verification: "Features" (HSR, PRP, PTP, MRP); "Specifications" with
    "Industry Compliance and Certifications"; "Ordering Information".

[7] "FortiSwitch-AX9000G Series," data sheet, Fortinet, FS-AX9000G-SERIES-DAT-R02-20260715, July
    15, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiswitch-ax9000-series.pdf
    (accessed 2026-12-24). Verification: "Highlights" (FortiSwitchNMS); "Features"; "Hardware";
    "Specifications", also per line card.

[8] "Fortinet hardware end of support information" (in Japanese), Networld Corporation, Sep. 1,
    2026. [Online]. Available:
    https://www.networld.co.jp/product_file/file/fortinet_download_sup_20260901.pdf (accessed
    2026-12-24). Verification: section "FortiSwitch"; columns end of sale, end of maintenance
    sale, end of support, successor. The mark for "undecided" means no date.

[9] "Fortinet products: list of end-of-sale and end-of-support dates" (in Japanese), CTC System
    Products Corporation, updated Nov. 17, 2026. [Online]. Available:
    https://www.ctcsp.co.jp/dcms_media/other/Fortinet_HW_EOSL.pdf (accessed 2026-12-24).
    Verification: section "FortiSwitch"; columns end of sale, last renewal, end of support,
    successor.

[10] "FortiSwitch end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortiswitch (accessed 2026-12-24). Verification: row per
    model.

[11] "FortiSwitch," ordering guide, Fortinet, FSW-OG-R24-20260921, Sep. 21, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiswitch.pdf
    (accessed 2026-12-24). Verification: model overview tables; "Order Information"; "Add-on
    Licenses" and its footnote on the Advanced Switching license.

[12] "FortiSwitchOS 8.0.2 Release Notes," Fortinet, Dec. 7, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-release-notes (accessed
    2026-12-24). Verification: "Supported models".

[13] "FortiSwitchOS 7.6.8 Release Notes," Fortinet, Nov. 11, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/7.6.8/fortiswitchos-release-notes (accessed
    2026-12-24). Verification: "Supported models".

[14] "FortiSwitch-AX9000-OS 1.1.3 Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch-ax-chassis/1.1.3/fortiswitch-ax9000-os-release-notes
    (accessed 2026-12-24). Verification: "What's new"; "Supported features for FortiLink";
    "Upgrading from version 1.1.2 or earlier"; "Product integration and support" (FortiOS).

[15] "FortiSwitchOS 8.0.2 Administration Guide: Standalone Mode," Fortinet, Dec. 4, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-administration-guide
    (accessed 2026-12-24). Verification: "VXLAN interfaces" (requirements list); "Using BGP EVPN
    with VXLAN"; "Configuring PoE in the CLI" (FS-M426E-FPOE note); MCLAG notes (two switches per
    peer group); "Using RadSec", "Using RadSec with FortiAuthenticator"; "Media Access Control
    security (MACsec)" (PSK and dynamic CAK modes); "QoS" with the list of models with
    differences, "Determining the egress queue", "Configuring FortiSwitch QoS" and "Configure CoS
    and DSCP markings".

[16] "FortiSwitch 8.0.1 Stacking Deployment Guide," Fortinet, Nov. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.1/fortiswitch-stacking-deployment-guide
    (accessed 2026-12-24). Verification: "Supported models"; "Supported features"; "Limitations".

[17] "FortiSwitchOS 8.0.0 FortiLink Guide (FortiOS 8.0.0)," Fortinet, July 28, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.0/fortilink-guide (accessed
    2026-12-24). Verification: "Configuring inter-VLAN routing offload".

[18] "Enterprise Data Center Switching with EVPN VXLAN 7.6.5 Deployment Guide," Fortinet, Dec. 23,
    2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/7.6.5/enterprise-data-center-switching-with-evpn-vxlan-deployment-guide
    (accessed 2026-12-24). Verification: "EVPN VXLAN overview"; "Using the FortiGate devices as
    the inter-VLAN (VNI) router and toward the internet".

[19] "FortiSwitchOS 7.6.0 Large Campus Switching Deployment Guide," Fortinet, Apr. 2, 2025.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/7.6.0/large-campus-deployment-guide (accessed
    2026-12-24). Verification: "Design concept and considerations"; "Deployment overview".

[20] "FortiSwitch 110G-FPOE QuickStart Guide," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/hardware/fortiswitch-110g-fpoe-qsg (accessed
    2026-12-24). Verification: front panel table, ports 1 to 8 (2.5 Gbps) and 9 to 10 (5/2.5
    Gbps).

[21] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "Introduction" (switches per model); "Zero-touch management";
    "FortiLink with HTTPS"; "VLAN pruning"; "Determining the network topology"; "FortiLink mode
    over a layer-3 network" with "Limitations"; "FortiSwitch VLANs over VXLAN"; "FortiSwitch
    stacking"; "MCLAG requirements"; "Configuring inter-VLAN routing offload"; "Multitenancy and
    VDOMs"; "Configuring the FortiSwitch NAC settings" (LAN segments); "Dynamic access control
    lists"; "Using an 802.1X user group in firewall policies"; "Blocking intra-VLAN traffic";
    "FortiLink secure fabric" with "Requirements and limitations"; "FortiSwitch network access
    control"; "FortiSwitch security policies" (802.1X, monitor mode, MAC move, CoA, "Detailed
    deployment notes"); "Configuring the DHCP server access list"; "Configuring dynamic ARP
    inspection (DAI)"; "Configuring STP BPDU guard"; "Dynamic MAC address learning";
    "Quarantines"; "Configuring QoS with managed FortiSwitch units" with "Configuring a voice QoS
    policy"; "Voice device detection"; "Configuring LLDP-MED settings"; "Creating a device policy"
    (QoS policy); "Using automatic network detection and configuration"; "Logging and monitoring"
    (logs, mirroring, SNMP, sFlow, flow tracking, Internal Hubs monitor); "Diagnostics and tools".

[22] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Virtual routing and forwarding" (VRFs and VDOMs per device) and "VPN
    configuration for BGP" (252 VRFs); "Route leaking between multiple VRFs"; "VXLAN with MP-BGP
    EVPN"; "EVPN support for VXLAN Anycast gateway and type-5 routing"; "Cisco Security Group Tag
    as policy matching criteria"; "Fortinet Security Fabric" (downstream FortiGates); "Configuring
    a RADSEC client"; "IoT detection service"; "Device detection"; interface option "Security
    Mode" (captive portal); automation "Actions" (Access Layer Quarantine, FortiClient Quarantine)
    and "Triggers" (Compromised Host); "Traffic shaping" (methods, policies, "DSCP matching and
    DSCP marking", "Interface-based traffic shaping with NP acceleration"); "Traffic shaping based
    on dynamic RADIUS VSAs"; "Using the packet capture tool"; "FortiView"; "Automation stitches";
    "FortiAI assistant and CLI Code Lab"; "SD-WAN" chapter: "SD-WAN members and zones"; "Control
    SD-WAN interface usage based on monthly traffic volume"; "Performance SLA overview"; "SD-WAN
    transition timers"; "SD-WAN health-check MTU awareness"; "FortiExtender integration with
    SD-WAN"; "SD-WAN rules" with "Strategy" and "Preserving session stability with
    SLA-Stickiness"; "Speed tests" and "Application performance and configuration" (licences);
    "ADVPN 2.0"; "Deprioritizing the hub-to-hub backbone"; "Self-healing and application
    protection"; "SD-WAN with FGCP HA"; "Interface-based traffic shaping on SD-WAN overlays";
    "peer-egress-shaping". Also "Default SD-WAN configuration on FortiGate models with two WAN
    ports"; "Routing changes"; "Fabric Overlay Orchestrator"; "Configure DSCP for IPsec tunnels";
    "IPsec VPN SA sync"; "IPsec VPN in an HA environment"; "FGSP".

[23] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "How to increase the number of supported FortiAPs"; "How
    to implement multi-processing for large-scale FortiAP management"; "Configuring Wi-Fi 7
    Multi-Link Operation"; "FortiGate WiFi controller 1+1 fast failover example"; "CAPWAP hitless
    failover using FGCP"; the section on bridge mode access points during a controller outage;
    "Data channel security"; "CAPWAP" (frame size, bandwidth formula, offloading); "Configuring
    Layer 2 and Layer 3 roaming"; "Configuring dynamic user VLAN assignment"; "Configuring
    wireless NAC support"; "Advanced SSID options"; "Bridge mode security profiles";
    "Understanding Distributed Automatic Radio Resource Provisioning"; "Features for high-density
    deployments"; "Configuring Zero-Wait DFS"; "IoT services"; "Location-based services"; "Bonjour
    Profiles"; "WPA3 Security"; "MPSK profiles"; "Captive portal types"; "Configure dynamic
    redirect URLs from Cisco ISE"; "Enabling Beacon Protection"; "Configuring 802.1X supplicant on
    LAN" with "Media Access Control Security"; "Configuring EST and SCEP servers for CA requests";
    "RADIUS authentication survivability for 802.1X SSIDs"; "Enabling the manual quarantine of
    devices on FortiAP"; "RADIUS Change of Authorization (CoA) support"; "Wireless Intrusion
    Detection System"; "DHCP address enforcement"; "Suppressing phishing SSID"; "Wireless client
    authentication lockout"; "Monitoring rogue APs"; "Translating WiFi QoS WMM marking to DSCP
    values"; "QoS Profiles"; "Airtime fairness"; "Setting the Application Control feature";
    "Wireless network monitoring" (dashboard, clients, application usage for bridge mode, SNMP,
    temperatures, spectrum analysis); "Packet sniffer".

[24] "FortiOS 8.0.0 CLI Reference," switch controller pages, Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/267970246/config-switch-controller-qos-qos-policy
    (accessed 2026-12-24). Verification: "config switch-controller qos qos-policy" (no default for
    the trust maps); "managed-switch" (qos-policy of a port); "auto-config default" and
    "auto-config policy" (links between switches and to the FortiGate).

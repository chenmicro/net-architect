# Extreme Networks Campus Switches

**Scope: Extreme Networks campus switches still on sale, checked Dec. 3, 2026.** The file
covers the Universal switches, the ExtremeXOS and VSP series still on sale, and the ISW
industrial switches. It also covers the SLX and 8000 data center series, as core and
aggregation switches. It groups the series by product family, because Extreme does not
state a forwarding ASIC (see [Generations](#generations)), and places the fixed switches by
level (distribution and core, then access). A series that runs either of
two operating systems gets one row per operating system: Switch Engine or Fabric Engine on
Universal switches, SLX-OS or Extreme ONE OS on the 8000 series. The ERS 3600 is out of
scope; one of its models stays orderable until Jan. 31, 2027. Extreme has no chassis
switch on sale; see [Chassis ladder](#chassis-ladder). See the
[Extreme Networks hub](extreme-networks.md) for the product lines and documentation
sources.

## Series on sale

A series is on sale when Extreme's End of Sale and End of Service Life list [1] carries no
end-of-sale notice for the whole series, or when the notice's end-of-sale date has not
passed. The series list comes from the switch and router product pages on
extremenetworks.com [2], which also include series that are off sale.

**Whole series off sale since 2024:**

| Series | End-of-sale date | Extreme replacement |
|---|---|---|
| X870 | Apr. 15, 2024 [3] | 7720 |
| V400 port extenders | July 15, 2024 [4] | 4220, per model |
| X670-G2 | July 31, 2024 [5] | 7520 |
| 200 series (210, 220) | July 31, 2024 [6] | 4220 or X435, per model |
| VSP 8400 | Chassis Oct. 20, 2023 [7]; I/O modules Jan. 15, 2025 [8] | 7520, 7720 |
| SLX 9740 | Apr. 15, 2025 [9] | 8820 |
| X450-G2, X460-G2 | May 31, 2025 [10] | — |
| X620 | May 31, 2025 for X620-10x and X620-16x [11]; the other X620 models earlier [1] | 4220-8X for X620-10x; "To be announced" for X620-16x |
| SLX 9240 | June 1, 2025 [12] | "No replacement" |
| X590, X690 | June 15, 2025 [13] | 5120-24X-4Y, 5520-24X or 5120-24XT-4Y for X590; 7520-48Y-8C or 7520-48XT-6C for X690 |
| X695 | Jan. 15, 2026 [14] | 7520-48Y-8C or 7520-48YE-8CE |
| V300 port extenders | May 30, 2026 [15] | X435 models, where the notice names one |
| VSP 7400 | Oct. 15, 2026 [16] | 7720-32C for VSP 7400-32C; 7520-48Y-8C for VSP 7400-48Y-8C |

Off sale before 2024 [1]: VSP 4450, VSP 7200, VSP 8600, ERS 4900 and ERS 5900, SLX 9030,
SLX 9140, SLX 9150, SLX 9250 and SLX 9850.

**Models off sale inside current series:**

| Series | Off sale | End-of-sale date | Replacement |
|---|---|---|---|
| X465 | X465i-48W and its bundles | June 1, 2025, "effective immediately" due to supply constraints [17] | — |
| X465 | X465-24MU-24W, X465-24MU-24W-B1, X465-24W-B2 | Sep. 15, 2026 [18] | 5720-24MW or 5520-12MW-32P; 5720-48MW or 5520-12MW-32P; 5520-24W |

Both X465 notices state that the other X465 models are not affected [17], [18].

**End of sale announced:**

- **8520 and 8720**: the notice of Oct. 29, 2026 ends sales in two windows: DC power models
  on Dec. 15, 2026, AC power models and spare chassis on July 31, 2027. Each model's
  suggested replacement is the 8522 or 8722 model with the same ports, for example
  8522-48Y-8C for 8520-48Y-8C and 8722-32C for 8720-32C [19]. Extreme had no product page
  or data sheet for the 8522 or 8722 on the access date. Both series stay in this file
  until their end-of-sale dates.
- **X440-G2**: every model went off sale on May 31, 2025 except X440-G2-48p-10GE4
  (16535A) [10]; its end-of-sale date is now Jan. 31, 2027, with "5320-48P-8XE or
  4220-48P-4X" as the replacement [20]. The series stays in this file until then.
- **ERS 3600**: the same notice extends ERS3650GTS-PWR+ to Jan. 31, 2027 [20]. The series
  is out of scope.

**Announced, not yet documented:** a trade press report on Extreme Connect 2026 describes a
4630R series of ruggedized switches, with Fabric Engine and Switch Engine, four models for
rack and DIN-rail mounting [21]. Extreme had no product page or data sheet for it on the
access date, so it is not in the tables.

### Generations

Extreme does not state the forwarding ASIC of these series. None is named in the data
sheets cited below, the 5520 and 7830 installation guides [22], [23], or the Fabric Engine
9.4 release notes [24]. The only silicon statement found is the SLX 9540 data sheet's
"merchant silicon packet processor technology"; see the SLX 9540 row. The file therefore groups the series by
Extreme's own product families, as named in the product page paths [2].

| Family | Series | Operating system | Notes |
|---|---|---|---|
| Universal | 4120 | Switch Engine | "Switch Engine only product lines, such as 4120 models, are fabric-enabled and can be automatically attached to and configured by Extreme Fabric" [25] |
| Universal | 4220 | Switch Engine | All models [25] |
| Universal | 4220 | Fabric Engine | All models except 4220-48T-4X, 4220-48P-4X and 4220-8MW-40P-4X, marked "Switch Engine supported only" [25] |
| Universal | 5120 | Switch Engine | "Powered uniquely by Switch Engine Operating System" [26] |
| Universal | 5320 | Switch Engine | [27] |
| Universal | 5320 | Fabric Engine | [27] |
| Universal | 5420 (5420F, 5420M) | Switch Engine | [28] |
| Universal | 5420 (5420F, 5420M) | Fabric Engine | "Stacking is not supported when running Fabric Engine" [28] |
| Universal | 5520 | Switch Engine | [29] |
| Universal | 5520 | Fabric Engine | [29] |
| Universal | 5720 | Switch Engine | [30] |
| Universal | 5720 | Fabric Engine | No stacking [30] |
| Universal | 7520 | Switch Engine | [31] |
| Universal | 7520 | Fabric Engine | [31] |
| Universal | 7720 | Switch Engine | [32] |
| Universal | 7720 | Fabric Engine | [32] |
| Universal | 7830 | Fabric Engine | Fabric Engine only; "fixed-modular design" [33] |
| ExtremeXOS | X435 | ExtremeXOS | [34] |
| ExtremeXOS | X440-G2 | ExtremeXOS | One model on sale until Jan. 31, 2027 [20], [35] |
| ExtremeXOS | X465 | ExtremeXOS | Without the X465i and the models in [18] [36] |
| VSP | VSP 4900 | VOSS | [37] |
| Industrial | ISW | ISW software, CLI and web configuration | Layer 2, with Fabric Attach [38] |
| SLX | SLX 9540 | SLX-OS | [39] |
| SLX | SLX 9640 | SLX-OS | [40] |
| 8000 | 8520 | SLX-OS | End of sale announced [19], [41] |
| 8000 | 8520 | Extreme ONE OS | End of sale announced [19], [42] |
| 8000 | 8720 | SLX-OS | End of sale announced [19], [43] |
| 8000 | 8720 | Extreme ONE OS | End of sale announced [19], [42] |
| 8000 | 8730 | Extreme ONE OS | [42], [44] |
| 8000 | 8820 | SLX-OS | [45] |
| 8000 | 8820 | Extreme ONE OS | [42] |

- **Universal switches**: the Universal data sheets describe a "dual-persona" choice of
  Switch Engine or Fabric Engine, selected when the switch starts up [27]–[32]. Fabric
  Engine 9.4 supports the 4220, 5320, 5420, 5520, 5720, 7520, 7720 and 7830 [24]; the
  4120 and 5120 are not on that list.
- **ExtremeXOS and Switch Engine** are separate release trains in Extreme's documentation
  index, each at version 34.1.1 [46]. The ExtremeXOS release notes call the X435, X440-G2
  and X465 "non-universal switches" [47].
- **VSP 4900**: its data sheet names VOSS [37]; it is not on the Fabric Engine 9.4
  platform list [24].
- **8000 series**: Extreme ONE OS 22.2.3.0 and later support the 8520, 8720, 8730 and
  8820, and the release notes document migration from SLX-OS to Extreme ONE OS and back
  [42]. The 8520, 8720 and 8820 data sheets name only SLX-OS [41], [43], [45]. SLX-OS has
  no end-of-sale notice [1], and its newest release in the documentation index is 20.8.2a
  [46].

## Reading a model name

Extreme publishes no naming key. The parts below come from the model names and the
interface lists in the data sheets; for example, 5420F-16MW-32P-4XE has "16 x
100M/1G/2.5GBASE-T 802.3bt (90W) ports", 32 ports of "802.3at (30W)" PoE and "4 x 1/10Gb
SFP+ uplink ports", all MACsec-capable [28]. A name is the series, then one field per port
group: count, then letters for the port type.

| Part | Meaning |
|---|---|
| Four digits | The series. In the Universal family, 4 is entry access, 5 access and aggregation, 7 aggregation and core; the 8000 series are data center switches. The two Switch Engine-only Universal series both end in 120 (4120, 5120) [25], [26]. This is a pattern, not an Extreme definition |
| F / M after 5420 | 5420F: fixed power supplies; 5420M: "field-replaceable power supplies and fans" and 1/10/25G uplinks [28] |
| T | 1G copper without PoE (4220-24T-4X) [25] |
| P | 1G copper, 802.3at 30 W PoE (4220-24P-4X, 5320-16P-4XE) [25], [27] |
| U | 802.3bt Type 3, 60 W PoE: X465-24MU, VSP4900-12MXU-12XE [36], [37] |
| W | 802.3bt 90 W PoE: 1G copper alone (5520-24W, 5420M-24W-4YE), multigigabit copper with M (below) [28], [29] |
| M | Multigigabit copper. MW and MU run up to 2.5G (4120, 5420) or 5G (4220, 5520, 5720, X465); MXW and MXU run up to 10G (5720-24MXW, VSP4900-12MXU-12XE) [25], [28], [29], [30], [36], [37] |
| MXT | Multigigabit 1/2.5/5/10G copper without PoE, as uplinks (5320-16P-2MXT-2X) [27] |
| S | 1G SFP (5420F-24S-4XE, 5520-48SE, X465-24S). On the SLX 9540 and 9640, S marks 10GbE/1GbE ports [28], [29], [36], [39] |
| X | 10G SFP+ (4220-8X, 5120-24X-4Y, 5520-24X) [25], [26], [29] |
| XT inside a port field | 10GBASE-T copper (5120-24XT-4Y, 7520-48XT-6C) [26], [31] |
| XT at the end of a 5320 name | Extended temperature, "0°C to 60°C operating temperature range" (5320-24T-4X-XT, 5320-24T-24S-4XE-XT) [27] |
| Y | 25G SFP28 (4120-24MW-4Y, 7520-48Y-8C) [25], [31] |
| C | 100G QSFP28; on the 7830-VIM-24CE, 100G SFP-DD (7720-32C, 7830-32CE-8DE) [32], [33] |
| D | 400G QSFP-DD (7830-32CE-8DE, 8730-32D) [33], [44] |
| E after a port letter | That port group is MACsec-capable: 7520-48YE-8CE has MACsec on all ports, 7520-48Y-8C has "no MACsec" [31]. Downlinks without an E can still be MACsec-capable, as on the 5520-24W [29] |
| L after a port letter | LRM-capable: 5420F-48P-4XL [28] |
| VIM | Versatile Interface Module, a field-installed uplink or port module: 5520-VIM-4X, 5720-VIM-2CE, 7830-VIM-8DE [29], [30], [33] |
| -AC, -DC; -F, -R | Bundle with AC or DC power supplies; airflow front to back (F) or back to front (R), for example 8520-48XT-6C-AC-F [19], [41] |
| -TAA | Trade Agreements Act-compliant variant (5120-24X-4Y-TAA) [26] |
| ExtremeXOS names | X440-G2: G2 is the second generation; "10GE4" = four 10G uplinks, "GE4" = four 1G uplinks [35]. X435-8P-2T-W has two 802.3bt Type 3/4 copper ports that take PoE in and power the switch ("PoE passthrough") [34] |

## Chassis ladder

Extreme has no chassis switch on sale: the VSP 8400 [7], [8], VSP 8600 and SLX 9850 [1]
are off sale. The 7830 is a 2RU "fixed-modular" switch with 32 × 100G QSFP28 and
8 × 400G QSFP-DD fixed ports and two Versatile Interface Module (VIM) slots, for modules
with 24 × 10/25G SFP28, 16 × 100G QSFP28, 8 × 400G QSFP-DD or 24 × 100G SFP-DD ports
[33]. This file treats it as a fixed core switch; see
[Distribution and core](#distribution-and-core).

## Distribution and core

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): distribution (D) and core
(C) are split by switching capacity, D below 3 Tbps and C at 3 Tbps or more. Capacity is that
of the largest model. The 7520, 7720, 7830, 8520, 8720 and 8730 sheets give it as ingress plus
egress, and the 8820 sheet "in each direction", so both directions are counted; the SLX 9540
and 9640 sheets say "full duplex" without saying whether the figure counts one direction or
both, and either reading leaves them below 3 Tbps [39], [40]. The layer is Extreme's own
positioning: the 7520 and 7720 for "aggregation and core", the 7830 for the core, and the SLX
and 8000 series for data center, WAN edge and Internet border roles (see
[Generations](#generations)). A series that runs two operating systems has one row per OS,
because stacking and fabric roles change with the OS.

| Level | Series | OS | Capacity | Ports | Stacking or multi-chassis LAG | Fabric roles |
|---|---|---|---|---|---|---|
| D | SLX 9540 | SLX-OS | 800 Gbps [39] | 24 or 48 × 1/10G SFP+ and up to 6 × 40/100G QSFP28; the 24S becomes a 48S by capacity-on-demand licence [39] | Not stated [39] | BGP EVPN-VXLAN, with the Advanced Feature License [39] |
| D | SLX 9640 | SLX-OS | 900 Gbps [40] | 24 × 1/10G SFP+ and 4 or 12 × 10-100G QSFP28 [40] | Not stated [40] | BGP EVPN, with the Advanced Feature License [40] |
| C | 7520 | Switch Engine | 4 Tbps [31] | 48 × 1/10/25G SFP28 (48Y-8C, 48YE-8CE) or 48 × 1/10GBASE-T (48XT-6C); 6 or 8 × 40/100G QSFP28 [31] | SummitStack-V400 with 7520s or 7720s, up to 8, not on 7520-48YE-8CE; MLAG [31], [48] | Fabric Attach; VXLAN with MBGP; Extended Edge Switching controlling bridge on 7520-48Y only [48] |
| C | 7520 | Fabric Engine | 4 Tbps [31] | As above | No stacking [31]; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf and controller, multi-area SPB boundary node [49] |
| C | 8520 (end of sale announced) | SLX-OS | 4 Tbps [41] | 48 × 1/10/25G SFP28 with 8 × 40/100G QSFP28, or 48 × 1/10GBASE-T with 6 × 40/100G QSFP28 [41] | Multi-Chassis Trunking, 2 switches [41] | BGP EVPN-VXLAN leaf [41] |
| C | 8520 (end of sale announced) | Extreme ONE OS | 4 Tbps [41] | As above | Multi-chassis LAG [50] | BGP EVPN, static VXLAN [50] |
| C | 7720 | Switch Engine | 6.4 Tbps [32] | 32 × 40/100G QSFP28 [32] | SummitStack-V400 with 7720s or 7520s, up to 8; MLAG [32], [48] | Fabric Attach; VXLAN with MBGP [48] |
| C | 7720 | Fabric Engine | 6.4 Tbps [32] | As above | No stacking [32]; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf and controller, multi-area SPB boundary node [49] |
| C | 8720 (end of sale announced) | SLX-OS | 6.4 Tbps [43] | 32 × 40/100G QSFP28 [43] | Multi-Chassis Trunking [43] | BGP EVPN-VXLAN spine [43] |
| C | 8720 (end of sale announced) | Extreme ONE OS | 6.4 Tbps [43] | As above | Multi-chassis LAG [50] | BGP EVPN, static VXLAN [50] |
| C | 8820 | SLX-OS | 16 Tbps [45] | 40 or 80 × 40/100G QSFP28 [45] | Not stated [45] | BGP EVPN-VXLAN spine and DCI [45] |
| C | 8820 | Extreme ONE OS | 16 Tbps [45] | As above | Multi-chassis LAG [50] | BGP EVPN, static VXLAN [50] |
| C | 7830 | Fabric Engine | 25.6 Tbps [33] | 32 × 100G QSFP28 and 8 × 400G QSFP-DD fixed, and two VIM slots [33] | vIST [49] | BEB, BCB, Fabric Attach server [49] |
| C | 8730 | Extreme ONE OS | 25.6 Tbps [44] | 32 × 400G QSFP-DD [44] | Multi-chassis LAG [44], [50] | BGP EVPN, VXLAN [44], [50] |

- **SLX-OS rows** take the role from the data sheets, which call the 8520 a "leaf", the
  8720 a "spine", and the 8820 a platform for "BGP EVPN-VXLAN for Data Center Spine and
  Data Center Interconnect (DCI)" and an "Internet border router" [41], [43], [45].
  Neither SLX-OS nor Extreme ONE OS runs Extreme Fabric (SPBm) on these series: neither
  feature matrix nor data sheet lists it [41], [42], [43], [44], [45], [50].
- **Buffers**: the SLX 9640 has 6 GB, the 8820-40C 8 GB and the 8820-80C 16 GB of packet
  buffer; the 8520 and 8720 have 32 MB [40], [45], [41], [43].
- **7830**: Fabric Engine only, "fixed-modular"; see [Chassis ladder](#chassis-ladder) [33].

### Feature gates

One matrix covers the five operating systems, so a series that runs two of them shows both
in its cell. A cell names each operating system whose per-platform source lists the feature:

- **SLX** = SLX-OS, from the Scale and Standards Matrix 20.6.3, which has one column per
  platform; the 8520 and 8720 share a column, and the 8820 shares one with the off-sale
  SLX 9740 [51].
- **ONE** = Extreme ONE OS, from its 22.2.3.0 feature matrix, which lists every one of its
  features on the 8520, 8720, 8730 and 8820 [50].
- **SE** = Switch Engine, from the 34.1.x support feature matrix [48].
- **FE** = Fabric Engine, from the Fabric Engine and VOSS 9.4 feature matrix [49].

An empty cell means no source lists the feature for that series, \* means the source limits
it to some models, and ‡ marks an open conflict. The rows are the features a campus
distribution or core design commonly asks for; seldom-used ones (AVB, IPv6 and IPsec variants,
BGP Flowspec, RPKI, data center bridging, install scripts) are in the four sources.

| Feature | SLX 9540 | SLX 9640 | 7520 | 8520 | 7720 | 8720 | 8820 | 7830 | 8730 |
|---|---|---|---|---|---|---|---|---|---|
| **OSPFv2** (distribution and core gate) | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE | FE | ONE |
| OSPFv3 | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE | FE | ONE |
| BGP | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE | FE | ONE |
| VRRP | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE | FE | ONE |
| BFD | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE |  | ONE |
| PIM-SM | SLX | SLX | SE, FE | SLX | SE, FE | SLX | SLX |  |  |
| MSDP |  |  | SE |  | SE |  |  |  |  |
| Multi-chassis LAG (MCT on SLX-OS, MLAG on ONE OS and Switch Engine, vIST on Fabric Engine) | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE | FE | ONE |
| BGP EVPN | SLX ‡ | SLX ‡ |  | SLX, ONE |  | SLX, ONE | SLX, ONE |  | ONE |
| VXLAN (with MBGP on Switch Engine; VXLAN Gateway on Fabric Engine) | SLX | SLX | SE, FE | SLX, ONE | SE, FE | SLX, ONE | SLX, ONE |  | ONE |
| SPB fabric node in BEB mode |  |  | FE |  | FE |  |  | FE |  |
| Distributed Virtual Routing (DvR) controller |  |  | FE |  | FE |  |  |  |  |
| MPLS | SLX | SLX | SE |  | SE |  | SLX |  |  |
| BGP/MPLS Layer 3 VPN | SLX | SLX | SE |  | SE |  | SLX |  |  |
| MACsec |  |  | SE *, FE * |  |  |  |  | FE |  |
| PTP |  |  | SE, FE |  | SE, FE |  |  |  |  |
| sFlow | SLX | SLX | SE, FE | SLX | SE, FE | SLX | SLX |  | ‡ |

- **8730 data sheet and ONE OS**: the data sheet marks some items with \*, "Check for
  feature availability on OS version" [44]; for those the ONE OS feature matrix decides.
  PTP ("Advanced Timing Specifications\*") is not in the matrix, so the 8730 cell is empty
  [44], [50]. The matrix has no OSPF row, but besides "OSPF v2/v3\*" the data sheet lists
  "OSPF Type-3 LSA Filter" and "VRF-aware OSPF" without \*, so the ONE cells for OSPF come
  from the data sheet; the 8520, 8720 and 8820 run the same ONE OS release, so their ONE
  cells for OSPF follow it [42]. The data sheet also lists "sFlow version 5" without \*, which the
  matrix does not list: an open conflict (‡).
- **Open conflict (‡)**: the standards matrix marks RFC 7432 and the EVPN inter-subnet and IP
  prefix drafts "N/A" on the SLX 9540 and 9640 [51], while the SLX 9540 data sheet lists
  "BGP-EVPN VXLAN" and the SLX 9640 sheet BGP EVPN with the Advanced Feature License [39],
  [40]. The matrix is release 20.6.3; the newest SLX-OS release in the documentation index is
  20.8.2a [46].
- **Licences**: the SLX 9540 and 9640 need the SLX-OS Advanced Feature License for MPLS and
  BGP EVPN [39], [40]. On Switch Engine, MPLS is part of Premier on the 7520 and 7720 [52].
  On Fabric Engine, the 7x20 and 7830 have perpetual Base, Premier and MACsec licences, and
  Premier adds the VXLAN Gateway on the 7520 and 7720 [24], [53]. The 8000 series has an
  "8000 Premier Feature License (includes Integrated Application Hosting)" [43].
- **7520**: MACsec on 7520-48YE-8CE only ("no MACsec" on the other two models); PTP clocks
  and the Extended Edge Switching controlling bridge on 7520-48Y only [31], [48], [49].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels): the tier (A1 to A3) comes
from the series' features under each operating system, the speed (1G, 2.5G/5G, 10G) from
each model's downlink ports. Capacity is the data sheet's "aggregated switch bandwidth" or
"switching capacity" of the largest model at that speed.

The fabric edge role is Switch Engine VXLAN with MBGP, a Fabric Engine or VOSS fabric node
(backbone edge bridge), or ExtremeXOS VXLAN with EVPN. Every Fabric Engine series is a fabric
node, so OSPF alone decides its tier: the 4220 has no OSPF under Fabric Engine and is A1; the
5320, 5420, 5520, 5720 and VSP 4900 are A3 [49]. Under Switch Engine every Universal series
has OSPFv2; VXLAN with MBGP is on the 5320, 5420, 5520 and 5720 only, so they are A3 and the
4120, 4220 and 5120 are A2 [48]. Among the ExtremeXOS switches, the X465 has OSPF-Edge and
VXLAN with its standard Advanced Edge licence and EVPN with the Core upgrade, so it is A3;
the X435 (Value Edge) has no OSPF, and the X440-G2's Advanced Edge upgrade is off sale, so
both are A1 [54], [10].

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | X435 (68 Gbps) [34] | 4220 SE, 1G models (240 Gbps) [25] | VSP 4900, 1G models (196 Gbps) [37] |
|  | X440-G2 (176 Gbps) [35] |  | 5320 SE, FE (256 Gbps) [27] |
|  | 4220 FE, 1G models (240 Gbps) [25] |  | X465, 1G models (364 Gbps) [36] |
|  |  |  | 5420 SE, FE (424 Gbps) [28] |
|  |  |  | 5520 SE, FE, 1G models (792 Gbps) [29] |
| 2.5G/5G |  | 4120 SE (840 Gbps) [25] | X465-24MU (648 Gbps) [36] |
|  |  |  | 5720 SE, FE, 5G models (1.28 Tbps) [30] |
| 10G | 4220-8X FE (160 Gbps) [25] | 4220-8X SE (160 Gbps) [25] | VSP 4900, 10G models (680 Gbps) [37] |
|  |  | 5120 SE (1.48 Tbps) [26] | X465-24XE (888 Gbps) [36] |
|  |  |  | 5520-24X SE, FE (1.08 Tbps) [29] |
|  |  |  | 5720 SE, FE, 10G models (1.76 Tbps) [30] |

SE = Switch Engine, FE = Fabric Engine; the VSP 4900 runs VOSS.

- Speeds are per model. 4220 at 1G: the T, P and MW-P models; 4220-8X has 8 × 10G SFP+. 4120:
  24MW and 48MW, 2.5G. 5120: 24X-4Y, 24XT-4Y and 44X-4Y-2C, 10G. 5520 at 1G: 24T, 48T, 24W,
  48W, 48SE and 12MW-36W; 5520-24X has 24 × 10G SFP+. 5720: MW models at 5G, MXW models at
  10G. VSP 4900 at 1G: 48P and 24S; at 10G: 12MXU-12XE and 24XE [25], [26], [29], [30], [37].
  X465 at 1G: 24W, 48T, 48P, 48W and 24S; X465-24MU has 24 × 5G; X465-24XE has 28 × 10G
  SFP+ [36].
- The X440-G2 on sale is the X440-G2-48p-10GE4 only [20], [35].

Series details:

| Tier | Series | OS | Stacking or multi-chassis LAG | Fabric roles |
|---|---|---|---|---|
| A1 | X435 | ExtremeXOS | None; "standalone" switches [34] | Fabric Attach [34] |
| A1 | X440-G2 | ExtremeXOS | SummitStack-V, up to 8 [35] | Fabric Attach [35] |
| A1 | 4220 | Fabric Engine | None; no vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend [49] |
| A2 | 4220 | Switch Engine | SummitStack-V40, up to 8; MLAG [25], [48] | Fabric Attach [48] |
| A2 | 4120 | Switch Engine | SummitStack-V200, up to 8; MLAG [25], [48] | Fabric Attach [48] |
| A2 | 5120 | Switch Engine | SummitStack-V100, V200 on 5120-44X only, up to 8; MLAG [26], [48] | Fabric Attach [48] |
| A3 | VSP 4900 | VOSS | None stated [37]; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf; DvR controller except on VSP4900-48P [49] |
| A3 | 5320 | Switch Engine | SummitStack-V40, up to 8; MLAG [27], [48] | Fabric Attach; VXLAN with MBGP [48] |
| A3 | 5320 | Fabric Engine | None; no vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend; DvR leaf on three models [49] |
| A3 | X465 | ExtremeXOS | SummitStack-V160, up to 8 X465 or X590 [36] | Fabric Attach; VXLAN; EVPN with the Core licence; Extended Edge Switching controlling bridge [36], [54] |
| A3 | 5420 | Switch Engine | SummitStack-V40 or V80, up to 8; MLAG [28], [48] | Fabric Attach; VXLAN with MBGP; Extended Edge Switching controlling bridge [48] |
| A3 | 5420 | Fabric Engine | No stacking [28]; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf [49] |
| A3 | 5520 | Switch Engine | SummitStack-V160 or V200, up to 8; MLAG [29], [48] | Fabric Attach; VXLAN with MBGP; Extended Edge Switching controlling bridge [48] |
| A3 | 5520 | Fabric Engine | None; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf and controller, multi-area SPB boundary node [49] |
| A3 | 5720 | Switch Engine | SummitStack-V400 among 5720s, V200 with 5520s, up to 8; MLAG [30], [48] | Fabric Attach; VXLAN with MBGP [48] |
| A3 | 5720 | Fabric Engine | No stacking [30]; vIST [49] | BEB, BCB, Fabric Attach server, Fabric Extend, DvR leaf and controller, multi-area SPB boundary node [49] |

- **Fabric Engine and VOSS roles** come from the Fabric Engine and VOSS 9.4 feature matrix
  [49]. BEB and BCB are the "Fabric BEB mode" and "Fabric BCB mode" rows: the backbone
  edge bridge, where services enter the SPBm fabric, and the backbone core bridge. The
  other roles are the rows "Fabric Attach Server", "Fabric Extend", "DvR Leaf role",
  "DvR Controller role", "Multi-area SPB Boundary Node", and "Switch cluster (multi-chassis
  LAG) – Virtual Inter-Switch Trunk (vIST)" for the stacking column. DvR leaf on the 5320 is
  limited to 5320-48P-8XE, 5320-48T-8XE and 5320-24T-24S-4XE-XT. The matrix lists no
  stacking feature.
- **Switch Engine roles** come from the Switch Engine 34.1.x feature matrix [48]. "Fabric
  Attach (interoperable with Extreme Fabric Connect)" is on every Universal series. A
  Switch Engine switch is a Fabric Attach client by default and turns proxy when it sees a
  server; it acts as server only when BGP auto-peering is configured or a VXLAN local
  tunnel end point exists [55].
- **Extended Edge Switching** makes the switch the controlling bridge for V300 and V400
  port extenders [36], [48]. Both extender series are off sale [4], [15].
- **Stacking**: the SummitStack variant names and cross-stacking limits are from the
  Switch Engine feature matrix "Stacking" table [48]. Stacking runs on Switch Engine only:
  the 5420, 5720, 7520 and 7720 data sheets say so [28], [30], [31], [32], and the Fabric
  Engine feature matrix lists no stacking feature [49].

### Ports and PoE

Downlink port types and PoE by access level, from each data sheet's interface lists and PoE
budget tables [25], [26], [27], [28], [29], [30], [34], [35], [36], [37]. Ports do not change
with the operating system; the 4220 appears once, at its Fabric Engine level. A series whose
models fall on different speeds has one row per speed, as in the access matrix. In the port
columns, ✓ = at least one model of the row has it, and an empty cell = no model has it; RJ45
columns go by a port's top speed. Each PoE column covers the models whose highest class it
is: 30 W (802.3at), 60 W (802.3bt Type 3) or 90 W (802.3bt Type 4). A cell reads
**budget(n)**: the largest PoE budget of such a model with its best supported power
supplies, and n = how many ports that budget runs at full class power. n comes from the
data sheet where it states one, otherwise from budget ÷ class, capped at the model's
ports of that class. An n below the port count means the model cannot power every port
at full class. Only models on sale count (see [Series on sale](#series-on-sale)).

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 5G | RJ45 up to 10G, multigigabit | RJ45 10G/1G only | GE SFP | 10GE SFP+ | 30 W | 60 W | 90 W | Max uplink |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A1-1G | X435 (ExtremeXOS) | ✓ |  |  |  |  |  |  | 370W(12) |  |  | 2.5GE |
|  | X440-G2 (ExtremeXOS) | ✓ |  |  |  |  | ✓ |  | 1440W(48) |  |  | 10GE |
|  | 4220 (A2-1G under Switch Engine) | ✓ |  | ✓ |  |  |  |  | 370W(12) |  | 740W(8) | 10GE |
| A1-10G | 4220-8X (A2-10G under Switch Engine) |  |  |  |  |  |  | ✓ |  |  |  | 10GE |
| A2-2.5G/5G | 4120 |  | ✓ |  |  |  |  |  |  |  | 2180W(24) | 100GE |
| A2-10G | 5120 |  |  |  |  | ✓ |  | ✓ |  |  |  | 100GE |
| A3-1G | VSP 4900 (VOSS) | ✓ |  |  |  |  | ✓ |  | 1440W(48) |  |  | 25GE |
|  | 5320 | ✓ |  |  |  |  | ✓ |  | 740W(24) |  |  | 10GE |
|  | X465 (ExtremeXOS) | ✓ |  |  |  |  | ✓ |  | 1440W(48) |  | 3523W(39) | 40GE |
|  | 5420 | ✓ | ✓ |  |  |  | ✓ |  | 1440W(48) |  | 2880W(32) | 25GE |
|  | 5520 | ✓ |  | ✓ |  |  | ✓ |  |  |  | 3568W(39) | 40GE |
| A3-2.5G/5G | X465 (ExtremeXOS) |  |  | ✓ |  |  |  |  |  | 1440W(24) |  | 40GE |
|  | 5720 |  |  | ✓ |  |  |  |  |  |  | 3535W(39) | 100GE |
| A3-10G | VSP 4900 (VOSS) |  |  |  | ✓ |  |  | ✓ |  | 720W(12) |  | 25GE |
|  | X465 (ExtremeXOS) |  |  |  |  |  |  | ✓ |  |  |  | 40GE |
|  | 5520 |  |  |  |  |  |  | ✓ |  |  |  | 40GE |
|  | 5720 |  |  |  | ✓ |  |  |  |  |  | 3535W(39) | 100GE |

- **Multigigabit**: MW ports run 100M/1G/2.5G on the 4120 and 5420 and up to 5G on the
  4220, 5520 and 5720; MU ports on the X465 up to 5G; MXW (5720) and MXU (VSP 4900) ports
  up to 10G [25], [28], [29], [30], [36], [37]. The 5120-24XT-4Y ports are
  "100M/1G/10GBASE-T", without 2.5G or 5G [26]. The 5320-16P-2MXT-2X has its 1/2.5/5/10G
  copper ports as uplinks only, so it adds no multigigabit downlinks [27].
- **SFP downlinks**: the 5320-24T-24S-4XE-XT lists its 24 SFP ports as "100Mb/1Gb SFP
  uplink ports" [27]; the X440-G2-48p-10GE4 has 4 SFP ports as combo ports [35].
- **PoE cells, source models**:
  - X435: X435-24P-4S, 370 W. The X435-8P-2T-W draws its power over two PoE input ports
    and gives at most 100 W, "when drawing power over 2 x 90W PoE input links" [34].
  - X440-G2: X440-G2-48p-10GE4, 740 W on its own supply and 1440 W "Additive Power" with
    an external redundant supply; the data sheet says 48-port models support "full 30W
    PoE power across all 48 ports" with that supply [35].
  - 4120: 4120-48MW-4Y with the internal supply plus a 2000 W supply at 200–240 VAC [25].
  - 4220: fixed budgets. 370 W is the 4220-48P-4X for 48 ports at 30 W; 740 W is the
    4220-8MW-40P-4X, whose highest class is 90 W on its 8 MW ports, with 40 ports at 30 W
    [25].
  - 5320: 5320-48P-8XE, 740 W [27].
  - 5420: 5420F-48P-4XE with its secondary supply for 30 W; 5420M-48W-4YE with two
    2000 W supplies at 200–240 VAC for 90 W [28].
  - X465: X465-48P and X465-48W at 1G, X465-24MU at 5G, each with two power supplies;
    3523 W needs two 2000 W supplies at 200–240 VAC [36].
  - 5520: 5520-48W; 5720: 5720-48MW at 5G and 5720-48MXW at 10G. All with two 2000 W
    supplies at 200–240 VAC [29], [30].
  - VSP 4900: VSP4900-48P for 30 W; VSP4900-12MXU-12XE for 60 W, 720 W with any two
    supplies [37].
- **Supply voltage matters**: on the 4120, 5420M, X465, 5520 and 5720, a 2000 W supply
  gives a much lower PoE budget at 100–120 VAC. For example, the 5520-48W has 1858 W with
  two 2000 W supplies at 100–120 VAC against 3568 W at 200–240 VAC [29].
- **Uplinks**:
  - 4120 and 5120 (5120-44X-4Y-2C only): 100G through QSFP28 ports that also serve for
    stacking [25], [26].
  - 5720: 100G through the 5720-VIM-2CE module [30].
  - 5520: 25G through 5520-VIM-4YE, or 40G per QSFP28 stacking port used as an Ethernet
    uplink [29].
  - X465: 40G through VIM5-2Q, "1 x 10Gb/40Gb port" on several models [36].
  - 5420: 25G on the 5420M only [28]. VSP 4900: 25G through VIM5-4YE, two ports on the
    VSP 4900-48P and -24S [37].
  - X440-G2: 10G "via licensing" [35]. X435: "100M/1/2.5GBASE-X SFP uplink ports" [34].

Mixed-port models: a minority of multigigabit downlinks next to 1G ports, so that a few
Wi-Fi 6E or Wi-Fi 7 access points get multigigabit links without an all-multigigabit switch.
They keep the 1G speed of their tier:

- 4220-4MW-8P-4X, 4220-4MW-20P-4X and 4220-8MW-40P-4X: 4 or 8 × 5G next to 8, 20 or 40 × 1G
  [25].
- 5420F-16MW-32P-4XE and 5420M-16MW-32P-4YE: 16 × 2.5G next to 32 × 1G [28].
- 5520-12MW-36W: 12 × 5G next to 36 × 1G [29].

### Feature gates

One matrix covers the three operating systems, with the columns in tier order, so a
Universal series shows Switch Engine and Fabric Engine side by side. A cell names each
operating system whose per-platform source lists the feature:

- **XOS** = ExtremeXOS, from the Feature License Requirements, which give the features of
  each licence level; the switch's standard and upgrade levels decide its cell [54]. The X435
  runs Value Edge only, which has Layer 2 features, ACLs and sFlow but no IP routing; the
  X440-G2 runs Edge, with an Advanced Edge upgrade that went off sale on Oct. 31, 2026 [10];
  the X465 runs Advanced Edge, with a Core upgrade [54].
- **SE** = Switch Engine, from the 34.1.x support feature matrix [48]. On the 4120 and 4220,
  OSPFv2 is "Edge-mode", and full OSPF needs the Premier licence, which the 4000 series
  cannot take [48], [52].
- **FE** = Fabric Engine and VOSS, from the 9.4 feature matrix [49]. Every Fabric Engine
  series here is a fabric node ("Fabric BEB mode"), the fabric edge role, so OSPF decides
  its tier [49].

An empty cell means no source lists the feature for that series, \* means the source limits
it to some models, † means the ExtremeXOS feature needs the off-sale Advanced Edge upgrade
[10], and "(Core)" means it needs the ExtremeXOS Core licence [54]. Tier-gate rows are bold.
The rows are the features a campus access design commonly asks for; seldom-used ones (IPv6
and IPsec variants, certificate details, install scripts) are in the three sources.

| Feature | X435 | X440-G2 | 4220 | 4120 | 5120 | VSP 4900 | 5320 | X465 | 5420 | 5520 | 5720 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Stacking |  | XOS | SE | SE | SE |  | SE | XOS | SE | SE | SE * |
| Multi-chassis LAG (MLAG; vIST on Fabric Engine) |  | XOS | SE | SE | SE | FE | SE | XOS | SE, FE | SE, FE | SE, FE |
| RIP |  | XOS | SE | SE | SE | FE | SE, FE | XOS | SE, FE | SE, FE | SE, FE |
| **OSPFv2** (A2 gate) |  | XOS † | SE | SE | SE | FE | SE, FE * | XOS | SE, FE | SE, FE | SE, FE |
| OSPFv3 |  | XOS † |  |  | SE | FE | SE, FE * | XOS | SE, FE | SE, FE | SE, FE |
| BGP |  |  |  |  | SE | FE | SE, FE * | XOS (Core) | SE, FE | SE, FE | SE, FE |
| VRRP |  | XOS † | SE, FE | SE | SE | FE | SE, FE | XOS | SE, FE | SE, FE | SE, FE |
| VRF |  |  | FE * |  | SE | FE | SE *, FE * | XOS | SE, FE | SE, FE | SE, FE |
| PIM-SM |  | XOS † | SE | SE | SE | FE | SE, FE | XOS | SE, FE | SE, FE | SE, FE |
| PIM-SSM |  |  |  |  | SE | FE | SE, FE | XOS (Core) | SE, FE | SE, FE | SE, FE |
| MSDP |  |  |  |  | SE |  | SE | XOS (Core) | SE | SE | SE |
| IGMP snooping | XOS | XOS | SE, FE * | SE | SE | FE | SE, FE * | XOS | SE, FE | SE, FE | SE, FE |
| 802.1X authentication | XOS | XOS | SE, FE | SE | SE | FE | SE, FE | XOS | SE, FE | SE, FE | SE, FE |
| MACsec |  | XOS * |  |  | SE | FE | SE, FE * | XOS | SE, FE | SE, FE * | SE, FE |
| **Fabric edge role** (A3 gate): EVPN (XOS), VXLAN with MBGP (SE), fabric node in BEB mode (FE) |  |  | FE |  |  | FE | SE, FE | XOS (Core) | SE, FE | SE, FE | SE, FE |
| Distributed Virtual Routing (DvR) leaf |  |  |  |  |  | FE | FE * |  | FE | FE | FE |
| Fabric Extend |  |  | FE |  |  | FE | FE |  | FE | FE | FE |
| Extended Edge Switching controlling bridge |  |  |  |  |  |  |  | XOS | SE | SE |  |
| AVB |  | XOS † |  |  | SE |  | SE | XOS | SE | SE | SE |
| IPFIX |  |  |  |  |  |  | FE * |  | SE, FE | SE, FE | SE, FE |
| sFlow | XOS | XOS | SE, FE | SE |  | FE | SE, FE | XOS | SE, FE | SE, FE | SE, FE |
| Integrated Application Hosting |  |  |  |  |  | FE * |  | XOS (Core) * |  |  | SE, FE * |

- **ExtremeXOS notes**: OSPF under Advanced Edge is OSPFv2-Edge and OSPFv3-Edge, "limited to
  max of 4 active interfaces"; the Core licence lifts the limit [54]. The X440-G2 has
  local-only user-created VRs, not VRFs [54]. MACsec on the X440-G2 needs the LRM/MACsec
  Adapter with the X440-G2 MACsec Feature Pack [35]; the X465 has MACsec on its access and
  uplink ports [36]. Integrated Application Hosting is on X465-24MU and X465-24XE [54].
- **Licences**:
  - Switch Engine on Universal switches: a Base licence, a Premier licence and a MACsec
    licence. Premier adds BGP, EVPN, IS-IS, MSDP and Anycast RP, "OSPFv2 'Full' (not limited
    to 4 active interfaces)", full PIM, PTP and application hosting. Every Premier feature
    except application hosting and PTP is listed for "All platforms except 4120 and 4220",
    so the 4000 series cannot be licensed up to them. MPLS is part of Premier on the 5520,
    7520 and 7720 [52].
  - Fabric Engine: the 5000 series, 7x20 series and 7830 have perpetual Base, Premier and
    MACsec licences; the 4220 supports subscription licences only [24]. Premier adds Fabric
    Connect Layer 3 VSNs, the DvR controller role, more than two BGP peers (more than 16 on
    the 7000 series), more than four active OSPF interfaces, PTP, application hosting with
    the Fabric IPsec Gateway, and on the 7520 and 7720 the VXLAN Gateway [53].
  - ExtremeXOS: the X435 ships with Value Edge [34], the X440-G2 with Edge [35], the X465
    with Advanced Edge, with a Core upgrade orderable [36]. The X440-G2 Advanced Edge licence
    and 10G uplink upgrade licences went off sale on Oct. 31, 2026 [10].
- **Partial support (\*)**: under Fabric Engine, the 4220 runs "only a single active VRF
  with IP configuration"; on the 5320 more than one VRF and the DvR leaf are limited to
  5320-48P-8XE, 5320-48T-8XE and 5320-24T-24S-4XE-XT; MACsec is not on 5320-24T-4X-XT,
  5320-16P-2MXT-2X or 5520-24X, and is limited to some ports on the 5520 and 5720 [49].
  Application hosting, the Fabric IPsec Gateway and Fabric Extend over IPsec are on 5720-24MXW
  and 5720-48MXW and on VSP4900-12MXU-12XE and -24XE only [30], [49]. Under Switch Engine,
  VRFs, PTP and AVB on the 5320 are limited to some models [48].

## Industrial ladder

The ISW series is Extreme's only industrial line on sale. It runs its own software, not
Switch Engine or Fabric Engine; the documentation index keeps separate ISW hardware and
software collections [46]. The data sheet gives one series with four model groups [38].

| Model group | Part numbers | Form | Downlinks | Uplinks | OS |
|---|---|---|---|---|---|
| ISW Fast Ethernet | 16801, 16802 | DIN rail or wall, fanless | 4 or 8 × 10/100BASE-T PoE+ (30 W); 16801 adds 2 × 10/100BASE-T | 2 or 4 × 100/1000 SFP | ISW software [38] |
| ISW Gigabit | 16803, 16804 | DIN rail or wall, fanless | 4 or 8 × 1G PoE+ (30 W); 16803 adds 2 × 1G | 2 or 4 × 100/1000 SFP | ISW software [38] |
| ISW-12 802.3bt | ISW-4W-4WS-4X | DIN rail or wall, fanless | 8 × 1G 802.3bt (90 W), 4 of them combo with SFP | 4 × 1/10G SFP+ | ISW software [38] |
| ISW-28 802.3bt | ISW-24W-4X | 1RU rack, fanless | 24 × 1G 802.3bt (90 W) | 4 × 1/10G SFP+ | ISW software [38] |

- **Environment**: every model runs at -40 °C to +75 °C. The external DIN-rail power
  supplies are rated -25 °C or -30 °C to +70 °C and derate above 50 °C to 60 °C; at 70 °C
  the 240 W supply gives 180 W, the 480 W supply 384 W and the 960 W supply 576 W.
  Certifications include IEC 60068-2-6, -27 and -32 (vibration, shock, freefall), NEMA
  TS 2-2016 for transportation, and EN 50121-1 and EN 50121-4 for railway. No substation
  standard (IEC 61850-3, IEEE 1613) is listed [38].
- **Power and PoE**: all models take dual DC input from an external supply or site DC; the
  second input "offers power supply redundancy only and cannot be used for additive PoE
  power". The PoE budget per model with its best supply, "assuming 20% derating", is given
  as budget(n), n = ports at full class power (30 W or 90 W) [38]:
  - 16801 and 16803: 120W(4).
  - 16802 and 16804: 240W(8), with the 480 W supply.
  - ISW-4W-4WS-4X: 360W(4) of 8 ports, with the 960 W supply.
  - ISW-24W-4X: 720W(8) of 24 ports, with the 960 W supply; the sheet also caps PoE at
    "240W per group of 8 ports".
- **Features**: Layer 2 with STP, RSTP and MSTP, LACP, G.8032 ERPS and Extreme's fast
  failover rings (single, dual, dual homing, chain), 802.1X and MAC authentication, ACLs,
  IGMP snooping, QinQ, and Fabric Attach to a Fabric Connect network. Management is by
  CLI, web, SNMP and ExtremeCloud IQ Site Engine monitoring. No stacking is stated [38].
- **Fabric Engine side**: the Fabric Engine and VOSS 9.4 feature matrix has a "Fabric Attach
  Ring with ISW-Series Managed Industrial Ethernet Switch" table. Fabric Engine supports it
  on the 4220, 5320, 5420, 5520, 5720, 7520 and 7720, and VOSS 9.0 on the VSP 4900; it is
  "Not Supported" on the 7830 [49].
- **4630R**: the announced rugged series with Fabric Engine and Switch Engine has no
  Extreme data sheet yet; see [Series on sale](#series-on-sale) [21].

## References

[1] "End of Sale and End of Service Life," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/support/end-of-sale-and-end-of-support-products (accessed 2026-12-03). Verification: the table of notices (date, product line, product, notice link); each notice PDF has an "Affected Products and Key Milestones" table with EOS, EOSM and EOSL dates and a replacement column. 347 notices on the access date.


[2] "Products: Switches," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/products/switches (accessed 2026-12-03). Verification: the listing is rendered by JavaScript; https://www.extremenetworks.com/sitemap.xml lists every product page under /products/switches/<family>/<series> (families universal-switches, extremexos-switches, vsp-and-voss-switches, industrial-switches, slx-switches, trusted-delivery-switches) and /products/routers/ (SLX 9540, SLX 9640, 8820). Each page has a "View Data Sheet" link.


[3] "End of Sale Announcement X870," Extreme Networks, Aug. 15, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/c19ab6f53b0d4dff8fb4b386fedb89d6?v=38f7cac3 (accessed 2026-12-03). Verification: "Affected Products and Key Milestones" (17800 X870-32c-Base, 17810 X870-96x-8c-Base, EOS 4/15/2024, replacement 7720).


[4] "End-of-Sale Notification for Extreme V400-series," Extreme Networks, Jan. 20, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/702ae07a73e344a89ac18a278f9b229e?v=55904453 (accessed 2026-12-03). Verification: SKU table (18101 to 18104, EOS 7/15/2024, 4220 replacement per model).


[5] "End-of-Sale Notification for X670-G2 family," Extreme Networks, Apr. 7, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/ea309f5c1d3d4f7a83b859360af3cb4a?v=07727d3f (accessed 2026-12-03). Verification: SKU table (switch models EOS 7/31/2024, replacement 7520).


[6] "End-of-Sale Notification for 200 Series Switches; Immediate End of Software Maintenance," Extreme Networks, Nov. 27, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/72a9deeeba6c497fab2e49759b37a865?v=55a7a979 (accessed 2026-12-03). Verification: SKU table (210 and 220 models, EOS 7/31/2024, replacement column 4220 or X435 models).


[7] "End of Sale Announcement for VSP8404C chassis," Extreme Networks, Oct. 20, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/8e1aecba03514ee094a0a72ceb64f9db?v=4da21d14 (accessed 2026-12-03). Verification: chassis SKUs EC8400002-E6, EC8400A02-E6, EC8400A02-E6GS, EOS 10/20/2023, replacement "7520, 7720".


[8] "End of Sale Announcement for VSP8400C Modules and Accessories," Extreme Networks, May 30, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/41be0904b6c44cb1b017a4ee1d4cc0fb?v=5e829544 (accessed 2026-12-03). Verification: ESM SKU table (8424XS, 8424XT, 8408QQ, 8418XSQ, 8418XTQ, 8424GS, EOS 1/15/2025).


[9] "End of Sale Notification for SLX 9740 Platform and Bundles," Extreme Networks, Sep. 9, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/13c6891ec0a44e00bddb73e216e54a21?v=b8d4305f (accessed 2026-12-03). Verification: SKU table (SLX9740-40C and -80C models, EOS 4/15/2025, replacement 8820-40C and 8820-80C models).


[10] "Update to End-of-Software-Maintenance dates for Extreme Summit X440-G2, X450-G2 and X460-G2 Switches," Extreme Networks, Nov. 19, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/c31716e7305a4654af82f48333997b73?v=95f96606 (accessed 2026-12-03). Verification: three SKU tables with "EOS date" (switch models 5/31/2025; 16533 and 16535A 12/31/2025, since extended by [20]).


[11] "End of Sale Notification for Summit X620x Fiber Platform," Extreme Networks, Oct. 25, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/897af4a163b44a11b552d1b576b39045?v=b25aaeba (accessed 2026-12-03). Verification: SKU table (17401 X620-16x-Base and TAA variants, 17404 X620-10x-Base, EOS 5/31/2025, replacement column).


[12] "End-of-Sale Notification for Extreme Networks SLX-9240," Extreme Networks, Feb. 18, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/2cc2a8307dd34c9283b2ec30718b23f0?v=cd97d13e (accessed 2026-12-03). Verification: SKU table (BR-SLX-9240-32C, EOS 6/1/2025, "No replacement").


[13] "End-of-Sale Notification for Extreme Summit X590 and X690 series," Extreme Networks, Dec. 17, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/13f8ce01cd70484bbd5abb8791c750d2?v=4385cd12 (accessed 2026-12-03). Verification: X590 and X690 tables (EOS 6/15/2025, "Suggested replacement" column).


[14] "End of Sale Announcement for Summit X695," Extreme Networks, July 18, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/ef2435dcc8cc4f6f96622b253fcd02af?v=af1f319b (accessed 2026-12-03). Verification: SKU table (X695-48Y-8C, EOS 1/15/2026, replacement "7520-48Y-8C or 7520-48YE-8CE").


[15] "End-of-Sale Notification for Extreme V300-series," Extreme Networks, Dec. 8, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/458450a0f82c497f997b21a968f0ba79?v=97f4f0a0 (accessed 2026-12-03). Verification: SKU table (V300 and V300HT models, EOS 5/30/2026; replacement X435-8P-2T-W and X435-8T-4S where given).


[16] "End-of-Sale Notification for VSP 7400 switches and accessories," Extreme Networks, Mar. 27, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/66661d7c21aa4ef7baae0f30ab370c57?v=b9b4a7e7 (accessed 2026-12-03). Verification: SKU table (VSP7400-32C and VSP7400-48Y-8C models, EOS 10/15/2026, "Suggested replacement").


[17] "End of Sale Announcement for Extreme Networks X465i Switch and Bundles," Extreme Networks, May 30, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/dde942a7e6354567adcc1f1db9c422a1?v=7c5df842 (accessed 2026-12-03). Verification: Summary ("effective immediately", "The remainder of the X465 family is not impacted"); SKU table (EOS 6/1/2025).


[18] "End-of-Sale Notification for Extreme X465-24MU-24W, X465-24MU-24W-B1, X465-24W-B2 switches and 10941 power supply," Extreme Networks, Mar. 27, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/1402e0562c8f442dababc86c07a0b170?v=40eeca3e (accessed 2026-12-03). Verification: Summary ("Other Extreme X465 switches are not affected"); SKU table (EOS 9/15/2026, "Replacement product").


[19] "End-of-Sale Notification for the 8520 and 8720 Series," Extreme Networks, Oct. 29, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/a26d6687a4594c54aba73ce4a4e4f184?v=659cddf3 (accessed 2026-12-03). Verification: Summary (DC power variants 12/15/2026, AC variants and spare chassis 07/31/2027); Hardware table, "Suggested Replacement" column (8522 and 8722 part numbers).


[20] "Update to End-of-Sale Notification for 16535A (X440-G2-48p-10GE4) and AL3600A16-E6 (ERS3650GTS-PWR+) Switches," Extreme Networks, July 14, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/51208ee43f25450ca1f69062914a273e?v=3e72b396 (accessed 2026-12-03). Verification: Summary (extension to Jan. 31, 2027); SKU table (EOS 1/31/2027, replacement "5320-48P-8XE or 4220-48P-4X").


[21] D. Knop, "Extreme Networks: Wi-Fi 7, Ruggedized Switches, and Fabric Updates," heise online, May 2026. [Online]. Available: https://www.heise.de/en/news/Extreme-Networks-Wi-Fi-7-Ruggedized-Switches-and-Fabric-Updates-11294746.html (accessed 2026-12-03). Verification: section "New Campus, Data Center, and Industrial Switches" (4630R models). Third-party report; check extremenetworks.com for a 4630R product page before relying on it.


[22] "5520 Series Installation Guide: Setup and Configuration," Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/5520%20Series%20Installation%20Guide/downloads/5520_Series_Installation_Guide.pdf (accessed 2026-12-03). Verification: full-text search for "ASIC" and chip vendor names returns no forwarding ASIC; the HTML edition is under https://documentation.extremenetworks.com/5520%20Series%20Installation%20Guide/.


[23] "7830 Series Installation Guide: Setup and Configuration," 9039384-00 Rev AC, Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/7830%20Series%20Installation%20Guide/downloads/7830_Series_Installation_Guide.pdf (accessed 2026-12-03). Verification: full-text search for "ASIC" and chip vendor names returns no forwarding ASIC.


[24] "Fabric Engine 9.4 Release Notes: New Features, Improvements, and Known Issues," 9039510-00 Rev AC, Extreme Networks, June 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20Release%20Notes/downloads/Fabric_Engine_9_4_Release_Notes.pdf (accessed 2026-12-03). Verification: Abstract and "Supported Platforms" ("The following platforms support Fabric Engine 9.4"); "Hardware and Software Compatibility" for models.


[25] "4000 Series Data Sheet," Extreme Networks, PDF dated June 30, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/4000-Series-Data-Sheet%27?v=bb9ebc88 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/4000-series. Verification: "Universal Hardware" ("Select 4220 Series models come with a dual-persona capability"); "Network Fabric" (4120 sentence); "4220 Systems" per-model notes ("Switch Engine and Fabric Engine supported", "Switch Engine supported only").


[26] "5120 Data Sheet," Extreme Networks, PDF dated Sep. 4, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5120-Series-Data-Sheet?v=7c36fdbb (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/5120. Verification: Highlights ("Powered uniquely by Switch Engine Operating System"); model list.


[27] "5320 Data Sheet," Extreme Networks, PDF dated Sep. 25, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5320-Series-Data-Sheet?v=f1232b29 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/5320. Verification: "Universal Hardware" ("dual-persona capability ... Switch Engine (EXOS) or Fabric Engine (VOSS)").


[28] "5420 Series Data Sheet," Extreme Networks, PDF dated July 2, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5420-Series-Data-Sheet?v=37dfa8d8 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/5420. Verification: "Universal Hardware"; stacking section ("Stacking is not supported when running Fabric Engine"); model list (5420F and 5420M models).


[29] "5520 Series Data Sheet," Extreme Networks, PDF dated Apr. 13, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5520-Series-Data-Sheet?v=b01cf46b (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/5520. Verification: Highlights ("Choice of operating system (OS) with dual-persona Universal Hardware").


[30] "5720 Series Data Sheet," Extreme Networks, PDF dated Apr. 21, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5720-Series-Data-Sheet?v=25a4737c (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/5720. Verification: "Universal Hardware"; stacking section ("Stacking is not supported when running Fabric Engine").


[31] "7520 Series Data Sheet," Extreme Networks, PDF dated Apr. 14, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/7520-Series-Data-Sheet?v=e203d9c0 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/7520. Verification: "Universal Hardware" (dual-persona); "Switch Specifications" (7520-48Y-8C, 7520-48XT-6C, 7520-48YE-8CE).


[32] "7720 Series Data Sheet," Extreme Networks, PDF dated Apr. 14, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/7720-Series-Data-Sheet?v=151cc70c (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/7720. Verification: "Universal Hardware" (dual-persona); "Switch Specifications – 7720".


[33] "7830 Series Data Sheet," Extreme Networks, PDF dated Mar. 31, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/7830-series-data-sheet?v=7ba08e6a (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/universal-switches/7830. Verification: overview ("fixed-modular design", "Powered by Extreme Fabric Engine operating system"); Key Hardware Features and External Interfaces (7830-32CE-8DE, VIM list).


[34] "X435 Data Sheet," Extreme Networks, PDF dated Apr. 28, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/X435-Data-Sheet?v=83ff8e12 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/extremexos-switches/x435. Verification: overview ("Powered by one of Extreme's flagship operating systems, ExtremeXOS"); model list.


[35] "X440-G2 Data Sheet," Extreme Networks, PDF dated July 28, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5234d7ebd39e4317ac1f2b8a40e314e8?v=6b12ed92 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/extremexos-switches/x440-g2. Verification: overview (ExtremeXOS); model list (X440-G2-48p-10GE4); ordering information, "X440-G2 MACsec Feature Pack" (16778, "Enables MACsec when used with LRM/MACsec Adapter") and "LRM/MACsec Adapter" (10965).


[36] "X465 Data Sheet," Extreme Networks, PDF dated July 9, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/8852229434f94501b387bfe314f721ac?v=dc646cad (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/extremexos-switches/x465. Verification: overview ("Powered by one of Extreme's flagship operating systems, ExtremeXOS"); "MACsec Link Encryption" ("IEEE 802.1AE MACsec is supported on X465 Series access and uplink ports"); ordering information.


[37] "VSP 4900 Data Sheet," Extreme Networks, PDF dated Apr. 27, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/VSP-4900-Series-Data-Sheet?v=edf8da94 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/vsp-and-voss-switches/vsp-4900. Verification: ordering information ("VOSS operating system"); "Ethernet Fabric Services".


[38] "Industrial Ethernet Switches Data Sheet (ISW Series)," Extreme Networks, PDF dated Nov. 22, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/50f8506b287e4bbb831a12fecffe50b1?v=bc464162 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/industrial-switches/isw-series. Verification: Highlights ("ruggedized Layer 2 switches", "Integrated Fabric Attach capability", "CLI and web-based configuration support"); External Interfaces (part numbers 16801 to 16804, ISW-4W-4WS-4X, ISW-24W-4X); Switch Technical Specifications and Power Supply Technical Specifications (temperatures, mounting, derating, dual DC input note); PoE Budget table and its footnotes; Software Features; certification lists (vibration, shock and freefall, transportation, railway).


[39] "SLX 9540 Data Sheet," Extreme Networks, PDF dated Aug. 15, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/425445872fff40998ff1a10ee93393f1?v=2016f150 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/routers/switches-and-routers/slx-9540. Verification: "SLX 9540 Architecture" ("x86 CPU and merchant silicon packet processor technology"; "powered by Extreme SLX-OS").


[40] "SLX 9640 Data Sheet," Extreme Networks, PDF dated Sep. 8, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/1bb729239926446cb792c344465a4e42?v=d8876f5b (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/routers/switches-and-routers/slx-9640. Verification: overview ("The SLX 9640 runs SLX-OS").


[41] "8520 Data Sheet," Extreme Networks, PDF dated Oct. 30, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/6e83c6f3a66f4be69b1bfbcaecc9c1ee?v=b66a8662 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/trusted-delivery-switches/8520. Verification: "The 8520 runs Extreme SLX-OS"; models 8520-48Y-8C and 8520-48XT-6C.


[42] "Extreme OS ONE Switching and Routing v22.2.3.0 Release Notes," 9041130-00 Rev AA, Extreme Networks, Aug. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_OS_ONE_Switching_and_Routing_22_2_3_0_Release_Notes.pdf (accessed 2026-12-03). Verification: "Introduction to Extreme OS ONE" ("powers Extreme 8000 series devices"); "Hardware Support" (8520, 8720, 8730, 8820); "SLX-OS to OS ONE Migration" and "OS ONE to SLX-OS Migration".


[43] "8720 Data Sheet," Extreme Networks, PDF dated Oct. 30, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/d7a91bec2c1d41ae8bcc79b041a0486d?v=ccfa3029 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/trusted-delivery-switches/8720. Verification: "Modular, Virtualized Operating System" ("The 8720 runs Extreme SLX-OS"); model 8720-32C.


[44] "8730 Data Sheet," Extreme Networks, PDF dated Aug. 15, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/f5accbdeb18342dd8c714999c2fa613e?v=f04b9104 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/switches/trusted-delivery-switches/8730. Verification: overview ("Extreme 8730 runs Extreme ONE OS", 12.8 TB switching capacity); model 8730-32D; "Layer 3 Routing" ("OSPF v2/v3*"), "Advanced Timing Specifications*" (IEEE 1588v2 PTP), "Management and Monitoring" ("sFlow version 5"), footnote "*Check for feature availability on OS version".


[45] "8820 Data Sheet," Extreme Networks, PDF dated July 17, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/495050545e604f26b8671f7d2a168127?v=c3ab3d91 (accessed 2026-12-03); linked from https://www.extremenetworks.com/products/routers/trusted-delivery-switches-and-routers/8820. Verification: overview ("powered by Extreme SLX-OS"); models 8820-40C and 8820-80C.


[46] "Product Documentation," Extreme Networks support documentation. [Online]. Available: https://supportdocs.extremenetworks.com/support/documentation/ (accessed 2026-12-03). Verification: "Routing & Switching" list: separate entries "ExtremeXOS" and "Switch Engine" (both linked at 34.1.1) and "SLX-OS Series (software)" (newest version 20.8.2a in the version selector of its page).


[47] "ExtremeXOS v33.4.1 Release Notes: New Features, Improvements, and Known Issues," 9039282-00 Rev AA, Extreme Networks, July 2025. [Online]. Available: https://documentation.extremenetworks.com/ExtremeXOS%20v33.4.1%20Release%20Notes/downloads/ExtremeXOS_33_4_1_Release_Notes.pdf (accessed 2026-12-03). Verification: "Image File Names" (X465, X440-G2, X435 image prefixes); licensing section ("Non-universal switches include the following license levels", X435, X440-G2 and others).


[48] "Switch Engine v34.1.x Support Feature Matrix," Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.x%20Support%20Feature%20Matrix/Switch_Operating_Systems/Switch_Engine/Support_Feature_Matrix/commonfeaturetableconrefsource_dtof_switchengineexos.shtml (accessed 2026-12-03). Verification: HTML edition, one topic per alphabetical range (`commonfeaturetableconrefsource_<range>_switchengineexos.shtml`, ranges atoc, dtof, mtoo, stou, vtox); tables "Extended Edge Switching (VPEX)", "Fabric Attach (FA)", "Multi-Switch Link Aggregation Groups (MLAG)", "Stacking" and "Virtual eXtensible Local Area Network (VXLAN)", one row per series with the release introduced or "Not supported"; the feature gate matrices compare every table of the nine topics (atoc, dtof, gtoi, jtol, mtoo, ptor, stou, vtox, yz), accessed 2026-12-04.


[49] "Fabric Engine and VOSS Version 9.4 Feature Matrix: Configuration and Compatibility," 9039512-00 Rev AA, Extreme Networks, Apr. 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20and%20VOSS%20v9.4%20Feature%20Matrix/Switch_Operating_Systems/VOSS_and_Fabric_Engine/fabricengine_voss_feature_support_matrix/topics/vspcommonfeaturetableconrefsource_dtof_fabricenginevoss.shtml (accessed 2026-12-03). PDF: https://documentation.extremenetworks.com/Fabric%20Engine%20and%20VOSS%20v9.4%20Feature%20Matrix/downloads/Fabric_Engine_VOSS_9_4_Feature_Matrix.pdf. Verification: tables "Fabric Mode product support", "Fabric Attach product support", "Fabric Extend product support", the two "Distributed Virtual Routing product support" tables (controller, leaf), "Multi-area SPB product support" and "Virtual Inter-Switch Trunk product support"; table numbers differ between the HTML and PDF editions. In the PDF the 4220 rows of the Fabric Attach and Fabric Mode tables sit on the page before their feature label; the HTML edition shows the label. The feature gate matrices compare every table of the nine HTML topics (atoc, dtof, gtoi, jtol, mtoo, ptor, stou, vtox, yz), accessed 2026-12-04; in the HTML edition the MACsec and PoE rows list the 5520 and the 4220, 5320, 5420 and 5720 PoE models.


[50] "Extreme OS ONE Switching and Routing v22.2.3.0 Feature Matrix: Supported Features by Release," 9041131-00 Rev AA, Extreme Networks, Aug. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_OS_ONE_Switching_and_Routing_22_2_3_0_Feature_Matrix.pdf (accessed 2026-12-03). Verification: rows "Multi-Chassis LAG", "BGP-EVPN" and "Static VxLAN" for 8730-32D, 8720-32C, 8520-48Y / 48XT and 8820-40C / 80C; no SPB or Fabric Connect row.


[51] "Extreme SLX-OS Scale and Standards Matrix, 20.6.3," Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/slxos/sw/20xx/20.6.3/matrix/downloads/slx-20.6.3-standardsmatrix.pdf (accessed 2026-12-04). Verification: "RFC Compliance" tables with the columns "SLX 9150/SLX 9250, Extreme 8520/Extreme 8720", "SLX 9540", "SLX 9640" and "SLX 9740/Extreme 8820" (X or N/A per RFC); rows RFC 7432, RFC 4364, RFC 4762, RFC 2784, RFC 5575, RFC 8210, PIM IPv4 MCT, IEEE 802.1Q-2018 ETS and PFC.


[52] "Switch Engine v34.1.1 Licensing Guide: Comprehensive Licensing Features and Installation," 9041282-00 Rev AA, Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20Licensing%20Guide/downloads/Switch_Engine_34_1_1_Licensing_Guide.pdf (accessed 2026-12-03). Verification: "License Levels and Feature Tiers" (Base, Premier, MACsec); Table 13 "Premier License Features" (Supported platforms column, "All platforms except 4120 and 4220"); Table 15 "Optional Feature Licenses" (MPLS on 5520, 7520 and 7720 as part of Premier).


[53] "Premier License," Fabric Engine v9.4 User Guide, 9039513-00 Rev AC, Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/fe_9.4_ug_revacdev/content/documents/Switch_Operating_Systems/VOSS_and_Fabric_Engine/fabric_engine_user_guide/perpetual_premier_license.shtml (accessed 2026-12-03). Verification: Table 1 "Premier License features and part numbers" (5000-PRMR-LIC-P and 7000-PRMR-LIC-P rows); the sibling topic perpetual_base_license.shtml for the Base licence.


[54] "ExtremeXOS Feature License Requirements," version 32.3, Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/FLR_32.3/GUID-13BDA27B-BF42-4744-9962-FB717B0827D5.shtml (accessed 2026-12-04). Verification: Table 1 "Standard and Upgrade Licenses for ExtremeSwitching non-Universal Hardware Switches" (X435 Value Edge; X440-G2 Edge standard, Advanced Edge upgrade; X465 Advanced Edge standard, Core upgrade); the linked topics "Value Edge" (GUID-B7E4A2B0), "Edge" (GUID-37DD1E41), "Advanced Edge License Features" (GUID-73618D4E: OSPFv2-Edge, VRRP, PIM-SM-Edge, VXLAN on X465) and "Core License Features" (GUID-6068B06D: EVPN on X465, BGP4 and MBGP, IS-IS, Integrated Application Hosting). 32.3 is the newest edition found in the documentation index.

[55] "Fabric Attach Operation Modes," Switch Engine v34.1.1 User Guide, 9041284-00 Rev AB, Extreme Networks. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/content/documents/Switch_Operating_Systems/Switch_Engine/User_Guide/fabric_attach_operation_modes.shtml (accessed 2026-12-03). Verification: the linked topics "Fabric Attach Server Mode" (server mode "whenever BGP Auto-peering is configured or an LTEP (Local Tunnel End Point) is created"), "Fabric Attach Proxy Mode" and "Fabric Attach Client Mode".


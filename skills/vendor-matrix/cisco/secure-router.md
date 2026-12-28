# Cisco WAN routers (IOS XE)

**Scope: routers with IOS XE as WAN edge of the Catalyst SD-WAN, checked Dec. 26, 2026, release
26.2.1 for the routers and the control components.** The file covers the models, their ports,
performance, limits and roles. Left out: the 8000 series with MX OS (names ending in *-G2-MX*), in
[meraki-mx.md](meraki-mx.md); IOS XE routers run from the Meraki dashboard; vEdge routers and the
uCPE, which are no choice for a new network; voice. The network they form is in
[catalyst-sd-wan-solution.md](catalyst-sd-wan-solution.md), its control components in
[catalyst-sd-wan-manager.md](catalyst-sd-wan-manager.md), and other products are in the
[Cisco hub](cisco.md).

**Read this first:**

- **Start new designs on the 8000 Series Secure Routers.** Most older Catalyst 8000 and ISR 1000
  models have an end-of-sale date in 2026 or 2027 ([Series on sale](#series-on-sale)).
- **Count tunnels, not only Gbps.** Some 8000 models take fewer tunnels than the model they replace
  ([Data plane](#data-plane)).
- **There is no Wi-Fi in the 8000 series.** A small branch that used an ISR 1000 with Wi-Fi needs an
  access point beside the new router ([Wi-Fi and PoE](#wi-fi-and-poe)).

## Series on sale

| Class | Series | Models |
|---|---|---|
| Desktop, small branch | 8100 | C8130, C8130H, C8130-VAI, C8130-VAP, C8131, C8140, C8151, C8151H-C, C8151-CVAI, C8151-CVAP, C8161 [1] |
| Desktop, medium branch | 8200 | C8211, C8221, C8221L, C8225, C8231, C8235 [2] |
| 1 RU, medium branch | 8200 | C8231-E, C8235-E [2] |
| 1 RU, large branch | 8300 | C8355, C8375-E [3] |
| 1 RU, campus and aggregation | 8400 | C8455, C8475 [4] |
| 1 RU, data center | 8500 | C8550, C8570 [5] |
| 3 RU, data center | 8600 | C8650 [6] |
| Blade | 8200 | C8255-G2-UCSXE, a router node for the UCS XE9305 chassis [2] |
| Virtual | — | Catalyst 8000V [7] |
| Industrial | — | IR1000, IR1101, IR1800, IR8100, IR8300: see [Industrial routers](#industrial-routers) |

All 8000 names end in *-G2*, left out in this file.

**End of sale announced or passed.** Do not start a design on these:

| Models | Last order | Support ends | Replacement |
|---|---|---|---|
| C8500-12X, C8500-12X4QC | Jan. 31, 2027 | Jan. 31, 2032 | C8550, C8570 [8] |
| C8500L-8S4X | Jan. 31, 2027 | Jan. 31, 2032 | C8475 [9] |
| C8300-1N1S-4T2X, C8300-1N1S-6T | Jan. 31, 2027 | Jan. 31, 2032 | C8375-E [9] |
| C1112, C1113, C1131 | Jan. 31, 2027 | Jan. 31, 2032 | None [10] |
| C1116, C1117 | Jan. 31, 2027 | Jan. 31, 2032 | C1126, C1127 [10] |
| C1161, C1161X | Jan. 31, 2027 | Jan. 31, 2032 | C8161 for the TAA part numbers (ending in *++*), none for the others [10] |
| C8500-20X6C | July 31, 2027 | July 31, 2032 | C8650 [11] |
| C8300-2N2S | July 31, 2027 | July 31, 2032 | None [12] |
| C8200-1N-4T, C8200L-1N-4T | July 31, 2027 | July 31, 2032 | C8235-E, C8231-E [12] |
| ISR1100-4G, ISR1100X-4G and the LTE models | July 28, 2026 | July 31, 2031 | C1121X [13] |
| ISR1100-6G, ISR1100X-6G | July 28, 2026 | July 31, 2031 | C8200-1N-4T, itself in this table [13] |
| C1111, C1111X, Ethernet only | July 28, 2026 | July 31, 2031 | C1121, C1121X [14] |
| Some C1101 and C1109 | July 28, 2026 | July 31, 2031 | C1121, or the 8100 series [15] |
| ASR1006-X | July 31, 2026 | July 31, 2031 | — [16] |
| ASR1001-HX | July 31, 2025 | July 31, 2030 | — [17] |
| ASR1002-HX | Mar. 31, 2025 | Mar. 31, 2030 | — [18] |
| ISR4461 | Jan. 20, 2025 | Jan. 31, 2030 | — [19] |

**The software ends before the hardware support** on the older routers. The last SD-WAN releases are
17.9.x for the ASR1001-X and ASR1002-X, and 17.12.x for the ASR1006-X. The ISR 4000 runs 17.12.x (the
ISR4461 up to 17.15.x) and also 17.18.6 and later in the 17.18.x train [20]. None of them runs
26.x, so a mixed network keeps two release trains.

**ISR 1000: the last release depends on the model.**

| Models | Last IOS XE | Security fixes end |
|---|---|---|
| ISR1100, ISR1100X, C1111, some C1101 and C1109 | 17.18 | July 27, 2029 [13], [14], [15] |
| C1112, C1113, C1116, C1117, C1131, C1161 | 26.2 | Jan. 31, 2030 [10] |

**The C1121, C1126 and C1127 without Wi-Fi have no end-of-sale notice** that could be found on Dec. 28,
2026. Cisco still names them as replacements in the table above. Use them for a like-for-like swap, not
for a new design: they carry 200 to 250 Mbps of SD-WAN ([Older routers](#older-routers)), against 900
Mbps on the 8100.

**The Catalyst 8200, 8300 and 8500 go on until release 28.2.x** [8], [9], [11], [12]. A
network that has them can stay on one release with the 8000 series for now.

## Generations

| Generation | Processor | Models |
|---|---|---|
| 8000 Series Secure Routers, up to the 8400 | Secure networking processor, with encryption and inspection in hardware | 8100 to 8400 [1], [2], [21] |
| 8000 Series Secure Routers, data center | QuantumFlow, third generation; no threat protection | 8500, 8600 [21] |
| Catalyst 8000 Edge | x86, or QuantumFlow in the C8500 | C8200, C8300, C8500, C8500L |
| Older | — | ISR 1000, ISR 4000, ASR 1000 |

**Feature parity**, by Cisco: the 8100 with the ISR 1000, the 8200 and 8300 with the Catalyst 8200 and
8300, the 8400 with the C8500L, the 8500 with the C8500, the 8600 with the C8500-20X6C [21]. New functions,
such as post-quantum keys by ML-KEM, come to the 8000 series only ([Feature gates](#feature-gates)).

## Reading a model name

**C8235-E-G2:** *C82* the series; *35* the model; then the variant; *G2* second generation. The
variants seen here:

| Letters | Meaning |
|---|---|
| E | A chassis with a slot for interface cards |
| L | Copper 10GE in place of SFP+ |
| H | One 10GE copper port on a small router |
| C | Built-in 5G |
| VAI, VAP | DSL over ISDN (Annex B/J) or over an analog line (Annex A), and an XGS-PON port |
| MX | Runs MX OS and belongs to the Meraki solution |

A higher last digit is not always faster: the C8221 and C8231 have the same throughput, and differ in
ports, PoE and cellular.

## Software modes

**One image, universalk9, for all modes** [22].

| Mode | Managed by | For |
|---|---|---|
| Controller mode | SD-WAN Manager | **The SD-WAN.** This file means this mode unless it says otherwise |
| Autonomous mode, the default | Command line, NETCONF, web page, Catalyst Center | Classic routing: DMVPN, FlexVPN, MPLS |
| SD-Routing: autonomous mode with SD-WAN Manager | SD-WAN Manager | A router outside the overlay, but in the same manager [7] |

- **Changing the mode loses the configuration**, in both directions. The change to controller mode
  also erases the certificates, like `write erase`. It needs free flash memory to unpack the image,
  and a restart [22].
- **Plug and Play sets the mode by itself**: a new router asks Cisco's service, finds the SD-WAN
  profile of its account and changes to controller mode [22].
- **In controller mode there is no web page on the router, no ZTP by DHCP options, and no second IOS
  process as a standby** [22]. Redundancy comes from a second router.
- **8000 routers accept configuration groups only**, not device templates [23]. A network that still
  runs on templates has to move, or run both ways side by side.

**First release for SD-WAN:**

| Release | Models |
|---|---|
| 17.15.3 | C8375-E, C8455, C8475 [20] |
| 17.15.4 | C8550, C8570 [20] |
| 17.18.1 | C8151, C8161, C8231, C8231-E, C8235, C8235-E, C8355 [20] |
| 26.1.1 | C8131, C8151-CVAI, C8151-CVAP [20] |
| 26.1.2 | C8221, C8221L, C8225, C8650 [20]; C8151H-C [1], where the compatibility list says 26.1.3 |
| **26.2.1** | **C8130, C8130H, C8130-VAI, C8130-VAP, C8140** [1]; C8211, C8255 [20] |

The routers in the last row were for classic routing only before 26.2.1 [1]. The compatibility list
gives earlier releases for five of them [20]; plan with 26.2.1.

## Hardware

Ports without management and console. *Flex* = can be LAN or WAN. A port that is RJ45 or SFP is counted
once, as *combo*. Watts are typical, not maximum: the data sheets give no maximum.

**Desktop**

| Model | WAN | Flex | LAN | Slots | Power supply | Typical W |
|---|---|---|---|---|---|---|
| C8130, C8131 | 1 × GE, 1 × GE combo | 2 × GE | 2 × GE | — | One adapter | 16 [1] |
| C8130H | 1 × GE combo, 1 × 10GE copper | 2 × GE | 2 × GE | — | One adapter | 22 [1] |
| C8130-VAI, C8130-VAP | 1 × GE combo, DSL, 1 × XGS-PON or 10GE copper | 2 × GE | 2 × GE | — | One adapter | 23 [1] |
| C8140 | 2 × GE combo | 2 × GE | 6 × GE | — | One adapter | 20 [1] |
| C8151 | 2 × GE combo | 2 × GE | 6 × GE | 1 PIM | One adapter | 23 [1] |
| C8151H-C | 1 × GE combo, 1 × 10GE copper, 5G | 2 × GE | 6 × GE | — | One adapter | 25 [1] |
| C8151-CVAI, C8151-CVAP | 1 × GE combo, DSL, 1 × XGS-PON or 10GE copper, 5G | 2 × GE | 6 × GE | — | One adapter | 27 [1] |
| C8161 | 2 × GE combo | 2 × GE | 6 × GE | 1 PIM | One adapter | 25 [1] |
| C8211 | 2 × GE combo | 2 × GE | 2 × GE | — | One adapter, second optional | 15 [2] |
| C8221, C8225 | 2 × 10GE SFP+, 2 × GE | 2 × GE | 4 × GE | — | One adapter, second optional | 21 [2] |
| C8221L | 2 × 10GE copper, 2 × GE | 2 × GE | 4 × GE | — | One adapter, second optional | 21 [2] |
| C8231 | 2 × 10GE SFP+, 2 × 2.5GE | 2 × 2.5GE | 4 × GE | — | One adapter | 27 [2] |
| C8235 | 2 × 10GE SFP+, 2 × 2.5GE | 2 × 2.5GE | 4 × 2.5GE | 1 PIM | One adapter | 27 [2] |

**Rack**

| Model | WAN | Flex | LAN | Slots | Power supply | Typical W |
|---|---|---|---|---|---|---|
| C8231-E, C8235-E | 2 × 10GE SFP+, 2 × 2.5GE | — | — | 1 NIM, 1 PIM | One built in, second as an adapter | 34 [2] |
| C8355 | 2 × 10GE SFP+, 2 × 5GE | 2 × 5GE, 2 × GE | 2 × 10GE SFP+ | 1 PIM | Two adapters | 45 [3] |
| C8375-E | 2 × 10GE SFP+, 4 × 2.5GE | — | — | 1 SM, 1 NIM, 1 PIM | Two, built in | 55 [3] |
| C8455 | 8 × GE SFP, 2 × 10GE SFP+, 2 × 25GE SFP28 | — | — | — | Two, 250 W AC | — [4] |
| C8475 | 8 × GE SFP, 8 × 10GE SFP+, 4 × 25GE SFP28 | — | — | — | Two, 400 W AC | — [4] |
| C8550 | 12 × 10GE SFP+ | — | — | — | Two, 750 W AC | — [5] |
| C8570 | 12 × 10GE SFP+, 2 × 40GE QSFP+, 2 × 100GE QSFP28; 240 Gbps in use at a time | — | — | — | Two, 750 W AC | — [5] |
| C8650 | 20 × 10GE SFP+, 6 × 100GE QSFP28 | — | — | — | Two to four, 1,100 W AC | — [6] |

- **A second power supply is no given in a branch.** The C8231 and C8235 take one only; the smaller
  C8211, C8221 and C8225 take two [21].
- **No link aggregation at layer 2 on the built-in ports** of the 8200 and 8300; at layer 3 with LACP it
  works [21].
- **The C8211 fits a site with two GE lines.** For a 2.5 or 10GE handoff start at the C8221.

### Interface cards

| Slot | Models | Cards |
|---|---|---|
| NIM | C8231-E, C8235-E, C8375-E | WAN: 2 × 10GE or 4 × GE SFP. LAN switch: 4 × 10GE, 8 × GE, or 8 × 2.5GE with UPOE+. Serial, 1 to 4 ports. DSL is in the list of the C8375-E only [2], [3] |
| SM | C8375-E | Switch module with 22 ports; T3/E3; adapter for two more NIM [3] |
| PIM | C8151, C8161, C8235, C8231-E, C8235-E, C8355, C8375-E | Cellular [1], [2], [3] |

The 8400, 8500 and 8600 have fixed ports only.

### Cellular

| Way | Models | Technology | SIM |
|---|---|---|---|
| Built in | C8151H-C, C8151-CVAI, C8151-CVAP | 5G RedCap, the reduced version of 5G, with fallback to LTE [21]; bands in the data sheet [1] | Two nano SIM [21] |
| Module in the PIM slot | See above | 5G below 6 GHz, standalone, one module for all regions; or LTE category 7, one module each for North America, for Japan, and for the other regions [1] | Two, one active; eSIM [21] |
| Cellular gateway | Any router | CG522-E with 5G below 6 GHz; a box of its own, fed by PoE, placed where the signal is good [24]. The CG418-E for LTE is off sale [25] | Two, one active |

5G RedCap is meant for modest rates. Use it as a backup line; for a 5G line that carries the site,
take the module or the gateway.

**No 8000 router has LTE alone built in.** For an LTE line order the module by region [1]:

| Module | Technology | Region |
|---|---|---|
| P-LTEA7-NA | LTE category 7 | North America |
| P-LTEA7-EAL | LTE category 7 | Europe, Middle East, Africa, Asia-Pacific, Latin America |
| P-LTEA7-JP | LTE category 7 | Japan |
| P-5GS6-R16SA-GL | 5G below 6 GHz, standalone | All |

The C8130 and its variants, the C8131 and the C8140 have no slot; they need the cellular gateway. Check
the bands and the approval of the carrier in each country before the order.

### Wi-Fi and PoE

**Wi-Fi:** no 8000 router has it. The last routers with it, the C1131, can be ordered until Jan. 31,
2027, and Cisco names no successor [10].

**PoE**, always with the larger power supply:

| Model | Ports | Budget |
|---|---|---|
| C8161 | 4 with PoE or 2 with PoE+ | 80 W [1] |
| C8231 | 1 with PoE+ | 30 W [2] |
| C8235 | 2 with PoE+, 2 with UPOE+ | 120 W [2] |
| C8231-E, C8235-E | 2 with UPOE+, without a card | 120 W [2] |
| C8355 | 4 with UPOE+ | 120 W [3] |
| C8375-E | 2 with UPOE+, without a card | 360 W [3] |

This feeds one to three access points. A site with more needs a switch.

### Virtual

The Catalyst 8000V runs on VMware ESXi, KVM and Cisco NFVIS, and in AWS, Azure, Google Cloud, Oracle
and Alibaba. It has 2 to 16 cores, and needs at least 8 GB of memory for SD-WAN [7].

| SD-WAN throughput, own server | Cores | Cores with inspection |
|---|---|---|
| 500 Mbps | 2 | 4 |
| 2 Gbps | 2 | 8 |
| 5 Gbps | 4 | 16 |
| 10 Gbps | 8 | — |
| 20 and 30 Gbps | 16 | — |

Packets of 1,400 bytes; with inspection a mix of sizes, all traffic to the internet, on an Intel Xeon
at 2.8 GHz with SR-IOV [7]. In a public cloud the instance decides: up to 19 Gbps in AWS and 10 Gbps
in Azure without inspection, and 2 Gbps in AWS and 500 Mbps in Azure with it [7].

**These figures do not compare with the hardware tables**, which use 512 bytes.

## Performance

Gbps from the data sheets. Forwarding, IPsec and SD-WAN with packets of 512 bytes. *SD-WAN* = IPsec with
QoS, application recognition and flow export switched on. *Threat protection* = all traffic to the
internet, with NAT, firewall, IPS, URL filtering and malware protection, in an enterprise traffic mix.

| Model | Forwarding | IPsec | SD-WAN | Threat protection |
|---|---|---|---|---|
| C8130, C8130H, C8130-VAI, C8130-VAP | 1.9 | 1.5 | 0.9 | Not offered [1] |
| C8131 | 1.9 | 1.5 | 0.9 | 1 [1] |
| C8140 | 5.6 | 1.5 | 0.9 | Not offered [1] |
| C8151 and variants, C8161 | 5.6 | 1.5 | 0.9 | 1 [1] |
| C8211 | 5.6 | 3 | 2 | 1 [2] |
| C8221, C8221L, C8231, C8231-E | 19 | 5 | 4 | 1 [2] |
| C8225, C8235, C8235-E, C8255 | 19 | 5 | 4 | 2.4 [2] |
| C8355 | 38 | 20 | 8.7 | 3.9 [3] |
| C8375-E | 38 | 20 | 12 | 7 [3] |
| C8455 | 67 | 31 | 15.5 | 9.5 [4] |
| C8475 | 91 | 45 | 21.7 | 10.9 [4] |
| C8550 | 115 | 48 | 19 | Not supported [5], [21] |
| C8570 | 190 | 63 | 21 | Not supported [5], [21] |
| C8650 | 540 | 225 | 80 | Not supported [6], [21] |

- **Size on the SD-WAN column**, and on threat protection where the site breaks out to the internet.
  There is no figure for both at once, so take the lower one.
- **The ports promise more than the router gives.** The small models with a 10GE or XGS-PON port still
  carry 900 Mbps of SD-WAN. Cisco says so itself [21].
- **More memory doubles inspection**: the C8225 and C8235 with 16 GB against the C8221 and C8231 with 8
  GB, at the same SD-WAN throughput [2].
- **The C8475 is faster in the SD-WAN than the C8550**, and it inspects. The 8500 wins on tunnels,
  routes and NAT sessions.
- **The FAQ has other IPsec figures** for the 8300 and 8600 [21]. The table follows the data sheets.
- **Older routers cannot be compared by their data sheets**: those measure with 1,400 bytes or with an
  average of 352 [26], [27].

## Scale

### Data plane

| Model | IPsec tunnels, from 26.2.1 | Before | NAT sessions |
|---|---|---|---|
| 8100, all | 250 | 250 | 100,000 [1] |
| C8211, C8221, C8221L, C8231, C8231-E | 1,500 | 700 | 1.5 million [2] |
| C8225, C8235, C8235-E, C8255 | 2,500 | 700 | 1.5 million [2] |
| C8355, C8375-E | 4,000 | 3,500 | 1.5 million [3] |
| C8455, C8475 | 6,000 | 3,500 | — [4] |
| C8550, C8570 | **12,000**, since 17.18.2 [28] | 10,000 | 16 million [5] |
| C8650 | 12,000, named as SD-WAN tunnels | — | 32 million [6] |

- **Only the 8600 data sheet calls them SD-WAN tunnels.** The others say IPsec tunnels. This file reads
  them as the limit for the SD-WAN.
- **Fewer than the predecessor:** a C8300 takes 6,000 SD-WAN tunnels [26] and its replacement C8375-E
  4,000; a C8500L 8,000 [27] and its replacement C8475 6,000. Check this before a hub is replaced.
- **How many tunnels a site takes:** by default a router builds a tunnel to every transport address of
  every other site, whatever the type of line [29]. Two routers with two lines each then use four
  tunnels. With tunnels only between lines of the same type it is two.
- **A full mesh ends early on the 8100**: 250 tunnels are about 60 sites with two lines each by
  default. Use hub and spoke, or tunnels on demand.
- **More than one hub router:** split the sites between pairs of routers, by group of sites or by
  VPN [29].
- **Eight transport lines** at most on one router [29].
- **New sessions per second, and sessions of the firewall:** Cisco publishes neither for the 8000
  series.

### Routing plane

| Model | IPv4 routes | IPv6 routes | VRFs, by the data sheet |
|---|---|---|---|
| C8130 and variants, C8140 | 280,000 | 260,000 | 1,000 [1] |
| C8131, C8151 and variants, C8161 | 500,000 | 500,000 | 4,000 [1] |
| 8200 | 1.5 million | 1.5 million | 4,000 [2] |
| 8300 | 2 million | 2 million | 4,000 [3] |
| 8400 | 5.8 million | 5.8 million | — [4] |
| 8500 | 8 million | 8 million | 8,000 [5] |
| 8600 | 16 million | 16 million | 8,000 [6] |

- **In the SD-WAN far fewer VRFs count:** 300. Since 17.13.1 a network can have 2,000, with up to 500 on
  one router, but only on the C8500, the C8500L, the ASR1001-HX and the ASR1002-HX [30]. The 8000
  series is not in that list, so plan with 300. With WAN Essentials it is
  [10](#licensing).
- **BGP peers toward the LAN:** Cisco publishes no limit.
- **BGP does not limit a hub here.** The branches do not peer with it: routes come from the SD-WAN
  Controllers over OMP, so their size counts [29].
- **BGP EVPN peers and route reflector:** not part of this solution. The Controllers take that role.

### Roles

The roles are those of [network-design.md](../../scenarios/network-design.md#wan-edge-groups). *Sites* =
tunnels ÷ 2, or ÷ 4: branches with two lines, tunnels only between lines of the same type, or between
all of them. Counted for one hub router, with two lines.

| Models | Branch | Hub | Regional hub | Sites by tunnels | What decides |
|---|---|---|---|---|---|
| 8100 | Small, up to 900 Mbps | No | No | 125 or 60 | Throughput; tunnels in a mesh |
| C8211 | Up to 2 Gbps, or 1 Gbps with inspection | No | No | 750 or 375 | Throughput |
| C8221, C8231, C8231-E | Up to 4 Gbps, or 1 Gbps with inspection | No | No | 750 or 375 | Inspection |
| C8225, C8235, C8235-E | Up to 4 Gbps, or 2.4 Gbps with inspection | Small network | No | 1,250 or 625 | Throughput |
| C8355, C8375-E | Large branch, campus | Yes, a few hundred small branches | Small region | 2,000 or 1,000 | Throughput: 8.7 or 12 Gbps |
| C8455, C8475 | Campus | **Yes, also with inspection** | Yes | 3,000 or 1,500 | Throughput |
| C8550, C8570 | — | **Many branches, no inspection** | Yes | 6,000 or 3,000 | Throughput: about 20 Gbps |
| C8650 | — | Largest networks | **Yes** | 6,000 or 3,000 | Tunnels |

- **Cisco's own split:** 8100 to 8300 as small, medium and large branch, 8400 as campus and WAN
  aggregation, 8500 and 8600 as data center [21]. The 8200 and 8300 as hubs are this file's
  judgement, from the tables above.
- **Every IOS XE router can be a border router** between regions and a transport gateway; there is no
  restriction by model [31].
- **A failure doubles the load.** Size each of two hub routers for all sites.

## Feature gates

Only what differs. The dates of the guides matter: a model that came after them can be missing.

| Function in the SD-WAN | 8100 | 8200 | 8300 | 8400 | 8500 | 8600 | 8000V |
|---|---|---|---|---|---|---|---|
| IPS, URL filtering, malware protection [32], [21] | C8131, C8151, C8161; not the C8130 and C8140 | Yes | Yes | Yes | **No** | **No** | Yes |
| New inspection engine, 26.2.1 [32] | The same models † | Yes † | Yes † | Yes † | No | No | No |
| Post-quantum keys, ML-KEM, 26.2.1 [32] | Yes | Yes | Yes | Yes | Yes | Yes | No |
| TCP optimization at the site [33] | C8131, C8151, C8161 | C8231, C8235 and their E models | Yes | Yes | No | No | Yes |
| Data redundancy elimination at the site [33] | No | C8231-E, C8235-E | Yes | Yes | No | No | Yes |
| Directs traffic to external optimizers [33] | No | No | No | Yes | Yes | Not listed | Yes |
| One flow over several lines, packet by packet: sends [34] | No | No | No | Yes | Yes | Not listed | No |
| The same: receives [34] | No | No | No | C8455, from 26.2 | C8570 | Not listed | No |
| Remote access for users over IPsec [35] | C8151 | C8235, C8231-E | Yes | Yes | Yes | Not listed | Yes, also SSL |
| ThousandEyes agent on the router [36] | C8131, C8151, C8161 | C8231, C8235 and their E models | Yes | Yes | Not listed | Not listed | Not listed |

† The guide names the series "Catalyst 8000 Series Secure Routers" as a whole; the FAQ rules out threat
protection on the 8500 and 8600.

- **On every model:** error correction, enhanced path selection and the roles between
  regions [37], [31].
- **The new inspection engine is not complete yet:** no URL filtering and no file inspection in 26.2. A
  router runs the old or the new one, not both [32].
- **TLS decryption:** not on the C8231 and C8235 [33].
- **Cisco TrustSec tags** in the overlay: the guide lists the Catalyst 8200, 8300, 8500 and 8000V, and
  not yet the 8000 series [32]. Cisco claims parity ([Generations](#generations)); ask before a design
  depends on it.
- **MACsec:** on all built-in ports from the 8200 upward, and on the interface cards [21], [2],
  [3], [5], [6]. The SD-WAN guide lists only
  the older routers and the industrial ones, and sets it up by command line template [32].
- **Tunnels that outlive the control components:** the *resilient data plane* of 26.2.1 runs on
  industrial routers only: IR1101, IR1835, IR8140 and IR8340. Over it there is no
  application-aware path selection [38]. On the other routers the IKEv2 option of 26.2.1 lets them renew
  the keys without a controller, once they have learned the routes [32].
- **MPLS, segment routing and VXLAN** belong to autonomous mode and Routing Advantage [39].

## High availability

**Two routers at one site**, both active. There is no cluster that looks like one device.

| Part | How |
|---|---|
| Lines | Each router has its own line and reaches the other one through its neighbour (*TLOC extension*). No switch in front of the carrier lines is needed [34] |
| LAN side | VRRP or HSRP, or a routing protocol with both routers [39] |
| Sessions | NAT and firewall sessions can be synchronized between the two; the licence matrix has it in both tiers [39] |
| Hub | Two routers, each with tunnels to all sites; or pairs for groups of sites ([Data plane](#data-plane)) |

- **Inside one router** only power supplies are redundant: built in twice from the C8355 upward,
  optional on some smaller models ([Hardware](#hardware)). No model has a second processor
  board.
- **Power supplies can be changed in operation** on the 8400, 8500 and 8600. Fans
  only on the 8600; the others have to be switched off for it, and the 8100 has none [21].

## Licensing

**8000 series: by size of the router, not by bandwidth.** The licence goes with a class and can move to
another router of the same class [40].

| Class | Models |
|---|---|
| Small | 8100 |
| Medium | 8200 |
| Large | 8300 |
| Extra large | 8400, 8500 |
| 2 × extra large | 8600 |

| Subscription | In the SD-WAN | Adds |
|---|---|---|
| WAN Essentials | Yes | The basis: any topology, routing, path selection, error correction, TCP optimization, firewall, MACsec, Cloud OnRamp for SaaS, Cloud OnRamp for Multicloud from site to cloud. **At most 10 VPNs beside the management VPN** [39] |
| WAN Advantage | Yes | More than 10 VPNs, regions, remote access, QoS per VPN and adaptive QoS, tunnels on demand, multicast, data redundancy elimination, analytics; Cloud OnRamp for SaaS with analytics and with Microsoft 365 and Webex telemetry; Cloud OnRamp for Multicloud from site to site and from cloud to cloud over a provider's backbone [39] |
| Add-ons | With both | IPS, malware protection and URL filtering, one licence each; the control components hosted by Cisco [39] |
| Routing Advantage | **No** | Classic routing and SD-Routing only [40] |

- **Without a licence the router cannot be set up**: SD-WAN Manager does not deploy a configuration to
  it [23]. Have the licences in the account before the installation date.
- **Tunnels on demand need Advantage.** So does more than 10 VPNs. These two decide the tier more
  often than analytics does.
- **No HSEC licence** for strong encryption on the 8000 series [40]. Without it a Catalyst 8000 stays at 250
  Mbps, and after the installation it needs a restart [23].
- **Second router of a site:** a licence for high availability, from SD-WAN Manager 20.18, if both
  are the same model, at the same site and with the same licence type [23].
- **Catalyst 8000V and the older routers** stay on DNA Essentials and DNA Advantage with tiers of
  bandwidth [7], [23].
- **Mainland China:** customers based there cannot use the hosted control components, the analytics and
  other cloud functions [39]. Run the control components on premises.

## Older routers

For networks that keep them, and as a base for a replacement. SD-WAN throughput with QoS, application
recognition and flow export.

| Model | SD-WAN throughput | Packet size | SD-WAN tunnels |
|---|---|---|---|
| ISR 1000 (C1101 to C1161) | 200 to 400 Mbps; C1121, C1126 and C1127 200 to 250 | 512 bytes | 200 [41] |
| C8200L, C8200 | 300, 850 Mbps | 352 on average | 1,500, 2,500 [42] |
| C8300 with GE ports | 1.7 Gbps | 352 on average | 6,000 [26] |
| C8300 with 10GE ports | 5.5 to 5.6 Gbps | 352 on average | 6,000 [26] |
| C8500L | 10 Gbps ◊ | 352 on average | 8,000 [27] |
| C8500-12X, C8500-12X4QC | 22.6, 31.9 Gbps ◊ | 352 on average | 10,000 [27] |
| C8500-20X6C | 100 Gbps ◊ | 352 on average | 12,000 [28] |

◊ IPsec only, without the other functions.

**When one is replaced:** compare the tunnels first, then the ports. A C8300 with two card slots and
two module slots has no successor [12].

## Industrial routers

For cabinets, vehicles and substations. All can join the same SD-WAN; none is a hub.

| Series | Ports | Slots | SD-WAN from | Limits |
|---|---|---|---|---|
| IR1000: IR1001, IR1005 | 2 × GE | 1 cellular | See below | About 6 W; threat protection on the IR1005 only [43] |
| IR1101 | 1 × GE combo, 4 × Fast Ethernet | 1 cellular, a second in an expansion module | 16.12.1 [20] | — [44] |
| IR1800: IR1833, IR1835 | 1 × GE combo, 4 × GE | 2 cellular, 1 Wi-Fi 6 | 17.6.1 [20] | 20 IPsec tunnels; 50 or 250 Mbps by licence, or no cap; SD-WAN security on the IR1835 [45] |
| IR8100: IR8140 | Not studied | — | 17.7.1 [20] | — |
| IR8300: IR8340 | Not studied | — | 17.7.1 [20] | 1,000 IPsec tunnels; IPsec 2 Gbps, by licence 25 to 400 Mbps or no cap [46] |

- **IR1821 and IR1831** have been off sale since Feb. 27, 2026, replaced by the IR1833 and IR1835
  [47].
- **IR1000:** its data sheet names SD-WAN management and release 26.2.1 [43], but the compatibility
  list of Oct. 5, 2026 does not have it [20]. Ask Cisco before ordering it for an SD-WAN.
- **20 tunnels on the IR1800** allow hub and spoke only.
- **The only routers with the resilient data plane** are in this group ([Feature gates](#feature-gates)).

## Open items

- **SD-WAN tunnels on the 8100 to 8500:** the data sheets say IPsec tunnels; see [Data
  plane](#data-plane).
- **VRFs of the 8000 series in the SD-WAN:** 300 or 500; see [Routing plane](#routing-plane).
- **BGP peers, new sessions per second and firewall sessions:** not published for the 8000 series.
- **Group tags and MACsec on the 8000 series in controller mode:** missing in the guide; see
  [Feature gates](#feature-gates).
- **Inspection and SD-WAN together:** no figure from Cisco.
- **IR1000 in the SD-WAN:** data sheet and compatibility list differ; see [Industrial
  routers](#industrial-routers).

## References

[1] "Cisco 8100 Series Secure Routers Data Sheet," Cisco, updated Sep. 30, 2026. [Online].
    Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8100-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: Tables 9 and 10 (ports, power, "SD-WAN Capable"); Tables 12
    and 13 (throughput, scalability); Tables 14 and 15 (cellular, DSL); Table 16 (first releases).

[2] "Cisco 8200 Series Secure Routers Data Sheet," Cisco, updated Oct. 14, 2026. [Online].
    Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8200-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: "Technical specifications" (ports, memory, power, PoE
    budget); "Throughput and scale"; "Modules"; "Minimum software releases".

[3] "Cisco 8300 Series Secure Routers Data Sheet," Cisco, updated Oct. 14, 2026. [Online].
    Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8300-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: "Technical specifications"; "Performance and Scale";
    "Modules" and the note that the C8355-G2 takes cellular modules only.

[4] "Cisco 8400 Series Secure Routers Data Sheet," Cisco, updated Oct. 13, 2026. [Online].
    Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8400-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: "Technical specifications" (ports, power, throughput,
    scale).

[5] "Cisco 8500 Series Secure Routers Data Sheet," Cisco, updated Oct. 6, 2025. [Online]. Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8500-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: "Technical specifications" (ports, throughput, scale, WAN
    MACsec).

[6] "Cisco 8600 Series Secure Routers Data Sheet," Cisco, updated June 2, 2026. [Online]. Available:
    https://www.cisco.com/site/us/en/products/collateral/networking/sdwan-routers/8000-secure-routers/8600-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: "Technical specifications"; "Throughput and scale" (SD-WAN
    IPsec tunnels).

[7] "Cisco Catalyst 8000V Edge Software Data Sheet," Cisco, version 3.2, Aug. 19, 2025. [Online].
    Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8000v-edge-software/catalyst-8000v-edge-software-ds.html
    (accessed 2026-12-26). Verification: Table 10 (clouds, hypervisors, memory, deployment modes);
    Tables 11 to 13 (cores and instances per throughput); "Features and licensing model".

[8] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst C8500-12X, C8500-12X4QC,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/catalyst-8000-edge-platforms/catalyst-c8500-12x-c8500-12x4qc-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[9] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst C8500L-8S4X, C8300-1N1S-4T2X,
    C8300-1N1S-6T," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/catalyst-8000-edge-platforms/catalyst-c8500l-8s4x-4t2x-c8300-1n1s-6t-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[10] "End-of-Sale and End-of-Life Announcement for the Cisco C1112, C1113, C1116, C1117, C1131 and
    C1161 Series Integrated Service Routers," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/c1112-1113-1116-1117-1131-1161-series-isr-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[11] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst C8500-20X6C," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/catalyst-8000-edge-platforms/catalyst-c8500-20x6c-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[12] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst C8300-2N2S-4T2X,
    C8300-2N2S-6T, C8200-1N-4T, C8200L-1N-4T," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/catalyst-8000-edge-platforms/catalyst-c8300-2n2s-4t2x-6t-1n-4t-c8200l-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[13] "End-of-Sale and End-of-Life Announcement for the Cisco ISR1100 and ISR1100X Series Routers,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/isr1100-isr1100x-series-routers-eol.html
    (accessed 2026-12-28). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[14] "End-of-Sale and End-of-Life Announcement for the Cisco ISR 1111 Series Ethernet Routers,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/isr-1111-series-ethernet-routers-eol.html
    (accessed 2026-12-28). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[15] "End-of-Sale and End-of-Life Announcement for the Cisco select ISR 1101 and ISR 1109 Series
    Routers," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/select-isr-1101-1109-series-routers-eol.html
    (accessed 2026-12-28). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[16] "End-of-Sale and End-of-Life Announcement for the Cisco ASR1006-X Chassis," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/asr-1000-series-aggregation-services-routers/asr1006-x-chassis-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[17] "End-of-Sale and End-of-Life Announcement for the Cisco ASR1001-HX and Miscellaneous parts,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/asr-1000-series-aggregation-services-routers/asr1001-hx-and-miscellaneous-parts-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[18] "End-of-Sale and End-of-Life Announcement for the Cisco ASR1002-HX and associated parts,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/asr-1000-series-aggregation-services-routers/asr1002-hx-asso-part-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[19] "End-of-Sale and End-of-Life Announcement for the Cisco ISR4461 Series Platform," Cisco.
    [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/4000-series-integrated-services-routers-isr/isr4461-series-platform-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[20] "Cisco Catalyst SD-WAN Device Compatibility," Cisco, updated Oct. 5, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/release/compatibility/sdwan-device-compatibility.html
    (accessed 2026-12-26). Verification: one table per series, columns "Minimum Supported Software
    Release" and "Last Supported Software Release".

[21] "Cisco 8000 Series Secure Routers FAQ," Cisco, updated June 2, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/8000-series-secure-routers-faq.html
    (accessed 2026-12-26). Verification: Table 1 (positioning); the questions on 10G ports of the
    8100, feature parity, EtherChannel, dual SIM, eSIM, fallback to 4G, power supplies (Table 6),
    threat protection and MACsec per series, and replaceable parts (Tables 9 and 10).

[22] "Cisco Catalyst SD-WAN Onboarding Guide, Release 26.x and Later," Cisco, updated Oct. 12, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/onboarding/sdwan-onboarding-guide.html
    (accessed 2026-12-26). Verification: "Cisco IOS XE image compatibility"; "Autonomous and
    controller modes" (comparison of modes); "Restrictions for installing and upgrading device
    software"; "Change a device to Controller mode"; the table of discovery and mode change.

[23] "Cisco Catalyst SD-WAN Licensing Playbook," Cisco, updated July 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/licensing/playbook/cisco-catalyst-sdwan-licensing-playbook.html
    (accessed 2026-12-26). Verification: Scenarios 2 and 6 (licence before configuration,
    configuration groups), 3 and 4 (HSEC), 7 (DNA licences), 11 (licence types), 18 (high
    availability).

[24] "Cisco Catalyst Cellular Gateways Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-cellular-gateways/data-sheet-c78-744210.html
    (accessed 2026-12-26). Verification: feature table (cellular category, SIM card, power).

[25] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst Cellular Gateway CG418-E,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/catalyst-cellular-gateway-cg418-e-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

[26] "Cisco Catalyst 8300 Series Edge Platforms Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8300-series-edge-platforms/datasheet-c78-744088.html
    (accessed 2026-12-26). Verification: Table 3 (SD-WAN performance, "SD-WAN Overlay Tunnels
    scale") and its notes on IMIX and IQDF.

[27] "Cisco Catalyst 8500 Series Edge Platforms Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8500-series-edge-platforms/datasheet-c78-744089.html
    (accessed 2026-12-26). Verification: Table 5a (SD-WAN performance, "SD-WAN Overlay Tunnels
    scale" with notes 1 and 2).

[28] "Release Notes for Cisco IOS XE Catalyst SD-WAN Devices, Release 17.18.x," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/release/notes/17-18/ios-xe-release-17-18.html
    (accessed 2026-12-26). Verification: new features of 17.18.2, "IPsec scale enhancement"
    (C8500-20X6C, C8570-G2, C8550-G2: 12,000 BFD sessions). If the page does not open, the PDF at
    the same path does.

[29] "Cisco Catalyst SD-WAN Design Guide," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/solutions/CVD/SDWAN/cisco-sdwan-design-guide.html
    (accessed 2026-12-26). Verification: "WAN Edge Scale" (IPsec tunnels, horizontal scaling); the
    text on OMP and vRoutes; the note on eight concurrent transports.

[30] "Cisco Catalyst SD-WAN Segmentation Configuration Guide, Cisco IOS XE Catalyst SD-WAN Release
    17.x," Cisco, updated Dec. 19, 2025. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/segmentation/ios-xe-17/segmentation-book-xe.html
    (accessed 2026-12-26). Verification: feature history ("Added Support for 2,000 VRFs");
    "Configure VRF Using Cisco SD-WAN Manager Templates" (limits and supported devices).

[31] "Cisco Catalyst SD-WAN Multi-Region Fabric Configuration Guide," Cisco, updated May 4, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/hierarchical-sdwan/hierarchical-sdwan-guide.html
    (accessed 2026-12-26). Verification: "Supported Devices for Multi-Region Fabric"; "Supported
    Devices for Transport Gateways".

[32] "Cisco Catalyst SD-WAN Security Configuration Guide, Release 26.x and Later," Cisco. [Online].
    Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/security/security-configuration-guide.html
    (accessed 2026-12-26). Verification: "Security Overview" and "Unified Threat Defense Resource
    Profiles" (supported platforms); "Secure Router NGFW" (supported platforms, restrictions);
    "SD-WAN IKEv2 and Post-Quantum Encryption" (prerequisites, restrictions); "Cisco TrustSec
    Integration" (supported platforms); "Supported Devices for MACsec".

[33] "Cisco Catalyst SD-WAN AppQoE Configuration Guide, Release 26.x and Later," Cisco, updated Mar.
    10, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/appqoe/appqoe-configuration-guide.html
    (accessed 2026-12-26). Verification: "TCP optimization" and "Traffic optimization with DRE":
    supported devices as integrated service nodes, service controllers and external service nodes.

[34] "Cisco Catalyst SD-WAN Network Configuration Guide, Release 26.x and Later," Cisco, updated
    Apr. 24, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/network/network-configuration-guide.html
    (accessed 2026-12-26). Verification: "Supported platforms for PPL" (receiver and sender tables);
    "TLOC extension".

[35] "Cisco Catalyst SD-WAN Remote Access Configuration Guide, Release 26.x and Later," Cisco,
    updated Sep. 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/remote-access/remote-access-configuration-guide.html
    (accessed 2026-12-26). Verification: the lists of devices for IPsec mode and SSL mode.

[36] "Cisco Catalyst SD-WAN Solution Integrations Guide, Release 26.x and Later," Cisco, updated
    Sep. 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/integrations/integrations-guide.html
    (accessed 2026-12-26). Verification: "Supported devices for running Cisco SD-WAN and Cisco
    ThousandEyes".

[37] "Cisco Catalyst SD-WAN Policies Configuration Guide, Release 26.x and Later," Cisco, updated
    Oct. 21, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/policies/policies-configuration-guide.html
    (accessed 2026-12-26). Verification: "Supported devices for forward error correction";
    "Supported devices for enhanced application-aware routing".

[38] "Cisco Catalyst SD-WAN High Availability Configuration Guide, Release 26.x and Later," Cisco,
    updated Oct. 14, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/high-availability/high-availability-guide.html
    (accessed 2026-12-26). Verification: "Resilient Data Plane": compatibility information and
    restrictions.

[39] "Cisco 8000 Series Secure Routers WAN and Routing License Feature Matrices," Cisco. [Online].
    Available:
    https://www.cisco.com/c/m/en_us/products/software/wan-routing-licensing-feature-matrix.html
    (accessed 2026-12-26). Verification: "Cisco WAN Essentials and Advantage Feature Set" with the
    add-ons and note 2 (Mainland China); "Cisco OS Essentials and Routing Advantage Feature Set".
    The PDF of the page, C83-5105295-00, June 2026, shows the columns.

[40] "Cisco 8000 Series Secure Routers Licensing," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/cloud_edge/licensing/8000-series-secure-routers-licensing.html
    (accessed 2026-12-26). Verification: "Platform-Based licensing" (portability, no HSEC);
    "Subscription-based licenses"; "Platform class".

[41] "Cisco 1000 Series Integrated Services Routers Data Sheet," Cisco, updated Oct. 6, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1000-series-integrated-services-routers-isr/datasheet-c78-739512.html
    (accessed 2026-12-26). Verification: Tables 4, 10, 17, 25 and 33 (SD-WAN profile, "SD-WAN
    Overlay Tunnels scale").

[42] "Cisco Catalyst 8200 Series Edge Platforms Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-8200-series-edge-platforms/nb-06-cat8200-series-edge-plat-ds-cte-en.html
    (accessed 2026-12-26). Verification: Table 3 (SD-WAN performance, "SD-WAN Overlay Tunnels
    scale").

[43] "Cisco IR1000 Rugged Series Secure Routers Data Sheet," Cisco, updated June 17, 2026. [Online].
    Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/industrial-routers-gateways/ir1000-rugged-series-secure-routers-ds.html
    (accessed 2026-12-26). Verification: Table 2 (platform comparison); Table 6 (software release);
    Table 7 (interfaces, power).

[44] "Cisco Catalyst IR1101 Rugged Series Router Data Sheet," Cisco, updated Oct. 12, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/1101-industrial-integrated-services-router/datasheet-c78-741709.html
    (accessed 2026-12-26). Verification: system specifications (interfaces); table of expansion
    modules.

[45] "Cisco Catalyst IR1800 Rugged Series Routers Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-ir1800-rugged-series-routers/nb-06-cat-ir1800-rugged-ser-rout-ds-cte-en.html
    (accessed 2026-12-26). Verification: Table 6 (interfaces); software features (IPsec tunnels,
    SD-WAN security); Table 20 (licences and throughput).

[46] "Cisco Catalyst IR8300 Rugged Series Router Data Sheet," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-ir8300-rugged-series-router/nb-06-cat-ir8340-rugged-ser-rout-ds-cte-en.html
    (accessed 2026-12-26). Verification: key features (IPsec VPN); security features (IPsec
    tunnels); "Licensing" (encrypted throughput).

[47] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst IR1821 and Cisco Catalyst
    IR1831," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/routers/catalyst-ir1800-rugged-series-routers/catalyst-ir1821-ir1831-eol.html
    (accessed 2026-12-26). Verification: milestone table (End-of-Sale Date, Last Date of Support);
    table of product numbers with the replacement; the last supported IOS XE release train, where
    given.

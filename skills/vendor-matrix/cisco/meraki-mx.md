# Meraki MX, Secure Routers with MX OS, vMX, Z and MG

**Scope: the WAN edge devices of the Meraki SD-WAN, checked Dec. 28, 2026, release MX 26.2.** The
file covers the MX appliances, the 8000 Series Secure Routers with MX OS, the virtual vMX, the Z4
for home offices and the MG cellular gateways: ports, performance, limits, roles and licences. Left
out: how Auto VPN, hubs and path selection work, which is in
[meraki-sd-wan-solution.md](meraki-sd-wan-solution.md); the same routers with IOS XE, in
[secure-router.md](secure-router.md); the [dashboard](meraki-dashboard.md) itself.

**Read this first:**

- **Size a hub on the recommended tunnels, not the maximum.** The maximum is measured without any
  traffic in the tunnels ([Data plane](#data-plane)).
- **The operating system is fixed at the order.** A router bought with MX OS never becomes an IOS XE
  router [1].
- **The data sheet compares unlike things.** Its security figures are for detection only on the MX,
  and for prevention on the 8000 ([Performance](#performance)).
- **The warranty differs:** lifetime with a new unit on the next day for the MX, two years with
  return to the factory for the 8000 [2].

## Series on sale

| Class | 8000 with MX OS | MX | Clients, by Cisco |
|---|---|---|---|
| Home office | — | Z4, Z4C | 15 [3] |
| Desktop, small branch | C8110L | MX67, MX67W, MX68, MX68W | 50 [3] |
| Desktop, branch | C8111, C8111-C, C8121, C8121-W, C8121-CW | MX75 | 200 [3] |
| 1 RU, branch | C8235 | MX85, MX95, MX105 | 8000: 1,000; MX: 250, 500, 750 [3] |
| 1 RU, campus or hub | C8355, C8455 | MX250, MX450 | 8000: 5,000, 15,000; MX: 2,000, 10,000 [3] |
| Virtual | — | vMX-S, vMX-M, vMX-L | — |
| Cellular gateway | — | MG41, MG41E, MG52, MG52E | — |

All 8000 names end in *-G2-MX*, left out in this file. The family data sheet gives the C8235 2,000
clients [2], the two others 1,000 [3], [4].

**End of sale passed.** Do not start a design on these:

| Models | Last order | Support ends | Replacement |
|---|---|---|---|
| MX67C, MX68CW | Nov. 27, 2026 | Nov. 30, 2031 | C8111-C, C8121-CW [5] |
| MG51, MG51E | Nov. 28, 2025 | May 30, 2030 | — [6] |
| MG21, MG21E | July 2024 to Mar. 2025, by model | Sep. 18, 2029 | — [6] |
| Z3, Z3C | Sep. 4, 2024; Z3C worldwide Feb. 11, 2024 | Sep. 4, 2029; Feb. 11, 2029 | — [6] |
| MX64, MX64W | July 26, 2022 | July 26, 2027 | — [6] |
| MX100 | Feb. 1, 2022 | Feb. 1, 2027 | — [6] |
| vMX100 | Dec. 22, 2020 | Dec. 22, 2027 | — [6] |
| MX65, MX65W, MX84 | 2019, 2021 | **Over** since May 28 and Oct. 31, 2026 | — [6] |

- **The other MX models have no end-of-sale date** in the list of Nov. 5, 2026 [6].
- **For a new network, compare the 8000 model first.** This is the file's advice: from the C8111 up
  it takes more tunnels than the MX of its class and has three or four active lines, and Cisco
  names it as the successor of the MX67C and MX68CW. The MX keeps the better warranty.
- **Some devices are held back by their release:** the MX64, MX65, MX84, MX100 and vMX100 stop at
  MX 18.1, the Z3 at MX 19.2 [7]. They miss three or four active lines, VRFs and HTTPS
  inspection.

## Generations

| Generation | Models | First release |
|---|---|---|
| 8000 with MX OS | C8111, C8121, C8455 | MX 19.2 [7] |
| | C8355 | MX 26.1 [7] |
| | C8110L, C8235 | MX 26.2 [7] |
| MX | MX67, MX68, MX75, MX85, MX95, MX105, MX250, MX450 | All run 26.2 [7] |

**The C8235, C8355 and C8455 have the hardware of the IOS XE router of the same number**, with a
network processor that encrypts in hardware [1]. Ports for modules, the console and USB do
nothing under MX OS [1], so a C8355 with MX OS takes no cellular module. Post-quantum encryption
is announced for these models, not released [1].

## Reading a model name

**C8121-CW-G2-MX:** *C81* the series; *21* the model; then the radios; *G2* second generation; *MX*
the operating system.

| Letters | Meaning |
|---|---|
| C, at the end of the model | Built-in cellular: 5G on the 8000, LTE on the MX and Z |
| W | Built-in Wi-Fi |
| L | The entry model without PoE, C8110L |
| E, on an MG | External antennas |
| S, M, L, on a vMX | Size by VPN throughput |

## Software modes

| Mode | Does | For |
|---|---|---|
| Routed, the default | Router and firewall with NAT, VLANs and DHCP | Branches; hubs with their own internet line |
| Passthrough or VPN concentrator | One interface, WAN 1, no VLANs, no DHCP, no second line [8] | **Hubs in a data center**, one-armed, behind the edge firewall [9] |

- **A concentrator is a hub only.** Cisco wants it dedicated, with the security functions off
  [10].
- **It needs routes from the data center:** static routes, OSPF or BGP point the branch subnets to
  it [9].
- **There is no command line and no local management** apart from a status page for the first
  connection. Without a licence the device does not work [1].
- **IOS XE routers in the dashboard are another product** ([MX OS or IOS
  XE](meraki-sd-wan-solution.md#mx-os-or-ios-xe)). They take their configuration by API, in beta,
  and need an organization of their own if the MX there uses Auto VPN [11].

## Hardware

Ports without management and console. *Flex* = LAN or WAN. SFP and RJ45 WAN ports of an MX share a
line, see below the tables.

**Desktop**

| Model | WAN | Flex | LAN | Power supply | Maximum W |
|---|---|---|---|---|---|
| Z4, Z4C | 1 × GE; LTE in the Z4C | — | 4 × GE | One adapter | 42, 46 [12], [13] |
| MX67, MX67W | 1 × GE | 1 × GE | 3 × GE | One adapter | 14, 23 [2], [14] |
| MX68, MX68W | 2 × GE | — | 10 × GE | One adapter | 79, 87 [2] |
| MX75 | 1 × GE SFP, 2 × GE | — | 10 × GE | One adapter | 96 [2] |
| C8110L | 1 × GE | 1 × GE | 4 × GE | One adapter | 13 [15] |
| C8111, C8111-C | 2 × 2.5GE; 5G in the C | 1 × GE | 3 × GE | One adapter | 97, 126 [2], [16] |
| C8121, C8121-W, C8121-CW | 2 × 2.5GE; 5G in the CW | 1 × GE | 9 × GE | One adapter | 176, 221, 233 [2], [16] |

**Rack**

| Model | WAN | Flex | LAN | Power supply | Maximum W |
|---|---|---|---|---|---|
| C8235 | 2 × 10GE SFP+ | 2 × 2.5GE | 6 × 2.5GE | One, external | — [4] |
| MX85 | 2 × GE SFP, 2 × GE | — | 8 × GE, 2 × GE SFP | One, built in | 55 [2], [17] |
| MX95 | 2 × 10GE SFP+, 2 × 2.5GE | — | 4 × GE, 2 × 10GE SFP+ | One, built in | 109 [2] |
| MX105 | 2 × 10GE SFP+, 2 × 2.5GE | — | 4 × GE, 2 × 10GE SFP+ | Two, 150 W | 123 [2] |
| C8355 | 2 × 10GE SFP+ | 2 × 10GE SFP+ | 4 × 5GE, 2 × GE | Two, external | — [18] |
| MX250, MX450 | 2 × 10GE SFP+ | — | 8 × GE, 8 × GE SFP, 8 × 10GE SFP+ | Two, 250 W | 190 [2] |
| C8455 | 2 × 25GE SFP28 | 2 × 10GE SFP+ | 8 × GE SFP | Two, 250 W | — [19] |

The watts include PoE where the model has it. There are no interface cards.

**Lines that can be active at once** is a different number from the ports:

| Models | Active lines | Rule |
|---|---|---|
| Z4, Z4C | 1; the Z4C adds LTE | [3] |
| MX67 to MX450, C8110L | 2 | [3] |
| MX75, MX85, MX95, MX105 | 2, and 1 as backup, from MX 18.2 | The backup comes up only when both others fail, and carries no path policies [16] |
| C8111, C8121, C8121-W | 3 | From MX 26.1 [16] |
| C8111-C, C8121-CW | 3 and 5G | From MX 26.1 [16] |
| C8235, C8355, C8455 | 4 | From MX 26.1 [16]; the C8235 starts with 26.2 |

- **Lines 3 and 4 need MX 26.1 at both ends** of a tunnel. Tunnels to Cisco Secure Access use lines
  1 and 2 only [16].
- **On the MX75 to MX105 an SFP switches off its RJ45 partner.** The choice is made at start, so
  changing the medium needs a restart [20].
- **The backup line on the MX85, MX95 and MX105** needs SFP modules in ports 1 and 2, and leaves
  port 3 dead [16]. It has no port forwarding.
- **The LAN ports are not a switch.** They run no spanning tree and no LACP, and pass BPDUs on.
  Connect at most two switches of one spanning tree domain [21].

### Cellular

| Way | Models | Technology | SIM |
|---|---|---|---|
| Built in | C8111-C, C8121-CW | 5G below 6 GHz, standalone or not; LTE category 20; one model worldwide [2], [22] | One nano SIM, one eSIM |
| Built in | Z4C | LTE category 12 [13] | One nano SIM [23] |
| Gateway | MG41, MG41E | LTE category 18, up to 1.2 Gbps down and 150 Mbps up [24] | Two |
| Gateway | MG52, MG52E | 5G below 6 GHz, standalone or not; 2 Gbps down and 300 Mbps up, 1.5 Gbps down with NAT [25] | Two, and one eSIM |

- **The gateway goes where the signal is good.** It is for outdoor use (IP67) and works with any
  router, not only Meraki [25].
- **Power for an MG52 is PoE+** [25]. The WAN port with PoE+ of the MX85, MX95, MX105, C8111 and
  C8121 gives it [3], [2]. Other models need an injector or the adapter.
- **One MG serves both devices of a pair:** it has two ports [25].
- **USB modems are no option:** support ended on June 30, 2026 [26].

### Wi-Fi and PoE

**Wi-Fi** for a home office or a shop, with at most four SSIDs, no mesh, and only in routed mode
[27]:

| Models | Radio |
|---|---|
| Z4, Z4C, C8121-W, C8121-CW | Wi-Fi 6, 2.4 and 5 GHz, 2 × 2 [12], [22] |
| MX67W, MX68W | Wi-Fi 5, 2.4 and 5 GHz, 2 × 2; no WPA3 [2], [27] |

It does not roam with MR access points. A site with more than one access point needs real ones.

**PoE:**

| Models | LAN | WAN |
|---|---|---|
| Z4, Z4C | 1 with PoE+ [12] | — |
| MX68, MX68W | 2 with PoE+, 60 W together [2] | — |
| MX75 | 2 with PoE+ [28] | — |
| MX85, MX95, MX105 | — | 1 with PoE+ [20] |
| C8111, C8111-C | 1 with 45 W | 1 with PoE+ [2] |
| C8121, C8121-W, C8121-CW | 3 with 45 W, 135 W together | 1 with PoE+ [2] |
| C8235 | 2 with UPOE+, 120 W together, with the optional 230 W supply [4] | — |
| C8355 | 4 with UPOE+, 120 W together; **not yet:** the function is announced for a later 26.2 release, with the 230 W supply [18] | — |

The two PoE ports of the C8235 are its lines 3 and 4 at the same time [4], [16].

### Virtual

| | vMX-S | vMX-M | vMX-L |
|---|---|---|---|
| VPN throughput | 250 Mbps | 500 Mbps | 1 Gbps [3] |
| AWS | m4.large, c5.large | The same | c5.xlarge [29] |
| Azure | D2_v2, D2_v3, F4s_v2 | The same | F4s_v2 [29] |
| Google Cloud | c2-standard-4 | The same | The same [29] |
| Alibaba Cloud | c5.large, c6.large | The same | c5.xlarge, c6.xlarge [29] |
| Own server, ESXi | 2 cores, 4 GB | 4 cores, 4 GB | 4 cores or more, 8 GB or more [30] |

- **Own servers since MX 26.1:** KVM, and ESXi 6.7 to 7.0. ESXi 8 is not supported yet [30],
  [31]. Megaport too since MX 26.1 [31].
- **1 Gbps is the end.** A cloud that needs more takes several vMX, each with its own licence.
- **No warm spare.** Two vMX in two networks, with BGP to the cloud router or a changed route, do
  the same [29], [32].
- **It has one line, and no malware protection.** IPS needs MX 19.1 and an instance with four cores
  [29], [3]. The comparison page gives the vMX-M 400 Mbps with inspection [29], the sizing
  guide 500 [3].

## Performance

Gbps from the sizing guide, enterprise traffic mix, measured with MX 26.1; the C8235 with 26.2
[3]. *Firewall* = with QoS and application recognition. *Prevention* and *Detection* = the same
with malware protection, content filtering and Snort, set to block or only to report.

| Model | Firewall | Prevention | Detection | VPN |
|---|---|---|---|---|
| Z4, Z4C | 0.5 | No IPS | No IPS | 0.25 |
| MX67, MX68 | 0.7 | 0.3 | 0.4 | 0.3 |
| MX75 | 1 | 0.5 | 1 | 1 |
| MX85 | 1 | 0.5 | 1 | 1 |
| MX95 | 3 | 1.5 | 2 | 2.5 |
| MX105 | 5 | 2 | 2.5 | 3.5 |
| MX250 | 7 | 2 | 3 | 3.5 |
| MX450 | 10 | 5 | 7 | 6.5 |
| C8110L | 0.9 | 0.5 | 0.7 | 0.75 |
| C8111, C8121 | 2 | 1 | 1.2 | 1.1 |
| C8235 | 6 | 3 | 4 | 3.5 |
| C8355 | 10 | 4 | 7 | 5 |
| C8455 | 20 | 8 | 8 | 10 |
| vMX-S, M, L | 0.25, 0.5, 1 | 0.2, 0.5, 1 | — | 0.25, 0.5, 1 |

- **Size a branch on the lower one of prevention and VPN.** There is no figure for both together.
- **The data sheet of the family hides a difference.** Its *advanced security throughput* is the
  detection figure for the MX and the prevention figure for the 8000 [2], [3]. With the table
  above, a C8355 blocks at twice the speed of an MX250, not at 1.3 times.
- **The figures are for the rule set *Connectivity*,** the lightest one [3]. *Balanced* and
  *Security* are slower, without a published number.
- **HTTPS inspection has a high cost**, and so do many tunnels; malware protection and content
  filtering cost little [3]. No figure for HTTPS inspection. Test it before it decides a model.
- **Many clients are assumed.** A test with one source gives less [3].

## Scale

### Data plane

| Model | Tunnels, recommended | Tunnels, maximum | Sessions | Remote users, Secure Client |
|---|---|---|---|---|
| Z4, Z4C | 8 | 10 | 10,000 | — |
| MX67, MX68 | 50 | 50 | 25,000 | 100 |
| MX75 | 75 | 75 | 50,000 | 250 |
| MX85 | 100 | 200 | 125,000 | 250 |
| MX95 | 250 | 500 | 200,000 | 500 |
| MX105 | 500 | 1,000 | 250,000 | 750 |
| MX250 | 1,000 | 3,000 | 500,000 * | 1,000 |
| MX450 | 1,500 | 5,000 | 1,000,000 * | 1,500 |
| C8110L | 50 | 75 † | 20,000 | 50 |
| C8111, C8121 | 150 | 150 | 100,000 | 250 |
| C8235 | 750 | 1,250 | 300,000 | 1,000 |
| C8355 | 1,250 † | 3,500 † | 500,000 * | 1,500 |
| C8455 | 3,500 | 5,000 † | 1,500,000 * | 1,500 |
| vMX-S, M, L | 50, 250, 1,000 | The same | 25,000; 125,000; 1,000,000 | — |

All from the sizing guide [3]. \* Half of it with IPS or IDS switched on. † Other documents
differ: the family data sheet has at most 50 for the C8110L, 3,000 for the C8355 and 6,000 for the
C8455 [2]; the C8355 data sheet recommends 1,500 [18]. Plan with the lower one.

**Counting the tunnels of a hub** [10]:

| Hub | Tunnels per branch with one line | With two lines |
|---|---|---|
| One-armed concentrator, one interface | 1 | 2 |
| Routed hub with two lines | 2 | 4 |

- **Add the other hubs:** all hubs build a full mesh between them, also with their lines multiplied.
- **Each hub carries every branch that names it.** Two data centers do not share the tunnels: a
  branch has tunnels to both all the time.
- **A full mesh ends early.** With two lines each, 50 sites need 196 tunnels at every site [10].
  That is more than a C8121 takes.
- **50 sessions per client** is Cisco's assumption behind the client numbers [3]. Guest
  networks and cloud desktops can need more.

### Routing plane

| Model | Routes |
|---|---|
| Z4, Z4C | 5,000 |
| MX67 to MX105, C8110L, C8111, C8121, vMX | 10,000 |
| C8235 | 15,000 |
| MX250, MX450 | 17,000 |
| C8355 | 20,000 |
| C8455 | 50,000 |

All from the sizing guide [3].

- **Take 1,500 prefixes from the data center as the limit**, on every model; on teleworker devices
  only a few summaries or a default route [33].
- **BGP:** each branch has an iBGP session with its hubs over Auto VPN, set up by the dashboard.
  Toward the data center the hub speaks eBGP, as a concentrator, or as a routed device from MX 18.2
  [33]. The number of BGP peers is not published.
- **OSPF only announces.** The MX sends the branch routes and learns nothing [34].
- **At most 500 static routes** [35].
- **VRFs:** 29 beside the default one for the organization, from MX 26.2; 7 with 26.1. BGP in a VRF
  needs 26.2.1, and OSPF does not work there [36].
- **255 VLANs** on a pair [37].
- **No BGP EVPN and no route reflector.** Routes between sites come from the dashboard, or by iBGP
  from the hub.

### Roles

The roles are those of [network-design.md](../../scenarios/network-design.md#wan-edge-groups).
*Branches* = recommended tunnels ÷ 2: branches with two lines, one-armed hub. Take a few off for
the other hubs.

| Models | Branch | Hub | Regional hub | Branches by tunnels | What decides |
|---|---|---|---|---|---|
| Z4, Z4C | Home office | No | No | — | One line |
| MX67, MX68, C8110L | Small, up to 300 or 500 Mbps | No | No | — | Throughput |
| MX75, C8111, C8121 | Up to 500 Mbps or 1 Gbps with IPS | No | No | — | Throughput |
| MX85 | Up to 500 Mbps with IPS | A few branches | No | 50 | Tunnels |
| MX95, MX105 | Large, 1.5 or 2 Gbps | Small network | Small region | 125, 250 | Tunnels |
| C8235 | Large, 3 Gbps | Small network | Small region | 375 | One power supply |
| MX250 | Campus | Yes | Yes | 500 | Tunnels, 3.5 Gbps |
| C8355 | Campus | Yes | Yes | 625 | 5 Gbps |
| MX450 | Campus | Yes | Yes | 750 | 6.5 Gbps |
| C8455 | Campus | **Largest** | **Yes** | 1,750 | 10 Gbps |
| vMX-S, M, L | — | Cloud | Cloud | 25, 125, 500 | 1 Gbps |

- **Cisco itself names** the MX250, MX450 and C8455 as concentrators [2]. The smaller hubs are
  this file's judgement, from the tables above.
- **More branches than one hub takes:** split them between pairs of hubs, by group of branches.
- **Voice lowers both numbers.** Small packets cost throughput and tunnels [10].

## Feature gates

Only what differs. The feature directory of Dec. 16, 2026 names the C8111, C8121 and C8455, not yet
the C8110L, C8235 and C8355 [31]; Cisco's FAQ promises all functions of the MX on every 8000
model [1].

| Function | MX67 to MX450 | 8000 | vMX | Z4 |
|---|---|---|---|---|
| Three or four active lines, 26.1 [16] | No | Yes, not the C8110L | No | No |
| Lines shared by both devices of a pair, 26.2 [37] | No | Yes | No | No |
| IPS | Yes | Yes | With 4 cores | No [3] |
| Malware protection (AMP) | Yes | Yes | No | Yes [3] |
| HTTPS inspection on the device, 26.2 | Yes | Yes | Unclear ‡ | No [38], [3] |
| VRFs, 26.1 | Yes | Yes | Yes | Yes [31] |
| Group tags (SGT): carried in the tunnel, set by port or VLAN | Yes | Yes | See below | Yes [39], [31] |
| Application-based path choice for the internet | Yes | Yes | No | No [31] |
| ThousandEyes agent, routed mode only | Yes | Yes § | No | No [40] |
| Web and WAN health (Meraki Insight) | Yes | From 26.2 | No | WAN and voice [41], [42] |
| 802.1X on LAN ports | MX67, MX68, MX75 | C8110L, C8111, C8121 | — | Yes [43] |
| Port profiles, 26.2.2 | No | Yes | No | No [44] |

‡ The feature directory lists the vMX [31], the sizing guide does not [3].
§ The setup guide names the C8111, C8121 and C8455 [40]; the FAQ has no restriction [1].

- **HTTPS inspection feeds only the IPS.** It needs a certificate that all clients trust, and it
  leaves out sessions with encrypted client hello [38].
- **802.1X on a LAN port is for one device**, without a VLAN from the RADIUS server [43]. It
  does not replace a switch with NAC.
- **Group tags on the vMX:** the directory lists it for the functions of MX 26.1 and 26.2, but not
  for the assignment by port and VLAN of 18.2 [31]. A vMX has no such ports.
- **BGP does not work in networks bound to a template** [33]; port profiles do not either [44].
- **IPv6 only as dual stack.** An MX does not run in a network with IPv6 alone [45].
- **No SCTP** through any MX [35].

## High availability

**Two devices of the same model, one active** (*warm spare*), by VRRP. One licence covers both
[37].

| Part | How |
|---|---|
| Hardware | Same model and same region variant. The pair needs no cable between the two, but a path through the switches in all VLANs [37] |
| Failure of the device | The spare takes over after 3 seconds without VRRP [37] |
| Failure of all lines | The active one gives up its role [37]. A line that is up but dead takes up to 5 minutes to be found [46] |
| Concentrator pair | Less than 30 seconds until the tunnels work again [37] |
| Addresses | One per device and line, and a third as virtual address. **A concentrator pair needs the virtual address** [9] |
| Sessions | With the virtual address the public address stays, and Cisco says that clients need not start their sessions again; without it they must [37]. Secure Client users connect again [47] |
| Synchronized | The DHCP leases [37]. Cisco names nothing else |
| Upgrade | One after the other, by the dashboard, 15 minutes apart [37] |

- **Active/active, from MX 26.2, 8000 models only:** the pair can use the lines of both devices at
  the same time. Each carrier then needs only one handoff [37]. The second device still does not
  add throughput.
- **Without it, each line goes to both devices**, over a switch or two carrier ports.
- **Two power supplies** only in the MX105, MX250, MX450, C8355 and C8455 [3]. The C8235 has
  one.
- **Data centers:** two hubs in two places protect better than a pair in one. The branches change
  to the next hub in 20 to 30 seconds [48].

**Cisco's failover times disagree.** The sizing guide says less than a second for tunnels and path
choice, and less than 5 seconds for a line, once the criteria are met [3]. The best practice
page says 30 to 40 seconds for tunnels, up to 30 seconds for path choice, and up to 300 seconds for
a line [48]. Design for the longer times, and test.

## Licensing

One model for the whole organization, subscription or co-termination, as in
[meraki-dashboard.md](meraki-dashboard.md#licensing). The 8000 takes both; its FAQ names no licence
per device [1].

| Tier | Model | Contains |
|---|---|---|
| Enterprise | Co-termination | Auto VPN, path choice, firewall, BGP, VRFs, high availability [32], [31] |
| Advanced Security | Co-termination | Adds IPS, malware protection, content filtering, rules by country, tags carried [32] |
| Secure SD-WAN Plus | Co-termination | Adds application-based path choice for the internet and breakout, health of web, WAN and voice, tags set by port or VLAN, ThousandEyes tests [32] |
| **Essentials** | Subscription | **Already has IPS, malware protection and content filtering** [41] |
| Advantage | Subscription | Adds what Secure SD-WAN Plus adds [41]; no free ThousandEyes tests [40] |

| Class | 8000 | MX and vMX |
|---|---|---|
| Small | C8110L, C8111, C8121 | MX67, MX68, vMX-S [41] |
| Medium | C8235 | MX75, MX85, vMX-M [41] |
| Large | C8355 | MX95, MX105, vMX-L [41] |
| Extra large | C8455 | MX250, MX450 [41] |

- **In a subscription, security is in the lower tier.** Under co-termination it costs a step. This
  often decides for the subscription.
- **Local breakout by address or port is in every tier.** Breakout by application needs Secure
  SD-WAN Plus or Advantage [32], [41].
- **The ThousandEyes agent** needs Advanced Security, Secure SD-WAN Plus or Advantage [40].
- **MX licences do not move to the 8000.** A replacement needs new ones [1].
- **vMX:** Enterprise or Advanced Security, or Essentials. There is no Advantage, and a vMX in a
  network keeps its product class there off Advantage [32], [41].
- **Z4:** Enterprise or Secure Teleworker; malware protection needs the higher one [32]. In a
  subscription, malware protection and content filtering need Advantage [42].
- **MG:** one tier [49]. It needs its own licence.
- **Mainland China:** no Meraki Insight, and with it no ThousandEyes agent [40].

## Open items

- **Tunnel limits of the C8110L, C8355 and C8455:** the documents differ; see [Data
  plane](#data-plane).
- **Failover times:** two Cisco pages differ by a factor of 30 or more; see [High
  availability](#high-availability).
- **HTTPS inspection:** no throughput figure, and unclear on the vMX.
- **IPS and VPN together, and rule sets above *Connectivity*:** no figure.
- **BGP peers and new sessions per second:** not published.
- **vMX-XL:** in the licence classes [41], but in no data sheet.
- **PoE of the C8355:** announced for a later 26.2 release; ask for the date.

## References

[1] "Cisco 8000 Series Secure Routers Frequently Asked Questions (FAQ)," Cisco Meraki Documentation,
    updated Nov. 13, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/Cisco_8000_Series_Secure_Routers_Frequently_Asked_Questions_(FAQ)
    (accessed 2026-12-26). Verification: the questions on switching the operating system, firmware
    and feature set, licences, transfer of licences, console and management ports, post-quantum
    cryptography, ThousandEyes and Meraki Insights.

[2] "MX Family Data Sheet," Cisco, updated Nov. 9, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/security/meraki-cloud-managed-security-appliances/mx-family-ds.html
    (accessed 2026-12-26). Verification: "Models and configurations" (one table per form factor,
    with notes 1 and 2); the sections on PoE, Wi-Fi and cellular; "Warranty with next-day advance
    replacement".

[3] "MX Sizing Guide and Principles," Cisco Meraki Documentation, updated Nov. 10, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Architectures_and_Best_Practices/MX_Sizing_Guide_%26_Principles
    (accessed 2026-12-26). Verification: "Portfolio Capabilities"; "Use Case Recommendations"
    (devices, routes); "Feature Specific Data" (tunnels, remote users, failover); "Flow and Session
    Data" with the note on IDS/IPS; "Performance Data" with the test conditions; "Performance Impact
    Breakdown".

[4] "Cisco C8235-G2-MX Datasheet," Cisco Meraki Documentation, updated Nov. 20, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/Cisco_C8235-G2-MX_Datasheet
    (accessed 2026-12-26). Verification: "Models" (ports, PoE); "Performance Specifications"; "Power
    Specifications" (optional 230 W supply, PoE on ports 6 and 7).

[5] "End-of-Sale and End-of-Life Announcement for the Cisco MX67C and MX68CW," Cisco, updated Aug.
    28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/products/collateral/security/meraki-cloud-managed-security-appliances/mx67c-mx68cw-eol.html
    (accessed 2026-12-26). Verification: Table 1 (dates); Table 2 (replacement products).

[6] "Meraki End-of-Life (EOL) Products and Dates," Cisco Meraki Documentation, updated Nov. 5, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/End-of-Life_Notices/Meraki_End-of-Life_(EOL)_Products_and_Dates
    (accessed 2026-12-28). Verification: the tables for MX, vMX, Z and MG.

[7] "Product Firmware Version Restrictions," Cisco Meraki Documentation, updated Dec. 23, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Firmware_Upgrades/Product_Firmware_Version_Restrictions
    (accessed 2026-12-28). Verification: the tables "Cisco Secure Router" and "MX" (minimum and
    maximum firmware) and the notes below them.

[8] "Passthrough Mode on the MX Security Appliance and Z-series Teleworker Gateway," Cisco Meraki
    Documentation, updated Sep. 17, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Passthrough_Mode_on_the_MX_Security_Appliance_and_Z-series_Teleworker_Gateway
    (accessed 2026-12-26). Verification: "Configuration Differences".

[9] "VPN Concentrator Deployment Guide," Cisco Meraki Documentation, updated Sep. 15, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Deployment_Guides/VPN_Concentrator_Deployment_Guide
    (accessed 2026-12-26). Verification: "One-Armed Concentrator"; "Public IP assignment"; "Uplink
    IPs" (virtual IP required); "Upstream Considerations", "Routing".

[10] "Auto VPN Hub Deployment Recommendations," Cisco Meraki Documentation, updated Apr. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Auto_VPN_Hub_Deployment_Best_Practices/Auto_VPN_Hub_Deployment_Recommendations
    (accessed 2026-12-28). Verification: "Datacenter Hub Deployment", "Summary"; the tunnel counts
    for hub and spoke and for full mesh; "Global Configuration" (dedicated hubs); "MX Hub Sizing"
    (voice).

[11] "Introduction to IOS XE Based Secure Routers Managed by Dashboard," Cisco Meraki Documentation,
    updated Oct. 12, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Introduction_to_IOS_XE_Based_Secure_Routers_Managed_by_Dashboard
    (accessed 2026-12-26). Verification: "Functionality Overview".

[12] "Z4 Datasheet," Cisco Meraki Documentation, updated Sep. 30, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Z-Series_Teleworker_Gateways/Product_Information/Z4_Datasheet
    (accessed 2026-12-26). Verification: "Context and Comparisons"; the interface tables;
    "Physical".

[13] "Z4C Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Z-Series_Teleworker_Gateways/Product_Information/Z4C_Datasheet
    (accessed 2026-12-26). Verification: "Context and Comparisons" (CAT12 LTE modem); "Physical".

[14] "MX67 and MX68 Datasheet," Cisco Meraki Documentation, updated May 29, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/MX67_and_MX68_Datasheet
    (accessed 2026-12-26). Verification: "WAN Interface" and "LAN Interface" (convertible port of
    the MX67).

[15] "C8110L-G2-MX Datasheet," Cisco Meraki Documentation, updated Nov. 13, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/C8110L-G2-MX_Datasheet
    (accessed 2026-12-26). Verification: "Hardware Features"; "WAN Interfaces"; "Physical
    Specifications".

[16] "How to Configure MultiWAN Uplinks on Supported MX Appliances," Cisco Meraki Documentation,
    updated Dec. 1, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/How_to_Configure_MultiWAN_Uplinks_on_Supported_MX_Appliances
    (accessed 2026-12-26). Verification: "Requirements for Multi-Uplink" (models, port mapping);
    "Requirements for Backup Uplink"; the sections on VPN behavior on WAN 3 and 4.

[17] "MX85 Datasheet," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/MX85_Datasheet
    (accessed 2026-12-26). Verification: "Interfaces"; "LAN Interface" (8 × RJ45, 2 × SFP).

[18] "C8355-G2-MX Datasheet," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/C8355-G2-MX_Datasheet
    (accessed 2026-12-26). Verification: "Throughput and Capabilities" (recommended tunnels);
    "Interfaces" and "Physical" (PoE in a later 26.2 release).

[19] "C8455-G2-MX Datasheet," Cisco Meraki Documentation, updated Oct. 19, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/C8455-G2-MX_Datasheet
    (accessed 2026-12-26). Verification: "Interfaces"; "Physical".

[20] "WAN Behavior on MX75/85/95/105," Cisco Meraki Documentation, updated Sep. 15, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/WAN_Behavior_on_MX75%2F%2F85%2F%2F95%2F%2F105
    (accessed 2026-12-26). Verification: "Physical Interfaces"; the truth tables; "Timing of
    Interface Decision".

[21] "MX Layer 2 Functionality," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/MX_Layer_2_Functionality
    (accessed 2026-12-26). Verification: "Spanning Tree Protocol (STP)"; "LACP and Link
    Aggregation".

[22] "C8111-C-G2-MX, C8121-W-G2-MX, and C8121-CW-G2-MX Datasheet," Cisco Meraki Documentation,
    updated Dec. 1, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/C8111-C-G2-MX%2C_C8121-W-G2-MX%2C_and_C8121-CW-G2-MX_Datasheet
    (accessed 2026-12-26). Verification: "Wireless Interfaces" (Wi-Fi, SIM cards, antennas);
    "Product Category and Certifications" (5G and LTE category).

[23] "Z4C Installation Guide," Cisco Meraki Documentation, updated Sep. 24, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Z-Series_Teleworker_Gateways/Install_and_Get_Started/Z4C_Installation_Guide
    (accessed 2026-12-26). Verification: the steps to insert the SIM card (one nano SIM).

[24] "MG41/41E Technical Specifications," Cisco Meraki Documentation, updated Dec. 1, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Cellular/Product_Information/Overviews_and_Datasheets/MG41%2F%2F41E_Datasheet
    (accessed 2026-12-26). Verification: "Physical Specifications" (category, data rate, SIM slots).

[25] "MG52/52E Technical Specifications," Cisco Meraki Documentation, updated Dec. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Cellular/Product_Information/Overviews_and_Datasheets/MG52%2F%2F52E_Technical_Specifications
    (accessed 2026-12-26). Verification: "Overview" and "Features" (IP67, non-Meraki devices); "Use
    Cases" (high availability uplink); "Physical Specifications" (power, data rates, SIM slots,
    eSIM).

[26] "FAQ: USB Modem Deprecation of Support," Cisco Meraki Documentation, updated Apr. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Compatibility_and_Firmware/FAQ%3A_USB_Modem_Deprecation_of_Support
    (accessed 2026-12-26). Verification: "Overview".

[27] "MX and Z-Series Wireless Settings," Cisco Meraki Documentation, updated Sep. 22, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/Z-Series_Teleworker_Gateways/Design_and_Configure/MX_and_Z-Series_Wireless_Settings
    (accessed 2026-12-26). Verification: the notes at the top (four SSIDs, authentication methods,
    no wireless in passthrough mode); "Adding a Z-Series or Wireless MX to a Wireless Network or
    Mesh"; "WiFi 6 SSID Configurations".

[28] "MX75 Datasheet," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Overviews_and_Datasheets/MX75_Datasheet
    (accessed 2026-12-26). Verification: the list of ports under "Features" (LAN ports with PoE+).

[29] "vMX Comparison Datasheet," Cisco Meraki Documentation, updated Sep. 30, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Install_and_Get_Started/Installation_Guides/vMX_Comparison_Datasheet
    (accessed 2026-12-26). Verification: both tables (features, unsupported features, instances per
    cloud).

[30] "vMX Setup Guide for ESXI," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Install_and_Get_Started/Installation_Guides/vMX_Setup_Guide_for_ESXI
    (accessed 2026-12-26). Verification: the table of cores and memory; "ESXi Pre-Requisites"; the
    note on compatibility.

[31] "Security and SD-WAN (MX,Z) Features Directory," Cisco Meraki Documentation, updated Dec. 16,
    2026. [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Security_and_SD-WAN_(MX%2CZ)_Features_Directory
    (accessed 2026-12-28). Verification: the tables for MX 26.2.X, 26.1.X, 19.1.X and 18.2.X
    (platforms and licence per function).

[32] "Meraki MX/Z Security and SD-WAN Licensing," Cisco Meraki Documentation, updated Dec. 3, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Co-Termination_Licensing/Meraki_MX%2F%2FZ_Security_and_SD-WAN_Licensing
    (accessed 2026-12-28). Verification: "Features by License Option"; "Teleworker Gateway License
    Breakdown"; "Virtual MX (vMX) License Breakdown".

[33] "Border Gateway Protocol (BGP)," Cisco Meraki Documentation, updated Nov. 1, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Border_Gateway_Protocol_(BGP)
    (accessed 2026-12-26). Verification: "Overview" (templates, routed mode); "Platform Sizing
    Considerations"; "iBGP"; "eBGP".

[34] "Using OSPF to Advertise Remote VPN Subnets," Cisco Meraki Documentation, updated Sep. 18,
    2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Using_OSPF_to_Advertise_Remote_VPN_Subnets
    (accessed 2026-12-26). Verification: the notes at the top.

[35] "MX Routing Behavior," Cisco Meraki Documentation, updated Dec. 21, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/MX_Routing_Behavior
    (accessed 2026-12-26). Verification: "Static Routes" (500); "Important Considerations Regarding
    SCTP Traffic".

[36] "VRF for WAN Appliances," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/VRF_for_WAN_Appliances
    (accessed 2026-12-26). Verification: "Requirements and Limitations"; the note on OSPF under
    "Dynamic Routes".

[37] "MX Warm Spare - High-Availability Pair," Cisco Meraki Documentation, updated Dec. 11, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Deployment_Guides/MX_Warm_Spare_-_High_Availability_Pair
    (accessed 2026-12-26). Verification: "MX High Availability Overview" (licence, same model);
    "VRRP Heartbeats"; "Active/Passive" and "Active/Active High Availability (HA) Mode"; "Failure
    Detection"; "Requirements and Best Practices"; "Firmware Upgrade Behavior".

[38] "HTTPS Inspection," Cisco Meraki Documentation, updated Oct. 15, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Content_Filtering_and_Threat_Protection/HTTPS_Inspection
    (accessed 2026-12-26). Verification: "Overview"; "Requirements and Limitations".

[39] "Adaptive Policy for MX/Z Platforms," Cisco Meraki Documentation, updated Nov. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_for_MX%2F%2FZ_Platforms
    (accessed 2026-12-28). Verification: the table of SGT functions with minimum firmware and
    licence.

[40] "Meraki MX ThousandEyes Configuration Guide," Cisco Meraki Documentation, updated Sep. 10,
    2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/Product_Information_and_Configuration/Meraki_MX_ThousandEyes_Configuration_Guide
    (accessed 2026-12-26). Verification: "Solution Requirements" (models, NAT mode, licences,
    regions, China).

[41] "Subscription - MX Licensing," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online].
    Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MX_Licensing
    (accessed 2026-12-28). Verification: the tables of product classes; "Features Highlights" with
    the notes (Meraki Insight on the 8000 from 26.2; vMX without Advantage).

[42] "Subscription - Z Licensing," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online].
    Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_Z_Licensing
    (accessed 2026-12-28). Verification: the feature table.

[43] "MX Access Policies (802.1X)," Cisco Meraki Documentation, updated Nov. 10, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Access_Control/MX_Access_Policies_(802.1X)
    (accessed 2026-12-26). Verification: "Overview" (models); the notes on dynamic VLAN assignment
    and single-host authentication.

[44] "Secure Router Ports Tab and Port Profiles Configuration Guide," Cisco Meraki Documentation,
    updated Oct. 13, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Secure_Router_Ports_Tab_and_Port_Profiles_Configuration_Guide
    (accessed 2026-12-26). Verification: "Prerequisites and Limitations".

[45] "IPv6 Support on MX Security & SD-WAN Platforms - Core Fundamentals," Cisco Meraki
    Documentation, updated Dec. 23, 2026. [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Product_Information/Compatibility_and_Firmware/IPv6_Support_on_MX_Security_%26_SD-WAN_Platforms_-_Core_Fundamentals
    (accessed 2026-12-26). Verification: the note that an MX cannot function in a native IPv6-only
    environment.

[46] "Connection Monitoring for WAN Failover," Cisco Meraki Documentation, updated Oct. 2, 2026.
    [Online]. Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/Connection_Monitoring_for_WAN_Failover
    (accessed 2026-12-26). Verification: "Connection Monitoring Test Process" (about five minutes
    for a soft failure).

[47] "AnyConnect on the MX Appliance," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online].
    Available:
    https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Client_VPN/AnyConnect_on_the_MX_Appliance
    (accessed 2026-12-26). Verification: the note on stateless high availability and WAN failover.

[48] "Meraki Auto VPN General Best Practices," Cisco Meraki Documentation, updated Sep. 17, 2026.
    [Online]. Available:
    https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Auto_VPN_General_Best_Practices
    (accessed 2026-12-28). Verification: "Failover Times".

[49] "Subscription - MG Licensing," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online].
    Available:
    https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MG_Licensing
    (accessed 2026-12-28). Verification: "MG Product Class and Hardware"; "Features Highlights"
    (Essentials only).

# HPE Aruba Networking Campus WLAN

**Scope: HPE Aruba Networking gateways, controllers and access points on sale, checked Dec. 5,
2026.** The file covers the 9000, 9100 and 9200 gateways, the Mobility Controller Virtual
Appliance, and the access points on HPE's access point portfolio page [1]: the 7xx (Wi-Fi 7)
and 5xx and 6xx (Wi-Fi 6 and 6E) series for campus, hospitality, outdoor, hardened and
hazardous locations. It lists the controllers and groups the access points as set out in
[network-design.md](../../scenarios/network-design.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. It then describes how the AOS-10 WLAN works, up to
AOS 10.8 (checked Dec. 23, 2026): gateway clusters, latency, high availability, forwarding, roaming,
policy, RF, power saving, location, IoT, service discovery, security and application experience. See
the [HPE hub](hpe.md) for other product lines; the switches are in
[aruba-campus-switch.md](aruba-campus-switch.md), the campus solution in
[aruba-campus-solution.md](aruba-campus-solution.md), and the gateway subscriptions in
[aruba-central.md](aruba-central.md#licensing).

A series is listed when the portfolio page shows it [1], and its values come from the series'
QuickSpecs. The hazardous-location (EX) models are listed in the outdoor tables, each after its
base series. Left out:

- 710 series (AP-714, AP-715): Central supports it from AOS 10.8.2.0 [104], but no published
  specifications were found; see [Open items](#open-items).
- 500R and 600R remote access points: desktop units for remote work and small branches [1].
- The 7200 (7205, 7210, 7220, 7240XM, 7280) and 7000 (7005, 7008, 7010, 7024, 7030) Mobility
  Controllers: their QuickSpecs are retired, and the products in them "are now considered
  obsolete and are no longer available for sale" [32], [33]. The gateways and controllers page
  no longer shows them [2], and the 9200 replaces the 7210, 7220 and 7240XM [3]; HPE names no
  successor for the 7280 [3], [32].
- HPE Networking Instant On, a separate line (see the [HPE hub](hpe.md)), and the HPE Juniper
  Networking (Mist) access points, which are not on the HPE Aruba Networking portfolio page [1]
  and are listed in the same hub.

No series on the portfolio page is a zero-roaming system (one radio set feeding many rooms
through antenna units) [1], so this file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection).

## Software trains

| Train | Control | Access points | Gateways and controllers |
|---|---|---|---|
| AOS-10 | HPE Aruba Networking Central; gateways for tunnelled traffic and policy [4], [2] | Every model listed here except the 670EX models, from AOS 10.3 (Wi-Fi 6) to 10.8 (740, 760, 720H) [35]. The only train in the Wi-Fi 7 QuickSpecs [4], [5], [6], [7], [8], [9] | 9000, 9100, 9200 [3], [10], [11] |
| AOS-8 | Mobility Conductor with controllers (hardware gateways in AOS-8 mode or the virtual appliance) [2] | Every series here except the 720H: Wi-Fi 7 from 8.13.3.0, the 670 and 600H from 8.12 (AP-674: 8.13.3), the other Wi-Fi 6 and 6E series from 8.4 to 8.11 [37]. The Wi-Fi 6 and 6E QuickSpecs name AOS-8 too [12], [13], [14], [15], [16], [17], [18], [19], [20], [21], [22], [23], [24], [25], [26], [27], [28] | 9200, 9106, 9004, 9012 [3], [10], [11]; Mobility Controller Virtual Appliance [29] |
| AOS-8 Instant | An AP-hosted controller; see [Access controllers](#access-controllers) | Every series here except the 720H; Wi-Fi 7 from 8.13.3.0 [36] | None |

The 720H is on neither AOS-8 list [37], [36]: it runs AOS-10, and the AP-723H can also be
managed by HPE Mist, from Mist release 16.x [8].

## Access controllers

Train gives the train the row's figures belong to; a gateway that runs both has a row for each.
K is as in the QuickSpecs (the 9240's 2K APs are 2,048 [3]). Forwarding is firewall throughput.
Ordered by the number of APs.

| Controller | Train | Max APs | Max users | Forwarding | Ports |
|---|---|---|---|---|---|
| 9240 | AOS-10 | 4K; 8K Silver; 16K Gold licence (cluster of 6: 8K to 32K) | 32K; 48K; 64K | 20; 30; 40 Gbps | 4 × 25G SFP28, expansion slot, RJ45 management [3] |
| 9114 | AOS-10 | 4K (cluster of 6: 8K) | 10K | 20 Gbps | 4 × 10G SFP+, 4 × 1G SFP/copper combo, expansion slot [10] |
| 9240 | AOS-8 | 512; 1K Silver; 2K Gold licence | 16K; 24K; 32K | 20; 30; 40 Gbps | As above [3] |
| 9106 | AOS-10 | 2K (cluster of 6: 4K) | 8K | 10 Gbps | 2 × 10G SFP+, 2 × 1G SFP/copper combo [10] |
| Mobility Controller Virtual Appliance | AOS-8 | 10 to 1,000 by licence (MC-VA-10 to MC-VA-1K) | 16,000 | Not stated | Virtual NICs; VMware ESXi and other hypervisors [29] |
| 9012 | AOS-10 | 256 (cluster of 4: 768) | 2K | 6 Gbps | 12 × GE, 6 with PoE+ [11] |
| 9106 | AOS-8 | 256 | 8K | 10 Gbps | As above [10] |
| 9004, 9004-LTE | AOS-10 | 128 (cluster of 4: 512) | 2K | 4 Gbps | 4 × GE; 9004-LTE adds 4G cellular [11] |
| 9012 | AOS-8 | 64 (32 before AOS 8.12) | 2K | 6 Gbps | As above [11] |
| 9004 | AOS-8 | 32 (9004-LTE: not supported) | 2K | 4 Gbps | As above [11] |

The 9114 does not run AOS-8 [10]. Four MC-VA-1K instances scale to 4,000 APs and 64,000
clients, six to 6,000 and 96,000 [29]. **Mobility Conductor** manages the
AOS-8 controllers of a large campus and is not a controller row [2]. Only the virtual appliance
(MCR-VA) is still sold: the hardware models (MCR-HW-1K, 5K and 10K) are off sale, and HPE names the
virtual ones as their replacement [39]; for the date see [Open items](#open-items).

**Native AC.** None listed. HPE's gateways and controllers page names gateways, the virtual
Mobility Controller and Mobility Conductor, and no switch that hosts the controller role [2]. The
CX switches stay on the wired side. In a NetConductor fabric, the WLAN-Aggregation Stub persona
(CX 6300, 6400, 8100, 8360) terminates static VXLAN tunnels from each Mobility Gateway, hosts
the distributed default gateway for wireless clients and carries the gateway's role and segment
into the BGP EVPN fabric; onboarding, authentication and policy stay on the gateway cluster
[34]. The personas per series are in [aruba-campus-switch.md](aruba-campus-switch.md).

**AP-hosted controller.** Instant (AOS-8 Instant): one AP of a cluster acts as the virtual
controller for the others, with no gateway or controller appliance. HPE recommends splitting a
network of more than 128 Instant APs into smaller virtual controller networks with Layer-3
mobility between them [30]. The Instant release notes list every AP series in this file except
the 720H: the Wi-Fi 7 series (760, 750, 740, 730, 720) from Instant 8.13.3.0, the 670 and its EX
models and the 600H from 8.12, the other Wi-Fi 6 and 6E series from 8.4 to 8.11 [36]. The
Wi-Fi 7 QuickSpecs name AOS-10 only [4], [5], [6], [7], [9], and the 670 QuickSpecs names no
release [31]. The release notes leave out the AP-565EX, AP-567EX, AP-575EX and AP-577EX, whose
QuickSpecs name InstantOS [25], [27].

**Cloud management.** In AOS-10, HPE Aruba Networking Central is the control layer for the
access points and gateways [4]; a gateway adds tunnelled forwarding and policy enforcement
[2], [3].

### Gateway clusters

AOS-10 gateways work in clusters. A cluster forms by itself from the gateways of one Central group
(or one group and site), or by hand [47]. Clients and access points per gateway and cluster are in
[aruba-campus-solution.md](aruba-campus-solution.md#fabric-scale).

- **Size.** At most 4 nodes of the 9000 series, 6 of the 9100 or 9200 [45].
- **One model per cluster.** Mixed models are meant for a migration only: the smaller limit applies,
  and the capacity left after a failure is hard to predict [45].
- **Plan to 80 percent** of the published numbers, then add nodes for redundancy. Added nodes
  carry traffic too [43].
- **Access points and clients are both limits.** More nodes stop adding capacity at the cluster
  maximum: two nodes already reach the maximum number of access points on the 9100 and 9200 [43].
- **Tunnels count when wired users are tunnelled.** An access point takes five per gateway; each
  tunnelled switch port takes one per gateway. Access points alone never exceed the limit [43].
- **MultiZone.** Different WLANs can end on different clusters, guests in a DMZ for example. Each
  access point then counts in every cluster, and can reach 12 gateways in all [43]. It needs the
  Advanced subscription [41].
- **Connection.** Attach the gateways at Layer 2 to a redundant switch pair, by LACP on at least two
  ports [43]. The switch pair, not the gateway, is the clients' default gateway [60]. Every client
  VLAN must reach every node, or clients on the node that lacks it lose their traffic [47].

### Latency

| Path | Figure | Source |
|---|---|---|
| Access point to gateway | None stated; see [Open items](#open-items) | [42], [43], [47] |
| Between gateways of a cluster | None stated. A node is declared failed after 900 ms without a heartbeat; HPE recommends 2,000 ms with port channels | [47] |
| Key fetch for an 802.11r roam | Less than 100 ms, too short for the cloud | [51] |

**Where the tunnel from access point to gateway may run** [41]:

| Path | Position |
|---|---|
| Campus LAN, dark fiber, Metro Ethernet with frames of 1,518 bytes or more | Supported; 1 Gbps or more recommended |
| Private WAN such as MPLS | Not tested; ask HPE |
| Internet, VPN included | Not supported for campus access points |

### High availability

**Gateway failure inside a cluster.** Each client and each access point has an active and a standby
gateway, and the client's state is copied to the standby. The clients stay connected and are not
authenticated again [46]. A second failure before the cluster has rebalanced disconnects the clients
it hits [60].

**Loss of the whole cluster.** A WLAN can name a secondary cluster [48]:

| Step | Time |
|---|---|
| Detect that all primary gateways are gone | About 60 s |
| Turn the WLAN off, so that clients ask for a new address | 60 s |
| Return to the primary, if preemption is on | After it has been up for 5 minutes, with another 60 s off |

So plan for about two minutes without service. The secondary cluster needs the same VLANs and at
least the same capacity [48].

**Upgrades.** Live Upgrade restarts gateways one by one and access points in groups that are not
neighbours, so clients can move [53]. It needs the Advanced subscription on the access points [41].
The default upgrade type is *Standard*, which restarts all devices of the group together [53].
Gateways and access points may run different releases [46]; HPE recommends the same one [60].

**When Central cannot be reached,** traffic, existing clusters, tunnels and policy continue [50]:

| Function | What happens |
|---|---|
| New clients, own RADIUS server | Join, if the server can be reached [50] |
| New clients, Central's cloud authentication | Cannot join [50], unless cached; see [Endpoint authentication](#endpoint-authentication) |
| Fast roaming | Depends on the release; see the next table |
| AirMatch | Channels and power stay; an access point still reacts to radar and noise [50] |
| ClientMatch | No steering [50] |
| AirGroup | Access points answer from their last copy; changes wait for Central [111] |
| Tunnels | Stay up, and come back after a restart; none for new devices [50] |
| Rogue detection | Keeps its state, but lost if the access point restarts; no containment and no alerts [50] |
| Location, monitoring, configuration, upgrades, new devices | Stop [50], [51] |

**Fast roaming without Central** (Central On-Premises 3.0.4.0 guide) [51]:

| WLAN | Before AOS 10.8 | AOS 10.8 and later |
|---|---|---|
| Tunnelled | New clients, and moves beyond the neighbouring access points, authenticate in full | 802.11r continues for all clients: the gateway cluster keeps the keys |
| Bridged | The same | 802.11r continues if local key fetch was turned on beforehand; it is off by default |
| Either, with OKC | Full authentication in some roams | Unchanged |

- **What this means.** A campus that must roam without Central wants AOS 10.8, tunnelled WLANs and
  802.11r, not OKC. The gateway key store is on by default from 10.8.0.0 [51]. The cloud
  documents do not describe this yet; see [Open items](#open-items).
- **Authentication cache.** See [Endpoint authentication](#endpoint-authentication).

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi): Wi-Fi standard,
then form factor, then maximum rate, highest first. The rate class is BE (Wi-Fi 7) or AX
(Wi-Fi 6 and 6E) followed by the maximum aggregate rate the QuickSpecs gives, in Mbps.

- **Rate class**: the highest aggregate rate the QuickSpecs gives in any shipping radio mode.
  Where it has a rate table, that table, not the rounded overview figure (8.9 Gbps for the 740,
  9 Gbps in its overview). A mode the QuickSpecs marks "Feature available in a future software
  release" does not set the class; its rate follows in brackets, BE18700 (BE28800). Where the
  QuickSpecs gives per-radio rates only (AP-723H, AP-721H), the series data sheet's peak rate.
- **Radios**: band and MIMO per radio in the default mode. "6" marks a 6 GHz radio; brackets
  give its widest channel, and in the Wi-Fi 6 tables that of each 5 GHz radio, from the
  QuickSpecs' per-radio rate lines, which name the width (EHT160, HE80).
- **Modes**: the other radio modes; empty = one band plan.
- **Uplink**: the AP's network ports. Match the fastest one to the switch access speed. Wall
  plates add downlink ports for the room, which are not uplinks.
- **PoE**: the lowest PoE class at which the QuickSpecs runs every radio with all its chains
  and every network port; USB, PoE-out and IoT are not counted. Notes under each table give
  the cuts at lower classes, with IPM (intelligent power monitoring) off, as the QuickSpecs
  states them.
- **Max W**: the worst-case PoE power the QuickSpecs gives for that class, without USB unless
  that class powers USB. ◊: higher than the class delivers at the AP (13.9 W for 802.3af, 25.5
  W for 802.3at, 40 W for 802.3bt Class 5, 51 W for Class 6 [4]); the QuickSpecs states no cut
  beyond USB at that class. See [Open items](#open-items).
- **Antennas**: Omni and Directional = built-in; External = antenna connectors.
- **IP**: ingress protection rating, outdoor tables only.
- **Temp °C**: operating temperature; outdoor models with full solar loading, as the QuickSpecs
  gives it.
- **Bluetooth**: the BLE version; "5.4 (6)" = BLE 5.4, BLE 6 after a software update.
- **IoT radios**: radios built in besides BLE. 802.15.4, the radio standard the QuickSpecs
  names for Zigbee. "Shared" = one IoT radio that runs BLE or 802.15.4, not both. The GNSS
  receiver is not counted.
- **IoT expansion**: the USB host port for an added IoT module, with the most power it
  supplies; None = no USB host port (a USB-C console port does not count).

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE18700 (BE28800) [4] | AP-755 | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G or dual-6G (future release) | 2 × 10GE RJ45 | 802.3bt Class 6 | 51 | Omni | 0 to 50 | 5.4 † | 802.15.4 (second IoT radio: BLE or 802.15.4) | 2 × USB 2.0, 10 W total |
| BE18700 (BE28800) [4] | AP-754 | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G or dual-6G (future release) | 2 × 10GE RJ45 | 802.3bt Class 6 | 51 | External | 0 to 50 | 5.4 † | 802.15.4 (second IoT radio: BLE or 802.15.4) | 2 × USB 2.0, 10 W total |
| BE9300 (BE14400) [5] | AP-735 | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | Dual-5G or dual-6G (future release) | 2 × 5GE RJ45 | 802.3at | 24 | Omni | 0 to 50 | 5.4 | 802.15.4 (second IoT radio: BLE or 802.15.4) | 2 × USB 2.0, 10 W total |
| BE9300 (BE14400) [5] | AP-734 | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | Dual-5G or dual-6G (future release) | 2 × 5GE RJ45 | 802.3at | 24 | External | 0 to 50 | 5.4 | 802.15.4 (second IoT radio: BLE or 802.15.4) | 2 × USB 2.0, 10 W total |
| BE8900 [6] | AP-745 | 2.4 2×2 · 5 4×4 · 6 4×4 (160 MHz) |  | 5GE RJ45 | 802.3at | 26 ◊ | Omni | 0 to 40 ‡ | 5.4 (shared) | 802.15.4 (shared) | USB 2.0, 10 W |
| BE4700 [7] | AP-725 | 2.4 2×2 · 5 2×2 · 6 2×2 (160 MHz) |  | 2.5GE RJ45 | 802.3af | 17.1 ◊ | Omni | 0 to 40 | 5.4 (shared) | 802.15.4 (shared) | USB 2.0, 5 W |

The AP-754 and AP-755 run without restriction on 802.3bt Class 6 or on two 802.3at sources. On
one Class 5 source they drop to 2×2 and turn off the second port and USB; on one 802.3at
source they also lower transmit power by 3 dB. 802.3af is not supported, except for staging
[4]. The AP-734 and AP-735 run without restriction on 802.3bt Class 5 (36 W with USB); on
802.3at they turn off USB; 802.3af gives staging only [5]. The AP-745 runs without restriction
on 802.3bt Class 6 (36 W with USB), turns off USB on 802.3at, and does not support 802.3af [6].
The AP-725 runs without restriction on 802.3at (22.8 W with USB) and turns off USB on 802.3af
[7]. The 750's and 730's 5 GHz radios reach 160 MHz, the 740's and 720's 80 MHz [4], [5],
[6], [7].

† The 750 QuickSpecs names "Bluetooth 6" in its features and BLE 5.4 in its technical
specifications [4]; the table gives the specification.
‡ The 740 QuickSpecs gives "0°C to +40°C/+32°F to +131°F"; +131 °F is +55 °C [6].

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE9300 [8] | AP-725H | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 5GE RJ45; 4 × GE downlinks, 2 with PoE-out | 802.3af | 10.76 | Directional | 0 to 40 | 5.4 (6) | 802.15.4 | USB 2.0, 5 W |
| BE4700 [38] | AP-723H | 2.4 2×2 · 5 2×2 · 6 2×2 (160 MHz) |  | 2.5GE RJ45; 2 × GE downlinks | 802.3af | 9.78 | Directional | 0 to 40 | 5.4 (6) | 802.15.4 | USB 2.0, 5 W |
| BE3200 [38] | AP-721H | 2.4 2×2 · 5 or 6 2×2 (6: 160 MHz) |  | GE RJ45; GE downlink | 802.3af | 5.64 | Directional | 0 to 40 | 5.4 (6) | 802.15.4 | None |

With IPM off, the AP-725H on 802.3af turns off USB and PoE-out; on 802.3at it runs either USB
or Class 3 PoE-out on its first downlink; on 802.3bt Class 6 it runs both, at up to 46.88 W
(Class 4 PoE-out). The AP-723H turns off USB on 802.3af [8]. The 5 GHz radio is 160 MHz on the
AP-725H and 80 MHz on the others [8].

The QuickSpecs gives 9.3 Gbps for the series, the sum of the AP-725H's radios (688 Mbps, 2.8
Gbps, 5.8 Gbps); for the AP-723H and AP-721H it gives per-radio rates only (344 Mbps, 1.4 Gbps,
2.8 Gbps), and the AP-721H's second radio works in either 5 or 6 GHz [8]. Their rate classes come
from the AP720H data sheet, which gives a maximum peak data rate of 4.7 Gbps for the AP-723H and
3.2 Gbps for the AP-721H [38].

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BE5760 [9] | AP-765, AP-763 | Two 2×2 radios on two of 2.4, 5 and 6 (6: 160 MHz) | Single-radio 4×4: 5 (80 MHz) or 6 (160 MHz) | 5GE RJ45 | 802.3at | 25.5 | Omni or directional, set in software | IP66/IP67; AP-763 indoor only | −40 to 65 with solar cover; AP-763 −40 to 55 | 5.4 | 802.15.4 (second IoT radio: BLE or 802.15.4) | USB-C, 10 W |
| BE5760 [9] | AP-765EX (hazardous location) | Two 2×2 radios on two of 2.4, 5 and 6 (6: 160 MHz) | Single-radio 4×4: 5 (80 MHz) or 6 (160 MHz) | 5GE RJ45 | 802.3at | 25.5 | Omni or directional, set in software | IP66/IP67 | −40 to 65 with solar cover | 5.4 | 802.15.4 (second IoT radio: BLE or 802.15.4) | USB-C, 10 W |
| BE4320 [9] | AP-764 | Two 2×2 radios on two of 2.4, 5 and 6 (6: 160 MHz) |  | 5GE RJ45 | 802.3at | 25.5 | External | IP66/IP67 | −40 to 65 with solar cover | 5.4 | 802.15.4 (second IoT radio: BLE or 802.15.4) | USB-C, 10 W |

The 760 runs without restriction on 802.3bt Class 5 (34.5 W); on 802.3at it turns off USB-C;
802.3af gives staging only [9]. The QuickSpecs' rate table gives 5.76 Gbps for the single-radio
4×4 6 GHz mode and 4.32 Gbps for 5 and 6 GHz at 2×2; the AP-764 does not support the 4×4 mode
[9]. The AP-765EX is Class 1 Division 2, ATEX Zone 2 and IECEx certified [9].

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX7800 [12] | AP-655, AP-654 | 2.4 4×4 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz) |  | 2 × 5GE RJ45 | 802.3at | 40.3 ◊ | Omni (AP-655), External (AP-654) | 0 to 50 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX5370 [16] | AP-555 | 2.4 4×4 · 5 8×8 (160 MHz) | Tri-radio: 2.4 4×4 · 5 4×4 · 5 4×4 (160 MHz) | 2 × 5GE RJ45 | 802.3bt Class 5 or 2 × 802.3at | 38.2 | Omni | 0 to 50 | 5 | 802.15.4 | USB 2.0, 5 W |
| AX3900 [13] | AP-635, AP-634 | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 2 × 2.5GE RJ45 | 802.3at | 23.8 | Omni (AP-635), External (AP-634) | 0 to 50 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX3600 [14] | AP-615 | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 2.5GE RJ45 | 802.3af | 14.7 ◊ | Omni | 0 to 50 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX2970 [17] | AP-535, AP-534 | 2.4 4×4 · 5 4×4 (160 MHz, 2×2) |  | 2 × 5GE RJ45 | 802.3bt Class 5 or 2 × 802.3at | 26.4 | Omni (AP-535), External (AP-534) | 0 to 50 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX2690 [18] | AP-515, AP-514 | 2.4 2×2 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 20.8 | Omni (AP-515), External (AP-514) | 0 to 50 | 5 | 802.15.4 | USB 2.0, 5 W |
| AX1490 [19] | AP-505, AP-504 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 | 802.3af | 11.0 | Omni (AP-505), External (AP-504) | 0 to 50 | 5 | 802.15.4 | USB 2.0, 5 W |
| AX1490 [20] | AP-503 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 | 802.3af | 10.9 | Omni | 0 to 40 |  |  | USB 2.0, 0.5 W (BLE and Zigbee dongle) |

The AP-654 and AP-655 run without restriction on 802.3bt Class 5 or two 802.3at sources and
turn off USB on one 802.3at source; 802.3af is not supported [12]. The AP-634 and AP-635 turn
off USB on 802.3at; 802.3af is not supported [13]. The AP-615 turns off USB on 802.3af [14].
On one 802.3at source the AP-555 turns off USB and its second port, runs the 5 GHz radio at 4×4
and turns off tri-radio mode (25.1 W); the AP-534 and AP-535 turn off USB and the second port
(23.3 W); 802.3af is not supported [16], [17]. The AP-514 and AP-515 run on 802.3af only with
IPM on, which may apply restrictions [18]. The AP-504 and AP-505 turn off USB on 802.3af [19].
The AP-634 and AP-654 enable their 6 GHz radio from AOS-8 and Instant 8.12 or AOS 10.7 [13],
[12]. The AP-555's 5 GHz radio is 8×8 at 80 MHz and 4×4 at 160 MHz; the AP-534 and AP-535's
is 4×4 at 80 MHz and 2×2 at 160 MHz [16], [17].

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX3600 [15] | AP-605H | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 2.5GE RJ45; 4 × GE downlinks, 2 with PoE-out | 802.3af | 13.9 | Directional | 0 to 40 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX1500 [21] | AP-505H | 2.4 2×2 · 5 2×2 (80 MHz) |  | 2.5GE RJ45; 4 × GE downlinks, 2 with PoE-out | 802.3af | 13.5 | Directional | 0 to 40 | 5.0 | 802.15.4 | USB 2.0, 5 W |
| AX1500 [21] | AP-503H | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45; 2 × GE downlinks | 802.3af | 11.4 | Directional | 0 to 40 | 5.0 | 802.15.4 | None |

The AP-605H and AP-505H turn off USB and PoE-out on 802.3af; on 802.3at they turn off USB if
PoE-out is on and give 802.3af PoE-out on the first downlink only; 802.3bt Class 6 runs both
(PoE-out up to 30 W) [15], [21]. The 500H QuickSpecs gives the rate as "up to 1.5 Gbps" for
both models [21].

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AX3900 [31] | AP-675, AP-677, AP-679, AP-674 | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 2.5GE RJ45, 1G SFP | 802.3bt Class 5 | 29 | Omni (AP-675), Directional (AP-677, AP-679), External (AP-674) | IP66/67 | −40 to 65 | 5.0 | 802.15.4 | USB 2.0, 5 W; USB-C, 10 W |
| AX3900 [31] | AP-675EX, AP-677EX, AP-679EX (hazardous location) | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 2.5GE RJ45, 1G SFP | 802.3bt Class 5 | 29 | Omni (AP-675EX), Directional (AP-677EX, AP-679EX) | IP66/67 | −40 to 65 | 5.0 | 802.15.4 | USB 2.0, 5 W; USB-C, 10 W |
| AX3000 [28] | AP-518 | 2.4 2×2 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 25.6 ◊ | External | IP55 | −40 to 55 | 5 | 802.15.4 | None |
| AX3000 [24] | AP-575, AP-577, AP-574 | 2.4 2×2 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 2 × 802.3at | 32.0 | Omni (AP-575), Directional (AP-577), External (AP-574) | IP66/67 | −40 to 65 | 5 | 802.15.4 | None |
| AX3000 [25] | AP-575EX, AP-577EX (hazardous location) | 2.4 2×2 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 2 × 802.3at | 32.0 | Omni (AP-575EX), Directional (AP-577EX) | IP66/67 | −40 to 65 | 5 | 802.15.4 | None |
| AX2970 [22] | AP-585, AP-587, AP-584 | 2.4 4×4 · 5 4×4 (80 MHz) |  | 5GE RJ45, 10G SFP+; GE with PoE-out | 802.3bt Class 5 (with LLDP) | 35.5 | Omni (AP-585), Directional (AP-587), External (AP-584) | IP66/67 | −40 to 65 | 5.0 | 802.15.4 | None |
| AX2970 [23] | AP-585EX, AP-587EX (hazardous location) | 2.4 4×4 · 5 4×4 (80 MHz) |  | 5GE RJ45, 10G SFP+; GE with PoE-out | 802.3bt Class 5 (with LLDP) | 35.5 | Omni (AP-585EX), Directional (AP-587EX) | IP66 | −40 to 65 | 5.0 | 802.15.4 | None |
| AX1490 [26] | AP-565, AP-567 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 | 802.3at | 15.6 | Omni (AP-565), Directional (AP-567) | IP66/67 | −40 to 55 | 5 | 802.15.4 | None |
| AX1490 [27] | AP-565EX, AP-567EX (hazardous location) | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 | 802.3at | 15.6 | Omni (AP-565EX), Directional (AP-567EX) | IP66/67 | −40 to 55 | 5 | 802.15.4 | None |

The 670 runs without restriction on 802.3bt Class 6 (45.5 W with USB), turns off USB-C on Class
5, and on 802.3at turns off both USB ports, the SFP port and one 2.4 GHz chain; 802.3af gives
staging only [31]. The 580 runs on 802.3bt Class 6 with 802.3af PoE-out, and on Class 5 with
LLDP without PoE-out; on 802.3at the 580 drops both radios to two chains, the 580EX the 2.4 GHz
radio to one chain and the 5 GHz radio to three; on 802.3af no radio runs. Both also take AC
power [22], [23]. On one 802.3at source the 570 and 570EX turn off the second port (26.1 W);
802.3af is not supported [24], [25]. On 802.3af the 560 and 560EX drop the 2.4 GHz radio to
1×1 [26], [27]. The AP-518 is an indoor hardened AP for weather-protected places such as
warehouses and freezers [1]. The EX models are certified Class 1 Division 2 and ATEX Zone 2
[31], [23], [25], [27], and IECEx where the QuickSpecs names it (670EX, 580EX) [31], [23]; the
580EX keeps total EIRP at or below 33 dBm for ATEX Zone 2 [23].

## Forwarding

The mode is set per WLAN, or per wired port of an access point, and cannot be changed later: a new
profile is needed [40]. The tunnel protocols are in
[capwap.md](../../techniques/capwap.md#cross-vendor--variants).

| Mode | Client traffic | Authenticator | Scale |
|---|---|---|---|
| Bridge | From the access point to its own VLAN | Access point | 500 access points and 5,000 clients per roaming domain |
| Tunnel | GRE to the gateway cluster | Gateway | The cluster's |
| Mixed | Tunnelled if the client's VLAN exists on the cluster, otherwise bridged | Gateway | As above, for each part |

Source: [40]. HPE calls bridge mode *underlay* and tunnel mode *overlay*.

- **Roaming domain:** the access points that share VLANs. The 500 and 5,000 are tested values, not
  enforced, and more VLANs do not raise them. A campus can have any number of domains, routed apart
  [41].
- **Encryption.** On a campus the GRE tunnel is not encrypted; only control traffic uses IPsec [52].
  Whether client traffic can be read on the LAN is one of the [Open items](#open-items).
- **VLANs.** One VLAN is either bridged or tunnelled, never both. Keep tunnelled VLANs off the
  access point's switch port, and do not use VLAN 1 for clients [40].
- **Mixed mode** takes 802.1X only [60]. Where access points and gateway share their VLANs, as in a
  branch, it tunnels everyone [40].
- **RADIUS clients.** In tunnel mode only the gateways talk to the RADIUS server. In bridge mode
  every access point does [42].

## Roaming

The 802.11 mechanisms are in [wlan-roaming.md](../../techniques/wlan-roaming.md). Keys and client
records travel through Central: its Key Management Service (KMS) sends them ahead to the access
points that AirMatch knows as neighbours [49].

| Move | Bridge | Tunnel |
|---|---|---|
| Between access points that share VLANs | Address kept | Address kept |
| Across a routed boundary | New address (hard roam) | Address kept, within one cluster |
| To an access point with another primary cluster | — | New address (hard roam) |

Source: [40]. There is no Layer 3 roaming without a gateway, and HPE plans none [41].

**What moves with the client:** its VLAN, role and authentication state, and the 120 busiest
sessions of the firewall. From AOS 10.4 this also covers captive portal and MAC-authenticated
clients, which are not authenticated again [49].

**Fast roaming settings.** HPE's documents differ, so set each one explicitly:

| Setting | Default [49] | HPE's balanced profile [60] | HPE's high-density profile [60] |
|---|---|---|---|
| 802.11r | On | Off | On |
| OKC | Off | On | On |
| 802.11k (turns on 802.11v too [49]) | — | On | On |

- **Which to choose.** Prefer 802.11r with AOS 10.8, because it survives the loss of Central and OKC
  does not fully (see [High availability](#high-availability)). Keep OKC for clients that fail with
  802.11r; test both on the client base.
- **Mobility domain ID (MDID).** Set one for each area of continuous coverage [49].
- **Access points must reach each other by IP,** also across management VLANs, to pass on
  sessions [41].

## Wireless policy enforcement

Both access points and gateways have a stateful firewall with application recognition [60].

| | Bridge | Tunnel |
|---|---|---|
| Enforced on | Access point [55] | Gateway [54] |
| Role types | Default, user-defined [55] | Default, user-defined, global [54] |
| Role from RADIUS | The attribute Aruba-User-Role; a local rule wins over it [55] | The same; the attribute wins over a local rule [54] |
| Role between users, by group policy ID | No [41] | Yes [56] |

- **Global roles never reach an access point.** They go to gateways and AOS-CX switches only [56]. A
  role that is missing on the access point falls back to the WLAN's default role [55].
- **Tunnel mode uses two roles.** The access point gives its default role, which allows everything,
  and the gateway the real one. Do not write policy in both places [54].
- **A global role blocks everything at first,** DHCP and DNS included, until rules are added on the
  gateway group [56].
- **Scale on the access point:** 128 roles from AOS 10.6, 32 before. Each WLAN and wired-port
  profile uses one of them [55].
- **Downloadable roles from ClearPass** are not supported on AOS-10 [56]. Create the roles in
  Central and return their names.
- **Clusters of more than two gateways with role policy:** HPE asks for its account team in the
  design [60].

## RF optimization

**AirMatch** is the radio planning service in Central [57]:
- **Rhythm.** It collects data and makes one plan per 24 hours, for channel, width, power, and the
  band of radios that can change it. It deploys the plan only if the improvement reaches 8 percent
  (*Balanced*, the default) [57].
- **In between,** an access point changes channel by itself on radar or high noise [57].
- **Width.** From 20 to 320 MHz by radio conditions; the number of clients is not considered [59].
  In dense areas set the maximum width yourself.
- **6 GHz.** Preferred scanning channels only, unless others are allowed [59]. The default profile
  allows 80 to 160 MHz [60].
- **Where it is set.** In Classic Central only (Dec. 2026) [74].
- **Deployment time.** A channel change disturbs clients, so schedule it outside working hours [60].

**ClientMatch** is the steering service in Central [58]:

| Steering | Trigger or rule |
|---|---|
| Band | A 2.4 GHz client weaker than −45 dBm goes to a 5 or 6 GHz radio that hears it above −65 dBm |
| Sticky client | A better access point is known |
| Load | Spreads clients over radios; by 802.11v only |
| MU-MIMO | Groups capable clients on one radio |

- **Method.** 802.11v first. After five refusals it disconnects the client, except for load
  steering [58].
- **Not immediate.** The first steer can take 60 seconds or more, so the cell design and data rates
  must make clients roam by themselves [60].
- **On-premises 3.x has no ClientMatch** (3.0.4.0) [51]. AirMatch is there [51]. Give more weight
  there to transmit power, minimum rates and 802.11k.

**HPE's design values** [60]:
- Minimum basic rate 12 Mbps, 24 Mbps or more in dense areas.
- 5 GHz at least 6 dB stronger than 2.4 GHz, 6 GHz up to 3 dB stronger than 5 GHz, if power is set
  by hand.
- One access point model per continuous area.

**Wi-Fi 7** [61]:
- **A separate WLAN** is recommended, on 5 and 6 GHz only. With 2.4 GHz included, clients choose
  poor link combinations.
- **Multi-link operation is off by default,** and needs 802.11be and 6 GHz on the WLAN [62].
- **Security** must be WPA3 or Enhanced Open with GCMP-256; see
  [wlan-security.md](../../techniques/wlan-security.md#band-and-generation-constraints).

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

**Clients:**
- **Target wake time** is part of the Wi-Fi 6 settings, on by default; HPE advises keeping it on
  [60].
- **U-APSD** is a switch per WLAN; the default is not stated [62].
- **DTIM interval** is 1 by default, 1 to 10 possible. A higher value saves battery and delays
  broadcast and multicast [62].

**Access points: deep sleep** (HPE also calls it Green Wi-Fi) [63], [64]:
- **Who decides.** By hand, with a schedule per group or device; or Central's weekly analysis, which
  splits the access points into those that keep coverage and those that can sleep.
- **Release and models.** AOS 10.5 or later on the 500, 510, 530, 550, 610, 630, 650, 730 and 750
  series [63]. The 720, 740, 760, 670 and the wall plates are not listed.
- **It must be enabled by HPE** for the account (Classic Central) [63].
- **Clients present.** With *Client Aware* on, an access point that serves clients stays awake [63].
- **While asleep** it contacts Central about once an hour [63].
- **Access points that never sleep** [63]: those with a wired port in use for clients, those with
  802.1X enabled, and those serving a MultiZone WLAN. The 802.1X case is read here as the access
  point's own login to its switch port, so decide between that and deep sleep.
- **IoT.** HPE does not say what happens to the IoT radio. Leave out access points that serve as IoT
  gateways, or test it.

**Low PoE class: Intelligent Power Monitoring (IPM).** The access point measures its real use and
cuts functions in an order you set, only when it exceeds the budget. It is on by default in the
current Central [65]. The cuts without it are under the tables of [Access points](#access-points).

## Location

The methods are in [indoor-location.md](../../techniques/indoor-location.md). The access points
measure and Central computes; gateways play no part [67].

| | Central location service (CLE) | Open Locate |
|---|---|---|
| Purpose | Where clients are | Where the access points are, so that clients and apps can place themselves |
| Method | Signal strength, from the four strongest access points on one channel [66] | Fine timing measurement (FTM) between access points [68] |
| Accuracy | 5 to 7 m typical; the 95 percent radius with three access points is about 20 m [66] | Not stated by the technical documents; HPE warns of deviations [75] |
| Access points | AOS-10 and AOS-8 Instant [77] | 500, 600 and 700 series; FTM from AOS 10.5, automatic placement of the 700 series from 10.7.2 [69] |

**Layout for client location** [67]:
- At least three access points hear the client at −65 dBm or better: 10 to 15 m apart, not more than
  60 feet (18 m), also at the edges and corners of the floor.
- One air monitor for every four or five access points, where connected clients must be followed.

**Limits of client location** [66]:
- Positions are kept for about 17 minutes. Central stores no history; a partner must collect it
  through the streaming API, which needs the Advanced subscription [67].
- Phones that are not connected and use random MAC addresses are not seen.

**Placing access points with Open Locate** [69], [70]:
- **Needs** at least five access points on the floor, four of them placed by hand as anchors, not in
  one line [75], and 80 MHz channels.
- **Where 80 MHz is not possible,** FTM monitor mode (AOS 10.7.1) scans for 15 to 30 minutes. **The
  5 GHz clients of the floor have no service meanwhile**; do it before the site opens. Repeat it
  when an access point is added.
- **Otherwise** the data takes 24 hours, 48 with AirMatch.
- **6 GHz ranging** works on the AP-605H and AP-615 only.
- **Two consoles.** FTM is turned on in Classic Central, the placement runs in the current one [69].

**Asset tags.** Central can track BLE tags on a map [73]. Indoor navigation is a separate product,
Meridian [77].

**On-premises 3.x** (3.0.4.0) [51]:
- One-node and three-node clusters on the DL360 leave out Open Locate and location analytics.
- Automatic placement is documented for the 580, 630, 650, 670, 730 and 750 series only.
- Data can be sent to an AeroScout or other real-time location server.

## IoT

The access point is a gateway for BLE and 802.15.4 devices, managed by IoT Operations in Central.
The IoT radios per model are in [Access points](#access-points).

**Data path.** Access point, IoT connector, partner's server. Central sees the metadata only. The
path from access point through connector to partner continues when Central is lost [50], [71].

| Connector | Access points | BLE devices | Zigbee devices | Apps in a container | Other apps |
|---|---|---|---|---|---|
| Virtual machine: mini, small, medium | 50, 250, 1,000 | 2,000, 5,000, 20,000 | 200, 500, 2,000 | 2, 5, 10 | 2, 10, 20 |
| DC-2000 appliance | 1,000 | 20,000 | 2,000 | 10 | 20 |
| Access point, 600 and 700 series | Not stated | Not stated | Not stated | 1 | 10 |
| Access point, 500 series | Not stated | Not stated | Not stated | None | 5 |

Source: [71].

- **Connector on an access point** suits small sites with simple BLE or USB forwarding. Zigbee there
  needs AOS 10.8.0.0, and the door locks of dormakaba and ASSA ABLOY do not work with it: use a
  virtual machine for them [71].
- **One access point has one connector** [72].
- **USB** devices, such as gateways for electronic shelf labels, work only from supported vendors
  [72].
- **Subscription.** No extra licence. One Foundation access point on a connector limits that
  connector to part of the app store [71].
- **On-premises 3.x:** the 3.0.4.0 guide describes no IoT Operations [51]; see
  [aruba-central.md](aruba-central.md#open-items).

## Service discovery (AirGroup)

Printers, Apple TVs and Chromecasts announce themselves only inside their own VLAN, by mDNS or SSDP.
AirGroup makes them visible to Wi-Fi users in other VLANs, for the services you allow [60], [109].

- **How it works.** Each access point collects the announcements it hears and sends them to a
  service in Central. Central applies the policy and gives a copy to the access point and its
  neighbours, which answer the clients' queries themselves by unicast [110].
- **Control.** Services are allowed by role, VLAN or location [109]. AirGroup controls what users can
  find; whether they can use it is still up to the role's access rules.
- **Turn it on, or block the traffic.** With broadcast filtering on and AirGroup off, discovery does
  not work. With multicast optimization on and AirGroup off, every announcement goes to every client.
  HPE advises AirGroup with the needed services only [109].
- **Wireless devices** are visible from their own access point and its radio neighbours. Add access
  points by policy for a wider range [60].
- **Wired devices need more work** [60]: trunk their VLAN to the access points, and list the access
  points that announce each device, 50 at most. One access point leads for up to 10 wired devices of
  a VLAN. Devices wired to a gateway are not supported yet.
- **Personal devices.** Users can share their own wireless devices with others from a web page. The
  owner's device must be on a WLAN with keys per device (MPSK) and Central's cloud authentication
  [60].
- **Overlay mode only,** by the campus design guide [60]; see [Open items](#open-items).
- **On-premises 3.x:** not on DL360 clusters of one or three nodes; see
  [aruba-central.md](aruba-central.md#scale).

## Security

The WLAN's part of the campus Security sections, for AOS-10. The NAC side is in
[aruba-clearpass.md](aruba-clearpass.md#security) and [aruba-central.md](aruba-central.md#security).

### Endpoint authentication

**Who talks to the RADIUS server** decides how many devices the NAC must know:

| WLAN | RADIUS client | Change of authorization goes to |
|---|---|---|
| Bridge | Every access point [42] | The access point |
| Tunnel, mixed | The gateway, also for clients bridged in mixed mode [78] | A virtual address per gateway, which moves when the gateway fails [79] |

- **Allow the virtual addresses.** Each gateway of a cluster has one and uses it as its RADIUS
  address [79]. Enter all of them in the NAC. Keep VRRP numbers 220 to 255 free on those VLANs [79].
- **Accounting.** On AOS-10 a roam ends one record and starts another. Only the *multi-session*
  number stays the same, and only when the roam was fast [78]. Check that the NAC and the billing
  system use that number.
- **Central NAC on tunnelled WLANs** needs AOS 10.8 on access points and gateways
  ([aruba-central.md](aruba-central.md#how-policy-reaches-the-network-devices)).

**When the RADIUS server cannot be reached:**
- **Access points of a site share their cache** of authenticated clients and their list of blocked
  clients, from AOS 10.8.2.0 [76]. A known client can then join at any of them.
- **On a gateway** the function is documented for the branch role, with entries kept for 1 to 7 days
  [80]; for a campus cluster see [Open items](#open-items).
- **RadSec with several servers.** From AOS 10.8.2.0 an access point keeps a connection open to
  every server of a load-balanced group. Before, only the first was ready [76].

### Endpoint identification

Access points and gateways send what they see to Client Insights in Central, for bridged and
tunnelled clients ([aruba-central.md](aruba-central.md#endpoint-identification)). They need AOS
10.4.1.7 or later [81].

### Infrastructure device authentication

- **An access point can log in to its switch port** by 802.1X, with PEAP or with a certificate, its
  own factory one or one you install [82]. It is off at the factory [83], so the port must let a new
  access point reach Central first, for example by MAC authentication into a restricted role.
- **Unknown access points** are found by radio and on the wire; see [WLAN security](#wlan-security).

### WLAN security

The WPA3 modes are explained in [wlan-security.md](../../techniques/wlan-security.md). On AOS-10:

| Use | Mode | Notes |
|---|---|---|
| Staff | WPA3-Enterprise CCM 128 | Transition mode is on by default and lets WPA2 clients in at 2.4 and 5 GHz [84] |
| Staff with Wi-Fi 7 clients | WPA3-Enterprise GCM 256 | Wi-Fi 7 needs GCMP-256; no transition mode [84] |
| Highest security | WPA3-Enterprise CNSA, 192-bit | EAP-TLS with strong certificates; ClearPass 6.8 or later; no fast transition [84], [85] |
| Shared password | WPA3-Personal (SAE) | Wi-Fi 7 clients need the newer SAE type, off by default, from AOS 10.7 on Wi-Fi 7 access points [85] |
| Keys per device | MPSK | WPA2 only, so not at 6 GHz and not for Wi-Fi 7 [86] |
| IoT devices that support it | DPP (Wi-Fi Easy Connect) | Needs Central NAC; see below [106] |
| Guests | Enhanced Open | Transition mode adds a second, open network on the air [87] |

- **Transition mode weakens the network.** An attacker can push clients to the older mode. HPE
  advises separate WLANs with different passwords for old and new clients [86].
- **DPP** gives a device its Wi-Fi access without a typed password. Turn it on in the radio profile,
  per band, and in the WLAN, alone or beside WPA2 or WPA3 [106]. Classic Central sets its cloud
  authentication as the server by itself, supports bridged and tunnelled WLANs, and warns against
  802.11r on a WLAN with DPP only [107]. No document read describes DPP with ClearPass. Check that
  the device supports DPP; the 6 GHz band is in [Open items](#open-items). Registration is in
  [aruba-central.md](aruba-central.md#guest-and-byod-onboarding).
- **At 6 GHz** only WPA3 and Enhanced Open exist; transition mode is ignored there [85].
- **MAC authentication on Enhanced Open.** A reject disconnects the client, unlike on an open
  network. The NAC must always accept, and return a role that leads to the portal [87].

**Rogue and attack detection** (RAPIDS, included in Foundation [88]; own rules need Advanced [89]):

| Radio mode | Serves clients | Finds rogues | Blocks them |
|---|---|---|---|
| Access point | Yes | Yes, all channels within an hour | Best effort, on its own channel only |
| Air monitor | No | Yes, all regulatory channels in about 5 minutes, and others | Yes |

Source: [90], [91]. Where blocking is needed, HPE advises one air monitor for every four or five
access points [90].

- **A rogue** is an unknown access point that is also connected to your wired network [92]. Central
  compares its radio address with the addresses the switches know [88].
- **Do not turn on blocking by default.** It is off, and HPE asks for approval by security and legal
  teams first, since blocking a neighbour's network can be illegal [91].
- **Blocking has limits.** It works with forged disconnect messages, which clients with protected
  management frames ignore [93]. HPE prefers *tarpitting*, which holds the client on a false
  connection [91]. Rely on finding the switch port and closing it.

### Threat containment

**Intrusion detection on the gateway** inspects the traffic that crosses it and can block it [94]:
- **Which gateways:** the 9114 and 9240 as campus (mobility) gateways, from AOS 10.6. The 9004, 9012
  and 9106 are listed for the branch and VPN roles only [94].
- **Licence:** Advanced plus Security ([aruba-central.md](aruba-central.md#licensing)). The gateway
  restarts when it is applied, about 4 minutes [94].
- **What it cannot see:** bridged WLANs and wired users who are not tunnelled.
- **Sessions:** the 9240 handles 2,000,000 with AOS 10.6 and 4,000,000 with 10.7, the 9114 2,000,000
  [94].

## Application experience

The WLAN's part, on AOS-10. Wi-Fi is where congestion is most likely, so HPE puts its automatic
functions here. The class model is in
[aruba-campus-solution.md](aruba-campus-solution.md#application-experience).

### Application recognition

- **Where.** On the access point and on the gateway, each with the same kind of engine as the
  switches (Qosmos) [99]. All access points and gateways can do it, once it is turned on in
  Central's recognition profile ([aruba-central.md](aruba-central.md#application-recognition)).
- **Encrypted traffic** is recognised by the server name in the TLS handshake and by behaviour [99].
- **Websites** are sorted by category and reputation on access points and gateways, as part of the
  Central subscription [100].
- **Voice and video** have their own function, *unified communications* (UCC): it follows calls of
  Teams, Zoom, SIP, Wi-Fi Calling and others, and reports delay, jitter, loss and a call score [95].
  It works on all access points except the 300 series [95].
- **Mixed releases.** Before AOS 10.8.2.0 the numbers of UCC and Qosmos applications could collide,
  and an application could be classified wrongly [76].

**Application health** (latency of TCP flows) needs one of these [98]:

| Measured by | Models | Release | Subscription |
|---|---|---|---|
| Access point | 700 series | AOS 10.8.0 | Foundation in the cloud [98]; Advanced on-premises [51] |
| Gateway | 9000, 9100, 9200 | AOS 10.4 | Advanced |

A bridged WLAN on Wi-Fi 6 access points therefore shows which applications run, but not how well.

### Classification and marking

**From the network to the client,** the access point picks the Wi-Fi class from the DSCP and ignores
CoS [60]. The default works against voice and against business applications:

| DSCP | Wi-Fi class by default [60] | What falls in it |
|---|---|---|
| 48 to 63 | Voice | Network control |
| 32 to 47 | Video | **Voice calls (46)**, video meetings (34) |
| 24 to 31 | Best effort | Multimedia (26) |
| 8 to 23 | Background | **Business applications (18)**, bulk data (10) |
| 0 to 7 | Best effort | Everything unmarked |

- **Map DSCP 46 to voice** on every SSID that carries calls. HPE recommends it; the setting is under
  *WiFi Multimedia* of the SSID [60].
- **Map DSCP 18 as well.** Background is served after best effort, so a marked business application
  does worse than an unmarked one. RFC 8325 places it above best effort
  ([qos.md](../../techniques/qos.md#mapping-between-layers)).
- **Single values can be moved;** the others keep their default. It works for tunnelled and bridged
  WLANs [60].

**From the client to the network,** the client's DSCP stays as it is; the Wi-Fi priority is not used
to set it [60].

**Automatic marking by UCC** [60]:

| Application | Voice | Video |
|---|---|---|
| SIP, Skype for Business, Teams | 46 | 34 |
| Wi-Fi Calling, Zoom | 46 | — |

- **Encrypted SIP is not detected.** Mark it on the phone, or by a role rule [60].
- **Role rules** can set the DSCP by address, port or application, but cannot match on an incoming
  DSCP [60].

**Across the tunnel** the DSCP is copied to the outer header, on access point and gateway [60]. The
LAN sees the class if its switches trust DSCP.

### Queuing and scheduling

- **Four Wi-Fi classes** compete for the air by waiting times [60]. This raises the chance of voice
  going first; it reserves nothing.
- **Dynamic Application Prioritization** watches latency, jitter and loss, and prioritises
  applications in both directions. It runs only on Wi-Fi 7 access points, from AOS 10.7.2 [96]. With
  UCC it is on by default from that release [97].
- **Air Slice is no option.** HPE withdrew it from AOS 10.6 [102].
- **Rate limits** can be set per role, per user or per application, with a list of applications that
  are exempt (Classic Central) [101].
- **Multicast as unicast** helps video to many clients. HPE recommends leaving it off unless an
  application needs it [60].

### Application policy

| | Foundation | Advanced |
|---|---|---|
| UCC and dynamic prioritization | On, ten applications, fixed DSCP values [97] | Values and applications can be changed, own applications added [97] |
| Teams and Zoom call data from their clouds | — | ✓ [97] |

HPE's documents differ on the tier; see [Open items](#open-items).

## Open items

HPE's documents do not state these, or state them in two ways; they stay marked until a
document or a test settles them.

- **SCS and restricted TWT.** HPE describes both as functions of Wi-Fi 7 [105]; none of the documents
  read names an AOS 10 release or access point that supports them. Do not promise either. The checks
  are in [qos.md](../../techniques/qos.md#stream-classification-support) and
  [wlan-power-save.md](../../techniques/wlan-power-save.md#design-considerations).
- **AirGroup and overlay mode.** The campus design guide says that AirGroup in AOS 10 supports
  overlay mode only [60], without explaining the term; the AirGroup pages do not mention the limit
  [109], [110]. Ask HPE before relying on it for bridged WLANs.
- **DPP at 6 GHz.** The Central NAC page offers DPP provisioning for 2.4, 5 and 6 GHz [106]; the
  Classic Central radio page says that it does not apply to 6 GHz [108]. Plan it at 2.4 or 5 GHz.
  POC check: provision one device that supports DPP on a WLAN with 6 GHz only.
- **Worst-case draw above the PoE class (◊).** For the AP-655 and AP-654, AP-745, AP-725, AP-615
  and AP-518, the QuickSpecs' worst-case PoE power is above what the class in the PoE column
  delivers, while it states no cut at that class beyond USB [12], [6], [7], [14], [28]. Check
  against the power table of a later QuickSpecs, or measure, before relying on the lower class.
- **740 operating temperature (‡).** "+40°C" and "+131°F" disagree [6].
- **750 Bluetooth version (†).** Bluetooth 6 in the features, BLE 5.4 in the specifications
  [4].
- **670EX on AOS-10.** The 670 QuickSpecs names no minimum release [31]. The AOS-10 supported
  devices list gives 10.7.0.0 for the AP-675 and AP-677 and 10.7.1.0 for the AP-674 and AP-679,
  but does not list the 670EX models [35], which both AOS-8 lists do, from 8.12 [37], [36].
- **560EX and 570EX on Instant.** Their QuickSpecs name InstantOS [25], [27], and the AOS-8
  release notes list them [37]; the Instant release notes' platform table leaves them out [36].
- **710 series.** Central's supported devices list names the AP-714 and AP-715, from AOS 10.8.2.0,
  with no last release [104]. On Dec. 23, 2026 the series had no QuickSpecs, was not on the
  portfolio page [1], and was not on the AOS-8 access point list [37]. Radios, rate class,
  uplink and PoE are therefore unknown, and it has no row in the tables. Ask HPE for the data
  sheet before planning with it, and add the row when a QuickSpecs appears.
- **"A" models.** The AOS-10 list names an AP-634A, AP-635A, AP-654A, AP-655A, AP-734A,
  AP-735A, AP-754A and AP-755A, from 10.7.2.0 [35]; the QuickSpecs of those series do not
  [13], [12], [5], [4]. They are not listed until a QuickSpecs or product page describes them.
- **Mobility Controller Virtual Appliance forwarding.** Its QuickSpecs gives AP and user counts,
  not throughput [29].
- **Mobility Conductor hardware, end-of-sale date.** The notice, revised on Feb. 17, 2026 to move
  the date, gives Jun. 30, 2026 in its header and still Aug. 31, 2025 in its text [39]. Both have
  passed; only the end of support differs (Jun. 30, 2031 or Aug. 31, 2030).
- **Latency between access point and gateway, and inside a cluster.** None of the AOS-10 design
  pages gives a limit [42], [43], [47]. Keep both on the campus LAN, and ask HPE before a cluster
  spans two sites. POC check: add delay between two nodes until heartbeats fail, and between access
  point and gateway while measuring an 802.11r roam.
- **Fast roaming when Central is lost.** The survivability page (Oct. 22, 2026) says that new
  clients roam slowly, without naming a release [50]. The Central On-Premises guide says that from
  AOS 10.8 802.11r is not affected [51]. The gateway key store is an AOS-10 function that falls back
  to the cloud service [51], so the cloud should behave the same. POC check: on AOS 10.8, block
  Central, join a new client and compare roam times with 802.11r and with OKC.
- **Is tunnelled traffic readable on the LAN?** HPE leaves GRE outside IPsec "to avoid double
  encryption" and relies on the encryption of the WLAN [52], while the access points hold the keys
  [49], which suggests that it ends there. HPE's design guide names encryption over the LAN as a
  benefit of tunnel mode [60]. POC check: capture on the access point's uplink and look inside the
  GRE. If it is clear and the policy forbids that, use MACsec on the switches.
- **Capacity of the 9012 and 9114.** The AOS-10 planning page gives 512 devices per 9012 and 1,024
  per cluster, and 60,000 clients per 9114 cluster [43]; the validated guide 256, 768 and 40,960
  [44]. Plan to the lower ones.
- **802.11r and OKC defaults.** The roaming page has 802.11r on and OKC off [49]; the design guide
  recommends the reverse in its balanced profile [60]. See [Roaming](#roaming).
- **Gateway authentication cache on a campus cluster.** The current Classic Central page describes
  it for the branch gateway [80]. Plan two RADIUS servers, one of them on site. POC check: turn it
  on for a mobility cluster, block RADIUS and join a known and an unknown client. Also in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **Broadcast filtering default.** *ARP* in the design guide [60], *disabled* in the Classic Central
  help [62]. Set it on every WLAN.
- **IoT connector on the 700 series.** The TechDocs page allows only the 500 and 600 series [72];
  the Classic Central help, with a specification table per series, includes the 700 [71] and is
  followed here. POC check: turn one 700 series access point into a connector.
- **Subscription for UCC.** The current Central help includes it in Foundation with fixed values
  [97]; the design guide [60] and the access point design page [41] ask for Advanced. Quote Advanced
  if calls matter. POC check: place a Teams call through an access point on Foundation and read its
  DSCP on the uplink. Also in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **Default DSCP values of dynamic prioritization.** HPE lists a known issue: on access points with
  AOS 10.7.2.0 or later, the values Central shows are not those in use [103]. POC check: capture a
  marked application on the uplink before relying on them.

## References

[1] "HPE Aruba Networking Access Points," HPE. [Online]. Available: https://www.hpe.com/us/en/products/networking/aruba-access-points.html (accessed 2026-12-05). Verification: "Explore our Wi-Fi Certified access point portfolio", tabs "Campus APs", "Hospitality and Remote APs" and "Outdoor and Ruggedized APs", one card per series with its data sheet link; the 518 card ("Indoor/outdoor ruggedized ... warehouses, industrial freezers, or stadiums").

[2] "HPE Aruba Networking Gateways, Controllers and Bridges," HPE. [Online]. Available: https://www.hpe.com/us/en/gateway-controller-and-bridge-products.html (accessed 2026-12-05). Verification: "Explore our gateways, controllers, and bridges", tabs "Gateways" (9200, 9100, 9000) and "Controllers" (Mobility Controller Virtual Appliance, Mobility Conductor); "Boost performance and scalability" (AOS-10 gateway use cases) and "Increase edge security" (traffic tunnelled to the gateway for policy).

[3] "HPE Aruba Networking 9200 Series Campus Gateways QuickSpecs," HPE, a50004272enw, V14, Jul. 6, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004272enw.html (accessed 2026-12-05). Verification: Overview (replaces the 7200 Series, "up to 2,048 Aps"; dynamic segmentation, traffic tunnelled to the gateway); Technical Specifications, Performance table, columns Base, Silver and Gold licence: "Replaces 7210 7220 7240XM", firewall throughput, AOS-10 rows (Max devices (APs), Maximum clients, cluster size) and AOS-8 rows (Maximum campus or remote access points, Maximum concurrent users/devices); Interface 4x SFP28.

[4] "HPE Aruba Networking 750 Series Campus Access Points QuickSpecs," HPE, a50009211enw, V11, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009211enw.html (accessed 2026-12-05). Verification: Overview, Key Features (18.7 Gbps tri-band; 28.8 Gbps in dual-5 GHz and dual-6 GHz modes, "Feature available in a future software release"; Bluetooth 6); Standard Features, "Flexible Operation and Management" (AOS-10 with Central as the control layer); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features (BLE 5.4, 802.15.4/Zigbee, USB 10 W), Power Sources and Power Consumption, Tables 2 and 3 (default PoE power modes and available power budget per class), Environmental, Minimum Operating System Software Versions.

[5] "HPE Aruba Networking 730 Series Campus Access Points QuickSpecs," HPE, a50009206enw, V11, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009206enw.html (accessed 2026-12-05). Verification: Overview (9.3 Gbps tri-band; 14.4 Gbps in dual-5 GHz and dual-6 GHz modes, future software release); Technical Specifications: Wi-Fi Radio Specifications, Other interfaces and features, Default PoE Power Modes table, Power sources and power consumption, Environmental, Minimum Operating System Software Versions.

[6] "HPE Aruba Networking 740 Series Campus Access Points QuickSpecs," HPE, a50009243enw, V3, Jun. 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009243enw.html (accessed 2026-12-05). Verification: Standard Features, "More Capacity" rate table (Combined total 8.9 Gbps); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features (flexible IoT radio, BLE or 802.15.4/Zigbee; USB 10 W), Power sources and power consumption, Environmental specifications, Minimum Operating System Software Versions.

[7] "HPE Aruba Networking 720 Series Campus Access Points QuickSpecs," HPE, a50009236enw, V8, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009236enw.html (accessed 2026-12-05). Verification: Overview, 720 versus 730 comparison table (peak aggregate data rate 4.7 Gbps, single IoT radio, single USB 5 W); Technical Specifications: Hardware variants, Wi-Fi radio specifications, Other interfaces and features, Power sources and power consumption, Environmental, Minimum operating system software versions.

[8] "HPE Networking 720H Series Hospitality Access Points QuickSpecs," HPE, a50009259enw, V4, Nov. 2, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009259enw.html (accessed 2026-12-05). Verification: Overview (9.3 Gbps; AP-723H dual platform, HPE Aruba Networking Central or HPE Mist); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications (per model), Other Interfaces and Features (per model), Power Sources and Power Consumption, "Summary of Peak Power Draw" and "AP features enabled with power Class" tables, Environmental, Minimum Operating System Software Versions (AOS 10.8.1.0; Mist 16.x for the AP-723H).

[9] "HPE Aruba Networking 760 Series Hardened Access Points QuickSpecs," HPE, a50009245enw, V3, Jun. 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009245enw.html (accessed 2026-12-05). Verification: Overview and Standard Features, rate table (single 4x4 and dual 2x2 modes, totals 5.76, 4.32 and 2.13 Gbps) and "Flexible Dual-2x2 or Single-4x4 Radio Modes" (no 4x4 mode on the AP-764); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications, Other Interfaces and Features, Power, Environmental (indoor AP-763; outdoor with and without solar cover; IP 66 / IP 67), Certifications (Class 1 Division 2, ATEX Zone 2, IECEx for the AP-765EX), Minimum Operating System Software Versions.

[10] "HPE Aruba Networking 9100 Hybrid Gateways QuickSpecs," HPE, a50006999enw, V11, Jul. 6, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50006999enw.html (accessed 2026-12-05). Verification: Overview (9114: four 10GbE SFP+ and four 1GbE combo ports; 9106: two of each; AOS-8 on the 9106 only); Technical Specifications, Performance and Capacity (firewall throughput), AOS-10 Specifications and AOS-8 Specifications tables (9106, 9114).

[11] "HPE Aruba Networking 9000 Series Branch Gateways QuickSpecs," HPE, a00062180enw, V20, Jun. 15, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00062180enw.html (accessed 2026-12-05). Verification: Technical Specifications, "9000 Series Technical Specifications" (9004, 9004-LTE, 9012: interfaces, PoE, firewall throughput), AOS-10 Specifications and AOS-8 rows (Maximum campus or Remote Access Points, note on releases before AOS 8.12).

[12] "HPE Aruba Networking 650 Series Campus Access Points QuickSpecs," HPE, a50004266enw, V13, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004266enw.html (accessed 2026-12-05). Verification: Overview (7.8 Gbps maximum aggregate); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, "Using IPM to Avoid Platform Restrictions", Environmental, Minimum Operating System Software Versions (InstantOS and AOS-10, per model, with and without 6 GHz).

[13] "HPE Aruba Networking 630 Series Campus Access Points QuickSpecs," HPE, a50002582enw, V14, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50002582enw.html (accessed 2026-12-05). Verification: Overview (3.9 Gbps maximum aggregate); Configuration Information, "Regulatory Considerations for AP-634"; Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, Environmental, Minimum Operating System Software Versions.

[14] "HPE Aruba Networking 610 Series Campus Access Points QuickSpecs," HPE, a50004285enw, V12, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004285enw.html (accessed 2026-12-05). Verification: Overview (3.6 Gbps combined peak); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, "POE operating modes and default restrictions with IPM disabled", Environmental, Minimum Operating System Software Versions.

[15] "HPE Aruba Networking 600H Series Hospitality Access Points QuickSpecs," HPE, a50007032enw, V9, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50007032enw.html (accessed 2026-12-05). Verification: Overview (3.6 Gbps combined); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, Environmental, Minimum Operating System Software Versions (AOS-10.7.0.0, AOS-8.12.0.0, Instant-8.12.0.0).

[16] "HPE Aruba Networking 550 Series Campus Access Points QuickSpecs," HPE, a00060236enw, V20, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00060236enw.html (accessed 2026-12-05). Verification: Overview (5.37 Gbps combined peak; optional tri-radio mode); Technical Specifications: Wi-Fi Radio Specifications (dual-radio and tri-radio 5 GHz rates), Other Interfaces and Features, Power Sources and Power Consumption, Environmental, Minimum Operating System Software Versions.

[17] "HPE Aruba Networking 530 Series Campus Access Points QuickSpecs," HPE, a00060238enw, V22, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00060238enw.html (accessed 2026-12-05). Verification: Overview (2.97 Gbps combined peak); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, Environmental, Minimum Operating System Software Versions.

[18] "HPE Aruba Networking 510 Series Campus Access Points QuickSpecs," HPE, a00054054enw, V20, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00054054enw.html (accessed 2026-12-05). Verification: Overview, Key Features (2.69 Gbps combined peak); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features, Power Sources and Power Consumption, Environmental, Minimum Operating System Software Versions.

[19] "HPE Aruba Networking 500 Series Campus Access Points QuickSpecs," HPE, a00067744enw, V19, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00067744enw.html (accessed 2026-12-05). Verification: Overview (1.49 Gbps, HE80/HE20); Technical Specifications table: radios, Other Interfaces, Power, Operating conditions, software versions (InstantOS 8.6.0.0, AOS 10.1.0.0).

[20] "HPE Aruba Networking 503 Series Campus Access Points QuickSpecs," HPE, a50006989enw, V11, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50006989enw.html (accessed 2026-12-05). Verification: Overview (1.49 Gbps; Bluetooth 5 and Zigbee with an optional radio dongle); Technical Specifications: Wi-Fi Radio Specifications, Other Interfaces and Features (USB 500 mW), Power, Environmental, Minimum Operating System Software Versions.

[21] "HPE Aruba Networking 500H Series Unified Hospitality Access Points QuickSpecs," HPE, a00056117enw, V22, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00056117enw.html (accessed 2026-12-05). Verification: Overview ("up to 1.5 Gbps"); Technical Specifications: AP type, radios, Other Interfaces (uplink and local ports per model, PoE-PSE, USB on the AP-505H), Power sources and power consumption, Operating conditions, software versions (InstantOS 8.7.x, AOS 10.2 and 10.3).

[22] "HPE Aruba Networking 580 Series Outdoor Access Points QuickSpecs," HPE, a50004278enw, V13, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004278enw.html (accessed 2026-12-05). Verification: Overview (2.97 Gbps maximum aggregate); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications, Other Interfaces and Features (5 Gbps, SFP+, PoE PSE), Power (per PoE class, AC), Environmental (IP66/67, full solar loading), Minimum Operating System Software Versions.

[23] "HPE Aruba Networking 580EX Series Hazardous Location Access Points QuickSpecs," HPE, a50004276enw, V12, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50004276enw.html (accessed 2026-12-05). Verification: Overview (Class 1 Division 2, ATEX Zone 2, IP66; 33 dBm total EIRP); Technical Specifications: Wi-Fi Radio Specifications, Power (802.3at chain cuts), Environmental, Certifications (ATEX Zone 2, IECEx), Minimum Operating System Software Versions.

[24] "HPE Aruba Networking 570 Series Outdoor Access Points QuickSpecs," HPE, a00056659enw, V16, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00056659enw.html (accessed 2026-12-05). Verification: Overview (3 Gbps, HE80/HE40); Technical Specifications: Hardware Variants, Wi-Fi Radio Specifications, Power (dual ports 32.0 W; single port, full function 26.1 W), Interfaces, Environmental (IP66/67), Minimum operating system software.

[25] "HPE Aruba Networking 570EX Series Hazardous Location Access Points QuickSpecs," HPE, a00059766enw, V15, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00059766enw.html (accessed 2026-12-05). Verification: Overview (Class 1 Division 2 and ATEX Zone 2; 3 Gbps); Technical Specifications: Wi-Fi Radio Specifications, Power, Environmental (IP66/67), Certifications, Minimum operating system software.

[26] "HPE Aruba Networking 560 Series Outdoor Access Points QuickSpecs," HPE, a00094642enw, V14, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00094642enw.html (accessed 2026-12-05). Verification: Overview (1.49 Gbps); Technical Specifications: Wi-Fi Radio Specifications, Antennas (omni, 90° x 90° directional), Power (802.3af cut), Interfaces, Environmental (IP66/67, full solar loading), software versions (InstantOS 8.8.0.0).

[27] "HPE Aruba Networking 560EX Series Hazardous Location Access Points QuickSpecs," HPE, a00043510enw, V13, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00043510enw.html (accessed 2026-12-05). Verification: Overview (1.49 Gbps); Technical Specifications: Wi-Fi Radio Specifications, Power, Environmental (IP66/67), Certifications (Class 1 Division 2, ATEX Zone 2), software versions.

[28] "HPE Aruba Networking 518 Series Hardened Access Points QuickSpecs," HPE, a00056657enw, V14, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00056657enw.html (accessed 2026-12-05). Verification: Overview (3 Gbps, HE80/HE40); Technical Specifications: Power (worst case 25.6 W, 802.3at-compliant), Wi-Fi Radio Specifications, Antennas (RP-SMA connectors), Interfaces, Environmental (IP55), Minimum Operating System Software (InstantOS 8.7.0.0).

[29] "HPE Aruba Networking Mobility Controller Virtual Appliances QuickSpecs," HPE, c05278994, V11, Oct. 19, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05278994.html (accessed 2026-12-05). Verification: Overview ("up to 16,000 concurrent users and 1,000 access points", hypervisors); models MC-VA-10, MC-VA-50, MC-VA-250, MC-VA-1K; scaling with four and six MC-VA-1K instances.

[30] "HPE Aruba Networking Instant Operating System 8.12.0.0 User Guide," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/Aruba-Instant-8.x-Books/Instant-8.x-User-Guide.pdf (accessed 2026-12-05). Verification: chapter "About Instant", section on adding Instant APs to a network ("networks with more than 128 Instant APs be designed as multiple, smaller virtual controller networks with Layer-3 mobility"); the techdocs path serves the current 8.x guide.

[31] "HPE Aruba Networking 670 Series Outdoor Access Points QuickSpecs," HPE, a50009200enw, V9, Aug. 17, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009200enw.html (accessed 2026-12-05). Verification: Overview (3.9 Gbps aggregate peak; Class 1 Division 2 and ATEX Zone 2 for the 670EX models); Technical Specifications: Hardware variants (AP-674, AP-675, AP-677, AP-679), Wi-Fi Radio Specifications, Other Interfaces and Features (2.5 Gbps, SFP, USB-A 5 W, USB-C 10 W), Power (per PoE class), Environmental (IP66/67, full solar loading), Certifications (ATEX Zone 2 and IECEx, EX models).

[32] "HPE Aruba Networking 7200 Series Mobility Controllers," QuickSpecs, HPE, c05272677, V14, Feb. 19, 2024, retired. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05272677.html (accessed 2026-12-05). Verification: first lines, "RETIRED: ... the base products listed herein are now considered obsolete and are no longer available for sale"; Configuration Information, models 7210, 7220, 7240XM and 7280; listed only with "status=" empty in the Resource Library search (see the HPE hub, QuickSpecs).

[33] "Aruba 7000 Series Mobility Controllers," QuickSpecs, HPE, c05272689, V13, Nov. 6, 2023, retired. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05272689.html (accessed 2026-12-05). Verification: first lines, the same "RETIRED" notice; Configuration Information, models 7005, 7008, 7010, 7024 and 7030.

[34] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-05). Verification: fabric persona table ("Stub Wireless Aggregation 6300*, 6400, 8100, 8360"; "WLAN Gateway 7XXX, 9XXX"); wireless integration design points ("Static VXLAN tunnels from each Mobility Gateway to WLAN-Aggregation stub switches"; "Distributed gateways for wireless clients are configured at the WLAN-Aggregation Stub switches"; the Mobility Gateway cluster "secures client onboarding with authentication, role assignment, and enforcement of security policies").

[35] "Supported Devices for AOS-10," HPE Aruba Networking Central 2.5.8 (Classic Central) documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/aos10x/aos10x-overview/supported-devices-aos10.htm (accessed 2026-12-05). Verification: Table 1 Supported APs (AP family, AP model, Minimum AOS-10 GA Software Release, Last Supported Release); lists of newly supported APs per release (10.7, 10.7.1.0, 10.7.2.0); Table 2 Supported Gateways.

[36] "Supported Platforms," HPE Aruba Networking Instant Operating System 8 Release Notes (Instant AOS-8.13.x.x, up to 8.13.3.2), HPE Support Center, sd00007106en_us. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007106en_us&page=GUID-8D1B1E69-641B-468F-8300-FF8EC669657B.html&docLocale=en_US (accessed 2026-12-05). Verification: page needs JavaScript; "Start Here", "Supported Platforms", table "Access Point Platforms" (AP family, series, model, Instant AOS-8 versions supported, minimum and latest).

[37] "Access Point Platforms," AOS-8 Consolidated Release Notes Portal, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaOS/oxygen/AOS-8%20Consolidated%20Release%20Notes%20Portal/start-here/access-point-platforms.html (accessed 2026-12-05). Verification: "Start Here", "Access Point Platforms" table (AP family, series, model, AOS-8.x versions supported, minimum and latest; latest 8.13.3.x); refuses plain browser loads, read with doc-fetcher fetch_doc.

[38] "HPE Networking AP720H Access Point Series," data sheet, HPE, PSN1014921971WWEN, Dec. 2026. [Online]. Available: https://www.hpe.com/psnow/doc/PSN1014921971SAEN (accessed 2026-12-05). Verification: Technical specifications, "Max bandwidths and peak data rate per band" (maximum peak data rate 3.2 Gbps AP721H, 4.7 Gbps AP723H, 9.3 Gbps AP725H).

[39] "HPE Aruba Networking MCR Mobility Conductor End of Sale Announcement (Rev-1)," Feb. 28, 2025, HPE Networking Support Portal. [Online]. Available: https://networkingsupport.hpe.com/notification/product-eol/Tm90aWZpY2F0aW9uOjEyOTgwMQ%3D%3D (accessed 2026-12-23). Verification: overview (original end of sale and end of support dates); milestones; replacement table.

[40] "Forwarding modes of operation," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/ (accessed 2026-12-23). Verification: "Traffic Forwarding Modes"; "Bridge forwarding scaling"; "Roaming" under tunnel forwarding; "Mixed forwarding"; "Best practices & considerations".

[41] "Access point deployments," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/ap-only/ (accessed 2026-12-23). Verification: "Roaming domain scaling"; FAQ (Layer 3 mobility, licences, tunnelled WLANs across a WAN, EVPN-VXLAN).

[42] "Gateway deployments," AOS 10, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gateway/ (accessed 2026-12-23). Verification: "Use cases" (RADIUS proxy, roaming domain scaling); "Roaming with gateways".

[43] "Planning a gateway cluster," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/planning/ (accessed 2026-12-23). Verification: scaling tables; "Maximum cluster capacity"; "Tunnel capacity"; "Base capacity" (80 percent, uplinks); "Redundant capacity"; "MultiZone" (twelve gateways).

[44] "Capacity Planning," Campus Design, Validated Solution Guide, Apr. 7, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-062-reference-architectures-capacity/ (accessed 2026-12-23). Verification: "AOS 10 Gateway Scaling".

[45] "Types of clusters," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/types/ (accessed 2026-12-23). Verification: "Homogeneous clusters"; "Heterogeneous clusters".

[46] "Cluster features," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/features/ (accessed 2026-12-23). Verification: "Stateful failover"; "Live upgrades".

[47] "Cluster formation process," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/formation/ (accessed 2026-12-23). Verification: introduction (automatic and manual modes); "VLAN probes"; "Heartbeats".

[48] "Cluster failover," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/failover/ (accessed 2026-12-23). Verification: the paragraphs on detection, preemption, capacity and VLANs.

[49] "Roaming and the key management service," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/roaming/ (accessed 2026-12-23). Verification: "Workflows"; "Non-fast-roaming users"; "Configuration" (defaults, MDID, 802.11k and 802.11v); "Survivability".

[50] "Survivability," AOS 10, Oct. 22, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/ (accessed 2026-12-23). Verification: tables "Client devices", "Managed devices" and "Services".

[51] "HPE Aruba Networking Central On-Premises 3.0.4.0 User Guide," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-Aruba-Networking-Central-On-Premises-3.0.4.0-User-Guide.pdf (accessed 2026-12-23). Verification: "What's New in AOS-10.8.0.0" (Enhanced Gateway Key Caching for Fast Roaming); "HPE Aruba Networking Central On-Premises Unavailability Impact on AOS-10 Services", Tables 2 to 5; "Feature Availability on HPE DL360"; "Creating an AP System Profile" (Enable Automatic AP Placement); "RTLS Profile"; "Requirements to Measure Application Health", Table 1.

[52] "Tunnel orchestrator," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/ (accessed 2026-12-23). Verification: "APs and gateways in a campus network"; "Cloud survivability for tunnel orchestrator".

[53] "Live upgrade," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/lu/ (accessed 2026-12-23). Verification: "AP live upgrade"; "Upgrading a gateway group"; "Upgrading a device image" (upgrade types).

[54] "Tunnel forwarding," Roles, AOS 10, Oct. 9, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/tunnel-fwd/ (accessed 2026-12-23). Verification: "Supported role types"; "Split role assignment"; "Assignment order"; "Policy enforcement".

[55] "Bridge forwarding," Roles, AOS 10, Oct. 9, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/bridge-fwd/ (accessed 2026-12-23). Verification: "Supported role types"; "Assignment order"; "Policy enforcement"; "Scaling considerations".

[56] "Fundamentals," Roles, AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/fundamentals/ (accessed 2026-12-23). Verification: "Role types" (note on downloadable user roles); "Global client roles".

[57] "AirMatch," AOS 10, Oct. 2, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/airmatch/ (accessed 2026-12-23). Verification: introduction; "AirMatch workflow"; "Wireless coverage tuning".

[58] "ClientMatch," AOS 10, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/clientmatch/ (accessed 2026-12-23). Verification: "Move types"; "Band steer"; "Sticky steer"; "Load balancing steer"; "MU-MIMO steer".

[59] "AirMatch," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/wireless/airmatch.html (accessed 2026-12-23). Verification: "Key Functions of AirMatch".

[60] "Campus Design," Validated Solution Guide (PDF), Dec. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf (accessed 2026-12-23). Verification: "Radio Frequency Design" ("AirMatch", "ClientMatch", "Transmit Power Settings", "Transmit and Basic Data Rates", "Roaming Best Practice", "Target Wake Time"); "AirGroup" and "Personal Device Visibility and Sharing in AOS 10"; "WLAN Features" ("Tunnel Mode Deployment", "Gateway Cluster Design", "Network Integration", "Role Enforcement", "Broadcast Filtering", "Cluster Design Failure Domain"); "Wireless Data Plane Modes"; "WLAN Multicast and Broadcast"; "WLAN Quality of Service" (DSCP to WMM tables, "UCC Prioritization", "DSCP Considerations").

[61] "Planning and deployment," Wi-Fi 7, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/generations/wifi7/plan-deploy/ (accessed 2026-12-23). Verification: "Key design principles"; "SSID planning"; "MLO consideration"; "Security".

[62] "Configuring Advanced Settings for a WLAN SSID Profile," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/aps/conf_wlan_ssid.htm (accessed 2026-12-23). Verification: Table 1: broadcast filtering, DTIM interval, U-APSD, multilink operation.

[63] "Power Save Mode for AOS-10 APs," Classic Central 2.5.8 online help (allowlisted features), HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/allowlist/pwrsave-ap-ovr.htm (accessed 2026-12-23). Verification: the whole topic (release, series, the cases without deep sleep).

[64] "Power Save Recommendation for Access Points," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/power-save-recommendation-for-access-points.html (accessed 2026-12-23). Verification: "About this task"; "Results" (constant and on-demand coverage).

[65] "IPM Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/ipm-profile.html (accessed 2026-12-23). Verification: introduction.

[66] "Architecture," Central location services, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/architecture/ (accessed 2026-12-23). Verification: "Data retention"; "Accuracy" with its note; "Impact of MAC address randomization".

[67] "Design and deployment considerations," Central location services, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/design-deployment/ (accessed 2026-12-23). Verification: "Distance between the access points"; "Minimum RSSI and AP separation"; "Air monitors"; the notes on licences and gateways under "Pre-requisites".

[68] "Overview," Open Locate, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/overview/ (accessed 2026-12-23). Verification: introduction; "High-level design".

[69] "Getting started," Open Locate, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/deployment/ (accessed 2026-12-23). Verification: "Prerequisites"; "Enabling FTM"; "FTM monitor mode".

[70] "FAQ," Open Locate, Oct. 2, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/faq/ (accessed 2026-12-23). Verification: the questions on 6 GHz, on the duration of FTM monitor mode, on Wi-Fi connectivity and on new access points.

[71] "HPE Aruba Networking IoT Operations," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/iot/iot.htm (accessed 2026-12-23). Verification: introduction; Tables 2, 4 and 5 with the Zigbee note; "Licensing"; "AP-Based IoT Connector".

[72] "IoT operations," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/iot-ops/ (accessed 2026-12-23). Verification: "AP as IoT connector" (note on series); "USB based"; "Key considerations and setup".

[73] "Asset Tracking," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/asset-tracking.html (accessed 2026-12-23). Verification: introduction.

[74] "AirMatch FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/airmatch-faq.html (accessed 2026-12-23). Verification: "How can I configure AirMatch?".

[75] "Open Locate," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/open-locate.html (accessed 2026-12-23). Verification: "Known Issues—Open Locate".

[76] "What's New," AOS-10 10.8.2.0, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/wireless/what-s-new.html (accessed 2026-12-23). Verification: "Site-Wide Authentication Survivability and Denylist Synchronization".

[77] "Overview," Central location services, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/overview/ (accessed 2026-12-23). Verification: introduction (AOS 10 and AOS 8 Instant); "Understanding CLE, ALE and Meridian".

[78] "RADIUS accounting," Client auth, Wi-Fi security, Oct. 16, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/auth/radius-acct/ (accessed 2026-12-23). Verification: the sections per forwarding mode; "Summary".

[79] "Dynamic authorization in a cluster," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/gw-clusters/coa/ (accessed 2026-12-23). Verification: "Cluster CoA support"; "CoA with gateway failure".

[80] "Configuring Authentication Survivability on a Branch Gateway," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/gw-clust-tun-orch/conf_auth_surviv.htm (accessed 2026-12-23). Verification: introduction; steps 5 to 8.

[81] "Prerequisites for HPE Aruba Networking Central," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/prerequisites-for-hpe-aruba-networking-central.html (accessed 2026-12-23). Verification: "Prerequisites for Access Points"; "Prerequisites for Gateways".

[82] "AP Uplinks," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/aps/config-uplink.htm (accessed 2026-12-23). Verification: "Configuring AP1X".

[83] "Access point port usage," AOS 10, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/ap-ports/ (accessed 2026-12-23). Verification: the default wired port profiles ("no dot1x").

[84] "WPA3-Enterprise," Security modes, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/modes/wpa3-enterprise/ (accessed 2026-12-23). Verification: the three modes; "Best practices" of each.

[85] "Overview," Security modes, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/modes/overview/ (accessed 2026-12-23). Verification: "6 GHz operation"; "Decoder ring" with notes 1 and 6.

[86] "WPA3-Personal," Security modes, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/modes/wpa3-personal/ (accessed 2026-12-23). Verification: "WPA3-Personal transition mode"; "Best practices" (note on multiple passwords).

[87] "Enhanced Open," Security modes, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/modes/enhanced-open/ (accessed 2026-12-23). Verification: "Enhanced Open transition mode"; "MAC authentication".

[88] "RAPIDS," AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/rapids/ (accessed 2026-12-23). Verification: introduction (Foundation); "Configuring rules" ("Plugged into wired network").

[89] "HPE Aruba Networking Central SaaS subscriptions," ordering guide, HPE, a00125615enw, Rev. 13. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00125615enw (accessed 2026-12-23). Verification: the feature table, row "WIDS".

[90] "RF scanning methods," WIDS/WIPS, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/wids-wips/scanning/ (accessed 2026-12-23). Verification: the table of radio modes; "Access point mode"; "Air Monitor mode".

[91] "Protection," WIDS/WIPS, Oct. 2, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/wids-wips/protection/ (accessed 2026-12-23). Verification: the warning on local laws; "Protection against rogue containment"; "Containment on APs vs. AMs".

[92] "Classification," WIDS/WIPS, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/wids-wips/classification/ (accessed 2026-12-23). Verification: "AP definitions".

[93] "Protected management frames," Security features, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/features/pmf/ (accessed 2026-12-23). Verification: the passage on forged disassociation and deauthentication frames.

[94] "Preparing to add IDPS-Supported Gateways," Classic Central 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/sd-branch/idps/get-started/idps-prepare.htm (accessed 2026-12-23). Verification: Tables 1 and 2; "Gateway reboot scenarios".

[95] "Unified Communications and Collaboration," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/wireless/unified-communications-and-collaboration.html (accessed 2026-12-23). Verification: introduction with its note; "Key Functions of UCC".

[96] "Dynamic Application Prioritization Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/dynamic-application-prioritization-profile.html (accessed 2026-12-23). Verification: introduction and note (Wi-Fi 7, AOS 10.7.2).

[97] "Co-existence with UCC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/co-existence-with-ucc.html (accessed 2026-12-23). Verification: introduction; "Licensing requirements".

[98] "Requirements to Measure Application Health," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/requirements-to-measure-application-health.html (accessed 2026-12-23). Verification: Table 1 and note.

[99] "Deep Packet Inspection," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/deep-packet-inspection.html (accessed 2026-12-23). Verification: introduction; techniques for encrypted traffic.

[100] "Web Content and Reputation," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/web-content-and-reputation.html (accessed 2026-12-23). Verification: introduction.

[101] "Configuring Bandwidth Contracts," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/security/roles_and_policies/conf-bw-contract.htm (accessed 2026-12-23). Verification: introduction (per role, per user, exclude list).

[102] "Air Slice," Classic Central 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/nms/apps/airslice/airslice.htm (accessed 2026-12-23). Verification: "Important Points" (deprecated starting with AOS 10.6).

[103] "Known Issues," HPE Aruba Networking Central release notes, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/release-notes/known-issues.html (accessed 2026-12-23). Verification: Table 1, CNX-204733.

[104] "Supported Devices," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/supported-devices.html (accessed 2026-12-23). Verification: Table 1, Supported Access Points, row "710 Series" (AP-714, AP-715; minimum software release 10.8.2.0; last supported release N/A).

[105] "Features and benefits," Wi-Fi 7, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/generations/wifi7/feature-benefit/ (accessed 2026-12-23). Verification: "Key features" (triggered uplink access with SCS; restricted target wake time).

[106] "Configuring Wi-Fi Easy Connect," Central NAC, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/configuring-wi-fi-easy-connect.html (accessed 2026-12-23). Verification: introduction and steps 1 to 4, with the notes (DPP Provisioning for 2.4, 5 and 6 GHz; Personal or Enterprise security).

[107] "Device Provisioning Protocol," Classic Central 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/nms/apps/dpp/dpp.htm (accessed 2026-12-23). Verification: "DPP Network Access" (cloud authentication set automatically; overlay and underlay; key management options; no 802.11r with DPP-only).

[108] "Configuring Radio Parameters," Configuring AOS-10 APs, Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/aps/conf_radio_settings.htm (accessed 2026-12-23). Verification: "DPP Provisioning" (disabled by default; note on the 6 GHz radio).

[109] "AirGroup," Broadcast and multicast optimization, AOS 10, Oct. 22, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/bc-mc/airgroup/ (accessed 2026-12-23). Verification: overview (role, VLAN, location; effect of broadcast filtering and DMO); "Recommendation".

[110] "Architecture of the AirGroup technology," AirGroup, AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/airgroup/architecture/ (accessed 2026-12-23). Verification: "AirGroup operations in AOS 10"; "Query process" (unicast answers); "Cache synchronization".

[111] "Survivability," AirGroup, AOS 10, Oct. 2, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/airgroup/survivability/ (accessed 2026-12-23). Verification: "Local Central Cache"; "Service Continuity"; "Cache Synchronization".

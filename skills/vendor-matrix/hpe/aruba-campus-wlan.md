# HPE Aruba Networking Campus WLAN

**Scope: HPE Aruba Networking gateways, controllers and access points on sale, checked Dec. 5,
2026.** The file covers the 9000, 9100 and 9200 gateways, the Mobility Controller Virtual
Appliance, and the access points on HPE's access point portfolio page [1]: the 7xx (Wi-Fi 7)
and 5xx and 6xx (Wi-Fi 6 and 6E) series for campus, hospitality, outdoor, hardened and
hazardous locations. It lists the controllers and groups the access points as set out in
[campus-network.md](../../scenarios/campus-network.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. See the [HPE hub](hpe.md) for other product
lines; the switches are in [aruba-campus-switch.md](aruba-campus-switch.md).

A series is listed when the portfolio page shows it [1], and its values come from the series'
QuickSpecs. The hazardous-location (EX) models are listed in the outdoor tables, each after its
base series. Left out:

- 500R and 600R remote access points: desktop units for remote work and small branches [1].
- The 7200 (7205, 7210, 7220, 7240XM, 7280) and 7000 (7005, 7008, 7010, 7024, 7030) Mobility
  Controllers: their QuickSpecs are retired, and the products in them "are now considered
  obsolete and are no longer available for sale" [32], [33]. The gateways and controllers page
  no longer shows them [2], and the 9200 replaces the 7210, 7220 and 7240XM [3]; HPE names no
  successor for the 7280 [3], [32].
- HPE Networking Instant On, a separate line (see the [HPE hub](hpe.md)), and the HPE Juniper
  Networking (Mist) access points, which are not on the HPE Aruba Networking portfolio page [1];
  see [juniper-campus-wlan.md](juniper-campus-wlan.md).

No series on the portfolio page is a zero-roaming system (one radio set feeding many rooms
through antenna units) [1], so this file has no section for it; see
[campus-network.md](../../scenarios/campus-network.md#solution-selection).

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
clients, six to 6,000 and 96,000 [29]. **Mobility Conductor**, hardware or virtual, manages
the AOS-8 controllers of a large campus and is not a controller row [2].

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

## Access points

Groups follow [campus-network.md](../../scenarios/campus-network.md#wi-fi): Wi-Fi standard,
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

## Open items

HPE's documents do not state these, or state them in two ways; they stay marked until a
document or a test settles them.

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
- **"A" models.** The AOS-10 list names an AP-634A, AP-635A, AP-654A, AP-655A, AP-734A,
  AP-735A, AP-754A and AP-755A, from 10.7.2.0 [35]; the QuickSpecs of those series do not
  [13], [12], [5], [4]. They are not listed until a QuickSpecs or product page describes them.
- **Mobility Controller Virtual Appliance forwarding.** Its QuickSpecs gives AP and user counts,
  not throughput [29].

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

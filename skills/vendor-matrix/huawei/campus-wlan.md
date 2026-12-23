# Huawei AirEngine Campus WLAN

**Scope: AirEngine access controllers and access points on sale, V600R026C00 for the Wi-Fi 7 models
[1] and V200R026C00 for the Wi-Fi 6 models and the first Wi-Fi 7 model [2].** This file lists the
controllers and groups the access points as set out in
[campus-network.md](../../scenarios/campus-network.md#wi-fi), so a design can pick the AP for each
place and the switch port that feeds it. After the hardware come the controller's latency and high
availability, then its parts of the campus solution: forwarding, roaming, wireless policy
enforcement, RF optimization, power saving, location, IoT, the Security sections and Application
experience. V600 and V200 are kept apart: a statement that names no train holds for the release its
source covers, [1] for V600 and [2] for V200. See the [Huawei hub](huawei.md) for other product
lines; the switches are in [campus-switch.md](campus-switch.md).

A model is listed when Huawei has an English product page for it on e.huawei.com [3], which
is the public sign that it is on sale. Left out for that reason:

- "S" models (5761S, 6761S, 5762S): each has the radios of its base model [2] and no product
  page.
- Models on Huawei's carrier site (5562, 5561, 6561, 5561R) [4]: the same radios as
  enterprise models, sold through operators.
- Models in the libraries without a product page: 8776-X5F-T, 5776I-X7TH [1]; 5760-22W,
  5760-22WD, 5761-11WD, 5761-11EI, 5762-16W, 5762C-10SW-V2, 5763-11W [2]; the agile
  distributed central APs 9700D-M and 9700D-M1 [2]; the -T controllers 9701-L-T, 9703-H-T and
  9703-S-T [1].

## Software trains

| Train | Library | Models in this file |
|---|---|---|
| V600R026C00 | WLAN AC, Fit AP AirEngine X700 [1] | Every Wi-Fi 7 AP except the 8771-X1T; AirEngine 9701-L, 9703-H and 9703-S controllers |
| V200R026C00 | WLAN Product Documentation [2] | Wi-Fi 6 APs; the 8771-X1T (first supported in V200R023C00); AC6508, AC6805 and AirEngine 9700-M1 controllers; the zero-roaming 9700D-S and 5760-11DH |

Every Wi-Fi 7 AP in the V600 library can work in Fit (controller-managed), Fat (standalone)
or cloud mode [1].

## Access controllers

Ordered by the number of managed APs [3].

| Controller | Train | Max APs | Max users | Forwarding | Ports |
|---|---|---|---|---|---|
| AirEngine 9703-H | V600 | 20,480 | 307,200 | 160 Gbps | 1 × 100G, 2 × 40G, 4 × 25G or 8 × 10G optical (flexible), + 4 × 25G + 4 × 10G optical + 8 × GE combo [1] |
| AC6805 | V200 | 10,240 | 102,400 | not stated | 2 × 40G QSFP+, 12 × 10GE SFP+, 12 × GE; one 40G port and four 10G ports are mutually exclusive [2] |
| AirEngine 9703-S | V600 | 4,096 | 51,200 | 120 Gbps | 2 × 100G or 40G/25G/10G splits, + 4 × 25G + 4 × 10G optical + 8 × GE combo [1] |
| AirEngine 9700-M1 | V200 | 3,072 | not stated | 120 Gbps | 2 × 40G QSFP+, 12 × 10GE SFP+, 12 × GE [2] |
| AirEngine 9701-L | V600 | 512 | 10,240 | 12 Gbps | 2 × 10GE SFP+, 10 × GE [1] |
| AC6508 | V200 | 512 | 4,096 | 10 Gbps | 2 × 10GE SFP+, 10 × GE [2] |

**Native AC.** A switch can act as the controller: the fixed H series S5732-H-V2, S5755-H,
S6730-H-V2, S6750-H and S6780-H manage up to 1,024 APs each, 16 without an AP licence [13],
and the S8700 up to 5,000 (1,000 on the S8700-4) [14]. On the fixed switches the native AC
and M-LAG are mutually exclusive [13]. Licences and stack behaviour are in
[campus-switch.md](campus-switch.md#access).

**Leader AP.** A Fat AP can act as the controller for a small site: it manages Fit APs with
no controller and no AP licence, and is configured through its web system or the CloudCampus
app [60], [2]. Its limits:

- It is for sites with neither a controller nor a cloud platform. It cannot work alongside a
  controller; on a network with one, run the AP in Fit mode instead [60], [2]. Where
  iMaster NCE-Campus is available, the APs run in cloud mode and the platform manages each
  of them directly, so no leader AP is needed [60], [2]. (In cloud mode a "leader AP" is
  elected among the APs of a site for radio calibration and load balancing only [2].)
- Clients roam at Layer 2 only, and not between leader APs [2].
- In bridge mode an independent gateway routes the traffic. In gateway mode the leader AP
  does the routing and NAT for all Fit APs, so it manages fewer of them and loses more than
  half its performance [2]. Bridge mode is the recommended one [60], [2].
- It cannot manage central APs and their RUs, or the zero-roaming 9700D-S [2], and it cannot
  connect to iMaster NCE-CampusInsight [60], [2].

The libraries give the capacity per model-number prefix (AirEngine 8760 covers the
8760-X1-PRO and the 8760R models), not per model; these prefixes are not Huawei's product
series, which are the AirEngine 8700, 6700 and 5700 series [2]. Ordered by Fit APs in bridge
mode:

| Library name | Train | Fit APs, bridge mode | Fit APs, gateway mode | Models in this file |
|---|---|---|---|---|
| AirEngine 8760 | V200 | 48 | 24 | 8760-X1-PRO, 8760R-X1, 8760R-X1E [2] |
| AirEngine 8776 | V600 | 32 | 12 | 8776-X7F-T, 8776-X7THP-T, 8776-X7T-T, 8776-X7ET-T, 8776-X6THP, 8776I-X6ETHP-T [60] |
| AirEngine 6776 | V600 | 32 | 12 | 6776-57T, 6776-X6TH-T, 6776-X7TH, 6776-56TP, 6776-58TI, 6776-X6ETH, 6776-X6H, 6776I-X6TH, 6776I-X7TH, 6776I-X6ETH [60] |
| AirEngine 5760 | V200 | 32 | 12 | 5760-51 [2] |
| AirEngine 5761 | V200 | 32 | 12 | 5761-21, 5761-11, 5761-12, 5761-11W, 5761-12W, 5761R-11, 5761R-11E [2] |
| AirEngine 6760 | V200 | 32 | 12 | 6760-X1, 6760-X1E, 6760R-51, 6760R-51E, 6760-51EI [2] |
| AirEngine 6761 | V200 | 32 | 12 | 6761-22T, 6761-21T, 6761-21, 6761-21E [2] |
| AirEngine 5776 | V600 | 24 | 12 | 5776-X7T-T, 5776-57T, 5776-57, 5776-26, 5776-26-T, 5776-56T, 5776I-X6H, 5776I-X7H, 5776I-X6EH, 5776I-X7EH [60] |
| AirEngine 5773 | V600 | 16 | 8 | 5773-21, 5773-22P, 5773-23H, 5773-23WP, 5773-23W, 5773-25HW, 5773-23HW, 5773-21HW, 5773I-21 [60] |
| AirEngine 5762 | V200 | 16 | 8 | 5762-10, 5762-12, 5762-15HW, 5762-17W, 5762-13W, 5762-12SW [2] |

- The data sheets of the models in the table, cited in the Access points tables, list the
  leader AP among their features and give no capacity; those of the 8760R-X1/X1E,
  6760R-51/51E and 6760-51EI do not mention it [54], [55], [58], which does not override the
  library's rows.
- No leader AP: 6776-26HD [60]; 8771-X1T, the -V2 models 5762C-10-V2 and 5762C-17W-V2, and the
  9700D-S [2]. The data sheets of the 8771-X1T and the two -V2 models do not list it either
  [18], [44], [49].
- Open: the 5775-26WP data sheet lists the leader AP [28], but the library table has no 5775
  row, so its capacity is not stated [60]; see [Open items](#open-items).

**Cloud management.** iMaster NCE-Campus manages APs in cloud mode, without a controller
appliance (see [Software trains](#software-trains)).

### Latency

- **WAC to AP.** The V600 and V200 configuration guides [1], [2] and the CloudCampus library [62]
  state no round-trip limit; see [Open items](#open-items).
- **Detection.** By default an AP sends a CAPWAP heartbeat every 25 s and gives up after six
  (V600 [1]; V200 with N+1 backup), or after three with V200 dual-link backup [2]. So an AP
  takes about 150 s, or 75 s, to notice a dead WAC. Dual-link and N+1 backup wait for this
  timeout; VRRP hot standby does not.
- **WAC pair.** Every interface that carries the heartbeat link (HRP) needs an MTU of at least
  1500 bytes, since its packets cannot be fragmented. Put the two WACs in the same or adjacent racks and
  connect the heartbeat interfaces directly (V600) [1].

### High availability

Both trains have the same four backup modes [1], [2]:

| | VRRP hot standby | Dual-link hot standby | Dual-link cold backup | N+1 backup |
|---|---|---|---|---|
| CAPWAP links per AP | One, to the pair's virtual address | Two, active and standby | Two, active and standby | One; a new one is set up after a failure |
| Synchronized | APs, clients and CAPWAP links | Clients only | Nothing | Nothing |
| Clients at a switchover | Stay online | Stay online | Go online again; open-system clients stay | Go online again, and so do the APs |
| Speed | Fastest | Slower: waits for the CAPWAP timeout | Slow | Slowest |
| Both WACs carry load | No | Yes, if both HRP roles are active | — | Yes, between the N active WACs |
| WACs at two sites | Not supported | Not recommended | Supported | Supported |
| Same WAC model | Required | Required | Not required | Not required |
| Same software version | Required | Required | Required | Recommended |
| Use | High reliability on one site | High reliability with direct forwarding | Low reliability need | Lowest cost |

**Which to choose.** VRRP hot standby is the default for a campus: it is the only mode that keeps
tunnelled traffic, clients and roaming through a failure. To add a second level, make each pair
one virtual WAC and run N+1 between the pairs, the one combination that both trains allow [1],
[2].

**VRRP hot standby:**
- The CAPWAP source address is the VRRP virtual address; keep it out of the DHCP pool of the APs
  [1], [2].
- **Failure detection.** V600: HRP hellos every second, and the peer is failed after five are
  missed [1]. V200: HSB detection packets every 3 s, five times [2].
- **Switchback.** V600 waits 30 minutes by default [1]; on V200 set the VRRP preemption delay to
  30 minutes [2]. A shorter delay can switch back before the data is synchronized [1], [2].
- **Not synchronized:** WIDS entries [1], [2]. On V200 also DHCPv6 leases, so use an external
  DHCPv6 server [2].
- With IPv4 and IPv6 APs, configure VRRP and VRRP6 with the same active WAC [1], [2].

**Dual-link hot standby** has costs that the table hides [1], [2]:
- During the switchover tunnelled traffic stops, new clients cannot join and clients cannot roam.
- It excludes inter-WAC roaming altogether.
- Portal clients must log in again, and DHCP belongs on another device.

**N+1 backup** [1]:
- The standby must manage at least as many APs as the largest active WAC, and the APs of all
  active WACs must be configured on it.
- If two active WACs fail together, APs join until the standby is full; the rest stay down.
- No mode without hot standby synchronizes the configuration. Keep the WLAN configuration of both
  WACs the same by hand.

**Native WAC.** A switch does not support VRRP hot standby. V600 allows N+1 or dual-link cold
backup between a switch and a standalone WAC [1]; V200 allows N+1 only [2].

## Access points

Groups follow [campus-network.md](../../scenarios/campus-network.md#wi-fi): Wi-Fi standard,
then form factor, then maximum rate, highest first. The rate class is BE (Wi-Fi 7) or AX
(Wi-Fi 6 and 6E) followed by the maximum rate Huawei publishes, in Mbps.

- **Radios**: band and MIMO per radio in the default mode [1], [2]. "6" marks a 6 GHz radio;
  brackets give its widest channel, from the rates in the data sheet cited in Rate class:
  11.53 Gbps on 4×4 or 5.76 Gbps on 2×2 is 320 MHz. Not every 6 GHz radio reaches 320 MHz.
  In the Wi-Fi 6 tables the 5 GHz radios carry their widest channel the same way, 160 or
  80 MHz: 2.4 Gbps on 2×2, 4.8 Gbps on 4×4 or 9.6 Gbps on 8×8 is 160 MHz. Where a model
  has several modes, the library gives the width per mode [2].
- **Modes**: the other radio modes the AP can be set to, such as dual-5G (a second 5 GHz radio
  in place of 6 GHz) or dual-6G; RTU: = only with the RTU licence; empty = one band plan [1], [2].
- **Uplink**: the AP's wired ports [1], [2]. Match the fastest one to the switch access speed.
- **PoE**: the lowest power input at which the radios and wired ports work without limits;
  USB, IoT slots and PoE-out are not counted [1], [2]. On a lower class the AP still runs with
  fewer streams, narrower channels or a slower port; see the notes under each table.
- **Max W**: maximum power consumption, without USB and PoE-out [1], [2].
- **RTU**: a right-to-use licence that unlocks more streams. The rate without it ranks the
  model; the rate with it is given in brackets.
- **Antennas**: Smart = built-in smart antennas; Dynamic-zoom = built-in smart antennas
  that switch per packet between a 170° omnidirectional coverage mode and a 60°
  anti-interference mode; Directional and Omni = built-in directional or omnidirectional
  antennas; External = connectors for external antennas [1], [2].
- **IP**: ingress protection rating, outdoor tables only [1], [2].
- **Temp °C**: long-term operating temperature [1], [2].
- **Bluetooth**: the BLE version; None = no Bluetooth radio [1], [2].
- **IoT radios**: radios built in besides BLE, which work without an added module. NearLink
  SLE comes from the libraries [1], [2]. ZigBee and Thread come from the model's data sheet,
  which lists a built-in multi-protocol IoT interface (BLE, ZigBee, HomeKit and Thread,
  Thread after a software upgrade); the libraries list neither, so a model without a data
  sheet shows only NearLink.
- **IoT expansion**: where an IoT module can be added: IoT card slots, and the USB port with
  the most power it supplies to the module; None = neither [1], [2]. Where the libraries
  give a different USB for another part number of the same model, the cell names it. A
  "USB 2.0" with no wattage is a library entry that states none.

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE26560 [16] | 8776-X7F-T | 2.4 4×4 · 5 4×4 · 5 4×4 · 6 4×4 | Dual-6G: 2.4 · 5 · 6 · 6, all 4×4; five radios: 2.4 2×2 · 5 4×4 · 5 2×2 · 6 4×4 · 6 4×4 (320 MHz each) | 2 × 10GE RJ45 | 802.3bt Class 6 | 42.1 | Smart | −10 to 50 | 5.4, 6.0 | NearLink SLE; ZigBee, Thread [16] | USB 2.0, 9 W |
| BE18670 [17] | 8776-X7THP-T | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) |  | 10GE RJ45, 10GE SFP+, GE RJ45 | 802.3bt Class 6 | 33.3 | Dynamic-zoom | −10 to 50 | 6.0 |  | USB 2.0, 9 W |
| BE18670 [5] | 8776-X7T-T | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) |  | 2 × 10GE RJ45 | 802.3bt Class 6 | 35.2 | Dynamic-zoom | −10 to 50 | 6.0 | ZigBee, Thread [5] | USB 2.0, 9 W |
| BE18670 [5] | 8776-X7ET-T | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) |  | 2 × 10GE RJ45 | 802.3bt Class 6 | 35.2 | External | −10 to 50 | 6.0 | ZigBee, Thread [5] | USB 2.0, 9 W |
| BE18670 [18] | 8771-X1T | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) + scanning radio | Dual-5G: 2.4 4×4 · 5 4×4 · 5 4×4 + scanning radio | 2 × 10GE RJ45, 10GE SFP+ | 802.3bt Class 6 | 44.4 | Dynamic-zoom | −10 to 50 | 5.2 |  | USB 2.0, 9 W |
| BE13660 [19] | 6776-57T | 2.4 2×2 · 5 2×2 · 6 4×4 (320 MHz) |  | 5GE RJ45, GE RJ45 | 802.3at | 21.1 | Smart | −10 to 50 | 5.2 |  | USB 2.0 |
| BE13660 [20], [21] | 6776-X6TH-T, 6776-X7TH | 2.4 2×2 · 5 2×2 · 6 4×4 (320 MHz) | Dual-5G: 2.4 2×2 · 5 2×2 · 5 4×4; dual-radio: 2.4 2×2 · 5 4×4 | 10GE SFP+, 10GE RJ45, GE RJ45 | 802.3at | 24.2–24.8 | Dynamic-zoom | −10 to 50 | 6.0 |  | USB 2.0, 5 W |
| BE12900 [6] | 8776-X6THP | 2.4 4×4 · 5 4×4 · 5 4×4 | Dual-radio: 2.4 4×4 · 5 4×4 | 10GE RJ45, 10GE SFP+, GE RJ45 | 802.3bt Class 6 | 33.0 | Dynamic-zoom | −10 to 50 | 5.4, 6.0 | NearLink SLE; ZigBee, Thread [6] | USB 2.0, 9 W |
| BE9330 (BE17980 RTU) [22] | 5776-X7T-T | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | RTU: 2.4 2×2 · 5 4×4 · 6 4×4 (320 MHz) | 10GE RJ45 | 802.3bt Class 6 | 29.1 | Dynamic-zoom | −10 to 50 | 6.0 |  | USB 2.0, 9 W |
| BE7890 [23] | 6776-56TP | 2.4 2×2 · 5 2×2 · 5 4×4 |  | 5GE RJ45, GE RJ45 | 802.3at | 22.3 | Smart | −10 to 50 | 5.2 |  | USB 2.0 |
| BE7890 [24] | 6776-58TI | 2.4 2×2 · 5 4×4 · 6 2×2 (80 MHz) | Dual-radio: 2.4 4×4 · 5 4×4 | 5GE RJ45, GE RJ45 | 802.3at | 23.9 | Smart | −10 to 50 | 5.4 |  | 2 IoT card slots; USB 2.0, 5 W |
| BE7890 [7] | 6776-X6ETH | 2.4 2×2 · 5 4×4 · 6 2×2 (80 MHz) | Dual-radio: 2.4 4×4 · 5 4×4 | 10GE SFP+, 5GE RJ45, GE RJ45 | 802.3at | 25.5 | External | −10 to 50 | 5.4 | ZigBee, Thread [7] | USB 2.0, 5 W |
| BE7890 [8] | 5776-57T | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 5GE RJ45, GE RJ45 | 802.3at | 21.1 | Smart | −10 to 50 | 5.2 | ZigBee, Thread [8] | USB 2.0 |
| BE7200 [9] | 5776-57 | 2.4 2×2 · 5 2×2 | 2.4 2×2 · 6 2×2 (320 MHz), or 5 2×2 · 6 2×2 (320 MHz) | 5GE RJ45, GE RJ45 | 802.3at | 16.0 | Smart | −10 to 50 | 5.2 | ZigBee, Thread [9] | USB 2.0 |
| BE7140 [7] | 6776-X6H | 2.4 4×4 · 5 4×4 |  | 10GE SFP+, 5GE RJ45, GE RJ45 | 802.3at | 24.2 | Dynamic-zoom | −10 to 50 | 5.4 | ZigBee, Thread [7] | USB 2.0, 5 W |
| BE6450 [10] | 5776-26, 5776-26-T | 2.4 2×2 · 5 4×4 |  | 2.5GE RJ45, GE RJ45 | 802.3at | 14.8 | Smart | −10 to 50 | 5.4 |  | USB 2.0 |
| BE5010 [8] | 5776-56T | 2.4 2×2 · 5 2×2 · 5 2×2 |  | 5GE RJ45, GE RJ45 | 802.3at | 16.0 | Smart | −10 to 50 | 5.2 | ZigBee, Thread [8] | USB 2.0 |
| BE3570 [25] | 5773-21 | 2.4 2×2 · 5 2×2 |  | 2.5GE RJ45 | 802.3af | 13.6 | Smart | −10 to 50 | 5.4 |  | USB 2.0 |
| BE3570 [26] | 5773-22P | 2.4 2×2 · 5 2×2 |  | 2.5GE RJ45, GE RJ45 (PoE-out) | 802.3af | 14.0 | Smart | −10 to 50 | 5.2 |  | USB 2.0 |
| BE3570 [27] | 5773-23H | 2.4 2×2 · 5 2×2 |  | 2.5G/GE BiDi optical (LC) | 802.3af | 13.5 | Smart | −10 to 50 | 5.2 |  | USB 2.0 |

On 802.3at the 802.3bt models drop to 2×2 or 4×4 radios with 20 MHz (2.4 GHz) and 80 MHz
(5 and 6 GHz) channels, and keep one wired port, at 2.5 Gbit/s on the 8776-X7T-T, X7ET-T and
X7F-T [1]. The 802.3at models above lose radios or ports on 802.3af [1].

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE6450 [28] | 5775-26WP | 2.4 2×2 · 5 2×2 · 6 2×2 (160 MHz) |  | 2 × 2.5GE RJ45, 3 × GE RJ45 (PoE-out) | 802.3at | 25.5 | Smart | 0 to 40 | 6.0 |  | USB 2.0, 5 W |
| BE3570 [11] | 5773-23WP | 2.4 2×2 · 5 2×2 |  | 2.5GE RJ45, 5 × GE RJ45 (PoE-out) | 802.3at | 14.7 | Smart | 0 to 40 | 5.2 | ZigBee, Thread [11] | USB 2.0, 5 W (9 W on part 50089769) |
| BE3570 [29] | 5773-25HW | 2.4 2×2 · 5 2×2 |  | 2.5G BiDi optical (LC) | 802.3at | 17.6 | Smart | 0 to 40 | 5.2 |  | USB 2.0, 5 W |
| BE3570 [11] | 5773-23W | 2.4 2×2 · 5 2×2 |  | 2.5GE RJ45, 4 × GE RJ45, 2 × pass-through | 802.3af | 13.2 | Smart | 0 to 40 | 5.4 |  | USB 2.0, 5 W |
| BE3570 [30] | 5773-23HW | 2.4 2×2 · 5 2×2 |  | 2.5G/GE BiDi optical (LC), 4 × GE RJ45 | 802.3af | 13.1 | Smart | 0 to 40 | 5.2 |  | USB 2.0 |
| BE3570 [31] | 5773-21HW | 2.4 2×2 · 5 2×2 |  | 2.5G optical (module needed), 4 × GE RJ45 | None: 12 V DC adapter only | 12.6 | Smart | 0 to 40 | None |  | None |

The GE ports on wall plates are downlinks to in-room devices [1].

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BE18670 [32] | 8776I-X6ETHP-T | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G: 2.4 · 5 · 5, all 4×4 | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt Class 6 | 44.9 | External | IP68 | −40 to 70 | 5.4, 6.0 | NearLink SLE | USB 2.0, 9 W |
| BE13660 [3] | 6776I-X6TH | 2.4 2×2 · 5 2×2 · 6 4×4 (320 MHz) | Dual-5G: 2.4 2×2 · 5 2×2 · 5 4×4 | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt | 33.1 | Directional | IP68 | −40 to 70 | 5.2, 5.4 | NearLink SLE; ZigBee, Thread [15] | USB 2.0, 5 W |
| BE13660 [3] | 6776I-X7TH | 2.4 2×2 · 5 2×2 · 6 4×4 (320 MHz) | Dual-5G: 2.4 2×2 · 5 2×2 · 5 4×4 | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt | 33.5 | Omni | IP68 | −40 to 70 | 5.2, 5.4 | NearLink SLE; ZigBee, Thread [15] | USB 2.0, 5 W |
| BE13660 [3] | 6776I-X6ETH | 2.4 2×2 · 5 2×2 · 6 4×4 (320 MHz) | Dual-5G: 2.4 2×2 · 5 2×2 · 5 4×4 | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt | 33.9 | External | IP68 | −40 to 70 | 5.2, 5.4 | NearLink SLE; ZigBee, Thread [15] | USB 2.0, 5 W |
| BE6450 [12] | 5776I-X6H | 2.4 2×2 · 5 4×4 |  | 2.5GE RJ45, 10GE SFP+ | 802.3at | 20.4 | Directional | IP68 | −40 to 70 | 5.2 | ZigBee, Thread [12] | USB 2.0, 5 W |
| BE6450 [12] | 5776I-X7H | 2.4 2×2 · 5 4×4 |  | 2.5GE RJ45, 10GE SFP+ | 802.3at | 20.4 | Omni | IP68 | −40 to 70 | 5.2 | ZigBee, Thread [12] | USB 2.0, 5 W |
| BE6450 [12] | 5776I-X6EH | 2.4 2×2 · 5 4×4 | Dual-5G: 5 2×2 · 5 4×4 (BE7200) | 2.5GE RJ45, 10GE SFP+ | 802.3at | 21.4 | External | IP68 | −40 to 70 | 5.2 | ZigBee, Thread [12] | USB 2.0, 5 W |
| BE3570 [33] | 5773I-21 | 2.4 2×2 · 5 2×2 |  | 2.5GE RJ45 | 802.3at | 18.8 | Omni | IP65 | −30 to 60 | 5.2 |  | None |

On 802.3at the 6776I models drop to 2.4 GHz 2×2 + 5 GHz 2×2 [1].

The 6776I data sheet [15] gives no per-radio rates. Their 320 MHz follows from the
13.66 Gbps on the product page [3], which adds up only with the 6 GHz radio at 320 MHz, as
on the indoor 6776-X6TH-T and 6776-X7TH with the same radios [20], [21].

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX10750 [34] | 8760-X1-PRO | 2.4 4×4 · 5 4×4 (80 MHz) · 5 8×8 (80 MHz) | Dual-radio: 2.4 4×4 · 5 12×12 (80 MHz) or 8×8 (160 MHz) | 2 × 10GE RJ45, 10GE SFP+ | 802.3bt Class 8 | 55.0 | Smart | −10 to 50 | 5.2 |  | IoT card slot; USB 2.0, 5 W |
| AX8350 (AX10750 RTU) [35] | 6760-X1 | 2.4 4×4 · 5 6×6 (160 MHz) | RTU: 2.4 4×4 · 5 8×8 (160 MHz), or 2.4 4×4 · 5 4×4 (80 MHz) · 5 4×4 (160 MHz) | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt Class 6 | 39.9 | Smart | −10 to 50 | 5.2 |  | IoT card slot; USB 2.0 |
| AX8350 (AX10750 RTU) [35] | 6760-X1E | 2.4 4×4 · 5 6×6 (160 MHz) | RTU: 2.4 4×4 · 5 8×8 (160 MHz), or 2.4 4×4 · 5 4×4 (80 MHz) · 5 4×4 (160 MHz) | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt Class 6 | 39.9 | External | −10 to 50 | 5.2 |  | IoT card slot; USB 2.0, 5 W |
| AX6575 [36] | 6761-22T | 2.4 2×2 · 5 2×2 (80 MHz) · 6 4×4 (160 MHz, Wi-Fi 6E) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 24.2 | Smart | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX6575 [37] | 6761-21T | 2.4 2×2 · 5 2×2 (80 MHz) · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 21.2 | Smart | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX5950 [38] | 8761-X1 | 2.4 4×4 · 5 8×8 (80 MHz) |  | 10GE RJ45, GE RJ45 | 802.3at | 23.5 | Smart | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX5375 [39] | 5761-21 | 2.4 2×2 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 17.9 | Smart | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX5375 (AX5950 RTU) [40] | 5760-51 | 2.4 2×2 · 5 4×4 (160 MHz) | Triple-radio: 2.4 2×2 · 5 2×2 · 5 2×2 (80 MHz each); RTU: 2.4 4×4 · 5 4×4 (160 MHz), or 2.4 2×2 · 5 2×2 · 5 4×4 (80 MHz each) | 5GE RJ45, GE RJ45 | 802.3at | 28.8 | Smart | −10 to 50 | 5.2 |  | IoT card slot; USB 2.0, 5 W |
| AX3550 [41] | 6761-21 | 2.4 4×4 · 5 4×4 (80 MHz) |  | 2.5GE RJ45 or 10GE SFP+, one at a time | 802.3at | 22.6 | Dynamic-zoom | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX3550 [41] | 6761-21E | 2.4 4×4 · 5 4×4 (80 MHz) |  | 2.5GE RJ45 or 10GE SFP+, one at a time | 802.3at | 22.6 | External | −10 to 50 | 5.2 |  | USB 2.0, 5 W |
| AX2975 [42] | 5762-10 | 2.4 2×2 · 5 2×2 (160 MHz) |  | GE RJ45 | 802.3af | 11.2 | Smart | −10 to 50 | None |  | None |
| AX2975 [43] | 5762-12 | 2.4 2×2 · 5 2×2 (160 MHz) |  | GE RJ45 | 802.3af | 11 | Smart | −10 to 50 | 5.2 |  | None |
| AX2975 [44] | 5762C-10-V2 | 2.4 2×2 · 5 2×2 (160 MHz) |  | GE RJ45 | 802.3af | 9.4 | Smart | 0 to 40 | None |  | None |
| AX1775 [45], [46] | 5761-11, 5761-12 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 (5761-12: 2 ×) | 802.3at | 12.6–15.3 | Smart | −10 to 50 | 5.2 |  | USB 2.0, 5 W |

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX2975 [47] | 5762-15HW | 2.4 2×2 · 5 2×2 (160 MHz) |  | GE SFP, 4 × GE RJ45 | 802.3at | 15.0 | Smart | 0 to 40 | 5.1 |  | USB 2.0, 5 W (none on part 50084984) |
| AX2975 [48] | 5762-17W | 2.4 2×2 · 5 2×2 (160 MHz) |  | 5 × GE RJ45 | 802.3af | 15.0 | Smart | 0 to 40 | 5.1 |  | USB 2.0, 5 W |
| AX2975 [49] | 5762C-17W-V2 | 2.4 2×2 · 5 2×2 (160 MHz) |  | 5 × GE RJ45 | 802.3af | 9.4 | Smart | 0 to 40 | None |  | None |
| AX2975 [50] | 5762-13W | 2.4 2×2 · 5 2×2 (160 MHz) |  | 2 × GE RJ45 | 802.3af | 12.0 | Smart | 0 to 40 | 5.0 |  | USB 2.0, 5 W |
| AX2975 [51] | 5762-12SW (86 × 86 mm wall box) | 2.4 2×2 · 5 2×2 (160 MHz) |  | 2 × GE RJ45 | 802.3af | 12.0 | Smart | 0 to 40 | 5.0 |  | None |
| AX1775 [52], [53] | 5761-11W, 5761-12W (PoE-out on 12W) | 2.4 2×2 · 5 2×2 (80 MHz) |  | 5 × GE RJ45 | 802.3af | 12.7–13.1 | Smart | 0 to 40 | 5.2 |  | USB 2.0, 5 W |

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AX10750 [54] | 8760R-X1 | 2.4 4×4 · 5 12×12:8 † | 2.4 GHz enhanced: 2.4 8×8:4 · 5 8×8:8; scanning: 2.4 4×4 · 5 8×8 + scanning radio | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt Class 8 | 53.2 | Directional | IP68 | −40 to 65 | 5.2 |  | None |
| AX10750 [54] | 8760R-X1E | 2.4 8×8:4 · 5 8×8:8 (160 MHz) | Triple-radio: 2.4 8×8:4 · 5 4×4 · 5 4×4; scanning: 2.4 4×4 · 5 4×4 + scanning radio | 10GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt Class 8 | 53.2 | External | IP68 | −40 to 65 | 5.2 |  | None |
| AX5950 [55] | 6760R-51 | 2.4 4×4 · 5 4×4 (160 MHz) |  | 5GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt | 35.3 | Directional | IP68 | −40 to 65 | 5.2 |  | None |
| AX5950 [55] | 6760R-51E | 2.4 4×4 · 5 4×4 (160 MHz) |  | 5GE RJ45, GE RJ45, 10GE SFP+ | 802.3bt | 35.3 | External | IP68 | −40 to 65 | 5.2 |  | None |
| AX2400 [56] | 5761R-11E | 2.4 2×2 · 5 2×2 (80 MHz) | Dual-5G: 5 2×2 · 5 2×2 (80 MHz each) | GE RJ45 or GE SFP | 802.3at | 19.6 | External | IP68 | −40 to 65 | 5.2 |  | None |
| AX1775 [56] | 5761R-11 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 or GE SFP | 802.3at | 17.7 | Directional | IP68 | −40 to 65 | 5.2 |  | None |

On 802.3at the 8760R and 6760R models drop to 2.4 GHz 2×2 + 5 GHz 2×2 and their multigigabit
port to GE [2].

† The data sheet gives 160 MHz and 9.6 Gbps at 5 GHz without naming the mode [54]. On the
8760-X1-PRO the 12×12 configuration is limited to 80 MHz and the 8×8 one reaches 160 MHz [2], so
the 160 MHz may hold only in the 8×8:8 mode; the library does not state it for the 8760R-X1.
See [Open items](#open-items).

### Specialist

Rail transport APs, mounted on board [1], [2]:

| Rate class | Model | Radios | Uplink | PoE | Max W |
|---|---|---|---|---|---|
| BE11530 [57] | 5776I-X7EH | One 4×4 radio on 5 or 6 GHz (6 GHz: 320 MHz), or two 2×2 radios (6 GHz: 160 MHz) | 10GE RJ45, GE RJ45 | 802.3at; also AC or DC input | 20.8 |
| AX4800 [58] | 6760-51EI | 2.4 2×2 · 5 2×2 (160 MHz; enhanced: 4×4 on one band) | 5GE RJ45, GE RJ45, 10GE SFP+ | 802.3at | 23.8 |

## Zero-roaming systems

For the solution decision see
[campus-network.md](../../scenarios/campus-network.md#solution-selection). All antennas behind
one system share a channel, so a client moving between rooms does not roam; intranet,
extranet and IoT are physically isolated [3].

| System | Parts | Rate | Coverage | Uplink | Power |
|---|---|---|---|---|---|
| Wi-Fi 7 | AirEngine 6776-26HD with 8 RF ports, one antenna unit (AU) each | 2 × BE3570 (intranet and extranet radios, 2.4 2×2 · 5 2×2 each) [3], [59] | Up to 8 rooms per AP; several APs act as one virtual AP [3] | 2.5GE RJ45 or 10GE SFP+ per network [1] | 802.3at, 39.7 W [1] |
| Wi-Fi 6 | AirEngine 9700D-S distributed AP + up to 8 AirEngine 5760-11DH optical radio units (ORUs) over hybrid cable + up to 8 AUs per ORU; 7 ORUs per DAP recommended [61] | AX10750 (2.4 4×4 · 5 8×8 (160 MHz)) [61] | Up to 64 rooms; ORUs up to 500 m from the DAP, across floors [61] | 10GE SFP+, 2 × 2.5GE RJ45 [2], [61] | AC, with DC as backup, 178 W with eight ORUs; the DAP powers the ORUs [2], [61] |

The Wi-Fi 6 system needs one AP licence, for the DAP; its ORUs and AUs need none [61].

## Forwarding

The WAC's part of WLAN.2. The protocol, its ports and DTLS are in
[capwap.md](../../techniques/capwap.md#data-forwarding-modes). The mode is set per VAP profile, that
is per SSID, and direct forwarding is the V600 default [1].

| Mode | Client data | Authenticated by | When the AP loses the WAC |
|---|---|---|---|
| Tunnel forwarding | In CAPWAP to the WAC | WAC | Clients are disconnected |
| Direct forwarding | From the AP to its own VLAN | WAC; authentication packets still go through CAPWAP | Clients are disconnected, unless a survival policy is set |

- **Which to use.** Tunnel forwarding on a campus, where the solution recommends it for roaming
  between edge nodes [62]. Direct forwarding for branches and for WACs short of throughput: only
  it supports the survival policies.
- **VLANs.** With tunnel forwarding the management and service VLANs must differ, or MAC addresses
  flap; with direct forwarding they should. Avoid VLAN 1 for both [1].
- **Local breakout.** In a tunnelled SSID, ACL rules can send chosen flows out at the AP, which
  translates the client's address to its own [1].

**Service survival when the WAC is unreachable** (direct forwarding only) [1], [2]:

| Policy | Clients already online | New clients | Cost |
|---|---|---|---|
| Service continuity | Stay | Open and PSK join as before; PPSK, DPSK and 802.1X cannot. MAC and Portal clients join only if access without authentication is allowed | No roaming between APs; the WAC's block and allow lists stop working |
| WAN authentication bypass | Stay | The AP authenticates 802.1X and MAC clients itself or against a branch RADIUS server; PPSK also works | The APs must be in a branch AP group; no Portal server at the branch, no accounting; new clients get full access |
| Backup SSID | Must move to it by hand | Join the backup SSID | Its security is PSK, SAE or open |

- **Default.** Service continuity is off on V600 [1] and on with V200 [2]. Set it explicitly when a
  design mixes the two.
- **802.1X at a branch needs WAN authentication bypass.** The AP's built-in RADIUS server
  supports EAP-TLS, PEAP and TTLS. Clients roam only inside their branch AP group [1].
- **Not supported.** V600: branch AP groups on a native WAC, and WAN authentication bypass on
  eKitEngine devices [1]. V200: WAN authentication bypass on the AirEngine x762 and x763 series
  and on central APs [2].

**Guest traffic to a second WAC (Navi AC).** Local WACs tunnel the guest SSID to a chosen central
WAC, which controls the guests apart from the employees. Tunnel forwarding only; the local WAC and
the Navi AC cannot share a mobility group [1].

## Roaming

The WAC's part of WLAN.4. The 802.11 mechanisms are in
[wlan-roaming.md](../../techniques/wlan-roaming.md).

**What makes a roam Layer 2 or Layer 3.** Same VLAN (or VLAN pool) and same roaming domain: Layer 2.
Otherwise Layer 3. Give two subnets that reuse one VLAN ID different roaming domains, or the
client loses service after the roam [1].

**Where the traffic goes after a Layer 3 roam** (V600) [1]:

| | Tunnel forwarding | Direct forwarding |
|---|---|---|
| Same WAC | New AP, then WAC | New AP, WAC, back to the first AP |
| Another WAC | New AP, new WAC, first WAC | New AP, new WAC, first WAC, back to the first AP |

In direct forwarding the first AP is the client's home agent by default. Where the WAC reaches the
client's gateway at Layer 2, make the WAC the home agent and the detour to the first AP goes away
[1].

**Between WACs** (mobility group) [1], [2]:
- At most 16 WACs; no more than four where many clients roam between them. A WAC belongs to one
  group.
- Design for Layer 2 roaming between WACs: Layer 3 roams load the first AP or WAC in either
  forwarding mode.
- **Versions.** V600 WACs connect within two R versions of each other [1]. A group that mixes V200
  and V600 must run the same RC version, and every WAC the same authentication domain [1], [2].
- **Not possible:** roaming between a standalone and a native WAC, and roaming between WACs that
  use dual-link hot standby [1], [2].
- A VRRP pair is one member, by its virtual address [1].
- Clients beyond the capacity of a smaller WAC fail to roam to it, so use WACs of similar size
  [1], [2].

**Fast roaming:**

| Method | V600 default | Rules |
|---|---|---|
| PMK caching | Enhanced form off | 802.1X only. The WACs of a mobility group share the PMK, so it helps at an AP the client has not visited [1] |
| 802.11r | Off | Within a WAC over the air or over the DS; between WACs over the air only [1]. 6 GHz supported on some APs [2] |
| Huawei proprietary 802.11r | Off | Only for some Huawei terminals; excludes PMF, so it cannot run on a WPA3 SSID [1] |
| Smart roaming | On | Moves sticky clients with 802.11k and 802.11v, below 20 dB SNR; clients under 15 dB are disconnected [1] |
| AI roaming | On | Predicts the move from the client's profile; see below |

- **802.11r and old clients.** V600 advises turning it off when clients fail to roam [1]; V200 does
  not recommend enabling it, and asks for the client offline delay when it is on [2]. Test the client
  base first.
- **AI roaming does nothing on a WPA3 SSID.** It does not work with PMF [1], [2], which WPA3
  requires [1]. Do not count on it in a WPA3, 6 GHz or WPA3-only Wi-Fi 7 design; use 802.11r there.
- **AI roaming's other needs.** Layer 2 connectivity between the APs, and an independent scanning
  radio for the coordinated measurement; other APs fall back to smart roaming with client profiles
  [1], [2]. For a V200 standalone WAC the solution guide adds: 5 GHz only, and not between WACs [62].
- **AI roaming, V200 APs without it:** AirEngine x762, 5763-11W, and the 9700D series and 9700D-S [2].

**ASFN zero roaming.** All APs of a domain share one BSSID and channel, so the client sees one AP and
never roams; meant for automated guided vehicles in warehouses [1]. The price is high [1]:
- Off by itself when WPA3 on 6 GHz, PMF or WEP is enabled.
- It turns off band steering, load balancing, smart and AI roaming, 802.11k, v and r, and MLO.
- Same AP model, same radio and same settings in the domain, usually one floor. No more than four
  SSIDs per radio.
- Keep APs at full PoE power: low-power mode can break the domain.

The distributed products are in [Zero-roaming systems](#zero-roaming-systems).

## Wireless policy enforcement

The WAC's part of WLAN.5. Policy is written as security groups on iMaster NCE-Campus; see
[campus-solution.md](campus-solution.md#wired-policy-enforcement).

| Controller | Free mobility is enforced on | How the enforcement point learns the group |
|---|---|---|
| Standalone WAC and Fit APs | The core or border switch beside it, not the WAC [62] | IP-Group entries pushed by NCE-Campus [62] |
| Native WAC, VLAN campus | The core switch that hosts it [62] | It authenticated the client itself |
| Native WAC, VXLAN campus (‡) | Not stated for wireless: the traffic enters the virtual network at the border node, while the example deploys the policy on the edge nodes only [62] | See [Open items](#open-items) |
| Cloud APs | Not supported [62] | — |

**With a standalone WAC** [62]:
- Use tunnel forwarding, so that all client traffic reaches the core or border switch.
- Turn on Layer 2 user isolation, or two clients on one WAC reach each other without passing the
  switch. On V600, also turn off the broadcast and multicast to unicast conversion.
- On V600, create UCL groups on the WAC by hand, with the names and IDs of the security groups.

**On the WAC itself.** A V600 WAC knows dynamic user groups and static resource groups, but the
controller cannot push security groups to it by subscription [1]. On V200 a client can be
authorized with a VLAN or a UCL group, not both [2].

## RF optimization

The WAC's part of WLAN.6. Huawei calls the automatic part **radio calibration**. It needs no licence
on V600 [1].

**Channel, width and power** [1]:
- **Algorithms.** Channel (DCA) and power (TPC) are on by default; channel width (DBS) adapts the
  width to load and interference. On V200, turn DBS off where many clients want wide channels [2].
- **When.** Every 24 hours, starting at 03:00. Part of the network is recalibrated when an AP joins
  or leaves, or the radio environment gets worse.
- **Big-data calibration.** iMaster NCE-CampusInsight adds a forecast from the day's data, so that the
  night-time result fits the daytime load.
- **6 GHz.** The preferred scanning channels are chosen first.
- **Dual-5G APs.** The two 5 GHz radios cannot hear each other. With automatic power on, leave both
  enabled and bound to an SSID [1], [2].
- **DFS.** Repeated or simultaneous radar detections are needed before an AP treats a signal as radar.

**Wide channels in dense deployments (iCSSR)** [1]: APs on one channel coordinate who transmits, and
dynamic-zoom antennas narrow the beam. It is what lets 80 MHz be used throughout where only three
such channels exist. Needs ceiling-mounted APs; with the China country code, V600 APs with dynamic-zoom
antennas. On V200, only the AC6805, AC6508 and 9700-M1 with the AirEngine x760 series and some V600
APs [2].

**Client steering** (V600) [1]:

| Function | Default | Behaviour |
|---|---|---|
| Band steering | On | To 5 or 6 GHz: holds back 2.4 GHz probe responses and moves clients after they join; rejecting 2.4 GHz associations is off by default. Needs one SSID and security policy on all bands |
| Preference on 6 GHz APs | 5 and 6 GHz balanced | Can be set to prefer 6 GHz |
| Load balancing | On | Starts at 20 clients |
| 802.11k, 802.11v | On | Turn off only for old clients that fail |
| User admission control | — | Limits clients per radio by number or SNR; keeps room for roaming clients |

- With an SSID that must reach 6 GHz, "same security policy" means WPA3 or OWE on every band; see
  [wlan-security.md](../../techniques/wlan-security.md#band-and-generation-constraints).
- **V200 APs.** AirEngine x76x and x77x do not hold back probe responses on 2.4 GHz; they move the
  client after it has joined. Load balancing between APs does not work on the x762 and the 5763-11W
  [2].
- **MLO (Wi-Fi 7)** is off by default, uses two radios at most, and needs one SSID on both [1].

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

**Clients** (same on V600 [1] and V200 [2]):
- **U-APSD** is on by default and needs WMM.
- **Target wake time (TWT)** is off by default, set per SSID. Huawei advises leaving it off where
  clients and APs implement it differently.
- **Keeping clients awake.** A V600 SSID can send frames to clients that fail in power save, at
  the cost of their battery and of airtime; not every client responds [1].

**Access points:**
- **AP sleep.** An idle AP turns off all but parts such as the CPU, which saves 80 to 90 percent of
  its energy, and is back within one minute. Turning off the PoE port saves all of it [62].
- **Who decides.** iMaster NCE-CampusInsight recommends the hours and the APs from seven days of
  client data; it needs at least five APs in the region, 10 users and a regular daily pattern.
  Sentinel APs should stay on. It suits offices, canteens, classrooms and libraries, not dormitories
  [63].
- **IoT.** CampusInsight does not recommend sleep for APs it recognizes as IoT gateways [62]. If you set
  the hours yourself, exclude those APs.
- **By hand.** An SSID or a radio can be turned off on a schedule; `ap-wakeup all` wakes every
  sleeping AP [1].
- **Not supported.** V200: AirEngine 5700S and 6700S series [2].
- **Low PoE class.** `display ap power-workmode` shows whether an AP runs normal, limited or
  insufficient [1]; what each class cuts is under the tables of [Access points](#access-points).
- **CSI sensing.** V600 APs can detect people from the Wi-Fi channel, for lighting and air
  conditioning through a third-party system. A sleeping AP senses nothing [62], [63]. It lowers the
  gain of iCSSR on 5 GHz [1].

## Location

The WAC's part of WLAN.8. The APs measure, a location server computes; for people counting and
interference that server can be iMaster NCE-CampusInsight, with its wireless location add-on licence
[63]. The methods are in [indoor-location.md](../../techniques/indoor-location.md). Huawei states no
accuracy in metres; see [Open items](#open-items).

| Method | Measures | Needs | Use |
|---|---|---|---|
| Wi-Fi terminal location | Signal strength | Three APs that hear the client | Visitor flow, finding rogue APs (with WIDS) [1] |
| FTM, AP self-calibration | Travel time between APs | Some V600 APs only; four anchor APs; CampusInsight | Placing the APs on the map [1], [2] |
| FTM, network side | Travel time to a tag or badge | FTM in the tag; IoT server over MQTT | Personnel and assets in mines, stations, airports [1] |
| Bluetooth terminal and tag | BLE signal strength | Built-in Bluetooth; three APs for a tag | Wayfinding, assets [1] |
| AeroScout tags and clients | Signal strength | An AeroScout server | V200; the x760 and x761 series from V200R022C10 [2] |

- **AP layout for signal strength:** at most 4 m high, at most 15 m apart, omnidirectional antennas,
  no obstacle between AP and target. Directional antennas cannot be used [1], [2].
- **FTM limits:** not at 320 MHz, poor above 70 percent channel use, less precise with directional or
  external antennas. Good in open areas, not in dormitories or tunnels [1].
- **V200 APs with one-AP location only:** AirEngine x762 except the -V2 models [2]. They
  cannot give a position by triangulation.
- **Report straight to the server.** Data can also go through the WAC, which loads it; for
  AeroScout on V200, that works with VRRP hot standby but with no other backup mode [2].
- **Bluetooth.** Keep 2.4 GHz on channels 1, 6 and 11; turn off broadcast on APs that only scan [1].

## IoT

The WAC's part of WLAN.9. The IoT radios and slots per model are in
[Access points](#access-points).

- **Data path.** The AP talks to the IoT server directly; the WAC only configures it [1], [2]. So the
  AP's management network must reach the IoT server.
- **Ways to attach a radio** [1]:

| Attachment | Protocols | Notes |
|---|---|---|
| Built-in module | BLE, ZigBee, RFID | Serial, or a container on the AP |
| Card, PCIe or USB | By the card's vendor | Serial up to 115,200 bit/s; Ethernet for shelf labels; container for edge computing |
| RS-485 port | Serial devices such as a UPS | Some models only |
| NearLink (SLE) | NearLink | Data to an MQTT server; no roaming between WACs; a licence for SEW authentication |

- **Card combinations.** A V600 AP takes one PCIe card, the double-width Ethernet type [1]. A V200 AP
  takes two cards, of which one may be serial [2].
- **One container per AP**, so one card or module can use that mode [1].
- **WAC failure.** APs can keep the IoT service running when CAPWAP is down (IoT service
  continuity) [1], [2].
- **Not on eKitEngine:** containers, the MQTT integration platform and SLE [1].

## Security

The WAC's and AP's part of the campus Security sections. Unauthorized access prevention (rogue hub,
router and Wi-Fi sharing detection) and SmartAD run on the access switch, not on the AP;
see [campus-switch.md](campus-switch.md#security). The iMaster NCE-Campus side is in
[nce-campus.md](nce-campus.md#security).

### Endpoint authentication

802.1X, MAC address and Portal authentication end on the WAC, with iMaster NCE-Campus as the RADIUS
server ([nce-campus.md](nce-campus.md#endpoint-authentication)).

- **MAC and 802.1X together.** On the WLAN a client must pass both, so the MAC address acts as a
  whitelist [1]. On a wired port either one is enough.
- **RadSec.** RADIUS over TLS on V600R026C00 WACs and APs [1], [62]. The V200 library does not
  mention it [2].

**When the RADIUS server is down** [1], [2], [62]:

| SSID | What the WAC can do |
|---|---|
| MAC address or Portal | Give chosen rights, or keep only the users already online |
| 802.1X | No bypass. Prepare a second SSID of type "service backup" that turns on by itself when the RADIUS server is down |

The backup SSID is open in Huawei's V200 example [62]; the V600 guide uses MAC authentication on it
[1]. Restrict it to the few services that must survive. It is a different network name, so managed
devices need it in advance. A second RADIUS server, such as an authentication component, avoids the
case.

### Endpoint identification

- **Wi-Fi 7 APs, V600R026C00.** Terminal identification 2.0 reads DHCP, mDNS and HTTP and
  is on by default; enhanced terminal identification adds ASTERIX, DNS, P2P and MQTT and is
  off by default. Both are set in the AP system profile [1].
- **Wi-Fi 6 APs, V200R026C00.** Terminal type identification is a NAC extended function:
  the AC identifies terminals from MAC OUI, DHCP options, HTTP User-Agent and mDNS and sends
  the type to the RADIUS server [2].

### Infrastructure device authentication

**The AP as an 802.1X client.** An AP can authenticate to its switch port with EAP-PEAP or EAP-TLS
[1], [2]:
- **Releases.** A V600R024C10 WAC with V200 APs; a V600R025C00 or later WAC with V200 APs or V600R025C00
  and later [1].
- **First connection.** The AP gets its profile and certificate from the WAC, so the port must let
  it through before that, or the AP is prepared by hand [1].

**Rogue devices behind an AP.** Switch-side detection depends on the forwarding mode [13]:
- **Direct forwarding.** Unauthorized hub detection on the switch port facing the AP raises
  false alarms, so leave it off there; router and Wi-Fi sharing detection still apply.
- **Tunnel forwarding.** The switch detects no unauthorized access behind the AP, and
  SmartAD does not inspect traffic inside CAPWAP.
- **Roaming.** SmartAD does not check wireless dumb endpoints that roam between access
  switches.

### Link encryption

Some V600 APs support MACsec on the wired uplink; confirm the model in Info-Finder [1]:
- **Keys.** A static CAK and CKN, the same on AP and switch.
- **On the switch.** Policy should-secure, SCI included, and a replay window other than zero. The AP
  uses 1024, while the switch defaults to 0; see
  [campus-switch.md](campus-switch.md#link-encryption).
- **Effect.** The AP drops client traffic until the session is up.

The alternative is DTLS on the CAPWAP data channel, off by default and at a cost in WAC throughput; see
[capwap.md](../../techniques/capwap.md#cross-vendor--variants).

### WLAN security

**Security policies** (V600R026C00) [1]. No policy is configured by default, so every SSID needs one.

| Policy | Notes |
|---|---|
| WPA3-Personal (SAE) | Transition mode with WPA2 exists, but not at 6 GHz. SAE AKM 24 and 25 cannot be enabled; see [Open items](#open-items) |
| WPA3-Enterprise | WPA3 only, transition and 192-bit modes; see [Open items](#open-items) for what clients need |
| OWE | Encryption for open networks, without a password |
| WPA2 | Personal and Enterprise; not at 6 GHz |
| WAPI | Not at 6 GHz |

**One key per user or device**, without 802.1X [1]:

| Type | Where the keys are | Note |
|---|---|---|
| PPSK | On each WAC | Roaming between WACs with 802.11r only if both hold the same keys |
| DPSK | On the RADIUS server, by MAC address | Needs MAC authentication; not with Navi AC |
| RPSK | On the RADIUS server; the key is bound to the MAC address at first use | For devices whose MAC address is not known beforehand |

**Wireless intrusion** [1]:
- **Detection.** The APs report nearby APs, clients, bridges and ad-hoc devices, and detect floods,
  spoofed deauthentication, weak IVs and password guessing. Attackers can go to a dynamic blacklist.
- **Containment.** The AP sends deauthentication frames toward rogue APs, open interfering APs,
  clients and ad-hoc devices. It has **no effect where management frames are protected**, so not on
  WPA3 or OWE networks. Plan to find a rogue AP and disconnect it by switch port instead.
- **Radios.** Scanning on a radio that serves clients adds short delays. Use an AP with a scanning
  radio where voice and video matter.
- **Switchover.** The detection entries are lost when the standby WAC takes over.

IP source guard and dynamic ARP inspection are available on the AP as well [1].

**Wi-Fi Shield (PHY protection)**, sold as the Secure Campus AP add-on [1]:
- **What it does.** The AP uses beamforming and an extra antenna to send a jamming signal
  that cancels only at the protected client's location. An eavesdropper elsewhere
  receives a mix of data and jamming it cannot demodulate. Each protected client gets its
  own jamming, updated as it moves. It works below WPA encryption, not instead of it.
- **Modes.** Per SSID (every client of the SSID) or per VIP user (radio profile). For VIP
  users the radio-profile setting wins; the SSID setting covers everyone else.
  Security-first rejects and disconnects clients older than Wi-Fi 5 (802.11ac Wave 2) on
  V600R024C10 and later, older than Wi-Fi 6 on V600R024C00; service-first admits them
  without protection.
- **Cost and prerequisite.** Beamforming must be enabled. Enabling PHY protection degrades
  air-interface performance.
- **Clients.** The AP documentation protects Wi-Fi 5 Wave 2 clients from V600R024C10 [1],
  while the solution concept states that a client needs Wi-Fi 6 or later [62]; see
  [Open items](#open-items).
- **APs.** Only some Wi-Fi 7 APs on V600 support it; confirm the model in Info-Finder [1],
  [62]. Supported according to their data sheets:
  - **Indoor:** 8776-X7T-T and 8776-X7ET-T [5], 8776-X6THP [6], 8776-X7F-T [16],
    8776-X7THP-T [17], 6776-X6H and 6776-X6ETH [7], 6776-X6TH-T [20], 6776-58TI [24],
    5776-X7T-T [22], 5776-26 and 5776-26-T [10].
  - **iGuard:** 6776-X7TH [21].
  - **Outdoor:** 8776I-X6ETHP-T [32]; 5776I-X6H, 5776I-X7H and 5776I-X6EH [12].

  Support on the other Wi-Fi 7 APs in this file is unconfirmed; see
  [Open items](#open-items). eKitEngine devices do not support it [1].
- **Controllers.** On V600 the WLAN security hardware table lists the AirEngine 9701-L,
  9701-L-T, 9703-H, 9703-H-T, 9703-S and 9703-S-T [1]. A switch acting as native WAC can
  also deliver it [62].
- **Licence.** One per protected AP, under either of two control items:
  - **On-premises WAC.** "Wireless Access Controller AP Wi-Fi Shield Resource License (1
    AP)" (88039VXM, L-WAC-WiFiShield-1AP), loaded on the WAC; the licence table also lists
    the V200 AirEngine 9700-M1, AC6805 and AC6508 from V200R024C10. The licence is then
    enabled per AP or AP group with `feature-switch security ... enable`, and the WAC needs
    at least as many licences as protected APs [1].
  - **iMaster NCE-Campus.** "N1-CloudCampus, Add-On Package, Secure Campus, AP, Per Device"
    (88039SYW, N1-SEC-AP), from V600R025C00, with SnS of 1 to 10 years; its only function
    item is "Management License, Wi-Fi Shield, Per Device" [1], [13]. It raises the number
    of PHY protection APs on iMaster NCE-Campus, where the licence is switched on per Fit AP
    or cloud AP [62]; see [nce-campus.md](nce-campus.md#wlan-security).

## Application experience

### Application recognition

- **Where it runs.** On V600 the AP recognises applications [1]. On V200 it is the AP with direct
  forwarding, and the WAC and the AP with tunnel forwarding; on the WAC it lowers forwarding
  performance, on the AC6805 "greatly" when statistics are on too [2]. Leave it on the AP unless the
  WAC must do it.
- **WAC models.** V600: 9701-L, 9703-H and 9703-S with their -T variants [1]. No licence [1].
- **Database.** Load the current signature database on APs and WAC; a V600 WAC cannot send one to
  APs on V200R019C00 or earlier [1]. Databases differ in size between devices, so WAC, AP and switch
  can name the same flow differently [63].
- **What it does not see**: packets over 1,500 bytes, and fragments, which count as plain TCP or UDP
  [1].

### Classification and marking

The default follows the client's Wi-Fi priority, not its DSCP [2]:

| Direction | Default (V200) | Effect |
|---|---|---|
| Client to network | DSCP = Wi-Fi priority (UP) × 8 | Voice sent at UP 6 becomes DSCP 48, the class of routing protocols |
| Client to WAC, outer CAPWAP header | The same | The wired network queues the tunnel by that value |
| Network to client | UP = DSCP ÷ 8, rounded down | Voice at DSCP 46 goes out at UP 5, in the **video** category |

- **Change both directions for voice.** RFC 8325 keeps the client's DSCP upstream and maps DSCP 46
  to UP 6 ([qos.md](../../techniques/qos.md#mapping-between-layers)). On V200, in the traffic
  profile [2]:
  - `priority-map upstream trust dscp`
  - `priority-map tunnel-upstream trust dscp`
  - `priority-map downstream dscp 46 dot11e 6`
- **Then the clients' DSCP is trusted.** Do it on SSIDs of managed devices. On the others, remark by
  application or ACL.
- **V600.** The example output shows the same UP and DSCP tables, but DSCP already trusted for the
  tunnel header [1]. The V600 guide describes no command to change them; see [Open
  items](#open-items). ACL-based remarking (`traffic-remark`, eight rules per direction) sets the
  DSCP or the UP [1].

### Queuing and scheduling

- **Four air categories (WMM)**: UP 6 and 7 voice, 4 and 5 video, 0 and 3 best effort, 1 and 2
  background [1].
- **Intelligent multimedia scheduling**, on by default [1]: sends voice and video first, keeps their
  delay under a target (20 ms voice, 50 ms video) and slows large TCP uploads. It works for traffic
  marked DSCP 46 or 32, or recognised as a meeting application. Supported on the AirEngine x760,
  most x761 and the x776 [62]. On the x762, x562, x771, x773 and x573, Huawei advises a limit of 40
  Mbps per client in each direction instead [1].
- **Per-application help on some V600 APs (x776)** [62], [1]: cloud desktop (L4S marking, which must
  be enabled on client and server too), documents and chat in WeCom, DingTalk, Lark, WPS and Office
  365, and screen projection to IdeaHub. Off by default.

**VIP users** (user, guest or MAC address set on NCE-Campus) [62], [1]:

| Function | Default | Limits |
|---|---|---|
| Join a full SSID in place of another client | Must be set up on the WAC | — |
| Reserved airtime | 20% | Shared by all VIPs of a radio |
| FastPass, guaranteed time slices | 5 VIPs, 25% of every 20 ms | The sixth VIP gets nothing extra. **One AP only** among those that hear each other on a channel |
| Power control per packet | On | x776, 5 GHz only |

Keep the VIP list short: with FastPass on one AP per channel and five users, it is for a boardroom,
not for a floor.

- **HQoS on V200**: on the WAC only the 9700-M1, with tunnel forwarding; on Wi-Fi 6 and 7 APs. Only
  for users authorized by group (802.1X, MAC, PPSK), not on open or shared-key SSIDs [2].

### Application policy

A SAC profile bound to the VAP profile remarks, limits or drops each recognised application [1],
[2]. It is set on the WAC, not on NCE-Campus; see [nce-campus.md](nce-campus.md#application-policy).
For experience data, the AP reports voice and video quality to CampusInsight; on V200 this function
(SEA) is off by default and missing on the x762 and x562 [2].

## Open items

Huawei's documents do not state these; they stay blank or marked until a document or a test
on the AP settles them.

- **5775-26WP leader AP capacity.** Its data sheet lists the leader AP [28], but the library's
  capacity table has no row whose name matches it [60]. See [Access controllers](#access-controllers).
- **8760R-X1 5 GHz channel width (†).** The data sheet gives 160 MHz and 9.6 Gbps at 5 GHz
  without naming the mode [54]; on the 8760-X1-PRO the 12×12 configuration, which is the
  8760R-X1's default, is limited to 80 MHz [2]. See [Wi-Fi 6, outdoor](#wi-fi-6-outdoor).
- **8776-X7F-T 6 GHz channel width in the default mode.** The data sheet gives per-radio
  rates only for the five-radio mode, 320 MHz on both 6 GHz radios [16]; for the default
  dual-5G mode it gives none, so the Radios cell shows no width. See
  [Wi-Fi 7, indoor](#wi-fi-7-indoor).
- **Wi-Fi Shield client standard.** The AP documentation protects Wi-Fi 5 (802.11ac Wave 2)
  clients from V600R024C10 [1]; the solution concept requires Wi-Fi 6 or later [62]. See
  [WLAN security](#wlan-security).
- **Wi-Fi Shield on the other Wi-Fi 7 APs.** Support is unconfirmed on every 5773 and 5775
  wall plate and indoor model, 5776-56T, 5776-57T, 5776-57, 6776-56TP, 6776-57T,
  6776I-X6TH/X7TH/X6ETH, 5776I-X7EH and 8771-X1T; Info-Finder holds the per-model
  specification [1], [62]. See [WLAN security](#wlan-security).
- **WAC to AP latency.** The V600, V200 and CloudCampus libraries state no limit [1], [2], [62]. POC
  check for a remote site: add delay on the path until APs drop, and note the last value at which
  clients still join and roam. See [Latency](#latency).
- **Switchover time.** The libraries rank the backup modes from fastest to slowest and give no
  figures [1], [2]. For dual-link hot standby, the V600 guide says both that the AP waits for the
  CAPWAP timeout and that the standby tells the APs once HRP is lost [1]. POC check: with traffic
  from clients in both forwarding modes, power off the active WAC, then pull its uplink, then the
  heartbeat link, and measure the loss each time. Expected with VRRP hot standby: clients stay
  online. See [High availability](#high-availability).
- **AI roaming between WACs and bands.** The solution guide limits it to 5 GHz and to one WAC, in its
  V200 standalone WAC chapter [62]; the WLAN guides state neither limit [1], [2]. See
  [Roaming](#roaming).
- **SAE for Wi-Fi 7 clients.** The V600 guide says that SAE AKM 24 and 25 cannot be enabled [1],
  while the WPA3 specification requires AKM 24 for Wi-Fi 7 on a Personal network; see
  [wlan-security.md](../../techniques/wlan-security.md#cross-vendor--variants). POC check: join a
  Wi-Fi 7 client to an SAE SSID with MLO on, and see whether it associates as 802.11be and with MLO.
- **WPA3-Enterprise clients.** The V600 guide describes three modes, but its precautions require
  GCMP-256, a SHA-384 key suite and protected frames of every WPA3-Enterprise client, and the text
  allows EAP-TLS only [1]. That fits the 192-bit mode; the guide does not say whether the other two
  are free of it. POC check: join an ordinary WPA3-Enterprise laptop with PEAP to an SSID in
  WPA3-only mode. See [WLAN security](#wlan-security).
- **Priority mapping on V600.** The V600 guide shows the mapping in an example output only, with
  upstream trust on the Wi-Fi priority, and documents no command to change it [1]. POC check: send
  DSCP 46 from a laptop at UP 6 and at UP 0, and read the DSCP on the AP's wired port; then send
  DSCP 46 to the laptop and read the UP over the air. See [Classification and
  marking](#classification-and-marking).
- **Location accuracy.** No figure in metres for any method [1], [2], [63]. Measure it on site. See
  [Location](#location).
- **Free mobility for wireless with a native WAC in VXLAN (‡).** Huawei's example brings wireless
  traffic into the virtual network at the border node, and deploys the policy matrix on the
  aggregation (edge) switches only [62]. The VLAN example does enforce on the core. POC check:
  deploy the matrix on the border node too, and test wireless to wireless and wireless to wired
  between two groups. See [Wireless policy enforcement](#wireless-policy-enforcement).

To settle a width on an AP, `display ap configurable channel` shows the channels a radio
supports [1]; try the wide channel on it.

## References

[1] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Get to Know the Product > Product Description > [Indoor Settled AP, Wall Plate AP, Outdoor AP, Rail Transportation AP (Wi-Fi 7), WLAN Access Controller] > [model] Product Features; Get to Know the Product > Hardware Description > Chassis > [category] > [model] (Overview; Ports; Technical Specifications: maximum number of physical ports, input voltage range, maximum power consumption, MIMO spatial streams, radio interface, long-term operating temperature, ingress protection level, USB, BLE, NearLink and IoT slot, and the 802.3bt, 802.3at and 802.3af power supply descriptions); Configuration > CLI Configuration Guide > WLAN Configuration > RRM Configuration > Configuring a Radio > Configuring Manual Radio Calibration (display ap configurable channel); Configuration > CLI Configuration Guide > WLAN Configuration > WLAN Operation and Maintenance Monitoring Configuration > Configuring Wireless Terminal Identification; Configuration > CLI Configuration Guide > WLAN Configuration > WLAN Security Configuration > Configuring PHY Protection for APs > Understanding PHY Protection; > Configuring SSID-based PHY Protection (On-Premises Management) (Prerequisites, notes); > Configuration Precautions for WLAN Security (Licensing Requirements, Table 1, Precautions for eKitEngine Series Devices); References > Command Reference > feature-switch enable (WLAN view); Installation > License Usage Guide > License Control Items > Conventional License Control Items (88039VXM rows); > N1 License Control Items (88039SYW); Configuration > CLI Configuration Guide > WLAN Configuration > WLAN Reliability Configuration (Backup Implementation and Process; Comparison of WAC Backup Modes, Table 1; Hot Standby Working Modes and Device Roles, Table 3; Configuration Precautions, Table 2; Default Settings; HRP Configuration > Understanding HRP and Device Priority and Fault Monitoring; Understanding Dual-Link Hot Standby; Understanding N+1 Backup); > WLAN STA Management Configuration (Data Forwarding Mode, VLAN Deployment, STA Steering, Default Settings, Configuring the MLO Function, the Band Steering Function and Dynamic Load Balancing); > WLAN Service Survival Configuration (WLAN Service Survival Policy, Tables 1 and 2; Implementation of WAN Authentication Bypass; Configuration Precautions; Default Settings); > Navi AC Configuration (Overview, Configuration Precautions); > Roaming Configuration (Intra-WAC Roaming, Inter-WAC Roaming, Fast Roaming Using PMK Caching, 802.11r Fast Roaming, Smart Roaming, AI Roaming, ASFN Zero Roaming, Configuration Precautions, Default Settings); > RRM Configuration (Radio Calibration, iCSSR, User CAC, Configuration Precautions, Default Settings, Configuring Automatic Radio Calibration); > SSID Management Configuration > Configuring an SSID Profile; > AP Management Configuration > Waking Up APs in Sleep State; > WLAN Security Configuration (Configuration Precautions; Understanding Security Policies > WPA3); > Wireless Location Configuration (Overview of Wireless Location Technologies, Configuration Precautions); > IoT Interoperability Configuration (Understanding IoT Cards, Understanding Built-in IoT Modules, Understanding SLE, Configuration Precautions); Configuration > CLI Configuration Guide > User Access and Authentication Configuration > Free Mobility Configuration (Security Group, Configuration Precautions); References > Command Reference > active-dull-client enable, twt enable, u-apsd disable, display ap power-workmode, ap-wakeup all. Confirmed Dec. 5, 2026; terminal identification and PHY protection Dec. 17, 2026; WLAN control and radio sections Dec. 23, 2026. Security sections added Dec. 23, 2026: Configuration > CLI Configuration Guide > WLAN Security Configuration (Configuration Precautions for WLAN Security, Table 2; Default Settings; Understanding Security Policies; Configuring WIDS > Understanding WIDS); > AP management > Configuring MACsec on AP Wired Interfaces; > NAC Configuration (NAC Bypass Mechanism; Understanding Multi-mode Authentication; Configuring an AP as an 802.1X Client); > AAA Configuration > Example for Configuring RADIUS over TLS. Application experience: Configuration > CLI Configuration Guide > WLAN QoS Configuration > Configuration Precautions for WLAN QoS; > Default Settings for WLAN QoS; > Configuring WMM EDCA Parameters > Understanding the EDCA Parameters of WMM (Table 1); > Configuring SAC > Understanding SAC; > Configuring the VIP FastPass Function > Understanding VIP FastPass; > Configuring Per-Packet Power Control for VIP Users; > Configuring an ACL-based Simplified Traffic Policy on the Wireless Side; > Security Configuration > Application Identification Configuration > Configuration Precautions for Application Identification; Command Reference > display traffic-profile (Example). Confirmed Dec. 23, 2026.

[2] "WLAN Product Documentation," Huawei, V200R026C00, Issue 02, Nov. 6, 2026 (HedEx library EDOC1100608660). Verify in: Get to Know the Product > Hardware Description > Chassis > [Indoor Settled AP, Common Wall Plate AP, Wall Plate 86x86 AP, Outdoor AP, Rail Transportation AP, Zero-Roaming Distributed Wi-Fi (DAP + ORU), WLAN Access Controller] > [model] (Technical Specifications as in [1]); Configuration > Configuration Guide (Fat AP) > Leader AP Configuration > Configuration Limitations for the Leader AP Function (Table 1 and the notes after it); Get to Know the Product > Product Description > Indoor Settled AP > Indoor Settled AP Application Scenarios; Configuration > Configuration Guide (Cloud AP) > Licensing Requirements and Limitations for Cloud-based Management (leader AP elected among cloud APs for radio calibration); Version Requirements > Software Versions of Related Products (AC and Fit AP), Table 2 AP models (V200R026C00), Product Series column; Configuration > Configuration Guide (AC and Fit AP) > User Access and Authentication Configuration Guide > NAC Configuration > Understanding NAC > Terminal Type Identification; > Configuring NAC > (Optional) Configuring NAC Extended Functions > Configuring Terminal Type Identification; Configuration > Configuration Guide (AC and Fit AP) > Reliability Configuration Guide > AC Backup Configuration (Comparison of AC Backup Modes, Licensing Requirements and Limitations, Default Settings); > Roaming Configuration Guide (Default Settings, Configuration Precautions for WLAN Roaming); > Radio Resource Management Configuration Guide (SmartRadio) (Default Settings, Configuration Limitations); > Configuration of the Escape Function upon CAPWAP Link Disconnection (Escape Policies, Configuration Limitations, Default Settings); > AP Management Configuration Guide > Managing APs > Waking Up APs; > Wi-Fi Tag Location, Terminal Location, Bluetooth Location and FTM Location Configuration (limitations topic of each); > IoT Interoperability Configuration (Understanding IoT Interoperability, Licensing Requirements and Limitations); > User Access and Authentication Configuration Guide > AAA Configuration > Maintaining AAA > Common Causes for Access Authentication Failures (VLAN and UCL group together); command reference: twt enable, u-apsd disable. Confirmed Dec. 5, 2026; terminal type identification Dec. 17, 2026; WLAN control and radio sections Dec. 23, 2026. NAC Configuration > Understanding NAC > NAC Escape Mechanism; > Example for Configuring an AP as an 802.1X Client; confirmed Dec. 23, 2026. Application experience: Configuration > Configuration Guide > QoS Configuration Guide > WLAN QoS Configuration > Configuring WLAN QoS > Configuring Priority Mapping (Table 1, Table 2, Table 5); > Configuring Voice and Video Service Traffic Optimization > Configuring SEA; > HQoS Configuration > Licensing Requirements and Limitations for HQoS; > SAC Configuration > Understanding SAC and Configuration Limitations for SAC. Confirmed Dec. 23, 2026.

[3] "WLAN product pages," Huawei Enterprise. [Online]. Available: https://e.huawei.com/en/products/wlan/[indoor-access-points, outdoor-access-points, scenario-based-access-points, distributed-access-points, access-controllers]/[model or model group], for example https://e.huawei.com/en/products/wlan/indoor-access-points/airengine-8776-x7f-t (accessed 2026-12-05). Verification: Specifications table: Maximum Rate (APs), Maximum Number of Managed APs, Maximum Number of Access Users and Forwarding Capability (controllers); Overview text for the zero-roaming systems.

[4] "Indoor Access Points," Huawei Carrier. [Online]. Available: https://carrier.huawei.com/en/products/fixed-network/data-communication/wlan/indoor-access-points (accessed 2026-12-05). Verification: model list with maximum rates (5562-10, 5562-17W, 5561-12, 6561-21T and others).

[5] "Huawei AirEngine 8776-X7T-T & AirEngine 8776-X7ET-T Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/40764568d113493d899de3de77301291/M3T1A590N1186032560931410210/Huawei%20AirEngine%208776-X7T-T%20_%20AirEngine%208776-X7ET-T%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "a maximum rate of 18.67 Gbit/s for the device"; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[6] "Huawei AirEngine 8776-X6THP Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/df3404ec4bdc46edb61e33b16bde9537/M3T1A590N1186032557731533050/Huawei%20AirEngine%208776-X6THP%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "a maximum rate of 12.90 Gbit/s for the device"; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[7] "Huawei AirEngine 6776-X6H & AirEngine 6776-X6ETH Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/729aba28dcdc41c5a608dc1859eb3211/M3T1A590N1319034851735412835/Huawei%20AirEngine%206776-X6H_AirEngine%206776-X6ETH%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, 7.14 Gbps (6776-X6H) and 7.89 Gbps (6776-X6ETH) for the device; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*"; 6776-X6ETH "1.44 Gbps at 6 GHz". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[8] "Huawei AirEngine 5776-56T & AirEngine 5776-57T Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/20efce0b1dbf4c109a7f91dbac831e45/M3T1A590N1153303445208482005/Huawei%20AirEngine%205776-56T_AirEngine%205776-57T%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, 5.01 Gbps (5776-56T) and 7.89 Gbps (5776-57T) for the device; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*"; 5776-57T "5.76 Gbps at 6 GHz".

[9] "Huawei AirEngine 5776-57 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/be256a9dd55c4c568ec8a543ac66d2c7/M3T1A590N1186036099111809046/Huawei%20AirEngine%205776-57%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: radio mode table, Mode 1 2.13 Gbps, Mode 2 6.45 Gbps, Mode 3 7.20 Gbps; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*".

[10] "Huawei AirEngine 5776-26 & AirEngine 5776-26-T Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/dd048bf196ca44acac039c39737abf20/M3T1A590N1315751443952484413/Huawei%20AirEngine%205776-26_AirEngine%205776-26-T%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, 6.45 Gbps for the device. Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[11] "Huawei AirEngine 5773-23WP & AirEngine 5773-23W Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/39ee9a5b8f6e406882d570e1d3e6ca6c/M3T1A590N1186036092468031509/Huawei%20AirEngine%205773-23WP_AirEngine%205773-23W%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "3.57 Gbps for the entire AP"; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*".

[12] "Huawei AirEngine 5776I-X6H & AirEngine 5776I-X7H & AirEngine 5776I-X6EH Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/d6583881f396442c8654deac9f8a76db/M3T1A590N1186036100234788902/Huawei%20AirEngine%205776I-X6H_AirEngine%205776I-X7H_AirEngine%205776I-X6EH%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, 6.45 Gbps for the device; X6EH radio mode table, Mode 2 7.20 Gbps; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[13] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > WLAN-AC (Native AC) Configuration > AP Management Configuration > Configuration Precautions for AP Management (Hardware Requirements, Table 1); References > Command Reference > Command Reference > WLAN > AP Management Configuration Commands > ap-id (WLAN view), AP IDs 0 to 1023; Installation > License Usage Guide > License Control Items > Conventional License Control Items, "By default, a device supports a maximum of 16 APs"; Configuration > CLI Configuration Guide > High Availability Configuration > M-LAG Configuration > Configuration Precautions for M-LAG; > User Access and Authentication Configuration > UAP Configuration > Configuration Precautions for Unauthorized access prevention (Feature Requirements); > Security Configuration > SmartAD Configuration > Configuration Precautions for SmartAD; Installation > License Usage Guide > License Control Items > N1 License Control Items (88039SYW: function item and Minimum Version Required). Confirmed Dec. 5, 2026; UAP, SmartAD and N1 items Dec. 17, 2026.

[14] "CloudEngine S8700 Product Documentation," Huawei, V600R026C00, Library Version 02, Nov. 20, 2026 (HedEx library EDOC1100613066). Verify in: Get to Know the Product > Product Description > S8700 Product Description > Product Characteristics, native AC AP capacity. Confirmed Dec. 5, 2026.

[15] "Huawei AirEngine 6776I-X6TH & AirEngine 6776I-X7TH & AirEngine 6776I-X6ETH Access Points Datasheet," Huawei. [Online]. Available: https://e.huawei.com/marketingcloud/pep/asset/20000001/Material/d39693ec9053430f9312d33caee3067e/M3T1A590N1242156070225014787/Huawei%20AirEngine%206776I-X6TH_AirEngine%206776I-X7TH_AirEngine%206776I-X6ETH%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*".

[16] "Huawei AirEngine 8776-X7F-T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/1f46543f63ff4a25a18d648fdd3ee104/M3T1A590N1312570027830026325/Huawei%20AirEngine%208776-X7F-T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, per-radio rates "0.688 Gbit/s, 1.441 Gbit/s, 1.376 Gbit/s, 11.53 Gbit/s, and 11.53 Gbit/s" and "a maximum rate of 26.56 Gbit/s for the device"; Technical Specifications, IoT row, "Built-in multi-protocol IoT interfaces, flexibly supporting BLE, ZigBee, HomeKit, and Thread*". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[17] "Huawei AirEngine 8776-X7THP-T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/2d92a552ec984f3e82b0968a2565b971/M3T1A590N1301218793043116202/Huawei%20AirEngine%208776-X7THP-T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "1.376 Gbit/s, 5.765 Gbit/s and 11.53 Gbit/s, respectively, and a maximum rate of 18.67 Gbit/s for the device". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[18] "Huawei AirEngine 8771-X1T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/7cf8baa586304d34972290d6375eaaed/M3T1A590N1137432487729160329/Huawei%20AirEngine%208771-X1T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, triple-radio "1.376 Gbps, 5.765 Gbps, and 11.53 Gbps respectively, and 18.67 Gbps for the device"; dual-5G 12.91 Gbps.

[19] "Huawei AirEngine 6776-57T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/f74dc124f31c4a3eb0c8b4ea77cf1efe/M3T1A590N1247214440143548536/Huawei%20AirEngine%206776-57T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 1.44 Gbps at 5 GHz, 11.53 Gbps at 6 GHz, and 13.66 Gbps for the device".

[20] "Huawei AirEngine 6776-X6TH-T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/72d37d3dc2214c1abe61c8d55ed5558e/M3T1A590N1311357586642214979/Huawei%20AirEngine%206776-X6TH-T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: Work Mode table, Mode1 "2.4GHz (2x2) +5GHz (2x2) +6GHz (4x4) 13.66 Gbit/s". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[21] "Huawei iGuard AirEngine 6776-X7TH Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/a68dfa41808c439393bb2964af59bce0/M3T1A590N1249152251353722926/Huawei%20iGuard%20AirEngine%206776-X7TH%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: Work Mode table, Mode1 "2.4GHz (2x2) +5GHz (2x2) +6GHz (4x4) 13.66 Gbit/s". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[22] "Huawei AirEngine 5776-X7T-T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/08de42d3772d4919a3c8d0f7caebf70f/M3T1A590N1333149338903220279/Huawei%20AirEngine%205776-X7T-T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "up to 17.98 Gbps"; Work Mode table, default (without RTU licence) "0.69Gbps+2.88Gbps+5.76Gbps" 9.33 Gbps, with RTU licence "0.69Gbps+5.76Gbps+11.53Gbps" (the table prints 17.89 Gbps, which is not the sum of its parts). Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[23] "Huawei AirEngine 6776-56TP Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/872c87ad630e4e7497a78ce0b6c62cd6/M3T1A590N1186032622583447674/Huawei%20AirEngine%206776-56TP%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "7.2 Gbps at 5 GHz (1.44 Gbps + 5.76 Gbps), and 7.89 Gbps for the device".

[24] "Huawei AirEngine 6776-58TI Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/9ea1071a01ff4e43811cfb19f2710864/M3T1A590N1333149337652949256/Huawei%20AirEngine%206776-58TI%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "5.76 Gbps at 5 GHz, and 1.44 Gbps at 6 GHz, meaning 7.89 Gbps for the entire AP". Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[25] "Huawei AirEngine 5773-21 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/3dc3aa631b0e45cd8ad944f9ad9d35d1/M3T1A590N1186036079629922379/Huawei%20AirEngine%205773-21%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 2.88 Gbps at 5 GHz, and 3.57 Gbps for the device".

[26] "Huawei AirEngine 5773-22P Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/1e1ce4dd057b46ce8de7f350f1844a9a/M3T1A590N1186036088462913685/Huawei%20AirEngine%205773-22P%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 2.88 Gbps at 5 GHz, and 3.57 Gbps for the device".

[27] "Huawei AirEngine 5773-23H Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/209af930b9ae4a8ab4475ed7fe19a978/M3T1A590N1186036089535258918/Huawei%20AirEngine%205773-23H%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 2.88 Gbps at 5 GHz, and 3.57 Gbps for the device".

[28] "Huawei AirEngine 5775-26WP Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/b2c0bd87601b4fb98e88842f97423573/M3T1A590N1311357583775834394/Huawei%20AirEngine%205775-26WP%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "2.88 Gbps at 5 GHz, and 2.88 Gbps at 6 GHz, 6.45 Gbps for the entire AP".

[29] "Huawei AirEngine 5773-25HW Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/317600270f5443538651d6f66f6cef4e/M3T1A590N1142887813819490504/Huawei%20AirEngine%205773-25HW%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz and 2.88 Gbps at 5 GHz, meaning 3.57 Gbps for the entire AP".

[30] "Huawei AirEngine 5773-23HW Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/4a488a7a12e246439008222ef5763076/M3T1A590N1186036090807701675/Huawei%20AirEngine%205773-23HW%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 2.88 Gbps at 5 GHz, and 3.57 Gbps for the device".

[31] "Huawei AirEngine 5773-21HW Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/fcb58e43d2be47eb8e78198c2ec8818e/M3T1A590N1186032549271396364/Huawei%20AirEngine%205773-21HW%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "689 Mbps at 2.4 GHz, 2.88 Gbps at 5 GHz, and 3.57 Gbps for the device".

[32] "Huawei AirEngine 8776I-X6ETHP-T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8153ddc7da6f47f381f3dae10a4a4618/M3T1A590N1256032017726648522/Huawei%20AirEngine%208776I-X6ETHP-T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: Work Mode table, Mode1 "2.4GHz(4x4) +5GHz(4x4) +6GHz(4x4) 18.67 Gbit/s", Mode2 (dual-5G) 12.9 Gbit/s. Wi-Fi Shield: security features list, "Wi-Fi Shield" (confirmed 2026-12-17).

[33] "Huawei AirEngine 5773I-21 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/b5ca453b8c2147248721ea4a6bd0f8a0/M3T1A590N1186032552014082174/Huawei%20AirEngine%205773I-21%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "0.69 Gbps and 2.88 Gbps respectively, and a maximum rate of 3.57 Gbps for the device".

[34] "Huawei AirEngine 8760-X1-PRO Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/b4f3702947934387a8fcdff589e37b43/M3T1A590N1062670656214974562/Huawei%20AirEngine%208760-X1-PRO%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "a device rate of up to 10.75 Gbps".

[35] "Huawei AirEngine 6760-X1 & AirEngine 6760-X1E Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/6b430e51459b4512ab900a44dccd28ea/M3T1A590N1062668088647635221/Huawei%20AirEngine%206760-X1%20_%20AirEngine%206760-X1E%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "8.35 Gbps, after loading the RTU license, the device can reach a rate of up to 10.75 Gbps".

[36] "Huawei AirEngine 6761-22T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/9a4f69ff13354661a79dec6c63298beb/M3T1A590N1062694497110904834/Huawei%20AirEngine%206761-22T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbit/s, 1.2 Gbit/s, and 4.8 Gbit/s respectively, and 6.575 Gbit/s for the device".

[37] "Huawei AirEngine 6761-21T Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/740a67ace63543c09a59e918b717a521/M3T1A590N1062668489066729567/Huawei%20AirEngine%206761-21T%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575Mbps at 2.4 GHz, 6Gbps at 5 GHz, and 6.575Gbps for the device".

[38] "Huawei AirEngine 8761-X1 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bd1b4cb15c874ca4ab78325fb151dd32/M3T1A590N1062670839722242204/Huawei%20AirEngine%208761-X1%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "1.15 Gbps at 2.4 GHz (4x4 MIMO), 4.8 Gbps at 5 GHz (8x8 MIMO), and 5.95 Gbps for the device".

[39] "Huawei AirEngine 5761-21 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/5d086921ffd04ae4b77cda33408f84c7/M3T1A590N1047167103948419253/Huawei%20AirEngine%205761-21%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575Mbps at 2.4 GHz (2x2), 4.8Gbps at 5 GHz (4x4), and 5.375Gbps for the device".

[40] "Huawei AirEngine 5760-51 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/f857046ba4844cb0aa6eb510c3b61e83/M3T1A590N1104878761918931174/Huawei%20AirEngine%205760-51%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "5.375 Gbps, after loading the RTU license, the device can reach a rate of up to 5.95 Gbps".

[41] "Huawei AirEngine 6761-21 & AirEngine 6761-21E Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/5cc85e4210084efbab99d9c965f08ef3/M3T1A590N1062668296518553897/Huawei%20AirEngine%206761-21%20_%20AirEngine%206761-21E%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "a device rate of up to 3.55 Gbit/s".

[42] "Huawei AirEngine 5762-10 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/7ffbc6ef5aff483c8648d38fa1de306c/M3T1A590N1062665325714358468/Huawei%20AirEngine%205762-10%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps at 2.4 GHz (2x2), 2.4 Gbps at 5 GHz (2x2), and 2.975 Gbps for the device".

[43] "Huawei AirEngine 5762-12 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/b180d74d6301497e817c3a2f0eeb10ad/M3T1A590N1062665728790962335/Huawei%20AirEngine%205762-12%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and 2.975 Gbps for the device".

[44] "Huawei AirEngine 5762C-10-V2 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/d8f53d342acf4c7a864ffaec67d0ee95/M3T1A590N1068233258347155609/Huawei%20AirEngine%205762C-10-V2%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and a rate of up to 2.975 Gbps for the device".

[45] "Huawei AirEngine 5761-11 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/51d9432033204ad39eea5833f73b076f/M3T1A590N1251478254946840765/Huawei%20AirEngine%205761-11%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575Mbps at 2.4 GHz (2x2), 1.2 Gbps at 5 GHz (2x2), and 1.775Gbps for the device".

[46] "Huawei AirEngine 5761-12 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/dcc89f6fd2384c6692232299eea02b98/M3T1A590N1062664328564125882/Huawei%20AirEngine%205761-12%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 1.2 Gbit/s, respectively, and 1.775 Gbit/s for the device".

[47] "Huawei AirEngine 5762-15HW Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/78eb806d11ea435e979df64465d49cbc/M3T1A590N1062666464140644491/Huawei%20AirEngine%205762-15HW%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and 2.975 Gbps for the device".

[48] "Huawei AirEngine 5762-17W Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/4cfd4c68caf64f17aa32d1373c2eb010/M3T1A590N1062666850251231513/Huawei%20AirEngine%205762-17W%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and 2.975 Gbps for the device".

[49] "Huawei AirEngine 5762C-17W-V2 Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/bfb5ec3a83724b63a5d298bc2858bb06/M3T1A590N1068233250154180757/Huawei%20AirEngine%205762C-17W-V2%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, meaning 2.975 Gbps for the entire AP".

[50] "Huawei AirEngine 5762-13W Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/f8a19db79ea144338342e3c5904cd5e8/M3T1A590N1062666303670706370/Huawei%20AirEngine%205762-13W%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and 2.975 Gbps for the device".

[51] "Huawei AirEngine 5762-12SW Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/2a252cec705b44d5bb45e9876bf88b7e/M3T1A590N1062665920415138003/Huawei%20AirEngine%205762-12SW%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575 Mbps and 2.4 Gbps, respectively, and 2.975 Gbps for the device".

[52] "Huawei AirEngine 5761-11W Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/5cb99521d97746f3acb8dd42ae20a486/M3T1A590N1062664129962856708/Huawei%20AirEngine%205761-11W%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575Mbps at 2.4 GHz (2x2), 1.2Gbps at 5 GHz (2x2), and 1.775Gbps for the device".

[53] "Huawei AirEngine 5761-12W Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/b7e2b6a096ee4289bd7c895ab6f72d07/M3T1A590N1062664705271939349/Huawei%20AirEngine%205761-12W%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "575Mbps at 2.4 GHz (2x2), 1.2Gbps at 5 GHz (2x2), and 1.775Gbps for the device".

[54] "Huawei AirEngine 8760R-X1 & AirEngine 8760R-X1E Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/0e176eb3734d4825ba472ae9a9a578ad/M3T1A590N1062670412155510837/Huawei%20AirEngine%208760R-X1%20_%20AirEngine%208760R-X1E%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "1.15 Gbps at 2.4GHz band, 9.6 Gbps at 5GHz band, and 10.75 Gbps for the device".

[55] "Huawei AirEngine 6760R-51 & AirEngine 6760R-51E Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/11050655dd4d404f9aebeeeb8de4b832/M3T1A590N1247214433860268162/Huawei%20AirEngine%206760R-51%20_%20AirEngine%206760R-51E%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "1.15 Gbps at 2.4 GHz (4 x 4), 4.8Gbps at 5 GHz (4 x 4), and 5.95 Gbps for the device".

[56] "Huawei AirEngine 5761R-11 & AirEngine 5761R-11E Access Points Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/dc42446652d94f859af65e6c7cc09fd7/M3T1A590N1062665151954575451/Huawei%20AirEngine%205761R-11%20_%20AirEngine%205761R-11E%20Access%20Points%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, 5761R-11 "a device rate of up to 1.775Gbit/s", 5761R-11E "5 GHz (2x2 MIMO) +5 GHz (2x2 MIMO) frequency bands, achieving a maximum rate of 2.4 Gbit/s".

[57] "Huawei AirEngine 5776I-X7EH Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/5cbd3272e0c4417b90c82ac61325221a/M3T1A590N1302359894767354141/Huawei%20AirEngine%205776I-X7EH%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: Work Mode table, "Mode2 6GHz (4x4) 11.53 Gbit/s", "Mode5 5GHz (2x2) +6GHz (2x2) 4.32 Gbit/s", "Mode6 2.4GHz (2x2) +6GHz (2x2) 3.57 Gbit/s".

[58] "Huawei AirEngine 6760-51EI Access Point Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/d98b30a7a30443fb859dce8a258da538/M3T1A590N1062667656849371359/Huawei%20AirEngine%206760-51EI%20Access%20Point%20Datasheet.pdf (accessed 2026-12-05). Verification: product overview, "a rate of up to 4.8 Gbps".

[59] "Huawei Zero-Roaming Wi-Fi 7 Solution Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/623e4df063de4151bf2bb9ae021dc4dc/M3T1A590N1186032625563938874/Huawei%20Zero-Roaming%20Wi-Fi%207%20Solution%20Datasheet.pdf (accessed 2026-12-05). Verification: zero-roaming AP, "four radios and eight spatial streams, with a device rate of up to 7.14 Gbit/s".

[60] "WLAN AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608824). Verify in: Configuration > Leader AP Configuration > Overview of the Leader AP; > Configuration Limitations for the Leader AP Function (Table 1, Maximum number of Fit APs managed by a leader AP, and the note on the AirEngine 6776-26HD); Get to Know the Product > Product Description > Indoor Settled AP > Indoor Settled AP Application Scenarios (Leader AP networking; Typical Cloud AP Networking). Confirmed Dec. 5, 2026.

[61] "Huawei Zero-Roaming Distributed Wi-Fi Solution Datasheet," Huawei. [Online]. Available: https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/8b739b1490284987bc356830750bfec2/M2T1A590N898973592070283410/Huawei%20Zero-Roaming%20Distributed%20Wi-Fi%20Solution%20Datasheet.pdf (accessed 2026-12-05). Verification: overview, "a rate of up to 1.15 Gbps on the 2.4 GHz band, 9.6 Gbps on the 5 GHz band, and 10.75 Gbps for the device", "a maximum of eight ORUs", "a distance of up to 500 m", "up to 64 rooms", "It is recommended that 1 DAP be deployed with 7 ORUs", "only one license is required for managing the DAP"; DAP specifications, interface type, power input and "178 W (when it supplies PoE power to eight connected ORUs)".

[62] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: Learn About Solutions > Knowledge and Concepts > Wi-Fi Shield > Which Devices Support Wi-Fi Shield?; Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > Security Deployment > Configuring Campus Intranet Security > Configuring PHY Protection (PHY Protection Restrictions); NCE Function Configuration Guide > LAN-side and WAN-side Network Configuration > Network Configuration (Expert Mode) > Single-Device Configuration (Expert Mode) > Single-Device Configuration (Full Configuration) > Single Device Configuration (NEs/V600 ARs/LSWs/WACs/APs/Firewalls Running V600R019 and Later Versions) > Configuring the Wi-Fi PHY Protection License > Configuring the Wi-Fi PHY Protection License for APs; Learn About Solutions > Knowledge and Concepts > Campus Energy-Saving (Campus Energy-Saving Solution, Key Technologies); NCE Function Configuration Guide > Admission Management > Free Mobility (Device and Feature Requirements of Free Mobility; Examples for Configuring Free Mobility: VXLAN and VLAN networking, each with a standalone and a native WAC); Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Solution Selection > Networking Solution; Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VLAN Networking) > Deployment Guide > V200 Standalone WAC Connected to the Core Switch in Off-Path Mode > Configuring AI Roaming. Confirmed Dec. 17, 2026; WLAN control and radio sections Dec. 23, 2026. Authentication bypass: Solution Deployment Guide > Access Authentication Deployment > Deploying Authentication Bypass > Configuring Wireless Authentication Bypass (native and standalone WAC); RadSec: NCE Function Configuration Guide > Admission Management > Access Authentication Networking; confirmed Dec. 23, 2026. Application experience: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > Experience Assurance Deployment > Configuring Application Analysis > Configuring Air Interface Assurance Policies; > Configuring VIP User Experience Assurance. Confirmed Dec. 23, 2026.

[63] "iMaster NCE-CampusInsight Product Documentation (Integrated with iMaster NCE-Campus)," Huawei, V100R026C00, Library Version 02, Dec. 15, 2026 (HedEx library EDOC1100609381). Verify in: Operation Guide > Wireless Location > Wireless Location Overview (Table 1, Availability); Operation Guide > Network > Network Health View > Viewing Energy Consumption Metrics (energy-saving policy, sentinel APs, five APs, seven days, 10 users); Operation Guide > Performing Configurations for New Tenants and Devices > Performing Configurations for the Wireless Access Scenario > WAC and Fit AP > Configuring Devices to Report Data Using Commands > Configuring WACs Running V600 > Configuring CSI Data Reporting (energy-saving state). Confirmed Dec. 23, 2026. Application recognition: > Application > Application Visibility > Application Visibility Overview (Table 2). Confirmed Dec. 23, 2026.

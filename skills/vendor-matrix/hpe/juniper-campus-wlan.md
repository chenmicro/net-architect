# HPE Juniper Networking Campus WLAN

**Scope: HPE Mist Networking (Juniper Mist) access points and Mist Edge appliances on sale, checked
Dec. 5, 2026.** The file covers the access points on HPE's Mist access points page [1]: the Wi-Fi 7
AP47, AP37, AP36, AP27, AP17, AP-723H and AP66, the Wi-Fi 6E AP45, AP34, AP24 and AP64, and the
Wi-Fi 6 AP43, AP33 and AP32. It adds the AP12 and AP63, which the page does not show but which
Mist's supported-hardware list carries [2] and the HPE Store sells [3], [4]. It also covers the Mist
cloud, the Mist Edge appliances and, checked Dec. 23, 2026, how the WLAN forwards, roams, enforces
policy, tunes its radios, locates devices, is secured and treats applications. It groups the access
points as set out in [network-design.md](../../scenarios/network-design.md#wi-fi), so a design can
pick the AP for each place and the switch port that feeds it. See the [HPE hub](hpe.md) for other
product lines; the EX switches are in [juniper-campus-switch.md](juniper-campus-switch.md), the
campus solution in [juniper-campus-solution.md](juniper-campus-solution.md) and the Mist cloud with
its subscriptions in [juniper-mist.md](juniper-mist.md).

A model is listed when it has a live HPE product page and Juniper's end-of-life list gives no
passed last order date for it [5]; its values come from its data sheet, linked from the
supported-hardware list [2]. Left out:

- AP21, AP41, AP41E, AP61 and AP61E: last order Nov. 30, 2024 [5].
- Mist Edge ME-X5, ME-X5-M and ME-X10 (last order Jan. 15, 2025), ME-X1 (Oct. 15, 2025) and
  ME-X1-M (Feb. 15, 2026) [5]. The supported-hardware list marks the first three end of life
  but not ME-X1 or ME-X1-M [2], and the Mist Edge data sheet still orders the ME-X1-M
  [6]; the end-of-life list decides.
- BT11: a Bluetooth LE antenna array for location, not an access point [2].

The AP43, AP43E, AP63 and AP63E are listed although their end of life is announced: last order
Dec. 31, 2026 [5].

The AP-723H is a dual-platform AP: it runs the HPE Mist persona or the HPE Aruba Networking
Central persona, one at a time, set with the reset button after removing the AP from the platform
it was onboarded to [7]. For HPE's other WLAN line, see the [HPE hub](hpe.md); the AP's
values here come from the same HPE documents [8], [9], plus Mist's own power
table [10].

HPE Juniper Networking has no zero-roaming system (one radio set feeding many rooms through
antenna units), so this file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection).

## Software

Every access point here runs Mist AP firmware and is managed from the Mist cloud; there is one
train, so this file has no software trains section. The supported-hardware list is the OS-side
list of models and names every AP here [2]. Mist publishes the minimum and recommended
firmware per AP model only in the Mist portal (Organization > Site Configuration > Firmware
Updates, "Current Firmware Versions"), which needs an account [11].

## Access controllers

Mist has no access controller. The cloud holds all control and management functions; the Mist
Edge appliance only carries user traffic [12].

**Native AC.** None. Mist has no controller role for a switch to host; the EX switches are managed
by Mist Wired Assurance (see [juniper-campus-switch.md](juniper-campus-switch.md)).

**AP-hosted controller.** None. Every AP is managed from the Mist cloud [2], [12].

**Cloud management.** The Mist cloud, with a Wi-Fi Assurance subscription per AP, manages and
monitors the APs and keeps their control functions [1], [12].

**Mist Edge.** An on-premises appliance, hardware or virtual, that terminates L2TPv3 tunnels from
the APs for the WLANs set to tunnel, giving a central data path where a controller-based design
had one; other WLANs stay locally bridged [12]. APs keep working when the Mist Edge goes down
[6]. Mist Edges form clusters, and APs fail over to a cluster in another data center
[6]. The Mist Edge can also proxy RADIUS to the Mist cloud over RadSec (Access Assurance
Proxy); the ME-VM-OC-PROXY virtual appliance does only that, without tunnelling [6].
Ordered by the number of APs:

| Mist Edge | Max APs | Max clients | Throughput | Ports |
|---|---|---|---|---|
| ME-X6 | 5,000 | 100,000 | 100 Gbps | 4 × 25G SFP28 data, 4 × 25G SFP28 management; two power supplies, 1+1 [6] |
| ME-X2-M | 2,000 | 20,000 | 40 Gbps | 4 × 10G SFP+ data, 2 × GE management [6] |
| ME-VM | 500 | 5,000 | 2 Gbps | 2 × GE data, 2 × GE management; VMware ESXi or Proxmox, 4 vCPUs, 32 GB RAM, Intel Haswell or later, a DPDK-capable NIC [6], [12] |

The Wi-Fi 7 and 6E data sheets list the Mist Edge among the AP's traffic forwarding options [13],
[14], [15], [16], [17], [18], [19], [20], [21]; for the AP-723H, see
[Open items](#open-items).

### Mist Edge clusters

A Mist Edge ends tunnels only as a member of a cluster [12]. A cluster belongs to one site, or to
the organization, where access points of any site can use it [12].

- **Size.** Divide the number of access points by 80 percent of the appliance's maximum, then add
  one appliance for redundancy [12]. Check the clients and the throughput in the table above too.
- **No limit on members** is set [12].
- **All members carry traffic.** By default (*Shuffle*) the access points of one site spread over
  the members. *Shuffle by Site* keeps a site on one member, for better roaming inside the site;
  the member must then be sized for the largest site [12]. A campus fabric needs this second
  setting; see [juniper-campus-solution.md](juniper-campus-solution.md#fabric-wireless).
- **Several clusters.** An access point can tunnel different WLANs, or different VLANs of one WLAN,
  to different clusters: guests to a DMZ, for example [12]. No VLAN may be in two tunnels [33].
- **Firewall.** UDP 1701 toward the tunnel address, or UDP 500 and 4500 with IPsec. The management
  port needs its own subnet and reaches the cloud [12].
- **Ports.** Upstream and downstream traffic can share one LACP bundle or use separate ports [12].
  The virtual appliance does no LACP; the hypervisor has to provide the redundancy [34].

### Latency

| Path | Figure |
|---|---|
| Access point to Mist Edge | None stated; see [Open items](#open-items) |
| Access point or Mist Edge to the cloud | None stated |

The Mist Edge guide only warns against short failover timers where the path has latency or loss
[12].

### High availability

| Failure | What happens |
|---|---|
| One Mist Edge of a cluster | Its access points move to another member after about 75 s; about 30 s with the shorter timers HPE lists [12] |
| The whole cluster | They move to the secondary cluster, if one is set. The portal allows two clusters, the API more [12] |
| The network above a Mist Edge | Only noticed with Upstream Resource Monitoring: it checks a gateway or server and stops the tunnel service, so that the access points move [12] |
| The first Mist Edge returns | The access points stay where they are. *Auto-preemption* moves them back on a schedule, without disconnecting clients [12] |
| No Mist Edge left | The WLAN stays on the air without a path, unless *Disable WLAN when Mist Tunnel goes down* is set [33] |

- **No standby tunnel.** An access point builds the tunnel to the secondary cluster only after the
  failure [12].
- **Two clusters, two address ranges.** Set *Reconnect clients when Mist Edge Cluster changes*, so
  that the clients ask for a new address [33]. Leave it off where both clusters have the same VLANs.
- **Capacity.** The remaining members may be overloaded for the time of the failure [12].
- **Upgrades.** Access points and Mist Edge need not run matching releases [12].

What works without the cloud is in [juniper-mist.md](juniper-mist.md#high-availability).

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi): Wi-Fi standard,
then form factor, then maximum rate, highest first. The rate class is BE (Wi-Fi 7) or AX
(Wi-Fi 6 and 6E) followed by the "combined highest supported data rate" the data sheet gives,
in Mbps.

- **Rate class**: the highest combined rate the data sheet gives in any radio mode it lists
  (AP47: 28.8 Gbps in dual-6 GHz mode). Where that mode needs the internal-antenna model, the
  external-antenna model has its own row with the tri-band or dual-band rate. "— ‡" = the data
  sheet's figures disagree; the note under the table gives them.
- **Radios**: band and MIMO per radio in the default mode. "6" marks a 6 GHz radio; brackets give
  its widest channel, and in the Wi-Fi 6 tables that of each 5 GHz radio, from the data sheet's
  EHT and HE lines. Where a Wi-Fi 6 sheet names no 5 GHz width, the width is that of the other
  Mist sheets with the same streams and rate (1,200 Mbps at 2×2 and 2,400 Mbps at 4×4 are HE80
  [22], [23]). Every AP also has a dedicated scanning radio, not listed.
- **Modes**: the other radio modes; empty = one band plan.
- **Uplink**: the AP's network ports. Match the fastest one to the switch access speed. Wall
  plates add downlink ports for the room, which are not uplinks.
- **PoE**: the lowest PoE class at which the data sheet runs every radio and every network port;
  USB and PoE-out are not counted. Notes under each table give the cuts at other classes.
- **Max W**: the power Mist's PoE requirements table gives "for full functionality", at the
  powered device [10]; the data sheets give none. ◊: higher than the class delivers at the AP:
  12.95 W for 802.3af (Type 1), 25.5 W for 802.3at (Type 2) [24]. See
  [Open items](#open-items).
- **Antennas**: Omni and Directional = built-in; External = antenna connectors.
- **IP**: ingress protection rating, outdoor tables only.
- **Temp °C**: operating temperature; outdoor models with solar loading, as the data sheet gives
  it.
- **Bluetooth**: the BLE version; "vBLE" = Mist's virtual BLE directional antenna array for
  location, beside an omni BLE antenna.
- **IoT radios**: radios built in besides BLE. 802.15.4 is the radio standard of Zigbee and
  Thread; "shared" = one radio that runs BLE or 802.15.4. UWB = ultra-wideband. The GNSS receiver
  is not counted.
- **IoT expansion**: the USB host port for an added IoT module, with the most power it supplies
  (900 mA at USB 2.0's 5 V is 4.5 W); None = no USB host port.

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE28800 [13] | AP47, AP47D, AP47E | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G or dual-6G (2.4/5/6 radio) | 2 × 10GE RJ45 | 802.3bt Class 6 or 2 × 802.3at | 29.3 | Omni (AP47), Directional 60° × 60° (AP47D), External (AP47E) | 0 to 40; AP47E −20 to 50 | 5.4, vBLE | 2 × 802.15.4; UWB | USB 2.0, 4.5 W |
| BE17980 [14] | AP37 | 2.4 2×2 · 5 4×4 · 6 4×4 (320 MHz) |  | 10GE RJ45; GE with PoE-out | 802.3bt | 29.3 | Omni | 0 to 40 | 6.0, vBLE | 2 × 802.15.4 | USB 2.0, 4.5 W |
| BE17980 [14] | AP36, AP36M | 2.4 2×2 · 5 4×4 · 6 4×4 (320 MHz) |  | 10GE RJ45; GE with PoE-out | 802.3bt | 29.3 | Omni (AP36), Directional 60° × 60° and External (AP36M) | 0 to 40; AP36M −20 to 50 | 6.0 | 2 × 802.15.4 | USB 2.0, 4.5 W |
| BE9380 [15] | AP27, AP27E | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 10GE RJ45, GE RJ45 | 802.3at | 25.5 | Built-in ‡ (AP27), External (AP27E) | 0 to 40 | 6.0 | 2 × 802.15.4 | USB 2.0, 4.5 W |

The AP47 runs without restriction on one 802.3bt Class 6 source, on two 802.3at sources or on one
of each; with two 802.3bt sources its PoE fails over without a break. On one 802.3at source it runs
any two radios at 4×4 or all three at 2×2 and turns off USB; 802.3af gives cloud connectivity only
[13], [10]. Its 2.4/5/6 GHz radio can move to 5 or 6 GHz, for dual-5 GHz or dual-6 GHz
operation; 28.8 Gbps is dual-6 GHz plus 5 GHz [13], [25]. The AP36 and AP37 on
802.3bt Class 6 run either PoE-out (15.4 W) or USB, on Class 7 both; on 802.3at they run any two
radios at 4×4 or all three at 2×2, without PoE-out or USB; 802.3af gives cloud connectivity only
[14]. The AP27 runs without restriction on 802.3at; 802.3af gives cloud connectivity only
[15].

‡ The AP27 sheet heads its antenna row "Internal omnidirectional antennas" and lists "directional
antennas" under it [15].

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE9380 [16] | AP17 | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 10GE RJ45; 3 × GE downlinks, 1 with PoE-out | 802.3at | 29.3 ◊ ‡ | Omni | 0 to 40 | 6.0 | 2 × 802.15.4 | — ‡ |
| BE4700 [9] | AP-723H | 2.4 2×2 · 5 2×2 · 6 2×2 (160 MHz) |  | 2.5GE RJ45; 2 × GE downlinks | 802.3af (QuickSpecs); 802.3at (Mist) ‡ | 9.78 (QuickSpecs); 25.5 (Mist) ‡ | Directional | 0 to 40 | 5.4 (6) | 802.15.4 | USB 2.0, 5 W |

The AP17 on 802.3bt adds 15.4 W PoE-out on its first downlink; on 802.3at it runs everything else;
802.3af gives cloud connectivity only [16]. The AP-723H gives no PoE-out on its downlinks
[7] and turns off USB on 802.3af [8]. Its 5 GHz radio is limited to 80 MHz
[9]. Its Bluetooth: BLE 5.4, BLE 6 after a software update [8].

‡ See [Open items](#open-items): AP17 power and USB, AP-723H power.

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BE9380 [17] | AP66, AP66D | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 10GE RJ45 | 802.3at | 25.5 | Omni (AP66), Directional 90° × 90°, 90° × 30° or 30° × 30° on 5 and 6 GHz, set in software (AP66D) | IP67 | −40 to 55 with solar loading | 6.0 ‡ | 2 × 802.15.4 | None |

The AP66 runs without restriction on 802.3at; on 802.3af all radios are off [17]. HPE positions it
for demanding indoor/outdoor and semi-industrial places [1].

‡ See [Open items](#open-items): AP66 virtual BLE.

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX9600 [18] | AP45 | 2.4 4×4 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz) | Dual-5G + 6 | 5GE RJ45; GE with PoE-out | 802.3bt | 29.3 | Omni | 0 to 40 | 5.1, vBLE |  | USB 2.0, 4.5 W |
| AX8300 [18] | AP45E | 2.4 4×4 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz) |  | 5GE RJ45; GE with PoE-out | 802.3bt | 29.3 | External | −10 to 50 | 5.1, vBLE |  | USB 2.0, 4.5 W |
| AX4800 [23] | AP43 | 2.4 4×4 · 5 4×4 (80 MHz) | Dual-5G | 2.5GE RJ45; GE with PoE-out | 802.3at ‡ | 25.5 | Omni | 0 to 40 | 5.0, vBLE |  | USB 2.0; IoT port (digital I/O, analog input) |
| AX4200 [19] | AP34 | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) |  | 5GE RJ45 | 802.3at | 20.9 | Omni | 0 to 40 | 5.1 (shared) | 802.15.4 (shared) | USB 2.0, 4.5 W |
| AX3600 [20] | AP24 | Two at a time: 5 2×2 (80 MHz) with 2.4 2×2 or 6 2×2 (160 MHz) |  | 2.5GE RJ45 | 802.3af ‡ | 13 ◊ | Omni | 0 to 40 | 5.3 (shared) | 802.15.4 (shared) | USB 2.0, 4.5 W |
| AX3500 [23] | AP43E | 2.4 4×4 · 5 4×4 (80 MHz) |  | 2.5GE RJ45; GE with PoE-out | 802.3at ‡ | 25.5 | External | −20 to 50 | 5.0, vBLE |  | USB 2.0; IoT port (digital I/O, analog input) |
| AX3000 [26] | AP33 | 2.4 2×2 · 5 4×4 (80 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 19.5 | Omni | 0 to 40 | 5.0, vBLE |  | USB 2.0 |
| AX3000 [27] | AP32, AP32E | 2.4 2×2 · 5 4×4 (80 MHz) |  | 2.5GE RJ45, GE RJ45 | 802.3at | 19.5 | Omni (AP32), External (AP32E) | 0 to 40; AP32E −20 to 50 | 5.0 |  | USB 2.0 |

The AP45, AP34 and AP24 are Wi-Fi 6E (6 GHz); the AP43, AP33 and AP32 are Wi-Fi 6 [1]. Dual-5
GHz needs the internal-antenna model: AP45 9.6 Gbps against 8.3 Gbps tri-band, AP43 4.8 Gbps
against 3.5 Gbps dual-band [18], [23]. The AP45 and AP45E on 802.3bt run without
restriction; on 802.3at they run any two radios at 4×4, or all three with 2.4 and 6 GHz at 2×2,
without PoE-out or USB; on 802.3af one 1×1 radio, Eth0 at 1 Gbps and Eth1 off, enough to report to
the cloud [18]. The AP43 needs 802.3bt for PoE-out and also takes 12 V DC [23]. The AP34 on
802.3af runs one radio, for cloud connectivity only [19]. The AP24 runs two radios at a time and
runs fully on 802.3af [20]. On 802.3af the AP33 and AP32 run the 5 GHz radio at 2×2, Eth0 at 1
Gbps and Eth1 off [10].

‡ See [Open items](#open-items): AP43 and AP24 power.

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX1800 [22] | AP12 | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45; 3 × GE downlinks, 1 with PoE-out; pass-through port | 802.3af | 12.9 | Omni | 0 to 40 | 5.0 |  | None |

The AP12's PoE-out is Class 2 and needs 802.3at [22], [10]. Its data sheet heads the Wi-Fi
standard row "802.11ax (Wi-Fi 6E) with 6 GHz" but lists 2.4 and 5 GHz radios only; Mist's AP
documentation calls it Wi-Fi 6 [22], [10].

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AX4800 [28] | AP63 | 2.4 4×4 · 5 4×4 (80 MHz) | Dual-5G | 2.5GE RJ45; GE with PoE-out | 802.3at ‡ | 25.2 | Omni | IP67 | −40 to 55 with solar loading | 5.0, vBLE |  | None |
| — ‡ [21] | AP64 | Two at a time: 5 2×2 (80 MHz) with 2.4 2×2 or 6 2×2 (160 MHz) |  | 2.5GE RJ45 | 802.3af ‡ | 13 ◊ | Omni | IP67 | −40 to 55 with solar loading | 5.3 (shared) | 802.15.4 (shared) | None |
| AX3500 [28] | AP63E | 2.4 4×4 · 5 4×4 (80 MHz) |  | 2.5GE RJ45; GE with PoE-out | 802.3at ‡ | 25.2 | External | IP67 | −40 to 55 with solar loading | 5.0, vBLE |  | None |

The AP64 is Wi-Fi 6E [1]. Dual-5 GHz needs the AP63, not the AP63E: 4.8 Gbps against 3.5 Gbps
dual-band [28]. The AP63 gives 802.3af PoE-out on 802.3bt only [28]. The AP63 and AP63E are
certified Class 1, Division 2 for hazardous locations [28]. The AP64 runs fully on 802.3af
[21].

‡ AP64: the data sheet gives "Tri-band: 6 Gbps" and also 1.8 Gbps (2.4 + 5 GHz) and 3.6 Gbps
(5 + 6 GHz); its per-radio rates are 575, 1,200 and 2,400 Mbps, and its power modes run two radios
at a time [21]. The deployment guide gives the same per-radio rates but says the AP "can operate
simultaneously in the 6-GHz, 5-GHz, and the 2.4-GHz bands" [32]. It is ordered by 3.6 Gbps. For
the PoE marks see [Open items](#open-items).

## Forwarding

The mode is set per WLAN (*custom forwarding*), and for tunnels also per VLAN inside a WLAN [33].

| Mode | Client traffic | Use |
|---|---|---|
| Local, the default | From the access point to its own VLAN, on Eth0 | Most sites |
| Site Mist Edge | L2TPv3 to a Mist Edge of the same site | Sites that keep their traffic |
| Organization Mist Edge | L2TPv3 to one or more clusters, by VLAN; other VLANs stay local | Large campuses, guests to a DMZ |
| L2TPv3 | To another vendor's tunnel endpoint | Integration only |
| Eth1 | Untagged, on the second port | A physically separate guest LAN |

Source: [33].

- **RADIUS.** The access points ask the RADIUS server themselves. A Mist Edge can stand in as a
  proxy, so that the server knows one address only [12].
- **Encryption.** The tunnel is not encrypted unless IPsec is turned on [34]. IPsec is meant for
  remote workers [12]; turn it on where the LAN itself is not trusted.
- **Frame size.** The tunnel packet is 1,500 bytes by default, 50 of them reserved for the headers
  [12]. Raise it only where the whole path carries larger frames.
- **QoS.** The client's DSCP is copied to the tunnel packet [12].
- **Switch port.** For local WLANs, a trunk with the management VLAN untagged and every client VLAN
  tagged [33]. For tunnelled WLANs, the management VLAN alone [34].
- **Number of WLANs.** Two or three per access point; 15 per radio is the maximum [33].
- **Changes interrupt service.** Most WLAN settings reset the radio and drop its clients for a
  moment [33]. A new client VLAN, timer or MTU on a tunnel restarts the tunnels [12]. Plan both for
  a maintenance window.

## Roaming

The 802.11 mechanisms are in [wlan-roaming.md](../../techniques/wlan-roaming.md).

| Move | Local | Tunnelled |
|---|---|---|
| Between access points with the same VLAN | Address kept | Address kept |
| To an access point with another VLAN | New address by DHCP, which takes seconds | Address kept, within one cluster |
| To another cluster | — | Kept only if both clusters have the VLAN |

Source: [33], [12].

**Fast roaming is a choice per WLAN, and the default does not share keys** [33]:

| Setting | What it does | Limits |
|---|---|---|
| Default | Each access point remembers its own clients | Full authentication at every new access point |
| OKC | The cloud passes the client's key to the neighbouring access points | Not standard; Apple phones do not use it. Which security type it needs is unclear; see [Open items](#open-items) |
| 802.11r | Standard fast transition | Not with several pre-shared keys on a WPA2 WLAN |

- **Which to choose.** 802.11r, after a test with the oldest clients. Take OKC for Windows clients
  that fail with it.
- **Over the DS** is turned on only by *Zebra Compatibility*, for old Zebra firmware. HPE advises
  against it otherwise [33].
- **Time.** HPE gives usually under 50 ms with shared keys [33].

**Planning a roaming domain** [33]:
- One building is the smallest useful domain. Divide the campus where radio coverage ends, and add
  outdoor areas to the building beside them.
- One set of client VLANs per domain, present on every access switch of it. Keep wired users in
  other VLANs.
- Above 2,000 wireless clients in one Layer 2 network, HPE recommends a Mist Edge [12].

## Wireless policy enforcement

**WxLAN** is Mist's wireless policy. The access point enforces it, on what the client sends; the
replies follow automatically [33]. The Mist Edge has no policy function in its guide [12], so this
also holds for tunnelled WLANs.

| Part of a rule | Can be |
|---|---|
| User | A RADIUS attribute (`Filter-Id`, `aruba-user-role` or `Airespace-ACL-Name`), the role of a pre-shared key, a client, a WLAN, an access point |
| Resource | Application, host name, address, port |

Source: [33].

- **Order.** The rules of the WLAN template come before those of the site. The first rule that fits
  the user applies, and no later one is read [33].
- **What a rule leaves out** depends on its content [33]:

| The rule contains | Everything else is |
|---|---|
| Only permitted resources | Denied |
| Only denied resources | Permitted |
| Both | Not defined: add a denial of 0.0.0.0/0 yourself |

- **DHCP and DNS** are always permitted [33].
- **Clients among themselves.** Isolation within the access point, the WLAN or the subnet is off by
  default [33]. A *personal WLAN* lets a client reach only devices with the same key or user name
  [33].
- **A rule can also set the VLAN,** and overrides the one from RADIUS [33]. This gives each site its
  own VLAN for the same key.
- **Groups of the switches.** The access point does not enforce group rules. It passes the group of
  a client to the switch, which does [38]; see
  [juniper-campus-solution.md](juniper-campus-solution.md#wireless-policy-enforcement).
- **Number of rules:** no limit was found; see [Open items](#open-items).

## RF optimization

**Radio Resource Management (RRM)** runs in the cloud, on data from the scanning radio that every
access point has [33].

- **Rhythm.** One plan per night at about 3:00, from 30 days of data. The time cannot be set.
  *Optimize Now* runs it by hand [33].
- **It changes** channels, power, and the band of radios that can switch. It leaves a site alone
  when its capacity service level is 90 percent or better [33].
- **In between,** the access point itself reacts to radar, to interference and to the loss of a
  neighbour [33].
- **Channel width is yours to set** [33]. The exception is the Marvis action *Dynamic Capacity
  Optimization* of Apr. 2026, which can change bands and widths when allowed to act by itself [37].
- **Radar.** Channels with frequent radar are avoided, access point by access point [33].

**Too many 2.4 GHz radios** [33]:

| Function | What it does | Access points |
|---|---|---|
| Auto cancellation | Turns the 2.4 GHz radio off | All |
| Auto conversion | Turns it into a second 5 GHz radio | AP43, AP45, AP63; others see [Open items](#open-items) |

Both affect about 40 percent of the radios, and never more than half of a site. Leave them off where
important devices know 2.4 GHz only [33].

**Steering is light.** Mist moves clients from 2.4 to 5 GHz (*band steering*) and can refuse a
client that is too weak when it joins (*geofencing*) [33]. No function that moves a client from a
weak or loaded access point to a better one is described. Cell size and data rates must do this
work.

**HPE's design values:**
- Data rates: *Compatible* is the default and admits everything. *High Density* removes the low
  rates, and with them old clients [33].
- Channel width: 40 MHz on 5 GHz and 80 MHz on 6 GHz in one WLAN, so that clients prefer 6 GHz [36].
  20 MHz on 5 GHz where radios run in dual-5 GHz mode [33].
- 6 GHz needs slightly more access points than 5 GHz [33].
- Directional antennas in dense open areas, rather than omnidirectional ones with the power turned
  down [36].
- 6 GHz at standard power, in the US: AP45E, AP66 and AP66D since June 2026, AP47E and AP64 before
  [39]. The access point must know its position, by its own GPS or a neighbour's [39].

**Wi-Fi 7:**
- **On by default** in new WLANs, with WPA3 [33]. A WLAN for WPA2 or open access needs both Wi-Fi 7
  and 6 GHz turned off [33].
- **One WLAN on 5 and 6 GHz** is HPE's recommendation, so that clients find 6 GHz through 5 GHz
  [36].
- **Multi-link operation** is supported [33]; the guides describe no setting for it. WPA3-Personal
  needs AKM 24 or 25 for it; see
  [wlan-security.md](../../techniques/wlan-security.md#band-and-generation-constraints).

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

- **Clients.** The guides describe target wake time as part of Wi-Fi 6 and 7 [33], [36], but give
  neither a setting nor a default, and do not name U-APSD; see [Open items](#open-items). The DTIM
  period can be changed without a radio reset [33].
- **Access points do not sleep.** No function that turns them off at quiet hours was found. *SSID
  scheduling* hides a WLAN at set times, but leaves the radio on [33]. *Auto cancellation* turns
  2.4 GHz radios off to reduce interference, not by the hour.
- **Low PoE class.** The access point cuts its data radios to fit the power (*dynamic power mode*).
  The scanning radio, Bluetooth, GPS and UWB stay on [33]. The cuts are under the tables of
  [Access points](#access-points).
- **LLDP** must be on at the switch port, or some switches give an access point 802.3af power only
  [33].

## Location

The methods are in [indoor-location.md](../../techniques/indoor-location.md). The access points
measure and the Mist cloud computes, except for UWB and Wi-Fi tags, where another vendor's server
does [35].

| What is located | Method | Accuracy stated | Needs |
|---|---|---|---|
| A phone with an app built on the Mist SDK | Virtual BLE: eight directional beams per access point | 1 to 3 m [33] | Access points with vBLE; User Engagement |
| BLE tags on assets | Signal strength | 3 to 5 m [35] | Asset Visibility |
| Wi-Fi clients, connected or not | Signal strength, on the map and by zone [35] | None | — |
| UWB tags | Uplink time difference of arrival, computed by SICK's location engine | Under 1 m [35] | AP47 series over the whole area, firmware 0.15.34994 [35] |
| Wi-Fi tags of AeroScout or Centrak | Signal strength, sent to the vendor's server | None | At least three access points in range [33] |

The Bluetooth column of [Access points](#access-points) shows the models with vBLE. The guide's own
list is older; see [Open items](#open-items).

**Layout** [35]:
- Ceiling mounting, 2.7 to 4.5 m high, LED facing down.
- 10 to 15 m between access points, and not under 8 m in one room. Each sees at least two others.
- **For assets, start from the corners** of the area and fill in between. Wi-Fi planning works the
  other way round. Where only location is missing, add BT11 Bluetooth antennas.

**BLE tags** [35]: one signal every 0.1 to 1 second, at least 0 dBm, and a fixed MAC address. Phones
change their address, so they cannot be followed without the app.

**Autoplacement** finds the positions of the access points on the map from a few that are placed by
hand [33]:
- **Models:** AP24, AP27, AP32, AP33, AP34, AP43, AP45, AP47 and AP-723H.
- **The floor has no Wi-Fi while it runs,** unless every access point on it is an AP47. Do it before
  the site opens.

No use of fine timing measurement (FTM) is described in the documents read.

## IoT

The access point is a gateway for some BLE and Zigbee devices. The radios per model are in
[Access points](#access-points); a radio in the table does not mean that Mist uses it.

| Use | Access points | Path | Limits |
|---|---|---|---|
| BLE tag data to your own server | All with BLE, firmware 0.15.34933 | From the access point by MQTT or HTTPS, not through the cloud | Asset Visibility subscription |
| Zigbee door locks (ASSA ABLOY Vingcard Visionline) | AP36 only, firmware 0.15 | Encrypted to a virtual Mist Edge at the site, then to the lock server | 32 locks per access point, about 2,000 per site; Asset Visibility subscription |
| Electronic shelf labels (SES-imagotag, SoluM, Hanshow) | Most, by USB dongle or the built-in BLE | To the label vendor's server | 7,000 to 15,000 labels per access point. AP36, AP37 and AP47: SoluM and Hanshow dongles only |

Source: [33].

- **Zigbee and Bluetooth exclude each other** on one access point [33]. An AP36 that serves locks
  gives no location.
- **The lock integration has no redundancy:** one Mist Edge per site, not in a cluster. When it
  fails, the locks go on opening doors by themselves; only remote management and monitoring stop
  [33].
- **Applications on the access point:** none are described.

## Service discovery (Bonjour gateway)

Printers and screens announce themselves only inside their VLAN, by mDNS. The Bonjour gateway of a
WLAN answers across VLANs, for the services you select [33].

- **Who may find what.** A service can be limited to a RADIUS role, and to the site (the default),
  to chosen access points on the map, or to one access point. This controls finding only; use WxLAN
  rules for access.
- **VLANs.** List every VLAN that holds such devices, and trunk the wired ones to the access points.
- **Filtering.** The gateway turns on the filter for broadcast and multicast. Permit mDNS in it.
- **Tunnelled WLANs:** HPE asks to contact its support [33].
- **SSDP** (UPnP) can be passed or filtered inside the WLAN [33]. The gateway topic covers mDNS
  only.

## Security

The WLAN's part of the campus Security sections. The NAC side is in
[juniper-access-assurance.md](juniper-access-assurance.md#security), what spans products in
[juniper-campus-solution.md](juniper-campus-solution.md#security).

### Endpoint authentication

- **Every access point is a RADIUS client,** for tunnelled WLANs too [12]. With your own RADIUS
  server, enter the management subnet of the access points, or let a Mist Edge stand in as proxy
  with one address [12].
- **Transport.** RADIUS over UDP, or RadSec over TLS with a certificate for each access point [33].
  With Access Assurance the choice is *Mist Auth*, always RadSec.
- **VLAN from RADIUS.** A WLAN reads either the VLAN number or the interface name, never both [33].
  List every possible VLAN in the WLAN.
- **Role from RADIUS** feeds the wireless rules; see
  [Wireless policy enforcement](#wireless-policy-enforcement).
- **Change of authorization** on UDP 3799: a new login, or a disconnect [33]. The access point
  checks the time stamp of the request, so its clock and the server's must agree [33].
- **When no RADIUS server answers,** no fallback for the WLAN is described, unlike on the switch.
  Give critical devices a WLAN with keys stored on the access point; see [WLAN
  security](#wlan-security).

### Posture

With another RADIUS server, the access point can redirect a client after its 802.1X login to a page
for a check or repair, from firmware 0.7 [33]. Access Assurance works by VLAN and role instead
([juniper-access-assurance.md](juniper-access-assurance.md#posture)).

### Guest and BYOD onboarding

**Guest portals** [33]:

| Portal | Logs in by |
|---|---|
| Built into Mist | Terms only, a shared passphrase, a code by mail or SMS, approval by a sponsor, or a social account |
| Company login | Your directory, by SAML |
| Your own page | An external portal, authorized through Mist's interface |
| A NAC's page | MAC address lookup by RADIUS, which returns the address of the page |

- **When the portal cannot be reached,** guests stay out, unless *Bypass guest/external portal in
  case of exception* is on. Then everybody gets in without a login [33]. Decide this with the legal
  side.
- **A login lasts** as long as you set, but ends if the guest does not return within 30 days [33].
- **Codes by SMS** need a paid service in practice: mobile operators are ending the free route [33].
- **Where guests go.** Send them through a tunnel to a Mist Edge in the DMZ, or give them a WLAN
  with rules that permit the internet only.

**Personal devices** are in
[juniper-access-assurance.md](juniper-access-assurance.md#guest-and-byod-onboarding).

### Infrastructure device authentication

An access point can log in to its switch port with EAP-TLS. It uses its own certificate, issued by
the organization's Mist authority [33]. Another RADIUS server must be told to trust that authority.
The setting is in the device profile, so the port must let a new access point reach the cloud first;
see [juniper-campus-switch.md](juniper-campus-switch.md#infrastructure-device-authentication).

### WLAN security

The WPA3 modes are explained in [wlan-security.md](../../techniques/wlan-security.md).

| Use | Mode | Notes |
|---|---|---|
| Staff | WPA3-Enterprise | HPE calls the change from WPA2 low-risk; a transition mode exists [33] |
| Staff with Wi-Fi 7 clients | WPA3-Enterprise with *Wi-Fi 7 Security* | GCMP-256 and beacon protection; to be turned on; firmware 0.15.34098 or later [33] |
| Highest security | WPA3-Enterprise, 192-bit | GCMP-256 and stronger certificates [33] |
| Shared password | WPA3-Personal | Some older devices cannot join, even in transition mode; give them a WPA2 WLAN at 2.4 and 5 GHz [33] |
| Guests | Enhanced Open (OWE), with transition | Adds a second, hidden WLAN [33] |

- **WPA3 is the default** for new WLANs since Nov. 2025; existing ones did not change [40].
- **At 6 GHz and for Wi-Fi 7** only WPA3 and Enhanced Open exist. To choose WPA2 or an open WLAN,
  turn off both Wi-Fi 6 and Wi-Fi 7 in that WLAN as well as 6 GHz [33]. Put old devices on a WLAN of
  their own.

**Several keys on one WLAN** (MPSK) [33]:

| | Local | RADIUS | Access Assurance |
|---|---|---|---|
| Keys are | On the access point | On your server | In the cloud |
| Security type | WPA2 only | WPA2 or WPA3 | WPA2 or WPA3 |
| Limit | 5,000 keys per access point | — | More than 5,000 per organization |
| Without the cloud | Works | Works, if your server answers | Site Survivability does not name them [41] |
| Choose for | IoT devices whose keys rarely change | An existing key service | Users, expiry and self-service |

- **With WPA3 the key does not identify the device.** Tie each key to MAC addresses or vendor
  prefixes first. An unknown device can use the default key only, and lands in VLAN 999 unless you
  name one [41]. This needs firmware 0.14 [41].
- **So 6 GHz and self-service exclude each other** for devices with their own keys.
- **WPA2 with several keys** has no 802.11r [33].

**Rogue and attack detection:**
- **A radio of its own.** Each access point scans 2.4, 5 and 6 GHz with a dedicated radio [33], so
  no separate sensors are needed.

| Found | Means [33] | Detection |
|---|---|---|
| Rogue | An unknown access point on your wired network | Off until enabled per site |
| Honeypot | Another access point that sends your WLAN name | On |
| Neighbor | Another access point nearby | On by default in one paragraph of the guide, enabled with rogues in another |

- **Attacks** such as address spoofing, floods and forged disconnects appear as alerts [42].
- **Stopping a rogue.** *Terminate Rogue* makes nearby access points send disconnect frames to its
  clients [33]. It is started by hand, and works poorly against clients with protected management
  frames, which ignore forged ones ([wlan-security.md](../../techniques/wlan-security.md)). Find the
  switch port and close it.
- **The law.** HPE points to rules against blocking Wi-Fi, such as those of the US regulator [33].
  Get approval first.

### Threat containment

- **Repeated failures.** *Auto-Prevent Clients* keeps a client out for 60 seconds after 4 failed
  logins, by default values [33].
- **Banned clients.** A list per site or organization. The WLAN must also have *Prevent banned
  clients from associating* turned on. From firmware 0.14, 512 entries per WLAN are kept on the
  access point; the rest needs the cloud [33].
- **By the NAC:** a new role or VLAN by change of authorization; see
  [juniper-access-assurance.md](juniper-access-assurance.md#threat-containment).
- **Traffic inspection** is not a function of the access point or the Mist Edge in the guides read.
  A firewall must do it.

## Application experience

The WLAN's part. The class model is in
[juniper-campus-solution.md](juniper-campus-solution.md#application-experience).

### Application recognition

- **By name lookup.** Mist uses the answers to DNS queries to fill its list of applications, and
  shows the clients and the traffic of each [33], [42]. Traffic it cannot name appears as *Unknown*;
  a label can give it a name [33].
- **From 200 KB on.** Smaller applications are not listed [33].
- **What it can do.** Applications can be resources in a WxLAN rule, and have a rate limit
  ([Wireless policy enforcement](#wireless-policy-enforcement)). They cannot be given a DSCP or a
  Wi-Fi class in the guides read.
- **Quality of calls** is judged in the cloud, for Teams and Zoom; see
  [juniper-mist.md](juniper-mist.md#application-recognition).

### Classification and marking

**From the network to the client,** the Wi-Fi class follows from the first three bits of the DSCP
[33]. HPE gives this as the standard convention and publishes no table; the classes below follow
from it:

| DSCP | Wi-Fi class | What falls in it |
|---|---|---|
| 48 to 63 | Voice | Network control |
| 32 to 47 | Video | **Voice calls (46)**, video meetings (34) |
| 24 to 31 | Best effort | Business applications marked 26 |
| 8 to 23 | Background | **Business applications marked 18**, bulk data (10) |
| 0 to 7 | Best effort | Everything unmarked |

- **Voice competes with video,** where RFC 8325 gives it the voice class
  ([qos.md](../../techniques/qos.md#mapping-between-layers)).
- **DSCP 18 does harm.** Background comes after best effort, so mark business applications 26.
- **The only correction is per WLAN.** *Override QoS* puts all traffic of a WLAN into one class
  [33]. Use it for a WLAN that carries phones only. It cannot move a single DSCP value.

**From the client to the network** the client chooses its class; the override has no effect here
[43]. Two pages of the older Mist documentation disagree on the client's DSCP: one says that the access
point overwrites it by Wi-Fi class [44], the other that it is left as it is [45]. Plan as if it
is overwritten; see [Open items](#open-items).

**Behind the access point:**
- *Bridged WLAN:* turn on QoS in the port profile of the access point's switch port
  ([juniper-campus-switch.md](juniper-campus-switch.md#classification-and-marking)).
- *Tunnelled WLAN:* the Mist Edge guide says that the DSCP of the packet is copied to the outer
  L2TP header [12].

### Queuing and scheduling

- **Four Wi-Fi classes** compete for the air. The first ones have a better chance; nothing is
  guaranteed [33].
- **Rate limits** exist per WLAN, access point, client and application. A limit per client is the
  same for every client of the WLAN [33].
- **HPE warns against them:** a slowed client can stay on the air longer, and air time is what is
  scarce [33]. Limit guests, not staff.
- **No automatic priority by application** and no stream classification (SCS, MSCS) were found in
  the Wireless and Wi-Fi 7 guides [33], [36].

### Application policy

Set per WLAN: the override, the rate limits and the WxLAN rules. Nothing is shared with the QoS of
the switches [33].

## Open items

HPE's documents do not state these, or state them in two ways; they stay marked until a document
or a test settles them.

- **AP17 power (‡, ◊).** The data sheet runs it fully on 802.3at, without PoE-out [16]; Mist's
  PoE table gives 25.5 W on 802.3bt and 29.3 W on 802.3at, above the 25.5 W an 802.3at device
  receives [10], [24]. Plan 802.3bt ports until a test settles it.
- **AP17 USB (‡).** The data sheet's specification lists "USB 2.0 support interface (up to
  4.5W)", its comparison table gives no USB [16], and the installation guide lists no USB port
  [29].
- **AP-723H power under Mist (‡).** The 720H QuickSpecs runs it on 802.3af, turning off USB only,
  at 9.78 W [8]; Mist's PoE table gives 802.3af as cloud connectivity only and
  802.3at, 25.5 W, for full functionality [10]. Plan 802.3at ports for a Mist deployment until a
  test settles it.
- **AP-723H and Mist Edge.** Its data sheet and installation guide do not name the Mist Edge as a
  forwarding option [9], [7].
- **AP64 rate (‡).** The data sheet gives "Tri-band: 6 Gbps", which no sum of its per-radio rates
  reaches (all three add up to 4,175 Mbps), beside 3.6 Gbps for 5 + 6 GHz; its overview calls the
  AP "dual band concurrent" with two client-serving radios, and its power modes run two radios at
  a time [21]. The deployment guide has all three bands operate simultaneously [32]. The AP24, with
  the same radios, gives 3.6 Gbps and no tri-band rate [20].
- **AP24 and AP64 power (‡, ◊).** Both data sheets run them fully on 802.3af [20], [21];
  Mist's PoE table gives 802.3bt for full functionality at 13 W, while its notes say they "always
  require 802.3af" [10]. 13 W is above the 12.95 W an 802.3af device receives [24].
- **AP43 and AP63 power (‡).** The data sheets name 802.3at and 802.3bt, with 802.3bt for PoE-out
  [23], [28]; the AP63 sheet also gives Eth0 as "PoE PD (requires 802.3bt)" [28]. Mist's
  PoE table gives 802.3bt for full functionality, and its notes say they always require 802.3at,
  with a maximum draw of 25.5 W [10].
- **AP36 and AP37 on 802.3at.** The data sheet: any two radios at 4×4 or three at 2×2 [14];
  Mist's PoE notes: with three radios only the 6 GHz radio drops to 2×2 and 5 GHz stays at 4×4
  [10].
- **AP66 virtual BLE (‡).** The supported-hardware list and the Wi-Fi 7 guide give the AP66
  virtual BLE [2], [25]; the AP66 data sheet's comparison table gives "No" and
  its specification BLE 6.0 only [17].
- **AP66E.** The supported-hardware list, the PoE table and the Wi-Fi 7 guide name an AP66E
  [2], [10], [25]; the AP66 data sheet and installation guide describe the
  AP66 and AP66D only [17], [30]. It is not listed until a data sheet or product page
  describes it.
- **Wi-Fi 7 guide rates.** The guide's comparison gives "up to" 5.8 Gbps for the AP17 and AP27,
  11.53 Gbps for the AP36 and AP37 and 9.38 Gbps for the AP66 [25]; the data sheets give
  9.38, 17.98 and 9.38 Gbps combined [16], [15], [14], [17]. The tables use the
  data sheets.
- **Mist Edge data sheet.** Its specification table has two ME-X2-M rows: 500 APs, 5,000 clients,
  4 Gbps on four 1GbE ports, and 2,000 APs, 20,000 clients, 40 Gbps on four 10GbE ports; its
  ordering table gives the ME-X1-M as the four-port 1 Gbps, 500-AP appliance [6]. The
  table takes the 2,000-AP row, which the ME-X2-M hardware guide confirms [31].
- **OKC and the security type.** The Wireless Assurance Guide offers OKC with WPA3 only in one
  paragraph, and requires WPA2 with 802.1X for it in the next; its table lists it with WPA2 [33].
  Look at the portal for the WLAN in question.
- **Fast roaming without the cloud.** OKC keys travel through the cloud [33]. How 802.11r keys reach
  the next access point is not stated. Ask HPE before promising fast roaming during an outage. Also
  in [juniper-mist.md](juniper-mist.md#open-items).
- **Which radio setting wins.** The guide's RRM topic says that a setting on the access point
  overrides the device profile, and that one the RF template. Its RF template topic says the
  opposite [33]. Set each value in one place only.
- **Auto conversion.** One topic limits it to the AP43, AP45 and AP63. Another lets *Auto* turn
  dual-band and tri-band radios to 5 or 6 GHz [33]. The behaviour of the AP47 is therefore open.
- **Target wake time and U-APSD.** No setting, default or model is documented. Ask HPE before
  choosing Mist for battery devices that depend on them.
- **Latency.** No limit is stated between access point and Mist Edge, or toward the cloud. Ask HPE
  for a Mist Edge in a distant data center.
- **DSCP from the client.** The older pages disagree [44], [45], and the current guide does not say.
  POC check: send DSCP 46 from a client and capture it at the switch port of the access point.
- **Rogue mitigation by itself.** HPE's Marvis page lists it as a self-driving action; the guide
  describes the manual way only. See [juniper-mist.md](juniper-mist.md#open-items).
- **WxLAN scale.** No number of rules or labels per access point was found.
- **Access points for location.** The Location Services Guide of Dec. 2026 lists models up to the
  AP45 [35], while the supported-hardware list gives vBLE to newer ones too [2]. The tables follow
  the second.

## References

[1] "HPE Mist Networking Access Points," HPE. [Online]. Available: https://www.hpe.com/us/en/products/networking/mist/access-points.html (accessed 2026-12-05). Verification: "Explore HPE Mist Networking Access Points", tabs Wi-Fi 7 (AP47, AP37, AP36, AP27, AP17, AP-723H, AP66), Wi-Fi 6E (AP45, AP34, AP24, AP64) and Wi-Fi 6 (AP43, AP33, AP32), one card per model with its data sheet link; the AP66 card ("indoor/outdoor and semi-industrial environments").

[2] "HPE Mist Supported Hardware," Mist documentation, HPE Juniper Networking, Nov. 19, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/content/mist-supported-hardware.html (accessed 2026-12-05). Verification: Table 1 "HPE Mist Wi-Fi Management and Assurance — Access Points" (models, vBLE column, data sheet links; note 3, AP-723H dual platform); Table 7 "Mist Edge Devices" (asterisk = end of life: ME-X5, ME-X5-M, ME-X10).

[3] "Juniper AP12 High-Performance Access Point," HPE Store, HPE. [Online]. Available: https://buy.hpe.com/us/en/networking/juniper-solutions/juniper-switching-solutions/juniper-ap12-high-performance-access-point/p/1014919990 (accessed 2026-12-05). Verification: SKUs AP12-US and AP12-WW, "In Stock".

[4] "Juniper AP63 High-Performance Access Point," HPE Store, HPE. [Online]. Available: https://buy.hpe.com/us/en/networking/juniper-solutions/juniper-switching-solutions/juniper-ap63-high-performance-access-point/p/1014919966 (accessed 2026-12-05). Verification: AP63 and AP63E, "In Stock".

[5] "Juniper Mist Access Points and Mist Edge Dates & Milestones," Juniper Networks. [Online]. Available: https://support.juniper.net/support/eol/product/juniper_ap_series/ (accessed 2026-12-05). Verification: page needs JavaScript; "Last updated: 31 Jul 2026"; TSB109591 (AP43, AP43E, AP63, AP63E: announced 07/31/2026, last order 12/31/2026), TSB106306 (ME-X1-M, last order 02/15/2026), TSB102624 (ME-X1, 10/15/2025), TSB89506 (ME-X5, ME-X5-M, ME-X10, last order 01/15/2025); historical table (AP21, AP41, AP41E, AP61, AP61E, last order 11/30/2024).

[6] "Juniper Mist Edge," data sheet, HPE, a00150822ENW, Rev. 1. [Online]. Available: https://www.hpe.com/psnow/doc/a00150822enw (accessed 2026-12-05). Verification: Tunneling and resiliency sections (APs keep working when the Mist Edge goes down; cluster failover across data centers); "Access Assurance Proxy"; Table 1 "Juniper Mist Edge specifications" (Max AP / Client / Throughput, Interface); Ordering information (ME-X1-M, ME-X2-M, ME-X6, ME-VM, ME-VM-OC-PROXY); per-model power supply.

[7] "HPE Networking AP-723H Dual Platform Hospitality Access Point Installation Guide," Edition 1, HPE, July 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/hardware/ap-723h/ap-723h.pdf (accessed 2026-12-05). Verification: Hardware Overview (dual platform, HPE Aruba Central or HPE Mist); "Reset Button" (reset persona; remove the AP from Central or Mist before changing the persona); Power (no PoE-PSE output on the downlink ports).

[8] "HPE Networking 720H Series Hospitality Access Points QuickSpecs," HPE, a50009259enw, V4, Nov. 2, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a50009259enw.html (accessed 2026-12-05). Verification: Technical Specifications: Wi-Fi Radio Specifications (AP-723H per-radio rates), Other Interfaces and Features (BLE 5.4, BLE 6 after a software update; 802.15.4; USB 5 W), Power Sources and Power Consumption ("Summary of Peak Power Draw", AP-723H 9.78 W on 802.3af; USB off on 802.3af), Environmental; antenna type directional.

[9] "HPE Networking AP720H Access Point Series," data sheet, HPE, PSN1014921971WWEN, Dec. 2026. [Online]. Available: https://www.hpe.com/psnow/doc/PSN1014921971SAEN (accessed 2026-12-05). Verification: Technical specifications: "Max bandwidths and peak data rate per band" (AP723H: 20 MHz 2.4 GHz, 80 MHz 5 GHz, 160 MHz 6 GHz, maximum peak data rate 4.7 Gbps), "Wired network interface" (1 × 2.5 GbE up, 2 × 1 GbE down), "AP management".

[10] "PoE Requirements," Mist Wireless documentation, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/topics/ref/ap-poe-requirements.html (accessed 2026-12-05). Verification: Table 1 "PoE Requirements for HPE Mist Networking APs" (Minimum Functionality, Full Functionality, "Power in Watts for Full Functionality", at the powered device); "Dynamic Power Mode" notes per model (AP47, AP45, AP43/AP63, AP37/AP36, AP34, AP33/AP32, AP24/AP64, AP12).

[11] "Check for AP Firmware Updates," Mist Wireless documentation, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/topics/task/ap-firmware-updates.html (accessed 2026-12-05). Verification: the procedure points to the portal's Firmware page, "Current Firmware Versions", for the recommended version per AP model; no public table.

[12] "Juniper Mist Edge Guide," HPE Juniper Networking, published 2026-12-18. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-edge-guide/mist-edge-guide.pdf (accessed 2026-12-23). Verification: "Juniper Mist Edge Overview" (centralized datapath for user traffic, control and management functions kept in the Mist cloud; L2TPv3 tunnels; locally bridged and tunneled WLANs); "Cluster Deployment Options" (80% loading, primary and secondary clusters, forwarding per WLAN and VLAN); "Layer 2 Redundancy Design Considerations" (Shuffle, Shuffle by Site); "Failover Tunnel Timers", Table 1; "Auto-Preemption"; "Upstream Resource Monitoring (URM)"; "Quality of Service"; "Physical Port Connections" (ports 1701, 500, 4500); Table 6 (changes that restart tunnels); "How can I change the tunnel MTU settings?"; "Hardware Specifications for a Mist Edge Virtual Machine", Table 5 (4 vCPUs, 32 GB RAM, VMware ESXi or Proxmox, Intel Haswell or later, DPDK NIC).

[13] "HPE Mist Networking AP47 Access Point," data sheet, HPE, a00150816ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150816enw (accessed 2026-12-05). Verification: Specifications (combined rate "Tri-Band: 28.8 Gbps—Dual 6 GHz + 5 GHz"; per-radio rates; EHT320; antennas per model; IoT radios; power options per PoE class; operating temperature per model); I/O and indicators (USB 900 mA, Eth0 and Eth1 10GBASE-T PoE PD, traffic forwarding options); Ordering information.

[14] "HPE Mist Networking AP36 Access Point and HPE Mist Networking AP37 Access Point," data sheet, HPE, a50014091ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a50014091enw (accessed 2026-12-05). Verification: Specifications (17.98 Gbps tri-band; per-radio rates; EHT320; AP36M directional antennas; IoT radios per model; power options per PoE class; operating temperature per model); I/O and indicators (USB 4.5 W, Eth1 PoE 15.4 W PSE, AP36M external antenna connectors, traffic forwarding options); Ordering information (antenna per SKU).

[15] "HPE Mist Networking AP27 Access Point," data sheet, HPE, a00156795ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00156795enw (accessed 2026-12-05). Verification: Specifications (9.38 Gbps tri-band; per-radio rates; EHT320; antenna row; IoT radios; power options; operating temperature); I/O and indicators (USB 4.5 W, Eth0, Eth1, AP27E connectors, traffic forwarding options).

[16] "HPE Mist Networking AP17 Access Point," data sheet, HPE, a00156302ENW, Rev. 1. [Online]. Available: https://www.hpe.com/psnow/doc/a00156302enw (accessed 2026-12-05). Verification: comparison table (USB row); Specifications (9.38 Gbps tri-band; per-radio rates; "ETH 320"; IoT radios; power options per PoE class; operating temperature); I/O and indicators (USB, Eth0 to Eth3, Eth1 PoE 15.4 W PSE on 802.3bt, traffic forwarding options).

[17] "HPE Mist Networking AP66 Access Point," data sheet, HPE, a50014092ENW, Rev. 3. [Online]. Available: https://www.hpe.com/psnow/doc/a50014092enw (accessed 2026-12-05). Verification: overview (IP67 enclosure); comparison table ("Virtual Bluetooth® low energy" row); Specifications (9.38 Gbps tri-band; per-radio rates; AP66D software-selectable patterns; IoT radios; power options; operating temperature with solar loading); I/O and Indicators (no USB); Ordering information (AP66 and AP66D only).

[18] "HPE Mist Networking AP45 Access Point," data sheet, HPE, a50013796ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a50013796enw (accessed 2026-12-05). Verification: Specifications (tri-band 8.3 Gbps, dual 5 GHz plus 6 GHz 9.6 Gbps on the internal-antenna model; per-radio rates; HE160; Bluetooth 5.1 vBLE; power options per PoE class; operating temperature per antenna); I/O and indicators (USB 900 mA, Eth0 5GBASE-T, Eth1 PoE PSE, traffic forwarding options).

[19] "HPE Mist Networking AP34 Access Point," data sheet, HPE, a00150800ENW, Rev. 1. [Online]. Available: https://www.hpe.com/psnow/doc/a00150800enw (accessed 2026-12-05). Verification: overview (2,400 Mbps in 6 GHz); Specifications (2.4/5 GHz 1.8 Gbps, with 6 GHz 4.2 Gbps; HE160; Bluetooth 5.1; power options); antenna plots ("802.15.4/Bluetooth low energy Radio"); I/O and indicators (USB 900 mA, Eth0 5GBASE-T).

[20] "HPE Mist Networking AP24 Access Point," data sheet, HPE, a00150853ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150853enw (accessed 2026-12-05). Verification: Specifications (2.4/5 GHz 1.8 Gbps, 5/6 GHz 3.6 Gbps; per-radio rates; HE160; multi-personality IoT radio, BLE 5.3; power options 802.3af, two radio combinations); I/O and indicators (Eth0 2.5GBASE-T, USB 900 mA, traffic forwarding options).

[21] "HPE Mist Networking AP64 Access Point," data sheet, HPE, a00150845ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150845enw (accessed 2026-12-05). Verification: Specifications ("Tri-band: 6 Gbps"; 2.4/5 GHz 1.8 Gbps, 5/6 GHz 3.6 Gbps; per-radio rates; HE160; multi-personality IoT radio, BLE 5.3; power options 802.3af, two radio combinations; operating temperature with solar loading; IP67); I/O and Indicators (Eth0 2.5GBASE-T, no USB, traffic forwarding options).

[22] "Juniper AP12 High-Performance Access Point," data sheet, HPE, a00150848ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150848enw (accessed 2026-12-05). Verification: Specifications (Wi-Fi standard row; 1.8 Gbps; per-radio rates; "2x2 HE80"; Bluetooth 5.0; power options 802.3af/at; operating temperature); I/O and indicators (Eth0 PoE PD, Eth1 PoE out class 2 on 802.3at, Eth2-3, pass-through).

[23] "HPE Mist Networking AP43 Access Point," data sheet, HPE, a00150854ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150854enw (accessed 2026-12-05). Verification: Specifications (dual-band 3.5 Gbps, dual 5 GHz 4.8 Gbps on the internal-antenna model; per-radio rates; "4x4 HE80"; Bluetooth 5.0 vBLE; power options 802.3at, 802.3bt, 12 V DC; operating temperature per antenna); I/O and Indicators (IoT port, USB, Eth1 PoE PSE on 802.3bt).

[24] IEEE Standard for Ethernet, IEEE Std 802.3-2022, IEEE, 2022. [Online]. Available: https://standards.ieee.org/ieee/802.3/10422/. Clause 33 (Type 1 PD power 12.95 W, Type 2 PD power 25.5 W).

[25] "Choose the Right Access Point," Mist Wi-Fi 7 Guide, HPE Juniper Networking, Sep. 15, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/wi-fi-7-guide/wi-fi-7/topics/topic-map/wi-fi-7-choose-the-right-ap.html (accessed 2026-12-05). Verification: "Radio density and mode flexibility" (multi-band radio, dual-5 GHz or dual-6 GHz); Table 1 "Wi-Fi 7 AP Features" (AP66/D/E, Bluetooth LE row, Performance row); "Power Options for the AP47".

[26] "HPE Mist Networking AP33 Access Point," data sheet, HPE, a00150801ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150801enw (accessed 2026-12-05). Verification: Specifications (3.0 Gbps; per-radio rates; "4x4 HE80"; Bluetooth 5.0 vBLE; power options; operating temperature); I/O and indicators (USB, Eth0 2.5GBASE-T, Eth1).

[27] "HPE Mist Networking AP32 Access Point," data sheet, HPE, a00150849ENW, Rev. 2. [Online]. Available: https://www.hpe.com/psnow/doc/a00150849enw (accessed 2026-12-05). Verification: Specifications (3.0 Gbps; per-radio rates; "4x4 HE80"; Bluetooth 5.0 omni; power options; operating temperature per antenna); I/O and Indicators (USB, Eth0 2.5GBASE-T, Eth1, AP32E connectors).

[28] "AP63 Access Point," data sheet, HPE, a00150787ENW, Rev. 1. [Online]. Available: https://www.hpe.com/psnow/doc/a00150787enw (accessed 2026-12-05). Verification: Specifications (dual-band 3.5 Gbps, dual 5 GHz 4.8 Gbps on the internal-antenna model; per-radio rates; "4x4 HE80"; Bluetooth 5.0 vBLE; power options "802.3at PoE (no PoE out), 802.3bt PoE"; operating temperature with solar loading; IP67; Class 1, Division 2); I/O and indicators (Eth0 "PoE PD (requires 802.3bt)", Eth1 802.3af PSE on 802.3bt, AP63E N-type connectors).

[29] "AP17 Hardware Installation Guide," v4, Juniper Mist. [Online]. Available: https://www.mist.com/wp-content/uploads/AP17-Mist-Installation-Guide-v4.pdf (accessed 2026-12-05). Verification: specifications (Eth0 PoE PD, Eth1 802.3af PSE out on 802.3bt input, I/O: no USB port; power options 802.3bt/802.3at).

[30] "AP66 & AP66D Hardware Installation Guide," v3, Juniper Mist. [Online]. Available: https://www.mist.com/wp-content/uploads/AP66-Mist-Installation-Guide-v3.pdf (accessed 2026-12-05). Verification: title and specifications cover the AP66 and AP66D only.

[31] "Juniper Mist Edge ME-X2-M Hardware Guide," HPE Juniper Networking, published 2026-03-16. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/hardware/me-x2-m/me-x2-m.pdf (accessed 2026-12-05). Verification: overview ("up to 2000 access points (APs) and 20000 clients").

[32] "Juniper AP64 Access Point Deployment Guide," HPE Juniper Networking, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/hardware/ap64/ap64.pdf (accessed 2026-12-06). Verification: "AP64 Access Point Overview" (three 802.11ax radios, 2x2; simultaneous operation in 6, 5 and 2.4 GHz, or two bands with the third radio scanning; per-band maximum rates 2400, 1200 and 575 Mbps); PDF created May 16, 2025.

[33] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "WLAN Options", Table 26; "WLAN Changes That Reset The Radio"; "Fast Roaming" and Table 17; "Roaming Domain" and "Switching Architecture Guidelines"; "How Policy Rules Are Processed"; "Create the WxLAN Access Policy" (enforced at the AP, egress only); "Personal WLANs"; "Radio Resource Management (RRM)" with Table 37; "RRM Configuration Options" and "Configuring RF Templates" (precedence); "Considerations for 6 GHz Wireless"; "Wi-Fi 7 Deployment Considerations"; "Dynamic Power Mode"; "Configure BLE Settings on an AP" (1 to 3 meters); "Enable RTLS Support for an AP"; the two "Autoplacement" topics; "Configure Streaming for BLE Tag RSSI Data"; "Configure Zigbee Settings on an AP"; "Integrate with ASSA ABLOY Vingcard Visionline"; "Enable Electronic Shelf Labels on an AP"; "Add a Bonjour Gateway to a WLAN"; "RADIUS" (site variables, RadSec, web redirect, supported attributes, Table 22, "Change of Authorization (CoA)"); "Compare WLAN Guest Portal Options" and the topics after it; "Configure and Manage Pre-Shared Keys"; "Rogue, Neighbor, and Honeypot Access Points" with Table 23; "Classify, Approve, and Ban Designated Wireless Clients"; the topic on the 802.1X supplicant of the access point.

[34] "Campus Fabric IP Clos Using Mist Wired Assurance," Juniper Validated Design, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-ip-clos-wired-assurance/jvd-campus-fabric-ip-clos-wired-assurance.pdf (accessed 2026-12-23). Verification: "APPENDIX: Mist Edge Integration into IP-Clos Fabric" (unsecured L2TPv3 tunnel, IPsec optional; access port for the AP); "Lab Preparation", note on LACP and the virtual machine.

[35] "HPE Mist Location Services Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/location-services/location-services.pdf (accessed 2026-12-23). Verification: "Location Services Overview"; "APs for Location Services"; "AP Placement for Location Services"; "Ultrawideband"; "Guidelines for BLE Beacon Tags"; "Rubber Band Model"; "Find Equipment Use Case" (3 to 5 meters); "Add Proximity Zones to a Floorplan" (Wi-Fi clients); "MAC Randomization and Location Analytics".

[36] "Mist Wi-Fi 7 Guide," HPE Juniper Networking, published Aug. 14, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/wi-fi-7-guide/wi-fi-7-guide.pdf (accessed 2026-12-23). Verification: "RF Design for 6 GHz" (multi-band SSID, widths); "AP Antenna Type"; "Target Wake Time (TWT) Enhancements"; Table 6 (AKM 24 and 25).

[37] "April 15, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/april-15th-2026-updates.html (accessed 2026-12-23). Verification: "New Marvis Action - Dynamic Capacity Optimization".

[38] "EVPN User Guide," Junos OS, HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/evpn/evpn.pdf (accessed 2026-12-23). Verification: "ZTIS Access-Point Role".

[39] "June 2, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/june-2nd-2026-updates.html (accessed 2026-12-23). Verification: "AP45E, AP66, and AP66D support 6 GHz Standard Power via AFC".

[40] "November 12, 2025 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2025/november-12th-2025-updates.html (accessed 2026-12-23). Verification: "WPA3 now default".

[41] "HPE Mist Networking Access Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf (accessed 2026-12-23). Verification: "WPA3 Radius PSK Support".

[42] "HPE Mist AI-Native Operations Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-aiops/mist-aiops.pdf (accessed 2026-12-23). Verification: Table 13, "Security Alerts by Severity".

[43] "HPE Mist Wired Assurance Configuration Guide," HPE Juniper Networking, published Dec. 16, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wired/mist-wired.pdf (accessed 2026-12-23). Verification: "QoS Configuration", "Override QoS" (downstream traffic only).

[44] "DSCP Mapping," Mist documentation (older site, undated). [Online]. Available: https://www.mist.com/documentation/dscp-mapping/ (accessed 2026-12-26). Verification: the paragraph on upstream traffic.

[45] "QoS Override," Mist documentation (older site, undated). [Online]. Available: https://www.mist.com/documentation/qos-override/ (accessed 2026-12-26). Verification: the last paragraph (downstream and upstream).

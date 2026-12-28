# Fortinet Campus WLAN

**Scope: Fortinet access points on sale and the FortiGate as their controller, checked Dec. 24,
2026.** The file lists the controllers and groups the access points as set out in
[network-design.md](../../scenarios/network-design.md#wi-fi), so a design can pick the AP for each
place and the switch port that feeds it. The FortiGate models themselves are in
[fortigate.md](fortigate.md), the switches in [campus-switch.md](campus-switch.md), other product
lines in the [Fortinet hub](fortinet.md).

A model is listed when it is in the current FortiAP data sheet [1] or Wireless Product Matrix
[2] and no end-of-order date for it has passed. The dates come from two Fortinet distributors
[3], [4]; Fortinet publishes its own list only behind a login. Left out:

| Models | End of order | Replacement |
|---|---|---|
| FAP-231F | Oct. 24, 2024 | FAP-231G, itself off sale |
| FAP-432F | Feb. 13, 2025 | FAP-432G |
| FAP-231G, FAP-233G | June 29, 2025 | FAP-231K, FAP-243K |
| FAP-433F | June 29, 2025 | FAP-433G, itself off sale |
| FAP-431F | Aug. 29, 2025 | FAP-431G, itself off sale |
| FAP-223E | Oct. 23, 2025 | FAP-243K |
| FAP-U231F, FAP-U431F, FAP-U432F, FAP-U433F | Oct. 23, 2025 | FAP-231K, FAP-431G, FAP-432FR, FAP-433G |
| FAP-221E | Dec. 26 or 30, 2025: the lists differ | FAP-231K |
| FAP-433G | Dec. 28, 2025 | FAP-443K |
| FAP-234F | Apr. 9, 2026 | FAP-234G |
| FAP-431G | Apr. 9, 2026 | FAP-441K |

Sources: [3], [4]. **No indoor Wi-Fi 6E access point is left on sale**: the indoor G series
is gone, and its replacements are Wi-Fi 7.

The FortiAP-HD series is also left out: it has a WLAN controller of its own, and a FortiGate does not
manage it [5].

Fortinet has no zero-roaming system (one radio set feeding many rooms through antenna units) in
the data sheet or the matrix [1], [2], so this file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection).

## Software trains

An access point runs FortiAP firmware; the controller runs FortiOS. Match the two releases
[6].

| Train | Controller | Access points on sale |
|---|---|---|
| FortiAP 8.0.1 | FortiOS 8.0.1 and later [6] | FAP-222KL, 231K, 23JK, 241K, 243K, 244K, 441K, 443K, 234G, 432G [6] |
| FortiAP 7.6.5 | FortiOS 7.6.6 and later [7] | All of the above, and FAP-221K, 23JF, 432FR, 831F [7] |

- **Four models have no 8.0 firmware**: the FAP-221K, FAP-23JF, FAP-432FR and FAP-831F. Under
  FortiOS 8.0.0 to 8.0.2 they run FortiAP 7.6.5 [8]. Expect the features of 7.6 on them, and
  check each 8.0 feature you plan against that.
- **Two flash types (FAP-231K, 23JK, 241K, 243K).** Units with the newer 4k-page flash need
  FortiAP 8.0.1 or later and an image with "4k" in its name, which only Fortinet's support centre
  hands out. The wrong image stops an older unit from booting. Run `fap-get-status` before an
  upgrade to see which image a unit takes [6].
- **Old access points.** FortiOS 8.0 no longer controls the FortiAP-C series, nor the E models of
  FortiAP-U and FortiAP-W2, except the FAP-221E, 223E, 421E and 423E [9].

## Access controllers

**The controller is the FortiGate.** Every FortiGate has it built in, with no licence of its own
[2]. Two numbers limit it:
all access points, and those that tunnel their traffic to the FortiGate (*tunnel mode*). Access
points that send traffic straight into the LAN (*bridge mode*) count only against the first [10].

The limits are from the data sheet of each series. Ordered by the number of APs.

| Controller | Max APs, all | Max APs, tunnel mode | CAPWAP throughput |
|---|---|---|---|
| FG-4200F, FG-4400F, FG-4800F | 8,192 | 4,096 | 47, 63, 112 Gbps [11], [12], [13] |
| FG-3800G | 4,096 in FortiOS 8.0.3 [14]; 8,192 in the data sheet | 2,048 | Not stated [15] |
| FG-1800F, FG-2600F, FG-3000F, FG-3000G | 4,096 | 2,048 | 65, 62.5, 65, 148 Gbps [16], [17], [18], [19] |
| FG-3200F, FG-3500F, FG-3500G, FG-3700F | 4,096 | 2,048 | 65, 65, not stated, 65 Gbps [20], [21], [22], [23] |
| FG-900G | 2,048 | 1,024 | 133 Gbps [24] |
| FG-700G | 1,024 | 512 | 133 Gbps [25] |
| FG-400F, FG-400G | 512 | 256 | 65, 131 Gbps [26], [27] |
| FG-200G | 256 | 128 | 37.5 Gbps [28] |
| FG-90G, FG-120G | 128 | 64 | 23.6, 35 Gbps [29], [30] |
| FG-70G, FG-80F | 96 | 48 | 6.8, 9 Gbps [31], [32] |
| FG-60F | 64 | 32 | 8 Gbps [33] |
| FG-30G, FG-40F, FG-50G | 16 | 8 | Not stated, 3.5, 3.8 Gbps [34], [35], [36] |

- **Do not size on CAPWAP throughput alone.** Tunnelled traffic lands on the firewall, and
  inspection is much slower than forwarding: the FG-900G moves 133 Gbps of CAPWAP but gives 30
  Gbps of threat protection [24]. The figures per model are in
  [fortigate.md](fortigate.md#performance).
- **Users.** The data sheets give no maximum per FortiGate. The access points take up to 512
  clients per radio; the FAP-231K and FAP-23JK take 256, the FAP-221K 128 [1]. These are
  association limits, not design values.
- **Large sites need a setting.** The FortiGate can split its access points over several
  controller processes, so that one failing process affects one group only. Set
  `acd-process-count`; the maximum is 16 at 4,096 APs and 32 at 8,192 [10].
- **Old access points and hardware forwarding.** FortiGates with the NP7 processor offload CAPWAP
  by default. That does not work with FortiAP B, C, CR and D models; replace them or turn the
  offload off for the whole FortiGate [37].

**Native AC.** None on a switch: no FortiSwitch hosts the controller. FortiWiFi models are small
FortiGates with radios of their own; see [fortigate.md](fortigate.md#fortiwifi).

**AP-hosted controller.** None. An access point is managed by a FortiGate, by FortiManagement
Cloud or by FortiSASE [1].

**Cloud management.** [FortiManagement Cloud](fortimanagement-cloud.md) manages access points without
a FortiGate, by subscription [1]. Configuration and support through a FortiGate are the baseline of this
folder.

### Latency

The FortiAP 8.0.1 configuration guide gives no maximum delay between access point and controller
[10]. See [Open items](#open-items).

### High availability

FortiOS has two methods, and one FortiGate cannot use both [10]:

| | FortiGate cluster (FGCP) | Wireless 1+1 fast failover |
|---|---|---|
| Units | Same model, active-passive | Two FortiGates, each reachable by every AP |
| Access point | Holds a tunnel to each unit | Moves to the secondary unit |
| Clients on failover | Stay connected, tunnel and bridge mode; turn on session pickup | Can still connect and pass traffic; the guide does not promise that sessions survive |
| Synchronized | The cluster configuration, except override and priority | Wireless settings only. VLAN interfaces, firewall policies and RADIUS servers are entered twice |
| Network | Heartbeat link between the units | Routed, without NAT between APs and FortiGates |
| Access points | F, G and K series | No list in the guide |

Source: [10]. **Use the cluster.** It covers the firewall as well, and 1+1 leaves half of the
configuration to manual work.

**Without any FortiGate**, clients of a bridge mode access point stay connected. New clients can
join only if the SSID is in bridge mode with *local standalone* turned on, which is off by default
[10]. Tunnel mode traffic stops, because it ends on the FortiGate.

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi): Wi-Fi standard, then
form factor, then maximum rate, highest first.

- **Rate class**: "— †" = Fortinet gives rates per radio and no total. The note under the table
  has them, and the rows are ordered by their sum.
- **Radios**: band and MIMO per radio. Brackets give the widest channel of a 6 GHz radio and, in
  the Wi-Fi 6 tables, of the 5 GHz radio. "Sensor" = a radio that only scans.
- **Modes**: other radio modes; empty = one band plan.
- **Uplink**: the network ports. Wall plates add ports for the room, which are not uplinks.
- **PoE**: the lowest class that runs every radio at full power and every network port; USB and
  PoE-out are not counted.
- **Max W**: the maximum draw in the data sheet. ◊ = higher than the class delivers at the access
  point (25.5 W for 802.3at) [38].
- **Bluetooth, IoT radios, IoT expansion**: BLE version; radios built in besides BLE; USB port for
  a module.

Values are from the FortiAP data sheet [1] unless marked.

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-441K, FAP-443K | 2.4 4×4 ‡ · 5 4×4 · 6 4×4 (320 MHz) · sensor 2×2 | | 2 × 10GE RJ45 | 802.3bt, or 2 × 802.3at | 41.7 | Omni (441K), External (443K) | 0 to 50 | 5.1 | Zigbee, shared | USB 3.0, 4.5 W |
| — † | FAP-241K, FAP-243K | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) · sensor 2×2 | | 10GE RJ45, GE RJ45 | 802.3bt | 26.1 | Omni (241K), External (243K) | 0 to 50 | 5.1 | Zigbee, shared | USB 2.0, 2.5 W |
| — † | FAP-231K | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | | 5GE RJ45 | 802.3at | 15.2 | Omni | 0 to 50 | 5.2 | Zigbee, shared | None |
| — † | FAP-221K | 2.4 2×2 · 5 2×2 | | 2.5GE RJ45 | 802.3at | 16.3 | Omni | 0 to 50 | 5.2 | Zigbee, shared | None |

What a lower PoE class cuts:

| Model | Class | What is lost |
|---|---|---|
| FAP-441K, FAP-443K | 802.3at | Radios drop to 2×2 at 17 dBm; no USB |
| FAP-241K, FAP-243K | 802.3at | The 6 GHz radio drops to 15 dBm. The 2.4 and 5 GHz radios keep full power |
| FAP-241K, FAP-243K | 802.3af | All client radios are off; only the sensor works |
| FAP-231K | 802.3af | Radios drop to 1×1 |

- **The FAP-441K and FAP-443K draw 41.7 W**, more than an 802.3bt Class 5 port delivers (40 W at
  the device). Give them a 60 W port (Class 6) [38].
- **‡ Their 2.4 GHz radio is Wi-Fi 6**, so multi-link operation runs on 5 and 6 GHz only. On the
  other Wi-Fi 7 models every client radio takes part [10].
- **The FAP-221K has no 6 GHz radio.** It gets Wi-Fi 7 functions, but no 320 MHz channels.
- **5 GHz channel width**: up to 240 MHz on the FAP-441K, 443K, 241K and 243K, 160 MHz on the
  FAP-231K and 221K.
- **Bridge mode security on the access point** (application control and web filtering, *UTP*)
  works on the FAP-441K, 443K, 241K and 243K. The FAP-231K and 221K cannot do it.

† Maximum rates (2.4 / 5 / 6 GHz): FAP-441K and 443K 1,148 / 8,648 / 11,530 Mbps; FAP-241K and
243K 688 / 4,324 / 5,765 Mbps; FAP-231K 688 / 2,882 / 5,765 Mbps; FAP-221K 688 / 2,882 Mbps.

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-23JK | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | | 10GE RJ45; 3 × GE for the room, 1 with PoE-out; 2 pass-through ports | 802.3at | 19 | Omni | 0 to 45 | 5.2 | Zigbee, shared | None |

- **PoE-out** (802.3af on LAN3) needs 802.3bt and raises the draw to 31 W. From FortiAP 7.6.5 it
  can also be turned on with 802.3at input (`POE_MODE` 8) [7]; the input then has to cover
  the connected device too.
- The access point supports UTP; its 5 GHz radio reaches 160 MHz.

† 688 / 2,882 / 5,765 Mbps.

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-244K | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) · sensor 2×2 | | 5GE RJ45, 10GE SFP+ | 802.3bt | 26 | Directional | IP67 | −40 to 70 | 5.1 | Zigbee, shared ‡ | None |
| — † | FAP-222KL | 2.4 2×2 · 5 2×2 | | 2.5GE RJ45; GE RJ45 with PoE-out | 802.3bt | 26 | External | IP67 | −40 to 70 | None | LoRaWAN; LTE Cat 4 | None |

- **FAP-244K ports**: the data sheet's specification counts here. Its ordering table (10GE and GE
  copper) and the product matrix (2.5GE and GE) [2] give other ports. PoE enters on the copper
  port, so a fibre uplink still needs a power feed; an 802.3bt injector is in the box.
- **FAP-244K antennas are directional** (8.5 to 9.4 dBi). For coverage all around with 6 GHz, look
  at the FAP-432G below.
- **FAP-222KL**: a Wi-Fi access point and a LoRaWAN gateway in one. The data sheet says that LTE
  is not supported in the early release; FortiAP 8.0.1 adds the LTE and eSIM settings on the
  FortiGate [6]. Confirm LTE for the country before ordering.
- **Hazardous areas**: certification of both models is in progress.
- 5 GHz reaches 240 MHz on both. The FAP-244K supports UTP, the FAP-222KL does not.

† FAP-244K 688 / 4,324 / 5,765 Mbps; FAP-222KL 688 / 4,324 Mbps (its overview page says 2.88 Gbps
for 5 GHz).
‡ From the antenna list of the overview; the specification names BLE only, and the product matrix
marks neither [2].

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-831F [39] | 2.4 4×4 · 5 8×8 (160 MHz) · sensor 1×1 | Dual-5G (2 × 4×4) | 5GE RJ45, GE RJ45 ‡ | 802.3at | 33 ◊ | Omni | 0 to 50 | Not stated | None | USB 3.0 |

**The FAP-831F is close to its end.** It is missing from the data sheet of Dec. 4, 2026 [1],
but the product matrix of the same month has it [2], and no end-of-order date is known [3].
It also has no 8.0 firmware. Do not start a design on it. Its values are from the data sheet of
Jan. 2024.

One 802.3at port runs its radios at 8×8 and 4×4 with USB off. The 33 W apply to full function,
which needs two 802.3at ports or a DC adapter [39].

† 1,147 / 4,804 Mbps [39].
‡ The product matrix gives 2.5GE [2].

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-23JF | 2.4 2×2 · 5 2×2 (80 MHz) · sensor 1×1 | | GE RJ45; 3 × GE for the room, 1 with PoE-out; 2 pass-through ports | 802.3at | 17.5 | Omni | 0 to 50 | 5.2 | Zigbee, shared | USB, named only for the DC adapter |

- With 802.3at the PoE-out port gives 7 W; the full 15.4 W (802.3af) need the DC adapter, and the
  draw rises to 31 W. With 802.3af only the radios work.
- No UTP.

† 574 / 1,200 Mbps.

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| — † | FAP-432G | 2.4 4×4 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz) | Dual-5G; radio 3 as sensor (2×2) | 10GE RJ45; GE RJ45 with PoE-out | 802.3bt | 41.2 with PoE-out | External | IP67 | −40 to 60 | 5.1 | Zigbee, shared | None |
| — † | FAP-234G | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) | Dual-5G; radio 3 as sensor | 2.5GE RJ45, GE RJ45 | 802.3at | 28 ◊ | Omni | IP67 | −40 to 60 | 5.1 | Zigbee, shared | None |
| — † | FAP-432FR | 2.4 4×4 · 5 4×4 (80 MHz; 160 MHz at 2×2) · sensor 1×1 | | 2.5GE RJ45; GE RJ45 with PoE-out | 802.3bt | 25 | External | IP67 | −40 to 60 | 5.2 | Zigbee, shared | None |

What a lower PoE class cuts:

| Model | Class | What is lost |
|---|---|---|
| FAP-432G | 802.3at | All radios drop to 17 dBm, still 4×4; no PoE-out |
| FAP-234G | 802.3af | 17 dBm on 2.4 and 5 GHz; radio 3, the 6 GHz radio, is off |
| FAP-432FR | 802.3at | Radios drop to 17 dBm, still 4×4 |

- **One radio, one job.** On the G models 6 GHz service, a second 5 GHz cell and full-time
  scanning all use radio 3. A design gets one of the three.
- **FAP-234G power**: the data sheet gives 802.3at for full function and 28 W as the maximum,
  which 802.3at does not deliver; the product matrix says 802.3bt [2]. Use the injector in the
  box or an 802.3bt port.
- **FAP-432FR PoE-out** works only with the injector in the box, and the draw is then 37.9 W.
- **Hazardous areas**: the FAP-234G has C1D2 and ATEX, the FAP-432FR has C1D2; the FAP-432G is in
  progress.
- The FAP-432G and FAP-234G support UTP, the FAP-432FR does not.

† FAP-432G 1,182 / 2,475 / 4,804 Mbps (1,148 / 2,402 / 4,804 on its overview page); FAP-234G 574 /
1,201 / 2,401 Mbps; FAP-432FR 1,147 / 2,402 Mbps.

### Switch port for each access point

FortiSwitch models and PoE budgets are in [campus-switch.md](campus-switch.md#ports-and-poe).

| Access point | Port for full function | FortiSwitch |
|---|---|---|
| FAP-441K, FAP-443K | 10GE, 60 W | FS-T1024F-FPOE. The 600F gives the power but 5GE at most |
| FAP-241K, FAP-243K, FAP-432G | 10GE, 802.3bt | As above |
| FAP-244K | 5GE, 802.3bt | 600F |
| FAP-222KL, FAP-432FR | 2.5GE, 802.3bt | 600F, FS-324G-FPOE, FS-348G-FPOE |
| FAP-23JK | 10GE, 30 W; 802.3bt for PoE-out | FS-T1024F-FPOE; any 30 W multigigabit port at a lower speed |
| FAP-231K | 5GE, 30 W | 600F |
| FAP-221K, FAP-234G | 2.5GE, 30 W (the FAP-234G better with 802.3bt) | 300G, 600F |
| FAP-23JF | GE, 30 W | Any PoE model with 802.3at |

- **Only the FS-T1024F-FPOE combines 10GE and PoE** among the fixed models. On the other switches
  a 10GE access point runs at 5GE or 2.5GE, which is enough in most offices.
- **Do not use the FS-M426E-FPOE** for the 802.3bt models: its 60 W mode is not 802.3bt [40].
- **Count the budget.** The FS-324G-FPOE has 420 W for 24 ports, which feeds 16 FAP-241K at 26.1
  W, not 24, before cable loss.

## Forwarding

The traffic mode is set per SSID, and one access point can carry SSIDs of different modes [10].

| Mode | Client traffic | Use |
|---|---|---|
| Tunnel, the default | Through CAPWAP to the FortiGate. The SSID is an interface of the firewall, with its own subnet and DHCP | Guests; users whose traffic must be inspected from the first hop; access points behind switches that cannot carry the client VLANs |
| Bridge | Into a VLAN at the access point's uplink | Sites with a local gateway, more access points than the tunnel limit, large local flows |
| Bridge with *local standalone* | The same; the access point also authenticates clients by itself | Sites that must admit new clients without the FortiGate |
| Mesh | Over the air to an access point with a cable | Places without cabling. Bridge mode does not work together with mesh |

Source: [10]. An option, *split tunneling*, keeps listed subnets local on a tunnel mode SSID. It is
meant for access points at home or in small branches [10].

**Tunnel:**

- **Not encrypted by default.** The control channel always uses DTLS, the data channel is clear text
  [10]. Fortinet recommends clear text inside the own network and encryption across foreign ones
  [10].
- **If you encrypt, use IPsec, not DTLS.** The FortiGate has no hardware acceleration for DTLS, so
  throughput drops sharply; IPsec can be accelerated. The access point then becomes the bottleneck
  [10]. Set the same method on both sides, or the access point does not join [10].
- **Frame size.** The access point lowers the TCP segment size by default, so TCP is not fragmented. UDP
  is not covered [10]. Fragmented traffic is not accelerated either [10]; allow larger frames on the
  path where the switches permit it.

**Bridge:**

- **Switch port:** a trunk with the management VLAN untagged and the client VLANs tagged.
- **CAPWAP load on a WAN** is small: Fortinet's formula gives about 163 kbps for 100 access points with
  187 clients. Rogue scanning, presence analytics and location add to it [10].

**SSIDs per radio:** 8, or 16 on some models after a change for the whole FortiGate [10]. The FAP-231K
and FAP-23JK stay at 8 [41]. Keep to four or fewer; every SSID costs airtime.

## Roaming

The 802.11 mechanisms are in [wlan-roaming.md](../../techniques/wlan-roaming.md).

| Move | Tunnel mode | Bridge mode |
|---|---|---|
| Between access points of one FortiGate, same VLAN | Address stays | Address stays |
| The same, other VLAN | Only if VLANs are given by group of access points; otherwise they all share the subnet of the SSID | New address, or *Layer 3 intra-controller roaming* |
| To an access point of another FortiGate | New address, or *Layer 3 inter-controller roaming* | The same |

Source: [10]. Both kinds of Layer 3 roaming are off by default [42].

**Layer 3 roaming, how it carries the traffic:**

| | Intra-controller | Inter-controller |
|---|---|---|
| Path, *direct* | New access point to old access point | The same, bridge mode only |
| Path, *indirect* | New access point, FortiGate, old access point | New FortiGate to old FortiGate |
| Default | Not stated | Direct [42] |
| Needs | FortiOS and FortiAP 8.0.1; bridge mode | The same SSID, security and key on both FortiGates, which list each other as peers |
| Ends | Not described | After 20 seconds without traffic the client gets an address at the new FortiGate |

Source: [10].

- **Direct needs clear text and a routed path** between the access points; between two FortiGates also
  one without NAT [10]. With an encrypted data channel, take indirect.
- **Not on every model:** intra-controller Layer 3 roaming needs FortiAP 8.0.1, which the FAP-221K,
  FAP-23JF, FAP-432FR and FAP-831F do not have ([Software trains](#software-trains)).
- **The 20 seconds are a risk for calls on hold** and for devices that sleep: they lose their address
  and sessions. The timer (`client-idle-rehome-timeout`) goes up to 3,600 seconds [42].
- **Use it for few moves.** The better design keeps the areas where people walk under one FortiGate.

**Fast roaming**, set per SSID:

| | Default [42] | Note |
|---|---|---|
| 802.11r | Off | Takes precedence over key caching when the client supports it [43] |
| Opportunistic key caching (OKC) | On | Skips the full 802.1X login. Fortinet advises to leave it on beside 802.11r [43] |
| 802.11k, 802.11v | On | Neighbour lists, and requests to move |
| Agile Multiband | Off | |

- **Test 802.11r with WPA3-Enterprise before promising it.** Fortinet describes 802.11r as suited to it
  [43]. A user of Fortinet's forum captured the opposite on FortiOS 7.4 and 7.6: the beacons of a
  WPA3-Enterprise SSID did not offer 802.11r, those of a WPA3-Personal SSID did [44]. See [Open
  items](#open-items).
- **With Cisco ISE as RADIUS server**, turn on `roaming-acct-interim-update`, so that a roam does not
  look like a new session [10].

## Wireless policy enforcement

| Where | What it filters | Works in |
|---|---|---|
| FortiGate, firewall policy with security profiles | Traffic that reaches the FortiGate, by SSID or VLAN, address, user group and application | Tunnel; bridge for traffic routed by the FortiGate |
| Access point, security profiles (*UTP*) | Applications, web, attacks, malware | Bridge, on models with UTP only |
| Access point, *L3 firewall profile* | Addresses, ports, protocols and names, IPv4 and IPv6 | Tunnel and bridge; the guide introduces it for bridge |
| Access point, filters from RADIUS (`NAS-Filter-Rule`) | The rules sent for this user | Tunnel and bridge with WPA2 or WPA3-Enterprise; not in local standalone mode |

Source: [10].

**How a client gets its VLAN** [10]:

| By | Mode | Note |
|---|---|---|
| RADIUS, as a number or a name | Both | A name can stand for up to 8 VLANs, filled in turn. It wins over a VLAN pool |
| Group of access points, for example a floor | Both | An access point belongs to one group only |
| VLAN pool, by load | Tunnel only | |
| FortiLink NAC policy: device type, user group or posture tag | Not restricted in the guide; its example uses tunnel mode | The client first joins a default VLAN, is identified within up to two minutes, disconnected, and gets its VLAN when it returns |

- **User groups** come from RADIUS in `Fortinet-Group-Name`. The firewall policy then names the group,
  and a RADIUS change of authorization can move a connected user to another group [10].
- **UTP on the access point** needs a model with UTP ([Access points](#access-points)) and a
  subscription for each access point [45]. The guide lists antivirus, botnet scan, intrusion
  prevention, application control and web filter [10]; the data sheet lists only the last two [1].
  Confirm the others for the model.
- **Clients among themselves.** *Block intra-SSID traffic* works between clients of one access point.
  Across access points the switch must isolate the ports as well [42]; with FortiSwitch that is the
  blocking of [intra-VLAN traffic](fortinet-campus-solution.md#wired-policy-enforcement). The option
  cannot be combined with local standalone [10].
- **WPA3-Enterprise Transition with VLANs from RADIUS** passed no traffic in earlier firmware; fixed in
  FortiAP 8.0.1 [6].

## RF optimization

**Automatic channel and power are off by default** [42]. Turn both on in every FortiAP profile.

| Function | Name | What it does |
|---|---|---|
| Channel | DARRP | Each access point scans, drops channels above set thresholds and picks one; if none is left, the FortiGate decides by score. It moves again when retries or errors pass a threshold |
| Channel, planned centrally | DARRP with FortiAIOps | FortiAIOps collects the radio data and sends the channels to the FortiGate; an option for each radio |
| Power | Automatic transmit power | Every 30 seconds, aims at −70 dBm for the strongest neighbour, between 10 and 17 dBm |
| Surplus radios | DRMA | Turns a radio with four strong neighbours into a scanner; off by default |
| Radar | Zero-wait DFS | A second channel is checked in advance. On 4×4 and 8×8 models of the F, G and K series |
| Reuse in dense halls | CCA threshold, airtime fairness by SSID | Set by hand |

Source: [10]; the values are defaults.

- **When channels change:** once a day between 01:00 and 01:30 by default [10]. FortiOS 8.0.1 adds a
  run after installation, when 90 % of the access points have been online for 30 minutes [10]. A
  change can interrupt clients; do not run it often [10].
- **No recovery for a failed access point is described.** The power control reacts only through the
  neighbour signal. Plan the overlap.
- **Channel width** is 20 MHz by default on every radio [42]. Set it: 20 or 40 MHz on 5 GHz in dense
  areas, 80 or 160 MHz on 6 GHz.

**Steering:**

- **Between bands** (*frequency handoff*): from 2.4 to 5 GHz only, off by default [10].
- **Between access points** (*AP handoff*): the busy access point stays silent or releases its weakest
  client; off by default. The guide gives the threshold as 55 clients in one place and 30 in another
  [10], so set the value.
- Neither applies to roaming clients [10]. *Sticky client removal* and higher minimum data rates make
  clients leave earlier.

**6 GHz:**

| Regulation | What it means for the FortiAP |
|---|---|
| USA and Canada, standard power | Needs a channel release from an online service (AFC) and the position of the access point [46] |
| Low power, indoors only | No AFC. Needs fixed antennas under the American rules, so not the FAP-443K [46] |
| A country with 6 GHz indoors but no AFC | With the outdoor setting the 6 GHz radio stays off [47] |

- **AFC models:** FAP-234G, FAP-432G, FAP-441K and FAP-443K from FortiAP 7.6.3 [48]; FAP-241K,
  FAP-243K and FAP-244K from 7.6.5 [7]. The FAP-244K has it for the USA from 8.0.1 [6]. The
  FAP-231K and FAP-23JK are not named and stay at low power.
- **The FAP-443K has no 6 GHz without a position** in the USA [46]. The FAP-243K has detachable
  antennas too, so ask before planning it indoors there.
- **Position:** entered by hand, from GPS, or measured from other access points with 802.11mc (FortiOS
  8.0). Measuring takes four neighbours with a known position [10]. There are also FAP-441K units
  without a GPS module [6]. Indoors, plan to enter the position by hand.
- **Outdoor models are worth their 6 GHz radio only where the country allows it.** Check this for the
  FAP-244K, FAP-234G and FAP-432G before paying for it.
- **Channels:** use the preferred scanning channels, or some clients stay on 5 GHz [49].
- **One SSID for all bands** is possible from FortiOS 8.0.1, where a WPA3 transition SSID may run on 6
  GHz; older clients then join with WPA2 on 2.4 and 5 GHz [50].

**Wi-Fi 7 multi-link:** all K models, from FortiAP 7.6.3; off by default [10], [42].

- **Security:** WPA3-Personal with hash-to-element only, WPA3-Enterprise, or OWE [10]. The transition
  modes are not in the list, so an SSID for old and new clients gives up multi-link.
- **Modes:** the guide names local standalone bridge SSIDs from FortiAP 7.6.5 [10].
- **Together with 802.11r:** use FortiOS 8.0.1 or later. It fixes a fault that disconnected clients of a
  multi-link SSID after an 802.11r roam (bug 1270457) [51].
- **Radios:** see the notes under [Wi-Fi 7, indoor](#wi-fi-7-indoor).

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

| | Default [42] | Where |
|---|---|---|
| Target wake time | On | SSID |
| U-APSD | On | QoS profile |
| DTIM period | 1; raise it to save the clients' batteries | Radio |
| Energy Efficient Ethernet on the uplink | Off | FortiAP profile |

- **Access points do not sleep.** The guide describes schedules for SSIDs and for the LEDs, none for the
  radios [10]. DRMA turns a radio into a scanner, not off.
- **Voice problems:** Fortinet's guide names client power save as a possible cause and has settings to
  weaken it for each radio [10].

## Location

The methods are in [indoor-location.md](../../techniques/indoor-location.md).

| What is located | Method | By | Accuracy stated |
|---|---|---|---|
| Wi-Fi clients, also those not connected | Signal strength | FortiPresence, a cloud service [52] | None |
| BLE tags | Reports of the tag's signal to a cloud | Pole Star or Evresys [10] | None |
| Wi-Fi tags | Settings for AeroScout and Ekahau in the FortiAP profile [10] | Their server | None |
| A phone that measures its own distance | FTM (802.11mc), on 5 GHz; off by default [10] | The phone | None |

- **FortiPresence** gives visitor counts, dwell time and heat maps, with one year of data, but 30 days
  for heat maps and movements [52]. It takes a licence for each access point. Without one it covers
  one site with 15 access points and 7 days [52]. License all access points of a site or none [52].
- **There is no version for your own server any more:** the FortiPresence virtual machine went off sale
  on Dec. 30, 2025 [53]. Settle data protection before proposing the cloud service.
- **Phones change their address.** A phone that is not connected uses random MAC addresses.
  FortiPresence can only drop addresses that it sees too rarely [52]. Count connected users where
  numbers matter.
- **F and G models:** Fortinet says that the scanning radio misses some packets, and offers to scan with
  the client radios for FortiPresence [10].
- **WiFi maps** on the FortiGate show the state of access points on a floor plan, not clients [10].
- **Not found:** direction finding by BLE (AoA) and location by UWB, neither in the guide nor in the
  data sheet [10], [1].

## IoT

The radios per model are in [Access points](#access-points). A radio in the table does not mean that
the software uses it.

| Use | Support in FortiOS 8.0.1 |
|---|---|
| BLE beacon (iBeacon, Eddystone) | Yes |
| BLE scan, reports to a server | Yes, for Pole Star and Evresys |
| Electronic shelf labels, by USB dongle | Hanshow and SES-imagotag |
| LoRaWAN gateway | FAP-222KL, to your own network server by Basics Station or UDP Packet Forwarder |
| Zigbee, Thread | Not described |

Source: [10].

- **Zigbee.** The data sheet names the radio on most models [1], but the guide has no setting for it.
  Do not offer Zigbee locks or sensors without a statement from Fortinet.
- **Shelf labels need a USB port:** FAP-441K, 443K, 241K and 243K. The guide confirms Wi-Fi 6 models only
  [10]; ask for the Wi-Fi 7 ones. On the FAP-441K and FAP-443K the port is off with 802.3at. The
  SES-imagotag dongle does not coordinate with the 2.4 GHz radio [10]; keep their channels apart.
- **The FAP-222KL has no Bluetooth** [1].
- **Applications on the access point:** none are described.

## Service discovery (Bonjour gateway)

An access point can pass Bonjour announcements between VLANs, by service, source and destination VLAN.
The access points elect one of them for this, by the highest MAC address, with others as backup. The
*micro-location* option keeps announcements within a group of access points, such as a floor [10].
Turn it on in schools and offices, so that nobody sees the screens of other floors.

## Security

The WLAN's part of the campus Security sections. The NAC side is in
[fortinac.md](fortinac.md#security) and [fortiauthenticator.md](fortiauthenticator.md#security), what
spans products in [fortinet-campus-solution.md](fortinet-campus-solution.md#security).

### Endpoint authentication

| | FortiAP under a FortiGate |
|---|---|
| RADIUS client | The FortiGate; the access point itself with *local standalone* |
| Transport | UDP, or RadSec over TLS [10] |
| Methods | 802.1X; MAC address; MAC address with a key for each device; portal |
| Without a RADIUS server | User groups on the FortiGate, with PEAP only, not certificates [10] |
| Change of authorization | Yes, off by default [10] |

- **No server answers:** *RADIUS survivability*, from FortiOS 8.0, lets a client in again that logged
  in before [10], [50]. Off by default; the memory lasts 24 hours, 1 hour to 10 days possible [10].
  - **It needs preparation:** the root and server certificate of the RADIUS server on the FortiGate.
    For PEAP the server must also send a hash of the password (`Fortinet-AS-Credential-Hash`) [10],
    which few servers do. With EAP-TLS this is not needed.
  - **New clients** are refused all the same.
- **For Cisco ISE,** turn on `roaming-acct-interim-update`, so that ISE keeps one session while the
  client roams; off by default [10].

### Guest and BYOD onboarding

| Portal | Tunnel mode | Bridge mode |
|---|---|---|
| Login, on the FortiGate | Yes | Yes |
| Terms only, terms with login, mail address | Yes | No |
| Login by SAML | Yes | Not described |
| External page | By MAC address first (`auth-mac`) | Yes |
| Address sent by Cisco ISE | Yes, off by default | No |

Source: [10].

- **Take tunnel mode for guests.** More kinds of portal, and the traffic ends in an interface of its
  own at the firewall.
- **Guest accounts** are made by hand on the FortiGate and printed or sent by mail or SMS [10].
  Self-registration with approval needs
  [FortiAuthenticator](fortiauthenticator.md#guest-and-byod-onboarding) or
  [FortiNAC-F](fortinac.md#guest-and-byod-onboarding).
- **The portal does not go with WPA2- or WPA3-Enterprise** [10]. Encrypt a guest SSID with Enhanced
  Open.

### Infrastructure device authentication

- **The access point logs in to its switch port** by EAP-TLS, PEAP or EAP-FAST [10]. Off by default.
- **Certificates:** loaded one by one, or fetched from an EST or SCEP server, from FortiAP 7.6.4
  [10]. Take the second for more than a handful.
- **The first connection** is the hard part: a new access point has neither setting nor certificate,
  and gets them from the FortiGate. Prepare it in a staging network, or let the port admit access
  points by MAC address into a VLAN that reaches the FortiGate only.
- **MACsec to the switch** on G and K models, with a key by RADIUS only. Switch and access point must
  both have it, or the access point loses its connection [10]. Which switches can is in
  [campus-switch.md](campus-switch.md#link-encryption).
- **In public places,** turn off the console and USB ports [10].

### WLAN security

The WPA3 modes are explained in [wlan-security.md](../../techniques/wlan-security.md).

| Use | Mode |
|---|---|
| Staff | WPA3-Enterprise only, or with transition; protected management frames mandatory or optional |
| Highest security | WPA3-Enterprise 192-bit, by CLI only at first |
| Shared password | WPA3-SAE, with transition for WPA2 devices; the two use different passwords |
| Key for each device | *MPSK* with WPA2-Personal, WPA3-SAE or SAE transition |
| Guests | Enhanced Open (OWE), with a transition mode |

Source: [10].

- **At 6 GHz** the transition modes of SAE and WPA3-Enterprise can be used from FortiOS 8.0.1, so that
  one SSID covers all three bands [50].
- **Protected management frames with WPA2** are off by default [42]. Set them to *optional*.
- **Beacon protection:** Wi-Fi 6E and Wi-Fi 7 models, WPA3, off by default [10].

**Keys for each device** (*MPSK*) [10]:
- **In a profile on the FortiGate,** in groups, each with its VLAN and hours; one profile for each
  SSID. Keys can be created in bulk and exported.
- **Bound to a MAC address** if one is entered. Phones that change their address then fail.
- **From a RADIUS server,** by the MAC address of the device, with WPA2 and a memory of 24 hours by
  default [42]. In bridge mode with local standalone the access point keeps the key.
- **Users make their own key** in the portal of FortiGuest, another Fortinet product, which was not
  studied here.

**Lockout:** wrong logins lock a device out from FortiAP 8.0.1. **Off by default**, since the time is
0; 5 failures is the default number [10]. Set 15 minutes on SSIDs with keys.

**First-hop security on the access point:**
- **Clients cannot act as a DHCP server** when DHCP snooping is on [10]. Option 82 can name access
  point and SSID, from FortiAP 7.6.4 [10].
- **Clients with fixed addresses** are thrown out by *DHCP address enforcement*, off by default [10].
  Use it for guests.

**Foreign access points:**

| | |
|---|---|
| Found by | Scanning between transmissions, every 300 seconds by default, or by a radio that only scans [10] |
| *On-wire* | Compares MAC addresses on the air and on the cable, to tell a foreign access point in your network from a neighbour's [10] |
| Its limits | Needs a client that sends traffic. A router with NAT is found only if its two addresses are close [10] |
| Fake SSID | Your own name on a foreign access point is detected by default and logged; suppression is an option [10] |
| Suppression | By hand, or automatic by a radio that only scans [10] |
| Intrusion detection | Profiles for floods, forged disconnects, spoofing and more; each must be turned on [10] |

- **Take models with a scanning radio** for this; [Access points](#access-points) lists the radios.
  Scanning on a busy serving radio is slowed or costs packets [10].
- **Suppressing needs a legal check first.** Many countries forbid disturbing others' Wi-Fi.
- **Clients with protected management frames** ignore forged disconnects
  ([wlan-security.md](../../techniques/wlan-security.md)), so find the switch port and close it.

### Threat containment

- **Quarantine** puts the client into a network of its own with its own addresses. **Tunnel mode SSIDs
  only, off by default** [10]. Turn it on for each SSID, or the automatic quarantine of the FortiGate
  does nothing on Wi-Fi.
- **One entry works everywhere:** the address is blocked on switches and access points of the
  FortiGate [10].
- **In bridge mode,** security profiles on the access point can block attacks and botnets, with a
  subscription ([Wireless policy enforcement](#wireless-policy-enforcement)).

## Application experience

The access points' part. The class model is in
[fortinet-campus-solution.md](fortinet-campus-solution.md#classification-and-marking).

### Application recognition

| SSID | Recognized by | Used for |
|---|---|---|
| Tunnel mode | The FortiGate, by application control in the firewall policy [10] | Reports, blocking, shaping |
| Bridge mode, FortiGate is the gateway | The same, for traffic that leaves the VLAN | The same |
| Bridge mode, on the access point | The access point, from FortiAP 7.2; off by default (`application-detection-engine`) [10] | **A report of volumes by client**, every 120 seconds. It limits nothing |

- **To block an application on the access point,** use UTP; see [Wireless policy
  enforcement](#wireless-policy-enforcement).
- **`application-dscp-marking`** in the SSID settings marks by application, off by default [42]. The
  configuration guide does not describe it; do not plan with it.

### Classification and marking

A *QoS profile* belongs to an SSID. It is not available on the radios of a FortiWiFi [10].

| Direction | Setting | Default | Trap |
|---|---|---|---|
| To the client | `dscp-wmm-mapping`: DSCP to Wi-Fi queue | Off. When turned on: voice 48 and 56, video 32 and 40, best effort 0 and 24, background 8 and 16 [42] | **46, 34 and 26 are in no list.** Turning it on alone does nothing for calls |
| From the client | `wmm-dscp-marking`: Wi-Fi queue to DSCP | Off. When turned on: voice 48, video 32, best effort 0, background 8 [10] | Voice gets 48, the mark of network control |

- **To the client: turn it on, with your own lists:**

```text
config wireless-controller qos-profile
    edit "campus-wifi"
        set dscp-wmm-mapping enable
        set dscp-wmm-vo 46
        set dscp-wmm-vi 34 26 24
        set dscp-wmm-be 0
        set dscp-wmm-bk 8
    next
end
config wireless-controller vap
    edit "<SSID>"
        set qos-profile "campus-wifi"
    next
end
```

- **From the client: leave it off.** The standard for Wi-Fi QoS forbids deriving the DSCP from the
  Wi-Fi queue ([qos.md](../../techniques/qos.md#mapping-between-layers)). Mark on the PC by group
  policy instead. If a voice handset marks only the Wi-Fi queue, turn it on for its own SSID, with
  voice 46 and video 34.
- **What happens to a packet without an entry,** and with the mapping off, is not stated ([Open
  items](#open-items)).
- **The switch must trust the mark:** put the QoS policy on the ports of the access points
  ([campus-switch.md](campus-switch.md#classification-and-marking)).

### Queuing and scheduling

| Function | Default | Notes |
|---|---|---|
| WMM, four queues toward the air | On [42] | Needed for Wi-Fi 4 and later; leave it on |
| Airtime fairness | Off for each radio; 20 percent weight for each SSID [42] | Shares air **between SSIDs**, only toward the client [10] |
| Rate limits, each direction, for an SSID or a client | None [42] | Good for guests |
| Call admission control | Off; 10 calls when turned on, up to 60 [42] | For phones that ask for admission (WMM) |
| Admission by bandwidth | Off; 2,000 kbps when turned on [42] | Only together with call admission |

- **SCS and MSCS** are not described in the FortiAP 8.0.1 guide [10].
- **Fewer SSIDs and good 5 and 6 GHz coverage** help calls more than any of these settings.

### Application policy

There is no profile for one user: marks, rates and airtime all belong to the SSID. The user's group
works only behind the access point, in the firewall policy and its shaping
([fortigate.md](fortigate.md#application-policy)).

## Monitoring and troubleshooting

### Features

What the FortiGate shows, without another product [10]:

| Function | What it gives | Limits |
|---|---|---|
| Wi-Fi dashboard | Channel use, clients for each access point, signal, failed logins, foreign access points | The present and a short past |
| Client page | Signal, noise, band; good, fair or poor; applications, policies, logs | "Good" needs better than −56 dBm, 39 dB over the noise, and 5 GHz |
| Spectrum analysis | Interference by type | Radio in monitor mode, so it serves no clients |
| Capture in the air | Shown live and saved as a file | One access point at a time; the radio serves no clients. Nothing is stored on the FortiGate |
| Capture of the tunnel | CAPWAP copied to a PC | Command line |
| Temperature | Of the processor | Models with a sensor |

- **Active tests as a client** exist only in FortiAIOps, with narrow limits; see
  [fortiaiops.md](fortiaiops.md#monitoring-and-troubleshooting).

### Data collection

- **To the FortiGate:** state and events over CAPWAP. The FortiGate logs them and sends them to
  FortiAnalyzer.
- **SNMP from the access point itself:** versions 1 to 3, off until allowed in the FortiAP profile.
  Traps for up, down, processor and memory [10].

## Open items

- **Delay to the controller.** The configuration guide states no limit. For access points behind a
  WAN, ask Fortinet, or test roaming and 802.1X login over a link with the planned delay.
- **CAPWAP throughput of the FG-30G, FG-3500G and FG-3800G**: "TBA" in the data sheets.
- **FAP-244K**: PoE modes are blank in the data sheet, so the cuts at 802.3at are unknown; its
  ports and its Zigbee radio differ between documents. Check the unit or its quick start guide.
- **FAP-831F**: no confirmed end of order. Ask before quoting it.
- **FortiAP firmware under FortiOS 8.0.3**: the compatibility table stops at FortiOS 8.0.2 and
  still lists 7.6.5 for the FAP-222KL and FAP-244K, which the 8.0.1 release notes support
  [8], [6].
- **802.11r with WPA3-Enterprise**: Fortinet's article recommends the pair, a forum user could not get it
  on FortiOS 7.4 and 7.6, and a second user reports the same [43], [44]. Fortinet's staff had
  posted no solution by Dec. 26, 2026. Capture a beacon on 8.0.1, or ask Fortinet.
- **802.11r together with multi-link**: the guide does not mention the pair; a fixed fault in FortiOS 8.0.1
  shows that it is in use [51]. Test with the voice handsets.
- **Direct or indirect by default for intra-controller Layer 3 roaming**, and how long it keeps the old
  address: not stated.
- **Number of peers for inter-controller roaming**: not stated.
- **Client threshold of AP handoff**: 55 (range 5 to 60) or 30 (range 5 to 35) in the same guide [10].
- **6 GHz of the FAP-243K indoors in the USA**, given its detachable antennas: not stated.
- **Isolation between tunnel mode clients of two access points**: not described; the option is documented
  for one access point.
- **Shelf labels on Wi-Fi 7 models**: not confirmed in the guide.
- **DSCP toward the client**: the guide does not say which Wi-Fi queue a packet gets with
  `dscp-wmm-mapping` off, or with a value that is in no list. Capture a call in the air.
- **Mark on the CAPWAP tunnel**: the guide does not say whether the outer header takes the DSCP of the
  packet inside. Capture it at the switch port of an access point.

## References

[1] "FortiAP Series," data sheet, Fortinet, FAP-DAT-R82-20261204, Dec. 4, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiap-series.pdf
    (accessed 2026-12-24). Verification: overview table (BLE version, PoE, UTP); "Specifications"
    per model, rows for radios, interfaces, PoE mode and power consumption; "Ordering
    Information".

[2] "Wireless Product Matrix," Fortinet, December 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/Fortinet_Wireless_Product_Matrix.pdf
    (accessed 2026-12-24). Verification: "FortiGate Managed" (controller in every FortiGate, no
    licence); one table per Wi-Fi generation.

[3] "Fortinet hardware end of support information" (in Japanese), Networld Corporation, Sep. 1,
    2026. [Online]. Available:
    https://www.networld.co.jp/product_file/file/fortinet_download_sup_20260901.pdf (accessed
    2026-12-24). Verification: section "FortiAP"; columns end of sale, end of maintenance sale,
    end of support, successor.

[4] "Fortinet products: list of end-of-sale and end-of-support dates" (in Japanese), CTC System
    Products Corporation, updated Nov. 17, 2026. [Online]. Available:
    https://www.ctcsp.co.jp/dcms_media/other/Fortinet_HW_EOSL.pdf (accessed 2026-12-24).
    Verification: section "FortiAP"; columns end of sale, last renewal, end of support, successor.

[5] "Product Matrix," Fortinet, December 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/Fortinet_Product_Matrix.pdf
    (accessed 2026-12-24). Verification: table "FortiAP Wireless Access Point", row Management,
    column FortiAP-HD Series.

[6] "FortiAP 8.0.1 Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiap-release-notes (accessed 2026-12-24).
    Verification: "Supported models"; "New features or enhancements"; "Special notices" (4k-page
    flash); "Product integration support".

[7] "FortiAP 7.6.5 Release Notes," Fortinet, Dec. 3, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/7.6.5/fortiap-release-notes (accessed 2026-12-24).
    Verification: "Supported models"; "New features or enhancements" (1222620, PoE output of the
    FAP-23JK); "Product integration support".

[8] "FortiAP and FortiOS Compatibility Matrix," 8.0.0, Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/8.0.0/fortiap-and-fortios-compatibility-matrix/261175/fortiap
    (accessed 2026-12-24). Verification: "FortiOS 8.0.x compatibility", row per model.

[9] "FortiOS 8.0.3 Release Notes," Fortinet, Dec. 21, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/fortios-release-notes (accessed
    2026-12-24). Verification: "Supported models"; "Special notices" (agentless VPN, 2 GB RAM
    models, WiFi controller support).

[10] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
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

[11] "FortiGate 4200F Series," data sheet, Fortinet, FG-4200F-DAT-R36-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4200f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[12] "FortiGate 4400F Series," data sheet, Fortinet, FG-4400F-DAT-R29-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4400f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[13] "FortiGate 4800F Series," data sheet, Fortinet, FG-4800F-DAT-R18-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4800f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[14] "Maximum Values Table," FortiOS 8.0.3, Fortinet. [Online]. Available:
    https://docs.fortinet.com/max-value-table (accessed 2026-12-26). Verification: select
    FortiGate, version 8.0.3 and the model; rows "router.bgp:neighbor", "router.bgp:vrf",
    "switch-controller.managed-switch", "wireless-controller.wtp", "vpn.ipsec.phase1",
    "system.sdwan"; the note above the table on practical limits.

[15] "FortiGate 3800G Series," data sheet, Fortinet, FG-3800G-DAT-R07-20260722, July 22, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3800g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[16] "FortiGate 1800F Series," data sheet, Fortinet, FG-1800F-DAT-R47-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-1800f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[17] "FortiGate 2600F Series," data sheet, Fortinet, FG-2600F-DAT-R31-20261110, Nov. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-2600f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[18] "FortiGate 3000F Series," data sheet, Fortinet, FG-3000F-DAT-R27-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3000f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[19] "FortiGate 3000G Series," data sheet, Fortinet, FG-3000G-DAT-R05-20261210, Dec. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3000g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[20] "FortiGate 3200F Series," data sheet, Fortinet, FG-3200F-DAT-R21-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3200f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[21] "FortiGate 3500F Series," data sheet, Fortinet, FG-3500F-DAT-R23-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3500f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[22] "FortiGate 3500G Series," data sheet, Fortinet, FG-3500G-DAT-R04-20261210, Dec. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3500g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[23] "FortiGate 3700F Series," data sheet, Fortinet, FG-3700F-DAT-R21-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3700f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[24] "FortiGate 900G Series," data sheet, Fortinet, FG-900G-DAT-R23-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-900g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[25] "FortiGate 700G Series," data sheet, Fortinet, FG-700G-DAT-R16-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-700g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[26] "FortiGate 400F Series," data sheet, Fortinet, FG-400F-DAT-R23-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-400f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[27] "FortiGate 400G Series," data sheet, Fortinet, FG-400G-DAT-R07-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-400g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[28] "FortiGate 200G Series," data sheet, Fortinet, FG-200G-DAT-R14-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-200g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[29] "FortiGate 90G Series," data sheet, Fortinet, FG-90G-DAT-R19-20261119, Nov. 19, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-90g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[30] "FortiGate 120G Series," data sheet, Fortinet, FG-120G-DAT-R19-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-120g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[31] "FortiGate FortiWiFi 70G Series," data sheet, Fortinet, FGFWF-70G-DAT-R11-20261119, Nov. 19,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-70g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[32] "FortiGate 80F Series," data sheet, Fortinet, FG-80F-DAT-R48-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-80f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[33] "FortiGate 60F Series," data sheet, Fortinet, FG-60F-DAT-R51-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-60f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[34] "FortiGate FortiWiFi 30G Series," data sheet, Fortinet, FGFWF-30G-DAT-R07-20260414, Apr. 14,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-30g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[35] "FortiGate 40F Series," data sheet, Fortinet, FG-40F-DAT-R49-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-40f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[36] "FortiGate FortiWiFi 50G Series," data sheet, Fortinet, FGFWF-50G-DAT-R18-20260929, Sep. 29,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-50g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[37] "FortiOS 8.0.3 Hardware Acceleration," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/hardware-acceleration (accessed
    2026-12-24). Verification: "fast path architecture" section of the model (processors,
    interfaces); "NP7 CAPWAP offloading compatibility".

[38] IEEE Standard for Ethernet, IEEE Std 802.3-2022, Clause 33 (Type 2: 30 W at the port, 25.5 W
    at the device) and Clause 145 (Class 5: 45 W and 40 W; Class 6: 60 W and 51 W). [Online].
    Available: https://standards.ieee.org/ieee/802.3/10422/

[39] "FortiAP Series," data sheet, Fortinet, FAP-DAT-R58-20240112, Jan. 12, 2024, copy on a
    reseller site. [Online]. Available:
    https://cdn.blueally.com/avfirewalls/datasheets/fortiap/fortiap-series-424fnew-2024.pdf
    (accessed 2026-12-24). Verification: "Specifications", FortiAP 831F, rows for radios,
    interfaces and "PoE Mode".

[40] "FortiSwitchOS 8.0.2 Administration Guide: Standalone Mode," Fortinet, Dec. 4, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-administration-guide
    (accessed 2026-12-24). Verification: "VXLAN interfaces" (requirements list); "Using BGP EVPN
    with VXLAN"; "Configuring PoE in the CLI" (FS-M426E-FPOE note); MCLAG notes (two switches per
    peer group); "Using RadSec", "Using RadSec with FortiAuthenticator"; "Media Access Control
    security (MACsec)" (PSK and dynamic CAK modes); "QoS" with the list of models with
    differences, "Determining the egress queue", "Configuring FortiSwitch QoS" and "Configure CoS
    and DSCP markings".

[41] "FortiAP 8.0.0 Release Notes," Fortinet, Sep. 16, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/8.0.0/fortiap-release-notes (accessed 2026-12-24).
    Verification: "New features or enhancements", 1194675 (SSIDs per radio).

[42] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "config wireless-controller vap", "wtp-profile",
    "qos-profile" and "timers": defaults of the options named in the text.

[43] "Technical Tip: Compare 802.11r and OKC for Fast-Roaming in wireless networks," Fortinet
    Community. [Online]. Available:
    https://community.fortinet.com/fortigate-3/technical-tip-compare-802-11r-and-okc-for-fast-roaming-in-wireless-networks-225273
    (accessed 2026-12-24). Verification: comparison table; "Key FortiGate Behavior".

[44] "WPA3-Enterprise Fast Roaming (802.11r) Investigation," Fortinet Community, support forum (a
    user's report, not a statement by Fortinet). [Online]. Available:
    https://community.fortinet.com/support-forum-92/wpa3-enterprise-fast-roaming-802-11r-investigation-229011
    (accessed 2026-12-24). Verification: first post.

[45] "FortiGate Secure LAN Controller," ordering guide, Fortinet, SLC-OG-R18-20260903, Sep. 3,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-lan-edge.pdf (accessed
    2026-12-24). Verification: "FortiAP" and "FortiSwitch" (no licences, limits per model);
    "Dedicated vs Perimeter Secure LAN Controller"; "Size the Secure LAN Controller FortiGate"
    (twice the number); example tables; "Top Sellers".

[46] "Troubleshooting Tip: 6 GHz channel detection on FortiAP G and K series," Fortinet Community.
    [Online]. Available:
    https://community.fortinet.com/fortiap-5/troubleshooting-tip-6-ghz-channel-detection-on-fortiap-443k-441k-228402
    (accessed 2026-12-24). Verification: "Power mode specification"; "Notes" (USA and Canada, as
    of November 2026).

[47] "Troubleshooting Tip: FortiAP 6GHz radio shows channel 0 and 'channel usable: disabled'
    despite correct configuration," Fortinet Community. [Online]. Available:
    https://community.fortinet.com/fortiap-5/troubleshooting-tip-fortiap-6ghz-radio-shows-channel-0-and-channel-usable-disabled-despite-correct-configuration-229865
    (accessed 2026-12-24). Verification: "Solution" (indoor and outdoor setting).

[48] "FortiAP 7.6.3 Release Notes," Fortinet, May 19, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/7.6.3/fortiap-release-notes (accessed 2026-12-24).
    Verification: "New features or enhancements", 0951642 (AFC).

[49] "Technical Tip: Low RSSI observed on the 6 GHz band with FortiAP devices G and K Series,"
    Fortinet Community. [Online]. Available:
    https://community.fortinet.com/fortiap-5/technical-tip-low-rssi-observed-on-the-6-ghz-band-with-fortiap-devices-g-and-k-series-226685
    (accessed 2026-12-24). Verification: "Recommendations", item 2.

[50] "FortiOS 8.0.0 New Features Guide," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/new-features (accessed 2026-12-24).
    Verification: "Support WPA3 transition mode SSIDs on 6 GHz radios"; "Add RADIUS authentication
    survivability for 802.1X SSIDs".

[51] "FortiOS 8.0.1 Release Notes," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.1/fortios-release-notes/289806/resolved-issues
    (accessed 2026-12-26). Verification: "Resolved issues", bug 1270457.

[52] "FortiPresence 26.1 Administration Guide," Fortinet, Oct. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortipresence/26.1.0/fortipresence-cloud-administration-guide
    (accessed 2026-12-24). Verification: "Licensing" and its feature table; "Floor Analytics";
    "Min Count of Observations".

[53] "FortiPresence end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortipresence (accessed 2026-12-24). Verification: row
    FortiPresence-VM.

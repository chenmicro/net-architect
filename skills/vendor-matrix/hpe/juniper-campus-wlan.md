# HPE Juniper Networking Campus WLAN

**Scope: HPE Mist Networking (Juniper Mist) access points and Mist Edge appliances on sale, checked
Dec. 5, 2026.** The file covers the access points on HPE's Mist access points page [1]: the
Wi-Fi 7 AP47, AP37, AP36, AP27, AP17, AP-723H and AP66, the Wi-Fi 6E AP45, AP34, AP24 and AP64,
and the Wi-Fi 6 AP43, AP33 and AP32. It adds the AP12 and AP63, which the page does not show but
which Mist's supported-hardware list carries [2] and the HPE Store sells [3],
[4]. It also covers the Mist cloud and the Mist Edge appliances. It groups the access
points as set out in [campus-network.md](../../scenarios/campus-network.md#wi-fi), so a design can
pick the AP for each place and the switch port that feeds it. See the [HPE hub](hpe.md) for other
product lines; the EX switches are in [juniper-campus-switch.md](juniper-campus-switch.md).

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
it was onboarded to [7]. It is also in [aruba-campus-wlan.md](aruba-campus-wlan.md); its
values here come from the same HPE documents [8], [9], plus Mist's own power
table [10].

HPE Juniper Networking has no zero-roaming system (one radio set feeding many rooms through
antenna units), so this file has no section for it; see
[campus-network.md](../../scenarios/campus-network.md#solution-selection).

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

The Mist Edge guide sizes a cluster at 80% of each appliance's AP capacity [12]. The Wi-Fi 7
and 6E data sheets list the Mist Edge among the AP's traffic forwarding options [13],
[14], [15], [16], [17], [18], [19], [20], [21]; for the AP-723H, see
[Open items](#open-items).

## Access points

Groups follow [campus-network.md](../../scenarios/campus-network.md#wi-fi): Wi-Fi standard,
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

[12] "Juniper Mist Edge Guide," HPE Juniper Networking, published 2026-11-04. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-edge-guide/mist-edge-guide.pdf (accessed 2026-12-05). Verification: "Juniper Mist Edge Overview" (centralized datapath for user traffic, control and management functions kept in the Mist cloud; L2TPv3 tunnels; locally bridged and tunneled WLANs); design chapter (80% loading of an ME-X6 cluster); "Hardware Specifications for a Mist Edge Virtual Machine", Table 5 (4 vCPUs, 32 GB RAM, VMware ESXi or Proxmox, Intel Haswell or later, DPDK NIC).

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

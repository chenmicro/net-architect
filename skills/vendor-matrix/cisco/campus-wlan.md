# Cisco Campus WLAN

**Scope: Cisco wireless controllers and access points on sale, checked Dec. 5, 2026.** The
file covers the Catalyst 9800 and CW9800 controllers, the Cisco Wireless 9171-9179 (Wi-Fi 7)
and Catalyst 9100 (Wi-Fi 6 and 6E) access points, and the Catalyst IW industrial APs. It lists
the controllers and groups the access points as set out in
[campus-network.md](../../scenarios/campus-network.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. After the hardware come the controller's parts of
the campus solution: wireless policy enforcement, the Security sections (endpoint
authentication and identification, infrastructure device authentication, WLAN security) and
the Application experience sections
(application recognition, classification and marking, queuing and scheduling, application
policy) for the Catalyst 9800 on IOS XE 26.x. See the [Cisco hub](cisco.md) for other product
lines; the switches are in [campus-switch.md](campus-switch.md).

A series is listed when the Cisco wireless support index shows it without an End-of-Sale or
End-of-Support mark [1]. The 9105AX, 9115AX, 9120AX and 9130AX carry "End of Sale
Announced" [1]: their last order date is Dec. 31, 2026, and their last ship date Mar. 31,
2027 [2]. They are listed, since they can still be ordered, and marked † in the Model
column. Cisco's migration products [2]:

| End of sale | Migration product |
|---|---|
| C9105AXI | CW9171I or CW9172I |
| C9105AXW | CW9172H |
| C9115AXI | CW9174I |
| C9115AXE, C9120AXE, C9120AXP, C9130AXE | CW9174E |
| C9120AXI | CW9176I |
| C9130AXI | CW9178I |

Left out:

- Meraki MR access points: they are not on the Cisco wireless support index [1]. The
  Meraki dashboard also manages the Cisco Wireless APs [3] and the -MR parts of the
  Catalyst 9162, 9164, 9166 and 9163E [4], [5], [6], [7] listed here; see
  [Cloud management](#access-controllers).
- Cisco Business 100 and 200: the small-business line [1].
- Catalyst 9117AX (End of Support); Aironet, IW3700, IW6300 and Ultra-Reliable Wireless
  Backhaul (URWB) appliances (End of Sale) [1].

None of the series on the support index is a zero-roaming system (one radio set feeding many
rooms through antenna units) [1], so this file has no section for it; see
[campus-network.md](../../scenarios/campus-network.md#solution-selection). URWB, which the
9177 and Catalyst IW APs can run, gives moving vehicles seamless handoffs over a wireless
backhaul [3], [8], a different problem.

## Access controllers

All controllers run Cisco IOS XE; Train gives the first release the data sheet names. Ordered
by the number of managed APs.

| Controller | Train | Max APs | Max users | Forwarding | Ports |
|---|---|---|---|---|---|
| CW9800H1 | 17.14.1 | 6,000 | 64,000 | 100 Gbps | 8 × 1/10G SFP+, 4 × 25G [9] |
| CW9800H2 | 17.14.1 | 6,000 | 64,000 | 100 Gbps | 8 × 1/10G SFP+, 2 × 40G [9] |
| 9800-CL (virtual) | 16.10.1 | 100 to 6,000 by VM profile | 1,000 to 64,000 | 2.1 Gbps, 5 Gbps with SR-IOV (private cloud) | Virtual NICs [10] |
| CW9800M | 17.14.1 | 3,000 | 32,000 | 50 Gbps | 4 × 1/10G SFP+, 2 × 25G [11] |
| CW9800L | 17.18.2 | 500 | 10,000 | 10 Gbps | 2 × 1/10G SFP+ [12] |
| 9800-L | 16.12.1 | 250 (500 with Performance licence) | 5,000 (10,000) | 5 Gbps (10 Gbps with Performance licence, without IMIX) | 2 × 10G copper (9800-L-C) or SFP+ (9800-L-F), 4 × 2.5G/1G RJ45 [13] |

The C9800-40 and C9800-80 are out of the table: their last order date was Dec. 31, 2025; the
notice excludes the 9800-L and 9800-CL [14], and no hardware notice covers the 9800-L
[15]. The 9800-CL profiles: ultra low 100 APs, small 1,000, medium 3,000, large 6,000
[10].

**Native AC.** A Catalyst 9300, 9400, 9500 or 9500H switch or stack can host a Catalyst 9800
controller for up to 200 APs and 4,000 clients [16]. It runs only as SD-Access fabric
wireless: the mode outside SD-Access, configured through the switch WebUI, reached end of
support with 17.3.x as its last release [16]. Each fabric site needs its own embedded
controller, and the APs run in fabric mode [16]. The switch series listed for the role in
the current Catalyst Center matrix are in the feature gates of
[campus-switch.md](campus-switch.md) (SD-Access embedded wireless, under
[Distribution and core](campus-switch.md#distribution-and-core) and
[Access](campus-switch.md#access)); for those added after the guide
(Catalyst 9300X, C9350, C9550) no capacity is published, see [Open items](#open-items).

**AP-hosted controller.** None on sale. The Embedded Wireless Controller on Catalyst APs,
which managed up to 100 APs and 2,000 clients [16], is End of Sale [1]; the notice
covers every EWC part, on the 9105AX, 9115AX, 9120AX, 9124AX and 9130AX [17]. A small
site uses a CW9800L, a 9800-CL in its ultra-low profile, or cloud management.

**Cloud management.** The Meraki dashboard manages the Cisco Wireless APs, which are unified
hardware for on-premises or cloud management under one licence type [3], [18], and
the -MR parts of the Catalyst 9162, 9164, 9166 and 9163E [4], [5], [6], [7].

## Access points

Groups follow [campus-network.md](../../scenarios/campus-network.md#wi-fi): Wi-Fi standard,
then form factor, then maximum rate, highest first. The rate class is BE (Wi-Fi 7) or AX
(Wi-Fi 6 and 6E) followed by the maximum PHY rate the data sheet gives, in Mbps.

- **Rate class**: the highest rate the data sheet gives in any radio mode, so a mode in the
  Modes column can set it (quad-radio on the 9178I and 9179F, dual-5G on the 9176). Cisco
  rounds its rates (24 Gbps is BE24000); the 9174 sheet prints "~17.5 Gbps".
- **Radios**: band and MIMO per radio in the default mode. "6" marks a 6 GHz radio; brackets
  give its widest channel, and in the Wi-Fi 6 tables that of each 5 GHz radio, from the
  data sheet's PHY rate lines, which name the width per band. "5/6" is a radio that works
  in either band.
- **Modes**: the other radio modes, such as quad-radio (a second 5 GHz radio) or dual-5G (5
  GHz in place of 6 GHz); empty = one band plan.
- **Uplink**: the AP's wired ports. Match the fastest one to the switch access speed.
- **PoE**: the lowest class in the data sheet's power table at which every radio runs at full
  streams and every wired port at full speed; USB and PoE-out are not counted. Where Cisco
  names no class, the standard is given. Notes under each table state what a lower class cuts.
- **Max W**: the maximum PoE power consumption the power table gives for that class; it
  includes the USB load where the table powers USB in that class.
- **Antennas**: Omni and Directional = built-in; External = antenna connectors.
- **IP**: ingress protection rating, outdoor tables only.
- **Temp °C**: operating temperature; outdoor models without solar load.
- **Bluetooth**: the BLE version; "5.3 (6)" = BLE 5.3, BLE 6 after a software update.
- **IoT radios**: radios built in besides BLE, which work without an added module.
  802.15.4 where the data sheet's features table names it: the radio standard under Zigbee
  and Thread, neither of which the sheet names. Ultra-Wideband (UWB). The dedicated IoT
  radio of the other Wi-Fi 7 models carries BLE; the GNSS receiver is not counted.
- **IoT expansion**: the USB port for an added IoT module, with the most power it supplies,
  from the data sheet's Interfaces row; None = no USB port. No Cisco model in this file has
  an IoT card slot. "USB 2.0" with no wattage: the sheet states none.

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE24000 [18] | CW9178I | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Quad-radio: 2.4 · 5 · 5 · 6, all 4×4 (6: 320 MHz); 5 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 2 × 10GE RJ45 | 802.3bt Class 6 | 47 | Omni | 0 to 50 | 5.3 (6) | UWB | USB 2.0, 9 W |
| BE23000 [19] | CW9176I, CW9176ISEC | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 5 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 10GE RJ45 | 802.3bt Class 5 | 39 | Omni | 0 to 50 | 5.3 (6) | UWB | USB 2.0, 9 W |
| BE23000 [19] | CW9176D1 | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 5 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 10GE RJ45 | 802.3bt Class 5 | 39 | Directional | 0 to 50 | 5.3 (6) | UWB | USB 2.0, 9 W |
| BE17500 [20] | CW9174I | 2.4 2×2 · 5 4×4 · 6 4×4 (320 MHz) | Dual-radio: 2.4 4×4 · 5 4×4 | 5GE RJ45 | 802.3bt Class 5 | 37 | Omni | 0 to 50 | 5.3 (6) |  | USB 2.0, 9 W |
| BE17500 [20] | CW9174E | 2.4 2×2 · 5 4×4 · 6 4×4 (320 MHz) | Dual-radio: 2.4 4×4 · 5 4×4 | 5GE RJ45 | 802.3bt Class 5 | 37 | External | −20 to 50 | 5.3 (6) |  | USB 2.0, 9 W |
| BE9000 [21] | CW9172I | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) | 2.4 2×2 · 5 4×4 | 2.5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 6 | 802.15.4 | USB 2.0, 4.5 W |
| BE6000 [22] | CW9171I | 2.4 2×2 · 5 or 6 2×2 (6: 320 MHz) † |  | 2.5GE RJ45 | 802.3at | 30 ‡ | Omni | 0 to 50 | 5.3 (6) | 802.15.4 | USB 2.0, 4.5 W |

On 802.3at the 9178I drops to 2×2 radios (tri-radio mode: 5 GHz stays 4×4) and its ports to
1G or 2.5G; the 9176 to 2.4 GHz 2×2 and 2.5G; the 9174 keeps its radios but runs its port at
2.5G. Each turns USB off on 802.3at. On 802.3af the 9178I, 9176 and 9174 run no radios
(staging only); the 9172I and 9171I keep only 2.4 GHz 1×1 at 1G [18], [19], [20], [21],
[22]. Above 40 °C the 9178I shifts all radios to 2×2 [18].

† One radio serves 5 or 6 GHz; the data sheet does not say which is the default [22].
‡ The sheet gives "a maximum power requirement of 30W" in its features table; its power table
has no wattage [22].

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE9000 [21] | CW9172H | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) |  | 2.5GE RJ45, 3 × GE RJ45 (one with PoE-out), pass-through | 802.3at | 25.5 | Omni | 0 to 40 | 6 | 802.15.4 | None |

The GE ports are downlinks to in-room devices. PoE-out needs 802.3bt Class 5, 41 W [21].

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BE24000 [23] | CW9179F | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Quad-radio: 2.4 · 5 · 5 · 6, all 4×4 (6: 320 MHz); 5 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 2 × 10GE RJ45 | 802.3bt Class 6 | 47 | Directional | IP65; IP67 with environment pack | −20 to 60 |  |  | None |
| BE18000 [3] | CW9177I | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G: 2.4 4×4 · 5 4×4 · 5 4×4 | 10GE RJ45, 10G SFP+ | 802.3bt Class 6 | 45.1 | Omni | IP67 | −40 to 65 | 6.0 |  | None |
| BE18000 [3] | CW9177D | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G: 2.4 4×4 · 5 4×4 · 5 4×4 | 10GE RJ45, 10G SFP+ | 802.3bt Class 6 | 45.1 | Directional | IP67 | −40 to 65 | 6.0 |  | None |
| BE18000 [3] | CW9177E | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | Dual-5G: 2.4 4×4 · 5 4×4 · 5 4×4 | 10GE RJ45, 10G SFP+ | 802.3bt Class 6 | 45.1 | External | IP67 | −40 to 65 | 6.0 |  | None |

The CW9179F has built-in directional antennas; its environment pack (CW-ACC-9179-B-00) is for
outdoor deployment, and with solar load it runs at −20 to 50 °C [23]. On 802.3at the 9179F
drops as the 9178I does, and above 40 °C it shifts all radios to 2×2 [23]. On 802.3at the 9177
drops to 2×2 radios (dual-radio: 2.4 GHz 2×2 + 5 GHz 4×4) and 2.5G copper,
and on 802.3af to 1×1 at 1G [3]. The 9177 needs IOS XE 26.2.1 or 26.1.3, or Meraki MR32.2.x
[3].

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX10200 [24] | C9136I | 2.4 4×4 · 5 8×8 (80 MHz) · 6 4×4 (160 MHz, Wi-Fi 6E) | Quad-radio: 2.4 · 5 · 5 · 6, all 4×4 (future software, per the data sheet) | 2 × 5GE RJ45 | 802.3bt | 47.3 | Omni | 0 to 50 | 5 |  | USB 2.0, 9 W |
| AX7780 [6] | CW9166I | 2.4 4×4 · 5 4×4 (80+80 MHz) · 6 4×4 (160 MHz, Wi-Fi 6E) |  | 5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 5.1 |  | USB 2.0, 4.5 W |
| AX7780 [6] | CW9166D1 | 2.4 4×4 · 5 4×4 (80+80 MHz) · 6 4×4 (160 MHz, Wi-Fi 6E) |  | 5GE RJ45 | 802.3at | 25.5 | Directional | −20 to 50 | 5.1 |  | USB 2.0, 4.5 W |
| AX7490 [5] | CW9164I | 2.4 2×2 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz, Wi-Fi 6E) |  | 2.5GE RJ45 | 802.3at | 25.0 | Omni | 0 to 50 | 5.1 |  | USB 2.0, 4.5 W |
| AX5380 [25] | C9130AXI † | 2.4 4×4 · 5 8×8 (80 MHz) | Tri-radio: 2.4 4×4 · 5 4×4 · 5 4×4 (80 MHz each) | 5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 5 |  | USB 2.0, 4.5 W |
| AX5380 [25] | C9130AXE † | 2.4 4×4 · 5 8×8 (80 MHz) | Tri-radio: 2.4 4×4 · 5 4×4 · 5 4×4 (80 MHz each) | 5GE RJ45 | 802.3at | 25.5 | External | −20 to 50 | 5 |  | USB 2.0, 4.5 W |
| AX5380 [26] | C9120AXI † | 2.4 4×4 · 5 4×4 (160 MHz) | Dual-5G: both radios on 5 GHz | 2.5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 5 |  | USB 2.0, 4.5 W |
| AX5380 [26] | C9120AXE †, C9120AXP † | 2.4 4×4 · 5 4×4 (160 MHz) | Dual-5G: both radios on 5 GHz | 2.5GE RJ45 | 802.3at | 25.5 | External | −20 to 50 | 5 |  | USB 2.0, 4.5 W |
| AX5380 [27] | C9115AXI † | 2.4 4×4 · 5 4×4 (160 MHz) |  | 2.5GE RJ45 | 802.3at | 20.4 | Omni | 0 to 50 | 5.0 |  | USB 2.0 |
| AX5380 [27] | C9115AXE † | 2.4 4×4 · 5 4×4 (160 MHz) |  | 2.5GE RJ45 | 802.3at | 21.4 | External | −20 to 50 | 5.0 |  | USB 2.0 |
| AX3900 [4] | CW9162I | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz, Wi-Fi 6E) |  | 2.5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 5.1 |  | USB 2.0, 4.5 W |
| AX1488 [28] | C9105AXI † | 2.4 2×2 · 5 2×2 (80 MHz) |  | GE RJ45 | 802.3af |  | Omni | 0 to 50 | 5 |  | None |

† End of sale Dec. 31, 2026 [2].

On 802.3at the 9136I drops to 2.4 GHz 2×2, 5 GHz 4×4 and 6 GHz 2×2 on one 2.5G port. On
802.3af the 9166, 9164 and 9136I run no radios (staging only); the 9162 keeps 5 and 6 GHz 1×1;
the 9130AX and 9120AX drop to 1×1 (or one radio at 2×2 on the 9120AX) and the 9115AX to 2×2,
all at 1G [24], [6], [5], [4], [25], [26], [27]. The 9166's 5 GHz
radio reaches 80+80 MHz, but its rate counts it at 80 MHz [6]. Above 40 °C the 9136I and
9130AXI drop the 5 GHz radio to 4×4 and the uplink to 1G; the 9120AXI and 9115AXI drop to
2×2 [24], [25], [26], [27].

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX1488 [28] | C9105AXW † | 2.4 2×2 · 5 2×2 (80 MHz) |  | 2.5GE RJ45, 3 × GE RJ45 (LAN1 with PoE-out), pass-through | 802.3af |  | Omni | 0 to 50 | 5 |  | USB 2.0, 4.5 W |

† End of sale Dec. 31, 2026 [2]. On 802.3af USB and PoE-out are off; on 802.3at one of them
can be on [28].

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AX5380 [29] | C9124AXI | 2.4 4×4 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE SFP, GE RJ45 downlink (PoE-out) | 802.3bt |  | Omni | IP67 | −40 to 65 | 5 |  | None |
| AX5380 [29] | C9124AXD | 2.4 4×4 · 5 4×4 (160 MHz) |  | 2.5GE RJ45, GE SFP, GE RJ45 downlink (PoE-out) | 802.3bt |  | Directional | IP67 | −40 to 65 | 5 |  | None |
| AX5380 [29] | C9124AXE | 2.4 4×4 · 5 4×4 (160 MHz) | 2.4 4×4 · 5 2×2 · 5 2×2 | 2.5GE RJ45, GE SFP, GE RJ45 downlink (PoE-out) | 802.3bt |  | External | IP67 | −40 to 65 | 5 |  | None |
| AX3900 [7] | CW9163E | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz, Wi-Fi 6E) |  | 2.5GE RJ45 | 802.3at | 25.5 | External | IP67 | −40 to 65 | 5.1 |  | None |

On 802.3at the 9124AX drops to 2×2 radios, runs its multigigabit port at 1G and turns the SFP
port and PoE-out off; on 802.3af it runs no radios; the 9163E drops to 1×1 at 1G on 802.3af [29],
[7].

### Specialist

Catalyst IW industrial APs; each can also run URWB, and the IW9167E can work as a workgroup
bridge [8], [30]. The IW9167 and the heavy-duty IW9165D are rated IP66/IP67, the
rugged IW9165E IP30 [8], [30].

| Rate class | Model | Radios | Uplink | PoE | Max W |
|---|---|---|---|---|---|
| AX7800 [8] | IW9167E, IW9167E-HZ (hazardous locations) | 2.4 4×4 · 5 4×4 (80 MHz) · 5/6 4×4 (160 MHz) | 5GE RJ45/M12, 10G SFP+ | 802.3bt; or 24 to 48 V DC | 48 |
| AX7800 [8] | IW9167I | 2.4 4×4 · 5 4×4 (80 MHz) · 6 4×4 (160 MHz) | 5GE RJ45/M12, 10G SFP+ | 802.3bt; or 24 to 48 V DC | 48 |
|  | IW9165D, IW9165E | 5 2×2 (80 MHz) · 5/6 2×2 (160 MHz) | 2.5GE RJ45/M12, GE RJ45 | 802.3at; or 24 to 48 V DC | 20 |

The IW9165 data sheet gives no maximum rate [30]; see [Open items](#open-items).

## Wireless policy enforcement

The Catalyst 9800 classifies wireless clients with the SGT that ISE returns at authentication.
Where the SGACL is enforced depends on the AP mode [31]. The policy model itself (matrix,
SGACLs, default policy) comes from ISE; see [ise.md](ise.md). The tag formats (inline CMD,
SXP) are in [techniques/nac.md](../../techniques/nac.md#sgt-transport). In an SD-Access fabric,
the edge node enforces instead; see
[campus-solution.md](campus-solution.md#fabric-wireless).

**Where the SGACL is enforced** (IOS XE 26.x) [31]:

| AP mode | Enforcement point |
|---|---|
| Local mode (central switching) | The controller |
| FlexConnect, local switching | The AP; for wireless-to-wireless traffic, the egress AP |
| FlexConnect, central switching | The egress AP, with IP-SGT bindings exported by the controller over SXP |

- **Wired to wireless** (DC to enterprise): enforced when the packet reaches the destination
  AP [31].
- **Wireless to wired:** enforced on the uplink switch where the packet enters the wired
  network, or on the border gateway in a branch-to-DC design [31].
- **Turning it on:** SGACL enforcement and inline tagging are set per policy profile (local
  mode) and per Flex profile (FlexConnect) [31].
- **Inline tagging on the AP:** needs manual CTS on the switch uplink port, so the switch
  accepts and sends tagged frames [31].
- **Controller failover:** from IOS XE 17.18.2, FlexConnect APs keep enforcing SGACLs through a
  stateful switchover between controllers [31].

**Restrictions** (IOS XE 26.x) [31]:
- No enforcement for non-IP traffic, IP broadcast or multicast, or CAPWAP control traffic
  between AP and controller.
- No per-WLAN SGT assignment. No static SGACL on an AP: only dynamic SGACLs from ISE.
- FlexConnect APs may not apply some custom ICMP ACEs that the switch and controller accept,
  because those ACEs fail to parse.
- In an allow-list matrix, DHCP must be permitted explicitly. Otherwise a client gets no
  address and cannot request its SGACLs.
- Which AP models support SGACL is listed in the 9800 release notes.

**How an AP gets its policy.** The AP does not download from ISE. The controller pushes the
SGACLs to the AP over CAPWAP, and only for the SGTs of clients on that AP [32]:
- With no clients, the AP holds only the default policy.
- When the first client of a group joins, the controller pushes every cell whose destination
  is that group, for example 0 → 4, 4 → 4 and 5 → 4 for a client in SGT 4.
- `show cts ap sgt-info <AP>` on the controller lists the SGTs each AP refers to, and whether
  their policy has been pushed.
- The controller itself adds a group's cells when a client of that group connects [32].

These steps are from Cisco's lab: C9800-CL 17.12.4, ISE 3.2, a 9136I AP in FlexConnect local
switching [32].

**Scale** (Group Based Policy capability matrix, Nov. 2026) [33]:

| Platform | SGTs | Unique SGACLs | ACEs | IP-SGT bindings | SXP connections |
|---|---|---|---|---|---|
| Catalyst 9100 APs ("91xx") | Validated for 50 per AP; 200 max | Validated for 200 per AP | — | 5,000 | 5 |
| Wave 1 and Wave 2 APs, 1540/1560/1570 | 50 | 400 | 256 per SGACL | 3,000 | 5 |
| Catalyst 9800-40 | 512 | 128 | 32,000; 256 per SGACL | 750,000 | — |
| Catalyst 9800-80 | 512 | 128 | 96,000; 256 per SGACL | 750,000 | — |
| Catalyst 9800-CL (large) | — | — | — | 750,000 | — |
| Catalyst 9800-L | — | — | — | 150,000 | — |

An AP holds only the cells for the groups of its own clients. So what matters is how many
distinct client SGTs appear on one AP at a time, and how many SGACLs their cells use, not the
size of the ISE matrix [32], [33]. The controller's limit of 128 unique SGACLs covers every
policy it passes to its APs [33].

## Security

The WLAN's part of the campus Security sections, for the Catalyst 9800 on IOS XE 26.x [35].
The NAC side is in [ise.md](ise.md#security), the mechanisms in
[nac.md](../../techniques/nac.md).

### Endpoint authentication

**Methods per WLAN** [35]:
- **802.1X.** WPA2 or WPA3-Enterprise, with the 9800 as authenticator toward ISE (or local
  EAP on the controller).
- **MAC filtering (MAB).** The controller sends the client's MAC address to the RADIUS
  server, alone or before web authentication.
- **Identity PSK.** The controller authenticates the client's MAC address against RADIUS
  (MAB). The Access-Accept carries the client's own passphrase as an AV pair, with optional
  VLAN and QoS, and the controller derives the PMK from it. One SSID thus carries a
  different key per device or group, and revoking one does not touch the others. From IOS
  XE 17.9.2 this works with WPA3 SAE (Hash-to-Element) in local mode.
- **Web authentication.** Local web authentication on the controller, external web
  authentication, or central web authentication (CWA).

**Central web authentication** [35]:
- **Flow.** The first authorization (after MAB or 802.1X) returns a redirect URL and redirect
  ACL. ISE hosts the portal, and changes the session with a CoA after login; the controller
  needs CoA configured toward ISE.
- **Dual stack.** ISE returns one ACL AV pair per authorization profile, IPv4 or IPv6, not
  both. Cisco advises a default IPv6 ACL that denies all, so dual-stack clients do not get
  stuck.

**RADIUS over DTLS** [35]:
- **Only DTLS.** The 9800 supports RADIUS over DTLS (UDP 2083 by default) and not RADIUS over
  TLS. Unlike the Catalyst 9300 ([campus-switch.md](campus-switch.md#endpoint-authentication)),
  it matches what ISE 3.5 documents ([ise.md](ise.md#endpoint-authentication)).
- **Details.** The shared secret becomes "radius/dtls", and several DTLS servers can be load
  balanced.
- **Message-Authenticator.** The controller can add it to non-EAP requests, such as MAB.

### Endpoint identification

The 9800 profiles clients natively from DHCP and HTTP, and applies local policies (ACL, QoS,
session timeout) by device type, user role, SSID, location, time of day and EAP type [35].
For ISE, it sends RADIUS profiling attributes and, with 802.11ac Wave 2 and Wi-Fi 6 APs,
Wi-Fi device analytics from Apple, Intel and Samsung clients
([ise.md](ise.md#endpoint-identification)).

### Infrastructure device authentication

**APs authenticating to the switch port** [35]:
- **Methods.** Wave 2 and Wi-Fi 6 APs authenticate to their switch port with EAP-FAST, EAP-TLS
  or PEAP; the controller provisions the credentials and configuration.
- **Limits.**
  - Not on dynamic or EtherChannel ports, not on mesh APs.
  - No recovery from the controller after a credential mismatch or an expired certificate:
    802.1X must be disabled on the switch port to fix the AP.
  - No revocation checks on the AP's certificate.
  - One locally significant certificate (LSC) per AP, shared by CAPWAP DTLS and 802.1X.
- **Migration.** An AP moving from AireOS loses its 802.1X configuration, so it must be
  staged through the switch port (802.1X off or MAB) and then reauthenticated.

**Rogue detection** [35]:
- **Rogue devices.** APs detect unauthorized APs and clients. A wireless client in the RUN
  state whose MAC address matches a rogue client marks that rogue client as a threat.
- **Containment.** Rogues can be contained, but not on DFS channels.

### WLAN security

The WPA3 modes and band constraints are in
[wlan-security.md](../../techniques/wlan-security.md).

**On the Catalyst 9800** [35]:
- **WPA3.**
  - SAE (with Hash-to-Element from IOS XE 17.7.1) for personal networks; OWE for encrypted
    open networks without credentials.
  - Transition Disable tells capable clients not to fall back to the weaker mode of a
    transition network.
  - Suite-B-192 with GCMP-256 for enterprise networks; SAE-EXT-KEY, including with fast
    transition.
  - IOS APs do not support WPA3.
- **Protected management frames (802.11w).** They need WPA2 or WPA3 with AES, and are not
  available on open, WEP or TKIP WLANs. With PMF the controller deletes a client at once on
  a protected disassociation; without it, it ignores the client's disassociation and
  deauthentication frames.
- **WLANs sharing an SSID** must have different Layer 2 security policies.
- **Advanced WIPS (aWIPS).** APs (the guide names Aironet Wave 2) detect wireless attacks by signature and
  raise alarms only (no prevention action). Catalyst Center sets the policy, pushes
  signatures and thresholds, and reports.

## Application experience

### Application recognition

Catalyst 9800, IOS XE 26.x [34].

- **Where NBAR2 runs**: AVC recognises applications with the NBAR2 engine and reports them in
  Flexible NetFlow. In local mode NBAR2 runs on the controller, which sees the client traffic
  in the CAPWAP tunnels. In FlexConnect and fabric mode it runs on the AP, which sends NetFlow
  v9 reports to the controller.
- **Roaming**: in local mode Layer 3 roaming keeps working, because traffic stays on the anchor
  controller; in FlexConnect and fabric mode the AVC context moves with the client. Layer 2
  roaming across controllers is not supported.
- **Access points**: the AP list for AVC names Catalyst 9100 APs and Aironet 1800, 2700, 2800,
  3700, 3800, 4800 and IW3702; local mode does not need an AVC-capable AP.
- **SD-AVC**: the controller and its APs can join a Software-Defined AVC service per WLAN, for
  locally switched WLANs; the service aggregates application data from many devices and
  distributes protocol packs. IPv4 from IOS XE 17.7.1; IPv6 controller and endpoint addresses
  from 17.18.1, on Wave 2, Wi-Fi 6/6E and Wi-Fi 7 APs, not on Wave 1 APs or the embedded
  controller on Catalyst APs.
- **Limits** (Catalyst 9800, IOS XE 26.x):
  - IPv6 classification only in local mode, not in FlexConnect or fabric mode; no multicast.
  - At most 23 AVC rules per policy profile, the default DSCP rule included; with more, the
    AVC policy is not sent to the AP.
  - Encrypted traffic such as QUIC or DNS over HTTPS without a server name is not classified
    correctly.
  - A WLAN profile maps to either an AVC-enabled or an AVC-disabled policy profile, not both.
- **AVC-based selective reanchoring**: a roaming client that is running an application listed
  in the AVC rules (voice, video) keeps its anchor; the others are reanchored. Local mode only,
  not for guest or export-anchor clients.

### Classification and marking

Catalyst 9800, IOS XE 26.x [34].

- **Targets**: QoS policies attach to the SSID (per AP and SSID) and to the client, in each
  direction; one policy per target and direction, with marking and policing only. A client
  policy can come from AAA override.
- **Actions**: `set dscp` in local and FlexConnect mode; `set qos-group` in local mode only;
  `set wlan user-priority` downstream on the BSSID only. One set action per class and one
  marking action (`set dscp`) per policy; no access-group matching and no hierarchical
  policies.
- **Metal policies**: Platinum (voice), Gold (video), Silver (best effort) and Bronze
  (background) are fixed system policies that set the 802.11e (WMM) and DSCP marking. In
  FlexConnect local switching they are not pushed to the AP: the AP enforces no upstream
  ceiling and does not change the DSCP, so a custom policy is needed there.
- **Upstream trust**: from IOS XE 17.4.1 the AP profile trusts the client's upstream DSCP by
  default (`qos-map trust-dscp-upstream`), so the client DSCP is kept end to end, and the
  802.11 user priority is set from the DSCP. This follows the RFC 8325 rule
  ([qos.md](../../techniques/qos.md#mapping-between-layers)).
- **Custom DSCP-to-UP map**: the controller's custom QoS map (DSCP ranges to user priorities,
  with one-to-one exceptions) applies to Hotspot 2.0 WLANs only.
- **Unclassified traffic**: an AVC policy should end with a default DSCP marking, so that
  traffic its filters do not match still gets a set class.

### Queuing and scheduling

Catalyst 9800, IOS XE 26.x [34].

- **Rate limits**: a QoS profile (Platinum, Gold, Silver, Bronze) carries upstream and
  downstream rate limits for every client of the WLAN; a limit set on the WLAN overrides the
  profile and the global setting. The 9800 enforces them by policing. In anchor and foreign
  setups both controllers need the same limits.
- **Per client or per flow**: a client policy with only the default class gives a per-client
  rate limit on the AP; a policy with more classes turns it into a per-flow limit. Per-client
  limits from AAA override need IOS XE 17.5 or later. AVC per-application limits for a WLAN
  coexist with per-client downstream limits, which take precedence.
- **AP-side enforcement**: in FlexConnect local switching, SD-Access fabric and the embedded
  controller, the AP enforces policies per flow (5-tuple), not per client; per-SSID policing is
  not supported for FlexConnect locally switched traffic.
- **Air access**: EDCA profiles give voice, video and other QoS traffic preferential channel
  access, set per band with the radio network disabled.
- **Fastlane+**: per WLAN, the AP collects buffer status reports from clients and schedules
  their uplink transmissions; it needs Protected Management Frames optional or required.

### Application policy

Catalyst 9800, IOS XE 26.x [34].

- **Configuration model**: class maps and policy maps go into the policy profile (SSID and
  client policies, per direction), the policy profile into a policy tag with its WLAN, and the
  tag onto the APs.
- **Wireless Auto-QoS**: per policy profile, in four modes: voice (Platinum policies on the
  BSSID, admission control mandatory on the radio), guest, Fastlane, and enterprise-AVC (AVC input policy on
  the SSID); every mode adds a port output policy. Disabling it leaves the radio settings
  (call admission, EDCA) in place.
- **AAA override**: ISE can push a client's metal policy and rate limits; on a local-mode SSID
  that uses AAA rate limiting, rate limits or overrides from ISE make the AP drop the client's
  TCP packets, so Cisco says to use MQC policies only there.

## Open items

Cisco's documents do not state these; they stay blank or marked until a document or a test
settles them.

- **Max W of the C9105AX and C9124AX.** Their power tables give radios and ports per class but
  no wattage [28], [29].
- **IW9165 maximum rate.** The data sheet gives radios and channel widths only [30]. See
  [Specialist](#specialist).
- **CW9179F Bluetooth version.** The data sheet lists BLE among its certifications only
  [23].
- **CW9171I default band (†).** One radio serves 5 or 6 GHz; the default is not stated [22].
- **C9136I quad-radio mode.** The data sheet still says "future software upgrade" [24].
- **802.15.4 on other models.** The compliance lists of the 9177, 9124AX and 9163E name IEEE
  802.15.4, but their features tables name no 802.15.4 radio [3], [29], [7].
- **Wi-Fi 7 APs on the 9800-L.** Its data sheet lists Aironet 802.11ac and Catalyst 9100 AX
  APs [13]; the Wi-Fi 7 sheets list "Catalyst 9800 Series Wireless Controllers (physical
  or virtual)" [18], [3].
- **SGACL scale of the Wi-Fi 7 APs.** The Group Based Policy capability matrix (Nov. 2026)
  gives limits for "91xx" APs and older series, and lists no CW9171–CW9179 row [33]. See
  [Wireless policy enforcement](#wireless-policy-enforcement).
- **Removing an AP's cells when the last client of a group leaves.** Cisco's lab shows cells
  added on join, not removed on leave [32].
- **AVC on the Wi-Fi 7 APs.** The AVC restrictions list Catalyst 9100 and Aironet APs and no
  CW9171–CW9179; the SD-AVC feature history names Wi-Fi 7 APs [34]. See
  [Application recognition](#application-recognition).
- **CAPWAP outer DSCP in local mode.** The configuration guide does not state how the AP and
  controller mark the outer header of CAPWAP data packets [34]. POC check: send EF and AF41
  from a client on a local-mode SSID and capture the CAPWAP data packets on the AP's switch
  port; expected, if the tunnel follows the uniform model, an outer DSCP equal to the inner.
  See [Classification and marking](#classification-and-marking).
- **Native AC capacity on the Catalyst 9300X, C9350 and C9550.** The guide gives 200 APs for
  the 9300, 9400, 9500 and 9500H only [16]. See [Access controllers](#access-controllers).
## References

[1] "Wireless: Support and Downloads," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/wireless/index.html (accessed 2026-12-05). Verification: the End of Sale, End of Sale Announced and End of Support icons next to each series under "Aironet, Catalyst and Cisco Wireless Access Points", "Outdoor, Industrial, Small Business, and Wireless Controllers" (Catalyst Embedded Controller: End of Sale).

[2] "End-of-Sale and End-of-Life Announcement for the Cisco and Meraki Wi-Fi 6 Indoor Access Points," EOL15855, amended, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/meraki-wi-fi-6-indoor-access-points-eol.html (accessed 2026-12-05). Verification: Table 1, End-of-Sale Date December 31, 2026 and Last Ship Date March 31, 2027; Table 2, migration product per part number (for example C9130AXI-B: Cisco Wireless 9178I Access Point).

[3] "Cisco Wireless 9177 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/wireless/access-points/wireless-9177-series-access-points-ds.html (accessed 2026-12-05). Verification: Table 1 Key features (URWB, BLE 6.0); Table 5 Licensing and benefits, "Unified hardware"; Table 7 Product specifications: Software, 802.11be PHY data rates, Interfaces, Input power requirements, Environmental (IP66/IP67), Compliance standards (IEEE 802.15.1/802.15.4).

[4] "Cisco Catalyst 9162 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/cat-9162-series-access-points-ds.html (accessed 2026-12-05). Verification: Product specifications: Part numbers (CW9162I-MR, Meraki dashboard), 802.11ax PHY data rates, Interfaces, Input power requirements, Environmental; Bluetooth 5.1.

[5] "Cisco Catalyst 9164 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9164-series-access-points/catalyst-9164-series-access-points-ds.html (accessed 2026-12-05). Verification: Product specifications: Part numbers (CW9164I-MR), 802.11ax PHY data rates and channels, Interfaces, Input power requirements, Environmental; Bluetooth 5.1.

[6] "Cisco Catalyst 9166 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9166-series-access-points/catalyst-9166-series-access-points-ds.html (accessed 2026-12-05). Verification: Product specifications: Part numbers (CW9166I-MR, CW9166D1-MR), 802.11ax channels (80+80 MHz at 5 GHz) and PHY data rates, Interfaces, Input power requirements, Environmental; Bluetooth 5.1.

[7] "Cisco Catalyst 9163E Access Point Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9163e-access-point/nb-06-cat-9163e-series-access-ds-cte-en.html (accessed 2026-12-05). Verification: Product specifications: Part numbers (CW9163E-MR), 802.11ax PHY data rates, Interfaces, Input power requirements, Environmental (Ingress Protection: IP67), Compliance standards; Bluetooth 5.1.

[8] "Cisco Catalyst IW9167 Heavy Duty Series Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-iw9167-series/cat-iw9167e-heavy-duty-ap-ds.html (accessed 2026-12-05). Verification: Features (URWB, flexible multi-technology support: Wi-Fi, WGB, URWB; Tri-radio architecture); Product specifications: 802.11ax PHY data rates, Interfaces, Input power requirements, Power draw, Environmental ratings (IP66 and IP67); ordering information (IW9167EH-x-HZ).

[9] "Cisco Catalyst CW9800H1 and CW9800H2 Wireless Controllers Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/wireless/wireless-lan-controllers/cat-cw9800h1-cw9800h2-wireless-controllers-ds.html (accessed 2026-12-05). Verification: specifications: Maximum number of access points, Maximum number of clients, Maximum throughput, Fixed uplinks; software (Cisco IOS XE Software Release 17.14.1).

[10] "Cisco Catalyst 9800-CL Wireless Controller for Cloud Data sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9800-cl-wireless-controller-cloud/nb-06-cat9800-cl-cloud-wirel-data-sheet-ctp-en.html (accessed 2026-12-05). Verification: deployment profiles (ultra low, small, medium, large); scale table: Maximum number of access points, Maximum number of clients, Maximum throughput (low profile 2.1 Gbps, high profile with SR-IOV 5 Gbps); ordering table (C9800-CL-K9, Cisco IOS XE Software Release 16.10.1).

[11] "Cisco Catalyst CW9800M Wireless Controller Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/wireless/wireless-lan-controllers/catalyst-cw9800m-wireless-controller-ds.html (accessed 2026-12-05). Verification: specifications: Maximum number of access points, Maximum number of clients, Maximum throughput, Fixed uplinks; software (Cisco IOS XE Software Release 17.14.1).

[12] "Cisco CW9800L Wireless Controller Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/wireless/wireless-lan-controllers/cw9800l-wireless-controller-ds.html (accessed 2026-12-05). Verification: specifications: Maximum number of access points, Maximum number of clients, Maximum throughput, Fixed uplinks; software (Cisco IOS XE Software version 17.18.2).

[13] "Cisco Catalyst 9800-L Wireless Controller Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/datasheet-c78-742434.html (accessed 2026-12-05). Verification: specifications: Maximum number of access points, Maximum number of clients, Maximum throughput (with and without IMIX, Performance license), Fixed uplinks, Access points supported; Table 4 Ports and their purpose; software (Cisco IOS XE Software version 16.12.1).

[14] "End-of-Sale and End-of-Life Announcement for the Cisco Catalyst C9800-40/-80 Wireless LAN Controller," EOL15034, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/catalyst-c9800-wireless-lan-controller-eol.html (accessed 2026-12-05). Verification: Overview ("The C9800-L and C9800-CL versions are not included in this notice"); Table 1, End-of-Sale Date: December 31, 2025.

[15] "Cisco Catalyst 9800 Series Wireless Controllers - End-of-Life and End-of-Sale Notices," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/wireless/catalyst-9800-series-wireless-controllers/eos-eol-notice-listing.html (accessed 2026-12-05). Verification: the only hardware notice listed is the C9800-40/-80 one; the others cover IOS XE releases and licences.

[16] "Cisco Embedded Wireless Controller on Catalyst Switches (Non-SD-Access) Deployment Guide," Cisco, updated Apr. 30, 2021. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9800-series-wireless-controllers/guide-c07-744299.html (accessed 2026-12-05). Verification: opening note ("will be End of Support (Q3FY21) ... 17.3.x is the last supported release"; "no changes to the support for Embedded Wireless on Catalyst 9k (SD-Access)"); Table 2 Scale comparison (EWC on Catalyst 9000 Switches (SD-Access): 200 APs, 4000 clients, fabric AP mode; EWC on Catalyst APs: 100 APs, 2000 clients) and its footnotes 2 and 5.

[17] "End-of-Sale and End-of-Life Announcement for the Cisco Wireless Embedded Wireless Controller (EWC) on Access Point," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/embedded-wireless-controller-catalyst-access-points/wireless-ewc-access-point-eol.html (accessed 2026-12-05). Verification: product part numbers table (C9105AXI-EWC, C9115AX-EWC, C9120AX-EWC, C9124AX-EWC, C9130AX-EWC parts and the SW91xx-EWC software parts).

[18] "Cisco Wireless 9178 Access Points Data Sheet," Cisco, updated Aug. 10, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/wireless-9178-series-access-points-ds.html (accessed 2026-12-05). Verification: Table 1 Features and benefits (Flexible Radio Assignment with quad-radio mode, UWB, Bluetooth/BLE 5.3 upgradeable to BLE 6), Meraki dashboard section; Table 2 Product specifications: 802.11be PHY data rates, Interfaces, Input power requirements (power table), Environmental (derating above 40 °C).

[19] "Cisco Wireless 9176 Series Access Points Data Sheet," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/wireless-9176-series-access-points-ds.html (accessed 2026-12-05). Verification: Features (FRA: 2.4/5/6 GHz or 5/5/6 GHz, UWB, BLE 5.3 upgradeable to BLE 6); Product specifications: Part numbers, 802.11be PHY data rates, Interfaces, Input power requirements (9176I and 9176D1 tables), Environmental.

[20] "Cisco Wireless 9174 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/wireless-9174-series-access-points-ds.html (accessed 2026-12-05). Verification: Table 1 (FRA tri-radio or dual-radio, BLE 5.3 upgradeable to BLE 6); Table 3 Specifications: Part numbers, 802.11be PHY data rates ("~17.5 Gbps"), Interfaces, input power table, Environmental.

[21] "Cisco Wireless 9172 Series Access Points Data Sheet," Cisco, updated Sep. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/wireless-9172-series-access-points-ds.html (accessed 2026-12-05). Verification: Features ("IoT radios (BLE, 802.15.4)"); Product specifications: Part numbers (CW9172I, CW9172H), 802.11be PHY data rates, Interfaces, Incorporated Radios ("IoT (BLE 6) Radio"), Input Power Requirements (CW9172I and CW9172H tables), Environmental.

[22] "Cisco Wireless 9171 Series Access Points Data Sheet," Cisco, updated Apr. 6, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/wireless-9171-series-acc-point-ds.html (accessed 2026-12-05). Verification: Features ("IoT radios (BLE, 802.15.4)", BLE 5.3 upgradable to BLE 6, "maximum power requirement of 30W"); Product specifications: 802.11be PHY data rates, Interfaces, Incorporated radios ("2.4 GHz + 5 GHz or 6 GHz"), Input power requirements, Environmental.

[23] "Cisco Wireless 9179F Access Point Data Sheet," Cisco, updated Apr. 6, 2026. [Online]. Available: https://www.cisco.com/site/us/en/products/collateral/networking/wireless/access-points/catalyst-9100-series/wireless-9179f-access-point-ds.html (accessed 2026-12-05). Verification: Product specifications: Software (17.18.1), 802.11be PHY data rates, Integrated antenna, Interfaces, Input power requirements, Environmental (IP65 / IP67 with CW-ACC-9179-B-00), Compliance (Bluetooth SIG: Bluetooth Low Energy); accessories (CW-ACC-9179-B-00 environment pack for outdoor deployment).

[24] "Cisco Catalyst 9136 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/nb-06-cat9136-access-point-ds-cte-en.html (accessed 2026-12-05). Verification: Features (FRA with quad-radio mode "with future software SW upgrade", Bluetooth 5); Product specifications: 802.11ax PHY data rates, Interfaces, Input power requirements, Environmental (derating above 40 °C).

[25] "Cisco Catalyst 9130AX Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/nb-06-cat-9130-ser-ap-ds-cte-en.html (accessed 2026-12-05). Verification: Features (FRA dual-radio and tri-radio, Bluetooth 5); Product specifications: 802.11ax PHY data rates, Interfaces, Input power requirements, Environmental.

[26] "Cisco Catalyst 9120AX Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9120ax-series-access-points/datasheet-c78-742115.html (accessed 2026-12-05). Verification: Features (Flexible Radio Assignment, dual 5-GHz mode; Bluetooth Low Energy 5); Product specifications: 802.11ax PHY data rates, Interfaces, Input power requirements, Environmental.

[27] "Cisco Catalyst 9115 Series Wi-Fi 6 Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/datasheet-c78-741988.html (accessed 2026-12-05). Verification: Features (Bluetooth 5.0); Product specifications: 802.11ax PHY data rates, Interfaces, Input power requirements (802.3at full feature, 802.3af reduced feature), Environmental.

[28] "Cisco Catalyst 9105 Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/datasheet-c78-744062.html (accessed 2026-12-05). Verification: Features (Bluetooth 5); Product specifications: 802.11ax PHY data rates, Interfaces (9105AXW, 9105AXI), Input power requirements, Environmental.

[29] "Cisco Catalyst 9124AX Series Access Points Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/nb-06-cat9124-ser-ap-ds-cte-en.html (accessed 2026-12-05). Verification: Product specifications: Part numbers, 802.11ax radios and PHY data rates, Integrated antenna, Interfaces, Input power requirements (PoE table), Environmental (IP66/IP67), Compliance standards; Bluetooth 5.

[30] "Cisco Catalyst IW9165 Series Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/industrial-wireless/catalyst-iw9165-series-ds.html (accessed 2026-12-05). Verification: Features (URWB, dual-radio architecture, Bluetooth 5); Product specifications: Interfaces, Input power requirements, Power draw, Environmental, Environmental ratings (IW9165E IP30, IW9165D IP66 and IP67).

[31] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," chapter "Cisco TrustSec," Cisco, updated Oct. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-11). Verification: feature history (Trustsec policy HA support for FlexConnect mode APs, 17.18.2); "Security Group Access Control List (SGACL)", "Supported SGACL" (wireless-to-wireless, wired-to-wireless, wireless-to-wired) and "Guidelines and restrictions of SGACL" (controller for local mode, AP for FlexConnect local switching, upstream switch or border gateway, no non-IP, broadcast or multicast, no AP–controller control traffic, no per-WLAN SGT, no static SGACL on an AP, ICMP ACE parsing, DHCP in an allow-list model, supported APs in the release notes); "Enable SGACL on the AP" (FlexConnect only, `cts manual` on the uplink port); chapter "New Configuration Model" (CTS policy: inline tagging and SGACL enforcement in the policy profile). PDF of Dec. 8, 2026 at the same path ending in .pdf.

[32] "Configure and Verify SGACL on Catalyst 9800 WLC and ISE Server," Cisco, Doc ID 224722. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/224722-configure-and-verify-sgacl-on-catalyst.html (accessed 2026-12-11). Verification: "Components Used" (C9800-CL 17.12.4, ISE 3.2, 9136I); "Verify" (controller permissions added when a client of the group connects) and "FlexConnect Local Switching" (`show cts ap sgt-info`, PolicyPushedToAP; AP permissions with only the default policy before clients, then the cells with the client's SGT as destination; RBACL add and delete in a CAPWAP Configuration Update Request).

[33] "Cisco Group Based Policy – Platform and Capability Matrix," Cisco, PDF modified Nov. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/en/us/solutions/collateral/enterprise-networks/trustsec/policy-platform-capability-matrix.pdf (accessed 2026-12-11). Verification: Table 6 "Platform Scalability of Switch, Wireless, and Security Products" (91xx AP: 5 SXP connections, 5,000 IP-SGT bindings, 200 SGTs max; 1540/1560/1570, Wave 1 and Wave 2 APs: 5 and 3,000; 9800-CL large, -40, -80: 750,000; 9800-L: 150,000); Table 9 "Platform Scalability of SGACLs" (91xx AP validated for 50 SGTs and 200 unique SGACLs; older APs 256 ACEs per SGACL, 400 unique SGACLs, 50 SGTs; 9800-40 and -80: 32,000 and 96,000 ACEs, 512 SGTs, 256 ACEs per SGACL, 128 unique SGACLs).

[34] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-11). Verification: Application Visibility and Control (guidelines: local, FlexConnect and fabric modes; restrictions: IPv6, roaming, multicast, AP list, encrypted traffic, 23 rules; default DSCP marking guideline; AVC-based selective reanchoring and its restrictions); Software-Defined Application Visibility and Control (Table 86 feature history: 17.7.1, 17.17.1, 17.18.1; supported platforms; enable on a WLAN with local switching); EDCA Parameters; Quality of Service (Wireless QoS targets, Tables 153–155; Precious metal policies; Restrictions for QoS on wireless targets, general and AP side; restriction on AAA rate limiting with TCP drops; Bidirectional rate limiting; Per-client bidirectional rate limiting, use cases and restrictions; Configure custom QoS mapping, Hotspot 2.0 only; Configure trust upstream DSCP value, default from 17.4.1); Wireless Auto-QoS (Table 158 and the note on disabling); Fastlane+ (PMF requirement).

[35] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, PDF modified Dec. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-12). Verification: "802.1X authentication" and "802.1X authentication limitations" (AP to switch port: EAP-FAST, EAP-TLS, PEAP; no dynamic or EtherChannel ports, no mesh, no recovery, no revocation checks, one LSC, AireOS migration); "Private preshared keys" and "How identity PSK authentication works"; "Wi-Fi Protected Access 3" (SAE, H2E from 17.7.1, SAE H2E with iPSK from 17.9.2 in local mode, OWE, Transition Disable, WPA3 SAE iPSK, Suite-B-192 and GCMP-256, SAE-EXT-KEY); "Restrictions for WPA2 and WPA3" (IOS APs do not support WPA3); "Prerequisites for Layer 2 Security" (unique Layer 2 policy per SSID); "Central web authentication" (redirect, CoA, one ACL AV pair, default IPv6 deny ACL); "RADIUS DTLS" (port 2083, shared secret, RADIUS over DTLS only, not over TLS); "RADIUS Message-Authenticator support for non-EAP requests"; "802.11w" (prerequisites and restrictions); "Rogue devices and detection" (rogue client status, no containment on DFS channels); "Advanced WIPS" and "Advanced WIPS solution components and capabilities" (Wave 2 APs, Catalyst Center, alarms only); "Native profiling" (DHCP and HTTP, policy attributes).

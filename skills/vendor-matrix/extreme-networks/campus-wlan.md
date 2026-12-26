# Extreme Networks Campus WLAN

**Scope: Extreme Networks access points and wireless controllers on sale, checked Dec. 5, 2026; the
IQ Controller release and the end-of-sale list checked Dec. 24, 2026.**
The file covers the access points on Extreme's Wi-Fi access point catalogue [1]: the
universal APs, which run either of Extreme's two AP operating systems, and the AP360i/e of the
older non-universal line. It also covers ExtremeCloud IQ Controller on Universal Compute Platform
(UCP) hardware or as a virtual appliance, and cloud management. It lists the controllers and
groups the access points as set out in
[network-design.md](../../scenarios/network-design.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. The sections from [Forwarding](#forwarding) on describe
how they work under Platform ONE and the IQ Controller; the solution as a whole is in
[extreme-campus-solution.md](extreme-campus-solution.md#wlan). See the [Extreme Networks hub](extreme-networks.md)
for other product lines; the switches are in [campus-switch.md](campus-switch.md).

A model is listed when its product page is live and no end-of-sale notice has passed its last
order date [1], [2]; its values come from the series data sheet linked from that page.
Extreme keeps pages, and catalogue entries, for some models it no longer sells, so the
end-of-sale list decides. Left out:

- AP305C and AP305CX: last order Nov. 15, 2025 and Oct. 28, 2025; replaced by the AP3000
  [3], [4]. The catalogue still shows them [1].
- AP410C, AP410i and AP410e: last order Feb. 15, 2026; replaced by the AP4020 and AP4020X
  [5].
- AP310i and AP310e: last order May 25, 2026 [6].
- AP460i and AP460e: last order Mar. 25, 2025 (AP460i) and Sep. 24, 2025 (AP460e) [7].
- AP460C, AP460S6C and AP460S12C: last order Nov. 25, 2026; replaced by the AP4060 and AP4060X
  [8].
- ExtremeWireless WiNG controllers and software: WiNG 7 reached end of version maintenance on
  Oct. 3, 2026, and Extreme directs WiNG users to ExtremeCloud IQ or the IQ Controller [9].
  The NX 5500 and NX 7500 were last ordered on July 15, 2024 [10], the VX 9000 and the WiNG
  controller licence for UCP hardware (CX-WiNG) on Oct. 3, 2024 [11]. Some AP data sheets still
  sell WiNG mounting adapters; WiNG is not a train here.
- ExtremeCloud IQ Controller appliances: E1120 last ordered Oct. 31, 2024, E2122-1 Apr. 15,
  2025, E3120-1 and E3125 Oct. 15, 2026; replaced by UCP 1130C, 2130C and 3150C hardware running
  the Controller under ExtremeCloud Edge [12], [13], [14]. The Controller software still
  supports them [15].

Two models are listed although their end of sale is announced, both with a last order date of
Apr. 15, 2027: the AP4000, replaced by the AP4020 [16], and the AP360i/e, replaced by the AP3060
[37]. The AP3060 has no antenna connectors; for the AP360e the notice also offers the AP4060X,
except in Israel. Support of the AP360i/e ends on Apr. 15, 2032 [37].

Extreme has no zero-roaming system (one radio set feeding many rooms through antenna units).
Extreme Multi-Beam Wireless is directional high-density coverage for stadiums and venues, not
zero-roaming [17]. So this file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection).

## Software trains

A universal AP runs one of two operating systems, its persona, chosen at first start-up or
changed later, so one model serves cloud-managed and controller-managed designs [18].

| Train | Control | Access points | Controllers |
|---|---|---|---|
| IQ Engine 10.9 | ExtremeCloud IQ (Classic and New) and Extreme Platform ONE Networking, from the cloud, with no controller [19] | Every universal model here [19], [20]: the AP3060 from 10.9.2a [19]; the AP3020 and AP3020X from the Platform ONE device support table (IQ Engine 10.9.2 latest, 10.8.5 minimum), which the IQ Engine list leaves out [20]. Not the AP360i/e | None |
| ExtremeCloud IQ Controller 10.21 | The Controller, on UCP hardware under ExtremeCloud Edge or as a virtual appliance [15] | Every model here; the AP3020, AP3020X and AP3060 from 10.21.01 [38]. The only train of the AP360i/e [21] | CE1000, CE2000, CE3000 on UCP; VE6120, VE6120H, VE6120K, VE6125, VE6125K [15] |

The AP5060 data sheet marks Platform ONE and ExtremeCloud IQ management "Support available in
future release" [22], but IQ Engine 10.9.2a and the Platform ONE device support table both
list the AP5060U and AP5060D [19], [20]; the OS documents are the source. The AP3020 and
AP3060 data sheets name the IQ Controller too [23], [24].

## Access controllers

Every row runs ExtremeCloud IQ Controller 10.21 [38]. Max APs and Max users give standalone,
then a high-availability pair in brackets. Forwarding is the maximum mixed (RFC 2544) throughput,
open/encrypted, as the data sheet gives it; for the virtual appliances it depends on the host's
network ports. Ordered by the number of APs.

| Controller | Train | Max APs | Max users | Forwarding | Ports |
|---|---|---|---|---|---|
| CE3000 on UCP 3150C | IQ Controller | 10,000 (20,000) | 50,000 (100,000) | 76,000/63,000 Mbps | 2 × 10/25G SFP28, 2 × 10/25/50/100G QSFP28; 2 × 1/10G BASE-T management [25], [26] |
| VE6125 (VMware), VE6125K (KVM) | IQ Controller | 2,000 (4,000) | 16,000 (32,000) | 8,400/8,000 Mbps (VE6125K: 8,400/6,500) on a 2 × 10 Gbps host | Virtual NICs [25] |
| CE2000 on UCP 2130C | IQ Controller | 2,000 (4,000) | 16,000 (32,000) | 46,700/44,500 Mbps | 2 × 1/10G BASE-T, 2 × 10/25G SFP28; 2 × 1/10G BASE-T management [25], [26] |
| VE6120, VE6120H, VE6120K Large | IQ Controller | 500 (1,000) | 8,000 (16,000) | 10,800/5,000 Mbps on a 2 × 10 Gbps host | Virtual NICs; VMware, Hyper-V or KVM [25] |
| VE6120, VE6120H, VE6120K Medium | IQ Controller | 250 (500) | 4,000 (8,000) | 10,800/5,000 Mbps on a 2 × 10 Gbps host | As above [25] |
| CE1000 on UCP 1130C | IQ Controller | 250 (500) | 2,000 (4,000) | 3,750/3,600 Mbps | 4 × 1G BASE-T; 2 × 1G BASE-T management [25], [26] |
| VE6120, VE6120H, VE6120K Small | IQ Controller | 50 (100) | 1,000 (2,000) | 5,000/1,870 Mbps on a 2 × 10 Gbps host | As above [25] |

On a 2 × 1 Gbps host the VE6120 sizes forward 1,870/1,800 Mbps [25]. A CE application
needs an activation key for ExtremeCloud Edge, Extreme's container platform on UCP hardware
[25], [26]. The release notes name the 3150C as the CE3000 host [15]; the UCP data
sheet also lists a 3160C, ordered as "ExtremeCloud Edge - Managed" [26]. From 10.20 the
virtual appliance also runs on Nutanix AHV, including high availability [15].

**Native AC.** None. No Extreme switch hosts the controller role: the IQ Controller runs only as
a UCP application or a virtual or hardware appliance [15], and the switch series in
[campus-switch.md](campus-switch.md) carry no WLAN controller function. Extreme Fabric
automates the provisioning of an AP connected to a Fabric-enabled switch; control stays with
ExtremeCloud IQ or the IQ Controller [18].

**AP-hosted controller.** None. IQ Engine APs are managed from ExtremeCloud IQ or Platform ONE
without a controller [19], and no AP runs the IQ Controller [15].

**Tunnel Concentrator.** For cloud-managed access points whose traffic must enter the network at a
central point. It ends their GRE tunnels and controls nothing [40]. It runs on UCP appliances: up to
1,000 tunnels on a 1130C, 5,000 on a 2130C or 3150C, and 10 Gbps for each instance, with an
active-standby pair for availability [39]. IPsec inside the tunnels is a feature of the pairing with
the IQ Controller in the data sheet of Sep. 2025 [39]; the Platform ONE guide (25.14.0) also lists
GRE over IPsec [40]. Its subscriptions are in
[extreme-platform-one.md](extreme-platform-one.md#licensing).

**Cloud management.** ExtremeCloud IQ (Classic and New) and Extreme Platform ONE Networking
manage IQ Engine APs directly, from release 25.14.0 [19]. Platform ONE also lists the UCP
models that run ExtremeCloud Edge (1130C, 2130C, 3150C, 3160C, 4120C) [20].

### High availability

**Cloud management.** An access point goes on serving clients without the cloud; what stops is in
[extreme-platform-one.md](extreme-platform-one.md#high-availability).

**IQ Controller** (10.21.01) [41]:

- **Two controllers of the same model form a pair.** Configuration, client records and radio state
  are synchronized. The pair shares the capacity of its licences.
- **Every access point keeps two tunnels,** one active and one to the backup. After five lost polls
  it changes over fast enough to keep the sessions.
- **Active-active is the default:** each controller serves about half of the access points. Size
  each one for all of them.
- **Sessions survive only with traffic bridged at the access point or at the controller.** The guide
  names no other topology for it.
- **Upgrades of the access points are started by hand,** after both controllers have been upgraded.
- **If both are lost,** connected clients stay. New 802.1X clients cannot log in. Clients of open
  and pre-shared key networks still can.

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi): Wi-Fi standard,
then form factor, then maximum rate, highest first. The rate class is BE (Wi-Fi 7) or AX
(Wi-Fi 6 and 6E) followed by the maximum aggregate rate the data sheet gives, in Mbps.

- **Rate class**: the highest aggregate rate the data sheet gives in any radio mode it lists.
  Where it has a throughput table, that table, not the rounded overview figure (AP5060: 22.9
  Gbps in its dual-5 GHz or dual-6 GHz table, 23 Gbps in the overview). "— †" = the data sheet
  gives per-radio rates only; the note under the table gives them, and the rows are ordered by
  their sum.
- **Radios**: band and MIMO per radio in the first mode the data sheet lists. "6" marks a 6 GHz
  radio; brackets give its widest channel, and in the Wi-Fi 6 tables that of each 5 GHz radio,
  from the data sheet's EHT and HE width lines. "Sensor" = a dedicated scanning radio that
  carries no clients.
- **Modes**: the other radio modes; empty = one band plan.
- **Uplink**: the AP's network ports. Match the fastest one to the switch access speed. Wall
  plates add downlink ports for the room, which are not uplinks.
- **PoE**: the lowest PoE class at which the data sheet runs every radio and every network port;
  USB and PoE-out are not counted. Notes under each table give the cuts at other classes, as
  the data sheet states them.
- **Max W**: the maximum PoE draw the data sheet gives for that class, without USB unless that
  class powers USB. ◊: higher than the class delivers at the AP: 12.95 W for 802.3af (Type 1),
  25.5 W for 802.3at (Type 2), 40 W for 802.3bt Class 5 [27]. See
  [Open items](#open-items).
- **Antennas**: Omni and Directional = built-in; External = antenna connectors.
- **IP**: ingress protection rating, outdoor tables only.
- **Temp °C**: operating temperature; outdoor models with solar load, as the data sheet gives
  it.
- **Bluetooth**: the BLE version.
- **IoT radios**: radios built in besides BLE. 802.15.4 is the radio standard of Zigbee and
  Thread; the protocols in brackets are those the data sheet names. "Shared" = the same IoT
  radios run BLE or 802.15.4. GPS receivers are not counted.
- **IoT expansion**: the USB host port for an added IoT module, with the most power it
  supplies; None = no USB host port (the micro-USB console port does not count).

### Wi-Fi 7, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BE20000 ‡ [18] | AP5020 | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) | 5/6 + sensor; dual-5G + 6; 2.4/5 + sensor; dual-5G + 2.4; dual-6G + 5 | 10GE RJ45, 5GE RJ45 | 802.3bt | 39.6 | Omni | 0 to 50 | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared | USB 2.0, 5 W on 802.3bt |
| BE20000 ‡ [28] | AP5022, AP5022S6D, AP5022FX | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) · sensor 2×2 | Dual-5G or dual-6G, each + sensor | 2 × 10GE RJ45 | 802.3bt | 38 | Omni (AP5022), Directional 60° (AP5022S6D), External (AP5022FX) | 0 to 50; AP5022FX −20 to 50 | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared; UWB ready | USB 2.0, 5 W on 802.3bt |
| — † [29] | AP4020, AP4020X, AP4020FX | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) · sensor | Dual-5G (2.4/5/5) + sensor | 5GE RJ45, 2.5GE RJ45 | 802.3at | 25.5 | Omni (AP4020), Omni 6 GHz and External 2.4/5 GHz (AP4020X), External (AP4020FX) | 0 to 50; AP4020X and AP4020FX −20 to 55 | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared | USB 2.0, 2.5 W; 5 W on 802.3bt |
| — † [23] | AP3020, AP3020X | 2.4 2×2 · 5 2×2 | Dual-5G; 5 + 6 (6: 320 MHz); 2.4 + 6 (AP3020 only) | 2.5GE RJ45 | 802.3af | 13 ◊ | Omni (AP3020), Omni 6 GHz and External 2.4/5 GHz (AP3020X) | 0 to 50; AP3020X −20 to 50 | 5.4 (two radios) | 802.15.4 (Thread), shared | USB 2.0, 5 W on 802.3at |

The AP5020 is fully functional on 802.3bt, which also gives 5 W USB and 15.4 W PoE-out on its
second port; on 802.3at the data sheet promises "Wi-Fi 7 functionality" at up to 25.5 W without
PoE-out or USB, and names no other cut [18]. From IQ Controller 10.20, an AP5020 power
profile runs on 802.3at with a 1 Gbps uplink [15]. The AP5022 is fully functional on 802.3bt
(32 W without USB) and states the same 25.5 W for 802.3at without PoE-out or USB [28]. The
AP4020 runs every radio, the sensor and 2.5 W USB on 802.3at; 802.3bt raises USB to 5 W
[29]. The AP3020 runs both radios and its port on 802.3af, without USB [23]. Every 5 GHz
radio here reaches 160 MHz [18], [28], [29], [23]. On the AP5022, ETH0 has
MACsec, and the AP5022FX outside the US and Canada uses an internal 6 GHz antenna for Low Power
Indoor operation [28]. The AP4020FX is sold in the US and Canada only, with six antenna
connectors [29].

† Per-radio maximum rates, EHT: AP4020 5,765 Mbps (6 GHz), 2,882 Mbps (5 GHz), 688 Mbps
(2.4 GHz), 9,335 Mbps together [29]; AP3020 5,765 Mbps (6 GHz), 2,882 Mbps (5 GHz), 688 Mbps
(2.4 GHz), 8,647 Mbps in its 5 + 6 GHz mode [23].
‡ The AP5020 and AP5022 data sheets give "up to 20 Gbps"; their per-radio maxima, 11,500, 5,700
and 1,300 Mbps, add up to 18.5 Gbps, and neither gives a rate for its dual-5G or dual-6G modes
[18], [28].

### Wi-Fi 7, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| — † [30] | AP3020W | 2.4 2×2 · 5 2×2 | 5 + 6 (6: 320 MHz) | 2.5GE RJ45; 3 × GE downlinks, 1 with PoE-out; 2 pass-through ports | 802.3at ‡ | 22 | Omni | 0 to 40 | 5.4 (two radios) | 802.15.4 (Thread), shared | USB 2.0, 5 W |

On 802.3at the AP3020W runs its radios and ports fully and powers USB, but gives no downlink
PoE; 802.3bt adds 15.4 W PoE-out on ETH1 (38 W with USB and PoE-out) [30]. Its 5 GHz radio
reaches 160 MHz [30].

† Per-radio maximum rates, EHT: 5,765 Mbps (6 GHz), 2,882 Mbps (5 GHz), 688 Mbps (2.4 GHz)
[30].
‡ On 802.3af the data sheet calls the radios and ports "operational", not "fully operational",
with no USB or downlink PoE, and gives a maximum draw of 14.5 W [30].

### Wi-Fi 7, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BE22900 [22] | AP5060U, AP5060D | 2.4 4×4 · 5 4×4 · 6 4×4 (320 MHz) · sensor 2×2 | Dual-5G or dual-6G, each + sensor | 2 × 10GE RJ45 | 802.3bt | 30 | Omni (AP5060U), Directional 20° or 70°, set in software (AP5060D) ‡ | IP67 | −40 to 60 with solar load | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared | None |
| — † [31] | AP4060, AP4060X | 2.4 2×2 · 5 2×2 · 6 2×2 (320 MHz) · sensor | Dual-5G (2.4/5/5) + sensor | 5GE RJ45, 2.5GE RJ45 | 802.3at | 21 | Omni (AP4060), External (AP4060X) | IP67 | −40 to 60 with solar load | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared | None |
| — † [24] | AP3060 | 2.4 2×2 · 5 2×2 | Dual-5G; 5 + 6 (6: 320 MHz) | 2.5GE RJ45 | 802.3af | 13 ◊ | Omni | IP67 | −40 to 60 with solar load | 5.4 (two radios) | 802.15.4 (Zigbee, Thread), shared | None |

The AP5060 is fully functional on 802.3bt, which also gives 15.4 W PoE-out on ETH1; on 802.3at
the data sheet promises "required functionality" at up to 25.5 W without PoE-out and names no
cut [22]. Its rate table gives 18.5 Gbps in the tri-band mode and 22.9 Gbps in dual-5G or
dual-6G [22]. The AP4060 runs fully on 802.3at [31]; the AP3060 on 802.3af [24].
The 5 GHz radios reach 160 MHz [22], [31], [24]. All three have a GPS receiver
for 6 GHz standard power under AFC [22], [31], [24].

† Per-radio maximum rates, EHT: AP4060 5,765 Mbps (6 GHz), 2,882 Mbps (5 GHz), 688 Mbps
(2.4 GHz), 9,335 Mbps together [31]; AP3060 the same per radio, 8,647 Mbps in its 5 + 6 GHz
mode [24].
‡ The AP5060D's model description gives 20 or 70 degrees, as do its World SKU descriptions; its
Egypt and Israel SKU descriptions give 30 or 70 degrees [22].

### Wi-Fi 6, indoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX10000 [32] | AP5010 | 2.4 4×4 · 5 4×4 (160 MHz) · 6 4×4 (160 MHz) | 5/6 + sensor | 5GE RJ45, 2.5GE RJ45 | 802.3at | 25.5 | Omni | 0 to 50 | 5.2 | 802.15.4 (Thread), shared | USB 2.0, 2.5 W on 802.3bt |
| AX4800 ‡ [33] | AP3000, AP3000X | 2.4 2×2 · 5 2×2 (80 MHz) ‡ | 5 + 6 (6: 160 MHz) | 2.5GE RJ45, GE RJ45 | 802.3af | 13.9 ◊ | Omni (AP3000), External (AP3000X) | 0 to 50; AP3000X −20 to 55 | 5.2 | 802.15.4 (Thread), shared | USB on 802.3at † |
| AX3900 ‡ [34] | AP4000 | 2.4 2×2 · 5 2×2 (80 MHz) · 6 2×2 (160 MHz) | 2.4/5 + sensor | 2.5GE RJ45, GE RJ45 | 802.3at | 16.6 | Omni | 0 to 50 | 5.2; none on AP4000-1-WW | 802.15.4 (Thread), shared; none on AP4000-1-WW | USB 2.0, 2.5 W |

The AP5010 runs fully on 802.3at at up to 25.5 W without PoE-out or USB; 802.3bt enables 15.4 W
PoE-out on its second port and USB [32]. The AP3000 runs on 802.3af without USB and needs
802.3at for USB (17 W) [33]. The AP4000 runs fully on 802.3at (13.8 W without USB)
[34]. The AP4000 is end of sale announced, last order Apr. 15, 2027 [16].

† The AP3000 data sheet gives its power draw with and without USB but no USB port
specification [33].
‡ AP3000: the overview gives 4.8 Gbps, and the throughput table 2.4 Gbps for 6 GHz and 2.4 Gbps
for 5 GHz at 160 MHz; the radio specification gives HE20 to HE80 and 1,200 Mbps for 5 GHz, and
only one of the 5 and 6 GHz radios carries data with the 2.4 GHz radio [33]. AP4000: the
throughput table's total reads "3.9 Mbps"; the overview gives 3.9 Gbps [34].

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AX1600 [35] | AP302W | 2.4 2×2 · 5 2×2 (80 MHz) | Dual-5G; 2.4 GHz sensor | GE RJ45; 3 × GE downlinks with PoE-out; 2 pass-through ports | 802.3af | 12.4 | Omni | 0 to 40 | 5.1 | 802.15.4 (Zigbee) | USB 2.0, 2.5 W |

The AP302W runs its radios and ports fully on 802.3af or 802.3at; its downlinks get no PoE on
802.3af and a 12.5 W budget on 802.3at (24.9 W maximum draw) [35].

### Wi-Fi 6, outdoor

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth | IoT radios | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| AX10700 [36] | AP5050U, AP5050D | 2.4 4×4 · 5 4×4 (160 MHz) · 6 4×4 (160 MHz) | 5/6 + sensor | 5GE RJ45, 2.5GE RJ45 | 802.3at | 25.5 | Omni (AP5050U), Directional 30° or 70°, set in software (AP5050D) | IP67 | −40 to 60 | 5.2 | 802.15.4 (Thread), shared | None |
| — † [21] | AP360i, AP360e | 2.4 2×2 · 5 2×2 (80 MHz) | Dual-5G | 2 × GE RJ45 | 802.3af | 12.1 | Omni (AP360i), External (AP360e) | IP67 | −40 to 60 with solar load | Not stated | 802.15.4, shared | USB on 802.3at † |

The AP5050U and AP5050D run fully on 802.3at at up to 25.5 W without PoE-out; 802.3bt enables
15.4 W PoE-out on the second port [36]. Their 6 GHz radio works outdoors in the US under
AFC, and they have a GPS receiver [36]. The AP360i/e runs fully on 802.3af and needs
802.3at for USB [21].

† AP360i/e: HE rates 1,200 Mbps (5 GHz) and 574 Mbps (2.4 GHz), 1,774 Mbps together; the data
sheet names a USB port but gives no USB specification [21].

## Forwarding

**Cloud-managed access points** (Platform ONE 25.14.0) bridge the traffic themselves. Tunnels are
set in the *user profile*, so two groups of users on one SSID can take different paths [40].

| Mode | Client traffic | Use |
|---|---|---|
| Local, the default | From the access point into the VLAN of the user profile | Most sites |
| Tunnel Concentrator | GRE to a UCP appliance, IPsec optional | Guests to a DMZ, one client network across routed buildings |
| Standard GRE | To another vendor's tunnel endpoint | Integration only |
| Identity-based tunnel | GRE between access points of two places | Guest traffic without an appliance |
| Layer 3 roaming | GRE between access points, only while a client is away from its subnet | See [Roaming](#roaming) |

Source: [40].

**Tunnel Concentrator** [40]:

- **IPsec is off by default** and uses IKEv2 with a pre-shared key. The guide lists the models that
  support it: AP3000, AP3000X, AP4000, AP4020 series, AP4060 series, AP5010, AP5020 and AP5050. The
  AP302W, AP3020 series, AP3060, AP5022 series and AP5060 are not in the list.
- **Redundancy.** Two concentrators form a VRRP pair. An access point checks its tunnels every 3
  seconds and marks one inactive after 5 retries (defaults). The guide calls the changeover instant;
  measure it where voice uses the tunnel.
- **RADIUS can use the tunnel too,** also while the client traffic stays local. It needs an address
  pool on the concentrator and RADIUS servers entered by IP address, not by name.
- **Frame size.** The access points measure the path to the concentrator and report a mismatch, from
  IQ Engine 10.9.2 [19].
- **Keep ARP proxy on.** Without it, every ARP request crosses the tunnel and the air.

**Switch port for local traffic:** a trunk, with the management VLAN untagged and the client VLANs
tagged.

**IQ Controller** (10.21.01): set per VLAN, called a *topology* [41].

| Topology | Client traffic | Limits |
|---|---|---|
| Bridged@AP | Local | No blocking of traffic between clients of one SSID |
| Bridged@AC | Tunnel to the controller, and out of its port | Size the controller for the traffic; see [Access controllers](#access-controllers) |
| Fabric Attach | Local, and the access point asks the switch for the I-SID | One access point per switch port; no blocking between clients; always tagged |
| VXLAN | From the access point to one switch | ExtremeXOS X series only; 512 access points per switch; at least one router in between; 1,550 bytes on the whole path |
| GRE | To a Tunnel Concentrator or a third party's device, up to three per topology | No IPv6; changes over after 30 seconds without an answer |

Source: [41].

- **Encryption.** By default an IPsec tunnel protects control and data between access point and
  controller [41].
- **Do not plan new fabrics on the VXLAN topology.** Its list of switches has no Universal model
  [41].

## Roaming

The 802.11 mechanisms are in [wlan-roaming.md](../../techniques/wlan-roaming.md).

**Cloud-managed access points work it out among themselves** [40]. The access points of one *hive*
tell their neighbours which clients they serve and pass on the clients' keys (*roaming cache*). The
cloud is not involved.

| Move | What happens |
|---|---|
| Between access points with the client's VLAN | Address and session stay, no tunnel |
| To an access point in another subnet, with Layer 3 roaming on | The access points build a GRE tunnel. Address, login, keys, firewall sessions and QoS stay |
| The same, with Layer 3 roaming off | New address by DHCP |
| Between access points that tunnel to the same concentrator | Address stays |

Source: [40]; the last two rows follow from the forwarding.

**Layer 3 roaming needs** [40]:

- *Background scan* on, since the access points find each other over the air. Neighbours that cannot
  hear each other must be entered by hand.
- UDP port 3000 open between the management subnets of the access points.
- A look at entrances. An access point there can collect many tunnels; lower its *roaming threshold*
  so that others take them.

Use it for few moves between subnets, not as the design for a campus. Where users walk between
buildings all day, stretch the client VLAN over the fabric or use a Tunnel Concentrator.

**Fast roaming:**

| | Platform ONE 25.14.0 [40] | IQ Controller 10.21.01 [41] |
|---|---|---|
| 802.11r | An option, alone or within *Voice Enterprise*. **WPA2 only** | On by default with WPA3-Enterprise and its transition mode |
| 802.11k and 802.11v | Options of the same setting | 802.11k as an option; *Agile Multiband* on by default |
| Not together with 802.11r | 6 GHz and Wi-Fi 7 multi-link, since both need WPA3 | Wi-Fi 7 multi-link; WPA3-Enterprise 192-bit |
| Area | The hive | The mobility domain ID |

- **In the cloud, choose per SSID: 802.11r or 6 GHz.** Give voice handsets that depend on 802.11r a
  WPA2 SSID on 5 GHz of their own. On a WPA3 SSID the shared key cache is what remains; test it with
  the clients.
- **On the IQ Controller, choose per SSID: 802.11r or multi-link.** With release 10.21, Extreme has
  an open fault in which service can degrade during 802.11r roaming after the access points are
  upgraded (WOS-9191) [38]. Test voice before such an upgrade.
- **The roaming area of the IQ Controller is the site,** with up to 4,000 access points on a pair
  [41]. Several controllers can form a mobility domain; the topologies must then be the same on each
  [41].

## Wireless policy enforcement

The access point enforces the policy under both kinds of management.

| | Platform ONE: user profile [40] | IQ Controller: role [41] |
|---|---|---|
| Holds | VLAN, IP and MAC firewall, tunnel, QoS and rate limit, schedule | Default action, VLAN, rules, class of service |
| Rules match | Address, range, host name, port or application, IPv4 and IPv6 | MAC and IP address, host name, port, application |
| Chosen by | RADIUS attribute, key, or rules on MAC address, operating system, place and time | RADIUS `Filter-Id`, or a default role for clients before and after login |
| Order | Top to bottom | Top to bottom |
| Size | Up to 100 services in one rule; no limit on rules found | 256 rules in a role |

- **With Platform ONE Security** nobody writes user profiles by hand. It creates one for each
  policy, with firewall rules for the outbound direction, and assigns it by `Filter-Id` [42]. Its
  objects begin with `UZTNA_`; do not edit them. This does not work on an SSID with keys per user
  [42].
- **A change not yet deployed blocks it.** While Platform ONE Networking holds a configuration that
  has not been pushed, Platform ONE Security does not deploy its own changes [42]. Agree who
  deploys.
- **Clients among themselves.** The option *inter-station traffic* and the firewall action *drop
  traffic between stations* separate wireless clients; the second one across the whole hive [40]. A
  *Private Client Group* lets the devices of one person or room see only each other. It needs keys
  per user, which means WPA2 [40].
- **No group tag.** As on the wire, rules name the destination by address; see
  [extreme-campus-solution.md](extreme-campus-solution.md#wireless-policy-enforcement).
- **Blocked applications leak a little.** The IQ Controller guide says that the first packets of a
  flow pass until the application is recognized [41]. Block by address or name where nothing may
  pass.

## RF optimization

| | Platform ONE 25.14.0 [40] | IQ Controller 10.21.01 [41] |
|---|---|---|
| Name | ACSP, *Dynamic Channel Switching*, *SDR profile* | *Smart RF* |
| Decided by | Each access point, from its own scans | The controller, for a site and policy |
| Channel | At start; later in a time window, or when interference passes a threshold | At any time, with a hold time and a limit of connected clients |
| Power | Automatic between a floor and a maximum | Automatic between a minimum and a maximum |
| Channel width | Set by you | Set by you; reduced if rules forbid it. 320 MHz is not supported by Smart RF |
| Failed neighbour | Not described | Neighbours raise their power; needs four access points |
| Coverage hole | Not described | Power raised for weak clients |
| Too many 2.4 GHz radios | SDR profile moves a radio to 5 GHz, on models with that mode | *Select Shutdown* silences them; off by default |

- **A channel change drops clients** [40]. Set the time window to the night, and a client limit.
- **AI RRM** is named in the Platform ONE guide, without a description [40]; see [Open
  items](#open-items).

**Steering:**

- **Between bands.** Platform ONE steers between 2.4 and 5 GHz by a share you set [40]. On the IQ
  Controller this exists for Wi-Fi 6 and 6E models only [41]. Neither steers to 6 GHz; clients find
  it themselves.
- **Between access points.** Platform ONE can balance by airtime or client count, ignore weak
  clients, and send clients away by 802.11v when their signal or service level falls [40]. The IQ
  Controller can balance within a device group and disconnect weak clients [41]. Extreme warns that
  such limits can keep clients out [40]. Turn on one at a time.

**6 GHz at standard power (AFC):**

- **Models** in Platform ONE: indoor AP3020W, AP4020 series, AP4060 series, AP5020, AP5022, AP5060
  and AP5050; outdoor AP4060 series and AP5050 [40]. The IQ Controller also has the AP3000, AP3060,
  AP4000 and AP5010 [41].
- **The position decides.** Access points measure the distance to each other with FTM. At least four
  with a GPS position are needed on a floor, near windows, less than 20 m apart; every other one
  must reach three neighbours [40].
- **Under Platform ONE only the AP5050 can supply that position** (25.14.0) [40]. A floor at
  standard power therefore needs four of them, even if its other models have GPS. The IQ Controller
  also accepts a position from a phone app [41].
- **Without an approval** the radio falls back to low power. The AP4020FX has no fallback and its
  radio stays off [40]. The AP5050 needs its approval as well, since it has no low-power mode [40].

**Wi-Fi 7 multi-link:**

| | Platform ONE 25.14.0 [40] | IQ Controller 10.21.01 [41] |
|---|---|---|
| Models | AP3020 series, AP4020 series, AP4060 series, AP5020 | All Wi-Fi 7 models |
| Security | WPA3-Personal (SAE), no transition mode | WPA3-Personal and -Enterprise, also transition modes, and Enhanced Open |
| Also needed | 802.11k; 2.4, 5 and 6 GHz all on | 802.11r off; Windows 11 25H2 or later |

The cloud guide does not list the AP5022, AP5060 and AP3060, nor WPA3-Enterprise. Do not promise
multi-link for an 802.1X network under Platform ONE.

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

| | Platform ONE 25.14.0 [40] | IQ Controller 10.21.01 [41] |
|---|---|---|
| Target wake time | A setting of the radio profile; default not stated | On by default, Wi-Fi 6 and later |
| U-APSD | An option of the SSID | An option; the guide warns that it can disturb devices |
| DTIM period | Per SSID | Per radio |
| Energy Efficient Ethernet on the uplink | On the AP4020, AP4000, AP5020 and AP5060, as *Green Ethernet* | Wi-Fi 6E and later |

- **Access points do not sleep.** No function that turns radios off at quiet hours to save energy
  was found in either guide. An SSID schedule hides the network, not the radio.
- **Low PoE class.** On 802.3af the AP4020, AP4060, AP5020, AP5022 and AP5060 start but give no
  Wi-Fi service (IQ Controller) [41]. Plan 802.3at as the minimum for them.

## Location

The methods are in [indoor-location.md](../../techniques/indoor-location.md).

| What is located | Method | By | Accuracy stated |
|---|---|---|---|
| Wi-Fi clients, cloud | Signal strength, on the floor plan with path and density map | Platform ONE, *Wireless Client Tracking* [40] | None |
| Wi-Fi clients, on-premises | Signal strength, on the floor plan | IQ Controller, *Position Aware Services* [41] | None |
| Wi-Fi tags | Signal strength, sent to the vendor's server | AeroScout and Ekahau (both); Sonitor (IQ Controller only) [40], [41] | None |
| BLE tags | Reports of the tag's signal to your own server | Your application [40], [41] | — |
| A phone that measures its own distance | FTM (802.11mc), access point as responder | The phone; off until set on the SSID [40], [41] | None |

- **Wireless Client Tracking** needs Presence Analytics in the network policy, a floor plan and the
  positions of the access points. Its list of models does not have the AP3020 series and AP3060
  [40].
- **Layout, from the IQ Controller guide** [41]: three access points must hear a client at better
  than −75 dBm. Put them at the corners and along the walls first, 10 to 20 m apart, at one height,
  and all of one model.
- **Not found:** direction finding by BLE (AoA) and location by UWB. The AP5022 is only prepared for
  UWB [28]. For assets below room level, take a partner system with its own receivers.

## IoT

The radios per model are in [Access points](#access-points). A radio in the table does not mean that
the software uses it.

| Use | Platform ONE 25.14.0 [40] | IQ Controller 10.21.01 [41] |
|---|---|---|
| BLE beacon (iBeacon, Eddystone) | Yes | Yes |
| BLE scan, reports to a server | To the cloud or your URL | To your server by UDP or HTTP |
| Thread border router | AP5010 and AP5020 only | Not described |
| Zigbee gateway | Not described | Not described |
| Electronic shelf labels, by USB dongle | Vusion, Hanshow, Solum: AP4020, AP5010, AP5020 | Indoor models with USB |

- **Shelf labels on the AP3020 series** came with IQ Engine 10.9.1: Solum on all three models,
  Hanshow on the AP3020W [19]. The dongle needs 802.3at. The label server must not be behind NAT
  [40].
- **Thread and BLE exclude each other** on one access point; Thread wins [40]. Several access points
  form one Thread network with automatic takeover [40].
- **On the AP3020 series the IoT radio is off by default** and serves BLE only [40].
- **Zigbee.** Several data sheets name it, but neither guide describes a gateway for it. Do not
  offer Zigbee locks or sensors without a statement from Extreme.
- **Applications on the access point:** none are described.

## Service discovery (Bonjour gateway)

Under Platform ONE an access point can pass Bonjour announcements between VLANs, filtered by
service, VLAN group and place (*realm*, by default the building) [40]. One access point per network
does the work: set its priority to about 250 and choose a new model in a quiet area [40]. In
networks without neighbours in radio range, add them by hand, as for Layer 3 roaming.

## Security

The WLAN's part of the campus Security sections. The NAC side is in
[extreme-nac.md](extreme-nac.md#security), what spans products in
[extreme-campus-solution.md](extreme-campus-solution.md#security).

### Endpoint authentication

| | Platform ONE [40] | IQ Controller [41] |
|---|---|---|
| RADIUS client | Every access point | The controller |
| Transport | UDP, RadSec over TLS, or through the tunnel to a Tunnel Concentrator | UDP; RadSec is not in the guide |
| Methods | 802.1X, MAC address, both in turn | The same; both in turn with WPA2-Enterprise |
| Servers | Up to four in a group | Up to four, as failover or shared load |
| Without a server of your own | The user database in the cloud, or an access point as RADIUS server, also against Active Directory or LDAP | Its own list, or LDAP |
| No server answers | Not described; see [Open items](#open-items) | 802.1X: refused. MAC address: the *MBA Timeout Role*, else refused |

- **With your own RADIUS server** under Platform ONE, enter the management network of the access
  points, not a single address.
- **With Platform ONE Security,** MAC authentication uses PAP [40]. RadSec protects it on the way.
- **IQ Controller 10.21.01:** clients cannot join a WLAN whose AAA policy uses *Local Onboarding*
  with the method Local or Proxy RADIUS (XCC-9136) [38]. Use another AAA policy until it is fixed.

### Guest and BYOD onboarding

**Platform ONE** has three kinds of portal [40]:

| Portal | Logs in by |
|---|---|
| *Guest Access* | Account, voucher in bulk, one-time code by SMS or mail, approval by a sponsor, social account |
| On the access point | Terms only, self-registration, a RADIUS account, an external page, or a personal key sent to the guest |
| In the cloud, simple | Social account, or a PIN by mail for 1 to 24 hours |

- **Choose *Guest Access*** for visitors of a company, for the sponsor and the vouchers. It excludes
  the cloud NAC on that SSID [42].
- **On the access point:** a guest who has been away for more than an hour, by default, must register
  again [40].
- **IQ Controller:** portals of its own, or that of a NAC, also after an 802.1X login [41].
- **Where guests go.** A VLAN in a VRF of its own, or a tunnel to a Tunnel Concentrator in the DMZ;
  see [Forwarding](#forwarding).

### Infrastructure device authentication

- **IQ Controller:** the access point logs in to its switch port with a certificate or with PEAP
  [41]. A new one has neither, so the port must let it reach the controller first.
- **Platform ONE:** no such setting was found in the guide (25.14.0) [40]. Use MAC authentication;
  see [extreme-campus-solution.md](extreme-campus-solution.md#infrastructure-device-authentication).

### WLAN security

The WPA3 modes are explained in [wlan-security.md](../../techniques/wlan-security.md).

| Use | Platform ONE [40] | IQ Controller [41] |
|---|---|---|
| Staff | WPA3-Enterprise, with a transition mode | The same |
| Highest security | WPA3-Enterprise 192-bit, from IQ Engine 10.8r5 | The same; external RADIUS only, no 802.11r |
| Shared password | WPA3-Personal, with a transition mode | The same, named *WPA3-Compatibility* |
| Key per device (PPSK) | **WPA2 only** | None described |
| Guests | Enhanced Open **at 6 GHz**; see [Open items](#open-items) | Enhanced Open on all bands, with an automatic second network for older devices |

- **At 6 GHz** only WPA3 and Enhanced Open exist, without transition modes.
- **Protected management frames** come with WPA3, optional in the transition modes. With WPA2 they
  are off by default in the cloud [40].
- **Beacon protection** in the cloud: AP4020 and AP5020 only [40].

**Keys per device** (*PPSK*) [40]:
- **Kept in the cloud or on the access points.** Keep them on the access points where devices must
  join without the internet.
- **Clients per key:** 1 to 15, or no limit.
- **Bound to the device:** an access point with a fixed address, one per site, remembers up to five
  addresses per key. If it fails, new devices cannot be bound; plan its place.
- **Wrong keys:** 10 failures in 7 minutes lock the device out for 30 minutes.
- **WPA2 only,** so not at 6 GHz or for Wi-Fi 7.
- **Not with the cloud NAC** on the same SSID [42].

**First-hop security on the access point** [40]:
- ***DHCP Shield*** is on by default: clients cannot act as a DHCP server.
- ***ARP Shield*** is off by default. It does not suit clients with fixed addresses.

**Foreign access points:**

| | Platform ONE [40] | IQ Controller [41] |
|---|---|---|
| Function | WIPS (*AirDefense Essentials*) on Wi-Fi 6 and later; an external AirDefense server can be named | An AirDefense server, or *AirDefense Base* on the controller, without charge |
| Found | By maker, SSID and encryption; whether it is on your wired network | By the server |
| Own radio for it | AP4020, AP4060, AP5020, AP5022, AP5060 | AP4020, AP4060, AP5022, AP5060; others give up a radio or share one |
| Blocking | By hand or automatic, up to 4 hours by default | By the server |

- **6 GHz is not watched** by the extra radio of the AP5020, AP5022 and AP5060 in the cloud. That of
  the AP4020 and AP4060 covers all three bands [40].
- **How many sensors.** On the IQ Controller, *Auto Sensor* uses one access point as sensor for
  every three that serve clients [41].
- **Automatic blocking** only for access points on your own wired network; Extreme warns of the
  rules against blocking Wi-Fi [40]. Get legal approval first.
- **Clients with protected management frames** ignore forged disconnects
  ([wlan-security.md](../../techniques/wlan-security.md)), so find the switch port and close it.

### Threat containment

- **Lock-out** after repeated wrong keys, in the cloud [40].
- **Block list:** in the NAC ([extreme-nac.md](extreme-nac.md#threat-containment)); the IQ
  Controller has one of its own [41].
- **By rule:** the firewall of the access point drops traffic by address, name and application; see
  [Wireless policy enforcement](#wireless-policy-enforcement).
- **Traffic inspection** for attacks is not a function of the access points in the guides read.

## Application experience

The access points' part. The class model is in
[extreme-campus-solution.md](extreme-campus-solution.md#classification-and-marking).

### Application recognition

| | Platform ONE | IQ Controller |
|---|---|---|
| How | *Application Visibility and Control*: reads the content of the traffic; turned on in the network policy [40] | Reads the content of the traffic, in the access point [41] |
| Shows | Applications with traffic, clients and users [40] | Applications per site, access point and role [41] |
| Acts | Firewall rules; class of service in a classifier map, up to 100 services at a time [40] | Allow, deny, rate limit, class of service, by application or group [41] |
| Own applications | Yes | By a pattern of the host name, up to 64 characters [41] |

**The first packets of a flow always pass** before the access point knows the application [41].
Short flows can escape a rule that denies.

### Classification and marking

**Platform ONE** [40]:

- **A classifier map puts traffic into one of eight classes.** The first match wins, in this order:
  service or application, address maker (MAC OUI), SSID, then the incoming mark (802.1p, DSCP or
  802.11e).
- **A marker map sets the mark on the way out,** 802.1p or DSCP. With both on, only DSCP takes
  effect. The Wi-Fi priority is always set.
- **One map of each kind per network policy.**
- **The default tables are only in the portal.** Read them there and check DSCP 46, 34 and 26 before
  the rollout.

**IQ Controller** [41]: a table per WLAN from each DSCP to one of eight service classes; a role or
rule can set priority and DSCP.

**The switch must trust the mark.** On Fabric Engine an Auto-sense port overrides it by default; see
[campus-switch.md](campus-switch.md#classification-and-marking).

### Queuing and scheduling

| Class in Platform ONE | Number | Default treatment [40] |
|---|---|---|
| Network Control | 7 | Strict |
| Voice | 6 | Strict |
| Video | 5 | Weighted |
| Controlled | 4 | Weighted |
| Excellent Effort | 3 | Weighted |
| Best Effort 1 | 2 | Weighted |
| Background | 0 | Weighted |

The guide speaks of eight classes and lists these seven [40].

- **Air is shared by time** (*Dynamic Airtime Scheduling*): fast clients finish sooner, slow ones do
  not hold them up [40]. On the IQ Controller it is an option, *Airtime Fairness* [41].
- **Queues only toward the air.** The access point does not queue toward the switch [40].
- **Rate limits** per client and per user profile, 0 to 2,000 Mbps [40]. The limit for a profile
  counts per access point.
- **Admission control for calls,** in the cloud: when on, half of the air time is reserved for
  voice, and 20 percent of that for clients that roam in [40]. By WMM on an SSID, it only suits
  clients that ask for admission; the IQ Controller downgrades the voice of others [41].
- **Client SLA:** a target rate per user profile; the access point logs a client below it, gives it
  more air time, or both [40].
- **SCS and MSCS** are not mentioned in the guides of Platform ONE (25.14.0) and the IQ Controller
  (10.21.01) [40], [41].

### Application policy

Maps and rates belong to the network policy and the user profile, so a user's class follows the
login on the same SSID. See [extreme-platform-one.md](extreme-platform-one.md#application-policy).

## Open items

Extreme's documents do not state these, or state them in two ways; they stay marked until a
document or a test settles them.

- **Rate class from per-radio rates (†).** The AP4020, AP3020, AP3020W, AP4060, AP3060 and
  AP360i/e data sheets give no aggregate rate [29], [23], [30], [31],
  [24], [21].
- **AP5020 and AP5022 rate (‡).** "Up to 20 Gbps" against per-radio maxima that add up to 18.5
  Gbps, with no rate for the dual-band modes [18], [28]; the AP5060, with the same
  radios, gives 22.9 Gbps in dual-5G or dual-6G [22].
- **AP3000 rate and 5 GHz width (‡).** The throughput table and the radio specification disagree
  [33].
- **AP4000 throughput table (‡).** "3.9 Mbps" in the table, 3.9 Gbps in the overview [34].
- **802.3at on the AP5020, AP5022 and AP5060.** The data sheets give the draw on 802.3at but not
  what it cuts beyond PoE-out and USB [18], [28], [22]; the IQ Controller power
  profile for the AP5020 gives a 1 Gbps uplink [15]. Check the per-model power profiles in
  the OS documentation, or measure, before feeding them from 802.3at ports.
- **Draw above the PoE class (◊).** The AP3020, AP3060 and AP3000 run on 802.3af at a maximum
  draw of 13 W, 13 W and 13.9 W, above the 12.95 W an 802.3af device receives [23],
  [24], [33], [27]. Plan 802.3at ports for them until a test shows otherwise.
- **AP3020W on 802.3af (‡).** "Operational" rather than "fully operational", at up to 14.5 W
  [30].
- **AP5060D antenna angles (‡).** 20 or 70 degrees against 30 or 70 degrees [22].
- **USB on the AP3000 and AP360i/e (†).** No port specification [33], [21].
- **AP360i/e Bluetooth version.** Not stated [21].
- **AP3020 series in the cloud.** IQ Engine 10.9.2a leaves them out [19]; the Platform ONE device
  support table gives IQ Engine 10.9.2 for them [20]. The Platform ONE user guide (25.14.0) says
  that cloud management does not support the AP3020, AP3020X and AP3020W, and in a table of the same
  chapter that it does [40]. Two release notes point to support: IQ Engine 10.9.2 lists the AP3020W as
  supported [45], and Platform ONE 25.14.0 corrects faults in configuring the AP3020 [20]. **Have
  Extreme confirm it before an order for a cloud-managed site.**
- **AP4000U-WW and AP5010U-WW.** The IQ Controller list names them [15]; the AP4000 and AP5010
  data sheets do not [34], [32]. They are not listed until a data sheet or product page
  describes them.
- **AI RRM.** The Platform ONE guide (25.14.0) names it once, as something that turns background
  scanning on [40]. What it decides, where it runs and which subscription it needs is not described.
  A skill of the assistant called *Talk to RRM*, announced in Sep. 2026 [43], is not among the four
  in its guide (10.2.0) [44].
- **802.11r on WPA3 in the cloud.** The guide limits 802.11r to WPA2 [40]. Check newer releases
  before planning voice on 6 GHz.
- **Fabric Attach under Platform ONE.** The guide lets you enter VLAN and I-SID pairs in a profile,
  and says in the same chapter that the access points do not set such pairs on the switch [40]; see
  [extreme-campus-solution.md](extreme-campus-solution.md#fabric-wireless).
- **Multi-link on the AP5022, AP5060 and AP3060 in the cloud,** and with WPA3-Enterprise. Not in the
  guide's list [40].
- **Default of target wake time in the cloud.** Not stated [40].
- **Location accuracy.** Neither guide states one [40], [41].
- **Enhanced Open at 2.4 and 5 GHz in the cloud.** The guide (25.14.0) offers it for 6 GHz only, and
  describes a transition mode with a second, hidden network for the lower bands [40]. Try it on one
  SSID
  before promising encryption to guests.
- **What an access point does without a RADIUS server in the cloud design.** Not stated [40]; see
  [extreme-campus-solution.md](extreme-campus-solution.md#open-items).
- **AirDefense Essentials.** On by default in the WIPS policy, while another page of the same guide
  asks
  for a *Guest Manager* on the site first [40]. Check in a trial account which one holds.
- **The AP5020 as sensor.** The Platform ONE guide gives it a fourth radio for scanning [40]; the IQ
  Controller guide says that a client radio is converted [41].
- **Distance to the IQ Controller.** No limit for the delay between access point and controller was
  found in its guides.

## References

[1] "Wi-Fi Access Points," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points (accessed 2026-12-05). Verification: the result list is drawn by a search widget (Coveo) and needs a browser; it showed "Results 1-12 of 15": AP3000, AP3020, AP3020W, AP302W, AP305C and AP305CX, AP360i and AP360e, AP3060, AP4000, AP4020, AP4060, AP5010, AP5020, AP5022, AP5050U, AP5060. Each product page is `https://www.extremenetworks.com/products/wi-fi-access-points/<universal-aps-indoor|universal-aps-outdoor|nonuniversal-aps-outdoor>/<model>` with a "View Data Sheet" link; the site map (https://www.extremenetworks.com/sitemap.xml) also keeps pages of off-sale models (AP310i/e, AP410i/e, AP410C, AP460i/e, AP460C).

[2] "End of Sale and End of Service Life," Extreme Networks. [Online]. Available: https://www.extremenetworks.com/support/end-of-sale-and-end-of-support-products (accessed 2026-12-05). Verification: the table of notices, wireless rows (product lines AH, Smart OmniEdge Wireless, AP4000 Series, WiNG Wireless, ExtremeWireless, ExtremeCloud IQ Controller); the notice PDFs are linked from each row.

[3] "Update to End-of-Sale Announcement for Wireless Access Point AP305C," Extreme Networks, Oct. 15, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/801b46c79c454dc98e1e81606a3f2a1a?v=58a62f88 (accessed 2026-12-05). Verification: Affected Product SKUs (AP305C and AP305C-1 SKUs, EOS 11/15/2025); Replacement Product SKUs (AP3000-WW, -IL, -EG).

[4] "End-of-Sale Announcement for Wireless Access Point AP305CX," Extreme Networks, Apr. 28, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/d1444fba23cd4a03a7a3b0d868b6972a?v=9233401b (accessed 2026-12-05). Verification: Affected Product SKUs (AP305CX-CAN, -FCC, -IL, -WR, EOS 10/28/2025).

[5] "Update to End-of-Sale Announcement for Wireless Access Point AP410C, AP410i and AP410e," Extreme Networks, Oct. 15, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/647ce5c9a7494581bf2323a1db70ce17?v=5176a30d (accessed 2026-12-05). Verification: Affected Product SKUs (EOS 2/15/2026); Replacement Product SKUs (AP4020-WW, AP4020X-WW, AP4020-IL, AP4020-EG).

[6] "End-of-Sale Announcement for Wireless Access Point AP310i & AP310e," Extreme Networks, Nov. 25, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/fd8e44972c774e18956a1cc6f28ea4d5?v=8a1c103b (accessed 2026-12-05). Verification: Affected Product SKUs (AP310i and AP310e SKUs, EOS 5/25/2026).

[7] "End of Sale Announcement for Wireless Access Point – AP460i and AP460e," Extreme Networks, Mar. 25, 2025. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/5b0de2988736499f881c541824eb9442?v=154d1bd8 (accessed 2026-12-05). Verification: Affected Product SKUs (AP460i EOS 3/25/2025, AP460e EOS 9/24/2025).

[8] "End-of-Sale Announcement for Wireless Access Point AP460C, AP460S6C and AP460S12C," Extreme Networks, June 9, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/cba5ac6ea7e3493f9c69aac5b022364b?v=b3717cbe (accessed 2026-12-05). Verification: Affected Product SKUs (EOS 11/25/2026); Replacement Product SKUs for AP460C (AP4060-WW), AP460S6C and AP460S12C (AP4060X).

[9] "End-of-Version-Maintenance Announcement for ExtremeWireless WiNG 7 Software," Extreme Networks, June 3, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/EOVM-Wireless-Wing-7-Software?v=ef2c7293 (accessed 2026-12-05). Verification: first paragraph (EOVM 10/3/2026; migrate to ExtremeCloud IQ or ExtremeCloud IQ Controller); controller and AP tables.

[10] "Update to End of Sale Announcement for ExtremeWireless WiNG NX5500 & NX7500," Extreme Networks, June 26, 2023. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/0cd33c8f393a4070949a0f99759f66f5?v=13c45815 (accessed 2026-12-05). Verification: Affected Product SKUs (NX-5500, NX-7510, NX-7520, NX-7530, EOS 7/15/2024); Replacement Products (CX-WiNG on UCP 4120C, or VX-9000).

[11] "Update to End-of-Sale Notification Announcement for VX9000 and CX9000 (CX-WiNG)," Extreme Networks, Sep. 24, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/EOS-ExtremeWireless-WiNG-VX9000-CX9000?v=18ef2032 (accessed 2026-12-05). Verification: Affected Products and Key milestones (VX-9000 and CX-WiNG licences, EOS 10/3/2024, EOSL 10/3/2026; replacement XIQ or XIQ-C).

[12] "End-of-Sale Notification for ExtremeCloud IQ Controller Hardware Appliance E1120 [30137]," Extreme Networks, May 29, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/ae69133177f24ed9a0c3c785c0eb7bc2?v=e6889af4 (accessed 2026-12-05). Verification: Affected Products and Key Milestones (EOS 10/31/2024); Replacement Products (1130C with XIQ-CACT-APP for ExtremeCloud Edge).

[13] "End of Sale Announcement for ExtremeCloud IQ Controller Appliance E2122-1," Extreme Networks, Oct. 8, 2024. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/3e2b10da373f48efa7fd17ec42254de3?v=8132c0e5 (accessed 2026-12-05). Verification: Affected Products and Key Milestones (EOS 4/15/2025); Replacement Products (2130C with XIQ-CACT-APP).

[14] "End-of-Sale Notification E3120-1 and E3125 Controllers and accessories," Extreme Networks, Mar. 31, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/fb4a532c78484965ab2a229b1b1b4aad?v=6b142e0d (accessed 2026-12-05). Verification: table of part numbers (E3120-1 and E3125, EOS 10/15/2026, EOSL 10/15/2031; replacement 3150C UCP with CE3000 ExtremeCloud Edge, XIQ-CACT-APP activation code).

[15] "ExtremeCloud IQ Controller v10.20.01.0029 Release Notes," 9041228-00 Rev. AA, Extreme Networks, Sep. 11, 2026. [Online]. Available: https://documentation.extremenetworks.com/ExtremeCloud_IQ_Controller_10_20_01_0029_Release_Notes.pdf (accessed 2026-12-05); index of releases: https://supportdocs.extremenetworks.com/support/release-notes/product/extremecloud-appliance/. Verification: overview (CE1000, CE2000, CE3000 applications on UCP 1130C, 2130C, 3150C and the appliances they replace; VE6120 and VE6125 capacities; Nutanix AHV); new features (AP5020 802.3at power profile with 1 Gbps uplink, XCC-7847); "Supported Controller Applications and Appliances, Access Points, and Switches" (applications, appliances and AP SKUs with image names).

[16] "Update to End-of-Sale Notification for Wireless Access Point AP4000-WW," Extreme Networks, Aug. 4, 2026. [Online]. Available: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/a6c24e7e63be4d90b0e9fbc11e31f6fc?v=96bc60fe (accessed 2026-12-05). Verification: Affected Product SKUs (AP4000-WW, AP4000-IL, AP4000-1-WW, EOS 4/15/2027, updated from the April 2026 notice); Replacement Product SKUs (AP4020-WW, AP4020-IL).

[17] "Extreme Multi-Beam Wireless: Smarter Coverage for Modern Venues," solution brief, Extreme Networks. [Online]. Available: https://www.extremenetworks.com/resources/solution-brief/extreme-multi-beam-wireless (accessed 2026-12-05). Verification: page text (high-capacity, precision Wi-Fi for venues; capacity aligned to user density).

[18] "AP5020: Flexible, Highly Secure and Cloud-Managed Wi-Fi 7 Access Point," data sheet, Extreme Networks, PDF dated July 10, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap5020 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/b441c2ee9d24460f8412f12c1dc04426?v=1e570430) (accessed 2026-12-05). Verification: Highlights (five-radio design, operational modes, power); overview ("up to 20 Gbps"); Universal Hardware (persona selected at startup or changed later); Security (Fabric-enabled switch); Product Specifications: 802.11be rates and widths, Dual IoT Radios, Interfaces, Power Options; Environmental.

[19] "General Release Information for Release 10.9.2a (10.9.2.1)," Extreme IQ Engine v10.9.2a Release Notes, Extreme Networks, Oct. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme%20IQ%20Engine%20v10.9.2a%20(10.9.2.1)%20Release%20Notes/Extreme_IQ_Engine/topics/general_release_information_container.shtml (accessed 2026-12-05). Verification: "Hardware Platforms Support" list (AP3060 not in the 10.9.2 list); "Management Platforms Supported" (ExtremeCloud IQ and Extreme Platform ONE Networking 25.14.0 and later; Classic and New); "Release 10.9.1 New Features" (shelf label dongles on the AP3020 series); "Release 10.9.2 New Features" (MTU detection, RADIUS over the tunnel).

[20] "Extreme Platform ONE Networking v25.14.0-331 Release Notes," Extreme Networks, Sep. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_331_Release_Notes.pdf (accessed 2026-12-05). Verification: Device Support Information, Table 4 (ExtremeCloud Edge on UCP 1130C, 2130C, 3150C, 3160C, 4120C) and Table 5 "Required Firmware Versions for Universal Hardware Access Points" (latest, recommended sustaining and minimum IQ Engine release per model; AP3020/W/X row).

[21] "AP360i/e: Wi-Fi 6 (802.11ax) Outdoor Access Point," data sheet, Extreme Networks, PDF dated Jan. 3, 2024. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/nonuniversal-aps-outdoor/ap360i-and-ap360e ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/6d28f7527fd0462db66e24ad571c6f25?v=3a022810) (accessed 2026-12-05). Verification: Highlights (fully functional over 802.3af; USB needs 802.3at; IP67); Smart Management Choices (Extreme Campus Controller, with ExtremeCloud IQ used in conjunction with it); Product Specifications: 802.11ax rates and widths, Interfaces, Power, Radios (BLE and IEEE 802.15.4), Antennas, Environmental; Ordering Information (Dual 5G).

[22] "AP5060 Series Data Sheet," Extreme Networks, PDF dated Oct. 24, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-outdoor/ap5060 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/AP5060-SERIES-DATA-SHEET?v=d8bf004a) (accessed 2026-12-05). Verification: Highlights (Platform ONE and ExtremeCloud IQ marked "*Support available in future release"; operational modes; full functionality with 802.3bt, required functionality with 802.3at); Models to Suit Customer Needs (AP5060U, AP5060D 20/70 degree); Wi-Fi 7 Enhanced Capacity tables (Total 18.5 Gbps; dual 5 GHz or dual 6 GHz Total 22.9 Gbps); Product Specifications: Interfaces, Power Options, Environmental; Ordering Information (AP5060D World SKU "20 or 70 degrees", -EG and -IL "30 or 70 degrees").

[23] "AP3020 Series Access Points," data sheet, Extreme Networks, PDF dated Dec. 3, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap3020 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/ap3020-series-access-points?v=0901f476) (accessed 2026-12-05). Verification: Highlights (dual-radio design, "**AP3020 only" for 2.4 + 6 GHz); Models to Suit Customer Needs (AP3020, AP3020X); Network Management Flexibility (Platform ONE, ExtremeCloud IQ and ExtremeCloud IQ Controller); Product Specifications: 802.11be rates and widths, IoT radios, Interfaces, Power (802.3af and 802.3at statements and draw), Environmental.

[24] "AP3060: Enterprise Wi-Fi 7 Weatherized Access Point," data sheet, Extreme Networks, PDF dated Nov. 25, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-outdoor/ap3060 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/15191d1c55ba4592b326d7622082e190?v=855c7eff) (accessed 2026-12-05). Verification: Highlights ("Managed with Extreme Platform ONE, ExtremeCloud IQ, and ExtremeCloud IQ Controller"; full functionality with 802.3af; IP67); Product Specifications: 802.11be rates and widths, IoT radios, GPS, Interfaces, Power Options, Environmental (with solar load).

[25] "ExtremeCloud IQ Controller," data sheet, Extreme Networks, PDF dated Aug. 1, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-management/extremecloud-iq-controller/extremecloud-iq-controller (data sheet: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/6641220e4ac44166b6941d2066784304?v=3f71aa0b) (accessed 2026-12-05). Verification: "ExtremeCloud IQ Controller Virtual" table (Small, Medium, Large, X-Large: APs standalone and per pair, users, hardware, maximum throughput by host); "ExtremeCloud IQ Controller on ExtremeCloud Edge" table (CE1000, CE2000, CE3000: AP and end-system capacity standalone and HA, throughput open/encrypted); activation key ordering.

[26] "Universal Compute Platform," data sheet, Extreme Networks, PDF dated Aug. 15, 2025. [Online]. Available: https://www.extremenetworks.com/products/universal-compute-platform/universal-appliances/universal-compute-platform (data sheet: https://extr-p-001.sitecorecontenthub.cloud/api/public/content/0cfd6c9456c6474595a9059ecefff618?v=525acdf9) (accessed 2026-12-05). Verification: platform list (1130C, 2130C, 3150C for self-orchestrated ExtremeCloud Edge); hardware tables "Universal Compute Platform 1130C", "2130C", "3150C/3160C" (Data Ports, Management Ports); ordering (3160C "ExtremeCloud Edge - Managed").

[27] IEEE Standard for Ethernet, IEEE Std 802.3-2022, IEEE, 2022. [Online]. Available: https://standards.ieee.org/ieee/802.3/10422/. Clause 33 (Type 1 PD power 12.95 W, Type 2 PD power 25.5 W) and Clause 145 (Type 3 Class 5 PD power 40 W).

[28] "AP5022 Series Access Points," data sheet, Extreme Networks, PDF dated Nov. 5, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap5022 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/AP5022-Series-Access-Points?v=8648155d) (accessed 2026-12-05). Verification: Highlights (quad-radio design, operational modes, power); overview ("up to 20 Gbps"); Models to Suit Customer Needs (AP5022, AP5022S6D 60° directional, AP5022FX external antennas, −20 °C to 50 °C); Product Specifications: 802.11be rates and widths, IoT radios and UWB, Interfaces (MACsec on ETH0), Power Options, Environmental; Ordering Information notes (AP5022FX internal 6 GHz LPI outside the US and Canada).

[29] "AP4020: Flexible, Highly Secure and Cloud-Managed Wi-Fi 7 Access Point," data sheet, Extreme Networks, PDF dated Oct. 5, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap4020 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/6c4cd97dc1db45478295b8f74d2c6c82?v=3b7b171f) (accessed 2026-12-05). Verification: Highlights (quad-radio design, operational modes, fully functional with 802.3at); Models to Suit Customer Needs (AP4020, AP4020X, AP4020FX: antennas, temperature, US and Canada only); Product Specifications: 802.11be rates and widths, Dual IoT Radios, Interfaces, Power Options, Environmental.

[30] "AP3020W: Compact, Wall Mount Wi-Fi 7 Indoor Access Point," data sheet, Extreme Networks, PDF dated Oct. 28, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap3020w ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/2697cb28f05f431785553ccfbc2e55a3?v=574afaf7) (accessed 2026-12-05). Verification: Product Specifications: 802.11be rates and widths, IoT radios, Interfaces (ETH0 to ETH3, pass-through ports, USB), Power (802.3af, 802.3at and 802.3bt statements and input power), Environmental.

[31] "AP4060 Series Data Sheet," Extreme Networks, PDF dated Nov. 5, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-outdoor/ap4060 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/AP4060-Series-Data-Sheet?v=f6f4fd50; the page's first PDF link is the AirDefense data sheet) (accessed 2026-12-05). Verification: Highlights (quad-radio design, operational modes, full functionality with 802.3at, IP67); Models to Suit Customer Needs (AP4060, AP4060X, GPS for AFC); Product Specifications: 802.11be rates and widths, IoT radios, Interfaces, Power Options, Environmental.

[32] "AP5010: Wi-Fi 6E Tri-Radio Indoor Access Point," data sheet, Extreme Networks, PDF dated July 13, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap5010 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/8bf44e62c25d42618aa22536bba23f99?v=a06771e3) (accessed 2026-12-05). Verification: overview ("up to 10 Gbps"); throughput table (Total 10 Gbps); Product Specifications: 802.11ax rates and widths, IoT Radio, Interfaces, Power Options, Environmental; Ordering Information (AP5010-WW, AP5010-IL).

[33] "AP3000/X: Wi-Fi 6E Dual-Radio Indoor Access Point," data sheet, Extreme Networks, PDF dated Aug. 25, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap3000 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/683d99cb0cda4cb0b1c7f35275426fb6?v=d986f7fb) (accessed 2026-12-05). Verification: overview ("up to 4.8 Gbps"); throughput table (5 GHz and 6 GHz at 160 MHz, 2.4 Gbps each); Product Specifications: 802.11ax rates and widths (HE20/HE40/HE80 for 5 GHz), IoT Radio, Interfaces, Power (802.3af without USB, 802.3at with USB), Environmental (AP3000X −20 °C to 55 °C).

[34] "AP4000: Wi-Fi 6E Tri-Radio Indoor Access Point," data sheet, Extreme Networks, PDF dated July 15, 2026. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap4000 ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/eed08dd25a624526b6e54ec7dce071de?v=dea43a99) (accessed 2026-12-05). Verification: overview ("up to 3.9 Gbps"); throughput table (Total "3.9 Mbps"); Product Specifications: 802.11ax rates and widths, IoT Radio, Interfaces, Power Options, Environmental; Ordering Information (AP4000-1-WW non-BLE SKU).

[35] "AP302W: Enterprise-grade, Indoor Wallplate, 802.11ax Wi-Fi 6 Dual-Radio 2x2:2 Access Point and Switch," data sheet, Extreme Networks, PDF dated Aug. 20, 2025. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-indoor/ap302w ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/cf7c325d08ed4ac0aeb1a5ce202ce249?v=be2994a7) (accessed 2026-12-05). Verification: overview ("up to 1.6 Gbps"; BLE and Zigbee); Radio Modes; Product Specifications: Interfaces, Power Consumption and Power Options (802.3af and 802.3at statements, downlink budget), Antennas (BLE 5.1, Zigbee/IEEE 802.15.4), Environmental.

[36] "AP5050U/D: Wi-Fi 6E Tri-Radio IP67-Rated Outdoor Access Point," data sheet, Extreme Networks, PDF dated Aug. 20, 2025. [Online]. Available: https://www.extremenetworks.com/products/wi-fi-access-points/universal-aps-outdoor/ap5050u ("View Data Sheet": https://extr-p-001.sitecorecontenthub.cloud/api/public/content/7a8cb89e2bc24bc88df63840a50fca74?v=6055d624) (accessed 2026-12-05). Verification: overview (6 GHz outdoors in the US with AFC; "up to 10 Gbps"); throughput table (Total 10.7 Gbps); Product Specifications: 802.11ax rates and widths, IoT Radio, GPS, Interfaces, Power Options, Environmental; Antenna Gain Matrix (AP5050D 30 and 70 degrees); Ordering Information.

[37] "End-of-Sale Announcement for Wireless Access Point AP360i and AP360e," Extreme Networks, Dec.
    16, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/803584f1d1c44473a05d5a6dc050ef1a?v=2dccf054
    (accessed 2026-12-24). Verification: Affected Product SKUs (EOS 04/15/2027, EOSL 04/15/2032);
    Replacement Product SKUs.

[38] "ExtremeCloud IQ Controller v10.21.01.0022 Release Notes," 9041316-00 Rev. AA, Extreme
    Networks, Dec. 8, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud_IQ_Controller_10_21_01_0022_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "Introduction" (capacity per model); "Enhancements in
    10.21.01.0022"; "Supported Controller Applications and Appliances, Access Points, and Switches";
    "Network Management Software Support"; "Known Restrictions and
    Limitations" (WOS-9191, XCC-9136).

[39] "Extreme Tunnel Concentrator," data sheet, Extreme Networks, Sep. 18, 2025. [Online].
    Available: https://www.extremenetworks.com/products/tunnel-concentrator (accessed 2026-12-24).
    Verification: data sheet "Deployment/Scaling", "Performance" and "Ordering Information".

[40] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Unified Login Page"; "Extreme Agent ONE Coworker"; "CAPWAP
    Connection"; "Onboarding to Extreme Platform ONE Networking"; "Adding Controllers and Appliances
    for Locally Managed Devices"; "Universal Compute Platform Support"; "Extreme Tunnel Concentrator
    Support"; "Configure Fabric Settings"; "Configuration | Third-Party Management"; "VIQ
    Management"; "Integrations"; "AFC Overview" to "AP Placement for AFC"; "Diagnostics CLI
    Commands" (DNXP, roaming cache); "Configure Neighboring Devices"; "Configure User Profile
    Security"; "Configure User Profile Traffic Tunneling"; "Customize Voice Enterprise Options";
    "Settings for Multi-Link Operation"; "Electronic Shelf Labels"; "IoT Profiles"; "Fabric Attach";
    "Configure Wired Interfaces for an AP Template" (Green Ethernet); "Configure Radio Profiles";
    "Configure Hives"; "Configure Bonjour Gateway Settings"; "Configure Location Servers";
    "Configure Tunnel Concentrator Services"; "Configure Tunnel Policies"; "Configure a Private
    Client Group"; "Enable Wireless Client Tracking" (supported devices); "SSID Usage in Standard
    Wireless Networks"; "Transition Mode Overview"; "Configure Private Pre-Shared Key SSID
    Authentication"; "Captive Web Portals"; "External RADIUS Server Settings"; "Configuration |
    Guest Access"; "Unlock Users"; "WIPS Policy Settings"; "Configure WIPS Policies"; "Fourth Radio
    Dedicated Sensor Support"; "Configure Management Options" (ARP Shield, DHCP Shield); "Quality of
    Service"; "Classifier Maps"; "Configure Marker Maps"; "Configure Rate Control & Queuing";
    "Configure User Profile QoS"; "Configure User Profile Client SLA"; "System Settings Management
    Options"; "Configure Device Data Collection and Monitoring Options"; "Add Devices Manually"
    (AP3020 series).

[41] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Sites Overview"; "Centralized Site"; "Position Aware
    Services"; "Position Aware Deployment"; "Band Steering"; "Multi-Link Operation"; "Advanced AP
    Radio Settings"; "IoT Profiles"; "RTLS Settings"; "Advanced Configuration Profile Settings"
    (Secure Tunnel, Client Balancing); "Session Persistence"; "Configure RF Management"; "Select
    Shutdown Settings"; "AP Feature Restrictions in Low Power Mode"; "Settings for WPA3–Enterprise";
    "Advanced Network Settings"; "Supported APs for AFC in Canada and the United States";
    "Configuring Roles"; "VLANs" (topologies); "Availability"; "Configure Mobility Settings"; "WLAN
    Service Settings" (Table 120); "Privacy Settings — WPA3"; "AP Certificates"; "AirDefense Profile
    Settings"; "ADSP Support on APs"; "AirDefense Base Application"; "Default Groups Provided with
    Your Installation"; "Application (Layer 7) Rules"; "Custom Application Settings"; "Configuring
    DSCP Classification"; "Class of Service"; "Admission Control"; "Airtime Fairness Mode".

[42] "Extreme Platform ONE Security v26.11.10 User Guide: Identity-Based Secure Access Configuration
    and Integration," 9041338-00 Rev AD, Extreme Networks, PDF modified Dec. 15, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme%20Platform%20ONE%20Security%20v26.11.10%20User%20Guide/downloads/Extreme_Platform_ONE_Security_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Onboarding | Wireless Guidelines" (no PPSK or
    Guest Essentials on the same SSID).

[43] "Extreme Delivers Industry's First Proactive, Context-Aware AI Agent for Networking," press
    release, Extreme Networks, Sep. 9, 2026. [Online]. Available:
    https://investor.extremenetworks.com/news/news-details/2026/Extreme-Delivers-Industrys-First-Proactive-Context-Aware-AI-Agent-for-Networking/default.aspx
    (accessed 2026-12-24). Verification: "Talk to RRM".

[44] "Extreme Agent ONE Coworker v10.2.0 User Guide: AI Agent Usage Instructions," Extreme
    Networks, PDF modified Dec. 9, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Agent_ONE_Coworker_10_2_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Extreme Agent ONE Coworker Skills" (four skills).

[45] "Extreme IQ Engine v10.9.2 Release Notes," Extreme Networks, Sep. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme%20IQ%20Engine%20v10.9.2%20Release%20Notes/downloads/IQ_Engine_10_9_2_Release_Notes.pdf (accessed 2026-12-26). Verification: the list of supported access points; "New Hardware Support" (AP3020W from 10.9.1).

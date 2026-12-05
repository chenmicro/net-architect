# Extreme Networks Campus WLAN

**Scope: Extreme Networks access points and wireless controllers on sale, checked Dec. 5, 2026.**
The file covers the access points on Extreme's Wi-Fi access point catalogue [1]: the
universal APs, which run either of Extreme's two AP operating systems, and the AP360i/e of the
older non-universal line. It also covers ExtremeCloud IQ Controller on Universal Compute Platform
(UCP) hardware or as a virtual appliance, and cloud management. It lists the controllers and
groups the access points as set out in
[campus-network.md](../../scenarios/campus-network.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. See the [Extreme Networks hub](extreme-networks.md)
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

The AP4000 is listed although its end of sale is announced: last order Apr. 15, 2027, replaced
by the AP4020 [16].

Extreme has no zero-roaming system (one radio set feeding many rooms through antenna units).
Extreme Multi-Beam Wireless is directional high-density coverage for stadiums and venues, not
zero-roaming [17]. So this file has no section for it; see
[campus-network.md](../../scenarios/campus-network.md#solution-selection).

## Software trains

A universal AP runs one of two operating systems, its persona, chosen at first start-up or
changed later, so one model serves cloud-managed and controller-managed designs [18].

| Train | Control | Access points | Controllers |
|---|---|---|---|
| IQ Engine 10.9 | ExtremeCloud IQ (Classic and New) and Extreme Platform ONE Networking, from the cloud, with no controller [19] | Every universal model here [19], [20]: the AP3060 from 10.9.2a [19]; the AP3020 and AP3020X from the Platform ONE device support table (IQ Engine 10.9.2 latest, 10.8.5 minimum), which the IQ Engine list leaves out [20]. Not the AP360i/e | None |
| ExtremeCloud IQ Controller 10.20 | The Controller, on UCP hardware under ExtremeCloud Edge or as a virtual appliance [15] | Every model here except the AP3020, AP3020X and AP3060 [15]. The only train of the AP360i/e [21] | CE1000, CE2000, CE3000 on UCP; VE6120, VE6120H, VE6120K, VE6125, VE6125K [15] |

The AP5060 data sheet marks Platform ONE and ExtremeCloud IQ management "Support available in
future release" [22], but IQ Engine 10.9.2a and the Platform ONE device support table both
list the AP5060U and AP5060D [19], [20]; the OS documents are the source. The AP3020 and
AP3060 data sheets name the IQ Controller [23], [24]; see [Open items](#open-items).

## Access controllers

Every row runs ExtremeCloud IQ Controller 10.20 [15]. Max APs and Max users give standalone,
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

**Cloud management.** ExtremeCloud IQ (Classic and New) and Extreme Platform ONE Networking
manage IQ Engine APs directly, from release 25.14.0 [19]. Platform ONE also lists the UCP
models that run ExtremeCloud Edge (1130C, 2130C, 3150C, 3160C, 4120C) [20].

## Access points

Groups follow [campus-network.md](../../scenarios/campus-network.md#wi-fi): Wi-Fi standard,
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
- **AP3020, AP3020X and AP3060 on the IQ Controller.** Their data sheets name the IQ Controller
  [23], [24]; the Controller 10.20 supported-AP list leaves them out [15].
- **AP3020 and AP3020X in the IQ Engine list.** IQ Engine 10.9.2a leaves them out [19]; the
  Platform ONE device support table gives IQ Engine 10.9.2 for them [20].
- **AP4000U-WW and AP5010U-WW.** The IQ Controller list names them [15]; the AP4000 and AP5010
  data sheets do not [34], [32]. They are not listed until a data sheet or product page
  describes them.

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

[19] "General Release Information for Release 10.9.2a (10.9.2.1)," Extreme IQ Engine v10.9.2a Release Notes, Extreme Networks, Oct. 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme%20IQ%20Engine%20v10.9.2a%20(10.9.2.1)%20Release%20Notes/Extreme_IQ_Engine/topics/general_release_information_container.shtml (accessed 2026-12-05). Verification: "Hardware Platforms Support" list (AP3060 not in the 10.9.2 list); "Management Platforms Supported" (ExtremeCloud IQ and Extreme Platform ONE Networking 25.14.0 and later; Classic and New).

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

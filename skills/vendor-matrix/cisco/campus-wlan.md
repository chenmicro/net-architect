# Cisco Campus WLAN

**Scope: Cisco wireless controllers and access points on sale, checked Dec. 5, 2026.** The
file covers the Catalyst 9800 and CW9800 controllers, the Cisco Wireless 9171-9179 (Wi-Fi 7)
and Catalyst 9100 (Wi-Fi 6 and 6E) access points, and the Catalyst IW industrial APs. It lists
the controllers and groups the access points as set out in
[network-design.md](../../scenarios/network-design.md#wi-fi), so a design can pick the AP for
each place and the switch port that feeds it. After the hardware come the controller's latency and high availability, then its parts of
the campus solution: forwarding, roaming, wireless policy enforcement, RF optimization, power
saving, location, IoT, the Security sections (endpoint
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

- Meraki MR access points and the Campus Gateway: they are in
  [meraki-campus-wlan.md](meraki-campus-wlan.md). The Meraki dashboard also manages the Cisco
  Wireless APs [3] and the -MR parts of the Catalyst 9162, 9164, 9166 and 9163E [4], [5], [6], [7]
  listed here; see [Cloud management](#access-controllers).
- Cisco Business 100 and 200: the small-business line [1].
- Catalyst 9117AX (End of Support); Aironet, IW3700, IW6300 and Ultra-Reliable Wireless
  Backhaul (URWB) appliances (End of Sale) [1].

None of the series on the support index is a zero-roaming system (one radio set feeding many
rooms through antenna units) [1], so this file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection). URWB, which the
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
the -MR parts of the Catalyst 9162, 9164, 9166 and 9163E [4], [5], [6], [7]. What the dashboard
does with them, and the Campus Gateway for central forwarding, are in
[meraki-campus-wlan.md](meraki-campus-wlan.md).

### Latency

Limits between the access points and the controller, and inside an HA pair (IOS XE 26.x) [36]:

- **FlexConnect APs:**
  - At most 300 ms round trip to the controller, with CAPWAP control traffic prioritized over
    all other traffic.
  - The WAN may carry an MTU as small as 576 bytes, or up to four fragments.
  - Where a branch cannot keep at least 128 kbps, at most 100 ms round trip and an MTU of at
    least 576 bytes, use FlexConnect local authentication, so that clients do not depend on
    the controller (see [Forwarding](#forwarding)).
- **Fabric APs:** the fabric WLC within 20 ms round trip; see
  [catalyst-campus-solution.md](catalyst-campus-solution.md#design-limits).
- **Local-mode APs:** at most 20 ms round trip to the controller, as for fabric APs [40].
- **HA pair:** the redundancy port (RP) link at most 80 ms round trip, at least 60 Mbps, MTU at
  least 1500 bytes; see [High availability](#high-availability).

### High availability

The Catalyst 9800 has two ways to survive a controller failure: a stateful pair (SSO), and
backup controllers to which the access points move (N+1). RFC 5415's failover
mechanisms are in [capwap.md](../../techniques/capwap.md#controller-failover).

**SSO pair** (IOS XE 26.x) [36]:
- **What it keeps.** The active and standby controllers share one management IP address, so
  APs, clients, DHCP servers, Catalyst Center, ISE and mobility peers see no change. The active
  controller mirrors the AP and client databases to the standby. APs keep one CAPWAP tunnel, to
  the active controller, and do not return to discovery on a switchover; clients in the RUN
  state stay connected.
- **What it loses:**
  - Clients that had not reached RUN are reauthenticated; those not connected to an AP are
    removed after 300 seconds.
  - TCP sessions to the controller must be set up again.
  - AVC flow state: classification restarts, so voice calls are not recognized and AVC QoS
    and Auto-QoS do not apply until flows are relearned (see
    [Application recognition](#application-recognition)).
  - Statistics are not synchronized.
- **Links.** The redundancy port (RP) carries role resolution, keepalives and the
  synchronization. The redundancy management interface (RMI), in the same subnet as the
  wireless management interface, gives each unit its own address for gateway checks. The
  CW9800H1, CW9800H2 and CW9800M support only RMI-based HA.
  - Appliances use a dedicated HA port at 1 Gbps: an SFP (GLC-SX-MMD or GLC-LH-SMD) or RJ-45,
    never both.
  - Virtual controllers pair on the same interface; across two hosts, give the RP its own NIC
    and switch.
  - The RP link may cross switches, within 80 ms round trip, 60 Mbps and MTU 1500.
  - HA connections are IPv4 only.
- **Failure detection:**
  - RP keepalives are sent at an interval set in steps of 100 ms (default one step), and the
    peer is declared lost after a number of missed keepalives (default five).
  - Both units ping their gateway from the RMI every second, and declare it unreachable after
    8 consecutive failures, about 8 seconds. The default gateway must be in the management
    subnet, or no check is sent.
  - An active controller that loses its gateway reloads, and the standby takes over. A standby
    that loses its gateway moves to standby-recovery.
- **Design rules:**
  - Both units run the same image in the same mode; install mode is recommended.
  - After power-on, the standby may need up to 24 minutes on some platforms before a
    switchover is safe.
  - Set the mobility MAC address explicitly, so that mobility tunnels stay up after a
    switchover (see [Roaming](#roaming)).
  - From IOS XE 17.18.2, FlexConnect APs keep enforcing SGACLs through a switchover (see
    [Wireless policy enforcement](#wireless-policy-enforcement)).
- **Switchover time:** the configuration guide states none; a Cisco Live session of 2023 gives less than a
  second for the APs [41]. Measure it; see [Open items](#open-items).

**Backup controllers (N+1)** (IOS XE 26.x) [36]:
- **Order.** Each AP has a primary, secondary and tertiary controller, which it actively
  probes. Two backup controllers set in the AP join profile (primary backup and secondary
  backup) follow them. The AP uses them only after losing its controller, and they need the
  fast heartbeat.
- **Fallback.** An AP returns to its primary controller as soon as it is back. An AP on its
  tertiary controller stays there when only the secondary recovers.
- **Assigning controllers at scale.** From IOS XE 17.9.2, priming profiles set the three
  controllers for groups of APs matched by name, or for one AP by MAC address; up to 128
  profiles. With priming override on, the AP moves to the profile's controller at once,
  without a reboot. Priming override stops the rolling and N+1 AP upgrades from working.
- **Detection.** The heartbeat timeout sets how soon an AP detects a failed controller. With
  the fast heartbeat, an AP that has received nothing from the controller during an interval
  sends a fast echo request.
- **Capacity.** AP failover priority, 1 (default, lowest) to 4, decides which APs join first
  when the backup controller has too little capacity.
- **Recovery time.** None is guaranteed: after an N+1 failover many APs rejoin in waves, and the
  time depends on their number and on controller and network conditions.
- **What clients see.** The AP joins another controller, so it is not stateful like an SSO
  pair. FlexConnect APs keep serving locally switched clients meanwhile (see
  [Forwarding](#forwarding)).

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi): Wi-Fi standard,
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

## Forwarding

The Catalyst 9800 forwards client traffic in one of three ways, set by the AP's mode and the
policy profile of each WLAN. The protocol, CAPWAP, and the vendor-neutral modes are in
[capwap.md](../../techniques/capwap.md#data-forwarding-modes). Monitor and sniffer modes serve
no clients. The Embedded Wireless Controller on an AP is End of Sale; see
[Access controllers](#access-controllers).

| AP mode and WLAN | Client data | Authenticated by | When the AP loses the controller |
|---|---|---|---|
| Local mode | Tunnelled in CAPWAP to the controller, which maps it to the policy profile's VLAN | Controller | The AP joins its next controller; see [High availability](#high-availability) |
| FlexConnect, central switching | Tunnelled in CAPWAP to the controller | Controller | Clients are disassociated; the WLAN stops beaconing |
| FlexConnect, local switching, central authentication | Switched by the AP onto its local VLAN | Controller | Existing clients stay; new clients are rejected, unless the WLAN can authenticate locally |
| FlexConnect, local switching, local authentication | Switched by the AP onto its local VLAN | AP, against a RADIUS server or locally | Keeps serving existing and new clients |
| Fabric | VXLAN from the AP to its fabric edge node | Controller | See [catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-wireless) |

The rows are from the IOS XE 26.x configuration guide [36]; fabric APs join the fabric WLC as
local-mode APs, see [catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-wireless).

**FlexConnect** (IOS XE 26.x) [36]:
- **Use.** Branch and remote offices, managed over the WAN without a controller in each office.
  An AP moves between local and FlexConnect mode without a reboot.
- **Standalone mode.** An AP that loses its controller goes standalone:
  - WLANs with open, shared or PSK authentication keep admitting new clients.
  - 802.1X WLANs need a backup RADIUS server set for the AP or its group, since the
    controller's servers are not used.
  - Guest authentication and the controller's local RADIUS are not supported with
    FlexConnect local authentication.
- **Coming back (‡).** The guide says that locally switched sessions survive when the AP
  rejoins its primary or an identically configured secondary controller, and elsewhere that
  the AP disassociates its clients and applies the new configuration on reconnecting; see
  [Open items](#open-items).
- **Site.** A site tag with a flex profile groups FlexConnect APs: up to 100 APs per site, or
  300 APs and 3,000 802.1X clients in high scale mode, which needs PMK propagation (off by
  default). Use a named site tag: with the default site tag, PMKs are not sent to the APs and
  roaming fails.
- **Limits:**
  - 16 VLANs per AP.
  - Locally switched WLANs cannot apply IP source guard or ARP spoofing prevention.
  - Rate limiting per SSID does not work with local switching (only per flow); use central
    switching for it.
  - NAC out-of-band works only with central switching.
  - With web authentication, DNS replies go through the controller until the client is
    authenticated; then all traffic is switched locally.
  - VLAN-based central switching is not supported with auto-anchor.
- **Address translation.** FlexConnect APs work behind one-to-one NAT, and behind PAT except
  for true multicast.

## Roaming

How a client keeps its session, address and policy when it moves (IOS XE 26.x) [36]. The
802.11 mechanisms (fast BSS transition, PMKSA caching) are described vendor-neutral in
[wlan-roaming.md](../../techniques/wlan-roaming.md). In an SD-Access fabric, see
[catalyst-campus-solution.md](catalyst-campus-solution.md#roaming).

**Between access points and controllers:**
- **Same controller.** The controller updates the client's entry with the new AP.
- **Another controller, same subnet (Layer 2).** The controllers exchange mobility messages and
  the client's entry moves to the new controller. Without a fast-roaming method, 802.1X and WPA
  clients complete a full authentication.
- **Another controller, another subnet (Layer 3).** The original controller becomes the
  anchor and the new one the foreign controller: the client keeps its IP address, and its
  traffic is tunnelled to the anchor.
  - WLANs on both must give the same access.
  - Source-based routing and source-based firewalls break the handoff.
  - With AAA override, the foreign controller passes the client's VLAN to the anchor after
    802.1X.
- **Mobility tunnel.** CAPWAP between controllers, control on UDP 16666 with DTLS 1.2, data on
  UDP 16667 with DTLS optional per peer; see
  [capwap.md](../../techniques/capwap.md#data-forwarding-modes).

**Mobility groups:**
- A mobility group holds up to 24 controllers; a controller's mobility list up to 72.
  Controllers in a group share client state and their AP lists, so they do not report each
  other's APs as rogues.
- A joining client may wait up to 3 seconds, while the controller asks its peers (three
  messages, one second apart) whether it already knows the client.
- Keepalives between peers every 1 to 30 seconds, the same on both ends.
- Peers behind NAT: one-to-one static NAT only; no PAT and no IPv6 translation.
- Mobility tunnels need RSA certificates or trustpoints; ECDSA is not supported.
- Peers must use the same DHCP server.
- In an SSO pair, set the mobility MAC address explicitly (see
  [High availability](#high-availability)).

**When a roam is not seamless:**
- A FlexConnect local-switching SSID: a client that roams to an AP on another controller
  authenticates again.
- A client still in web authentication is treated as a new client on the other controller.
- WLAN profiles that differ between controllers.
- The same WLAN with different policy profiles on two APs: by default the client must
  reauthenticate. With roaming across policy profiles enabled, the roam is seamless when the
  profiles differ only in listed settings (VLAN, IPv4 and IPv6 ACLs, session and idle
  timeouts, Cisco TrustSec, accounting, among others). The client keeps its IP address and gets
  the new attributes except the VLAN. This does not work in a fabric or with FlexConnect.
- Static IP clients need static IP client mobility: not in a fabric or with FlexConnect, no
  web authentication, open and PSK WLANs among the few methods supported, and only on WLANs
  without a mobility anchor.
- With AireOS controllers (inter-release controller mobility): AireOS 8.5.14x IRCM images
  or 8.8.111.0 and later; no FlexConnect, no AVC, IPv4 tunnels only.

**Fast roaming:**
- **802.11r (fast BSS transition):**
  - Over the air or over the distribution system. A new WLAN has FT over the DS and adaptive
    802.11r enabled. Adaptive 802.11r lets partner devices (Apple iPhone and iPad, Samsung S10)
    use FT on the WLAN.
  - Clients without 802.11r cannot join a WLAN with FT enabled: give them a second SSID, or
    enable the 802.11i and 802.11r AKMs together.
  - FT AKMs: 802.1X-FT, SAE-FT and SAE-EXT-FT. FT with SAE from IOS XE 17.9.1.
  - The controller allows at most three FT handshakes with different APs, against denial of
    service. TSPEC and RIC are not supported.
  - With FlexConnect, use FT over the air. With FlexConnect local authentication (from IOS XE
    17.2.1), FT works over the air only; the PMKs are shared by the APs of a site tag or a
    mobility domain ID. That is 100 APs per group by default and 300 in high scale mode, with
    up to 1,000 PMK entries per AP.
- **Opportunistic key caching (OKC):** enabled by default. Microsoft and some Android clients
  use it; Apple and some Android clients use 802.11r instead.
- **Mobility domain ID (MDID):** a group of APs that share PMKs, across site tags, and the
  boundary of 802.11r. It takes precedence over the site tag. It is set only through the
  programmable (open configuration) model, with no CLI or GUI.
- **Wi-Fi 7 clients (MLO):** MLO starts when 802.11be is enabled, per WLAN from IOS XE
  17.18.1. A Wi-Fi 7 WLAN offers FT only as SAE-EXT-FT or 802.1X-FT, beside 802.1X-SHA256 or
  Suite B; a WLAN whose security does not meet the Wi-Fi 7 rules runs as 802.11ax [36]. The
  client then roams as one multi-link device; see
  [wlan-roaming.md](../../techniques/wlan-roaming.md#multi-link-operation-wi-fi-7).
- **AVC on a roam:** AVC-based selective reanchoring; see
  [Application recognition](#application-recognition).

## Wireless policy enforcement

The Catalyst 9800 classifies wireless clients with the SGT that ISE returns at authentication.
Where the SGACL is enforced depends on the AP mode [31]. The policy model itself (matrix,
SGACLs, default policy) comes from ISE; see [ise.md](ise.md). The tag formats (inline CMD,
SXP) are in [techniques/nac.md](../../techniques/nac.md#sgt-transport). In an SD-Access fabric,
the edge node enforces instead; see
[catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-wireless).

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

## RF optimization

How the Catalyst 9800 tunes its radios and steers clients (IOS XE 26.x). Radio resource
management is Cisco's own; the 802.11k and 802.11v mechanisms it uses are in
[wlan-roaming.md](../../techniques/wlan-roaming.md).

**Radio resource management (RRM)** [37]:
- **RF group.** Controllers with the same RF group name form an RF group; APs validate each
  other's neighbor messages, heard at −80 dBm or stronger. An RF group leader, elected
  (auto mode) or set (static mode), runs the algorithms for the whole group and sends the
  results to each controller. The leader is the controller with the greatest AP capacity.
  - Up to 20 controllers per RF group; for more, use several RF group names. The AP limit of
    a group depends on the leader's platform.
  - The algorithms use the leader's RF profiles, so keep RF profiles the same on leader and
    members. Leader and members must use the same IP version and country code.
  - RF and mobility groups are separate: RF groups for RF management, mobility groups for
    roaming and redundancy (see [Roaming](#roaming)). Secure RF groups run over DTLS and
    need the controllers to be in one mobility group.
- **Monitoring.** Local-mode APs go off channel for at most 70 ms, about 0.2 percent of their
  time, and defer it while voice or other critical traffic is flowing.
- **Algorithms:**
  - **Dynamic channel assignment (DCA):** every 10 minutes by default (the algorithms' update
    interval is 600 seconds). After an upgrade or a new leader, a startup mode runs ten DCA
    passes in 100 minutes. Changes are confined to an AP and its one-hop neighbors. 2.4 GHz
    uses 20 MHz channels only.
  - **Dynamic bandwidth selection (DBS):** varies the channel width with conditions.
  - **Transmit power control (TPC):** TPCv1 recommended (TPCv2 deprecated), with channel-aware
    mode on 5 GHz. Minimum and maximum power, −10 to 30 dBm, bound it per RF profile.
  - **Coverage hole detection (CHD):** raises an AP's power when clients report low RSSI or
    failed packets, unless the hole is caused by clients that cannot raise their own power.
  - **Flexible radio assignment (FRA):** moves a redundant dual-band radio from 2.4 GHz to
    5 GHz serving or to monitor; from IOS XE 17.11.1, monitor only can be chosen. FRA action is
    off by default.
  - **Event-driven RRM (ED-RRM):** with CleanAir, an air-quality drop below a threshold changes
    the AP's channel within 30 seconds, and the channel is avoided for three hours.
- **Wi-Fi 6E and Wi-Fi 7 APs measure differently.** The 916x and 917x APs use the radio chip's
  hardware snapshots for interference and utilization; the 9120 and older APs estimate them
  from Wi-Fi packets heard while scanning.

**AI-enhanced RRM** [37], [38]:
- Catalyst Center coordinates it. The controller collects RF telemetry from the APs and passes
  it through Catalyst Center to Cisco's AI Analytics Cloud, where DCA, TPC, DBS and FRA run.
  Configuration changes come back through Catalyst Center, which becomes the RF group leader
  of the enrolled controllers. Latency-sensitive functions stay on the controller: optimized
  roaming, coverage hole detection, ED-RRM and DFS handling.
- It needs Catalyst Center with the AI Network Analytics package, which is part of the
  Advantage licence, and HTTPS from Catalyst Center to the Cisco cloud, through a proxy if
  needed [38], [39]. Data usage is 150 to 200 MB a day below 500 APs, 500 to 700 MB a day
  for 1,800 APs [39]. The controller's RF grouping must be automatic.
- Supported controllers: the 9800-CL, 9800-L, 9800-40 and 9800-80 from IOS XE 17.7.1, the
  CW9800H1, H2 and M from 17.15.3, and embedded wireless on Catalyst 9300, 9400 and 9500
  (with device provisioning only) [38].
- Supported Wi-Fi 7 APs: the CW9172I from 17.15.3, CW9172H from 17.17.1, CW9176 and CW9178
  from 17.15.2, CW9179 from 17.18.1 [38]. The CW9171, CW9174 and CW9177 are not listed; see
  [Open items](#open-items).
- Enabling it interrupts wireless service briefly; plan a maintenance window [38].
- The Catalyst Center side is in [catalyst-center.md](catalyst-center.md#other-views).

**Client steering** [37]:
- **Band select:** an AP delays its 2.4 GHz probe responses to dual-band clients, so they join
  on 5 GHz. Set per WLAN.
- **Aggressive client load balancing:** an AP with more clients than a less busy neighbor that
  hears the client answers its association with status 17 (AP busy), up to a denial count
  (at most 10); set per WLAN, and leave voice WLANs out. Only among APs of one named site tag.
  A FlexConnect AP first accepts and then deauthenticates, and does not balance in standalone
  mode.
- **802.11k (assisted roaming):** neighbor lists of the same band, or of both bands, enabled by
  default on a new WLAN. Up to 6 neighbors, or 12 for a dual-band list, on 802.11n-capable
  indoor APs. A prediction list for clients without 802.11k denies associations to APs not on
  it.
- **802.11v BSS transition:** answers clients' queries, and sends unsolicited requests for load
  balancing and optimized roaming; enabled by default for 802.11v-capable clients.
  Disassociation imminent, per WLAN, forces the move. Local mode, and FlexConnect with central
  authentication only.
- **Optimized roaming:** disassociates a client whose data packets fall below the RSSI
  threshold (the coverage hole threshold) while its data rate is below a set rate, and refuses
  associations below the RSSI threshold. With 802.11v clients it first sends a BSS transition
  request and disconnects them when the timer expires.

## Power saving

The 802.11 client power-save mechanisms are in
[wlan-power-save.md](../../techniques/wlan-power-save.md).

**Client power save** (IOS XE 26.x) [37]:
- **U-APSD** works automatically on WLANs with WMM.
- **Target wake time (TWT):** from IOS XE 17.2.1; individual (solicited or unsolicited) and
  broadcast. Off by default; enabled per radio band, and broadcast TWT per WLAN.
- **802.11v:** BSS max idle period, which can require protected keepalives, and directed
  multicast service, per WLAN. Documented for Apple clients on iOS 7 and later; local mode,
  and FlexConnect with central authentication only.

**AP power save** (IOS XE 26.x) [37]:
- **What it does.** From IOS XE 17.8.1 an AP can be forced into low-power mode. A power profile
  turns radios off, lowers their spatial streams (from 17.10.1), or slows Ethernet and USB; a
  calendar profile says when; a client wakeup threshold returns the AP to normal when enough
  clients connect. Profiles are mapped in the AP join profile.
- **Saving.** Cisco states up to an additional 20 percent of energy cost saved compared with
  ordinary idle mode.
- **Rules.** Never turn off the uplink Ethernet port in a power profile. Spatial streams do not
  change on a radio with clients until the calendar period ends. Cisco suggests a wakeup
  threshold of 3 to 5 clients.
- **Wi-Fi 7.** Multi-link operation with a radio in low-power mode works from IOS XE 17.18.1, on
  the CW9176 and CW9178 only.
- **PoE.** Fixed PoE profiles set what an AP runs on each PoE class; flexible PoE profiles and
  PoE power policies (from 17.10.1) set interfaces by schedule. The cut per class is in the AP
  tables of [Access points](#access-points).
- Which APs support AP power save is in Cisco's AP feature matrix, not in the configuration
  guide; energy reporting is in [catalyst-center.md](catalyst-center.md#other-views).

## Location

The controller's part of location: it relays what the APs measure to the location service,
Cisco Spaces. How Spaces computes and shows location is in [spaces.md](spaces.md#location); the
methods are in [indoor-location.md](../../techniques/indoor-location.md).

- **RSSI from probes and data.** APs report the RSSI of client probe requests; FastLocate also
  uses data packets for more frequent updates, with the radios scanning off channel for 150 ms
  per channel [37].
- **FTM.** The Catalyst 9120 and 9130, the Wi-Fi 6E and the Wi-Fi 7 APs answer FTM. Client FTM
  for unassociated clients uses designated WLANs on 5 and 6 GHz [37].
- **AP auto location.** From IOS XE 17.12.1 APs locate themselves from GNSS, AP-to-AP FTM
  ranging and manual anchors; from 17.15.2 the CW9176I, CW9176D1 and CW9178I also range to
  each other with UWB. It needs enough AP density that APs hear each other at full power [37].
- **UWB.** The CW9176, CW9178 and CW9179 carry UWB radios, active only in the countries Cisco
  lists. Downlink TDOA lets a client compute its own position for indoor wayfinding; uplink
  TDOA lets the infrastructure locate UWB asset tags (UWB asset tracking and indoor navigation
  from IOS XE 17.18.4). Asset tracking needs ranging enabled, the UWB radio on in the AP
  profile, a gRPC connection to the Spaces connector, and the AP on a Spaces floor map with
  IoT services [37].
- **NMSP.** The controller's protocol to on-premises location engines (CMX): TCP with TLS,
  port 16113 [37]. Spaces connects through its connector; see
  [spaces.md](spaces.md#connection-to-the-wireless-network).
- **Left out:** Hyperlocation, which needs the radio module of the Aironet 3600, 3700 and 4800
  APs [37], none of them among the APs on sale in this file.

## IoT

The access point as a gateway for devices that do not use Wi-Fi. The service that manages
them is Cisco Spaces IoT Service; see [spaces.md](spaces.md#iot). The IoT radios and slots of
each model are in the tables of [Access points](#access-points).

- **BLE and 802.15.4 radios.** Spaces manages the AP's BLE and 802.15.4 (Dot15) radios and sets
  up the gRPC channel from each AP to the connector; the controller passes the configuration
  to the APs [37].
- **Applications on the AP.** APs host Cisco IOx applications (apphost), which Spaces turns on,
  for example the advanced BLE gateway or an electronic shelf label application [37].
- **Coexistence with Wi-Fi.** From IOS XE 26.1.1, packet traffic arbitration lets the IoT radio
  and the 2.4 GHz Wi-Fi radio of one AP share airtime, with the controller's RF profile setting
  the state. It needs an IOx application, such as one for electronic shelf labels, running on
  the AP; Cisco advises the Catalyst 9162, 9164 or 9166 for first deployments [37].
- **USB.** The AP's USB port, off by default, powers a module up to 2.5 W and shuts down above
  it. IoT modules on the USB port of the 9105AX, 9115AX, 9117AX, 9120AX and 9130AX run IOx
  applications managed from Catalyst Center [37].
- **With Catalyst Assurance.** IoT Services and Intelligent Capture can run together from IOS
  XE 17.7.1, with two gRPC connections from each AP [37].
- **Not for IoT:** the controller's BLE beacon detection through CleanAir, which serves only
  Aironet 3700 APs with a Hyperlocation module and is not BLE asset tracking [37].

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
- **Outer CAPWAP header, local mode** [42]:
  - *To the client:* the controller copies the DSCP of the packet to the outer header, up to the ceiling
    of the metal policy. The AP derives the user priority from the outer header.
  - *From the client:* the AP takes the outer DSCP from the packet when it trusts the upstream DSCP, else
    from the user priority. The same ceiling applies.
  - The DSCP inside stays as it is, unless an AVC policy changes it.
  - *On the switch ports* of controller and AP, trust DSCP. Trusting CoS rewrites the outer header.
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
- **Air Time Fairness**: shares airtime by percentage, mainly per SSID, and only from the AP to the
  client. Cisco lists it for Aironet APs only, such as the 2800, 3800 and 4800; for Catalyst APs it
  refers to the scheduling of Wi-Fi 6 and 6E instead. Do not plan it for
  [priority users](catalyst-campus-solution.md#application-policy).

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
  or virtual)" [18], [3]. The IOS XE 17.15 release notes cover the 9800-L and the first Wi-Fi 7 APs, and
  name no exception [43]. Support is likely; have Cisco confirm the AP model.
- **SGACL scale of the Wi-Fi 7 APs.** The Group Based Policy capability matrix (Nov. 2026)
  gives limits for "91xx" APs and older series, and lists no CW9171–CW9179 row [33]. See
  [Wireless policy enforcement](#wireless-policy-enforcement).
- **Removing an AP's cells when the last client of a group leaves.** Cisco's lab shows cells
  added on join, not removed on leave [32].
- **AVC on the Wi-Fi 7 APs.** The AVC restrictions list Catalyst 9100 and Aironet APs and no
  CW9171–CW9179; the SD-AVC feature history names Wi-Fi 7 APs [34]. See
  [Application recognition](#application-recognition).
- **SSO switchover time.** The IOS XE 26.x configuration guide states what an SSO pair keeps
  and how it detects a failure, but no switchover time for APs or clients [36]; the figure under
  [High availability](#high-availability) comes from a conference session. POC check: run
  traffic from clients in local mode and FlexConnect local switching, force a switchover
  (`redundancy force-switchover`), and measure the loss on each client. Then pull the RP link
  and the active unit's uplink in turn. Expected: no AP leaves the run state
  (`show ap summary`), and the clients that were in RUN stay associated.
- **N+1 recovery time.** The guide gives no time for APs to rejoin a backup controller, and
  says that they rejoin in waves [36]. POC check: with the heartbeat and fast heartbeat values
  planned for the design, power off the primary controller. Then time the last AP's join on the
  secondary and its fallback when the primary returns.
- **FlexConnect clients when the AP rejoins (‡).** The guide says both that locally switched
  sessions are kept when the AP rejoins its primary or an identically configured secondary
  controller, and that the AP disassociates its clients and applies the new configuration on
  reconnecting [36]. POC check: with a client on a locally switched WLAN, block the AP's
  CAPWAP traffic until it goes standalone, then unblock it. Expected per the first statement:
  the client stays associated and keeps its address. See [Forwarding](#forwarding).
- **AI-enhanced RRM on the CW9171, CW9174 and CW9177.** The deployment guide (Apr. 2026) lists
  the CW9172, CW9176, CW9178 and CW9179 Wi-Fi 7 APs, and not these three [38]. See
  [RF optimization](#rf-optimization).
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

[34] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-11). Verification: Application Visibility and Control (guidelines: local, FlexConnect and fabric modes; restrictions: IPv6, roaming, multicast, AP list, encrypted traffic, 23 rules; default DSCP marking guideline; AVC-based selective reanchoring and its restrictions); Software-Defined Application Visibility and Control (Table 86 feature history: 17.7.1, 17.17.1, 17.18.1; supported platforms; enable on a WLAN with local switching); Air Time Fairness (supported APs, note on Catalyst APs, restrictions); EDCA Parameters; Quality of Service (Wireless QoS targets, Tables 153–155; Precious metal policies; Restrictions for QoS on wireless targets, general and AP side; restriction on AAA rate limiting with TCP drops; Bidirectional rate limiting; Per-client bidirectional rate limiting, use cases and restrictions; Configure custom QoS mapping, Hotspot 2.0 only; Configure trust upstream DSCP value, default from 17.4.1); Wireless Auto-QoS (Table 158 and the note on disabling); Fastlane+ (PMF requirement).

[35] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, PDF modified Dec. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-12). Verification: "802.1X authentication" and "802.1X authentication limitations" (AP to switch port: EAP-FAST, EAP-TLS, PEAP; no dynamic or EtherChannel ports, no mesh, no recovery, no revocation checks, one LSC, AireOS migration); "Private preshared keys" and "How identity PSK authentication works"; "Wi-Fi Protected Access 3" (SAE, H2E from 17.7.1, SAE H2E with iPSK from 17.9.2 in local mode, OWE, Transition Disable, WPA3 SAE iPSK, Suite-B-192 and GCMP-256, SAE-EXT-KEY); "Restrictions for WPA2 and WPA3" (IOS APs do not support WPA3); "Prerequisites for Layer 2 Security" (unique Layer 2 policy per SSID); "Central web authentication" (redirect, CoA, one ACL AV pair, default IPv6 deny ACL); "RADIUS DTLS" (port 2083, shared secret, RADIUS over DTLS only, not over TLS); "RADIUS Message-Authenticator support for non-EAP requests"; "802.11w" (prerequisites and restrictions); "Rogue devices and detection" (rogue client status, no containment on DFS channels); "Advanced WIPS" and "Advanced WIPS solution components and capabilities" (Wave 2 APs, Catalyst Center, alarms only); "Native profiling" (DHCP and HTTP, policy attributes).

[36] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "High Availability" (shared management IP, database mirroring, one CAPWAP tunnel; prerequisites: HA port SFPs and RJ-45, dedicated NIC across hosts, RP link 80 ms RTT, 60 Mbps, MTU 1500; restrictions: standby readiness up to 1,440 seconds, NBAR and AVC state lost, IPv4 only, TCP sessions, clients not in RUN, 300-second removal, 1-Gbps HA port; Configure High Availability (CLI): RMI-based HA mandatory on CW9800H1, H2 and M, keepalive timer in 100-ms steps, retries default five; install mode); "Redundancy Management Interface" (gateway reachability detection: RMI source, 1-second probes, 8 failures, about 8 seconds, active reloads, standby-recovery; default gateway in the WMI subnet); "New Configuration Model", Configure an AP profile (GUI), CAPWAP tab, High Availability (primary, secondary, tertiary, primary backup and secondary backup; fast heartbeat; backup controllers not probed); "AP Joining" (failover priority 1 to 4; AP priming profiles from 17.9.2, 128 profiles, priming override, rolling upgrade restriction; AP controller selection and onboarding behavior: fallback to primary, tertiary kept, APs rejoin in waves); "Configure the controller for FlexConnect" (WLAN scenarios; FlexConnect deployment: standalone, locally switched sessions kept on rejoin, 100 APs per site; How FlexConnect authentication works: return to connected mode disassociates clients; authentication and switching states; standalone mode; local authentication: 128 kbps, 100 ms, 576 bytes; backup RADIUS; web authentication DNS; guidelines: 16 VLANs, NAC out-of-band, IP source guard, 576-byte MTU or 4 fragments, 300 ms RTT, named site tag for PMK, rate limiting; VLAN-based central switching not with auto-anchor; FlexConnect high scale mode: 300 APs, 3,000 802.1X clients, PMK propagation off by default); "Mobility" (intracontroller, intercontroller, intersubnet roaming; anchor and foreign; mobility tunnel UDP 16666 and 16667, DTLS 1.2; no seamless intercontroller roaming for FlexConnect local switching; mobility group 24 members, mobility list 72; guidelines: web authentication roaming, DHCP server, WLAN profile mismatch, mobility MAC in HA, RSA certificates only, 3-second client join; IRCM releases and limits); "Configure the mobility feature (GUI)" (keepalive interval); "NAT Support on Mobility Groups" (static one-to-one only, no PAT, no IPv6); "Static IP Client Mobility" (restrictions); "Mobility Domain ID - 802.11i Roaming" (PMK sharing, precedence over site tag, open configuration model only); "802.11r Support for Flex Local Authentication" (from 17.2.1, site tag or MDID, 100 or 300 APs, 1,000 PMK entries per AP, over the air only); "Opportunistic Key Caching" (default on, client types); "Client Roaming Across Policy Profile" (default behaviour, allowed differing settings, VLAN kept, not fabric or FlexConnect); "802.11r BSS Fast Transition" (over the air and over the DS; restrictions: TSPEC and RIC, legacy clients, three FT handshakes, FT over the air for FlexConnect, FT-SAE over DS not in Flex local authentication, FT over DS default; FT-SAE from 17.9.1, AKMs SAE-FT, SAE-EXT-FT, 802.1x-FT); "Device Analytics", Adaptive 802.11r (default on, Apple and Samsung devices, separate SSID for non-11r clients); "Wi-Fi 7 Operations" (MLO starts with 802.11be; per-WLAN 802.11be from 17.18.1; "Supported WLANs" and Table 49 "Security configurations": SAE-EXT-FT, 802.1x-FT with 802.1x-sha256, Suite B, downgrade to 802.11ax).

[37] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "Radio Resource Management" (radio resource monitors: 70 ms off channel, 0.2 percent, deferral; RF groups: −80 dBm neighbor messages, leader by AP capacity, auto and static, 20 controllers, RF profiles of the leader, same IP version and country code, secure RF groups; TPCv1, channel-aware mode, −10 to 30 dBm; DCA: 600-second interval, startup mode of 100 minutes, localization, 20 MHz on 2.4 GHz, 916x and 917x measurement; DBS; Cisco AI enhanced RRM: cloud algorithms DCA, TPC, DBS, FRA, becomes RF group leader; Event-Driven RRM: 30 seconds, three hours); "Coverage Hole Detection"; "Cisco Flexible Radio Assignment" (17.11.1 monitor only, off by default); "Optimized Roaming" (RSSI and data-rate disassociation, 802.11v restriction); "802.11 parameters and Band Selection" (band select); "Aggressive Client Load Balancing" (status 17, 10 denials, named site tag, FlexConnect behaviour); "Assisted Roaming" (neighbor list and dual list on by default, 6 or 12 neighbors, prediction); "802.11v" (BSS transition scenarios, disassociation imminent, BSS max idle period, DMS, iOS 7, local and FlexConnect central authentication); "Unscheduled Automatic Power Save Delivery"; "Target Wake Time" (17.2.1, off by default, agreement types); "AP Power Save" (feature history 17.8.1, 17.10.1, 17.18.1 MLO on 9176 and 9178; spatial streams; calendar and wakeup threshold; 20 percent; uplink warning; PoE profiles and policies; AP feature matrix); "FastLocate for Cisco Catalyst Series Access Points" (data packets, 150 ms dwell); "Access Point Location" (17.12.1 auto location, 17.13.1 client FTM, 17.15.2 UWB AP-to-AP ranging, density requirement); "Smart Spaces - AnyLocate capabilities" (FTM APs; UWB on 9176, 9178, 9179 and supported countries; DL-TDOA and UL-TDOA; 17.18.2 and 17.18.4; asset tracking prerequisites); "Network Mobility Services Protocol" (TCP and TLS, port 16113); "Cisco Hyperlocation" (Aironet 3600, 3700, 4800 modules); "IoT Services Management" (Dot15 radio, gRPC, apphost, iCAP coexistence from 17.7.1); "SS IOT: Implement Wi-Fi Coexistence with ESL" (PTA, 26.1.1, IOx dependency, 9162, 9164, 9166); "Enabling USB Port on Access Points" (2.5 W, off by default); "IoT Module Management in the Controller" (supported APs); "Bluetooth Low Energy" (CleanAir beacon detection on 3700 with RM3010 only).

[38] "Cisco Catalyst Center AI-Enhanced RRM Deployment Guide," Cisco, Apr. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/ai-enhanced-rrm-dg.html (accessed 2026-12-22). Verification: "Cisco AI-Enhanced RRM Data Flows and Functional Components" (telemetry through Catalyst Center to the AI Analytics Cloud; Resource Analytics Engine: DCA, TPC, FRA, DBS; Edge Compute Engine on the WLC: optimized roaming, DFS, CHD, ED-RRM); "Recommended Software"; Table 1 (controllers and minimum releases, embedded wireless with device provisioning only); Table 2 (APs and minimum releases, CW9172I, CW9172H, CW9176, CW9178, CW9179); "Day-0 configuration" (maintenance window, AI Network Analytics package, automatic RF grouping).

[39] "Cisco Catalyst Assurance User Guide, Release 3.3.x," section "Cisco AI Network Analytics licensing and deployment," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center-assurance/3-3-x/cisco-catalyst-assurance-user-guide-3-3-x/b_cisco_catalyst_assurance_3_2_x_ug_chapter_010/c_cisco_ai_analytics_licensing_and_deployment.html (accessed 2026-12-22). Verification: part of the Advantage licence; Catalyst Center appliance and HTTPS to the AI Network Analytics cloud, proxy supported; data usage 150 to 200 MB a day below 500 APs, 500 to 700 MB a day for 1,800 APs.

[40] "Cisco Catalyst 9800 Series Configuration Best Practices," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/technical-reference/c9800-best-practices.html (accessed 2026-12-26). Verification: "AP-to-controller round-trip latency".

[41] J. Loo, "High Availability Design with Cisco Catalyst 9800 Wireless Controllers," BRKEWN-2846, Cisco Live EMEA, 2023 (a conference session, not product documentation). [Online]. Available: https://www.ciscolive.com/c/dam/r/ciscolive/emea/docs/2023/pdf/BRKEWN-2846.pdf (accessed 2026-12-26). Verification: the slides on SSO failover ("AP failover takes order of sub seconds").

[42] "Understand & Troubleshoot QoS over Wireless 9800 WLC (Quick Reference)," document 221906, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/221906-understand-troubleshoot-qos-over-wirel.html (accessed 2026-12-26). Verification: the downstream and upstream packet flows; "trust DSCP Upstream"; the note on trusting CoS or DSCP at the switch; the purpose of the QoS profiles.

[43] "Release Notes for Cisco Catalyst 9800 Series Wireless Controller, Cisco IOS XE Release 17.15.x," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-15/release-notes/rn-17-15-9800.html (accessed 2026-12-26). Verification: the title list of controllers; the sections on the CW9172I, CW9176 and CW9178I; "Supported Hardware".

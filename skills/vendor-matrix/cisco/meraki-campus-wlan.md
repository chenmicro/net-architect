# Cisco Meraki Campus WLAN

**Scope: the wireless hardware of the [Meraki campus](meraki-campus-solution.md)**, checked Dec. 24,
2026: the MR access points and the Campus Gateway on sale, and the Cisco Wireless (Wi-Fi 7) and
CW916x (Wi-Fi 6E) access points as the Meraki dashboard manages them, with forwarding, roaming,
policy, radio planning, power saving, location, IoT, security and QoS. The radios, ports and power
of the CW access points are in [campus-wlan.md](campus-wlan.md#access-points), since both Cisco
campus solutions use them. The access points are grouped as in
[network-design.md](../../scenarios/network-design.md#wi-fi). The dashboard and its licences are in
[meraki-dashboard.md](meraki-dashboard.md); see the [Cisco hub](cisco.md) for other product lines.

An MR model is listed when Cisco's end-of-life list gives no passed end-of-sale date for it [1].
**The MR36, MR36H, MR44, MR46 and MR46E, marked †, can be ordered until Dec. 31, 2026 only;** their
support ends on Dec. 31, 2031 [1]. Do not start a new design with them.

Left out: the MR56, off sale since Aug. 7, 2025, and all older models [1]; the Catalyst 9800
controllers, also where they are connected to the dashboard, which are in
[campus-wlan.md](campus-wlan.md#access-controllers); antennas and mounting kits.

Meraki has no zero-roaming system (one radio set feeding many rooms through antenna units), so this
file has no section for it; see
[network-design.md](../../scenarios/network-design.md#solution-selection).

## Software

All access points under the dashboard run **MR firmware**; there is one train. The oldest version
for each model on sale [2]:

| Access points | From |
|---|---|
| CW9171, CW9174 | MR 32.1.5 |
| CW9179F | MR 31.1.8 |
| CW9172I, CW9176I, CW9176D1, CW9178I | MR 31 |
| CW9163E, CW9166D1 | MR 30.5 |
| CW9162 | MR 29.5 |
| CW9164, CW9166I, MR28, MR78 | MR 28.7.1 |
| MR57 | MR 28.6.1 |

**New name:** the release after MR 33 is called *CWC 27.1*, after the year [3].

**Wi-Fi 7 needs MR 32.1 on a tunnelled SSID:** on a Campus Gateway, the Wi-Fi 7 models work as
802.11be only from that version [4].

## Access controllers

**No access controller is needed.** The dashboard plans channels and power and keeps the settings;
each access point authenticates its clients and forwards their traffic [5].

**Native AC, AP-hosted controller.** None.

**Campus Gateway.** An appliance in the core that ends VXLAN tunnels from the access points, for the
SSIDs set to tunnel; other SSIDs stay bridged [4], [5]. Besides the user traffic it handles roaming
keys, relays RADIUS and passes mDNS between VLANs [5]. Cisco recommends it above 300 access points
[5].

| Campus Gateway | From | Max APs | Max clients | Throughput | Ports |
|---|---|---|---|---|---|
| CW9800H1-MCG | MCG 31.2 | 12,000; 5,000 before 32.2.3 [4] | 64,000; 50,000 before 32.2.3 [4] | 100 Gbps [4] | 4 × 25G SFP28 or 8 × 1/10G SFP+; two power supplies [6] |
| CW9800L-MCG | MCG 32.2 | 1,000; 500 before 32.2.3 [4] | 10,000 [4] | 10 Gbps [4] | 2 × 1/10G SFP+; external supply, a second one optional [6] |

- **Two in a cluster double the throughput, not the number of access points** [4]. So the second one
  is for availability.
- **Access points:** Wi-Fi 6 and later [4]. Wi-Fi 5 models cannot tunnel, nor can access points in
  mesh repeater mode [4]. Wired ports of an access point can be tunnelled from release 27.1.1 [3].
- **The switch above it** must learn every wireless client. A Catalyst 9300 stops at 35,000 MAC
  addresses, too few for a full CW9800H1-MCG [5].
- **MTU.** The tunnel adds 50 bytes [5], and 38 more when encrypted [7]. Set a larger MTU on the
  path; access points do not support jumbo frames toward clients.
- **IPv4 only** for the gateway's own addresses [4].
- **No licence,** but the access points need theirs, and per-device licensing is excluded [4].
- **A CW9800H1 or CW9800L controller can be converted,** one way and with Cisco's support [8].

**MX appliance as concentrator.** Still possible, but Cisco advises against it for a large campus:
it has not been tested for that [5].

### Several networks and clusters

A dashboard network holds at most 5,000 access points [9]. *Network groups*, from MCG and MR 32.2,
let access points of several networks tunnel to gateways in a network of their own, the *Campus
Gateway network* [10]:

| | Limit [10] |
|---|---|
| Clusters in one Campus Gateway network | 4, all of the same model |
| Access points and clients | 12,000 and 64,000 with the CW9800H1-MCG; 1,000 and 10,000 with the CW9800L-MCG. **The same as for one cluster** |
| Throughput with four clusters | 800 Gbps; 80 Gbps with the CW9800L-MCG |

- **More clusters add throughput and separation, not access points.** One cluster can stand in the
  DMZ for the guest SSID.
- **SSID profiles are required.** An SSID with the same settings, entered by hand in each network,
  does not share its keys [10].
- **One access point uses the gateways of one Campus Gateway network only.** Roaming to another one
  means a full login [10].
- **Firmware.** Gateway and access points in one network need the same version [4]. In a network
  group the gateway may be one major version ahead; the access points may be ahead by the last digit
  only [10].

### Latency

| Between | Round trip |
|---|---|
| Campus Gateway and its access points, on a campus | Less than 20 ms [4] |
| Campus Gateway and a *remote site* | 300 ms; 100 ms with voice [10] |
| Two gateways of a cluster | Less than 80 ms, at least 60 Mbps and an MTU of 1,500 bytes on the redundancy link [4] |
| Device and dashboard | No limit was found in the guides |

- **Remote site:** a network outside the network group that tunnels single SSIDs to the gateway, up
  to 500 of them. Its access points share the roaming keys among themselves [10].
- **Two data centers** also need the client and management VLANs on both sides [4].

### High availability

**Without a Campus Gateway** there is no shared box to fail; an outage of the cloud is in
[meraki-dashboard.md](meraki-dashboard.md#high-availability).

**A cluster of two Campus Gateways** works active-active, and the dashboard spreads the access
points over both [4]:

| What fails | Time until traffic flows again |
|---|---|
| One gateway, with the redundancy link in place | 1 to 2 seconds; clients stay connected [4] |
| One gateway, without that link | Longer; not stated [4] |
| The path between an access point and its gateway | 9 to 16 seconds until it is noticed [4] |
| The gateway's own uplink | 8 seconds until it is noticed [4] |
| The whole cluster, with a *disaster recovery cluster* | 9 to 11 seconds; clients stay on the access point, but their state is built anew [10] |
| The whole cluster, without one | Tunnelled SSIDs stop; bridged ones go on [4] |

- **Always connect the redundancy ports** of the two gateways, directly where possible, and by the
  copper or the fibre port, never both [4].
- **Size each gateway for the whole campus,** since one must carry everything after a failure.
- **Use at least two subnets for the access points.** All access points of one subnet go to the same
  gateway, so a single subnet leaves the second one idle [4].
- **A recovery cluster** must be in the same Campus Gateway network and have every VLAN of the one
  it replaces. It can serve its own access points meanwhile, but replace one cluster only [10].

## Access points

Groups follow [network-design.md](../../scenarios/network-design.md#wi-fi). The columns are those of
[campus-wlan.md](campus-wlan.md#access-points), with these differences:

- **Rate class**: AX and the "aggregate frame rate" of the data sheet, in Mbps.
- **Radios**: the 5 GHz radios use channels up to 80 MHz.
- **PoE** and **Max W**: the sheets give only the limit of the PoE class at the switch port (15 W
  for 802.3af, 30 W for 802.3at), not a measured value. Use it as it is for the PoE budget.
- **Bluetooth**: "LE" where the sheet gives no version.
- **IoT radios**: none of the models has one besides Bluetooth, so the column is left out.

**Air Marshal,** the detection of foreign access points and attacks, has a scanning radio of its own
in every model here except the MR28 and MR78. On the MR28 the client radios do it when they have
time [11].

### Wi-Fi 7

Only CW models, all in [campus-wlan.md](campus-wlan.md#wi-fi-7-indoor). They are sold once for both
solutions: the same hardware and licence work with the dashboard or with a Catalyst 9800 controller.

### Wi-Fi 6, indoor

For Wi-Fi 6E also the CW9162I, CW9164I, CW9166I and CW9166D1, as -MR parts:
[campus-wlan.md](campus-wlan.md#wi-fi-6-indoor).

| Rate class | Model | Radios | Modes | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|---|
| AX7780 [12] | MR57 | 2.4 4×4 · 5 4×4 · 6 4×4 (160 MHz) | Dual-5G in place of 6 GHz | 2 × 5GE RJ45 | 802.3at | 30; 40 with USB | Omni | 0 to 40 | LE | USB 2.0, 9.5 W |
| AX2980 [13] | MR46 † | 2.4 4×4 · 5 4×4 |  | 2.5GE RJ45 | 802.3at | 30 | Omni | 0 to 40 | LE | None |
| AX2980 [14] | MR46E † | 2.4 4×4 · 5 4×4 |  | 2.5GE RJ45 | 802.3at | 30 | External | 0 to 50 | LE | None |
| AX2700 [15] | MR44 † | 2.4 2×2 · 5 4×4 |  | 2.5GE RJ45 | 802.3at | 30 | Omni | 0 to 40 | LE | None |
| AX1500 [16] | MR36 † | 2.4 2×2 · 5 2×2 |  | GE RJ45 | 802.3af | 15 | Omni | 0 to 40 | LE | None |
| AX1500 [11] | MR28 | 2.4 2×2 · 5 2×2 |  | GE RJ45 | 802.3af | 15 | Omni | 0 to 40 | 5 | None |

- **MR57:** the only MR model with a 6 GHz radio. That radio can work in 5 GHz instead (*flex
  radio*). On 802.3at everything runs but the USB port, which needs 802.3bt. Two uplinks as a
  redundant pair need MR 30.1 [12].
- **MR44 on 802.3af** (*low power mode*): 5 GHz falls to 2×2 and the uplink to 1 Gbps, and the
  scanning and Bluetooth radios turn off [15].
- **MR28:** the sheet positions it for small businesses and home offices [11].

After Dec. 31, 2026 the MR28 and the MR57 are the only indoor MR models left. For offices in
between, use the CW9162I, or a Wi-Fi 7 model such as the CW9172I.

### Wi-Fi 6, wall plate

| Rate class | Model | Radios | Uplink | PoE | Max W | Antennas | Temp °C | Bluetooth | IoT expansion |
|---|---|---|---|---|---|---|---|---|---|
| AX1500 [17] | MR36H † | 2.4 2×2 · 5 2×2 | GE RJ45; 3 × GE downlinks, 1 with PoE-out; pass-through port | 802.3af | 15; 30 with PoE-out | Omni | 0 to 40 | LE | None |

The MR36H gives 802.3af PoE-out only when it gets 802.3at itself [17]. No other MR wall plate
remains after Dec. 31, 2026; the successor is the CW9172H
([campus-wlan.md](campus-wlan.md#wi-fi-7-wall-plate)).

### Wi-Fi 6, outdoor

For Wi-Fi 6E also the CW9163E, as an -MR part: [campus-wlan.md](campus-wlan.md#wi-fi-6-outdoor).

| Rate class | Model | Radios | Uplink | PoE | Max W | Antennas | IP | Temp °C | Bluetooth |
|---|---|---|---|---|---|---|---|---|---|
| AX3000 [18] | MR86 | 2.4 4×4 · 5 4×4 | 2.5GE RJ45 | 802.3at | 30 | External | IP67 | −40 to 55 | LE |
| AX1500 [19] | MR76 | 2.4 2×2 · 5 2×2 | GE RJ45 | 802.3af | 15 | External | IP67 | −40 to 55 | LE |
| AX1500 [20] | MR78 | 2.4 2×2 · 5 2×2 | GE RJ45 | 802.3af | 15 | Omni | IP67 | −20 to 55 | 5 |

None of them has a USB port, and the MR78 has no scanning radio [20]. Antennas for the MR76 and MR86
are ordered apart.

## Forwarding

The mode is set per SSID [21]; one access point can serve several modes at once [4].

| Mode | Client traffic | Use |
|---|---|---|
| Bridged | From the access point to its own VLAN | Most sites; the cloud fabric |
| Layer 3 roaming | Bridged; after a roam to another subnet, through a tunnel to an access point of the first one | Bridged campus with several subnets |
| Campus Gateway | VXLAN to the gateway, which puts it into the client VLAN [5] | Large campuses |
| NAT | Behind the access point's own address, in 10.0.0.0/8 [22] | Small guest networks |
| MX concentrator, VPN | IPsec to an MX appliance [23] | Remote sites; not for a large campus |
| Ethernet over GRE | To another tunnel endpoint, not encrypted [23] | Integration only |

Source: [21].

**Tunnel to the Campus Gateway:**

| Part | Protocol | Port |
|---|---|---|
| Control: registration, roaming, failover | QUIC, always encrypted [5] | UDP 16674 |
| Data: client traffic, RADIUS | VXLAN with DSCP and group tag in the header [5] | UDP 16675 |

- **Encryption.** From release 32.2 RADIUS and management traffic in the tunnel is encrypted; client
  data only when switched on. The access points must rejoin for it, and lose throughput [7].
- **RADIUS.** Bridged: each access point is a RADIUS client. Tunnelled: the gateway is a proxy, and
  the server needs its address only. Change of authorization must come to UDP 1700 [4].
- **What the gateway drops.** Broadcasts except ARP, DHCP and IPv6 neighbour discovery, and all
  multicast except mDNS [5].
- **Switch port.** Bridged: a trunk with the management VLAN and every client VLAN. Tunnelled: the
  management VLAN alone [24].
- **VLANs.** A client VLAN missing from the gateway's list is dropped without a message to the
  client [4]. Check it first when RADIUS assigns VLANs.

## Roaming

The 802.11 mechanisms are in [wlan-roaming.md](../../techniques/wlan-roaming.md).

| Move | Bridged | Layer 3 roaming | Campus Gateway |
|---|---|---|---|
| Between access points with the same VLAN | Address kept | Address kept | Address kept |
| To an access point without that VLAN | New address by DHCP | Kept, through a tunnel between the two access points | Kept |
| To another dashboard network | Full login | Full login | Fast, with network groups [10] |

Source: [25], [4].

**Fast roaming** [26]:

| Method | Default | Limits |
|---|---|---|
| PMKSA caching, OKC | On | Shared between access points from MR 30 on |
| 802.11r | Off | Not with NAT mode, Layer 3 roaming or WPA3 192-bit [27] |
| 802.11r, *Adaptive* | — | Apple devices only; WPA2 only |
| 802.11k, 802.11v | On | 802.11k can be turned off from MR 33.1.4 [27] |

- **Which to choose.** 802.11r *Enabled*, after a test with the oldest clients. The SSID then also
  offers the older method to clients without 802.11r [24].
- **802.11r with change of authorization** or with mandatory DHCP needs MR 32.1, and ISE 3.3 patch 5
  or later [26].

**Layer 3 roaming** (*distributed Layer 3 roaming*) [25]:
- **Every access point must reach every other one** on UDP 9358, over all management VLANs.
- **The wired tunnel between them does not encrypt user data.**
- **No 802.11r.** Choose a Campus Gateway where voice roams between subnets.
- **No group tags.** Adaptive Policy works on bridged and NAT SSIDs [28] and through a Campus
  Gateway [4].

**Between clusters of a Campus Gateway network,** the client keeps its address in both cases. If the
second cluster has the client's VLAN, the traffic moves there. If not, it goes back to the first
cluster [10].

## Wireless policy enforcement

The access point enforces policy in every forwarding mode [29], [4]. The Campus Gateway trusts the
markings and tags it receives [5].

**Firewall rules** belong to an SSID or to a *group policy* [30]:

| Rule | Matches | Behaviour |
|---|---|---|
| Layer 3 | Destination address and port | Stateless; at most 1,800 per access point |
| Layer 7 | Application or category | Denies only |

- **Order.** From the top, the first match applies. Without a match the traffic is permitted [30].
- **Clients among themselves** are not covered by these rules. Turn on Layer 2 isolation [30].

**Group policies** also carry bandwidth, VLAN, splash page and schedule [29]:
- **A client gets one policy at a time,** by RADIUS attribute, pre-shared key, device type or by
  hand [29].
- **By RADIUS** the server sends the policy's name, usually in `Filter-Id` [31].
- **Limits:** about 100 policies per network; at most 3,000 clients assigned by hand [29].
- **Device type** is guessed from the first web request and can be wrong [29]. Do not use it for
  security.

**Adaptive Policy** (group tags) [28]:
- **Order of the sources:** group policy, RADIUS, port, SSID, VLAN, unknown.
- **RADIUS must send the group in every answer.** The group stays with the client when it roams.
- **Clients on the same access point** are kept apart too.
- **Protection against a wrong switch port.** If no tagged frames arrive after the link comes up,
  the access point stops tagging and logs *Adaptive Policy state change*. **Watch for this event:**
  policy is then off without any client noticing.
- **Campus Gateway:** switch on tagging at the gateway and the switch port above it together. The
  way back in after a mismatch is the gateway's Local Status Page, with group 2 [4].

How groups and rules are written is in [meraki-dashboard.md](meraki-dashboard.md#policy-model).

## RF optimization

**Radio Resource Management** runs in the dashboard, per dashboard network. Access points of two
networks do not plan together. The event log called it *Auto RF* until 2026 [32].

| | RRM | AI-RRM |
|---|---|---|
| Tier | Essentials | Advantage [33] |
| Data | Current | Last 14 days [33] |
| Channel changes | Every 30 minutes, when worth it [32] | Every hour, few during the *busy hour* [33] |
| Superfluous 2.4 GHz radios | Stay on | Turned off (*Flexible Radio Assignment*) [33] |
| Channels with radar or jamming | Left at the event | Avoided for 1 to 6 days, per access point [33] |

- **Channel width** is automatic or fixed. Cisco's values: 40 MHz on 5 GHz; on 6 GHz 80 MHz in the
  US and 40 MHz in Europe [32]. In dense networks set it by hand [34].
- **Without a scanning radio** (MR28, MR78), the access point changes channels at night only [32].
- **RF profiles** hold bands, power range, width and data rates per group of access points, up to 50
  [35].

**Client steering:**

| Function | What it does | Default |
|---|---|---|
| Band steering | Moves clients from 2.4 to 5 GHz, never to 6 GHz [36] | Per RF profile |
| Client balancing | Moves clients to a less loaded access point, by 802.11v or by refusing twice; then lets them stay [37] | Off |

Client balancing speaks by broadcast (UDP 61111), so it works only between access points of one
management VLAN [37].

**Cisco's design values for offices** [34]:
- One access point per 110 to 185 m², 12 to 15 m apart, on ceilings of 2.4 to 3 m.
- Lowest data rate 12 or 24 Mbps. Higher values shrink the cell and can open gaps.
- Large rooms: 50 users per 5 GHz radio.

**6 GHz at standard power** (*AFC*) is offered in the US and Canada. The access point must know its
position, by GPS or from a neighbour within 200 m or on the same switch, and renew the permit every
24 hours [38].

**Wi-Fi 7:**
- **WPA3 or Enhanced Open is required** for Wi-Fi 7 rates and multi-link operation [39]; see
  [wlan-security.md](../../techniques/wlan-security.md#band-and-generation-constraints).
- **Wi-Fi 7 can be turned off per SSID** from MR 32.1 [3], for clients that fail with it.
- **CW9178I and CW9179F** can join their two 5 GHz radios into one that uses every channel, from
  MR 33.1.1 [35]. Useful where 5 GHz channels are few.

## Power saving

The 802.11 mechanisms are in [wlan-power-save.md](../../techniques/wlan-power-save.md).

**Clients:**
- **U-APSD** is on whenever WMM is on; the *BSS max idle period* is on by default [40].
- **Target wake time** is listed for all Wi-Fi 6 models "with a firmware upgrade" [41], without a
  release or a setting; see [Open items](#open-items).
- **Beacon and DTIM intervals cannot be set** [24]. Check handsets that ask for a certain DTIM.

**Access points:**

| Way | What it does | Limits |
|---|---|---|
| Radios off (*deep sleep*) | Turns 2.4 and 5 GHz off, per RF profile; the access point stays reachable | From MR 28.5, by API only, with meshing disabled [42] |
| PoE schedule on the switch port | Cuts the power | Back within 7 days, the access point gets its last channel plan again [32] |

- **Low PoE class.** The access point turns functions off. On the CW9176I, CW9176D1 and CW9178I a
  profile chooses which radios keep their full streams [43].
- **LLDP must be on** at a Catalyst switch port, or the access point can stay at 802.3af power [44].
- **Energy reports** are in the dashboard as *early access*, partly estimated [45].

## Location

The methods are in [indoor-location.md](../../techniques/indoor-location.md). The dashboard computes
Wi-Fi and BLE positions; Cisco Spaces or another server can take them over an interface (*Scanning
API*) [46].

| What is located | Method | Accuracy stated | Needs |
|---|---|---|---|
| Wi-Fi clients | Signal strength | Improved "up to 3.5 meters" [46]; not a promise | Three access points at −67 dBm or better, 25 dB SNR |
| BLE tags | Signal strength | 50 % within 2.2 m, 90 % within 4.1 m, in Cisco's test [46] | Three access points; BLE scanning, off by default |
| UWB tags | UWB | None in these documents | Cisco Spaces; MR 32.2 [3] |
| Smartphones with UWB, by themselves | UWB, time difference | None in these documents | Wi-Fi 7 access points with UWB; *early access* [47] |
| Wi-Fi tags of AeroScout or Ekahau | Signal strength, sent to the vendor's server [46] | None | — |

**Layout** [46]:
- A ring of access points along the outer walls, then the inside. Accuracy falls outside the ring.
- 2.5 to 3.5 m high, all at the same height, omnidirectional antennas, not above the ceiling tiles.
- More access points in range help: with nine instead of four hearing the tag, Cisco's average error
  fell by over 40 %.
- **Phones change their address.** Only those logged in to the Wi-Fi can be followed.

**Automatic placement** (*AP Auto Locate*) finds the access points' positions on the floor plan
[47]:
- **How:** ranging between access points by FTM, on most Wi-Fi 6 and later models from MR 31.1; also
  by UWB on the CW9176I, CW9176D1, CW9178I and CW9179F from MR 32.1.
- **Needs** four access points with a known position per floor, by GPS or by hand, and a fifth to
  place.
- **Channels change while it runs,** about 15 minutes, so do it outside working hours.

## IoT

**One access point has one IoT role at a time** [48]. Until the settings page that assigns roles per
access point leaves *early access*, one kind excludes the others in the whole dashboard network
[49].

| Role | Access points | Path | Limits |
|---|---|---|---|
| BLE scanning and beacons | Wi-Fi 6 and later | Through the dashboard, or by MQTT to your own broker | MQTT needs the Advantage tier [50] |
| Two-way BLE (*Sensor Connect*) | Wi-Fi 6 and later, MR 32.2.4 | To Cisco Spaces, or to partner applications by MQTT | **Beta, Dec. 2026;** full functions with Advantage [51] |
| Zigbee door locks (ASSA ABLOY Vingcard) | Most models. A controller role is needed on one MR57, CW9164, CW9166, CW9176, CW9178 or CW9179F | To the Visionline server on site | MR 31.1.1; fixed addresses for the access points [52] |
| Shelf labels, Vusion | Wi-Fi 6 and 6E models, CW9172I; CW9176I in beta | From an application on the access point to Vusion's cloud, not through the dashboard | Listed models only [49] |
| Shelf labels, Hanshow and SoluM | Wi-Fi 6E and 7 with USB | USB gateway, treated as a wired client | Often 802.3bt; SoluM's guide asks for Advantage [53], [54] |

- **Applications of your own on the access point:** none are described. Only Vusion's runs there.
- **PoE.** The USB gateway needs power beyond the radios. Check the table of the label vendor's
  guide before keeping 802.3at switches [53].

## Service discovery (Bonjour)

| | Bridged SSID | Campus Gateway |
|---|---|---|
| Function | *Bonjour forwarding*: passes requests to other VLANs [55] | *mDNS gateway*: learns services and answers for them [5] |
| Default | Off | Off; all mDNS is dropped [5] |
| Filter | By service, per VLAN [55] | By service, per SSID [5] |
| Nearby services only | No | Always: services of the 24 strongest neighbours [5] |
| Limit | Not to the native VLAN [55] | 20,000 records [5] |

## Security

The WLAN's part of the campus Security sections. The NAC side is in
[access-manager.md](access-manager.md#security) or [ise.md](ise.md#security), what spans products in
[meraki-campus-solution.md](meraki-campus-solution.md#security).

### Endpoint authentication

| Login checked by | How the access point reaches it |
|---|---|
| Access Manager | Through its management tunnel; nothing to set up |
| Your RADIUS server, such as ISE | Each access point is a RADIUS client. For tunnelled SSIDs the Campus Gateway stands in, with one address [4] |
| The access point itself (*Local Auth*) | It checks certificates, or passwords against one LDAP server [56] |

- **RadSec** runs over TLS, normally on TCP 2083, with a certificate for each access point from the
  dashboard [57]. MR 31.1 added tunnelled SSIDs and change of authorization [3]. **It does
  not meet ISE 3.5,** whose guide documents DTLS only ([ise.md](ise.md#endpoint-authentication)).
- **When no RADIUS server answers,** connected clients stay and new ones are refused. *Extended
  Local Authentication* lets known clients in from memory, by certificate or MAC address, for up to
  7 days. It keeps the VLAN but **not the group**. It needs MR 31.1.8, 31.2.6 or 32.1.4, or later in
  each line [56].
- **Local Auth** remembers a login for 24 hours at most, and does not support PEAP with MSCHAPv2
  [56].
- **Change of authorization:** new login or disconnect, on UDP 1700 for ISE and UDP 3799 for others
  [58]; a Campus Gateway takes UDP 1700 only [4]. The request must come from the address of
  a server in the SSID's list [58], so mind load balancers. Repeaters do not support it
  [58].
- **Fast roaming with change of authorization** needs MR 32.1, bridged SSIDs and ISE 3.3 patch 5.
  Before MR 32.1, a client on such an SSID logged in anew at every access point [58]. Cisco
  describes it for WPA2-Enterprise; for WPA3 see [Open items](#open-items). With a Campus Gateway
  both work together [4].

### Posture

With ISE only. The access point redirects the client after its 802.1X login to ISE and changes its
access when ISE reports the result. Set the splash page to *Cisco ISE Authentication* and put the
ISE addresses into the *walled garden*, the list of what a client reaches before it is admitted
[59].

### Guest and BYOD onboarding

| Page (*splash page*) [60] | Guest does | Works on an SSID that is [61] | Without the cloud, by default [60] |
|---|---|---|---|
| Click-through | Accepts the terms | Any | Everybody gets in |
| Sponsored | Names a sponsor, who confirms by e-mail | Open, Enhanced Open, with a password or a key per device | Not stated |
| SMS | Enters a code; after 25 messages you need an account with Twilio | Open, Enhanced Open, with a password or keys without RADIUS | Not stated |
| Sign-on | Logs in, against the dashboard, RADIUS, LDAP, Active Directory or Google | Open or with a password [60] | Only guests already logged in stay |
| ISE | What the ISE portal asks | With MAC or 802.1X login | ISE decides |

- **Decide the behaviour without the cloud** with the legal side, and set it by hand (*Controller
  disconnection behavior*) [60].
- **Anybody with an address in the sponsor domain can approve,** not only the person named. To limit
  this, use a separate mail domain. A visit lasts 30 minutes to 6 weeks [62].
- **Keep guests out of the LAN** with the rule *Deny Local LAN*. It covers private IPv4 addresses
  and lets DNS and DHCP pass [63]. Deny public addresses that you use inside, and IPv6, by
  rules of your own.
- **Turn on client isolation.** It is off by default on bridged SSIDs, and stops clients with fixed
  addresses [64].
- **ISE portal:** keep ISE reachable after the login, since some systems go on using it and
  otherwise lose the network [65].
- **OpenRoaming** through Cisco Spaces, with one SSID per dashboard network. Use MR 31.1.6 or later,
  from which the access points reach Spaces directly [66].
- **Personal devices:** a key per user with a *Wi-Fi Personal Network*; see [WLAN
  security](#wlan-security). The self-service portal for it is a partner's, Splash Access [67].

### Infrastructure device authentication

From CWC 27.1.1 an access point can log in to its switch port with its factory certificate (SUDI) by
EAP-TLS. Cisco recommends ISE as the server [68].

- **The setting comes from the dashboard,** so a new access point must first go online on a
  restricted port, and then move [68].
- **The switch port is the difficult part;** see
  [meraki-campus-switch.md](meraki-campus-switch.md#infrastructure-device-authentication).

### Link encryption

MACsec between access point and switch, with keys from the 802.1X login or a pre-shared key, and
AES-128 or AES-256 [68]:

| Access points | MACsec from [68] |
|---|---|
| CW9164, CW9166I, CW9166D1, CW9176I, CW9176D1, CW9178I, CW9179F | MR 33.1.1 |
| CW9162, CW9163E, CW9171I, CW9172I, CW9174I, CW9174E | CWC 27.1.1 |
| CW9172H | None; 802.1X only |
| MR models | None listed |

- **The switch must be a Catalyst under device configuration** [68], so this does not go with
  the cloud fabric.
- **A failed negotiation takes the access point offline** when the switch demands encryption
  [68]. Start with a switch policy that tolerates clear traffic.
- **The tunnel to a Campus Gateway** has its own encryption, off by default; see
  [Forwarding](#forwarding).

### First-hop security

- **DHCP and RA guard** per SSID stop clients that act as DHCP server (IPv4 and IPv6) or IPv6 router
  [69].
- **Keep *mandatory DHCP* on.** Without it, IP source guard and ARP inspection on the access point
  are off too [24].

### WLAN security

The modes are explained in [wlan-security.md](../../techniques/wlan-security.md).

| Use | Mode | Notes |
|---|---|---|
| Staff | WPA3-Enterprise, or with transition | Transition uses WPA2 at 2.4 and 5 GHz and WPA3 at 6 GHz, from MR 31.1 [70] |
| Highest security | WPA3-Enterprise, 192-bit | EAP-TLS only. With Wi-Fi 7 on SSIDs 13 to 15 only [70] |
| Shared password | WPA3-Personal, or with transition | Transition together with 6 GHz from MR 32.1 [3] |
| Guests | Enhanced Open (OWE) | Transition from MR 32, at 2.4 and 5 GHz on Wi-Fi 6 and 6E only [70]; with MAC login from MR 32.2 [3] |
| Devices without 802.1X | Key per device | WPA2 only, see below |

- **One old SSID can cost Wi-Fi 7.** At 6 GHz the SSIDs work in fixed groups: 1 to 4, 5 to 8, 9 to
  12 and 13 to 15. A WPA2 or open SSID turns its whole group back to Wi-Fi 6E [70]. Number the
  SSIDs so that old ones share a group. Before MR 32.1.4 one such SSID affected the whole access
  point [70].
- **On Wi-Fi 7 access points** choose GCMP-256 in the advanced settings, and for passwords also the
  key type SAE-EXT [70].

**Several keys on one SSID** (*identity PSK*, iPSK):

| | Without RADIUS [71] | With RADIUS or Access Manager [72] | *Easy PSK*, with RADIUS [72] |
|---|---|---|---|
| Keys are | In the dashboard | On the server, by MAC address | On the server |
| Device registered beforehand | No | Yes | No |
| Limit | 5,000 per SSID; 50 before MR 30.1 | The server's | The server's |
| From | MR 27.1 | MR 26.5 | MR 32.1.3 |
| WPA3, 6 GHz, Wi-Fi 7 | No | No | No |
| 802.11r | No | Not stated | Not stated |

- **Easy PSK needs a server that knows Meraki's own RADIUS attributes** and tries its keys against
  the login [72]. Ask the maker of the server.
- **With an MX as concentrator,** keys by RADIUS do not work [72].
- ***Wi-Fi Personal Network*** lets a user's devices see each other and nobody else's, in one VLAN.
  From MR 29.4.1, on Wi-Fi 7 models from 31.1.2. It works on bridged SSIDs only, not in a tunnel,
  and does not separate clients behind repeaters [67].

**Rogue and attack detection** (*Air Marshal*):

| Found | Means [69] |
|---|---|
| Rogue SSID | An access point whose radio address resembles a MAC address on your wired network |
| Other SSID | A neighbour, not seen on your network |
| Spoof | Somebody uses your SSID and your access point's address |
| Malicious broadcast, packet flood | Forged or too many management frames |

- **Access points with a scanning radio** watch all the time. Without one, a serving access point
  scans the other channels once a day or when it has no clients [73]. For a site with MR28 or
  MR78 only, plan dedicated sensors, about one for four access points [73].
- **Offer all VLANs on the access point's port,** or rogues in the missing ones are not recognised
  [73].
- **Rogues can escape.** The comparison needs similar wired and radio addresses [73], which a
  home router need not have. Protect the switch ports as well.
- **Containment is off by default.** Clients of a rogue can be disconnected automatically or by hand
  [73]. It fails at 6 GHz [73] and against any network with protected management frames, so
  WPA3 [69].
- **The law.** Cisco warns of legal consequences when a neighbour's network is hit [73]. Get
  approval first.

### Threat containment

- ***Client exclusion*** by hand from MR 32.1.1: up to 100 MAC addresses per SSID. Automatic from
  CWC 27.1.1: after 4 failed logins or 6 failed associations, for 60 seconds by default and up to 7
  days, on all SSIDs of the dashboard network [74].
- **By ISE:** a new login into a quarantine group, or a disconnect, by change of authorization.
  Access Manager cannot do this ([access-manager.md](access-manager.md#threat-containment)).
- **DNS filtering** by Cisco Umbrella. The automatic connection is closed to new customers since
  Apr. 26, 2025; the manual one remains [75].
- **Traffic inspection** against attacks is not a function of the access point or the Campus Gateway
  in the guides read. A firewall must do it.

## Application experience

The WLAN's part. The class model is in
[meraki-campus-solution.md](meraki-campus-solution.md#application-experience).

### Application recognition

- **On the access point.** It recognizes applications and acts on them: it can mark, limit or block
  them [76].
- **NBAR** names more than 1,500 applications. It works only if **all** access points of the
  dashboard network are Wi-Fi 6 or newer, on firmware 27 or later [76].
- **With a Campus Gateway** the access point still does it [5]. The gateway neither recognizes nor
  marks.
- **Applications of your own** are entered by host name, address or port [77].

### Classification and marking

**From the network to the client,** the Wi-Fi class follows the DSCP. The table is that of RFC 8325
([qos.md](../../techniques/qos.md#mapping-between-layers)), except for AF1x, which goes to background [78]:

| DSCP | Wi-Fi class |
|---|---|
| 46, 44 | Voice |
| 24 to 40: CS3, AF3x, CS4, AF4x, CS5 | Video |
| 0; 16 to 22: CS2, AF2x | Best effort |
| 8 to 14: CS1, AF1x | Background |

**Voice needs no correction here,** other than on access points of other makers that send DSCP 46 as
video.

**From the client to the network** the access point keeps the client's DSCP [78]. A PC that marks
its games as voice gets voice priority; the rules below can overwrite it.

**Traffic shaping rules** give an application a DSCP, with it a Wi-Fi class, and a rate limit
[78], [77]:

| Default rules mark | DSCP |
|---|---|
| Voice (SIP) | 46 |
| Webex and Skype | 34 |
| All video and music | 18 |
| Software updates | 10 |

The values are those of Cisco's validated campus design, which uses the default rules [79].

- **On in new networks, off in older ones** [77]. Check it for every SSID.
- **Microsoft Teams is not named** in the published defaults. Add a rule for *All voice & video
  conferencing*, and look at the DSCP in a capture. One rule gives sound and picture the same class;
  let managed PCs mark them apart where that matters.
- **Four rules of your own** at most while the default rules are on. Your rule wins over a default
  one [77].
- **Before the splash page login** the rules do not apply [77].

**Behind the access point:**
- *Bridged SSID:* turn on QoS in the switches
  ([meraki-campus-switch.md](meraki-campus-switch.md#classification-and-marking)).
- *Tunnelled to a Campus Gateway:* the DSCP is copied to the outer header, and the gateway passes it
  on unchanged [5].

### Queuing and scheduling

- **Four Wi-Fi classes,** with a queue for each class and client [78]. The higher ones reach the
  air sooner; nothing is guaranteed.
- **Rate limits** per SSID, client and application. *SpeedBurst* lets a client use four times its
  limit for up to five seconds [77].
- **Limit the others, not voice.** Cisco's advice for calls is 5 Mbit/s per client, with voice
  exempt [80]. Limits below that keep slow clients on the air longer.
- **Radio first.** For calls Cisco asks for -67 dBm, 25 dB of signal above noise, and channels less
  than half used [80].

**Fast Lane** (Apple devices) lets the administrator choose, by a profile on the device, which apps
may mark their traffic [78]. The profile needs a device management system.

**Stream classification (SCS, MSCS)** is not mentioned in the QoS page [78] or the list of
firmware functions [3].

### Application policy

The rules belong to an SSID or to a **group policy** [80]. The second follows the person: RADIUS
returns the name of the policy at login ([Wireless policy
enforcement](#wireless-policy-enforcement)). This is the way to treat priority users; see
[Application policy](meraki-campus-solution.md#application-policy).

## Open items

- **Fast roaming on WPA3 with change of authorization.** Cisco's page describes it for
  WPA2-Enterprise [58] and does not mention WPA3. Test it before giving voice clients a WPA3
  SSID with ISE posture.
- **Target wake time.** The Wi-Fi 6 guide lists it for each model "with a firmware upgrade" [41];
  the feature directory names no release for it [3], and no setting was found. Look for it in the
  dashboard before promising it for battery devices.
- **Encrypted tunnels from remote sites.** The encryption guide says that access points and gateway
  must be in the same network [7]; the multi-network guide recommends encryption for remote sites,
  which are other networks [10]. Ask Cisco before sending user data over the Internet this way.
- **Accuracy of UWB location.** The Meraki documents give no figure. Ask for one, or measure in a
  pilot.
- **One network or several for a Campus Gateway.** The deployment guide still says that access
  points cannot tunnel to a gateway in another network [4]. That holds for releases before 32.2,
  which brought network groups [10].
- **Older Campus Gateway figures in circulation.** The data sheet [6] and the design guide [5] still
  show 5,000 access points and 50,000 clients, as does one paragraph of the deployment guide itself.
  They hold for releases before 32.2.3.
- **Campus Gateway in the cloud fabric.** Not in the fabric's support list; see
  [meraki-campus-solution.md](meraki-campus-solution.md#open-items).
- **Minimum firmware of the CW9172H and CW9177.** Cisco's table does not name them [2];
  [campus-wlan.md](campus-wlan.md#wi-fi-7-outdoor) has MR 32.2 for the CW9177.
- **Measured power draw.** The MR data sheets give only the limits of the PoE classes. Ask Cisco
  where a switch's PoE budget is tight.
- **SCS and MSCS.** Neither the QoS page [78] nor the list of firmware functions [3] mentions
  them. Ask Cisco if a tender requires stream classification.

## References

[1] "Meraki End-of-Life (EOL) Products and Dates," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/End-of-Life_Notices/Meraki_End-of-Life_(EOL)_Products_and_Dates (accessed 2026-12-23). Verification: the access point (MR) tables.

[2] "Product Firmware Version Restrictions," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Firmware_Upgrades/Product_Firmware_Version_Restrictions (accessed 2026-12-23). Verification: the access point rows.

[3] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: "CWC 27.1.1 Firmware Features"; "MR 32.2.X Firmware Features" (UWB asset tracking); "MR 32.1.X Firmware Features" (802.11be per SSID, WPA3 transition with 6 GHz); "MR 32.2.X" also for MAC login with OWE; "MR 31.1.X Firmware Features" (RadSec enhancements).

[4] "Campus Gateway Deployment Guide," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Campus_Gateway_Deployment_Guide (accessed 2026-12-23). Verification: "Scale and throughput" (tables "Pre 32.2.3" and "32.2.3 and later"); "Access point software and support" with its notes; "Licensing requirements"; "Network requirements"; "High Availability with Campus Gateway Clusters"; "Adding Campus Gateway to a network"; "Redundancy Port"; "Campus Gateway cluster failure detection behavior"; "RADIUS-based SSID and Campus Gateway as a RADIUS proxy" (CoA port, fast roaming).

[5] "Campus Gateway Design and Best Practice Guide," Cisco Meraki Documentation, updated Jul. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Campus_Gateway_Design_and_Best_Practice_Guide (accessed 2026-12-23). Verification: "Recommended design principles"; "How is Campus Gateway different from MX?"; "Performance guidelines"; "Architecture of a Campus Gateway Deployment"; "Recommended upstream switches and topology" (note on the Catalyst 9300).

[6] "Cisco Campus Gateway," data sheet C78-5731433-00, Cisco, PDF modified Feb. 10, 2026. [Online]. Available: https://www.cisco.com/c/dam/en/us/products/collateral/networking/wireless/campus-gateway-ds.pdf (accessed 2026-12-23). Verification: Table 1, "Product specifications".

[7] "Cisco Campus Gateway Data Plane Encryption Configuration Guide," Cisco Meraki Documentation, updated Jul. 30, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Cisco_Campus_Gateway_Data_Plane_Encryption_Configuration_Guide (accessed 2026-12-23). Verification: "Overview and Purpose"; "Limitations"; the note under "Enable data plane encryption".

[8] "Convert the CW9800H1 and CW9800L WLC to Campus Gateway Operation," Cisco Meraki Documentation, updated Nov. 30, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Convert_the_CW9800H1_and_CW9800L_WLC_to_Campus_Gateway_Operation (accessed 2026-12-23). Verification: "Introduction"; "Firmware requirements".

[9] "Meraki Cloud Sizing and Scaling Considerations and Best Practices," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Cloud_Sizing_and_Scaling_Considerations_and_Best_Practices (accessed 2026-12-23). Verification: "Devices per Network limits".

[10] "Multi-Network Deployment Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Multi-Network_Deployment_Guide (accessed 2026-12-23). Verification: "Deployment Overview"; "Software Requirements"; "Scale and Throughput"; "Network Design"; "Layer 2 vs Layer 3 roaming"; "Remote sites deployments"; "Disaster recovery"; "SSID Profiles" (note); "Firmware version constraints".

[11] "MR28 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR28_Datasheet (accessed 2026-12-23). Verification: the introduction; the specifications table, rows "Radios", "Power", "Interfaces", "Environment" and "Security" (Air Marshal "performed opportunistically").

[12] "MR57 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR57_Datasheet (accessed 2026-12-23). Verification: "Software configurable flex radio architecture for 6 GHz support"; the paragraph on dual uplinks; the specifications table.

[13] "MR46 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR46_Datasheet (accessed 2026-12-23). Verification: the specifications table.

[14] "MR46E Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR46E_Datasheet (accessed 2026-12-23). Verification: the specifications table.

[15] "MR44 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR44_Datasheet (accessed 2026-12-23). Verification: the specifications table, row "Power" (low power mode).

[16] "MR36 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR36_Datasheet (accessed 2026-12-23). Verification: the specifications table.

[17] "MR36H Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR36H_Datasheet (accessed 2026-12-23). Verification: the specifications table, rows "Power" and "Interfaces"; the comparison table ("Disables POE out functionality").

[18] "MR86 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR86_Datasheet (accessed 2026-12-23). Verification: the section on the frame rate (3.0 Gbps); the specifications table.

[19] "MR76 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR76_Datasheet (accessed 2026-12-23). Verification: the specifications table.

[20] "MR78 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Product_Information/Overviews_and_Datasheets/MR78_Datasheet (accessed 2026-12-23). Verification: the specifications table, rows "Radios" (no scanning radio) and "Environment".

[21] "SSID Modes for Client IP Assignment," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Client_Addressing_and_Bridging/SSID_Modes_for_Client_IP_Assignment (accessed 2026-12-23). Verification: "Bridge Mode"; "NAT Mode"; "Layer 3 Roaming"; "VPN - Tunnel Data to a Concentrator".

[22] "NAT Mode with Meraki DHCP," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Client_Addressing_and_Bridging/NAT_Mode_with_Meraki_DHCP (accessed 2026-12-23). Verification: "Client Addressing in NAT mode with Meraki DHCP"; "Common Problems" (roaming).

[23] "SSID Tunneling and Layer 3 Roaming - VPN Concentration Configuration Guide," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Client_Addressing_and_Bridging/SSID_Tunneling_and_Layer_3_Roaming_-_VPN_Concentration_Configuration_Guide (accessed 2026-12-23). Verification: "EoGRE Concentration"; "How SSID Tunneling Works".

[24] "Migration of a Cisco 9800 Wireless LAN Controller deployment to Cloud Managed – Design Best Practices," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Migration_of_a_Cisco_9800_Wireless_LAN_Controller_deployment_to_Cloud_Managed_Design_Best_Practices (accessed 2026-12-23). Verification: section 4.1, "Access Point Switch Ports" (also mandatory DHCP); 6, "RF parameters" (beacon and DTIM: no mapping); 7.1, "Fast Roaming Recommendations".

[25] "Wireless Layer 3 Roaming Best Practices," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_Layer_3_Roaming_Best_Practices (accessed 2026-12-23). Verification: "Distributed Layer 3 Roaming"; "Tunneling" (no encryption of data, no 802.11r).

[26] "Roaming Technologies," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Roaming_Technologies (accessed 2026-12-23). Verification: "PMKsa caching"; "OKC"; "802.11r"; "Adaptive 802.11r"; "802.11v"; "MR 32.1.X (802.11r) Fast Roaming Enhancements".

[27] "802.11k and 802.11r Overview," Cisco Meraki Documentation, updated Oct. 28, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/802.11k_and_802.11r_Overview (accessed 2026-12-23). Verification: "How do 802.11k and 802.11r help?"; "Configuring 802.11k in Dashboard".

[28] "Adaptive Policy MR Configuration Guide," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_MR_Configuration_Guide (accessed 2026-12-23). Verification: "Configuration for Static Group Assignment"; "Configuration for RADIUS assignment"; "Configuration for Group policy-based SGT assignment" (priorities, roaming); "MR safe-guarding and MS port configuration requirement".

[29] "How to Create and Apply Group Policies," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/How-Tos/Creating_and_Applying_Group_Policies (accessed 2026-12-23). Verification: "Best practices and limitations"; the tables of features and methods per platform; "By device type".

[30] "MR Firewall Rules," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/MR_Firewall_Rules (accessed 2026-12-23). Verification: the introduction; "Layer 3 Firewall Rules"; "Layer 7 Firewall Rules".

[31] "Using RADIUS Attributes to Apply Group Policies," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Group_Policies_and_Block_Lists/Using_RADIUS_Attributes_to_Apply_Group_Policies (accessed 2026-12-23). Verification: "Requirements".

[32] "RRM: Radio Resource Management for Wi-Fi Channel and Power Management," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/Auto_RF%3A__Wi-Fi_Channel_and_Power_Management (accessed 2026-12-23). Verification: the note on AutoRF and RRM; "RF Metrics" (every 30 minutes); "TPC - Transmit Power Control"; "RRM setting survivability upon AP failure or down"; "Radio Channel Width"; "Opportunistic Auto Channel".

[33] "AI-RRM," Cisco Meraki Documentation, updated Oct. 25, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/AI_-_RRM (accessed 2026-12-23). Verification: "Benefits of AI-RRM" (14 days); "How to enable AI-RRM"; "Flexible Radio Assignment"; "AI Channel Planning"; "Busy Hour".

[34] "Meraki Wireless for Enterprise Best Practices - RF Design," Cisco Meraki Documentation, updated Oct. 12, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices_-_RF_Design (accessed 2026-12-23). Verification: "Design Solutions"; "Training Room/ Classrooms".

[35] "RF Profiles," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/RF_Profiles (accessed 2026-12-23). Verification: "RF Profiles" (at most 50); "Flex Radio"; "3 Radio Support".

[36] "Band Steering," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/Band_Steering (accessed 2026-12-23). Verification: the note in "Overview".

[37] "Client Balancing," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Client_Balancing (accessed 2026-12-23). Verification: "Information Exchange" (broadcast on UDP 61111); "Client Balancing Behavior - MR 29.X and Newer Firmware".

[38] "Automatic Frequency Coordination," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Automatic_Frequency_Coordination (accessed 2026-12-23). Verification: "AFC Operation"; "Geolocation Propagation"; "Feature Matrix".

[39] "Wi-Fi 7 (802.11be) Technical Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wi-Fi_7_(802.11be)_Technical_Guide (accessed 2026-12-23). Verification: "Wi-Fi 7 Security".

[40] "Power-Saving Technologies," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Power_Saving_Technologies (accessed 2026-12-23). Verification: "U-APSD"; "802.11v".

[41] "Wi-Fi 6 (802.11ax) Technical Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wi-Fi_6_(802.11ax)_Technical_Guide (accessed 2026-12-23). Verification: "Compatible vs. Certified", rows "Power Save" and the note on firmware.

[42] "MR Radio Turned Off (Deep Sleep)," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/MR_Radio_Turned_Off_(Deep_Sleep) (accessed 2026-12-23). Verification: whole page.

[43] "How to Configure Power Settings," Cisco Meraki Documentation, updated Nov. 4, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Power_Settings (accessed 2026-12-23). Verification: "Use case"; "Available power profiles".

[44] "How to Resolve Low Power Mode on Cisco Switches," Cisco Meraki Documentation, updated Nov. 4, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Low_Power_Mode_on_Cisco_Switches (accessed 2026-12-23). Verification: "Low power mode examples".

[45] "How to Access and Use the Energy Management Dashboard," Cisco Meraki Documentation, updated Oct. 7, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Energy_Management_Dashboard (accessed 2026-12-23). Verification: "Prerequisites" (early access); "Device Power Reporting".

[46] "Location Deployment Guidelines," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Location_Deployment_Guidelines (accessed 2026-12-23). Verification: "Design - For Wi-Fi, BLE, and MQTT location"; "For BLE based location"; "Deployment - For Wi-Fi, BLE, and MQTT location"; "Signal Strength"; "For the Wi-Fi-based location"; "Privacy".

[47] "AP Auto Locate," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/AP_Auto_Locate (accessed 2026-12-23). Verification: "Requirements"; the notes on anchors and duration; "Ultra Wide Band Enhancements"; "Ultra-Wideband (UWB) Enhanced Client Wayfinding".

[48] "IoT Radio Settings," Cisco Meraki Documentation, updated Oct. 21, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/IoT_Radio_Settings (accessed 2026-12-23). Verification: "Overview" (one role per access point, early access).

[49] "Vusion Native Electronic Shelf Labels (ESL) Integration with Cloud-Managed APs," Cisco Meraki Documentation, updated Dec. 3, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Vusion_Native_Electronic_Shelf_Labels_(ESL)_Integration_with_Cloud-Managed_APs (accessed 2026-12-23). Verification: "ESL Architecture"; "HF ESL Supported Models"; the warning under "HF ESL Prerequisites".

[50] "MR MQTT Data Streaming," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/MR_MQTT_Data_Streaming (accessed 2026-12-23). Verification: the requirements at the top (Advanced tier).

[51] "Sensor Connect on Meraki - Deployment Guide," Cisco Meraki Documentation, updated Oct. 23, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Sensor_Connect_on_Meraki_-_Deployment_Guide (accessed 2026-12-23). Verification: "Hardware and Firmware Requirements"; "License Requirements"; "Coexistence"; "Deploying Sensor Connect" (beta).

[52] "Assa Abloy Door Lock Integration with MRs," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Assa_Abloy_Door_Lock_Integration_with_MRs (accessed 2026-12-23). Verification: "IoT Controller"; "Zigbee Gateway"; "Requirements"; the notes on static addresses.

[53] "Hanshow Electronic Shelf Labels (ESL) Integration with MRs," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Hanshow_Electronic_Shelf_Labels_(ESL)_Integration_with_MRs (accessed 2026-12-23). Verification: "Supported Access Points".

[54] "SoluM Electronic Shelf Labels (ESL) Integration with MRs," Cisco Meraki Documentation, updated Nov. 4, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/SoluM_Electronic_Shelf_Labels_(ESL)_Integration_with_MRs (accessed 2026-12-23). Verification: "Supported Access Points" and the note on the licence tier.

[55] "Bonjour Forwarding," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Client_Addressing_and_Bridging/Bonjour_Forwarding (accessed 2026-12-23). Verification: "Configuration".

[56] "Meraki Local Authentication - MR 802.1X," Cisco Meraki Documentation, updated Dec. 1, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Meraki_Local_Authentication_-_MR_802.1X (accessed 2026-12-24). Verification: "Overview"; "Requirements"; "Supported Authentication Types"; "Extended Local Authentication".

[57] "Configuring RadSec (MR)," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MR_RadSec (accessed 2026-12-24). Verification: "Overview"; "Certificates"; "Enable RadSec for SSID" (port 2083).

[58] "Change of Authorization with RADIUS (CoA) on MR Access Points," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Change_of_Authorization_with_RADIUS_(CoA)_on_MR_Access_Points (accessed 2026-12-24). Verification: "CoA Considerations and Requirements"; "Dynamic Authorization Port Settings"; "CoA Request"; "Roaming with CoA".

[59] "Device Posturing using Cisco ISE," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Device_Posturing_using_Cisco_ISE (accessed 2026-12-24). Verification: whole page.

[60] "Splash Page Overview," Cisco Meraki Documentation, updated Dec. 11, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Splash_Page_Configuration/Splash_Page_Overview (accessed 2026-12-24). Verification: "MR Splash Page Options"; "Advanced splash settings" (controller disconnection behavior).

[61] "Wireless Encryption and Authentication Overview," Cisco Meraki Documentation, updated Aug. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Encryption_and_Authentication/Wireless_Encryption_and_Authentication_Overview (accessed 2026-12-24). Verification: the table of association requirements and sign-on methods; the table of EAP types.

[62] "Sponsored Guest," Cisco Meraki Documentation, updated Dec. 7, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Sponsored_Guest (accessed 2026-12-24). Verification: "Configuration".

[63] "How to Configure Deny Local LAN on the Cisco Meraki MR Firewall," Cisco Meraki Documentation, updated Dec. 4, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/'Deny_Local_LAN'_settings_in_Cisco_Meraki_MR_firewall (accessed 2026-12-24). Verification: "Overview"; "DNS and DHCP traffic still passes with Deny Local LAN enabled".

[64] "Wireless Client Isolation," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/Wireless_Client_Isolation (accessed 2026-12-24). Verification: "Bridge Mode Client Isolation".

[65] "CWA - Central Web Authentication with Cisco ISE," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/CWA_-_Central_Web_Authentication_with_Cisco_ISE (accessed 2026-12-24). Verification: "Expected Packet Flow"; "Configure CWA for Splash page" (Increase Access Speed); "Configure post-authentication access to the Cisco ISE server".

[66] "OpenRoaming integration with Cisco Spaces," Cisco Meraki Documentation, updated Sep. 30, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/OpenRoaming_integration_with_Cisco_Spaces (accessed 2026-12-24). Verification: "RADSEC Direct Architecture"; "Pre-requisites for Configuring Meraki OpenRoaming"; the note on one SSID per network.

[67] "Wi-Fi Personal Network (WPN)," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Wi-Fi_Personal_Network_(WPN) (accessed 2026-12-24). Verification: "Supported Models and Firmware"; "Supported Authentication Types"; "Design Considerations"; "User Onboarding".

[68] "MACsec Support for Access Points," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MACsec_Support_for_MR_Acces_Points (accessed 2026-12-24). Verification: "Supported hardware"; "Access switch compatibility"; "Authentication methods"; "Cipher suites"; "Fail-safe behavior".

[69] "Meraki Wireless for Enterprise Best Practices - Security," Cisco Meraki Documentation, updated Oct. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices/Meraki_Wireless_for_Enterprise_Best_Practices_-_Security (accessed 2026-12-24). Verification: "DHCP Guard and RA Guard"; "Air Marshal Classifications"; "PMF containment".

[70] "WPA3 Encryption and Configuration Guide," Cisco Meraki Documentation, updated Nov. 24, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/WPA3_Encryption_and_Configuration_Guide (accessed 2026-12-24). Verification: "WPA3 Enterprise"; "WPA3-Personal"; "Enhanced Open"; "802.11be SSID Group Configuration"; the notes on MBSSID groups.

[71] "IPSK Authentication without RADIUS," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/IPSK_Authentication_without_RADIUS (accessed 2026-12-24). Verification: "Feature Requirements and Limitations".

[72] "IPSK with RADIUS Authentication," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/IPSK_with_RADIUS_Authentication (accessed 2026-12-24). Verification: "Overview"; "Easy PSK"; "MAC Based".

[73] "Air Marshal," Cisco Meraki Documentation, updated Oct. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/Air_Marshal (accessed 2026-12-24). Verification: "Rogue SSIDs"; "Containment"; "Rogue AP Detection Outside Regulatory Domain"; "Physically Deploying Air Marshal APs".

[74] "Wireless Client Exclusion," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/Wireless_Client_Exclusion (accessed 2026-12-24). Verification: whole page.

[75] "Automatically Integrating Cisco Umbrella with Meraki Networks," Cisco Meraki Documentation, updated Oct. 7, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Automatically_Integrating_Cisco_Umbrella_with_Meraki_Networks (accessed 2026-12-24). Verification: "Overview" (warning on the end of the automatic integration).

[76] "How to Configure Next-Gen Traffic Analytics With NBAR Integration," Cisco Meraki Documentation, updated Sep. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/How_to_Configure_Next-Gen_Traffic_Analytics_With_NBAR_Integration (accessed 2026-12-24). Verification: "Overview"; "Hardware and software requirements"; "How NBAR is enabled per platform"; "Template and group policy support"; "Disable NBAR validation logic to add Wi-Fi 5 or older APs".

[77] "Traffic and Bandwidth Shaping," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/Traffic_and_Bandwidth_Shaping (accessed 2026-12-24). Verification: "Bandwidth Shaping"; "Traffic Shaping" (default rules, four rules of your own, order); "Splash Page Authentication with Traffic Shaping".

[78] "Wireless QoS and Fast Lane," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wireless_QoS_and_Fast_Lane (accessed 2026-12-24). Verification: "Fast Lane"; "Traffic Shaping Rules"; "Default Downstream QoS"; "Default Upstream QoS"; "Queuing on Meraki MR Access Points".

[79] "Hybrid Campus LAN Design Guide (CVD)," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Deployment_Guides/Hybrid_Campus_LAN_Design_Guide_(CVD) (accessed 2026-12-24). Verification: "Quality of Service" (class table); "Configure QoS in your Campus LAN" (default traffic shaping rules).

[80] "Wireless VoIP QoS Best Practices," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_VoIP_QoS_Best_Practices (accessed 2026-12-24). Verification: "Wireless Voice Best Practices"; "PCP, DSCP, and WMM mapping"; "Apple iPhones" (group policy with traffic shaping rules).

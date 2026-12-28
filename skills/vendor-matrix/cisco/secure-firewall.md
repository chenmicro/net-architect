# Cisco Secure Firewall (Threat Defense)

**Scope: two functions of the Secure Firewall with Firewall Threat Defense (FTD), managed by Firewall
Management Center (FMC), as documented for release 10.x** [1]: clustering on the 3100, 4200 and
6100, and [SD-WAN](#sd-wan) between branches and hubs. See the [Cisco hub](cisco.md) for other
product lines.

## Models and cluster size

| Model | Maximum nodes | Interface modes (minimum FMC / FTD) |
|---|---|---|
| Secure Firewall 3100 | 16 from 7.6.0; 8 before [1] | Spanned EtherChannel; Individual interface from 7.6.0 [1] |
| Secure Firewall 4200 | 16 from 7.6.0; 8 before [1] | Spanned EtherChannel; Individual interface from 7.6.0 [1] |
| Secure Firewall 6100 | 4 [1] | Spanned EtherChannel and Individual interface, clustering from 10.0.0 [1] |

All nodes of a cluster are the same model [1].

## Interface modes

- **Spanned EtherChannel (Cisco's recommendation):** one EtherChannel spans every chassis in the
  cluster. It works in routed and transparent mode and allows IPS-only interfaces (inline sets,
  passive interfaces) [1].
- **Individual interfaces:** normal routed interfaces, each with its own local IP address used
  for routing. IPS-only interfaces are not supported. Individual interfaces rely on routing
  protocols to load-balance traffic [1].
- **Main cluster IP:** on each interface it is a fixed address that always belongs to the control
  node and moves to the new control node on a change of control node [1].

## Dynamic routing

- **Spanned EtherChannel mode:** the routing process runs only on the control node, which learns
  the routes; routing packets that reach a data node are redirected to the control node [1].
- **Individual interface mode:** each node runs the routing protocol as a standalone router and
  learns routes independently. EIGRP does not form neighbor relationships with cluster
  peers in this mode [1].

## Inter-site clustering

- **Site ID:** each node gets a site ID from 1 to 8; 0 disables inter-site clustering [1].
- **FlexConfig only:** director localization, site redundancy and cluster flow mobility are
  configured only through FlexConfig [1].
- **Cluster control link (CCL):** round-trip time between units under 20 ms; the link must not
  drop or reorder packets, and a dedicated link is recommended between sites. Set the CCL MTU at
  least 100 bytes above the data interface MTU [1].
- **Individual interface mode across sites:** Cisco's reference architecture extends the CCL at
  Layer 2 across the sites [2].

## Site-to-site VPN in a cluster

- **Centralized (default):** only the control node may carry site-to-site VPN configuration; data
  nodes must not have any VPN configured. All units must run the same software version, and
  after an upgrade or downgrade every unit must be on the target version before VPN traffic
  resumes [1].
- **Distributed (opt-in):** IKEv2 site-to-site connections are distributed across the nodes [1].
  - Platforms: Secure Firewall 4200 (from FMC/FTD 10.0.0) and 6100 [1].
  - Requirements: Spanned EtherChannel mode, routed firewall mode, IKEv2 only, and a Carrier
    licence on every member [1].
  - Not supported: inter-site clustering, and interface PAT [1].
  - Capacity: the cluster's maximum VPN sessions are at most half the listed platform figure
    (listed: 4215 10,000; 4225 12,500; 4245 15,000; 6160 280,000; 6170 350,000) [1].

## SD-WAN

The firewalls can join branches to a head office without a router or a separate SD-WAN product. The
Management Center builds the tunnels and the routing with a wizard; there is no controller beside
it. It is a good firewall with a simple SD-WAN, not a third full SD-WAN next to
[Catalyst](catalyst-sd-wan-solution.md) and [Meraki](meraki-sd-wan-solution.md).

### When to choose it

| Situation | Choice |
|---|---|
| Every branch needs this firewall anyway, traffic runs mostly to one or two head offices, and the security team runs the WAN | **Secure Firewall alone** |
| Direct tunnels between branches, regions, or repair of lost packets | [Catalyst SD-WAN](catalyst-sd-wan-solution.md) |
| Voice over narrow lines, where the hub must slow down for each branch | [Catalyst SD-WAN](catalyst-sd-wan-solution.md#queuing-and-scheduling) |
| Many small sites with few network staff | [Meraki SD-WAN](meraki-sd-wan-solution.md) |
| Deep inspection and a demanding WAN at one site | An SD-WAN router with the firewall behind it |

This table is the file's own advice, from the limits below.

### Overlay and routing

| Item | Value |
|---|---|
| Topology | Hub and spoke. Branches reach each other through the hub [3] |
| Hubs in one topology | 2 at most [3] |
| Lines | One line of each branch per topology. **Two lines need a second topology** [3] |
| Tunnels | IPsec with IKEv2; one dynamic tunnel interface at the hub, static ones at the branches [3] |
| Authentication | A key that the wizard makes, a key of your own, or certificates [3] |
| Routes | BGP, set up by the wizard; the hub is the route reflector [3] |
| Group tags (SGT) through the tunnel | From 10.0 [3] |
| Multicast | Not over a dynamic tunnel interface [4], so not through these hubs |
| Releases | Hub 7.6, branch 7.3; 10.0 for BFD in the tunnels and for load sharing at the hub [3] |

- **Hubs are high-availability pairs, never clusters.** Tunnel interfaces do not work in a cluster
  [5]. The [site-to-site VPN of a cluster](#site-to-site-vpn-in-a-cluster) is another function.
- **Two hubs do not know each other.** Join them by a tunnel of their own with a routing protocol
  [3].
- **The wizard takes Threat Defense devices only.** A partner or another vendor's device gets an
  ordinary route-based VPN beside it, on a tunnel interface of its own [3].
- **Put the tunnels of a branch into one ECMP zone.** Both lines then carry traffic, and sessions move
  to the other tunnel when one fails [5]. The wizard does not do it [3]. With a *backup
  tunnel* instead, sessions break [5].
- **Turn on BFD** in the wizard where all devices run 10.0. The shortest setting is 50 ms, three times
  [3]. It works between Cisco firewalls only [5].
- **More than 400 tunnel interfaces on a pair:** set the hold time of the pair to 45 seconds
  [5]. The loss of a unit is then noticed later.

### NAT in front of a site

**The branch calls the hub, so the kind of NAT at a branch does not matter.** There are no direct
tunnels between branches that a NAT could prevent. The principle is in
[overlay-architecture.md](../../techniques/overlay-architecture.md#nat-between-the-sites).

| Place | Behaviour | Set |
|---|---|---|
| Branch | NAT traversal of IPsec, on by default, with a keepalive every 20 seconds [5]. Its address may change [3] | Leave the default |
| Hub | Must be reachable at a fixed public address | **Enter the address after NAT by hand** as *Hub Gateway IP Address* [3]. Take a static one-to-one NAT |
| Several branches, or two lines, behind one address | Told apart by the *key ID*, which the wizard makes from the topology and the device address [3] | Keep *Local Tunnel (IKE) Identity* on, with *Key ID*. Each tunnel needs its own [3] |
| Management Center | The branch can start the management connection [6] | Give the Management Center a public address or name [6] |

- **Firewall in front of the hub:** let UDP 500 and 4500 in; see
  [ipsec.md](../../techniques/ipsec.md#nat-traversal).
- **Prefer a hub without NAT.** Behind NAT, with branches whose address changes, the tunnel status is
  shown as unknown and the monitoring data are not accurate [5].
- **The guide contradicts itself:** its prerequisites ask for a public address, static or dynamic, on
  the devices, while other steps describe a hub behind NAT [3] and NAT between the
  devices [5]. Test a branch behind the carrier's NAT before a rollout over LTE or 5G.

### Path selection and breakout

*Policy-based routing* sends chosen traffic out over a chosen line: straight to the internet, or into
a tunnel. The Essentials licence is enough [7].

| Step | How it works |
|---|---|
| Match | Address, port, application; user, group or SGT [7] |
| Choice | Fixed order, or the line with the lowest delay, jitter or loss, or the best voice score [7] |
| Measurement | A ping every second, or an HTTP request to the application every 10 seconds; the mean is handed on every 30 seconds. **These times cannot be changed** [7] |

- **It compares lines; it has no target.** The guide describes no limit such as "150 ms": the
  best line wins, even when all are bad.
- **Only new connections are steered** [7]. A running call stays on a line that gets worse.
- **Only at the branch.** The dynamic tunnel interface of a hub cannot be the exit of such a rule
  [7]. Traffic from the hub to the branch follows the routing.
- **Applications are recognized by DNS.** The queries must pass through the firewall unencrypted, to
  servers that are entered as trusted [7]. Block encrypted DNS at the clients, or the rules do not
  match.
- **Not together:** the reverse path check (uRPF) on the same interface; rules by application, user
  or SGT on a cluster; rules by user or SGT on the 200 series; interfaces in a virtual router of your
  own [7].

**Queuing is the weak point.** QoS on the firewall only limits rates. It does not work on tunnel
interfaces or on interfaces in an ECMP zone [8]. Voice has no priority inside the tunnel, so leave
room on the line, or let a router in front do the shaping.

**Cisco Secure Access:** the Management Center can build the tunnels by itself from 10.1 [3]. One
tunnel takes 1 Gbps; up to eight can share the load [9]. Each internet line needs a topology of its
own, and clusters are not supported [5]. When to inspect in the cloud is in
[dia-local-breakout.md](../../techniques/dia-local-breakout.md).

### Models and sizes

| Model | Firewall and IPS | IPsec | VPN peers | Use |
|---|---|---|---|---|
| 220 | 1.5 Gbps | 1.2 Gbps | 50 [10] | Small branch |
| 240P | 3 Gbps | 3 Gbps | 75 [10] | Small branch |
| 1210 | 6 Gbps | 5 Gbps | 200 [11] | Branch |
| 1220 | 9 Gbps | 10 Gbps | 300 [11] | Branch |
| 1230 | 9 Gbps | 13 Gbps | 500 [11] | Large branch, small hub |
| 1240 | 12 Gbps | 18 Gbps | 1,000 [11] | Large branch, small hub |
| 1250 | 18 Gbps | 22 Gbps | 1,500 [11] | Hub |
| 3105 | 10 Gbps | 5.5 Gbps | 2,000 [12] | Hub |
| 3110 | 17 Gbps | 8 Gbps | 3,000 [12] | Hub |
| 3120 | 21 Gbps | 10 Gbps | 7,000 [12] | Hub |
| 3130 | 38 Gbps | 17.8 Gbps | 15,000 [12] | Large hub |
| 3140 | 45 Gbps | 22.4 Gbps | 20,000 [12] | Large hub |

The uses are the file's own. Conditions: Threat Defense software, packets of 1,024 bytes; **the IPsec
figure is without inspection** (*fastpath*). For the 3110 to 3140 Cisco also gives projected IPsec
figures with offload, 11 to 39.4 Gbps [12].

- **Throughput ends before the peers do.** A 3105 has room for 2,000 peers, but 100 branches with 50
  Mbps in use nearly fill its 5.5 Gbps.
- **Count one peer for each line of a branch,** the careful way; see [Open items](#open-items).
- **At most 1,024 tunnel interfaces** on a device, static and dynamic together [5].
- **Management Center:** 50 devices on the 1800, 300 on the 2800, 1,500 on the 4800; two of
  them as active and standby [13].

### Onboarding and monitoring

- **Zero-touch by serial number** for the 200, 1200 and 3100 series, and the older Firepower 1010, 1100
  and 2100. Not for clusters [6]. A pair needs a static address on the outside interface, or the
  management interface [6]. All others register with a key.
- **Device templates** put a new branch into the topologies while it is registered [14].
- **The *SD-WAN Summary*** shows lines, tunnels, the busiest applications, and delay, jitter, loss and
  voice score for each line. The values are refreshed every 5 minutes, and need path monitoring and a
  rule that uses it [3].

### Open items

- **Load sharing at the hub:** the SD-WAN chapter offers ECMP on the dynamic tunnel interface from 10.0
  [3]; the list of limitations in the VPN chapter still says that it is not supported [5].
  Test it.
- **Branch without a public address:** the prerequisites of the wizard ask for one [3], while NAT
  traversal exists for this case [5]; see [NAT in front of a site](#nat-in-front-of-a-site).
- **VPN peers:** the data sheets do not say whether two tunnels to one branch count as one peer or two.
- **Tunnel interfaces at a hub:** the guide does not say whether the interfaces that a hub makes for
  each branch count toward the 1,024.

## References

[1] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Clustering:
Secure Firewall 3100/4200/6100," Cisco, updated Nov. 11, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/ha-scale-cluster.html
— verify in: Prerequisites for clustering (model requirements, hardware and software
requirements); Clustering configuration > Cluster interfaces (Spanned EtherChannels, Individual
interfaces, Cluster control link reliability for inter-chassis clustering); Create a Cluster,
step 3 (site ID); Configure distributed Site-to-Site VPN; Reference for Clustering > Dynamic
routing, Dynamic routing in individual interface mode; History for clustering. Confirmed
Nov. 13, 2026.

[2] "Secure Firewall Reference Architecture for Individual Interface Mode Clusters," Cisco.
[Online]. Available:
https://secure.cisco.com/secure-firewall/docs/secure-firewall-reference-architecture-for-individual-interface-mode-clusters
— verify the CCL design for inter-site clusters. Confirmed Nov. 13, 2026.

[3] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — SD-WAN," Cisco,
updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/secure-connections-sd-wan.html
(accessed 2026-12-28). Verification: "SD-WAN features"; "Guidelines", "Limitations", "License
requirements" and "Prerequisites for using SD-WAN wizard"; "Configure an SD-WAN topology using the
SD-WAN wizard", steps 3 to 7; "Sample configurations for dual-ISP deployment"; "SD-WAN summary
dashboard".

[4] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Multicast," Cisco,
updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/routing-multicast.html
(accessed 2026-12-28). Verification: the interface, clustering and routing limitations of multicast
routing over IPsec tunnels.

[5] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Site-to-Site VPN,"
Cisco, updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/secure-connections-s2s.html
(accessed 2026-12-28). Verification: "Guidelines for virtual tunnel interfaces"; "Limitations for
Virtual Tunnel Interfaces"; the BFD note in the advanced tunnel options; "Secure traffic using
Cisco Secure Access and Firewall Threat Defense devices"; "NAT settings" in the advanced tunnel
options (*Keepalive Messages Traversal*); "Dynamic VTI limitations" (hub behind NAT).

[6] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Device
Registration," Cisco, updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/get-started-device-registration.html
(accessed 2026-12-28). Verification: "Add a device using the serial number (zero-touch
provisioning): basic configuration", supported models and the lines before them; the note on a device
without a public IP address and *Manager Remote Access*.

[7] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Policy-Based
Routing," Cisco, updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/routing-policy-based.html
(accessed 2026-12-28). Verification: "Licenses" and "Best practices for policy-based routing";
"Path monitoring metrics for best path route determination", default monitoring timers; "Interface
Ordering" in the configuration steps.

[8] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Quality of
Service," Cisco, updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/network-policies-qos.html
(accessed 2026-12-28). Verification: "QoS interface limitations"; "Guidelines and limitations for
QoS policies".

[9] "Cisco Secure Firewall Threat Defense SD-WAN Design and Deployment Guide," Cisco, updated Sep.
30, 2025. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/cvd/secure-firewall-sdwan-deployment-guide.html
(accessed 2026-12-28). Verification: "SD-WAN Architecture with Management Center and Threat Defense
Devices"; "Equal-Cost Multi-Path (ECMP)"; "Threat Defense SD-WAN Branch Secure Internet Access High
Availability (HA)".

[10] "Cisco Secure Firewall 200 Series Data Sheet," Cisco, updated Oct. 6, 2026. [Online].
Available:
https://www.cisco.com/c/en/us/products/collateral/security/firewalls/secure-firewall-200-series/secure-firewall-200-ds.html
(accessed 2026-12-28). Verification: Tables 2 and 4.

[11] "Cisco Secure Firewall 1200 Series Data Sheet," Cisco, updated Jul. 9, 2025. [Online].
Available:
https://www.cisco.com/c/en/us/products/collateral/security/firewalls/secure-firewall-1200-series-ds.html
(accessed 2026-12-28). Verification: Tables 6 and 8.

[12] "Cisco Secure Firewall 3100 Series Data Sheet," Cisco, updated Oct. 6, 2026. [Online].
Available:
https://www.cisco.com/c/en/us/products/collateral/security/firewalls/secure-firewall-3100-series-ds.html
(accessed 2026-12-28). Verification: Table 2.

[13] "Cisco Secure Firewall Management Center x800 Series Data Sheet," Cisco, updated Feb. 27,
2026. [Online]. Available:
https://www.cisco.com/c/en/us/products/collateral/security/firesight-management-center/x800-series-ds.html
(accessed 2026-12-28). Verification: "Maximum number of sensors managed"; "High Availability".

[14] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Device
Registration Using Device Templates," Cisco, updated Dec. 15, 2026. [Online]. Available:
https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/get-started-device-templates.html
(accessed 2026-12-28). Verification: "Configure an SD-WAN VPN connection"; "Add a device to an
SD-WAN topology in a dual ISP deployment".

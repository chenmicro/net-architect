# Cisco Meraki Campus Switches

**Scope: the switches of the [Meraki campus](meraki-campus-solution.md)**, checked Dec. 24, 2026:
the MS switches on sale, what the Meraki dashboard does with Catalyst and C9000 Smart switches, how
each series enforces policy between groups, the security functions of the ports, and QoS. The
hardware of the Catalyst series, their ports and PoE and their levels are in
[campus-switch.md](campus-switch.md), since both Cisco campus solutions use them. The dashboard and
its licences are in [meraki-dashboard.md](meraki-dashboard.md); see the [Cisco hub](cisco.md) for
other product lines.

It follows the layout in
[campus-network.md](../../scenarios/campus-network.md#applying-the-levels-in-a-vendor-file). There
is no chassis ladder, since no MS chassis exists.

## Series on sale

Two MS series are on sale: the **MS130** and the **MS150**. A series is on sale when Cisco's
end-of-life list gives no end-of-sale date for it, or one that has not passed [1]. The MS family
data sheet of July 2026 still shows the MS210, MS225 and MS450 [2]; the list decides.

**Off sale** [1]:

| Series | Last order date | End of support | Note |
|---|---|---|---|
| MS450 | Oct. 29, 2026 | Oct. 31, 2031 | The last aggregation switch |
| MS210, MS225 | Apr. 30, 2026 | Apr. 30, 2031 | — |
| MS250, MS350, MS355 | May 30 to Aug. 8, 2025, by model | Aug. 8, 2030 | — |
| MS390 | Mar. 8, 2025; the MS390-48UX2 Feb. 13, 2025 | Mar. 28, 2032; the MS390-48UX2 Apr. 4, 2032 | Runs IOS XE; can still take any fabric role |
| MS120, MS125 | Mar. 28, 2025; the MS120-8FP Feb. 20, 2025 | Mar. 28, 2030 | — |
| MS410 | Sep. 28, 2024 | Sep. 28, 2029 | — |
| MS425 | Jun. 24, 2024 | Sep. 28, 2029 | — |

The MS220, MS320 and MS420 and older series are past their end of support [1].

**What replaces them.** For Layer 2 access, the MS130 or MS150. For routed access, distribution,
core or the fabric, a Catalyst or C9350 switch in cloud configuration
([below](#catalyst-switches-in-the-dashboard)); no MS switch on sale runs OSPF.

## Generations

The documents name no ASIC for the MS series, so the generation goes by software:

| Software | Runs on | State |
|---|---|---|
| MS firmware | MS130 (from MS 15.23), MS150 (from MS 17.1.4) [3], and the older MS series | Current; MS 18 is the newest version in the feature list [4] |
| CS firmware | MS390 and cloud-managed Catalyst 9300 | Ended; no further development [5]. Move to IOS XE |
| IOS XE, cloud configuration | MS390, Catalyst 9000 and C9000 Smart switches | Current; see [Catalyst switches in the dashboard](#catalyst-switches-in-the-dashboard) |

An MS130 on MS 17.2.1 or later cannot go back to an earlier version [3].

## Reading a model name

| Part | Meaning |
|---|---|
| MS130, MS150 | Series |
| 8, 12, 24, 48 | Downlink ports |
| T, or no letter | No PoE |
| P | PoE; on the MS150-24P with 370 W |
| LP, FP | MS150-48: 370 W or 740 W of PoE |
| X (MS130) | Some 2.5G ports, and SFP+ uplinks |
| MP (MS150) | Some 5G ports with 60 W |
| -4G, -4X (MS150) | Four uplinks at 1G or at 10G |
| -I (MS130-8P-I) | Internal power supply |
| R (MS130R) | Industrial model |
| -M on a Catalyst switch | Ordered for the dashboard; needs no conversion |

The meanings follow from the model tables [6], [7]; Cisco publishes no key.

## Distribution and core

No MS switch is on sale for these places. In a Meraki campus they are Catalyst switches: the
Catalyst 9500 high performance, 9300X fiber models and C9350 fiber models can be in the fabric, the
C9550 can be managed without it. Their capacity and ports are in
[campus-switch.md](campus-switch.md#distribution-and-core), their releases in the next section.

## Catalyst switches in the dashboard

The minimum IOS XE release for each way of management
([Deployment models](meraki-dashboard.md#deployment-models)) and for the fabric:

| Series | Cloud configuration [8] | Device configuration [9] | Place in the cloud fabric [10] |
|---|---|---|---|
| C9200L | 17.15 | 17.15.3 | Layer 2 access, outside the fabric |
| C9200, C9200CX | 17.18.1; C9200CX-8PT-2G 26.1.1 | 17.15.3; C9200CX-8PT-2G 26.1.1 | Layer 2 access, outside the fabric |
| C9300, C9300L | 17.15; the higher-scale (B) and 90 W (H) models and the C9300L models with -4G or -2Q uplinks 17.18.1 | 17.15.3 | Leaf, spine and border from 17.18.5 |
| C9300LM | 17.18.1 | 17.15.3 | Layer 2 access, outside the fabric |
| C9300X | 17.15 | 17.15.3 | Leaf, spine and border from 17.18.2; border and leaf in one switch from 17.18.5 |
| C9350: 24T, 24P, 24U, 48T, 48P, 48U, 48TX, 48HX | 17.18.1 | 17.18.2 | Leaf, spine and border from 26.2.1, without EVPN multihoming |
| C9350: 24HX, 48HXN | 26.1.1 | 26.1.1 | Same |
| C9350: 24S, 48S | 26.1.2 | 26.1.2 | Same |
| C9350: 12Y, 24Y, 48HM, 48HXG | 26.2.1 | 26.2.1 | Same |
| C9500 high performance (24Y4C, 48Y4C, 32C, 32QC) | 17.18.1 | 17.15.3 | Spine and border from 17.18.2, leaf from 17.18.5. The 32QC is not among the recommended models |
| C9550 | 26.2.1 | 26.2.1 | Not in the support matrix |
| C9500X | — | 26.1.2 | — |
| C9400, C9600 | — | 26.1.2, without StackWise Virtual | — |
| C9610 | — | 17.18.2, without StackWise Virtual | — |
| MS390, off sale | 17.15 | — | Leaf, spine and border from 17.18.5 |

- **Plan a new fabric on 17.18.5 or later,** on 26.2.1 or later with a C9350.
- **The C9200 series and the C9300LM are Layer 2 access switches here,** although they are A3
  switches in SD-Access ([campus-switch.md](campus-switch.md#access)). For a fabric to the access,
  start at the C9300L.
- **No chassis under cloud configuration.** A campus that wants the dashboard to configure
  everything uses fixed switches in the core.
- **EVPN multihoming** works on the C9300, C9300L, C9300X, C9500 high performance and MS390 from
  17.18.5, in pairs, and not on the C9350 [10].
- **C9200L stacks** are limited to five members under cloud configuration [11].
- **StackWise Virtual** works on the C9500 high performance and C9550 under cloud configuration [8].
- **Uplink modules have minimum releases of their own.** Check Cisco's list: the C9300X-NM-4C, for
  example, works in three C9300X models, from 17.18.1 [8].

**What cloud configuration does not offer yet** (IOS XE 26.1) [8]: MAC block list, RSPAN, protection
against false IPv6 routers and DHCPv6 servers (RA Guard, DHCP Guard), HTTP proxy, automatic uplink
trust in dynamic ARP inspection, NetFlow for IPv6, SecurePort, MAC addresses learned per port. A
security requirement for IPv6 at the access port therefore speaks for Catalyst Center or device
configuration ([First-hop security](#first-hop-security)).

**Reaching the dashboard.** The switch looks for a VLAN with traffic, takes an address by DHCP and
checks the gateway (*Uplink Auto-Configuration*) [11]. Design for that:

- offer DHCP and DNS on the management VLAN, or set the address in advance;
- keep IPv6 router advertisements off that VLAN unless IPv6 reaches the Internet, since newer
  releases prefer IPv6 and the switch then appears offline [11];
- from 26.1.2 the rear management port can be the uplink, apart from user traffic [11].

## Access

Levels follow the cross-vendor rules in
[campus-network.md](../../scenarios/campus-network.md#switch-levels). The MS130 is a Layer 2 switch
and the MS150 adds static routes [2], so **both are A1**. Neither appears among the models that run
OSPF [12], and neither can be a fabric node [10]. Every model has at most half its ports faster than
1G, so all are A1-1G.

| Speed | A1 Smart / L2+ | A2 Basic Layer 3 | A3 Enterprise |
|---|---|---|---|
| 1G | MS130 (200 Gbps) [6] |  | See [campus-switch.md](campus-switch.md#access) |
|  | MS150 (304 Gbps) [7] |  |  |
| 2.5G/5G |  |  | See [campus-switch.md](campus-switch.md#access) |
| 10G |  |  | See [campus-switch.md](campus-switch.md#access) |

Capacity is that of the largest model, the MS130-48X and the MS150-48MP-4X. Both figures equal the
sum of the port speeds in both directions, the MS150's without its stack ports.

Series details:

| Series | Models | Stacking | Power supply | Capacity by model |
|---|---|---|---|---|
| MS130 compact | 8, 8P, 8P-I, 8X, 12X | Virtual only [2] | External; internal in the 8P-I | 20 Gbps; 8X 62 Gbps; 12X 76 Gbps [6] |
| MS130 | 24, 24P, 24X, 48, 48P, 48X | Virtual only [2] | One, fixed | 24 ports 56 Gbps, 24X 146 Gbps; 48 ports 104 Gbps, 48X 200 Gbps [6] |
| MS150 | 24T, 24P, 24MP; 48T, 48LP, 48FP, 48MP | Physical, 80 Gbps, up to 8 of the series [7], [13] | One, fixed | 24 ports 56 to 192 Gbps; 48 ports 104 to 304 Gbps [7] |

- **No redundant power** in either series. Where one closet must survive a failed power supply, use
  a Catalyst 9200L or higher.
- **A virtual stack is only a common view** in the dashboard. An MS130 needs its own uplink.
- **Each member of an MS150 stack needs its own management address** [13].

### Ports and PoE

Read as in [campus-switch.md](campus-switch.md#ports-and-poe): ✓ = at least one model has the port;
a PoE cell gives the largest budget and, in brackets, how many ports it runs at full power (budget ÷
class). From the data sheets [6], [7].

| Level | Series | RJ45 up to 1G | RJ45 up to 2.5G | RJ45 up to 5G | 30 W | 60 W | Max uplink |
|---|---|---|---|---|---|---|---|
| A1-1G | MS130 | ✓ | ✓ |  | 740W(24) |  | 10GE |
|  | MS150 | ✓ |  | ✓ | 740W(24) | 740W(12) | 10GE |

- **PoE budgets by model** [6], [7]:
  - 120 W: MS130-8P, -8P-I, -8X;
  - 240 W: MS130-12X;
  - 370 W: MS130-24P, -24X; MS150-24P, -24MP, -48LP;
  - 740 W: MS130-48P, -48X; MS150-48FP, -48MP.
- **Uplinks:** 10GE on the MS130-X models and on the MS150 models ending in -4X; the others have 1G
  SFP uplinks [6], [7].
- **No fan:** MS130-8, -8P, -8P-I, -24 and -48. Every other model has one [6], [7].

Mixed-port models, for a few Wi-Fi 6E or Wi-Fi 7 access points:

- MS130-8X: 2 × 2.5G next to 6 × 1G; MS130-12X: 4 next to 8; MS130-24X: 6 next to 18; MS130-48X: 8
  next to 40. All with 30 W per port [6].
- MS150-24MP-4X: 8 × 5G with 60 W next to 16 × 1G; MS150-48MP-4X: 16 next to 32 [7].
- **A Wi-Fi 7 access point that needs more than 30 W** therefore calls for the MS150-MP, or for a
  Catalyst switch with UPOE. The MS150-24MP has 370 W, enough for 6 ports at 60 W.

### Feature gates

The rows list what differs between the two series; the MS130 is split, since its multigigabit models
have other hardware. An empty cell means that the source lists no support.

| Feature | MS130, 1G models | MS130-X models | MS150 |
|---|---|---|---|
| **OSPF** (A2 gate) [12] |  |  |  |
| Static routing [2], [7] |  |  | ✓ |
| Physical stacking [13] |  |  | ✓ |
| Adaptive Policy, from MS 17, Advantage tier [4], [14] |  | ✓ | ✓ |
| PoE kept during a reboot (Perpetual and Fast PoE) [7] |  |  | ✓ |

- **Groups stop at an MS130 without X.** It cannot carry or enforce the tag, so a campus that
  segments by group must buy the X models for all access ports, also where nobody needs 2.5G.
- **Both have** 802.1X and MAC authentication [15], DHCP snooping [6], [7], dynamic ARP inspection
  (from MS 16) and SmartPorts (from MS 17) [4].
- **Licence for A3:** see [campus-switch.md](campus-switch.md#access) for the hardware and
  [meraki-dashboard.md](meraki-dashboard.md#licensing) for the tier; the cloud fabric needs
  Advantage.

## Industrial ladder

Out of scope. The MS130R-8P is the industrial MS model, with eight 1G ports and up to 240 W of PoE
[16]; the IE3500 and IE9300 can be in cloud configuration from IOS XE 26.1.1 and 26.2.1 [8].

## Wired policy enforcement

What each series does for *Adaptive Policy*. How it is used in a design is in
[meraki-campus-solution.md](meraki-campus-solution.md#wired-policy-enforcement).

| Series | Carries and enforces groups from | Group by VLAN from |
|---|---|---|
| MS130, 1G models | — | — |
| MS130-X, MS150 | MS 17 [14] | MS 17 [17] |
| MS390 | MS 14; use the latest IOS XE release [18] | CS 17.1.2.1 [17] |
| C9200L | IOS XE 17.15.2 [14] | Follows the release in the second column [17] |
| C9200, C9200CX, C9500 high performance | IOS XE 17.18 [18] | Same |
| C9300, C9300L, C9300X | IOS XE 17.15.2 [14] | Same |
| C9350 | IOS XE 17.18.1 [15] | IOS XE 26.1.1 [8] |
| C9550 | Not in the lists of supported switches | — |

- **Links between devices** need *Peer SGT capable* on a trunk port, with group 2
  (*Infrastructure*), at both ends [19]. The port restarts when the setting is saved [19].
- **A Catalyst switch run from its command line** can sit in between, as the core for example. It
  needs `cts manual` with `policy static sgt 2 trusted` on each link, and no enforcement there [19].
- **A port with an access policy cannot have a fixed group** [17]. If RADIUS returns no group, the
  switch falls back to address, then VLAN.
- **RADIUS attribute:** `cisco-av-pair:cts:security-group-tag=<group in hexadecimal>-<revision>`, in
  every Access-Accept [17]. Group 4000 is `0fa0-00`.

## Security

The switches' part of the campus Security sections. The NAC side is in
[access-manager.md](access-manager.md#security) or [ise.md](ise.md#security), what spans products in
[meraki-campus-solution.md](meraki-campus-solution.md#security). Everything here is for cloud
configuration; under device configuration a Catalyst switch has the functions in
[campus-switch.md](campus-switch.md#security).

### Endpoint authentication

An *access policy* sets the login method of a port, 802.1X, MAC address or both. A dashboard network
holds at most 8, and a policy fits access ports only, not trunks [20].

| Function | MS130, MS150 | Catalyst and C9350 |
|---|---|---|
| Several clients on a port (*Multi-Auth*) [20] | Yes, all in the same VLAN | Yes, not on the C9550 [8]; each in its own VLAN on the C9300 and MS390 |
| *Open mode*: the login is checked and nobody is refused [20] | From MS 18, not with Access Manager | No |
| VLAN when no RADIUS server answers (*Critical*) [20] | Not with Multi-Auth | From IOS XE 17.15 |
| VLAN for refused clients (*Failed*) [20] | Not with Multi-Auth | Yes |
| Memory of earlier logins (*RADIUS caching*) [8] | No | From 17.18.1; C9350 from 26.1.1; not on the C9550 |
| Redirect to a web page of the NAC [20] | No | Documented for the C9300 and MS390 only |
| Access list by *group policy* [21] | From MS 18; at most 20 groups and 200 entries in use per switch | From 17.15.2; 1,000 entries on the C9200L, 4,900 on the C9300 |
| Device data for the NAC's profiling [20] | CDP, LLDP | C9300 and MS390: also DHCP and mDNS |
| RADIUS over TLS or DTLS | Not described | Not described |

- **Phone and PC on an MS130 or MS150: use *Multi-Domain*,** one device in the data VLAN and one in
  the voice VLAN. Cisco recommends Multi-Auth with Access Manager [15], but on these switches that
  gives up the VLANs for an outage and for refused clients.
- **Guest VLAN:** not with Multi-Auth on any switch [20].
- **Switch on *Voice Auth*.** Without it, the switch tries to recognise phones and lets them in
  without a login [20].
- **Set the repeat login.** Without an interval there is none [20]. While no server answers, it
  is suspended by default, so connected clients stay [20].
- **After an outage** the switch turns the ports of clients in the critical VLAN off and on. With
  *Disable port bounce* they stay in that VLAN until somebody starts a new login [20].
- **Keep *RADIUS monitoring* on.** Without it, clients go on landing in the critical or guest VLAN
  after the server has come back [20].
- **RADIUS caching** remembers a client for 24 hours, up to 720 by setting. Windows PCs must allow a
  fallback to unauthorized access in their 802.1X settings [20].
- ***Concurrent* 802.1X and MAC login** saves devices without 802.1X the wait. Leave it off with
  ISE, which does not officially support it [20].
- **Too many access list entries fail silently** on the MS130 and MS150, and clients lose their
  connection [21]. Prefer group tags.
- **Change of authorization:** new login, disconnect, or port off and on, which also cuts the PoE
  power. ISE must reach UDP 1700 on every switch, other servers UDP 3799 [22].

### Infrastructure device authentication

**An access point on a port with 802.1X** is hard to combine with bridged SSIDs. They need a trunk,
and an access policy needs an access port. Ways out:

| Way | Works on |
|---|---|
| *SecurePort*, which admits Cisco's access points and opens the trunk by itself | **No switch on sale:** only the MS210 to MS450 [23]; missing on IOS XE 26.1 [8] |
| 802.1X, and a *SmartPorts* profile returned by the RADIUS server that turns the port into a trunk [24] | Catalyst from 17.18.2; not the C9350. MS130 and MS150 with MS 19, a beta |
| All SSIDs tunnelled to a Campus Gateway | Any: the port can stay an access port |

- **Without one of these,** keep the port as an open trunk, limit its VLANs, and lock the room or
  the ceiling.
- **A switch below another switch:** no login between them is described.

**Against foreign switches and access points on user ports** [25]:
- STP guards, set per port.
- *MAC allow list*, up to 20 addresses per port. The list that learns its addresses (*sticky*) works
  on the MS130 and MS150; IOS XE 26.1 does not have it [8].
- *Port isolation* keeps isolated ports of a switch apart.

**SmartPorts: a port that sets itself.** A *profile* holds the port settings under a name. It
reaches the port in three ways [24]:

| Way | How it works | From |
|---|---|---|
| By hand | You bind the profile to ports; a later change reaches all of them at once | MS firmware, 15.21.1 advised; Catalyst 17.18.1; C9350 26.1.1 |
| *Automation* | The switch looks at the LLDP system description or the MAC address, and the first matching rule gives the profile | MS 17; Catalyst 17.18.2; **not the C9350** |
| RADIUS | The server names the profile; it goes when the session ends | MS 19, a beta; Catalyst 17.18.2; **not the C9350** |

- **An automation is convenience, not authentication.** A device can copy the LLDP text or the MAC
  address of another. Use RADIUS where the profile opens a trunk or a sensitive VLAN.
- **Keep automations off the uplink ports.** A wrong match can cut the switch off from the dashboard
  [24].
- **Limits** [24]: one automation per port; automations use organization-wide profiles, which cannot
  hold an access policy; not with configuration templates or SecurePort; profile names up to 16
  characters before IOS XE 26.1.1.

### Link encryption

**No MACsec under cloud configuration.** No setting for it was found. Cisco's guide for access
points tells you to use device configuration and the command line for the switch side [26]. The
cloud fabric needs cloud configuration, so **fabric and MACsec exclude each other** (Dec. 2026). The
data sheets of the MS130 and MS150 do not list MACsec [6], [7]. Hardware and licences of the
Catalyst switches are in [campus-switch.md](campus-switch.md#link-encryption).

### First-hop security

| Function | MS130, MS150 | Catalyst and C9350 |
|---|---|---|
| Block foreign DHCP servers, IPv4 [27] | Yes | Yes |
| Block foreign DHCPv6 servers and routers (*RA Guard*) [27] | Only without a Catalyst switch in the same dashboard network | No |
| Dynamic ARP inspection [28] | MS130 from MS 16, MS150 from MS 17 | C9200L from 17.15.5; C9300 |
| IP source guard | Not described | Not described |

- **One Catalyst switch takes the IPv6 guards from the whole network.** The dashboard then shows an
  older page without them [27]. MS access switches below a Catalyst distribution, the usual
  design, therefore have none, unless they sit in a dashboard network of their own.
- **All DHCP servers are allowed by default.** Set the policy to block, and list your servers by MAC
  address; an entry counts in all VLANs [27]. Behind a DHCP relay, check first which address the
  access switch sees.
- **ARP inspection is off by default, and every port starts as untrusted.** Mark uplinks and access
  point ports as trusted *before* switching it on [28]. On Catalyst this is always by hand [8].
- **Fixed addresses are blocked** by ARP inspection until you add them to the allow list [28]. Use
  it in subnets with DHCP only.
- **In the cloud fabric:** see [Open items](#open-items).

### Threat containment

- **By ISE:** a new login into a quarantine group, or a port restart. Of the actions that ISE
  offers, turning a port off for good is not among those the switches list [22].
- **Flow data for threat detection** needs the Advantage tier. Send it to Secure Network Analytics
  or Cisco XDR [29]:

| Series [29] | NetFlow | *Encrypted Traffic Analytics* |
|---|---|---|
| C9300 family, MS390 | Yes | Yes |
| C9200, C9200L, C9350 | Yes | No |
| C9500, C9550 | Yes, without application names | No |
| MS130, MS150 | Not listed | Not listed |

One collector per dashboard network [29].

- **Traffic inspection:** none in the switch documents read. That is the firewall's part.

## Application experience

The switch's part. The class model and what to change first are in
[meraki-campus-solution.md](meraki-campus-solution.md#application-experience).

### Application recognition

**A switch names applications for reports only.** QoS rules choose traffic by VLAN, protocol and
port, not by application [30].

| Series | Application names |
|---|---|
| C9200, C9200L, C9300 family, C9350, MS390 | In the NetFlow records they export [29]; Advantage tier |
| C9500, C9550 | None [29] |
| MS130, MS150 | None documented |

Cisco's page on traffic analytics names the MS390 as the only switch with the same recognition in
the dashboard [31]. It does not mention the Catalyst series; see [Open items](#open-items).

### Classification and marking

**Without a QoS rule, every packet goes into the lowest queue,** whatever its DSCP [30]. QoS is
set once for all switches of a dashboard network [32].

**Two steps turn it on:**
1. **Add one rule: any traffic, trust the DSCP.** Cisco's fabric guide sets the same rule on
   Catalyst switches [33]. From the first rule on, a switch trusts each DSCP that is in its map
   [30].
2. **Edit the map from DSCP to queue.** The default puts voice (46) into queue 3 of 5 [30]; move
   it to 5. A DSCP that is not in the map goes into the lowest queue [30]. The values to enter
   are in [Classification and marking](meraki-campus-solution.md#classification-and-marking) of the
   solution file.

- **The trust covers all ports.** There is no setting per port in the pages read: a PC may mark its
  own traffic as voice. A rule for its VLAN that sets a DSCP comes first and corrects this [30],
  for example for guests.
- **Phones:** a rule for the voice VLAN, set to 46, helps where phones do not mark [34].
- **Rules with port ranges are scarce on the MS150:** 32 per switch, shared with the access lists of
  group policies [21].

**C9350 and C9550: no QoS on port channels** under cloud configuration, planned for a later release
[35]. The uplinks of a closet are usually port channels, so voice has no priority there when
they are full. Until Cisco releases it:
- use routed single uplinks, as in a fabric to the access; or
- size the uplinks so that they do not fill; or
- take the Catalyst 9300.

**VXLAN.** No fabric document read says which DSCP the outer header gets under cloud configuration;
see [Open items](#open-items).

### Queuing and scheduling

**Six queues by weight, none with strict priority** [30]. Cisco describes this for the MS series,
and applies the same guidance to the MS390 [32]:

| Queue | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Weight [30] | 1 | 2 | 4 | 8 | 16 | 32 |

- **A share is a minimum.** It is the queue's weight divided by the weights of all queues in use;
  what a queue leaves free goes to the others [30].
- **Example.** With queues 5, 4, 2, 1 and 0 in use, voice is sure of 58 percent of a full link,
  video meetings of 29, and unmarked traffic of 2.
- **Weights and buffers cannot be changed** in the pages read.
- **On Catalyst switches** the queue settings that the dashboard writes are not published. Read them
  with the Cloud CLI.

### Application policy

One set of rules per network, for all its switches [32]. Compare it by hand with the rules of the
access points; see [meraki-dashboard.md](meraki-dashboard.md#application-policy).

## Open items

- **MS390 end of support.** The list gives two dates, Mar. 28, 2032 for the series and Apr. 4, 2032
  for the MS390-48UX2 [1].
- **First fabric release of each role.** One section of the fabric guide names IOS XE 17.18.2 for
  the C9300X and C9500 high performance, its support matrix 17.18.5 for all [10]; the release page
  adds the C9500 only in 17.18.3 [8]. Plan on 17.18.5.
- **Cloud configuration of the C9610.** Cisco's licensing page announces it as "coming soon"
  [36]. Check before a design that rules out a chassis.
- **Missing functions in IOS XE 26.2.** The list was published for 26.1; none exists for 26.2.1 yet
  [8]. For the IPv6 guards, the DHCP page of Oct. 2026 says that no Catalyst switch supports them
  [27].
- **First-hop security in the cloud fabric.** No fabric document read mentions DHCP server blocking
  or ARP inspection on leaf switches. Test both, in particular on anycast subnets.
- **Web redirect on the C9200, C9350 and C9500.** Cisco names only the C9300 and MS390 [20],
  [22]. Posture and guest portals of ISE on wired ports depend on it; ask Cisco for the others.
- **Application names from Catalyst switches in the dashboard.** The page on traffic analytics lists
  only the MS390 [31], while the C9300 family, C9200 and C9350 put the names into NetFlow [29].
  Check in a trial whether the dashboard shows them too.
- **DSCP in the fabric.** Not documented for cloud configuration. On the same hardware SD-Access
  copies the DSCP of the packet to the outer header
  ([catalyst-campus-solution.md](catalyst-campus-solution.md#classification-and-marking)). Capture a
  marked packet on a fabric link before voice depends on it.
- **Queues on Catalyst switches in cloud configuration.** The weights are published for MS switches.
  Whether voice gets a strict queue on a Catalyst is not stated.

## References

[1] "Meraki End-of-Life (EOL) Products and Dates," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/End-of-Life_Notices/Meraki_End-of-Life_(EOL)_Products_and_Dates (accessed 2026-12-23). Verification: "End-of-life products" ("If a product SKU is not listed below, no EOS or EOST announcement has been issued"); "Switches (MS)".

[2] "Cisco Cloud-Managed Switching," Family Data Sheet, Cisco Meraki, PDF modified Jul. 28, 2026. [Online]. Available: https://www.cisco.com/c/dam/en/us/products/collateral/about/ms-family-datasheet.pdf (accessed 2026-12-23). Verification: "Cost-effective access switches" (rows "Stacking capabilities" and "Routing capabilities"; footnote 1); "Stackable access switches"; "Aggregation switches".

[3] "Product Firmware Version Restrictions," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Firmware_Upgrades/Product_Firmware_Version_Restrictions (accessed 2026-12-23). Verification: the MS130 and MS150 rows and the note on the MS130.

[4] "MS Firmware Features Directory," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/MS_Firmware_Features_Directory (accessed 2026-12-23). Verification: tables "MS 18", "MS 17" and "MS 16".

[5] "Independent Firmware Releases for Meraki and Catalyst-based switches," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Compatibility_and_Firmware/Independent_Firmware_Releases_for_Meraki_and_Catalyst-based_switches (accessed 2026-12-23). Verification: "Overview" ("CS software is being sunset").

[6] "MS130 Datasheet," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Product_Information/Overviews_and_Datasheets/MS130_Datasheet (accessed 2026-12-23). Verification: "Features"; "MS130 Models" (both tables).

[7] "MS150 Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Product_Information/Overviews_and_Datasheets/MS150_Datasheet (accessed 2026-12-23). Verification: "Features"; "MS150 Models" (both tables and the notes on ports 17-24 and 33-48).

[8] "Cloud Configuration: Release Versions and Highlights," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview/Cloud_Configuration%3A_Release_Versions_and_Highlights (accessed 2026-12-23). Verification: "Supported Models and Minimum Required Version"; "Supported Network Modules and Minimum Required Version"; footnote 1 of the model table (C9550); "Features in 17.18.1"; "Features in 26.1.1"; "Unsupported Features" under IOS XE 26.1.

[9] "Enable Cloud Management for Cisco Switches with Device Configuration," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Install_and_Get_Started/Enable_Cloud_Management_for_Cisco_Switches_with_Device_Configuration (accessed 2026-12-23). Verification: "Supported Cisco Catalyst 9000 Switching Models"; "Supported Cisco C9000 Smart Switching Models".

[10] "Cloud Managed EVPN Fabric Technical Guide," Cisco Meraki Documentation, updated Dec. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud_Managed_EVPN_Fabric_Technical_Guide (accessed 2026-12-23). Verification: "Cloud Fabric wired support matrix"; "Recommended platforms"; "Release support"; "Multi-role configurations".

[11] "Cloud Management with IOS XE Overview," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview (accessed 2026-12-23). Verification: "Supported Models and Minimum Firmware Requirement" (C9200L stacks); "Uplink Auto Configuration (UAC)" and the note on IPv6 before it; "Out-of-Band Management Port".

[12] "MS OSPF Overview," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Layer_3_Switching/MS_OSPF_Overview (accessed 2026-12-23). Verification: "Supported Models".

[13] "Switch Stacks," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Architecture_and_Best_Practices/Switch_Stacks (accessed 2026-12-23). Verification: the note on management addresses; the table with the MS130 and MS150 rows; "Physical stacking".

[14] "Adaptive Policy Overview," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Overview (accessed 2026-12-23). Verification: "Hardware Requirements"; "Software Requirements"; "Identity Classification and Propagation" (switches that do not support the tag).

[15] "Access Manager," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager (accessed 2026-12-23). Verification: "Devices", the MS130 and MS150 rows; column "TrustSec" of the C9350 row; "Switch Port Access Policies".

[16] "MS130R Datasheet," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Product_Information/Overviews_and_Datasheets/MS130R_Datasheet (accessed 2026-12-23). Verification: "MS130R Models".

[17] "Adaptive Policy MS Configuration Guide," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_MS_Configuration_Guide (accessed 2026-12-23). Verification: "Adaptive Policy Classification Order of Operation"; "Adaptive Policy SGT Propagation Configuration"; "VLAN-Based SGT Assignment"; "RADIUS-Based Assignment"; the note on aggregates in the overview.

[18] "Adaptive Policy Configuration Guide," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Configuration_Guide (accessed 2026-12-23). Verification: "Hardware, licensing, and software requirements"; "Creating or editing user groups"; "Creating Custom ACLs"; "Scaling Considerations".

[19] "Deploying Catalyst Switches as the Core of a Meraki Adaptive Policy Switching Network," Cisco Meraki Documentation, updated Sep. 24, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Deploying_Catalyst_Switches_as_the_Core_of_a_Meraki_Adaptive_Policy_Switching_Network (accessed 2026-12-23). Verification: "Topology Requirements"; "IOS-XE Trunk Port Configuration"; "Meraki Uplink Configuration".

[20] "MS Switch Access Policies (802.1X)," Cisco Meraki Documentation, updated Nov. 3, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/MS_Switch_Access_Policies_(802.1X) (accessed 2026-12-24). Verification: "Authentication Modes"; "Host Modes"; "RADIUS Caching for MS390 and C9300-M"; "Access Policy Types"; "Change of Authorization (CoA)"; "Other RADIUS Features"; "Apply Access Policy to Switch Ports".

[21] "Meraki MS Group Policy Access Control Lists," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/Meraki_MS_Group_Policy_Access_Control_Lists (accessed 2026-12-24). Verification: "Requirements, guidelines and limitations"; "How it works".

[22] "Change of Authorization with RADIUS (CoA) on MS Switches," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/Change_of_Authorization_with_RADIUS_(CoA)_on_MS_Switches (accessed 2026-12-24). Verification: "Use Cases"; "Dynamic Authorization Port Settings".

[23] "SecurePort," Cisco Meraki Documentation, updated Dec. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/Secure-Port (accessed 2026-12-24). Verification: "Hardware and software requirements".

[24] "SmartPorts," Cisco Meraki Documentation, updated Nov. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Port_and_VLAN_Configuration/SmartPorts (accessed 2026-12-24). Verification: "Requirements, Guidelines, and Limitations"; "How a SmartPorts Automation Works"; "Application via RADIUS AV-pair"; "Applying an Automation to Switch Ports" (uplink warning).

[25] "Switch Ports," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Port_and_VLAN_Configuration/Switch_Ports (accessed 2026-12-24). Verification: the lists of port settings (STP guards, port isolation, MAC allow list, sticky MAC allow list).

[26] "MACsec Support for Access Points," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MACsec_Support_for_MR_Acces_Points (accessed 2026-12-24). Verification: "Supported hardware"; "Access switch compatibility"; "Authentication methods"; "Cipher suites"; "Fail-safe behavior".

[27] "MS DHCP Servers," Cisco Meraki Documentation, updated Oct. 6, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/MS_DHCP_Servers (accessed 2026-12-24). Verification: "Email Alerts" (no DHCPv6 and RA guard on Catalyst switches; the page of a mixed network); "Default DHCP Servers Policy"; "RA Guard".

[28] "How to Configure Dynamic ARP Inspection," Cisco Meraki Documentation, updated Dec. 11, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/How_to_Configure_Dynamic_ARP_Inspection (accessed 2026-12-24). Verification: "How DAI works"; "Supported models and firmware"; "DHCP requirement"; "DAI blocks static IP addresses".

[29] "MS NetFlow and Encrypted Traffic Analytics," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/MS_NetFlow_and_Encrypted_Traffic_Analytics (accessed 2026-12-24). Verification: "Prerequisites"; "Features".

[30] "MS Switch Quality of Service Defined," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/MS_Switch_Quality_of_Service_Defined (accessed 2026-12-24). Verification: "How does QoS work?" (six weighted queues, all traffic in queue 0 without QoS); "How is DSCP tagging handled?" (rules, trust after the first rule, DSCP 46 in queue 3 by the default map).

[31] "How to Configure Next-Gen Traffic Analytics With NBAR Integration," Cisco Meraki Documentation, updated Sep. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/How_to_Configure_Next-Gen_Traffic_Analytics_With_NBAR_Integration (accessed 2026-12-24). Verification: "Overview"; "Hardware and software requirements"; "How NBAR is enabled per platform"; "Template and group policy support"; "Disable NBAR validation logic to add Wi-Fi 5 or older APs".

[32] "Meraki Campus LAN; Planning, Design Guidelines and Best Practices," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Architecture_and_Best_Practices/Meraki_Campus_LAN%3B_Planning%2C_Design_Guidelines_and_Best_Practices (accessed 2026-12-24). Verification: "Oversubscription and QoS"; "Meraki Switches per Dashboard Network".

[33] "Cloud-Managed EVPN Fabric Installation // Lab Guide," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud-Managed_EVPN_Fabric_Installation_%2F%2F_Lab_Guide (accessed 2026-12-24). Verification: "Network Switch Settings in Dashboard" (rule "Any/Any Trusted" and the DSCP to CoS map).

[34] "Configuring the MS Access Switch for Standard VoIP Deployments," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Port_and_VLAN_Configuration/Configuring_the_MS_Access_Switch_for_Standard_VoIP_Deployments (accessed 2026-12-24). Verification: "Configure QoS settings".

[35] "Cisco C9000 Smart Switch Onboarding Guide," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Install_and_Get_Started/Installation_Guides/Cisco_C9000_Smart_Switch_Onboarding_Guide (accessed 2026-12-24). Verification: "Prerequisites to Onboard to Dashboard" (note on QoS for port channels); "Onboarding Flow".

[36] "Selecting Management Mode for Next Gen Hardware with Unified Licenses," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Selecting_Management_Mode_for_Next_Gen_Hardware_with_Unified_Licenses (accessed 2026-12-23). Verification: "Supported Device Management Mode Per Product Class", row "Cisco Smart Switching Core (C9610)".

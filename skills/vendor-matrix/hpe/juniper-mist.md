# HPE Mist

**Scope: the HPE Mist cloud (Juniper Mist), the management platform of the HPE Juniper Networking
campus**, checked Dec. 23, 2026. Mist configures and monitors the access points and the EX and QFX
switches, and builds the campus fabric. The file follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

The solution as a whole, and how to choose between its designs, is in
[juniper-campus-solution.md](juniper-campus-solution.md#business-model). Mist's NAC service has its
own file, [juniper-access-assurance.md](juniper-access-assurance.md). The devices are in
[juniper-campus-switch.md](juniper-campus-switch.md) and
[juniper-campus-wlan.md](juniper-campus-wlan.md); see the [HPE hub](hpe.md) for other product lines.

Left out: WAN Assurance, Routing Assurance, Data Center Assurance, and Mist for managed service
providers.

## Deployment models

| | Regional cloud | US government cloud |
|---|---|---|
| Run by | HPE | HPE |
| For | All customers | US government agencies [1] |
| Releases | Continuous | Its own, which can differ from the public cloud [1] |

- **Cloud only.** No on-premises form was found; see [Open items](#open-items).
- **Wi-Fi management has no controller on the site** [2]. The Mist Edge carries user traffic, while
  control and management stay in the cloud [2].
- **Everything in the portal is also in the API** [2].

## Platforms

**Cloud regions** [3]:

| Area | Instances |
|---|---|
| Americas | Global 01, 02, 03 and 05; Global 04 in Canada; USGov 01 |
| Europe | EMEA 01 in Germany, EMEA 02 in England |
| Middle East | EMEA 03 in the United Arab Emirates, EMEA 04 in Saudi Arabia |
| Asia Pacific | APAC 01 in Australia, APAC 02 in India, APAC 03 in Japan |

No instance in mainland China is listed. Choose the region first: moving a subscription from the
global to the EU environment means deleting it there and claiming it again in the new one [3].

**What the site's firewall must allow, outbound** [3]:

| Device | Ports | Note |
|---|---|---|
| Access point, Mist Edge | TCP 443 | UDP 443 and TCP 80 also recommended for access points; DNS, DHCP and possibly NTP |
| EX switch | TCP 443 and TCP 2200 | A Mist Edge can act as a proxy for switches where TCP 2200 is blocked [4] |
| Access points and switches that use Access Assurance | TCP 2083 | See [juniper-access-assurance.md](juniper-access-assurance.md#placement) |

Exempt the switches' TCP 443 connection from TLS decryption on the firewall: their connection to
Mist (CloudX) does not work through it [5].

Write the rules by host name, not by address: HPE changes the addresses. The host names differ per
region [3].

**Devices.** EX and QFX switches need Junos OS 18.2R3 at least, a release already out of support, so
plan on the release HPE suggests for the model. Mist does not manage a switch in FIPS mode [5].

## Scale

No limit on devices or sites per organization was found in the Management Guide [3]; see
[Open items](#open-items). The size of one fabric depends on its switches, not on Mist.

## High availability

**The cloud.** HPE runs the redundancy; the service is built from independent microservices [2].

**A site that loses the cloud:**

- **Access points keep serving only if prepared.** Enable *configuration persistence* on every site.
  With it, an access point keeps its full configuration, goes on serving without the cloud and can
  restart from it. Without it, an access point that loses power has no configuration until it
  reaches the cloud again [2].
- **Switches.** No statement on their behaviour without the cloud was found; see
  [Open items](#open-items).

**What continues, function by function.** HPE publishes no such table. This one follows from where
the guides say that each function runs:

| Function | Without the cloud |
|---|---|
| Clients on the network | Stay connected and roam [6] |
| New clients, own RADIUS server | Join if the server can be reached: the access point asks it directly [4] |
| New clients, one pre-shared key, or several with *Local* lookup | Join: up to 5,000 keys are stored on the access point [2] |
| New clients, Access Assurance | See [juniper-access-assurance.md](juniper-access-assurance.md#high-availability) |
| Fast roaming with OKC | Not to new access points: the keys travel through the cloud [2] |
| Fast roaming with 802.11r | Not stated; see [Open items](#open-items) |
| Wireless rules (WxLAN) | Continue: the access point enforces them [2] |
| Radio tuning | The access point still reacts to radar, interference and a lost neighbour; the nightly plan stops [2] |
| Tunnels to a Mist Edge | Existing ones keep carrying traffic [7]; new ones: see [Open items](#open-items). Moving back to the first Mist Edge stops, since the cloud does it [4] |
| Location of BLE tags and phones | Stops: the cloud computes it [8]. Tag data sent straight to your own server does not pass the cloud [2] |
| Portal, monitoring, configuration, onboarding, Marvis | Stop |

## Licensing

**What each subscription counts** [3]:

| Subscription | Order number | Counted by | Applied to |
|---|---|---|---|
| Wi-Fi Assurance, mandatory for access points | SUB-MAN | Access points | Organization |
| Wired Assurance | SUB-EX12, EX24, EX48 or EX46, or S-SW-S-C4 to C8 | Switches, by class | Organization; Class 4 also per site |
| Marvis for wireless | SUB-VNA | Access points | Organization |
| Marvis for wired | SUB-EX-VNA, or S-SW-WA-VNA-C4 to C8 | Switches, by class | Organization |
| Marvis Client | S-VNACLIENT-S | Clients | — |
| Asset Visibility | SUB-AST | Access points of the site | Site |
| User Engagement, only on access points with vBLE | SUB-ENG | Access points of the site | Site |
| Premium Analytics | SUB-PMA | Access points or switches | Organization |
| Mist Edge | S-ME-S | Access points that tunnel | Organization |
| Access Assurance | S-CLIENT | Active clients | Organization |

- **Terms** are 1, 3 or 5 years; Marvis Client and Access Assurance also 7 [3].
- **Base first.** Marvis and Premium Analytics need the Wi-Fi or Wired Assurance subscription of the
  device [3].
- **A subscription is not tied to a serial number.** A replacement device uses the one of the failed
  device [3].
- **Site-level subscriptions cover the whole site.** Asset Visibility for one floor still takes a
  subscription for every access point of that site [3]. Make the floor its own site if that costs
  less.

**Access point bundles** [3]: SUB-1S, 2S or 3S for one to three services, SUB-AI for all five
(Wi-Fi Assurance, User Engagement, Asset Visibility, Marvis, Premium Analytics). Each also exists
with the access point included.

**Three ways to buy for a switch** [3]:

| Option | Contains | Junos features above Standard |
|---|---|---|
| Wired Assurance (1S) | Wired Assurance; Marvis and Premium Analytics can be added | Not included |
| Bundle (2S) | Wired Assurance and Marvis | Not included |
| Flex subscription (S-EX-A or S-EX-P) | Wired Assurance, Marvis and the Advanced or Premium tier, which Mist activates | Included |

Flex subscriptions cover EX switches of classes 1 to 3. A perpetual Flex licence, S-EX-A or S-EX-P
with the suffix -P, gives the tier without Mist [9].

**Tiers of an EX switch, classes 1 to 3** [9]:

| Tier | Adds | Needed for |
|---|---|---|
| Standard | Basic Layer 2 and Layer 3, Virtual Chassis; comes with the switch | Layer 2 access, also below a fabric |
| Advanced | OSPF, RIP, VRRP, virtual routers, PIM, IGMP, EZ-LAG with one peer | Routed access without a fabric |
| Premium | BGP, IS-IS, EVPN-VXLAN, ESI-LAG, group-based policy | Every switch that is a fabric node |

- **EZ-LAG on access switches** works on the EX4400 only [3].
- **Virtual Chassis:** each member needs its own licence of the same tier [9].
- **MACsec is a licence apart**, by class, and so is flow-based telemetry on the EX4100, EX4400 and
  EX5200 [9].
- **The EX4650 and EX9200 use older licences** with other names; see
  [juniper-campus-switch.md](juniper-campus-switch.md#distribution-and-core).

**Switch classes for Wired Assurance** [3]:

| Class | Switches |
|---|---|
| 1 | EX with 12 ports or fewer |
| 2 | EX with 24 ports |
| 3 | EX with 32 or 48 ports, EX4600, EX4650, QFX5110-48S, QFX5120-48 models |
| 4 | EX9204, QFX5110-36Q, QFX5120-32C, QFX5130-32CD, QFX5700, QFX10002-36Q |
| 5 | EX9208, QFX10002-60C, QFX10002-72Q |
| 6 | EX9214 |
| 7, 8 | QFX10008; QFX10016 |

**Term and expiry** [3]:

- The term starts when HPE ships the order or sends the activation code, not when the code is used.
  A new organization has a 90-day trial.
- Notices start 90 days before the end.
- **After expiry the network keeps running,** without support. HPE can then withdraw access to the
  portal, and with it monitoring and every configuration change. The guide gives read-only or no
  access after 90 days in one topic, and disabled access without a period in another.

## Overlay

How Mist builds a campus fabric. What the fabric is, its roles and its size are in
[juniper-campus-solution.md](juniper-campus-solution.md#overlay).

**Where it is built** [5]:

| Level | Fabrics | Use |
|---|---|---|
| Site | EVPN multihoming, CRB, ERB, IP Clos | One independent site |
| Organization | CRB, ERB, IP Clos | Several sites or buildings behind one common pair of cores |

**What the workflow does** [5]:

| Step | What Mist does | What stays manual |
|---|---|---|
| Underlay | Private AS numbers, /31 addresses, loopbacks, eBGP | Cabling, and choosing the ports; Mist gives the connection table |
| Overlay | EVPN, VXLAN, VRFs, gateways, DHCP relay, LAGs to the access switches | Assigning VLANs to VRFs |
| To the outside | — | All of it, on each border switch: interfaces, VLANs, BGP or OSPF |

- **Defaults to check against the customer's addressing:** 172.16.254.0/23 for the router IDs and
  172.16.192.0/24 for the loopbacks of the VRFs. The AS numbers start at 65001 [5].
- **One owner for each setting.** Create VLANs and port profiles in the switch template and import
  them. Create VRFs and DHCP relay in the fabric workflow only, never on a switch [5].
- **Changes take up to 10 minutes** to reach a switch. A switch that is offline gets them when it
  returns [5].
- **LAG numbers** (*AE index*) go from 0 to 255 in a fabric. In CRB and ERB they have to be unique
  only within a pod since Nov. 2026 [10]. Outside a fabric the range is 0 to 4,091 [11].
- **Loops.** For fabrics created since May 2025, Mist reports loops, duplicate MAC addresses and
  VLAN IDs used both in the overlay and beneath it. Loop detection on access ports needs Junos OS
  24.4R1 [5].

## Location

Mist computes positions and shows them on the floor plan (*Live View*). Methods, accuracy and access
point layout are in [juniper-campus-wlan.md](juniper-campus-wlan.md#location).

| Service | What it gives | Subscription |
|---|---|---|
| Asset Visibility | BLE tags on the map, with names, filters and history [8] | SUB-AST |
| User Engagement | Position of phones that run an app with the Mist SDK: indoor navigation, messages at a virtual beacon [8] | SUB-ENG |
| Occupancy and movement reports | Dashboards on zones and visits [8] | SUB-PMA |

- **The app is the customer's.** Mist supplies an SDK for Android and iOS, not a finished app [8].
- **Data to other systems.** Webhooks send positions about every second, and entry to and exit from
  zones and virtual beacons [8].
- **The floor plan decides the accuracy:** scale, and position, height and orientation of each
  access point [8]. Plans can be imported from Ekahau, Hamina and iBwave [8].
- **Beta** (Nov. 2026) [10]: assigning access points to floors for a whole site, assets named for the
  whole organization, and the new Live View.

## How policy reaches the network devices

| What | How it reaches the device | Goes to |
|---|---|---|
| Group tags and the rules between them | Configuration pushed by Mist, from the switch template [5] | Access switches; also distribution and core, where they do nothing [12] |
| The group of a wired client | RADIUS, from Access Assurance or another server [5] | The access switch |
| The group of a wireless client | RADIUS to the access point, which announces it to the switch (ZTIS) [13] | Access point, then switch |

Use a template, not single switches: every access switch must hold the same tags and rules [14].

## Policy model

**Two kinds of switch policy** share one page in the portal, and end differently:

| Rules written with | Match | When no rule matches |
|---|---|---|
| Group tags (group-based policy, ZTIS) | Tag to tag, or tag to address, port and protocol [5] | Permitted [13] |
| Labels (port profile, RADIUS role or filter ID) | Addresses, ports and protocols [5] | Denied [5] |

- **A new rule permits** until it is changed to deny [5].
- **Order counts.** With ZTIS, put the tag-to-tag rules first, then the prefixes from the longest to
  the shortest [15].
- **Rules work in one direction.** Check that the replies are permitted too [15].
- **Near the limit,** remove the rules that only permit, where the default already does [15]. The
  limits are in [juniper-campus-solution.md](juniper-campus-solution.md#wired-policy-enforcement).
- **Not in the portal** (CLI lines in the template): a default deny, tags by port, and IPv6 prefixes
  [14], [15].
- **Wireless rules are separate.** They are written in the WLAN templates, not with the switch rules
  [14], and work differently; see
  [juniper-campus-wlan.md](juniper-campus-wlan.md#wireless-policy-enforcement).

## Security

What the Mist cloud itself adds. Most functions are in the NAC
([juniper-access-assurance.md](juniper-access-assurance.md#security)) and on the devices.

### Endpoint identification

Mist recognises manufacturer, type and operating system of wireless clients from their browser and
DHCP data [16]. The guides describe this for monitoring, not as a condition in the NAC's rules; see
[juniper-access-assurance.md](juniper-access-assurance.md#open-items). The Marvis Client adds
operating system version and radio driver for the devices that run it [16].

### Threat containment

- **Security alerts** of access points, switches and SRX firewalls are on one page [16]. Turn on the
  types you want, since rogue and honeypot access points need an alert to be listed [2].
- **Foreign DHCP server:** Marvis can turn off the switch port by itself; see
  [juniper-campus-switch.md](juniper-campus-switch.md#threat-containment).

## Application experience

What the cloud adds. The devices' own part is in
[juniper-campus-switch.md](juniper-campus-switch.md#application-experience) and
[juniper-campus-wlan.md](juniper-campus-wlan.md#application-experience).

### Application recognition

- **Which applications run:** a list with clients and traffic, for a site, an access point, a client
  or a WAN edge [16]. Switches are not among them.
- **How well calls run.** The *Marvis Large Experience Model* (LEM) predicts poor minutes of Teams
  and Zoom, and ranks the causes in the Wi-Fi, the WAN and the client [16]. It needs Marvis for
  wireless [16].
  - *With Teams or Zoom connected* to Mist, it uses their own call data. This works from cloud to
    cloud [16].
  - *Without them,* it estimates from the Wi-Fi data of all clients [16].
- **Wired calls.** The list of single meetings, still in beta, also covers wired clients [16]. The
  prediction is described for the wireless network only.

### Application policy

**Mist has no policy that covers the whole path.** Three settings stand side by side, and none knows
of the others:

| Where | Setting | Effect |
|---|---|---|
| Port profile of the switches | *QoS*, on or off [5] | Trusts DSCP, with fixed classes |
| WLAN | *Override QoS* [2] | One Wi-Fi class for the whole WLAN |
| WLAN and WxLAN rule | Rate limit, permit or deny by application [2] | Limits only |

Use the templates for all three, so that sites do not drift apart. *Application policies* in the
portal belong to the WAN edge.

## Zero-touch onboarding

**How a device gets into Mist:**

| Device | Way | What it needs |
|---|---|---|
| New switch | Claim it with the code on its case, or all of an order with its activation code [5]. At first start it asks HPE's redirect server, which sends it to Mist [5] | Address by DHCP, DNS, correct time, outbound TCP 443 and 2200 [5] |
| Switch in service, or without a claim code | *Adopt*: paste CLI lines from the portal [5] | Access to its command line |
| Access point | Claim it by code or order, in the portal or the phone app [2] | Address by DHCP or fixed, outbound TCP 443 |
| Mist Edge | Claim code [4] | See [juniper-campus-wlan.md](juniper-campus-wlan.md#access-controllers) |

**Prepare before the devices arrive:**
1. Templates for switches and WLANs, sites, and the target Junos release. Mist upgrades a claimed
   switch to that release when it first connects [3].
2. Rules for access points (*auto-provisioning*): site, name and profile from subnet, switch name or
   port description [3]. These rules do not exist for switches; assign those by hand.
3. The firewall, by the list of the region ([Platforms](#platforms)).

- **The uplink port needs an untagged VLAN** with DHCP, DNS and the internet. A missing one is HPE's
  own example of a switch that drops off during onboarding [5].
- **Work from the core outwards.** The core needs its way to the internet by hand first.
- **Adopting replaces the configuration** when Mist is to manage the switch. Save it first [5]. The
  other choice, monitoring only, leaves it as it is [5].
- **Used devices** must be released by their former organization, or the claim fails [5].
- **A proxy** can be given by DHCP option 43 on switches with CloudX [5].
- **No Junos Flex images** [5].

## Monitoring and troubleshooting

### Features

**Service levels (SLE)** are the core of Mist: the share of user time that met a target, with the
causes of the rest [16].

| Area | Measured |
|---|---|
| Wireless | Time to connect, successful connects, coverage, roaming, throughput, capacity, access point health |
| Wired | Successful connects, throughput, bandwidth, switch health, fabric health or routing health |
| Application | Minutes of poor calls |

Source: [16].

| Function | What it gives | Limits |
|---|---|---|
| Alerts | Infrastructure, Marvis, security and certificates; by e-mail, for some types with your own limit [16]. New organizations start with the critical ones on [17] | Set per site or organization, not per client |
| Marvis Actions | List of faults with cause and advice: bad cable, missing VLAN, loop, failed logins, coverage, capacity [16] | Marvis for each device |
| Potential anomalies | Early signs, such as a sudden rise of failed DNS, DHCP or ARP; on the Insights page of the service levels [16] | — |
| Anomaly Detection Event Card | For failed logins, DNS and DHCP: course over time, likely cause, and the access point, WLAN or band most involved [16] | Opens from a Marvis action |
| Marvis Minis | Tests without users: login, DHCP, ARP, DNS and web addresses, every hour [16] | See below |
| Automatic capture | Packets of a failed Wi-Fi connection, kept in the cloud [2] | Wireless clients |
| Capture on demand | Access points [2]; switches with CloudX [5] | Traffic passing through a switch: EX4000, EX4100 and EX4400 only, incoming only [5] |
| Client's own view | Signal, roaming and drivers from the Marvis Client [16] | A subscription per client |
| Fabric | BGP and OSPF neighbours, isolated switches, moving MAC addresses [16] | Fabrics built by Mist |
| Reports | 30 days; more than 13 months with Premium Analytics [18] | The alerts page goes back 7 days [16] |

**Marvis Minis,** the only continuous test in the solution [16]:

| | Wireless | Wired |
|---|---|---|
| Runs on | All access points, from firmware 0.14.29313 | EX4100, EX4400, EX4650, QFX5120, from Junos OS 25.4R2 |
| Needs | Marvis for wireless | Marvis for wired |
| On demand | Yes | No |
| Networks | The VLANs in use | Up to 16 VLANs, the busiest first; those tested over Wi-Fi are left out [5] |

- **One old access point stops the tests of the whole site** [16]. Keep the firmware of a site
  equal.
- **By default** it tests Teams, Office and two connectivity pages [16]. Add your own applications.
- **It is no sensor in the room.** One access point per switch runs the tests [16], so they do not
  show the signal at a user's seat.
- **Continuous tests** of critical applications are in beta, on the AP64, AP45, AP34 and AP24 [16].

**Priority users.** No function watches or alarms for a named person. Look the client up, or set
stricter limits for the site.

### Data collection

| Method | Where it is set | Feeds |
|---|---|---|
| The device's own connection to Mist, TCP 443 [5] | Automatic | State, statistics, events |
| 802.1X events and DHCP snooping on switches | Port profile | Successful connects of wired clients [16] |
| DNS answers seen by access points [2] | Automatic | Application names |
| Teams and Zoom | Link between the two clouds [16] | Call quality |
| SNMP and syslog of switches [5] | Switch template | Your own systems |
| Webhooks [3] | Organization or site | Alarms and events to your own systems |

**Devices push their data; the cloud does not poll.** Each device opens the connection outward, so
the site needs no inbound firewall rule and no collector for Mist's own monitoring:

| | Access point | EX or QFX switch |
|---|---|---|
| Cloud end point, for the first global region | `ep-terminator.mistsys.net` [3] | `jma-terminator` in the domain of the region [5] |
| Connection | TCP 443 [3] | WebSocket on TCP 443 (*CloudX*), from the Junos Telemetry Interface; SSH on TCP 2200 without CloudX, at first adoption and for the remote shell [5] |
| Statistics | Every 2 seconds [2] | Every 60 seconds [5] |
| Events | — | Every 10 to 15 seconds [5] |

- **Shown as disconnected:** an access point, after 90 seconds without statistics [2].
- **Bandwidth of an access point:** 14.4 kbps with ten clients. The same answer also gives 10 to
  20 kbps for each client [2]; see [Open items](#open-items).
- **Proxy:** switches with CloudX can reach the cloud through one, set by hand or by DHCP option 43
  [5].

**DHCP snooping decides what you see of wired clients.** Turn it on in every access profile.

**Older pages and an API go away** [10]. Check them where a customer feeds Mist data to other systems:

| Old | Replaced by | Dates given by HPE |
|---|---|---|
| *Analytics > Events* page | *Monitor > Alerts* | Removed September 2026 |
| `GET /api/v1/sites/{site_id}/insights/marvis` | `GET /api/v1/sites/{site_id}/alarms/search`, or the same for the organization | Removed December 2026; calls then return HTTP 410 |
| Marvis Minis page | *Marvis > Marvis Minis SLE* | End of 2026; its API until the end of March 2027 |

### Device support

- **Full:** Mist access points, EX and QFX switches with the releases in [Platforms](#platforms).
- **AOS-CX switches:** without fabric, group policy, automatic capture and most self-driving actions
  [5].
- **Other switches:** Marvis shows PoE, VLAN faults and uptime of a switch to which a Mist access
  point is connected [16]. It is not managed.

## AI assistant

Marvis is the assistant, and also the name of the automatic functions around it. Two of them are
described elsewhere: the tests of *Marvis Minis* under
[Monitoring and troubleshooting](#monitoring-and-troubleshooting), and the *Large Experience Model*
(LEM), which predicts poor calls, under [Application recognition](#application-recognition).

### Functions

| Function | What it does | Starts |
|---|---|---|
| Conversational assistant | Finds causes and advises, from live data and documentation; since June 2026 with several AI agents and language models [17] | When asked |
| Query language | The same data by fixed commands [16] | When asked |
| Marvis for Teams | Questions and searches from Microsoft Teams [16] | When asked |
| Marvis Actions, *driver-assist* | Names a fault and the repair [16] | By itself; people repair |
| Marvis Actions, *self-driving* | Repairs by itself [16] | By itself, if permitted |

**What Marvis may change by itself** [16]:

| Action | What it does | At delivery |
|---|---|---|
| Port stuck | Turns the switch port off and on, up to three times | **On** |
| Radar channels (*DFS optimization*) | Avoids channels with radar | **On; cannot be turned off** |
| Foreign DHCP server | Turns the access port off | Off |
| Loop detected | Turns the port off until someone turns it on | Off |
| Missing VLAN | Adds the VLAN to the access point's switch port | Off |
| Old access point firmware | Upgrades one access point per site and day, at a quiet time | Off |
| Capacity | Changes band and channel width | Off |

- **Decide on *Port stuck* before the handover.** It is on without a question. The guide does not
  say whether the restart also interrupts the PoE of the device.
- **Permission** is given per action, for the organization or a site; the site's setting wins [16].
- **Good first candidates** are the foreign DHCP server and the loop: both stop damage to others.
  Leave *Missing VLAN* off where VLANs are changed by procedure only.
- **It checks itself.** A repair is marked as validated only after the fault has stayed away [16].

### Data

- **Where it runs:** in the Mist cloud, on the telemetry of the organization [16].
- **Language models:** the assistant uses them [17]. Which ones, where they run and whether
  customer data trains them is not stated; see [Open items](#open-items).
- **What is kept:** no period for conversations was found.

### Conditions

- **Marvis for each device,** wireless and wired apart, on top of the base subscription [16]. See
  [Licensing](#licensing).
- **Who sees Marvis Actions:** super users, and other roles with access to the whole organization
  [16].
- **The customer's own assistant.** HPE runs an MCP server that connects tools such as Claude or
  ChatGPT to Mist. It is read-only [16].
  - *HPE warns* that it can hand out pre-shared keys, RADIUS secrets and SNMP passwords, and that
    the answers go to the provider of the AI model [16].
  - *Use* a read-only token with few rights, and an AI service that the customer has approved [16].

## Open items

- **On-premises form.** None was found in the Mist guides of Dec. 2026. Ask HPE where a customer
  cannot use a cloud. Also in [juniper-campus-solution.md](juniper-campus-solution.md#open-items).
- **Switches without the cloud.** No document read says how a Mist-managed switch behaves while the
  cloud is out of reach. Ask HPE for a statement before relying on it.
- **Mist Edge tunnels and 802.11r without the cloud.** Existing tunnels keep
  carrying traffic [7]. Not stated: whether new ones can be built while a Mist Edge has lost the
  cloud, and how 802.11r keys reach the next access point then. Ask HPE. The second point is also in
  [juniper-campus-wlan.md](juniper-campus-wlan.md#open-items).
- **What Marvis may change by itself.** The guide of Dec. 2026 lists seven self-driving actions for
  Wi-Fi and switches [16]. HPE's product page adds more: rogue access points, duplicate addresses,
  loops at access points, IP settings and the protection of the switch's processor [19]. Look at
  the portal of the organization, and check what is on.
- **Marvis and customer data.** No document read says which language models the assistant uses,
  where they run, what is kept and whether customer data trains them. Ask HPE in writing before a
  customer with strict data rules turns it on. Also in
  [juniper-campus-solution.md](juniper-campus-solution.md#open-items).
- **Marvis Minis on the QFX5120.** One answer in the guide lists it, another leaves it out [16].
- **Bandwidth of the monitoring data.** The Wireless Assurance Guide gives 14.4 kbps for an access
  point with ten clients and, in the same answer, 10 to 20 kbps per client [2]. Ask HPE before sizing
  a slow link.
- **Monitoring data during an outage.** No document read says whether devices store statistics and
  events while the cloud is out of reach, and send them later. Ask HPE.
- **Limits per organization, and latency to the cloud.** The Management Guide gives neither [3]. Ask
  HPE for large deployments.
- **EX4000 and EX5200 order numbers.** The Management Guide's subscription tables list neither
  series [3]; the licensing guide puts both in the Flex classes 1 to 3 [9]. Confirm the order number
  with HPE.

## References

[1] "Juniper Mist Product Updates," HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/index.html (accessed 2026-12-23). Verification: "Using the GovCloud version?".

[2] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Scalable Cloud-Based Architecture"; "Enable Configuration Persistence"; "Configure and Manage Pre-Shared Keys" (Local lookup, 5000 keys per AP); "Opportunistic Key Caching"; "Create the WxLAN Access Policy" (enforced at the AP); "Radio Resource Management (RRM)" (local changes, nightly update); "Configure Streaming for BLE Tag RSSI Data"; the question "How much bandwidth does AP telemetry to the Mist cloud require?".

[3] "HPE Mist Management Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-management/mist-management.pdf (accessed 2026-12-23). Verification: Table 1, "Regional Cloud Instances"; "Firewall Ports and IP Addresses for Firewall Configuration" (Tables 5 to 16, "Additional Information for Access Points", "Ports for Access Assurance"); chapter "Subscriptions and Orders" (Tables 27 to 35 and 49 to 56, "HPE Mist Subscriptions Scope", "Subscription Status", "Subscriptions FAQ").

[4] "Juniper Mist Edge Guide," HPE Juniper Networking, published Dec. 18, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-edge-guide/mist-edge-guide.pdf (accessed 2026-12-23). Verification: "Switch Proxy Service"; "RADIUS Proxy Service" (APs as the source of the requests); "Benefits of Auto-Preemption" (a cloud service).

[5] "HPE Mist Wired Assurance Configuration Guide," HPE Juniper Networking, published Dec. 16, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wired/mist-wired.pdf (accessed 2026-12-23). Verification: "Firmware and Management Options"; "Juniper CloudX Overview" (update intervals, proxy); "Availability of CloudX"; "Determine a Campus Fabric Topology"; "Configure Campus Fabric" for each type (defaults, best practices, steps, border, notes on loops); "Create Switch Policies" (allow by default, deny at the end); "Create Switch Policies Using GBP Tags".

[6] "HPE Mist Access Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf (accessed 2026-12-23). Verification: the question "What happens if I lose connectivity to the HPE Mist cloud?".

[7] "Mist Edge Getting Started Guide," Mist documentation (older site, undated). [Online]. Available: https://mist.com/documentation/mist-edge-getting-started-guide-2 (accessed 2026-12-26). Verification: "How it works" (the datapath is maintained when the Mist Edge or access point loses the cloud).

[8] "HPE Mist Location Services Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/location-services/location-services.pdf (accessed 2026-12-23). Verification: "Location Services Overview"; "Find Equipment Use Case" (location engine in the cloud); "View and Manage BLE Clients"; "Juniper Mist SDK"; "Webhooks for Location Services"; "Analytics Overview"; "Use Wireless Design Tools for Location Setup".

[9] "Juniper Licensing User Guide," HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/license/juniper-licensing-user-guide/juniper-licensing-user-guide.pdf (accessed 2026-12-23). Verification: Table 15 (perpetual order numbers), Table 16 (EX classes), Table 17 (features per tier) with the Virtual Chassis note before it, Tables 18 and 19 (MACsec, flow-based telemetry).

[10] "November 30, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/november-30th-2026-updates.html (accessed 2026-12-23). Verification: "Support for AE index reuse across PODs in campus fabric"; "Site-level auto map assignment (beta)"; "Enhancements to the new Live View (beta)"; "Manage BLE assets across sites at the organization level (beta)"; "Legacy Marvis Insights (Events page) API and UI"; "Marvis Minis page".

[11] "July 23, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/july-23rd-2026-updates.html (accessed 2026-12-23). Verification: "Expanded AE Index range for improved scalability".

[12] "JVD Test Report Brief: Microsegmentation with VXLAN Group-Based Policies in IP Clos Fabric," test-report-brief-IPCLOS-GBP-01-01, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/test-report-brief-campus-fabric-ipclos-microsegmentation-vxlan-gbp.pdf (accessed 2026-12-23). Verification: "Known limitations", first item.

[13] "EVPN User Guide," Junos OS, HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/evpn/evpn.pdf (accessed 2026-12-23). Verification: "ZTIS Access-Point Role"; "Explicit Default Discard" (default accept).

[14] "Microsegmentation with VXLAN Group-Based Policies in IP Clos Fabric," Juniper Validated Design Extension, HPE Juniper Networking, published June 5, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp.pdf (accessed 2026-12-23). Verification: "Known Juniper Mist Portal Restrictions"; "Wireless and Wired Client Segmentation Policies Use Different Sections"; "Recommendations".

[15] "Zero Trust Inline Segmentation in Distributed Enterprise Branch Designs," Network Configuration Example, HPE Juniper Networking, published Apr. 23, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/nce/nce-513-microsegmentation-wired-enterprise-branch-deployment-guide/nce-513-microsegmentation-wired-enterprise-branch-deployment-guide.pdf (accessed 2026-12-23). Verification: "Microsegmentation with Zero Trust Inline Segmentation" (rule order, one direction); "Optimize the Number of Policies Created"; "Known Juniper Mist Portal Restrictions".

[16] "HPE Mist AI-Native Operations Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-aiops/mist-aiops.pdf (accessed 2026-12-23). Verification: "Security Alerts", Table 13; the topic on the HPE Marvis client ("Detailed wireless properties"); "View Potential Anomalies on the Insights Page"; "Anomaly Detection Event Card".

[17] "June 2, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/june-2nd-2026-updates.html (accessed 2026-12-23). Verification: "Agentic AI-driven troubleshooting using the Marvis conversational assistant"; "Marvis Minis for wired networks"; "Critical Infrastructure Alert template".

[18] "HPE Mist Networking Premium Analytics Guide," HPE Juniper Networking, published Nov. 2, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-analytics/mist-analytics.pdf (accessed 2026-12-23). Verification: Table 8, "Feature Comparison" (30 days; more than 13 months).

[19] "HPE Marvis," product page, HPE. [Online]. Available: https://www.hpe.com/us/en/products/networking/marvis.html (accessed 2026-12-23). Verification: "Explore HPE Marvis self-driving actions" (tabs Wireless, Wired, WAN).

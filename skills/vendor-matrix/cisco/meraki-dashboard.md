# Cisco Meraki Dashboard

**Scope: the Meraki dashboard, Cisco's cloud platform that manages the [Meraki
campus](meraki-campus-solution.md) and the [Meraki SD-WAN](meraki-sd-wan-solution.md)**, checked
Dec. 24, 2026; the WAN edge Dec. 28, 2026. It configures and monitors the switches, the access
points, the Campus Gateway and the WAN edge, builds the campus fabric, and hosts the NAC service.
The file covers the cloud regions, scale, behaviour in an outage, licensing, the fabric workflow,
the policy model, application recognition, administration, onboarding, monitoring and the AI
assistant. It follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

How to choose between the designs is in
[meraki-campus-solution.md](meraki-campus-solution.md#business-model). The NAC service has its own
file, [access-manager.md](access-manager.md). The devices are in
[meraki-campus-switch.md](meraki-campus-switch.md) and
[meraki-campus-wlan.md](meraki-campus-wlan.md), the devices of the WAN edge in
[meraki-mx.md](meraki-mx.md); see the [Cisco hub](cisco.md) for other product lines.

Left out: cameras, sensors, Meraki Go, and the functions for managed service providers.

## Deployment models

**Cloud only.** MS switches and MR access points cannot be managed on premises. Wi-Fi 7 access
points and the C9350 can be managed either way, under the same licence [1].

**Two ways to manage a Catalyst switch** [2]:

| | Cloud configuration | Device configuration |
|---|---|---|
| The configuration is held by | The dashboard | The switch |
| Changed through | Dashboard and API | Command line, locally or in the dashboard (*Cloud CLI*), or other tools |
| Console and SSH | Closed | Open |
| Dashboard gives | Everything, including the fabric | Status, alerts, clients, packet capture, software upgrades |
| Licence | Meraki or unified licence | Catalyst or DNA subscription; application visibility needs its Advantage tier |
| Use it for | The Meraki campus | Watching a Catalyst network that keeps its own configuration |

- **Everything in the solution file assumes cloud configuration.** Device configuration replaced
  *Cloud Monitoring*, which ended on Mar. 31, 2026 [2].
- **Going back needs help.** A Catalyst switch moved to cloud configuration on IOS XE cannot return
  to the older CS firmware without a reset and Cisco's support [2].

The switch models and releases for each way are in
[meraki-campus-switch.md](meraki-campus-switch.md#catalyst-switches-in-the-dashboard).

## Platforms

**Cloud regions** [3], [4]. The region is chosen when the organization is created. A customer who
must keep data in several regions needs one organization in each [3].

| Region | Data centers | Differences that matter |
|---|---|---|
| Americas | USA | — |
| Europe | Germany | — |
| Asia-Pacific | Australia and Singapore | — |
| Canada | Canada | No Access Manager [5] |
| India | India | No Access Manager [5] |
| China | China | Separate dashboard, accounts and organizations [6]; no Access Manager [5] |
| US Government | — | For US agencies and their contractors [7]; no Access Manager [5] |

Moving devices to the China service means a new organization, with every setting entered again [6].

**What the site's firewall must allow, outbound:**

| Device | Ports |
|---|---|
| MS switches and access points | UDP 7351. They fall back to HTTP and HTTPS, with slower changes and tools; Meraki's own user authentication does not work over the fallback [8] |
| Catalyst switches on IOS XE | TCP 443 to 209.206.48.0/20, 216.157.128.0/20 and 158.115.128.0/19 [2] |
| MX, Z | TCP 80 and 443, UDP 7351 [9]; for Auto VPN also UDP 9350 to 9381 to the VPN registry [8] and the [ports of the tunnels](meraki-sd-wan-solution.md#sd-wan-control-model) |
| All | DNS (port 53) and NTP (UDP 123) [8] |

- **Take the final list from the dashboard**, under *Help > Firewall info*. It depends on the region
  and on the services in use [8].
- **Catalyst switches on older releases also need ping** to Cisco's test addresses before they come
  online. IOS XE 17.15.5, 17.18.3, 17.18.4.1 and 26.1.2 removed that need [2].
- **Bandwidth.** The management tunnel takes about 1 kbps per device while nobody works on it [3].

## Scale

| Item | Maximum |
|---|---|
| Devices per organization | 50,000 [10] |
| Devices per network | 5,000, all types together [10], [11] |
| Campus Gateways per network | 8 [10] |
| MX and Secure Routers per organization | 15,000; 30,000 if they are pairs [10] |
| MX per network | One, or one pair [10] |
| VRFs per organization | 300; 64 with the fabric [12], [11] |

A *network* is the dashboard's unit of configuration, usually a site or a campus. Its limit is the
one a large campus meets first. A larger one is divided into several networks, whose access points
can still share Campus Gateways ([Several networks and
clusters](meraki-campus-wlan.md#several-networks-and-clusters)). Cisco presents the device limits as
recommendations for a responsive dashboard [10].

## High availability

**The cloud.** Each region has at least two data centers with data copied between them in real time.
Cisco's service level is 99.99 % [3].

**A site that loses the cloud** keeps forwarding, since user traffic never passes through it [13].

| Device or function | Without the cloud |
|---|---|
| MS switch | Keeps running and never reboots [13] |
| Catalyst switch | Keeps its last configuration; on IOS XE it may move its management connection to another uplink [13] |
| Access point, Wi-Fi 6 and later | **Reboots after 8 hours without the dashboard**, on firmware 28.1 or later, whatever its configuration [13] |
| Access point whose SSIDs are all in NAT mode | Reboots every 4 hours if it cannot reach its gateway either [13] |
| MX, on MX 17 or later | **Restarts after 8 hours without the dashboard** [13]. Tunnels that are up stay for a few hours; see [What keeps working in an outage](meraki-sd-wan-solution.md#what-keeps-working-in-an-outage) |
| MG41, MG52 | Changes to the second SIM after 5 minutes, if that is set; restarts after 8 hours [13] |
| Clients on the network | Continue to work, locally and to the Internet [13] |
| New clients, login by Meraki's own user database or splash page | Refused or let in, by the setting *Controller Disconnection Behavior*; refused by default [13] |
| New clients, Access Manager | See [access-manager.md](access-manager.md#high-availability) |
| Channel planning, rogue list, statistics | Stop [13]. Access points keep the channel and power they have [14] |
| 6 GHz at standard power | The permit ends after 24 hours. Outdoor access points then turn 6 GHz off, indoor ones reduce its power [15] |
| Configuration changes | Stop |
| Tunnelled SSIDs on a Campus Gateway | Not documented. Data tunnels, RADIUS proxy and roaming keys do not use the cloud [16], [17], so they should go on; see [Open items](#open-items) |

- **Plan for the 8 hours.** A site that can lose its Internet link for a working day will see its
  Wi-Fi restart. Give it a second uplink, or accept the restart.
- **Let a change settle for 30 minutes.** A configuration counts as *safe* only after the device has
  run it for that long without a reboot. A device that loses the cloud before that goes back to the
  previous one, an MS switch after 2 hours [13].

## Licensing

**One licensing model per organization** [18], [19]:

| | Subscription | Co-termination | Per device |
|---|---|---|---|
| Open to new customers | Yes | Yes, the default of a new organization | No |
| Tiers | Essentials, Advantage | Enterprise, Advanced | Enterprise, Advanced |
| Mixing tiers | Per network and product type | Not allowed in one organization | Allowed for switches and access points |
| End date | Per subscription | One for the organization, an average | Per device |
| **30 days after expiry** | **Devices keep forwarding;** configuration, monitoring and support stop [20] | **Devices stop forwarding** [21] | The organization is shut down [18] |
| Unified licences (Wi-Fi 7, C9350) | Yes | No, by the licensing FAQ; see [Open items](#open-items) | No |

- **Recommend the subscription.** An expired co-termination licence takes the network down. The
  change to subscription is one way, and the old licences must have expired first [19], [22].
- **Every device in a network needs a licence;** spares in the inventory do not [19]. The Campus
  Gateway needs none, but cannot join a per-device organization [23].

**Licence classes in a subscription:**

| Devices | Order number | Notes |
|---|---|---|
| Wi-Fi 7 access points | LIC-CW [24] | Also covers MR models once their own licences are used up [25] |
| MR and CW916x access points | LIC-MR [24] | One class for all models |
| MS130, MS150 | LIC-MS-100-S, -M or -L | Up to 12 ports, 24 or 48 ports [26] |
| C9200CX, C9200L | MS200 class [26] | — |
| C9300 family | LIC-MS-300 [26]; for new networks LIC-CS-AC1, which covers the -M models [25] | — |
| C9350 | LIC-CS-AC1-M or -L [27] | — |
| C9550 | LIC-CS-CO-M, -L or -XL [27] | Sold in Advantage only [28] |

The order number ends in -E (Essentials) or -A (Advantage). For a new network Cisco advises unified
licences (LIC-CW, LIC-CS) wherever the device is eligible; the MS130 and MS150 are not in the
eligibility list [25].

**What Advantage adds:**

| Product | Only in Advantage |
|---|---|
| Switches [26] | Cloud fabric, Adaptive Policy, NetFlow, Encrypted Traffic Analytics |
| Access points [24] | Adaptive Policy, AI-RRM, Cisco Spaces Advantage, proactive packet capture |

- **Routing is not an Advantage feature.** OSPF, BGP, VRF and StackWise Virtual come with Essentials
  under cloud configuration [26], [29].
- **The tier is set per network,** separately for switches and for access points [30]. All switches
  of a network move together, so Layer 2 access switches in the fabric's network also take
  Advantage.
- **Configuration templates do not work with Advantage,** as documented for wireless networks [24].
  A customer who runs many sites from templates needs another method, such as the API. For the MX
  they work with Advantage, but set only what Essentials contains [31].
- **A DNA subscription can be used instead.** An eligible Catalyst switch may move to cloud
  management on it until Feb. 1, 2029 [2].

**Expiry of a subscription** [20]: the affected networks get 30 days of grace, then their management
is disabled until the licence is back. The same happens to the devices added last when more are in
use than were bought. An Advantage trial of 30 days is available per network [32].

## Overlay

How the dashboard builds the campus fabric. What the fabric is, its roles and its size are in
[meraki-campus-solution.md](meraki-campus-solution.md#overlay).

**What the workflow does** (*Organization > Fabric*) [11]:

| Step | What the dashboard does | What stays manual |
|---|---|---|
| Fabric | Takes the name, AS number, networks and loopback range | Choosing numbers that are free |
| Underlay | Builds it on VLAN interfaces with OSPF, unless *Custom Underlay* is set | Trunks and VLAN pruning; with *Custom Underlay*, all routed links and OSPF |
| Roles | Sets BGP EVPN and VXLAN on each switch | Creating an EVPN multihoming pair before it is added |
| VRFs and subnets | Sets VLAN, gateway and DHCP relay on the chosen leaf switches | — |
| Border | Creates the interface and the eBGP peer per VRF | The peer's side; static routes |
| Review | Shows the changes and stages them for a chosen time | — |
| Access switches | — | Port channels, allowed VLANs, 802.1X, *Peer SGT capable* |

**Which underlay** [11]:

| | Automatic, on VLAN interfaces | Custom, on routed ports |
|---|---|---|
| Use | Existing trunks that cannot be changed | **Recommended** by Cisco |
| Work | Little | Each link by hand |
| Spanning tree | Runs between the fabric switches; VLANs 900 to 915 must be allowed, all fabric VLANs pruned [33] | None between them |

- **Never bridge a fabric VLAN between two fabric switches** outside VXLAN, for example over a trunk
  that allows all VLANs [33]. It is the main risk of the automatic underlay.
- **Set the network to Rapid PVST+ first** [11], and keep each switch at 300 VLANs or fewer [33].
- **Keep the switch's path to the dashboard** while links change from trunk to routed. Change the
  link that does not carry the management connection, wait until the switch has moved to it, then
  change the other [34].

**Numbers the fabric reserves** [11]. Check that they are free before the first fabric:

| Resource | Reserved |
|---|---|
| VLAN 900 to 915 | Automatic underlay only |
| VLAN 965 to 1028 | One for each VRF |
| Layer 2 VNI | 10,000 plus the VLAN ID |
| Layer 3 VNI | 20,000 plus the VRF's number |
| Loopback 100; 200 to 263; 300 to 363 | Tunnel address; one for each VRF; multicast rendezvous point. Loopback 600 on the spines as well [34] |
| 172.16.0.0/16 | Automatic underlay; can be changed when the fabric is created |

- **Size the loopback range for the final fabric.** Changing it means building the fabric again
  [34]. The validated design took a /23 for a small campus [34].
- **VLAN and VNI are tied,** so one VLAN ID means one subnet on all leaf switches that share it. A
  routed subnet may use the same VLAN ID on each leaf [11].

## How policy reaches the network devices

- **Groups and rules** go from the dashboard to every network of the organization in which Adaptive
  Policy is switched on [35]. The devices do not download them from ISE.
- **The group of an endpoint** comes in the RADIUS answer, from Access Manager or ISE, or from a
  mapping set in the dashboard [36].

**With ISE as the place where policy is written** [37]:

| | Behaviour |
|---|---|
| Direction | ISE to dashboard only |
| What | Chosen groups, SGACLs and matrix cells |
| How often | Every 5 to 30 minutes, 12 by default; or by hand |
| Conflict | ISE overwrites the dashboard |
| Deletion | **Not copied;** delete in both places |
| Reach | One connection per cloud; all chosen organizations get the same policy |
| Not copied | Cells in which both groups are default ones, such as *Unknown* |
| Needs | ISE 3.2 patch 1 or later [38], with the Advantage licence |

Address-to-group mappings are not copied either (ISE 3.2, Jan. 2024) [39]; enter them in the
dashboard.

## Policy model

Adaptive Policy belongs to the organization, and is switched on per network [40].

| Item | Maximum [40] |
|---|---|
| Groups | 60 |
| Rules (source group to destination group) | 3,600 |
| Access lists in one rule | 7, with 16 lines each |
| Address-to-group mappings | 8,000 |

- **A rule** allows, denies, or applies access lists. A list matches the protocol and the ports, for
  IPv4, IPv6 or both, and not addresses [40].
- **Without a rule, traffic passes** [35]. No setting for a general denial is described; write the
  denials, or close a custom rule with *deny* [40].
- **Two groups are fixed:** 0 *Unknown*, and 2 *Infrastructure* for the traffic of the devices
  themselves [40]. **Never deny what Infrastructure needs,** or switches and access points lose the
  dashboard.
- **Numbers** run from 3 to 65519 and stay as first assigned [40]. With ISE, use the same numbers in
  both.
- **Deleting a group** removes it from every port and SSID that uses it [40].
- **Licence:** Advantage, for each product type that uses it [35].

Which switches take part is in
[meraki-campus-switch.md](meraki-campus-switch.md#wired-policy-enforcement).

## Application experience

What the dashboard adds. The devices' own part is in
[meraki-campus-switch.md](meraki-campus-switch.md#application-experience) and
[meraki-campus-wlan.md](meraki-campus-wlan.md#application-experience).

### Application recognition

**Which applications run** is shown per network and per client, under *Traffic analytics*. Turn it
on: *Network-wide > General > Traffic analysis*, set to *Detailed* [41].

- **Counted once.** Traffic is counted at the device nearest to the client. Switches do not count on
  ports toward another Meraki switch of the same network [41].
- **Two engines.** *NBAR* knows more than 1,500 applications; the older one puts much of today's
  traffic under "Miscellaneous secure web" [41]. Which one a network gets depends on its devices:

| Devices | NBAR [41] |
|---|---|
| Access points | If **all** access points of the network are Wi-Fi 6 or newer, on firmware 27 or later |
| Switches | The page of Sep. 2026 names the MS390 only; see [meraki-campus-switch.md](meraki-campus-switch.md#application-recognition) |

- **One old access point turns NBAR off** for the wireless part of the whole network, and with it
  the rules that use its application names [41]. Put Wi-Fi 5 leftovers into a network of their
  own.
- **Templates get the short application list** [41], [42].

### Application policy

**No policy covers the whole path.** Two settings stand side by side:

| Where | Setting | Chooses traffic by |
|---|---|---|
| Access points | Traffic shaping rules, per SSID or in a group policy [43], [44] | Application, host name, address, port |
| Switches | QoS rules and the DSCP map, one set per network [45] | VLAN, protocol, port |

The dashboard does not compare them. Keep one table of classes ([Classification and
marking](meraki-campus-solution.md#classification-and-marking)) and enter it in both places, in
every network.

## Management platform

**Administrators:**

| Role | May do |
|---|---|
| Organization, full | Everything, including licences and other administrators [46] |
| Organization, read-only | See everything; also restart ports and test cables [46] |
| Network: full, read-only, monitor-only | The same for chosen networks [46] |
| Guest ambassador | Manage guest accounts only [46] |

- **Two full organization administrators at least.** Cisco's support changes neither settings nor
  permissions for the customer [46].
- **Single sign-on** by SAML with the company's identity provider [47]. Keep one local
  administrator for the day the provider fails.
- **Every change is logged** with its author and the old and new value: for 12 months in Europe and
  for two years elsewhere [48]. Export the log if an audit needs longer.

**Many equal sites.** *Configuration templates* give all bound networks the same settings; some can
be changed locally [42]. They have a price:

| Limit | Effect |
|---|---|
| Not with Advantage, as documented for wireless networks [24] | No Adaptive Policy, no AI-RRM on those sites |
| No staged switch upgrades [49] | All switches of the site restart in one window |
| Short application list [41] | Coarser rules for applications |

For a campus use networks without a template, and the API or *Workflows* for repeated work.

### WAN edge

**Where the settings are:** routes, VLANs, firewall, VPN and path selection are set for each network,
that is, for each site. A few belong to the organization:

| For the whole organization | Consequence |
|---|---|
| Firewall rules between sites [50] | One team must own the list |
| Peers for IPsec, limited to sites by tags [51] | Agree the tags before the first peer |
| VRFs and their names [52] | — |
| AS number of BGP [53] | Changing it cuts the IPsec tunnels for a moment |
| Order of the hubs among themselves [9] | — |

**How to give many branches the same settings:**

| Way | Strong | Weak |
|---|---|---|
| Template | One change reaches all branches. Each gets its own addresses from a block, chosen by the dashboard at random [42] | No BGP [53], no hubs [54], the short application list [42], no VLAN names in firewall rules on a pair of MX [42] |
| Copy of a network | Everything can be set | Later changes have to be made one by one, or by API |
| API, for example with *Action Batches* | Everything above, for any number | 10 calls a second for the organization; many actions fit in one call [10] |

- **Choose before the first branch.** A network that is bound to a template loses its own settings, and
  one that leaves and comes back gets new addresses [42].
- **Cisco itself advises copies** instead of templates to those who work mainly through the API
  [54].
- **Addresses by plan, not at random:** then use the API. This is the file's own advice.

**Secure Routers with IOS XE** are set by API, in beta, and need an organization of their own if the
MX there use Auto VPN [55]. What works is in
[meraki-sd-wan-solution.md](meraki-sd-wan-solution.md#mx-os-or-ios-xe).

### Automation and firmware

**Cisco Workflows** (also *Agentic Workflows*) is the dashboard's tool for automation. It runs a
fixed sequence of steps over several systems. It costs nothing extra, and an account without Meraki
devices is enough [56]:

| | Cisco Workflows |
|---|---|
| Built from | Ready-made automations of the *Exchange*, a drag-and-drop editor, or a request to the AI Assistant [57] |
| Started by | Hand, schedule, webhook, e-mail rule, API or the AI Assistant [57] |
| Reaches | Meraki, Catalyst Center, Catalyst SD-WAN, ACI, ISE; others by REST, SSH, PowerShell or Ansible [58] |
| Approval | Steps that wait for a person, if you build them in [57] |
| Logs | 90 days; 30 days for the steps nested inside a workflow [58] |

- **Systems on premises need an *Automation Remote*,** a small virtual machine or Docker host at the
  customer. From version 3.0 it opens TCP 5671 outbound to Cisco. Its certificate lasts 12 months by
  default, and then the remote must be set up again [59]. Put the date in the calendar.
- **Put an approval step** in every workflow that changes the network, and try it on a test network
  first.

**Firmware** is set per network and product type, not per device:

- **Cisco schedules upgrades itself.** They can be moved by up to a month at a time. Choosing
  *Ignore* or canceling does not stop later ones [60]. Agree this with a customer who has change
  freezes.
- **Take the *Recommended Release*,** the default for new networks. *Beta* is not advised for
  production [60].
- **Switches in stages.** Groups of switches restart one after the other, for example one closet of
  a floor, then the next. A stack is always one unit. A group starts at its time even if the group
  before it failed [49], so leave time to check.
- **Upgrades scheduled by Cisco are not staged** until you convert them [49].
- **MX:** a pair restarts one after the other, 15 minutes apart. Upgrade the MX of a site before its
  switches, or a switch that finds no cloud goes back to its old release [61].
- **Way back:** 14 days [60].
- **IOS XE switches load the image up to 24 hours ahead** [60], which shortens the window.
- **Security gaps without a restart.** *Live Protect* blocks attacks on known gaps until the
  upgrade. It runs on the C9350 and C9550 from IOS XE 26.2.1, in the Essentials tier. It has been
  available in the Americas since Dec. 18, 2026; elsewhere it is planned for Jan. 11, 2027 [62].

## Zero-touch onboarding

**How a device gets into the dashboard:**

| Device | Way | What it needs |
|---|---|---|
| Any | Claim it into the organization by order number, or by its Cloud ID or serial number [63] | A licence |
| C9000 Smart switch | Add it to a network and choose cloud configuration, then connect and power it on [63] | An untagged VLAN on the uplink, with DHCP and the way to the internet [63] |
| Catalyst switch in service | Conversion; see [meraki-campus-switch.md](meraki-campus-switch.md#catalyst-switches-in-the-dashboard) | — |
| Access point | *AP Zero Touch Deployment*: plug it in; then give network, name, tags and RF profile, singly or by a CSV file [64] | A switch with LLDP or CDP [64] |

| MX, Z | Claim it, add it to the network of the site, connect it. Without DHCP enter the address on its local status page [65] | One line with a way to the cloud |
| Secure Router with IOS XE | The same; on site in autonomous mode, with IOS XE 26.1.1 or later in *install* mode [66] | The line on the highest numbered port, untagged. Afterwards the console and SSH are closed |

**Prepare before the devices arrive:**
1. The network, its firmware release and its settings. A switch added to a network with an
   unsuitable release needs Cisco's support to repair [63].
2. The firewall ([Platforms](#platforms)).
3. The uplink VLAN, untagged. Change it to the final one only when the switch is online [63].

- **Do not press a key on the console** while a C9000 Smart switch starts. It stops the automatic
  setup [63].
- **Replacing access points.** A new one in the same switch port takes over the name, network and
  tags of the old one, after 5 to 30 minutes [64].
- **Not in Canada and India.** The access point workflow exists in the .com cloud only
  [64]. Elsewhere add access points to their network by hand or by the API.
- **Fabric switches** need more steps by hand; see [Overlay](#overlay).

## Monitoring and troubleshooting

### Features

Read the availability column first: several of the most advertised functions were still in early
access in Dec. 2026.

| Function | What it gives | Availability and limits |
|---|---|---|
| Client page | History, signal, roaming, applications and captures of one client | — |
| Wireless health | Failed logins, time to connect, latency, loss and signal by SSID, access point and client [67] | Firmware 28 for the overview [67] |
| Roaming health | Good, slow and bad roams per floor and per client [68] | Firmware 29.4 [68]. With CoA, or tunnelled to a concentrator, a roam appears as leaving and joining [68] |
| Network services | State of DHCP, DNS and RADIUS, per server [69] | Firmware 28 [69]; does not need early access |
| Active tests of these services (*ThousandEyes Intelligence*) | Access points test DHCP, DNS and RADIUS, at most every 5 minutes, also without users [70] | Wi-Fi 6E and 7, firmware 33.1; a free linked ThousandEyes account; no extra licence; tests cannot be changed [70] |
| Experience metrics | Share of clients with a good experience: connecting (wired and wireless), time to connect, channel, coverage; with the causes of the rest [69] | **Early access** [69] |
| ThousandEyes agent on switches | Tests of applications and paths that you define | **Early access** [71]; see [thousandeyes.md](thousandeyes.md#switches-that-host-the-agent) |
| VPN status | Every tunnel of the organization, with loss, delay, jitter and voice score by peer [72] | Two lines at the site |
| Meraki Insight | Health of WAN lines, web applications and calls, measured by the MX [73] | Secure SD-WAN Plus or Advantage; on the 8000 from MX 26.2 [31] |
| Topology | Links between devices, at Layer 2 and 3 [74] | Up to 400 switches or 1,000 devices per network [74] |
| Switch health | PoE, power supplies; CPU and memory [75] | **CPU and memory not for IOS XE switches** [75] |
| Cable test, port restart, ping, tables | Live tools | — |

**How health is scored** [69]. There is no single score for a network to plan on: the old *Network
health score*, whose weights are not on the page, is being withdrawn. *Experience metrics* replace
it. Each is the percentage that passes a fixed test:

| Metric | A client passes when |
|---|---|
| Successful connections, wireless | Association, login, DHCP and DNS all succeed |
| Successful connections, wired | PoE, link, login and DHCP succeed |
| Time to connect | All steps take 5 seconds or less |
| Channel availability | The channel is less than 70 % busy, with less than 40 % interference |
| Coverage | The signal-to-noise ratio is 20 dB or more; idle clients and those connected for under a minute do not count |

- **Status:** 95 to 100 is good, 90 to 94 fair, below 90 poor. The page gives the causes of the
  failures as shares that add up to 100 %.
- **DHCP, DNS and RADIUS** are *Healthy* when at least 80 % of the clients succeed. Beside this, the
  icon of DHCP and RADIUS turns red from 60 ms.
- **The thresholds are fixed.** A site with a stricter target needs its own reports; the
  API for these metrics is in beta.

**Packet capture** (*Intelligent Capture*) [76]:

| | Access points | Switches |
|---|---|---|
| From | Firmware 30 | IOS XE 17.15; MS 17.1 |
| By hand or by schedule | Yes | Yes |
| By itself, when a client fails (*Proactive PCAP*) | Wi-Fi 6 and newer, Advantage tier | No |
| Stored in the cloud | 10 files; 5 GB per network with Advantage | 10 files |

- **Captures go to Cisco's cloud.** *View Output Live* sends them to the browser only [76].
  Settle this with the customer's data protection officer.
- **Turn on *Proactive PCAP*** where the tier allows. It records the failed login that nobody can
  repeat, and keeps it for 7 days [76]. *AI PCAP Analyzer* explains it in words [77].
- **In the US region Cisco may train its models** on these files, cleaned of personal data
  [77].

**Alarms:**

- *By event,* such as a switch offline, by e-mail, webhook or SNMP trap [78].
- *By deviation:* the dashboard learns the usual rate of failed logins from up to six weeks and
  reports an unusual one [79].
- *With a repair:* the page *Actions* groups alerts and incidents and proposes the repair; see [AI
  assistant](#ai-assistant).

**Not found in the pages read:** a health view of the fabric (BGP, VXLAN tunnels), an application
score for calls, and an alarm for a named person. For the fabric use the Cloud CLI with *show*
commands.

**Meraki and Catalyst Center on one page:** *Global Overview* shows the health and alerts of both
and opens Catalyst Center from the dashboard. It does not configure Catalyst Center's network. Releases,
region and limits are in
[Several Catalyst Centers](catalyst-center.md#several-catalyst-centers).

### Data collection

| Method | Where it is set | Feeds |
|---|---|---|
| The device's own connection to the cloud | Automatic; ports in [Platforms](#platforms) | Everything in the dashboard |
| Traffic analysis | Network | Application lists; also needed for NetFlow from IOS XE switches [80] |
| NetFlow and *Encrypted Traffic Analytics* | Network; one collector [80] | Secure Network Analytics or another collector |
| Webhooks | Network [81] | Alarms to your own systems |
| API | Organization | Reports, inventory, configuration |
| SNMP | Dashboard or single device [78] | Older monitoring systems |
| Syslog | Network; UDP [78]. Encrypted for the MX from 26.1 [82] | Access points: events, URLs and flows. Switches: events only. MX: also IDS alerts [78] |

- **Prefer webhooks and the API.** Cisco says that webhooks cover more than SNMP traps [78].
- **A webhook receiver** must be reachable from the internet by HTTPS with a public certificate.
  After more than 100 failed deliveries in 24 hours the dashboard turns it off [81].
- **Device offline:** the event log is kept on the device and sent later [83].

### Device support

- **Full:** devices in cloud configuration.
- **Catalyst switches in device configuration:** monitoring only; see [Deployment
  models](#deployment-models).
- **Other makes:** shown in the topology if they send LLDP or CDP [74], and not managed.

## AI assistant

Three things carry the name: the *AI Assistant*, which answers; *Actions*, which proposes repairs
and can make some; and functions that use learned models in the background, such as
[AI-RRM](meraki-campus-wlan.md#rf-optimization).

### Functions

| Function | What it does | Starts | Availability |
|---|---|---|---|
| AI Assistant | Answers on devices, clients, alerts and documentation; opens support cases; proposes workflows [84] | When asked | Generally available since Oct. 22, 2025 [85] |
| Deep Reasoning mode | Investigates across devices and time, 1 to 10 minutes or more, 20 questions per user and day [86] | When asked | Public beta in June 2026 [85]; no later statement found |
| Actions | Groups incidents and alerts, names the cause, proposes the repair [87] | By itself | **Sources differ:** opt-in to early access [88]; described as released for four repairs [87] |
| AI Optimizations | Recommends settings: 802.11r, WPA3, 6 GHz, flexible radios [89] | By itself | Advantage tier [89] |

**Who changes the network:**

| Function | Changes |
|---|---|
| AI Assistant | A workflow, after the user has approved it [85]; at most 10 new ones per organization and day [84] |
| Deep Reasoning mode | Nothing. It may run tests such as ping [86] |
| Actions in *Monitor*, **the default** | Nothing without a click [87] |
| Actions in *Autonomous* | Repairs by itself, if an administrator has allowed it for that fault and network [87] |

**What *Autonomous* covers** [87]: VLAN mismatch between a switch and an access point, between
devices and between ports, and an uplink that runs too slow. Each change can be undone for 30
minutes; the undo can also remove later changes. A schedule can limit it to certain hours.

- **None of the four repairs concerns the WAN edge.** For it the assistant explains and proposes only.
- **Leave it at *Monitor* at first.** Three of the four repairs change VLANs on a port. Allow them
  after some weeks of correct proposals, and outside working hours.
- **Not where a change procedure applies,** unless the customer has approved this list of repairs in
  advance.

### Data

- **Where it is processed.** None of the Meraki pages read says it. Cisco refers to its *Offer
  Disclosure* [88]; see [Open items](#open-items).
- **Training.** Cisco does not train the assistant on customer data today. The permission to do so
  later is **on by default** for the covered features, with 30 days' notice [88]. *Proactive
  PCAP* in the US region is the exception ([Features](#features)).
- **What is kept:** conversations, for 6 months after the last question [84].
- **To opt out** of training, or of the functions, ask Meraki Support. Settings in the dashboard are
  planned for March 1, 2027 [88].

### Conditions

| | |
|---|---|
| Cloud | Always; no form on premises |
| Regions | The .com cloud, and India since Dec. 18, 2025 [85] |
| Licence | All tiers; an answer needs the tier of the function behind it [84] |
| User | The administrator's own rights apply [84] |
| Cost later | Actions includes 10 repairs per day; Cisco may charge for more, and will announce it [87] |

**The customer's own assistant.** Cisco offers an MCP server that connects tools such as Claude or
VS Code to the dashboard. It is in beta
([agenticops.md](agenticops.md#endpoint-inventory-and-write-semantics)) and only reads [90].
- *Hosted by Cisco:* for the .com cloud only. *On your own computer:* open source, for every region
  [90].
- **Give it the key of a read-only administrator.** With a full key the assistant could call the API
  directly and change the network [90].
- The provider of the customer's assistant receives the data.

**AI Canvas** is a shared workspace where people and Cisco's agents look into a fault over several
products. It belongs to *Cisco Cloud Control*, a separate cloud platform, and the Meraki organization
is connected there [91]:

| | |
|---|---|
| Region | **Cloud Control is generally available in the United States only** [91] |
| To connect | An administrator of the organization signs in to Cloud Control with the same e-mail address as in Meraki and selects the organization [91] |
| With SAML | The *SSO Login URL* must be set, and each user must verify an e-mail address [91] |
| Rights and data | Rights in Meraki stay as they are, and the data stays in the organization [91] |
| Adds | One investigation over Meraki, Catalyst Center, ThousandEyes, Splunk and other connected systems, shared by several people [91], [92] |
| Price | Included in eligible subscriptions ([agenticops.md](agenticops.md#commercial-model)) |

It can run workflows, which can change the network; see
[catalyst-center.md](catalyst-center.md#functions). Without Cloud Control, the AI Assistant and
*Actions* of the dashboard remain.

## Open items

- **Campus Gateway without the cloud.** Cisco's page on lost connectivity describes switches, access
  points and other products, but not the Campus Gateway [13]. Its design guide places forwarding,
  the RADIUS proxy and the roaming keys on the gateway [17], which speaks for undisturbed service.
  Not stated: whether a gateway restarts like an access point, and whether access points that
  restarted find their gateway without the cloud, which gives them the list of gateways [16]. Test
  both before a campus depends on it.
- **Repeated reboots.** The page does not say whether an access point reboots once or every 8 hours
  while the dashboard stays out of reach [13]. Test it with one access point. Look also at the
  channels after the restart, since the channel plan normally comes back from the cloud [14].
- **Wi-Fi 7 and C9350 under co-termination.** The licensing FAQ says unified licences are not
  available there [19]. Another page says that co-termination licences for them exist and are
  cloud-only [1]. Ask Cisco before quoting.
- **Licence class of some switches.** The C9500 is in none of the class tables, and the unified
  table lists only the first eight C9350 models [26], [27]. Confirm the order number with Cisco.
- **Reminders and late renewal.** One page promises e-mails 90, 60, 30 and 1 day before a
  subscription ends [20]; another says that there are none, only notices in the dashboard. The
  second also gives both 30 and 90 days for a late renewal [93]. Track the end date yourself.
- **Release state of *Actions*.** Cisco's overview of Dec. 23, 2026 asks for an opt-in to early
  access [88]; the page on *Actions* of Dec. 10 speaks of four repairs "available at GA"
  [87]. Do not promise automatic repair before Cisco confirms it for the customer's region.
- **Where the AI Assistant processes data.** Not stated in the Meraki pages read. Ask Cisco for the
  *Offer Disclosure* and the technical note on AI, whose public link was still missing on Dec. 23,
  2026 [88].
- **Fabric monitoring.** No page read describes a view of BGP neighbours or VXLAN tunnels. Check in
  a trial network.

## References

[1] "Selecting Management Mode for Next Gen Hardware with Unified Licenses," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Selecting_Management_Mode_for_Next_Gen_Hardware_with_Unified_Licenses (accessed 2026-12-23). Verification: "Supported Device Management Mode Per Product Class"; the sentence on Co-Term licences in "Overview".

[2] "Cloud Management with IOS XE Overview," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview (accessed 2026-12-23). Verification: the introduction (configuration source, Cloud Entitlement for DNA); "Downgrading from Cloud Management with IOS XE is Restricted"; "Onboarding your CLI/DNA-managed Catalyst" (console and SSH); "Upgrade or Migration Checklist" (ICMP); "Configuration: Device" ("Licensing", "Cloud Connectivity", "Key Updates to Cloud Monitoring for Catalyst Switches").

[3] "Meraki Cloud Architecture," Cisco Meraki Documentation, updated Dec. 1, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Cloud_Architecture (accessed 2026-12-23). Verification: "Data Centers"; "Data Center Locations"; "Secure Device Connectivity"; "Data Center Backup High Availability".

[4] "Cisco Meraki North America, South America, Europe, and Asia-Pacific Regions," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Overviews_and_Datasheets/Cisco_Meraki_North_America%2C_South_America%2C_Europe%2C_and_Asia-Pacific_Regions (accessed 2026-12-23). Verification: "Data Centers and Global Coverage".

[5] "Cisco Access Manager Licensing and Ordering Guide," Cisco Meraki Documentation, updated Dec. 8, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Product_Information/Cisco_Access_Manager_Licensing_and_Ordering_Guide (accessed 2026-12-23). Verification: the sentence on availability ("globally except in Canada, China, India regional clouds and the Meraki FedRAMP cloud").

[6] "Information for Users in China," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Overviews_and_Datasheets/Information_for_Users_in_China (accessed 2026-12-23). Verification: "Migrating Existing Organizations, Networks, or Devices to the China Service"; "Frequently Asked Questions".

[7] "Cisco Meraki US Government Region," Cisco Meraki Documentation, updated Oct. 22, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Cisco_Meraki_US_Government_Region (accessed 2026-12-23). Verification: the introduction.

[8] "Upstream Firewall Rules for Cloud Connectivity," Cisco Meraki Documentation, updated Sep. 24, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Routing_and_Firewall/Upstream_Firewall_Rules_for_Cloud_Connectivity (accessed 2026-12-23). Verification: "Addresses and Ports to Allow"; "Devices Using the \"Backup Cloud Connection\""; the DNS and NTP sections.

[9] "MX Routing Behavior," Cisco Meraki Documentation, updated Dec. 21, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/MX_Routing_Behavior (accessed 2026-12-28). Verification: "Route Priority"; "Auto VPN and IPsec VPN peers"; "Use of Default Routes and Exit Hubs".

[10] "Meraki Cloud Sizing and Scaling Considerations and Best Practices," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_Cloud_Sizing_and_Scaling_Considerations_and_Best_Practices (accessed 2026-12-23). Verification: "Device Limits" (maximum recommended scaling guidelines; "CG" row).

[11] "Cloud Managed EVPN Fabric Technical Guide," Cisco Meraki Documentation, updated Dec. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud_Managed_EVPN_Fabric_Technical_Guide (accessed 2026-12-23). Verification: "Dashboard device scale"; "Macro-segmentation (VRF)"; "Fabric reserved interfaces and addresses"; "Underlay design considerations"; "Automatic Underlay provisioning"; "Fabric creation workflow"; "Routed subnet".

[12] "VRF," Cisco Meraki Documentation, updated Dec. 11, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Layer_3_Switching/VRF (accessed 2026-12-23). Verification: the sentence "A maximum of 300 VRF's are supported within an Organization".

[13] "Behavior during Connection Loss to Cisco Meraki Cloud," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Troubleshooting/Behavior_during_Connection_Loss_to_Cisco_Meraki_Cloud (accessed 2026-12-23). Verification: "Troubleshooting safe configuration issues"; the sections on Catalyst switches, MS switches and MR access points ("Wi-Fi 6/6E/7 APs running firmware version 28.1+"); "General client behavior".

[14] "RRM: Radio Resource Management for Wi-Fi Channel and Power Management," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/Auto_RF%3A__Wi-Fi_Channel_and_Power_Management (accessed 2026-12-23). Verification: the note on AutoRF and RRM; "RF Metrics" (every 30 minutes); "TPC - Transmit Power Control"; "RRM setting survivability upon AP failure or down"; "Radio Channel Width"; "Opportunistic Auto Channel".

[15] "Automatic Frequency Coordination," Cisco Meraki Documentation, updated Nov. 6, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Automatic_Frequency_Coordination (accessed 2026-12-23). Verification: "AFC Operation"; "Geolocation Propagation"; "Feature Matrix".

[16] "Campus Gateway Deployment Guide," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Campus_Gateway_Deployment_Guide (accessed 2026-12-23). Verification: "SSID creation"; "RADIUS-based SSID and Campus Gateway as a RADIUS proxy".

[17] "Campus Gateway Design and Best Practice Guide," Cisco Meraki Documentation, updated Jul. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Campus_Gateway_Design_and_Best_Practice_Guide (accessed 2026-12-23). Verification: "Architecture of a Campus Gateway Deployment" (split of functions).

[18] "Meraki Licensing," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing (accessed 2026-12-23). Verification: "Licensing Model Similarities and Differences"; the paragraph on new organizations.

[19] "General Licensing FAQs," Cisco Meraki Documentation, updated Sep. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/General_Licensing_Information/General_Licensing_FAQs (accessed 2026-12-23). Verification: "Licensing Models"; "Licensing tiers"; the product class table ("Not available for Co-Term or PDL"); "Will a device in inventory require a license?".

[20] "Subscription - License Compliance Cloud Experience," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_License_Compliance_Cloud_Experience (accessed 2026-12-23). Verification: "Over consumption Compliance"; "Network Compliance"; "Disabled Management Expected Behavior".

[21] "Co-Term License Problem - Out of Compliance," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Co-Termination_Licensing/Co-Term_License_Problem_-_Out_of_Compliance (accessed 2026-12-23). Verification: "What Happens When an Organization Is Shut Down?".

[22] "Subscription - Licensing FAQs," Cisco Meraki Documentation, updated Jul. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_Licensing_FAQs (accessed 2026-12-23). Verification: "How do I switch from Co-Termination Licensing to Subscription Licensing?".

[23] "Campus Gateway Deployment Guide," Cisco Meraki Documentation, updated Nov. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Campus_Gateway_Deployment_Guide (accessed 2026-12-23). Verification: "Licensing requirements"; "Onboarding flow" (Per-Device Licensing).

[24] "Subscription - MR Licensing," Cisco Meraki Documentation, updated Nov. 24, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MR_Licensing (accessed 2026-12-23). Verification: "MR Product Class and Hardware"; "Features Highlights" and the note on configuration templates.

[25] "Device Backward Compatibility," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Device_Backward_Compatibility (accessed 2026-12-23). Verification: "Deployment and purchase guidance"; "How licenses are applied"; "Eligible Devices and Unified License Mappings".

[26] "Subscription - MS Licensing," Cisco Meraki Documentation, updated Sep. 11, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MS_Licensing (accessed 2026-12-23). Verification: "MS Product Class and Hardware"; "Features Highlights".

[27] "Subscription - Unified Licensing Cisco Smart Switching," Cisco Meraki Documentation, updated Oct. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_Unified_Licensing_Cisco_Smart_Switching (accessed 2026-12-23). Verification: "Cisco Smart Switches Product and Hardware".

[28] "Subscription - Licensing SKUs," Cisco Meraki Documentation, updated Nov. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_Licensing_SKUs (accessed 2026-12-23). Verification: the row "Cisco Smart Switching Series Unified Licensing" (the core order numbers exist only with -A).

[29] "Cloud Configuration: Release Versions and Highlights," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview/Cloud_Configuration%3A_Release_Versions_and_Highlights (accessed 2026-12-23). Verification: "Features in 17.18.1" and "Features in 26.1.1", column "Minimum Required License".

[30] "Subscription Feature Tier Update," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_Feature_Tier_Update (accessed 2026-12-23). Verification: "Key Concepts & Considerations".

[31] "Subscription - MX Licensing," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_MX_Licensing (accessed 2026-12-28). Verification: "Features Highlights" with the notes on templates, Meraki Insight on the 8000 and the vMX.

[32] "Subscription Advantage Feature Tier Trials," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_Advantage_Feature_Tier_Trials (accessed 2026-12-23). Verification: "Feature Tier Trial Details".

[33] "Cloud-Managed EVPN Fabric Installation // Lab Guide," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Design_and_Configure/Cloud-Managed_EVPN_Fabric_Installation_%2F%2F_Lab_Guide (accessed 2026-12-23). Verification: "Network Switch Settings in Dashboard" (RPVST+ and 300 VLANs); "Option 1: Automated SVI Underlay".

[34] "Cloud Fabric Cisco Validated Case Study," Cisco, updated Jul. 29, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cloud-fabric-cisco-validated-case-study.html (accessed 2026-12-23). Tested on IOS XE 17.18.2. Verification: "Underlay network IP and VLAN" (address ranges, Loopback 600, the note on changing the range); "Reference campus (MIA10) plan"; "Layer 3 underlay conversion".

[35] "Adaptive Policy Overview," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Overview (accessed 2026-12-23). Verification: "Policy Configuration"; "Policy Deployment and Enforcement"; "Adaptive Policy Requirements".

[36] "Adaptive Policy MS Configuration Guide," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_MS_Configuration_Guide (accessed 2026-12-23). Verification: "Adaptive Policy Classification Order of Operation"; "Adaptive Policy SGT Propagation Configuration"; "VLAN-Based SGT Assignment"; "RADIUS-Based Assignment"; the note on aggregates in the overview.

[37] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Segmentation," Cisco, updated Dec. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_segmentation.html (accessed 2026-12-23). Verification: "Connect Cisco Meraki Dashboards with Cisco ISE"; section read in the PDF of the guide, last modified Oct. 28, 2026.

[38] "Adaptive Policy and Cisco ISE," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_and_Cisco_ISE (accessed 2026-12-23). Verification: "ISE SGT Creation" (ISE 3.2 patch 1).

[39] J. Tiwari, "ISE and Meraki Integration for the SGT Policy," Cisco Community, Jan. 18, 2024. [Online]. Available: https://community.cisco.com/t5/security-knowledge-base/ise-and-meraki-integration-for-the-sgt-policy/ta-p/4994519 (accessed 2026-12-23). Written for ISE 3.2 patch 1 by a Cisco employee. Verification: "Limitation".

[40] "Adaptive Policy Configuration Guide," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Configuration_Guide (accessed 2026-12-23). Verification: "Hardware, licensing, and software requirements"; "Creating or editing user groups"; "Creating Custom ACLs"; "Scaling Considerations".

[41] "How to Configure Next-Gen Traffic Analytics With NBAR Integration," Cisco Meraki Documentation, updated Sep. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/How_to_Configure_Next-Gen_Traffic_Analytics_With_NBAR_Integration (accessed 2026-12-24). Verification: "Overview"; "Hardware and software requirements"; "How NBAR is enabled per platform"; "Template and group policy support"; "Disable NBAR validation logic to add Wi-Fi 5 or older APs".

[42] "Managing Multiple Networks with Configuration Templates," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Organizations_and_Networks/Managing_Multiple_Networks_with_Configuration_Templates (accessed 2026-12-24). Verification: "Overview"; the note on NBAR; "Local Overrides".

[43] "Traffic and Bandwidth Shaping," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Firewall_and_Traffic_Shaping/Traffic_and_Bandwidth_Shaping (accessed 2026-12-24). Verification: "Bandwidth Shaping"; "Traffic Shaping" (default rules, four rules of your own, order); "Splash Page Authentication with Traffic Shaping".

[44] "Wireless VoIP QoS Best Practices," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_VoIP_QoS_Best_Practices (accessed 2026-12-24). Verification: "Wireless Voice Best Practices"; "PCP, DSCP, and WMM mapping"; "Apple iPhones" (group policy with traffic shaping rules).

[45] "MS Switch Quality of Service Defined," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/MS_Switch_Quality_of_Service_Defined (accessed 2026-12-24). Verification: "How does QoS work?" (six weighted queues, all traffic in queue 0 without QoS); "How is DSCP tagging handled?" (rules, trust after the first rule, DSCP 46 in queue 3 by the default map).

[46] "Managing Dashboard Administrators and Permissions," Cisco Meraki Documentation, updated Sep. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Managing_Dashboard_Access/Managing_Dashboard_Administrators_and_Permissions (accessed 2026-12-24). Verification: "Summary"; "Organization Permission Types"; "Network Permission Types"; "Policy and Best Practices for Organization Management".

[47] "Configuring SAML Single Sign-on for Dashboard," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Managing_Dashboard_Access/Configuring_SAML_Single_Sign-on_for_Dashboard (accessed 2026-12-24). Verification: "Overview"; "SAML Login Types".

[48] "Organization Change Log," Cisco Meraki Documentation, updated Oct. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Organizations_and_Networks/Organization_Change_Log (accessed 2026-12-24). Verification: "Overview".

[49] "Meraki Switching Firmware Upgrades," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Firmware_Upgrades/Meraki_Switching_Firmware_Upgrades (accessed 2026-12-24). Verification: "Use Case" and its notes (templates, automatic upgrades); "Switch Stacks"; "Scheduling the Staged Upgrade".

[50] "Site-to-site VPN Firewall Rule Behavior," Cisco Meraki Documentation, updated Oct. 23, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/Site-to-site_VPN_Firewall_Rule_Behavior (accessed 2026-12-28). Verification: "Overview"; "Considerations for VPN Firewall Rules"; "Layer 7 Firewall Rules".

[51] "IPsec VPN Configuration Settings," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Site-to-site_VPN/IPsec_VPN_Configuration_Settings (accessed 2026-12-28). Verification: "Auto VPN vs IPsec VPN" (same organization); "Configuration steps" (1,500 peers; default route without failover).

[52] "VRF for WAN Appliances," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/VRF_for_WAN_Appliances (accessed 2026-12-28). Verification: "Requirements and Limitations"; "SD-WAN and Routing" with the notes on OSPF and eBGP; "FAQ" (security policies, Client VPN, passthrough mode).

[53] "Border Gateway Protocol (BGP)," Cisco Meraki Documentation, updated Nov. 1, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Networks_and_Routing/Border_Gateway_Protocol_(BGP) (accessed 2026-12-28). Verification: "Overview" (templates); "Platform Sizing Considerations"; "Default Update and Timeout Timers"; "iBGP" with its table; "Split horizon"; "Route Table Integrity"; scenarios 3 and 4.

[54] "MX Templates Best Practices," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/MX_Templates_Best_Practices (accessed 2026-12-28). Verification: "Local Overrides", the note on Auto VPN hubs.

[55] "Introduction to IOS XE Based Secure Routers Managed by Dashboard," Cisco Meraki Documentation, updated Oct. 12, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Introduction_to_IOS_XE_Based_Secure_Routers_Managed_by_Dashboard (accessed 2026-12-28). Verification: "Functionality Overview"; "Supported Features"; "Layer-3 Interface" (IPv6); "eBGP on LAN".

[56] "Overview" (Workflows), Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Workflows/Overview (accessed 2026-12-24). Verification: "Introduction to Workflows"; the note on cost.

[57] "Cisco Agentic Workflows Data Sheet," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/software/workflows/agentic-workflows-ds.html (accessed 2026-12-24). Verification: "Product overview"; Table 1 (Exchange, User tasks, AI-generated workflows, Automation rules).

[58] "Frequently Asked Questions" (Workflows), Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Workflows/Getting_Started/Frequently_Asked_Questions (accessed 2026-12-24). Verification: "What Cisco products are currently supported?"; "How long are workflow execution logs kept?".

[59] "Automation Remote," Cisco Meraki Documentation, updated Nov. 25, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Workflows/Targets/Automation_Remote (accessed 2026-12-24). Verification: "Requirements"; "Network requirements for Remote Appliance 3.0 and later"; "Setup" (certificate).

[60] "Managing Firmware Upgrades," Cisco Meraki Documentation, updated Nov. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Firmware_Upgrades/Managing_Firmware_Upgrades (accessed 2026-12-24). Verification: "Firmware Release Stages and Recommendations"; "Staggered Upgrades"; "Rescheduling a Firmware Upgrade"; "Rolling Back a Recent Firmware Upgrade"; "Managing Firmware as a Network Admin" (Ignore).

[61] "Cisco Meraki Large Scale Design Best Practice," Cisco Meraki Documentation, updated Oct. 9, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Cisco_Meraki_Large_Scale_Design_Best_Practice (accessed 2026-12-28). Verification: the table of upgrade behavior by product; the advice to upgrade the MX before the switches.

[62] "Cisco Live Protect Configuration Guide," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/How-Tos/Cisco_Live_Protect_Configuration_Guide (accessed 2026-12-24). Verification: "Overview and Purpose"; "Prerequisites and limitations".

[63] "Cisco C9000 Smart Switch Onboarding Guide," Cisco Meraki Documentation, updated Dec. 15, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Install_and_Get_Started/Installation_Guides/Cisco_C9000_Smart_Switch_Onboarding_Guide (accessed 2026-12-24). Verification: "Prerequisites to Onboard to Dashboard" (note on QoS for port channels); "Onboarding Flow".

[64] "AP Zero Touch Deployment," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/AP_Zero_Touch_Deployment (accessed 2026-12-24). Verification: the note on clusters; "Prerequisites"; "Deploy new APs"; "Replace existing APs"; "Provisioning via a CSV file".

[65] "Meraki SD-WAN," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Meraki_SD-WAN (accessed 2026-12-28). Verification: "High-Level Architecture"; "Performance Probes"; "Failover Times" with its notes; "Tunnel Recovery"; "WAN Interface Configuration"; "FAQ" (encryption); "Appendix 1" (path decision).

[66] "Onboarding IOS XE Based Secure Routers into Dashboard," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/How-Tos/Onboarding_IOS_XE_Based_Secure_Routers_into_Dashboard (accessed 2026-12-28). Verification: "Supported Models and Minimum Required Version"; "WAN Interface(s)"; "Configuration Source: Cloud".

[67] "Meraki Health Overview," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Meraki_Health_Overview (accessed 2026-12-24). Verification: "Wireless Overview"; "Health tab".

[68] "Wireless Roaming Health/Analytics," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/Client_Roaming_Analytics (accessed 2026-12-24). Verification: "Overview" (firmware 29.4); "Event Categories"; "Roaming Events Timeline".

[69] "Meraki Assurance Overview Page," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Meraki_Assurance_Overview_Page (accessed 2026-12-24). Verification: "Experience Metrics" (thresholds, contributors); "Network Services"; "Troubleshooting Network Issues with Experience Metrics and Network Services" (early access); "Network Health Score (Leaving soon)".

[70] "ThousandEyes Intelligence for Network Services," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/ThousandEyes_Intelligence_for_Network_Services (accessed 2026-12-24). Verification: "Overview"; "Requirements"; "Service Checks".

[71] "ThousandEyes Integration with Cloud Switching Configuration Guide," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/ThousandEyes_Integration_with_Cloud_Switching_Configuration_Guide (accessed 2026-12-24). Verification: "Overview" (Early Access); "Solution Requirements" (models, IOS XE 26.2.1, units, regions); "HA support & expected behavior".

[72] "SD-WAN Monitoring," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Operate_and_Maintain/Monitoring_and_Reporting/SD-WAN_Monitoring (accessed 2026-12-28). Verification: "Prerequisites"; "Set the scope with the navigation pane"; "Review the statistics".

[73] "Meraki Insight Introduction," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/Product_Information_and_Configuration/Meraki_Insight_Introduction (accessed 2026-12-28). Verification: "Overview"; "Insight Limitations" (C8000 series, hubs).

[74] "Network Topology," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/Network_Topology (accessed 2026-12-24). Verification: "Overview"; the note on 400 switches and 1,000 nodes.

[75] "MS Device Health," Cisco Meraki Documentation, updated Nov. 30, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/MS_Device_Health (accessed 2026-12-24). Verification: "Requirements and limitations".

[76] "Packet Capture Overview," Cisco Meraki Documentation, updated Oct. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Troubleshooting/Packet_Capture_Overview (accessed 2026-12-24). Verification: "Requirements and limitations"; "Licensing requirements"; "Creating a capture" (90 days); "Proactive PCAP enablement"; "Retention time for Proactive PCAP"; the notes on roles.

[77] "How to Use AI PCAP Analyzer," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Troubleshooting/AI_PCAP_Analyzer (accessed 2026-12-24). Verification: "AI Notice" (training in the US region, one year); "Prerequisites".

[78] "How to Configure Meraki Device Reporting via Syslog, SNMP, and API," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Meraki_Device_Reporting_-_Syslog%2C_SNMP%2C_and_API (accessed 2026-12-24). Verification: "Choosing a reporting method"; "Configure a Syslog server"; "Configure SNMP"; "Configure SNMP traps".

[79] "How to Configure Meraki Health Smart Threshold Alerts," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Meraki_Health_Alerts_-_Smart_Thresholds (accessed 2026-12-24). Verification: "Smart threshold alerts with auto baselining".

[80] "MS NetFlow and Encrypted Traffic Analytics," Cisco Meraki Documentation, updated Sep. 22, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/MS_NetFlow_and_Encrypted_Traffic_Analytics (accessed 2026-12-24). Verification: "Features" (one exporter per network); "Prerequisites" (traffic analytics set to "detailed").

[81] "How to Set Up Webhooks in the Meraki Dashboard," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/How-Tos/Webhooks (accessed 2026-12-24). Verification: "Overview"; "Prerequisites"; "Receiver health monitoring and auto-disable policy".

[82] "Security and SD-WAN (MX,Z) Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Security_and_SD-WAN_(MX%2CZ)_Features_Directory (accessed 2026-12-28). Verification: "Encrypted Syslog" in the table for MX 26.1.X; "Cloud Integrations (AWS)" in the table for 18.2.X.

[83] "How to Use the Meraki Event Log," Cisco Meraki Documentation, updated Oct. 15, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Meraki_Event_Log (accessed 2026-12-24). Verification: "Using the event log".

[84] "AI Assistant for Networking," Cisco Meraki Documentation, updated Nov. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Support/AI_Assistant_for_Networking (accessed 2026-12-24). Verification: "Primary use cases for the AI Assistant" (automated workflows, case submission); FAQs on training, licence, deactivation, workflow limit and conversation threads.

[85] "AI Assistant for Networking - Product Updates," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Troubleshooting_and_Support/Support/AI_Assistant_for_Networking_-_Product_Updates (accessed 2026-12-24). Verification: entries of Sept 2026 (workflow confirmations), June 2026 (Deep Reasoning in public beta), Dec 18, 2025 (India), Oct 22, 2025 (general availability).

[86] "Deep Reasoning Mode," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/AgenticOps_for_Networking/Deep_Reasoning_Mode (accessed 2026-12-24). Verification: "Capabilities and Limitations"; "Response Times and Usage Limits".

[87] "Actions (Organization Alerts and Alert Hub)," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Operate_and_Maintain/Monitoring_and_Reporting/Organization_Alerts_and_Alert_Hub (accessed 2026-12-24). Verification: "Overview"; "Signal Types"; "Risk Assessment Definitions"; "Autonomy" (use cases, Monitor as default, included usage); "Revert"; "AI Opt-Out".

[88] "Cisco Networking Platform AI Features," Cisco Meraki Documentation, updated Dec. 23, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/AgenticOps_for_Networking/Cisco_Networking_Platform_AI_Features (accessed 2026-12-24). Verification: "Meraki and Catalyst Center features" (Actions: Early Access opt-in); "Review AI outputs and authorize changes"; "Workflows, APIs, and connected services"; "Manage feature access and training".

[89] "AI Optimizations," Cisco Meraki Documentation, updated Oct. 1, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Monitoring_and_Reporting/AI_Recommendations (accessed 2026-12-24). Verification: "Overview"; "Requirements"; "Optimizations".

[90] "Cisco Meraki MCP Server," README, Cisco DevNet, GitHub. [Online]. Available: https://github.com/CiscoDevNet/cisco-meraki-mcp-official (accessed 2026-12-24). Verification: "Choose Your Meraki MCP Deployment"; the warning under "Prerequisites".

[91] "Cisco Cloud Control Getting Started," Cisco, updated Dec. 4, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/ai/cisco-cloud-control/articles/cisco-cloud-control-getting-started.html (accessed 2026-12-24). Verification: the note on general availability in the United States; "Prerequisites," "Meraki"; "Onboard to Cisco Cloud Control" (tenants, roles, data).

[92] "Cisco Cloud Control Canvas," Cisco, updated Dec. 11, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/ai/cisco-cloud-control/articles/cisco-cloud-control-canvas.html (accessed 2026-12-24). Verification: "What is AI Canvas?"; "AI Canvas use cases".

[93] "Subscription - Licensing Renewals," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Meraki_Licensing/Subscription_Licensing/Subscription_-_Licensing_Renewals (accessed 2026-12-23). Verification: the notes in "Overview", "Automatic Renewal Request" (30 days) and "Manual Renewal Request" (90 days).

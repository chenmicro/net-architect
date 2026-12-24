# Extreme Platform ONE

**Scope: Extreme Platform ONE Networking 25.14.0, the cloud management platform of the Extreme
Networks campus**, checked Dec. 24, 2026. It configures and monitors the switches and access points
and holds the subscriptions, the inventory and the assistant. The file follows the product file
layout in [campus-network.md](../../scenarios/campus-network.md#product-files).

The solution as a whole, and how to choose between its designs, is in
[extreme-campus-solution.md](extreme-campus-solution.md#business-model). The NAC, sold as Extreme
Platform ONE Security, is in [extreme-nac.md](extreme-nac.md), and on-premises management in
[site-engine.md](site-engine.md). The devices are in [campus-switch.md](campus-switch.md) and
[campus-wlan.md](campus-wlan.md); see the [Extreme Networks hub](extreme-networks.md) for other
product lines.

Left out: SD-WAN, managed service provider accounts, and the Third-Party Management Engine beyond
its subscription.

## Deployment models

| | Public cloud | ExtremeCloud Edge, managed orchestration |
|---|---|---|
| Runs on | AWS, Azure or Google Cloud, in the region the customer chooses [1] | A cluster of UCP appliances at the customer [2] |
| Run by | Extreme | Extreme's CloudOps team, over the internet; the customer provides the site, the network and the firewall [2] |
| Software | Platform ONE and ExtremeCloud IQ | ExtremeCloud IQ; Platform ONE see [Open items](#open-items) |
| Internet | Needed | Needed, with five public IP addresses [2] |
| Extra subscription | — | XIQ-EDGEOPS-S-EW [2] |

- **ExtremeCloud Edge keeps the data on the site. It is no air gap.** For a site without internet
  access use [Site Engine](site-engine.md#deployment-models) and the IQ Controller.
- **Extreme also offers a private cloud,** hosted by Extreme [3].
- **Devices of an on-premises manager are only shown.** Platform ONE can add an IQ Controller or a
  connected Site Engine, and then monitors their devices without configuring them [4].

## Platforms

**Data centers** [5]:

| Area | Locations |
|---|---|
| Americas | US: Virginia (three), Ohio, Iowa; Canada; Brazil |
| Europe | Ireland, Germany, Netherlands, Spain, Sweden, Switzerland, United Kingdom |
| Middle East | United Arab Emirates |
| Asia Pacific | Australia, India, Japan, Singapore |

- **No data center in mainland China is listed.**
- **Backups can leave the country.** Copies are kept in the United States for the US data centers
  and in Europe for all others [1]. Raise this with a customer in Asia, the Middle East or Brazil
  who has data residency rules.

**What the site's firewall must allow, outbound** [4]:

| Device | Ports | Note |
|---|---|---|
| Access point | UDP 12222, or TCP 80 as the fallback; TCP 443 | CAPWAP for management; TCP 443 for firmware, configuration and statistics. On TCP 80 connecting takes longer |
| Switch | TCP 443 [6] | HTTPS; switches do not use CAPWAP |

The addresses differ per region. The guide for an account is linked in the portal under *About
Extreme Platform ONE Networking > App Info* [4].

**Switch software for the topology views and new features** (25.14.0) [7]:

| Operating system | Minimum to appear in the topology views | For the features new in 25.14.0 |
|---|---|---|
| Switch Engine, ExtremeXOS | 33.3 | 33.6 |
| Fabric Engine, VOSS | 9.2.1 | 9.4.0 |
| IQ Engine | 10.8.2 | 10.9.2, per model |

- **Stacks must be of one model.** Site Engine takes mixed stacks and can report them to Platform
  ONE [7], [8].
- **The fabric is configured per switch;** see [Overlay](#overlay). This function appears only when
  every building with Fabric Engine switches is fully on Platform ONE subscriptions [4], [8].

**ExtremeCloud IQ and Platform ONE share one cloud.** The subscription decides which interface a
customer gets. Moving up needs no migration: network data and login stay [8].

| Interface | For | State |
|---|---|---|
| Platform ONE Networking | Platform ONE subscriptions, also mixed with Pilot | Current |
| ExtremeCloud IQ (New) | Pilot subscriptions only [4] | Current; the default since Nov. 2026 [9] |
| ExtremeCloud IQ (Classic) | Both | Retired in the second quarter of 2027; the exact date is not published [9] |

What goes with the classic interface [9]: ExtremeCloud A3, and the management of Aerohive SR
switches, Dell switches and XR routers. These devices keep forwarding. The ExtremeCloud IQ Connect
accounts end with 2026.

## Scale

Extreme states that the platform supports millions of network devices [1]. No limit per account was
found; see [Open items](#open-items). The minimum ExtremeCloud Edge cluster, three nodes, carries up
to 5,000 devices, and six nodes is the usual size [2].

## High availability

**The cloud.** Extreme backs up each data center daily and keeps the copies for 30 days. A backup
restores a whole data center, not one customer. The customer must back up its own configuration in
the portal (*VIQ Management*) [1], [4].

**ExtremeCloud Edge.** The cluster size is a multiple of three nodes, 3160C or 4120C-1 appliances.
Six or more can be split into two or three availability zones of at least three nodes. The number of
zones cannot be changed later [2].

**A site that loses the cloud:**

- **Traffic continues.** Platform ONE is not in the data path, and its state does not affect the
  access of users [1].
- **Premier features have a time limit.** A Switch Engine switch that gets them from its
  subscription loses them after 30 days offline [10]. If it restarts after that, it has 60 minutes
  to reach its manager; a Fabric Engine switch behaves the same after a restart with an expired
  licence [10], [11]. For a fabric this can mean its routed virtual networks. A perpetual Premier
  licence avoids it.
- **The cloud NAC is a separate question:** see [extreme-nac.md](extreme-nac.md).

## Licensing

**What each subscription counts** [8]:

| Subscription | Order number | Counted by |
|---|---|---|
| Platform ONE Standard Networking | EP1-STD-TA, -TB, -TC or -TD | Devices, by tier; every member of a stack |
| The same, for other vendors' devices | EP1-STD-T3RD | Devices behind the Third-Party Management Engine |
| ExtremeCloud IQ Pilot | XIQ-PIL | Devices, one class |
| ExtremeCloud IQ Navigator | XIQ-NAV | Third-party and non-cloud devices under Site Engine or a controller |
| ExtremeCloud IQ CoPilot | XIQ-COPILOT | Existing CoPilot customers only |

**ExtremeCloud IQ CoPilot is not an assistant to chat with.** It is an extra subscription on top of
Pilot or Platform ONE Standard that finds unusual behaviour: Wi-Fi capacity and efficiency, repeated
radar events, PoE stability, port efficiency, adverse traffic, connection quality, missing VLANs
[8], [5]. New customers cannot buy it. The current assistant is Agent ONE Coworker; see [AI
assistant](#ai-assistant).

**Tiers** [8], [12]:

| Tier | Switches | Also |
|---|---|---|
| A | 4000 series, 5100, 5300, X435, X440-G2 | All access points; each Site Engine, ExtremeControl engine, ExtremeAnalytics engine and Tunnel Concentrator |
| B | 5400 | — |
| C | 5500, X465, VSP 4900 | — |
| D | 5700, 7000 series | — |

**What a Standard Networking subscription includes** [8], [12]: management of the device, the
assistant, support for the device's operating system, and Premier features on eligible switches.

- **Hardware replacement is not included** beyond the warranty [13]. Quote a hardware service where
  the customer expects next-day parts.
- **Terms** are 1, 3 and 5 years [13].
- **Support comes in three forms,** the ending of the order number: EW from Extreme, EWP from
  Extreme with premier service, and PSS through a certified partner. PSS replaced PWP on Jan. 1,
  2026 [14].
- **A subscription is not tied to a serial number.** It sits in a pool and is assigned when a device
  is added. If the right tier has run out, a higher one is used [8].
- **Do not mix with Pilot inside a building.** One Pilot device keeps its building on limited
  features: less in the topology views, and no fabric configuration if Fabric Engine switches are
  affected. The change to Platform ONE subscriptions cannot be undone [8].
- **Older on-premises software can use the subscription too.** Each one contains a *Pilot Twin*,
  which the IQ Controller and Site Engine up to 25.2 consume instead [8].
- **On-premises:** the IQ Controller needs a one-time activation key for each appliance, and a
  Pilot, Pilot Twin or Navigator subscription for each device [8]. Wi-Fi 7 access points need Pilot
  level [15], which the Pilot Twin gives. 30 days after the subscriptions end, the controller goes
  on working but accepts no changes [15].
- **A trial** lasts 90 days, once per application [8].

**Premier on switches:**

| | Fabric Engine [11] | Switch Engine [10] |
|---|---|---|
| Premier adds | Layer 3 VSN, DvR controller, more than four OSPF interfaces, more BGP peers | Full OSPF, BGP, EVPN, full PIM |
| Through the subscription | 4220, 5320, 5420, 5520, 5720, 7520, 7720 from 9.2; 7830 from 9.3. Not on the VSP 4900 | 5420, 5520, 5720, 7520-48YE-8CE, 7720; see [Open items](#open-items) |
| Perpetual | All of these except the 4220; also the VSP 4900 | 5000 and 7000 series |
| Trial | 30 days from the factory, can be extended; not on the 4220 | 30 days, can be extended to 120 |

- **MACsec is never in a subscription.** It is a perpetual licence per switch [10], [11].
- **More features per licence** are in [campus-switch.md](campus-switch.md#access).

**Expiry and shortage** [8]:

- When a subscription ends, the system takes a free one of the same type, then a higher tier.
- If none is left, it stops managing devices, the most recently added first. Such a device shows no
  statistics and gets no configuration or upgrades.
- A stack with one member short is unmanaged as a whole.

## Overlay

How Platform ONE configures Extreme Fabric (25.14.0). The fabric itself, its roles and its size are
in [extreme-campus-solution.md](extreme-campus-solution.md#overlay).

| Where | What can be set [4] |
|---|---|
| Switch, *Configure > Fabric*, global settings | Host name, system ID, nickname, IS-IS area, both backbone VLANs, IP Shortcuts, multicast, automatic I-SIDs, nickname server |
| The same, Auto-sense | I-SIDs for onboarding, data, voice, cameras, access points and Fabric Attach switches; keys for IS-IS and Fabric Attach |
| VLAN attributes in the network policy | The I-SID of a VLAN, made up automatically if left empty |
| Switch, interface configuration | IP address, DHCP relay, static routes |

- **Settings are per switch, not per fabric.** Area and backbone VLANs must be the same everywhere,
  so let Zero Touch Fabric pass them on, and set only the first switches by hand.
- **Not among the fabric settings (25.14.0):** Layer 3 VSNs, DvR, vIST, Segmented VRFs, areas and
  Fabric Extend [4]. Use *Supplemental CLI*, commands that Platform ONE appends to the
  configuration. It must be turned on first, and must not repeat a setting that the portal owns [4].
- **The topology views do show** VRFs, Layer 2 and Layer 3 services and vIST pairs [4].
- **Instant Port Profiles do not work on Fabric Engine** [4]; Auto-sense takes their place.

The access policy of users comes from Platform ONE Security: see
[extreme-campus-solution.md](extreme-campus-solution.md#wired-policy-enforcement).

**On-premises:** Site Engine has definitions for a whole fabric; see
[site-engine.md](site-engine.md#overlay).

## Application experience

What the cloud adds. The devices' own part is in
[campus-switch.md](campus-switch.md#application-experience) and
[campus-wlan.md](campus-wlan.md#application-experience).

### Application recognition

- **Which applications run:** *Application Visibility and Control* (AVC), a switch in the network
  policy, lets the access points name applications from the content of the traffic [4]. The portal
  lists them with their traffic, clients and users [4].
- **Wireless only.** The report on application traffic covers the wireless network [4]. None of the
  guides read describes application names for wired clients in the cloud (25.14.0).
- **Voice calls.** The page of a wireless client shows calls and their quality [4]. No scoring of
  Teams or Zoom calls is described.

### Application policy

**No policy covers the whole path.** Two places stand side by side:

| Where | Setting | Reaches |
|---|---|---|
| Network policy, *Classifier Maps*, *Marker Maps*, and QoS in the user profile | Class by application, address maker, SSID or incoming mark; mark on the way out; rate limits and weights [4] | Access points only [4] |
| *Supplemental CLI* | The QoS commands of the switch | Switches. The guide shows no QoS setting for them beyond the DSCP announced to phones [4] |

- **Keep the QoS commands in one Supplemental CLI object per operating system,** so that all
  switches get the same. On Fabric Engine the object must be selected on every switch, since it
  cannot come from the [network policy](#network-policy) [4].
- **Application sets** belong to SD-WAN routing, not to the campus [4].

## Zero-touch onboarding

| Device | Finds the cloud by | What it needs |
|---|---|---|
| Access point | In this order: DHCP option 43, DNS, its own subnet, Extreme's redirect server [4] | DHCP on the untagged VLAN, DNS, NTP; outbound UDP 12222 or TCP 80, and TCP 443 [4] |
| Fabric Engine switch | DHCP, then DNS; its *IQ Agent* connects by itself [11] | No saved configuration on the switch [11] |
| Switch Engine switch | DHCP on untagged and on any tagged VLAN, then the name `hac.extremecloudiq.com` [6] | No saved configuration; outbound TCP 443 [6] |

**Every device must be entered in the portal first,** by serial number: ten at a time by hand, or
any number from a spreadsheet, each with its site and network policy [4].

**What happens to an access point** [4]:
1. It reports its public IP address, and Extreme derives the country from it. Behind a proxy or a
   central internet exit abroad, check the country before the radios are used.
2. A new access point is upgraded to the version in the template of its model, or to the latest if
   there is no template. **Set the version in the template,** or models come up with different ones.
   A used access point is upgraded only if a template exists.
3. It gets its configuration and restarts. If it cannot reach the cloud within 15 minutes, it goes
   back to the earlier configuration.

- **Templates rather than rules.** Extreme recommends templates per model over auto-provisioning
  rules. If both exist, the rules win [4].
- **Choose the operating system before delivery.** A Universal switch loads the one chosen with the
  order when it is onboarded [6]. A later change deletes its configuration [6].
- **Fabric switches also need a neighbour that is part of the fabric.** Set the first two by hand;
  see [Overlay](extreme-campus-solution.md#overlay). The onboarding service (I-SID 15999999) must
  lead to DHCP, DNS and the internet.
- **A used Fabric Engine switch** must start without its old configuration file [11].
- **Only one manager.** A new switch looks for the cloud and for Site Engine [6], [11]. Leave the
  name `extremecontrol` out of the DNS of a cloud-managed site.
- **Hardened switches.** The IQ Agent needs SSH and SNMP on the switch, does not work in the
  *Enhanced Secure* mode of Fabric Engine, and has to be turned on by hand in the *High Secure* mode
  [11].

### Network policy

**A network policy is the shared configuration of a group of devices**, for example all devices of a
site or of one kind of site. One policy can hold access points and switches together [4]. It is not
the *network policy* of Platform ONE Security, which is an access rule for users; see
[extreme-nac.md](extreme-nac.md#policy-model).

| Part of the policy | Access point | Switch Engine | Fabric Engine |
|---|---|---|---|
| SSIDs, their security and user profiles | Yes | — | — |
| Device template: ports, radios, software version | Yes | Yes | **No** [4] |
| Port types | — | Yes | **No** [4] |
| *Supplemental CLI* from the policy | — | Yes | **No,** only per switch [4] |

DNS, NTP, SNMP, syslog, device login and time zone are also set in the policy [4].

- **On a fabric campus the policy does little for the switches.** Auto-sense and the NAC set the
  ports, and the rest is set per switch.
- **Differences between sites** go into classification rules, by location, address or a named group
  of devices. They select another DNS or RADIUS server, VLAN or template within one policy [4]. Use
  one policy per kind of site, not one per site.
- **A setting on the device wins over the policy.** The page must be unlocked first; *Revert*
  returns to the policy [4]. Keep such exceptions few, since later changes of the policy do not
  reach those settings.
- **Saving changes nothing on the devices.** The policy must be uploaded to the devices selected.
  *Delta* sends only the changes; *Complete* sends everything and restarts an access point [4]. The
  guide also says that every upload of a policy is complete and needs a restart [4], so upload in a
  maintenance window until a test shows otherwise.
- **Turn on the return to the earlier configuration** for switches, in case an upload cuts them off
  from the cloud [4].

## Monitoring and troubleshooting

### Features

| Function | What it gives | Limits |
|---|---|---|
| Topology (*Visualize*) | Map, physical links, fabric and services; the path of a service between two devices [4] | From the releases in [Platforms](#platforms) |
| Alerts | Up to 30 days back; e-mail, webhook, ServiceNow. Rules for all sites, or stricter ones per site [4] | Per site, not per person |
| Device 360 | Health, ports with errors and queue congestion, power, events [4] | — |
| Client 360 | Wireless: signal, roaming, calls, and each step of a login from association to the gateway, with a suggested remedy [4] | Wired: port, VLAN, I-SID, errors |
| Wired clients | Address problems, congestion, unusual traffic, port errors [4] | — |
| Client tests | VLAN probe, ping, speed test; web response and voice tests that can repeat [4] | The voice test is made for Zebra devices |
| Switch tests | Cable test, restart of a port or its PoE [4] | — |
| RADIUS check | On demand; or repeated by the access points, if the server answers *Status-Server* [4] | — |
| Packet capture | Per access point, wireless and wired side, 5 seconds to 7 days [4] | Access points only |
| Location | Client on the floor plan, path for 90 days [4] | Needs Presence Analytics |
| Reports | On demand up to 90 days back; scheduled ones by e-mail. Monthly reports are kept 13 months, the network summary 12 [4] | — |

**The NAC has its own tools,** in Platform ONE Security [16]:

| Function | What it gives | Limits |
|---|---|---|
| Client page | State, matched rule, returned attributes, VLAN and I-SID | Clients of ExtremeControl are up to 15 minutes old |
| Policy evaluation | A login tried on paper: which rule would match | Shows the rule, not the network |
| Packet capture | The login traffic, 5 to 30 minutes | No result if stopped before 5 minutes |
| Agent logs | Fetched from the PC without the user | Kept 7 days, 100 bundles per customer |

- **No permanent test from a user's seat.** The tests start for chosen clients; no access point that
  logs in as a client is described.
- **No data on a switch capture.** Mirror the port to an analyzer: also across the fabric, by
  *Fabric RSPAN* into an I-SID of its own, on all Fabric Engine series except the 7830 [11].
- **Priority users.** No function watches or alarms for a named person. Look the user up under
  *Users*, which lists their devices and applications [4].

### Data collection

| Method | Carries |
|---|---|
| Access point: CAPWAP, and HTTPS on TCP 443 | Management; statistics, firmware, configuration [4] |
| Switch Engine: *IQ Agent*, HTTPS on TCP 443, every 30 seconds | Processor, memory, MAC table, port counters, syslog [6] |
| Fabric Engine: *IQ Agent* | The same connection [11] |
| Site Engine or IQ Controller | Reports for the devices it manages [4] |
| SNMP and syslog to your own servers | Set in the network policy [4] |

- **Devices connect outward.** The site needs no inbound rule and no collector.
- **User traffic does not pass through the cloud** [1]. **Packet captures do leave the site:** the
  guide saves them in Platform ONE, or with the service CloudShark if chosen [4]. Extreme's security
  paper of Oct. 2025 still says that no capture is stored there [1]. Where that matters, forbid
  captures in the operating rules.

### Device support

- **Full:** Universal switches and access points; see [Platforms](#platforms) for the releases.
- **Shown only:** devices behind Site Engine or an IQ Controller.
- **Other vendors:** over SNMP by the Third-Party Management Engine, outside this file.

## AI assistant

**Agent ONE Coworker 10.2.0** answers questions in Platform ONE and points to faults. Older texts
call it *AI Expert*.

### Functions

| Skill | What it does | Starts |
|---|---|---|
| Nudge | Points to critical alerts, with a first analysis of the cause; also gives tips on the portal [17] | By itself |
| Talk to Data | Answers from the network's own data, wired and wireless; reads only [17] | When asked |
| Talk to Knowledge | Answers from Extreme's manuals, support articles and security notices, with sources [17] | When asked |
| Talk to Support | Finds causes, collects evidence, opens and follows support cases [17] | When asked |

- **Does it change the network? Only after approval, and only wireless.** It proposes a fix and
  applies it when the administrator agrees. On the wired network it diagnoses and changes nothing
  [17].
- **Record of changes:** in *Extreme Exchange*, without the name of the skill that made them [18].
- **The NAC's data is outside its reach,** and Nudge does not run in Platform ONE Security [17],
  [16].
- **Check numbers in the portal.** Extreme lists as known errors that figures for wired clients,
  active alerts and rates differ from the portal, and that unhealthy clients are not found [18].
- **New dashboards** (*canvas*) cannot be made at present; old ones can be read [17].

### Data

- **Where it runs:** in Extreme's cloud, on data that is made anonymous when it is taken in. It
  stays in the region where the law forbids moving it [1].
- **Training:** Extreme states that customer data only trains models for that customer's solution
  [1].
- **Who sees the questions:** only the person who asked [1].
- **Not stated:** the language models used, their provider, and how long chats are kept; see [Open
  items](#open-items).

### Conditions

- **Subscription:** the basic one of Platform ONE; Extreme announced it as part of the subscription
  [17], [19]. Heavy use can meet a token limit [18].
- **Roles:** *Administrator* or *NetSecOps* [17]. It shows only what the role may see [17].
- **Support cases** need a portal account and support from Extreme itself. With support by a
  partner, it refers to the partner [17].
- **On-premises:** none. No assistant is described for Site Engine or the IQ Controller.
- **The customer's own assistant:** no interface for it is described in the guides read.

## Open items

- **Platform ONE on ExtremeCloud Edge.** See
  [extreme-campus-solution.md](extreme-campus-solution.md#open-items).
- **Limits per account.** No maximum of devices, sites or administrators was found in the user guide
  (25.14.0).
- **Subscription Premier on Switch Engine 5320, 5120 and the other 7520 models.** The Switch Engine
  guide leaves them out of its list [10], while the subscription guide names all 5000 and 7000
  switches [8]. Ask Extreme before relying on it.
- **Levels above Standard.** The Switch Engine guide mentions Advanced and Premium levels of
  Platform ONE [10]; the subscription guide (25.14.0) sells only Standard [8].
- **Devices without operating system support in the subscription.** Extreme publishes the list on
  its policies page [8]; it was not found there.
- **Assistant: models and chat storage.** The guide (10.2.0) and the security paper (Oct. 2025) name
  neither the language models nor how long chats are kept [17], [1]. Ask Extreme before a customer
  with strict data rules uses it.
- **Assistant: skill for radio settings.** Extreme announced a skill *Talk to RRM* in Sep. 2026
  [19]. The guide (10.2.0) lists four skills without it [17].
- **Assistant: who may use it.** Its own guide (10.2.0) asks for *Administrator* or *NetSecOps*
  [17]; the Platform ONE guide (25.14.0) also gives *Observer* and *BizOps* read access [4].

## References

[1] "Extreme Platform ONE Cloud Architecture & Security," Extreme Networks, PDF dated Oct. 3, 2025.
    [Online]. Available:
    https://www.content.shi.com/cms-content/accelerator/media/pdfs/extreme-networks/extreme-networks-121025-extreme-platform-one-cloud-security-and-architecture.pdf
    (accessed 2026-12-24). Verification: "Data Centers"; "Data Protection Overview"; "Data Flow in
    the AI Core"; "Disaster Recovery (DR)"; "Availability and System Monitoring"; "Backup and
    Storage Strategy"; read as the copy of the reseller SHI; "Data Protection Overview"; "AI
    Architecture, Data, and AI Security"; "Data Protection and Security".

[2] "ExtremeCloud Edge v5.12.01 Managed Orchestration Deployment Guide," Rev AC, Extreme Networks,
    Oct. 31, 2025. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20Edge%20v5.12.01%20Managed%20Orchestration%20Deployment%20Guide/downloads/ExtremeCloud_Edge_5_12_01_Managed_Orchestration_Deployment_Guide.pdf
    (accessed 2026-12-24). Verification: "Introduction"; "Deployment Responsibilities";
    "ExtremeCloud Edge Planning"; "Service Set 5: Login Redirection"; "Firewall Access for Critical
    Settings"; "Availability Zones"; "Supported Hardware for Managed Orchestration"; Appendix A.

[3] "ExtremeControl for ExtremeCloud IQ Site Engine," product page, Extreme Networks, undated.
    [Online]. Available:
    https://www.extremenetworks.com/product/extremecontrol-for-extremecloud-iq-site-engine/
    (accessed 2026-12-24). Verification: "Transition to Cloud-Based Management" (Extreme-hosted
    public or private clouds, or ExtremeCloud Edge); "Detailed Analytics".

[4] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Unified Login Page"; "Extreme Agent ONE Coworker"; "CAPWAP
    Connection"; "Onboarding to Extreme Platform ONE Networking"; "Adding Controllers and Appliances
    for Locally Managed Devices"; "Universal Compute Platform Support"; "Extreme Tunnel Concentrator
    Support"; "Configure Fabric Settings"; "Configuration | Third-Party Management"; "VIQ
    Management"; "Integrations"; Tables 67 and 68 (SPBM and Auto-sense settings); Table 64 (VLAN
    attributes); Table 50 (Instant Profile note); "Interface Configuration"; "Add a Supplemental CLI
    Object"; "Universal AP Boot and Onboarding Process"; "Add Devices Manually"; "Configure
    Auto-Provisioning"; "Monitoring | Alerts"; "Device 360 View"; "Client 360 View"; "Packet
    Capture"; "Configure Device Data Collection and Monitoring Options"; "Monitor Applications";
    "Configure Classifier Maps"; "Reports"; "Role-Based Feature Access"; "Configuration | Network
    Policies"; "Deploy a Network Policy"; "Configure Classification Rules"; "Configure Wired
    Devices"; "Device Management Servers"; Tables 45 and 46 (update settings).

[5] "ExtremeCloud IQ (Classic) v25.16.0-97 Component Updates Release Notes," 9041326-01 Rev AA,
    Extreme Networks, Dec. 14, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/XIQ/Release%20Notes/downloads/ExtremeCloud_IQ_Classic_25_16_0_97_P2_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "ExtremeCloud IQ Public IP Address Blocks" (data centers);
    "Device Support Information": ExtremeCloud IQ CoPilot features and minimum firmware.

[6] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB,
    Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf
    (accessed 2026-12-24). Verification: "BGP Auto-peering Feature Limitations"; "EVPN Limitations";
    "Policy and VXLAN"; "Fabric Attach Overview" and its limitations; chapter "ONEPolicy"; "IQ Agent
    and ExtremeCloud IQ Communication"; "DHCP Discovery Over Tagged VLANs"; "Changing the Network
    Operating System".

[7] "Extreme Platform ONE Networking v25.14.0-331 Release Notes," Extreme Networks, Sep. 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_331_Release_Notes.pdf
    (accessed 2026-12-24). Verification: supported images per operating system; feature XCP-27334
    (Fabric Engine 9.3.4 on the 7830 and others); "Device Support Information" (minimum versions,
    homogeneous stacks, Tables 4 to 6, Site Engine features).

[8] "Extreme Platform ONE Networking and ExtremeCloud IQ v25.14.0 Licensing Guide: Subscription and
    License Types, Management, and Troubleshooting," Extreme Networks, PDF modified Sep. 25, 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_and_ExtremeCloud_IQ_25_14_0_Subscription_Licensing_Guide.pdf
    (accessed 2026-12-24). Verification: Table 5 (features per subscription); "Unlocking Full
    Features"; "Premier Switch Features"; "MACsec Switch Features"; Table 6 (tiers); "ExtremeCloud
    IQ Pilot Twin Subscription"; Table 7; "Additional Requirements"; "ExtremeCloud IQ Controller";
    "ExtremeCloud IQ Site Engine"; "Subscription Expiration"; "Subscription Part Numbers"; "Trial
    Subscriptions"; "Entitlement Violations".

[9] "ExtremeCloud IQ UI Transition: What You Need to Know," The Hub (community announcement by an
    Extreme employee), Extreme Networks, updated July 2026. [Online]. Available:
    https://community.extremenetworks.com/t5/extremecloud-iq-xiq/extremecloud-iq-ui-transition-what-you-need-to-know/ba-p/121452
    (accessed 2026-12-24). Verification: the retirement quarter; the list of retired features;
    attached "CustomerFAQ_July Update.pdf" (End of Service Life access points, SR and Dell switches,
    Essentials products, ExtremeCloud IQ Connect).

[10] "Switch Engine v34.1.1 Licensing Guide: Comprehensive Licensing Features and Installation,"
    9041282-00 Rev AA, Extreme Networks, PDF modified Oct. 29, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20Licensing%20Guide/downloads/Switch_Engine_34_1_1_Licensing_Guide.pdf
    (accessed 2026-12-24). Verification: "Extreme Platform ONE Licensing"; "Choosing the Right
    License"; Table 5; Tables 9 and 10; "License Validation and Grace Period"; "When Switch Reboots
    After Expiry (Grace Period)"; "Recommended Monitoring Actions"; "License Feature Reference".

[11] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00
    Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf
    (accessed 2026-12-24). Verification: chapter "Licensing": Tables 178 to 181 (perpetual, Premier
    features, MACsec, subscription support); "Pilot or Extreme Platform ONE License"; "Factory
    Default Premier Trial License"; "Zero Touch Deployment"; "ExtremeCloud IQ Agent Configuration
    Considerations"; "Fabric RSPAN (Mirror to I-SID)".

[12] "Extreme Platform ONE Service Description," Extreme Networks, July 3, 2025. [Online].
    Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/PlatformOneServiceDescription
    (accessed 2026-12-24). Verification: the feature set of every subscription; "Appendix: Device to
    Tier Mapping".

[13] "Extreme Platform ONE," data sheet 65031-0825-05, Extreme Networks, PDF modified Nov. 12, 2025.
    [Online]. Available:
    https://www.content.shi.com/cms-content/accelerator/media/pdfs/extreme-networks/extreme-networks-111225-extreme-platform-one-datasheet.pdf
    (accessed 2026-12-24). Verification: "A Simple, Inclusive Subscription Program" (contents, terms
    of 1, 3 and 5 years); read as the copy of the reseller SHI.

[14] "End-of-Sale Notification for Extreme Platform ONE Partner Works Plus (PWP) subscriptions –
    replaced with Extreme Platform ONE Partner Support Services (PSS) subscriptions," Extreme
    Networks, Nov. 15, 2025. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/92f3313720664a219bce70435547be43?v=8788f804
    (accessed 2026-12-24). Verification: "Affected Products and Key Milestones".

[15] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Product Subscription License"; "Air Gap Licensing File";
    "Pilot-only Licensing"; "Grace Periods"; "Availability"; "Session Availability"; "Cloud
    Visibility".

[16] "Extreme Platform ONE Security v26.11.10 User Guide: Identity-Based Secure Access Configuration
    and Integration," 9041338-00 Rev AD, Extreme Networks, PDF modified Dec. 15, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme%20Platform%20ONE%20Security%20v26.11.10%20User%20Guide/downloads/Extreme_Platform_ONE_Security_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Subscription Tiers"; "License Consumption and Access
    Counting"; "License Overage and Enforcement"; "ExtremeControl" (tab); "Extreme Agent ONE
    Coworker"; "Deploy RadSec Proxies"; "Monitoring | Clients"; "Monitoring | Troubleshooting".

[17] "Extreme Agent ONE Coworker v10.2.0 User Guide: AI Agent Usage Instructions," Extreme Networks,
    PDF modified Dec. 9, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Agent_ONE_Coworker_10_2_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Extreme Agent ONE Coworker Skills"; "Troubleshooting";
    "Archived Canvas"; "Restrictions and Controls"; "Requirements".

[18] "Extreme Agent ONE Coworker v10.2.0-381 Release Notes: New Features, Limitations, and Known
    Issues," Rev. AB, Extreme Networks, Dec. 16, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Agent_ONE_Coworker_10_2_0_Release_Notes.pdf
    (accessed 2026-12-24). Verification: Table 3 (known issues); "Limitations".

[19] "Extreme Delivers Industry's First Proactive, Context-Aware AI Agent for Networking," press
    release, Extreme Networks, Sep. 9, 2026. [Online]. Available:
    https://investor.extremenetworks.com/news/news-details/2026/Extreme-Delivers-Industrys-First-Proactive-Context-Aware-AI-Agent-for-Networking/default.aspx
    (accessed 2026-12-24). Verification: first paragraph (part of the subscription); "Talk to RRM".

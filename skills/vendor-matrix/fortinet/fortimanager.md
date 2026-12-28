# FortiManager and FortiAnalyzer

**Scope: FortiManager 8.0.3, the central management of FortiGates with their switches and access
points, and FortiAnalyzer 8.0.3, the log and report server beside it**, checked Dec. 24, 2026. The
file covers them as part of the campus and of the SD-WAN, and follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

The solutions are in [fortinet-campus-solution.md](fortinet-campus-solution.md) and
[fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md), the simpler cloud platform in
[fortimanagement-cloud.md](fortimanagement-cloud.md). See the [Fortinet hub](fortinet.md) for other
product lines.

Left out: security operations functions of FortiAnalyzer (SIEM, SOAR), other Fortinet products under
FortiManager, and FortiAnalyzer-BigData.

## Deployment models

| | FortiManager | FortiAnalyzer |
|---|---|---|
| Task | Configuration, policy, firmware, licences | Logs, reports, alerts |
| Needed for operation of the network | No. The FortiGate manages the switches and access points; FortiManager pushes settings to the FortiGate [1] | No |
| Several units | HA cluster; *Fabric of FortiManager* with up to 32 units [2] | HA cluster; *Analyzer* and *Collector* roles; *FortiAnalyzer Fabric* [3] |

**Keep the two apart.** FortiManager can turn on FortiAnalyzer functions of its own. Do not use them:

- In 8.0.3, Log View and FortiView show no analytics logs (known issue 1346518) [1].
- The capacity is 2 to 25 GB of logs a day, and it cannot be extended [4], [5].
- Once they are on, a FortiAnalyzer can no longer be added to that FortiManager [6].

Add the FortiAnalyzer to FortiManager instead. The logs then stay on FortiAnalyzer and can be read
from both [6].

**Administrative domains (ADOMs)** divide a system by customer, region or team.

- **One ADOM for a campus.** Templates and objects are shared inside an ADOM only. Above 1,000
  switches a second one is needed ([Scale](#scale)).
- **An ADOM has a FortiOS version.** The 8.0 ADOM of FortiManager 8.0.3 also manages FortiGates on 7.0
  to 7.6 [6].
- **Normal or backup mode.** Use normal mode. In backup mode FortiManager only stores configurations
  and runs scripts [6]; it has no pages for switches and access points.

**Switches and access points: central or per device.** An ADOM setting, one for FortiSwitch and one
for FortiAP [6]:

| | Central management | Per-device management |
|---|---|---|
| Settings live in | Templates and profiles for many devices | The database of each FortiGate |
| Use for | Several FortiGates with the same port layout and SSIDs | One large site, or switches shared between VDOMs |

- **Decide before the rollout.** A FortiSwitch template fits one switch model [6], so few models
  mean few templates.
- **Sharing ports between VDOMs** needs per-device management [6].

## Platforms

**FortiManager** [4], [7]:

| Model | Devices, default | Maximum with licence | Form |
|---|---|---|---|
| FMG-410G | 150 | — | 2 RU |
| FMG-1000G | 1,000 | — | 2 RU |
| FMG-3100G | 4,000 | 8,000 | 3 RU |
| FMG-3750G | 10,000 | 100,000 | 4 RU |
| Virtual machine | By licence | 100,000 | — |
| FortiManager Cloud | By subscription | 10,000 | Hosted by Fortinet |

**FortiAnalyzer** [8]:

| Model | Logs a day | Sustained rate, analytics | Devices | Usable storage |
|---|---|---|---|---|
| FAZ-300G | 100 GB | 2,000 logs/s | 180 | 4 TB |
| FAZ-810G | 200 GB | 4,000 logs/s | 800 | 8 TB |
| FAZ-1000G | 660 GB | 20,000 logs/s | 2,000 | 24 TB |
| FAZ-3100G | 3,000 GB | 42,000 logs/s | 4,000 | 56 TB |
| FAZ-3750G | 8,300 GB | 100,000 logs/s | 10,000 | 305 TB |
| Virtual machine | By licence, stackable | By CPU and disk | 10,000 | — |

- **The two smallest G models are being replaced.** The FMG-200G (30 devices) and the FAZ-300G have an
  end of order of Nov. 1, 2026, with an FMG-200H and an FAZ-300H as successors [9], [10]. The
  FMG-200G is gone from the data sheet of Oct. 27, 2026 [4], but still in the ordering guide
  [7]. The FAZ-300G is in a data sheet older than that date [8].
- **Virtual platforms**, FortiManager 8.0.3: VMware ESXi 6.5 and later, Hyper-V 2016 to 2025, KVM,
  Nutanix AHV, Proxmox VE 8.4 and later, Citrix and open source Xen, Red Hat OpenShift; AWS, Azure,
  Google Cloud, Oracle, IBM and Alibaba [1]. Containers are not supported [1].
- **On Azure, never stop (deallocate) the machine from the portal**: some installations lose all data
  [1]. Shut it down from FortiManager.

**FortiManager Cloud** 8.0.3 is the same software, hosted, in regions in Japan, Australia, Canada,
Germany, Spain, the United Kingdom, France and the United States [11]. The differences:

- **Upgrades are not optional.** After a notice there are 14 days; then the instance is locked until
  it is upgraded [12].
- **FortiOS 8.0 is not in its list of supported versions** (8.0.3) [12]; see [Open
  items](#open-items).
- **No customer HA and no Fabric of FortiManager** [7].

## Scale

**What counts as a device:** a FortiGate, or each virtual domain if they are used. An HA cluster
counts once. FortiSwitch, FortiAP and FortiExtender do not count [7]. A campus with three FortiGate
clusters therefore takes three licences.

**FortiManager virtual machine** [13]:

| Devices or VDOMs | Memory | CPU cores |
|---|---|---|
| 100 | 16 GB | 4 |
| 300 | 16 GB | 6 |
| 1,200 | 32 GB | 6 |
| 4,000 | 64 GB | 16 |
| 10,000 | 128 GB | 24 |

- **Disk:** 500 GB at least [13].
- **As an update server for a closed network**, memory grows with the databases: Fortinet's example
  for 100 devices with all rating services in memory needs 90 GB [5].
- **Switches and access points in one ADOM:** at most 1,000 managed switches and 81,920 access points
  (8.0) [14]. Only the first matters in a campus: it is reached by four FortiGate clusters with
  250 switches each.

**FortiAnalyzer virtual machine** [15]:

| Sustained rate, analytics | Memory | CPU cores | Disk operations a second |
|---|---|---|---|
| 3,000 logs/s | 16 GB | 4 | 300 |
| 10,000 logs/s | 16 GB | 8 | 1,000 |
| 30,000 logs/s | 32 GB | 16 | 3,000 |
| 50,000 logs/s | 64 GB | 32 | 5,000 |

- **Size FortiAnalyzer by logs a day.** The number of FortiGates hardly matters. A campus FortiGate
  that logs all sessions between VLANs writes far more than an internet firewall of the same size.
  Measure on the live FortiGate or in a pilot.

## Placement

| Connection | Port |
|---|---|
| FortiGate to and from FortiManager (*FGFM*) | TCP 541, IPv4 [16] |
| Logs to FortiAnalyzer (*OFTP*) | TCP 514 [16] |
| FortiManager HA | TCP 5199 [6] |
| FortiManager to FortiGuard | TCP 443 [1] |

- **NAT is no obstacle.** Either side can be behind NAT [17]. If FortiManager is, set its public
  address in FortiManager, or the FortiGates cannot call back [5].
- **Put FortiManager behind a firewall.** If TCP 541 is open to the internet, turn on
  `fgfm-deny-unknown` [5]. New FortiGates then join by serial number only, not by a shared key
  [5].
- **Delay:** the FortiManager and FortiAnalyzer guides for 8.0.3 give no limit between them and the
  FortiGates [6], [3].

## High availability

| | FortiManager | FortiAnalyzer |
|---|---|---|
| Units | One primary, up to four secondary [6] | Up to four [3] |
| Modes | Automatic with VRRP, or manual [6] | Active-passive, or active-active [3] |
| Two sites without a shared Layer 2 network | VRRP with unicast messages [6] | Active-active, with unicast heartbeat [3] |
| Same model needed | Yes, and the same release [7] | Same series [3] |

- **Choose VRRP for FortiManager.** In manual mode an administrator must name the new primary
  [6].
- **Detection is slow by default:** 30 lost heartbeats at 10 seconds, so 5 minutes [6]. This is
  acceptable, since the campus runs without FortiManager.
- **FortiAI needs its own subscription on each FortiAnalyzer unit** of a cluster, standby included
  [18].
- **Known issue in 8.0.3:** secondary units can hang while synchronizing after an upgrade (1363923)
  [1]. Check the cluster state before and after.
- **Backups** are encrypted and need a password [1], and they restore only to the same release
  [5]. Keep both on record.

## Licensing

| Item | Sold as |
|---|---|
| FortiManager appliance | Includes the devices in the table under [Platforms](#platforms); more in steps of 100 on the 3000 series [4] |
| FortiManager virtual machine, perpetual | 10, 100, 1,000 or 5,000 devices, stackable; support separately [7] |
| FortiManager virtual machine, subscription | 10, 100 or 1,000 devices, stackable, support included [7] |
| FortiManager Cloud | 3, 10, 100 or 1,000 devices, stackable, support included [7] |
| FortiAnalyzer appliance | Includes the logs a day of the model [8] |
| FortiAnalyzer virtual machine | By logs a day: perpetual from 1 GB, or subscription from 5 GB [18] |
| FortiAnalyzer Cloud | For each FortiGate, with a daily volume by model; more by gigabytes a day [18] |
| FortiAI | A subscription for each FortiManager and each FortiAnalyzer, with a monthly amount of tokens [7], [18] |

- **Subscription or perpetual:** the functions are the same. Take the subscription for a fixed term,
  since support is in the price.
- **ADOMs are no longer sold for the FortiManager virtual machine:** it has as many as it has devices
  [7]. A FortiAnalyzer virtual machine gets them by logs a day, 10 up to 5 GB and 25 up to 25 GB
  [18].
- **Object updates from FortiGuard need a support contract** for FortiManager, Premium or Elite
  [1].
- **More FortiAI tokens:** the ordering guide sells a top-up for one device [7]. The administration
  guide calls it discontinued and names packages for the whole account, `LIC-FAITOKEN-1M`, `-5M` and
  `-10M` [6]. Order the latter.

## Zero-touch onboarding

**FortiGate** [6]:

1. In FortiManager, add a *model device* by serial number, one by one or from a CSV file. A *device
   blueprint* holds what sites have in common: firmware, templates, policy package.
2. Values that differ from site to site, such as addresses, are *metadata variables*.
3. At the site the new FortiGate takes an address by DHCP and learns where FortiManager is: from
   Fortinet's cloud, or from DHCP option 240 or 241.
4. FortiManager recognizes it and installs everything prepared.

- **DHCP option 240 or 241 works on an untouched FortiGate only.** After any change it is ignored
  [6].
- **The cloud redirect** is part of FortiManagement Cloud since Nov. 2, 2026; before that it was a
  portal of its own, FortiZTP [19]. Enter FortiManager there as a *provisioning target*
  ([fortimanagement-cloud.md](fortimanagement-cloud.md#zero-touch-onboarding)).

**Switches and access points** [6]:

| Way | How | Use |
|---|---|---|
| By serial number | A model FortiSwitch with name, port of the FortiGate and template | Where each switch has its own port layout |
| *Fabric authorization template* | Number of units for each model prefix, with a profile. Real devices fill the places in order | Sites where the units are interchangeable |

- **The template authorizes only as many devices as it lists.** Further devices wait for approval
  [6]. This is safer than automatic authorization on the FortiGate.

**Changes later:**

- **Change on FortiManager, not on the FortiGate.** In normal mode the FortiGate's own pages are
  read-only [5]. Policies changed there are overwritten at the next installation [5].
- **More than one administrator:** turn on workspace mode, which locks what is being edited, or
  workflow mode, which adds approval [5].
- **Look at the install preview** every time. Start it from the install wizard: in 8.0.3 the button
  *Policy Package Diff* can trigger an installation (1359936) [1].

**Firmware templates** upgrade a site in this order: FortiGate, switches one after another, access
points. An offline device stops the rest of its site [6].

- **Known issue in 8.0.3:** FortiManager can stop responding when a firmware template upgrades
  switches or access points (1263157) [1]. Upgrade them from the FortiGate until this is fixed.
- **Upgrade FortiManager first,** then the ADOM, then the FortiGates [5].

**Closed networks.** FortiManager works without internet: register it with an entitlement file and
serve updates to the FortiGates from it [6]. The packages come from a second FortiManager with
internet access or from the support portal [6]. Plan a routine for carrying them over.

## SD-WAN

FortiManager writes the SD-WAN configuration of all sites and shows its state. It takes no part in
path selection or routing ([control model](fortinet-sd-wan-solution.md#sd-wan-control-model)).

### Overlay template

A wizard that makes the tunnels, BGP and the policies for the health checks, for one region [6]:

| Setting | Choice | Default |
|---|---|---|
| Topology | One hub; two, primary and secondary; two equal; three or four | — |
| Authentication | Shared key or certificate | Shared key |
| BGP on loopback, Dynamic BGP, ADVPN 2.0 | On or off | All on |
| Segments (VRFs) in one overlay | On or off | Off |
| Addresses | Loopbacks 172.16.0.0/16; tunnels 10.10.0.0/16, only without BGP on loopback; BGP number 65000 | As listed |
| Transport group of each link | A number | 0, or 1 for a private link |
| Speed test and shaping for each tunnel | Schedule and profile | Off |

Source: [6].

- **Prepare first:** add the hubs, set the addresses of the links, and make a device group for the
  branches. The links must be able to reach the hub before the wizard's tunnels can come up [6].
- **A new branch** joins by being put into the device group. Turn on the automatic branch number, or
  each branch needs one by hand [6].
- **Change by the wizard.** It rewrites the templates that it made, and your own changes in the same
  fields are lost [6].
- **Several regions:** one template for each, with its own BGP number and loopback block. The tunnels
  between the hubs of different regions are not part of the topologies offered; add them by an IPsec
  and a BGP template or a script.
- **Transport groups:** check them if a site has both internet and MPLS; two links that cannot reach
  each other must not have the same number.

### SD-WAN template

Holds members, health checks and rules, for each kind of site [6].

- **Order of installation:** interfaces, then IPsec, then SD-WAN [6].
- **Remove the factory policy** of a new FortiGate, since a port that a policy names cannot become a
  member [6].
- **Changed on the FortiGate?** The template is then out of step; change it here and install again
  [6].
- **Switch on the logs of the health checks** here ([Data
  collection](fortinet-sd-wan-solution.md#data-collection)).

### SD-WAN monitor

A map and a table of all sites, with links, targets, rules, applications and tunnels [6].

- **Only the last 10 minutes by default.** With history on (`sdwan-monitor-history`), 180 days are
  kept [6].
- **History costs disk space and load.** Fortinet advises to switch it on only with enough disk, and
  to leave it off when many devices are managed [6]. Use FortiAnalyzer for history in a large
  network.

## Monitoring and troubleshooting

### Features

| Function | Where | What it gives |
|---|---|---|
| Managed FortiSwitches, topology | FortiManager | State, ports and links of switches at each FortiGate [6] |
| Health Monitor | FortiManager | Access points up and restarted, clients over time, busiest and most disturbed access points, failed logins [6] |
| Clients Monitor | FortiManager | Each Wi-Fi client with signal, channel, bandwidth and login method [6] |
| Spectrum analysis | FortiManager | Interference at an access point. The access point works with reduced function meanwhile [6] |
| WiFi Maps | FortiManager | Access points on a world map and on floor plans [6] |
| Packet capture | FortiManager | On interfaces of a managed FortiGate [6] |
| Configuration revisions | FortiManager | History of each FortiGate, comparison and return to an earlier state [6] |
| FortiView | FortiAnalyzer | Traffic, applications, threats, and a Wi-Fi page with access points, foreign access points, SSIDs and clients [3] |
| Alerts and reports | FortiAnalyzer | Handlers for events, some of them for switch links and access points; scheduled reports, among them a Wi-Fi summary [3] |

- **The switch topology page can miss switches** in FortiManager 8.0.3 (1358742) [1]. Use the
  page of the FortiGate for the exact state.

### Data collection

| Method | Feeds |
|---|---|
| Live queries through the FGFM tunnel | The monitor pages of FortiManager; nothing is kept for long |
| Logs over OFTP, always encrypted [3] | FortiAnalyzer |
| Syslog | FortiAnalyzer, for other vendors' devices [8] |

- **Two stores in FortiAnalyzer.** *Analytics* logs are in the database, for search and reports.
  *Archive* logs are compressed files. Keep the archive longer, since the database is rebuilt from it
  [5].
- **Large volumes:** put a FortiAnalyzer in *Collector* mode in front. It only receives and forwards;
  the *Analyzer* behind it evaluates [3].

### Device support

FortiManager 8.0.3 manages FortiOS 7.0 to 8.0.3 [1]. The supported FortiSwitch and FortiAP
releases follow from the FortiOS release [1].

## AI assistant

FortiAI is a chat window in each product, with a subscription for each.

### Functions

| | FortiManager 8.0.3 | FortiAnalyzer 8.0.3 |
|---|---|---|
| Asked | Questions about the product; state of devices; firewall policies; CLI and Jinja scripts; VPN and SD-WAN problems; new VPN and SD-WAN connections [6] | Search in logs in plain words; incidents, reports, devices and users [3] |
| Changes the network | Yes, after the administrator confirms each change [20] | — |

- **No agent for switches or Wi-Fi**; use [FortiAIOps](fortiaiops.md#ai-assistant) for them. The six
  agents of FortiManager 8.0.3 cover devices, policy, scripts, VPN, SD-WAN and general questions
  [6].
- **Read each proposed change.** Fortinet's own notes say that the confirmation does not replace a
  careful review [20].

### Data

- **Where it runs:** in the cloud. FortiManager uses GPT-4.1 on Microsoft Azure through a proxy of
  Fortinet [20]. The FortiAnalyzer guide speaks of a model hosted in Fortinet's data centers
  [3].
- **What leaves the site:** the question and the data needed, with addresses, device names and similar
  items masked [6]. **Uploaded pictures are not masked** [6]: do not upload topology
  drawings with addresses.
- **What is kept:** the proxy logs all requests and answers, masked [20].
- **Training:** customer data is not used to train the model [20].

### Conditions

- **Three local administrators** at most for each system; no accounts from LDAP or RADIUS [6],
  [3].
- **Internet access** is needed. A web proxy works from FortiManager 8.0.1, in tunnel mode [6].
- **Tokens for each month**, shared by all users of the system [6].

## Open items

- **FortiManager Cloud and FortiOS 8.0**: the release notes for 8.0.3 list FortiOS 7.0 to 7.6 as
  supported and refer to the FortiManager release notes for the complete list [12]. Those
  include FortiOS 8.0 [1]. Support is likely; have Fortinet confirm it.
- **FMG-200H and FAZ-300H**: named as successors by one independent site [9], [10]; no data
  sheet was found.
- **Host of the FortiAnalyzer model**: see [Data](#data). The transparency note for FortiManager names
  Microsoft Azure; whether FortiAnalyzer uses the same is open.

## References

[1] "FortiManager 8.0.3 Release Notes," Fortinet, Dec. 17, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/release-notes (accessed 2026-12-24).
    Verification: "Special Notices" (FortiAnalyzer features, Azure, FortiCare, Security Fabric
    root, backup password); "Product Integration and Support" (FortiOS, virtualization, note under
    "Feature support"); "Known issues" by number; Appendix A (ports).

[2] "Fabric of FortiManager 8.0.0 Deployment Guide," Fortinet, July 8, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/fabric-of-fortimanager-deployment-guide
    (accessed 2026-12-24). Verification: "Introduction".

[3] "FortiAnalyzer 8.0.3 Administration Guide," Fortinet, Dec. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortianalyzer/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Operation modes"; "FortiAnalyzer Fabric"; "Log encryption";
    "FortiView monitors" (WiFi); "Predefined basic alert handlers"; "FortiAI" (license, agents,
    data privacy); "High Availability" and "Geo-redundant HA".

[4] "FortiManager," data sheet, Fortinet, FMG-DAT-R84-1027, Oct. 27, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortimanager.pdf (accessed
    2026-12-24). Verification: "Specifications" (devices, logs a day, form factor); "Ordering
    Information".

[5] "FortiManager 8.0.0 Best Practices," Fortinet, July 23, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/best-practices (accessed 2026-12-24).
    Verification: "1:1 NAT considerations"; "Backing up and restoring the configuration";
    "Configuration Management"; "ADOM Design" (upgrade order); "Allocate quota and set log
    retention policy"; "Denying unknown connections to FortiManager"; "VM Size and License"; "VM
    sizing guidelines".

[6] "FortiManager 8.0.3 Administration Guide," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Zero-touch and low-touch provisioning"; "Using device blueprints
    for model devices"; "Fabric authorization templates"; "Firmware template upgrade sequence";
    "AP Manager"; "FortiSwitch Manager" ("Exporting FortiSwitch ports to another VDOM"); "FortiAI"
    (agents, data privacy, tokens) and Appendix D; "Operating as an FDS in a closed network";
    "ADOM modes"; "ADOM versions"; "High Availability"; "SD-WAN overlay orchestration"; "SD-WAN
    templates" and "SD-WAN rules"; "SD-WAN Monitor" with "Enabling SD-WAN monitoring history".

[7] "FortiManager," ordering guide, Fortinet, FMG-OG-R30-20261007, Oct. 7, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortimanager.pdf (accessed
    2026-12-24). Verification: "Product Offerings"; "Order Information Overview"; "Frequently
    asked questions" (FortiManager Cloud against FortiManagement Cloud; high availability; device
    licence count; ADOMs).

[8] "FortiAnalyzer," data sheet, Fortinet, FAZ-DAT-R88-20260715, July 15, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortianalyzer.pdf
    (accessed 2026-12-24). Verification: "Unified Security Data Lake" (syslog); "FortiAnalyzer
    Virtual Appliances"; "Specifications" per model.

[9] "FortiManager end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortimanager (accessed 2026-12-24). Verification: row
    FortiManager-200G.

[10] "FortiAnalyzer end-of-life dates," FortinetEOL (independent site), transcribed Aug. 29, 2026
    from Fortinet's Product Life Cycle tool. [Online]. Available:
    https://fortineteol.com/hardware/fortianalyzer (accessed 2026-12-24). Verification: row
    FortiAnalyzer-300G.

[11] "FortiManager Cloud: Cloud Regions," Fortinet, Oct. 22, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager-cloud/8.0.1/cloud-deployment-regions (accessed
    2026-12-24). Verification: table of regions.

[12] "FortiManager Cloud 8.0.3 Release Notes," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager-cloud/8.0.3/release-notes (accessed
    2026-12-24). Verification: "Upgrade information" and "Mandatory upgrades"; "FortiOS support";
    "FortiGate model support".

[13] "FortiManager 8.0.0 VMware ESXi Administration Guide," Fortinet, Apr. 16, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanager-private-cloud/8.0.0/vmware-esxi-administration-guide
    (accessed 2026-12-24). Verification: "Minimum system requirements".

[14] "FortiManager 8.0 Maximum Values," Fortinet, Sep. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/maximum-values (accessed 2026-12-24).
    Verification: "ADOM limits for managed FortiGates", rows "switch-controller managed-switch"
    and "wireless-controller wtp".

[15] "FortiAnalyzer 8.0.0 VMware ESXi Administration Guide," Fortinet, Oct. 30, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortianalyzer-private-cloud/8.0.0/vmware-esxi-administration-guide
    (accessed 2026-12-24). Verification: "Minimum system requirements".

[16] "FortiManager 8.0 Ports," Fortinet, Apr. 21, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/fortimanager-ports (accessed
    2026-12-24). Verification: "Incoming ports", rows FGFM and OFTP.

[17] "FortiManager 8.0.0 FortiGate-FortiManager Communications Protocol Guide," Fortinet, Apr. 21,
    2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.0/fortigate-fortimanager-communications-protocol-guide
    (accessed 2026-12-24). Verification: scenarios 1 to 5 on NAT.

[18] "FortiAnalyzer," ordering guide, Fortinet, FAZ-OG-R26-20260923, Sep. 23, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortianalyzer.pdf
    (accessed 2026-12-24). Verification: "VM Order Information"; "FortiAnalyzer Cloud Order
    Information"; "Frequently Asked Questions" (FortiAI for high availability units; ADOMs by logs
    a day).

[19] "FortiManagement Cloud 26.4.a Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/release-notes (accessed
    2026-12-24). Verification: "What's new" (FortiOS releases in templates); "FortiZTP transition
    to FortiManagement Cloud"; "Product integration and support" (two rack units); "Cloud Known
    Issues".

[20] "FortiAI on FortiManager 1.1 AI Transparency Notes," Fortinet, May 27, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortimanager/8.0.0/ai-transparency-note
    (accessed 2026-12-24). Verification: "Large Language Model"; "Data Flows, Protection, and
    Retention" (user confirmation, AI Proxy logging).

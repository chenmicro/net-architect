# Huawei iMaster NCE-CampusInsight

**Scope: iMaster NCE-CampusInsight V100R026C00, the network analyzer of the High-Quality 10 Gbps
CloudCampus Solution V100R026C00, in the on-premises form integrated with iMaster NCE-Campus** [1].
It collects metrics, logs and flow data from switches, WACs and APs, and turns them into health
scores, issues with likely causes, client history and application quality. The file covers how it
attaches, platforms, scale, placement, high availability, licensing, and its part in the solution's
RF optimization, Monitoring and troubleshooting and AI assistant sections. It follows the product
file layout in
[campus-network.md](../../scenarios/campus-network.md#product-files).

The controller is in [nce-campus.md](nce-campus.md), the solution as a whole in
[campus-solution.md](campus-solution.md); see the [Huawei hub](huawei.md) for other product lines.

Left out: SD-WAN link and VPN service analysis, BRAS devices, and the public cloud and MSP forms.
Wireless location is in [campus-wlan.md](campus-wlan.md#location), the energy-saving plan in
[campus-wlan.md](campus-wlan.md#power-saving), and traffic shown in the policy matrix in
[nce-campus.md](nce-campus.md#policy-model).

## How it attaches to the network

- **Beside NCE-Campus.** A separate product on its own nodes. NCE-Campus synchronizes sites and
  devices to it, holds its licences, gives users single sign-on, and sends its address to the
  devices [1], [2].
- **Devices report to it directly**, by default to southbound port 27371 [2]. Reporting is off by
  default; it is turned on per device type and data type on NCE-Campus. V200 WACs, and WACs before
  V600R023C00, are set up in the WAC's own web system instead [2].
- **Time.** Data from a device whose clock is more than 10 minutes off is not shown, so give the
  devices and CampusInsight the same NTP source. Most S5735 switches have no real-time clock: if NTP
  is unreachable after a power cycle, their data disappears [2].
- **A WAC as fabric edge node** needs a static route to the Fit APs' management network on the
  border node, or the APs' data does not arrive [2].
- **Not supported**: wired networks in SVF networking [1]; leader APs
  ([campus-wlan.md](campus-wlan.md#access-controllers)).

## Platforms

| Platform | Operating system | Per node [1] |
|---|---|---|
| Huawei TaiShan 200 servers (Kunpeng 920) | EulerOS or Kylin | 128 or 256 GB memory; outside China only the 256 GB standard model is listed |
| Customer servers, x86 or Arm | EulerOS, or SUSE on x86 | 32 or more x86 cores, 40 for the standard size; non-Huawei servers need an evaluation by Huawei. No NVMe disks |
| VMs on FusionCompute | EulerOS or Kylin | 32 to 80 vCPUs on x86, 64 to 96 on Arm, all reserved |
| VMs on VMware | SUSE | As FusionCompute x86 |

The hypervisor list is shorter than that of NCE-Campus ([nce-campus.md](nce-campus.md#platforms)):
Nutanix, Hyper-V and Proxmox VE are not on it [1].

## Scale

**Size the application analysis on its own.** Its limit is far below the limit for health and issues
on the same nodes [1]:

| Deployment | Health, issues, client journey (basic package) | Application analysis | Wireless location |
|---|---|---|---|
| Single node, 128 GB | 4,000 APs, 1,000 wired devices, 20,000 clients | Not supported | Not supported |
| Single node, 256 GB low | 4,000 APs, 1,000 wired devices, 20,000 clients | 2,000 clients | 200 APs |
| Single node, 256 GB standard | 15,000 APs, 2,500 wired devices, 60,000 clients | 5,000 clients | 500 APs |
| Cluster, 128 GB, first three nodes | 12,000 APs, 3,000 wired devices, 120,000 clients | Only with added nodes | Only with added nodes |
| Cluster, 256 GB low, first three nodes | 12,000 APs, 3,000 wired devices, 120,000 clients | 6,000 clients | 600 APs |
| Cluster, 256 GB standard, first three nodes | 45,000 APs, 7,500 wired devices, 300,000 clients | 15,000 clients | 1,500 APs |

- **Added nodes serve one purpose each.** A node added to a cluster takes the basic package with radio
  calibration and energy analysis, or application analysis, or location [1]:

  | Cluster | Node for the basic package | Node for application analysis | Node for location |
  |---|---|---|---|
  | 128 GB, 256 GB low | 7,000 APs, 1,500 wired devices, 70,000 clients | 25,000 clients | 2,500 APs |
  | 256 GB standard | 15,000 APs, 4,000 wired devices, 150,000 clients | 50,000 clients | 5,000 APs |

- **Example.** Application analysis for 100,000 clients on a standard cluster needs two nodes beyond
  the first three (15,000 + 2 × 50,000).
- **Flows also limit it**: 360,000 flows a minute on the first three standard nodes, 1,200,000 more
  per added node [1].
- **Single nodes** have no AI management, so no learned baselines for wired metrics and no traffic
  forecast; the 128 GB size also has no network dialing test and none of the value-added packages
  [1].
- **Data kept**: raw data 7 days, 5-minute averages 30 days, hourly averages 90 days [1]. Export
  what an audit or a yearly comparison needs.

## Placement

| Path | Latency | Loss | Bandwidth |
|---|---|---|---|
| Between cluster nodes | 1 ms | 0.2% | 10 Gbps recommended |
| Primary to secondary site, and to the arbitration site | Under 50 ms | Under 1% | First synchronization of 15,000 APs' data takes about 27 hours at 125 Mbps |
| To the O&M Copilot server (NetMaster) | Under 50 ms | Under 1% | 1 Gbps |

All from [1]. Nodes of one cluster cannot be spread over subnets or sites. The library gives no
latency limit
between the devices and CampusInsight; see [Open items](#open-items).

**With two sites, NCE-Campus decides the distance:** its own sites must be within 20 ms
([nce-campus.md](nce-campus.md#latency)), CampusInsight's within 50 ms.

## High availability

- **Cluster of three nodes at least.** One node may fail with three or four nodes, more with five or
  more; tasks move to the other nodes within 20 minutes [1].
- **Redundancy halves the scale.** The figures in [Scale](#scale) use every node fully. To keep
  working after a node failure, plan three or four nodes at half of them; with five or more,
  subtract one added node's share for each failure to survive [1].
- **Two sites** [1]: both physical or both virtual, with the same deployment mode and versions.
  Switchover is automatic with an arbitration site, otherwise manual. Recovery takes 15 to 20
  minutes with at most 1 minute of data lost; then the devices come back, at 16 APs a second on a
  minimum cluster.
- **NCE-Campus and CampusInsight switch over separately**; each reconnects to the other after a
  switchover [1].
- **While it is down** no analysis runs and reported data is lost. CampusInsight is not in the
  forwarding or authentication path, so clients are not affected.

## Licensing

CampusInsight has function licences, points-based licences and SnS, and no platform or device management
licence [2]. Each function belongs to a package [1]:

| Package | Functions | On-premises N1 mode [2] |
|---|---|---|
| Basic | Health, issues, client journey, protocol trace, telemetry, network and terminal dialing tests | Foundation |
| Application analysis | Application visibility and quality, network traffic analysis | Advanced |
| Network optimization and self-healing | Intelligent radio calibration, AI roaming | Advanced |
| Energy consumption analysis | Energy analysis, human detection | Advanced |
| Wi-Fi optimization agent | Optimization targets, automatic handling | Advanced |
| Wireless location | Heatmaps, visitor flow, interference sources | Add-on |
| Spatial perception | Intrusion detection from Wi-Fi signals | Not named in the N1 packages |
| Intelligent O&M assistant | Network O&M Copilot | Not named in the N1 packages |

The N1 packages and the other licence models are in [nce-campus.md](nce-campus.md#licensing).

## RF optimization

The analyzer's part of WLAN.6; the WAC's part is in [campus-wlan.md](campus-wlan.md#rf-optimization).

- **Intelligent calibration** learns from history and gives the network its results: busy APs,
  poorly performing APs, APs at the edge and pairs of APs that interfere. It shows interference,
  channel use and bandwidth before and after each run [1].
- **Roaming calibration** learns, per client model and operating system, when a client should be
  steered, and adapts to new models. It needs APs with independent scanning. Without the package
  only the device's own steering works [1].
- **Wi-Fi optimization agent.** You set a target for an area (office, partitioned rooms, classroom,
  library), and it changes channel, width and power to meet it. Three modes: every change approved
  by hand; changes that do not affect service made automatically; all made automatically, which can
  interrupt service for a moment. Not for outdoor or high-density areas such as stadiums [1]. Start
  in the first mode.

## Monitoring and troubleshooting

### Features

#### Wireless health

Six metrics in three groups, scored hourly against thresholds [1]:

| Group | Metric | From |
|---|---|---|
| Access | Success rate; time to connect | Association, authentication and DHCP logs |
| Roaming | Fulfilment | Success, duration, signal before roaming |
| Throughput | Signal and interference; capacity; throughput | RSSI, channel use, clients per radio, dual-band clients on 2.4 GHz |

APs that clients only pass on leaving, single clients and SSIDs can be masked, so that a doorway AP
does not pull the score down [1]. The report goes out by email on a schedule. Data: AP and WAC logs
and radio metrics.

#### Wired health

Five groups: device environment, device capacity (ARP, MAC, FIB, ACL entries), network status
(ports, optics), network performance (congestion, error packets) and protocols (OSPF, BGP, STP) [1].
The score is the share of objects without a fault, averaged over the groups. Data: telemetry and
syslog from switches and WACs.

#### Issues

- **Wireless**: connection, air interface and roaming problems that hit a **group** of clients,
  found against a learned baseline every 5 to 10 minutes, with cause and advice. A failure of one
  client is not listed as an issue; look at its client journey [1].
- **Wired**: checks on devices, ports and protocols, among them loops, exhausted tables, optical
  modules about to fail, PoE faults, IP conflicts, protocol flapping and attack traffic, with
  notification by email or SMS [1].

#### Clients

- **Client journey** replays where and when a client was connected, its signal, rate, delay and
  loss, and each failure. The loss shown is between AP and client, not end to end [1].
- **Protocol trace** shows the failed step of a connection: association, authentication and DHCP for
  wireless, authentication and DHCP for wired [1]. On V600 switches the Portal steps need
  V600R024C10 and DNS steps V600R025C00 [2].
- **Poor experience**: finds clients whose experience drops and the metric that goes with it.
- **VIP clients** get their own list and alarms [1].

#### Application quality

Recognition runs on the devices ([campus-solution.md](campus-solution.md#application-recognition));
CampusInsight shows more than 1,000 applications with traffic per client. Four ways to measure quality
complement each other [1], [2]:

| Method | Measures | Good for | Limits |
|---|---|---|---|
| iPCA 2.0 (native-IP IFIT) | Loss and delay of real packets, hop by hop, by marking bits in the IP header | UDP voice and video; finding the hop | Long flows only, since the first two intervals are inaccurate. Every hop must use the same bits and interval; an out-point must clear them |
| iFlow | Loss and delay from TCP headers, without changing packets | TCP work: documents, messaging, cloud desktop | IPv4 only; shown after about 10 minutes; reordering on macOS and iOS clients counts as loss |
| AQM (intelligent dialing test) | Simulated flows from the switch to an application server | Splitting campus from WAN faults for meetings | IPv4 only; core or aggregation chassis with the experience assurance card |
| Server integration | Meeting quality from Teams, Zoom or WeLink | Per-attendee view | Needs access to the meeting service |

Which switch supports which is in [campus-switch.md](campus-switch.md#application-recognition); on
iPCA 2.0 by application the guides disagree, see [Open items](#open-items).

- **iPCA 2.0 and tunnels.** It measures on the inner addresses. Tunnel interfaces (VXLAN, CAPWAP)
  can only be points in the middle; the path must start and end on user-side interfaces. No delay
  figure when the two directions take different paths [1].
- **iPCA 2.0 and QoS.** It uses one of bits 3 to 7 of the ToS byte [1]. Do not remark that bit on
  the path, and do not pick a bit that your DSCP classes or ECN use.
- **Releases**: APs on V600 from V600R025C00 for iPCA 2.0 and iFlow; V600 switches from V600R025C00
  for iFlow; V200 switches do not support iFlow [1].

#### Other tools

| Tool | What it does [1] | Condition |
|---|---|---|
| Packet event | Lists the flows a switch dropped, with the reason (buffer full, ACL, forwarding error) | V600 switches; not through NAT |
| Network traffic analysis | Top talkers, sessions and applications per interface | NetStream sampling on the device |
| Network dialing test | Scheduled tests of DHCP, DNS, RADIUS and jitter from switches | SNMP write access; not on a 128 GB single node |
| Terminal dialing test | Wi-Fi test from a phone: signal, speed, ping, web access | CloudCampus APP on Android, which can be downloaded only in China |
| Spectrum analysis | Non-Wi-Fi interference sources per floor | APs with spectrum analysis |
| Dashboards and reports | Own charts, scores and scheduled export | — |
| Network O&M Copilot | Answers questions about the network in plain language | See [AI assistant](#ai-assistant) |

- **No sensor hardware.** Tests come from switches and phones; the library describes no dedicated
  Wi-Fi sensor.
- **The phone test needs a substitute outside China**, for example another survey tool.
- **Capturing packets** is a function of NCE-Campus
  ([nce-campus.md](nce-campus.md#monitoring-and-troubleshooting)).

### Data collection

| Method | Carries | Set where |
|---|---|---|
| Telemetry (gRPC, or HTTP/2 with ProtoBuf) | Device, port, queue, optics and client metrics every minute | NCE-Campus, per device type |
| HTTP/2 with JSON | Metrics of APs on V600R023C10 and later | WAC or NCE-Campus |
| Logs (syslog, HTTP/2) | Client login, authentication, DHCP, port and protocol events | NCE-Campus, per log type |
| NetStream | Flow statistics; dropped flows (Packet Event) | On the device |
| SNMP | Network dialing tests | Community on the device |

All from [1], [2]. What to enable beyond the switch for reporting [2]:

- **DHCP snooping** on access switches, or no DHCP logs arrive.
- **ARP snooping**, or CampusInsight cannot tell which port a wired client uses.
- **Dynamic MAC collection** is off by default and costs switch performance.
- **Telemetry load on the switch**: about 20% more CPU; above 90% CPU the switch stops all sampling
  except CPU and memory [3]. Use longer intervals on access switches.

### Device support

- **Support levels.** Huawei switches, WACs, APs, AR routers and BRAS devices are managed and
  analyzed. The client journey also reads H3C devices [1]. No other vendor is named.
- **Application data** reaches CampusInsight only from the S8700 on V600, and from S5755-H,
  S5732-H-V2, S6730-H-V2 and S6750-S from V600R024C10, according to the controller guide [2]; see
  [Open items](#open-items).
- **Packet Event reporting** can be switched on from NCE-Campus from V600R026C00 [2]; on the device
  it works from V600R022C10 [1].
- The model list per function is in Huawei's Info-Finder and changes with each release [1].

## AI assistant

Huawei's assistant is the **Network O&M Copilot**, called Aico on screen. It runs on a server of its
own, **NetMaster** (NCE-NetMaster), and is opened from NCE-Campus [2]. It needs CampusInsight for
its data.

### Functions

| Function | What it does | Starts |
|---|---|---|
| Questions in plain language | Queries network data, finds menus and functions, and shows its reasoning with the answer [2] | When asked |
| Own knowledge | Answers from documents the customer imports: Word, Excel, PDF, Markdown or JSON, up to 1,000 files [2] | When asked |
| Wi-Fi optimization agent | Watches an area against a target and corrects channel, width and power [1], [2] | By itself |

**The Copilot answers; the agent acts.**

- **Copilot.** The controller guide counts it among the functions that send no configuration to
  devices [2].
- **Wi-Fi optimization agent.** It is a function of CampusInsight and works without NetMaster; it
  can also be linked to the Copilot [2]. It has three modes, from approval of every change to fully
  automatic, and some changes can be rolled back with one click [1]. Details are in
  [RF optimization](#rf-optimization).

### Data

| Form | Where the model runs | What leaves the site |
|---|---|---|
| Built-in model | On Huawei servers at the customer's site, one node or a cluster [2] | Nothing is needed outside for the answer |
| Customer's own model | Wherever the customer runs it, reached over its API [2] | Questions and the data for the answer, if the model is in a cloud |

- **Secure the link to an own model.** NCE-Campus also accepts plain HTTP and an API without
  authentication, and warns against both [2]. Use HTTPS with a key.
- **Quality.** Huawei recommends its built-in model and says that results with another model may
  differ [2].
- **What is kept.** The Copilot stores conversations, to show the history and "to improve subsequent
  capabilities" [2]. No period is given.
- **What Huawei may use.** Under the use policy the customer agrees that Huawei may collect, store
  and analyze data from the use of the AI services, among others to optimize algorithms and develop
  new functions [2]. It does not say how this works on an on-premises NetMaster; see
  [Open items](#open-items).
- **Masking and filters.** Default rules mask private data in the answers and are on from the start;
  own rules, blacklists and whitelists can be added. Only the administrator and security
  administrator roles may set them [2]. They check the answer, so they do not keep private data out
  of the questions; tell users not to enter it.

### Conditions

- **Licence.** The CampusInsight Network O&M Copilot value-added package, and the package of each
  function it is asked about [2]. The Wi-Fi optimization agent has its own package. The licence
  guide does not list the Copilot in the on-premises licence models; see [Open items](#open-items).
- **NCE-Campus as a cluster.** The Smart Agent feature it needs cannot be installed on a single
  node, nor on Azure or AWS [2]. A small campus on one node therefore has no Copilot.
- **CampusInsight** in integrated deployment, also with the Smart Agent feature [1], [2].
- **Same version** of NCE-Campus, CampusInsight and NetMaster, or the Copilot does not work [2].
  Upgrade them together.
- **Not in multi-cluster systems.** A regional cluster connected to a global cluster cannot use
  NetMaster [2].
- **Server.** NetMaster comes on top of the nodes in [Platforms](#platforms):

  | Form | Server [2] |
  |---|---|
  | Built-in model | Huawei TaiShan with inference cards, about 1,200 W; the TaiShan 260 about 5,000 W |
  | Own model, physical server | 32 x86 or 64 Arm cores, 128 GB memory, 1,920 GB SSD; Huawei EulerOS |
  | Own model, VM | 64 vCPUs and 128 GB, reserved; FusionCompute only |

  The two guides list different servers for the built-in model: the CampusInsight guide only the
  TaiShan 260, also for delivery outside China [1]; the controller guide also the 1,200 W models
  [2]. Plan with 5,000 W until Huawei confirms the model. The distance to it is in
  [Placement](#placement).
- **User.** A tenant administrator opens it in NCE-Campus [2].
- **The customer's own assistant.** The topics read describe connecting the customer's own model,
  not access for an outside assistant.

## Open items

- **Application-based iPCA 2.0 on V600 switches.** The CampusInsight guide says that V600 switches
  measure by 5-tuple only [1]; the switch guide has application-based measurement on six fixed
  series [3], and the controller guide configures it [2]. The device guide is the closer source. POC
  check: enable it for one meeting application and see whether CampusInsight shows loss per hop.
- **Application data from the S5755-S and S12700H.** The controller guide's list of switches that
  receive the reporting path leaves out both [2], yet the same guide's example gives an S5755-S
  limit (no delay figure, since its reports carry no timestamps) and sets the S12700H's resource
  mode for recognition [2]. POC check: enable application reporting on the access switch you plan
  and look for its traffic in CampusInsight.
- **Latency from devices.** No figure for the path between devices and CampusInsight [1], [2]. It is
  reporting traffic, so delay matters little; check loss and bandwidth on WAN sites.
- **Copilot: data that Huawei receives.** The use policy allows Huawei to collect and use data from
  the AI services, but does not say whether an on-premises NetMaster sends any, or how long
  conversations are kept [2]. Ask Huawei in writing. POC check: block NetMaster's way to the
  internet, check that it still answers, and look in the firewall log for what it tried to reach.
  See [AI assistant](#ai-assistant).
- **Copilot: what to order.** The function's own page requires its value-added package [2]. The
  licence guide names NetMaster only in the add-on package of the points-based cloud models [2], and
  not in the on-premises N1 or a-la-carte mode. Ask Huawei for the item to order.

## References

[1] "iMaster NCE-CampusInsight Product Documentation (Integrated with iMaster NCE-Campus)," Huawei, V100R026C00, Library Version 02, Dec. 15, 2026 (HedEx library EDOC1100609381). Verify in: Precautions (Network Requirements); Product Description > Product Architecture > Logical Architecture; > External Interfaces; > Application Scenarios > On-Premises Scenario; > Features > Network, Clients, Application and Inventory; > Deployment Scheme > Software and Hardware Configurations (server, VM and package tables, and the deployment specifications table); > Software and Hardware Configurations of NetMaster; > Software and Hardware Configurations (DR); > High Reliability > Requirements for High Reliability; > Cluster-based High Reliability of a Single Site > Management Specification Requirements (Table 1); > DR-based High Reliability of Dual Sites > Principles; > Technical Specifications (Table 1). Operation Guide > Performing Configurations for New Tenants and Devices > Performing Configurations for the Wired Access Scenario > Configuring Packet Loss Visualization; > Configuring Application Analysis > Configuring Packet Loss and Delay Measurement Result Reporting on Switches; > Network > Network Experience > Wireless Network Health Overview and Wired Network Health Overview; > Issue Analysis; > Intelligent Calibration > Roaming Calibration; > Clients > Client Overview; > Viewing the Client Journey; > Viewing Protocol Trace; > Application > Application Visibility Overview (Table 2); > Network Traffic Analysis Overview; > Inventory > Network Analysis Tool (Terminal Dialing Test, Network Dialing Test and Packet Event overviews); > Wi-Fi Optimization Agent > Usage Guide; Product Description > Features > Wi-Fi Optimization Agent (one-click rollback); Installation Guide > NetMaster (Network O&M Copilot) Installation Guide > Before You Start. Confirmed Dec. 23, 2026.

[2] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VXLAN Networking) > Deployment Guide > O&M Deployment > Configuring Campus Network Devices to Report Data to iMaster NCE-Campus (Table 1 to Table 3); > Configuring Intelligent O&M > Configuring Interconnection Between CampusInsight and iMaster NCE-Campus; > Configuring Campus Network Devices to Report Data to CampusInsight > Enabling WACs and Fit APs, and Enabling Switches, to Report Data to iMaster NCE-CampusInsight (Feature Requirements, Table 1 to Table 3); > Experience Assurance Deployment > Configuring Application Fault Demarcation > Example for Configuring Experience Assurance (V600) (Precautions); > Configuring the Intelligent Dialing Test; Learn About Solutions > Knowledge and Concepts > iFlow > Why Do We Need iFlow?; NCE Function Configuration Guide > iMaster NCE-Campus Initial Configuration > Initial Configurations by a Tenant Administrator > Configuration Methods Supported by iMaster NCE-Campus (network Copilot among the features that deliver no configuration); Installation > NCE-NetMaster > NCE-NetMaster Software and Hardware Configuration Requirements; > Deployment Precautions; > (Optional) Configuring Interconnection Between NCE-NetMaster and a Third-Party Model; Maintenance and Troubleshooting > NCE Maintenance Guide > Maintenance and Monitoring > Tenant-level O&M > Digital Map Mode Overview > Smart Assistant > Network O&M Copilot > Usage Guide; > Use Policy (Huawei's Rights; Personal Data Processing Description); > Intelligent Settings > Importing Online Knowledge and Configuring Security Guardrails (Data Desensitization Settings); > Wi-Fi Optimization Agent; License Usage Guide > License Business Model > MSP-owned Cloud Points-based License and Huawei Public Cloud Points-based License (Add-On); > License Definition; > Commercial License > Global Perpetual License Usage Guide in the On-Premises Scenario (N1 Mode) > License Control Item. Confirmed Dec. 23, 2026.

[3] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > Telemetry Configuration > Configuration Precautions for Telemetry; > Native-IP IFIT Configuration (iPCA 2.0 Configuration) > Configuring Application-based Native-IP IFIT Measurement. Confirmed Dec. 23, 2026.

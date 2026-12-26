# ExtremeCloud IQ Site Engine

**Scope: ExtremeCloud IQ Site Engine 26.11.11, the on-premises management of the Extreme Networks
campus**, checked Dec. 24, 2026. It manages switches, hosts the management of the NAC
(ExtremeControl) and of the traffic analytics (ExtremeAnalytics), and works with or without the
cloud. The file follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

The solution is in [extreme-campus-solution.md](extreme-campus-solution.md#business-model), cloud
management in [extreme-platform-one.md](extreme-platform-one.md) and the NAC in
[extreme-nac.md](extreme-nac.md). See the [Extreme Networks hub](extreme-networks.md) for other
product lines. Older names are Extreme Management Center and NetSight.

Left out: the management of WiNG and of discontinued devices.

## Deployment models

| | Connected | Air gap |
|---|---|---|
| Internet | TCP 443 to Extreme's cloud [1] | Not needed [1] |
| Subscriptions | From the pool of the cloud account, shared by all Site Engines [1] | From a licence file, for this Site Engine only [1] |
| Platform ONE subscriptions accepted from | 25.02.10 [2] | 25.05.10 [2] |
| Managed devices | Up to 8,000 [2] | Up to 10,000 [2] |
| In Platform ONE | Devices, ports and statistics are shown there, not configured [3], [4] | — |

- **Connected mode needs the cloud account at the first login** [2].
- **A restored backup keeps the mode.** The air gap licence file is bound to the serial number and
  is not part of the backup, so keep it separately [1].

**Parts:**

| Part | What it does | Runs on |
|---|---|---|
| Site Engine | Management of switches, policy, reports | One server |
| ExtremeControl engine | The NAC; see [extreme-nac.md](extreme-nac.md) | One or more engines of its own |
| ExtremeAnalytics engine | Recognizes applications from flow data | One or more engines of its own |
| Application Analytics Traffic Sensor | Produces flow data from mirrored traffic | UCP 3150C, 10 Gbps [2] |

**No longer available** [2]:

- Posture assessment, Fabric Manager, and Guest and IoT Manager: no maintenance since Sep. 30, 2023.
- ExtremeCompliance: removed in 24.07.10.

**Access points** that run IQ Engine are not onboarded through Site Engine [1]. On a site without
the cloud, the IQ Controller manages the wireless; see
[campus-wlan.md](campus-wlan.md#access-controllers).

## Platforms

Site Engine and its engines run as virtual machines or on Extreme's UCP appliances (26.11.11) [2]:

| Platform | Versions |
|---|---|
| VMware ESXi | 6.0 to 8.0 |
| Microsoft Hyper-V | Windows Server 2022, 2025 |
| Nutanix AHV | 11.0 |
| UCP appliance | 2130C; the 3150C for ExtremeControl and the traffic sensor |
| Own server | Red Hat Enterprise Linux 9.8, Site Engine only |

Reserve CPU and memory for the virtual machines and use thick disks [2].

## Scale

**Site Engine, per server size** [2]:

| | Small | Medium | Enterprise, UCP 2130C |
|---|---|---|---|
| CPU cores, memory | 8, 16 GB | 16, 32 GB | 24, 64 GB |
| Disk | 240 GB | 480 GB | 960 GB |
| Managed devices | 100 | 1,000 | 8,000 connected, 10,000 air gap |
| Access points | 250 | 2,500 | 25,000 |
| IQ Controllers | 2 | 4 | 100 |
| NAC endpoints | Not supported | 50,000 | 200,000 |
| ExtremeAnalytics | No | Yes | Yes |

- **Do not use Small** where NAC or analytics may come later.
- **Statistics have a lower limit.** One Site Engine reports on about 20,000 objects (devices and
  interfaces), depending on the polling interval and the retention [1]. Choose the ports to collect
  from.

**ExtremeAnalytics engine** [2]:

| | Small | Medium | Enterprise, UCP 2130C |
|---|---|---|---|
| Flows per minute | 250,000 | 500,000 | 750,000 |
| Endpoints | 10,000 | 20,000 | 30,000 |
| Raw flows kept | 3.5 days | 3.5 days | 7 days |

The sizes of an ExtremeControl engine are in [extreme-nac.md](extreme-nac.md#scale).

## High availability

Site Engine has no standby server of its own. Extreme's guide (26.08.10) builds the redundancy in the
virtual platform instead [5]:

- **How it works:** one Site Engine virtual machine on shared storage, in a cluster of hosts. When a host
  or the Site Engine services fail, the machine restarts or moves to another host.
- **Platforms described:** Microsoft Hyper-V 2025 with Failover Clustering, and VMware vSphere 6.5 or 6.0.
  Ask Extreme about later vSphere releases.
- **Interruption:** the user interface takes about 10 minutes to restart.
- **What it does not cover:** a damaged database or the loss of the shared storage. Keep the database
  backup for that [1].

## Licensing

**The same subscriptions as in the cloud.** Each managed switch takes a Platform ONE Standard
Networking subscription of its tier or a Pilot one; other vendors' devices take Tier 3RD or
Navigator [1]. The tiers are in [extreme-platform-one.md](extreme-platform-one.md#licensing).

| Item | Takes |
|---|---|
| Site Engine itself, each ExtremeControl engine, each ExtremeAnalytics engine | One Tier A each [1] |
| Each member of a stack | One [1] |
| A device that is only pinged | None, up to 10,000 devices [1] |
| ExtremeAnalytics function | Nothing more: included [1] |
| NAC endpoints | Platform ONE Security; none are included in a new installation [1]. See [extreme-nac.md](extreme-nac.md#licensing) |

- **Perpetual licences of Extreme Management Center do not carry over by themselves.** Site Engine
  is sold by subscription only; Extreme converts existing licences on request [2].
- **Too few subscriptions in connected mode lock Site Engine** until more are bought [2].
- **Buy perpetual Premier licences for the switches** of a site that Site Engine manages without the
  cloud; see [extreme-campus-solution.md](extreme-campus-solution.md#business-model).

**Versions.** Releases 24.2 and older reached the end of service life on Nov. 29, 2025 [6]. An
upgrade from them needs a data migration to a new database first, by way of 25.08 [2]. Check the
release early in any project that takes over an existing Site Engine.

## Overlay

How Site Engine configures Extreme Fabric (26.11.10) [1]. The fabric itself is in
[extreme-campus-solution.md](extreme-campus-solution.md#overlay).

| Definition, assigned to a site | Holds |
|---|---|
| Topology definition | IS-IS area, backbone VLANs, DvR domains, multicast, IP Shortcuts for IPv4 and IPv6 |
| Service definition | Layer 2 VSNs with their VLANs, ports and Auto-sense service; Layer 3 VSNs with their VRF |

- **Set once for a site, inherited by its switches.** Platform ONE sets the fabric switch by switch
  ([Overlay](extreme-platform-one.md#overlay)).
- **Per switch:** DvR role, Fabric Attach server, nickname server.
- **VRFs need a check.** The guide still ties them to a Fabric Manager licence, a product without
  maintenance since 2023; see [Open items](#open-items).

## Policy model

The *Policy* tab writes one set of roles for the switches. It belongs to ExtremeControl, whose rules
decide which user gets which role ([extreme-nac.md](extreme-nac.md)).

| Element | What it is [1] |
|---|---|
| Policy domain | A set of roles and the switches that get them; a switch belongs to one domain |
| Role | What a kind of user may do: services, a default VLAN, a class of service |
| Service | A group of traffic rules, used by several roles |

**How a role reaches the switch** [1]:

| Switch | Way |
|---|---|
| Switch Engine, ExtremeXOS | *Enforce* writes the roles to the switch; RADIUS returns the role's name |
| Fabric Engine, with a policy domain | ExtremeControl turns the role into per-user ACLs and sends them by RADIUS |
| Fabric Engine, without a policy domain | RADIUS returns VLAN and I-SID only |
| Other vendors | Per-user ACLs, where the switch supports them |

- **Limits per domain:** 1,000 switches, 25,000 ports, 50 roles, and 250 rules with at most 50 in a
  role [1].
- **Lists of ports in one rule** need Fabric Engine 8.9 or later [1]. They save entries on the
  switch.

## Application experience

### Application recognition

**ExtremeAnalytics names the applications of wired users,** which the cloud does not.

| Step | How |
|---|---|
| The switch sends | The first packets of each flow, chosen by fixed rules, in a GRE tunnel, and sFlow counters (*Application Telemetry*) [7] |
| The engine | Looks into the packets, recognizes the application and measures response times [1], [7] |
| Reports | Applications and clients per location; warning when a tracked application answers more slowly than usual for three minutes [1] |

- **Which switches:** Switch Engine and ExtremeXOS [1]; Fabric Engine on all series except the 7830
  [7].
- **On Fabric Engine it works on all ports or none,** and uses filter entries of the switch [7]. On
  the 4220, 5320 and 5420 it excludes IPv6 security filters [7].
- **Turn on jumbo frames** all the way to the engine [1].
- **Older models or other sources:** the Application Analytics Traffic Sensor, from a mirror port.

It gives reports. No function that sets priorities from its results is described.

### Application policy

**Classes of service belong to the roles** of the [policy model](#policy-model). A class holds an
802.1p priority and, if wanted, a DSCP, a rate limit and a queue; a rule or a role assigns it [1].

- **Reaches Switch Engine switches.** Turning on classes of service there also creates all eight
  queues and maps the 802.1p priorities to them [8]. This is the easiest cure for the default with
  one queue; see [campus-switch.md](campus-switch.md#application-experience).
- **Fabric Engine** needs its own settings, by script or template.
- **Access points** follow the roles of the IQ Controller, a second place to maintain.

## Zero-touch onboarding

A switch without a configuration finds Site Engine by itself (*ZTP+*):

1. It gets an address by DHCP and looks up the name `extremecontrol` in the domain it was given [7],
   [8]. **Enter this name in the DNS.**
2. It connects over HTTPS and reports its serial number and model [7].
3. Site Engine puts it into a site, by IP range or by its LLDP neighbour, and sends the firmware and
   the settings of that site [1].
4. If the new settings cut the connection, a Fabric Engine switch restarts without them and tries
   again [7].

- **Prepare per site:** management address, DNS and NTP, passwords, port templates, and for a fabric
  the topology and service definitions.
- **What it sets on Fabric Engine** includes the subscription licence, Auto-sense values and the DvR
  role [7].
- **Not with FIPS mode** on Switch Engine [1].
- **Access points** join the IQ Controller instead: by DHCP, DNS or search in the subnet. New ones
  ask the cloud first, which tells them to change their operating system [3]. In a site without
  internet access, plan this step with Extreme.

## Monitoring and troubleshooting

### Features

| Function | What it gives |
|---|---|
| Alarms and events | From polling, traps and syslog; actions such as e-mail [1] |
| PortView | Everything about one port or client: device, login, history, flows [1] |
| ExtremeAnalytics | Applications, flows and response times |
| Packet capture of one host | Started from a flow, collected through the switch by the analytics engine; IPv4 hosts [7] |
| Archives | Saved configurations of the devices, with dates and comparison [1] |
| Tasks | Scripts and workflows, at a set time or on request [1] |
| Reports | Devices, ports, clients, policy, wireless [1] |

**Wireless:** the IQ Controller has the finer tools: packet capture per access point or site, live
into Wireshark, and *Smart Poll*, a repeated test of delay and loss from the access points to a
target [9].

**Priority users.** No function for named persons is described. *PortView* finds a user's device.

### Data collection

| Method | Feeds |
|---|---|
| SNMP polling, for older and other devices | State, statistics |
| ZTP+: the switch reports by itself [1] | State |
| Syslog and SNMP traps | Alarms and events |
| Application Telemetry, sFlow, NetFlow, IPFIX | ExtremeAnalytics |

- **Plan what is kept.** Extreme's example keeps raw data for 7 days, hourly values for 8 weeks and
  daily ones for 6 months, at 15 minutes between polls [1]. The limit of about 20,000 objects is in
  [Scale](#scale).
- **No assistant.** The guide (26.11.10) describes none.

## Open items

- **High availability on current vSphere.** The guide (26.08.10) describes vSphere 6.5 and 6.0 only
  [5]. Ask Extreme whether the procedure holds for the release in use.
- **Subscription Premier in an air gap.** See
  [extreme-campus-solution.md](extreme-campus-solution.md#open-items).
- **Licence for VRFs.** The user guide (26.11.10) says a Fabric Manager licence is needed to
  configure VRFs [1], and the release notes list Fabric Manager as unmaintained [2]. Test it before
  a Layer 3 VSN design relies on Site Engine; the switch's CLI is the alternative.

## References

[1] "ExtremeCloud IQ Site Engine v26.11.10 User Guide," 9041348-00 Rev AA, Extreme Networks, PDF
    modified Nov. 16, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/netsight/XIQ-SE/26.11.10/ExtremeCloud_IQ_Site_Engine_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "ExtremeCloud IQ Site Engine Licensing" (tiers, connected
    and air gap mode, violations, ExtremeControl); "ExtremeCloud IQ Site Engine Ports";
    "ExtremeCloud IQ Site Engine Scalability"; "Restore" notes of the database backup; "Fabric
    Connect" and "Services" device tabs; "Fabric Topology Definition on the Sites Tab"; "How to
    Create a Fabric Service Definition"; "VRF/VLAN" note; "Policy Tab Overview" (limits); "Policy
    Left Panel"; "RADIUS Attributes to Send"; "IP TCP Port Source List"; "Getting Started with
    ExtremeAnalytics"; "Enable Flow Collection"; "Slow Locations Report"; "Class of Service Tab";
    "ZTP+ Device Defaults"; "PortView"; "Tasks"; "Reports Catalog"; "ExtremeCloud IQ Site Engine
    Scalability".

[2] "ExtremeCloud IQ Site Engine v26.11.11 Release Notes: Features, Enhancements, and Issues,"
    9041347-01 Rev AA, Extreme Networks, PDF modified Dec. 11, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/release_notes/NetSight/XIQSE/ExtremeCloud_IQ_Site_Engine_26_11_11_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "Licensing Changes"; "End of Software Maintenance";
    "Important Upgrade Information"; "Server and Client System Requirements"; "Virtual Engine
    Requirements".

[3] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Unified Login Page"; "Extreme Agent ONE Coworker"; "CAPWAP
    Connection"; "Onboarding to Extreme Platform ONE Networking"; "Adding Controllers and Appliances
    for Locally Managed Devices"; "Universal Compute Platform Support"; "Extreme Tunnel Concentrator
    Support"; "Configure Fabric Settings"; "Configuration | Third-Party Management"; "VIQ
    Management"; "Integrations"; "Changing Operating System Persona for Onboarded APs".

[4] "Extreme Platform ONE Networking v25.14.0-331 Release Notes," Extreme Networks, Sep. 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_331_Release_Notes.pdf
    (accessed 2026-12-24). Verification: supported images per operating system; feature XCP-27334
    (Fabric Engine 9.3.4 on the 7830 and others); "Device Support Information" (minimum versions,
    homogeneous stacks, Tables 4 to 6, Site Engine features).

[5] "ExtremeCloud IQ Site Engine v26.08.10 High Availability Configuration Guide," Extreme Networks, Aug. 2026. [Online]. Available: https://documentation.extremenetworks.com/netsight/XIQ-SE/26.08.10/ExtremeCloud_IQ_Site_Engine_26_08_10_High_Availabilty_Configuration_Guide.pdf (accessed 2026-12-26). Verification: "Abstract"; "High Availability Support for ExtremeCloud IQ Site Engine with Hyper-V 2025" and the two chapters on vSphere.

[6] "End of Service Announcement for ExtremeCloud IQ Site Engine version 24.2 and older," Extreme
    Networks, Oct. 15, 2025. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/22f486545c7c4978843817078d2f9a02?v=77a9f971
    (accessed 2026-12-24). Verification: "Affected Product and Dates" (EOSM 10/30/2025, EOSL
    11/29/2025).

[7] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00
    Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf
    (accessed 2026-12-24). Verification: chapter "Licensing": Tables 178 to 181 (perpetual, Premier
    features, MACsec, subscription support); "Pilot or Extreme Platform ONE License"; "Factory
    Default Premier Trial License"; "Application Telemetry"; "Host Monitoring"; "Zero Touch
    Provisioning Plus".

[8] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB,
    Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf
    (accessed 2026-12-24). Verification: "BGP Auto-peering Feature Limitations"; "EVPN Limitations";
    "Policy and VXLAN"; "Fabric Attach Overview" and its limitations; chapter "ONEPolicy";
    "ExtremeCloud IQ Agent and Cloud Connector"; "CoS Global Enable Action".

[9] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Product Subscription License"; "Air Gap Licensing File";
    "Pilot-only Licensing"; "Grace Periods"; "Availability"; "Session Availability"; "Cloud
    Visibility"; "Packet Capture"; "Smart Poll".

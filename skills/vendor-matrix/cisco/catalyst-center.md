# Cisco Catalyst Center

**Scope: Cisco Catalyst Center, the on-premises controller of the Cisco campus solution, as
documented for Catalyst Center 3.3.x, checked Dec. 6, 2026.** The file covers the release, the
appliances and virtual appliance, the scale that sizes an appliance, the latency it needs, the
licence tiers of its features, the group-based policy model (security groups, access contracts,
the matrix and its synchronization with ISE), its part in the Security sections (fabric authentication
templates, AI Endpoint Analytics), application recognition and application policy, Plug and Play
onboarding, monitoring and troubleshooting with Catalyst Assurance, and the AI Assistant. It
follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).
The fabric it builds, and the business model of the whole solution, are in
[catalyst-campus-solution.md](catalyst-campus-solution.md); see the [Cisco hub](cisco.md) for
other product lines.

- **Release.** Catalyst Center 3.3.1 and 3.3.2 are both controlled availability releases,
  ordered through a Cisco sales representative [1], [2]. The scale figures here come
  from the 3.3.1 data sheet, the latest Cisco publishes; no 3.3.2 data sheet exists, and the
  3.3.2 release notes refer to the data sheet for scale [3], [1].
- **Left out:** Catalyst Center as a manager of non-fabric networks beyond its scale, its APIs
  and integrations other than ISE and ThousandEyes, and Cisco's AI agents outside the campus, which
  are in [agenticops.md](agenticops.md).

## Platforms

Catalyst Center 3.3.1 supports the third-generation (DN3) and fourth-generation (DN4)
appliances [3]. The DN4 appliances need Catalyst Center 3.3.1 or later [4].

| Appliance | Hardware | Size |
|---|---|---|
| DN3-HW-APL | Cisco UCS C220 M6, 32 cores [3] | Medium |
| DN3-HW-APL-L | Cisco UCS C220 M6, 56 cores [3] | Large |
| DN3-HW-APL-XL | Cisco UCS C240 M6, 80 cores [3] | Extra large; also as a 3-node cluster |
| DN4-HW-APL, DN4-HW-APL-L, DN4-HW-APL-XL | Cisco UCS C225 M8, 1RU, 2 × 1200 W, 2 × 10GBASE-T [4] | Three sizes; scale not published, see [Open items](#open-items) |
| DN-SW-APL (virtual appliance) | 32 vCPU, 256 GB RAM, 3 TB storage on VMware ESXi 7.0 or later or Ubuntu KVM; r5a.8xlarge on AWS; E32s_v4 on Azure [3] | Medium scale |

## Scale

**Per appliance** (3.3.1 data sheet, Tables 19 and 20) [3]. A switch stack, StackWise
Virtual pair or WLC HA SSO pair counts as one device. Adding fabric sites does not add system
scale: the endpoints of all sites count together [3].

| | Virtual appliance or DN3-HW-APL | DN3-HW-APL-L | DN3-HW-APL-XL | 3-node DN3-HW-APL-XL cluster |
|---|---|---|---|---|
| Network devices, total | 5,000 | 8,000 | 18,000 | 10,000 + 25,000 APs |
| Fabric profile | 1,000 + 4,000 APs, or 2,000 + 3,000 APs | 4,000 + 4,000 APs | 8,000 + 10,000 APs | — |
| Concurrent endpoints | 25,000 | 40,000 | 100,000 | 300,000 |
| Transient endpoints (14 days) | 75,000 | 120,000 | 250,000 | 750,000 |
| Wireless controllers | 500 | 1,000 | 2,000 | — |
| Wireless sensors | 600 | 800 | 1,600 | — |
| NetFlow flows a second | 30,000 | 48,000 | 120,000 | 250,000 |
| Fabric sites | 500 | 1,000 | 2,000 | — |
| Fabric devices per site | 500 | 600 | 3,000 | — |
| Layer 3 virtual networks per site | 64 | 128 | 256 | — |
| IP pools / Layer 2 virtual networks per site | 100 / 200, together at most 200 | 300 / 600, together at most 600 | 2,000 / 2,000; at most 1,000 together per access switch | — |
| Scalable groups / access contracts / group-based policies | 4,000 / 500 / 25,000 | same | same | — |

A fabric site with more than 1,200 devices must use fabric zones of at most 600 fabric devices
each; within a site of more than 1,000 IP pools and Layer 2 virtual networks, every access switch
must be in a fabric zone [3]. The site models that each size fits are in
[catalyst-campus-solution.md](catalyst-campus-solution.md#site-models); per-role scale on the
switches is in [catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-scale).

## Latency

Round trip, from the data sheet's latency figure [3]:

- Catalyst Center to ISE: at most 300 ms.
- Catalyst Center to the fabric devices and WLCs: at most 200 ms, with slower events above
  100 ms.
- ISE to network devices: 100 ms; see [ise.md](ise.md#placement).
- Inside a fabric site (control plane node to WLC, WLC to AP): in
  [catalyst-campus-solution.md](catalyst-campus-solution.md#fabric-scale).

## Licensing

Catalyst Center's features are unlocked by the licence tier of each managed device. The
appliance has a licence of its own: a new physical or virtual appliance puts one into the customer's
Smart Account, and registering the appliance there uses it [20], [21]. The tiers and
models are in [catalyst-campus-solution.md](catalyst-campus-solution.md#business-model). The assurance features
split as follows:

- **Switches** (Cisco Switching): Essentials includes the health dashboards, basic Device 360,
  Client 360 and Network Health Insights, the out-of-box reports and basic packet capture;
  Advantage adds AI Network Analytics, AI Endpoint Analytics, Group-Based Policy Analytics, AI
  Trust Analytics, controller packet capture and advanced compliance [5].
- **Wireless, on premises** (Cisco Wireless): Essentials includes the overall, network, client
  and application health dashboards, the wireless sensor dashboard, the wireless map and the
  out-of-box reports; Advantage adds issues, events and guided remediation, AI Network
  Analytics, App, AP, WLC and Client 360, Site Analytics, Intelligent Capture and Spectrum
  Analyzer, the Wireless 3D Analyzer, the machine-reasoning engine, aWIPS and the Network
  Services Analytics dashboard [6].

## Policy model

In an SD-Access network, Catalyst Center 3.3 is where group-based policy is written, and ISE
serves it to the network devices [12]. ISE's own policy model, and how a session gets its
group, are in [ise.md](ise.md#policy-model). The scale limits (4,000 groups, 500 contracts,
25,000 policies) are in [Scale](#scale).

**Two levels of segmentation** [12]:
- Virtual networks for macro segmentation, group-based policies for micro segmentation.
- A security group applies across all virtual networks. With Catalyst Center 2.3.3 or later
  and ISE 3.2 or later, groups are not tied to virtual networks.

**Building blocks** [12]:
- **Security group.** A name of letters, digits and underscores, starting with a letter. The
  tag is generated and can be changed. `ANY` (tag 0xFFFF, 65535) is reserved for the default
  policy. An option propagates the group to Cisco ACI.
- **Access contract.** Ordered permit or deny rules by application, or by protocol and ports,
  plus a default action that can log.
  - A modeled contract generates the SGACL commands. Unchecking "Modeled" allows raw SGACL
    text instead.
  - The default contracts Permit IP, Deny IP, Permit_IP_Log and Deny_IP_Log cannot be
    deleted.
- **Policy.** A source group, a destination group and one contract, in one direction only. It
  is created as one source to several destinations, or as one destination from several
  sources. The matrix view shows every source and destination pair.
- **Default policy.** Permit unless changed to Deny, Permit_IP_Log or Deny_IP_Log. Cisco
  advises moving to Deny only after explicit policies permit the traffic of every network
  infrastructure device, or connectivity is lost.

**Deployment** [12]:
- Changes to groups, contracts or policies take effect only when deployed (now or scheduled).
  With the ServiceNow ITSM bundle, every change must be scheduled and approved first.
- ISE is the runtime platform that downloads policy to the network devices. Its Security
  Groups, SGACL and Egress Policy screens become read-only.

**Synchronization with ISE** [12]:
- Groups, contracts and policies present on one side only are created on the other.
- **Conflicts go to ISE.**
  - A group with the same name but a different tag: the ISE tag wins, and the Catalyst Center
    group is renamed with the suffix `_DNAC`.
  - A contract or policy that differs: ISE's content wins. The policy status (Enabled,
    Disabled, Monitor) is imported.
- **Content Catalyst Center cannot model.**
  - Text SGACLs from ISE come over unparsed.
  - Catalyst Center allows only one contract per policy. A policy with several SGACLs in ISE
    falls back to the default policy until a contract is chosen.
- Groups and contracts learned from ACI are read-only, but can be used in policies.

**Group-Based Policy Analytics** [12]:
- A separate package that shows the traffic between security groups, ISE profiles and Secure
  Network Analytics host groups.
- A policy can be updated from the flows seen for its group pair.
- Its licence tier is in [Licensing](#licensing).

## Security

### Endpoint authentication

**Fabric authentication templates** (Catalyst Center 3.3.x) [10]:
- **One per fabric site.** The template applies to every edge port of the site:
  - *Closed Authentication*: all traffic before authentication is dropped, including DHCP,
    DNS and ARP.
  - *Low Impact*: a pre-authentication ACL (IPv4 and IPv6, written as access contracts) gives
    limited access before authentication, more after it.
  - *Open Authentication*: the host gets access without having to pass 802.1X.
  - *None*.
- **Settings per site.**
  - The first method, 802.1X or MAB, and the 802.1X timeout.
  - Wake on LAN.
  - Number of hosts: single, or unlimited data hosts plus one voice client.
  - The default voice VLAN (VLAN 2046).
  - BPDU guard on Closed Authentication ports.
- **Changing it.** A hitless authentication change moves a site from one template to another
  without removing devices from the fabric. Fabric devices whose APs were onboarded by macros
  or autoconf need a resynchronization first.

The switch behaviour behind each template (open or closed access sessions, host modes) is in
[campus-switch.md](campus-switch.md#endpoint-authentication).

### Endpoint identification

**Cisco AI Endpoint Analytics** [11] (an Advantage feature on switches, [Licensing](#licensing)):
- **What it does.** It labels endpoints with four attributes (endpoint type, hardware model,
  manufacturer, operating system), the same multifactor classification ISE uses
  ([ise.md](ise.md#endpoint-identification)).
- **Sources.**
  - Deep packet inspection by NBAR on Catalyst 9000 access switches, or the Catalyst Center
    Traffic Telemetry Appliance.
  - Context from ISE, self-registration and a CMDB (ServiceNow).
  - Machine-learning rule proposals, from anonymized data sent to Cisco's cloud.
- **To ISE.** With ISE 3.1 or later, it publishes the profiling labels, the trust score and
  each anomaly's score to ISE's AI Endpoint Analytics dictionary for authorization rules. It
  can also apply ISE ANC policies ([ise.md](ise.md#threat-containment)).
- **Trust score** (1 to 10), from enabled sources:
  - *AI spoofing detection*: NetFlow and ISE and SD-AVC probe data checked against
    machine-learned behaviour models, for IP phones, printers, cameras, some building
    automation devices and video endpoints.
  - *Endpoint attribute conflict*: a profile that changes, for example Linux to macOS.
  - *NAT mode detection*: an endpoint seen behind a NAT router.
  - *Concurrent MAC addresses*: the same MAC address on several Catalyst 9000 ports or
    VLANs at once. This needs CBAR on the switches and applies to wired and hybrid networks.
  - *Security sensor scans*: open ports and weak credentials, probed from chosen Catalyst
    9000 switches.
  - ISE's authentication method and posture set the initial score.
- **Limits.**
  - Several endpoints behind one MAC address (NAT, virtual machines, containers) are not a
    supported configuration.
  - In FIPS mode, AI proposals, AI spoofing detection and Talos IP reputation are
    unavailable.
  - Randomized MAC addresses are handled through the GUID that ISE provides.

## Application experience

### Application recognition

Catalyst Center 3.3.x [7].

- **Application Visibility service**: three packages, installed at the same version: Application
  Registry (applications and application sets), Application Visibility Service (recognition
  with NBAR and Controller-Based Application Recognition, CBAR) and Application Policy.
- **Recognition method per device**: CBAR on routers and switches; NBAR on routers, switches,
  the Catalyst 9800 and AireOS controllers; IP address and port on switches; devices that
  support none get no application recognition.
- **Applications**: the registry holds the NBAR2 library, about 1,400 applications. Custom
  applications for wired devices match a server name, an IP address and port (optionally with
  a DSCP) or a URL; the 9800 takes custom applications, AireOS does not. Catalyst Center
  configures no ACL for ports 80, 443, 53, 5353 and 8080 in a custom application, and a custom
  application reaches a device only through an application set of a deployed policy.
- **CBAR cloud**: with Catalyst Center registered to Cisco cloud services, dynamic application
  feeds from external sources (Webex, Zoom, Microsoft Office 365, Salesforce and others) refine
  the signatures, and unclassified traffic seen on CBAR devices, or names from an Infoblox DNS
  server, can be imported as discovered applications.
- **Protocol packs**: updated on CBAR-enabled devices from cisco.com, by hand or automatically;
  automatic update needs the CBAR cloud connector.
- **Application telemetry**: configures the NetFlow collector on the devices for application
  visibility in Assurance (see [Monitoring and troubleshooting](#monitoring-and-troubleshooting)).
- **Limit** (Catalyst Center 3.3.x): NBAR provisioning covers up to 450 interfaces on a
  Catalyst 9000 device.

### Application policy

Catalyst Center 3.3.x [7].

- **Policy model**: a policy is wired, or wireless for one SSID, and applies to a site scope.
  Application sets sit in three business-relevance groups: relevant (treated per RFC 4594),
  default (Default Forwarding) and irrelevant (Scavenger). A site takes one wired policy, and
  one wireless policy per SSID. Catalyst Center turns the policy into each device's CLI, using
  the QoS features that device has; the QoS trust setting cannot be changed.
- **Class model** (the default, from the Cisco Enterprise Medianet QoS design):

| Group | Class | DSCP | Queuing and dropping |
|---|---|---|---|
| Relevant | VoIP telephony | EF | Priority queue |
| Relevant | Broadcast video | CS5 | Priority queue |
| Relevant | Real-time interactive | CS4 | Priority queue |
| Relevant | Multimedia conferencing | AF41 | Bandwidth queue, DSCP WRED |
| Relevant | Multimedia streaming | AF31 | Bandwidth queue, DSCP WRED |
| Relevant | Network control | CS6 | Bandwidth queue, no WRED |
| Relevant | Signaling | CS3 | Bandwidth queue |
| Relevant | OAM | CS2 | Bandwidth queue, no WRED |
| Relevant | Transactional data | AF21 | Bandwidth queue, DSCP WRED |
| Relevant | Bulk data | AF11 | Bandwidth queue, DSCP WRED |
| Default | Best effort | DF | Default queue, RED |
| Irrelevant | Scavenger | CS1 | Minimum bandwidth queue |

- **Queuing profiles**: bandwidth per traffic class for each interface speed (100 Gbps,
  10/40 Gbps, 1 Gbps, 100 Mbps, 10 Mbps, 1 Mbps; a speed in between counts as the lower one).
  The default CVD profile gives voice 10%, broadcast video 10%, real-time interactive 13%,
  multimedia conferencing and streaming 10% each, transactional data 10%, bulk data 4%,
  network control 3%, signaling and OAM 2% each, scavenger 1% and best effort 25%, and keeps
  the three priority classes at 33% or less together. WAN interfaces with a service provider
  profile (4, 5, 6 or 8 classes) use that profile instead.
- **Direction**: on switches and wireless controllers, applications are unidirectional by
  default; on routers, bidirectional.
- **Devices with little TCAM**: applications are programmed in order of rank (custom
  applications rank 1, favourites next), then traffic class, then popularity, then name; Cisco
  advises fewer than 25 favourites.
- **Deployment**: drafts, scheduled deployment, versions with rollback. The first deployment
  detaches the device's own MQC policies (left on the device) and stores its NBAR
  configuration, so both can be restored; a failed first deployment restores them
  automatically. A device removed from a policy keeps the policy. Changes to applications,
  queuing profiles, sites, devices or interfaces mark the policy stale until it is redeployed;
  out-of-band changes leave device and policy inconsistent until then.
- **Wireless limits** (Catalyst Center 3.3.x):
  - One SSID per deployment, and only the marking policy is pushed.
  - The controller and APs must be provisioned by Catalyst Center; SSIDs from learned
    configuration are not supported on the 9800.
  - FlexConnect local switching is not supported on AireOS or 9800.
  - Duplicate SSID names on one controller: the policy lands on one of them at random.
- **Industrial switches**: IE3300 Rugged and IE3400 Heavy Duty get an ACL-based policy, with at
  most eight port-based custom applications.

## Zero-touch onboarding

Plug and Play (PnP) gives a factory-new device its first configuration from Catalyst Center
without touching it (Catalyst Center 3.3.x) [7]. For an access point, PnP runs before CAPWAP:
it tells the AP which controller to join and with which tags. The AP then joins that controller
as usual; see [techniques/capwap.md](../../techniques/capwap.md#discovery-and-join).

**Before an AP can be claimed** [7]:
- The wireless controller that will manage the AP is in the inventory, provisioned and assigned
  to the AP's site.
- RF profiles exist.
- The AP has an IP address and can reach the controller in the address family of the
  controller's wireless management interface. PnP may not collect all of an AP's IPv4 and IPv6
  addresses, so it may not detect a mismatch before the claim.
- The PnP agent runs only on an AP that is new out of the box or factory reset [8].

**Finding Catalyst Center.** A device tries these methods in order [7]:

| Method | How |
|---|---|
| DHCP option 43 | A PnP string, for example `5A1N;B2;K4;I172.19.45.222;J80;` |
| DNS | `pnpserver.<domain>`, with the domain from DHCP; `pnpntpserver.<domain>` for NTP |
| PnP Connect | The device contacts `devicehelper.cisco.com`, which returns the Catalyst Center defined for the organization in its Cisco Smart Account |

Fields of the option 43 string [7]:
- `5A1N` or `5A1D`: the PnP suboption, active, version 1. N means no debug information.
- `B`: the address type, B1 = hostname, B2 = IPv4.
- `I`: the Catalyst Center enterprise IP, enterprise VIP (required for a three-node cluster)
  or hostname.
- `J`: the port, 80 for HTTP. After installing the trusted certificate bundle, the device
  moves to 443 (HTTPS).
- `K`: the transport, K4 = HTTP, K5 = HTTPS.
- Optional `T`: a URL for the trusted certificate bundle.
- `Z`: an NTP server, mandatory with trusted certificate security.

Notes on discovery:
- **Certificate.** Discovery fails if the system certificate does not match the address the
  device was given. An FQDN in option 43 must match the FQDN in the certificate [7].
- **Option 60 for APs.** A switch asks DHCP with `ciscopnp` in option 60. A lightweight AP
  sends its own vendor class identifier instead, so the DHCP server needs a rule that returns
  the PnP option 43 for it [7].
- **Option 43 for PnP and for CAPWAP.** If an AP uses option 43 for PnP but joins its
  controller through DNS, the two methods contend [7].
- **IPv6.** The PnP string goes in DHCPv6 vendor-specific option 9: suboption 16 `ciscopnp`,
  suboption 17 the string [8].

**Claiming an AP** [8]:
- **Pre-added or unclaimed.** An administrator adds the AP before it arrives, by serial
  number, PID and name (one at a time or by CSV), and it is claimed when it calls in. An AP
  that was not added appears as unclaimed and waits to be claimed.
- **With site assignment** (wireless designed and provisioned from Catalyst Center): the
  claim assigns a floor and an RF profile. The controller and the policy, site and RF tags
  follow from the site. A system setting can also set the AP's location to that site.
- **Without site assignment** (Assurance-only or per-device configuration): the claim applies
  a day-0 template that names the primary and secondary controller (name and IP) and the
  policy, site and RF tags.

**After the claim** [8]:
- Catalyst Center pushes the configuration to the AP, and the AP joins the named controller
  with those tags.
- The controller reports the AP with an SNMP trap. It then appears in the inventory and is
  marked Provisioned on the Plug and Play page.
- With site assignment, zero-touch provisioning then applies the AP's tags and location.
- Cisco advises against running other provisioning on that controller during onboarding,
  because the inventory syncs it triggers queue behind each other.

## Monitoring and troubleshooting

Catalyst Assurance is the monitoring and analytics part of Catalyst Center, not a separate
product: it runs on the same appliance, and its load is part of the appliance scale (concurrent
and transient endpoints, NetFlow flows a second, wireless sensors; see [Scale](#scale)) [3].
The features, data and devices below are as documented for Catalyst Center 3.3.x [9].

### Features

#### Device and network health

A device's health score (0 to 10) is the lowest of three
KPI scores, each set per device type [9]:

| Device | System health | Data plane connectivity | Control plane connectivity |
|---|---|---|---|
| Switch (access, distribution) | CPU and memory utilization | Link errors, discards and status on links to other managed devices; inter-device link availability | Fabric edge and border: reachability of every control plane node |
| Router | CPU and memory utilization | Link errors and discards; WAN connectivity | — |
| Wireless controller | Memory, free timers, free mbufs, standby status | WQE pool, packet pools, link errors | Reachability of the control plane nodes |
| Access point | CPU and memory utilization | RF: interference, noise, air quality, radio utilization | — |

CPU or memory above 95 percent scores 1. Network health, and the health of each device
category (access, distribution, core, router, wireless), is the share of devices that
score 8 to 10, computed every 5 minutes, leaving out devices in maintenance mode [9].

#### Client health

A wired client onboards when its link to the first switch is up,
authentication and authorization succeed, and it gets an IP address; its connectivity
score then depends on link errors to that switch. A wireless client's connectivity score
comes from RSSI (fair at −72 dBm or below), SNR (fair at 9 or below) and retries (poor above
50 percent). Client 360 shows one client's history [9].

**Tracked clients** are the closest function to a VIP list [9]:
- **What it does.** Notifies when a listed client connects or disconnects, once or every time, until
  a date you set. It does not react to a poor health score.
- **How to list them.** From the client table, by MAC address, or from a CSV file. A device that
  changes its private MAC address drops off the list, so turn that off on these devices.
- **Conditions.** NETWORK-ADMIN-ROLE or SUPER-ADMIN-ROLE, and the event NETWORK-CLIENTS-4-370
  enabled, or no notification is sent.

#### Application health

Two kinds of data, collected on different devices [9]:
- *Application visibility* (application name, throughput), from an NBAR template applied
  in both directions on access switch ports: Catalyst 9200, 9300 and 9400 from IOS XE
  16.10.1 with IP routing enabled, and C9350 from IOS XE 26.1.1, each with an Advantage
  licence; Catalyst 9800 controllers for Flex and fabric SSIDs from IOS XE 16.12.1.
- *Application experience* (latency, jitter, packet loss, DSCP), from Performance Monitor
  and Application Response Time metrics: IOS XE routers from 16.3 with an NBAR2 licence;
  Catalyst 9800 controllers from IOS XE 16.12.1 in local mode and 17.10.1 for Flex and
  fabric SSIDs; the Catalyst Center Traffic Telemetry Appliance.
- *ThousandEyes tests*, when a ThousandEyes account is connected: the agents, tests and
  active alerts on Catalyst 9300 and 9400 switches, for agent-to-server, agent-to-agent, HTTP
  server and voice RTP tests. Catalyst Center installs and upgrades the agents on Catalyst
  9300, 9400, IE3500 and IE9300 switches [9]; the tests themselves are in
  [thousandeyes.md](thousandeyes.md#monitoring-and-troubleshooting).
- *Meeting quality* for Webex and Microsoft Teams, each after its integration is configured
  in Catalyst Center. Each view puts the application's own quality data next to network
  data from NetFlow [9]:
  - *Webex 360*: application health from loss, latency and jitter; meeting analytics (worst
    endpoints by poor meeting minutes, usage health for audio, video and sharing). From
    Client 360, a user's meetings, found by Webex email, show audio, video and share quality
    from the Webex API beside the network latency, for each direction.
  - *MS Teams 360*: active clients, good, fair and poor meeting minutes, health for audio,
    video and sharing, and a Network APM score. From Client 360, each meeting shows its
    Teams score beside the Network APM score, with loss, jitter and media bitrate for audio,
    video and sharing.
  - The Network APM score aggregates NetFlow every 5 minutes, so a call shorter than that may
    have no network score. Catalyst 9000 switches and AireOS controllers give no per-device
    application health score, because they do not poll the KPIs it needs.
  - When it installs ThousandEyes agents, Catalyst Center can also set up tests from
    application templates: Microsoft 365, Slack, Webex, Salesforce, Zoom and AWS Console.

#### Network services

Successful and failed transactions to the AAA, DHCP and DNS servers,
as the network devices report them [9]:
- *AAA*: Catalyst 9800 controllers from IOS XE 17.6.1 with local-mode APs, and switches; not
  Flex or fabric mode.
- *DHCP*: Catalyst 9800 controllers from IOS XE 17.6.1 and Catalyst 9000 switches from
  IOS XE 26.1.2; not SD-Access fabric clients, Flex or fabric mode.
- *DNS*: from NetFlow with application telemetry enabled, on IOS XE routers and the
  Traffic Telemetry Appliance from 17.9, Catalyst 9200, 9300 and 9400 from 17.9.2, and
  Catalyst 9800 controllers from 17.10.1; local and central mode APs only; no per-client
  view.

#### SD-Access health

Health of each fabric site, transit and peer network, and virtual
network [9], with KPIs for reachability from edges and borders to the control plane nodes,
AAA reachability from edges and policy extended nodes to ISE, and connectivity from edges to
borders and extended nodes [3]. Fabric devices score correctly only with the SNMP Collector
metrics enabled [9]. ThousandEyes agents run on Catalyst 9000 switches in fabric roles [3]
(see [thousandeyes.md](thousandeyes.md)). From 3.3.2, Assurance monitors the LISP sessions
between control plane nodes and shared wireless controllers [1].

#### Intelligent Capture

A direct link from each access point to Catalyst Center carries
packet captures, AP and client statistics, and spectrum data that the wireless controller
does not hold. An onboarding capture records a client's 802.11 management frames, DHCP and
EAP packets and its RF statistics in 5-second samples, for 30 minutes by default and up to
8 hours, on up to three controllers to follow roaming. It works in SD-Access from Catalyst
Center 3.3.1; supported controllers and APs are listed in Cisco's AP feature matrix [9].

#### Sensor tests

The Aironet 1800s Active Sensor, onboarded by Plug and Play, runs tests
against AP radios, WLANs and network services and reports to Assurance directly [9].

#### PoE

Power use of PoE-capable switches and their ports, from IOS XE 16.12.3s [9].

#### Issues and events

Issues raised from the collected data, with root causes from the
Machine Reasoning Engine, whose knowledge packs Cisco updates; device and endpoint event
timelines [9]. An application health degradation issue adds the ThousandEyes test results for the
application and a hop-by-hop segment view that places the fault in the LAN, the WAN or the
server [9].

#### AI Network Analytics

Baselines and anomaly detection computed in the Cisco cloud from
exported event data, inventory, site hierarchy and topology; part of the Advantage
licence [9].

#### Other views

These views are built on the same data: Wi-Fi readiness, site analytics, network trends and
peer comparison, the AI-enhanced RRM dashboard, path trace, Ultra-Reliable Wireless Backhaul
health and custom dashboards [9]; reports, and PoE and energy analytics [3].

#### Several Catalyst Centers

Catalyst Center Global Manager gives one view and one access
control across several on-premises Catalyst Center instances; Cisco Cloud Control, Cisco's
cloud platform, connects Catalyst Center with Meraki, ThousandEyes and other Cisco products.
Both are included in any networking device subscription [3]. Their scale is not covered
here.

**Global Overview in the Meraki dashboard** shows Catalyst Centers and Meraki organizations on one
page. It is generally available [18]. It watches Catalyst Center and does not configure the network
behind it:

| | Global Overview |
|---|---|
| Shows | Health of sites and devices, critical alerts, and the state of each Catalyst Center [18], [19] |
| Finds | Sites, devices and clients of Catalyst Center, from the dashboard's search bar [18] |
| Opens | The matching Catalyst Center page, without a second login if the same user name exists on both sides [18] |
| Changes | None to the network [18]. Scheduling Catalyst Center backups is in controlled beta [19] |
| Releases | 2.3.7.11 or 2.3.7.12; 3.1.6 with GSMU 200; 3.2.3 with GSMU 100; 3.2.4; 3.3.1 and 3.3.2 in controlled availability. The virtual appliance from 3.1.6 [18] |
| Region | Only the dashboard's *Meraki.com* cluster, no other cloud region [18] |
| Limit | 250 organizations per administrator, where each Catalyst Center counts as one [18] |
| Needs | Registration with Cisco Catalyst Cloud. To open Catalyst Center, the browser must reach its management address [18] |

- **Choose one:** a Catalyst Center connects to Global Manager or to the Meraki dashboard, not to
  both [18].
- **With external authentication,** each user must log in to Catalyst Center once before its data
  appears [18].

### Data collection

Most collection is set per site under Design > Network Settings > Telemetry, and Catalyst
Center configures the devices when they are assigned to the site [9].

| Method | Set in | Feeds |
|---|---|---|
| SNMP polling (an SNMPv2c read credential at least) | Discovery credentials | Inventory, reachability, device health; fabric devices also need the SNMP Collector metrics (System > Data Platform) |
| SNMP traps and syslog | Telemetry; Catalyst Center or an external server | Events and issues |
| NetFlow with NBAR (application telemetry) | Telemetry, "Application Visibility"; Catalyst Center or Cisco Telemetry Broker as collector | Application health, DNS |
| Wireless telemetry | Telemetry, "Enable Wireless Telemetry" | Controller, AP and wireless client health |
| IP Device Tracking on access switches | Telemetry, "Wired Endpoint Data Collection" | Wired clients on access ports; clients behind trunks and port channels are not seen. A fabric site cannot be created without it |
| NETCONF (port 830) | Device credentials in Inventory | PoE |
| Direct AP link: HTTPS (TCP 443) and gRPC (TCP 32626) from the AP | Intelligent Capture settings | Intelligent Capture |
| Sensor link | Sensor provisioning | Sensor tests |
| Cloud export (HTTPS to a US East or EU Central host) | System > Settings > Cisco AI Analytics | AI Network Analytics |

### Device support

Catalyst Center tags each device with a support level: *Supported* (all features), *Limited*
(legacy Cisco devices: discovery, topology, reachability, inventory and a few more, best
effort), *Third Party* (devices that fill in SNMP MIB-II, added by hand: inventory, topology,
health from reachability only, and interface issues) or *Unsupported* [9]. Assurance does not
support devices reached through NAT, and a wireless controller must be discovered on its
management address for its controller and AP pages to show data [9]. The devices and releases
per support level are in the Catalyst Center Compatibility Matrix, which changes with each
release; this file does not copy it.

## AI assistant

Two assistants work with Catalyst Center: its own **AI Assistant** [13], and **AI Canvas** with its
assistant in Cisco Cloud Control, Cisco's cloud platform across products [16]. The platform behind
the second is in [agenticops.md](agenticops.md).

### Functions

| Function | What it does | Starts |
|---|---|---|
| AI Assistant, default mode | Quick answers on health, devices, clients, advisories and documentation, for the site in view [13] | When asked |
| AI Assistant, deep reasoning mode | Investigates across devices and time, and reports likely causes, evidence and next steps; 1 to 10 minutes or more, 20 questions per user and day [13] | When asked |
| Syslog summaries (AI Insights) | Explains syslog events, their impact and the remedy [14] | On the event page |
| Actions in Cloud Control | Groups alerts of several products into one issue; agents give a cause and a recommendation when it is first opened [17] | By itself, then on opening |
| AI Canvas | Shared investigation with agents of several products; proposes and runs workflows [16] | When asked |

**Who changes the network:**

- **AI Assistant: people do.** In deep reasoning mode it "does not have permission to modify the
  network" [13]. For the default mode the documents differ; see [Open items](#open-items).
- **AI Canvas can change it through workflows.** The operator checks the targets and values and
  selects *Run* [16]. The Workflows agent is in beta [16].
- **Cisco's general rule:** an authorized user approves each change, or approves a defined set of
  actions in advance [14]. Approve nothing in advance until the results have been checked for some
  weeks.

### Data

- **Where it is processed.** Prompts and the network data used for the answer are processed and
  stored mainly in the United States, wherever the customer is [13]. An on-premises Catalyst Center
  does not change this.
- **Training.** Cisco does not train the assistant on customer data today [13], [14]. The
  permission to do so later is **on by default** for the covered features; Cisco promises 30 days'
  notice [14]. Until self-service controls arrive (planned for March 1, 2027), ask Cisco TAC to opt
  out [14].
- **What is kept.** Cloud Control deletes closed actions after 90 days [17]. None of the pages read
  says how long the AI Assistant keeps conversations.

### Conditions

| | AI Assistant | AI Canvas |
|---|---|---|
| Cloud connection | Registration with Cisco Catalyst Cloud [13] | Catalyst Center connected to Cloud Control through a Meraki account; TCP 443 to Cisco's addresses [15] |
| Region | No limit stated | Generally available in the United States only [15] |
| Catalyst Center release | Not stated | 2.3.7.11, 3.1.6 with GSMU 200, 3.2.3 with GSMU 100; 3.3.1 in controlled availability [15] |
| Licence | All tiers; an answer needs the tier of the feature behind it [13] | Included in eligible subscriptions ([agenticops.md](agenticops.md#commercial-model)) |
| User | Cisco.com account to register [13] | SUPER-ADMIN-ROLE, and a user name equal to the Cloud Control email address [15] |

- **No on-premises form.** Without the cloud connection there is no assistant; the analysis in
  [Monitoring and troubleshooting](#monitoring-and-troubleshooting) stays, except AI Network
  Analytics.
- **The customer's own assistant.** Cisco publishes an open-source MCP server for Catalyst Center.
  It adds no access control of its own, and its tools can include configuration changes
  ([agenticops.md](agenticops.md#endpoint-inventory-and-write-semantics)). Give it an account with
  read rights only. The provider of the customer's assistant receives the data.

## Open items

- **Current release.** Catalyst Center 3.3.1 and 3.3.2 are controlled availability [1],
  [2]; Cisco's suggested release is shown on the software download page, which needs a
  login. The file follows 3.3.x until a general availability release is confirmed.
- **DN4 scale.** The DN4 data sheet refers to the Catalyst Center data sheet for scale [4],
  whose scale table lists the DN3 appliances only [3]. Table 12 of the same sheet names
  "DNx" models for Campus Automation, which suggests DN4 matches DN3, but no scale figure is
  stated for DN4.
- **Price of the virtual appliance's licence.** Its ordering guide treats the licence as an order line
  and gives no price [21]. Ask Cisco for a quote.
- **Can the AI Assistant change the network?** The data sheet says that it can "take action across
  your network" [3]. The assistant's own article rules this out for deep reasoning mode and does not
  say for the default mode [13]. POC check: ask it in default mode to change a port description on
  a test switch, and look for the change in the audit log. See [AI assistant](#ai-assistant).

## References

[1] "Release Notes for Cisco Catalyst Center, Release 3.3.2," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/3-3-2/cisco-catalyst-center-release-notes-3-3-2.html (accessed 2026-12-06). Verification: opening note ("available as a controlled availability release"); Table 3, "Support for monitoring the health of fabric sites with shared wireless controllers"; "Scalability" (refers to the data sheet).

[2] "Release Notes for Cisco Catalyst Center, Release 3.3.1," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/release-notes/cisco-catalyst-center-release-notes-3-3-x.html (accessed 2026-12-06). Verification: opening note ("Catalyst Center 3.3.1 is available as a controlled availability release"), read in the PDF of the same page.

[3] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: "1. AI and AgenticOps", "Catalyst Center Assurance capabilities" (Monitoring, Troubleshooting, Sustainability) and "Cisco AI Network Analytics"; Table 2 "Cisco SD-Access features and benefits" ("Simplified fabric operations" with SD-Access Assurance and ThousandEyes); "5. Global network management" (Catalyst Center Global Manager, Cisco Cloud Control); Table 12; "Latency requirements", Figure 1; "Appliance scale", Table 19 (DN-SW-APL, DN3-HW-APL, -L, -XL scale and footnotes 1 to 9) and Table 20 (3-node cluster); "Hardware appliance specifications" (DN3 and DN4); "Virtual appliance requirements", Tables 21 to 24.

[4] "Cisco Catalyst Center DN4 Data Sheet," Cisco, updated Aug. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/cloud-systems-management/dna-center/catalyst-center-dn4-ds.html (accessed 2026-12-06). Verification: Table 1, Hardware specifications (Cisco UCS C225 M8, 1RU, power supply, network I/O); "Scale" (refers to the Catalyst Center data sheet); "Supported Cisco Catalyst Center versions" (3.3.1 or newer).

[5] "Cisco Switching Licensing Feature Matrix," Cisco, Nov. 5, 2026. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/switching-licensing-feature-matrix.html (accessed 2026-12-06). Verification: the Essentials and Advantage columns (ticks are images; read them in the linked PDF, C83-5102906-01 10/26), assurance and analytics rows: health dashboards, Basic Device 360, Client 360 and Network Health Insights, Out-of-box reports, Basic Packet Capture, Cisco AI Network Analytics, AI Endpoint Analytics, Group-Based Policy Analytics, AI Trust Analytics, Controller-PCAP, Compliance – Advanced.

[6] "Cisco Wireless Licensing Feature Matrix," Cisco, PDF modified Jun. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/m/en_us/products/software/wireless-licensing-feature-matrix.pdf (accessed 2026-12-06). Verification: page 2, "On-premises", Cisco Wireless Essentials and Advantage columns (ticks are images): the health dashboards, wireless sensor dashboard, wireless map and out-of-box reports ticked for both tiers; "Issues, events, and guided remediation", "Cisco AI Network Analytics", "App 360, AP 360, WLC 360, and Client 360", "Site Analytics", "Intelligent Capture and Spectrum Analyzer", "Wireless 3D Analyzer", "Machine Reasoning Engine (MRE) for wireless serviceability", "Adaptive Wireless Intrusion Prevention System (aWIPS)" and "Network Services Analytics dashboard" ticked for Advantage only.

[7] "Cisco Catalyst Center User Guide, Release 3.3.x," Cisco, chapter "Onboard and Provision Devices with Plug and Play" updated Nov. 2, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_onboard-and-provision-devices-with-plug-and-play.html (accessed 2026-12-11). Verification: chapter "Configure Application Policies" (https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_configure-application-policies.html): "Application policies overview" (application sets, site scope, device QoS feature set); "CVD-based settings"; "Business-relevance groups"; "Marking, queuing, and dropping treatments" (Table 1); "Service provider profiles"; "Queuing profiles" (speeds, Table 6 and its 33% note); "Processing order for devices with limited resources"; "Original policy restore"; "Stale application policies"; "Application policy guidelines and limitations"; "Create an application policy" (one policy per site, per SSID). Chapter "Provision Services": "About Application Visibility" (packages, 450 interfaces); "Application Visibility view" (recognition methods); "Configure CBAR cloud"; "Update the protocol pack on a CBAR-enabled device"; "Enable Application Telemetry"; "Applications and application sets" (about 1400 applications); "Unidirectional and bidirectional application traffic"; "Custom applications"; "Discovered applications"; "Favorite applications". Chapter "Onboard and Provision Devices with Plug and Play": "Plug and Play provisioning prerequisites" (wireless controller in inventory and provisioned to the site; RF profiles; AP address family and reachability; PnP may not collect all AP addresses; DHCP option 43, DNS or devicehelper for AP discovery; contention between option 43 for PnP and DNS for the controller); "Controller discovery" (system certificate and FQDN); "DHCP controller discovery" (option 60 `ciscopnp`, lightweight AP vendor class identifier, option 43 string fields 5A1N, B, I, J, K, T, Z; port 443 after certificate install); "DNS controller discovery" (pnpserver, pnpntpserver); "Plug and Play connect controller discovery" (devicehelper.cisco.com, Smart Account).

[8] "Understand AP Onboarding through Catalyst Center Plug and Play," Cisco, Doc ID 225719, updated Jul. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/catalyst-center/225719-understand-ap-onboarding-through.html (accessed 2026-12-11). Verification: "Prerequisites" (Catalyst Center 2.3.7.9 or later) and "Step 1" (option 43 with the enterprise IP; DHCPv6 vendor-specific 9, suboptions 16 and 17; DNS; out-of-box or factory-reset AP); "Step 2" (pre-added by serial number, PID and name, or by CSV; unclaimed APs); "AP onboarding with site assignment" (floor, RF profile, AP location setting, configuration push, SNMP trap, inventory, zero-touch provisioning of tags); "AP onboarding without site assignment" (day-0 template with primary and secondary controller and tags); "Best Practices" (no concurrent provisioning on the controller).

[9] "Cisco Catalyst Assurance User Guide, Release 3.3.x," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center-assurance/3-3-x/cisco-catalyst-assurance-user-guide-3-3-x.pdf (accessed 2026-12-11). Verification: "Limitations and restrictions of Assurance" (NAT); "Track known clients" and "Track new clients" (event NETWORK-CLIENTS-4-370, connect and disconnect notifications, CSV import); "Monitor and troubleshoot the health of a client device" (MS Teams 360 and Webex 360 slide-ins, Network APM score note); "Monitor and troubleshoot health of a Webex application" (Meeting Analytics, Exporters health score note); "Monitor and troubleshoot the health of a Microsoft Teams application"; "Install ThousandEyes Enterprise Agents" (application templates); "Basic setup workflow" (management IP for wireless controllers); "Display information about your inventory" (Support Type: Supported, Limited, Third Party, Unsupported); "Configure syslog, SNMP traps, NetFlow Collector servers, and wired client data collection using telemetry" (SNMP traps, syslog, Application Visibility and Cisco Telemetry Broker, IPDT on access ports, Wireless Telemetry); "Configure Cisco AI Network Analytics" (Advantage licence, cloud hosts, data exported); "Enable SNMP Collector metrics for fabric devices"; "Understand network health score and KPI metrics" (network, category and device health, system health, data plane and control plane tables, switch and router scores); "Client Onboarding score" and "Client Connectivity score" (wired and wireless, RSSI −72 dBm, SNR 9, retries 50 percent); "About Application experience and application visibility" and "Supported platforms" (platforms, releases, licences); "Monitor the AAA network service", "Monitor the DHCP network service", "Monitor the DNS network service" (limitations and minimum releases); "Add a fabric site" (IPDT required); chapter "Monitor and Troubleshoot SD-Access Health"; "About sensors and sensor-driven tests" (Aironet 1800s); "Setup workflow for PoE telemetry" and "Configure NETCONF on your devices for PoE telemetry" (16.12.3s, port 830); "About Intelligent Capture" (TCP 443 and 32626, SD-Access from 3.3.1) and "Onboarding Packet Capture for a client device"; chapters 12 to 23 for the other views.

[10] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Provision SD-Access LISP Fabric Network," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/b_cisco_catalyst_center_ug_3_1_x_chapter_01110.html (accessed 2026-12-12). Verification: "Configure an authentication template for the fabric site" (Open, Closed, Low Impact, None; first method, 802.1X timeout, Wake on LAN, number of hosts, voice VLAN 2046, BPDU guard, pre-authentication ACL; hitless authentication change; resynchronization of devices with APs onboarded by macros or autoconf).

[11] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Cisco AI Endpoint Analytics," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/endpoint-analytics-1-0.html (accessed 2026-12-12). Verification: "Cisco AI Endpoint Analytics overview" (multifactor classification, NBAR, Traffic Telemetry Appliance, ISE, CMDB); "Key features" (trust scores, DUID for random MAC addresses); "FIPS compliance"; "Endpoint telemetry sources"; "Publish authorization attributes to Cisco ISE" (ISE 3.1 and later); "Trust Analytics" (1 to 10, sources); "Trust Scores for endpoints" (AI spoofing detection and device types, one MAC per endpoint, attribute conflict, NAT mode, concurrent MAC addresses, security sensor, initial score from ISE); "Endpoints with concurrent MAC addresses connected to Cisco Catalyst 9000 Series devices" (CBAR).

[12] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Configure Group-Based Access Control Policies and Analytics," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_configure-group-based-access-control-policies-and-analytics.html (accessed 2026-12-22). Verification: "Group-based access control" (virtual networks and group-based policies); "Group-Based Access Control Policy dashboard"; "Group-based access control policies" (security group, contract, unidirectional policy, default Permit and the note before changing to Deny); "Matrix view"; "Create a security group" (name rules, generated tag, no virtual network with Catalyst Center 2.3.3 and ISE 3.2 or later, Propagate to ACI, ITSM scheduling, ANY/65535 reserved); "Synchronization of security groups between Catalyst Center and Cisco ISE" (_DNAC suffix, ACI-learned groups); "Create an access contract" (modeled contract, default action); "Edit an access contract" (deploy changes; ISE read-only screens); "Delete an access contract" (default contracts); "Synchronization of access contracts" and "Synchronization of policies between Catalyst Center and Cisco ISE" (text SGACLs, one contract per policy, policy mode imported); "About Cisco Group-Based Policy Analytics"; "Update a group-based access control policy based on traffic flows".

[13] "Cisco Catalyst Center AI Assistant," Cisco, updated Dec. 18, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/articles/cisco-catalyst-center-ai-assistant.html (accessed 2026-12-23). Verification: "Network context"; "Default mode and deep reasoning mode"; "Guidelines and limitations" (no permission to modify the network); "Response times and usage limits" (20 questions); "How do I access the AI Assistant?" (Catalyst Cloud registration); FAQs on training, storage location and licence.

[14] "Cisco Networking Platform AI Features," Cisco Meraki Documentation, updated Nov. 25, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/AgenticOps_for_Networking/Cisco_Networking_Platform_AI_Features (accessed 2026-12-23). Verification: "Meraki and Catalyst Center features" (AI Assistant, Syslog Summarization and AI Insights); "Review AI outputs and authorize changes"; "Manage feature access and training" (permission on by default, 30 days' notice, self-service controls planned for March 1, 2027).

[15] "Cisco Cloud Control Getting Started," Cisco, updated Dec. 4, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/ai/cisco-cloud-control/articles/cisco-cloud-control-getting-started.html (accessed 2026-12-23). Verification: the note on general availability in the United States; "Prerequisites," "Catalyst Center" (versions, SUPER-ADMIN-ROLE, user identity matching, FQDNs); "Connect Catalyst Center" (Meraki account).

[16] "Cisco Cloud Control Canvas," Cisco, updated Dec. 11, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/ai/cisco-cloud-control/articles/cisco-cloud-control-canvas.html (accessed 2026-12-23). Verification: "What is AI Canvas?"; "Agent limitations" (Workflows agent in beta); "Use workflows with AI Canvas" and "Find and run a workflow" (review, then Run).

[17] "Cisco Cloud Control Actions," Cisco, updated Dec. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/ai/cisco-cloud-control/articles/cisco-cloud-control-actions.html (accessed 2026-12-23). Verification: "Understand how Actions work"; "Resolve or dismiss actions" (the note on removal after 90 days).

[18] "Meraki and Catalyst Center Global Overview," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Overviews_and_Datasheets/Meraki_and_Catalyst_Center_Global_Overview (accessed 2026-12-24). Verification: opening note (general availability); "Prerequisites"; "Global Search"; "Catalyst Center Authorization"; "Adding Organization Administrators to Catalyst Center Organizations" (no configuration).

[19] "Manage Catalyst Center Controllers in Dashboard," Cisco Meraki Documentation, updated Oct. 28, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Overviews_and_Datasheets/Monitor_Catalyst_Center_Controllers_in_Dashboard (accessed 2026-12-24). Verification: "Controller Administration"; "Controller Backups" (note on the controlled beta); "Organization Summary for Catalyst Center".

[20] "Cisco Catalyst Center Gen 3 Appliance Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/cloud-systems-management/dna-center/catalyst-formerly-gen-app-og.html (accessed 2026-12-26). Verification: "Catalyst Center appliance license" and its table of licences.

[21] "Catalyst Center Virtual Appliance Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center/catalyst-center-virtual-appliance-og.html (accessed 2026-12-26). Verification: "Ordering the DN-SW-APL license"; Table 2.

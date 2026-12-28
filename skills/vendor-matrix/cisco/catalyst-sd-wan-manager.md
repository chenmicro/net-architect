# Catalyst SD-WAN Manager, Controller and Validator

**Scope: the three control components of the Cisco Catalyst SD-WAN, release 26.2.1, checked Dec.
28, 2026**: how they are hosted, how large they have to be, where they go, how they survive a
failure, what they cost, and how the network is set up and watched with them. The file follows the
product file layout in [network-design.md](../../scenarios/network-design.md#product-files). What
the network does with them is in [catalyst-sd-wan-solution.md](catalyst-sd-wan-solution.md), the
routers are in [secure-router.md](secure-router.md), and other products are in the [Cisco
hub](cisco.md).

Left out: networks of service providers with many customers on one system, the edition for the US
government, and voice.

**Read this first:**

- **Let Cisco host them, unless a rule forbids it.** Cisco recommends the hosted form too [1]. On
  premises you run at least five virtual machines, and you patch them.
- **Patch them before anything else in the network.** Attackers used two flaws in the login between
  the components in 2026 ([Security of the components](#security-of-the-components)).
- **26.2.1 is not the release Cisco recommends for production.** That is 20.18.5, with 17.18.5 on
  the routers ([Releases](#releases)).

## Deployment models

### The three components

| Component | Older name | Task | State | When it is lost |
|---|---|---|---|---|
| SD-WAN Manager | vManage | Configuration, monitoring, software, certificates | Holds everything: configuration and statistics | Traffic is not affected; no changes, no monitoring |
| SD-WAN Controller | vSmart | Distributes routes, keys and policy | None; its settings come from the Manager [1] | Others take over; without any, see [the solution file](catalyst-sd-wan-solution.md#redundancy-and-failover) |
| SD-WAN Validator | vBond | Admits devices, tells them where the others are, helps through NAT | None [1] | No router can join or rejoin |

- **All are software**, on virtual machines. There is no appliance.
- **The Validator is needed after the start too.** A router that loses part of its connections goes
  back to the Validator until they are complete again [1].

### Who hosts them

| | Cisco: *Cloud* | Cisco: *Cloud-Pro* | On premises, or your own public cloud |
|---|---|---|---|
| Instance | Shared with other customers | Your own | Your own |
| Software release | Cisco upgrades to its recommended long-lived releases; or the newer *Early Adopter* line, chosen at the start [2], [3] | You choose release and date [2] | You choose |
| Location | A continent; no choice of the site [3] | A region of AWS or Azure [2] | Yours |
| Capacity and monitoring | Cisco [2] | Cisco [2] | You |
| Backup and recovery | Cisco [2] | Cisco; snapshots on request [2] | You |
| Certificates of the components | Cisco renews [2] | **You renew, every year** [2] | You |
| Login of the staff | Cisco account only [2] | Your identity provider, TACACS+ through a gateway [2] | Anything |
| Regions (*Multi-Region Fabric*) | **No** [3] | Yes [4] | Yes |
| Your own AAA, TACACS+ and syslog servers | No [3] | Yes [2] | Yes |
| Certificates of your own CA | No [3] | Yes [2] | Yes |
| Certified operation (PCI DSS, C5 and others) | No | Yes [2] | — |
| Cost beside the router licence | Add-on for each router [4] | Add-on for each router [4] | None for the software [4]; servers and work |
| Choose for | Few staff, standard design | Regions, own release plan, own login | No cloud allowed; Mainland China |

- **The 8000 series in *Cloud*** needs a network created as *Early Adopter*. There is no way back to
  *Recommended* [3]. Decide it when the network is created.
- **Mainland China:** customers with their headquarters or main business there cannot use the hosted
  components, nor the analytics [4]. Host them yourself.
- **From *Cloud-Pro* to *Cloud*:** Cisco offers it for fewer than 800 routers. Statistics, own
  certificates, own address ranges and the login provider are lost on the way [3]. The other
  way round is not described.
- **From on premises to Cisco:** possible with the configuration database. The organization name
  stays the same, the address of the Validator changes on every router, statistics are lost, and
  each router loses its tunnels for a moment [2].
- **A lapsed subscription ends the network.** Cisco warns, shuts the hosted components down, and
  deletes them after 30 more days. The same happens if their certificates have expired for 15 days,
  or if no router was active for six months [2].

## Platforms

| Platform | Release 26.2.1 |
|---|---|
| VMware ESXi | 6.5 to 9.0 [5] |
| KVM | Ubuntu 20.04 and 22.04, RHEL 9.4 and 10.2 [5] |
| Nutanix | AOS 7.3 with AHV 10.3 [5]; the Manager up to 2,500 routers |
| AWS, Azure | Named instance types for each size [5] |

- **Give them the resources for themselves.** Reserve processor and memory. Moving a running machine
  (vMotion) and shared storage such as vSAN are not supported, nor are encrypted disks on
  premises [5].
- **Sharing processors 2:1** is allowed for Controller and Validator, and for the Manager below 250
  routers only [5].
- **One server, one Manager.** Two Managers on the same server are not supported; a Manager beside a
  Controller and a Validator is [5].
- **SSD for the system disk** on all three [5].

## Scale

All figures are for release 26.2, one customer [5]. **Count routers, not sites:** a site with two
routers counts twice.

### Manager

| Size | vCPU | Memory | Disk |
|---|---|---|---|
| Small | 16 | 32 GB | 500 GB |
| Medium | 32 | 64 GB | 1 TB |
| Large | 32 | 128 GB | 5 TB, up to 10 TB |

What decides is the number of routers and whether they send application statistics (*SAIE*, the
application visibility):

| Routers | Without application statistics | With them | Data a day, at most |
|---|---|---|---|
| Below 250 | 1 small; **1 large if you need a standby** | 1 large | 50 GB |
| 250 to 1,000 | 1 large | 1 large | 50 GB |
| 1,000 to 1,500 | 1 large, or 3 large | 3 large | 300 GB |
| 1,500 to 2,500 | 3 large; 3 medium up to 2,000, without a standby | 3 large | 300 GB |
| 2,500 to 4,000 | 3 large | 3 large, or 6 large | 300 GB, 500 GB |
| 4,000 to 5,000 | 3 large, or 6 large | 6 large | 500 GB |
| 5,000 to 7,000 | 6 large | 6 large | 2 TB |
| 7,000 to 12,500 | 6 large | 6 large | 1 TB |

- **Above 12,500 routers** build a second network [5].
- **History:** 30 days on a single Manager and 14 days on a cluster, with 50 and 100 GB of data a
  day [5]. For longer, add disk: data a day × days + 500 GB. From release 20.15 the statistics
  take much less room: divide the result by 10 on one Manager and by 30 on a cluster [5].
- **Always take the version with statistics.** Application visibility is a main reason to buy an
  SD-WAN, and a small Manager cannot have a standby. This is the file's own advice.
- **The figures hold only if** the control components and the routers run the same release [5].

### Validator and Controller

| Routers | Validators | Each | Controllers | Each |
|---|---|---|---|---|
| Up to 250 | 2 | 2 vCPU, 4 GB | 2 | 4 vCPU, 8 GB |
| 250 to 1,000 | 2 | 2 vCPU, 4 GB | 2 | 4 vCPU, 16 GB |
| 1,000 to 2,500 | 2 | 4 vCPU, 8 GB | 2 | 8 vCPU, 16 GB |
| 2,500 to 4,000 | 2 | 4 vCPU, 8 GB | 4 | 8 vCPU, 16 GB |
| 4,000 to 5,000 | 4 | 4 vCPU, 8 GB | 4 | 8 vCPU, 16 GB |
| 5,000 to 7,500 | 4 | 4 vCPU, 8 GB | 6 | 8 vCPU, 16 GB |
| 7,500 to 10,000 | 4 to 8,000 routers, then 6 | 4 vCPU, 8 GB | 8 | 8 vCPU, 16 GB |
| 10,000 to 12,500 | 6 | 4 vCPU, 8 GB | 10 | 8 vCPU, 16 GB |

- **The numbers include the reserve:** half of them at each of two locations, and one half can carry
  everything [5]. They assume two WAN lines for each router [1].
- **Three locations, more lines, or groups of Controllers** change the count. Ask Cisco for a check
  [5], [1].
- **Tested at most:** 8 Validators and 12 Controllers in one network [5].

### Regions

12 regions in one network, and 7 regions for one Controller, are what Cisco has validated [6].

## Placement

**Two locations.** Half of the Controllers and Validators at each, both halves active. The Manager
runs at one; its standby is at the other.

| Between | Needs |
|---|---|
| Members of a Manager cluster | At most 4 ms delay, so one site; an interface of their own with 1 Gbps, better 10 [1] |
| Manager and its standby | At most 50 ms, at least 1 Gbps [5] |
| Routers and control components | No figure from Cisco ([Open items](#open-items)) |

**Reachability from the routers.** Each router tries to reach the components over every line [1].

| Case | What to do |
|---|---|
| Hosted, MPLS has a way to the internet | Nothing. Both lines carry control connections [1] |
| Hosted, MPLS has no way to the internet | Tell the routers not to expect control connections on MPLS (`max-control-connections 0`). The tunnels over MPLS still work, but control depends on the internet line alone [1] |
| On premises, reachable over MPLS and internet | Public addresses, or a one-to-one NAT in front of each component [1] |
| On premises, private addresses only | One more Validator on the internet, so that routers behind NAT learn their public address [1] |

- **Give the Validator a DNS name** from the first day, even if there is only one. Its address is in
  every router; with a name, more can be added without touching them [7], [1].
- **Keep LTE out of the Manager connection** with `vmanage-connection-preference 0` on that line
  [1]. Another line must keep a value above zero.

**Ports to open** [1]:

| From | To | Port |
|---|---|---|
| Router | Validator | UDP 12346, always DTLS |
| Router | Manager, Controller | UDP 12346, 12446, … 13046, one for each processor core, up to 8; or TCP 23456 and up with TLS |
| Router | Router (data tunnels) | UDP 12346 to 12445 |
| Manager | Controller, Validator, for setting them up | TCP 830, TCP 22; close them afterwards |
| Staff | Manager | TCP 443, 8443 |
| Manager | Its standby | TCP 8443, 830 |
| Manager | Cisco's cloud (certificates, device list) | TCP 443 |

- **Source ports:** a router starts at UDP 12346 and tries 12366, 12386, 12406 and 12426 when a
  connection fails (*port hopping*) [1]. Several routers behind one NAT address need different port
  offsets: offset 1 starts at 12347 [1].
- **Turn port hopping off at hubs and on private colors.** A change of port interrupts the tunnels as
  well [1]. From 17.18.1 *Full Port Hop* replaces the option, and it is off by default [8].
- **Every core of every Manager and Controller must reach every Validator.** If a firewall opens the
  first port only, routers lose tunnels or management later [1].

### Security of the components

The components sit on the internet in most designs, since the branches must reach them.

| Advisory, 2026 | What | Fixed in |
|---|---|---|
| CVE-2026-20127, February | A stranger joins as a trusted component and becomes administrator. **Used by attackers** [9] | 20.15.4.2, 20.18.2.1 [9] |
| CVE-2026-20182, May | The same effect by another flaw in the login between components. **Used by attackers** [10] | 20.15.5.2, 20.18.2.2, 26.1.1.1 [10] |
| Hardening release, August | Five groups of flaws found by Cisco, up to CVSS 9.9; not known to be used [11] | 20.15.6, 20.18.4, 26.1.2 [11] |

- **Open the tunnel ports only.** Web login, SSH and TCP 830 belong on the management interface,
  behind a VPN or a list of allowed addresses. Hosted components are closed for management by
  default, and you add your own addresses [2].
- **Plan a patch window you can use within days.** There were no workarounds [10], [11].
  In *Cloud*, Cisco patches by itself.
- **Watch for unknown peers.** The advisory shows how to look for control connections, mainly of the
  Manager type, that are not yours [10].

## High availability

| Component | How | Takes over |
|---|---|---|
| Validator | Several behind one DNS name; no contact between them [7] | The router tries the next address |
| Controller | Several, all active and synchronized; each router holds sessions to two [7] | The second is already connected |
| Manager, one node | A cluster of 3 or 6, all active [7] | The others. A cluster survives **one** lost node [1] |
| Manager, whole site | A standby at the second location [1] | Started by an administrator |

- **A cluster is for size, not for safety.** All members stand at one site. Cisco recommends a
  standby beside it [1].
- **Same policy on all Controllers.** Differences lead to faults in the network [7]. Let the
  Manager configure all of them.
- **Groups of Controllers (*affinity*):** give the Controllers of each location a group number, and
  each router a list of groups. Otherwise a router can end up with both sessions at one location
  [1].

**The standby of the Manager**, two ways:

| | Administrator-triggered | Cold standby |
|---|---|---|
| Data | Copied all the time [1] | The last backup |
| Switching | One action in the standby | Start the machines, restore the backup |
| Single Manager | Yes, from 20.5.1 [1] | Yes |
| Not possible with | Small Manager; three medium [5]; three *compute* and three *data* nodes [12] | — |

- **Take the first**; Cisco recommends it too [1].
- **The standby has the same size** as the active system. Count its servers twice.
- **There is no automatic switching.** The network runs on meanwhile, so an hour without the
  Manager is acceptable in most networks.
- **Hosted by Cisco:** no standby Manager. Cisco restores it from the daily snapshot, in the backup
  region if needed; Validator and Controller already run in both regions [2]. Up to a day of
  changes can be lost. After a move to the backup region the Manager has a new public address, so
  firewalls that list it need a change [2].

## Licensing

| Item | Needed for |
|---|---|
| WAN Essentials or WAN Advantage, for each router | The right to run Manager, Controller and Validator on premises is included [4]. What each tier adds is in [secure-router.md](secure-router.md#licensing) |
| *Cloud* add-on, for each router | Hosting by Cisco, shared instance [4] |
| *Cloud Pro* add-on, for each router | Hosting by Cisco, own instance. Choosing between AWS and Azure is a separate order number [4], [13] |
| WAN Advantage on **every** router | Analytics. Otherwise the Manager reports the network as out of compliance, from 20.18 [14] |
| Routing Advantage | Not enough for the SD-WAN; managing such routers from the Manager needs an add-on [4] |

- **The older routers** (Catalyst 8000, ISR, ASR) use DNA licences, which are the only ones the
  Manager shows for them [14].
- **Without contact to Cisco:** the Manager can work with licences offline. Changing to online later
  removes all assignments, and every router has to be assigned again [14].
- **A released licence** is free again after 24 hours or more [14]. Keep a spare for
  replacements.
- **Two gateways in front of the hosted components**, for TACACS+ or syslog, need no licence if
  they carry the tag *Connector*, from 20.15.5 [14].

## Releases

| | Control components | Routers |
|---|---|---|
| Recommended by Cisco, Nov. 12, 2026 | 20.15.6, **20.18.5** [15] | 17.15.6, **17.18.5** [15] |
| Newest | 26.2.x | 26.2.x |

- **From 26.x both sides have the same number.**
- **Take 20.18.5 for production**, and 26.2 only for one of its functions, such as keys safe against
  quantum computers. This is the file's own advice; the tables above are for 26.2, so check those of
  the release you use.
- **Order of an upgrade:** Manager, Validators, Controllers, routers; the Validators and the
  Controllers in two halves with a day between them [1].
- **Routers may lag** by two long-lived releases behind the Manager [16].
- **No way back.** A downgrade of the control components is not supported [12]. Take a snapshot
  and a backup of the database first.

## Zero-touch onboarding

**The portal knows the router, the Manager knows the site** [17]:

1. The order names the company's *Smart Account*. The serial number then appears in Cisco's *Plug
   and Play* portal.
2. In the portal, a profile with the address of the Validator is given to the router, by hand.
3. The Manager takes over the list, by synchronization or as a file.
4. The workflow *Quick Connect*, or the configuration group, gives the router its name, system IP
   and site.
5. The router at the site finds the portal, changes to SD-WAN mode by itself, restarts and joins.

- **A Manager without internet** takes the list as a file. The routers then need a file on a USB
  stick, or a *ZTP server* of your own: one more Validator in this role, with its own certificate,
  and a DNS server that answers for `ztp.cisco.com` [17].
- **Upgrade the ZTP server first,** before the routers get a newer release [17].
- **A Catalyst 8000V** has no serial number from the factory; it starts with a file and a one-time
  password.
- **No secrets encrypted by the Manager in the file** for the USB stick; the router then cannot
  start from it [17].
- **Power off during onboarding** leaves the router on its old software. Upgrade it by hand later
  [17].

**Software for routers** [16]:

- Up to 40 in parallel, as the processor of the Manager allows.
- The routers of one site go one after another, and from 20.18.1 the second one is left alone if
  the first fails. This holds only while the certificates of all routers of the site are valid.

## Configuration and policies

| Object | Holds | For |
|---|---|---|
| *Configuration group* | Building blocks (*feature profiles*): system, WAN side, LAN side, command line | Routers of the same kind, whatever the model; or a pair at one site [8] |
| *Policy group* | Path selection and QoS, firewall, tunnels to a security service, DNS filter | The same routers [18] |
| *Topology* | Who sees whom, for each VPN | The whole network |
| Device template, centralized and localized policy | The older form of all this | Networks that have it already. **Not possible for the 8000 series** |

- **Start with groups.** This is the file's own advice.
- **One or the other:** a router has a configuration group or a device template, and only one
  group [8]. A policy group works only on routers with a configuration group [18].
- **Values that differ from site to site** are variables, filled in by hand or from a CSV file.
- **Routers join a group by tag,** by one rule in each group [8].
- **A pair at one site** is one group with two roles. More than two routers at a site need groups
  of their own [8].
- **Zones must fit exactly:** if the firewall policy names a VPN that a router does not have, the
  deployment to this router fails [18]. Make policy groups by kind of site.
- **Own applications** cannot be used in the guided policy workflow [18].
- **Some functions exist on the command line only.** Put them into the command line profile, so
  that they stay part of the group.

**Before and after a change:**

- *Preview CLI* shows the difference for a router and for the Controllers [18]. Look at it every
  time.
- From 26.1.1 the Manager checks policies against the models before it sends them [18].
- **A router that does not come up with a new device template returns** to its old configuration,
  by default after 5 minutes [19]. Leave this on. The guide describes it for templates; test it
  with groups.
- Firewall policies keep a history of versions, from 20.18.1 [18].
- **In the older form only one centralized policy is active** for the whole network [1]. Every
  change touches all sites.

## Monitoring and troubleshooting

### Features

| Function | What it gives | Limits |
|---|---|---|
| Overview | State of sites, routers, tunnels, lines, applications, licences and certificates [20] | — |
| Health of routers | *Good* below 88 percent of memory and 80 percent of processor [20] | — |
| Application health | Score from 0 to 10: good from 8, poor below 5, for each site and path [20] | IPv4; not for all applications |
| Alarms | Four levels, e-mail and webhook. Alarms that follow from another one are hidden [20] | E-mail leaves from the WAN side |
| *Network-Wide Path Insight* | Real sessions, hop by hop, with the rule and the line chosen at each router [21] | Below |
| *Underlay Measurement and Tracing* | The path in the carrier's network under a tunnel [20] | IPv4 |
| Packet trace and capture, speed test, flow simulation [20], [22] | For one router | The speed test runs on the control processor |
| Reports | Lines, targets missed, applications, firewall; as PDF or CSV [22] | 100 in PDF |
| Audit log | Who changed what | — |

**Limits of *Network-Wide Path Insight*** [21]:

- 2 traces on a router and 10 at the same time in the network; 50 to 100 sessions on a router at
  once.
- TCP and UDP only, in samples; not in the WAN VPN, nor with VPNs joined by route leaking policies
  or with service chains.
- 60 minutes by default, 24 hours at most.
- It can start by itself (*auto-on*) on an event, for up to 30 days. From 17.18.1 the events
  include loss on the WAN, security alarms and packets dropped by the replay check.

### Analytics

*SD-WAN Analytics*, formerly *vAnalytics*, is a service in Cisco's cloud, shown inside the Manager.

| It adds | Detail |
|---|---|
| History | Up to 12 weeks [23] |
| Quality of applications | By site, line and user; Microsoft 365 with data from Microsoft [23] |
| *Predictive Path Recommendations* | Names a better line for an application at a site, from past data. Six applications or lists are included [23] |
| *Bandwidth Forecasting* | Three weeks ahead for a line, from the last 12 weeks [23] |
| Anomalies | Sites and tunnels that differ from their usual values [23] |

- **Recommendations change nothing by themselves.** A person applies one, checks the difference in
  the Manager, and activates it [23].
- **Conditions:** WAN Advantage on every router ([Licensing](#licensing)), and *Cloud Services*
  switched on. It is on from the start in *Cloud*, and can be switched off in *Cloud-Pro*
  [3].
- **Not in Mainland China** ([Who hosts them](#who-hosts-them)).

### Data collection

| Method | Feeds |
|---|---|
| Statistics that the Manager collects from the routers at an interval you set [20] | The Manager |
| Copy to Cisco over HTTPS with TLS 1.3 [23] | Analytics |
| Telemetry on the product | Cisco. On for hosted systems, off for your own servers until *Cloud Services* is switched on [20] |
| REST API, SNMP, NetFlow [20] | Your own systems |

- **What Analytics receives:** router configurations, statistics of interfaces, applications and
  paths, alarms, audit logs, and data of the URL and malware filters [23].
- **Application pages stay empty** until application and flow visibility are on in the policy.
- **In *Cloud*** the application statistics always come from Analytics [3].

### Device support

Routers with IOS XE in controller mode. How old their release may be is in [Releases](#releases).

## AI assistant

### Functions

| Asked | Answer |
|---|---|
| How does a function work, how is it set up? | From the documentation [24] |
| How healthy is the network; which lines or applications had problems in the last day or week? | From the data of Analytics, with a summary and advice [24] |
| Open, show or close a case at Cisco's support | It does this itself [24] |

- **It does not change the network.** Cisco's overview speaks of help with configuration, but
  describes no function that changes one [24].
- **Files cannot be added** to a support case through it [24].

### Data

- **Where it runs:** in Cisco's cloud [24].
- **What it uses:** the data of Analytics ([Data collection](#data-collection)).
- **Which model it uses, what is kept, and whether data trains it:** Cisco's guides do not say. Ask
  before the function is switched on ([Open items](#open-items)).

### Conditions

- *Cloud*, *Cloud-Pro*, or your own servers with internet access and *Cloud Services* switched on
  [24].
- **Analytics** for all questions about the network [24], so WAN Advantage on every router.
- **A support contract,** and a Cisco account with the right to open cases, for the support
  function [24].

## Open items

- **Delay between routers and control components:** the sizing guide sends the reader to the design
  guide [5], and the design guide gives no figure. Ask Cisco when sites are on other continents.
- **Size of a *Cloud* network:** no limit published; only the 800 routers for a move from
  *Cloud-Pro* [3].
- **Time to restore a hosted Manager:** not stated.
- **Overlapping rows:** the sizing table gives two answers for several ranges, such as one or three
  large Managers between 1,000 and 1,500 routers [5]. Cisco's sizing tool on the web replaces
  the table after two more releases [5]; use it for the order.
- **Renewal of certificates in *Cloud-Pro*:** one chapter says that the customer does it and Cisco
  can help on request, another that Cisco does not do it [2]. Plan to do it.
- **AI assistant:** no public statement on the model, the storage and the training was found for
  this product. Those for other Cisco products do not apply to it by themselves.

## References

[1] "Cisco Catalyst SD-WAN Design Guide," Cisco, updated Aug. 21, 2024. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/solutions/CVD/SDWAN/cisco-sdwan-design-guide.html
    (accessed 2026-12-28). Verification: "Components"; "Control Connections"; "Authorized List
    Model"; "Identity"; "Data Plane Privacy and Encryption"; "Transport Locators"; "Color";
    "Bidirectional Forwarding Detection"; "NAT Recommendations"; "OMP Overview"; "Graceful Restart";
    "Firewall Port Considerations" with Tables 2 to 6; "Control Components Deployment" (options A to
    C, on premises, redundancy, clustering, disaster recovery, scaling); "TLOC Extension"; "Tunnel
    Groups"; "Service Side" (BGP, OSPF, EIGRP, VRRP); "Data Center"; "Branches"; "Upgrades";
    "Policies", "Order of Operations"; "Site ID".

[2] "Cisco Catalyst SD-WAN CloudOps Guide," Cisco, updated Sep. 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/knowledge-base/CloudOps/cisco-sdwan-cloudops.html
    (accessed 2026-12-28). Verification: "Types of fabric network"; Table 1 (responsibilities);
    "Cloud solution architectures"; Table 3 (regions); "Migrate an on-premises fabric to the cloud";
    "Cloud-hosted control component deletion conditions"; "Cisco Catalyst SD-WAN SSL certificates
    for control components"; "Access permissions"; "Custom IP prefixes"; "Cisco Catalyst SD-WAN
    disaster recovery guidelines".

[3] "Cisco Catalyst SD-WAN Cloud Guide," Cisco, updated Nov. 19, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/Cloud-Guide/cloud-guide.html
    (accessed 2026-12-28). Verification: "SD-WAN Cloud platform feature differences"; "Create a
    Cloud fabric in the SD-WAN Portal" (release categories); "Statistics collection"; "Migration
    requirements and compatibility for Cloud-Pro to Cloud".

[4] "Cisco 8000 Series Secure Routers WAN and Routing License Feature Matrices," Cisco. [Online].
    Available:
    https://www.cisco.com/c/m/en_us/products/software/wan-routing-licensing-feature-matrix.html
    (accessed 2026-12-28). Verification: "Cisco WAN Essentials and Advantage Feature Set" (VPN
    numbers, topology, regions, security add-ons; "Per-Device Management Add-Ons"; notes 1 and 2);
    "Cisco OS Essentials and Routing Advantage Feature Set", management add-ons.

[5] "Cisco Catalyst SD-WAN Control Components Compatibility Matrix and Recommended Computing
    Resources," Cisco, updated Dec. 9, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/release/notes/compatibility-and-server-recommendations.html
    (accessed 2026-12-28). Verification: Table 1 (hypervisors); "Points to Consider"; the chapter
    for release 26.2.x: Table 4 (sizes), Table 5 (devices, nodes, data, disaster recovery) with its
    notes, the disk formula, Table 8 (Validator), Table 9 (Controller) and the note on tested
    maximums.

[6] "Cisco Catalyst SD-WAN Multi-Region Fabric Configuration Guide, Release 26.x and Later," Cisco,
    updated Oct. 19, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/mrf/mrf-configuration-guide.html
    (accessed 2026-12-28). Verification: "Information About Multi-Region Fabric"; "Supported
    Devices"; "Restrictions for Multi-Region Fabric" with the scale table; "Restrictions for
    Transport Gateways"; "End of support for three types of regions".

[7] "Cisco Catalyst SD-WAN High Availability Configuration Guide, Release 26.x and Later," Cisco,
    updated Oct. 14, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/high-availability/high-availability-guide.html
    (accessed 2026-12-28). Verification: "Data plane high availability"; "Control components
    redundancy"; "Affinity"; "Configure control plane and data plane high availability parameters"
    (BFD multiplier); "Resilient data plane".

[8] "Cisco Catalyst SD-WAN Configuration Groups Reference Guide," Cisco, updated Sep. 28, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/config-groups/configuration-group-guide.html
    (accessed 2026-12-28). Verification: "Overview of Configuration Groups"; "Overview of Dual
    Device Site Configuration"; "Restrictions for Configuration Groups".

[9] "Cisco Catalyst SD-WAN Controller Authentication Bypass Vulnerability," Cisco. [Online].
    Available: https://www.cisco.com/c/en/us/support/docs/csa/cisco-sa-sdwan-rpa-EHchtZk.html
    (accessed 2026-12-28). Verification: the advisory cisco-sa-sdwan-rpa-EHchtZk, CVE-2026-20127:
    "Fixed Releases"; "Exploitation and Public Announcements".

[10] "Cisco Catalyst SD-WAN Controller Authentication Bypass Vulnerability," Cisco. [Online].
    Available: https://www.cisco.com/c/en/us/support/docs/csa/cisco-sa-sdwan-rpa2-v69WY2SW.html
    (accessed 2026-12-28). Verification: the advisory cisco-sa-sdwan-rpa2-v69WY2SW, CVE-2026-20182:
    "Summary"; "Indicators of Compromise"; "Fixed Releases"; "Exploitation and Public
    Announcements".

[11] "Cisco Catalyst SD-WAN Software Security Hardening Release: August 2026," Cisco, updated Aug.
    5, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/support/docs/csa/cisco-sa-hardening-sdwan-faLcR3K.html (accessed
    2026-12-28). Verification: the table of vulnerability classes; "Fixed Releases"; "Exploitation
    and Public Announcements".

[12] "Cisco Catalyst SD-WAN Getting Started Guide, Cisco IOS XE Catalyst SD-WAN Release 17.x,"
    Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/sdwan-xe-gs-book.html
    (accessed 2026-12-28). Verification: "Restrictions for cluster management" (no downgrade);
    "Prerequisites for Cluster Upgrade" (compute and data nodes with disaster recovery).

[13] "Cisco 8000 Series Secure Routers Ordering Guide," Cisco, updated Oct. 9, 2026. [Online].
    Available:
    https://www.cisco.com/c/en/us/products/collateral/networking/sdwan-routers/8000-secure-routers/8000-secure-router-og.html
    (accessed 2026-12-28). Verification: the table of licence numbers (Cisco Hosted Cloud, Cloud Pro
    with cloud provider selected by Cisco or by the customer).

[14] "Cisco Catalyst SD-WAN Licensing Playbook," Cisco, updated July 28, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/licensing/playbook/cisco-catalyst-sdwan-licensing-playbook.html
    (accessed 2026-12-28). Verification: Scenarios 7 (DNA licences), 9 (offline to online), 12
    (release of a licence), 20 (analytics) and 21 (gateway routers).

[15] "Cisco Recommended Catalyst SD-WAN Software Versions for Controllers and WAN Edge Routers,"
    Cisco, updated Nov. 12, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/support/docs/routers/sd-wan/215676-cisco-tac-and-bu-recommended-sd-wan-soft.html
    (accessed 2026-12-28). Verification: the table of recommended releases; "Revision History".

[16] "Cisco Catalyst SD-WAN Upgrade Guide," Cisco, updated Dec. 17, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/upgrade/upgrade-guide.html
    (accessed 2026-12-28). Verification: "Device version compliance"; "Software upgrade workflow
    details".

[17] "Cisco Catalyst SD-WAN Onboarding Guide, Release 26.x and Later," Cisco, updated Oct. 12, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/onboarding/sdwan-onboarding-guide.html
    (accessed 2026-12-28). Verification: "Generic bootstrap configurations process"; "Restrictions
    for on-site bootstrap process"; "Plug and Play onboarding workflow"; "Automatic IP address
    detection"; "Start the enterprise ZTP server"; "Quick Connect Workflow".

[18] "Cisco Catalyst SD-WAN Policy Groups Configuration Guide, Release 26.x and Later," Cisco,
    updated Mar. 10, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/policy-groups/policy-groups-configuration-guide.html
    (accessed 2026-12-28). Verification: "Policy group benefits" (preview); "Restrictions for policy
    groups"; "Restrictions for NGFW policy"; the feature histories (policy validation, version
    management).

[19] "Cisco Catalyst SD-WAN Control Components and Device Management Guide, Release 26.x and Later,"
    Cisco, updated June 9, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/cc-device-mgmt/ctrl-comp-device-mgmt.html
    (accessed 2026-12-28). Verification: "Change the device rollback timer".

[20] "Cisco Catalyst SD-WAN Network Monitoring Guide, Release 26.x and Later," Cisco, updated Oct.
    13, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/network-monitoring/network-monitoring-guide.html
    (accessed 2026-12-28). Verification: "View WAN edge health pane"; "Restrictions for application
    performance and site monitoring"; "Alarm generation and suppression"; "Alarm notifications";
    "Data Collection and Telemetry"; "Flow Simulation"; "Restrictions for underlay measurement and
    tracing services".

[21] "Cisco Catalyst SD-WAN Network-Wide Path Insight User Guide, Releases 26.x and Later," Cisco,
    Apr. 7, 2026. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/nwpi/network-wide-path-insights-user-guide.html
    (accessed 2026-12-28). Verification: "Restrictions for Network-Wide Path Insight" with the table
    of flows; the trace parameters (duration, users); "Create Auto-On Tasks".

[22] "Cisco Catalyst SD-WAN Monitor and Maintain Configuration Guide," Cisco, updated June 24, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/Monitor-And-Maintain/monitor-maintain-book.html
    (accessed 2026-12-28). Verification: "Restrictions for speed test"; the list of reports and
    "Restrictions for Reports".

[23] "Cisco Catalyst SD-WAN Analytics," Cisco, updated Dec. 23, 2025. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/configuration/vAnalytics/vAnalytics-book.html
    (accessed 2026-12-28). Verification: "Overview of Cisco SD-WAN Analytics"; the exported groups
    of metadata; "Predictive Path Recommendations" and "Closed Loop Automation"; "Bandwidth
    Forecasting"; "Anomaly Detection".

[24] "Cisco Catalyst SD-WAN Solution Overview, Release 26.x and Later," Cisco, updated July 6, 2026.
    [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/solution/cisco-catalyst-sd-wan-solution-overview.html
    (accessed 2026-12-28). Verification: "AI Assistant"; "AI Assistant tasks in SD-WAN Manager";
    Table 2 (example scenarios).

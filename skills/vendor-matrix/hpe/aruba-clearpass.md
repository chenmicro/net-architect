# HPE Aruba Networking ClearPass

**Scope: HPE Aruba Networking ClearPass Policy Manager, the NAC server of the Aruba campus, as
documented for ClearPass 6.14**, checked Dec. 23, 2026. It is a RADIUS and TACACS+ server that
authenticates users and devices on wired, wireless and VPN networks of any vendor and assigns their
role [1]. Its Onboard and OnGuard modules provision personal devices and check the endpoint's
posture [2]. HPE now also writes the name as HPE Networking ClearPass [1].

The file covers deployment models, platforms, scale, placement, high availability, licensing, how
policy reaches the network devices, the policy model, and its part of the solution's Security
sections. It follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files). Release 6.14 (May 27, 2026) is
a Long Support Release, supported for at least three years [3].

ClearPass is bought and run apart from Central. A NetConductor fabric takes its roles from ClearPass
or from Central NAC [1], the cloud service in [aruba-central.md](aruba-central.md#security); how to
choose is in [aruba-campus-solution.md](aruba-campus-solution.md#deployment). The mechanisms
(802.1X, MAB, RADIUS) are in [nac.md](../../techniques/nac.md); see the [HPE hub](hpe.md) for other
product lines.

Left out: TACACS+ device administration beyond its licence, the configuration of single partner
integrations, and the retired ClearPass Device Insight service.

## Deployment models

Servers join a cluster with one **publisher**, which holds the writable configuration, and
**subscribers**, which do the work: RADIUS, TACACS+, web login, certificate status [4].

| Deployment | Servers | Use |
|---|---|---|
| Standalone | One | Lab or small site; no redundancy |
| Pair | Publisher and one subscriber, each able to carry the whole load [4] | Most campuses |
| Several subscribers | Publisher, standby publisher and subscribers near the users [4] | Several regions |
| Large | A publisher that takes no logins, and separate servers for Insight, the reporting database [4] | Many guest registrations or onboardings, which all write to the publisher |

- **At most 32 servers in a cluster,** the publisher, the standby and the Insight servers included
  [3].
- **What grows with servers:** authentication and logging. What does not: guest accounts, onboarding
  and reports, because they write to one server [4].
- **Mixing** hardware, virtual and cloud servers in one cluster is supported, with one cloud
  provider only [2].

## Platforms

**Appliances on sale** [1], [2]:

| Appliance | Processor | Memory | Network | Power |
|---|---|---|---|---|
| N1000 (S3N67A) | Atom C3758R, 8 cores | 16 GB | 4 × 1GbE | Single |
| N3000 (S3N66A) | EPYC 9124, 16 cores | 128 GB | 4 × 1GbE | Redundant |
| N3001 (S3N65A) | EPYC 9124, 16 cores | 128 GB | 4 × 10/25GbE; optics bought apart, no 1G optics | Redundant |

There is no appliance between the N1000 and the N3000. For the size between them, use the C2000V.

**Virtual appliances** (one order number, JZ399AAE, for every size [2]), with reserved resources
[3]:

| Size | On a hypervisor | On AWS or Azure |
|---|---|---|
| C1000V | 8 vCPU, 8 GB, 1 TB | 2 vCPU, 8 GB, 1 TB |
| C2000V | 8 vCPU, 16 GB, 1 TB | 4 vCPU, 16 GB, 1 TB |
| C3000V | 24 vCPU, 64 GB, 1.8 TB | 16 vCPU, 64 GB, 1.8 TB |

- **Hypervisors** (6.14) [3]: VMware ESXi 8.0 U3 and 9.0, Hyper-V on Windows Server 2019 to 2025,
  KVM on CentOS Stream 9 and 10 or Ubuntu 24.04 and 26.04, Nutanix AHV, and HPE Morpheus VM
  Essentials from 6.14.1. No nested virtualization.
- **Disk speed decides.** C2000V and C3000V need about 56,900 read and 19,000 write operations a
  second [2]. A shared disk system that only bursts to that is not enough [3].
- **Old appliances.** The C2000 and C3000 cannot run 6.14 [3].

## Scale

Per server (ordering guide, measured on 6.12) [2]:

| | N1000 | C2020 (peer of the C2000V) | C3010 | N3000, N3001 |
|---|---|---|---|---|
| Concurrent sessions | 1,000 | 10,000 | 50,000 | 100,000 |
| EAP-TLS logins a second, Active Directory | 88 | 269 | 489 | 629 |
| PEAP logins a second, Active Directory | 89 | 269 | 477 | 629 |
| Guest self-registrations a second | 7 | 45 | 74 | 74 |
| Onboardings a second | 1 | 2 | 8 | 8 |
| Endpoints profiled | 4,000 | 40,000 | 200,000 | 400,000 |

- **Size for two numbers:** the most sessions at one time, and the most logins in one second, for
  example when a building's power returns.
- **Virtual sizes follow the older hardware:** the C2000V the C2020, the C3000V the C3000 [2]. The
  guide has no measured row for them. HPE sizes 9,000 sessions with redundancy as two C2000V [2].
- **An N1000 does not belong in a large mixed cluster** [2].

## Placement

| Path | Limit |
|---|---|
| Network device to ClearPass | 600 ms round trip [4] |
| Between servers of a cluster | Less than 200 ms round trip, more than 10 Mbps [4] |
| Publisher to subscribers | No address translation between them [4] |

- **600 ms is where logins still work,** not a target: they take 5 to 11 seconds there, and some
  fail at 1,000 ms (tested on 6.4) [7]. Put a server near the users of each region.
- **Zones.** Servers of one zone share the state of the sessions: roles, posture, and what a change
  of authorization needs. Make one zone per region, and point each network device at the servers of
  its own zone [4].
- **Insight.** Guest logins that remember the device (MAC caching) need Insight on at least one
  server. A policy that queries a remote Insight server fails when the WAN link is down [7].

## High availability

ClearPass has no address for the whole cluster. Each part has its own way [4]:

| Function | How it survives | Time |
|---|---|---|
| RADIUS | Each network device lists two servers, or a load balancer | Set on the device |
| Guest and onboarding pages | Virtual IP address between two servers in one Layer 2 network [7], DNS or a load balancer [4] | About 1 second for the virtual address [7] |
| Configuration, new guest accounts | A standby publisher takes over | Waits 10 minutes by default, 5 at least [5], [7]; then ready within moments [5] |

- **While the publisher is down,** subscribers still authenticate from their local copy of the
  configuration [4]. New guest accounts and changes wait, because only the publisher writes them
  [4].
- **Standby publisher.** Off by default. Turn it off before a cluster update, or it may take over by
  mistake [5].
- **When no ClearPass can be reached,** the switches and access points decide; see
  [aruba-campus-solution.md](aruba-campus-solution.md#endpoint-authentication).

## Licensing

Every deployment needs an appliance licence per server and a base licence for the cluster [2]:

| Licence | Counts | Unlocks |
|---|---|---|
| Entry (base) | Endpoints connected now | 802.1X, MAC authentication, web login, guest, OnConnect, programming interfaces |
| Access (base) | Endpoints connected now | Entry, plus TACACS+, profiling, input from Central's Client Insights, partner integrations, and the right to add OnGuard |
| Onboard (added to either) | Users with a valid certificate, however many devices | Certificates for personal devices |
| OnGuard (added to Access only) | Endpoints seen in the last 24 hours | Posture |

- **Choose Access** for a campus that writes policy by type of device. Entry has no profiling. An
  Access Upgrade licence lifts Entry later, but only when the numbers match [2].
- **One base type per cluster.** Access mixed with Entry works as Entry, and perpetual licences
  cannot be mixed with subscriptions [2].
- **Send RADIUS accounting.** Without the stop message an endpoint holds its licence for 24 hours
  [2].
- **Terms:** Entry is perpetual only. Access and Onboard are perpetual or for 1, 3 or 5 years;
  OnGuard perpetual or for 1 or 3 years [1]. Perpetual ones need a support contract for updates [2].
- **Over the limit,** ClearPass warns and keeps working [2].

## How policy reaches the network devices

ClearPass sends a result per session. It does not configure the devices; Central or the operator
does.

| What | How it reaches the device | Works with |
|---|---|---|
| Name of a role, a VLAN, an ACL name | RADIUS attributes; for HPE devices Aruba-User-Role [5] | Any device; the role must exist there |
| The role itself (downloadable user role) | The device fetches the definition from ClearPass after login [5] | AOS-CX; not AOS-10 [5] |
| Cisco downloadable ACL | RADIUS [5] | Cisco devices |
| A change during the session | RADIUS CoA, UDP 3799 [4] | Any device with RFC 5176 |
| VLAN by SNMP (OnConnect) | SNMP write [5] | Wired switches without 802.1X |

- **Prefer role names to downloadable roles.** Access points and gateways cannot use downloadable
  ones, and AOS-CX cannot use them for group policy
  ([aruba-campus-solution.md](aruba-campus-solution.md#wired-policy-enforcement)). Define the roles
  in Central and return only their names.
- **Who writes the role-to-role rules.** Central, not ClearPass
  ([aruba-central.md](aruba-central.md#policy-model)). ClearPass decides who gets which role.

## Policy model

A request passes one **service**, chosen by its attributes, and then these steps [5]:

1. **Authentication:** the methods allowed and the identity stores to ask.
2. **Role mapping:** rules turn attributes of the user, device and session into ClearPass roles.
3. **Posture,** if the service uses it: a token such as Healthy or Quarantine.
4. **Enforcement policy:** rules on roles, posture and time choose the enforcement profiles; a
   default profile applies when nothing matches.

- **Two kinds of role.** The ClearPass role is internal. The role that the switch or gateway knows
  is the one returned by the enforcement profile. Use the same names for both to keep reports
  readable.
- **Default profile.** Make it a denial or a restricted role. It is the answer to every case the
  rules forgot.
- **Test before use.** ClearPass can simulate a request and run a service in monitor mode [1].

## Security

The NAC server's part of the solution's Security sections. What spans products is in
[aruba-campus-solution.md](aruba-campus-solution.md#security).

### Endpoint authentication

**Methods** (6.14) [5], [1]:
- **802.1X:** EAP-TLS, PEAP, EAP-TTLS, EAP-FAST and TEAP.
- **TEAP** joins machine and user authentication, with EAP-TLS or EAP-MSCHAPv2 inside. A change of
  authorization can fail with it; the guide has a workaround, an enforcement profile that sets the
  User-Name [5].
- **MAC authentication,** alone or after a guest login.
- **Without 802.1X (OnConnect):** the switch reports a new MAC address by SNMP, ClearPass scans the
  device and sets the VLAN [5]. Use it only for switches that cannot speak RADIUS for their ports.
- **WPA3-Enterprise 192-bit** from ClearPass 6.8, with EAP-TLS; see
  [aruba-campus-wlan.md](aruba-campus-wlan.md#wlan-security).
- **Keys per device (MPSK).** ClearPass keeps the key of each registered device and returns it at
  MAC authentication [5].

**Identity stores:** Active Directory, LDAP, SQL databases, Microsoft Entra ID, Google and others
[1].

**RadSec (RADIUS over TLS)** on TCP 2083, set per network device [5], [8]:
- **Check the certificate** by name, or by issuer and serial number as RFC 6614 describes [5]. With
  "no authorization checks" any certificate from a trusted authority is accepted.
- **Behind address translation,** enter the translated address as the source [8]. Devices with
  changing addresses can be allowed from anywhere, from 6.11.7; then the certificate check is what
  protects you [8].
- **IPv4 only,** by the 6.14 guide [5]; see [Open items](#open-items).

**After an upgrade to 6.14** [3]: certificates signed with SHA-1 block the upgrade. SHA-1, 3DES, RC4
and RSA keys under 2,048 bits are gone, so check old printers and phones first.

**Other vendors' devices.** ClearPass serves them by standard RADIUS and vendor dictionaries [5],
and is sold for multivendor networks [1]. Guest and posture flows also need CoA and URL redirect on
the device.

### Endpoint identification

- **Profiler** (Access licence) sorts endpoints by category, family and name [5]. Its sources: DHCP,
  HTTP user agent, MAC vendor, SNMP, NetFlow and sFlow, subnet scans, Onboard and OnGuard.
- **Feed it DHCP.** Add ClearPass as a DHCP relay target on the routed interfaces; that alone
  identifies most devices [5].
- **Not for IPv6 networks** [5].
- **NetFlow and sFlow** only add the open ports of a device to its profile; ClearPass does not
  analyse the traffic [5]. It profiles again from them every 24 hours by default, every hour at the
  most, with the Access licence [5].
- **A changed profile** can trigger a CoA by category, family or name [5]. An endpoint that suddenly
  looks like another device is flagged as a conflict [5]. Write a rule that restricts it; that is
  the protection against a copied printer address.
- **How strict the conflict check is** [5]:

  | Setting | Flags a change of |
  |---|---|
  | Low | Category or family |
  | Medium (default) | Category |
  | High | Category, and DHCP attributes or host name |

  A copied address on a device of the same category can therefore pass at the default. Use
  certificates wherever the device supports them.
- **No behaviour analysis of its own.** ClearPass knows what a device is, not whether its traffic is
  normal. That comes from Client Insights ([aruba-central.md](aruba-central.md#threat-containment)),
  a firewall or another security system; ClearPass acts on the result
  ([Threat containment](#threat-containment)).
- **Do not plan on IntroSpect.** The 6.14 guide still describes the link to this older behaviour
  analytics product [5], but HPE no longer sells it [11].
- **With Central,** ClearPass can use Client Insights instead of its own profiler. It receives the
  profile and tags [10], and passes on what Onboard and OnGuard know [5].
  - It needs the Access licence [5].
  - The current Central must be enabled first from the command line, and its categories have other
    names than Classic Central's. Rewrite the rules that match them, or logins fail [4].
  - Setting it up still starts in Classic Central [10].

### Posture

OnGuard checks the endpoint and returns a token: Healthy, Checkup, Transient, Quarantine, Infected
or Unknown. The worst one counts [5].

| Form | Stays on the endpoint | Notes |
|---|---|---|
| Persistent agent | Yes | Can also remediate, and run scripts [5]; needs a graphical desktop [3] |
| Dissolvable agent | No, started from a web page | Needs a graphical desktop; not on KDE [3] |
| Agentless | No, ClearPass logs on to the endpoint | Domain or SSH administrator account [5]; not in FIPS mode [3] |

- **Operating systems** (6.14) [3]: Windows 11 from 23H2, Windows Server 2016 to 2025, macOS 14 to
  27, RHEL 9 and 10, CentOS Stream 9 and 10, Fedora 44, SUSE 15, Ubuntu 22.04 to 26.04. ARM on
  Windows only.
- **Linux is checked less.** The 6.14 guide offers services, antivirus and custom scripts there [5].
  Plan scripts for anything else, disk encryption for example.
- **OnGuard is not an 802.1X client.** The operating system logs in; the agent then reports over
  HTTPS, and ClearPass changes the session.
- **Without an agent:** Nmap or Nessus scans [5], and the compliance state from a device management
  system. In 6.14 Jamf works only as an extension [3].

### Guest and BYOD onboarding

**Guests** (every base licence) [6], [2]:
- **Ways in:** an account made by a receptionist, self-registration with or without a sponsor's
  approval, a social or cloud login, or no credentials at all.
- **MAC caching.** After the first login the device is let in by its MAC address for a time set per
  type of user [5]. Phones that change their address must log in again.
- **The page must be reachable.** Give the switches and gateways the virtual address, not one
  server's.

**Personal devices (Onboard)** [6]:
- **What it does.** The user logs in to a page; the device gets a certificate and the network
  settings, for EAP-TLS.
- **Platforms** (6.14) [3]: Windows 11, macOS 14 to 27, iOS and iPadOS from 15, Android 12 to 17,
  ChromeOS; also Ubuntu [1].
- **Certificates.** Onboard has its own authority, as a root or under yours, with revocation checks.
  The page needs a certificate that devices already trust, in practice a commercial one [6].
- **One SSID or two.** With one, a first login by PEAP leads to the page and the certificate login
  to the network [6]. Two are easier to support; one keeps the air cleaner.
- **Not for company PCs.** HPE points those to group policy [3].

### Threat containment

- **Event-based enforcement.** Firewalls and other systems send syslog; ClearPass matches the event
  to a session and sends a CoA, or changes the port by SNMP [5]. The processing is off until enabled
  on a server [5].
- **Extensions** connect products by their programming interface, CrowdStrike Falcon and Carbon
  Black among them [9].
- **From Central.** A tag from Client Insights can be matched in a rule, so a device whose
  tags change can lose its access ([Endpoint identification](#endpoint-identification)). Whether a
  behaviour alarm sets a tag is in [Open items](#open-items).

## Open items

- **RadSec over IPv6.** The QuickSpecs lists RadSec under IPv6 support [1]; the 6.14 user guide says
  that RadSec does not work over IPv6 networks [5]. Plan IPv4 for it. POC check: add a switch by its
  IPv6 address with RadSec turned on.
- **Behaviour alarms from Central.** ClearPass receives the profile and tags of a client [10]; no
  document read says that a *Network Detection* insight sets a tag. Also in
  [aruba-central.md](aruba-central.md#open-items).
- **Hypervisors.** The QuickSpecs lists KVM on CentOS 7.7 and Ubuntu 18.04 and 20.04 [1], the 6.14
  guide newer ones only [3]. The guide is followed here.
- **Sessions per virtual appliance.** The ordering guide measures hardware only [2]. POC check: load
  a C3000V to its planned sessions and watch the disk.

## References

[1] "HPE Networking ClearPass Policy Manager QuickSpecs," HPE, c05272683, V22, Dec. 14, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.c05272683.html (accessed 2026-12-23). Verification: Overview; Standard Features ("HPE Aruba Networking Central Net Conductor"); Configuration Information, "BTO Models", "Licenses"; Technical Specifications, "Appliances", "Platform", "Framework and Protocol Support", "Supported Identity Stores", "IPv6 Support".

[2] "HPE Aruba Networking ClearPass Policy Manager," ordering guide, HPE, a00136883enw, Rev. 10. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00136883enw (accessed 2026-12-23). Verification: "ClearPass license overview"; "Base license consumption"; "Add-on application licenses"; Tables 1, 3, 10 to 13 and 16; the sizing example; "Frequently asked questions".

[3] "ClearPass 6.14 Installation Guide," HPE Support Center, sd00007984en_us, revised Nov. 11, 2026. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007984en_us (accessed 2026-12-23). Verification: "Long Support or Short Support Release?"; "ClearPass 6.14 Milestones"; "ClearPass 6.14 Deprecated Features"; "Virtual Appliance Requirements"; "Cloud Instance Deployment Requirements"; "ClearPass OnGuard Agent and Agentless OnGuard Requirements"; "ClearPass Onboard Requirements".

[4] "Policy Manager Deployment Guide," ClearPass 6.14, HPE Support Center, sd00007218en_us. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007218en_us (accessed 2026-12-23). Verification: "Firewall Ports Recommended and Required to Be Open"; "Deploying Policy Manager Clusters" (overview, publisher/subscriber model, scaling limitations, round-trip time, zones, large scale deployments); "New Central Integration".

[5] "Policy Manager User Guide," ClearPass 6.14, HPE Support Center, sd00007218en_us. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007218en_us (accessed 2026-12-23). Verification: "TEAP Authentication Method"; "Configure RadSec Settings"; "RadSec Service Options" (note on IPv6); "Aruba Downloadable Role Enforcement Profiles" (note on AOS 10); "Change of Authorization with TEAP"; "Standby Publisher Parameters"; "Policy Manager Profiler" (note on IPv6); "Profiler Conflict Details"; "NetFlow Collector" and "sFlow Collector"; "Conflict Detection Strict Mode" and "Netflow/sFlow Reprofile Interval"; "Adding an Aruba Introspect Endpoint Context Server"; "Device Insight"; "Posture Architecture and Flow"; "ClearPass Linux Universal System Health Validator OnGuard Agent"; "About Agentless OnGuard"; "OnConnect Enforcement Service"; "Event-Based Enforcement Service"; "Guest Authentication with MAC Caching Service Template".

[6] "ClearPass Guest User Guide," ClearPass 6.14, HPE Support Center, sd00007743en_us. [Online]. Available: https://support.hpe.com/hpesc/public/docDisplay?docId=sd00007743en_us (accessed 2026-12-23). Verification: "ClearPass Guest Overview"; "Onboard Deployment Checklist"; "Onboard Feature List"; "Network Requirements for Onboard".

[7] "ClearPass Clustering Design Guidelines," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/clearpass/platform/clustering-design/ (accessed 2026-12-23). Verification: the sections on the standby publisher, virtual IP considerations, round-trip time tests (ClearPass 6.4) and "Insight resilience".

[8] "RadSec," Tech Corner, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/tech-corner/radsec/ (accessed 2026-12-23). Verification: "RadSec in ClearPass"; "RadSec allow all"; "Load balancing RadSec".

[9] "List of active ClearPass Extensions," HPE Networking NAC, Mar. 19, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/clearpass/integrations/clearpass-extension/extensions-list/ (accessed 2026-12-23). Verification: the list.

[10] "Integrating Client Insights with ClearPass Policy Manager," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/integrating-client-insights-with-clearpass-policy-manager.html (accessed 2026-12-23). Verification: "About this task"; steps 1 to 10.

[11] "HPE Aruba Networking IntroSpect User and Entity Behavior Analytics," HPE, a00018425enw, retired document. [Online]. Available: https://www.hpe.com/psnow/doc/a00018425enw (accessed 2026-12-23). Verification: the notice at the top ("obsolete and are no longer available for sale"); it gives no dates.

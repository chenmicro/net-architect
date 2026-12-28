# FortiNAC-F

**Scope: FortiNAC-F 7.6.8, Fortinet's NAC server: it finds and classifies every endpoint, checks its
state and steers it into a VLAN, on Fortinet and other vendors' networks**, checked Dec. 24, 2026. The
file follows the product file layout of
[network-design.md](../../scenarios/network-design.md#product-files).

The solution, and when FortiNAC-F is needed at all, is in
[fortinet-campus-solution.md](fortinet-campus-solution.md#nac). The RADIUS and certificate server is
[FortiAuthenticator](fortiauthenticator.md). The mechanisms are in [nac.md](../../techniques/nac.md);
see the [Fortinet hub](fortinet.md) for other product lines. Left out: VPN clients, OT security
products beyond their connectors, and the older FortiNAC on CentOS, which 7.6 no longer supports
[1].

**Not with FortiOS 8.0 yet.** The release notes for 7.6.8 say that it does not support integration
with FortiOS 8.0.0, and list FortiOS up to 7.2.14, 7.4.13 and 7.6.8 [2]. A campus that needs
FortiNAC-F keeps its FortiGates on FortiOS 7.6 until a later release names 8.0.

## Deployment models

FortiNAC-F stands beside the traffic, not in it. It controls the network by RADIUS, SNMP, SSH and the
programming interfaces of the devices [3].

| Part | Role | Needed |
|---|---|---|
| *CA* (Control and Application) | Everything: database, RADIUS, portal, policies | Always |
| *Manager* | Shared licences and rules for several CAs; builds the N+1 groups | From the second active CA |
| FortiAnalyzer | Long-term reports | Optional [3] |

- **One CA can serve many sites.** Only control traffic crosses the WAN. An outage of the WAN then
  stops new decisions at the site; see [Endpoint authentication](#endpoint-authentication).
- **Two networks on each CA:** port1 for management and RADIUS, port2 for the portal, DHCP and DNS of
  the isolated clients. They must not be in the same network [4].

## Platforms

| Part | Appliance | Virtual machine |
|---|---|---|
| CA | FNC-CA-500F, 600F, 700F | FNC-CAX-VM, one product for all sizes [5] |
| Manager | FNC-M-550F | FNC-MX-VM [5], 24 vCPU and 32 GB [3] |

The virtual machines run on VMware, Hyper-V, KVM, Nutanix and the public clouds [5]. The sizes
are under [Scale](#scale).

## Scale

| Model | Managed endpoints | FortiGates | FortiGates with switches | RADIUS requests a second |
|---|---|---|---|---|
| FNC-CA-500F, or VM with 8 vCPU and 16 GB | 15,000 | 800 | 600 | 800 to 900 |
| FNC-CA-600F, or VM with 24 vCPU and 32 GB | 30,000 | 1,500 | 800 | 1,200 |
| FNC-CA-700F, or VM with 32 vCPU and 96 GB | 50,000 | 3,000 | 1,000 | 1,500 |

All values are from the data sheet [3]. The RADIUS column holds for EAP-TLS, MAC addresses and
PEAP against Active Directory on the appliances; a VM comes close only with the same processors
[3].

- **Manager:** up to 100 CAs for each node and five nodes in a cluster [3]. Standby CAs are not
  counted [3].
- **What is reached first:** endpoints on a campus; FortiGates in a network of many small branches. A
  CA-500F ends at 800 branches with a FortiGate, or 600 if they also have switches.
- **Logins at the start of the day:** 15,000 endpoints that log in within 10 minutes make 25 requests
  a second if each login were one request, and EAP-TLS takes several. The RADIUS limit is far away;
  the delay to the server matters more.
- **More than 50,000 endpoints:** several CAs under a Manager, divided by region.
- **The guide sizes by ports, the data sheet by endpoints** [1], [3]. Take the larger
  result.

## High availability

| | 1+1 | N+1 |
|---|---|---|
| Standby | One for each CA | One for up to five CAs [6] |
| Needs a Manager | No, but recommended: it prevents both units from becoming active [7] | Yes [6] |
| Takes over in | 1 to 5 minutes, from 7.6.3 [7] | About 5 minutes [6] |
| Return to the first unit | By hand [7] | By hand [6] |
| Address | Shared address in one Layer 2 network, or two addresses | Load balancer (FortiADC is the example) or a backup address [6] |

- **Between two sites:** at most 100 ms and at least 4.8 Mbps between the units [7].
- **Minutes, not seconds.** Give the switches the second server address, and set a network for the
  time without a server; see
  [fortinet-campus-solution.md](fortinet-campus-solution.md#endpoint-authentication).
- **Managers** work as a cluster in which all are active, since 7.6.0 [1].

## Licensing

| | Plus | Pro |
|---|---|---|
| Discovery, profiling, RADIUS with EAP, portal, guests, agents, compliance, device management | Yes | Yes |
| Firewall tags for the FortiGate, REST interface | Yes | Yes |
| Events **from** security products, automatic response | No | Yes |

Source: [5].

- **Buy Plus unless firewalls shall trigger a quarantine.** The FortiGate can quarantine by itself
  without FortiNAC ([Threat containment](fortinet-campus-solution.md#threat-containment)).
- **Counted: endpoints online at the same time,** phones, printers and servers included. Unknown
  devices, switches and access points are not counted [1].
- **Packs** of 100, 1,000, 10,000 and 50,000 endpoints, perpetual or by subscription. Perpetual ones
  need FortiCare for the same number [5]. The appliance or VM and its support are bought apart,
  also for the standby unit [5].
- **Too many endpoints:** no new device can register and **policies are no longer applied**;
  registered devices keep their access [1]. Alarms come at 75, 95 and 100 percent [1].
- **With a Manager,** all CAs draw from one pool [1].

## How policy reaches the network devices

| Device | FortiNAC learns of a client by | It sets |
|---|---|---|
| FortiSwitch under a FortiGate | RADIUS, SNMP or syslog, then reads tables from the FortiGate [8] | VLAN, through the FortiGate's interface or by RADIUS [8] |
| FortiAP | RADIUS [9] | VLAN by RADIUS; a disconnect message for a change [9] |
| FortiGate policy | — | A tag for the client's address [10] |
| Cisco switch | RADIUS, SNMP | VLAN; downloadable ACL from 7.6.8 [11] |
| Other vendors | RADIUS, SNMP, or RADIUS alone from 7.6.7 [12] | VLAN, commands by CLI, RADIUS attributes |

**FortiSwitch and FortiAP:**
- **RADIUS or not?** Without it, FortiNAC changes the port's VLAN after it has seen the device.
  Fortinet names RADIUS as faster and able to give each device behind one port its own VLAN, but also
  as a single point of failure [8]. Choose RADIUS, with a second unit.
- **VLANs only on FortiSwitch.** FortiNAC cannot send CLI commands to a FortiGate or FortiSwitch
  [8]. Finer rules go into the firewall policy by tag.
- **Switches and access points of one FortiGate** need two different RADIUS server entries [8].
- **Several FortiGates:** each switch needs a unique address that FortiNAC can reach [8].
- **Set `mac-retention-period 0`** on the FortiGate. By default it remembers a device for 24 hours
  after it has left [8].
- **Wired ports of access points** are not supported [9].
- **Access:** from FortiOS 7.4.8 and 7.6.4 only with an API token [2].

**Tags for the firewall.** Two ways; use only one of them [10]:

| | Single sign-on tag | Dynamic address tag |
|---|---|---|
| FortiNAC in the Security Fabric | No | Yes, authorized at the root FortiGate |
| Used in a policy as | Source user | Source or destination address |

- **One source of user names for each address.** The FortiGate keeps the last message, so another
  single sign-on agent for the same clients overwrites the tag [8].
- **After a failover,** old dynamic addresses can stay on the FortiGate and allow access that was not
  intended (826653, open in 7.6.8) [2]. Prefer the single sign-on tag, or clear them by hand.

**Other vendors.** Fortinet publishes integration guides for Cisco, Aruba, Extreme, Huawei, Juniper
Mist, Meraki, Ruckus and Arista among others [13]. The data sheet speaks of more than 2,000
models of 90 vendors [3]. Ask for the exact model and release.

## Policy model

**First the state of the device, then the policy.**

| State | Goes to |
|---|---|
| Unknown (*rogue*) | Registration VLAN |
| Known, failed a check (*at risk*) | Remediation (quarantine) VLAN |
| User must log in | Authentication VLAN |
| Disabled | Dead End VLAN |
| Known and in order | The first matching network access policy |

Source: [1], [4]. One common isolation VLAN for all four is possible [4].

- **A policy has two parts** [1]: a *user/host profile* (who or what by group and attribute,
  where by port or SSID, when) and a *network access configuration* (VLAN, CLI commands or tag).
- **First match wins.** Without a match, the device gets the default VLAN of the port [1], so end
  the list with a rule for everybody.
- **Logical networks** give one name to VLANs that have different numbers on each switch [1].
- **Name the ports, not the switch.** With FortiSwitch a rule must use a group of ports; a group that
  names the switch does not match [1].
- **The new way of assigning settings.** From 7.6.7, *configuration selectors* replace the settings
  stored with each device. New installations use them. In an upgraded one, turning off the global
  *legacy mode* cannot be undone [12]. Move device by device first.

**Rollout:**
1. Add the switches and let FortiNAC watch. It controls no port until that port is in an enforcement
   group [14].
2. Register company devices from device management and build the profiling rules.
3. Clear the list of unknown devices. Each one left is isolated when enforcement starts [14].
4. Compare current and default VLAN of every port; where they differ, the port changes at the start
   [14].
5. Enforce by groups of ports, building by building.

## Security

This product's part of the solution's Security sections. What spans products is in
[fortinet-campus-solution.md](fortinet-campus-solution.md#security).

### Endpoint authentication

**RADIUS modes,** chosen for each device [1]: *local*, where FortiNAC ends EAP itself, or
*proxy*, where it passes 802.1X on to another server, such as FortiAuthenticator, and adds the VLAN.

| Method in local mode | Notes |
|---|---|
| EAP-TLS | OCSP possible. *Soft fail* accepts a certificate when the OCSP server is silent [1] |
| PEAP, EAP-TTLS | MSCHAPv2 against Active Directory, by joining the domain (*Winbind*) [1] |
| TEAP | From 7.6.0. Computer and user, each by certificate or MSCHAPv2 [1] |
| MAC address | Fortinet warns not to use it as the only method for access [1] |

- **TEAP trap:** if both logins are required, a computer without a user is refused (1185257, open in
  7.6.8) [2]. It then has no network before login. Make the user login optional.
- **RADIUS faults open in 7.6.8** [2]:

| Fault | Number | Workaround |
|---|---|---|
| The RADIUS server stops and must be restarted | 1330798 | None named |
| Requests are refused by timeout now and then | 1289946 | Point the directory search to the units that hold users and computers |
| Memory fills after a FortiGate is upgraded to FortiOS 7.6.7 | 1309285 | None named |

  Test RADIUS under the load of a morning login, and the failover, before the rollout.
- **eduroam:** as visitor and home site, with up to eight national servers from 7.6.8 [1].

### Endpoint identification

- **Profiling rules** run in order over unknown devices, until one fits [1]. They are off at
  first, and register nothing until told to [1].
- **Methods** [1]:

| Kind | Methods |
|---|---|
| Passive | MAC vendor, DHCP fingerprint, RADIUS request, traffic (NetFlow or FortiGate sessions), location, address range |
| Active, without login | TCP and UDP ports, Nmap, HTTP, ONVIF for cameras |
| Active, with login | SNMP, SSH, Telnet, WinRM, WMI |
| Cloud | FortiGuard IoT service, included in the support contract |

- **Order the rules by cost:** MAC vendor first, then DHCP, active scans last [1]. If a value is
  missing, the whole evaluation stops at that rule [1]. So with fixed addresses, put DHCP rules
  at the end.
- **DHCP must be seen:** enter port1 as a second relay target on the gateways [1].
- **Protection against a copied address:** *Confirm Rule on Connect*, or at an interval, checks a
  known device against its rule again and can disable it [1]. It is an option; turn it on for
  every rule that gives access by address. Combine two methods, never the MAC vendor alone.
- **Changing Wi-Fi addresses:** from 7.6.8 the portal recognizes a returning browser by a cookie
  [1]. It does not help with 802.1X or devices without a browser.
- **Docking stations and USB adapters:** the address belongs to the adapter. Only the permanent agent
  tells FortiNAC that it moved to another computer [1].

### Posture

FortiNAC-F is the only product of the solution with checks of its own.

| Agent | Stays on the device | Systems | Use |
|---|---|---|---|
| *Persistent Agent* | Yes | Windows, macOS, Linux | Company computers |
| *Dissolvable Agent* | Until the check is passed | Windows, macOS, Linux | Visitors, contractors |
| *Passive Agent* | No, started at the domain login | Windows | Domain computers without an installation |
| *Mobile Agent* | Yes | Android | Finds rooted devices |

Source: [1].

- **What is checked:** virus scanner, system version, hotfixes, and custom checks of files, registry,
  processes [1].
- **Failure:** warn only, give some days of delay, or move to the remediation VLAN [1]. Begin
  with *Audit Only*.
- **Certificate:** both main agents need one from a known authority on FortiNAC, not a self-signed one
  [1].
- **Compliance from others:** Intune, Jamf, Workspace ONE (AirWatch), Google and more, and FortiClient
  EMS [1]. EMS delivers only yes or no, by vulnerability, not the reason [15].
- **Not at every connection.** *Revalidate on Connect* is off by default, since it can overload the
  device management; Fortinet suggests one poll a day [1]. A lost device then stays "compliant"
  for up to a day.

### Guest and BYOD onboarding

- **Guests:** accounts by a sponsor, self-registration with approval, a kiosk, bulk accounts for
  events [1]. For wired and wireless guests alike, since both are led into an isolation VLAN.
- **Each guest takes a licence** while online [1].
- **Personal devices:** the portal registers them to a user and can install the Wi-Fi settings
  (*EasyConnect*) [1].
- **Known faults in 7.6.8** [2]: the portal is slow on first access (1164322), approval mails to
  sponsors are marked as phishing (1171477), and kiosk pages cannot be edited (1168135).

### Threat containment

- **Inward (Pro):** FortiGate through FortiAnalyzer, or another vendor's product, sends an event by
  syslog. A *security rule* matches event and user/host profile [1], [16].
- **Actions:** disable the host or the port, mark it *at risk*, change its role, message to user or
  administrator, a script; each can be undone after a time [1].
- **From the FortiGate directly:** an automation in the Security Fabric can call *Quarantine via
  FortiNAC* [1].
- **"At risk" acts at the next connection** [1]. For an immediate effect, disable the host.
- **Traffic must be decrypted** at the FortiGate for most detections; Fortinet lists deep inspection
  as a requirement [16].

## AI assistant

### Functions

*FortiAI Assist*, from FortiNAC-F 7.6.7, answers questions about hosts, users, devices, alarms and
policies through the programming interface of FortiNAC [1]. Off by default.

### Data

**The customer chooses the model, and it can run on site:** any service with the interface of OpenAI,
among them Azure OpenAI, and Ollama or vLLM on a server of your own [1]. Questions and the data
for the answer, with hosts and users, go to that service. The guide mentions no masking [1], so
prefer a model on site.

### Conditions

*PLUS* licence or higher, and an active CA [1]. A server for the customer's own assistant (MCP)
is a beta in 7.6.8, off by default [1].

## Open items

- **FortiOS 8.0.** No date for support was found. The 7.6.8 notes mention separate images "used by
  FortiNAC 8.0" [2], which is not released on Dec. 24, 2026. Ask Fortinet before planning a new
  site.
- **FortiOS 7.6.8.** The release notes list it as supported [2]. The compatibility table for the
  programming interface covers an earlier build and rates FortiOS 7.6.5 to 7.6.7 as partial [17].
  Test session polling, which profiling by traffic needs.
- **Per-user filters on FortiSwitch.** The switch takes `NAS-Filter-Rule`; the FortiNAC guides
  describe downloadable ACLs for Cisco only [11]. Test with a RADIUS attribute group.
- **Behaviour of a port without FortiNAC** in the mode without RADIUS: not described. Test whether the
  last VLAN stays.

## References

[1] "FortiNAC F 7.6.8 Administration Guide," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/administration-guide (accessed
    2026-12-24). Verification: "What's new"; "Performance Sizing and Capacity"; "Licenses";
    "Guests & Contractors"; "USB/Thunderbolt external Ethernet adapters"; "Profiled devices";
    "Device profiling rules"; "RADIUS" (MAB warning, local server, TEAP, proxy); "Logical
    networks"; "User/host profiles"; "Network access"; "Endpoint compliance"; "Agent overview";
    "Supplicant EasyConnect"; "Cookie-based MAC correlation"; "Security Incidents"; "MDM Servers";
    "Security Fabric Connection"; "FortiAI Assist".

[2] "FortiNAC F 7.6.8 Release Notes," Fortinet, Nov. 12, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.8/release-notes (accessed 2026-12-24).
    Verification: "Product integration and support" (FortiOS); "Upgrade Requirements"; "Existing
    known issues" by number; "What's new" (images for FortiNAC 8.0).

[3] "FortiNAC," data sheet, Fortinet, FNC-DAT-R30-20260918, Sep. 18, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortinac.pdf (accessed
    2026-12-24). Verification: "Deployment Options"; "Centralized Architecture"; "Third Party
    Ecosystem Integration"; "Hardware Server Sizing"; "VM Server Resource Sizing"; "Performance
    and Scalability".

[4] "FortiNAC F 7.6.0 Deployment Guide," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/fortinac-deployment-guide (accessed
    2026-12-24). Verification: port1 and port2; Appendix, "FortiNAC Isolation VLANs".

[5] "FortiNAC," ordering guide, Fortinet, FNAC-OG-R19-20260720, July 20, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortinac.pdf
    (accessed 2026-12-24). Verification: "License Package" (table PLUS and PRO); "Ordering
    Information" and its notes; "Bill of Material Exercises" (standby units).

[6] "FortiNAC F 7.6.0 N+1 Failover Group and Load Balancing," Fortinet, PDF dated Feb. 14, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/n-1-failover-group-and-load-balancing
    (accessed 2026-12-24). Verification: "What is N+1 High Availability"; "Add a Primary CA" (five
    primary servers); "Reactivate Standby Primary CA"; options 1 and 2.

[7] "FortiNAC F 7.x High Availability: FortiNAC-OS," Fortinet, PDF dated Sep. 26, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortinac-f/7.6.0/high-availability-fortinac-os
    (accessed 2026-12-24). Verification: "What it Does" (failover times); "Considerations";
    "FortiNAC Manager"; "Where to Install the Secondary Server" (latency, bandwidth);
    "Configuration Options".

[8] "FortiNAC F 7.x FortiSwitch FortiLink Integration Guide," Fortinet, Dec. 12, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/fortiswitch-fortilink-integration
    (accessed 2026-12-24). Verification: "Endpoint Connectivity Notification Methods"; "Control";
    "Device Support Methods"; "Requirements"; "Limitations"; "Considerations"; "Switch-controller
    global settings".

[9] "FortiNAC F 7.x FortiAP Integration Guide," Fortinet, PDF dated Feb. 13, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortinac-f/7.6.0/fortiap-integration (accessed
    2026-12-24). Verification: "Control" (wired interfaces); "Device Support Methods".

[10] "FortiNAC F 7.x Security Fabric/SSO Integration," Fortinet, PDF dated Feb. 13, 2026.
    [Online]. Available: https://docs.fortinet.com/document/fortinac-f/7.6.0/security-fabric-sso
    (accessed 2026-12-24). Verification: "Overview" (table of the two methods); "Considerations".

[11] "FortiNAC F 7.6.8 Downloadable ACLs Cookbook," Fortinet, Nov. 3, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.8/downloadable-acls (accessed 2026-12-24).
    Verification: "Overview"; "Prerequisites" (Cisco switches).

[12] "FortiNAC F 7.6.8 Support for Radius Only Device Guide," Fortinet, Nov. 3, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortinac-f/7.6.7/support-for-radius-only-devices
    (accessed 2026-12-24). Verification: "Overview"; "Legacy Mode"; "Step-by-Step Migration
    Guide".

[13] "FortiNAC-F," document list, Fortinet. [Online]. Available:
    https://docs.fortinet.com/product/fortinac-f (accessed 2026-12-24). Verification: integration
    guides by vendor.

[14] "FortiNAC F 7.x Enable Enforcement (Go Live)," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/enable-enforcement-go-live-on-wired-network
    (accessed 2026-12-24). Verification: "Review Go Live Checklist"; "Enable Enforcement".

[15] "FortiNAC F 7.x FortiClient EMS Integration," Fortinet, May 16, 2025. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/forticlient-ems-integration (accessed
    2026-12-24). Verification: "How it Works"; "Considerations".

[16] "FortiNAC F 7.x Security Incidents," Fortinet, May 7, 2025. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/configure-security-incidents (accessed
    2026-12-24). Verification: "Overview"; "Requirements" (deep inspection).

[17] "FortiNAC-F FortiOS API Compatibility Matrix," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortinac-f/7.6.0/fortios-api-compatibility-matrix (accessed
    2026-12-24). Verification: "Scope and support limitations"; "FortiOS 7.6"; "Compatibility
    notes" (partial compatibility, session polling).

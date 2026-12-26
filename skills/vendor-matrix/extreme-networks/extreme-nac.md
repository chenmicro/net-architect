# Extreme Platform ONE Security and ExtremeControl

**Scope: the NAC of the Extreme Networks campus in its two forms: Extreme Platform ONE Security
26.11.10 in the cloud, and ExtremeControl 26.11.11 on the site**, checked Dec. 24, 2026. One
subscription covers both, so one file does too. The file follows the product file layout of
[network-design.md](../../scenarios/network-design.md#product-files).

The solution is in [extreme-campus-solution.md](extreme-campus-solution.md), and the management of
ExtremeControl in [site-engine.md](site-engine.md). The mechanisms (802.1X, MAB, RADIUS, RadSec) are
in [nac.md](../../techniques/nac.md); see the [Extreme Networks hub](extreme-networks.md) for other
product lines. Left out: application access for remote users (Universal ZTNA), except its
subscription.

## Deployment models

| | Platform ONE Security | ExtremeControl | Both |
|---|---|---|---|
| Runs | In Extreme's cloud | On engines at the site | By site |
| Managed from | Platform ONE | Site Engine [1] | Each its own |
| Without internet access | No | Yes, with Site Engine in air gap mode [2] | — |
| Subscription | Secure or Secure Plus | The same [3] | The same, moved between sites as needed [3] |

- **Choose the cloud** where clients have certificates or can get them, and the internet connection
  is reliable.
- **Choose ExtremeControl** for any of these: PEAP with Windows passwords, TEAP, rules by detected
  device type, wired guests with a portal, or full policy without the internet. It needs servers on
  the site.
- **One view, two policies.** With Site Engine in connected mode, Platform ONE Security shows the
  ExtremeControl engines, their clients and rules. It cannot change them [1].

## Platforms

- **ExtremeControl engines** are virtual machines on VMware, Hyper-V or Nutanix, or run on UCP 2130C
  and 3150C appliances. A 3150C holds two [4].
- **They need a Site Engine** of size Medium or larger [4].

## Scale

**Endpoints per ExtremeControl engine** (26.11.11) [4]:

| Size | Cores, memory | With captive portal | Without |
|---|---|---|---|
| Small | 8, 12 GB | Not supported | 3,000 |
| Medium | 16, 16 GB | 6,000 | 6,000 |
| Enterprise | 16, 32 GB | 9,000 | 12,000 |
| Large Enterprise, UCP 2130C, each engine on a UCP 3150C | 20, 48 GB | 12,000 | 24,000 |

One Site Engine manages up to 200,000 NAC endpoints [4].

## High availability

- **Platform ONE Security** runs in Extreme's cloud. On the site, up to two RadSec Proxies can be
  entered in a switch profile [1]; what they do alone is in [Endpoint
  authentication](#endpoint-authentication).
- **ExtremeControl:** every switch gets a primary and a secondary engine. The secondary answers only
  when the primary is lost. To share the load, make each engine primary for half of the switches
  [2]. Size each to carry all of them.

## Licensing

| Subscription | Order number | Sold per | Gives |
|---|---|---|---|
| Secure | EP1-SEC-S-C-250, -1K, -10K, -100K | 250, 1,000, 10,000 or 100,000 endpoints [5] | NAC in the cloud, on the site or both, with a certificate authority [3] |
| Secure Plus | EP1-SECPLUS-S-C-50 | 50 endpoints and 50 remote users [5] | Secure, plus application access for remote users [3] |

- **Campus NAC needs Secure only.**
- **One active device takes one licence** in the cloud, whether it logs in by 802.1X or by MAC
  address, until 24 hours after it was last active [1]. Count printers, phones and cameras too.
- **No double counting.** Endpoints that Platform ONE Security learns from ExtremeControl take
  nothing from the cloud pool [1].
- **Too many endpoints** bring a warning in the portal that stays until it is solved [1]. The guide
  names no blocking of logins.
- **Each ExtremeControl engine also takes a Tier A subscription** [2].
- **On-premises:** in connected mode the endpoint licences come from the cloud account and can be
  divided between Site Engines; in air gap mode they come from the licence file [2].

**Older subscriptions** [3]:

| Older | Last order | Ends | Replaced by |
|---|---|---|---|
| XIQ-NAC (ExtremeControl) | Mar. 31, 2027 | Mar. 31, 2028 | Secure |
| XC-SUI (cloud NAC, per user) | Mar. 31, 2027 | Mar. 31, 2028 | Secure |
| XC-SPUI (with Universal ZTNA) | Mar. 31, 2027 | Mar. 31, 2028 | Secure Plus |

- **Only the subscriptions end, not the products** [3].
- **Recount when moving from SUI or SPUI.** The older ones count five devices with MAC
  authentication as one licence; the new ones count each [1]. A site with many IoT devices needs
  more.
- **Quote the new subscriptions now.** An older one bought today loses support on Mar. 31, 2028.

## How policy reaches the network devices

The NAC answers each login with RADIUS attributes. What they hold depends on the operating system of
the device:

| Device | Prepared beforehand | Sent at each login |
|---|---|---|
| Switch Engine, managed by Platform ONE | Roles and rules, written by Platform ONE Security [1] | The name of the role |
| Switch Engine, *locally managed* | Nothing | The rules, as a dynamic ACL [1] |
| Fabric Engine | Nothing | VLAN, I-SID and the rules, as a dynamic ACL [1] |
| Access point under Platform ONE | A user profile for each policy [1] | `Filter-Id`, the name of the policy [1] |
| Another vendor's device | A RADIUS template: Cisco, HP and Aruba ones exist, to be cloned and changed [1] | VLAN and dynamic ACL, by the vendor's own attributes [1] |

- **Transport to the cloud.** RadSec, over TLS on TCP 2083 [1]. Extreme's Universal switches and
  access points speak it themselves, which Extreme calls best practice [1].
- **RadSec Proxy.** A virtual machine or Ubuntu package on the site, for devices without RadSec [1].
  It is also the only part that works without the cloud; see [Endpoint
  authentication](#endpoint-authentication).
- **Minimum software:** Switch Engine 33.4, Fabric Engine 9.3 [1].
- **On-premises:** ExtremeControl returns the role name to Switch Engine and per-user ACLs to Fabric
  Engine; see [site-engine.md](site-engine.md#policy-model). It can set up RADIUS on the switches
  and give them their RadSec certificates [2]. RadSec cannot use the certificate that ExtremeControl
  creates for itself; load one from your own authority [2]. Without policy roles it returns a VLAN
  only, which does not suit clients with fixed addresses [2].

## Policy model

| | Platform ONE Security | ExtremeControl |
|---|---|---|
| A rule matches | User group, device group, place (site, building, floor, switch, access point, SSID), time, login method, certificate field, compliance [1] | Login method, user group, end-system group, device type, location, time [2] |
| Conditions combine by | AND and OR [1] | AND between the kinds, and among several groups of users or of end-systems [2] |
| A rule gives | VLAN, I-SID, tagged VLANs, allowed and denied services [1] | A profile with up to four policies: accept, quarantine, failsafe, assessment [2] |
| Order | Top to bottom, first match [1] | The order of the list, down to a catch-all rule [1] |
| Test before use | *Network Policy Evaluation*, for one set of inputs [1] | *Configuration Evaluation Wizard* [2] |

- **Two kinds of policy in the cloud.** A *network policy* covers the network only. A *hybrid
  policy* adds applications for remote users. For a campus, use network policies.
- **Rules name addresses, not groups.** A *network service* is an address, a protocol and ports [1].
  Keep them few, for the reasons in
  [extreme-campus-solution.md](extreme-campus-solution.md#wired-policy-enforcement).
- **An access point needs *AP Aware*** in its policy, or the switch also asks for every wireless
  client behind it [1].
- **SSIDs must be *managed*.** Otherwise no policy can name them [1].
- **ExtremeControl's failsafe policy** applies when the engine cannot find the address of a device
  [2]. It does not help when the engine itself is down.
- **No monitor mode is described** in either product. Start with a last rule that lets everybody in,
  and read the client list before narrowing it.

## Security

This product's part of the solution's Security sections. What spans products is in
[extreme-campus-solution.md](extreme-campus-solution.md#security).

### Endpoint authentication

| Method | Platform ONE Security [1] | ExtremeControl [2] |
|---|---|---|
| EAP-TLS | Yes | Yes; SHA-1 certificates are refused |
| EAP-TTLS with PAP | Yes | Yes |
| PEAP with MSCHAPv2 | **No** | Yes, against Active Directory or local users |
| TEAP, computer and user together | No | Yes, with certificates or MSCHAPv2 for each |
| MAC address | Yes; from access points with PAP only [6] | Yes |
| Key per device (PPSK) | **No**, and not on the same SSID [1] | Not described |

- **Windows password logins need ExtremeControl.** The cloud NAC names EAP-TLS, EAP-TTLS and MAC
  addresses as its only methods [1]. Plan certificates for a cloud design.
- **Passwords and multi-factor login** do not go together. For EAP-TTLS with Entra ID or Okta, the
  guide creates an application of its own without the second factor [1]. This is one more reason for
  certificates.
- **Active Directory passwords:** ExtremeControl joins the domain and uses NTLM. A domain that
  allows only NTLMv2 needs a special setting or a proxy to Microsoft NPS [2].
- **A Windows computer signed in to Entra ID** can also be recognized by its login token (*Primary
  Refresh Token*), through Extreme's agent on Windows 11 [1]. The device starts in a guest network
  that must reach Microsoft and Extreme. If a proxy there answers `graph.microsoft.com` with a block
  page, all these devices are logged out [1].

**Certificates from Platform ONE Security** [1]:

| Way | Devices |
|---|---|
| Intune, by SCEP | Windows, macOS |
| Jamf, by SCEP | macOS, iPhone, iPad |
| Extreme's agent | Windows, Ubuntu, macOS; iOS, Android and ChromeOS with a manual step |
| Portal for the user (*self-enrollment*) | Any that can load a certificate |

- **Renewal** is automatic on desktops with the agent only, 30 days before the end [1].
- **A certificate without an e-mail address** as its name still gets in if the policy allows any
  user [1]. Write policies on groups.

**When the cloud cannot be reached:**

| | What still works |
|---|---|
| Devices with native RadSec | No new login at the NAC. What the port does is in [campus-switch.md](campus-switch.md#endpoint-authentication) |
| Devices behind a RadSec Proxy with *local authentication* | Up to 100 local users, by EAP-TTLS, and MAC addresses [1] |

- **The proxy needs up to 5 minutes** to notice the loss [1]. Users of the company directory cannot
  log in meanwhile, and compliance is not checked [1].
- **Choose per site.** A site that must admit printers, phones and scanners during an outage needs
  the proxy, two of them for redundancy, although Extreme prefers native RadSec.
- **Session time.** Extreme recommends 3,600 seconds [1]. An outage of one hour then concerns every
  client; set a longer time where the switch does not keep sessions.
- **On-premises:** give each switch a primary and a secondary engine ([High
  availability](#high-availability)).

**Visitors of a federation.** eduroam needs a RadSec Proxy, which the national servers reach on UDP
3812 [1].

### Endpoint identification

| | Platform ONE Security | ExtremeControl |
|---|---|---|
| Learns the type from | MAC vendor, device management; the client list shows type and system [1] | DHCP fingerprints and MAC vendor [2] |
| Type usable in a rule | Not clearly; see [Open items](#open-items) | Yes, as a device type group [2] |
| Lists of devices | Single addresses, vendor prefixes, up to 10,000 per import [1] | End-system groups [2] |
| Copied MAC address | No check described | A rule on address and type together; an alarm when the type changes; *MAC Lock* to one switch or port [2] |

- **ExtremeControl must see DHCP.** Add its address as a second DHCP relay target on the user
  gateways [2].
- **Use broad types.** Extreme says that a type found without an assessment is less reliable, so
  rules should rest on families such as Windows or printers [2].
- **With the cloud NAC,** give devices that log in by address a narrow policy, and accept each only
  at its own site.

### Posture

**Neither product checks the endpoint itself for network access today.**

- **Platform ONE Security** can demand that device management calls the device compliant (Intune,
  Jamf, Google Workspace) [1]. Its own checks (virus scanner, system version) apply to application
  access for remote users only [1].
- **ExtremeControl** still has assessment by agent and by scan in its guide, but both have had no
  software maintenance since Sep. 30, 2023 [4]. Do not design with them.
- **ExtremeControl with Intune or Workspace ONE:** Site Engine fetches the list of devices that are
  not compliant, puts them in a group and starts a new login [2]. For Workspace ONE it asks every 30
  minutes by default [2]. Intune needs EAP-TLS with the Intune ID in the certificate, and Site
  Engine needs internet access [2], so not in an air gap.
- **How soon the cloud NAC acts** on a change of compliance is not stated; count on the next login.

### Guest and BYOD onboarding

- **Guests in the cloud design** are handled by Platform ONE Networking, not by this product
  ([campus-wlan.md](campus-wlan.md#guest-and-byod-onboarding)). An SSID uses one or the other [1].
- **Guests with ExtremeControl:** a portal on the engine, with registration, sponsor, codes by SMS
  or mail, social accounts and printed vouchers [2]. It serves wired guests too. *Secure Guest
  Access* gives the guest a name and password for an encrypted SSID (PEAP) [2].
- **Size for the portal.** It halves the capacity of a Large Enterprise engine, and small engines do
  not support it ([Scale](#scale)).
- **Personal devices:** the option *BYOD* on a managed SSID lets Extreme's agent install the
  certificate and the Wi-Fi profile [1]. Without the agent, use the portal for certificates.

### Threat containment

| | Platform ONE Security | ExtremeControl |
|---|---|---|
| Block by hand | User or device to the block list; it can then no longer log in [1] | The blocked list, an end-system group [2] |
| Take effect at once | *Reauthenticate* on the client [1] | Reauthentication; the group alone acts at the next login [2] |
| By itself | When compliance is part of the rule | When Intune or Workspace ONE reports the device [2] |
| Tells others | Alerts by mail and webhook [1] | Syslog to a SIEM, mail, SNMP trap or a script, on any event [2]; Microsoft Sentinel [2] |

- **From firewalls:** neither guide describes a firewall that quarantines a client. With
  ExtremeControl this would be a project on its programming interface.
- **Clients of ExtremeControl** cannot be blocked from the cloud, only logged in again [1].

## Open items

- **Change of authorization over native RadSec.** The guide describes CoA from the RadSec Proxy to
  the devices behind it [1], not for switches and access points connected directly. Test it: change
  a policy, choose *Reauthenticate*, and see whether the client moves without unplugging it.
- **Rules by device type in the cloud.** The guide gives "Device Type = iPhone" as an example and
  lists the type as an attribute to match, but its device groups are made of addresses and vendor
  prefixes only [1]. Ask for a demonstration where profiling is required.
- **Loss of the whole region.** No statement on a second RADIUS address in another data center was
  found. Ask Extreme before a site without a RadSec Proxy depends on it.
- **Scale of Platform ONE Security.** No figure for endpoints or logins per second was found.

## References

[1] "Extreme Platform ONE Security v26.11.10 User Guide: Identity-Based Secure Access Configuration
    and Integration," 9041338-00 Rev AD, Extreme Networks, PDF modified Dec. 15, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme%20Platform%20ONE%20Security%20v26.11.10%20User%20Guide/downloads/Extreme_Platform_ONE_Security_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Subscription Tiers"; "License Consumption and Access
    Counting"; "License Overage and Enforcement"; "ExtremeControl" (tab); "Extreme Agent ONE
    Coworker"; "Deploy RadSec Proxies"; "Onboarding | Wired Guidelines"; "Onboarding | Wireless
    Guidelines"; "Onboarding | Supported Platforms and Hardware Requirements"; "PRT Network
    Connectivity Requirements"; "Policy | Security Policies" (hybrid and network policies, device
    posture, ExtremeControl policies); "Policy | Conditions"; "Policy | Users and Devices" (local
    user authentication, device groups, import); "Monitoring | Clients"; "Mobile Device Management";
    "Certificate Deployment"; "Certificate Attribute Matching"; "Configure Eduroam"; "Extreme
    Platform ONE Security Authentication"; "Manage Agent Settings".

[2] "ExtremeCloud IQ Site Engine v26.11.10 User Guide," 9041348-00 Rev AA, Extreme Networks, PDF
    modified Nov. 16, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/netsight/XIQ-SE/26.11.10/ExtremeCloud_IQ_Site_Engine_26_11_10_User_Guide.pdf
    (accessed 2026-12-24). Verification: "ExtremeCloud IQ Site Engine Licensing" (tiers, connected
    and air gap mode, violations, ExtremeControl); "ExtremeCloud IQ Site Engine Ports";
    "ExtremeCloud IQ Site Engine Scalability"; "Restore" notes of the database backup; "LDAP
    Authentication"; "Certificate Configuration"; "Advanced AAA Configuration" (RadSec, EAP-TEAP);
    "Access Control Engines" (redundancy); "Access Policies"; "Registration"; "Assessment"; "MAC
    Locking"; "Creating and Editing Rules"; "Manage Notifications"; "Default Portal Configuration";
    "Secure Guest Access"; "How to Use Device Type Profiling"; "Device Types"; "Access Control
    Engine DHCP Snooping"; "How to Integrate and Configure Microsoft MDM Intune/Defender";
    "Workspace ONE UEM Compliance Module Configuration"; "Microsoft Sentinel".

[3] "End-of-Sale Announcement: ExtremeControl NAC Subscriptions and ExtremeCloud UZTNA
    Subscriptions," Extreme Networks, Oct. 7, 2026. [Online]. Available:
    https://extr-p-001.sitecorecontenthub.cloud/api/public/content/61223d44a2b74ea099066558174a2498?v=f2026b19
    (accessed 2026-12-24). Verification: first page (one entitlement for on-premises, cloud and
    hybrid; cloud PKI in both tiers); "Affected Subscription Part Numbers"; "Replacement
    Subscription Part Numbers".

[4] "ExtremeCloud IQ Site Engine v26.11.11 Release Notes: Features, Enhancements, and Issues,"
    9041347-01 Rev AA, Extreme Networks, PDF modified Dec. 11, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/release_notes/NetSight/XIQSE/ExtremeCloud_IQ_Site_Engine_26_11_11_Release_Notes.pdf
    (accessed 2026-12-24). Verification: "Licensing Changes"; "End of Software Maintenance";
    "Important Upgrade Information"; "Server and Client System Requirements"; "Virtual Engine
    Requirements"; end of maintenance of Posture Assessment (Sep. 30, 2023).

[5] "Extreme Platform ONE Networking and ExtremeCloud IQ v25.14.0 Licensing Guide: Subscription and
    License Types, Management, and Troubleshooting," Extreme Networks, PDF modified Sep. 25, 2026.
    [Online]. Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_and_ExtremeCloud_IQ_25_14_0_Subscription_Licensing_Guide.pdf
    (accessed 2026-12-24). Verification: Table 5 (features per subscription); "Unlocking Full
    Features"; "Premier Switch Features"; "MACsec Switch Features"; Table 6 (tiers); "ExtremeCloud
    IQ Pilot Twin Subscription"; Table 7; "Additional Requirements"; "ExtremeCloud IQ Controller";
    "ExtremeCloud IQ Site Engine"; "Subscription Expiration"; "Subscription Part Numbers"; "Trial
    Subscriptions"; "Entitlement Violations".

[6] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Unified Login Page"; "Extreme Agent ONE Coworker"; "CAPWAP
    Connection"; "Onboarding to Extreme Platform ONE Networking"; "Adding Controllers and Appliances
    for Locally Managed Devices"; "Universal Compute Platform Support"; "Extreme Tunnel Concentrator
    Support"; "Configure Fabric Settings"; "Configuration | Third-Party Management"; "VIQ
    Management"; "Integrations"; "Configure MAC Authentication" (PAP only).

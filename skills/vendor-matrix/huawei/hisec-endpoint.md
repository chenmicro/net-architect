# Huawei HiSec Endpoint

**Scope: HiSec Endpoint V100R026C00 (SPC100), the endpoint agent and its server in the
High-Quality 10 Gbps CloudCampus Solution V100R026C00** [1], checked Dec. 23, 2026. The agent is the
802.1X client and compliance checker of the campus; the server also runs antivirus and threat
detection. The file covers how it attaches to the network, platforms, scale, latency, high
availability, licensing, and its part in the solution's Security sections (endpoint
authentication, posture, guest and BYOD onboarding, threat containment). It follows the product
file layout in [campus-network.md](../../scenarios/campus-network.md#product-files).

The solution is in [campus-solution.md](campus-solution.md) and the NAC server it works with,
iMaster NCE-Campus, in [nce-campus.md](nce-campus.md); see the [Huawei hub](huawei.md) for other
product lines.

Left out: the antivirus, detection and hunting functions beyond what they feed to the NAC, server
protection, and zero trust access (ZTNA), where the same agent is the client; see
[xinghe-security.md](xinghe-security.md).

## How it attaches to the network

- **Agent and server.** The agent on each endpoint registers with the HiSec Endpoint server, which
  sends it policies and collects its state [1].
- **Server and NCE-Campus.** The server tags each endpoint (compliant, risk level, threat type) and
  reports the change; NCE-Campus uses the tags as authorization conditions [1], [2].
- **One controller only.** A server connects to a single NCE-Campus system, and the choice cannot be
  changed afterwards [1].
- **Matching releases.** V100R026C00 pairs with NCE-Campus V300R026C00, including the SPC version; it is
  also compatible with V300R025C00 and V300R025C10 [1]. Both must be installed in the same language and
  share an NTP source [1].
- **Before authentication.** On a switch, the agent must reach the servers first. Permit the NCE-Campus
  northbound address, the HiSec Endpoint southbound address, the AD servers and DNS in the
  authentication-free rule [2].

**Systems the agent runs on** [1]. Each needs two CPU cores, 4 GB of memory and 10 GB of disk.

| System | Versions | 802.1X (NAC) | Compliance check |
|---|---|---|---|
| Windows x86, x64 | 7 SP1, 10, 11; Server 2012 R2 to 2025 | Yes | Yes |
| Windows ARM64 | 11 | No | No |
| macOS | 11 to 15, ARM64 only | Yes | Yes, fewer checks |
| Linux | Kylin, UOS, CentOS, EulerOS, openEuler, Red Hat, SUSE, Rocky, Debian, Ubuntu | No, ZTNA only | Kylin V10 SP1 and UOS V20 Professional desktops only |
| HarmonyOS | 6.0 and later | Not listed | Not listed |

There is no agent for Android or iOS. Those devices use the operating system's own 802.1X client or a
portal; see [nce-campus.md](nce-campus.md#guest-and-byod-onboarding).

## Platforms

- **Physical:** Huawei TaiShan 200 (2280) servers only; customer-prepared servers are not supported [1].
- **Virtual:** Huawei Cloud, HCS, FusionCompute and VMware, without CPU over-allocation [1].
- **Operating system:** EulerOS [1].

## Scale

| Endpoints | Edition | Physical servers [1] | VMs [1] |
|---|---|---|---|
| 5,000 | Standard, single node | — | 1 |
| 10,000 | Standard | 1 | 2 |
| 10,000 | Professional, cluster | 3 | 6 |
| 50,000 | Standard, cluster | 3 | 6 |
| 50,000 | Professional, cluster | 6 | 12 |
| 150,000 | Standard, cluster | 7 | 14 |

A server has 128 GB of memory. A VM has 64 GiB, with 32 vCPUs in the standard editions for 5,000 and
10,000 endpoints and 16 vCPUs in the clusters [1]. These nodes come on top of those of NCE-Campus.

## Latency

| Path | Limit [1] |
|---|---|
| Between nodes | 1 ms |
| HiSec Endpoint to NCE-Campus | 1 ms |
| To endpoints (southbound) | 200 ms in the bandwidth requirements; 50 ms from VMs (†) |
| To administrators (northbound) | 100 ms |

- **The 1 ms to NCE-Campus decides the placement:** install both systems in the same data center.
- † The two topics disagree; see [Open items](#open-items).

## High availability

- **Clusters** protect against the failure of a service inside a site; the single-node editions have no
  local protection [1].
- **Remote disaster recovery** is new in V100R026C00SPC100: automatic switchover with a third arbitration
  site, or manual switchover with two sites. It works only when the server is deployed for
  interconnection with NCE-Campus [1].
- **If the server is unreachable,** the agent keeps protecting the endpoint [1].

## Licensing

A service licence is loaded on the server and bound to endpoints one by one [1]. None of the N1
packages in [nce-campus.md](nce-campus.md#licensing) names it. Editions and part numbers are in the
HiSec Endpoint License Application Guide, which has not been read. The NCE-Campus side needs its own access management
licence [2].

## Security

HiSec Endpoint's part of the campus Security sections. The NAC server's side is in
[nce-campus.md](nce-campus.md#security).

### Endpoint authentication

The agent is an 802.1X client for wired and wireless access when NAC is selected in the installation
package [1]:

- **Methods.** EAP-TLS for certificates; EAP-PEAP-MSCHAPv2 and EAP-TTLS-PAP for passwords. Either kind can be
  preferred over the other.
- **User and machine.** EAP-TEAP chaining, on Windows 10 and later. The guide lists the setting only under the
  wireless configuration.
- **Certificates.** The agent requests its certificate from the CA connected to NCE-Campus or built into
  it; RSA only, 3072 bits recommended.
- **Trust.** NCE-Campus delivers the CA certificate that lets the agent check the RADIUS server. Without
  it the connection fails.

**Limits that affect the WLAN design** [1]:
- **WPA2 with AES only.** The wireless policy has no WPA3 option, so the agent cannot manage the
  connection to a WPA3-only SSID or to 6 GHz, which requires WPA3; see
  [campus-wlan.md](campus-wlan.md#wlan-security).
- **One SSID** per wireless policy.
- **No MACsec** in the library. Huawei's switch guide recommends Cisco AnyConnect for host MACsec; see
  [campus-switch.md](campus-switch.md#link-encryption).

### Posture

The server evaluates the checks, tags the endpoint, and NCE-Campus reauthorizes it when the tag changes
[1].

| System | What can be checked [1] |
|---|---|
| Windows | Domain, certificate, password; OS version, patches, antivirus, firewall, disk encryption; processes, files, registry, services, applications, ports, shares, USB storage, screen saver, virtual machine, P2P software; dial-up, multiple NICs and external connections |
| macOS | OS version, antivirus, processes, files, services, applications, external connections |
| Linux | Antivirus, processes, applications, ports |

- **Severity.** A minor finding only informs the user; a critical one fails the check [1].
- **Repair.** Automatic for some Windows checks, such as ending a process, removing a file, correcting a
  registry key or installing a patch; patches need a WSUS server [1].
- **Without installation.** The dissolvable agent, on Windows x86 and x64 only, is a tool the user downloads
  from a link and runs once; it deletes itself afterwards [1].
- **Mobile devices** are checked through an MDM system instead; see
  [nce-campus.md](nce-campus.md#posture).

### Guest and BYOD onboarding

The agent suits managed PCs. For a personal Windows PC, the dissolvable agent gives a one-time check.
Provisioning a personal device for 802.1X is the work of the Boarding function in NCE-Campus; see
[nce-campus.md](nce-campus.md#guest-and-byod-onboarding).

### Threat containment

Two independent ways to isolate an endpoint:
- **On the endpoint.** An administrator isolates it from the console; the agent then blocks all its
  traffic, except for processes on a whitelist that keep it manageable [1].
- **On the network.** Risk level (high, medium, low), threat events (ransomware, mining, virus, worm, command
  and control, exploit) and spread are tags for NCE-Campus authorization rules, so an infected endpoint
  can be moved to a restricted group or refused [2].

Use the network rule for automatic containment, and test that the endpoint in the restricted group
still reaches the HiSec Endpoint server, or its tag cannot be cleared.

## Open items

- **Latency to the endpoints (†).** The bandwidth requirements allow 200 ms southbound; the VM requirements
  ask for less than 50 ms between the VMs and external systems, clients included [1]. Plan for 50 ms with
  VMs, or ask Huawei.
- **TEAP on wired links.** The setting appears only in the wireless part of the policy, and the text does not
  say whether it applies to wired access [1]. POC check: chain machine and user on a wired port.
- **Licence editions.** What separates the standard and professional editions, and their part numbers, is
  not in the library [1].

## References

[1] "HiSec Endpoint Product Documentation (Campus)," Huawei, V100R026C00 (SPC100), Library Version 01, Sep. 30, 2026 (HedEx library EDOC1100610221). Verify in: What's New (remote DR, ARM64 package, dissolvable agent); Product Description > Product Positioning and Features > Product Positioning; > Product Highlights; > Product Architecture > Logical Architecture; > Context (NAC for Secure Intranet Access); Installation Planning > Installation Planning (Single-Node System) and Installation Planning (Cluster) > Physical Server Requirements (Table 1), > VM Requirements (Table 1), > Network Bandwidth Requirements (Table 1); Installation Guide > Installing the Software > Configuring Interconnection with iMaster NCE-Campus; > Installation Guide (Remote DR System) > Introduction to the Remote DR Solutions; Configuration > Quick Configuration Guide > Configuring Service Licenses > Introduction to Service License Configuration; Configuration > Configuration Guide > Service Plane Configuration (Tenant) > Usage of HiSec Endpoint Security > Installing the HiSec Endpoint Agent (Windows, Linux, macOS, HarmonyOS) > Local Installation (Table 1); > Dissolvable Agent Link Sharing; > Configuring a Network Admission Policy (Table 1); > Configuring an Endpoint Security Compliance Check Policy (Tables 1 to 3); > Configuring a General Policy for Threat Events > Configuring a Compliance Check Policy (Table 1); > Configuring a Network Isolation Whitelist; > Handling Threat Events > Handling Advanced Threats; > Endpoint Certificate Management. Confirmed Dec. 23, 2026.

[2] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: Solution Deployment Guide > High-Quality 10 Gbps Office Campus Network (VLAN Networking) and (VXLAN Networking) > Deployment Guide > Access Authentication Deployment > Configuring Intelligent Endpoint Security > Configuring 802.1X Authentication (default permit rule, HiSec client information matching, Table 1 client labels); NCE Function Configuration Guide > Admission Management > Feature Requirements of Admission Authentication (access management licence). Confirmed Dec. 23, 2026.

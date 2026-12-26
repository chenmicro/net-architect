# Cisco ISE

**Scope: Cisco Identity Services Engine (ISE), the network access control (NAC) server for
Cisco campus networks, as documented for ISE 3.5, checked Dec. 6, 2026.** ISE 3.5 is the
latest release [1]. The file covers the deployment models, the platforms ISE runs on, the scale
that sizes a deployment, placement, licensing, how policy reaches the network devices, the
policy model (how a session gets its security group, the matrix, SGACLs), pxGrid (protocol,
standard status, nodes, client control, partners), its part in the solution's Security sections (endpoint authentication and
identification, posture, guest and BYOD onboarding, threat containment), and the integration
with Cisco ACI. It follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).
ISE is bought and run apart from the campus fabric: the SD-Access fabric of the
[Catalyst campus solution](catalyst-campus-solution.md) uses it for group-based policy, and a network
without a fabric uses it for 802.1X, MAB and guest access. The
[Meraki campus](meraki-campus-solution.md) uses either ISE or Cisco's cloud NAC,
[access-manager.md](access-manager.md). The endpoint agent for its posture
checks, Cisco Secure Client, is in [secure-client.md](secure-client.md).
The mechanisms (802.1X, MAB, RADIUS, SGT tagging) are in [nac.md](../../techniques/nac.md); see
the [Cisco hub](cisco.md) for other product lines.

Left out: TACACS+ device administration beyond its licence and node sizing, the
configuration of individual partner integrations over [pxGrid](#pxgrid) (ACI is covered in
[ACI integration](#aci-integration-common-policy)), pxGrid Cloud, workload connectors
other than ACI, and ISE on cloud platforms beyond the platforms list.

## Deployment models

An ISE node runs one or more personas: Policy Administration (PAN), Monitoring (MnT), Policy
Service (PSN, which makes the access decisions) and pxGrid (context sharing) [2].

| Deployment | Nodes | Concurrent active sessions | Use |
|---|---|---|---|
| Standalone | One node with every persona | — | Not for production: no redundancy [2] |
| Small | Two nodes with every persona, primary and secondary; an optional third node as PSN, pxGrid or health check, which adds load sharing but not scale [2] | Up to 50,000 [2] | |
| Medium | Two PAN/MnT(/pxGrid) nodes and up to six dedicated PSNs; at most eight nodes [2] | Up to 150,000 [2] | |
| Large | Dedicated PAN pair, MnT pair, up to four pxGrid nodes and up to 50 PSNs; at most 58 nodes [2] | Up to 2,000,000 [2] | Above 150,000 sessions; MnT on dedicated nodes [2] |

Each endpoint with a unique MAC address counts as one session, whatever the method (802.1X,
MAB, guest, BYOD, posture) [2]. The session limits assume up to four 802.1X authentications per
endpoint a day [2].

## Platforms

ISE runs on Cisco Secure Network Server (SNS) appliances, on virtual machines, and on AWS,
Azure and Oracle Cloud [3]. The appliances on sale are the SNS 3800 series [3]:

| Appliance | Size | Processor | Memory | Network |
|---|---|---|---|---|
| SNS-3815-K9 | Small | AMD 9115, 16 cores | 64 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |
| SNS-3855-K9 | Medium | AMD 9224, 24 cores | 128 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |
| SNS-3895-K9 | Large | AMD 9224, 24 cores | 256 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |

The 3800 series needs ISE 3.3 patch 7 or later [2]. A VM runs on VMware, KVM, Hyper-V, Nutanix
AHV or Red Hat OpenShift and needs resources equal to the SNS appliance it replaces, reserved,
with twice the appliance's cores as vCPUs [2], [3].

## Scale

**Deployment, by the PAN/MnT appliance** (Table 3) [2]:

| Deployment | SNS 3815 | SNS 3855 | SNS 3895 |
|---|---|---|---|
| Small | 25,000 | 50,000 | 50,000 |
| Medium | 75,000 | 150,000 | 150,000 |
| Large | Not supported | 750,000 | 2,000,000 |

**Per PSN** (Table 4) [2]: a dedicated PSN handles 50,000 sessions on an SNS 3815 and 100,000 on
an SNS 3855 or 3895; a PSN that shares personas handles half. The SNS 3895 adds nothing over the
3855 as a dedicated PSN; it is sized for PAN and MnT [2].

Limits that decide a design (Table 11 and others) [2]:

- Endpoints in the database, active and inactive: up to 4,000,000 with an SNS 3895 PAN, 1,500,000
  with a 3855, 150,000 with a 3815 [2].
- Security group tags: 10,000, or 50,000 on SNS 3655/3755 and later models from ISE 3.4 patch 1;
  1,000 SGACLs [2].
- Network device entries (Table 6): small 2,500 on an SNS 3815 or 10,000 on a 3855 or 3895;
  medium 5,000, 50,000 and 50,000; large 100,000 on a 3855 and up to 300,000 on a 3895 from ISE
  3.5 patch 3 [2].
- RADIUS rate per dedicated PSN: for example EAP-TLS against Active Directory at 200
  authentications a second on a 3855 or 3895 and 150 on a 3815; PEAP (MSCHAPv2) at 175 and 150
  [2]. A PSN that also serves TACACS+
  drops to 25% of its RADIUS rate [2].
- Network latency from the primary PAN to any other node: at most 300 ms [2].

## Placement

- Distribute PSNs across sites to meet survivability needs [4], close to the identity sources:
  ISE to Active Directory or LDAP within 5 ms, since each 5 ms more cuts throughput by up to half
  [2].
- ISE to network devices within 100 ms RTT, since RADIUS sets the limit; Catalyst Center to ISE
  within 300 ms [5].
- Group PSNs by workload (802.1X, guest, BYOD, TACACS+) behind load balancers with stickiness on
  the client MAC address, with N+1 or N+2 PSNs per group [2].

## Licensing

ISE is sold on its own and does not need Cisco switches or a fabric [3]. A deployment needs three
things: a platform (appliance, VM or cloud), software licences and support [3].

**Tier licences** are subscriptions counted by concurrent active endpoints, nested so that each
tier includes the one below [3]:

| Tier | Unlocks |
|---|---|
| Essentials | RADIUS AAA with 802.1X, MAB and web authentication; guest and sponsor portals; Easy Connect (PassiveID); MACsec; REST APIs [3], [6] |
| Advantage | Profiling, BYOD with the built-in CA, pxGrid, TrustSec (group-based policy, SGTs), Endpoint Analytics, Rapid Threat Containment, User Defined Network [3], [6] |
| Premier | Posture, MDM compliance, Threat-Centric NAC [3], [6]; the posture agent needs its own Secure Client Premier licence ([secure-client.md](secure-client.md#licensing)) |

- **What consumes Advantage.** From ISE 3.5 an endpoint takes an Advantage licence when it is
  assigned an SGT, shares session data over pxGrid, or matches an authorization rule that uses
  dynamically profiled attributes (from 3.5 patch 4); each endpoint takes one licence however many
  Advantage features it uses [3], [6]. An SD-Access fabric with group-based policy therefore needs
  an Advantage licence for every endpoint that gets an SGT. In ISE 3.5 the new counting raises
  alerts only, without enforcement [3].
- **Other licences:** a perpetual Device Admin licence per PSN that runs TACACS+
  (L-ISE-TACACS-ND=), and a perpetual VM licence per virtual or cloud node (R-ISE-VMC-K9=) [3].
- **How to buy** [3]:
  - à la carte: one subscription (ISE-SEC-SUB) with Essentials, Advantage or Premier licences
    (ISE-E-LIC, ISE-A-LIC, ISE-P-LIC), from 50 endpoints, for 1, 3 or 5 years; also through the
    AWS and Azure marketplaces;
  - a Cisco Enterprise Agreement;
  - included in a Catalyst Advantage subscription for switching: 10 ISE Advantage endpoint
    licences per switch licence on the Catalyst 9300 and 9500, 40 on the 9400 and 9600; a Cisco
    DNA subscription includes none [7]. Eligible first-time customers who receive ISE licences
    this way may get one free VM licence (R-ISE-VMF-K9=) [3].
- **Compliance:** a deployment out of compliance for 30 days within 60 loses administrative
  control until licences are added; authentication keeps working [3]. The 90-day evaluation
  licence covers 100 endpoints with every feature [3].

## How policy reaches the network devices

ISE does not provision network devices. Their RADIUS, TrustSec and SXP configuration comes from
the controller (Catalyst Center in an SD-Access fabric) or the operator. ISE serves policy data,
and the devices mostly pull it:

| What | How it reaches the device | When |
|---|---|---|
| The endpoint's SGT (and other authorization results) | RADIUS authorization of the session [8] | At each authentication |
| TrustSec environment data: RADIUS server list, the device's own security group, the refresh timer | Downloaded by the device from ISE [9] | When the device joins, then before the data expires; one day by default, set per device [10] |
| SGACLs (the matrix cells the device enforces) | Downloaded by the device from ISE [10] | One day by default, set per device [10] |
| IP-SGT bindings | SXP, from ISE as speaker to the device as listener [9] | As bindings change |
| Static IP-SGT mappings | Deployed by ISE over SSH into the device's running configuration, or sent to SGT domains over SXP [9] | When an administrator deploys them |

Static mappings deployed over SSH are the only case in which ISE writes device configuration [9].

**Changes.** A change reaches the devices at their next refresh unless it is pushed. The **Push**
button sends a CoA that tells all TrustSec devices to request updates at once: an environment
CoA after changes to security groups or TrustSec AAA servers, "Update RBACL named list" after
changes to SGACL entries, and "Update SGT matrix" after changes to the egress policy [9]. For a
device without CoA support, ISE opens an SSH session and sends a command that triggers the same
refresh; this works on CoA-capable devices too [9]. Each device entry names the ISE node, PAN or
PSN, that sends its notifications; the PAN takes over when the PSN is down [10]. In an SD-Access
network the policy matrix is edited in Catalyst Center and is read-only in ISE [8].

**Devices managed by the Meraki dashboard** get their rules from the dashboard, not from ISE. ISE
returns the endpoint's SGT over RADIUS and can copy chosen SGTs, SGACLs and matrix cells to the
dashboard, one way, every 5 to 30 minutes, with the Advantage licence. It does not copy deletions, and
nothing comes back from the dashboard [9]. The limits are in
[meraki-dashboard.md](meraki-dashboard.md#how-policy-reaches-the-network-devices).

## Policy model

ISE defines the group-based policy that TrustSec devices enforce (ISE 3.5) [9]. The limits on
SGTs and SGACLs are in [Scale](#scale).

**How a session gets its security group** [9]:
- **The authorization rule.** Each rule in a policy set matches conditions, such as identity
  groups and attributes of the user or endpoint, and returns an authorization profile and a
  security group. The SGT reaches the switch or controller in the RADIUS authorization
  ([How policy reaches the network devices](#how-policy-reaches-the-network-devices)). The
  default rule, which takes no conditions, denies access.
- **Primary and secondary SGTs.** An authorization profile's Common Tasks set a primary SGT,
  optionally with a virtual network and a VLAN name. From ISE 3.5 patch 5 they can also set an
  ordered list of secondary SGTs. ISE publishes the secondary list over pxGrid, in session
  notifications and bulk downloads, for products that consume session data.
- **Creating the groups.** A security group is created in TrustSec Components, inline from an
  authorization rule, or automatically:
  - With "Auto Create Security Groups When Creating Authorization Rules" on, ISE creates a
    group per rule, named from the rule's attributes. The option is off after install or
    upgrade, and deleting the rule does not delete the group.
  - Tag numbers are generated in sequence, skipping a range reserved for manual numbers and
    IP-SGT mappings, or must all be entered by hand.
- **Hosts that do not authenticate**, such as servers, get their group from static IP-SGT
  mappings: up to 10,000, grouped by target network device or device group.
- **In SD-Access** only ISE's Security Groups, SGACL and Egress Policy screens are read-only,
  because Catalyst Center writes them [8], [22]. The authorization rules that
  assign the groups are still written in ISE; see
  [catalyst-center.md](catalyst-center.md#policy-model).

**The matrix (Egress Policy).** Each pair of source SGT and destination SGT is a cell [9]:
- **What a cell holds:** a status (Enabled, Monitored or Disabled), an ordered list of SGACLs,
  and a final catch-all rule [9].
- **Who enforces:** when the source group reaches the destination group, the TrustSec device
  enforces the cell's SGACLs [9].
- **One mapping per pair:** ISE refuses a second cell with the same source and destination [9].

**Default policy.** The ⟨ANY, ANY⟩ cell [9]:
- The device appends it to the end of every cell's policy, so an empty cell means the default
  policy alone.
- The device gets the cell policy and the default policy in two separate queries.
- Its status is Enabled or Monitored only, and its SGACLs are optional.
- Its catch-all must be Permit IP, Deny IP, Permit IP log or Deny IP log, never None, because
  nothing follows it.

**Unknown group.** The Unknown security group is tag 0 and cannot be changed. A device that has
no SGT for the source or the destination uses the ⟨unknown, destination⟩, ⟨source, unknown⟩
or ⟨unknown, unknown⟩ cell [9].

**Monitor mode** [9]:
- A cell set to Monitored is evaluated but not enforced: the device counts and logs its drops
  without dropping.
- "Monitor All" puts every enabled cell in monitor mode at once, and unchecking it restores
  each cell's own status.
- Reports show which cells are monitored or enforced and which drops monitor mode let through.

**An SGACL** has a name, an IP version (IPv4, IPv6 or agnostic) and its content: permit and
deny rules on protocol and port, with no IP addresses, since the cell's SGTs take their
place [9]:
- **Syntax ISE checks:**
  ```
  [permit|deny] [ip|ipv6|icmp] [log]
  [permit|deny] [tcp|udp] [src|dst] [eq|neq|lt|gt|range] <port|named_port> [log]
  ```
- **Other syntax can be saved** despite a failed check, for devices whose syntax ISE does not
  recognize [9].
- **Port ranges differ by platform.** Some Cisco switches reject hyphenated ranges and need
  `range 32767 65535` [9].
- **Predefined SGACLs:** Permit IP, Permit IP Log, Deny IP and Deny IP Log. The GUI's SGACL
  list does not show them; the ERS API does [9].
- **End with a catch-all.** Cisco's examples end each SGACL with one, for example
  `permit tcp dst eq 80`, `permit tcp dst eq 443`, `deny ip` [9].

**What a device downloads.** Devices hold only part of the matrix. A Catalyst 9800 and its
FlexConnect APs add a group's cells when a client of that group connects, and an AP receives
its SGACLs from the controller, not from ISE; see
[campus-wlan.md](campus-wlan.md#wireless-policy-enforcement). The tag formats that carry the
source SGT to the enforcing device are in
[techniques/nac.md](../../techniques/nac.md#sgt-transport).

## Security

### Endpoint authentication

How ISE 3.5 authenticates endpoints. The switch side (host modes, order and priority, the
behaviour when ISE cannot be reached) is in the switch and WLAN files; the EAP methods and
RADIUS in [nac.md](../../techniques/nac.md).

**Policy sets.** A request first matches the top-level rule of a policy set. The set names
the network access service, either an Allowed Protocols service or a proxy to an external
RADIUS server; then come the authentication rules, local exceptions, global exceptions and
authorization rules, in that order [9]. Each authentication rule names an identity source or
an identity source sequence (the internal database, Active Directory, LDAP and others),
searched in order [9].

**Methods** (Allowed Protocols) [9]:
- PAP, MS-CHAPv2, EAP-MD5, PEAP, EAP-TLS, EAP-FAST, EAP-TTLS, PEAP-TLS and TEAP.
- **TEAP** takes EAP-MS-CHAPv2 and EAP-TLS as inner methods. EAP chaining runs the machine
  and the user authentication in one TEAP tunnel, and an authorization rule matches the
  combined result with the `NetworkAccess:EapChainingResult` attribute.
- **TLS 1.3** is off by default (TLS 1.2 is the default for every ISE TLS feature). Once
  allowed, it serves EAP-TLS, TEAP and PEAP, but not EAP-TLS as an inner method, and without
  TLS 1.3 session resumption. Turning a TLS version on or off restarts every node of the
  deployment at the same time.
- **Password change** through EAP-MS-CHAPv2 is off by default, since Windows Server 2025
  domain controllers refuse it with their default settings.

**Easy Connect** [28] identifies a wired Windows user without 802.1X on the PC. It is a feature of
ISE's passive identity service, in the Essentials licence [3].
- **How it works.** The switch authenticates the port by MAB, and ISE allows at least DNS, DHCP and
  Active Directory. The user logs in to the domain, ISE reads that login from the domain
  controller, joins it to the session, and sends a CoA with the user's policy.
- **Two modes.** Enforcement mode applies the policy as above. Visibility mode only records who is
  where, in logs, reports and optionally pxGrid, and authorizes nothing.
- **Limits in ISE 3.5:** wired MAB sessions only, no wireless; Cisco network devices only; Windows
  endpoints only; no IPv6; users only, no machine authentication. Several nodes can run the
  service, with one active and the others on standby.
- **Preparation.** Every domain controller in every domain needs its audit policy and access rights
  set for ISE.
- **Where it fits.** A step towards 802.1X for domain PCs, not a replacement: the port trusts a MAC
  address, which can be copied, and the user is taken from the domain login. 802.1X and MAB can
  share a port, each with its own ISE policy.

**When authentication fails** [9]:
- The rule's failure options can *Continue* to authorization only for MAB (user not found),
  PAP, CHAP, EAP-MD5 and EAP-TLS, including EAP-TLS inside PEAP, TEAP and EAP-FAST, when
  the user or certificate lookup in AD or LDAP fails.
- MS-CHAPv1, MS-CHAPv2, LEAP, every EAP-TTLS inner method, and PEAP, TEAP or EAP-FAST with
  EAP-MS-CHAPv2 or EAP-GTC inside are rejected whatever the options say.
- With the other methods, a failed authentication or an unknown user gets a reject; a
  process failure gets no response, and the request is dropped.

**RADIUS hardening** [9], [10]:
- **Message-Authenticator.** "Require Message Authenticator for all RADIUS Requests" (an
  Allowed Protocols setting) discards requests without it. EAP carries it anyway, so the
  setting matters for MAB and PAP. A per-device setting adds it to every response; turn it
  on only for devices that accept it, since a device may drop a packet with an attribute it
  does not support.
- **Shared secret.** The minimum length defaults to four characters, and the guide's best
  practice is 22. A second shared secret allows a change of key; TrustSec CoA always uses
  the first.
- **KeyWrap.** AES KeyWrap (RFC 3394) for devices that support it.
- **IPsec.** Since RADIUS and TACACS+ rely on MD5, ISE can also run an IPsec tunnel
  (tunnel or transport mode, pre-shared key or X.509) to a network device; from ISE 3.4
  only native IPsec, on one interface per PSN, not on the management interface.

**RadSec (RADIUS over DTLS)** [9], [10]:
- ISE accepts RADIUS over DTLS on UDP port 2083 by default, alongside RADIUS over UDP.
  "DTLS Required" on a device entry makes ISE accept only DTLS from it.
- The shared secret is fixed, and CoA over DTLS has its own port and issuing CA.
- With client identity verification on, ISE checks the device's certificate against the DNS
  name in its device entry during the handshake, and fails the handshake if it does not match.
- The ISE 3.5 guide documents RADIUS over DTLS only, not RADIUS over TLS on TCP (see
  [Open items](#open-items)).

**Third-party network devices** [10]:
- **Network device profiles.** ISE works with other vendors' switches and controllers
  through a profile for each kind of device. A profile holds the protocols and RADIUS
  dictionaries, the attributes that tell ISE which flow a request belongs to (wired MAB,
  802.1X), the CoA type (RADIUS or SNMP), the VLAN and ACL permissions, and how the device
  redirects URLs (static or dynamic).
- **What needs CoA.** Basic 802.1X and MAB need no CoA. Guest, BYOD and posture need RFC
  5176 CoA and URL redirect; most non-Cisco devices that implement RFC 5176 support the push
  and disconnect functions.
- **Auth VLAN.** A wired device that cannot redirect URLs gets an Auth VLAN: ISE runs DHCP
  and a DNS sinkhole for that VLAN, answers web requests with a redirect to its portal, then
  moves the endpoint with a CoA. Wireless devices have not been tested with Auth VLAN.
- **Validated devices.** ISE ships predefined profiles, and the guide lists the devices it
  was tested with: Aruba 7000 and Instant AP, Motorola RFS 4000, HP 830 and Ruckus ZD 1200
  (wireless); HP A5500, HP 3800 and 2920, Alcatel 6850 (SNMP CoA), Brocade ICX 6610 and
  Juniper EX3300-24p (wired). Any other device needs a custom profile.

**Meraki devices.** Access points and switches managed by the Meraki dashboard work with ISE as
Cisco devices, with limits: posture and guest portals on cable need a switch that can redirect, and
RadSec does not meet ISE's DTLS. The details are in
[meraki-campus-solution.md](meraki-campus-solution.md#security).

**Cisco Private 5G** [10], [14]:
- **What it is.** From ISE 3.2, ISE authorizes devices on Cisco Private 5G, a private 5G
  network that Cisco sells as a service (released Jan. 31, 2022, status Available).
- **How it works.** The 5G Session Management Function (SMF) is a network device in ISE and
  talks to it with RADIUS authorize-only and accounting flows; ISE does not authenticate the
  SIM. Cisco Private 5G adds the subscribers (cellular users) and the user equipment to the
  ISE internal database through the 5GaaS APIs (OpenAPI and ERS).
- **Policy.** "Allow 5G" in an Allowed Protocols service turns it on. Policies match 5G
  sessions with `Network Access.UseCase = FiveG` or the built-in 5G condition on the
  `Cisco-5g-serving-network-name` attribute. Live Sessions shows 5G endpoints with an
  `IMEI:` prefix.

### Endpoint identification

How ISE 3.5 classifies endpoints (profiling) and flags a MAC address that a different device
has taken over. Profiling and the attributes it yields need an Advantage licence
([Licensing](#licensing)). Catalyst Center's AI Endpoint Analytics is in
[catalyst-center.md](catalyst-center.md), and flow-based detection in Secure Network
Analytics is in its own file.

**Probes** [15]:
- **The list.** DHCP and DHCP SPAN, HTTP and HTTP SPAN, RADIUS, NetFlow, DNS, SNMP query and
  SNMP trap, network scan (NMAP), Active Directory and pxGrid. Each runs on the PSNs it is
  enabled on.
- **Keyed by MAC address.** ISE creates and updates endpoints by MAC address only. It keeps
  an IP-to-MAC cache that the DHCP or RADIUS probe fills; a probe that sees only IP addresses
  (NetFlow, HTTP) more than one Layer 3 hop away sees the router's MAC address, not the
  endpoint's.
- **RADIUS probe.** It runs by default, even without profiling, and also collects the
  attributes that device sensors on Cisco switches send in RADIUS accounting. A
  sensor-capable access layer therefore feeds profiling without SPAN sessions or DHCP helper
  addresses pointing at ISE.
- **Wi-Fi device analytics.** A Catalyst 9800 on IOS XE 17.10.1 or later, with Wave 2 and
  Wi-Fi 6/6E APs, sends the model, OS version and manufacturer that Apple, Intel and Samsung
  devices report, in RADIUS accounting. ISE puts them in the Wi-Fi Device Analytics
  dictionary. Each vendor needs a secured WLAN (Intel needs PMF optional or required).

**Profiling policies** [15]:
- **Certainty factor.** Each matching rule of a profiling policy adds its certainty value.
  An endpoint takes the policy whose total passes the policy's minimum (10 by default).
- **Profiler feed service.** It downloads new and updated profiling policies and the OUI
  database from Cisco, online or offline, with an ISE subscription. An update replaces
  administrator-modified copies of Cisco policies with Cisco's current version.
- **CoA on a new profile.** The global setting is No CoA, Port Bounce or Reauth. With Port
  Bounce, a wired port with several sessions still gets a reauthentication, so as not to
  disconnect the others, and a wireless endpoint gets a disconnect. No CoA is sent when the
  endpoint has disconnected or the CoA data is incomplete.

**Multi-factor classification (MFC)** [15]:
- **What it adds.** Four endpoint attributes for authorization rules: endpoint type, hardware
  manufacturer, hardware model and operating system.
- **Where it runs.** On by default from ISE 3.3, on the PSNs and the primary PAN; it needs an
  Advantage licence.
- **Rule priority, fixed.** System rules (direct mappings from MDM, Wi-Fi device analytics,
  IoT assets, posture), then Cisco MFC rules, then AI-ML rules the administrator has
  accepted, then the user-agent and OUI library. A label from a higher rule is never
  overwritten by a lower one.
- **Cloud MFC profiler.** It shares endpoint attributes with Cisco's cloud for labels, with
  telemetry that cannot be turned off while it runs; enabling it reclassifies every active
  endpoint.
- **AI Analytics.** Proposes profiling rules for unknown endpoints. It needs Smart Licensing
  with Advantage (not SSM On-Prem, SLR or the evaluation licence), a pxGrid node and HTTPS to
  Cisco's cloud. ISE shares endpoint data every 12 hours, without IP or MAC addresses, and
  the last 7 days are analysed every 24 hours.

**Anomalous behaviour (MAC spoofing)** [15]:
- **Detection.** Anomalous Behavior Detection watches a limited set of profiling attributes
  and marks an endpoint `AnomalousBehavior = true` when they contradict the device that
  used the MAC address before. Rules can watch a dictionary attribute, a profiling condition
  or a policy. The scope can be limited to chosen identity groups and profiling policies;
  empty means all.
- **Enforcement.** Anomalous Behavior Enforcement sends a CoA, so that authorization rules
  can restrict or quarantine the endpoint.
- **MAB from 3.5 patch 4.** For endpoints that authenticate with Service-Type Call-Check
  (MAB), a reconnecting endpoint loses its passive profiling data from the earlier session
  (DHCP, DHCP SPAN, CDP, LLDP, mDNS, Wi-Fi analytics). If the new session's certainty
  factor is lower than the old one, the endpoint is flagged.
- **Keep probes uniform.** Every network device must send the same attributes (the same
  Cisco AV pairs, CDP and LLDP alike), otherwise a move between devices looks like an
  anomaly.

**Randomized MAC addresses** with an MDM: ISE can identify an enrolled device by a GUID in
the certificate the MDM issued it (SAN URI recommended) instead of its MAC address, and use
the GUID with the MDM. This works only with certificate-based authentication [10].

### Posture

How ISE 3.5 checks an endpoint's compliance (antimalware, patches, disk encryption, files,
registry, services, firewall, USB, scripts) before or during its access. Posture needs ISE
Premier, and the Secure Client posture module its own Premier licence
([Licensing](#licensing), [secure-client.md](secure-client.md)).

**Posture types** [16]:

| Type | Stays on the endpoint | What it does and does not do |
|---|---|---|
| Agent (Secure Client posture module) | Yes | Full checks and remediation, with user interaction |
| Agent Stealth | Yes | Runs as a service with no user interface; remediation that needs the user (manual) is unavailable |
| Temporal Agent | No: downloaded from the client provisioning portal, removes itself when done | No custom remediation (message text only); no patch-management enabled or up-to-date checks, no disk-encryption check, no macOS daemon checks; no VLAN-controlled posture on macOS, so use ACL-controlled posture |
| Agentless | No: ISE connects to the endpoint as an administrator (Windows over PowerShell remoting on port 5985, macOS over SSH on 22) | Windows 10 and 11, macOS; the endpoint's IP address must be in RADIUS accounting; no remediation, grace period, periodic reassessment or acceptable-use policy; no CWA or redirect ACL needed |

**Agentless posture flow** [16]:
- **Trigger.** The authorization profile has agentless posture enabled, used for nothing
  else. ISE queues a job, then connects to the endpoint's IP address from RADIUS accounting.
  It uses PowerShell remoting on Windows (TCP 5985) and SSH on macOS (TCP 22); both ports can
  be changed. It does not trigger again on reauthentication unless the network device sends
  an Accounting Start.
- **On the endpoint.** ISE pushes its certificate into the endpoint's trusted CA store if it
  is missing, runs the client provisioning policy, and pushes and launches the agentless
  plug-in (CiscoAgentlessWindows or CiscoAgentlessOSX 4.9.01095). The plug-in evaluates the
  conditions and reports back. ISE then removes the plug-in, or keeps it for reuse, which is
  the recommended setting. Logs stay on the endpoint for 24 hours.
- **Credentials.** One administrator account for all endpoints, the same one used by Endpoint
  Scripts. On Windows this is the built-in Administrator or a local Administrators member,
  with the LocalAccountTokenFilterPolicy remote UAC restriction disabled. On macOS it must be
  an administrator account, with sudoers entries for `security` and `osascript`.
- **Endpoint requirements.** Windows needs PowerShell 7.1 or later, and both operating systems
  need cURL 7.34 or later. Windows on ARM64 is not supported. If authentication runs dual
  stack, the network devices must use the same IP version.
- **Policy.** Three authorization rules: compliance unknown gets the Agentless Posture
  result, noncompliant gets DenyAccess, and compliant gets PermitAccess. Segmentation uses
  VLANs, DACLs or ACLs, with no redirect.
- **Checks.** File, service, application, external data source, compound, anti-malware,
  patch management (not its Enabled and Up To Date checks), firewall, disk encryption (not
  location-based) and registry conditions (not HKCU). Fingerprint verification and the policy
  integrity check are skipped for agentless posture.

**The usual flow** [16]:
- **Redirect.** The endpoint's first authorization profile enables web redirection to the
  client provisioning portal (Client provisioning (Posture)) with a redirect ACL on the
  network device; the portal hands out the agent.
- **Assess and re-authorize.** The agent reports the endpoint's state to a PSN, and ISE
  changes the session's authorization with a posture CoA.
- **Without redirection.** Client provisioning can also run without URL redirection: the agent
  finds the PSN from a Call Home list and the PSNs ISE gives it. This is needed when the
  network device or a third-party NAC does not support CoA.
- **Default status.** Endpoints with no matching client provisioning policy (Android and Apple
  mobile devices, for example) take a default posture status, compliant or noncompliant.

**Reassessment** [16]:
- **Posture lease (agent).** ISE reuses the last known state for 1 to 365 days. An expired
  lease triggers nothing; posture runs again at the next authentication.
- **Periodic reassessment.** Only for compliant endpoints. A failed reassessment makes the
  endpoint noncompliant. It is not supported across a PSN failover, so enable rescan or a
  posture lease.
- **Continuous reassessment.** Secure Client watches conditions by event, or by polling every
  10 minutes, and reports changes to ISE. Support differs by condition and operating system
  (Linux, for example, has no firewall, USB, registry, service or disk-encryption
  monitoring).
  In monitoring mode it changes no access; in enforcement mode a noncompliant report
  invalidates the lease and the enforcement and CoA apply. Since it updates the posture
  status, authorization rules that should not change on a later reauthentication or roam
  should match `Session:PostureInitialStatus` rather than `Session:PostureStatus`.
- **Lease extension.** Off by default; when on, a compliant periodic or continuous
  reassessment extends the posture lease.
- **Posture state synchronization.** The agent probes ISE at intervals so that an endpoint
  ISE has moved to Pending does not stay compliant in the agent's view.

**Sessionless posture** [16]:
- **What it is for.** Windows Server, Linux (including Red Hat) and supported Windows VDI
  endpoints that have no RADIUS session, such as servers in the data center.
- **What it needs.** The standalone Secure Client posture module, sending its results to a
  PSN over HTTPS on TCP 8443 (or the Call Home port). ISE can then assign an SGT or a
  secondary SGT.
- **What it lacks.** No remediation, lease, grace period or acceptable-use policy; no
  Agentless, Temporal Agent or Stealth; no macOS.

**Posture mutual TLS** [16]:
- **What it does.** ISE requires a trusted client certificate for posture traffic (listener
  on TCP 8249), for session-based and sessionless flows; Windows and Linux only.
- **Its limit.** ISE checks only that the certificate chains to a CA trusted for posture; it
  does not bind the certificate to the endpoint's identity. Cisco suggests a dedicated
  issuing CA for this purpose.

**Compliance from an MDM** [10]:
- **What ISE gets.** ISE queries MDM or UEM servers over REST for registration and compliance
  and uses their attributes (IMEI, model, OS version, serial number) in authorization. It
  polls compliance every four hours by default, and can send remote actions (full or
  corporate wipe, PIN lock).
- **Unregistered devices** are redirected to the MDM's registration page.
- **Several MDMs** from different vendors can be active at once.
- **Verified MDMs.** The guide lists the verified servers, among them Microsoft Intune and
  Configuration Manager, Jamf, Ivanti, VMware Workspace ONE, IBM MaaS360 and Cisco Meraki
  Systems Manager.

### Guest and BYOD onboarding

How ISE 3.5 admits guests and employees' personal devices. Guest portals need only the
Essentials tier; BYOD with the built-in CA needs Advantage ([Licensing](#licensing)). Each
portal is reached by URL redirect on the network device and finishes with a CoA; for a
device without redirect, see the Auth VLAN under
[Endpoint authentication](#endpoint-authentication).

**Guest portals** [17]:
- **Three defaults**, over wired and wireless:
  - *Hotspot*: no credentials, usually an acceptable-use page and optionally an access code.
    ISE grants the device access through Device Registration WebAuth and tracks it in the
    GuestEndpoints identity group.
  - *Sponsored-Guest*: a sponsor creates the account on the Sponsor portal.
  - *Self-Registered Guest*: guests create their own account, optionally with sponsor
    approval, a registration code or social login.
- **Employees** in Active Directory, LDAP or the internal store can also log in through the
  credentialed guest portals.
- **Guest type.** It sets the account duration, among other things. A successful guest
  session gets a RADIUS Session-Timeout equal to the account's remaining time, unless the
  authorization profile sets its own.

**BYOD with native supplicant provisioning** [18]:
- **Flow.** The employee authenticates (against Active Directory or another store), is
  redirected to the BYOD portal, and registers the device. ISE then configures the device's
  own supplicant, and issues a certificate if the profile uses EAP-TLS, with the device's
  MAC address and the user's name in it.
- **By operating system.**
  - Windows and macOS: the Network Setup Assistant from the portal. On Windows it needs local
    administrator rights; Cisco suggests pushing the certificate by GPO instead.
  - iOS: an over-the-air profile with the certificate and an EAP-TLS Wi-Fi profile.
  - Android: the Network Setup Assistant from Google Play.
- **The CoA at the end.** ISE sends a CoA, and Windows, macOS and Android devices reconnect
  to the secure 802.1X network.
- **Single or dual SSID.** With a single SSID, onboarding and access share the WLAN. With
  dual SSIDs, a provisioning SSID hands over to the secure one, and iOS users must
  join it themselves.
- **Limits.** The BYOD flow does not work on a device connected through Secure Client's
  Network Access Manager. An access key from the portal ties the browser session to the
  Network Setup Assistant against session hijacking.
- **Randomized MAC addresses.** ISE's provisioning service generates a GUID per device (for
  Windows, iOS and Android) and can write it, with the MAC address, into the certificate's
  SAN. For Android 10 and later, the default BYOD rule must drop its BYOD_is_Registered and
  MAC_in_SAN conditions.
- **Other portals.**
  - My Devices: employees register devices that have no supplicant profile.
  - Certificate Provisioning: certificates for devices that cannot onboard (point-of-sale
    terminals, for example).

**ISE certificate authority** [19]:
- **Hierarchy.** The primary PAN is the root CA, and each PSN a subordinate CA (SCEP RA). The
  ISE root can itself be a subordinate of an external PKI.
- **What it does.** It issues endpoint certificates, stores them and their keys, and answers
  OCSP on port 2560, with up to two OCSP servers per CA.
- **An external CA instead.** ISE can enrol devices through SCEP profiles pointing to
  external CAs, failing over after three unanswered requests.

### Threat containment

How another product's detection changes an endpoint's access through ISE 3.5. Firewalls,
flow analytics ([secure-network-analytics.md](secure-network-analytics.md)) and other
systems trigger it over pxGrid.

**Adaptive Network Control (ANC)** [20]:
- **What it is.** A service on the administration node that changes an endpoint's
  authorization state without editing the authorization policy. An administrator invokes it
  from the GUI, or a third-party system through pxGrid; it needs an Advantage licence.
- **Actions.** Quarantine, Shut_Down, Port_Bounce and Re_Authenticate; only Quarantine and
  Re_Authenticate can be combined.
- **How the policy reacts.** Exception authorization rules match the `ANCPolicy` attribute
  and give the restricted permissions (a quarantine VLAN that exists on the endpoint's
  network device, for example).
- **CoA.** Assigning or removing Quarantine, Port_Bounce or Re_Authenticate triggers a CoA.
  Shut_Down shuts the switch interface with a CoA and is not undone by removing the policy:
  the port must be reset by hand. It does not apply to wireless.
- **Scale.** No limit on the number of quarantined endpoints or the quarantine time.
- **Unique IDs.** From 3.5 patch 5 an ANC policy can follow an endpoint by MDM GUID or
  posture UDID as well as by MAC address, for endpoints with several MAC addresses [15].

**Threat-Centric NAC (TC-NAC)** [21]:
- **Adapters.** Cisco Secure Endpoint (threat events and indicators of compromise), and the
  vulnerability scanners Qualys (Enterprise Edition only), Rapid7 Nexpose and Tenable
  Security Center (CVSS scores and, for Tenable from 3.3 patch 4, more attributes).
- **Policy.** Authorization rules can match the scores, for example
  `Qualys-CVSS_Base_Score > 7.0` → quarantine. ISE sends a CoA when a vulnerability event
  arrives, but not on a threat event. Secure Endpoint's threats give visibility only: it
  has no attribute that policy can match on.
- **Requirements.** An ISE Premier licence; the service runs on one node of the deployment
  only.

## pxGrid

pxGrid (Platform Exchange Grid) is how other products exchange context with ISE: they read
sessions, groups and profiles, publish endpoint data into ISE, and call ANC actions.

**Standard status.** pxGrid is Cisco's protocol, and no RFC defines it:
- **Public specification.** Cisco publishes it, with samples, in an open GitHub repository
  (Apache-2.0) [25].
- **Built on standards.** It runs on HTTPS, JSON and WebSocket, with STOMP as the messaging
  protocol inside the WebSocket [25]. The services, topics and data models on top are
  defined only by Cisco.
- **XMPP history.** pxGrid 1.0 was XMPP-based. ISE 3.5 accepts only pxGrid 2.0, so 1.0
  integrations no longer work [23]. ISE 3.0 was the last release to support pxGrid 1.0
  [27].
- **The nearest RFC.** RFC 8600 (XMPP-Grid, Proposed Standard, June 2019; mostly Cisco
  authors) specifies a broker-based publish-subscribe grid for security information over
  XMPP [26]. It does not mention pxGrid, and a client written to it cannot talk to ISE's
  pxGrid 2.0.

**Protocol (pxGrid 2.0)** [23], [25]:
- **Roles.** A controller handles discovery, authentication and authorization. Providers
  publish data or answer queries; consumers query or subscribe.
- **Control plane.** HTTPS POST with JSON on TCP 8910 (`/pxgrid/control/...`), in three steps:
  1. `AccountActivate`: a new account stays PENDING until an administrator approves it.
  2. `ServiceLookup`: returns a service's nodes, URLs and topics, for example
     `com.cisco.ise.session`.
  3. `AccessSecret`: returns a per-pair secret, which ISE uses as the HTTP Basic password.
- **Data.**
  - REST queries, all POST, for example `getSessionByIpAddress`.
  - Push events over a WebSocket pub/sub service (`com.cisco.ise.pubsub`), where the client
    sends `STOMP SUBSCRIBE <topic>`.
- **Loss detection.** Topics carry sequence IDs. A gap tells the subscriber to fetch the
  missing data; sequence 0 means the publisher restarted and the subscriber must clear its
  cache and bulk-download. Supported for Session Directory and TrustSec configuration, and on
  by default [23].
- **Filtering.** From ISE 3.4, a subscription can filter TrustSec SXP and the Session
  Directory session and group topics, before the bulk download and before live data [23].
- **API limits.** 50 concurrent requests, and 5 authentication failures per source IP within
  5 minutes [25].

**What ISE shares** [23], [24]:
- **Out of ISE.** Session Directory context (user, IP, MAC, SGT, profile, posture). TrustSec
  tag definitions and SXP bindings, both publish and subscribe. Endpoint profiles by fully
  qualified name. Bulk downloads of tags and profiles. Secondary SGTs, in the session topic.
- **Into ISE.** Context-In lets a partner publish endpoint asset data that ISE can use in
  policy. Partners can invoke ANC to quarantine an endpoint.
- **pxGrid Direct**, a separate feature, pulls endpoint attributes from external REST APIs
  that return JSON [23].

**Nodes and availability** [23], [24]:
- **Licence.** The pxGrid persona needs ISE Advantage.
- **Nodes.** Up to four pxGrid nodes, Active/Active; at least two for high availability.
  Clients should be configured with every node's address.
- **PAN dependency.** Account activations stop while the PAN is down until it is promoted.
  Providers re-register every 7.5 minutes, and the PAN deletes those that don't.
- **Failover.** A subscriber that moves to another node bulk-downloads again. With Cisco
  Secure Firewall Management Center already subscribed to the secondary node, recovery can
  take as little as 2 minutes.

**Client control** [23], [24]:
- **Authentication.** A client certificate, which Cisco prefers, or a password.
  - Password accounts are off by default, and when on, clients cannot be auto-approved.
  - Auto-approval of certificate accounts is off by default; enable it only when every
    client is trusted.
- **Certificates.** Client and server certificates must differ.
  - Key Usage needs Digital Signature and Key Encipherment.
  - Extended Key Usage needs both Client and Server Authentication.
  - Old ISE self-signed certificates whose Netscape Cert Type is SSL Server only are now
    rejected.
- **Authorization.** pxGrid policies map a service and operation (`<ANY>`, `publish`,
  `publish /topic/...`, `gets`, `sets`, `subscribe <topic>`) to client groups; ANC and EPS
  are predefined groups. Once a group is attached to a service, clients outside every group
  lose that service. Assigning a new group to one client can therefore cut off the others.

**Partner integrations.** Cisco keeps a list of third-party integrations with ISE, giving the
API each one uses, the ISE release it needs, and its topics [27]:
- **Firewalls** subscribe to sessions and TrustSec data and build policy from user, IP and SGT:
  - Check Point: SessionDirectory and TrustSecMetaData.
  - Fortinet FortiManager and FortiGate: session directory, mapped to dynamic tags.
  - Cisco Secure Firewall: also EndpointProfiles, with EPS for threat containment.
- **IoT and OT visibility** tools publish asset data with Context-In (EndpointAsset) and
  subscribe to ANC: Armis, Medigate by Claroty, Nozomi, Ordr, CyberMDX, Cynerio, Asimily,
  Cisco Cyber Vision and Cisco Industrial Network Director.
- **NAC and visibility:** Forescout takes sessions and static SXP tags.
- **DNS and IPAM:** Infoblox subscribes to sessions and EPS and publishes IPAM and DHCP data.
- **SIEM and SOAR:**
  - IBM QRadar's pxGrid app subscribes to sessions, MDM, ANC and RADIUS failures, and
    Securonix, LogRhythm and LiveAction also use pxGrid.
  - Splunk, Google Chronicle, Rapid7 InsightIDR and RSA NetWitness take ISE syslog.
  - Splunk SOAR and ThreatConnect act through the ANC or ERS API.
- **Not pxGrid.** MDM servers integrate through the MDM API. Vulnerability scanners (Qualys,
  Rapid7, Tenable) go through TC-NAC. ServiceNow and CyberArk use the ERS or other APIs.

The list is maintained in a Cisco Community article, so check each integration with the
partner's own documentation.

## ACI integration (Common Policy)

ISE shares groups and their IP bindings between a campus (TrustSec, SD-Access) and Cisco ACI
data centers. In ISE 3.4 and later this is the **ACI connection**, one of the workload
connectors of the Common Policy framework [9]. The SD-Access side is in
[catalyst-campus-solution.md](catalyst-campus-solution.md#data-center-handoff) and the APIC side in
[aci.md](aci.md#ise-integration-common-policy). A test of the whole chain is
[2026-12-sda-aci-common-policy.md](../../pocs/2026-12-sda-aci-common-policy.md).

**What crosses between the domains** [9], [11]:

| Direction | ISE takes | The other side gets |
|---|---|---|
| ACI → campus | The EPGs and ESGs selected on the connection, each turned into a security group (SGT), and the IP addresses of their endpoints as IP-SGT bindings | SXP peers and pxGrid consumers, sorted into SGT domains by **inbound SGT domain rules**; bindings with no rule go to the default SGT domain |
| Campus → ACI | The SGTs and bindings matched by an **outbound SGT domain rule** | APIC creates an external EPG per SGT on each L3Out the rule names, with one host subnet per binding, and attaches the contracts chosen in the rule |

- **It shares groups and bindings, nothing else.** Routing between the domains is built
  separately ([Data center handoff](catalyst-campus-solution.md#data-center-handoff)). Each domain
  classifies the other's endpoints by IP address alone: ACI matches a campus host's /32 in the
  external EPG of its L3Out, and an SD-Access border looks up a DC endpoint's IP in the bindings
  it receives over SXP [11], [8]. Each domain enforces its own policy: the campus policy on the
  SD-Access borders, ACI contracts on the ACI leaves [8].
- **ISE is the configuring platform.** Connections, EPG selection and the domain rules are set
  in ISE; APIC only shows them ([aci.md](aci.md#ise-integration-common-policy)) [11]. In an
  SD-Access network,
  Catalyst Center is the policy administration point: security groups, contracts and the
  policy matrix are read-only in ISE, so the campus policy toward ACI groups is written in
  Catalyst Center [8].
- **External EPG names.** ISE 3.4 named them `ISE_SGT_<tag>`; ISE 3.5 names them
  `ISE_<security group name>`. There is no migration: an ISE 3.4 deployment with outbound rules
  disables them before the upgrade and re-enables them after it [9], [12].
- **Versions.** ISE 3.4 patch 1 and APIC 6.1(2) or later [13], with Catalyst Center 2.3.7.7 or
  later [9]. The ISE 3.5 guide gives ACI 6.1.1 [9], a beta release on the APIC side
  ([aci.md](aci.md#ise-integration-common-policy)). Catalyst Center releases before 2.3.7.7 limit SGT names
  to 32 characters, so the naming convention for ACI groups must fit [9].
- **Licence.** The connection needs an Advantage, Premier or 90-day evaluation licence [9];
  each campus endpoint that gets an SGT already takes an Advantage licence
  ([Licensing](#licensing)).
- **Before it.** ISE 2.1 integrated with one APIC cluster over REST APIs only, for one tenant,
  one VRF and one L3Out. There is no migration path to the ACI connection: the old integration
  is removed (which deletes its groups, bindings and contracts on both sides) and rebuilt, in
  a maintenance window [13].

**Scale** (APIC knowledge base, per ACI fabric unless stated) [11]:

| Parameter | Limit |
|---|---|
| ACI fabrics (sites or clusters) | 75 |
| ISE connections per fabric | 3 |
| Tenants / VRFs / L3Outs per fabric | 10 / 50 / 500 |
| SGTs per L3Out | 250 |
| EPGs and ESGs published from one fabric to ISE | 1,000 |
| SGTs subscribed by one fabric from all ISEs | 500 |
| IPv4 and IPv6 bindings per fabric per ISE connection | 32,000 |
| IPv4 and IPv6 bindings received by one fabric from all ISE connections | 64,000 |
| Bindings for the solution | 2 million |

The Common Policy validation tested 8,000 bindings per external EPG and 32,000 endpoints per
fabric [8]. On the campus side, bindings above a device's scale are dropped and not sent to
the SXP devices: size the inbound rules to the border's binding scale in the Catalyst Center
data sheet [9].

**Behaviour to design for:**

- **Same IP twice.** If two endpoints have the same IP address, the latest binding event from
  that ACI connection overwrites the earlier one [9]. Overlapping prefixes in different ACI
  VRFs therefore yield one binding, not two.
- **Deletions.** An EPG or ESG deleted in ACI is deleted in ISE with its bindings, unless an
  inbound or outbound rule uses it; then it stays and must be deleted by hand. Alarms are
  raised in both cases [9]. An SGT removed from an outbound rule removes its external EPG in
  ACI [9].
- **An SGT learned from ACI.** An outbound rule that selects an SGT originating from the
  destination ACI pushes that binding back to the same ACI [9].
- **Loss of connection.** The connection shows Disconnected and an alarm is raised; on
  reconnection ISE resynchronizes and runs a configuration drift check, which it also runs after
  an ISE restart [9]. Configuration rollback on APIC is not supported and can leave ISE and ACI
  out of step [11].
- **PSN reload.** pxGrid consumers learn bindings from the SXP-enabled PSNs. A reloaded PSN
  deletes and relearns its bindings, and takes about 10 minutes to restart its services; the
  ACI connection must then be suspended and reconnected to repopulate its details [9].
- **APIC failover.** The connection runs on one APIC of the cluster; if that node goes down,
  another takes over in about five minutes [11].
- **One SGT, one connection.** An SGT is tied to one ISE connection; several ISE connections
  programming the same L3Out must use unique SGT names [11].
- **pxGrid certificates.** From ISE 3.5 patch 4, pxGrid client certificates are checked with
  OCSP or CRL; an integration whose client certificate fails the check stops working after the
  upgrade [12].

**Placement.** pxGrid and SXP services run on at least one node [9]. The SD-Access borders peer
with the PSNs over SXP once per virtual network
([catalyst-campus-solution.md](catalyst-campus-solution.md#data-center-handoff)), so the PSNs must be reachable
from inside every VN that receives DC bindings [8].
With several ACI connections, the SXP nodes must be configured identically to listen to the
same network devices [9].

## Open items

- **Latency inside a distributed deployment.** The Catalyst Center latency figure shows "10 msec
  RTT" and "300 msec RTT" for the ISE personas without naming the node pairs [5]; the scale guide
  gives 300 ms from the primary PAN to any node [2] and tested its session limits with under 5 ms
  between nodes [2].
- **RADIUS over TLS (TCP).** The ISE 3.5 guide documents RADIUS over DTLS (UDP 2083) and no
  RADIUS over TLS on TCP [9], [10]; check the release notes or a TAC note before designing
  a network device that only speaks RADIUS over TLS.
- **Cisco Private 5G licence.** The guide gives the configuration [10] but not which ISE
  tier a 5G session consumes.
- **Third-party validated list.** The tested devices in the guide's table [10] are older
  models (for example HP 3800 and 2920, Juniper EX3300); current models need a custom
  profile or Cisco's community profiles, which are not after-sales documentation.
- **Older SNS appliances.** The scale tables still list the SNS 3600 and 3700 series [2]. The SNS 3615,
  3655 and 3695 are off sale since Aug. 17, 2023, with support until Aug. 31, 2028 [29]. The status of
  the 3700 series was not checked.

## References

[1] "Cisco Identity Services Engine - Release Notes," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/security/identity-services-engine/products-release-notes-list.html (accessed 2026-12-06). Verification: the newest release listed, "Release Notes for Cisco Identity Services Engine, Release 3.5" (Oct. 27, 2026).

[2] "Performance and Scalability Guide for Cisco Identity Services Engine," Cisco, updated Oct. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/performance_and_scalability/b_ise_perf_and_scale.html (accessed 2026-12-06). Verification: Table 1 Types of Cisco ISE nodes; Table 2 Types of Cisco ISE deployments; "Sizing guidelines for Cisco ISE deployment"; Table 3 (deployment sessions per SNS model and its note on SNS 3800 from ISE 3.3 patch 7); Table 4 (PSN sessions); "RADIUS deployment selection criteria"; Table 5 (RADIUS TPS); Table 6 (network device entries); Table 7 notes (AD/LDAP latency, TACACS+ on a RADIUS PSN); Table 11 Deployment scale limits; Table 25 SNS 3800 specifications; "Cisco ISE virtual machine and cloud platforms".

[3] "Cisco ISE Licensing Guide," Cisco, updated Jul. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/identity-services-engine/ise-licensing-guide-og.html (accessed 2026-12-06). Verification: 3 "Prerequisites for Cisco ISE deployment" and Table 1 (SNS-3815-K9, -3855-K9, -3895-K9); 4 Evaluation; 4.1.1 and Table 3 (tiers and features); 4.1.2 and Table 4 (license consumption); Table 5 (Device Admin, VM and free VM licences); 4.1.4 (compliance); 5 "Order Cisco ISE licenses" (three ordering methods) and 5.1 (à la carte from 50, 1, 3 or 5 years); 5.2 (AWS and Azure); 8 "Cisco ISE 3.5 licensing alignment".

[4] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-06). Verification: "SD-Access site reference models", "Fabric site reference models" ("ISE Policy Service nodes are also distributed across the sites to meet survivability requirements").

[5] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: "Technical specifications", "Latency requirements", Figure 1 "Maximum latency supported, roundtrip time".

[6] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Licensing," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_licensing.html (accessed 2026-12-06). Verification: "Cisco ISE Licenses" (tier, Device Administration, Virtual Appliance and Evaluation licences); Table 1 Cisco ISE Tier Licenses (Essentials, Advantage, Premier, and the ISE 3.5 consumption notes for TrustSec, profiling and pxGrid).

[7] "Cisco Catalyst 9600 Series Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-swit-ser-cte-en.html (accessed 2026-12-06). Verification: "Hardware and software order overview" and Table 1, "Cisco ISE licenses included with Advantage term licenses" (9600 and 9400: 40, 9500 and 9300: 10 endpoint sessions); the Cisco DNA subscription "does not include ISE licenses".

[8] "Cisco Common Policy Integration Guide," Cisco, updated Jan. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/common-policy-integration-guide.html (accessed 2026-12-08). Verification: "Scale", Table 1; "Cisco ISE and ACI integration"; "ISE integration with Cisco Catalyst Center" (Catalyst Center as policy administration point, ISE read-only); "Policy enforcement in SD-Access Border Nodes" (SXP listener per VN from a loopback in the VN, Figure 3).

[9] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Segmentation," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_segmentation.html (accessed 2026-12-08). Verification: "Workload connectors"; "Connect Cisco Application Centric Infrastructure with Cisco ISE" (terminology, "Data synchronization between Cisco ISE and Cisco ACI", the note on two endpoints with the same IP address); "Add a Cisco ACI connection" (prerequisites and licence, naming convention and the 32-character note, SGT numbering range, the notes on PSN restart and multiple ACI connections); "Add inbound SGT domain rules"; "Add outbound SGT domain rules" (destinations, contracts, the note on SGTs that originate from the destination ACI); "Add workload classification rules" (binding scale note); "SGT bindings" (PSN reload note); "Compatibility matrix for Cisco ACI integration"; "Alarms generated for workload connectors"; "Connect Cisco Meraki Dashboards with Cisco ISE"; "TrustSec Components" (Environment Data Download, Security Exchange Protocol); "Push Button"; "Push Configuration Changes to Non-CoA Supporting Devices"; "Deploy IP and hostname SGT static mappings"; Table 160 "TrustSec CoA Summary"; "Authorization Policy Predefined and Default Rule Configurations" (rules return authorization profiles and security groups, the default rule denies); "Configure Authorization Policies" (step 9, Results Security Groups, inline creation and tag value); "Cisco ISE Authorization Profiles" (Common Tasks: Primary Security Group with virtual network and VLAN name, Secondary Security Groups from 3.5 patch 5; the note on secondary SGTs over pxGrid); "General TrustSec Settings" (Security Group Tag Numbering, Automatic Security Group Creation, off by default, auto-created SGTs not deleted with the rule); "Security Groups Configuration" (sequential tags, reserved range, IP-to-SGT mappings up to 10,000 and mapping groups); "Add Security Group Access Control Lists" (name, IP version, content, supported syntax, saving despite failed validation, examples with a catch-all, platform syntax table and port-range note, predefined SGACLs listed only by ERS); "Egress Policy" (cells, enforcement by the TrustSec device); "Egress Policy Table Cells Configuration" (no duplicate cell; status, SGACLs, final catch-all); "Monitor Mode" and "Features of Monitor Mode"; "The Unknown Security Group" (tag 0, unknown cells); "Default Policy" (⟨ANY, ANY⟩, appended to every cell, separate query, Enabled or Monitored, catch-all options). Policy sections read in the PDF of the guide, last modified Oct. 28, 2026, on 2026-12-11. Endpoint authentication sections read in the HTML guide on 2026-12-12: "Policy Sets" and "Network Access Policy Terminology" (policy set order, allowed protocols or proxy, identity source sequences); "Authentication Policy Result Options" and "Use Cases for Using Continue as the Course of Action for Authentication Failures"; "Supported Network Access Policy Set Protocols"; "Allowed Protocols" (Allow TEAP, inner methods, EAP chaining and EapChainingResult, Allow Password Change and Windows Server 2025, Require Message Authenticator for all RADIUS Requests, Allow 5G); "RADIUS Settings" (DTLS authentication and accounting port 2083, Enable RADIUS/DTLS Client Identity Verification); "Configure security settings" (TLS 1.2 default, Allow TLS 1.3 for EAP-TLS, TEAP and PEAP, not as inner method, no resumption, all nodes restart).

[10] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Secure Access," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_secure_wired_access.html (accessed 2026-12-09). Verification: "Network Device Definition Settings", Advanced TrustSec Settings: "Download Environment Data Every", "Download SGACL Lists Every" (default one day), "Send Configuration Changes to Device" (CoA or CLI (SSH)), "Send From" (PAN or PSN; PAN when the PSN is down). Read again on 2026-12-12: "RADIUS Authentication Settings" (minimum shared secret length, default four, best practice 22; second shared secret; DTLS Required, fixed DTLS shared secret, DTLS CoA port and issuer CA, DNS name; Send Message-Authenticator on all response packets; KeyWrap, RFC 3394); "IPsec Security to Secure Communication Between Cisco ISE and NAD" (MD5 in RADIUS and TACACS+, tunnel and transport modes, PSK or X.509, one interface per PSN, native IPsec only from 3.4); "Third-Party Network Device Support in Cisco ISE"; "URL Redirect Mechanism and Auth VLAN"; "CoA Types"; "Network Device Profiles" and Table 9 "Vendor Devices Tested with Cisco ISE"; "Mobile Device Manager Interoperability with Cisco ISE", "Supported Mobile Device Management Use Cases" (registration redirect, four-hour compliance polling, remote actions) and "Verified Unified Endpoint Management and Mobile Device Management servers"; "Handle Random and Changing MAC Addresses with Mobile Device Management Servers" (GUID in the MDM-issued certificate, SAN URI recommended, certificate-based authentication only); "Configure Cisco Private 5G as a Service" (from 3.2, SMF over RADIUS authorize-only and accounting, OpenAPI and ERS, 5GaaS APIs, UseCase FiveG, 5G condition on Cisco-5g-serving-network-name, IMEI: prefix).

[11] "Cisco APIC and Cisco ISE Integration," Cisco, updated Jan. 12, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/aci/apic/kb/cisco-apic-ise-integration.html (accessed 2026-12-08). Verification: "New and Changed Information" (6.1(1) limited availability, 6.1(2), 6.1(3)); "Overview of the Cisco APIC-ISE integration" (binding); "Integrating Cisco APIC with Cisco ISE" (configurations are performed from ISE); "Guidelines and limitations for the Cisco APIC-ISE integration" (ISE 3.4P1, five-minute takeover, one SGT per ISE connection, no rollback); "Supported scale numbers for the Cisco APIC-ISE integration"; "Details from the Tenants tab" (the banner on ISE-created external EPGs).

[12] "Release Notes for Cisco Identity Services Engine, Release 3.5," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/release_notes/cisco-ise-release-notes-35.html (accessed 2026-12-08). Verification: "Support ACI for global security group" (EEPG naming `ISE_<SG_NAME>`, no migration support); Table 6, "Cisco ISE release 3.5 patch 4: Changes in behavior", "OCSP validation for pxGrid client certificates"; patch 4 general availability 2026-09-14.

[13] "Migrating from Integration with ACI Introduced in ISE 2.1 to ISE 3.4 Common Policy: An ISE Prescriptive Guide," Cisco, updated Mar. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/migrate-from-ACI-phase-1-to-Common-Policy.html (accessed 2026-12-08). Verification: "Introduction" (phase 1: REST APIs, one APIC cluster, one tenant, one VRF, one L3Out); "Comparison Table"; "Migration from Phase 1 to Common Policy" (no official migration strategy, maintenance window); "Pre-migration Requirements" (ISE 3.4 patch 1, APIC 6.1(2)); "Workflow to Migrate to Common Policy", step 1 (what disabling the integration deletes).

[14] "Cisco Private 5G," support page, Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/wireless/private-5g/series.html (accessed 2026-12-12). Verification: the page header, "Status: Available" and "Series Release Date: 31-JAN-2022" (the page renders these with JavaScript; read with headless Chrome).

[15] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Asset Visibility," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_asset_visibility.html (accessed 2026-12-12). Verification: "Network Probes Used by Profiling Service"; "IP Address and MAC Address Binding"; "RADIUS Probe" (runs by default, device sensor attributes in accounting); "Configure Probes for Each Cisco ISE Node"; Table 50 "Change of Authorization Issued for Each Type of CoA Configuration"; "Certainty factor" (default minimum 10); "Profiler Feed Service"; "Multi-Factor Classification for Enhanced Endpoint Visibility" and "Rule Prioritization" (four MFC attributes, default from 3.3, Advantage); "Cloud Multi-Factor Classification Profiler"; "Enable Cisco AI Analytics" and "Cisco AI-ML Rule Proposals for Endpoint Profiling" (Smart Licensing with Advantage, no SSM On-Prem, SLR or evaluation; 12-hour sharing, 7 days analysed every 24 hours, no IP or MAC); "Wi-Fi Device Analytics Data from Cisco Catalyst 9800 Wireless LAN Controller" (IOS XE 17.10.1, Apple, Intel, Samsung); "Anomalous behavior detection in Cisco ISE" (AnomalousBehavior attribute, CoA, strict reprofiling for Service-Type Call-Check from 3.5 patch 4, probe parity) and "Configure anomalous behavior detection and scope"; "Unique ID support for Adaptive Network Control policies" (from 3.5 patch 5: MAC address, MDM GUID, posture UDID).

[16] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Compliance," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_compliance.html (accessed 2026-12-12). Verification: "Posture Types" (Agent, Agent Stealth, Temporal Agent and its unsupported conditions and macOS VLAN note, Agentless); "Agentless Posture" (prerequisites, ports 5985 and 22, credentials, PowerShell and cURL versions, sudoers, supported and unsupported conditions, operating systems, dual stack note, no CWA or redirect ACL), "Agentless Posture Process Flow" (steps 1 to 10, Accounting Start note), "Agentless Posture Configuration" (plug-in 4.9.01095, three authorization rules, Endpoint Login Configuration) and "Endpoint Scripts Settings" (PowerShell and SSH port numbers); "Posture General Settings" (Remove Agentless Plugin after each run); the note that fingerprint verification and the policy integrity check are skipped for temporal and agentless flows; "Before you begin" in client provisioning (Windows Agentless not on ARM64); "Sessionless posture" and "Sessionless posture flow and reassessment" (TCP 8443, SGT); "Posture mutual TLS" (TCP 8249, no identity binding, Windows and Linux); "Set Posture Status for Nonagent Devices"; "Continuous reassessment of endpoints" (Table 3, 10-minute polling) and "Configure continuous reassessment" (Session:PostureInitialStatus); "Periodic reassessment" (compliant endpoints only, no PSN failover support); "Extend posture lease when reassessment is compliant" (Tables 4 and 5, posture CoA); "Posture Lease" (1 to 365 days, no trigger on expiry); "Posture State Synchronization"; "Client Provisioning Without URL Redirection for Different Networks" (needed when a third-party NAC lacks CoA); Call Home List settings; the agentless workflow step that enables Web Redirection with Client provisioning (Posture) and a redirect ACL.

[17] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Guest and Secure WiFi," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_guest.html (accessed 2026-12-12). Verification: "Guest and Sponsor Accounts" (sponsors, self-registration with approval, employees through credentialed portals, Session-Timeout set to remaining account time); "Guest Portals" (Hotspot, Sponsored-Guest, Self-Registered); "Credentials for Guest Portals" (access and registration codes); "Guest Access with Hotspot Guest Portals" (Device Registration WebAuth, GuestEndpoints); "Social Login for Self-Registered Guests".

[18] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Bring Your Own Device (BYOD)," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_byod.html (accessed 2026-12-12). Verification: "Personal devices on a corporate network"; "Certificate Provisioning portal"; "Bring Your Own Device portal" (no BYOD flow over Network Access Manager); "My Devices portal"; "BYOD deployment options and status flow" (single or dual SSID); "Employee connects to network" (Network Setup Assistant, iOS over-the-air profile, certificate with MAC address and username, CoA, Android 10 rule change, administrator rights on Windows); "Access key authentication mechanism".

[19] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Basic Setup," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_basic_setup.html (accessed 2026-12-12). Verification: "Cisco ISE CA Service" (primary PAN root CA, PSNs subordinate CAs as SCEP RA, issuance, key management, storage, OCSP); "Configure Cisco ISE Root CA as Subordinate CA of an External PKI"; "MAC Randomization for BYOD" (GUID, SAN with MAC address and GUID); "Simple Certificate Enrollment Protocol Profiles" (failover after three unanswered requests); "Cisco ISE CA Service Online Certificate Status Protocol Responder" (port 2560); "OCSP High Availability" (two OCSP servers per CA).

[20] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Maintain and Monitor," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_maintain_monitor.html (accessed 2026-12-12). Verification: "Adaptive Network Control" (administration node, GUI or pxGrid, Advantage, quarantine VLAN, no limits on number or duration, Shut_Down not for wireless); "Configure Network Access Settings" (Quarantine, Shut_Down, Port_Bounce, Re_Authenticate; combinations; CoA on assignment; ANCPolicy attribute).

[21] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Threat Containment," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_threat_containment.html (accessed 2026-12-12). Verification: "Threat Centric NAC service" (adapters, Qualys Enterprise Edition only, Secure Endpoint without a policy attribute, Tenable attributes from 3.3 patch 4, CoA on vulnerability but not threat events, Premier, one node).

[22] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Configure Group-Based Access Control Policies and Analytics," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_configure-group-based-access-control-policies-and-analytics.html (accessed 2026-12-22). Verification: "Edit an access contract" (ISE provides the runtime policy download; the TrustSec Security Groups, SGACL and Egress Policy screens are read-only in ISE).

[23] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Cisco pxGrid," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_pxgrid.html (accessed 2026-12-22). Verification: "Cisco pxGrid and ISE" (note: pxGrid 2.0 only, pxGrid 1.0 XMPP-based no longer works; REST and WebSocket; pxGrid Direct; Context-in; what pxGrid can share); "pxGrid Overview" (controller, provider, pubsub, subscriber; discovery, authentication, authorization); "High Availability for pxGrid 2.0" (Active/Active, up to four nodes, PAN dependency, 7.5-minute re-registration, port 8910); "Loss Detection"; "pxGrid Failover and Recovery" (FMC recovery as low as 2 minutes); "pxGrid Filtering" (from 3.4); "pxGrid Client Management" and "Control pxGrid Policies" (services, operations, groups EPS and ANC, the note on clients without a group); "pxGrid Settings" (auto-approval and password accounts off by default); "Generate Cisco pxGrid Certificate" (certificate requirements).

[24] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Deployment," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_deployment.html (accessed 2026-12-22). Verification: "Cisco pxGrid node" (what pxGrid shares; the note that the pxGrid persona needs ISE Advantage); "High Availability for pxGrid 2.0"; "Deploy Cisco pxGrid Node"; "Configure Cisco pxGrid Settings"; "Control Permissions for Cisco pxGrid Clients" and "pxGrid Operations and Services Use Cases" (gets, sets, publish and subscribe operations).

[25] "pxgrid-rest-ws: Cisco pxGrid with REST and WebSocket," cisco-pxgrid, GitHub repository, Apache-2.0, commit 9803069e258bb8952b8b464ba62d9463c456a9fe. [Online]. Available: https://github.com/cisco-pxgrid/pxgrid-rest-ws (accessed 2026-12-22). Verification: the wiki pages "pxGrid Consumer" (control APIs on port 8910, AccountActivate, ServiceLookup, AccessSecret, certificate and password authentication, AccountCreate off by default) and "Cisco ISE services" (HTTP APIs all POST, WebSocket pubsub with STOMP, pxGrid policy operations, service list, limits of 50 concurrent requests and 5 authentication failures per source IP in 5 minutes).

[26] N. Cam-Winget, Ed., S. Appala, S. Pope and P. Saint-Andre, "Using Extensible Messaging and Presence Protocol (XMPP) for Security Information Exchange," RFC 8600, June 2019; Proposed Standard. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8600 — Abstract and §1 (XMPP-Grid applicability statement); §2 (broker, controller, provider, consumer, topic); §6 (publish-subscribe); author affiliations.

[27] "Cisco ISE Ecosystem Partner Integration Details," Cisco Community, Security Knowledge Base, edited Jun. 10, 2026. [Online]. Available: https://community.cisco.com/t5/security-knowledge-base/cisco-ise-ecosystem-partner-integration-details/ta-p/3645572 (accessed 2026-12-22). Verification: the introduction (ISE 3.0 the last release with pxGrid v1.0; consult the partner for current documentation) and the partner table (API type, minimum ISE release, RTC type and action, topics and attributes) for the partners named. The same table is published as Cisco support document 216128, which returned HTTP 403 to automated clients.

[28] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Asset Visibility," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_asset_visibility.html (accessed 2026-12-23). Verification: "Easy Connect" (modes, "Easy Connect Restrictions", "Easy Connect Enforcement Mode Process Flow", "Easy Connect Visibility Mode"); "Active Directory Requirements to Support Easy Connect and Passive Identity services" (all domain controllers in all domains).

[29] "End-of-Sale and End-of-Life Announcement for the Cisco Secure Network Server 3615, 3655 and 3695," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/identity-services-engine/secure-network-server-3615-3655-3695-eol.html (accessed 2026-12-26). Verification: Table 1, "End-of-Sale Date" and "Last Date of Support".

# First-Hop Security

Protection at the access port against a host that forges addresses on its own link: a source
IP address it was not given, a rogue DHCP server, or forged IPv6 Router Advertisements. The
switch builds a table that binds each address to where it was learned (a port, a MAC
address) and drops what does not match. Vendors sell this under their own names (DHCP
snooping, IP source guard, dynamic ARP inspection, RA guard); the IETF standardized the
method as SAVI (Source Address Validation Improvement), RA-Guard and DHCPv6-Shield.

## SAVI: binding addresses to anchors

**The framework** (RFC 7039, Informational) [1]:
- **Purpose.** SAVI stops hosts on the same IP link from spoofing each other's addresses. It
  complements ingress filtering (BCP 38) with finer-grained validation.
- **Binding anchors.** Each address is bound to an anchor: a host's EUI-48 or EUI-64, the
  switch port, a wireless security association, or a single-host tunnel.
- **Anchor strength differs.** A MAC address can be spoofed with little effort, and a switch
  port alone is not enough when several hosts sit behind it (concatenated switches). A
  device may combine them, for example the port plus the MAC address.

**SAVI for DHCP** (RFC 7513, Standards Track) [2]:
- **What it does.** It binds a DHCPv4- or DHCPv6-assigned address to an anchor by snooping
  the DHCP exchange, then filters packets whose source address is not bound. This is what
  vendors call DHCP snooping plus IP source guard.
- **Per-attachment attributes.**
  - *Trust*: no validation, for ports to routers or other SAVI devices; off by default.
  - *DHCP-Trust*: may send DHCP server-to-client messages, for the DHCP server and relay;
    off by default, so DHCP answers from other ports are dropped.
  - *DHCP-Snooping*: bindings come from DHCP on this port.
  - *Data-Snooping*: data packets may trigger a binding, for a host that kept its address
    without a DHCP exchange on this port; off by default.
  - *Validating*: source addresses are checked; by default the inverse of Trust.
- **The perimeter.** SAVI devices form a perimeter between trusted and untrusted regions.
  Each validates only its own attached clients, so devices inside the perimeter need not
  hold bindings for every client. DHCP server messages arriving across the perimeter are
  dropped.

**FCFS SAVI** (RFC 6620, Standards Track) [3]:
- **What it does.** For IPv6 addresses the host configures itself (SLAAC), the first host
  that claims an address owns it: the switch binds the address to the anchor where it was
  first used, and checks later packets against that anchor.
- **No host changes.** It uses only existing protocols, and validates local traffic only.
  Traffic a router forwards from other links is left to ingress filtering.

**Several methods on one switch** (RFC 8074, Standards Track) [4]:
- **Collisions.** When the same address appears on two anchors, a manually configured binding
  wins. Otherwise the first-come anchor wins, whether it was learned from SLAAC, SEND or DHCP.
- **Avoid them by design.** Use separate prefixes for DHCPv6 and SLAAC (the M bit for the DHCP
  prefix, the A bit for the SLAAC prefix), so that the methods never claim the same address.

## IPv6 RA-Guard and DHCPv6-Shield

**RA-Guard** (RFC 6105, Informational) [5]:
- **Why.** It is a light alternative to SEND: the Layer 2 device filters Router Advertisements.
- **Stateless.** RAs are accepted or dropped by port, sender MAC or IP address, prefix list or
  router priority. The simplest form allows RAs only on the port that faces the router.
- **Stateful.** The device learns the legitimate RA senders dynamically.

**RA-Guard implementation advice** (RFC 7113, Informational, updates RFC 6105) [6]:
- **The problem.** Some RA-Guard implementations could be bypassed with IPv6 extension headers
  or fragmentation.
- **The rules, on ports not allowed to send RAs:**
  - Pass packets whose source is not link-local or whose hop limit is not 255, since hosts
    discard such RAs anyway.
  - Parse the whole IPv6 header chain, with no byte limit.
  - Drop a first fragment that does not contain the whole header chain.

**DHCPv6-Shield** (RFC 7610, BCP 199) [7]:
- **What it does.** Only ports configured for it may receive DHCPv6 server messages bound for
  clients, which blocks rogue DHCPv6 servers. The RFC presents it as the IPv6 counterpart of
  the IPv4 practice called DHCP snooping.
- **The same parsing rules as RA-Guard.** Parse the whole header chain, and drop a first
  fragment without it.

## ARP inspection

No IETF or IEEE standard defines dynamic ARP inspection. Vendors check ARP packets against
the DHCP snooping bindings, on untrusted ports. The ARP mechanism itself is in
[arp.md](arp.md).

## Cross-vendor / variants

| Standard method | Cisco Catalyst 9300 (IOS XE 26.x) | Huawei CloudEngine S (V600R026C00) [8] | HPE Aruba CX 6300 (AOS-CX 10.19) [9] | HPE Juniper EX (Junos OS) [10] | Cisco Meraki, cloud configuration | Extreme Networks (Fabric Engine 9.4 [13], Switch Engine 34.1.1 [14]) | Fortinet FortiSwitch (FortiSwitchOS 8.0.2) [15] |
|---|---|---|---|---|---|---|---|
| Binding table (RFC 7039 anchors) | SISF device tracking: one table shared by the first-hop features, 802.1X, web authentication, TrustSec, LISP and EVPN | DHCP snooping table and a separate ND snooping table; static entries by hand | IP binding table, filled by DHCP and ND snooping; static entries by hand | DHCP snooping table and a separate DHCPv6 table; SLAAC snooping entries | DHCP snooping table; entries by hand through an allow list [11] | DHCP snooping table for IPv4 and IPv6; static entries by hand | DHCP snooping table; static entries by hand |
| SAVI-DHCP (RFC 7513) | DHCP snooping, with IP source guard (IP or IP plus MAC filtering, on access and trunk ports) | DHCP snooping, with IPSG (any mix of IP, MAC, interface and VLAN, on ports or VLANs) | DHCP snooping, with IP source lockdown (VLAN, IP, MAC and port) | DHCP snooping, with IP source guard (IP and MAC, on untrusted access ports) | DHCP servers blocked by MAC address [12]; no IP source guard described | DHCP snooping, with IP source guard (*Source IP lockdown* on Switch Engine) | DHCP snooping; IP source guard for IPv4 on the 200, 400E and T1024F-FPOE |
| FCFS SAVI (RFC 6620) | IPv6 source guard and prefix guard over SISF bindings | ND snooping: binds an address from its DAD message, if the prefix was announced on a trusted port; SAVI | ND snooping, with IPv6 source lockdown | SLAAC snooping, which can run DAD for the client; IPv6 source guard; neighbor discovery inspection | Not described | Not described: neighbor discovery inspection and IPv6 source guard use DHCPv6 and static entries | Not described |
| RA-Guard (RFC 6105, 7113) | IPv6 RA guard policy per port, EtherChannel or VLAN | IPv6 RA guard; ND snooping also drops RAs on untrusted ports | RA guard as part of ND snooping, with policies | RA guard by policy: source MAC and address, prefix, hop limit, preference | RA guard by MAC address, on MS switches only [12] | RA guard: by port role, address and prefix on Fabric Engine, by trusted port on Switch Engine | RA guard, standalone mode only; not on the 100 series |
| DHCPv6-Shield (RFC 7610) | IPv6 DHCP guard | DHCPv6 snooping with trusted interfaces | DHCPv6 snooping, with a DHCPv6 guard policy | DHCPv6 snooping with trusted interfaces | DHCPv6 guard, on MS switches only [12] | DHCPv6 guard on Fabric Engine; DHCPv6 snooping with trusted ports on Switch Engine | DHCPv6 snooping, standalone mode only; not on the 100 series |
| No standard | Dynamic ARP inspection (DHCP snooping bindings or ARP ACLs) | Dynamic ARP inspection against the DHCP snooping table | Dynamic ARP inspection against the binding table | Dynamic ARP inspection against the DHCP snooping table | Dynamic ARP inspection against the DHCP snooping table [11] | Dynamic ARP inspection (*ARP validation* on Switch Engine) against the DHCP snooping table | Dynamic ARP inspection against the DHCP snooping table; **not on the 300G and 600F** |

The facts and limits are in [cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md#first-hop-security)
and [huawei/campus-switch.md](../vendor-matrix/huawei/campus-switch.md#first-hop-security), with Huawei's limits in
a VXLAN fabric, M-LAG and VRRP.

On AOS-CX these functions do not work for clients in user-based tunneling; sizes and limits are in
[aruba-campus-switch.md](../vendor-matrix/hpe/aruba-campus-switch.md#first-hop-security).

On Juniper EX switches the portal sets the IPv4 functions only, and support in a fabric is limited; see
[juniper-campus-switch.md](../vendor-matrix/hpe/juniper-campus-switch.md#first-hop-security).

Under the Meraki dashboard, one Catalyst switch in a dashboard network removes the IPv6 guards from
its MS switches too; see
[meraki-campus-switch.md](../vendor-matrix/cisco/meraki-campus-switch.md#first-hop-security).

On Extreme's Fabric Engine these functions exclude private VLANs and switches that relay DHCP; on Switch
Engine the IPv6 functions exist from 34.1.1. See
[campus-switch.md](../vendor-matrix/extreme-networks/campus-switch.md#first-hop-security).

On FortiSwitches under a FortiGate there are no IPv6 guards; blocking the traffic between the hosts of a VLAN
is the substitute. See [campus-switch.md](../vendor-matrix/fortinet/campus-switch.md#first-hop-security).

## Design considerations

- **Trust only uplinks and DHCP servers.** Every access port stays untrusted. Ports toward
  routers, other enforcing switches and DHCP servers or relays are trusted, so the perimeter
  is the access layer [2].
- **Pick the anchor.** Port plus MAC address resists both MAC spoofing and several hosts
  behind one port better than either alone [1].
- **Static hosts need a source.** Hosts without DHCP get no DHCP binding. They need static
  bindings, data-triggered binding or FCFS-style learning, or their traffic is dropped once
  validation is on [2], [3].
- **Separate DHCPv6 and SLAAC prefixes**, so that two methods never claim one address [4].
- **Check RFC 7113 and 7610 compliance.** An RA guard or DHCPv6 guard that does not parse the
  full header chain can be bypassed with extension headers or fragments [6], [7].
- **Switches without the feature.** ARP inspection protects only hosts on switches that run
  it, so a domain that mixes checked and unchecked switches is only partly protected
  ([cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md#first-hop-security)).

## Relationship to other techniques

- [arp.md](arp.md): the ARP mechanism that ARP inspection checks.
- [nac.md](nac.md): 802.1X and MAB decide who may use a port; first-hop security decides which
  addresses the admitted host may use.
- [stp.md](stp.md): BPDU guard, the Layer 2 counterpart against rogue switches.

## References

[1] J. Wu, J. Bi, M. Bagnulo, F. Baker, and C. Vogt, Ed., "Source Address Validation Improvement (SAVI) Framework," RFC 7039, October 2013; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7039 — Abstract (prevent spoofing between nodes on one link, complement to ingress filtering); §3.2 (binding anchors: EUI-48/64, switch port, wireless security association, tunnels; MAC addresses spoofable, ports insufficient with concatenated switches; port plus MAC as a default).

[2] J. Bi, J. Wu, G. Yao, and F. Baker, "Source Address Validation Improvement (SAVI) Solution for DHCP," RFC 7513, May 2015; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7513 — Abstract (DHCPv4/DHCPv6 binding to an anchor, filtering forged sources, complement to BCP 38); §4.2.1 to §4.2.5 (Trust, DHCP-Trust, DHCP-Snooping, Data-Snooping and Validating attributes and their defaults); §4.3.1 and §4.3.2 (perimeter, DHCP server messages dropped across it, configuration guideline).

[3] E. Nordmark, M. Bagnulo, and E. Levy-Abegnoli, "FCFS SAVI: First-Come, First-Served Source Address Validation Improvement for Locally Assigned IPv6 Addresses," RFC 6620, May 2012; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6620 — §2.1 (local traffic only, SLAAC addresses, transit left to ingress filtering); §2.2 (no host changes); §2.3 (first-come address ownership, binding to Layer 2 anchor).

[4] J. Bi, G. Yao, J. Halpern, and E. Levy-Abegnoli, Ed., "Source Address Validation Improvement (SAVI) for Multiple Address Assignment Methods," RFC 8074, February 2017; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8074 — §5 (separate prefixes for DHCP and SLAAC, M and A bits); §6.1.1 (manual binding preferred, otherwise first-come).

[5] E. Levy-Abegnoli, G. Van de Velde, C. Popoviciu, and J. Mohacsi, "IPv6 Router Advertisement Guard," RFC 6105, February 2011; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6105 — Abstract (Layer 2 filtering as an alternative to SEND); §3 (stateless RA-Guard criteria); §4 (stateful RA-Guard).

[6] F. Gont, "Implementation Advice for IPv6 Router Advertisement Guard (RA-Guard)," RFC 7113, February 2014; Informational, updates RFC 6105. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7113 — §2 (evasion with extension headers and fragmentation); §3 (rules: pass non-link-local sources and hop limit other than 255, parse the whole header chain without a byte limit, drop first fragments without the full chain).

[7] F. Gont, W. Liu, and G. Van de Velde, "DHCPv6-Shield: Protecting against Rogue DHCPv6 Servers," RFC 7610, August 2015; BCP 199. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7610 — Abstract (filtering DHCPv6 server messages at the Layer 2 device, analogous to IPv4 DHCP snooping); §4 (ports explicitly configured to receive server messages); §5 (parse the whole header chain, drop incomplete first fragments).

[8] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > IP Addresses and Services Configuration > DHCP Snooping Configuration (Understanding DHCP Snooping), > ND Snooping Configuration (Understanding ND Snooping; Defense Against RA Attacks), > ARP Security Configuration (Understanding Dynamic ARP Inspection), > IPv6 RA Guard Configuration, > SAVI Configuration; > Security Configuration > IPSG Configuration (Understanding IPSG, Tables 1 and 2); Configuration Precautions of each. Confirmed Dec. 23, 2026.

[9] "DHCP snooping," AOS-CX 10.19 IP Services Guide, 6300, 6400 Switch Series, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/IP_Services_6300-6400/dhcp-snooping/dhcp-snooping.html (accessed 2026-12-23). Verification: introduction; "DHCPv6 guard". Same guide: "IP Source Lockdown"; chapter "ND snooping"; chapter "ARP".

[10] "Security Services Administration Guide," Junos OS, HPE Juniper Networking, published Dec. 14, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/security-services/security-services.pdf (accessed 2026-12-23). Verification: "Understanding and Using Trusted DHCP Servers" and the DHCP snooping topics; the topic on IP source guard; "Understanding SLAAC Snooping"; "IPv6 Neighbor Discovery Inspection"; "Understanding IPv6 Router Advertisement Guard".

[11] "How to Configure Dynamic ARP Inspection," Cisco Meraki Documentation, updated Dec. 11, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/How_to_Configure_Dynamic_ARP_Inspection (accessed 2026-12-24). Verification: "How DAI works"; "Supported models and firmware"; "DHCP requirement"; "DAI blocks static IP addresses".

[12] "MS DHCP Servers," Cisco Meraki Documentation, updated Oct. 6, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/Monitoring_and_Reporting/MS_DHCP_Servers (accessed 2026-12-24). Verification: "Email Alerts" (no DHCPv6 and RA guard on Catalyst switches; the page of a mixed network); "Default DHCP Servers Policy"; "RA Guard".

[13] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00 Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf (accessed 2026-12-24). Verification: chapter "Layer 2 Security" (Tables 172 to 177; restrictions).

[14] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB, Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf (accessed 2026-12-24). Verification: "IP Security"; "IPv6 First-Hop Security".

[15] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: rows for DHCP snooping, ARP inspection, source guard, RA
    guard and DHCPv6 snooping; note 15.

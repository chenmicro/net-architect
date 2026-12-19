# DDoS Mitigation

A distributed denial-of-service (DDoS) attack exhausts a resource: a link, a router, a firewall's
state table, or a server. Mitigation separates attack traffic from legitimate traffic and removes it
before that resource. The IETF standardizes the building blocks around the mitigator: the BGP
mechanisms that steer, discard or rate-limit traffic, and the DOTS signaling between the attacked
network and whoever can help. It does not standardize the mitigator itself. RFC 8811 places "the
operation of both the attack target and the mitigator" out of scope [3], and RFC 8903 says the
mechanisms that steer traffic to a mitigation provider "are out of scope of DOTS" [4]. Detection
algorithms, cleaning countermeasures and deployment modes ("inline", "off-path") are therefore
vendor terms, not standards: see [Cross-vendor / variants](#cross-vendor--variants).

## What the attack targets

RFC 4732 sorts denial-of-service by the resource it consumes [1]:

- **Links** (Section 2.7): "send enough non-congestion-controlled traffic such that a link becomes
  excessively congested". The loss can also drop routing adjacencies and block remote management
  of the router.
- **Firewalls** (Section 2.8): a stateful firewall can be attacked "by sending traffic that causes
  the firewall to hold excessive state or state that has pathological structure"; when it runs out
  of memory, most firewalls "fail disconnected".
- **End systems** (Section 2.1): application and operating-system resource exhaustion. A TCP SYN
  flood fills the listener's half-open connection table; SYN cookies avoid holding that state until
  the handshake completes [2].
- **Amplification** (Section 3): the attacker makes a third party send more traffic than the
  attacker sent.

RFC 4732 Section 4 notes that a flash crowd and a DoS attack cannot in principle be told apart, so
the first defence is provisioning for the foreseeable legitimate peak [1].

## Steering and filtering with BGP

All of these act on routers, so they work with any mitigator or none.

### Blackholing

- **Destination-based remote triggered blackhole (RTBH)**, RFC 5635 Section 3 [5]: every edge
  router has a static route for a discard address pointing to the null interface; announcing the
  attacked address in BGP with that discard address as next hop drops all traffic to it at the
  edge. This "does 'complete' the attack in that the target address(es) are made unreachable", but
  limits collateral damage to the rest of the network.
- **Source-based RTBH with uRPF**, RFC 5635 Section 4 [5]: announcing the attack's source
  addresses toward the discard route makes uRPF drop packets from them. Strict-mode uRPF drops
  legitimate traffic under asymmetric routing; loose mode can also drop legitimate traffic.
- **BLACKHOLE community** `65535:666`, RFC 7999 [6]: a well-known community asking neighbours to
  drop traffic toward the prefix. Its use between two networks "MUST be agreed upon by the two
  networks before advertising it" (Section 3.1). A receiver SHOULD add NO_ADVERTISE or NO_EXPORT
  [7] so the blackhole stays local (Section 3.2). Providers usually reject prefixes longer than /24
  (IPv4) or /48 (IPv6), but a blackhole should be as specific as possible, typically /32 or /128
  (Section 3.3).

### Diversion to a cleaning device and return

No RFC defines "diversion and injection". The closest is RFC 3882 Section 3, the sinkhole tunnel
[8]: announce the attacked address in iBGP with a community that only the entry routers match;
those routers change the next hop to a tunnel toward the sinkhole router, where the traffic is
analyzed and then "routed normally to the destination host". Every other router keeps the original
next hop. The modern form is a cleaning device that announces a host route for the attacked
address, receives the traffic, and sends the clean traffic back on a path that does not match that
route again. RFC 8903 Section 3.2 describes the same pattern toward a mitigation provider:
redirection "typically involves BGP prefix announcement or DNS redirection", and re-injection "may
be performed via tunneling mechanisms (e.g., GRE)" [4].

### BGP Flow Specification

RFC 8955 (IPv4) and RFC 8956 (IPv6) carry match rules in BGP: destination and source prefix, IP
protocol, ports, ICMP type and code, TCP flags, packet length, DSCP and fragment bits [9] [10].
The actions are extended communities (RFC 8955 Section 7):

| Action | Sub-type | Effect |
|---|---|---|
| traffic-rate-bytes | 0x06 | rate limit in bytes; a rate of 0 discards the flow |
| traffic-rate-packets | 0x0c | rate limit in packets |
| traffic-action | 0x07 | terminal and sample bits |
| rt-redirect | 0x08 | redirect to a VRF that imports the route target |
| traffic-marking | 0x09 | rewrite DSCP |

Validation (RFC 8955 Section 6, revised by RFC 9117 [11]): by default a FlowSpec route is feasible
only if it has a destination prefix component and its originator matches that of the best-match
unicast route for the destination, so only the network that owns the route to a destination can
filter traffic toward it.

**Redirect-to-IP**, RFC 10085 (December 2026) [12]: RFC 8955 can redirect only into a VRF, which
is "complex and cumbersome" without an L3VPN. RFC 10085 adds a redirect-to-IPv4 action
(IPv4-address-specific extended community, sub-type 0x0c) and a redirect-to-IPv6 action
(IPv6-address-specific, type 0x000c). The C bit sends copies of the matching packets instead of the
packets themselves. The RFC 8955/9117 validation still applies by default, plus an origin-AS check
on the target address (Section 2.1.1), and it "MUST be possible to disable" the additional checks
per EBGP session.

## Signaling: DOTS

DDoS Open Threat Signaling (DOTS) lets an attacked network ask another domain, or another part of
its own, to mitigate [3] [13]:

- **Architecture and requirements**, RFC 8811 and RFC 8612 [3] [13]: a DOTS client asks a DOTS
  server for mitigation; the server forwards a translated request to its mitigators, in a form DOTS
  does not define. The signal channel must keep working while attack traffic saturates the link
  (RFC 8811 Section 1.3).
- **Signal channel**, RFC 9132 [14]: CoAP over UDP with DTLS, or over TCP with TLS, on port 4646
  by default; it carries mitigation requests and heartbeats during the attack.
- **Data channel**, RFC 8783 [15]: RESTCONF, for bulk configuration such as aliases and drop or
  accept lists, used outside attack time.
- **Telemetry**, RFC 9244 [16]: normal-traffic baseline, attack and mitigation-efficacy attributes
  carried in the signal channel.
- **Call Home**, RFC 9066 [17]: the server initiates the connection to the client, for blocking an
  attack close to its source.
- **Use cases**, RFC 8903 [4]: a mitigation provider upstream of the Internet transit provider,
  and orchestration of several mitigation systems in one domain.

## Cross-vendor / variants

Each vendor builds detection and cleaning its own way (proprietary) and uses the standard pieces
above for steering. This section records where each one follows the RFCs, where it uses something
the RFCs do not define, and the vendor's own name for each deployment mode. The vendor files hold
the product detail.

| Vendor | Modes in the vendor's terms | Steering in | Clean traffic back | Standard pieces documented |
|---|---|---|---|---|
| Huawei AntiDDoS1900 with SecoManager [18] | in-line; off-line (separate cleaning device, or detecting and cleaning device association) | BGP host route ("OPR"), PBR, FlowSpec | Layer 2, static route, OPR, PBR, GRE, MPLS LSP, MPLS VPN, L3VPNv4 over SRv6 BE | BGP NO_ADVERTISE, FlowSpec filter and redirect, routing blackhole |
| Radware DefensePro with DefenseFlow [19]–[21] | inline; SPAN port, copy port monitoring; out-of-path (scrubbing center) | BGP, BGP FlowSpec | not stated in the sources read | BGP FlowSpec |
| NETSCOUT Arbor Sightline, TMS, AED [22]–[24] | TMS: inline, SPAN port, diversion and reinjection; AED: inline | BGP diversion | reinjection (TMS) | BGP FlowSpec, blackholing |
| A10 Defend Mitigator, Detector, Orchestrator [25] [26] | proactive (inline, L2 or L3; asymmetric or symmetric); reactive (on demand); detection-only; out-of-band (TAP) | BGP route redirection | GRE | BGP FlowSpec |

Where they depart from or extend the RFCs:

- **Deployment modes are vendor terms.** "Off-line" (Huawei), "out-of-path" (Radware), "diversion
  and reinjection" (NETSCOUT) and "reactive" (A10) all mean the RFC 3882 pattern: traffic reaches
  the mitigator only after a route change. A10 also names the direction it sees: "asymmetric" when
  only inbound traffic passes the mitigator and return traffic stays on the native path [26].
- **Huawei**:
  - BGP diversion is a 32-bit host route the cleaning device generates (an "OPR", Huawei's private
    route type), imported into iBGP and tagged NO_ADVERTISE [7] in the documented example [18].
  - FlowSpec traffic diversion redirects to a next-hop IP or a VPN target. The router example
    enables `redirect ip` and disables "redirection IP address verification" on the peer. The
    library does not say whether the encoding is RFC 10085's, which was published after this
    release, so check redirect-to-IP interoperability with the router vendor.
  - The routing blackhole announces a route with next hop NULL 0 through BGP. The library does not
    name the RFC 7999 community.
  - SecoManager delivers FlowSpec tasks to the device over NETCONF, with a Huawei data model.
  - The V600R026C00 library has no DOTS topic (checked Dec. 19, 2026).
- **Radware**: the DefenseFlow data sheet (2020) names BGP and BGP FlowSpec for diversion and
  blocking, and detection input from NetFlow besides DefensePro [21]. The tech specs list the
  tunneling protocols DefensePro handles (VLAN tagging, L2TP, MPLS, GRE, GTP, IP-in-IP) [20], but
  the sources read do not say how clean traffic returns from out-of-path mitigation, and do not
  name DOTS.
- **NETSCOUT**: Sightline mitigates with BGP FlowSpec, blackholing and ATLAS filter lists (a
  NETSCOUT threat feed) [22].
- **A10**: Mitigator sends BGP FlowSpec to upstream routers and, with a third-party detector,
  accepts triggers by API, syslog or BGP FlowSpec [25]. The Thunder TPS guide returns clean
  traffic through GRE to a router [26]. The sources read do not name DOTS.
- **Flow-based detection**: Huawei, Radware, NETSCOUT and A10 all detect from either a packet copy
  or sampled flow records (NetFlow, sFlow, IPFIX). Huawei's documentation states that because of
  "the relatively large sampling ratio", flow detection "applies to heavy traffic detection, not
  light traffic detection" [18].

## Design considerations

- **An on-site mitigator cannot relieve its own uplink.** If an attack is larger than the Internet
  link, the link is full before the traffic reaches any mitigator inside (RFC 4732 Section 2.7
  [1]). Such attacks need cleaning upstream: the ISP, or a mitigation provider reached by BGP
  announcement or DOTS (RFC 8903 Section 3.2 [4]). Blackholing at the provider saves the link but
  completes the attack on the target address [5].
- **Off-path diversion creates a routing loop unless the return path is separated.** The cleaning
  device's host route also attracts the clean traffic it sends back. Return it on an interface
  where policy routing overrides that route, in a tunnel (the RFC 3882 sinkhole tunnel [8]), or in a
  VRF.
- **Diversion changes only the inbound path.** Replies stay on the native path, so a device that
  needs both directions (a stateful firewall, strict-mode uRPF [5]) must not sit only on the
  diverted leg. Divert at a router. A stateful firewall in front of the mitigator is itself a DDoS
  target (RFC 4732 Section 2.8 [1]).
- **Keep diversion routes local.** Tag the host route NO_ADVERTISE or NO_EXPORT [7] and filter it
  outbound, so the more-specific route does not leak to peers (compare RFC 7999 Section 3.2 [6]).
- **FlowSpec from a mitigator inside the AS** has an empty AS_PATH. It passes RFC 8955/9117
  validation only if it matches the originator of the unicast route [9] [11]. If the router
  disables validation instead, any peer on that session can filter or redirect any destination
  (RFC 10085 Section 3 [12]).
- **Upstream blackholing is bilateral.** Agree on the BLACKHOLE community [6] and the accepted
  prefix lengths with each provider before an attack.
- **Size the mitigator to the link it protects**, not the largest attack: traffic above the link
  rate never arrives.

## Relationship to other techniques

- [bgp.md](bgp.md): the steering mechanisms here are BGP: host routes, communities (NO_ADVERTISE,
  NO_EXPORT, BLACKHOLE) and the FlowSpec address families.
- [gre.md](gre.md): the usual tunnel for returning clean traffic and for sinkhole tunnels.
- [mpls.md](mpls.md) and [segment-routing.md](segment-routing.md): LSP, L3VPN and SRv6 return
  paths for clean traffic.
- [multi-tenancy.md](multi-tenancy.md): FlowSpec rt-redirect sends matching traffic into a VRF.

## References

[1] M. Handley, Ed., E. Rescorla, Ed., and IAB, "Internet Denial-of-Service Considerations,"
    RFC 4732, Dec. 2006. [Online]. Available: https://www.rfc-editor.org/rfc/rfc4732

[2] W. Eddy, "TCP SYN Flooding Attacks and Common Mitigations," RFC 4987, Aug. 2007. [Online].
    Available: https://www.rfc-editor.org/rfc/rfc4987

[3] A. Mortensen, Ed., T. Reddy.K, Ed., F. Andreasen, N. Teague, and R. Compton, "DDoS Open Threat
    Signaling (DOTS) Architecture," RFC 8811, Aug. 2020. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc8811

[4] R. Dobbins, D. Migault, R. Moskowitz, N. Teague, L. Xia, and K. Nishizuka, "Use Cases for DDoS
    Open Threat Signaling," RFC 8903, May 2021. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc8903

[5] W. Kumari and D. McPherson, "Remote Triggered Black Hole Filtering with Unicast Reverse Path
    Forwarding (uRPF)," RFC 5635, Aug. 2009. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc5635

[6] T. King, C. Dietzel, J. Snijders, G. Doering, and G. Hankins, "BLACKHOLE Community," RFC 7999,
    Oct. 2016. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7999

[7] R. Chandra, P. Traina, and T. Li, "BGP Communities Attribute," RFC 1997, Aug. 1996. [Online].
    Available: https://www.rfc-editor.org/rfc/rfc1997 — NO_EXPORT 0xFFFFFF01, NO_ADVERTISE
    0xFFFFFF02.

[8] D. Turk, "Configuring BGP to Block Denial-of-Service Attacks," RFC 3882, Oct. 2004. [Online].
    Available: https://www.rfc-editor.org/rfc/rfc3882

[9] C. Loibl, S. Hares, R. Raszuk, D. McPherson, and M. Bacher, "Dissemination of Flow
    Specification Rules," RFC 8955, Dec. 2020. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc8955

[10] C. Loibl, Ed., R. Raszuk, Ed., and S. Hares, Ed., "Dissemination of Flow Specification Rules
     for IPv6," RFC 8956, Dec. 2020. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8956

[11] J. Uttaro, J. Alcaide, C. Filsfils, D. Smith, and P. Mohapatra, "Revised Validation Procedure
     for BGP Flow Specifications," RFC 9117, Aug. 2021. [Online]. Available:
     https://www.rfc-editor.org/rfc/rfc9117

[12] J. Haas, W. Henderickx, and A. Simpson, "BGP Flow Specification Redirect-to-IP Action,"
     RFC 10085, Dec. 2026. [Online]. Available: https://www.rfc-editor.org/rfc/rfc10085

[13] A. Mortensen, T. Reddy, and R. Moskowitz, "DDoS Open Threat Signaling (DOTS) Requirements,"
     RFC 8612, May 2019. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8612

[14] M. Boucadair, Ed., J. Shallow, and T. Reddy.K, "Distributed Denial-of-Service Open Threat
     Signaling (DOTS) Signal Channel Specification," RFC 9132, Sep. 2021. [Online]. Available:
     https://www.rfc-editor.org/rfc/rfc9132

[15] M. Boucadair, Ed., and T. Reddy.K, Ed., "Distributed Denial-of-Service Open Threat Signaling
     (DOTS) Data Channel Specification," RFC 8783, May 2020. [Online]. Available:
     https://www.rfc-editor.org/rfc/rfc8783

[16] M. Boucadair, Ed., T. Reddy.K, Ed., E. Doron, M. Chen, and J. Shallow, "Distributed
     Denial-of-Service Open Threat Signaling (DOTS) Telemetry," RFC 9244, Jun. 2022. [Online].
     Available: https://www.rfc-editor.org/rfc/rfc9244

[17] T. Reddy.K, M. Boucadair, Ed., and J. Shallow, "Distributed Denial-of-Service Open Threat
     Signaling (DOTS) Signal Channel Call Home," RFC 9066, Dec. 2021. [Online]. Available:
     https://www.rfc-editor.org/rfc/rfc9066

[18] "HiSecEngine AntiDDoS1900+SecoManager Solution Product Documentation," Huawei, V600R026C00,
     Issue 01, Sep. 30, 2026 (HedEx library EDOC1100612714). Verify in: Product Overview >
     Solution Deployment; Configuration > Configuring the AntiDDoS > Configuring Traffic Diversion
     and Injection > Configuring Traffic Diversion > Configuring BGP Traffic Diversion; >
     Configuring Traffic Injection; Configuration > Configuring the SecoManager > AntiDDoS
     Protection > Mitigation > Policy Management > Blackhole > Routing Blackhole; > Flowspec >
     Flowspec Filtering, Flowspec Traffic Diversion. Confirmed Dec. 19, 2026.

[19] Radware, "DefensePro," data sheet, Jul. 2016. [Online]. Available:
     https://cdn2.hubspot.net/hubfs/478588/Radware_DefensePro_Data_Sheet_US.pdf (accessed
     2026-12-19) — Changeable vendor source; verify deployment modes. Last confirmed:
     December 19, 2026.

[20] Radware, "DefensePro Tech Specs," Mar. 2022. [Online]. Available:
     https://www.radware.com/getattachment/56362bec-6e92-4557-8122-92218bfb2f7f/RadUS121_DefensePro_Tech_Spec_March2022(3).pdf.aspx
     (accessed 2026-12-19) — Changeable vendor source; verify operation modes and tunneling
     protocols. Last confirmed: December 19, 2026.

[21] Radware, "DefenseFlow," data sheet, 2020. [Online]. Available:
     https://www.radware.com/getattachment/233ed256-7770-4c39-b274-01d81a7cd590/Radware-DefenseFlow-Data-Sheet-2020.pdf.aspx
     (accessed 2026-12-19) — Changeable vendor source; verify diversion methods and detection
     inputs. Last confirmed: December 19, 2026.

[22] NETSCOUT, "Arbor Sightline," data sheet page. [Online]. Available:
     https://www.netscout.com/resources/data-sheets/arbor-sightline — Changeable vendor source;
     verify mitigation methods. Last confirmed: December 19, 2026.

[23] NETSCOUT, "Arbor Threat Mitigation System (TMS)," data sheet page. [Online]. Available:
     https://www.netscout.com/resources/data-sheets/arbor-threat-mitigation-system-tms —
     Changeable vendor source; verify deployment modes. Last confirmed: December 19, 2026.

[24] NETSCOUT, "NETSCOUT's Arbor Edge Defense (AED) and Arbor Enterprise Manager (AEM)," data sheet
     page. [Online]. Available: https://www.netscout.com/resources/data-sheets/netscout-aed-and-aem
     — Changeable vendor source; verify placement. Last confirmed: December 19, 2026.

[25] A10 Networks, "A10 Defend DDoS Mitigator," data sheet. [Online]. Available:
     https://www.a10networks.com/wp-content/uploads/A10-DS-Defend-Mitigator.pdf (accessed
     2026-12-19) — Changeable vendor source; verify deployment modes, redirection and third-party
     detector integration. Last confirmed: December 19, 2026.

[26] A10 Networks, "A10 Thunder Threat Protection System Deployment Guide," 16136-EN-01, Jun. 2014.
     [Online]. Available: https://www.a10networks.com/wp-content/uploads/A10-DG-16136-EN.pdf
     (accessed 2026-12-19) — Legacy product name (now A10 Defend); verify modes against current
     A10 Defend documentation. Last confirmed: December 19, 2026.

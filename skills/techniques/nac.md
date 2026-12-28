# NAC (Network Access Control)

Network access control admits an endpoint to a wired port or a WLAN only after it is
authenticated, and gives it an authorization (a VLAN, a filter, a group tag) that follows
its identity rather than the port. The standard path is 802.1X with an EAP method, carried
from the switch or access point to the authentication server over RADIUS; endpoints that
cannot run a supplicant fall back to MAC authentication or a web portal, which no standard
defines. The server can change or end a session later with RADIUS Change of Authorization.
A group tag (SGT in Cisco's implementation) takes policy away from IP addresses and VLANs;
its transport is below. NAC products: Cisco ISE in
[cisco/ise.md](../vendor-matrix/cisco/ise.md) and Huawei iMaster NCE-Campus in
[huawei/nce-campus.md](../vendor-matrix/huawei/nce-campus.md).

## 802.1X and EAP

EAP (RFC 3748) is an authentication framework, not a single method [1]:
- **Roles.** The *peer* (the endpoint's supplicant) authenticates to the *backend
  authentication server*. The *authenticator* (switch or access point) starts the
  exchange and, in pass-through mode, relays the method between peer and server without
  having to implement it [1]. In 802.1X the peer and authenticator run EAP over the LAN
  (EAPOL), and the authenticator carries it to the server in RADIUS [2].
- **Lock-step.** EAP allows one packet in flight and has no fragmentation of its own; a
  method that sends large messages (certificates, for example) fragments them itself [1].
- **Methods.** The method decides which credentials the endpoint needs and what the server
  proves to it:

| Method | Standard | Endpoint credential | Notes |
|---|---|---|---|
| EAP-TLS | RFC 5216; TLS 1.3 in RFC 9190 (Standards Track) | Client certificate | Mutual certificate authentication; peer authentication SHOULD be required but is not mandatory [3]. With TLS 1.3 it always provides forward secrecy, never discloses the peer identity, and mandates revocation checking [4] |
| TEAP v1 | RFC 9930 (Standards Track, Feb. 2026), obsoleting RFC 7170 | Any inner method, user and machine | A TLS tunnel, mutually authenticated, carries inner methods as TLVs [5]. Implementations that support user and machine inner methods MUST accept them in any order or combination; EAP-MSCHAPv2 and EAP-TLS are the inner methods known to interoperate, alone or chained [5] |
| PEAP | No RFC: the IETF draft (version 2) expired in 2004; Microsoft's [MS-PEAP] specification describes the version in use [6] | Usually a password (EAP-MSCHAPv2 inside the tunnel) | Server certificate only; EAP type 0x19; its TLS 1.3 use is defined in RFC 9427 [6] |
| EAP-FAST | RFC 4851 (Informational) | Password or certificate inside the tunnel | A Cisco-authored tunnel method that can resume the tunnel with a Protected Access Credential (PAC) [7]; TLS 1.3 use in RFC 9427 [6] |

## RADIUS

RADIUS (RFC 2865) carries authentication and authorization between the network device
(the NAS) and the server, on UDP port 1812. The two share a static secret, which hides the
User-Password attribute and authenticates responses with MD5 [8].
- **EAP in RADIUS.** The method travels in EAP-Message attributes, and every
  Access-Request, Access-Challenge, Access-Accept and Access-Reject that carries one MUST
  carry a Message-Authenticator [9].
- **VLAN assignment.** The server returns the VLAN in the Access-Accept with
  Tunnel-Type = VLAN (13), Tunnel-Medium-Type = 802 and Tunnel-Private-Group-ID = the VLAN
  ID (1–4094), encoded as a string; the authenticator may suggest a VLAN in the
  Access-Request [2].
- **Reauthentication.** Session-Timeout with Termination-Action = RADIUS-Request sets the
  802.1X reauthentication period; without it, Session-Timeout ends the session [2].
- **Change of Authorization (RFC 5176).** The server (the Dynamic Authorization Client)
  sends a CoA-Request to change a live session's authorization (a filter, for example),
  or a Disconnect-Request to end it, to the NAS on UDP port 3799; the NAS answers ACK or
  NAK. CoA is what lets a server move an endpoint after profiling, posture or a portal
  login without waiting for reauthentication [10].

### RadSec

RadSec is RADIUS carried over TLS (TCP) or DTLS (UDP), which replaces the shared secret's
MD5 protection with an encrypted, mutually authenticated channel. It matters where RADIUS
crosses a network the operator does not trust, such as a cloud NAC or a branch on the
internet.
- **Status.** RFC 6614 (RADIUS over TLS, TCP port 2083) [11] and RFC 7360 (RADIUS over DTLS,
  UDP port 2083) [12] are Experimental. draft-ietf-radext-radiusdtls-bis, titled "RadSec",
  is meant for Standards Track and obsoletes both; at revision 18 (Sept. 30, 2026) it is
  not yet an RFC [13].
- **Rules in the draft** [13]:
  - TCP 2083 and UDP 2083 stay the default ports; the RADIUS shared secret is fixed to
    "radsec" (TLS) or "radius/dtls" (DTLS), since the (D)TLS layer gives the protection.
  - The connection MUST be mutually authenticated during the initial handshake, with X.509
    certificates (every server MUST implement this) or TLS-PSK; a client implements at
    least one.
  - There is no capability signalling: both ends must be configured for RadSec in advance.
- **RADIUS/1.1 (RFC 9765, Experimental).** An ALPN extension for RADIUS over (D)TLS that
  drops the shared secret and every MD5-based packet authentication and attribute
  obfuscation; RADIUS over UDP or TCP is unchanged [14].

## MAC authentication and web authentication

Neither is defined by an IETF or IEEE standard; each vendor implements its own, and the
behaviour is in the product files.
- **MAC authentication (MAB in Cisco's term).** The authenticator sends the endpoint's MAC
  address to the server as its identity, for endpoints with no supplicant (printers,
  cameras, building systems). A MAC address can be copied, so the authorization a MAC
  address earns should be no wider than the device needs, and profiling should confirm
  the device type.
- **Web authentication.** The endpoint is first given limited access, its web traffic is
  redirected to a portal, and the login result reaches the network device either locally
  (the device hosts the portal) or from the server with a CoA (the server hosts the
  portal).

## SGT tagging

Group tags (SGTs in Cisco TrustSec; other vendors have equivalents) take policy away from IP
addresses and VLAN topology: an endpoint gets its tag at authentication, and enforcement on
a switch or firewall is written in tags, not subnets. This lets segmentation survive IP
renumbering and span Layer 3 boundaries without a matching VLAN everywhere.

## SGT transport

A Scalable Group Tag (SGT) is a 16-bit value [15]. A device that enforces group policy has to
learn the source's SGT. There are three ways to get it there: inline in the data plane, in a
VXLAN header, or as IP-to-SGT bindings over a control protocol [15].

**Standards status.** None of the three is an RFC. Each is specified in an individual IETF
Internet-Draft written by Cisco, and both drafts have expired:
- **SXP and inline CMD tagging:** draft-smith-kandula-sxp-10 (May 2020, Informational,
  expired Nov. 25, 2020) [15].
- **The VXLAN group policy header:** draft-smith-vxlan-group-policy-05 (expired April 25,
  2019) [16].

The drafts are public and Wireshark decodes all three formats [17].

**Inline: Cisco MetaData (CMD).** An 8-byte header carries the SGT inside the Ethernet frame
(draft Appendix A) [15]:

```
| EtherType 0x8909 (16) | Version = 1 (8) | Length (8)              |
| Len (3) | Option Type = 1, SGT (13)     | SGT value (16)          |
```

- **EtherType 0x8909** is the IEEE-assigned EtherType for Cisco Metadata [15].
- **Length** counts the CMD in 4-byte units, not including the first 4 bytes (valid values
  1–3). The SGT option, when present, must be the first option [15].
- **Placement.** CMD sits after the 802.1Q tag when there is one, otherwise right after the
  source MAC address. This lets bridges that don't understand CMD still forward the frame [15].
- **Integrity.** CMD has no checksum of its own and relies on the Ethernet CRC [15].
- **Scope.** It is meant to live within one administrative domain: inserted on entry and
  removed before exit [15].
- **Control traffic.** Layer 2 control protocols (STP BPDUs, LACP, LLDP, PAUSE frames and
  others) should not get a CMD header [15].
- **Other carriers.** The same CMD can travel as a GRE payload, and the draft also defines
  SGT encodings in NSH and NSH over GRE [15].
- **Wireshark.** It dissects CMD as "Cisco MetaData" (filter `cmd`, SGT field `cmd.sgt`),
  over Ethernet and GRE [17].

**VXLAN.** The VXLAN Group Policy extension puts the SGT in the 16-bit Group Policy ID field,
with the G bit set, on UDP 4789 [16], [15]. The header layout and the vendor variants are in
[vxlan.md](vxlan.md). Cisco SD-Access uses this header between fabric nodes and in the
AP-to-edge access tunnel; see
[cisco/catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#fabric-wireless).

**Control plane: SGT Exchange Protocol (SXP).** SXP sends IP-to-SGT bindings from a device that
knows them to a device that needs them, so that hardware unable to tag inline can still take
part in group policy [15]:
- **Transport and roles.** SXP runs over point-to-point TCP connections. On each connection, a
  speaker sends bindings and a listener receives them and merges what it learns from several
  connections. A connection can carry bindings in one direction or both, and either peer may
  open it [15].
- **Authentication.** An optional password with TCP MD5, or TCP-AO (RFC 5925) [15].
- **Versions** [15]:
  - Versions 2 and later carry both IPv4 and IPv6 bindings.
  - Version 3 adds subnet binding expansion.
  - Version 4 adds loop detection and capability exchange.

## Cross-vendor / variants

- **Cisco TrustSec** defines all three transports above [15].
- Other vendors' implementations of the VXLAN group policy header (for example Huawei
  CloudEngine) are compared in [vxlan.md](vxlan.md).
- **Huawei CloudCampus** (NCE-Campus V300R026C00) does not use CMD or SXP [18]:
  - The group (security group, *UCL group* on the device) is assigned with Huawei RADIUS attribute 26-160.
  - Between VXLAN edge nodes it travels in the VXLAN header.
  - A device that did not authenticate the client learns address-to-group entries from the controller
    over the IP-Group channel, IPv4 only.
  - With Cisco ISE as the NAC server, NCE-Campus reads SGTs and sessions over pxGrid and converts them to
    IP-Group entries.
- **RadSec differs by product.** Huawei supports RADIUS over TLS on V600R026C00 WACs and APs, and names no switch
  [18]; Cisco ISE 3.5 documents DTLS only ([cisco/ise.md](../vendor-matrix/cisco/ise.md#endpoint-authentication)).
  The two do not meet, so plan another protection between them. HPE Aruba AOS-CX, AOS-10 and ClearPass use
  TLS on TCP 2083 [19], so they meet each other but not ISE 3.5.
- **HPE Aruba Networking** assigns a role by name (Aruba-User-Role). The role's number travels in the VXLAN
  header; there is no equivalent of SXP. When no server answers, AOS-CX can give a known client its last role
  from a cache of 1,024 clients (10.19) [20]. See
  [aruba-campus-solution.md](../vendor-matrix/hpe/aruba-campus-solution.md#nac).
- **HPE Juniper Networking** returns a numeric tag in a Juniper RADIUS attribute [21]. There is no
  equivalent of SXP. Between switches the tag travels in EVPN routes or in Juniper's own Layer 2 messages,
  which its access points send too [21], [22]. EX switches use RadSec over TLS [23], so they do not meet ISE
  3.5 there. Its cloud NAC, Access Assurance, takes RadSec only, and refuses PEAP with MSCHAPv2 [24]. See
  [juniper-campus-solution.md](../vendor-matrix/hpe/juniper-campus-solution.md#nac).
- **Cisco Meraki** (*Adaptive Policy*) uses the CMD header between devices [25], and the VXLAN header inside
  its cloud fabric [26]. The switch or access point of the destination enforces, and traffic without a rule
  passes [25]. Devices take the rules from the dashboard, not from ISE. The access points use RadSec
  over TLS on TCP 2083 [27], so they do not meet ISE 3.5 there; for the switches no RadSec is
  described. Its cloud NAC, Access Manager, uses the devices' management tunnel instead, knows
  EAP-TLS and EAP-TTLS only, and sends no Change of Authorization [28]. See
  [meraki-campus-solution.md](../vendor-matrix/cisco/meraki-campus-solution.md#nac).
- **Extreme Networks** has no group tag. Fabric Engine 9.4 takes the VLAN, the fabric service number and the
  filter rules themselves from RADIUS, and Switch Engine 34.1.1 the name of a role stored on the switch. Both
  filter where the client enters. Fabric Engine offers RadSec over TLS or DTLS [30], so it can meet ISE 3.5;
  Switch Engine offers TLS only [31]. Its cloud NAC, Platform ONE Security, knows EAP-TLS and EAP-TTLS only, and
  needs a proxy on the site to admit anybody without the cloud [32]. See
  [extreme-campus-solution.md](../vendor-matrix/extreme-networks/extreme-campus-solution.md#nac).
- **Fortinet** has no group tag in the frame. RADIUS returns a VLAN, a user group or filter rules [33], and the
  FortiGate enforces between VLANs by user, group or a tag from its NAC server. Managed FortiSwitches speak
  RADIUS over UDP only; RadSec exists on standalone ones, over TLS or DTLS [34]. The FortiGate, which
  is the RADIUS client for Wi-Fi, offers TLS only [35], so it does not meet ISE 3.5. See
  [fortinet-campus-solution.md](../vendor-matrix/fortinet/fortinet-campus-solution.md#nac).
- What ISE sends to network devices (SGTs, SGACLs, IP-SGT bindings over SXP) is in
  [cisco/ise.md](../vendor-matrix/cisco/ise.md).

## Design considerations

- **Rollout.** NAC deployed without a tested fail-open/fail-closed and monitor-mode rollout
  plan tends to lock out legitimate devices on cutover. Recommend a monitor (audit-only) phase
  before enforcement in any brownfield rollout.
- **Method choice.** EAP-TLS needs a certificate on every endpoint, and so a PKI and a way to
  enrol devices, but proves both sides with no password to steal [3]. PEAP needs only a
  server certificate and the user's password; its usual inner method is EAP-MSCHAPv2, which
  the IETF RADIUS working group's draft treats as no stronger than a clear-text password
  when sent outside a TLS tunnel, and forbids outside one [29]. TEAP is the standard method
  for authenticating both the machine and the user in one session [5].
- **Validate the server certificate.** A tunnel method protects the inner credentials only
  if the endpoint checks whom it is talking to: EAP-FAST, for example, requires the peer to
  verify the server's certificate and advises checking the server name in it, or that the
  certificate is signed by a CA of the intended domain [7]. Supplicant profiles should pin
  the trusted CA and server names rather than leave the choice to the user.
- **Message-Authenticator on every Access-Request.** After the BlastRADIUS attack on
  RADIUS's MD5 response authentication, the RADIUS working group's draft has clients include
  Message-Authenticator in every Access-Request and gives clients and servers a "require
  Message-Authenticator" setting that drops packets without it [29]. This matters for MAC
  authentication most, since its requests carry no EAP-Message and RFC 3579 does not require
  the attribute there [9].
- **RadSec across untrusted networks.** Where RADIUS leaves the campus (a cloud NAC, a
  branch over the internet), RadSec gives it encryption and mutual authentication; check
  that both the network device and the server support it, since it must be configured on
  both ends [13].
- **Every hop must handle CMD, or CMD must be removed first.** CMD is a vendor header on a
  Cisco EtherType. Every device a tagged frame reaches has to understand it, or the tag has to
  be removed before that device. The draft scopes CMD to one administrative domain [15].
- **SXP where hardware can't tag.** Where a device cannot read or write inline tags, SXP gives
  the enforcing device the bindings instead. It is a TCP session per peer, and the listener's
  binding table grows with the number of endpoints [15].

## Relationship to other techniques

- [vxlan.md](vxlan.md): the VXLAN group policy header that carries the SGT in overlays.
- [capwap.md](capwap.md): wireless access; in Cisco SD-Access fabric wireless the AP marks the
  SGT and the edge node enforces.
- [cisco/ise.md](../vendor-matrix/cisco/ise.md): ISE as the source of SGTs, SGACLs and SXP
  bindings.
- [first-hop-security.md](first-hop-security.md): after 802.1X or MAB admits a host, the
  access port checks which addresses it may use (SAVI, RA-Guard, DHCPv6-Shield).
- [wlan-security.md](wlan-security.md): WPA3-Enterprise uses 802.1X and RADIUS as above;
  WPA3-Personal, Enhanced Open and the band constraints.
- [macsec.md](macsec.md): the MSK from an 802.1X EAP exchange becomes the MKA root key (CAK)
  that keys MACsec on the link.
- [management-plane.md](management-plane.md): RADIUS and TACACS+ for administering the
  network devices themselves, as opposed to admitting endpoints.

## References

[1] B. Aboba, L. Blunk, J. Vollbrecht, J. Carlson, and H. Levkowetz, Ed., "Extensible Authentication Protocol (EAP)," RFC 3748, June 2004; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc3748 — §1.2 (peer, authenticator, backend authentication server); §1.3 (lock-step, one packet in flight, no fragmentation); §2.3 (pass-through behaviour).

[2] P. Congdon, B. Aboba, A. Smith, G. Zorn, and J. Roese, "IEEE 802.1X Remote Authentication Dial In User Service (RADIUS) Usage Guidelines," RFC 3580, September 2003; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc3580 — §3.17 (Session-Timeout with and without Termination-Action RADIUS-Request); §3.31 (VLAN assignment: Tunnel-Type VLAN (13), Tunnel-Medium-Type 802, Tunnel-Private-Group-ID as a string, VLAN 1 to 4094, hint in the Access-Request).

[3] D. Simon, B. Aboba, and R. Hurst, "The EAP-TLS Authentication Protocol," RFC 5216, March 2008; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc5216 — Abstract (certificate-based mutual authentication); §2.1.1 (the server SHOULD require peer authentication, not mandatory).

[4] J. Preuß Mattsson and M. Sethi, "EAP-TLS 1.3: Using the Extensible Authentication Protocol with TLS 1.3," RFC 9190, February 2022; Standards Track, updates RFC 5216. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9190 — Abstract (forward secrecy, peer identity never disclosed, mandatory revocation checking).

[5] A. DeKok, Ed., "Tunnel Extensible Authentication Protocol (TEAP) Version 1," RFC 9930, February 2026; Standards Track, obsoletes RFC 7170, updates RFC 9427. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9930 — Abstract (mutually authenticated TLS tunnel, TLVs); §3.6.1 (user and machine inner methods in any order or combination); §5.1 (interoperable inner methods EAP-MSCHAPv2 and EAP-TLS and their combinations).

[6] A. DeKok, "TLS-Based Extensible Authentication Protocol (EAP) Types for Use with TLS 1.3," RFC 9427, June 2023; Standards Track, updates RFCs 4851, 5281, 7170. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9427 — §2 (EAP type of PEAP is 0x19); §2.5 (PEAP); references [PEAP] (draft-josefsson-pppext-eap-tls-eap-10, PEAP version 2, Work in Progress, expired April 2005 per Datatracker, checked 2026-12-12) and [MSPEAP] (Microsoft "[MS-PEAP]: Protected Extensible Authentication Protocol (PEAP)").

[7] N. Cam-Winget, D. McGrew, J. Salowey, and H. Zhou, "The Flexible Authentication via Secure Tunneling Extensible Authentication Protocol Method (EAP-FAST)," RFC 4851, May 2007; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc4851 — Abstract (mutually authenticated TLS tunnel, TLVs); §3.2.2 (tunnel resumption with a PAC); §7.6 (the peer MUST verify the server certificate and SHOULD examine the server name or CA domain).

[8] C. Rigney, S. Willens, A. Rubens, and W. Simpson, "Remote Authentication Dial In User Service (RADIUS)," RFC 2865, June 2000; Standards Track. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2865 — §3 (UDP port 1812, shared secret, Response Authenticator with MD5); §5.2 (User-Password hiding).

[9] B. Aboba and P. Calhoun, "RADIUS (Remote Authentication Dial In User Service) Support For Extensible Authentication Protocol (EAP)," RFC 3579, September 2003; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc3579 — §3.1 (EAP-Message; Message-Authenticator MUST protect every Access-Request, Access-Challenge, Access-Accept and Access-Reject that carries an EAP-Message); §3.2 (Message-Authenticator).

[10] M. Chiba, G. Dommety, M. Eklund, D. Mitton, and B. Aboba, "Dynamic Authorization Extensions to Remote Authentication Dial In User Service (RADIUS)," RFC 5176, January 2008; Informational, obsoletes RFC 3576. [Online]. Available: https://www.rfc-editor.org/rfc/rfc5176 — §1.3 (Dynamic Authorization Client); §2.1 (Disconnect-Request to UDP port 3799, ACK and NAK); §2.2 (CoA-Request, same port and format, Filter-ID and NAS-Filter-Rule).

[11] S. Winter, M. McCauley, S. Venaas, and K. Wierenga, "Transport Layer Security (TLS) Encryption for RADIUS," RFC 6614, May 2012; Experimental. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6614 — status of this memo; §2.1 (default port TCP/2083).

[12] A. DeKok, "Datagram Transport Layer Security (DTLS) as a Transport Layer for RADIUS," RFC 7360, September 2014; Experimental. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7360 — default port UDP/2083.

[13] J.-F. Rieckers, M. Cullen, Ed., and S. Winter, "RadSec: RADIUS over Transport Layer Security (TLS) and Datagram Transport Layer Security (DTLS)," IETF Internet-Draft draft-ietf-radext-radiusdtls-bis-18, September 30, 2026; intended Standards Track; obsoletes RFCs 6614 and 7360 if approved. [Online]. Available: https://datatracker.ietf.org/doc/draft-ietf-radext-radiusdtls-bis/ — §3.1 Table 1 (TCP and UDP 2083, shared secrets "radsec" and "radius/dtls"); §3.1 (preconfiguration, no capability signalling, mutual authentication required); §3.3 (mutual authentication in the initial handshake, TLS-X.509-PKIX mandatory for servers, TLS-PSK). Datatracker checked 2026-12-12: no RFC number.

[14] A. DeKok, "RADIUS/1.1: Leveraging Application-Layer Protocol Negotiation (ALPN) to Remove MD5," RFC 9765, April 2025; Experimental, updates RFCs 2865, 2866, 5176, 6613, 6614, 7360. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9765 — Abstract (ALPN for RADIUS over (D)TLS; no shared secret, no MD5 packet authentication or attribute obfuscation; RADIUS/UDP and RADIUS/TCP unchanged).

[15] M. Smith, R. Kandula, and S. Appala, "Scalable-Group Tag eXchange Protocol (SXP)," IETF Internet-Draft draft-smith-kandula-sxp-10, May 24, 2020; Informational; expired Nov. 25, 2020. [Online]. Available: https://datatracker.ietf.org/doc/html/draft-smith-kandula-sxp-10 — §1 (SXP purpose, IP-SGT bindings); §2 and §3.1 (TCP, speaker and listener, uni- or bi-directional, either peer initiates, MD5 or TCP-AO); §8.1 (versions 2 to 4: IPv4 and IPv6 bindings, subnet expansion, loop detection, capability exchange); Appendix A (CMD: EtherType 0x8909, version 1, length, SGT option type 1, 16-bit SGT, no checksum, single zone of authority, placement after 802.1Q or source MAC); Appendices B to D (NSH, CMD in GRE, NSH in GRE); Appendix E (SGT in the VXLAN-GBP Group Policy ID with the G bit); Appendix F (no CMD on L2 control protocols). Datatracker state checked 2026-12-11: expired, no RFC.

[16] M. Smith and L. Kreeger, "VXLAN Group Policy Option," IETF Internet-Draft draft-smith-vxlan-group-policy-05, October 22, 2018; expired April 25, 2019. [Online]. Available: https://datatracker.ietf.org/doc/draft-smith-vxlan-group-policy/ — §2.1 Figure 1 and bit definitions (G 0, D 9, A 12), the 16-bit Group Policy ID, and the port-4789 backward-compatibility argument.

[17] Wireshark, source repository, commit 07bfc30e0095ed567ff387a53f4f21aa8ff7f51f. [Online]. Available: https://github.com/wireshark/wireshark — epan/dissectors/packet-cisco-metadata.c (protocol "Cisco MetaData", filter `cmd`, field `cmd.sgt`, registered on the CMD EtherType and as a GRE protocol); epan/dissectors/packet-vxlan.c (field `vxlan.gbp`, Group Policy ID). Read 2026-12-11.

[18] "High-Quality 10 Gbps CloudCampus Solution and iMaster NCE-Campus Product Documentation," Huawei, V300R026C00 (solution V100R026C00), Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608669). Verify in: NCE Function Configuration Guide > Admission Management > Free Mobility (Free Mobility Fundamentals; Device and Feature Requirements of Free Mobility; Configuring a Security Group); > Access Authentication Networking (Tables 1 and 2, RadSec notes); > Admission Resource > Passive Identity Service > Configuring a pxGrid Connection. Confirmed Dec. 23, 2026.

[19] "Secure RADIUS (RadSec)," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/remote-aaa-with-radius/secure-radius-radsec.html (accessed 2026-12-23). Verification: "RadSec configuration". ClearPass: "RadSec," Tech Corner, HPE Networking NAC, https://arubanetworking.hpe.com/techdocs/NAC/tech-corner/radsec/, "RadSec: RADIUS in a TLS wrapper".

[20] "Cached-critical role," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/port-access/cached-critical-role.html (accessed 2026-12-23). Verification: "Syntax".

[21] "EVPN User Guide," Junos OS, HPE Juniper Networking, published Dec. 17, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/evpn/evpn.pdf (accessed 2026-12-23). Verification: "Assigning GBP Tags Using RADIUS"; "Zero Trust Inline Segmentation" (messages between access points and switches).

[22] "Microsegmentation with VXLAN Group-Based Policies in IP Clos Fabric," Juniper Validated Design Extension, HPE Juniper Networking, published June 5, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp/jvd-campus-fabric-ipclos-microsegmentation-vxlan-gbp.pdf (accessed 2026-12-23). Verification: "GBP egress enforcement" and "GBP ingress enforcement".

[23] "User Access and Authentication Administration Guide for Junos OS," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/user-access/user-access.pdf (accessed 2026-12-23). Verification: "RADIUS over TLS (RADSEC)".

[24] "HPE Mist Networking Access Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf (accessed 2026-12-23). Verification: "NAC Architecture"; "Frequently Asked Questions".

[25] "Adaptive Policy Overview," Cisco Meraki Documentation, updated Sep. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Configuration_Guides/Adaptive_Policy/Adaptive_Policy_Overview (accessed 2026-12-23). Verification: "Identity Classification and Propagation"; "Policy Configuration"; "Policy Enforcement Workflow".

[26] "Cloud Fabric Cisco Validated Case Study," Cisco, updated Jul. 29, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cloud-fabric-cisco-validated-case-study.html (accessed 2026-12-23). Verification: "Dot1x/Trustsec/Adaptive policy".

[27] "Configuring RadSec (MR)," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MR_RadSec (accessed 2026-12-24). Verification: "Overview"; "Certificates"; "Enable RadSec for SSID" (port 2083).

[28] "Access Manager," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager (accessed 2026-12-24). Verification: "Operators" (EAP-TLS and EAP-TTLS); "Authorization" (no Change of Authorization).

[29] A. DeKok, "Deprecating Insecure Practices in RADIUS," IETF Internet-Draft draft-ietf-radext-deprecating-radius-10, July 3, 2026; intended Standards Track. [Online]. Available: https://datatracker.ietf.org/doc/draft-ietf-radext-deprecating-radius/ — Abstract (BlastRADIUS, MD5 no longer acceptable); §3.3 (MS-CHAP and EAP-MSCHAPv2 equivalent to clear-text passwords, not to be used outside RadSec or a TLS tunnel such as PEAP or TTLS); Appendix B.1 (Message-Authenticator in all Access-Request packets, "require Message-Authenticator" flag). Datatracker checked 2026-12-12: no RFC number.

[30] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00 Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf (accessed 2026-12-24). Verification: "RADSec" (TLS and DTLS; DTLS for IPv4 only).

[31] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB, Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf (accessed 2026-12-24). Verification: chapter "RADIUS over TLS".

[32] "Extreme Platform ONE Security v26.11.10 User Guide: Identity-Based Secure Access Configuration and Integration," 9041338-00 Rev AD, Extreme Networks, PDF modified Dec. 15, 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme%20Platform%20ONE%20Security%20v26.11.10%20User%20Guide/downloads/Extreme_Platform_ONE_Security_26_11_10_User_Guide.pdf (accessed 2026-12-24). Verification: "Extreme Platform ONE Security Authentication"; "Local User Authentication"; "Deploy RadSec Proxies".

[33] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "FortiSwitch security policies" (802.1X, attributes returned by
    RADIUS).

[34] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: "802.1X: RadSec (IPv4)".

[35] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Configuring a RADSEC client".

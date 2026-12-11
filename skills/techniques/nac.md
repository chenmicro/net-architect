# NAC (Network Access Control)

- **802.1X** is the standard for authenticated, encrypted-key wired/wireless port
  access — supplicant (endpoint) ↔ authenticator (switch/AP) ↔ authentication server
  (RADIUS, e.g. Cisco ISE ([cisco/ise.md](../vendor-matrix/cisco/ise.md)), Aruba
  ClearPass). Use it wherever the endpoint can run a
  supplicant (managed laptops, corporate devices).
- **MAB** (MAC Authentication Bypass) is the fallback for devices that can't do
  802.1X (printers, older IoT, badge readers) — authenticates by MAC address against
  a known-device list. Weaker assurance than 802.1X (MACs are spoofable), so MAB
  ports/VLANs should get the same segmentation/least-privilege treatment, not a pass.
- **Dynamic VLAN assignment via RADIUS**: the authentication server returns a VLAN
  (or, more granularly, a security group tag) as part of the RADIUS Access-Accept,
  so a single physical port can serve different roles per authenticated identity
  instead of static per-port VLAN configuration. This is what makes hoteling/BYOD
  campus designs tractable.
- **SGT/TrustSec-style tagging** (Cisco's implementation; other vendors have
  equivalents) decouples policy from IP addressing and VLAN topology — endpoints get
  tagged at authentication and policy enforcement (firewall/switch ACL) is expressed
  in terms of tags, not subnets. This matters for designs where segmentation needs
  to survive IP renumbering or span L3 boundaries without a matching VLAN everywhere.

## SGT transport

A Scalable Group Tag (SGT) is a 16-bit value [1]. A device that enforces group policy has to
learn the source's SGT. There are three ways to get it there: inline in the data plane, in a
VXLAN header, or as IP-to-SGT bindings over a control protocol [1].

**Standards status.** None of the three is an RFC. Each is specified in an individual IETF
Internet-Draft written by Cisco, and both drafts have expired:
- **SXP and inline CMD tagging:** draft-smith-kandula-sxp-10 (May 2020, Informational,
  expired Nov. 25, 2020) [1].
- **The VXLAN group policy header:** draft-smith-vxlan-group-policy-05 (expired April 25,
  2019) [2].

The drafts are public and Wireshark decodes all three formats [3].

**Inline: Cisco MetaData (CMD).** An 8-byte header carries the SGT inside the Ethernet frame
(draft Appendix A) [1]:

```
| EtherType 0x8909 (16) | Version = 1 (8) | Length (8)              |
| Len (3) | Option Type = 1, SGT (13)     | SGT value (16)          |
```

- **EtherType 0x8909** is the IEEE-assigned EtherType for Cisco Metadata [1].
- **Length** counts the CMD in 4-byte units, not including the first 4 bytes (valid values
  1–3). The SGT option, when present, must be the first option [1].
- **Placement.** CMD sits after the 802.1Q tag when there is one, otherwise right after the
  source MAC address. This lets bridges that don't understand CMD still forward the frame [1].
- **Integrity.** CMD has no checksum of its own and relies on the Ethernet CRC [1].
- **Scope.** It is meant to live within one administrative domain: inserted on entry and
  removed before exit [1].
- **Control traffic.** Layer 2 control protocols (STP BPDUs, LACP, LLDP, PAUSE frames and
  others) should not get a CMD header [1].
- **Other carriers.** The same CMD can travel as a GRE payload, and the draft also defines
  SGT encodings in NSH and NSH over GRE [1].
- **Wireshark.** It dissects CMD as "Cisco MetaData" (filter `cmd`, SGT field `cmd.sgt`),
  over Ethernet and GRE [3].

**VXLAN.** The VXLAN Group Policy extension puts the SGT in the 16-bit Group Policy ID field,
with the G bit set, on UDP 4789 [2], [1]. The header layout and the vendor variants are in
[vxlan.md](vxlan.md). Cisco SD-Access uses this header between fabric nodes and in the
AP-to-edge access tunnel; see
[cisco/campus-solution.md](../vendor-matrix/cisco/campus-solution.md#fabric-wireless).

**Control plane: SGT Exchange Protocol (SXP).** SXP sends IP-to-SGT bindings from a device that
knows them to a device that needs them, so that hardware unable to tag inline can still take
part in group policy [1]:
- **Transport and roles.** SXP runs over point-to-point TCP connections. On each connection, a
  speaker sends bindings and a listener receives them and merges what it learns from several
  connections. A connection can carry bindings in one direction or both, and either peer may
  open it [1].
- **Authentication.** An optional password with TCP MD5, or TCP-AO (RFC 5925) [1].
- **Versions** [1]:
  - Versions 2 and later carry both IPv4 and IPv6 bindings.
  - Version 3 adds subnet binding expansion.
  - Version 4 adds loop detection and capability exchange.

## Cross-vendor / variants

- **Cisco TrustSec** defines all three transports above [1].
- Other vendors' implementations of the VXLAN group policy header (for example Huawei
  CloudEngine) are compared in [vxlan.md](vxlan.md).
- What ISE sends to network devices (SGTs, SGACLs, IP-SGT bindings over SXP) is in
  [cisco/ise.md](../vendor-matrix/cisco/ise.md).

## Design considerations

- **Rollout.** NAC deployed without a tested fail-open/fail-closed and monitor-mode rollout
  plan tends to lock out legitimate devices on cutover. Recommend a monitor (audit-only) phase
  before enforcement in any brownfield rollout.
- **Every hop must handle CMD, or CMD must be removed first.** CMD is a vendor header on a
  Cisco EtherType. Every device a tagged frame reaches has to understand it, or the tag has to
  be removed before that device. The draft scopes CMD to one administrative domain [1].
- **SXP where hardware can't tag.** Where a device cannot read or write inline tags, SXP gives
  the enforcing device the bindings instead. It is a TCP session per peer, and the listener's
  binding table grows with the number of endpoints [1].

## Relationship to other techniques

- [vxlan.md](vxlan.md): the VXLAN group policy header that carries the SGT in overlays.
- [capwap.md](capwap.md): wireless access; in Cisco SD-Access fabric wireless the AP marks the
  SGT and the edge node enforces.
- [cisco/ise.md](../vendor-matrix/cisco/ise.md): ISE as the source of SGTs, SGACLs and SXP
  bindings.

## References

[1] M. Smith, R. Kandula, and S. Appala, "Scalable-Group Tag eXchange Protocol (SXP)," IETF Internet-Draft draft-smith-kandula-sxp-10, May 24, 2020; Informational; expired Nov. 25, 2020. [Online]. Available: https://datatracker.ietf.org/doc/html/draft-smith-kandula-sxp-10 — §1 (SXP purpose, IP-SGT bindings); §2 and §3.1 (TCP, speaker and listener, uni- or bi-directional, either peer initiates, MD5 or TCP-AO); §8.1 (versions 2 to 4: IPv4 and IPv6 bindings, subnet expansion, loop detection, capability exchange); Appendix A (CMD: EtherType 0x8909, version 1, length, SGT option type 1, 16-bit SGT, no checksum, single zone of authority, placement after 802.1Q or source MAC); Appendices B to D (NSH, CMD in GRE, NSH in GRE); Appendix E (SGT in the VXLAN-GBP Group Policy ID with the G bit); Appendix F (no CMD on L2 control protocols). Datatracker state checked 2026-12-11: expired, no RFC.

[2] M. Smith and L. Kreeger, "VXLAN Group Policy Option," IETF Internet-Draft draft-smith-vxlan-group-policy-05, October 22, 2018; expired April 25, 2019. [Online]. Available: https://datatracker.ietf.org/doc/draft-smith-vxlan-group-policy/ — §2.1 Figure 1 and bit definitions (G 0, D 9, A 12), the 16-bit Group Policy ID, and the port-4789 backward-compatibility argument.

[3] Wireshark, source repository, commit 07bfc30e0095ed567ff387a53f4f21aa8ff7f51f. [Online]. Available: https://github.com/wireshark/wireshark — epan/dissectors/packet-cisco-metadata.c (protocol "Cisco MetaData", filter `cmd`, field `cmd.sgt`, registered on the CMD EtherType and as a GRE protocol); epan/dissectors/packet-vxlan.c (field `vxlan.gbp`, Group Policy ID). Read 2026-12-11.

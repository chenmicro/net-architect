# SPB (Shortest Path Bridging)

- SPB builds a large Ethernet network in which **every link forwards and no spanning tree is
  needed**. IS-IS computes the paths; the nodes keep forwarding by MAC address [1]. The IEEE
  approved it as 802.1aq in March 2012 [2]; since 2014 it is part of IEEE 802.1Q [3].
- It exists in two modes. **SPBM** wraps the user's frame in a second Ethernet header and is the one
  that products use. **SPBV** works with VLAN tags [1].
- It matters in campus design because **Extreme Fabric and Alcatel-Lucent Enterprise's fabric are
  SPBM** [4], [5]. It does the work of an underlay routing protocol, BGP EVPN and VXLAN with one
  protocol. The price is a small choice of vendors, and every node on the path must support it.

## Modes

| | SPBM | SPBV |
|---|---|---|
| Encapsulation | MAC-in-MAC (IEEE 802.1ah) | VLAN tag, one VLAN ID per source node |
| User MAC addresses in the core | Not seen | Learned, as in any bridge |
| Service identifier | I-SID, 24 bits | VLAN |
| Size it was designed for | 1,000 nodes | 100 nodes |

Source: [1]. The rest of this file is about SPBM.

## Roles and forwarding

| Term | Meaning |
|---|---|
| BEB, backbone edge bridge | Where services begin and end: adds and removes the outer header, learns user MAC addresses |
| BCB, backbone core bridge | Forwards by the outer header only; knows no service and no user |
| B-MAC | The MAC address of a node; destination and source in the outer header |
| B-VLAN | A VLAN of the backbone. It is a set of paths, not a flooding domain |
| I-SID | The number of a service, carried in the outer header |
| Nickname, *SPSourceID* | 20-bit number of a node, used to build multicast addresses |

Source: [1], [4].

**The way of a frame** [1]:

1. A frame enters a BEB. Port and VLAN decide its I-SID.
2. The BEB looks up behind which BEB the destination is, and adds the outer header: B-MAC of that
   BEB, its own B-MAC, the B-VLAN and the I-SID.
3. The BCBs forward by B-MAC and B-VLAN. They learn nothing; IS-IS has filled their tables.
4. The last BEB removes the header, learns which BEB the sender is behind, and forwards the frame.

**User addresses are learned from traffic, at the edge only** [1]. IS-IS announces nodes and
services, not users. This is the main difference from EVPN, which announces MAC addresses by BGP.

## Control plane

- **IS-IS runs directly on Ethernet** and needs no IP addresses in the core. SPB adds a protocol
  identifier and a few TLVs, and leaves its state machines as they are [1].
- **What IS-IS carries:** the topology with link metrics, the B-VLANs with their path algorithm, and
  for each node the I-SIDs that it serves [1].
- **A service is set up at the edge only.** Configure the I-SID on the BEBs that need it; the others
  learn of it by IS-IS [4].
- **One level.** SPB works in IS-IS level 1, optionally level 2. A hierarchy of areas was left for
  later [1]; vendors have their own answers, see [Cross-vendor / variants](#cross-vendor--variants).
- **Only point-to-point links** between nodes [1]. Do not put a switch without SPB, or a shared
  segment, between them.

## Loops

Two mechanisms replace spanning tree inside the fabric:

- **The paths are computed,** so in a stable network there is none.
- **Ingress check.** A node drops a frame whose source B-MAC does not arrive on the port that leads
  back to that source [1]. This also covers the moments when nodes do not agree on the topology yet.

The check needs symmetric paths: SPB takes the same way in both directions, for unicast and
multicast [1]. This also makes faults easier to follow.

**The edge is not covered.** Loops in the user VLANs outside the fabric still need spanning tree or
loop detection at the access ports.

## Load sharing

- **Per service, not per flow.** Up to 16 algorithms choose between paths of equal cost. Each B-VLAN
  uses one, and each I-SID belongs to one B-VLAN [1], [5].
- **One large service stays on one path.** Spread the services over the B-VLANs, and size the links
  for the largest service.
- **More B-VLANs help only where there are more paths of equal cost.** Two are enough for the usual
  pair of core switches.

## Broadcast and multicast

| Mode | Copies are made | State in the core | Fits |
|---|---|---|---|
| Head-end replication | By the first BEB, one for each other BEB of the service | None | Little multicast |
| Tandem replication | Where the tree forks | One entry per source node and service | Much multicast |

Source: [1].

The multicast address is made from the nickname and the I-SID [1], so **two nodes with the same
nickname break multicast**. Assign nicknames by plan or by a server.

## Routed services

The standards define Layer 2 services only. For IP, a method that lets IS-IS carry routes of the
global table and of each VRF, with the I-SID as the mark of the VRF, was written down in an
Internet-Draft that expired in 2012 [6]. ALE names this draft for its L3 VPN [5]. Extreme offers the
same service as *Layer 3 VSN* and *IP Shortcuts* [4].

**So routed services are not a standard.** Expect them to work within one vendor only.

## Cross-vendor / variants

| | Extreme Networks, Fabric Engine 9.4 [4] | Alcatel-Lucent Enterprise OmniSwitch, AOS 8.10R4 [5] | H3C S6800 and S6860, release 671x [7] |
|---|---|---|---|
| Name | Extreme Fabric, Fabric Connect | SPB-M | SPBM |
| B-VLANs | Two | Up to 16 | Up to 16 paths by algorithm |
| Broadcast | Mode not named in the guide | Head-end, tandem, or one shared tree | Head-end or tandem |
| Routed services | Layer 3 VSN and IP Shortcuts, in IS-IS | L3 VPN in IS-IS, or a routing protocol over a Layer 2 service (*VPN Lite*) | Not described in the SPBM chapter |
| Several areas | Yes, *Multi-area SPB* | Not studied | One area only |
| Over an IP network | Fabric Extend | SPB over VXLAN | Not studied |
| Devices without SPB | Fabric Attach, by LLDP | Not studied | Not studied |

- **Between vendors.** None of the documents read states that its fabric works with another
  vendor's. Layer 2 services rest on the standard, routed ones do not. Join two vendors' networks by
  VLAN trunks, or by BGP or OSPF per VRF.
- **Other campus vendors** (Cisco, Huawei, HPE) build their fabrics on VXLAN; see [evpn.md](evpn.md)
  and [lisp.md](lisp.md).
- **SPBM and EVPN.** RFC 7734 defines a gateway between SPBM networks and an EVPN core [3]. It works
  with EVPN for MAC-in-MAC over IP/MPLS, not with the VXLAN fabrics of a data center. No product
  with it was found in the documents read.
- The campus design with Extreme Fabric is in
  [extreme-campus-solution.md](../vendor-matrix/extreme-networks/extreme-campus-solution.md#overlay).

## Design considerations

**SPBM or VXLAN with EVPN:**

| | SPBM | VXLAN with EVPN |
|---|---|---|
| Underlay | Ethernet with IS-IS | IP with OSPF, IS-IS or BGP |
| Control plane of the services | The same IS-IS | BGP |
| User MAC addresses | Learned from traffic at the edge | Announced by BGP |
| Devices in the middle | Must support SPB | Any router |
| Load sharing | Per service | Per flow |
| Vendors | Few | Most |

- **Choose SPBM** where one vendor supplies the whole network, services change often, and the team
  is small.
- **Choose EVPN** where the tender asks for several vendors, where the core exists and has no SPB,
  or where a few services carry most of the traffic.
- **MTU.** The outer header makes frames longer. Every fabric link, including rented ones, must
  carry it; Fabric Engine uses 1,950 bytes by default [4].
- **WAN.** A provider's Ethernet service must pass IS-IS and the larger frames, point to point.
  Otherwise use the vendor's tunnel over IP.
- **Security.** The nodes trust their neighbours. RFC 6329 asks for authentication where links form
  by themselves [1]. Set an IS-IS key before the first port is live.
- **Plan the numbers.** I-SIDs must be the same everywhere for a service, nicknames and system IDs
  different for every node. Keep one list.
- **Core switches** need no change when a service is added [4]. Check their number of nodes, and
  with tandem replication their multicast entries.

**POC checks:** add a service while watching the core configuration; fail a core link and measure
the loss; join two BEBs outside the fabric by mistake and see what stops the loop; load one service
above the speed of one link.

## Relationship to other techniques

- [ospf-isis.md](ospf-isis.md): IS-IS as an IP routing protocol. SPB uses the same protocol for
  other addresses.
- [stp.md](stp.md): what SPB replaces inside the fabric, and what remains at its edge.
- [evpn.md](evpn.md) and [vxlan.md](vxlan.md): the alternative with BGP and IP.
- [lisp.md](lisp.md): the control plane of Cisco SD-Access.
- [macsec.md](macsec.md): encryption of the fabric links, hop by hop.

## References

[1] D. Fedyk, Ed., P. Ashwood-Smith, Ed., D. Allan, N. Bragg, and P. Unbehagen, "IS-IS Extensions
    Supporting IEEE 802.1aq Shortest Path Bridging," RFC 6329, IETF, Apr. 2012. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc6329. Sections 4 (overview, data paths, replication, design
    size), 7 (point-to-point adjacencies), 10 (levels), 11 and 12 (tie-breaking, 16 algorithms), 13
    to 16 (TLVs), 17 (security).

[2] "802.1aq - Shortest Path Bridging," IEEE 802.1 Working Group. [Online]. Available:
    https://ieee802.org/1/pages/802.1aq.html (accessed 2026-12-24). Verification: "Status" (standard
    approved March 29, 2012).

[3] D. Allan, Ed., J. Tantsura, D. Fedyk, and A. Sajassi, "Support for Shortest Path Bridging MAC
    Mode over Ethernet VPN (EVPN)," RFC 7734, IETF, Jan. 2016. [Online]. Available:
    https://www.rfc-editor.org/rfc/rfc7734. Section 2.1 (IEEE 802.1Q-2014 incorporates the earlier
    802.1 projects; SPBM in Clauses 27 and 28); Section 3 (solution overview).

[4] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00
    Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf
    (accessed 2026-12-24). Verification: chapter "Fabric Basics and Layer 2 Services" ("SPBM and
    IS-IS Infrastructure Fundamentals", "MAC-in-MAC Encapsulation", "I-SID", "BCBs and BEBs",
    "Fabric Extend", "Fabric Attach", "Multi-area SPB"); chapter "Fabric Layer 3 Services"; default
    MTU of 1950 bytes in the interface commands.

[5] "Shortest Path Bridging Design Guide," Alcatel-Lucent Enterprise, PDF dated June 5, 2026 (AOS
    8.10R4). [Online]. Available:
    https://www.al-enterprise.com/-/media/assets/internet/documents/shortest-path-bridging-design-guide-en.pdf
    (accessed 2026-12-24). Verification: "Data Plane: IEEE 802.1ah PBB"; "Control Plane: RFC 6329
    IS-IS ECTs"; the replication modes (head-end, tandem (S,G), tandem (*,G)); "VPN Lite"; "L3 VPN";
    "MTU handling of SPB over VXLAN tunneled traffic".

[6] P. Unbehagen, "IP/IPVPN services with IEEE 802.1aq SPB networks,"
    draft-unbehagen-spb-ip-ipvpn-00, IETF, Mar. 2012, expired Sep. 6, 2012. [Online]. Available:
    https://datatracker.ietf.org/doc/draft-unbehagen-spb-ip-ipvpn/. Abstract; document status.

[7] "01-SPBM configuration," H3C S6800 & S6860 Switch Series Configuration Guides-Release
    671x-6W100, H3C. [Online]. Available: https://www.h3c.com/en/d_202303/1790966_294551_0.htm
    (accessed 2026-12-24). Verification: "SPBM area" (one area); "Load balancing"; the replication
    methods for multicast; "Protocols and standards".

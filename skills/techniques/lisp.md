# LISP (Locator/ID Separation Protocol)

- LISP splits an IP address into two namespaces: the **Endpoint Identifier (EID)**, which
  identifies a host, and the **Routing Locator (RLOC)**, which identifies where the host
  attaches to the network: an address of the tunnel router in front of it [1]. Hosts keep
  using their own addresses unchanged; only LISP routers know the difference [1].
- A **mapping system** stores the EID-to-RLOC mappings. A LISP router that has to send to an
  EID looks the mapping up, keeps it in an on-demand **Map-Cache**, and tunnels the packet
  to the RLOC [1], [2]. The underlay routes RLOCs only.
- LISP is specified as a data plane (RFC 9300) and a control plane (RFC 9301), both
  standards track since October 2022; together they obsolete the experimental RFC 6830
  [1], [2].
- It matters in campus design because **Cisco SD-Access uses LISP as its overlay control
  plane**, with VXLAN, not LISP's own encapsulation, as the data plane [3]. The control
  plane node, the edge and border roles and the Pub/Sub versus LISP/BGP choice in
  [cisco/catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md) are LISP roles and
  modes.

## EIDs and RLOCs

The roles [1], [2]:

| Role | Function |
|---|---|
| Ingress Tunnel Router (ITR) | Looks up the destination EID of a packet from its site, prepends an outer header with one of its own RLOCs as source and the mapped RLOC as destination |
| Egress Tunnel Router (ETR) | Accepts packets whose outer destination is one of its RLOCs, strips the outer header, forwards on the inner header; registers its site's EID-Prefixes with a Map-Server |
| xTR | A router that is both ITR and ETR, the usual case |
| Proxy-ITR (PITR) / Proxy-ETR (PETR) | Act as ITR or ETR on behalf of non-LISP sites, so LISP and non-LISP networks interwork |
| Map-Server (MS) | Learns EID-Prefixes from ETR registrations and publishes them in the mapping database |
| Map-Resolver (MR) | Takes Encapsulated Map-Requests from ITRs and finds the mapping, or answers with a Negative Map-Reply when the EID is not in the EID namespace |

One device can be both Map-Server and Map-Resolver, and often is [2]. Map-Resolvers can share
an anycast address so each ITR uses the closest one [2].

## Control plane

RFC 9301 defines how ETRs publish their mappings and how ITRs resolve them, through the
Map-Server and Map-Resolver [2].

### Messages

Control messages use UDP port **4342**; data packets use UDP port **4341** [2], [1]:

| Message (type code) | Sent by → to | Purpose |
|---|---|---|
| Map-Request (1) | ITR → Map-Resolver, encapsulated | Resolve an EID. With the SMR bit set, a Solicit-Map-Request; sent to an RLOC, an RLOC probe |
| Map-Reply (2) | ETR, or Map-Server on its behalf → ITR | The EID-Prefix with its RLOC set, or an empty set (Negative Map-Reply) with an action code |
| Map-Register (3) | ETR → Map-Server | Register EID-Prefixes and the RLOCs that reach them; authenticated with a pre-shared key |
| Map-Notify (4) / Map-Notify-Ack (5) | Map-Server → ETR or ITR, and back | Confirm a registration; tell ITRs that a mapping changed |
| Encapsulated Control Message (8) | ITR → Map-Resolver, Map-Server → ETR | Carries a Map-Request |

### Registration

How an ETR keeps its EID-Prefixes registered with a Map-Server [2]:

- An ETR sends a Map-Register every minute (suggested); a Map-Server removes a registration it
  has not refreshed for three minutes.
- After a restart or a mapping change, an ETR may register every 20 seconds for up to five
  minutes ("quick registration").
- A Map-Server accepts only the EID-Prefixes configured for that ETR, to stop prefix
  hijacking.
- With the **proxy Map-Reply** (P) bit, the Map-Server answers Map-Requests itself instead
  of forwarding them to the ETR. With the **want-map-notify** (M) bit, it acknowledges the
  registration with a Map-Notify.

### Resolution

**Negative Map-Reply actions** tell the ITR what to do with an EID that has no RLOC [2]:

| Code | Action |
|---|---|
| 0 | No-Action: keep the entry, do not encapsulate |
| 1 | Natively-Forward: forward without encapsulation |
| 2 | Send-Map-Request: create the entry and send a Map-Request for each matching packet |
| 3 | Drop/No-Reason |
| 4 | Drop/Policy-Denied |
| 5 | Drop/Auth-Failure |

An EID outside every configured EID-Prefix gets Natively-Forward with a 15-minute TTL; an EID
inside a configured prefix but with no ETR registered gets Natively-Forward with a 1-minute
TTL [2].

**Packet walk** [1]:

1. A host sends to a destination EID as it would without LISP. The packet reaches an ITR.
2. The ITR misses in its Map-Cache and sends a Map-Request through the mapping system.
3. The Map-Server forwards the request to an ETR that registered the EID-Prefix, or answers
   itself if the ETR asked for proxy Map-Reply.
4. The Map-Reply is cached at the ITR. While the mapping is being resolved, packets are
   dropped or buffered, as the implementation chooses.
5. The ITR encapsulates the following packets to the RLOC; the ETR decapsulates them and
   forwards them to the host.
6. Optionally, the ETR caches the source EID-to-RLOC pair from the received packet (a "glean
   mapping") to save a lookup on the return path.

### Mapping updates

An ITR's cached mapping goes stale when an EID moves or its RLOCs change. The standards
define two ways to correct it:

- **Solicit-Map-Request (SMR)** [2]:
  - The ETR where the mapping changed sends a Map-Request with the SMR bit set to the sites it
    has sent encapsulated traffic to in the last minute.
  - Each ITR that holds the mapping sends a new Map-Request through the mapping system.
    An ITR without a cached entry ignores the SMR.
  - Senders and responders rate-limit SMRs to one every 3 seconds per destination RLOC or per
    EID-Prefix (recommended).
- **Publish/Subscribe** (RFC 9437, standards track, August 2023) [4]:
  1. The ITR subscribes by setting the N bit on an EID-Record in a Map-Request and
     includes its xTR-ID and Site-ID.
  2. The Map-Server stores the subscription and confirms it with a Map-Notify, which the
     ITR acknowledges.
  3. When the mapping changes, for example on a new Map-Register, the Map-Server sends a
     Map-Notify with the new mapping to every subscriber. A subscriber to a less specific
     prefix also receives updates for more-specific prefixes under it.
  4. A withdrawn EID-Prefix is published with a TTL of 0.
- Pub/Sub requires a security association (a pre-shared PubSubKey, or one derived with
  LISP-SEC) and nonces, so that Map-Notifies cannot poison caches. It is meant for
  deployments where access to the Map-Server is controlled [4]. Map-Servers should limit
  the number of subscriptions and the rate of Map-Notifies [4].

The one-minute registration interval sets a lower bound on how fast the mapping database
itself is refreshed; faster mobility needs other mechanisms [2].

## Data plane

**LISP encapsulation** (RFC 9300) [1]:

- Outer IP header, UDP to port 4341, an 8-octet LISP header, then the original IP packet.
  Every combination of IPv4 and IPv6 for the inner and outer headers must be supported.
- LISP header flags: N (nonce present), L (Locator-Status-Bits in use), E (echo-nonce
  request), V (map-version present), I (Instance ID present). With I set, the second word
  carries the 24-bit Instance ID and 8 Locator-Status-Bits.
- The suggested UDP source port is a hash of the inner 5-tuple, the same for every packet of
  a flow, so core routers can load-split encapsulated traffic over LAG members instead of
  seeing one flow per ITR. The same hash may select among equal-priority RLOCs.
- The outer TTL and DSCP should be copied from the inner header on encapsulation.
- **MTU**: in IPv4, packets should be dropped with an ICMP Fragmentation Needed message
  rather than fragmented by the ITR. Two optional schemes are defined: stateless (the ITR
  splits a packet over the limit into two fragments when DF is clear; a limit L of 1500 is
  recommended) and stateful (the ITR stores the effective MTU per locator).

**VXLAN as the data plane.** Cisco SD-Access keeps LISP for the control plane but
encapsulates in VXLAN with a group policy field (VXLAN-GPO, also called VXLAN-GBP), which
carries the full Layer 2 frame and the SGT [3]. The LISP Instance ID maps to a **Layer 3
VNI** for a VRF or a **Layer 2 VNI** for a VLAN [3]. The header is described in
[vxlan.md](vxlan.md#vxlan-gbp--policy-tag-with-a-presence-bit).

## Instance ID

The **Instance ID** keeps separate address spaces apart, for overlapping addresses,
traffic isolation or multi-tenancy [1]. In SD-Access, each VRF (virtual network) and each
VLAN has its own Instance ID [3].

- In the data plane, an ITR copies a **24-bit** Instance ID into the LISP header and sets the
  I bit. The ETR uses it as the table identifier for the inner destination lookup [1].
- Source and destination EIDs must belong to the same Instance ID. All participants must
  agree on what each value means [1].
- The Instance ID is not protected: an on-path attacker can change it and join isolated
  segments [1].
- In the control plane, the EID is encoded with the Instance ID in the LISP Canonical Address
  Format (LCAF, Type 2) [5]. The field there is 32 bits, so a mapping system can hold 2^32
  instances while each xTR is limited to 2^24 [5]. LCAF is experimental (RFC 8060) [5].

## Cross-vendor / variants

### Cisco SD-Access

| LISP role | SD-Access device | Notes |
|---|---|---|
| xTR | Edge node | Registers each detected endpoint with a Map-Register to all control plane nodes [3] |
| Map-Server and Map-Resolver | Control plane node | Holds the **host tracking database (HTDB)**, equivalent to a LISP site; RLOC = the fabric node's Loopback 0 [3] |
| PxTR | External border | Gateway of last resort for the edges [3] |
| Registering border | Internal border | Registers known external prefixes (data center, shared services) with the control plane node, like an edge registering an endpoint [3] |

- **EIDs** are IPv4 /32, IPv6 /128 and MAC addresses [3].
- **Conversational learning**: an edge holds only the remote EIDs it forwards to. When it
  cannot resolve a destination, it sends the traffic to the default border. The Map-Cache is
  merged with the CEF table and installed in hardware [3].
- **Virtual networks**: each VN is a Layer 3 Instance ID and each VLAN a Layer 2 Instance
  ID, mapped to Layer 3 and Layer 2 VNIs [3].
- **On IOS XE the VNI is the Instance ID.** Catalyst Center configures only `instance-id <n>`
  under `router lisp`, bound to a VRF (`service ipv4`, `eid-table vrf`) or a VLAN
  (`service ethernet`, `eid-table vlan`), with no separate VNI statement; a routed packet in
  a VN carries its Layer 3 Instance ID as the VXLAN VNI [6].
- **Two control plane modes** [3]:
  - **LISP/BGP** is the original (2017). The control plane node and the borders exchange
    prefixes through BGP, with mutual redistribution between LISP and BGP.
  - **LISP Pub/Sub** is recommended for all new fabrics. Borders subscribe to whole
    Instance ID tables and the control plane node pushes updates, with no BGP inside or
    across fabric sites.
  - From IOS XE 17.18.1, **EID Pub/Sub** lets edges and Layer 2 borders also subscribe
    to the remote EIDs they are sending to.
  - There is no automated migration from LISP/BGP to Pub/Sub yet.
- **LISP Extranet** (from Catalyst Center 2.3.5.x) leaks routes between VNs inside LISP instead
  of on a fusion device outside the fabric [3]:
  - A provider VN holds shared services or the internet; subscriber VNs reach it.
  - Only subscriber-to-provider traffic is allowed. Provider-to-provider and
    subscriber-to-subscriber traffic is not supported.

### Other vendors

The other campus vendors build their fabric edge on VXLAN with BGP EVPN or other control
planes, or on a vendor fabric, not on LISP
([network-design.md](../scenarios/network-design.md)).

## Design considerations

- **Control plane node availability.** Without the control plane node, endpoints reach only
  destinations already in their local cache [3]. Cisco recommends **two** control plane nodes
  per site, active/active, of the same type, since every edge and border registers with all
  of them [3]. With fabric wireless, keep to one pair: the WLC updates only two control
  plane nodes [3].
- **Dedicated or colocated.** A control plane node colocated with the border is the common
  design. Where endpoints roam often, the registration load can drive a colocated device's
  CPU high, so use dedicated control plane nodes [3].
- **Pub/Sub prerequisites.** External and anywhere borders need a default route in the RIB,
  usually learned from a peer, for LISP to use as the fabric's default exit [3]. An SD-Access
  transit must run the same mode as the sites it connects [3].
- **Internal or external border.** Most fabrics should use the external border type.
  Register external prefixes (internal border) only when different borders lead to
  different destinations, for example a separate data center behind each border.
  Otherwise, edges send that traffic to the default border, which hairpins it over the
  crosslink [3].
- **MTU.** VXLAN adds 50 bytes and sets DF. Cisco recommends a fabric MTU of 9100, with at
  least 1550 bytes [3]. Native LISP encapsulation follows the MTU rules under
  [Data plane](#data-plane) [1].
- **Trust of the underlay.** The Instance ID in the data plane is not authenticated [1].
  Registrations are authenticated with pre-shared keys [2], and Pub/Sub notifications with a
  security association [4].

## Relationship to other techniques

- [vxlan.md](vxlan.md): the data plane SD-Access uses under the LISP control plane; the
  group policy header carries the SGT.
- [evpn.md](evpn.md): the BGP-based alternative control plane for VXLAN, which advertises
  host routes instead of resolving them on demand.
  [evpn.md](evpn.md#silent-host-handling--evpn-vs-aci-coop-gleaning) also covers ACI's
  COOP endpoint database.
- [multi-tenancy.md](multi-tenancy.md): VRF-lite at the border carries each Instance ID (VN)
  out of the fabric as its own VRF.
- [nac.md](nac.md): 802.1X/MAB places an endpoint in a VLAN and SGT. That places it in a
  Layer 2 and Layer 3 Instance ID, and its EID is registered from there.

## References

[1] D. Farinacci, V. Fuller, D. Meyer, D. Lewis, and A. Cabellos, Ed., "The Locator/ID Separation Protocol (LISP)," RFC 9300, October 2022. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9300 — §1 (EID/RLOC namespaces), §3 (ITR, ETR, xTR, PITR/PETR, Map-Cache), §4.2 (packet flow, glean mapping), §5 (header format, UDP 4341, flags, TTL/DSCP copy), §12 (source-port hash, LAG load-splitting), §6 (Map-Cache, drop or buffer), §7 (MTU handling, L = 1500), §8 (Instance ID). Standards track; obsoletes RFC 6830.

[2] D. Farinacci, F. Maino, V. Fuller, and A. Cabellos, Ed., "Locator/ID Separation Protocol (LISP) Control Plane," RFC 9301, October 2022. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9301 — §3 (Map-Server, Map-Resolver, Negative Map-Reply, Map-Register, Map-Notify), §4 (combined MS/MR), §5.1 (type codes), §5.4 (ACT codes 0–5), §6.1 (SMR, 3-second rate limit), §8.1–8.4 (Negative Map-Reply TTLs, registration timers, quick registration, P and M bits, anycast Map-Resolver), §12.1 (UDP 4342). Standards track; obsoletes RFCs 6830 and 6833.

[3] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.pdf (accessed 2026-12-10). Verification: "SD-Access operational planes" ("Overlay control plane – LISP": default border on resolution failure, Map-Cache merged with CEF; "Data plane – VXLAN": L2 and L3 VNI); "Edge node" (Map-Register to all control plane nodes, mapping of user to virtual network); "Control plane node" (HTDB, Loopback 0 RLOC, MAC/IPv4/IPv6 EIDs, two nodes active/active of the same type, pair limit with fabric wireless, LISP/BGP and LISP Pub/Sub, EID Pub/Sub from IOS XE 17.18.1, dedicated node for high roaming); "Intermediate node" tech tip (50 bytes, MTU 9100, minimum 1550); "Border node" (PxTR, external, internal and internal + external borders, Figures 11 to 13, Pub/Sub default-route tech tip); "Shared services" and "Layer 3 handoff using extranet" (Catalyst Center 2.3.5.x, provider and subscriber VNs); "SD-Access transit" (same control plane mode); Appendix A, "Fabric data plane" and "Fabric control plane" (VXLAN-GPO, IID to VNI, conversational learning). PDF created Aug. 24, 2026.

[4] A. Rodriguez-Natal, V. Ermagan, A. Cabellos, S. Barkai, and M. Boucadair, "Publish/Subscribe Functionality for the Locator/ID Separation Protocol (LISP)," RFC 9437, August 2023. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9437 — §1 (subscription steps), §1.1 (controlled access), §3 (xTR-ID, Site-ID, security association), §5 (subscribe procedure, rate policies), §6 (publish procedure, more-specific updates, TTL 0 on withdrawal), §7 (security). Standards track.

[5] D. Farinacci, D. Meyer, and J. Snijders, "LISP Canonical Address Format (LCAF)," RFC 8060, February 2017. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8060 — §4.1 (Instance ID LCAF, Type 2; 32-bit field, 24 bits in the data header). Experimental.

[6] "Troubleshoot SDA Forwarding North-South Traffic Flow," Cisco, updated Mar. 16, 2026. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/catalyst-center/225615-troubleshoot-sda-forwarding-north-south.html (accessed 2026-12-10). Verification: "Components Used" (C9000v, IOS XE 17.10.1, LISP/BGP, not Pub/Sub); "Configuration Details" (edge `router lisp` with `instance-id 4099` / `eid-table vrf red_vn` and `instance-id 8190` / `eid-table vlan 1026`, no VNI statement); "Fabric Edge Egress Embedded Packet Capture (EPC) Towards Border Nodes" (VNI 4099, "L3 LISP Instance ID tied to this VN").

# Multipath Load Balancing

How traffic is spread across the equal-cost paths of a multipath network, and what to use
when per-flow ECMP hashing isn't good enough. The mechanisms work on any multipath
topology. They matter most on AI and HPC fabrics, typically a non-blocking
[spine-leaf Clos](spine-leaf-clos.md).

Static ECMP hashes each flow onto one path, so it only spreads load well when there are
many small flows. AI collective traffic is the opposite: a few large flows, all
synchronised, so the slowest flow sets the finish time of each job step.

## Why hashing fails

Huawei's documentation describes two ways hashing goes wrong [1]:

- **Local conflict:** several flows are hashed to the same uplink of a ToR switch, which
  congests that uplink.
- **Global conflict:** flows heading for different ports on the same ToR are hashed to the
  same spine, which congests the spine's downlink. Each switch decides on its own, and
  that kind of distributed decision can't eliminate this case.

Cisco's documentation makes the same point: AI/ML training networks have fewer unique
5-tuples than traditional networks, so static ECMP polarises onto some links and leaves
others idle [2].

## Methods

Each method moves the path decision somewhere else, or changes its granularity:

| Method | Who picks the path | Granularity | Reordering | Needs from endpoints |
|---|---|---|---|---|
| **Static ECMP hashing** | Each switch, by hashing header fields | Flow | None | Nothing |
| **Flowlet switching** | Each switch, by link load. A new path is picked only after a gap in the flow longer than the flowlet-aging time [2]. | Flowlet (burst) | None if the aging time exceeds the path-delay difference [2] | Nothing |
| **Switch per-packet spraying** | Each switch, per packet, by link load [2] | Packet | Yes | Must reorder (e.g. SmartNICs) [2] |
| **Endpoint-driven spraying** | The sending NIC, by varying the entropy field (UDP source port). Switches run plain ECMP [3]. | Packet | Yes | Transport that tolerates out-of-order delivery [3] |
| **Static pinning / port groups** | Configuration: an ingress port maps to an egress port or group [2], [4] | Port | None | Nothing |
| **Central path computation** | A controller, from topology and optionally job information [1] | Flow or task | None | Job information, for the dynamic form [1] |

### Endpoint-driven spraying (UET)

The Ultra Ethernet Transport (UET) specification is an open, vendor-neutral design built
around endpoint-driven spraying [3]:

- **Where the decision is made:** the sending endpoint's congestion-management sublayer
  sets an entropy value (EV) per packet, normally in the UDP source port. Switches use
  ordinary ECMP. They are expected not to modify the EV, and to send packets with the
  same EV down the same path.
- **Three entropy modes:**
  - *Single path*, used only by reliable ordered delivery (ROD). The EV changes only
    when the flow is idle, or at most every `t_reroute` RTTs (RECOMMENDED default
    ≥ 10 RTTs).
  - *Oblivious spraying:* EVs are chosen pseudo-randomly from a large space, typically
    at least 256 values.
  - *Path-aware spraying:* EVs adapt to avoid paths the destination reports as
    congested.
- **Delivery modes:** spraying applies to unordered delivery (RUD, and RUDI in the HPC
  profile). UET doesn't mandate a path-selection algorithm, so implementations differ.
- **Network requirements:** no new routing protocol. Switches must support ECN as in
  RFC 3168, with the extra constraint that packets are marked when dequeued, not when
  enqueued. Packet trimming is optional for switches and mandatory for endpoints to
  receive.
- **Loss model:** UET is optimised for best-effort (lossy) networks with endpoint loss
  recovery, and also runs on lossless ones.
- **Encapsulation:** UDP destination port 4793 by default.

## Cross-vendor / variants

| Implementation | Method | Constraints |
|---|---|---|
| **Cisco NX-OS Dynamic Load Balancing (DLB)** [2] | Picks the link with the lowest measured Tx utilisation. Flowlet mode (the default, flowlet aging 500 µs) or per-packet mode, plus static pinning. | Concepts and rules differ between CloudScale and Silicon One. On CloudScale: DLB ECMP members must be Layer 3 physical interfaces (no port-channels, SVIs, subinterfaces or breakout ports); no combining with resilient ECMP; DLB rewrites the destination MAC to a DLB MAC (default `00:CC:CC:CC:CC:CC`). On Silicon One, a QoS policy can confine DLB to one class, such as RoCE. |
| **Cisco with NVIDIA Spectrum-X** [2] | `hardware profile spectrum-x` turns on adaptive routing on NVIDIA NICs that support it, which handle out-of-order packets. Combined with Cisco per-packet mode. | Cisco recommends enabling it on every supporting leaf and spine in the fabric. |
| **Huawei Rail Group** [4] | Port groups: a spine groups the ports facing one leaf, and a leaf groups its server-facing ports. | Excludes ECMP per-packet balancing, adaptive routing, UCMP and NPLB-ER. Device rules are in [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#rail-group). |
| **Huawei NPLB-ER** [4] | Switch per-packet spraying with endpoint reorder. Separate modes for marked RoCEv2, RDMA Write Only, UBoE and Hyper RoCE. | Excludes Rail Group and dynamic load balancing. Device rules are in [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#nplb-er). |
| **Huawei NSLB** (iMaster NCE-Fabric) [1] | Central path computation. *Static* mode numbers links and builds rail groups from the cabling. *Dynamic* mode (NSLB-DP) takes task start and stop events from the compute platform and pushes a flow matrix to the leaves. | Strict topology rules, including standalone leaves with no M-LAG (see [cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#ai-digital-map-and-nslb)). Static NSLB uses rail groups [1], so NSLB and NPLB-ER are alternatives, not layers. |
| **UET** [3] | Endpoint-driven spraying over plain ECMP. | Open spec; needs dequeue-time ECN marking and switches that keep EV-to-path stable. |

## Design considerations

- **Pick the method from what the endpoints can do.**
  - Per-packet methods reorder packets: Cisco per-packet DLB, Huawei NPLB-ER, and
    Spectrum-X adaptive routing. Confirm the NIC reorders before enabling one [2], [4].
  - Flowlet mode needs no endpoint support. Its aging time must be set from the fabric
    RTT, or flows get reordered [2].
- **Don't stack switch spraying under UET's path-aware spraying.** UET RECOMMENDS
  switch-side spraying be disabled for UET traffic, because it hides which paths are
  congested from the endpoints [3].
- **Switch-side schemes are vendor-specific, and some change the frame.**
  - Cisco CloudScale DLB sends DLB flows to a DLB MAC. A spine that isn't a
    DLB-enabled CloudScale switch must be configured to accept that MAC as a router MAC,
    and the DLB MAC must match on every node [2].
  - In a mixed-vendor fabric, check what the other tier has to accept, or keep to
    plain ECMP.
- **Topology rules come with central computation.** Controller-based schemes such as NSLB
  constrain cabling, port speeds and leaf redundancy [1]. Check them before fixing the
  topology.

## Relationship to other techniques

- [spine-leaf-clos.md](spine-leaf-clos.md): the multipath topology these methods spread
  traffic across, and the rails and planes that pinning and NSLB build on.
- [roce.md](roce.md): the usual lossless transport on AI fabrics. Per-packet methods
  depend on whether its NICs reorder.
- [unifiedbus.md](unifiedbus.md): UBoE carries load-balancing entropy in the UDP source
  port and has its own NPLB-ER mode.
- [qos.md](qos.md): Cisco Silicon One policy-driven DLB selects traffic through QoS
  classification.

## References

[1] "iMaster NCE-Fabric Product Documentation," Huawei, V100R026C00, Issue 01, Sep. 30,
    2026 (HedEx library EDOC1100609197, login required). Verify in: Getting Started >
    Functions > AI Digital Map > AI Network Turbo; Digital Map Usage Guide > Fundamentals >
    Digital Map Capabilities. Confirmed Nov. 27, 2026.

[2] "Configure Dynamic Load Balancing," Cisco Nexus 9000 Series NX-OS Unicast Routing
    Configuration Guide, Release 10.6(x). [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/unicast-routing-configuration/cisco-nexus-9000-series-nx-os-unicast-routing-configuration-guide/m-configure-dynamic-load-balancing.html
    Verify in: Dynamic Load Balancing mechanism; Key concepts (Modes, Adaptive routing,
    Static pinning); Guidelines and Limitations; Configure Dynamic Load Balancing on
    CloudScale switches (Steps 4–6); Key concepts of Dynamic Load Balancing on Silicon One
    switches (Policy-driven DLB). For a later release, swap `106x` in the path.
    Confirmed Nov. 28, 2026.

[3] "Ultra Ethernet Specification v1.0.2," Ultra Ethernet Consortium, Jan. 28, 2026.
    [Online]. Available:
    https://ultraethernet.org/wp-content/uploads/sites/20/2026/01/UE-Specification-1.0.2-1.pdf
    Sections: 1.5.2 UE Transport (UET) Objectives (best-effort and lossless networks);
    1.5.3.3 Topologies (ECMP and entropy, ECN at dequeue); 1.6.3 Network Layer (packet
    trimming); 2.2.6 Packet Delivery Modes; 3.2.3 Congestion Management Sublayer (path load
    balancing); 3.5.4 PDS-SES Logical Interface (Table 3-28, UDP destination port 4793);
    3.6.16 Multipath Path Selection (3.6.16.1 Path Entropy, 3.6.16.2 Single-Path Entropy).
    Confirmed Nov. 28, 2026.

[4] "CloudEngine XH9000 and XH8000 Series Switches Product Documentation," Huawei,
    V300R026C00, Library Version 02, Nov. 14, 2026 (HedEx library EDOC1100611772, login
    required). Verify in: Configuration > Configuration Guide > Intelligent Lossless
    Network Configuration > Rail Group Configuration > Overview of Rail Group;
    Configuration Precautions for Rail Group; ... > NPLB-ER Configuration >
    Understanding NPLB-ER; Configuration Precautions for NPLB-ER. Confirmed Nov. 27, 2026.

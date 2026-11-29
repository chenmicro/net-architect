# Spine-Leaf (Clos) Fabric

A spine-leaf fabric is a two-stage Clos topology: every leaf connects to every
spine, with no leaf-to-leaf or spine-to-spine links inside the fabric. This
complete bipartite structure gives any leaf-to-leaf path one spine transit and
makes capacity growth a matter of adding spine paths within the available leaf
and spine radix.

[Figure 1 — Two-spine, four-leaf Clos fabric](spine-leaf-clos-fig1.drawio)

The figure is an atomic schematic rather than a deployment bill of materials.
Its eight links represent complete K(2,4) leaf-to-spine coverage.

## Rails and planes

When a server has several fabric ports, how those ports land on leaves is a design
choice of its own. This is typical of AI accelerator servers, with one NIC per GPU or NPU.
Huawei's Ascend networking guide names the two dimensions [2]:

- **Rail:** the number of switches one compute node connects to.
- **Plane:** the number of switches one NPU connects to.

From these come the guide's connection options [2]:

| Option | Rails × planes | What it means |
|---|---|---|
| Combined rail (合轨) | 1 × 1 | The whole node connects to one leaf. |
| Dual-homed (双归) | 1 × 2 | Each NPU connects to 2 leaves, and each leaf sees every NPU in the node. The guide recommends this for two-tier designs. |
| 2-rail 2-plane | 2 × 2 | The node spreads across 4 leaves in two pairs. |
| 4-rail 2-plane | 4 × 2 | The node spreads across 8 leaves in four pairs. |
| 8-rail single-plane | 8 × 1 | Each NPU port connects to a different leaf, with no bonding. |

- **Rail-optimized:** the GPU-cluster term means the same port index on every server
  (for example NIC 0) lands on a common leaf. Collective libraries then keep most traffic
  within one leaf. In the vocabulary above, that is the many-rails, single-plane end of
  the range.
- **Two-plane options** trade some of that locality for NIC-level redundancy. The
  dual-homed options bond each NPU's two ports across a leaf pair. Huawei does this with
  M-LAG Lite [2], which has no peer link (see
  [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#m-lag-lite)).
- **Storage networks** use dual independent planes instead of rails (see
  [nvme-of.md](nvme-of.md)).

## Cross-vendor / variants

The physical Clos structure is vendor-neutral. This library uses `Leaf` because
it identifies the fabric role without implying where the device is installed.
Interoperability depends on the protocols and feature profiles selected for the
underlay and overlay, not the role name.

Large data-center routed fabrics commonly use eBGP in the underlay; RFC 7938
documents this design pattern and its operational considerations [1]. An IGP is
also possible when its flooding, addressing, convergence, and operational model
better match the environment. Align MTU, BFD/timers, ECMP behavior, route policy,
and supported link speeds across vendors.

## Design considerations

- **Oversubscription** is the ratio of aggregate server-facing bandwidth to
  aggregate spine-facing bandwidth on a leaf. Select it from measured east-west
  and north-south demand rather than from a default. Evaluate 1:1 when the
  workload cannot tolerate oversubscription, such as an AI parameter plane (see
  [ascend-inference-atlas-850.md](../scenarios/ascend-inference-atlas-850.md)).
- **ECMP entropy** determines whether the installed paths translate into usable
  capacity. Verify the production hash inputs and test elephant-flow behavior;
  a single large flow can still produce a hot link under static flow hashing.
  See [multipath-load-balancing.md](multipath-load-balancing.md) for the alternatives.
- **Radix and speed** follow the target rack count, host-facing port demand,
  uplink speed, and oversubscription target. Reserve ports for growth and define
  the failure case before choosing a switch model.
- **Resiliency** requires every leaf to retain an acceptable capacity level after
  a spine or uplink failure. State whether the objective is N+1, N+2, or full
  non-blocking capacity during failure.
- **Cabling coverage** must be mechanically verified: every intended leaf-spine
  pair exists exactly once, with no accidental same-tier link.

## Relationship to other techniques

- [BGP](bgp.md) supplies shared peering mechanics, policy, and session hygiene
  when eBGP is used as the underlay.
- [EVPN](evpn.md) can provide the overlay control plane above the routed fabric.
- [VXLAN](vxlan.md) supplies the overlay data-plane encapsulation carried across
  the underlay.
- [Multipath load balancing](multipath-load-balancing.md) spreads traffic across the
  fabric's equal-cost paths when per-flow hashing isn't enough.
- [RoCE](roce.md) is the usual lossless transport on AI and storage Clos fabrics.
- [UnifiedBus](unifiedbus.md): UBoE parameter planes run over the same Clos fabric.
- [NVMe over Fabrics](nvme-of.md): storage planes use dual independent planes rather
  than rails.

## References

[1] P. Lapukhov, A. Premji, and J. Mitchell, “Use of BGP for Routing in Large-Scale
Data Centers,” RFC 7938, Aug. 2016. https://www.rfc-editor.org/rfc/rfc7938

[2] "Ascend Inference Solution 26.2.0 组网指南（Atlas 850&850E产品）" (Networking Guide,
    Atlas 850 & 850E), Huawei, EDOC1100624718, Issue 01, Nov. 11, 2026 (Chinese only;
    support.huawei.com, login required). Verify in: 4 网络平面介绍 > 4.2 参数面网络 > 4.2.1
    组网拓扑, 4.2.1.1 组网介绍（RoCE） (轨道和平面, 表 4-8), 4.2.1.2 组网介绍（UBoE） (轨道和平面).
    Confirmed Nov. 27, 2026 against the PDF.

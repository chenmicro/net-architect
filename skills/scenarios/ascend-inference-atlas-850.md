# Ascend Inference Cluster — Atlas 850/850E Networking

**Scope: high-level design (HLD) of the network for a Huawei Ascend inference cluster
built from Atlas 850 or 850E compute nodes.** It covers:

- the native-UB bus plane inside a SuperPoD;
- the RoCE or UBoE parameter plane between SuperPoDs;
- the business, storage and management planes.

Huawei's networking guide [1] is the source, and it is an HLD reference for the LLD to be
derived from. The parameter-plane switches are delivered by the switch product team, not
the Ascend team. For their configuration, the guide refers to the Stellar AI Fabric
Intelligent Lossless Scenario library [1], [4]: Deployment Guide for AI Scenarios >
Deployment Guide for the Ascend Scenario > Parameter Plane Network Configuration.

## Composes

1. [unifiedbus.md](../techniques/unifiedbus.md): what UB and UBoE are, the UBoE
   encapsulation, and how it compares with RoCEv2.
2. [roce.md](../techniques/roce.md): the RoCE parameter-plane option and lossless
   Ethernet.
3. [spine-leaf-clos.md](../techniques/spine-leaf-clos.md): the non-blocking leaf-spine
   rules the parameter and storage planes follow, and the rail and plane vocabulary.
   [multipath-load-balancing.md](../techniques/multipath-load-balancing.md): the
   load-balancing methods (Rail Group, NPLB-ER, NSLB and their alternatives).
4. [qos.md](../techniques/qos.md): aligning PFC and DSCP between the hosts and the
   switches.
5. [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#xh9000xh8000) and
   [cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#ai-digital-map-and-nslb): the
   XH switch rules (Rail Group, NPLB-ER, M-LAG Lite) and the NSLB restrictions.

## Reference architecture

Each plane is a separate physical network [1]. The sections below give each plane's
design and how Figure 1 draws it.

[Figure 1 — Network planes of a 2 × 32-card Atlas 850/850E cluster with a dual-homed UBoE parameter plane, and where its software runs](ascend-inference-atlas-850-fig1.drawio)

Figure 1 is a physical reference architecture of two of the smallest SuperPoDs: 2 × 32
cards, four nodes each. It combines the guide's overall design, its 32-card bus-plane
design, its UBoE configuration example, and its business, storage and management
figures [1]. Gray text marks software, models and pairing. Nearly every device also links
to the management plane; the figure leaves those links out and draws only the management
plane's own switches and the management servers.

- **DC core region:** a core aggregation M-LAG pair above the planes, linked at 100GE to
  the business-plane spines and to the in-band management EOR pair. It follows Huawei's
  AIDP design, which puts a core aggregation layer above the service-plane and in-band
  management aggregation pairs [5].
- **Compute nodes:** each node is cabled into all five planes.

## Bus plane (native UB)

The bus plane is the ultra-low-latency interconnect between nodes inside a SuperPoD. Each
node has 32 × 800G UB ports (OSFP) into native UB over LingQu 550 bus switches, 1:1
non-blocking [1]. The bus plane never leaves its SuperPoD.

Figure 1 draws the 32-card build: each SuperPoD has one LingQu 550 Box C as its L1 bus
switch (see the sizing table below).

**Node to UB mapping [1]:**

- **Drawers and ports:** a node has two NPU drawers, A1 (NPUs 1–4) and A2 (NPUs 5–8).
  Each drawer has 16 UB ports, and each pair of NPUs shares 8 of them.
- **Planes:** each NPU's 8 UB ports form 8 planes, paired into 4 dual-planes
  (1/2, 3/4, 5/6, 7/8).
- **Sharing and protection:** each 800G port is shared by two NPUs at 400G each.
  Adjacent port pairs (for example ports 1/2) form "2+2" protection groups.
- **Port mapping:** NPUs 1/2 use drawer ports 9–16 and NPUs 3/4 use ports 1–8. A2
  follows the same pattern.

**UB links per NPU.** Figures 4-18 and 4-20 show 18 UB links per NPU, split across its
two dies [1]:

| Die | Link | Count | Bandwidth |
|---|---|---|---|
| Die1 | Mesh to the other NPUs in the node ("8P Mesh") | 7 | 2.8 Tbit/s (assumed) |
| Die1 | Host-to-device, to the CPU ("H2D 2口UB") | 2 | 0.8 Tbit/s (assumed) |
| Die0 | Bus plane, out of the chassis ("8口UB 出框") | 8 | 3.2 Tbit/s (400G each, documented) |
| Die0 | To the parameter-plane NIC or UBoE module ("1口UB") | 1 | 0.4 Tbit/s (assumed) |

- **Documented:** only the bus-plane speed. Each 800G OSFP is shared by two NPUs at 400G
  each [1], which is why the LingQu bus switches use 800G ports.
- **Assumed:** every UB link runs at the same 400G, about 7.2 Tbit/s per NPU in total.
  - The single NIC link fits this: 8 NPUs with one 400G link each match the node's
    8 × 400G parameter-plane ports [1].
  - The 7 mesh links follow from a full mesh of 8 NPUs. The figure draws the mesh but
    doesn't print the number.
  - The guide gives no speed for the mesh or H2D links.
- **Concurrent use of link classes:**
  - The bus-plane links and the NIC link are separate physical UB links [1], so the
    hardware can carry traffic on both at once.
  - Whether a job does so is up to HCCL, Huawei's collective communication library. HCCL
    picks its inter-server algorithm adaptively. One option, **Pipeline**, uses
    intra-server and inter-server links concurrently and suits large transfers with
    several cards per server [2].
  - That guide describes servers in general and predates the Atlas 850/UB generation. It
    doesn't map its link classes onto the bus and parameter planes.
  - With uniform 400G links, the parameter plane adds at most 0.4 Tbit/s to an NPU's
    3.2 Tbit/s of bus-plane bandwidth. Its value is reaching outside the SuperPoD, not
    extra bandwidth inside it.

**Sizing by SuperPoD size [1]:**

| Cards (nodes) | Tiers | L1 switches | L2 switches | Dual-planes cabled |
|---|---|---|---|---|
| 32 (4) | L1 only | 1 × LingQu 550 Box C (96 × 800G) | — | 3 of 4 (7/8 left empty) |
| 64 (8) | L1 only | 3 × Box C, one per dual-plane | — | 3 of 4 (7/8 left empty) |
| 96 (12) | L1 only | 4 × Box C, one per dual-plane | — | 4 of 4 |
| 192 (24) | L1 + L2 | 96 × Box B (18 × 800G) | 8 × Box C (2 bus cabinets) | 4 of 4 |
| 384 (48) | L1 + L2 | 192 × Box B | 16 × Box C (4 bus cabinets) | 4 of 4 |
| 768 (96) | L1 + L2 | 384 × Box B | 32 × Box C (8 bus cabinets) | 4 of 4 |

**Two-tier cabling rules [1]:**

- **One L1 per dual-plane:** each node's dual-plane goes to its own L1 Box B, so each node
  uses a group of 4 L1 switches.
- **L1 ports:**
  - The A1 drawer's ports 1/2/13/14 connect to L1 ports 1–4, and A2's to ports 15–18.
  - Ports 5–8 and 11–14 go up to L2. Ports 9/10 are unused.
- **Cabling media:** nodes connect to L1 over ACC copper cables, with no optics. L1
  connects to L2 over 800G TwinPort optics, each split into 2 × 400G on duplex fibre.
- **L1-to-L2 fan-out:** each L1 reaches the same-plane L2 switch in every bus cabinet:
  - in 4 ports per cabinet at 192 cards;
  - in 2-port protection groups at 384 cards;
  - through the TwinPort halves at 768 cards. Groups 1–48 put TwinPort-1 on cabinets 1–4
    and TwinPort-2 on cabinets 5–8; groups 49–96 do the reverse (Tables 4-4/4-5).

**Design judgment:**

- **32 and 64 cards leave dual-plane 7/8 uncabled.** These sizes have 3/4 of the bus
  bandwidth of the 96-card build. Point this out if a customer compares per-card bus
  bandwidth across sizes.
- **Above 96 cards the switch count jumps.** Moving to L1 + L2 is a step change:
  4 Box B per node plus the L2 cabinets. The 96-card single-tier build is the last one
  without that cost.

## Parameter plane (RoCE or UBoE)

The parameter plane carries collective communication and data exchange between
SuperPoDs. It stays separate from the other planes so that other traffic can't congest
it. It is leaf-spine at 1:1 with two planes: one tier for small clusters, two tiers for
medium and large ones [1].

Every node has 8 × 400G ports. The NIC module decides how the NPUs map onto them [1]:

| | UB EXP module (RoCE, 1825 NIC) | UBoE pass-through module |
|---|---|---|
| NPU mapping | 2 NPUs per NIC; each NIC has 2 × 400GE ports | 1 NPU per UBoE module; 2 × 400GE ports bonded per NPU |
| Two planes per NPU | Only when the NIC's two ports are bonded (semi-offloaded LACP; the NIC fails over to the surviving port at half bandwidth). Without the bond each NPU gets one port, giving one plane. | Always (bonded) |
| Rail options | Combined rail (合轨), dual-homed (single rail, 2 planes), 2-rail 2-plane, 8-rail single-plane | Combined rail, dual-homed, 2-rail 2-plane, 4-rail 2-plane |
| Max scale (two-tier box) | 16K on XH9230 spines; the worked example is 16,128 with plane-escape links | 32K on XH9330 spines; the worked example is 32,256 with plane-escape links |

**Vocabulary [1]:**

- A **rail** is how many switches one node connects to.
- A **plane** is how many switches one NPU connects to.
- **Dual-homed** means every NPU reaches 2 leaves, and each leaf sees all 8 NPUs of the
  node. The guide recommends dual-homing for two-tier designs. Adjacent 400GE ports land
  on two leaves as single-fibre links (M-LAG Lite).

**Switch counts [1].** Leaves are XH9230 (128 × 400GE) with 64 ports down and 64 up.

| Module | Cards | Spines | Leaves |
|---|---|---|---|
| RoCE | 128 | — (1 leaf, single tier) | 1 |
| RoCE | 2K / 4K / 8K | 16 / 32 / 64 × XH9230 | 32 / 64 / 128 |
| RoCE | 16,128 | 128 × XH9230 (2 planes × 64) | 252 used (256 listed) |
| UBoE | 128 | — (single tier) | 1 |
| UBoE | 8K | 64 × XH9230 (Table 4-9), or 32 × XH9330 in the TwinPort example (Table 4-12) | 128 |
| UBoE | 16K | 64 × XH9330 (128 × 800G, TwinPort to 256 leaf links) | 256 |
| UBoE | 32,256 | 128 × XH9330 (2 planes × 64) | 504 used (512 listed) |

**Escape-link variants [1]:**

- Each spine gives up 2 downlinks to connect to the same-numbered spine in the other
  plane. These links carry traffic only when a bond's far end fails, so they are idle in
  normal running.
- If both endpoints and switches can detect remote faults, the escape links can be
  dropped. The design then reaches 16,384 (RoCE) or 32,768 (UBoE).

**In Figure 1:** UBoE, dual-homed (single rail, two planes). It is the only plane for
traffic between the two SuperPoDs.

- **Dual-homing:** each NPU's two 400GE ports form a bond and land on the two leaves of
  one group (plane 1 and plane 2), so each leaf sees every NPU of every node in the
  group [1].
- **Leaf groups:** the figure follows the guide's UBoE configuration example: two
  dual-homed leaf groups (Leaf1-1/1-2 and Leaf2-1/2-2) under shared spines, each spine
  linked to every leaf [1]. Here each SuperPoD gets one group.
- **Spine count is assumed.** The example puts 16 nodes under each group. The guide gives
  no switch counts below 8K cards for dual-homing; its UBoE table lists only a single
  leaf at 128 cards (combined rail) and two-tier builds from 8K up [1]. The two spines
  drawn are illustrative.

**Host-side settings to line up with the switch team [1]:**

- **Lossless class:**
  - Both modules enable PFC on priority 4.
  - RoCE NICs trust DSCP, default to CoS 4, and run DCQCN.
  - UBoE maps DSCP 33 to priority 4.

  Match the switches' PFC/ECN queue and DSCP classification to this (see
  [qos.md](../techniques/qos.md)).
- **MTU:** 9000 on the RoCE ports, bonds and logical interfaces.
- **IP addressing:**
  - RoCE: one IP per NPU logical port, and per-source policy routing (one routing table
    per NPU) to the leaf gateway.
  - UBoE: one IP per NPU bond. The example alternates two subnets between odd and even
    NPUs under each leaf group, with the leaf as gateway and also as the network-detection
    target.
- **ARP:**
  - RoCE needs `arp_filter`/`arp_ignore`/`arp_announce`/`arp_notify` tuning and
    bond-mode dual ARP sending, enabled per NIC.
  - On UBoE, dual ARP sending turns on automatically.
- **LLDP:** enabled on the RoCE NIC physical ports.
- **Persistence:** runtime `ip`/`sysctl` settings are lost on reboot. The guide persists
  them with NetworkManager dispatcher hooks. In containerised deployments, the scheduler
  must not mark the NPU interfaces as unmanaged.

**Choosing RoCE or UBoE:**

- **Scale:** leaf counts per card are the same for both: 64 NPU ports per leaf, so 128
  leaves at 8K and 256 at 16K. The difference is the spine layer.
  - **Up to 8K:** both modules can run on the same switches, XH9230 leaves and XH9230
    spines (Tables 4-8 and 4-9). The UBoE example also shows 8K on 32 × XH9330 spines
    (Table 4-12) [1].
  - **Above 8K:**
    - RoCE stays on XH9230 spines: 128 at 16K, two planes of 64 in the worked example.
    - UBoE moves to XH9330 800G spines with TwinPort and reaches 32K cards on two tiers
      [1].
- **Non-blocking rules:** each leaf's uplink bandwidth must be at least its downlink
  bandwidth, and each leaf needs the same number of links to every spine [1]. NSLB adds
  uniform-speed and full-uplink rules (see
  [cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#ai-digital-map-and-nslb)).
- **NSLB and dual-homing:**
  - A dual-homed parameter plane uses M-LAG Lite [1]. iMaster NCE-Fabric's AI Digital
    Map (NSLB) requires standalone leaves and doesn't support M-LAG (see
    [cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#ai-digital-map-and-nslb)).
  - M-LAG Lite is a separate feature, not M-LAG: its leaves have no peer link and keep
    separate control planes (see
    [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#m-lag-lite)). The restriction
    names M-LAG, so it doesn't rule out a dual-homed parameter plane.
- **NSLB mode:** dynamic NSLB-DP needs the compute platform integrated with the
  controller, so network operations then depend on compute operations. Static NSLB avoids
  that dependency.
- **Load balancing for inference:**
  - Huawei describes Rail Group's best case for AI training: a single task, a power-of-two
    card count, and a 1:1 ratio [3]. An inference cluster runs many concurrent jobs and
    seldom matches that profile.
  - For UBoE, the alternative is per-packet spraying with NPLB-ER mode3 on the XH leaves.
    It needs its own licence, excludes Rail Group, and needs the endpoints to reorder
    packets [3].
  - The networking guide doesn't say whether the UBoE module reorders [1]. Settle that
    before adding NPLB-ER to the BOM. See
    [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#nplb-er) for the switch rules
    and [multipath-load-balancing.md](../techniques/multipath-load-balancing.md) for the
    alternatives.
- **Spine split optics (UBoE design):**
  - The XH9330-128EO spine has 128 × 800GE OSFP800 ports. The XH9230-128DQ leaf has
    128 × 400GE QSFP112 ports [3].
  - Splitting one 800G spine port to two 400G leaves is documented with OSFP-800G-DR8 on
    the spine and QSFP112-400G-DR4 on the leaf, over a 16-core to 2 × 12-core MPO/APC
    single-mode jumper [3].
  - The Ascend guide calls this "800G TwinPort" and doesn't name the optics [1].
- **Existing RoCE estate:** RoCE fits a fabric already tuned and monitored for RoCEv2.
  Tooling keyed on UDP 4791 won't recognise UBoE on 4792 (see
  [unifiedbus.md](../techniques/unifiedbus.md#design-considerations)).
- **Cabling flexibility:** the RoCE module is the only one offering 8-rail
  single-plane. The guide also notes the RoCE module can't currently split an X4 port
  into X2.

## Business plane

**Design [1]:**

- **Traffic:** scheduling and management, provisioning, system access between compute
  and storage nodes, software upgrades and image pulls. Business and storage each use
  their own node ports.
- **Node ports:** 2 × 25GE by default (2 × 10GE is the minimum), in a bond4 (LACP) to an
  M-LAG access pair, or bond1 if the customer asks.
- **Fabric:** access-aggregation, up to 32K cards. Each access switch has 48 × 25GE
  down, 6 × 100GE up and 2 × 100GE for the M-LAG peer link, giving 2:1. The 100GE
  aggregation layer runs at 1:1.

**In Figure 1:** the plane is drawn as spine-leaf. The leaves are the guide's access
pairs and the spines its aggregation layer. The leaves are TORs and, like the storage
and management TORs, sit inside their plane's box:

- **Leaf 1/2** are the TOR pair of the business server racks, which are separate from the
  Atlas 850E racks. The guide names no business server roles [1]. A production cluster
  has many of them, so the figure draws Server 1 … Server n, each dual-homed to Leaf 1/2.
- **Leaf 3/4** are the storage-access TOR pair. Huawei's AIDP design connects each
  OceanStor A800 enclosure to the business plane through its own storage-access M-LAG
  pair, at 2 × 25GE or 2 × 100GE, one IP per port, for NFS [5].
- **Leaf 5/6** are one compute TOR pair shared by both SuperPoDs. Eight nodes use 16 of
  the pair's 96 25GE ports.

**Switch models need DPCF support.** The guide's examples (CE6865-48S8CQ-EI access,
CE9860-4C-EI or CE8850-64CQ-EI aggregation) aren't on the V300R026C00 DPCF model list
(see [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#dpcf-and-dpfr)). The figure
uses DPCF models:

- **Leaves:** CE6885-48YS8CQ (48 × 25GE, 8 × 100GE QSFP28), the same port profile as the
  guide's access switch.
- **Spines:** CE16800-X chassis (X4, X8 or X16) with 100GE cards such as the CEX-L36CQJ
  (36 × 100GE QSFP28). DPCF covers the whole CE16800-X chassis, with no card condition.
  A box spine with DPCF, such as the CE8855-32CQ4BQ (32 × 100GE), also fits.

## Storage plane

**Design [1]:**

- **Traffic:** data from external storage, such as inference images and video.
- **Node ports:** 2 × 200GE (typical) to two leaves, with two IPs and no bond.
- **Fabric:** RoCE leaf-spine at 1:1, up to 32K cards, on XH9230 or CE9866 switches in
  both layers. The guide uses RoCE with OceanStor Pacific. For third-party storage,
  follow the storage vendor.

**In Figure 1:** CloudEngine leaf-spine with DPFR.

- **Why not the guide's switches:** XH9230 and CE9866 both support DPFR, but both are
  128 × 400GE switches facing 200GE node ports, and XH switches are kept to the parameter
  plane for cost.
- **Models used:** CE8875-24BQ8DQ leaves (24 × 200GE QSFP56, 8 × 400GE QSFP-DD) and
  CE9865-4C spines with 8-port 400GE QSFP-DD cards (up to 32 × 400GE). Both are DPFR
  models (see [cloudengine.md](../vendor-matrix/huawei/cloudengine.md#dpcf-and-dpfr)),
  and the leaves' 400GE uplinks use the spine's port type.
- **Why a modular spine:** the CE9865-4C takes four interface cards, 400GE or 100GE, so
  the spine's port mix can change as the storage plane grows. The fixed CE9855-32DQ
  (32 × 400GE) is the box alternative.
- **Keeping 1:1:** the 8 × 400GE uplinks (3.2 Tbit/s) carry at most 16 × 200GE downlinks
  per leaf.
- **Huawei's AIDP design matches:** its storage data plane is spine-leaf at 1:1, with the
  compute and storage clusters sharing the spines. Each A800 enclosure connects to
  standalone storage leaves with one IP per port [5]. In the figure, Leaf 7/8 face the
  storage and Leaf 9/10 the compute nodes, under shared Spine 3/4.
- **Huawei's storage-plane models agree:** the lossless library's Ascend storage-plane
  table lists the CE8875-24BQ8DQ for 200GE access with CE9855-32DQ or CE9865-4C
  aggregation, and the CE6885-48YS8CQ for 25GE access with CE16800-X aggregation [4].

**Leaf pairing follows the host bond, not the port's location** [4]:

- multi-IP non-bond or bond1: standalone leaves, with a distributed VLAN gateway when both
  server IPs must share a subnet and a floating IP;
- bond4 or bond1: an M-LAG pair, with a peer-link and an active-active VLANIF gateway;
- bond4: M-LAG Lite as the alternative, with the servers sending ARP to both leaves.

The Atlas guide's storage ports use two IPs and no bond [1], so its storage leaves are
standalone. An M-LAG storage leaf pair needs the nodes' storage ports bonded (bond4 or
bond1). The business ports already use bond4 [1], so their TORs are M-LAG pairs.

## Management plane

**Design [1]:**

- **Fabric:** Layer 2 from TOR to EOR, with a centralised gateway on an EOR M-LAG pair
  and Layer 3 to the core using a dynamic routing protocol.
- **TOR groups:**
  - an **O&M TOR pair** (M-LAG) that carries the management software;
  - an **in-band TOR pair** (M-LAG) for the nodes' in-band ports, 2 × GE or 2 × 10GE in
    bond4;
  - **standalone OOB TORs** at GE for server BMC ports and switch management ports,
    carrying management traffic only.
- **Node ports:** the onboard RJ45 port is for in-band OS management only. The node also
  has its own GE management port for the UB bus.
- **Sharing the business plane:** in-band management may share the business plane. The
  guide's overall-design figure hangs the management nodes off the business access
  switches and the OOB switch, which matches that option.

**In Figure 1:** one card per TOR role (in-band, OOB, O&M) under the EOR pair, with the
pairing stated in a note, to keep the plane compact. The EOR pair links up to the DC core.

## Software placement

| Software | Runs on | Plane | Source |
|---|---|---|---|
| CCAE, NCE-F, NCE-FI | Management nodes | Management (O&M TOR pair) | Named in the management-plane figure [1]. The guide gives only these abbreviations. NCE-F and NCE-FI match iMaster NCE-Fabric and iMaster NCE-FabricInsight (see [huawei.md](../vendor-matrix/huawei/huawei.md)). CCAE is iMaster CCAE (Cluster Computing Autonomous Engine), an O&M platform for cluster computing: resource, performance and alarm management of compute, network and storage devices, plus cluster health assessment, fault diagnosis, job quality assurance, UB device management and a cluster digital map [6]. In the AI storage solution it manages and operates the compute resources [5]. |
| DME | General-purpose servers | Business, in-band and out-of-band management | Huawei's AI storage solution: DME manages the storage devices and resources and connects northbound to CCAE [5]. It joins the business plane at 2 × 25GE and each management network at 2 × 25GE [5]. |
| OceanStor A800 (AIDP) | Storage nodes | Storage (RoCE) and business | The figure follows Huawei's AIDP design: two to four 2 × 200GE RoCE ports per enclosure on the storage plane (DataTurbo over RDMA or NFS over RoCE), and 2 × 25GE or 2 × 100GE on the business plane (NFS) [5]. |
| CANN with HCCL | Every compute node | Bus and parameter | HCCL is CANN's collective communication library [2]. The guide assigns cross-SuperPoD collective communication to the parameter plane [1]. |

- **NCE-Fabric reach:** NCE-Fabric's AI Digital Map (NSLB) is what would make NCE-F
  matter on the parameter plane. Check its restrictions before choosing dual-homing (see
  [Parameter plane](#parameter-plane-roce-or-uboe)).

## Questions to settle before the LLD

- **Cluster size:** SuperPoD size (32–768 cards), which sets the bus-plane tiers, and
  total card count, which sets the parameter-plane tier and spine model.
- **NIC module:** RoCE or UBoE (see the comparison above). This also fixes which
  rail options are available.
- **Rail option:** dual-homed is recommended. 2-rail, 4-rail and 8-rail spread each node
  across more leaves.
- **Remote-fault detection:** whether the endpoints and switches support it, which decides
  whether the design needs plane-escape links.
- **Storage:** OceanStor Pacific, OceanStor A800 (AIDP) or third-party. This decides
  the storage-plane protocol and whether the storage also needs business-plane TORs:
  A800 (AIDP) does, at 2 × 25GE or 2 × 100GE per enclosure [5].

## References

[1] "Ascend Inference Solution 26.2.0 组网指南（Atlas 850&850E产品）" (Networking Guide,
    Atlas 850 & 850E), Huawei, EDOC1100624718, Issue 01, Nov. 11, 2026 (Chinese only;
    support.huawei.com, login required). Verify in: 2 总体介绍 (图 2-1 整体组网方案, 表 2-1 网络平面规划); 3
    硬件接口介绍 (表 3-1, 表 3-2); 4 网络平面介绍 > 4.1 总线面网络 > 4.1.1 平面说明 to 4.1.7 768
    卡组网 (表 4-1 to 4-5); 4.2 参数面网络 > 4.2.1 组网拓扑 > 4.2.1.1 组网介绍（RoCE） (表
    4-8), 4.2.1.2 组网介绍（UBoE） (表 4-9), 4.2.1.3 and 4.2.1.4 组网示例; 4.2.2 配置计算节点 >
    4.2.2.1 配置示例（RoCE）, 4.2.2.2 配置示例（UBoE） (图 4-33); 4.2.3 配置交换机; 4.3 业务面网络 (表
    4-17, 图 4-35); 4.4 存储面网络 (表 4-18, 图 4-36); 4.5 管理面网络 (表 4-19, 图 4-37).
    Confirmed Nov. 27, 2026 against the PDF; figures 2-1, 4-33 and 4-35 to 4-37 confirmed Nov. 29,
    2026.

[2] "CANN 社区版 8.1.RC1.alpha002 HCCL 集合通信库用户指南" (HCCL User Guide), Huawei,
    Issue 01, May 20, 2025. [Online]. Available:
    https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/81RC1alpha002/devguide/hccl/hcclug/
    (PDF in that folder). Verify in: 6 集合通信算法 > Server 间通信算法 (Pipeline算法). For
    a newer CANN release, search hiascend.com for "HCCL 集合通信库用户指南" and check the
    same section. Confirmed Nov. 27, 2026.

[3] "CloudEngine XH9000 and XH8000 Series Switches Product Documentation," Huawei,
    V300R026C00, Library Version 02, Nov. 14, 2026 (HedEx library EDOC1100611772, login
    required). Verify in: Get to Know the Product > Hardware Description > Chassis >
    XH9000 > XH9230-128DQ (02356LDP), XH9330-128EO (02356LEA); Get to Know the Product >
    Hardware Description > Chassis > Interface Split Scenarios (Table 1); Configuration >
    Configuration Guide > Intelligent Lossless Network Configuration > Rail Group
    Configuration > Configuration Precautions for Rail Group; ... > NPLB-ER
    Configuration > Understanding NPLB-ER, Configuration Precautions for NPLB-ER.
    Confirmed Nov. 27, 2026.

[4] "Stellar AI Fabric Data Center Network Solution Product Documentation (Intelligent
    Lossless Scenario)," Huawei, V100R026C00, Library Version 01, Oct. 30, 2026 (HedEx
    library EDOC1100624728, login required). Verify in: Deployment Guide for AI Scenarios
    > Deployment Guide for the Ascend Scenario > Sample Plane/Storage Plane Network
    Configuration > Networking Solution > Traditional Layer 3 Solution; ... > Recommended
    Networking and Device Models > Recommended Models for Spine-Leaf Two-Layer Networking
    (Tables 1 and 2); ... > Parameter Plane Network Configuration (chapter present in issue
    01). Confirmed Nov. 29, 2026.

[5] "AI Storage Solution 1.6.0 Solution Description," Huawei, Issue 01, Sep. 30, 2026
    (EDOC1100613306, support.huawei.com, login required). Verify in: 1.1.2 Solution
    Architecture (Table 1-1, management platform row); 2.2.5 Networking of the AI Storage
    Inference Solution (OceanStor A800 (AIDP)) (Figure 2-9 and the networking description);
    2.3 Solution Highlights (Unified Cluster O&M Management). Confirmed Nov. 29, 2026
    against the PDF.

[6] "iMaster CCAE Product Documentation (Standard)," Huawei, V100R026C10, Library Version
    06, Nov. 20, 2026 (HedEx library EDOC1100584299, login required). Verify in: Glossary >
    C (CCAE). Confirmed Nov. 29, 2026.

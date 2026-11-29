# UnifiedBus (UB) and UBoE

- **UnifiedBus (UB, 灵衢)** is Huawei's layered interconnect protocol for large AI and HPC
  clusters ("SuperPoDs"). It offers low-latency data transfer and remote memory access,
  through Unified Remote Memory Access (URMA) and load/store-like access [1].
- Within one **UB domain**, UB processing units (UBPUs: NPUs, CPUs and similar devices)
  always talk to each other over the full native UB stack. **UBoE (UB over Ethernet)**
  carries UB's transport and transaction layers over UDP/IP. Its purpose is to let UB
  domains talk across an ordinary Ethernet/IP network built from existing switches [1].
- **Specification status:**
  - The base specification is the *UB Base Specification*. Version 2.0 was opened in 2025.
    Version 2.1 is current on the UnifiedBus community site and adds 224/256 Gbit/s rates
    and reliable rerouting [2]. It sits behind a license agreement on that site.
  - UBoE is described in an individual Internet-Draft on the Independent Stream
    (Informational) [1]. It is not an IETF standard. The draft says it doesn't change UB
    2.0; it gathers the UBoE details that UB 2.0 scatters and fills in the gaps.
- In design conversations UB shows up in two places:
  - the **scale-up "bus plane"** inside a SuperPoD (native UB over Huawei's LingQu bus
    switches);
  - the **scale-out "parameter plane"** between SuperPoDs, which runs either RoCE or
    UBoE over standard Ethernet. For Atlas 850 sizing, see
    [ascend-inference-atlas-850.md](../scenarios/ascend-inference-atlas-850.md).

## Protocol stack

UB is a five-layer stack. UBoE keeps UB's two upper layers and replaces the lower three
with UDP/IP over Ethernet [1]:

| Layer | Native UB | UBoE |
|---|---|---|
| Transaction (Huawei figures label it UBL5 [3]) | UB Transaction | UB Transaction |
| Transport (UBL4 [3]) | UB Transport | UB Transport |
| Network | UB Network Layer | UDP + IP |
| Link | UB Link Layer | Ethernet link layer |
| Physical | UB Physical | Ethernet physical |

**Transport modes.** UB 2.0 defines three transport modes:

- reliable transport (RTP);
- unreliable transport (UTP);
- compact transport (CTP).

It also allows **transport bypass**, where no transport header is present at all. UBoE
uses only RTP or UTP. Both carry a **16-byte transport header (TPH)**. UBoE doesn't
support CTP or transport bypass [1].

**Network-layer addressing.** Native UB has three network-layer address types. One of
them carries a standard IPv4/IPv6 header: the **IP-compliant UB network header**. It is a
standard IP header with three UB-specific fields in front of it [1]:

- **RT** (2 bits): routing type;
- **CCI** (16 bits): congestion control indicator;
- **NPI** (25 bits): network partition identifier.

## UBoE packet format

```
|Eth L2 hdr|IP hdr|UDP hdr|UB TPH|UB TAH|payload|ICRC|FCS|
            <----------- ICRC covers IP hdr .. payload ---->
```

The draft defines the frame above [1]. The IP and UDP field values are:

| Field | Value |
|---|---|
| IP version | IPv4 or IPv6. IPv4 IHL is 5 (no options). |
| IPv4 flags | `010`: Don't Fragment set, fragment offset 0. |
| DSCP | "A proper value for UB traffic." The draft fixes no codepoint. |
| ECN | `01` or `10` if the packet may be ECN-marked, otherwise `00`. |
| TTL / Hop Limit | Greater than the network diameter. |
| IPv4 Total Length / IPv6 Payload Length | Counted up to and including the ICRC. |
| UDP destination port | **4792**, assigned by IANA as "IP Routable UB". RoCEv2 uses 4791 (see [roce.md](roce.md)). |
| UDP source port | Recommended as the load-balancing entropy field. The implementation picks flow-based or packet-based granularity. |
| UDP checksum | SHOULD be sent as 0, and a receiver MUST accept a zero checksum. If a non-zero checksum is sent, it MUST be correct. The receiver MAY verify it and MUST drop the packet if verification fails. |

The **ICRC** is a 32-bit CRC that runs from the first byte of the IP header to the last
payload byte. Fields that may change in transit are set to all ones before the CRC is
calculated [1]:

- **IPv4:** TTL, header checksum, and the whole ToS byte (DSCP and ECN);
- **IPv6:** Traffic Class, Flow Label, and Hop Limit;
- **UDP:** checksum.

This is the same masking approach RoCEv2 uses. A switch can therefore re-mark DSCP or ECN
on UBoE traffic without breaking the ICRC.

**Huawei's packet figure differs from the draft.** Huawei's Ascend networking guide draws
the UBoE frame with an optional 4-byte VLAN tag, followed by an **optional 8-byte
"OPtag"** placed before the EtherType. The OPtag holds sub-fields labelled RM, CC and NPI
[3]. The draft doesn't define an OPtag; it carries partition information in the VLAN ID
instead (see [NPI mapping](#ub2e-conversion-ub--uboe)). The guide doesn't describe the
OPtag's encoding or when it is used.

## Deployment models

The draft defines three deployment models, and all of them use the same encapsulation
[1]:

| Model | Where UB and UBoE meet | Notes |
|---|---|---|
| **Direct pass-through** | The endpoint (a UBoE NIC or other UBoE endpoint) does the encapsulation itself. | No conversion device. Ethernet/IP switches forward UBoE as plain UDP/IP. The Atlas 850/850E UBoE module works this way: one UBoE module per NPU [3]. |
| **Single-ended UB2E switch** | A UB switch with UB-to-UBoE conversion sits between one native UB domain and the IP network. The far end is a UBoE endpoint. | For any one flow, conversion happens in one direction only. Some UB network-header information is lost. |
| **Dual-ended UB2E switches** | A UB2E switch at each edge of the IP network. | The egress switch can rebuild a more complete native UB header. |

## UB2E conversion (UB ↔ UBoE)

A UB2E switch can only convert packets that use the **IP-compliant UB network header**.
The draft requires the UB domain to enforce this through configuration and management
tooling. The switch keeps the IP header as it is, removes RT, CCI and NPI, and rebuilds
them on the way back [1]:

| UB field | UB → Ethernet/IP | Ethernet/IP → UB |
|---|---|---|
| **RT** (per-flow or per-packet; all paths or shortest paths only) | Discarded. | Set to `10` (per-flow, shortest paths only), which matches 5-tuple ECMP. Configurable, but `10` is RECOMMENDED. |
| **CCI** | Only **FECN** mode (CCI.Mode `3'b100`) can be mapped, and endpoints SHOULD use it. CAQM mode needs Hint/Increase fields and FECN_RTT needs a timestamp; neither maps to IP ECN. | See the ECN mapping below. |
| **NPI**: a 1-bit permission flag (0 = high privilege) and a 24-bit partition ID (0 is invalid, 1 is the default partition) | The lower 12 bits of the partition ID become the VLAN ID; IDs above 4095 are truncated, and administrators MUST prevent collisions. The permission bit is dropped. | The VLAN ID becomes the lower 12 bits; the upper 12 bits are 0 and the permission bit is set to 0 (high privilege). |

**FECN ↔ ECN mapping [1]:**

| 2-bit value | UB FECN | IP ECN | Default mapping |
|---|---|---|---|
| `00` | Unmarkable | Not-ECT | Equivalent. |
| `01` | Light CE | ECT(1) | Not equivalent. Light CE maps to IP CE by default; a switch can instead map only Severe CE to IP CE. |
| `10` | Markable | ECT(0) | Markable maps to ECT(0) by default. ECT(0) and ECT(1) both map back to Markable. |
| `11` | Severe CE | CE | IP CE maps back to Severe CE by default. |

Further rules [1]:

- The FECN **Location-of-Congestion (LoC)** bit is lost toward IP. On the way back it is
  set to 0, meaning "congested at an intermediate switch".
- **Partition enforcement:** UB switches check only the partition ID, and UB endpoints
  enforce the permission bit. Low-to-low traffic is blocked within a partition.
  - With dual-ended UB2E switches, an optional mode keeps the permission bit by
    spending two VLAN IDs per partition.
- **Congestion-control impact:**
  - Through a UB2E switch, only LDCP and DCQCN-like algorithms work. CAQM doesn't work
    without extensions.
  - A receiver that gets only single-level IP ECN-CE has two options: turn off two-level
    reporting in its CNPs, or treat every CE as severe congestion.

## Cross-vendor / variants

- **UBoE vs. RoCEv2:** both put an RDMA-style transport over UDP/IP and protect it with an
  ICRC [1]. Compared with RoCEv2:
  - UBoE uses a different UDP port: 4792, not 4791.
  - UBoE carries UB's transport and transaction headers, not InfiniBand's BTH.
  - UBoE has three deployment models, including switch-side conversion from native UB.

  The two don't interoperate at the transport layer. Huawei's Ascend guide offers them as
  alternative modules for the same parameter plane, on the same leaf-spine switches [3].
- **Huawei CloudEngine XH9000/XH8000 switches:**
  - By default these switches treat UBoE as ordinary UDP. The UBoE-aware functions need
    `uboe enable` in the `uboe` view first [4].
  - **NPLB-ER mode3:** sprays UBoE packet by packet across ECMP uplinks and sends
    everything else per flow. The receiving endpoints have to reorder the packets.
    - It needs its own licence (`XH-LIC-NPLB-ER-UB`).
    - The XH9230-128DQ and XH9330-128EO are on its hardware list.
    - It can't run alongside Rail Group, dynamic load balancing, dragonfly adaptive
      routing, or the RoCEv2/IP per-packet load-balancing modes [4].
  - **UBoE throughput visualization:** measures RDMA transfer time, effective throughput
    and retransmission ratio per flow [4].
- **Huawei is the only implementer.** UB 2.0 was published as an open specification [2],
  but the Ascend networking guide names only Huawei endpoints and LingQu bus switches
  [3]. Treat native UB as a single-vendor scale-up fabric. UBoE (pass-through model) is
  the only part a third-party Ethernet fabric takes part in.

## Design considerations

- **Third-party Ethernet sees UBoE as plain UDP/IP.**
  - ECMP hashing on the 5-tuple uses the UDP source-port entropy [1].
  - Switch features that recognise RDMA traffic by UDP port 4791 (classification,
    telemetry, load-balancing helpers) won't match UBoE until they are set up for port
    4792. Check this on each switch platform. On Huawei XH switches, that setup is
    `uboe enable` [4].
- **Lossless or not is a deployment choice.** The draft only requires ECN handling. In
  the Atlas 850 example, Huawei's own deployment runs UBoE with PFC on priority 4, with
  DSCP 33 mapped to that priority [3]. Line up switch PFC/ECN queues with the endpoint
  marking, the same way as for RoCE (see [qos.md](qos.md)).
- **Per-packet spraying:** the draft allows packet-based load-balancing granularity [1].
  Use it only when the transport mode and endpoint tolerate reordering. Most
  standard-switch ECMP is per-flow anyway.
  - Huawei's switch-side option is NPLB-ER mode3, and it requires the endpoints to
    reorder [4].
  - The Atlas 850/850E networking guide doesn't say whether its UBoE module reorders
    [3]. Confirm this before planning NPLB-ER for Ascend UBoE traffic.
- **Partition-to-VLAN collisions:** with UB2E switches, any partition IDs above 4095 must
  stay unique in their lower 12 bits [1]. Plan the partition ID space together with the
  VLAN plan.
- **Congestion-control lock-in:** endpoints behind a UB2E switch must use FECN-mode
  congestion control [1]. That settles the algorithm choice for every flow crossing the
  IP network.

## Relationship to other techniques

- [roce.md](roce.md): the closest analogue (UDP-encapsulated RDMA, ICRC, ECN/CNP, PFC).
  Most RoCE fabric practice carries over to UBoE.
- [qos.md](qos.md): DSCP-to-priority, PFC and ECN alignment for the UBoE lossless class.
- [spine-leaf-clos.md](spine-leaf-clos.md): the Clos and ECMP design underneath, and the
  rails and planes UBoE parameter planes are cabled with.
- [multipath-load-balancing.md](multipath-load-balancing.md): how NPLB-ER mode3 compares
  with other load-balancing methods.

## References

[1] Y. Li, Y. Zhang, and P. Zheng, "UnifiedBus over Ethernet (UBoE)," IETF
    Internet-Draft draft-li-uboe-00 (Independent Stream, Informational), Jul. 6, 2026,
    expires Jan. 7, 2027. [Online]. Available:
    https://datatracker.ietf.org/doc/draft-li-uboe/ — work in progress; check the
    datatracker for a newer revision before relying on field values. Confirmed Nov. 27,
    2026 against revision -00.

[2] "UnifiedBus" community site home page (UB Base Specification 2.1 announcement),
    UnifiedBus community. [Online]. Available: https://www.unifiedbus.com/en — the
    specifications themselves are behind a license agreement on that site. Confirmed
    Nov. 27, 2026.

[3] "Ascend Inference Solution 26.2.0 组网指南（Atlas 850&850E产品）" (Networking Guide,
    Atlas 850 & 850E), Huawei, EDOC1100624718, Issue 01, Nov. 11, 2026 (Chinese only;
    support.huawei.com, login required). Verify in: 4 网络平面介绍 > 4.2 参数面网络 >
    4.2.1 组网拓扑 > 4.2.1.2 组网介绍（UBoE） (图 4-19 UBoE 报文, 图 4-20); 4.2.2
    配置计算节点 > 4.2.2.2 配置示例（UBoE） (步骤3 配置QoS). Confirmed Nov. 27, 2026 against
    the PDF.

[4] "CloudEngine XH9000 and XH8000 Series Switches Product Documentation," Huawei,
    V300R026C00, Library Version 02, Nov. 14, 2026 (HedEx library EDOC1100611772, login
    required). Verify in: Configuration > Configuration Guide > Intelligent Lossless
    Network Configuration > NPLB-ER Configuration > Understanding NPLB-ER; ... >
    Configuration Precautions for NPLB-ER; Configuration > Configuration Guide > System
    Monitoring Configuration > Service Telemetry Configuration > Configuring Throughput
    Visualization for UBoE Packets; References > Command Reference > Command Reference >
    Intelligent Lossless Network > NPLB-ER Configuration Commands > uboe, uboe enable.
    Confirmed Nov. 27, 2026.

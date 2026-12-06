# Cross-vendor DCI: Cisco ↔ Huawei CloudFabric

Interconnect a Cisco fabric (either **ACI** or **NX-OS EVPN-VXLAN**) with a
Huawei CloudFabric (iMaster NCE-managed, EVPN-VXLAN) over an Inter-Site
Network. Two variants with very different Cisco-side complexity:

- **[Variant A: ACI BGW](#variant-a-aci-bgw)** — requires ACI 6.1(x)+ and a
  dedicated ACI Border Gateway translation layer
- **[Variant B: NX-OS EVPN Multi-Site](#variant-b-nx-os-evpn-multi-site)** —
  native MP-BGP EVPN, dramatically simpler

## Variant A: ACI BGW

### Composition

1. **[vendor-matrix/cisco/aci.md](../vendor-matrix/cisco/aci.md#aci-border-gateway-heterogeneous-fabric-interconnect)**
   — ACI BGW architecture, addressing (MS-Ext-VIP / MS-Int-VIP / PIP),
   control and data plane flow, namespace normalization, supported topologies
   by ACI release, policy enforcement across fabrics.

2. **[vendor-matrix/huawei/cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#dci-and-cross-vendor-interconnect)**
   — Huawei-side Segment VXLAN mode, CloudEngine DCI gateway roles.

3. **[techniques/evpn.md](../techniques/evpn.md)**, **[vxlan.md](../techniques/vxlan.md)**,
   **[bgp.md](../techniques/bgp.md)**, **[multi-tenancy.md](../techniques/multi-tenancy.md)**
   — shared protocol fundamentals.

### Cross-cutting judgment

- **VNI namespace**: ACI auto-assigns VNIDs; CloudEngine must use matching
  VNIs or wait for ACI 6.1(4)+ namespace normalization.
- **Policy**: No translation possible — ACI contracts ≠ Huawei ACLs.
- **Split ops**: ACI operator + VRP operator.
- **Procurement**: Huawei restrictions may limit where CloudFabric can sit.

### Fallbacks

VRF-lite handoff, VLAN trunk, or insert NX-OS as a middle layer.

## Variant B: NX-OS EVPN Multi-Site

NX-OS already speaks native MP-BGP EVPN — its **EVPN Multi-Site** feature
(available since NX-OS 7.0(3)I7(1), 2017) peers directly with any standards-
compliant BGW [1]. No translation layer, no version dependency beyond basic
EVPN support, no special hardware constraints. The CloudFabric side is
identical to Variant A.

### Composition

1. **[vendor-matrix/cisco/nxos-vxlan.md](../vendor-matrix/cisco/nxos-vxlan.md)**
   — NX-OS EVPN-VXLAN fundamentals, release history, Multi-Site support.

2. **[vendor-matrix/huawei/cloudfabric.md](../vendor-matrix/huawei/cloudfabric.md#dci-and-cross-vendor-interconnect)**
   — Huawei-side Segment VXLAN mode, CloudEngine DCI gateway roles.

3. **[techniques/evpn.md](../techniques/evpn.md)**, **[vxlan.md](../techniques/vxlan.md)**,
   **[bgp.md](../techniques/bgp.md)**, **[multi-tenancy.md](../techniques/multi-tenancy.md)**
   — shared protocol fundamentals.

### Cross-cutting judgment

- **VNI namespace**: Fully under your control — configure matching VNIs on
  both sides. No auto-assignment conflict.
- **Policy**: No cross-vendor policy — standard EVPN route filtering on both
  sides. NX-OS GPO microsegmentation is Cisco-specific but not required for
  basic DCI.
- **Split ops**: NX-OS operator + VRP operator — but both sides speak the
  same protocol (BGP EVPN), so troubleshooting the DCI itself is uniform.
- **Management planes**: NDFC (Cisco) + iMaster NCE — independent but no
  translation layer complexity.

### Configuration example: NX-OS 10.6(3)F BGW → CloudEngine V300R026C00 DCI GW

The NX-OS CLI follows the BGW procedures in the Cisco 10.6(x) EVPN Multi-Site
configuration guide [1]. The EVPN neighbor's `ebgp-multihop` and extended
communities follow the BGP EVPN chapter [3], whose eBGP example peers between
loopbacks with `ebgp-multihop 3`; the value has to cover the ISN path between the
two loopbacks. The
CloudEngine CLI follows the V300R026C00 procedure for Segment VXLAN Layer 2
interworking in local VNI mode, with the BGP EVPN commands as the library's
Segment VXLAN example writes them for its transit leaf [2]: the inter-DC peer
gets a split horizon group, so BUM traffic from one DC is not sent back to the
other, and both peers re-originate the MAC routes they receive.

#### NX-OS BGW (anycast mode)

```cisco
! --- Underlay to ISN (DCI-facing) ---
interface Ethernet1/1
  no switchport
  ip address 192.168.100.1/30
  ip pim sparse-mode
  evpn multisite dci-tracking      ! mandatory for anycast BGWs
  no shutdown

! --- Fabric-facing link to a spine ---
interface Ethernet1/2
  no switchport
  ip address 10.1.0.1/30
  ip pim sparse-mode
  evpn multisite fabric-tracking   ! mandatory for anycast BGWs
  no shutdown

! --- Loopbacks ---
interface Loopback0
  ip address 10.0.0.1/32          ! router-id
interface Loopback1
  ip address 10.255.0.1/32        ! NVE source (PIP)
interface Loopback100
  ip address 192.0.2.1/32          ! Multi-Site anycast VIP
  ip pim sparse-mode

! --- EVPN Multi-Site ---
evpn multisite border-gateway 100  ! site ID, the same on every BGW of the site

! --- NVE / VXLAN ---
interface nve1
  no shutdown
  source-interface Loopback1
  host-reachability protocol bgp
  multisite border-gateway interface Loopback100
  member vni 10000
    multisite ingress-replication  ! BUM to the other site
    mcast-group 239.1.1.1          ! BUM inside the fabric

! --- BGP EVPN to CloudFabric (DCI GW 203.0.113.1) ---
router bgp 65001
  neighbor 203.0.113.1
    remote-as 65002
    update-source Loopback100
    ebgp-multihop 3                ! eBGP between loopbacks; set to the ISN hop count
    peer-type fabric-external      ! next-hop rewrite on a Multi-Site BGW
    address-family l2vpn evpn
      send-community extended
```

#### CloudEngine DCI GW (Segment VXLAN)

```
# --- Underlay to ISN ---
interface 10GE1/0/1
  undo portswitch
  ip address 192.168.200.2 255.255.255.0
  ospf 1 area 0.0.0.0

# --- Loopbacks ---
interface LoopBack1
  ip address 203.0.113.1 255.255.255.255  ! DCI GW anycast IP
  ospf 1 area 0.0.0.0
interface LoopBack2
  ip address 10.255.0.2 255.255.255.255   ! NVE source (VTEP)

# --- EVPN / VXLAN basic enable ---
evpn-overlay enable

# --- Bridge domain for stretched tenant (L2VNI 10000) ---
bridge-domain 10
  vxlan vni 10000
  evpn
    route-distinguisher 100:1
    vpn-target 100:100 export-extcommunity
    vpn-target 100:100 import-extcommunity

# --- Tenant-facing interface ---
interface 10GE1/0/2.1 mode l2
  encapsulation dot1q vid 10
  bridge-domain 10

# --- NVE ---
interface Nve1
  source 10.255.0.2
  vni 10000 head-end peer-list protocol bgp

# --- BGP EVPN: local DC (10.255.0.10) and NX-OS (192.0.2.1) ---
bgp 65002 instance evpn1
  peer 10.255.0.10 as-number 65002
  peer 10.255.0.10 connect-interface LoopBack2
  peer 192.0.2.1 as-number 65001
  peer 192.0.2.1 ebgp-max-hop 255
  peer 192.0.2.1 connect-interface LoopBack1
  l2vpn-family evpn
    policy vpn-target
    peer 10.255.0.10 enable
    peer 10.255.0.10 import reoriginate
    peer 10.255.0.10 advertise route-reoriginated evpn mac
    peer 192.0.2.1 enable
    peer 192.0.2.1 split-group sg1
    peer 192.0.2.1 import reoriginate
    peer 192.0.2.1 advertise route-reoriginated evpn mac
```

#### What must match

| Parameter | NX-OS | CloudEngine |
|---|---|---|
| **VNI** | `member vni 10000` | `vxlan vni 10000` |
| **BGP ASN** | 65001 | 65002 |
| **Peer IP** | `neighbor 203.0.113.1` | `peer 192.0.2.1` |
| **Anycast GW MAC** | Same vMAC on all leaves | Same vMAC on all leaves |
| **Route targets** | Per VRF/BD | `vpn-target 100:100` |

## References

[1] "Cisco Nexus 9000 Series NX-OS VXLAN Configuration Guide, Release 10.6(x): Configure
    VXLAN EVPN Multi-Site," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/vxlan/cisco-nexus-9000-series-nx-os-vxlan-configuration-guide-release-106x/m_configuring_multisite_93x.html
    (accessed 2026-12-06; page updated Apr. 27, 2026). Verification: Configure VXLAN EVPN
    Multi-Site BGW (evpn multisite border-gateway, multisite border-gateway interface);
    the VNI step (multisite ingress-replication); DCI and fabric interface tracking (both
    mandatory for anycast BGWs); BGP neighbor for fabric-external peers (peer-type
    fabric-external).

[2] "CloudEngine 9800, 8800, and 6800 Series Switches Product Documentation," Huawei,
    V300R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100611778). Verify in:
    Configuration > Configuration Guide > VXLAN Configuration > VXLAN Configuration >
    Configuring Segment VXLAN for Layer 2 Interworking > Configuring Segment VXLAN for Layer
    2 Interworking (Local VNI Mode); ... > VXLAN Configuration Examples > Example for
    Configuring Segment VXLAN to Implement Layer 2 Interworking (Mapping VNI Mode) (Leaf2
    configuration file). Confirmed Dec. 6, 2026.

ACI BGW-specific references: see [aci.md](../vendor-matrix/cisco/aci.md#references).

[3] "Cisco Nexus 9000 Series NX-OS VXLAN Configuration Guide, Release 10.6(x): Configure
    VXLAN BGP EVPN," Cisco. [Online]. Available:
    https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/vxlan/cisco-nexus-9000-series-nx-os-vxlan-configuration-guide-release-106x/m_configuring_vxlan_bgp_evpn.html
    (accessed 2026-12-06; page updated Apr. 27, 2026). Verification: the BGP EVPN
    procedure, step "Configure extended community sending to neighbors: send-community
    extended"; VXLAN BGP EVPN (eBGP) Configuration Example, Spine (9504-A), BGP overlay
    (EVPN): neighbors with update-source loopback0 and ebgp-multihop 3.

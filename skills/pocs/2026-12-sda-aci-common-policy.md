# POC: SD-Access and ACI group sharing with ISE 3.5 Common Policy, through a DC core

> Based on product documentation, not lab-tested.

## Background

- **Date**: 2026-12
- **Why it matters**: an SD-Access campus and a Cisco ACI data center each classify and enforce
  their own groups. ISE's ACI connection shares the groups and their IP bindings between them,
  so each side can write policy against the other's groups instead of its subnets. Routing
  between the two is built separately, and each side still enforces only its own policy. The
  solution is described in the vendor files:
  - ISE side, scale and behaviour: [ise.md](../vendor-matrix/cisco/ise.md#aci-integration-common-policy)
  - SD-Access border and the handoff: [catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#data-center-handoff)
  - APIC side, shared services and enforcement location: [aci.md](../vendor-matrix/cisco/aci.md#ise-integration-common-policy)
- **What the POC checks**: that the bindings, which are the feature's value, reach every
  receiver and follow every change on both sides; that routing and policy fail independently;
  and where each side drops a denied flow.
- **Scope**:
  - **In:**
    - IPv4 only;
    - one SD-Access site (three tiers: core borders, aggregation, access edges) with two VNs;
    - one ACI fabric (single pod, three APICs) with one ISE connection;
    - a pair of Nexus 9000 DC core switches in NX-OS mode between the two, VRF-lite per VN,
      transit only;
    - the ISE ACI connection with inbound and outbound SGT domain rules, SXP from the PSNs to the
      borders per VN, the campus matrix in Catalyst Center and contracts in APIC.
  - **Out:**
    - the legacy ISE ACI integration and the data plane (SGT-to-EPG) translation of older
      releases;
    - NDO automation of the routing plane
      ([catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#data-center-handoff));
    - firewalls, SD-WAN, cloud workload connectors, IPv6, multicast, Multi-Pod and Multi-Site;
    - group policy on the DC core: a Nexus 9000 in NX-OS mode does no SGT enforcement
      ([catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#data-center-handoff)).
- **Versions**: ISE 3.5 patch 4, the latest patch [1]; Catalyst Center 3.3.2, the newest
  release in the compatibility matrix, compatible with ISE 3.5 and with IOS XE 26.2.1 on the
  campus Catalyst switches (cores, aggregation and access) [2]; APIC 6.2(1g) and ACI switch
  16.2(1g), which fix three integration bugs [3]; NX-OS 10.6(3)F on the DC core, the release in
  hand.
- **Scenario**: none.

### Questions the POC answers

| Question | Answer from the documents | Tested in |
|---|---|---|
| Two EPGs in different ACI VRFs with the same IP prefix, both shared with the campus | ISE keeps one binding per IP per ACI connection: the latest event wins [4]. One VN cannot receive the same prefix from two DC VRFs [5] | TC-14, TC-17, TC-24 |
| Without the integration, does manually built Layer 3 connectivity tie a prefix to an EPG? | ACI classifies external traffic only by the subnets of its external EPGs, by longest prefix match [6] | TC-05, TC-16 |
| Where is a denied flow dropped: ISE, APIC, the source switch or the destination switch? | ISE and APIC only configure. Campus to DC: on the SD-Access border, which alone holds the DC bindings [7]. DC to campus: in ACI, on the border leaves of the campus SGT L3Out [8] ([aci.md](../vendor-matrix/cisco/aci.md#ise-integration-common-policy)) | TC-19, TC-21, TC-22, TC-23 |
| Which platform configures the interconnection? | ISE: connection, groups and domain rules. Catalyst Center holds the campus matrix, APIC the contracts [8], [7] | TC-01 to TC-04 |

## Test environment

### Topology

[Figure 1 — SD-Access site, DC core pair and ACI fabric, with ISE, Catalyst Center and APIC](2026-12-sda-aci-common-policy-fig1.drawio)

The campus border pair and the DC core pair are fully meshed; so are the DC core pair and the
two ACI border leaves. Each of those links carries one VRF-lite subinterface or SVI per VN.
ISE, Catalyst Center and the APIC out-of-band network sit on a DC services network behind the DC
core. The controllers have no data-plane role.

### Device list

| Role | Vendor | Model | Software version |
|---|---|---|---|
| Campus core: border and control plane node ×2 (CB1, CB2) | Cisco | Catalyst C9500-32C | IOS XE 26.2.1 [2] |
| Campus aggregation: intermediate node ×2 (AG1, AG2) | Cisco | Catalyst C9300X-24Y | IOS XE 26.2.1 [2] |
| Campus access: edge node ×2 (ED1, ED2) | Cisco | Catalyst C9300-48P | IOS XE 26.2.1 [2] |
| Campus controller | Cisco | Catalyst Center virtual appliance DN-SW-APL (32 vCPU, 256 GB RAM, 3 TB storage) on VMware ESXi ([catalyst-center.md](../vendor-matrix/cisco/catalyst-center.md#platforms)) | 3.3.2 [2] |
| NAC ×2 (ISE1, ISE2): Cisco's small deployment, two nodes with every persona, ISE1 primary and ISE2 secondary PAN and MnT, both PSN with pxGrid and SXP ([ise.md](../vendor-matrix/cisco/ise.md#deployment-models)) | Cisco | ISE virtual machine on VMware ESXi, each sized as an SNS-3815 with its resources reserved: 32 vCPU (twice the appliance's 16 cores), 64 GB RAM ([ise.md](../vendor-matrix/cisco/ise.md#platforms)) | 3.5 patch 4 [1] |
| DC core ×2 (DC1, DC2) | Cisco | Nexus N9K-C9364C-GX, NX-OS mode | NX-OS 10.6(3)F |
| APIC ×3 | Cisco | APIC-M4 [3] | 6.2(1g) |
| Spine ×2 (S201, S202) | Cisco | Nexus N9K-C9408 with N9K-X9400-16W [9] | ACI 16.2(1g) |
| Border leaf ×2 (BL101, BL102), compute leaf ×2 (L103, L104) | Cisco | Nexus N9K-C93180YC-FX3 [9] | ACI 16.2(1g) |
| Endpoints | — | Emp-PC, Ctr-PC (802.1X); IoT-1 (MAB); Web-A, Web-A2, DB-A, Web-B, Silent-1 (VMs or bare metal) | — |

### Network plan

All addresses are private examples. The handoff VLANs and addresses are entered by hand in the
Catalyst Center Layer 3 handoff, so that they match the DC core
([catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#data-center-handoff)). The VLANs
stay outside 1021–2020, the range Catalyst Center uses for VLANs it generates for IP pools [10].

**Campus (SD-Access site, BGP AS 65001).**

| Item | VN_EMP | VN_IOT |
|---|---|---|
| Endpoint pool | 10.10.10.0/24: Emp-PC .21, Ctr-PC .22 (same subnet, different groups) | 10.20.10.0/24: IoT-1 .21 |
| Campus groups (SGT numbers as assigned in Catalyst Center) | Employees, Contractors | IoT_Devices |
| SXP source loopback per border | Loopback101: CB1 10.10.255.1/32, CB2 10.10.255.2/32 | Loopback102: CB1 10.20.255.1/32, CB2 10.20.255.2/32 |
| Handoff to DC1 and DC2 (802.1Q trunk, SVI per VN; border address first) | VLAN 3001; CB1–DC1 172.31.0.1/.2, CB1–DC2 .5/.6, CB2–DC1 .9/.10, CB2–DC2 .13/.14 (/30s) | VLAN 3002; CB1–DC1 172.31.0.17/.18, CB1–DC2 .21/.22, CB2–DC1 .25/.26, CB2–DC2 .29/.30 |
| Loopback for the overlap test (TC-17) | Loopback201 10.30.0.1/32 on CB1 | Loopback202 10.30.0.1/32 on CB1 |

**DC core (BGP AS 65100), VRF-lite.**

| Item | VRF SDA-EMP | VRF SDA-IOT |
|---|---|---|
| To the campus borders | 802.1Q trunk to CB1 and CB2, SVI VLAN 3001 with the DC core addresses of the campus table; eBGP to AS 65001 | SVI VLAN 3002, same pattern |
| To the ACI border leaves (dot1q subinterface) | VLAN 101; 172.30.1.0/28 split in /30s: DC1–BL101 .1/.2, DC1–BL102 .5/.6, DC2–BL101 .9/.10, DC2–BL102 .13/.14 (DC core first) | VLAN 102; 172.30.2.0/28, same pattern |
| Default table: services | Services network 10.250.10.0/24 (ISE1 .11, ISE2 .12; Catalyst Center .20) and APIC out-of-band 10.250.20.0/24 (APIC1 .11, APIC2 .12, APIC3 .13), connected and redistributed into BGP, since only BGP routes of the default VRF can be leaked [11] | — |
| Leak from the default table into the VRF | `import vrf default map SVC-TO-VN`: 10.250.10.0/24 only [11] | Same |
| Leak from the VRF into the default table | `export vrf default map SXP-LB`: the VN's SXP loopbacks, 10.10.255.0/24 [11] | 10.20.255.0/24 |
| Default table: campus underlay | VLAN 3000 on the trunks to CB1 and CB2, configured by hand outside the Layer 3 handoff: CB1–DC1 172.31.1.1/.2, CB1–DC2 .5/.6, CB2–DC1 .9/.10, CB2–DC2 .13/.14 (/30s, border first); eBGP to AS 65001 in the default table; CB1 and CB2 advertise the campus underlay 10.254.0.0/20, which the fabric switches use to reach ISE and Catalyst Center | — |

**ACI fabric (BGP AS 65200).**

| Tenant | VRF | Object | Value |
|---|---|---|---|
| common | SDA-EMP | L3Out L3O-SDA-EMP on BL101/BL102, eBGP to DC1/DC2 | Routed subinterfaces, VLAN 101 |
| common | SDA-EMP | Route-leaking external EPG RL-EMP | 10.10.0.0/16 and 10.30.0.0/24, Shared Route Control Subnet only |
| common | SDA-IOT | L3Out L3O-SDA-IOT on BL101/BL102 | Routed subinterfaces, VLAN 102 |
| common | SDA-IOT | Route-leaking external EPG RL-IOT | 10.20.0.0/16 and 10.30.0.0/24, Shared Route Control Subnet only |
| TN-APP | APP-A | BD-WEB 10.100.10.1/24, EPG WEB | Web-A 10.100.10.11 (L103), Web-A2 10.100.10.12 (L103, from TC-09), Silent-1 10.100.10.50 (L103) |
| TN-APP | APP-A | BD-DB 10.100.20.1/24, EPG DB | DB-A 10.100.20.11 (L104) |
| TN-APP | APP-A | uSeg EPG WEB-QUAR in BD-WEB (TC-11) | IP attribute 10.100.10.12 |
| TN-APP | APP-B | BD-WEB-B 10.100.10.1/24, EPG WEB-B | Web-B 10.100.10.11 (L104), the same IP as Web-A |

The BD subnets of BD-WEB and BD-DB are marked Shared between VRFs and Advertised Externally.
VRF policy control enforcement is ingress, the default.

**Contracts** (tenant common, scope Global; filters HTTPS = TCP 443 and ICMP, applied in both
directions):

| Contract | Provider | Consumers |
|---|---|---|
| C-EMP-WEB | EPG WEB | ISE_Employees (set in ISE), RL-EMP |
| C-CTR-WEB | EPG WEB | ISE_Contractors (set in ISE), RL-EMP |
| C-IOT-DB | EPG DB | ISE_IoT_Devices (set in ISE), RL-IOT |
| C-LEAK-DB | EPG DB | RL-EMP (leaks BD-DB into SDA-EMP without permitting any campus group) |

EPGs are the providers, as ingress enforcement requires for shared services, and the
route-leaking external EPGs consume the same contracts as the ISE external EPGs [8].

**Campus matrix (Catalyst Center), default permit:**

| Source → destination | DC1_WEB | DC1_DB |
|---|---|---|
| Employees | Permit | — |
| Contractors | **Deny** (TC-19) | Permit (TC-21) |
| IoT_Devices | — | Permit |

**ISE.**

| Item | Value |
|---|---|
| ACI connection | ACI-DC1 to APIC1, Validate ACI Certificate on |
| Naming convention | Append prefix `DC1_`: DC1_WEB, DC1_DB, later DC1_WEB-QUAR, DC1_WEB-B |
| SGT numbering range for ACI groups | 3100–3199 |
| SGT domains | SDA-VN_EMP, SDA-VN_IOT (plus the built-in default) |
| Inbound rules | IN-EMP: Tenant TN-APP AND VRF APP-A → SDA-VN_EMP; IN-IOT: EPG DB → SDA-VN_IOT |
| Outbound rules | OUT-EMP: SGT Name Employees or Contractors, IP Address 10.10.0.0/16 → ACI-DC1, L3Out common/L3O-SDA-EMP; OUT-IOT: SGT Name IoT_Devices → ACI-DC1, L3Out common/L3O-SDA-IOT |
| SXP devices | CB1 and CB2, one entry per VN loopback, role listener, in the matching SGT domain, served by ISE1 and ISE2 |

### Show commands used

| Where | Command | Shows | Source |
|---|---|---|---|
| Edge | `show authentication sessions interface <if> details` | The session's VRF and SGT Value | [7] |
| Border | `show cts sxp connections [brief \| vrf <vrf>]` | SXP peers and state | [12] |
| Border | `show cts role-based sgt-map vrf <vrf> all` | IP-SGT bindings and how each was learned (SXP) | [7] |
| Border, edge | `show cts role-based permissions from <sgt> to <sgt>` | The SGACL for one matrix cell | [12] |
| Border, edge | `show cts role-based counters from <sgt> to <sgt>` | SW/HW permitted and denied counters for one cell | [12] |
| Border | `show cts environment-data` | Security group table downloaded from ISE | [12] |
| Border | `show ip route vrf <vrf> <prefix>`, `show ip bgp vpnv4 vrf <vrf> <prefix>` | Handoff routing | [13] |
| DC core | `show bgp all summary vrf <vrf>` | eBGP sessions per VRF | [14] |
| DC core | `show bgp ipv4 unicast neighbors <ip> routes vrf <vrf>`, `… advertised-routes vrf <vrf>` | Routes received from and sent to a peer | [14] |
| ACI leaf | `show bgp ipv4 unicast summary vrf <tenant>:<vrf>`, `show ip route vrf <tenant>:<vrf>` | L3Out peers; routes, leaked routes via border-leaf PTEPs in `overlay-1` | [6] |
| ACI leaf | `vsh -c 'show system internal policy-mgr prefix'` | The prefix-to-pcTag (LPM) table per VRF VNID: the classification of campus /32s | [6] |
| ACI leaf | `show system internal epm vrf all`; APIC `moquery -c fvCtx -f 'fv.Ctx.seg=="<vnid>"'` | VRF VNID (scope) to name | [6] |
| ACI leaf | `show endpoint ip <ip>` | Whether and where an endpoint is learned | [15] |
| ACI leaf | `show zoning-rule scope <vnid>`, `contract_parser.py --vrf <tenant>:<vrf>` | Programmed rules and hit counts | [16] |
| ACI leaf | `show system internal policy-mgr stats` | Per-rule hit counters | [16] |
| ACI leaf | `show logging ip access-list internal packet-log deny` | Policy drops with source and destination | [16] |

GUI checks, ISE: Work Centers > TrustSec > Integrations > Workload Connectors > Workload
Connections; Work Centers > TrustSec > Components > Security Groups; Work Centers > TrustSec >
SXP > SGT Bindings (Learned From, Learned By); Work Centers > TrustSec > SXP > SGT Domains;
Administration > pxGrid Services > Diagnostics > WebSocket > Topics [4]. APIC: Integrations >
ISE Integrations > connection (Overview, Connection Details, Endpoints, Configuration, History);
Tenants > common > Networking > L3Outs > L3Out > External EPGs > EPG > Operational > SGT
Endpoints [8].

**Binding timing.** TC-05 to TC-14 time each change from the event to every receiver. Record
one row per change:

| Event (t0) | ISE SGT Bindings | APIC SGT Endpoints or DC Endpoints | Border leaf prefix table | Compute leaf prefix table | Campus border `sgt-map` |
|---|---|---|---|---|---|
| | | | | | |

The documents give no propagation times, except about 10 minutes for a reloaded PSN to relearn
bindings [4] and about five minutes for an APIC takeover [8].

## Test cases

Phase 1 sets up the policy plane (TC-01 to TC-04), then follows bindings through their life
cycle (TC-05 to TC-14). Phase 2 checks routing alone (TC-15 to TC-17), phase 3 both together
(TC-18 to TC-25) and phase 4 failures (TC-26 to TC-28). TC-15 and TC-16 can run before TC-01;
the numbering follows the order of the questions, not a lab dependency.

### TC-01: ACI connection from ISE

**Objective**: ISE connects to the APIC cluster over pxGrid and APIC shows the connection.

**Prerequisites**:
- pxGrid and SXP services enabled on ISE1 and ISE2 (Administration > System > Deployment) [4].
- DNS: APIC resolves the FQDN of the ISE pxGrid nodes, and ISE resolves the APICs [4], [8].
- The APIC certificate in the ISE Trusted Certificate store, since Validate ACI Certificate is on
  [4]. From ISE 3.5 patch 4, pxGrid client certificates must pass OCSP or CRL validation
  [1].
- An ISE Advantage, Premier or evaluation licence [4].
- On APIC: tenants, VRFs, L3Outs, EPGs and contracts of the network plan in place [8].

**Procedure**:
1. ISE: Work Centers > TrustSec > Integrations > Workload Connectors > Workload Connections >
   Add Connection > Let's do it > ACI [4].
2. Enter ACI-DC1, the FQDN of APIC1, the admin user and password, and enable Validate ACI
   Certificate; click Next. Continue with TC-02 in the same wizard.
3. After TC-02, check:
   - ISE Workload Connections: ACI-DC1 Connected; ISE has found APIC2 and APIC3 by itself
     [4].
   - APIC Integrations > ISE Integrations > ACI-DC1: Connection Type pxGrid, Admin state
     publish-and-listen, Servers listing the ISE pxGrid node, two topics (publisher and
     subscriber) [8].

**Expected result**: the connection is Connected on ISE and listed on APIC. With no EPG chosen,
it stays Suspended [7].

**If it fails**:
- Not Connected: DNS in either direction, the APIC certificate missing from the ISE trust store,
  or the APIC admin credentials.
- Connected, then failing after the ISE 3.5 patch 4 upgrade: the pxGrid client certificate
  fails OCSP or CRL validation; check the pxGrid Live Log [1].

### TC-02: ACI groups and bindings into ISE

**Objective**: EPGs WEB and DB become SGTs DC1_WEB and DC1_DB in the reserved range, with their
endpoints as bindings, and the groups reach Catalyst Center.

**Prerequisites**: TC-01 steps 1–2; Web-A and DB-A up and learned. WEB-B is left out until TC-14.

**Procedure**:
1. Naming Convention: Append Prefix `DC1_` [4].
2. Select EPG/ESGs: WEB and DB only.
3. Set SGT Numbering Range: 3100–3199. Summary > Create [4].
4. Check ISE Security Groups (DC1_WEB, DC1_DB in 3100–3199) and SGT Bindings: 10.100.10.11
   → DC1_WEB and 10.100.20.11 → DC1_DB, Learned From the APIC address [4].
5. APIC ACI-DC1: Configuration > Published EPGs/ESGs lists WEB and DB; Overview shows the
   counts of application EPGs and DC endpoints; Endpoints > DCs lists the two IPs with tenant,
   EPG and VRF [8].
6. Catalyst Center: Policy > Group-Based Access Control shows DC1_WEB and DC1_DB as groups
   usable in the matrix [7].
7. On CB1: `show cts environment-data`; the security group table includes the two new SGTs.

**Expected result**: two SGTs and two bindings in ISE; both groups visible in Catalyst Center.
Record the SGT numbers for the later checks.

**If it fails**:
- No bindings: the endpoints are not learned in ACI (`show endpoint ip 10.100.10.11` on L103
  [15]).
- Groups missing in Catalyst Center: the ISE to Catalyst Center integration; DC1_ names over 32
  characters matter only on Catalyst Center releases before 2.3.7.7 [4].

### TC-03: Campus groups into ACI as external EPGs

**Objective**: the outbound rules create ISE_Employees, ISE_Contractors and ISE_IoT_Devices on
the right L3Outs, with their contracts, locked on APIC.

**Prerequisites**: TC-02; the contracts of the network plan exist in tenant common.

**Procedure**:
1. ISE: Work Centers > TrustSec > SXP > Inbound & Outbound SGT Domain Rules > Outbound SGT
   Domain Rules > Add Outbound Rule [4].
2. OUT-EMP: destination ACI-DC1, L3Out common/L3O-SDA-EMP; condition SGT Name Employees OR
   Contractors, AND IP Address 10.10.0.0/16. Contract Configuration: Employees consumes
   C-EMP-WEB, Contractors consumes C-CTR-WEB. Use Preview, then Save [4].
3. OUT-IOT: destination ACI-DC1, L3Out common/L3O-SDA-IOT; condition SGT Name IoT_Devices;
   IoT_Devices consumes C-IOT-DB.
4. ISE: Administration > pxGrid Services > Diagnostics > WebSocket > Topics shows the ACI
   consumer [4].
5. APIC: Tenants > common > Networking > L3Outs > L3O-SDA-EMP > External EPGs lists
   ISE_Employees and ISE_Contractors; select one: the banner says it can be changed only from
   ISE; Policy > Contracts shows the consumed contract [8]. Try to edit it on APIC and record
   the result.
6. APIC ACI-DC1 > Configuration > Subscribed SGTs: three SGTs with tenant, L3Out, contract and
   external EPG [8].
7. Before step 2, start a ping from a host outside the campus across L3O-SDA-EMP, and record any
   loss while the first SGT external EPG is created [8].
8. Before step 2 and again after step 3, on APIC:
   `moquery -c l3extOut -f 'l3ext.Out.name=="L3O-SDA-EMP"'` (and the same for L3O-SDA-IOT).
   Record the `policyAtBLOnly` attribute each time; TC-22 uses it.

**Expected result**: three external EPGs named `ISE_<group name>` [1], on the right
L3Outs, with the contracts set in ISE. They hold no subnets until campus users authenticate
(TC-05).

**If it fails**:
- No external EPG: the rule's destination L3Out, or the consumer status in pxGrid Topics.
- An external EPG named `ISE_SGT_<tag>`: the ISE 3.4 naming; check the ISE release [1].
- Do not select DC1_WEB or DC1_DB in an outbound rule to ACI-DC1: ISE would push the ACI
  bindings back to the same fabric [4].

### TC-04: DC bindings to the campus borders over SXP, per VN

**Objective**: each border receives, in each VN, only the DC bindings mapped to that VN, over SXP
from both PSNs, and enforces on the handoff SVIs.

**Prerequisites**: TC-02; the DC core leaks of the network plan in place. On DC1 and DC2,
`show ip route vrf all` lists 10.250.10.0/24 in SDA-EMP and SDA-IOT, and 10.10.255.0/24 and
10.20.255.0/24 in the default table [11].

**Procedure**:
1. ISE: Work Centers > TrustSec > SXP > SGT Domains > Create SGT Domain: SDA-VN_EMP,
   SDA-VN_IOT [4].
2. Inbound SGT Domain Rules: IN-EMP (Tenant TN-APP AND VRF APP-A → SDA-VN_EMP), IN-IOT (EPG DB
   → SDA-VN_IOT) [4]. Use rules, not SGT domain filters: filters do not apply to data learned
   from workload connections, and they overwrite the domain set by an inbound rule [4].
3. ISE SXP Devices: CB1 and CB2 per VN loopback, peer role listener, in the matching domain,
   connected to ISE1 and ISE2 [7].
4. CB1 (CB2 the same with its own addresses; VN_IOT the same with Loopback102, 10.20.255.x and
   VRF VN_IOT) [7]:
   ```
   interface Loopback101
    vrf forwarding VN_EMP
    ip address 10.10.255.1 255.255.255.255
   cts sxp enable
   cts sxp default password <secret>
   cts sxp connection peer 10.250.10.11 source 10.10.255.1 password default mode local listener hold-time 0 0 vrf VN_EMP
   cts sxp connection peer 10.250.10.12 source 10.10.255.1 password default mode local listener hold-time 0 0 vrf VN_EMP
   cts role-based enforcement
   cts role-based enforcement vlan-list 3001,3002
   ```
   Advertise each loopback in its VN toward the DC core. Apply this the way the borders are
   managed (CLI or a Catalyst Center template), and record in TC-15 whether reprovisioning the
   border from Catalyst Center keeps it.
5. On CB1: `show cts sxp connections vrf VN_EMP` and `vrf VN_IOT` [12];
   `show cts role-based sgt-map vrf VN_EMP all` and `vrf VN_IOT all` [7].
6. ISE SGT Domains: each domain lists its SXP devices and the bindings mapped to it [4].

**Expected result**:
- Two SXP connections per VN per border, On, the border as listener.
- VN_EMP holds 10.100.10.11 (DC1_WEB) and 10.100.20.11 (DC1_DB), learned by SXP; VN_IOT holds
  10.100.20.11 only.

**If it fails**:
- Connection not On: the loopback cannot reach the PSN in that VRF, or the password.
- A binding in the wrong VN: the inbound rule conditions (Preview in the rule editor).
- Bindings in the default domain only: no inbound rule matched [4].

### TC-05: Campus user authenticates

**Objective**: a campus authentication becomes a /32 in the right external EPG at every ACI
receiver, and two groups in one subnet stay apart.

**Prerequisites**: TC-03.

**Procedure**:
1. Start the timing row (t0) and authenticate Emp-PC (Employees), then Ctr-PC (Contractors), both
   in 10.10.10.0/24.
2. ED1: `show authentication sessions interface <if> details`: VRF VN_EMP, SGT Value of the group
   [7].
3. ISE SGT Bindings: 10.10.10.21 → Employees, 10.10.10.22 → Contractors, Learned By session
   [4].
4. APIC ISE_Employees > Operational > SGT Endpoints: 10.10.10.21; ISE_Contractors: 10.10.10.22
   [8]. Record the subnet's scope flags shown for the binding.
5. BL101, BL102 and L103: `vsh -c 'show system internal policy-mgr prefix'`: 10.10.10.21/32 and
   10.10.10.22/32 in the VNID of common:SDA-EMP, each with the pcTag of its external EPG [6].
   Get the VNID with `show system internal epm vrf all` [6].
6. Authenticate IoT-1 and check 10.20.10.21/32 in ISE_IoT_Devices on L3O-SDA-IOT only.

**Expected result**: one /32 per user, each in its group's external EPG and with its pcTag,
though both users share a subnet. A shorter prefix for 10.10.10.0/24 appears in no prefix table
as a classifying entry, because RL-EMP only leaks routes. With ingress enforcement the prefix
table is on the border leaves and on every leaf with a contract to the L3Out [6].

**If it fails**:
- Binding in ISE but not on APIC: the outbound rule conditions, or the connection.
- On APIC but not in the leaf prefix table: the contract is missing, so the leaf has no reason to
  hold the entry [6].

### TC-06: Campus user changes IP address or roams

**Objective**: the old /32 leaves and the new one arrives at every receiver.

**Prerequisites**: TC-05.

**Procedure**:
1. Emp-PC: release and renew DHCP to a new address (or set a new address in the pool), t0 at the
   change.
2. Repeat the receivers of TC-05 steps 3–5 for the old and the new address.
3. Move Emp-PC to ED2 (re-cable), t0 at link-up; repeat.

**Expected result**: the new /32 appears and the old one is removed at every receiver. Record each
time, and how long the old /32 stays.

**If it fails**: the old binding lingers: the session on the old address has not ended in ISE.

### TC-07: Campus user changes group (CoA)

**Objective**: a change of authorization moves the user's /32 to the other external EPG.

**Prerequisites**: TC-05.

**Procedure**:
1. In ISE, change Emp-PC's authorization result from Employees to Contractors and issue CoA
   (reauthenticate) from the live session, t0 at CoA.
2. ED1: the session's SGT Value changes [7].
3. ISE SGT Bindings, APIC SGT Endpoints of both external EPGs, and the leaf prefix tables.

**Expected result**: 10.10.10.21/32 leaves ISE_Employees and appears in ISE_Contractors; its
pcTag changes on the leaves. Restore Employees afterwards.

**If it fails**: the binding keeps the old SGT: the CoA did not reach the edge, or the session
was not re-authorized.

### TC-08: Campus user disconnects

**Objective**: the binding is removed everywhere when the session ends.

**Prerequisites**: TC-05.

**Procedure**:
1. Disconnect Ctr-PC (unplug, or log off for 802.1X), t0 at disconnection.
2. Check ISE Live Sessions, ISE SGT Bindings, APIC ISE_Contractors SGT Endpoints and the leaf
   prefix tables.

**Expected result**: the session ends and the /32 is removed at each receiver. Record how long
each step takes, and what ends the session (link down, EAPoL logoff, accounting stop or a
timeout).

**If it fails**: the /32 stays on APIC after the ISE binding is gone: compare with TC-26, where
ISE resynchronizes and checks for drift [4].

### TC-09: DC endpoint learned

**Objective**: a new ACI endpoint becomes a binding on the campus borders.

**Prerequisites**: TC-04.

**Procedure**:
1. Bring up Web-A2 (10.100.10.12) in EPG WEB on L103 and send one packet from it, t0 at the
   packet.
2. L103: `show endpoint ip 10.100.10.12` [15].
3. APIC ACI-DC1 > Endpoints > DCs; ISE SGT Bindings: 10.100.10.12 → DC1_WEB, Learned From the
   APIC [8], [4].
4. CB1, CB2: `show cts role-based sgt-map vrf VN_EMP all` [7].

**Expected result**: the binding reaches ISE and both borders in VN_EMP, and not VN_IOT.

**If it fails**: the endpoint is not learned (step 2), or the inbound rule leaves it out.

### TC-10: DC endpoint moves or changes IP address

**Objective**: a move keeps the binding; an IP change replaces it.

**Prerequisites**: TC-09.

**Procedure**:
1. Move Web-A2 to L104 (migrate or re-cable), keeping 10.100.10.12; t0 at the move. Check
   `show endpoint ip 10.100.10.12` on L104 [15], ISE and the borders.
2. Change Web-A2 to 10.100.10.13; t0 at the change. Check the same receivers for both addresses.

**Expected result**: step 1 leaves the binding unchanged, or removes and re-adds it: record
which, and any gap at the borders. Step 2 removes 10.100.10.12 and adds 10.100.10.13. Set the
address back to 10.100.10.12 for TC-11.

**If it fails**: the old address stays at the borders: the endpoint is still learned in ACI under
it (check `show endpoint ip` on both leaves).

### TC-11: DC endpoint changes group

**Objective**: moving an endpoint into another EPG changes its SGT at the borders.

**Prerequisites**: TC-09; APIC 6.1(2) or later, which synchronizes microsegment EPGs [4].

**Procedure**:
1. APIC: create uSeg EPG WEB-QUAR in BD-WEB with IP attribute 10.100.10.12.
2. ISE: edit ACI-DC1 and add WEB-QUAR to the synced EPGs; DC1_WEB-QUAR gets an SGT in the
   range [4].
3. t0 when the endpoint is classified into WEB-QUAR on APIC. Check ISE SGT Bindings and the
   borders' `sgt-map`.

**Expected result**: 10.100.10.12 changes from DC1_WEB to DC1_WEB-QUAR at ISE and at both
borders.

**If it fails**: the binding keeps DC1_WEB: the uSeg EPG is not selected on the connection.

### TC-12: Deletions and drift

**Objective**: deletions on either side are reflected or raise alarms as documented.

**Prerequisites**: TC-11.

**Procedure and expected result**:
1. Delete uSeg EPG WEB-QUAR on APIC; no rule uses it. Expected: ISE deletes DC1_WEB-QUAR and its
   binding, and raises an alarm [4].
2. Delete EPG DB on APIC (used by inbound rule IN-IOT); restore it after the check. Expected:
   ISE keeps DC1_DB, raises an alarm, and it must be deleted by hand [4]; record what happens
   to the 10.100.20.11 binding at the VN_IOT borders.
3. Remove Contractors from outbound rule OUT-EMP. Expected: ISE_Contractors is deleted on APIC
   [4]. Put it back.
4. Delete ISE_Employees on APIC, if APIC allows it. Expected: ISE learns of it and raises an
   alarm [4]. Record whether ISE recreates it, and whether a suspend and connect of ACI-DC1
   (which runs the drift check [4]) does.
5. Do not use APIC configuration rollback: it is not supported and can leave ISE and ACI out of
   step [8].

**If it fails**: a deleted object stays on the other side without an alarm: record it as an
issue, with the ISE workload connector logs (DEBUG level for the Workload Connector component on
the PAN, SXP and pxGrid nodes [4]).

### TC-13: Silent DC host

**Objective**: show what a campus border does for a DC host that has no binding yet.

**Prerequisites**: TC-04, TC-05; Silent-1 configured in EPG WEB, sending nothing.

**Procedure**:
1. L103: `show endpoint ip 10.100.10.50` (not learned) [15]; ISE and the borders have no
   binding for it.
2. From Ctr-PC (Contractors, denied to DC1_WEB) ping 10.100.10.50 continuously; on CB1
   `show cts role-based counters from <Contractors> to unknown` [12].
3. Watch the endpoint being learned (silent host detection,
   [aci.md](../vendor-matrix/cisco/aci.md#silent-host-detection-arp-gleaning--gipo-tree)), its
   binding reaching the borders, and the counters of the Contractors → DC1_WEB cell.

**Expected result**: until the binding arrives, the border treats Silent-1 as unknown and the
default permit applies; ACI then permits the flow under C-CTR-WEB. After the binding arrives,
the border denies it. Record the window.

**If it fails**: the host is never learned: ARP gleaning needs the BD subnet on the fabric.

### TC-14: Same IP address in two ACI VRFs

**Objective**: show how one ACI connection handles two endpoints with one IP address.

**Prerequisites**: TC-04; Web-A (APP-A) and Web-B (APP-B) both on 10.100.10.11.

**Procedure**:
1. ISE: edit ACI-DC1 and add EPG WEB-B (DC1_WEB-B).
2. ISE SGT Bindings for 10.100.10.11; borders' `sgt-map` in VN_EMP.
3. Make Web-B send traffic (new learn event), then Web-A; check again after each.

**Expected result**: ISE keeps one binding for 10.100.10.11, the latest event's [4], so the
borders' SGT for that IP follows whichever endpoint was learned last. The VRF in the inbound
rule cannot separate them, because the overwrite happens before the rules. Remove WEB-B from
the connection after the test.

**If it fails**: two bindings appear: record it as an issue with the Learned From column.

### TC-15: Routing handoff, border to DC core to border leaf

**Objective**: each VN reaches its ACI VRF through the DC core, with no leak between VNs. No
group policy is involved.

**Prerequisites**: the fabric provisioned in Catalyst Center with an IP transit handoff from CB1
and CB2 to DC1 and DC2 in VN_EMP and VN_IOT (AS 65001 to 65100); the L3Outs configured on
BL101/BL102 (AS 65200 to 65100).

**Procedure**:
1. In Catalyst Center, on CB1 and CB2: Layer 3 handoff with local AS 65001, IP transit to AS
   65100, the external interfaces toward DC1 and DC2, VLAN 3001 for VN_EMP and 3002 for VN_IOT,
   and the local and peer addresses of the network plan entered by hand (no IP pool) [10]. On
   DC1 and DC2 configure the matching trunks, SVIs and eBGP neighbors in VRFs SDA-EMP and
   SDA-IOT.
2. DC1, DC2: `show bgp all summary vrf SDA-EMP` and `vrf SDA-IOT` (four sessions per VRF: two
   borders, two border leaves) [14]; `show bgp ipv4 unicast neighbors <BL101> routes vrf
   SDA-EMP` and `… advertised-routes vrf SDA-EMP` [14].
3. BL101: `show bgp ipv4 unicast summary vrf common:SDA-EMP`; `show ip route vrf
   common:SDA-EMP` holds 10.10.10.0/24 and the VN_EMP loopbacks, not 10.20.x [6].
4. CB1: `show ip route vrf VN_EMP 172.30.1.0` and `show ip bgp vpnv4 vrf VN_EMP 172.30.1.0`
   [13].
5. Reprovision CB1 from Catalyst Center and check the SXP and enforcement lines of TC-04.

**Expected result**: all sessions Established; each VRF carries only its VN's prefixes on every
hop.

**If it fails**: a session down: the subinterface VLAN or addressing between DC core and border
leaf; a VN prefix in the wrong VRF: the DC core VRF membership of the subinterface.

### TC-16: L3Outs and shared services

**Objective**: campus prefixes reach the application VRF, and DC subnets reach the campus,
through route leaking only.

**Prerequisites**: TC-15; contracts and route-leaking external EPGs as in the network plan.

**Procedure**:
1. APIC: on L3O-SDA-EMP create external EPG RL-EMP with 10.10.0.0/16 and 10.30.0.0/24, scope
   Shared Route Control Subnet only; it consumes C-EMP-WEB, C-CTR-WEB and C-LEAK-DB [8]. The
   same on L3O-SDA-IOT for RL-IOT with C-IOT-DB.
2. L103: `show ip route vrf TN-APP:APP-A` holds 10.10.10.0/24 and 10.20.10.0/24 with next hops
   on the border leaves' PTEPs in `overlay-1` [6].
3. BL101: `show ip route vrf common:SDA-EMP` holds 10.100.10.0/24 and 10.100.20.0/24; DC1
   `… advertised-routes` toward CB1 includes them [14]; CB1 `show ip route vrf VN_EMP
   10.100.10.0` [13].
4. L103: `vsh -c 'show system internal policy-mgr prefix'` [6].

**Expected result**: routes in both directions. RL-EMP and RL-IOT add no classifying prefix
entries (step 4), so a campus host without a binding is not classified into any external EPG and
gets no contract.

**If it fails**:
- No leaked route: the BD subnet flags (Shared between VRFs, Advertised Externally), the contract
  scope, or the provider side [16].
- A /16 entry in the prefix table with the pcTag of RL-EMP: the route-leaking subnet also has a
  classifying scope; every campus host would then be permitted under RL-EMP's contracts.

### TC-17: Overlapping prefixes in shared services, both directions

**Objective**: show what happens when two VRFs on one side bring the same prefix into one VRF
on the other.

**Prerequisites**: TC-16.

**Procedure**:
1. DC to campus: make EPG WEB-B provide C-EMP-WEB and mark BD-WEB-B Shared between VRFs and
   Advertised Externally, so that 10.100.10.0/24 from APP-A and APP-B both leak into
   common:SDA-EMP.
2. Check APIC faults, `show ip route vrf common:SDA-EMP 10.100.10.0` on BL101, and CB1's route.
3. Campus to DC: advertise Loopback201 (VN_EMP) and Loopback202 (VN_IOT), both 10.30.0.1/32, so
   that both reach APP-A through RL-EMP and RL-IOT.
4. Check `show ip route vrf TN-APP:APP-A 10.30.0.1` on L103 and APIC faults.
5. Undo both changes.

**Expected result**: NDO allows only non-overlapping prefixes to be shared from the ACI VRFs
mapped to one VN [5]; for manual configuration, record whether APIC rejects the
configuration, raises a fault, or installs one path, and which. This is the routing half of
TC-14.

**If it fails**: —

### TC-18: Permit on both sides

**Objective**: a flow both sides allow passes, and the counters show where it was checked.

**Prerequisites**: TC-04, TC-05, TC-16; matrix cell Employees → DC1_WEB permit.

**Procedure**:
1. Emp-PC: HTTPS and ping to Web-A (10.100.10.11).
2. CB1/CB2: `show cts role-based permissions from <Employees> to <DC1_WEB>` and `show cts
   role-based counters from <Employees> to <DC1_WEB>` (HW-Permitted rising on the border that
   carries the flow) [12].
3. BL101/BL102 and L103: `contract_parser.py --vrf common:SDA-EMP` and `--vrf TN-APP:APP-A`;
   `show system internal policy-mgr stats` for the rule hits [16].

**Expected result**: the flow and its replies pass; the border and one ACI leaf count it.

**If it fails**: no counter on the border: the destination has no binding in that VN (TC-04);
an ACI drop: TC-22's checks.

### TC-19: Deny in the campus matrix only

**Objective**: a flow the campus denies is dropped on the border and never reaches ACI.

**Prerequisites**: TC-18; matrix cell Contractors → DC1_WEB deny; C-CTR-WEB permits it in ACI.

**Procedure**:
1. Ctr-PC: HTTPS and ping to Web-A.
2. CB1/CB2: `show cts role-based counters from <Contractors> to <DC1_WEB>`: HW-Denied rising
   [12], [7].
3. BL101/BL102 and L103: `show logging ip access-list internal packet-log deny` and the hit
   counters show nothing for 10.10.10.22 [16].

**Expected result**: dropped on the campus border, before the DC core.

**If it fails**: the flow reaches ACI: enforcement is not on for the handoff VLANs (`cts
role-based enforcement vlan-list`) [7], or the border has no binding for Web-A.

### TC-20: A campus matrix change reaches the borders

**Objective**: measure how a matrix change in Catalyst Center reaches the SGACLs on the borders,
with and without a push from ISE.

**Prerequisites**: TC-19. In ISE, the network device entries of CB1 and CB2 have TrustSec
settings; record their Download SGACL Lists interval (one day by default), Send Configuration
Changes to Device (CoA or CLI (SSH)) and Send From node [17].

**Procedure**:
1. CB1, CB2: `show cts role-based permissions from <Contractors> to <DC1_WEB>` shows the deny of
   TC-19 [12]; `show cts environment-data` [12]. Keep Ctr-PC sending HTTPS and ping to Web-A.
2. In Catalyst Center change the cell Contractors → DC1_WEB to permit and deploy; t0. In ISE
   check that the egress policy shows the change and stays read-only [7].
3. Without any further action, repeat the step 1 commands on CB1 and CB2 every 10 seconds for
   five minutes, and check ISE's logs for a TrustSec CoA sent to the borders. Record when each
   border shows the new policy and when Ctr-PC's traffic starts to pass.
4. If the change has not arrived, click Push on the ISE egress policy page; t1. Record whether
   ISE offers Push for the read-only matrix, the CoA type it sends ("Update SGT matrix" [4]), and
   when each border shows the new policy.
5. Set the cell back to deny and repeat steps 2 to 4.

**Expected result**: a deployed change reaches the borders either at once, through a CoA, or
only at the next SGACL refresh (up to one day by default [17]). A push makes the devices request
the update at once [4]. Record which happens after a Catalyst Center deploy, and how long each
border and the traffic take to follow.

**If it fails**:
- Push sends nothing: the device entries have Send Configuration Changes to Device unchecked,
  or the Send From node cannot reach the borders [17].
- The borders keep the old SGACL after a push: CoA is not accepted from that ISE node; set the
  device entry to CLI (SSH), which triggers the same refresh over SSH [4].

### TC-21: Deny in ACI only

**Objective**: a flow the campus permits is dropped in ACI when no contract allows it.

**Prerequisites**: TC-18; matrix cell Contractors → DC1_DB permit; no contract between
ISE_Contractors and EPG DB; BD-DB leaked into SDA-EMP by C-LEAK-DB.

**Procedure**:
1. Ctr-PC: ping and HTTPS to DB-A (10.100.20.11).
2. CB1/CB2: `show cts role-based counters from <Contractors> to <DC1_DB>`: HW-Permitted rising
   [12].
3. BL101/BL102, L104: `show logging ip access-list internal packet-log deny | grep 10.10.10.22`;
   `contract_parser.py --vrf common:SDA-EMP` shows the implicit deny's hits [16].

**Expected result**: permitted on the border, dropped in ACI. Record which leaf logs the drop
(TC-22).

**If it fails**: the flow passes: RL-EMP's subnet classifies the host (TC-16 step 4), so C-LEAK-DB
or another RL-EMP contract applies.

### TC-22: Where ACI enforces, in each direction

**Objective**: settle which leaf holds and applies the rules for campus-to-DC and DC-to-campus
traffic with ingress enforcement.

**Prerequisites**: TC-18, TC-21.

**Procedure**:
1. Find the VNIDs of common:SDA-EMP and TN-APP:APP-A (`show system internal epm vrf all`, or
   `moquery -c fvCtx` on APIC) [6], and the pcTags of ISE_Employees, ISE_Contractors, EPG WEB
   and EPG DB.
2. On APIC, read the campus SGT L3Out:
   `moquery -c l3extOut -f 'l3ext.Out.name=="L3O-SDA-EMP"'`, and compare `policyAtBLOnly` with
   the values recorded in TC-03 step 8.
3. On BL101, BL102, L103 and L104: `show zoning-rule scope <vnid>` for both VNIDs, and list the
   rules whose source or destination is one of the step 1 pcTags [16].
4. Campus to DC: repeat TC-21 and note the leaf whose packet log shows the drop [16].
5. DC to campus: from DB-A ping Emp-PC (no contract between EPG DB and ISE_Employees); note the
   leaf whose packet log shows the drop (`show logging ip access-list internal packet-log deny`
   on all four leaves) [16].

**Expected result**:
- Step 2: `policyAtBLOnly` is `no` before ISE created the first SGT external EPG and `yes` after
  it.
- Step 3: the rules between the ISE_* pcTags and EPGs WEB and DB are on BL101 and BL102 only; L103
  and L104 hold none of them.
- Steps 4 and 5: both drops are logged on a border leaf, never on L103 or L104: with ingress
  enforcement, traffic from a non-border leaf to the campus border leaf is enforced on the border
  leaf [8] ([aci.md](../vendor-matrix/cisco/aci.md#ise-integration-common-policy)).

**If it fails**:
- `policyAtBLOnly` stays `no` and the rules are on L103 or L104: the L3Out is treated as an
  ordinary shared L3Out, enforced on the first leaf hit [16]. Check that the VRF's enforcement
  direction is ingress and that ISE created the external EPGs on this L3Out (TC-03), then record
  it as an issue.
- `policyAtBLOnly` is `yes` but a compute leaf logs the drop: record it as an issue with both
  leaves' `show zoning-rule scope` output.

### TC-23: DC to campus, and replies

**Objective**: show where the campus classifies and enforces traffic that comes from the DC, and
that the campus matrix needs the reverse cell for replies and for DC-initiated flows.

**Prerequisites**: TC-18.

**Procedure**:
1. With default permit, Web-A pings Emp-PC (C-EMP-WEB permits ICMP both ways). On the campus
   borders CB1 and CB2, and on edge ED1: `show cts role-based counters from <DC1_WEB> to
   <Employees>` [12]; on CB1 and CB2, `show cts role-based sgt-map vrf VN_EMP all` lists
   10.100.10.11 as DC1_WEB [7].
2. Set the matrix cell DC1_WEB → Employees to deny in Catalyst Center (TC-20 for how it
   arrives). Repeat step 1, and Emp-PC → Web-A HTTPS.
3. Note which device's counter shows the denies. Restore the cell.

**Expected result**:
- Step 1: the DC1_WEB → Employees counters rise, so traffic from Web-A enters the campus classified
  as DC1_WEB from the bindings the campus borders learned over SXP.
- Step 2: the DC-initiated ping and the replies to Emp-PC's HTTPS both stop, with HW-Denied rising
  on CB1/CB2 or on ED1: SGACLs apply per direction, so the reverse cell must allow the replies.
  Record which device drops.

**If it fails**: the counters stay at zero and only the default (`* *`) counters rise: the campus
borders do not classify traffic from the DC by the SXP bindings; record it as an issue.

### TC-24: Enforcement follows the bindings

**Objective**: measure how long policy lags each binding change, with traffic running.

**Prerequisites**: TC-18 to TC-21.

**Procedure**: run a timestamped ping and an HTTPS request loop, then repeat:
1. TC-06 (Emp-PC changes IP): how long the new address is dropped in ACI before its /32 arrives.
2. TC-07 (Emp-PC Employees → Contractors): Emp-PC → Web-A moves from permit to deny on the
   border; Emp-PC → DB-A from drop in ACI to permit.
3. TC-10 (Web-A2 changes IP): how long the border classifies the new address as unknown.
4. TC-14 (Web-A and Web-B on one IP): which policy Emp-PC → 10.100.10.11 gets after each learn
   event.

**Expected result**: the traffic changes follow the binding times of TC-05 to TC-14. Record the
gaps.

**If it fails**: —

### TC-25: Routing failure with policy intact

**Objective**: show that policy and routing fail independently: bindings stay while traffic
stops.

**Prerequisites**: TC-18.

**Procedure**:
1. Emp-PC → Web-A traffic running.
2. On DC1 only, stop advertising 10.100.10.0/24 to CB1 and CB2 in SDA-EMP (an outbound route
   filter); check `… advertised-routes vrf SDA-EMP` [14]. Then do the same on DC2.
3. During both steps, check the border's `sgt-map` and APIC's SGT Endpoints.

**Expected result**: with one DC core withdrawn, traffic moves to the other; with both, it
stops, while the bindings and external EPGs stay. Restore.

**If it fails**: —

### TC-26: pxGrid connection loss and resynchronization

**Objective**: show what each side keeps during an outage between ISE and APIC, and that ISE
resynchronizes after it.

**Prerequisites**: TC-18.

**Procedure**:
1. Block traffic between the APIC out-of-band network and the ISE pxGrid nodes on the DC core;
   t0.
2. ISE Workload Connections: ACI-DC1 Disconnected, alarm raised [4]. Check that existing
   external EPGs, SGT endpoints and the border bindings stay, and that TC-18 traffic still
   passes.
3. During the outage, authenticate IoT-1 and bring up a new DC endpoint.
4. Unblock; t1. ISE shows Connected, resynchronizes and runs the drift check [4]. Check that
   the step 3 changes arrive.

**Expected result**: as described; record what is kept and the time from t1 to full sync.

**If it fails**: stale objects stay after resync: record as an issue.

### TC-27: ISE node reload

**Objective**: bindings and SXP survive the reload of one ISE node.

**Prerequisites**: TC-18.

**Procedure**:
1. Reload ISE2, the secondary node, so that the primary PAN stays up; t0.
2. CB1, CB2: `show cts sxp connections vrf VN_EMP` (ISE2 down, ISE1 On) and the `sgt-map`
   [12], [7]; TC-18 traffic.
3. When ISE2 is back (about 10 minutes for a PSN [4]), suspend and connect ACI-DC1 to repopulate
   the connection's details [4]; check bindings at every receiver.

**Expected result**: the borders keep the DC bindings through ISE1; the bindings learned from
ISE2 are deleted and relearned [4]. Record any change in traffic.

**If it fails**: bindings lost at the borders: the SXP connection to ISE1 is not up.

### TC-28: Loss of the APIC holding the connection

**Objective**: the connection moves to another APIC.

**Prerequisites**: TC-18.

**Procedure**:
1. Find which APIC holds the connection to ISE (ACI-DC1 > Connection Details); power it off; t0.
2. Watch ISE Workload Connections and APIC Integrations > ISE Integrations; change a binding
   (TC-07) during the takeover.
3. Power the APIC back on.

**Expected result**: another APIC takes over in about five minutes [8]; the binding change
arrives after it. Traffic between existing bindings is unaffected.

**If it fails**: no takeover: record as an issue with the time.

## Issues encountered

## Conclusion

## References

**Basis.** The ISE 3.5 administrator guide, the ISE 3.5 release notes, the APIC–ISE knowledge
base and the Common Policy integration guide describe the integration; the ACI troubleshooting
guides give the leaf commands. They were read for ISE 3.5 patch 4 and APIC 6.2(1); the ACI
troubleshooting guides date from 2022, so each command is re-checked on 16.2(1g).

[1] "Release Notes for Cisco Identity Services Engine, Release 3.5," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/release_notes/cisco-ise-release-notes-35.html (accessed 2026-12-08). Verification: patch 4 general availability 2026-09-14; "Support ACI for global security group" (external EPG names `ISE_<SG_NAME>`); Table 6, "Cisco ISE release 3.5 patch 4: Changes in behavior", "OCSP validation for pxGrid client certificates".

[2] "Cisco Catalyst Center Compatibility Matrix," SD-Access, Catalyst Center release 3.3.2, Cisco. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/Website/enterprise/catalyst_center_compatibility_matrix/index-sda.html (accessed 2026-12-08). Verification: select release 3.3.2 and read the "ISE" section (3.5.x), "Fabric Border and Control Plane" (C9500-32C) and "Fabric Edge" (Catalyst 9300) with their IOS XE 26.2.x releases; the newest release offered is 3.3.2.

[3] "Cisco Application Policy Infrastructure Controller Release Notes, Release 6.2(1)," Cisco, updated Aug. 5, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/aci/apic/6x/release-notes/cisco-apic-release-notes-621.html (accessed 2026-12-08). Verification: release 6.2(1g) available Jan. 12, 2026; "Resolved issues" (CSCwk37514, CSCwj60150, CSCwi86409, fixed in 6.2(1g)); the supported APIC list (APIC-M4).

[4] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Segmentation," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_segmentation.html (accessed 2026-12-08). Verification: "Connect Cisco Application Centric Infrastructure with Cisco ISE" (data synchronization, microsegment EPGs from ACI 6.1(2), same-IP note); "Add a Cisco ACI connection" (prerequisites, wizard steps, verification pages, PSN restart note); "Add inbound SGT domain rules"; "Add outbound SGT domain rules" (pxGrid Topics check, SGTs from the destination ACI); "Create SGT domain"; "SGT bindings" (Learned From, Learned By, SGT domain filter notes, ISE node reload); "Debug logs for workload connectors"; "Alarms generated for workload connectors"; "Push Button"; "Push Configuration Changes to Non-CoA Supporting Devices"; Table 160 "TrustSec CoA Summary".

[5] "Nexus Dashboard Orchestrator SD-Access and ACI Integration for ACI Fabrics, Release 4.4.x," Cisco, updated Jul. 29, 2024. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/ndo/4x/articles-441/nexus-dashboard-orchestrator-aci-sd-access-and-aci-integration-441.html (accessed 2026-12-08). Verification: "SD-Access and Cisco ACI Integration Guidelines" and the VN-to-VRF mapping section ("only nonoverlapping" prefixes when a VN is mapped to several ACI VRFs).

[6] "Troubleshoot ACI External Forwarding," Cisco, updated Aug. 10, 2022. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/application-policy-infrastructure-controller-apic/218046-troubleshoot-aci-external-forwarding.html (accessed 2026-12-08). Verification: "BGP CLI Verification" (`show bgp ipv4 unicast summary vrf`, `show ip route vrf`); "Verifications on the server leaf" (next hops on border-leaf PTEPs in overlay-1, `show system internal epm vrf all`, `moquery -c fvCtx`); "L3Out EPG" policy section, remarks under `vsh -c 'show system internal policy-mgr prefix'`.

[7] "Cisco Common Policy Integration Guide," Cisco, updated Jan. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/common-policy-integration-guide.html (accessed 2026-12-08). Verification: "Cisco ISE and ACI integration" (note on a connection with no EPGs staying suspended); "ISE integration with Cisco Catalyst Center"; "Policy enforcement in SD-Access Border Nodes" (Figure 3 SXP and enforcement configuration, Step 3 Catalyst Center policy to an ACI-learned SGT, Figure 4 `show cts role-based sgt-map vrf VN1 all`); "Troubleshooting" (`show authentication sessions interface … details`).

[8] "Cisco APIC and Cisco ISE Integration," Cisco, updated Jan. 12, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/aci/apic/kb/cisco-apic-ise-integration.html (accessed 2026-12-08). Verification: "Integrating Cisco APIC with Cisco ISE"; "Guidelines and limitations" (five-minute takeover, ingress restrictions, traffic loss on the first SGT, no rollback); "Using Cisco APIC for network visiblity" (prerequisites); "Details from the Integrations tab"; "Details from the Tenants tab"; "Configure route leaking for shared services".

[9] "Cisco Application Centric Infrastructure Switch Release Notes, Release 16.2(1)," Cisco, updated Mar. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/aci/apic/6x/release-notes/cisco-aci-nx-os-release-notes-1621.html (accessed 2026-12-08). Verification: "Supported hardware" (N9K-C9408, N9K-X9400-16W, N9K-C93180YC-FX3).

[10] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Provision SD-Access LISP Fabric Network," Cisco, updated Nov. 2, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/b_cisco_catalyst_center_ug_3_1_x_chapter_01110.html (accessed 2026-12-09). Verification: "Add a device as a border node", steps 7 to 11 (Layer 3 handoff, VLAN ID per virtual network, manual Local and Peer IP Address or an IP address pool); the IP pool reservation steps ("If you don't provide a custom VLAN ID, Catalyst Center generates a VLAN ID in the range of 1021–2020").

[11] "Cisco Nexus 9000 Series NX-OS Unicast Routing Configuration Guide, Release 10.6(x)," chapter "Configure Layer 3 virtualization," Cisco, updated Apr. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/unicast-routing-configuration/cisco-nexus-9000-series-nx-os-unicast-routing-configuration-guide/m_configuring_layer_3_virtualization.html (accessed 2026-12-09). Verification: "Route leaking and importing routes from the default VRF" (route maps; only BGP routes of the default VRF are imported directly, others are redistributed into BGP first); "Guidelines and limitations for VRF route leaking" (default VRF to non-default VRF; 1,000 prefixes by default); "Configuration Example of Export VRF Default" (`export vrf default [<prefix-limit>] map <route-map> [allow-vpn]`); "Verification Example for route leaking between global and non-default VRFs" (`show ip route vrf all`).

[12] "Command Reference, Cisco IOS XE 26.x.x (Catalyst 9500 Switches)," chapter "Cisco TrustSec Commands," Cisco, updated Sep. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/26-x/command_reference/b_26x_9500_cr/cisco_trustsec_commands.html (accessed 2026-12-08). Verification: "show cts environment-data", "show cts role-based counters", "show cts role-based permissions", "show cts sxp" (syntax lines).

[13] "Multiprotocol Label Switching Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9500 Switches)," chapter "Configuring MPLS VPN-Inter-AS-IPv4 BGP Label Distribution," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9500/software/release/26-x/configuration_guide/mpls/b_26x_mpls_9500_cg/configuring_mpls_vpn_inter_as_ipv4_bgp_label_distribution.html (accessed 2026-12-08). Verification: the verification examples `show ip route vrf vpn1 209.165.201.1` and `show ip bgp vpnv4 vrf vpn1 209.165.201.1`.

[14] "Cisco Nexus 9000 Series NX-OS Unicast Routing Configuration Guide, Release 10.6(x)," chapter "BGP," Cisco, updated Apr. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/unicast-routing-configuration/cisco-nexus-9000-series-nx-os-unicast-routing-configuration-guide/configuring-bgp.html (accessed 2026-12-08). Verification: "Verify the Basic BGP Configuration" (`show bgp all [summary] [vrf vrf-name]`, `show bgp {ipv4 | ipv6} unicast neighbors … [routes] … [vrf vrf-name]`, `… advertised-routes …`).

[15] "Troubleshoot ACI Intra-Fabric Forwarding - L3 Forwarding: Two Endpoints in different BDs," Cisco, updated Aug. 8, 2022. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/application-policy-infrastructure-controller-apic/218037-troubleshoot-aci-intra-fabric-forwarding.html (accessed 2026-12-08). Verification: the `show endpoint ip` outputs in the troubleshooting workflow.

[16] "Troubleshoot ACI Security Policies - Contracts," Cisco, updated Aug. 5, 2022. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/cloud-systems-management/application-policy-infrastructure-controller-apic/218030-troubleshoot-aci-security-policies-con.html (accessed 2026-12-08). Verification: "Where is policy enforced?"; "Tools" (`show zoning-rules`, `show system internal policy-mgr stats`, `show logging ip access-list internal packet-log deny`, `contract_parser`); "Shared Layer 3 Out" (zoning rules in the consumer VRF; workflow steps 4 to 6 on BD subnet flags, contract scope and provider).

[17] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Secure Access," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_secure_wired_access.html (accessed 2026-12-09). Verification: "Network Device Definition Settings", Advanced TrustSec Settings: "Download SGACL Lists Every" (default one day), "Send Configuration Changes to Device" (CoA or CLI (SSH)), "Send From".

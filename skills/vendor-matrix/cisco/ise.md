# Cisco ISE

**Scope: Cisco Identity Services Engine (ISE), the network access control (NAC) server for
Cisco campus networks, as documented for ISE 3.5, checked Dec. 6, 2026.** ISE 3.5 is the
latest release [1]. The file covers the deployment models, the platforms ISE runs on, the scale
that sizes a deployment, placement, licensing, how policy reaches the network devices, the
policy model, and the integration with Cisco ACI. It follows the product file layout in
[campus-network.md](../../scenarios/campus-network.md#product-files).
ISE is bought and run apart from the campus fabric: the SD-Access fabric of the
[Cisco campus solution](campus-solution.md) uses it for group-based policy, and a network
without a fabric uses it for 802.1X, MAB and guest access. The endpoint agent for its posture
checks, Cisco Secure Client, is in [secure-client.md](secure-client.md).
The mechanisms (802.1X, MAB, RADIUS, SGT tagging) are in [nac.md](../../techniques/nac.md); see
the [Cisco hub](cisco.md) for other product lines.

Left out: TACACS+ device administration beyond its licence and node sizing, pxGrid
integrations other than [ACI integration](#aci-integration-common-policy), workload connectors
other than ACI, and ISE on cloud platforms beyond the platforms list.

## Deployment models

An ISE node runs one or more personas: Policy Administration (PAN), Monitoring (MnT), Policy
Service (PSN, which makes the access decisions) and pxGrid (context sharing) [2].

| Deployment | Nodes | Concurrent active sessions | Use |
|---|---|---|---|
| Standalone | One node with every persona | — | Not for production: no redundancy [2] |
| Small | Two nodes with every persona, primary and secondary; an optional third node as PSN, pxGrid or health check, which adds load sharing but not scale [2] | Up to 50,000 [2] | |
| Medium | Two PAN/MnT(/pxGrid) nodes and up to six dedicated PSNs; at most eight nodes [2] | Up to 150,000 [2] | |
| Large | Dedicated PAN pair, MnT pair, up to four pxGrid nodes and up to 50 PSNs; at most 58 nodes [2] | Up to 2,000,000 [2] | Above 150,000 sessions; MnT on dedicated nodes [2] |

Each endpoint with a unique MAC address counts as one session, whatever the method (802.1X,
MAB, guest, BYOD, posture) [2]. The session limits assume up to four 802.1X authentications per
endpoint a day [2].

## Platforms

ISE runs on Cisco Secure Network Server (SNS) appliances, on virtual machines, and on AWS,
Azure and Oracle Cloud [3]. The appliances on sale are the SNS 3800 series [3]:

| Appliance | Size | Processor | Memory | Network |
|---|---|---|---|---|
| SNS-3815-K9 | Small | AMD 9115, 16 cores | 64 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |
| SNS-3855-K9 | Medium | AMD 9224, 24 cores | 128 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |
| SNS-3895-K9 | Large | AMD 9224, 24 cores | 256 GB | 2 × 10GBASE-T, 4 × 10GE SFP [2] |

The 3800 series needs ISE 3.3 patch 7 or later [2]. A VM runs on VMware, KVM, Hyper-V, Nutanix
AHV or Red Hat OpenShift and needs resources equal to the SNS appliance it replaces, reserved,
with twice the appliance's cores as vCPUs [2], [3].

## Scale

**Deployment, by the PAN/MnT appliance** (Table 3) [2]:

| Deployment | SNS 3815 | SNS 3855 | SNS 3895 |
|---|---|---|---|
| Small | 25,000 | 50,000 | 50,000 |
| Medium | 75,000 | 150,000 | 150,000 |
| Large | Not supported | 750,000 | 2,000,000 |

**Per PSN** (Table 4) [2]: a dedicated PSN handles 50,000 sessions on an SNS 3815 and 100,000 on
an SNS 3855 or 3895; a PSN that shares personas handles half. The SNS 3895 adds nothing over the
3855 as a dedicated PSN; it is sized for PAN and MnT [2].

Limits that decide a design (Table 11 and others) [2]:

- Endpoints in the database, active and inactive: up to 4,000,000 with an SNS 3895 PAN, 1,500,000
  with a 3855, 150,000 with a 3815 [2].
- Security group tags: 10,000, or 50,000 on SNS 3655/3755 and later models from ISE 3.4 patch 1;
  1,000 SGACLs [2].
- Network device entries (Table 6): small 2,500 on an SNS 3815 or 10,000 on a 3855 or 3895;
  medium 5,000, 50,000 and 50,000; large 100,000 on a 3855 and up to 300,000 on a 3895 from ISE
  3.5 patch 3 [2].
- RADIUS rate per dedicated PSN: for example EAP-TLS against Active Directory at 200
  authentications a second on a 3855 or 3895 and 150 on a 3815; PEAP (MSCHAPv2) at 175 and 150
  [2]. A PSN that also serves TACACS+
  drops to 25% of its RADIUS rate [2].
- Network latency from the primary PAN to any other node: at most 300 ms [2].

## Placement

- Distribute PSNs across sites to meet survivability needs [4], close to the identity sources:
  ISE to Active Directory or LDAP within 5 ms, since each 5 ms more cuts throughput by up to half
  [2].
- ISE to network devices within 100 ms RTT, since RADIUS sets the limit; Catalyst Center to ISE
  within 300 ms [5].
- Group PSNs by workload (802.1X, guest, BYOD, TACACS+) behind load balancers with stickiness on
  the client MAC address, with N+1 or N+2 PSNs per group [2].

## Licensing

ISE is sold on its own and does not need Cisco switches or a fabric [3]. A deployment needs three
things: a platform (appliance, VM or cloud), software licences and support [3].

**Tier licences** are subscriptions counted by concurrent active endpoints, nested so that each
tier includes the one below [3]:

| Tier | Unlocks |
|---|---|
| Essentials | RADIUS AAA with 802.1X, MAB and web authentication; guest and sponsor portals; Easy Connect (PassiveID); MACsec; REST APIs [3], [6] |
| Advantage | Profiling, BYOD with the built-in CA, pxGrid, TrustSec (group-based policy, SGTs), Endpoint Analytics, Rapid Threat Containment, User Defined Network [3], [6] |
| Premier | Posture, MDM compliance, Threat-Centric NAC [3], [6]; the posture agent needs its own Secure Client Premier licence ([secure-client.md](secure-client.md#licensing)) |

- **What consumes Advantage.** From ISE 3.5 an endpoint takes an Advantage licence when it is
  assigned an SGT, shares session data over pxGrid, or matches an authorization rule that uses
  dynamically profiled attributes (from 3.5 patch 4); each endpoint takes one licence however many
  Advantage features it uses [3], [6]. An SD-Access fabric with group-based policy therefore needs
  an Advantage licence for every endpoint that gets an SGT. In ISE 3.5 the new counting raises
  alerts only, without enforcement [3].
- **Other licences:** a perpetual Device Admin licence per PSN that runs TACACS+
  (L-ISE-TACACS-ND=), and a perpetual VM licence per virtual or cloud node (R-ISE-VMC-K9=) [3].
- **How to buy** [3]:
  - à la carte: one subscription (ISE-SEC-SUB) with Essentials, Advantage or Premier licences
    (ISE-E-LIC, ISE-A-LIC, ISE-P-LIC), from 50 endpoints, for 1, 3 or 5 years; also through the
    AWS and Azure marketplaces;
  - a Cisco Enterprise Agreement;
  - included in a Catalyst Advantage subscription for switching: 10 ISE Advantage endpoint
    licences per switch licence on the Catalyst 9300 and 9500, 40 on the 9400 and 9600; a Cisco
    DNA subscription includes none [7]. Eligible first-time customers who receive ISE licences
    this way may get one free VM licence (R-ISE-VMF-K9=) [3].
- **Compliance:** a deployment out of compliance for 30 days within 60 loses administrative
  control until licences are added; authentication keeps working [3]. The 90-day evaluation
  licence covers 100 endpoints with every feature [3].

## How policy reaches the network devices

ISE does not provision network devices. Their RADIUS, TrustSec and SXP configuration comes from
the controller (Catalyst Center in an SD-Access fabric) or the operator. ISE serves policy data,
and the devices mostly pull it:

| What | How it reaches the device | When |
|---|---|---|
| The endpoint's SGT (and other authorization results) | RADIUS authorization of the session [8] | At each authentication |
| TrustSec environment data: RADIUS server list, the device's own security group, the refresh timer | Downloaded by the device from ISE [9] | When the device joins, then before the data expires; one day by default, set per device [10] |
| SGACLs (the matrix cells the device enforces) | Downloaded by the device from ISE [10] | One day by default, set per device [10] |
| IP-SGT bindings | SXP, from ISE as speaker to the device as listener [9] | As bindings change |
| Static IP-SGT mappings | Deployed by ISE over SSH into the device's running configuration, or sent to SGT domains over SXP [9] | When an administrator deploys them |

Static mappings deployed over SSH are the only case in which ISE writes device configuration [9].

**Changes.** A change reaches the devices at their next refresh unless it is pushed. The **Push**
button sends a CoA that tells all TrustSec devices to request updates at once: an environment
CoA after changes to security groups or TrustSec AAA servers, "Update RBACL named list" after
changes to SGACL entries, and "Update SGT matrix" after changes to the egress policy [9]. For a
device without CoA support, ISE opens an SSH session and sends a command that triggers the same
refresh; this works on CoA-capable devices too [9]. Each device entry names the ISE node, PAN or
PSN, that sends its notifications; the PAN takes over when the PSN is down [10]. In an SD-Access
network the policy matrix is edited in Catalyst Center and is read-only in ISE [8].

## Policy model

ISE defines the group-based policy that TrustSec devices enforce (ISE 3.5) [9]. The limits on
SGTs and SGACLs are in [Scale](#scale).

**The matrix (Egress Policy).** Each pair of source SGT and destination SGT is a cell [9]:
- **What a cell holds:** a status (Enabled, Monitored or Disabled), an ordered list of SGACLs,
  and a final catch-all rule [9].
- **Who enforces:** when the source group reaches the destination group, the TrustSec device
  enforces the cell's SGACLs [9].
- **One mapping per pair:** ISE refuses a second cell with the same source and destination [9].

**Default policy.** The ⟨ANY, ANY⟩ cell [9]:
- The device appends it to the end of every cell's policy, so an empty cell means the default
  policy alone.
- The device gets the cell policy and the default policy in two separate queries.
- Its status is Enabled or Monitored only, and its SGACLs are optional.
- Its catch-all must be Permit IP, Deny IP, Permit IP log or Deny IP log, never None, because
  nothing follows it.

**Unknown group.** The Unknown security group is tag 0 and cannot be changed. A device that has
no SGT for the source or the destination uses the ⟨unknown, destination⟩, ⟨source, unknown⟩
or ⟨unknown, unknown⟩ cell [9].

**Monitor mode** [9]:
- A cell set to Monitored is evaluated but not enforced: the device counts and logs its drops
  without dropping.
- "Monitor All" puts every enabled cell in monitor mode at once, and unchecking it restores
  each cell's own status.
- Reports show which cells are monitored or enforced and which drops monitor mode let through.

**An SGACL** has a name, an IP version (IPv4, IPv6 or agnostic) and its content: permit and
deny rules on protocol and port, with no IP addresses, since the cell's SGTs take their
place [9]:
- **Syntax ISE checks:**
  ```
  [permit|deny] [ip|ipv6|icmp] [log]
  [permit|deny] [tcp|udp] [src|dst] [eq|neq|lt|gt|range] <port|named_port> [log]
  ```
- **Other syntax can be saved** despite a failed check, for devices whose syntax ISE does not
  recognize [9].
- **Port ranges differ by platform.** Some Cisco switches reject hyphenated ranges and need
  `range 32767 65535` [9].
- **Predefined SGACLs:** Permit IP, Permit IP Log, Deny IP and Deny IP Log. The GUI's SGACL
  list does not show them; the ERS API does [9].
- **End with a catch-all.** Cisco's examples end each SGACL with one, for example
  `permit tcp dst eq 80`, `permit tcp dst eq 443`, `deny ip` [9].

**What a device downloads.** Devices hold only part of the matrix. A Catalyst 9800 and its
FlexConnect APs add a group's cells when a client of that group connects, and an AP receives
its SGACLs from the controller, not from ISE; see
[campus-wlan.md](campus-wlan.md#wireless-policy-enforcement). The tag formats that carry the
source SGT to the enforcing device are in
[techniques/nac.md](../../techniques/nac.md#sgt-transport).

## ACI integration (Common Policy)

ISE shares groups and their IP bindings between a campus (TrustSec, SD-Access) and Cisco ACI
data centers. In ISE 3.4 and later this is the **ACI connection**, one of the workload
connectors of the Common Policy framework [9]. The SD-Access side is in
[campus-solution.md](campus-solution.md#data-center-handoff) and the APIC side in
[aci.md](aci.md#ise-integration-common-policy). A test of the whole chain is
[2026-12-sda-aci-common-policy.md](../../pocs/2026-12-sda-aci-common-policy.md).

**What crosses between the domains** [9], [11]:

| Direction | ISE takes | The other side gets |
|---|---|---|
| ACI → campus | The EPGs and ESGs selected on the connection, each turned into a security group (SGT), and the IP addresses of their endpoints as IP-SGT bindings | SXP peers and pxGrid consumers, sorted into SGT domains by **inbound SGT domain rules**; bindings with no rule go to the default SGT domain |
| Campus → ACI | The SGTs and bindings matched by an **outbound SGT domain rule** | APIC creates an external EPG per SGT on each L3Out the rule names, with one host subnet per binding, and attaches the contracts chosen in the rule |

- **It shares groups and bindings, nothing else.** Routing between the domains is built
  separately ([Data center handoff](campus-solution.md#data-center-handoff)). Each domain
  classifies the other's endpoints by IP address alone: ACI matches a campus host's /32 in the
  external EPG of its L3Out, and an SD-Access border looks up a DC endpoint's IP in the bindings
  it receives over SXP [11], [8]. Each domain enforces its own policy: the campus policy on the
  SD-Access borders, ACI contracts on the ACI leaves [8].
- **ISE is the configuring platform.** Connections, EPG selection and the domain rules are set
  in ISE; APIC only shows them ([aci.md](aci.md#ise-integration-common-policy)) [11]. In an
  SD-Access network,
  Catalyst Center is the policy administration point: security groups, contracts and the
  policy matrix are read-only in ISE, so the campus policy toward ACI groups is written in
  Catalyst Center [8].
- **External EPG names.** ISE 3.4 named them `ISE_SGT_<tag>`; ISE 3.5 names them
  `ISE_<security group name>`. There is no migration: an ISE 3.4 deployment with outbound rules
  disables them before the upgrade and re-enables them after it [9], [12].
- **Versions.** ISE 3.4 patch 1 and APIC 6.1(2) or later [13], with Catalyst Center 2.3.7.7 or
  later [9]. The ISE 3.5 guide gives ACI 6.1.1 [9], a beta release on the APIC side
  ([aci.md](aci.md#ise-integration-common-policy)). Catalyst Center releases before 2.3.7.7 limit SGT names
  to 32 characters, so the naming convention for ACI groups must fit [9].
- **Licence.** The connection needs an Advantage, Premier or 90-day evaluation licence [9];
  each campus endpoint that gets an SGT already takes an Advantage licence
  ([Licensing](#licensing)).
- **Before it.** ISE 2.1 integrated with one APIC cluster over REST APIs only, for one tenant,
  one VRF and one L3Out. There is no migration path to the ACI connection: the old integration
  is removed (which deletes its groups, bindings and contracts on both sides) and rebuilt, in
  a maintenance window [13].

**Scale** (APIC knowledge base, per ACI fabric unless stated) [11]:

| Parameter | Limit |
|---|---|
| ACI fabrics (sites or clusters) | 75 |
| ISE connections per fabric | 3 |
| Tenants / VRFs / L3Outs per fabric | 10 / 50 / 500 |
| SGTs per L3Out | 250 |
| EPGs and ESGs published from one fabric to ISE | 1,000 |
| SGTs subscribed by one fabric from all ISEs | 500 |
| IPv4 and IPv6 bindings per fabric per ISE connection | 32,000 |
| IPv4 and IPv6 bindings received by one fabric from all ISE connections | 64,000 |
| Bindings for the solution | 2 million |

The Common Policy validation tested 8,000 bindings per external EPG and 32,000 endpoints per
fabric [8]. On the campus side, bindings above a device's scale are dropped and not sent to
the SXP devices: size the inbound rules to the border's binding scale in the Catalyst Center
data sheet [9].

**Behaviour to design for:**

- **Same IP twice.** If two endpoints have the same IP address, the latest binding event from
  that ACI connection overwrites the earlier one [9]. Overlapping prefixes in different ACI
  VRFs therefore yield one binding, not two.
- **Deletions.** An EPG or ESG deleted in ACI is deleted in ISE with its bindings, unless an
  inbound or outbound rule uses it; then it stays and must be deleted by hand. Alarms are
  raised in both cases [9]. An SGT removed from an outbound rule removes its external EPG in
  ACI [9].
- **An SGT learned from ACI.** An outbound rule that selects an SGT originating from the
  destination ACI pushes that binding back to the same ACI [9].
- **Loss of connection.** The connection shows Disconnected and an alarm is raised; on
  reconnection ISE resynchronizes and runs a configuration drift check, which it also runs after
  an ISE restart [9]. Configuration rollback on APIC is not supported and can leave ISE and ACI
  out of step [11].
- **PSN reload.** pxGrid consumers learn bindings from the SXP-enabled PSNs. A reloaded PSN
  deletes and relearns its bindings, and takes about 10 minutes to restart its services; the
  ACI connection must then be suspended and reconnected to repopulate its details [9].
- **APIC failover.** The connection runs on one APIC of the cluster; if that node goes down,
  another takes over in about five minutes [11].
- **One SGT, one connection.** An SGT is tied to one ISE connection; several ISE connections
  programming the same L3Out must use unique SGT names [11].
- **pxGrid certificates.** From ISE 3.5 patch 4, pxGrid client certificates are checked with
  OCSP or CRL; an integration whose client certificate fails the check stops working after the
  upgrade [12].

**Placement.** pxGrid and SXP services run on at least one node [9]. The SD-Access borders peer
with the PSNs over SXP once per virtual network
([campus-solution.md](campus-solution.md#data-center-handoff)), so the PSNs must be reachable
from inside every VN that receives DC bindings [8].
With several ACI connections, the SXP nodes must be configured identically to listen to the
same network devices [9].

## Open items

- **Latency inside a distributed deployment.** The Catalyst Center latency figure shows "10 msec
  RTT" and "300 msec RTT" for the ISE personas without naming the node pairs [5]; the scale guide
  gives 300 ms from the primary PAN to any node [2] and tested its session limits with under 5 ms
  between nodes [2].
- **Older SNS appliances.** The scale tables still list the SNS 3600 and 3700 series [2]; their
  sales status was not checked.

## References

[1] "Cisco Identity Services Engine - Release Notes," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/security/identity-services-engine/products-release-notes-list.html (accessed 2026-12-06). Verification: the newest release listed, "Release Notes for Cisco Identity Services Engine, Release 3.5" (Oct. 27, 2026).

[2] "Performance and Scalability Guide for Cisco Identity Services Engine," Cisco, updated Oct. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/performance_and_scalability/b_ise_perf_and_scale.html (accessed 2026-12-06). Verification: Table 1 Types of Cisco ISE nodes; Table 2 Types of Cisco ISE deployments; "Sizing guidelines for Cisco ISE deployment"; Table 3 (deployment sessions per SNS model and its note on SNS 3800 from ISE 3.3 patch 7); Table 4 (PSN sessions); "RADIUS deployment selection criteria"; Table 5 (RADIUS TPS); Table 6 (network device entries); Table 7 notes (AD/LDAP latency, TACACS+ on a RADIUS PSN); Table 11 Deployment scale limits; Table 25 SNS 3800 specifications; "Cisco ISE virtual machine and cloud platforms".

[3] "Cisco ISE Licensing Guide," Cisco, updated Jul. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/identity-services-engine/ise-licensing-guide-og.html (accessed 2026-12-06). Verification: 3 "Prerequisites for Cisco ISE deployment" and Table 1 (SNS-3815-K9, -3855-K9, -3895-K9); 4 Evaluation; 4.1.1 and Table 3 (tiers and features); 4.1.2 and Table 4 (license consumption); Table 5 (Device Admin, VM and free VM licences); 4.1.4 (compliance); 5 "Order Cisco ISE licenses" (three ordering methods) and 5.1 (à la carte from 50, 1, 3 or 5 years); 5.2 (AWS and Azure); 8 "Cisco ISE 3.5 licensing alignment".

[4] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-06). Verification: "SD-Access site reference models", "Fabric site reference models" ("ISE Policy Service nodes are also distributed across the sites to meet survivability requirements").

[5] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: "Technical specifications", "Latency requirements", Figure 1 "Maximum latency supported, roundtrip time".

[6] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Licensing," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_licensing.html (accessed 2026-12-06). Verification: "Cisco ISE Licenses" (tier, Device Administration, Virtual Appliance and Evaluation licences); Table 1 Cisco ISE Tier Licenses (Essentials, Advantage, Premier, and the ISE 3.5 consumption notes for TrustSec, profiling and pxGrid).

[7] "Cisco Catalyst 9600 Series Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-swit-ser-cte-en.html (accessed 2026-12-06). Verification: "Hardware and software order overview" and Table 1, "Cisco ISE licenses included with Advantage term licenses" (9600 and 9400: 40, 9500 and 9300: 10 endpoint sessions); the Cisco DNA subscription "does not include ISE licenses".

[8] "Cisco Common Policy Integration Guide," Cisco, updated Jan. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/cisco-validated-solution-profiles/common-policy-integration-guide.html (accessed 2026-12-08). Verification: "Scale", Table 1; "Cisco ISE and ACI integration"; "ISE integration with Cisco Catalyst Center" (Catalyst Center as policy administration point, ISE read-only); "Policy enforcement in SD-Access Border Nodes" (SXP listener per VN from a loopback in the VN, Figure 3).

[9] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Segmentation," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_segmentation.html (accessed 2026-12-08). Verification: "Workload connectors"; "Connect Cisco Application Centric Infrastructure with Cisco ISE" (terminology, "Data synchronization between Cisco ISE and Cisco ACI", the note on two endpoints with the same IP address); "Add a Cisco ACI connection" (prerequisites and licence, naming convention and the 32-character note, SGT numbering range, the notes on PSN restart and multiple ACI connections); "Add inbound SGT domain rules"; "Add outbound SGT domain rules" (destinations, contracts, the note on SGTs that originate from the destination ACI); "Add workload classification rules" (binding scale note); "SGT bindings" (PSN reload note); "Compatibility matrix for Cisco ACI integration"; "Alarms generated for workload connectors"; "TrustSec Components" (Environment Data Download, Security Exchange Protocol); "Push Button"; "Push Configuration Changes to Non-CoA Supporting Devices"; "Deploy IP and hostname SGT static mappings"; Table 160 "TrustSec CoA Summary"; "Add Security Group Access Control Lists" (name, IP version, content, supported syntax, saving despite failed validation, examples with a catch-all, platform syntax table and port-range note, predefined SGACLs listed only by ERS); "Egress Policy" (cells, enforcement by the TrustSec device); "Egress Policy Table Cells Configuration" (no duplicate cell; status, SGACLs, final catch-all); "Monitor Mode" and "Features of Monitor Mode"; "The Unknown Security Group" (tag 0, unknown cells); "Default Policy" (⟨ANY, ANY⟩, appended to every cell, separate query, Enabled or Monitored, catch-all options). Policy sections read in the PDF of the guide, last modified Oct. 28, 2026, on 2026-12-11.

[10] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Secure Access," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_secure_wired_access.html (accessed 2026-12-09). Verification: "Network Device Definition Settings", Advanced TrustSec Settings: "Download Environment Data Every", "Download SGACL Lists Every" (default one day), "Send Configuration Changes to Device" (CoA or CLI (SSH)), "Send From" (PAN or PSN; PAN when the PSN is down).

[11] "Cisco APIC and Cisco ISE Integration," Cisco, updated Jan. 12, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/aci/apic/kb/cisco-apic-ise-integration.html (accessed 2026-12-08). Verification: "New and Changed Information" (6.1(1) limited availability, 6.1(2), 6.1(3)); "Overview of the Cisco APIC-ISE integration" (binding); "Integrating Cisco APIC with Cisco ISE" (configurations are performed from ISE); "Guidelines and limitations for the Cisco APIC-ISE integration" (ISE 3.4P1, five-minute takeover, one SGT per ISE connection, no rollback); "Supported scale numbers for the Cisco APIC-ISE integration"; "Details from the Tenants tab" (the banner on ISE-created external EPGs).

[12] "Release Notes for Cisco Identity Services Engine, Release 3.5," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/release_notes/cisco-ise-release-notes-35.html (accessed 2026-12-08). Verification: "Support ACI for global security group" (EEPG naming `ISE_<SG_NAME>`, no migration support); Table 6, "Cisco ISE release 3.5 patch 4: Changes in behavior", "OCSP validation for pxGrid client certificates"; patch 4 general availability 2026-09-14.

[13] "Migrating from Integration with ACI Introduced in ISE 2.1 to ISE 3.4 Common Policy: An ISE Prescriptive Guide," Cisco, updated Mar. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/migrate-from-ACI-phase-1-to-Common-Policy.html (accessed 2026-12-08). Verification: "Introduction" (phase 1: REST APIs, one APIC cluster, one tenant, one VRF, one L3Out); "Comparison Table"; "Migration from Phase 1 to Common Policy" (no official migration strategy, maintenance window); "Pre-migration Requirements" (ISE 3.4 patch 1, APIC 6.1(2)); "Workflow to Migrate to Common Policy", step 1 (what disabling the integration deletes).

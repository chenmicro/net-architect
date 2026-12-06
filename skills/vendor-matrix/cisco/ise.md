# Cisco ISE

**Scope: Cisco Identity Services Engine (ISE), the network access control (NAC) server for
Cisco campus networks, as documented for ISE 3.5, checked Dec. 6, 2026.** ISE 3.5 is the
latest release [1]. The file covers the deployment models, the platforms ISE runs on, the scale
that sizes a deployment, licensing and placement. It applies the NAC layout in
[campus-network.md](../../scenarios/campus-network.md#applying-the-solution-in-a-vendor-file).
ISE is bought and run apart from the campus fabric: the SD-Access fabric of the
[Cisco campus solution](campus-solution.md) uses it for group-based policy, and a network
without a fabric uses it for 802.1X, MAB and guest access. The endpoint agent for its posture
checks, Cisco Secure Client, is in [secure-client.md](secure-client.md).
The mechanisms (802.1X, MAB, RADIUS, SGT tagging) are in [nac.md](../../techniques/nac.md); see
the [Cisco hub](cisco.md) for other product lines.

Left out: TACACS+ device administration beyond its licence and node sizing, pxGrid
integrations, and ISE on cloud platforms beyond the platforms list.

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

## Licensing

ISE is sold on its own and does not need Cisco switches or a fabric [3]. A deployment needs three
things: a platform (appliance, VM or cloud), software licences and support [3].

**Tier licences** are subscriptions counted by concurrent active endpoints, nested so that each
tier includes the one below [3]:

| Tier | Unlocks |
|---|---|
| Essentials | RADIUS AAA with 802.1X, MAB and web authentication; guest and sponsor portals; Easy Connect (PassiveID); MACsec; REST APIs [3], [4] |
| Advantage | Profiling, BYOD with the built-in CA, pxGrid, TrustSec (group-based policy, SGTs), Endpoint Analytics, Rapid Threat Containment, User Defined Network [3], [4] |
| Premier | Posture, MDM compliance, Threat-Centric NAC [3], [4]; the posture agent needs its own Secure Client Premier licence ([secure-client.md](secure-client.md#licensing)) |

- **What consumes Advantage.** From ISE 3.5 an endpoint takes an Advantage licence when it is
  assigned an SGT, shares session data over pxGrid, or matches an authorization rule that uses
  dynamically profiled attributes (from 3.5 patch 4); each endpoint takes one licence however many
  Advantage features it uses [3], [4]. An SD-Access fabric with group-based policy therefore needs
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
    DNA subscription includes none [5]. Eligible first-time customers who receive ISE licences
    this way may get one free VM licence (R-ISE-VMF-K9=) [3].
- **Compliance:** a deployment out of compliance for 30 days within 60 loses administrative
  control until licences are added; authentication keeps working [3]. The 90-day evaluation
  licence covers 100 endpoints with every feature [3].

## Placement

- Distribute PSNs across sites to meet survivability needs [6], close to the identity sources:
  ISE to Active Directory or LDAP within 5 ms, since each 5 ms more cuts throughput by up to half
  [2].
- ISE to network devices within 100 ms RTT, since RADIUS sets the limit; Catalyst Center to ISE
  within 300 ms [7].
- Group PSNs by workload (802.1X, guest, BYOD, TACACS+) behind load balancers with stickiness on
  the client MAC address, with N+1 or N+2 PSNs per group [2].

## Open items

- **Latency inside a distributed deployment.** The Catalyst Center latency figure shows "10 msec
  RTT" and "300 msec RTT" for the ISE personas without naming the node pairs [7]; the scale guide
  gives 300 ms from the primary PAN to any node [2] and tested its session limits with under 5 ms
  between nodes [2].
- **Older SNS appliances.** The scale tables still list the SNS 3600 and 3700 series [2]; their
  sales status was not checked.

## References

[1] "Cisco Identity Services Engine - Release Notes," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/support/security/identity-services-engine/products-release-notes-list.html (accessed 2026-12-06). Verification: the newest release listed, "Release Notes for Cisco Identity Services Engine, Release 3.5" (Oct. 27, 2026).

[2] "Performance and Scalability Guide for Cisco Identity Services Engine," Cisco, updated Oct. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/performance_and_scalability/b_ise_perf_and_scale.html (accessed 2026-12-06). Verification: Table 1 Types of Cisco ISE nodes; Table 2 Types of Cisco ISE deployments; "Sizing guidelines for Cisco ISE deployment"; Table 3 (deployment sessions per SNS model and its note on SNS 3800 from ISE 3.3 patch 7); Table 4 (PSN sessions); "RADIUS deployment selection criteria"; Table 5 (RADIUS TPS); Table 6 (network device entries); Table 7 notes (AD/LDAP latency, TACACS+ on a RADIUS PSN); Table 11 Deployment scale limits; Table 25 SNS 3800 specifications; "Cisco ISE virtual machine and cloud platforms".

[3] "Cisco ISE Licensing Guide," Cisco, updated Jul. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/identity-services-engine/ise-licensing-guide-og.html (accessed 2026-12-06). Verification: 3 "Prerequisites for Cisco ISE deployment" and Table 1 (SNS-3815-K9, -3855-K9, -3895-K9); 4 Evaluation; 4.1.1 and Table 3 (tiers and features); 4.1.2 and Table 4 (license consumption); Table 5 (Device Admin, VM and free VM licences); 4.1.4 (compliance); 5 "Order Cisco ISE licenses" (three ordering methods) and 5.1 (à la carte from 50, 1, 3 or 5 years); 5.2 (AWS and Azure); 8 "Cisco ISE 3.5 licensing alignment".

[4] "Cisco Identity Services Engine Administrator Guide, Release 3.5," chapter "Licensing," Cisco, updated Oct. 28, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/ise/3-5/admin_guide/b_ise_admin_3_5/b_ISE_admin_licensing.html (accessed 2026-12-06). Verification: "Cisco ISE Licenses" (tier, Device Administration, Virtual Appliance and Evaluation licences); Table 1 Cisco ISE Tier Licenses (Essentials, Advantage, Premier, and the ISE 3.5 consumption notes for TrustSec, profiling and pxGrid).

[5] "Cisco Catalyst 9600 Series Switches Ordering Guide," Cisco. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-9600-series-switches/nb-06-cat9600-swit-ser-cte-en.html (accessed 2026-12-06). Verification: "Hardware and software order overview" and Table 1, "Cisco ISE licenses included with Advantage term licenses" (9600 and 9400: 40, 9500 and 9300: 10 endpoint sessions); the Cisco DNA subscription "does not include ISE licenses".

[6] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.html (accessed 2026-12-06). Verification: "SD-Access site reference models", "Fabric site reference models" ("ISE Policy Service nodes are also distributed across the sites to meet survivability requirements").

[7] "Cisco Catalyst Center 3.3.1 Data Sheet," Cisco, updated Sep. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/catalyst-center-3-3-1-ds.html (accessed 2026-12-06). Verification: "Technical specifications", "Latency requirements", Figure 1 "Maximum latency supported, roundtrip time".

---
name: net-architect
description: Use for network architecture and design — data center fabric (spine-leaf, EVPN-VXLAN, AI cluster networks), campus (wired/wireless, NAC), SD-WAN/SASE, and WAN/MPLS/segment routing. Use to design, review, size, or compare enterprise or service-provider topologies; to evaluate or pick a vendor or platform (Cisco, Arista, Juniper, Huawei, Extreme Networks, Cato, IBM, Netis, Dynatrace, NETSCOUT, Radware, A10); or to look up an IETF RFC/draft or vendor spec sheet.
---

# net-architect

A reference library plus a pure-retrieval MCP tool for network architecture and
solution-design work. Load only the knowledge relevant to the task, and reach for live
retrieval only when static knowledge isn't enough. It brings specifications and vendor
documentation into context; it does not touch live infrastructure. `doc-fetcher` needs
internet access and fails outright without it.

## How to use this skill

**Workflow**: Start with the static library ([scenarios/](skills/scenarios/) →
[techniques/](skills/techniques/) → [vendor-matrix/](skills/vendor-matrix/)). When the
library doesn't cover a claim, fetch live (steps 4–5). Write every new fact back into
the matching file immediately, so the next query doesn't re-fetch it.

**Load on demand:**

- **Before editing anything under `skills/`**, read [docs/authoring.md](docs/authoring.md)
  for the citation and file-creation rules every file shares, then the `README.md` of the
  folder you are editing ([techniques](skills/techniques/README.md),
  [scenarios](skills/scenarios/README.md), [vendor-matrix](skills/vendor-matrix/README.md),
  [pocs](skills/pocs/README.md)) for its file layout and placement rules.
- **Before committing**, read [docs/git-policy.md](docs/git-policy.md).

**POC records** ([skills/pocs/](skills/pocs/)): how a pattern is tested, what can go
wrong, and how to fix it, from real tests or product documentation. Consult these when
planning a POC, especially for cross-vendor integrations where config traps are the
main risk. See the [POC index](skills/pocs/README.md).

### 1. Scenarios (optional shortcut)

Check whether the request matches a known scenario before reading technique files
piecemeal. A scenario holds guidance for a kind of engagement that has no POC record yet,
or needs none, such as how to design a migration questionnaire. It names the files the
work draws on and the judgment that only exists where they meet. Most requests won't
match; fall through to step 2.

| Scenario | File | Composes |
|---|---|---|
| Multi-site DC with cross-site workload mobility | [multi-site-workload-mobility.md](skills/scenarios/multi-site-workload-mobility.md) | spine-leaf-clos.md, evpn.md, multi-tenancy.md, cisco/aci.md, cisco/nxos-epbr.md |
| Cross-vendor DCI: Cisco ↔ Huawei CloudFabric | [cross-vendor-dci-interconnect.md](skills/scenarios/cross-vendor-dci-interconnect.md) | cisco/aci.md or cisco/nxos-vxlan.md, huawei/cloudfabric.md, evpn.md, vxlan.md, bgp.md, multi-tenancy.md |
| ACI → Huawei CloudFabric migration: pre-design questionnaire | [aci-to-cloudfabric-migration.md](skills/scenarios/aci-to-cloudfabric-migration.md) | cisco/aci.md, huawei/cloudfabric.md |
| Campus network design (overall guide): solution file layout incl. the Security part (endpoint authentication and identification, posture, guest/BYOD, infrastructure device authentication, link encryption, first-hop security, WLAN security, threat containment); network design (solution selection: fabric, NAC and WLAN control; switch selection); architecture (three-tier vs. collapsed core, L2/L3 boundary, redundancy); switch levels (A1–A3 by speed, D, C); access point selection and Wi-Fi groups (standard, form factor, rate class), AP uplink and PoE against the switch port; zero-roaming as a solution choice; the WLAN part (control model, forwarding, fabric wireless, roaming, wireless policy enforcement, RF optimization, power saving, location, IoT); layout of vendor solution, controller, NAC and service files | [campus-network.md](skills/scenarios/campus-network.md) | stp.md, fhrp.md, vxlan.md, nac.md, macsec.md, wlan-security.md, wlan-roaming.md, wlan-power-save.md, indoor-location.md, first-hop-security.md, cisco/catalyst-campus-solution.md, cisco/catalyst-center.md, cisco/ise.md, cisco/spaces.md, cisco/thousandeyes.md, cisco/secure-client.md, cisco/secure-network-analytics.md, huawei/campus-switch.md, cisco/campus-switch.md, hpe/aruba-campus-switch.md, hpe/juniper-campus-switch.md, extreme-networks/campus-switch.md, huawei/campus-wlan.md, huawei/campus-solution.md, huawei/nce-campus.md, huawei/campusinsight.md, huawei/hisec-endpoint.md, hpe/aruba-campus-solution.md, hpe/aruba-central.md, hpe/aruba-clearpass.md, hpe/aruba-uxi.md, hpe/juniper-campus-solution.md, hpe/juniper-mist.md, hpe/juniper-access-assurance.md, qos.md, cisco/campus-wlan.md, hpe/aruba-campus-wlan.md, hpe/juniper-campus-wlan.md, extreme-networks/campus-wlan.md, capwap.md |
| Ascend inference cluster (Atlas 850/850E): bus, parameter, storage, business and management planes | [ascend-inference-atlas-850.md](skills/scenarios/ascend-inference-atlas-850.md) | unifiedbus.md, roce.md, spine-leaf-clos.md, multipath-load-balancing.md, qos.md, huawei/cloudengine.md, huawei/cloudfabric.md |

### 2. Techniques

Identify the technique(s) the request touches and read the matching file(s) before
proposing a design. Most real requests span more than one technique — read all that
apply. Each file is a single atomic technique.

| Technique | File | Covers |
|---|---|---|
| Spine-Leaf (Clos) Fabric | [spine-leaf-clos.md](skills/techniques/spine-leaf-clos.md) | Clos topology, oversubscription, ECMP entropy, BGP underlay, rails and planes |
| Multipath Load Balancing | [multipath-load-balancing.md](skills/techniques/multipath-load-balancing.md) | Why per-flow ECMP fails for few large flows; flowlet, per-packet spraying, UET endpoint spraying, pinning, central path computation; Cisco DLB, Huawei Rail Group/NPLB-ER/NSLB |
| VXLAN | [vxlan.md](skills/techniques/vxlan.md) | Encapsulation, VTEPs, VNI, RFC 7348, VXLAN-GBP (incl. Juniper's ingress mode, group carried in EVPN), VXLAN-GPE, ACI iVXLAN |
| EVPN | [evpn.md](skills/techniques/evpn.md) | BGP control plane, route types 1-5, anycast gateway, EVPN-MH |
| LISP | [lisp.md](skills/techniques/lisp.md) | EID/RLOC, Map-Server/Map-Resolver, Map-Register/Request/Notify, Instance ID, SMR and Pub/Sub (RFC 9437); Cisco SD-Access control plane node, borders, LISP/BGP vs. Pub/Sub, extranet |
| Multi-Tenancy (DC) | [multi-tenancy.md](skills/techniques/multi-tenancy.md) | VRF-lite, route-target import/export, VNI numbering |
| RoCE | [roce.md](skills/techniques/roce.md) | RDMA over Ethernet, RoCEv2, PFC/ECN/DCQCN, iWARP vs. InfiniBand, Verbs |
| UnifiedBus (UB) / UBoE | [unifiedbus.md](skills/techniques/unifiedbus.md) | Huawei UB (灵衢) stack, UBoE encapsulation (UDP 4792, ICRC), UB2E conversion (RT/CCI/NPI), UBoE vs. RoCEv2 |
| Fibre Channel (FC) | [fibre-channel.md](skills/techniques/fibre-channel.md) | FC stack and frame format, FLOGI/PLOGI, name server, zoning, RSCN, buffer-to-buffer credits, 64G/128G FC |
| NVMe over Fabrics (NoF) | [nvme-of.md](skills/techniques/nvme-of.md) | NVMe transports (FC, RoCEv2, TCP), FC SAN vs. lossless-Ethernet SAN, dual-plane multipathing |
| CAPWAP | [capwap.md](skills/techniques/capwap.md) | AC/WTP, split and local MAC, UDP 5246/5247, discovery (DHCP 43/138/52, DNS), controller failover (preferred AC priority, fallback, echo and keepalive timers), DTLS, fragmentation and PMTU, tunnel vs. local forwarding; Cisco, Huawei (failover modes, service survival); Aruba PAPI/GRE/IPsec, Mist L2TPv3, Extreme CAPWAP/WASSP |
| NAC | [nac.md](skills/techniques/nac.md) | 802.1X and EAP methods (EAP-TLS, TEAP, PEAP, EAP-FAST) with their standard status, RADIUS (EAP, VLAN attributes, reauthentication), CoA (RFC 5176), RadSec (RFC 6614/7360, bis draft) and RADIUS/1.1, BlastRADIUS and Message-Authenticator, MAB and web authentication, SGT/TrustSec; SGT transport (inline CMD 0x8909, VXLAN-GBP, SXP) and its draft-only status; Huawei security groups (IP-Group, pxGrid from ISE), Juniper group tags and RadSec differences; product facts in [cisco/ise.md](skills/vendor-matrix/cisco/ise.md) and [huawei/nce-campus.md](skills/vendor-matrix/huawei/nce-campus.md) |
| First-Hop Security | [first-hop-security.md](skills/techniques/first-hop-security.md) | SAVI framework and binding anchors (RFC 7039), SAVI-DHCP = DHCP snooping + IP source guard (RFC 7513), FCFS SAVI for SLAAC (RFC 6620), multiple methods (RFC 8074), RA-Guard (RFC 6105/7113), DHCPv6-Shield (RFC 7610), ARP inspection (no standard); Cisco SISF, Huawei, HPE Aruba AOS-CX and Juniper EX mapping |
| MACsec | [macsec.md](skills/techniques/macsec.md) | IEEE 802.1AE hop-by-hop frame protection (CA, SC, SA, SecTAG, 24/32-octet overhead, confidentiality offset), cipher suites (GCM-AES-128/256, XPN), validation and replay controls; IEEE 802.1X MKA (CAK from EAP or PSK, key server election, SAK distribution, timers, versions 1 to 3); deployment models, link aggregation; Cisco Catalyst 9300, Huawei CloudEngine S, HPE Aruba CX and Juniper EX limits |
| WLAN Roaming | [wlan-roaming.md](skills/techniques/wlan-roaming.md) | IEEE 802.11-2024 roaming: full authentication vs. PMKSA caching, preauthentication (deprecated), OKC (non-standard); fast BSS transition (802.11r): mobility domain and MDE, R0KH/R1KH key hierarchy, vendor-defined PMK-R1 distribution, over the air vs. over the DS, FT AKMs; neighbor reports (802.11k); BSS transition management (802.11v, mandatory for Wi-Fi 6 clients); multi-link operation (802.11be: MLD addressing, one PTKSA across links, per-link group keys, FT between AP MLDs); Cisco 9800, Huawei WAC, HPE Aruba AOS-10 and Juniper Mist implementation |
| WLAN Power Save | [wlan-power-save.md](skills/techniques/wlan-power-save.md) | IEEE 802.11-2024 client power save: PS mode, TIM and DTIM group-addressed delay, U-APSD and S-APSD (trigger and delivery ACs), WNM sleep mode, BSS max idle period, TWT (individual, broadcast; mandatory responder on Wi-Fi 6 APs), restricted TWT (Wi-Fi 7), MLD-level sleep and listen intervals; Cisco 9800, Huawei WAC, HPE Aruba AOS-10 and Juniper Mist defaults |
| Indoor Location | [indoor-location.md](skills/techniques/indoor-location.md) | RSSI (vendor engines), IEEE 802.11 FTM (EDCA based, TB and non-TB ranging from 802.11az, secure LTF, AP LCI), Bluetooth Core 7.0 direction finding (AoA, AoD, CTE) and Channel Sounding, IEEE 802.15.4-2024 UWB ranging (SS-TWR, DS-TWR, TDOA blink and broadcast, STS secure ranging); Cisco RSSI, FastLocate, FTM, UWB TDOA; Huawei RSSI, FTM, BLE; Aruba RSSI, FTM; Juniper Mist virtual BLE, UWB; accuracy and AP layout |
| WLAN Security | [wlan-security.md](skills/techniques/wlan-security.md) | WPA3-Personal (SAE, transition and compatibility modes, SAE-PK), WPA3-Enterprise (only, transition, 192-bit), server certificate validation, Wi-Fi Enhanced Open (OWE, RFC 8110), Transition Disable, 6 GHz and Wi-Fi 7 security constraints; Cisco, Huawei, HPE Aruba and HPE Mist support |
| DDoS Mitigation | [ddos-mitigation.md](skills/techniques/ddos-mitigation.md) | What the RFCs define and leave to vendors (deployment modes, detection); attack targets (RFC 4732), RTBH and uRPF (RFC 5635), BLACKHOLE community (RFC 7999), sinkhole tunnel diversion and return (RFC 3882), FlowSpec actions and validation (RFC 8955/8956/9117), redirect-to-IP (RFC 10085), DOTS (RFC 8811/9132/8783/9244/9066); vendor deviations (Huawei, Radware, NETSCOUT, A10); link saturation, return-path loops, asymmetric diversion |
| PoE | [poe.md](skills/techniques/poe.md) | Power budgeting, 802.3af/at/bt, cable-length derating |
| SD-WAN Overlay Architecture | [overlay-architecture.md](skills/techniques/overlay-architecture.md) | Controller/orchestrator model, IPsec overlay, topology choice |
| DIA / Local Breakout | [dia-local-breakout.md](skills/techniques/dia-local-breakout.md) | Local internet egress, security tradeoff, traffic steering |
| SLA Policies | [sla-policies.md](skills/techniques/sla-policies.md) | App-aware routing, SLA classes, BFD, circuit diversity |
| SASE | [sase.md](skills/techniques/sase.md) | SSE convergence, ZTNA, single-vendor vs. best-of-breed |
| IPsec | [ipsec.md](skills/techniques/ipsec.md) | SA/SPD, transport vs. tunnel mode, IKEv2, NAT-T, policy- vs. route-based, tunnel state vs. routes, route injection |
| GRE | [gre.md](skills/techniques/gre.md) | Encapsulation (RFC 2784/2890), GRE over IPsec, mGRE, keepalive, tunnel interface state, recursive routing |
| NHRP (DMVPN / DSVPN) | [nhrp.md](skills/techniques/nhrp.md) | RFC 2332 packet format, registration/resolution/redirect, Cisco DMVPN phases vs Huawei DSVPN modes, NAT, IPsec, interop gaps |
| MPLS | [mpls.md](skills/techniques/mpls.md) | LDP/RSVP-TE, L3VPN (RFC 4364), L2VPN (VPWS/VPLS) |
| Segment Routing | [segment-routing.md](skills/techniques/segment-routing.md) | SR-MPLS/SRv6, SR-TE policies, flex-algo |
| BGP | [bgp.md](skills/techniques/bgp.md) | eBGP/iBGP, route reflectors, confederations, communities, peering hygiene |
| IGP — OSPF & IS-IS | [ospf-isis.md](skills/techniques/ospf-isis.md) | Selection, area/level design, timers, cross-vendor alignment |
| ARP | [arp.md](skills/techniques/arp.md) | RFC 826, flooding vs. suppression, gleaning, ARP/MAC timer mismatch, Linux neighbor cache |
| STP | [stp.md](skills/techniques/stp.md) | PVST+ vs. MSTP vs. RSTP, root placement, cross-vendor interop |
| FHRP | [fhrp.md](skills/techniques/fhrp.md) | VRRP (RFC 5798) vs. HSRP/GLBP, preemption, tracking, anycast gateway |
| QoS | [qos.md](skills/techniques/qos.md) | DSCP service classes, classification and marking (incl. application recognition), layer and tunnel mapping (802.1Q, Wi-Fi UP, VXLAN/CAPWAP), queuing, Wi-Fi stream classification (SCS, MSCS, QoS characteristics in Wi-Fi 7), vendor trust defaults (incl. HPE Juniper EX), tunnel and Wi-Fi mapping defaults (Huawei, HPE Aruba, HPE Juniper) |
| Management Plane | [management-plane.md](skills/techniques/management-plane.md) | LLDP/CDP, RADIUS/TACACS+, SNMP/telemetry, port mirroring, NTP/syslog |
| Network Performance Monitoring (NPM) | [npm.md](skills/techniques/npm.md) | Device, flow, packet, active-probe, and path evidence |
| Application Performance Monitoring (APM) | [apm.md](skills/techniques/apm.md) | Taxonomy, host-agent vs. network-derived collection, selection |
| NPM/APM Correlation | [npm-apm.md](skills/techniques/npm-apm.md) | Shared identity, clocks, topology, multi-point correlation |

### 3. Vendors

If the request names or implies a vendor (or asks you to choose one), read the
matching vendor file(s) to ground recommendations in actual product lines, OS, and
silicon. When comparing vendors, read all relevant files.

Always reference the current-version documentation and CLI for the product line. The
vendor file's version section says which version is current. Treat a fact confirmed
only against a legacy-version doc as unverified.

| Vendor | File | Covers |
|---|---|---|
| Cisco | [cisco/cisco.md](skills/vendor-matrix/cisco/cisco.md) | Hub: CVDs, Silicon One, Catalyst vs Nexus, IOS-XE vs NX-OS; links to ACI, NX-OS VXLAN, GPO, Nexus hardware, 7-5-2, and AgenticOps files. Campus switches: [campus-switch.md](skills/vendor-matrix/cisco/campus-switch.md) (series on sale and generations: chassis, enterprise fixed, industrial; Catalyst 9300 security: IBNS 2.0, host modes, critical authentication, RadSec over TLS/DTLS, device sensor, NEAT, MACsec limits, SISF/DAI/IPSG/IPv6 FHS; Catalyst 9300 application recognition (AVC/NBAR2), classification and marking, queuing and scheduling, Auto-QoS). Campus WLAN: [campus-wlan.md](skills/vendor-matrix/cisco/campus-wlan.md) (Catalyst 9800 and CW9800 controllers, SD-Access embedded wireless, controller latency to APs, high availability (SSO pairs: RP and RMI, gateway checks, what a switchover keeps; N+1 backup controllers, priming profiles, fallback), Wi-Fi 7 and Wi-Fi 6 APs by group and rate class with uplink and PoE; forwarding (local mode, FlexConnect central and local switching, standalone mode, site limits); roaming (Layer 2 and Layer 3 roams, anchor and foreign, mobility groups and tunnels, roaming across policy profiles, 802.11r, adaptive 11r, FT-SAE, OKC, MDID); RF optimization (RRM: RF groups, DCA, TPC, DBS, CHD, FRA, ED-RRM; AI-enhanced RRM releases and APs; band select, load balancing, 802.11k/v, optimized roaming); power saving (U-APSD, TWT, BSS max idle, AP power save profiles); location (RSSI, FastLocate, FTM, AP auto location, UWB); IoT (BLE and 802.15.4 gateways, IOx, Wi-Fi–IoT coexistence, USB); 9800 security: 802.1X, MAB, identity PSK, CWA, RADIUS DTLS only, AP 802.1X to the switch port, rogue detection, WPA3, PMF, aWIPS; 9800 AVC and SD-AVC, wireless QoS targets, metal policies, upstream DSCP trust, rate limits, Auto-QoS). Campus solution: [catalyst-campus-solution.md](skills/vendor-matrix/cisco/catalyst-campus-solution.md) (business model: unified, Catalyst/DNA and DNA for Wireless licensing and the services each includes; components; SD-Access fabric roles by level, wireless forwarding per design, fabric roaming (Layer 2 only), AI-enhanced RRM across Catalyst Center and the controllers, location and IoT through Spaces, the Security part across products (RadSec mismatch, MACsec not switch-to-host in SD-Access), application recognition and QoS end to end (trust boundary, VXLAN marking, class model), site models, per-role scale, design limits). Catalyst Center: [catalyst-center.md](skills/vendor-matrix/cisco/catalyst-center.md) (DN3/DN4 and virtual appliances, Catalyst Assurance, appliance scale, latency, assurance licence tiers, group-based policy model (security groups, access contracts, matrix, ISE synchronization, Group-Based Policy Analytics), fabric authentication templates (Closed, Low Impact, Open), AI Endpoint Analytics and trust score, application recognition (CBAR, registry) and application policy (class model, queuing profiles), AI Assistant and AI Canvas (functions, data location, conditions)). ISE: [ise.md](skills/vendor-matrix/cisco/ise.md) (deployment models, SNS appliances, scale, tier licences and how to buy; how a session gets its SGT (authorization rule, primary and secondary SGTs, auto-created groups, static IP-SGT mappings) and the matrix; endpoint authentication: policy sets, TEAP chaining, Easy Connect (PassiveID), RADIUS hardening, RADIUS DTLS, third-party network device profiles and Auth VLAN, Cisco Private 5G; profiling, MFC, AI Analytics, anomalous behaviour (MAC spoofing); posture types and reassessment; guest and BYOD portals, ISE CA; ANC and TC-NAC; pxGrid 2.0: no RFC (public Cisco spec on REST/WebSocket/STOMP, RFC 8600 XMPP-Grid the nearest standard), nodes, client approval and policies, third-party partner integrations). Secure Network Analytics: [secure-network-analytics.md](skills/vendor-matrix/cisco/secure-network-analytics.md) (appliances, licensing, ISE pxGrid integration: sessions, SGT bindings, host groups, ANC). Spaces: [spaces.md](skills/vendor-matrix/cisco/spaces.md) (connector, licences, location: RSSI accuracy, FastLocate, AP auto location, UWB asset tracking; IoT on APs as BLE gateways). ThousandEyes: [thousandeyes.md](skills/vendor-matrix/cisco/thousandeyes.md) (Enterprise Agent on Catalyst switches, entitlement). Secure Client: [secure-client.md](skills/vendor-matrix/cisco/secure-client.md) (Network Access Manager EAP methods and EAP chaining, ISE Posture module behaviour, licences). ePBR: [nxos-epbr.md](skills/vendor-matrix/cisco/nxos-epbr.md). Firewall clustering: [secure-firewall.md](skills/vendor-matrix/cisco/secure-firewall.md) |
| Arista | [arista.md](skills/vendor-matrix/arista.md) | EOS/SysDB, CloudVision, Broadcom merchant silicon, low-latency (7130) |
| HPE (incl. Juniper) | [hpe/hpe.md](skills/vendor-matrix/hpe/hpe.md) | Hub: HPE Aruba Networking product lines (AOS-CX, AOS-S) and HPE Juniper Networking (EX, QFX, PTX, MX; Junos/Junos Evolved, JVDs, Mist AI, MX vs PTX), VSGs, doc sources and how to fetch them (Juniper EOL list, hardware guides, Pathfinder). Aruba campus switches: [aruba-campus-switch.md](skills/vendor-matrix/hpe/aruba-campus-switch.md) (series on sale and generations: chassis, enterprise fixed, industrial; NetConductor fabric personas; group-based policy and user-based tunneling limits per series; security: client scale, port modes, critical and cached roles, RadSec, MACsec per model, first-hop security; application recognition scale, QoS trust defaults per series, queues and buffers; IP-SLA). Aruba campus WLAN: [aruba-campus-wlan.md](skills/vendor-matrix/hpe/aruba-campus-wlan.md) (9000/9100/9200 gateways and virtual Mobility Controller, AOS-10 and AOS-8 trains, Instant AP-hosted controller, Wi-Fi 7 and Wi-Fi 6 APs by group and rate class with uplink and PoE; AOS-10 gateway clusters, failover and behaviour without Central, forwarding, roaming, policy, RF, power saving, location, IoT; security: RADIUS and CoA per forwarding mode, WPA3 modes, MPSK, DPP (Wi-Fi Easy Connect), AirGroup (mDNS/SSDP service discovery), RAPIDS, gateway IDS/IPS; DSCP to Wi-Fi class defaults, UCC, Dynamic Application Prioritization). Aruba campus solution: [aruba-campus-solution.md](skills/vendor-matrix/hpe/aruba-campus-solution.md) (business model: where Central runs, distributed fabric vs. user-based tunneling and their tiers, services per subscription; components; LAN: fabric designs and roles by level, virtual networks, where policy is enforced, data center handoff; WLAN: control model, tunnelled and bridged WLANs in the fabric, roaming, policy, location, IoT; NAC: ClearPass vs. Central NAC; Security.1 to Security.9 across products, NAC outage, third-party NAC; transits between sites; application experience: defaults to change, class model; O&M and what keeps working in an outage; site models, fabric and gateway cluster scale, design limits). Central: [aruba-central.md](skills/vendor-matrix/hpe/aruba-central.md) (cloud, On-Premises 3.x and 2.x compared; regions, servers, scale per cluster size and the features small clusters lack, latency, disaster recovery, Foundation and Advanced subscriptions, switch classes, expiry, offline licensing; fabric workflow in Classic Central, policy model; Central NAC tiers, limits, Wi-Fi Easy Connect, Air Pass (Passpoint, OpenRoaming) and third-party devices, Client Insights, behaviour detection (Network Detection insights, 30-day baseline, IoT NDR, IoT Policy Optimization); application recognition and health, zero-touch onboarding in the cloud and on premises, monitoring, data collection, AI assistant (Copilot, Agentic Mesh)). ClearPass: [aruba-clearpass.md](skills/vendor-matrix/hpe/aruba-clearpass.md) (6.14: cluster roles, appliances and virtual sizes, scale, latency, high availability, licences, enforcement methods, profiler and conflict detection, OnGuard posture, guest and Onboard, event-based containment). User Experience Insight: [aruba-uxi.md](skills/vendor-matrix/hpe/aruba-uxi.md) (sensors and agents, placement, subscriptions, tests, results in Central). Juniper EX campus switches: [juniper-campus-switch.md](skills/vendor-matrix/hpe/juniper-campus-switch.md) (series on sale incl. end-of-life announced, lifecycle generations; EX9200 chassis, fixed and EX4100-H industrial ladders; Mist campus fabric roles; feature gates from Feature Explorer with Flex licence tiers; group-based policy and ZTIS per series: first release, tag sources, limits; security: 802.1X port modes, server-fail choices incl. voice, access point and switch as supplicant, MACsec per series, first-hop security in Mist and in a fabric; QoS: Junos defaults, the Mist QoS classes and queues, DSCP in VXLAN; flow export). Juniper Mist campus WLAN: [juniper-campus-wlan.md](skills/vendor-matrix/hpe/juniper-campus-wlan.md) (Mist cloud without a controller, Mist Edge tunnel appliances, Wi-Fi 7 and Wi-Fi 6 APs by group and rate class with uplink and PoE, AP-723H dual platform; Mist Edge clusters, sizing and failover times; forwarding per WLAN or VLAN; roaming and key sharing; WxLAN rules; RRM; power saving; vBLE, tag and UWB location; Zigbee locks and shelf labels; Bonjour gateway; security: RADIUS and CoA, guest portals, WPA3 modes, MPSK local/RADIUS/cloud, rogue and honeypot detection; application list, DSCP to Wi-Fi class, Override QoS, rate limits). Juniper campus solution: [juniper-campus-solution.md](skills/vendor-matrix/hpe/juniper-campus-solution.md) (business model: cloud only, fabric type (EVPN multihoming, core-distribution CRB/ERB, IP Clos) and the licence tier it needs, ZTIS, how each service is bought; components; feature names; LAN: overlay per fabric type, roles by level, VRFs, group-based policy and ZTIS (UAP) compared, data center handoff; WLAN: when to take a Mist Edge, connecting it to a fabric, roaming, WxLAN against group rules; NAC: Access Assurance vs. a RADIUS server of your own, rollout; Security.1 to Security.9 across products, IoT discovery and threat detection with SRX and ATP Cloud, NAC outage, third-party NAC; joining sites; application experience: class model, priority users; O&M: onboarding, monitoring, Marvis, what works in an outage; site choice, tested fabric scale, design limits). HPE Mist: [juniper-mist.md](skills/vendor-matrix/hpe/juniper-mist.md) (cloud regions, firewall ports, configuration persistence and what works without the cloud, subscriptions and what they count, switch bundles, Flex Standard/Advanced/Premium tiers, switch classes, expiry; campus fabric workflow, location services, switch policy rules and their defaults; onboarding, service levels (SLE), Marvis Minis tests, captures, Marvis assistant, self-driving actions and their defaults, MCP server). Access Assurance: [juniper-access-assurance.md](skills/vendor-matrix/hpe/juniper-access-assurance.md) (cloud NAC: Auth Proxy for third-party devices, Site Survivability, Standard and Advanced per-client subscriptions; auth policy rules and Dry Run; EAP methods, Onboard CA and SCEP, OCSP; compliance from Intune, Jamf, Workspace ONE, SOTI and CrowdStrike; PSK and NAC portals; eduroam and OpenRoaming; Palo Alto and SRX user data) |
| Huawei | [huawei/huawei.md](skills/vendor-matrix/huawei/huawei.md) | Hub: product lines by domain, VRP, iMaster NCE, doc sources; links to [cloudfabric.md](skills/vendor-matrix/huawei/cloudfabric.md) (NCE-Fabric, Digital Map, DCI) [cloudengine.md](skills/vendor-matrix/huawei/cloudengine.md) (device capability, V300, SAN vs. standard feature differences, DPCF licensing, XH9000/XH8000 Rail Group, NPLB-ER and M-LAG Lite), [digital-map.md](skills/vendor-matrix/huawei/digital-map.md) (data sources, basic navigation data), [digital-map-driver.md](skills/vendor-matrix/huawei/digital-map-driver.md) (driver package layout, JSON structure, collector capability, device mapping list), [digital-map-runbook.md](skills/vendor-matrix/huawei/digital-map-runbook.md) (Runbook: action packages, Smart CLI templates, dry run and rollback limits, VPC action prerequisites, runbook APIs), [campus-switch.md](skills/vendor-matrix/huawei/campus-switch.md) (CloudEngine S campus switches: model naming, enterprise/industrial/chassis level ladders, feature gates per series; free mobility and policy association per series; security: 802.1X/MAC/Portal access modes and bypass, terminal identification, unauthorized access prevention (rogue hub, router, Wi-Fi sharing), MACsec ports per series, first-hop security limits in VXLAN and M-LAG, SmartAD anomaly detection for dumb endpoints; application recognition, iPCA 2.0, iFlow and AQM per series, DSCP trust and VXLAN outer DSCP defaults, queues and network slices), [campus-wlan.md](skills/vendor-matrix/huawei/campus-wlan.md) (AirEngine controllers, high availability (VRRP and dual-link hot standby, cold backup, N+1), Wi-Fi 7 and Wi-Fi 6 APs by group and rate class with uplink and PoE, zero-roaming systems; V600 and V200 kept apart: tunnel and direct forwarding with service survival, roaming (mobility groups, 802.11r, smart, AI, ASFN), wireless policy enforcement, radio calibration and iCSSR, power saving, location, IoT; security: WPA3/OWE/PPSK/DPSK/RPSK, bypass and backup SSID, AP as 802.1X client, AP uplink MACsec, WIDS and containment, AP terminal identification, switch-side detection limits behind APs, Wi-Fi Shield PHY protection with its WAC and Secure Campus AP licences; QoS: application recognition on AP or WAC, default UP and DSCP mapping and its fix for voice, multimedia scheduling, VIP FastPass), [campus-solution.md](skills/vendor-matrix/huawei/campus-solution.md) (CloudCampus solution: N1 and a-la-carte business model, components, VXLAN fabric types and roles by level, virtual networks, free mobility enforcement and how groups travel, egress to the data center, WLAN control model and fabric wireless, NAC and Security across products, application experience (class model, defaults to change), O&M (which tool answers what), site models by client count, fabric scale, design limits), [nce-campus.md](skills/vendor-matrix/huawei/nce-campus.md) (iMaster NCE-Campus: platforms, scale per deployment size, latency, high availability and disaster recovery; fabric automation (underlay, BGP EVPN, resource pools) and virtual network gateway modes; licence business models by deployment, N1 packages and the function items that gate security, CampusInsight boundary; zero-touch onboarding (DHCP option 148, PnP VLAN, registration query center, ESN-free), application policy tools, monitoring, packet capture, which logs go where; NAC: authentication components, policy matrix, IP-Group, Cisco ISE over pxGrid; security: authentication methods, RadSec and bypass, posture and MDM, guest and Boarding, client identification and anti-spoofing, unauthorized client handling, automatic blocking, Wi-Fi Shield licence, SmartAD deployment and handling), [campusinsight.md](skills/vendor-matrix/huawei/campusinsight.md) (iMaster NCE-CampusInsight analyzer: how devices report to it, scale per node with the separate limit for application analysis, latency, cluster and two-site recovery, licence packages against N1, radio calibration and Wi-Fi optimization agent, health scores, issues, client journey, iPCA 2.0 vs. iFlow vs. AQM, Packet Event, AI assistant (Network O&M Copilot on NetMaster)), [hisec-endpoint.md](skills/vendor-matrix/huawei/hisec-endpoint.md) (HiSec Endpoint agent and server for the campus: systems, scale, latency, 802.1X client methods and its WPA2 limit, compliance checks, isolation), [nof-plus.md](skills/vendor-matrix/huawei/nof-plus.md) (Stellar AI Fabric intelligent lossless storage network: iNOF, RPFR/DPFR, intra-city lossless, three-site convergence), [hisecengine-usg.md](skills/vendor-matrix/huawei/hisecengine-usg.md) (USG6000F/G firewalls: hot standby, inter-DC cluster, zero trust (ZTNA) SDP gateway), [antiddos.md](skills/vendor-matrix/huawei/antiddos.md) (AntiDDoS1905/1908 models, in-line vs. off-line, SecoManager device linkage and Diversion Accelerate, diversion and injection methods, blackholes, FlowSpec), [enterprise-wireless.md](skills/vendor-matrix/huawei/enterprise-wireless.md) (enterprise wireless core: eLTE Industry Solution 6.0 parts, eCNS290 vs. UEN, eLTE security functions and core security zones), and [xinghe-security.md](skills/vendor-matrix/huawei/xinghe-security.md) (Xinghe AI Network Security Solution: DC border Anti-DDoS placement, SecoManager scale and version lock; zero trust components and constraints) |
| Extreme Networks | [extreme-networks/extreme-networks.md](skills/vendor-matrix/extreme-networks/extreme-networks.md) | Hub: Switch Engine / Fabric Engine (VOSS/SPBm), SLX-OS, Extreme ONE OS, ExtremeCloud IQ, Extreme Fabric, doc sources and how to fetch them. Campus switches: [campus-switch.md](skills/vendor-matrix/extreme-networks/campus-switch.md) (series on sale and product families, incl. ExtremeXOS, VSP, ISW, SLX and 8000 data center series). Campus WLAN: [campus-wlan.md](skills/vendor-matrix/extreme-networks/campus-wlan.md) (IQ Controller on UCP and virtual appliances, IQ Engine and IQ Controller trains, Wi-Fi 7 and Wi-Fi 6 APs by group and rate class with uplink and PoE) |
| Cato Networks | [cato.md](skills/vendor-matrix/cato.md) | SASE/SSE tiers, backbone and PoPs, Socket/vSocket, link SLA and redundancy |
| IBM | [ibm.md](skills/vendor-matrix/ibm.md) | QRadar QFlow collection, application identification, flow correlation |
| Netis | [netis.md](skills/vendor-matrix/netis.md) | NPM, packet/service observability, BPC/wire-data APM, Netis 42 |
| Dynatrace | [dynatrace.md](skills/vendor-matrix/dynatrace.md) | Host-agent and instrumented APM, OpenTelemetry paths, RUM correlation |
| NETSCOUT | [netscout.md](skills/vendor-matrix/netscout.md) | nGeniusONE network-derived APM, packet-collection architecture; Arbor DDoS protection (Sightline flow detection, TMS scrubbing, AED inline) |
| Radware | [radware.md](skills/vendor-matrix/radware.md) | DefensePro / DefensePro X detection and mitigation, deployment modes, latency and signature time, clean-throughput licences; DefenseFlow BGP/FlowSpec diversion and HA; inline vs. out-of-path positioning |
| A10 Networks | [a10.md](skills/vendor-matrix/a10.md) | A10 Defend DDoS suite: Detector (flow-based), Mitigator (zones, escalation, scale), Orchestrator; proactive, reactive and detection-only modes; Thunder TPS asymmetric/symmetric modes and GRE return |

### 4. Fetch RFCs and IETF drafts

When a design claim hinges on a specific RFC or draft (normative behavior,
MUST/SHOULD language, standards-track vs. draft status), use `doc-fetcher`'s
`fetch_rfc` / `fetch_draft` / `search_ietf` (see [mcp/doc-fetcher/](mcp/doc-fetcher/))
instead of relying on memory. RFC numbers and draft status are cheap to get wrong from
recall and cheap to verify live.

### 5. Fetch current vendor documentation

When a claim depends on specifics that go beyond what
[skills/vendor-matrix/](skills/vendor-matrix/) captures, or that may have changed (port
speeds/counts, ASIC buffer size, feature support matrix, licensing tier), pull the
vendor's own current documentation.

| Resource type | Tool | Notes |
|---|---|---|
| **Known URL** (HTML page) | `mcp-server-fetch` `fetch` | Preferred. Handles HTML→markdown, robots.txt, redirects. No per-query cost. |
| **Unknown URL** (need to discover) | `doc-fetcher` `search_web` | Discovery only (Brave Search, has a quota). Fetch the result URLs with `mcp-server-fetch` — never rely on snippets alone. |
| **PDF, JavaScript-rendered page, or a site that blocks `mcp-server-fetch`** | `doc-fetcher` `fetch_doc` | Loads the URL in a local headless Chrome when one is available (plain HTTP GET otherwise), so it gets through sites that refuse non-browser clients, such as www.hpe.com. Slower; use it when `mcp-server-fetch` can't handle the format or the site. |
| **IETF RFC/draft** | `doc-fetcher` `fetch_rfc` / `fetch_draft` / `search_ietf` | See step 4. |
| **HPE (Aruba) QuickSpecs or end-of-life notices** | `doc-fetcher` `hpe_search_quickspecs` / `hpe_quickspecs` / `hpe_eol_notices` / `hpe_eol_notice` | Need a local Chrome. See [hpe.md](skills/vendor-matrix/hpe/hpe.md#sources-and-references). |
| **Cisco data sheets (as Cisco's own PDF, with dates)** | `doc-fetcher` `cisco_datasheets` / `cisco_support_series` | Need a local Chrome. Give the category and series slugs from the support URL; the tool tries the PDF path first and the series and category pages only when needed. |
| **HPE AOS-CX software guides (CLI, Fundamentals, L2 Bridging, Security, VSX, ...)** | `doc-fetcher` `hpe_aoscx_guide_search` / `hpe_aoscx_guide_topic` | HTML edition, newest release first. Need a local Chrome. See [hpe.md](skills/vendor-matrix/hpe/hpe.md#aos-cx-software-guides). |
| **Huawei product documentation** | Local HedEx library | Do not fetch or search the web for it: it requires login. Read the library the user supplied; if the needed library is missing, ask the user. See [Sources and references](skills/vendor-matrix/huawei/huawei.md#sources-and-references). |

### 6. Design output

State assumptions explicitly: scale (endpoint/port count, east-west vs north-south
ratio), oversubscription tolerance, resiliency target (N+1 vs N+2, dual-homing),
budget/licensing constraints. The `skills/` files describe the design space, not a
specific customer's constraints — ask if they're not given and materially change
the recommendation.

When a design needs a topology figure (read, edit, or create), first apply
[docs/network-topology-figures.md](docs/network-topology-figures.md), then the
implementation adapter [plugins/drawio-mcp.md](plugins/drawio-mcp.md).

## Boundaries

- `doc-fetcher` is pure retrieval (fetch and normalize to text). Design judgment
  stays in this skill's prose, not in the tool. It has no write path — this repo
  targets solution design, not Day-2 operations. Anything that would touch a live
  device belongs in a different tool/repo.

## Repo layout

`skills/` holds the library (`pocs/`, `scenarios/`, `techniques/`, `vendor-matrix/`).
`docs/` holds on-demand guidance, `mcp/doc-fetcher/` the retrieval tool, `tools/` the
draw.io validators, and `plugins/` the draw.io submodule and workflow.

## Agent behavior

### MCP server bootstrap

When this skill is loaded, read `.mcp.json` and verify every listed MCP server is
installed and reachable. If the agent has no MCP support, say so, skip live retrieval,
and work from the library. Otherwise, for each server that isn't available:

1. Attempt to install it (e.g., `npm install` in the server's directory, or
   `uv tool install` for Python-based servers), then re-verify its tools.
2. If installation fails, tell the user which server failed and what was attempted —
   do not silently skip the fetch step.

**Do not update dependencies.** Never run `npm update`, `pip install --upgrade`, or any
command that modifies `package-lock.json`, `pnpm-lock.yaml`, `Pipfile`, `Cargo.lock`, or
equivalent files. Only install servers missing from `.mcp.json`.

### Minimizing manual intervention

- **No pagers, no prompts.** Every git command must bypass interactive pagers and
  confirmations: use `git --no-pager` (or set `GIT_PAGER=cat`), and pipe to `cat` or a
  file when a tool lacks that option. Never issue a command that pauses for user input.
- **No heredocs, herestrings, or interactive shell constructs.** Shell commands run
  programmatically — `<<EOF`, `<<<`, and anything that prompts for continuation
  (`dquote>`, `heredoc>`, `quote>`) will freeze the terminal. Use your file-writing tool
  and reference the file path, or pipe short content via `printf` or `echo`.
- **Write back immediately.** After every external fetch (RFC, draft, vendor doc, web
  search result), write the new fact into the matching skill file before proposing the
  design. **Keep changes uncommitted** — the user reviews and commits.
- **List changes on startup.** At the beginning of each session, run `git diff --stat`
  to show uncommitted changes from prior sessions. Open the full diff only if needed.
- **Don't ask what you can infer.** Extract implied constraints (scale, vendor,
  topology) from the request first. Only prompt when a missing parameter materially
  changes the recommendation, as a single consolidated question.
- **One turn, one deliverable.** Answer a design question completely (rationale, vendor
  recommendation if applicable, citations) in a single response unless the user
  explicitly asks for iteration.

### Branch policy

- **Never commit to `main`.** The `main` branch is protected — only the repo
  maintainer merges into it (via PR or locally), never the agent.
- The agent works on a branch named by the `BRANCH_NAME` variable in `.env`.
- **If `BRANCH_NAME` is unset or empty**, generate a UUID, write the first 8 hex
  characters to `.env` as `BRANCH_NAME=agents/<short-uuid>`, and reload the env.
- Ensure the branch exists locally: `git checkout -b "$BRANCH_NAME"` if it doesn't.
- Before each session, sync from main: `git fetch origin && git merge origin/main`
  (or rebase).

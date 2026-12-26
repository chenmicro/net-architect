# Cisco Secure Network Analytics

**Scope: Cisco Secure Network Analytics (SNA, formerly Stealthwatch) as the flow analytics of
a Cisco campus, as documented for release 7.6.1, checked Dec. 12, 2026.** SNA is on sale
(support page status Available) [1], and 7.6.1 is the newest release in its version matrix
[2]. It analyses flow telemetry (NetFlow and IPFIX) from the network for behaviour and
threats. In the [Cisco campus solution](catalyst-campus-solution.md) it identifies users and devices
behind the flows through [Cisco ISE](ise.md), and has ISE quarantine an endpoint. It is sold
and run apart from the network and from ISE. The file follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files); see the
[Cisco hub](cisco.md) for other product lines.

Left out: SNA's detections and their tuning, the Data Store sizing, Security Analytics and
Logging, the Network Visibility Module and Zeek telemetry beyond their licence effect, and
the cloud service (Secure Cloud Analytics).

## How it attaches to the network

- **Appliances.** A managed system is made of a Manager (formerly Stealthwatch Management
  Console), Flow Collectors, optional Flow Sensors, optional Data Store data nodes and UDP
  Directors, as hardware or Virtual Edition appliances [3].
- **Telemetry.** NetFlow from the network devices is the base telemetry, to which Network
  Visibility Module, Zeek and Security Analytics and Logging telemetry can be added [5].
- **ISE.** The Manager connects to ISE's pxGrid as a client, with a client certificate. Cisco
  recommends issuing that certificate from the ISE internal CA, and the Manager trusts the
  CA that signed ISE's pxGrid certificate. The ISE administrator approves the client on
  ISE's pxGrid Services page [4].

## Platforms

Hardware appliances supported by 7.6.1 [2]:
- **Manager:** 2210 (UCS M5), 2300 (M6) and 2400 (M8).
- **Flow Collector:** 4210 and 5210 (M5), 4300 (M6) and 4400 (M8). The 4200 and 5200 (M4)
  stop at 7.5.0.

The M6 appliances have an end-of-sale announcement (July 31, 2026) [1]. Every appliance
also exists as a Virtual Edition [3].

## Licensing

SNA uses Smart Software Licensing [5]:
- **What is licensed.** The Manager, Flow Collector, Flow Sensor and UDP Director Virtual
  Editions, the threat feed, and the flow rate (flows per second, FPS) [5].
- **What counts toward the flow rate.** NetFlow, Network Visibility Module telemetry (no
  separate endpoint licence from 7.5.1) and, from 7.5.3, Zeek and Security Analytics and
  Logging telemetry [5].
- **Evaluation.** 90 days; when it expires unregistered, flow collection stops and the UDP
  Director stops forwarding [5].

SNA is not part of the Cisco networking subscriptions. The ISE features it uses have their
own ISE licences: ANC and pxGrid need ISE Advantage ([ise.md](ise.md#licensing)).

## Security

### Endpoint identification

What SNA takes from ISE (7.5.3 guide) [4]. ISE's own profiling is in
[ise.md](ise.md#endpoint-identification).

- **Integration options per ISE cluster:**
  - *Sessions*: user session updates with the user name, the endpoint's MAC address, its
    device profile and its security group. SNA adds them to flows and to the Manager's user
    and session reports.
  - *Machine sessions*: machine authentications as well as user ones.
  - *Static SGT classification*: IP-to-SGT bindings that are not tied to an authentication
    (set on ISE, on an access device, or learned over SXP). They fill in a flow's group
    when no session matches its IP address.
  - *Adaptive Network Control* (see below).
- **ISE-PIC.** With the passive identity connector instead of full ISE, only session updates
  are available.
- **Host groups.** The host group automation service builds SNA host groups from the active
  endpoints of one ISE cluster, on a schedule. It creates and updates groups but never
  deletes them, and does not run on a secondary Manager.
- **Scale.** By default a Flow Collector holds 524,288 active ISE sessions with 16 to 128 GB
  of RAM, and 2,097,152 with more; beyond that it needs a change made by Cisco support.
- **Failover.** For a Manager failover pair, each Manager gets its own ISE client
  certificate and client name, with matching pxGrid nodes and integration options.

### Threat containment

- **ANC from SNA.** With the Adaptive Network Control option on, an SNA user applies an ISE
  ANC policy to an endpoint, and ISE changes its access according to its authorization
  policy [4]. The ANC actions and the CoA each one sends are in
  [ise.md](ise.md#threat-containment).

## Open items

- **ISE guide release.** The newest SNA ISE configuration guide is for 7.5.3 (Aug. 20, 2025)
  [4]; no 7.6 edition was found on the support page [1]. Its requirement that ISE use TLS
  1.3 for administrator HTTPS on port 443 [4] needs checking against ISE 3.5, where TLS 1.3
  is off by default ([ise.md](ise.md#endpoint-authentication)).
- **Release notes.** The 7.6.1 release notes were not found at the usual document path; the
  release is taken from the version matrix [2].
- **Licensing guide.** The newest Smart Software Licensing guide on the support page is for
  7.5.3 [5].

## References

[1] "Cisco Secure Network Analytics," support page, Cisco, page dated Jul. 13, 2026. [Online]. Available: https://www.cisco.com/c/en/us/support/security/stealthwatch/series.html (accessed 2026-12-12). Verification: page header ("Status: Available", series release date Apr. 5, 2016); "End-of-Sale and End-of-Life Announcement for the Cisco UCS M6 based Hardware Appliances for Secure Network Analytics" (Jul. 31, 2026); the list of configuration guides (the ISE and ISE-PIC Configuration Guide stops at v7.5.3). Rendered with headless Chrome.

[2] "Cisco Secure Network Analytics Hardware and Software Version Support Matrix," Cisco, PDF modified Oct. 1, 2026. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/security/stealthwatch/7_6_1_Hardware_Software_Matrix_DV_1_0.pdf (accessed 2026-12-12). Verification: Manager and Flow Collector tables (columns v7.4.1 to v7.6.1).

[3] "Cisco Secure Network Analytics System Configuration Guide 7.6.1," Cisco, PDF modified Oct. 5, 2026. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/security/stealthwatch/system_installation_configuration/7_6_1_System_Configuration_Guide_DV_1_1.pdf (accessed 2026-12-12). Verification: "Introduction", "Overview" (Manager, Data Node, Flow Collector, Flow Sensor, UDP Director, hardware and Virtual Edition); "Installation Requirements".

[4] "Cisco Secure Network Analytics ISE and ISE-PIC Configuration Guide 7.5.3," Cisco, version 1_0, Aug. 20, 2025. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/security/stealthwatch/ISE/7_5_3_ISE_Configuration_Guide_DV_1_0.pdf (accessed 2026-12-12). Verification: "Requirements" (TLS 1.3 for ISE administrator HTTPS); "Certificate Requirements"; "Deploying Certificates" (ISE internal CA recommended); "Select Integration Options" (ISE or ISE-PIC; Adaptive Network Control, Static SGT Classification, Sessions, machine authentications); "Approve pxGrid in ISE or ISE-PIC"; "Configuring ISE Integration Failover"; "Configuring and Managing Host Group Automation" (not on a secondary Manager, no automatic deletion); "Adjusting Secure Network Analytics Configuration to Support Scaled ISE Deployment" (524,288 and 2,097,152 sessions).

[5] "Cisco Secure Network Analytics Smart Software Licensing Guide v7.5.3," Cisco, PDF modified Jul. 28, 2025. [Online]. Available: https://www.cisco.com/c/dam/en/us/td/docs/security/stealthwatch/license/7_5_3_Smart_Software_Licensing_Guide_DV_1_0.pdf (accessed 2026-12-12). Verification: "Introduction" (licence types: Virtual Edition appliances, Threat Feed, Flow Rate (FPS); NVM in FPS from 7.5.1, Zeek and SAL from 7.5.3); "Evaluation Mode" (90 days, flow collection stops).

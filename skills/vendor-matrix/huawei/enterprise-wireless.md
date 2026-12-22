# Huawei Enterprise Wireless Core (eLTE, eCNS, UEN)

**Scope: the eLTE Industry Solution 6.0 (3GPP) V100R006C00 [1], the UEN 25.1.0 core [2] and the eCNS290
V100R005C30 core [3].** This file holds what those libraries state about the private-network mobile core of
Huawei's enterprise wireless (eLTE broadband trunking) solution: its parts, the two core products, and their
security functions. See the [Huawei hub](huawei.md) for other product lines and for how Huawei documents are
cited.

## Solution parts

The eLTE Industry Solution 6.0 is an LTE-based broadband trunking system: core network, base stations,
service servers, NMS and terminals [1]:

| Part | Products | Role |
|---|---|---|
| Terminals | EP682, EP821, EP822 handhelds; eA680 broadband access terminal; EV751 vehicle station; tAPP810 terminal software | Trunking voice, messaging, video; broadband data |
| Base station | BBU3910 / BBU5900 with RRUs (such as RRU3952) | eNodeB |
| Core network | eCore / UEN | Subscription data, authentication, mobility and gateway management, multicast services |
| Multicast control | eSE620X vESS / vESS | MCE and BM-SC functions |
| Dispatching | eAPP610 (eMDC); eDC610 dispatching console; eMRS620 recording | Controls services and processes media flows; console for voice, video, SMS, MMS, GIS |
| SIP core | eSSC690 | SIP proxy in 3GPP networking mode |
| Terminal control | eUDC660 | User registration and service control; terminal, IMEI, peripheral and application management |
| NMS | eOMC910 | Terminals and eAPP servers |
| NMS | MAE-Access | Base stations and core networks |

A third-party NTP server (BITS clock) is mandatory for 3GPP trunking [1].

## eCNS290 and UEN

Both are Huawei private-network cores, and the solution lists both as its core network option ("eCore/UEN")
[1]. They differ as follows:

| | eCNS290 [3] | UEN [2] |
|---|---|---|
| Positioning | Switching gateway of the wireless trunking system, built on NFV | Simplified 5GC product for enterprise markets |
| Functions | vUSN (MME), vUGW (S-GW, P-GW, Trunk-GW) and vTSN (trunking server); vTSN not deployed in the broadband access scenario | 4G NFs (MME, S-GW, P-GW, PCRF, HSS) and 5G NFs (AMF, SMF, UPF, UDM, AUSF, PCF) in one product |
| Trunking | B-TrunC broadband trunking: the vTSN and vUGW / vUSN reach the eMDC over the Huawei-defined Tx-c and Tx-u interfaces | 3GPP trunking function, MBMS-based (MME, MBMS-GW) |
| Platform | FusionSphere OpenStack on an E9000H-4 chassis with two CE6881 switches; MAE-CN as VNFM | 2U or 4U blade servers (E9000H-2 / E9000H-4 [4]), or a card server in a base station BBU for IOPS |
| O&M | Configuration, fault, performance, tracing, software, log and security management | Local OM Portal; reports to and is managed from MAE |
| Redundancy | — | Two UENs, active and standby (2U / 4U only) |

The eCNS290 library lists LTE core interfaces only: S1-MME, S1-U, S5/S8, S11, SGi, Gx, S13 (to the eUDC),
S6a, S10, plus the trunking interfaces Tx-c, Tx-u, Rx and Tm1–Tm3 [3]. The UEN 4U platform carries up to
20,000 users and 20 Gbit/s [4].

Software versions the solution requires for its Security feature: DBS3900 eLTE V100R021C10SPC150; eCore x86
V100R019C60SPC100+SPH166 or TCE V100R021C50SPC200+SPH218; UEN 25.1.0+25.1.0.1 [1].

## Security functions

eLTE Industry Solution 6.0 Security feature [1]:

- **Authentication** (terminal and eCore / UEN): stops unauthorized users joining and stops terminals
  attaching to unknown networks. No licence.
- **Air-interface data encryption** (terminal and eNodeB) and **integrity protection** of NAS and RRC
  signalling (terminal, eNodeB, eCore / UEN): basic base-station software, no licence.
- **IPsec for the eNodeB:** needs a security gateway that supports IPsec VPN. No licence.
- **O&M plane:** eOMC910 and MAE-Access talk to the network elements over security protocols by default.
- **Access control:** bindings between devices behind a CPE and their MAC addresses, and between terminal
  IMSIs and IMEIs; ACL rules on the core.
- **Terminal non-interworking:** a precise route on the core's SGi interface stops terminals reaching each
  other.
- **Attack surface and floods:** unnecessary ports disabled; flood attack defence and personal-data
  anonymization can be enabled on the eNodeB and core.

Both core libraries recommend security zones separated by firewalls:

- **UEN 25.1.0:** the UEN is the trusted zone; the (R)AN, campus networks and the Internet connected to it
  are untrusted, with firewalls between the two [2].
- **eCNS290:** network elements reachable from the Internet or the backhaul network go in a DMZ, management
  network elements in the trusted zone, and zones (and sub-zones) are separated by firewalls [3].

UEN 25.1.0 also lists per-interface countermeasures [2]:

- **S1-MME, N2:** DTLS.
- **OM:** HTTPS, SNMPv3 and SSH, with authentication and authorization for user and machine logins.
- **S1-U, N3, N6, SGi:** the GW-U / UPF detects and drops malformed packets; a firewall on N6 or SGi
  defends against attacks from enterprise application servers.

eCNS290 (eCore) interfaces support VLAN, VRF and ACL, not SSL or SSH, on Gn/Gp, Gi/SGi, Gy, Gx, Ga, S1-U,
S11 and S5/S8; the library gives no recommended deployment of these features [3].

## References

[1] "eLTE Industry Solution 6.0 Solution Product Documentation (3GPP)," Huawei, V100R006C00, Library Version
    04, May 8, 2026 (HedEx library EDOC1100425161). Verify in: Technical Description > Architecture; Feature
    Documentation > Security > Feature Description; > Application Scenarios; > Availability. Confirmed Dec. 22,
    2026.

[2] "UEN 25.1.0 Product Documentation," Huawei, 25.1.0, Library Version 02, Oct. 30, 2025 (HedEx library
    EDOC1100484369). Verify in: Getting Started > NF Description > UEN Product Description > Background and
    Challenges > Product Positioning; > Typical Networking > UEN (2U/4U); > Product Highlights; > Security;
    Deployment > Feature Guide > GW-U&UPF Feature Guide > GWFD-031400 3GPP Trunking Function > GWFD-031401 3GPP
    Trunking Function Feature Description; Getting Started > 5G Core Product Security > UEN Security
    Management Description > Network Layer Security > Security Zone Isolation. Confirmed Dec. 22, 2026.

[3] "eCNS290 Product Documentation," Huawei, V100R005C30, Library Version 05, Mar. 25, 2023 (HedEx library
    EDOC1100214282). Verify in: Product Overview > Technical Description > Product Overview and
    Features; > Product Functions > Operation and Maintenance; > Interfaces and Protocols; > Product
    Architecture > Physical Architecture, Logical Architecture; Product Overview > Security Description > vUSN/vUGW Security
    Description > Security Domain Isolation; > User Plane Security > Security Capabilities of Interfaces.
    Confirmed Dec. 22, 2026.

[4] "UEN (Unified Enterprise Node)," Huawei Enterprise. [Online]. Available:
    https://e.huawei.com/en/products/wireless/cloud-core/uen (accessed 2026-12-22). Verification:
    Specifications table (hardware platform, performance).

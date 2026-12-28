# FortiAuthenticator

**Scope: FortiAuthenticator 8.0.5 as the RADIUS server, certificate authority and guest portal of the
Fortinet campus**, checked Dec. 24, 2026. The file follows the product file layout of
[network-design.md](../../scenarios/network-design.md#product-files).

The solution is in [fortinet-campus-solution.md](fortinet-campus-solution.md#nac). Profiling and
checks of the endpoint are the work of [FortiNAC-F](fortinac.md). The mechanisms are in
[nac.md](../../techniques/nac.md); see the [Fortinet hub](fortinet.md) for other product lines. Left
out: VPN login, one-time passwords, SAML and OAuth for applications, and TACACS+.

**It answers logins; it is not a full NAC.** It has no profiling and no posture check. Its rules look
at the user, the certificate, the MAC address on a list, the time and the place [1].

**FortiOS 8.0 is not in its list.** The release notes for 8.0.5 name FortiOS 6.0 to 7.6 [2].
RADIUS itself is a standard, so 802.1X will probably work. Test it, and test single sign-on in
particular, which is Fortinet's own protocol.

## Deployment models

| Form | Status |
|---|---|
| Appliance | On sale |
| Virtual machine, perpetual or by subscription | On sale |
| FortiAuthenticator Cloud | **Off sale since Sep. 30, 2026**; support ends Sep. 30, 2027 or with the contract, whichever is later [3] |

- **Do not offer the cloud version,** although the data sheet of October 2026 still lists it [4].
  Fortinet names FortiIdentity Cloud as successor [3]. Its fitness for campus 802.1X was not
  studied.
- **A subscription VM must reach Fortinet's servers.** After 30 days without contact the licence is
  disabled and services stop [1]. For a closed network take the perpetual licence or an
  appliance.

## Platforms

| Model | Users included | Users at most |
|---|---|---|
| FAC-300G | 1,500 | 3,500 |
| FAC-800G | 8,000 | 18,000 |
| FAC-3000F | 40,000 | 240,000 |
| FAC-3000G, from the first quarter of 2027 | 40,000 | 1,000,000 |
| VM | From 100 | 1,000,000 and more |

Source: [5]; its product list gives other figures for the 3000 series in the description, against
its own limits table and the data sheet [4]. The VM runs on VMware, Hyper-V, KVM, Xen, Nutanix
and public clouds [4].

## Scale

Every limit follows from the number of licensed users [5]:

| Object | For each licensed user | At 1,500 users |
|---|---|---|
| RADIUS clients (switches, FortiGates) | 1/3 | 500 |
| Devices known by MAC address | 5 | 7,500 |
| User certificates | 5 | 7,500 |
| User groups | 1/5 | 300 |

- **Count the switches.** A subnet can be one client entry, but the messages that end a session need
  an entry for each address [1]. A campus with 300 switches and 500 users then needs 900
  licences, or the *Advanced* licence without a limit, which exists for the subscription VM and the
  3000 series [5].
- **RadSec:** at most 500 clients at the same time [1].

## High availability

| | Cluster | Load balancing |
|---|---|---|
| Units | Two, one active | A primary, itself also a cluster if wanted, and up to 30 more, from 8.0.4 [1] |
| Distance | One Layer 2 network, best a direct cable [1] | Any; over Layer 3 [1] |
| Takes over in | 30 to 180 seconds [1] | When the switch tries its second server |
| Copied | Everything | Users, groups, certificates, MAC devices, and by choice the RADIUS service; not single sign-on [1] |

- **For a campus, use load balancing for RADIUS:** the units can stand in two buildings, and the
  switches use one as second server. Fortinet's guide calls the mode intended for two-factor logins,
  because only part of the settings is copied [1]; the RADIUS service is among those that can be.
- **Guest portals and single sign-on** are not in the list of what is copied. Put the primary into a
  cluster if they must survive a failure.

## Licensing

- **Per user, by month.** Since 8.0.4 the count is every user with a successful login within 30 days,
  guests included [6]. MAC addresses, computers from Active Directory and pure certificate
  logins are shown but not enforced [6].
- **Too many users make logins fail at random.** After 30 days above 110 percent, one login in ten
  fails; above 120 percent two in ten, above 200 percent half [6]. It looks like a network
  fault. Watch the counter in the dashboard, or by SNMP.
- **Guests:** a hotel or campus with changing visitors needs licences for all visitors of a month, not
  of a day.
- **Second unit:**

| Form | The second unit needs |
|---|---|
| Appliance | A unit with the same licence and support |
| Perpetual VM | A second licence of the same size |
| Subscription VM | A second subscription, or the HA licence, listed for the fourth quarter of 2026 [5] |

## How policy reaches the network devices

By RADIUS attributes only; it writes nothing into the devices.

| Device | Attributes | Transport |
|---|---|---|
| FortiSwitch under a FortiGate | VLAN, `Fortinet-Group-Name`, `NAS-Filter-Rule` [7] | UDP, from the switch through the FortiGate [7] |
| FortiGate for wireless clients | The same [8] | UDP, or RadSec over TLS on TCP 2083 [9] |
| Other vendors | Their attributes; dictionaries can be loaded [1] | UDP or RadSec |

- **RadSec needs a client certificate on the FortiGate** since 8.0.3 [2]. Load its authority into
  FortiAuthenticator before an upgrade, or all wireless logins stop.
- **RadSec from a FortiSwitch** works for standalone switches only [10], and with FortiAuthenticator
  without accounting and change of authorization [11].
- **User names for the firewall** (*Fortinet Single Sign-On*): from Active Directory, RADIUS
  accounting, an agent in FortiClient, and FortiNAC [1]. Not needed for clients that log in by
  802.1X at the FortiGate that enforces the policy.

## Policy model

Since 8.0.5, a request passes two steps [1]:

1. **Policy and authentication profile.** The first policy that fits the RADIUS client, up to two
   RADIUS attributes and the kind of login. It names where users are looked up.
2. **Authorization profile.** An ordered list; the first rule whose conditions are all true decides.
   It accepts or refuses, and gives attributes. Conditions: user group, group of MAC addresses, group
   of RADIUS clients, realm, time, number of the user's devices, RADIUS attribute.

- **No match, no access** [1].
- **No test mode** is described. Use the monitor mode of the switch for the rollout
  ([campus-switch.md](campus-switch.md#endpoint-authentication)).
- **Upgrades** convert the older policies without change of behaviour [1]. Check them all the
  same.

## Security

This product's part of the solution's Security sections. What spans products is in
[fortinet-campus-solution.md](fortinet-campus-solution.md#security).

### Endpoint authentication

| Method | Support |
|---|---|
| EAP-TLS | Yes, by certificates bound to a user, or any valid one of a trusted authority [1] |
| PEAP with MSCHAPv2 | Yes; joins the domain and uses NTLM [1] |
| EAP-TTLS, EAP-GTC | Yes [1] |
| TEAP | From 8.0.2. Computer and user, each by certificate or MSCHAPv2; both must succeed if both are set [1] |
| MAC address | Yes, with wildcards for a maker; not inside PEAP [1], [2] |

- **Entra ID without a local directory:** EAP-TLS with certificates from Intune, by SCEP, and groups
  looked up in Entra ID, from 8.0.0 [1].
- **Trusted authority mode accepts every certificate of that authority.** Add a rule on groups, or use
  an authority for this purpose only.
- **Revocation:** by list or OCSP. OCSP is off by default and has a fixed limit of 3 seconds; *soft
  fail* accepts the certificate when the server is silent [1].
- **SHA-1 certificates** are not accepted [2]. Look for old phones and printers before moving
  from 6.5.

### Guest and BYOD onboarding

- **Guest portal:** self-registration, with approval by an administrator if wanted, social login,
  phone or mail check, terms only [1]. The FortiGate, a FortiAP or a Cisco controller redirects
  to it [1].
- **Do not build on *Guest Portals (beta)*,** the former FortiGuest functions: local users only and
  not with load balancing in 8.0.5 [1]. Use *Portals*.
- **Personal devices:** *Smart Connect* loads certificate and Wi-Fi settings on Windows, macOS, iOS,
  Android and Chromebooks [1]. EAP-TTLS profiles do not work for Windows [1].
- **Device registration:** a user can register devices in the portal; they are then known by MAC
  address [1].

### Infrastructure device authentication

It can sign certificates for access points and switches by SCEP [1]. FortiAP can fetch its
certificate that way ([campus-wlan.md](campus-wlan.md#infrastructure-device-authentication)).

### Threat containment

It has no part in detection. It can end a session by a RADIUS disconnect message, if that is turned on
for the RADIUS client [1].

## Open items

- **FortiOS 8.0**: not in the list of supported releases of 8.0.5. Ask Fortinet.
- **MAC addresses that log in over the limit**: shown and not enforced; Fortinet writes that it may
  enforce them later [6].

## References

[1] "FortiAuthenticator 8.0.5 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/administration-guide (accessed
    2026-12-24). Verification: "What's new in FortiAuthenticator"; "High availability";
    "Licensing"; "Portals" with "Captive portal policies"; "Smart Connect profiles"; "Guest
    portals (beta)"; "RADIUS service" ("Clients", "Policies", "RADSEC support", "Authentication
    profiles", "Authorization"); "Port-based network access control" ("Extensible Authentication
    Protocol", "Non-compliant devices"); "MAC devices"; "Fortinet Single Sign-On"; "SCEP".

[2] "FortiAuthenticator 8.0.5 Release Notes," Fortinet, Dec. 7, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/release-notes (accessed
    2026-12-24). Verification: "FortiOS support"; "Special notices" (PEAP-MAB, SHA-1, mutual
    authentication for RADSec).

[3] "FortiAuthenticator Cloud: End of Order Announcements," Fortinet Community. [Online].
    Available:
    https://community.fortinet.com/blogs-103/fortiauthenticator-cloud-end-of-order-announcements-228660
    (accessed 2026-12-24). Verification: "Product Life Cycle Milestones"; replacement table.

[4] "FortiAuthenticator Series," data sheet, Fortinet, FAC-DAT-R53-20261021, Oct. 21, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/FortiAuthenticator.pdf
    (accessed 2026-12-24). Verification: "Specifications" per model; "Subscription, Perpetual VM,
    and FortiAuthenticator Cloud"; "Order Information".

[5] "FortiAuthenticator," ordering guide, Fortinet, FAC-OG-R26-20261103, Nov. 3, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiauthenticator.pdf
    (accessed 2026-12-24). Verification: "Base and Upper Limit for HW Models"; "FortiAuthenticator
    Carrier/Advanced License"; "FortiAuthenticator Virtual Machine" (HA licence); "Maximum Values
    in Relation to License".

[6] "FortiAuthenticator 8.0.5 MAU Enforcement," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiauthenticator/8.0.5/monthly-active-usage-mau (accessed
    2026-12-24). Verification: "What is an active user under MAU?"; "How is MAU enforced"; "MAU HA
    handling"; "What is exempt from MAU enforcement"; "Monitoring".

[7] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "Introduction" (switches per model); "Zero-touch management";
    "FortiLink with HTTPS"; "VLAN pruning"; "Determining the network topology"; "FortiLink mode
    over a layer-3 network" with "Limitations"; "FortiSwitch VLANs over VXLAN"; "FortiSwitch
    stacking"; "MCLAG requirements"; "Configuring inter-VLAN routing offload"; "Multitenancy and
    VDOMs"; "Configuring the FortiSwitch NAC settings" (LAN segments); "Dynamic access control
    lists"; "Using an 802.1X user group in firewall policies"; "Blocking intra-VLAN traffic";
    "FortiLink secure fabric" with "Requirements and limitations"; "FortiSwitch network access
    control"; "FortiSwitch security policies" (802.1X, monitor mode, MAC move, CoA, "Detailed
    deployment notes"); "Configuring the DHCP server access list"; "Configuring dynamic ARP
    inspection (DAI)"; "Configuring STP BPDU guard"; "Dynamic MAC address learning";
    "Quarantines"; "Configuring QoS with managed FortiSwitch units" with "Configuring a voice QoS
    policy"; "Voice device detection"; "Configuring LLDP-MED settings"; "Creating a device policy"
    (QoS policy); "Using automatic network detection and configuration"; "Logging and monitoring"
    (logs, mirroring, SNMP, sFlow, flow tracking, Internal Hubs monitor); "Diagnostics and tools".

[8] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "How to increase the number of supported FortiAPs"; "How
    to implement multi-processing for large-scale FortiAP management"; "Configuring Wi-Fi 7
    Multi-Link Operation"; "FortiGate WiFi controller 1+1 fast failover example"; "CAPWAP hitless
    failover using FGCP"; the section on bridge mode access points during a controller outage;
    "Data channel security"; "CAPWAP" (frame size, bandwidth formula, offloading); "Configuring
    Layer 2 and Layer 3 roaming"; "Configuring dynamic user VLAN assignment"; "Configuring
    wireless NAC support"; "Advanced SSID options"; "Bridge mode security profiles";
    "Understanding Distributed Automatic Radio Resource Provisioning"; "Features for high-density
    deployments"; "Configuring Zero-Wait DFS"; "IoT services"; "Location-based services"; "Bonjour
    Profiles"; "WPA3 Security"; "MPSK profiles"; "Captive portal types"; "Configure dynamic
    redirect URLs from Cisco ISE"; "Enabling Beacon Protection"; "Configuring 802.1X supplicant on
    LAN" with "Media Access Control Security"; "Configuring EST and SCEP servers for CA requests";
    "RADIUS authentication survivability for 802.1X SSIDs"; "Enabling the manual quarantine of
    devices on FortiAP"; "RADIUS Change of Authorization (CoA) support"; "Wireless Intrusion
    Detection System"; "DHCP address enforcement"; "Suppressing phishing SSID"; "Wireless client
    authentication lockout"; "Monitoring rogue APs"; "Translating WiFi QoS WMM marking to DSCP
    values"; "QoS Profiles"; "Airtime fairness"; "Setting the Application Control feature";
    "Wireless network monitoring" (dashboard, clients, application usage for bridge mode, SNMP,
    temperatures, spectrum analysis); "Packet sniffer".

[9] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Virtual routing and forwarding" (VRFs and VDOMs per device) and "VPN
    configuration for BGP" (252 VRFs); "Route leaking between multiple VRFs"; "VXLAN with MP-BGP
    EVPN"; "EVPN support for VXLAN Anycast gateway and type-5 routing"; "Cisco Security Group Tag
    as policy matching criteria"; "Fortinet Security Fabric" (downstream FortiGates); "Configuring
    a RADSEC client"; "IoT detection service"; "Device detection"; interface option "Security
    Mode" (captive portal); automation "Actions" (Access Layer Quarantine, FortiClient Quarantine)
    and "Triggers" (Compromised Host); "Traffic shaping" (methods, policies, "DSCP matching and
    DSCP marking", "Interface-based traffic shaping with NP acceleration"); "Traffic shaping based
    on dynamic RADIUS VSAs"; "Using the packet capture tool"; "FortiView"; "Automation stitches";
    "FortiAI assistant and CLI Code Lab"; "SD-WAN" chapter: "SD-WAN members and zones"; "Control
    SD-WAN interface usage based on monthly traffic volume"; "Performance SLA overview"; "SD-WAN
    transition timers"; "SD-WAN health-check MTU awareness"; "FortiExtender integration with
    SD-WAN"; "SD-WAN rules" with "Strategy" and "Preserving session stability with
    SLA-Stickiness"; "Speed tests" and "Application performance and configuration" (licences);
    "ADVPN 2.0"; "Deprioritizing the hub-to-hub backbone"; "Self-healing and application
    protection"; "SD-WAN with FGCP HA"; "Interface-based traffic shaping on SD-WAN overlays";
    "peer-egress-shaping". Also "Default SD-WAN configuration on FortiGate models with two WAN
    ports"; "Routing changes"; "Fabric Overlay Orchestrator"; "Configure DSCP for IPsec tunnels";
    "IPsec VPN SA sync"; "IPsec VPN in an HA environment"; "FGSP".

[10] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: the row named in the text; "Layer 3: Requires Advanced
    Features License"; notes 5 (split ports), 6 (MACsec), 7 (access VLANs), 15 (DHCP snooping), 16
    (ACL in FortiLink mode), 19 (routing offload), 20 and 28 (HSR, PRP, MRP), 22 (PoE power) and
    23 (IGMP snooping). A check mark is standalone only, a chain link standalone and managed;
    "802.1X: RadSec (IPv4)"; "MACsec" rows; "FortiLink encryption"; DHCP snooping, ARP inspection
    and source guard rows; "Quality of Service" rows and note 18 (single QoS map); "sFlow", "Flow
    export"; "TDR".

[11] "FortiSwitchOS 8.0.2 Administration Guide: Standalone Mode," Fortinet, Dec. 4, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-administration-guide
    (accessed 2026-12-24). Verification: "VXLAN interfaces" (requirements list); "Using BGP EVPN
    with VXLAN"; "Configuring PoE in the CLI" (FS-M426E-FPOE note); MCLAG notes (two switches per
    peer group); "Using RadSec", "Using RadSec with FortiAuthenticator"; "Media Access Control
    security (MACsec)" (PSK and dynamic CAK modes); "QoS" with the list of models with
    differences, "Determining the egress queue", "Configuring FortiSwitch QoS" and "Configure CoS
    and DSCP markings".

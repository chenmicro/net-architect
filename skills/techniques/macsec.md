# MACsec

MAC Security encrypts and authenticates Ethernet frames on each link, between a host and its
access switch or between two switches. IEEE 802.1AE defines the frame protection (the SecY,
the SecTAG and the cipher suites). IEEE 802.1X defines the MACsec Key Agreement protocol
(MKA), which elects a key server and distributes the keys, with the root key coming from an
802.1X EAP exchange or a pre-shared key. In design work MACsec raises four questions: which
links are encrypted, where the keys come from, which cipher suite and MKA version both ends
share, and what the extra bytes and hop-by-hop decryption mean for the path. The 802.1X and
RADIUS side is in [nac.md](nac.md).

## Protection model

- **Hop by hop.** Each bridge port carries its own SecY, below the MAC relay, so a switch
  decrypts every frame it receives and protects it again on the egress port [1]. Every switch
  on the path therefore sees the frames in clear text. MACsec protects links; it does not
  provide end-to-end encryption.
- **What it guarantees.** A frame delivered at a member of a connectivity association (CA)
  was sent by a member of the same CA and was not altered. Optionally, there is no replay or
  out-of-bound delay, and nobody outside the CA can read the user data [1, §6.8].
- **What it does not hide.** The destination and source MAC addresses and the frame length
  stay visible to stations outside the CA [1, §6.8].
- **Connectivity association, secure channel, secure association** [1, §7.1]:
  - A **CA** is the set of ports that share keys. One SecY belongs to only one CA at a
    time, and all its channels use the same cipher suite, so changing the suite interrupts
    the CA.
  - A **secure channel (SC)** is one sender's unidirectional channel to the other members.
    It is identified by a 64-bit SCI: the sender's 48-bit MAC address plus a 16-bit port
    identifier.
  - A **secure association (SA)** is one key's lifetime within an SC, identified by the SCI
    plus a 2-bit association number (AN). The sender switches to the next SA once the key
    agreement says every receiver is ready. A receiver holds two SA keys per channel and
    accepts interleaved SAs for 0.5 s.
- **Controlled and uncontrolled ports.** The SecY presents a controlled port, which carries
  the protected data, and an uncontrolled port, over which the key agreement itself
  (EAPOL) runs [1, §9.4]. LLDP should use the secure (controlled) service [1, §11.6].

## Frame format

A MACsec frame keeps the MAC addresses. They are followed by the SecTAG, the secure data and
an ICV [1, §9.2–9.11]:

| Field | Length | Content |
|---|---|---|
| MACsec EtherType | 2 octets | `88-E5` |
| TCI and AN | 1 octet | Version 0; ES (SCI taken from the source address); SC (explicit SCI present); SCB (EPON); E (encrypted); C (changed text); 2-bit AN |
| SL | 1 octet | Secure-data length when below 48 octets, otherwise 0 |
| PN | 4 octets | Packet number; with XPN, the low 32 bits of a 64-bit PN |
| SCI | 0 or 8 octets | Optional; not needed on a point-to-point link where each side uses one transmit channel |
| Secure data | 1 or more octets | The user data, encrypted or in clear text |
| ICV | 8 to 16 octets | 16 octets for the GCM-AES suites; it also protects the MAC addresses and the SecTAG |

- **Overhead.** With the GCM-AES suites, MACsec adds 24 octets (SecTAG without SCI) or 32
  octets (with SCI) to every frame, from the field lengths above.
- **VLAN tag inside the protection.** On a VLAN-aware bridge port the SecY sits below VLAN
  tagging, so the 802.1Q tag and its priority travel inside the protected data and reach the
  peer unchanged [1, §10.7.17, §11.4].
- **Integrity only.** With E and C clear, the data stays readable and only the ICV is added,
  for example so that monitoring can see traffic it may not modify [1, §9.5].
- **Confidentiality offset.** The GCM-AES-128 and -256 suites can leave the first 0, 30 or 50
  octets of the user data unencrypted but integrity-protected. The offset exists for early
  hardware that had to inspect IP headers. The XPN suites do not support it
  [1, §10.7.25, §14.5].

## Cipher suites

| Suite | Identifier | Key | PN | Status [1, Table 14-1] |
|---|---|---|---|---|
| GCM-AES-128 | 00-80-C2-00-01-00-00-01 | 128-bit | 32-bit | Mandatory (default) |
| GCM-AES-256 | 00-80-C2-00-01-00-00-02 | 256-bit | 32-bit | Optional |
| GCM-AES-XPN-128 | 00-80-C2-00-01-00-00-03 | 128-bit | 64-bit | Optional |
| GCM-AES-XPN-256 | 00-80-C2-00-01-00-00-04 | 256-bit | 64-bit | Optional |

- **The IV and the PN.**
  - The non-XPN suites build the 96-bit IV from the SCI and the 32-bit PN.
  - The XPN suites use a 32-bit short SCI (SSCI) from the key agreement and a 64-bit PN.
  - In both cases a PN must never repeat under one key, so the PN running out forces a new
    key [1, §9.8, §14.5].
- **Why XPN at high speed.** A 32-bit PN allows about 4.3 × 10⁹ frames per key. At
  100 Gbit/s line rate with minimum-size frames (about 148.8 million frames per second), that
  lasts under 30 seconds. MKA starts a rekey when the PN reaches 0xC000 0000, three quarters
  of the range [2, §9.8], so short PNs mean very frequent rekeys on fast links.
- **Frame verification** [1, §10.6, §10.7.8, §10.7.17]:
  - `validateFrames` takes Strict, the default, which drops frames without a valid SecTAG;
    Check, which delivers invalid frames and counts them; Disabled; or Null.
  - `replayProtect` defaults to on. `replayWindow` defaults to 0, which means strict order.
  - `protectFrames` defaults to on.
  - Up to eight transmit SCs, one per traffic class, keep separate PN spaces for frames that
    can be reordered by priority (for example with frame preemption), so the replay window
    can stay small.

## MACsec Key Agreement (MKA)

MKA runs in EAPOL frames (EtherType `88-8E`, packet type EAPOL-MKA) [2, §11.1.4, §11.11].

- **Addressing.** The default destination is the PAE group address `01-80-C2-00-00-03`
  (nearest non-TPMR bridge). Bridges do not forward it, so MKA reaches only the directly
  attached peer. Securing customer links across a provider bridged network uses the bridge
  group address `01-80-C2-00-00-00`, which S-VLAN components forward [2, §11.1.1, Table 11-1].
- **Key hierarchy** [2, §6.2, §9.3, §9.8]:
  - The root key is the **CAK**, named by a **CKN**.
  - From the CAK, AES-CMAC derives the **ICK**, which proves possession of the CAK in every
    MKPDU, and the **KEK**.
  - The key server wraps each **SAK** (the frame-protection key) with the KEK, using AES Key
    Wrap, and sends it to the members.
  - 128-bit CAKs are mandatory and 256-bit CAKs optional [2, §5.10, §5.11].
- **Where the CAK comes from.**
  - **EAP.** A pairwise CAK and CKN are derived from the EAP MSK and session ID, with the two
    ports' MAC addresses as input [2, §6.2.2]. The EAP method must therefore export an MSK
    (the EAP methods are in [nac.md](nac.md#8021x-and-eap)).
  - **Pre-shared key (PSK).** A CAK and CKN configured on both ends, pairwise or group; its
    value is never readable through management [2, §6.3.3].
  - **Group CAK.** A key server can distribute a group CAK over pairwise CAKs. A CAK derived
    from EAP must never be redistributed as a group CAK [2, §6.2].
- **Key server election** [2, §9.5, Table 9-2]:
  - With a CAK from EAP, the EAP authenticator, normally the switch, is always the key server.
  - Otherwise the lowest key-server priority wins, and the lowest SCI breaks a tie; 0xFF
    means "never the key server".
  - Recommended priorities: infrastructure port 0x10, primary access point 0x30, secondary
    access point 0x50, group CA member 0x70.
- **The key server decides** [2, §9.6–9.8]:
  - It chooses whether the whole CA uses MACsec, all members or none. Each member advertises
    "MACsec capable" and "MACsec desired". The desired flag lets a network run MKA before it
    enforces encryption.
  - It selects the cipher suite and the confidentiality offset for each SAK. A member that
    lacks them does not install the key and stays down.
  - The Null cipher suite (`FF-FF-FF-FF-FF-FF-FF-FF`) keeps MKA as proof of authentication
    with clear-text frames.
  - It distributes a fresh SAK when a member joins, when the PN nears exhaustion, and when
    the cipher suite changes.
- **Timers** [2, Table 9-3]:
  - MKA Hello Time 2.0 s, or MKA Bounded Hello Time 0.5 s.
  - MKA Life Time 6.0 s; a peer that is silent this long is removed.
  - MKA Suspension Limit 120 s, for in-service upgrades.
- **MKA versions** [2, §11.11]:
  - Version 1 is the base protocol.
  - Version 2 (802.1Xbx-2014) adds in-service upgrades, which suspend MKA during a
    control-plane upgrade without dropping the data path, and PN recovery for XPN. The
    standard calls its behavioural changes transparent to version-1 members.
  - Version 3 (802.1Xck-2018) orders the live peer list and adds the key server's SSCI.
    802.1X-2020 specifies version 3.
- **Hosts behind one port.** On a shared LAN, an access point can create a virtual port with
  its own SecY for each host, told apart by MAC address. Virtual ports are optional
  [2, §5.12, §7.5].

## Deployment models

802.1X-2020 describes these uses [2, Clause 7]:

| Model | Keys | Campus example |
|---|---|---|
| Host access, point-to-point LAN (7.3) | EAP-derived pairwise CAK; the access switch is the key server | Laptop to access port |
| Infrastructure LANs (7.4) | PSK or EAP between bridges or routers | Access to distribution uplinks, switch to switch |
| Host access, multi-access LAN (7.5) | EAP per host, virtual ports | Several hosts behind one port |
| Group host access (7.6) | Group CAK distributed by the key server | Shared segment |
| Virtual shared media across a provider (7.7) | PSK, group CAK | Sites joined over carrier Ethernet |

For host access, the standard requires that reauthentication or rekeying must not interrupt
communication while the host remains authorized. Connectivity must also return after a link
failure even if the AAA server cannot yet be reached [2, §7.3.1].

## Link aggregation

MACsec runs on each member link, below the aggregation sublayer. Each member has its own SecY
and key agreement, and LACP itself travels protected. Changes in the aggregation do not change
the CAs, channels or keys [1, §11.5]. The PAE authenticates each member port on its own
[2, §6.5]. A vendor that rejects MACsec on the aggregate
interface and asks for it on the member ports follows this model.

## Cross-vendor / variants

- **Cisco Catalyst 9300 (IOS XE 26.x)** [3]:
  - Keys: switch-to-host MKA with EAP; switch-to-switch MKA with EAP or PSK, or Cisco
    TrustSec SAP.
  - Ciphers: GCM-AES-256 and the XPN suites need Network Advantage; XPN is not supported
    switch-to-host.
  - **MKA version 1 only**, which breaks MACsec with devices that require version 2 or later.
  - No MACsec on EtherChannel interfaces; configure the member ports.
  - No switch-to-host MACsec in SD-Access.
  - Details in
    [cisco/campus-switch.md](../vendor-matrix/cisco/campus-switch.md#link-encryption).
- **Huawei CloudEngine S and AirEngine (V600R026C00)** [4], [5]:
  - Keys: switch to switch with a static CAK; host to switch from 802.1X; switch to AP with a static CAK on some
    Wi-Fi 7 APs.
  - Ciphers: GCM-AES-128 and -256 with and without XPN, SM4 on some series; host to switch GCM-AES-128 only.
  - The MKA version is not documented.
  - Must-secure by default; the AP needs should-secure.
  - The replay window is 0 on the switch and 1024 on the AP.
  - Port support varies within a series; see
    [huawei/campus-switch.md](../vendor-matrix/huawei/campus-switch.md#link-encryption).
- **HPE Aruba CX 5420, 6200, 6300 and 6400 (AOS-CX 10.19)** [6]:
  - Keys: switch to switch with a pre-shared key or EAP-TLS; switch to host from 802.1X, one client per port.
  - Ciphers: GCM-AES-128 and -256, with and without XPN; GCM-AES-256 with XPN is the default.
  - **With a Cisco device, Cisco must be the key server,** or all traffic is lost.
  - Port support varies by model; see
    [aruba-campus-switch.md](../vendor-matrix/hpe/aruba-campus-switch.md#link-encryption).
- **HPE Juniper EX (Junos OS)** [7]:
  - Keys: switch to switch with a pre-shared key (recommended) or EAP-TLS; switch to host from 802.1X with
    EAP-TLS.
  - Not on Virtual Chassis links; spanning tree frames stay in clear.
  - None is listed for the EX4000, EX4100-F and EX4650; see
    [juniper-campus-switch.md](../vendor-matrix/hpe/juniper-campus-switch.md#link-encryption).
- **Cisco Meraki** (access points on MR 33.1.1 or CWC 27.1.1) [8]:
  - Access point to switch, with keys from EAP-TLS with the factory certificate, or a pre-shared
    key; GCM-AES-128 and -256.
  - The switch must be a Catalyst under device configuration. No MACsec setting was found for
    switches that the dashboard configures, so the cloud fabric has none; see
    [meraki-campus-switch.md](../vendor-matrix/cisco/meraki-campus-switch.md#link-encryption).
- **Extreme Networks** (Fabric Engine 9.4 [9], Switch Engine 34.1.1 [10]):
  - Keys: switch to switch with a pre-shared key. Fabric Engine does not allow MACsec on ports with 802.1X, and
    Switch Engine describes no keys from 802.1X, so there is no switch-to-host MACsec with a login.
  - Ciphers: GCM-AES-128 and -256; XPN on a few Fabric Engine models.
  - **Between the two systems, Switch Engine must be the key server,** or traffic is lost.
  - Port support varies by model; see
    [campus-switch.md](../vendor-matrix/extreme-networks/campus-switch.md#link-encryption).
- **Fortinet** (FortiSwitchOS 8.0.2):
  - Under a FortiGate, MACsec runs between switches only, on the 600F and the 1000 class models; on standalone
    switches also with a shared key or a key by RADIUS [11].
  - **The link from the FortiGate to the switches** is never encrypted [12].
  - Access points of the G and K series take keys from 802.1X only [13]. See
    [campus-switch.md](../vendor-matrix/fortinet/campus-switch.md#link-encryption).
- **Cisco Secure Client Network Access Manager** is the host-side 802.1X supplicant with
  MACsec on wired links, on Windows; see [cisco/secure-client.md](../vendor-matrix/cisco/secure-client.md).

## Design considerations

- **Match MKA version, cipher suite and offset at both ends.** The key server picks the suite
  and the offset, and a peer that lacks them stays down [2, §9.7]. Across vendors, check the
  MKA version first. An implementation limited to version 1 (Cisco IOS XE 26.x, above) does
  not interoperate with a peer that requires version 2 or 3.
- **Use XPN on fast links.** At 40 Gbit/s and above, a 32-bit PN forces rekeys every few tens
  of seconds at small frame sizes. An XPN suite removes that, if both ends support it
  ([Cipher suites](#cipher-suites)).
- **Budget the MTU.** Each hop adds 24 or 32 octets. Raise the interface MTU on encrypted
  uplinks, or the largest frames are dropped, and allow for it in jumbo-frame paths and
  under VXLAN.
- **Phase the rollout with "desired" and Check.** Run MKA with MACsec desired, or the vendor's
  should-secure mode, and frame validation in Check. This verifies keying before Strict
  blocks unprotected peers [1, §10.7.8], [2, §9.6].
- **Host MACsec depends on EAP.** The EAP method must export an MSK, and the supplicant must
  support MKA. A host that fails MKA gets no controlled-port service, so plan a fallback
  policy for hosts without MACsec support [2, §7.3.3].
- **Fabric overlays.** Where the access switch is a fabric edge, check that the vendor
  supports switch-to-host MACsec in that mode before you plan it; Cisco does not in
  SD-Access.
- **Not end to end.** Every switch on the path decrypts the traffic. For traffic that must
  stay encrypted through the network, use IPsec or TLS, or MACsec between routers over a WAN
  service that carries it transparently.

## Relationship to other techniques

- [nac.md](nac.md): 802.1X and the EAP methods whose MSK becomes the pairwise CAK.
- [management-plane.md](management-plane.md): LLDP runs over the secured service on MACsec
  ports.
- [qos.md](qos.md): the 802.1Q priority travels inside the protection; per-class transmit
  channels keep the replay window small.
- [vxlan.md](vxlan.md): VXLAN and MACsec overhead add up on fabric uplinks.
- [ipsec.md](ipsec.md): the layer 3 alternative when encryption must cross routed hops end to
  end.

## References

[1] "IEEE Standard for Local and metropolitan area networks—Media Access Control (MAC) Security," IEEE Std 802.1AE-2018 (Revision of IEEE Std 802.1AE-2006), approved Sept. 27, 2018; ISBN 978-1-5044-5215-1. doi: 10.1109/IEEESTD.2018.8585421. [Online]. Available: https://doi.org/10.1109/IEEESTD.2018.8585421 — §6.8 (guarantees; addresses and length not concealed); §7.1 (CA, SC, SCI, SA, AN, two SAKs per inbound SC, 0.5 s interleave); §9.2 to §9.11 (SecTAG fields, EtherType 88-E5, TCI bits, SL, PN, SCI optional on point-to-point, ICV 8 to 16 octets); §10.6, §10.7.8, §10.7.17 (validateFrames, replayProtect, replayWindow, protectFrames, up to eight transmit SCs, VLAN tag priority protected); §10.7.25 and §14.5 (confidentiality offset 0, 30, 50; not with XPN; GCM IV from SCI and PN); §11.3 to §11.6 (MACsec in bridges, VLAN-aware bridges, link aggregation, LLDP); Table 14-1 (cipher suites).

[2] "IEEE Standard for Local and Metropolitan Area Networks—Port-Based Network Access Control," IEEE Std 802.1X-2020 (Revision of IEEE Std 802.1X-2010, incorporating IEEE Std 802.1Xbx-2014 and IEEE Std 802.1Xck-2018), approved Jan. 30, 2020; ISBN 978-1-5044-6440-6. doi: 10.1109/IEEESTD.2020.9018454. [Online]. Available: https://doi.org/10.1109/IEEESTD.2020.9018454 — §5.10 to §5.12 (MKA requirements and options, 128- and 256-bit CAKs, PSKs, group CAs, in-service upgrades, virtual ports); §6.2 (key hierarchy CAK, CKN, ICK, KEK, SAK; EAP-derived CAK and CKN; group CAK rules); §6.3.3 (PSKs); §6.5 (link aggregation); Clause 7 (deployment models 7.1 to 7.7; 7.3.1 no interruption on reauthentication); §9.5 and Table 9-2 (key server election and priorities); §9.6 to §9.8 (MACsec desired and protect, cipher suite and offset selection, Null cipher suite, SAK distribution, PendingPNExhaustion 0xC000 0000); Table 9-3 (MKA timers); §11.1.1, Table 11-1 and §11.1.4 (EAPOL group addresses, EtherType 88-8E); §11.11 (EAPOL-MKA, MKA versions 1 to 3).

[3] "Security Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9300 Switches)," Cisco, PDF modified Dec. 3, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/configuration_guide/sec/b_26x_sec_9300_cg.html (accessed 2026-12-12). Verification: "Configuring MACsec Encryption" (restrictions: EtherChannel, MKA version 1 only, Network Advantage ciphers, XPN not switch-to-host, no switch-to-host in SD-Access or overlays, should-secure PSK switch-to-switch only; MKA and SAP).

[4] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > Security Configuration > MACsec Configuration (Configuration Precautions for MACsec, Table 1; Default Settings for MACsec; Enabling Device-to-Device MACsec; Enabling Device-to-Client MACsec; Modifying MACsec Parameters). Confirmed Dec. 23, 2026.

[5] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > WLAN Security Configuration > Configuration Precautions for WLAN Security (Table 2, MACsec); > Configuring MACsec on AP Wired Interfaces. Confirmed Dec. 23, 2026.

[6] "MACsec," AOS-CX 10.19 Security Guide, 5420, 6200, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Security_5420-6200-6300-6400/macsec/macsec.html (accessed 2026-12-23). Verification: the note on series; "Multiple Cipher Suites". Same chapter: "MACsec best practices"; "Switch-to-Host MACsec Limitations".

[7] "Security Services Administration Guide," Junos OS, HPE Juniper Networking, published Dec. 14, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/security-services/security-services.pdf (accessed 2026-12-23). Verification: "Understanding Media Access Control Security (MACsec)"; "Configuring MACsec to Secure a Switch-to-Host Link".

[8] "MACsec Support for Access Points," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MACsec_Support_for_MR_Acces_Points (accessed 2026-12-24). Verification: "Supported hardware"; "Access switch compatibility"; "Authentication methods"; "Cipher suites"; "Fail-safe behavior".

[9] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00 Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf (accessed 2026-12-24). Verification: chapter "MACsec" (Tables 199 and 200; "MKA Interoperability with ExtremeXOS and Switch Engine"); "Extensible Authentication Protocol over LAN" (limitations of ports with EAP).

[10] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," 9041284-00 Rev AB, Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf (accessed 2026-12-24). Verification: "MACsec (Media Access Control Security)" (Table 138; "Configuring MACSec with Pre-shared Keys").

[11] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: "MACsec" rows and note 6; "FortiLink encryption".

[12] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "FortiLink secure fabric" with "Requirements and limitations".

[13] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "Media Access Control Security".

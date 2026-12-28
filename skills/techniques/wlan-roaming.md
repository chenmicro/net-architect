# WLAN Roaming

- A client roams when it moves its association from one AP to another (a BSS transition)
  within the same ESS, the set of BSSs that share an SSID. Each transition is a reassociation;
  in an RSN it also needs a fresh pairwise key, and without help it repeats the full 802.1X
  or SAE authentication [1].
- IEEE Std 802.11-2024 defines the mechanisms that shorten or guide a roam [1]:
  - **PMKSA caching:** reuse a PMK from an earlier authentication with the same AP.
  - **Fast BSS transition (FT, the former 802.11r):** derive the keys for the next AP from a
    key hierarchy set up once per mobility domain.
  - **Neighbor reports (the former 802.11k):** tell the client which APs it could roam to.
  - **BSS transition management (the former 802.11v):** let the network suggest, or require,
    a roam.
  - **Multi-link operation (MLO, Wi-Fi 7):** IEEE Std 802.11be-2024 makes the multi-link
    device, not the single radio, the unit that associates and roams [2].
- It matters in campus design for three reasons:
  - Voice and video need a roam short enough that the call survives; a full EAP exchange to a
    RADIUS server across the WAN is not.
  - Fast transition changes the AKMs a WLAN advertises, and old clients may refuse to join.
  - How the keys move between APs is left to the vendor, so it follows the controller's
    architecture (see [Cross-vendor / variants](#cross-vendor--variants)).
- Where the client's address, VLAN and policy go during a roam (Layer 2 and Layer 3 roaming,
  anchors, mobility tunnels) is vendor-specific and in the vendor WLAN files; this file covers
  the 802.11 side.

## Roaming without fast transition

**Full authentication.** With no cached key, the client authenticates to the new AP as on
first association: 802.1X/EAP (or SAE), then the 4-way handshake that derives the PTK [1].

**PMKSA caching** [1]:
- A STA may cache the PMKSAs it has set up. When it reassociates to an AP with which it has a
  valid PMKSA, it performs Open System authentication and lists the PMKID in the RSNE of its
  (Re)Association Request. Only the 4-way handshake then runs, to derive fresh PTKs.
- The AKM in that request must be the one that created the cached PMKSA.
- The cache is per AP: a PMKSA from one AP does not by itself let the client skip EAP at
  another AP.
- A PMKSA from an FT AKM may be reused for a later FT initial mobility domain association, but
  not in an FT authentication sequence.

**Preauthentication** is deprecated. It ran 802.1X with a target AP over the DS (EtherType
88-C7) before the roam, and must not be used inside a mobility domain when the current
association uses an FT AKM [1].

**Opportunistic key caching (OKC)** is not in IEEE 802.11-2024: the infrastructure shares the
client's original PMK with all APs, so the client can use PMKSA caching at an AP it has never
authenticated to. It is a vendor and client feature (see
[Cross-vendor / variants](#cross-vendor--variants)).

## Fast BSS transition (802.11r)

FT reduces the time a STA is cut off from the DS during a BSS transition. It applies only to
transitions between APs of the same mobility domain within the same ESS [1].

**Mobility domain** [1]:
- A group of APs that advertise the same Mobility Domain element (MDE).
- The MDE holds a 2-octet MDID, which names the mobility domain, and a 1-octet FT Capability
  and Policy field. Bit 0 says whether the AP supports FT over the DS, and bit 1 whether it
  supports the resource request protocol.

**Key hierarchy and key holders** [1]:

| Key holder | Side | Holds | Requirement |
|---|---|---|---|
| R0KH | Authenticator | PMK-R0, derived from the MSK (802.1X), the PSK, the SAE PMK, or FILS keying material | Colocated with the NAS client of the 802.1X authenticator; R0KH-ID is the NAS identity (for example the RADIUS NAS-Identifier), at most 48 octets |
| R1KH | Authenticator | One PMK-R1 per R1KH, derived by the R0KH; derives the PTK, and the GTK and IGTK for its clients | R1KH-ID is the MAC address of the entity that stores the PMK-R1 |
| S0KH, S1KH | Supplicant (the client) | The matching PMK-R0, PMK-R1 and PTK | — |

- The R0KH must not expose the PMK-R0, and gives each PMK-R1 only to its authorized R1KH.
  When the PMK-R0 lifetime expires, every PMK-R1 derived from it is revoked [1].
- **The protocol that carries PMK-R1s from the R0KH to the R1KHs is outside the standard.** It
  only requires a channel with confidentiality and integrity, at least as strong as the keys
  it carries, and authentication of the R1KH [1]. Every FT deployment therefore depends on a
  vendor mechanism, usually the controller.

**Sequence** [1]:
1. **FT initial mobility domain association:** the first association in the mobility domain.
   The STA includes the MDE; the AP answers with the FTE, MDE and RSNE. After 802.1X or SAE,
   an FT 4-way handshake sets up the key hierarchy.
2. **FT protocol** for each later roam inside the mobility domain, in one of two ways:
   - **Over the air:** the STA authenticates directly with the target AP, using the FT
     authentication algorithm.
   - **Over the DS:** the STA sends FT Action frames to its current AP, which relays them to
     the target AP across the distribution system.
3. **FT reassociation** to the target AP completes the transition. The PTK is already derived,
   so no 4-way handshake follows.

The **FT resource request protocol** also reserves QoS resources at the target AP before the
roam [1].

**FT AKMs** (Table 9-190) [1]:

| AKM suite (00-0F-AC:n) | Authentication | Notes |
|---|---|---|
| 3 | FT over 802.1X, SHA-256 | |
| 4 | FT using PSK, SHA-256 | |
| 9 | FT over SAE | WPA3-Personal with FT |
| 13 | FT over 802.1X, SHA-384 | Only with the GCMP-256 cipher |
| 16, 17 | FT over FILS, SHA-256 and SHA-384 | |
| 19 | FT using PSK, SHA-384 | |
| 22 | FT over 802.1X, SHA-384 | |
| 25 | FT over SAE, the SAE-EXT-KEY variant | FT counterpart of AKM 24 (SAE-EXT-KEY) |

The non-FT AKMs and where WPA3 requires them are in
[wlan-security.md](wlan-security.md).

## Neighbor reports (802.11k)

- A client sends a Neighbor Report Request to its AP, which returns the neighboring APs of the
  ESSs requested [1].
- How the AP builds the list is outside the standard: from clients' measurement reports, a
  management interface or the DS [1].
- The report may be incomplete or stale, so it is advisory. Information the client gets from a
  scan, a Beacon or a Probe Response takes precedence [1].
- The same request can ask for the location of the neighboring APs (LCI or civic) when the AP
  advertises FTM responder and location capabilities [1]; see the WLAN.8 Location section of
  [network-design.md](../scenarios/network-design.md#solution-file).

## BSS transition management (802.11v)

BSS transition management lets the network move clients to a better point of association,
for load or quality, and warn them before their BSS ends or they are disassociated [1]:

- **Query.** A client may ask its AP for a candidate list, optionally listing its own
  preferred BSSs.
- **Request.** The AP answers a query with a BSS Transition Management Request, and may send
  one unsolicited to a client that advertises the capability, or broadcast one.
  - The candidate list is a set of Neighbor Report elements with a preference from 1 (least)
    to 255 (most preferred); 0 marks an excluded BSS, which the client should avoid.
  - With the Abridged bit set, every BSS of the ESS not in the list counts as excluded.
  - With Disassociation Imminent set, the Disassociation Timer gives the number of beacon
    intervals (TBTTs) before the AP disassociates the client.
- **Response.** A client answers an individually addressed request; it does not answer a
  broadcast one.
- **Who decides.** How the AP picks candidates is outside the standard, and the client still
  chooses where to roam unless it is disassociated.
- **Support.** BSS transition management is optional, except that every non-AP HE STA (a Wi-Fi
  6 or later client) must implement and enable it.

How vendors use 802.11k and 802.11v to steer clients (band steering, load balancing, optimized
roaming) is RF optimization: WLAN.6 in
[network-design.md](../scenarios/network-design.md#solution-file).

## Multi-link operation (Wi-Fi 7)

IEEE Std 802.11be-2024 adds multi-link operation (MLO) between multi-link devices (MLDs) [2]:

- **Who is an MLD.** Every Wi-Fi 7 (EHT) AP belongs to an AP MLD. A Wi-Fi 7 client with MLO
  enabled belongs to a non-AP MLD; with MLO off, it behaves as a single station whose MAC
  address is the MLD MAC address. Each station of an MLD is an EHT station on its own link
  [2].
- **Addresses.** An MLD has one MLD MAC address that identifies it, and each of its stations
  uses a different MAC address on its link. EAPOL-Key frames are addressed to the MLD MAC
  addresses [2].
- **ML setup.** The client sends one (Re)Association Request on one link, with a Basic
  Multi-Link element listing the other links it requests; one association then covers all
  setup links [2].
- **Keys** [2]:
  - One PMKSA and one PTKSA between the non-AP MLD and the AP MLD, for individually
    addressed frames on all setup links.
  - A GTK, and the IGTK and BIGTK when they are in use, per link: each AP of the AP MLD has
    its own. One 4-way handshake delivers the group keys of all setup links.
  - The AP MLD manages the PTKSA; its affiliated APs manage their own GTKSAs.
- **Roaming between AP MLDs** [2]:
  - The FT procedures apply between MLDs: the Authentication, FT Action and (Re)Association
    frames carry the Basic Multi-Link element.
  - The PTK of an FT roam is bound to the client's MLD MAC address and the target AP MLD's MLD
    MAC address, so the key holder at the target (R1KH) is the AP MLD, not one radio.
  - Preauthentication of a non-AP MLD, sent to the AP MLD's address, is defined as well, but
    preauthentication as a whole is deprecated [1], [2].
- **Security policy.** The AP MLD uses the AKM and pairwise cipher of the client's request for
  all links, and accepts only the links whose management frame protection settings match
  [2]. The AKMs WPA3 allows with MLO are in
  [wlan-security.md](wlan-security.md#band-and-generation-constraints).

## Cross-vendor / variants

The standard leaves PMK-R1 distribution and the content of neighbor reports to the vendor
[1]. In a controller-based WLAN, the controller is the 802.1X authenticator and RADIUS
client (see [capwap.md](capwap.md#architecture)), so it fits the R0KH requirement of sitting
with the NAS client.

| | Cisco Catalyst 9800, IOS XE 26.x [3] | Huawei WAC, V600R026C00 [4] | HPE Aruba AOS-10, up to 10.8 [5] | HPE Juniper Mist, Dec. 2026 guide [6] | Cisco Meraki, MR 32 and later | Extreme Networks, Platform ONE 25.14.0 [15] and IQ Controller 10.21.01 [16] | Fortinet, FortiOS and FortiAP 8.0.1 [17] |
|---|---|---|---|---|---|---|---|
| FT methods | Over the air and over the DS; a new WLAN has FT over the DS enabled. With FlexConnect, Cisco recommends over the air; FlexConnect local authentication supports only over the air | Off by default. Over the air and over the DS within a WAC; over the air only between WACs | On by default in the roaming guide, off in the design guide's balanced profile; whether over the air or over the DS is not stated | Off by default. Over the DS only with *Zebra Compatibility*, for old clients | Off by default; whether over the air or over the DS is not stated [7] | Cloud: an option per SSID. Controller: on by default with WPA3-Enterprise. Whether over the air or over the DS is not stated | Off by default. Over the DS is a separate setting (`ft-over-ds`) [18] |
| FT AKMs offered | 802.1X-FT, SAE-FT (00-0F-AC:9, from 17.9.1) and SAE-EXT-FT | WPA2 and WPA3 with 802.1X, PSK, PPSK and SAE; SAE AKM 24 and 25 cannot be enabled | FT with SAE AKM 25 from AOS 10.8 [8]; others not studied | Not listed by number. Not with several pre-shared keys on a WPA2 WLAN | WPA2 and WPA3, not listed by number. Not with WPA3 192-bit, NAT mode or distributed Layer 3 roaming [7] | Not listed by number. Cloud: the SSID must use WPA2, so none on 6 GHz. Controller: WPA3-Enterprise too, not 192-bit | Not listed by number. With WPA3-Enterprise, a forum report contradicts Fortinet's own article; test it |
| Clients without FT | Adaptive 802.11r, on by default, gives FT to partner devices only; otherwise a second SSID, or both the 802.11i and 802.11r AKMs on one WLAN | No adaptive mode in the guide; turn 802.11r off if clients fail to roam | No adaptive mode in the guide; test old clients before turning 802.11r on | No adaptive mode in the guide | *Enabled* offers the FT and non-FT AKMs together [9]. *Adaptive* gives FT to Apple devices only, on WPA2 only [10] | No adaptive mode in the guides | No adaptive mode in the guide |
| Key sharing between APs | The controller; with FlexConnect local authentication, the APs of a site tag or a mobility domain ID (MDID) share the PMK cache. The MDID also bounds where 802.11r works | The WAC generates PMK-R0 and PMK-R1; the WACs of a mobility group share the PMK | The Key Management Service in Central sends keys ahead to neighbouring APs; from AOS 10.8 the gateway cluster keeps them too [11] | By default none: each AP keeps its own PMKSA cache. With OKC the cloud passes the keys to neighbouring APs; for 802.11r the path is not stated | Between the APs of a dashboard network, or through the Campus Gateway for all networks that tunnel to it [12] | Cloud: the APs of a *hive* pass the keys to their neighbours themselves (*roaming cache*). Controller: within a mobility domain ID | The FortiGate; a cluster counts as one. A mobility domain ID can be set for each SSID [18] |
| OKC | Supported and enabled by default | Not named; "fast roaming using PMK caching" shares the PMK between APs and WACs, for 802.1X | Supported, off by default; keys are shared the same way | Supported, off by default | Supported, on by default [10] | Not named; the roaming cache shares the PMK between APs | Supported, on by default [18] |
| Limits | At most three FT handshakes with different APs; no FT resource request protocol (TSPEC, RIC) | PPSK clients need the same PPSK configuration on both WACs | Set a mobility domain ID per continuous coverage area; without Central, OKC and bridged WLANs lose fast roaming in part [11] | OKC keys need the cloud; the guide contradicts itself on the security type for OKC | Another dashboard network means a full login, unless a Campus Gateway joins the two [12] | Cloud: roaming between subnets needs background scanning, and UDP 3000 between the APs | Another FortiGate means a new address, unless Layer 3 roaming between controllers is set up |
| Wi-Fi 7 (MLO) | MLO starts when 802.11be is enabled; from 17.18.1, 802.11be is set per WLAN. With Wi-Fi 7 the FT AKMs are SAE-EXT-FT and 802.1X-FT (beside 802.1X-SHA256); a WLAN whose security does not meet the Wi-Fi 7 rules runs as 802.11ax | MLO off by default, two radios at most; the guide also lists open and WPA2 for it | MLO off by default; HPE advises a separate WLAN on 5 and 6 GHz [8] | Wi-Fi 7 is on by default in new WLANs, with WPA3; no setting for MLO is described | Needs WPA3 or OWE [13]; 802.11be can be turned off per SSID from MR 32.1 [14] | Cloud: MLO with WPA3-Personal only. Controller: also WPA3-Enterprise and OWE, but not together with FT | MLO off by default. Whether one SSID can have FT and MLO is not stated |

Details and the controller's own roaming (mobility groups, anchors) are in
[cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#roaming); those of Huawei, with the
V200 train, in [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#roaming); those of HPE
Aruba in [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md#roaming); those of HPE
Juniper in [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#roaming); those of
Cisco Meraki in [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md#roaming); those of
Extreme in
[extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md#roaming); those of
Fortinet in [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#roaming).

**Outside the standard, Huawei** [4] adds AI roaming (the WAC predicts the move and steers the client),
a proprietary 802.11r for its own terminals, and ASFN, where the APs of a domain share one BSSID
and channel so that the client does not roam at all. None of the three works with PMF, so WPA3 rules them
out.

## Design considerations

- **Old clients and FT AKMs.** A client whose driver does not understand the FT AKMs in the
  RSNE may fail to join an FT WLAN at all [3]. A WLAN can advertise the FT and non-FT AKMs
  together, so that FT clients use FT and the others the plain AKM [1], [3]; test the client
  base before turning FT on for every SSID.
- **Offer the method each client type uses.** FT, PMKSA caching and OKC all spare the client
  a new EAP exchange. Clients differ: Microsoft and some Android clients use OKC, Apple and
  some Android clients FT [3]. Preauthentication is deprecated [1].
- **Over the DS depends on the wired path.** FT over the DS crosses the current AP and the DS
  [1], so it adds the latency between APs and controller to the roam; Cisco recommends over the
  air for FlexConnect [3].
- **Mobility domain size.** FT works only inside one mobility domain [1]. A client that leaves
  it, or that roams to an AP that has no PMK-R1 for it, does a full authentication. Where the
  vendor shares keys only within a group (a controller, a site), make the group cover the area
  a client walks through.
- **PMKSA caching alone does not speed a first visit.** The cache is per AP [1]; a client
  meets each new AP without a key unless FT or a shared cache (OKC) is used.
- **Neighbor reports and BSS transition management only advise.** The client decides when and
  where to roam [1]. They help clients that support them; a Wi-Fi 6 or later client must
  support BSS transition management [1].
- **Wi-Fi 7: roam between AP MLDs, not radios.** One association covers all the links of an
  AP MLD, with one pairwise key [2]; a roam moves the whole MLD to another AP MLD. WPA3 allows
  no PSK AKM with MLO, so FT using PSK (AKMs 4 and 19) is out, and a Personal WLAN must enable
  SAE-EXT-KEY, whose FT form is AKM 25; a WLAN that fails these rules runs without Wi-Fi 7 on
  Cisco [3]. See [wlan-security.md](wlan-security.md#band-and-generation-constraints).

## Relationship to other techniques

- [wlan-security.md](wlan-security.md): the AKMs (WPA3-Personal and -Enterprise) that FT and
  PMKSA caching build on, and the constraints for 6 GHz and Wi-Fi 7.
- [nac.md](nac.md): the 802.1X/EAP exchange and the RADIUS server that a full authentication
  reaches, which fast roaming avoids.
- [capwap.md](capwap.md): AP and controller split the 802.11 MAC; key management stays on the
  controller, which therefore handles roaming keys.
- [qos.md](qos.md): voice and video, the traffic for which roaming time matters.
- [scenarios/network-design.md](../scenarios/network-design.md): WLAN.4 Roaming and WLAN.6 RF
  optimization in the solution file layout.
- Vendor roaming: [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#roaming),
  [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#roaming),
  [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#roaming).

## References

[1] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks—Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications," IEEE Std 802.11-2024 (Revision of IEEE Std 802.11-2020), approved Sept. 26, 2024; ISBN 979-8-8557-1835-5 (PDF). doi: 10.1109/IEEESTD.2025.10979691. [Online]. Available: https://doi.org/10.1109/IEEESTD.2025.10979691 — §9.4.2.45 (MDE: 2-octet MDID, FT Capability and Policy bits for FT over DS and resource request); Table 9-190 (AKM suite selectors 3, 4, 9, 13, 16, 17, 19, 22, 24, 25; AKM 13 only with GCMP-256); §11.10.10 (neighbor report: contents outside the standard, advisory, LCI and civic requests); §11.21.7 (BSS transition management: query, request, response; preference 0 to 255; Abridged; Disassociation Imminent and timer; no response to broadcast; candidate choice outside the standard; mandatory for non-AP HE STAs); §12.6.8.2 (preauthentication deprecated, EtherType 88-C7, not with FT AKMs in a mobility domain); §12.6.8.3 (cached PMKSAs: PMKID in the RSNE, same AKM, FT PMKSA only for FT initial mobility domain association); §13.1 (FT scope: same mobility domain and ESS; FT protocol and resource request protocol; over the air and over the DS); §13.2 (R0KH, R1KH, S0KH, S1KH; R0KH with the NAS client, R0KH-ID up to 48 octets, R1KH-ID a MAC address; PMK-R1 distribution outside the standard, channel requirements); §13.4 (FT initial mobility domain association); §13.5 to §13.7 (FT protocol, resource request, reassociation). Standard.

[2] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications—Amendment 2: Enhancements for Extremely High Throughput (EHT)," IEEE Std 802.11be-2024 (Amendment to IEEE Std 802.11-2024 as amended by IEEE Std 802.11bh-2024), approved Sept. 26, 2024; ISBN 979-8-8557-1956-7 (PDF). [Online]. Available: https://ieeexplore.ieee.org/document/11090080 — §12.6.3.2 (RSNA policy selection for MLO: AKM and cipher from the request, links by MFPC and MFPR, AP MLD manages the PTKSA, affiliated APs the GTKSA); §12.6.8.2 (preauthentication of a non-AP MLD); §12.6.12 (4-way and group key handshakes between AP MLD and non-AP MLD); §12.7.1.6.5 (FT PTK: STA-ADDR and BSSID are MLD MAC addresses); §12.7.2 (EAPOL-Key addressed to MLD MAC addresses); §13.4.2 (FT initial mobility domain association between MLDs, Basic Multi-Link element); §35.3.1 (EHT AP affiliated with an AP MLD; non-AP MLD; MLO off uses the MLD MAC address; listen interval and WNM sleep interval at MLD level); §35.3.2 (MLD MAC address, distinct affiliated addresses); §35.3.5.2 (ML security: one PMKSA and PTKSA, GTK, IGTK and BIGTK per link, one 4-way handshake); §35.3.5.4 (Basic Multi-Link element in (Re)Association, Authentication and FT Action frames). Standard.

[3] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "802.11r BSS Fast Transition" (over the air and over the DS; restrictions: legacy clients and the AKM workaround, three FT handshakes, no resource request protocol or TSPEC, FT over the air for FlexConnect, FT over DS enabled by default; FT for SAE from 17.9.1, AKMs SAE-FT, SAE-EXT-FT, 802.1x-FT); "802.11r Support for Flex Local Authentication" (site tag or MDID, over the air only); "Mobility Domain ID - 802.11i Roaming" (MDID as PMK sharing group and 802.11r boundary); "Opportunistic Key Caching" (enabled by default; Microsoft and some Android clients; Apple and some Android clients use 802.11r); "Device Analytics", Adaptive 802.11r (default on, partner devices); "Wi-Fi 7 Operations", Multi-link operation (MLO starts with 802.11be), per-WLAN 802.11be from 17.18.1, "Supported WLANs" and Table 49 "Security configurations" (SAE-EXT-FT, 802.1x-FT with 802.1x-sha256; downgrade to 802.11ax).

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > Roaming Configuration (Fast Roaming Using PMK Caching; 802.11r Fast Roaming; AI Roaming; ASFN Zero Roaming; Configuration Precautions, Table 2; Default Settings; Configuring 802.11r Fast Roaming); … > WLAN STA Management Configuration > Configuring Enhanced WLAN Functions > Configuring the MLO Function; … > WLAN Security Configuration > Configuration Precautions for WLAN Security (SAE AKM 24 and 25). Confirmed Dec. 23, 2026.

[5] "Roaming and the key management service," AOS 10, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/roaming/ (accessed 2026-12-23). Verification: "Initial state"; "Configuration" (defaults, MDID). Balanced profile: "Campus Design" (PDF), "Roaming Best Practice", https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf.

[6] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Fast Roaming" (Default, OKC, .11r, Zebra Compatibility; Table 17); "Wi-Fi 7 Deployment Considerations".

[7] "802.11k and 802.11r Overview," Cisco Meraki Documentation, updated Oct. 28, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/802.11k_and_802.11r_Overview (accessed 2026-12-23). Verification: "How do 802.11k and 802.11r help?"; "Configuring 802.11k in Dashboard".

[8] "Planning and deployment," Wi-Fi 7, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/generations/wifi7/plan-deploy/ (accessed 2026-12-23). Verification: "WPA3-Personal"; "SSID planning"; "MLO consideration". MLO default: "Configuring Advanced Settings for a WLAN SSID Profile," Classic Central online help, https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/aps/conf_wlan_ssid.htm.

[9] "Migration of a Cisco 9800 Wireless LAN Controller deployment to Cloud Managed – Design Best Practices," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Migration_of_a_Cisco_9800_Wireless_LAN_Controller_deployment_to_Cloud_Managed_Design_Best_Practices (accessed 2026-12-23). Verification: section 4.1, "Access Point Switch Ports"; 6, "RF parameters" (beacon and DTIM: no mapping); 7.1, "Fast Roaming Recommendations".

[10] "Roaming Technologies," Cisco Meraki Documentation, updated Dec. 22, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Roaming_Technologies (accessed 2026-12-23). Verification: "PMKsa caching"; "OKC"; "802.11r"; "Adaptive 802.11r"; "802.11v"; "MR 32.1.X (802.11r) Fast Roaming Enhancements".

[11] "HPE Aruba Networking Central On-Premises 3.0.4.0 User Guide," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-Aruba-Networking-Central-On-Premises-3.0.4.0-User-Guide.pdf (accessed 2026-12-23). Verification: "What's New in AOS-10.8.0.0" (gateway key caching); "Impact of Unavailability on Roaming Services".

[12] "Multi-Network Deployment Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Multi-Network_Deployment_Guide (accessed 2026-12-23). Verification: "Deployment Overview"; "Software Requirements"; "Scale and Throughput"; "Network Design"; "Layer 2 vs Layer 3 roaming"; "Remote sites deployments"; "Disaster recovery"; "SSID Profiles" (note); "Firmware version constraints".

[13] "Wi-Fi 7 (802.11be) Technical Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wi-Fi_7_(802.11be)_Technical_Guide (accessed 2026-12-23). Verification: "Wi-Fi 7 Security".

[14] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: "CWC 27.1.1 Firmware Features"; "MR 32.2.X Firmware Features" (UWB asset tracking); "MR 32.1.X Firmware Features" (802.11be per SSID).

[15] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Customize Voice Enterprise Options" (note on WPA2);
    "Settings for Multi-Link Operation"; "Diagnostics CLI Commands" (DNXP, Show Roaming Cache);
    "Hive Profile Settings"; "Configure Neighborhood Analysis".

[16] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Settings for WPA3–Enterprise (802.1X/EAP)", "Settings for
    WPA3–Enterprise (192 Bits)"; "Multi-Link Operation".

[17] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "Layer 3 roaming"; "Fast roaming"; "Wi-Fi 7".

[18] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "vap": "fast-bss-transition", "ft-over-ds",
    "ft-mobility-domain", "okc".

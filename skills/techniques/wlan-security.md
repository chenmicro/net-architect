# WLAN Security

How a WLAN authenticates clients and protects the air link: the WPA3 modes (Personal with
SAE, Enterprise with 802.1X, the 192-bit mode), Wi-Fi Enhanced Open (OWE) for networks
without credentials, protected management frames (PMF), and the constraints that the 6 GHz
band and Wi-Fi 7 add. The rules are the Wi-Fi Alliance's WPA3 specification, which builds on
IEEE 802.11. The 802.1X and RADIUS side, which WPA3-Enterprise shares with wired access, is
in [nac.md](nac.md).

## WPA3 modes

The WPA3 specification v4.0 (Oct. 2026) names each mode by the AKM suites (authentication
and key management) and the PMF setting a BSS enables [1].

**WPA3-Personal** [1]:
- **Only mode.** The BSS enables SAE (AKM 00-0F-AC:8) or SAE with a group-dependent hash (:24,
  ideally with :8 for interoperability), and no PSK AKM. PMF is required.
- **Transition mode.** The BSS enables PSK (:2) and SAE (:8), and should enable PSK-SHA-256
  (:6) and SAE (:24). PMF is capable, not required, and an SAE association must negotiate
  PMF. Not allowed in the 6 GHz band.
- **Compatibility mode.** The BSS advertises PSK in the RSN element and SAE in the RSN
  Override element on 2.4 and 5 GHz: a client without RSN overriding connects with WPA2,
  one with it uses SAE. On 6 GHz the BSS advertises SAE only.
- **For every Personal mode.**
  - No WPA version 1, WEP or TKIP on the same BSS.
  - Any PSK AKM requires an SAE AKM too, unless the administrator chooses WPA2-Personal only.
  - SAE uses Diffie-Hellman groups 15 to 21 only.
- **SAE** comes from the Dragonfly key exchange: password-authenticated, and resistant to
  active, passive and offline dictionary attack [2]. With a shared password anyone who knows
  it can impersonate the AP (an evil twin). SAE-PK, an extension, also authenticates the AP
  by a static key pair, the password being a fingerprint of the AP's public key; it suits
  networks whose password is public [1].

**WPA3-Enterprise** [1]:
- **Only mode.** The BSS enables 802.1X with SHA-256 (:5), not 802.1X with SHA-1 (:1). PMF
  is required.
- **Transition mode.** The BSS enables both :1 and :5, with PMF capable. Not allowed in the 6
  GHz band.
- **192-bit mode.** Suite B 192-bit (:12) is the only AKM, with GCMP-256 for data and
  BIP-GMAC-256 for management frames, and PMF required. It does not interoperate with any
  other security mode.
- **Server certificate validation.** A WPA3 client must validate the server certificate for
  EAP-TLS, EAP-TTLS and PEAP. It passes only if one of these holds:
  - the configured certificate equals the server's;
  - the configured root CA matches, and the domain name matches if one is configured;
  - the configured domain name matches and the root is in the client's trust store.

  When the check fails, the client does not enter phase 2 of a tunnel method [1].

**Wi-Fi Enhanced Open (OWE)** [1], [3]:
- **What it gives.** Encryption on an open network without credentials. Client and AP run a
  Diffie-Hellman exchange, so each client gets its own pairwise keys.
- **What it does not give.** Authentication: neither side has an authenticated identity. An
  attacker who impersonates the AP can sit in the middle, and the traffic is protected only
  over the air, not end to end [3].
- **Transition mode.** An OWE BSS paired with a legacy open BSS for clients without OWE; not
  allowed in the 6 GHz band or with Wi-Fi 7 [1].

**Transition Disable** [1]. The AP tells clients to drop the transition modes from their
network profile (for example to move from WPA3-Personal transition to WPA3-Personal only)
once every BSS of the network supports the stronger mode, against later downgrade attacks.

## Band and generation constraints

From the WPA3 specification [1]:
- **6 GHz band.**
  - The AP: no TKIP, no WPA3-Personal or WPA3-Enterprise transition mode (no 802.1X SHA-1),
    PMF required, no SAE hunting-and-pecking, no OWE transition mode.
  - The client: no WEP, TKIP, PSK or 802.1X SHA-1, always PMF, never open without
    encryption.

  So WPA2 clients and open networks cannot use 6 GHz.
- **Wi-Fi 7 (EHT or MLO).**
  - An association that uses EHT or MLO may not use any PSK AKM or 802.1X SHA-1. The AP can
    still advertise them for associations without EHT or MLO.
  - A Personal BSS must enable SAE :24 and GCMP-256.
  - Legacy open and OWE transition mode are not allowed; Enhanced Open is the unauthenticated
    option.
  - A client offered no AKM allowed with EHT or MLO falls back to Wi-Fi 6 operation.

## Cross-vendor / variants

- **Cisco Catalyst 9800.** WPA3 SAE (Hash-to-Element from IOS XE 17.7.1), OWE, Transition
  Disable, Suite-B-192 with GCMP-256 and SAE-EXT-KEY; identity PSK per client from RADIUS, also
  with SAE from 17.9.2; IOS APs do not support WPA3. See
  [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#wlan-security).
- **Huawei WAC (V600R026C00)** [4]. WPA3-SAE and its transition mode, WPA3-Enterprise including 192-bit
  mode, and OWE. Keys per client come from PPSK (on the WAC), DPSK (from RADIUS, by MAC address) or
  RPSK (from RADIUS, bound to the client at its first join). What to check in a design:
  - **6 GHz** accepts only WPA3 and OWE, as in the specification.
  - **Wi-Fi 7 on a Personal network.** SAE AKM 24 and 25 cannot be enabled, because clients had
    compatibility problems. The specification requires AKM 24 there [1], so a client that follows
    it should fall back to Wi-Fi 6. Use WPA3-Enterprise for Wi-Fi 7, or test; the open item is in
    [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#open-items).
  - **PMF turns functions off.** AI roaming, ASFN zero roaming and the containment of rogue devices do not
    work with PMF, which WPA3 requires.
- **HPE Aruba AOS-10** [5]. WPA3-SAE, WPA3-Enterprise (CCM 128, GCM 256, 192-bit) and OWE. What to check:
  - **Keys per client** (MPSK) work with WPA2 only, so not at 6 GHz or for Wi-Fi 7.
  - **Wi-Fi 7 on a Personal network.** SAE AKM 24 is off by default; it needs Wi-Fi 7 access points on AOS
    10.7, and fast transition with it (AKM 25) AOS 10.8.
  - **Transition mode** is on by default for WPA3-Enterprise CCM 128. See
    [aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md#wlan-security).
- **HPE Mist** [6]. WPA3-SAE, WPA3-Enterprise including 192-bit mode, and OWE, each with a transition mode
  except 192-bit; WPA3 is the default for new WLANs. What to check:
  - **Keys per client** work with WPA3 too, but only when each key is tied to MAC addresses or vendor
    prefixes beforehand. With WPA2 the key alone is enough.
  - **Wi-Fi 7** needs an extra option in the WLAN (GCMP-256, beacon protection). See
    [juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#wlan-security).
- **Cisco Meraki** [7]. WPA3-SAE, WPA3-Enterprise including 192-bit mode, and OWE, each with a
  transition mode except 192-bit. What to check:
  - **Keys per client** work with WPA2 only [8], [9], so not at 6 GHz or for Wi-Fi 7.
  - **Wi-Fi 7 works per group of four SSIDs.** One WPA2 or open SSID turns it off for its group at 6
    GHz.
  - **OWE transition** is limited to 2.4 and 5 GHz and to access points below Wi-Fi 7. See
    [meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md#wlan-security).
- **Extreme Networks, Platform ONE** (25.14.0) [10]. WPA3-SAE and WPA3-Enterprise, with transition modes, and
  192-bit mode from IQ Engine 10.8r5. What to check:
  - **Keys per client** (PPSK) work with WPA2 only, so not at 6 GHz or for Wi-Fi 7.
  - **OWE** is offered for 6 GHz only; the guide also describes a transition mode for 2.4 and 5 GHz.
  - **802.11r** needs WPA2 there; the vendor's own controller also has it with WPA3. See
    [campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md#wlan-security).
- **Fortinet** (FortiOS and FortiAP 8.0.1) [11]. WPA3-SAE, WPA3-Enterprise including 192-bit mode, and OWE,
  each with a transition mode except 192-bit. What to check:
  - **Keys per client** (MPSK) work with WPA2 and with WPA3-SAE.
  - **Transition modes at 6 GHz** are possible from FortiOS 8.0.1 [12].
  - **Protected management frames** are off by default with WPA2 [13]. See
    [campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#wlan-security).

## Design considerations

- **6 GHz and Wi-Fi 7 force WPA3.** A WLAN that should use 6 GHz or Wi-Fi 7 features needs
  WPA3 (SAE or 802.1X SHA-256) with PMF, or Enhanced Open; clients limited to WPA2 stay on
  2.4 and 5 GHz [1].
- **Plan the transition.** Transition or compatibility mode keeps WPA2 clients working on 2.4
  and 5 GHz. Transition Disable then locks capable clients to WPA3 once every AP supports it
  [1].
- **Validate the server certificate.** WPA3 requires the client to check the RADIUS server's
  certificate against a configured certificate, CA or domain, and not to start phase 2 of a
  tunnel method when the check fails [1]. Supplicant profiles therefore need the CA and the
  server's domain name configured; the same point for wired 802.1X is in [nac.md](nac.md).
- **OWE is not authentication.** It replaces a legacy open network, typically for guests,
  but it does not stop an impersonating AP; any guest identity still comes from a portal or
  another method [3].

## Relationship to other techniques

- [nac.md](nac.md): 802.1X, EAP methods and RADIUS behind WPA3-Enterprise; identity PSK from
  RADIUS.
- [capwap.md](capwap.md): how controllers and APs share the WLAN configuration.

## References

[1] Wi-Fi Alliance, "WPA3 Specification," Version 4.0, PDF created Oct. 20, 2026. [Online]. Available: https://www.wi-fi.org/file/wpa3-specification (accessed 2026-12-12) — §2.2 to §2.5 (WPA3-Personal Only, Transition and Compatibility modes; additional requirements: no WPA1, WEP or TKIP, SAE with any PSK AKM, DH groups 15 to 21); §3.2 to §3.5 (WPA3-Enterprise Only, Transition and 192-bit modes); §4 (Wi-Fi Enhanced Open); §6.1 (server certificate validation); §7.1 (SAE-PK background: evil twin with a known password, AP key pair, password as public-key fingerprint); §9.1 (Transition Disable); §12.2 and §12.3 (constraints in the 6 GHz band and for EHT or MLO).

[2] D. Harkins, Ed., "Dragonfly Key Exchange," RFC 7664, November 2015; Informational (IRTF CFRG). [Online]. Available: https://www.rfc-editor.org/rfc/rfc7664 — Abstract (password-authenticated discrete-log key exchange resistant to active, passive and offline dictionary attack).

[3] D. Harkins, Ed., and W. Kumari, Ed., "Opportunistic Wireless Encryption," RFC 8110, March 2017; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8110 — Abstract (unauthenticated encryption for IEEE 802.11); §7 (no authentication, air link only, active impersonation attack).

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > WLAN Security Configuration > Configuration Precautions for WLAN Security (Table 2: 6 GHz, SAE AKM 24 and 25, containment with PMF); … > Configuring Security Policies > Understanding Security Policies (WPA3, PPSK, DPSK, RPSK); … > Roaming Configuration > Configuration Precautions for Roaming (AI roaming and ASFN with PMF). Confirmed Dec. 23, 2026.

[5] "Overview," Security modes, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/security/modes/overview/ (accessed 2026-12-23). Verification: "Corresponding AOS security modes"; "Decoder ring", notes 1, 4 and 6. MPSK: "WPA3-Personal," same section, note on multiple passwords.

[6] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "WLAN Options", Table 26 (security types); "Transition Modes". Keys per client: "WPA3 Radius PSK Support," HPE Mist Networking Access Assurance Guide, https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf. Default: "WPA3 now default," https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2025/november-12th-2025-updates.html.

[7] "WPA3 Encryption and Configuration Guide," Cisco Meraki Documentation, updated Nov. 24, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/WPA3_Encryption_and_Configuration_Guide (accessed 2026-12-24). Verification: "WPA3 Enterprise"; "WPA3-Personal"; "Enhanced Open"; "802.11be SSID Group Configuration"; the notes on MBSSID groups.

[8] "IPSK Authentication without RADIUS," Cisco Meraki Documentation, updated Oct. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/IPSK_Authentication_without_RADIUS (accessed 2026-12-24). Verification: "Feature Requirements and Limitations".

[9] "IPSK with RADIUS Authentication," Cisco Meraki Documentation, updated Oct. 5, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/IPSK_with_RADIUS_Authentication (accessed 2026-12-24). Verification: "Overview"; "Easy PSK"; "MAC Based".

[10] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf (accessed 2026-12-24). Verification: "SSID Usage in Standard Wireless Networks"; "Configure Enterprise SSID Authentication"; "Transition Mode Overview"; "Configure Private Pre-Shared Key SSID Authentication"; "Customize Voice Enterprise Options".

[11] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "WPA3 Security"; "MPSK profiles".

[12] "FortiOS 8.0.0 New Features Guide," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/new-features (accessed 2026-12-24).
    Verification: transition modes at 6 GHz.

[13] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "vap": "pmf".

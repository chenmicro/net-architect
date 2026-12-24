# Cisco Secure Client

**Scope: Cisco Secure Client (formerly AnyConnect) as the endpoint agent of a Cisco campus,
as documented for Secure Client 5.1, checked Dec. 6, 2026.** Cisco recommends 5.1.21.2728 as
the primary release for all users [1]. In a campus, two of its modules matter: the Network
Access Manager (an 802.1X supplicant) and ISE Posture (the compliance agent for Cisco ISE). The
file covers those modules, the systems they run on, licensing, and their part in the
solution's Security sections (endpoint authentication, posture). Secure Client is part of the
[Cisco campus solution](catalyst-campus-solution.md) but is licensed apart from the network; the NAC
server it works with is in [ise.md](ise.md), the mechanisms in
[nac.md](../../techniques/nac.md); see the [Cisco hub](cisco.md) for other product lines.

Left out: remote-access VPN and its headends, Umbrella, Secure Endpoint, the Network Visibility
Module and Zero Trust Access.

## Modules for the campus

| Module | What it does | Systems [1] | Licence [2] |
|---|---|---|---|
| Network Access Manager | 802.1X supplicant for wired and wireless networks, one framework for user and device identity; MACsec (802.1AE) on wired links [2] | Windows 10 and 11; not Windows on ARM64, macOS or Linux | Advantage |
| ISE Posture | Checks the endpoint's state (antimalware, patches, disk encryption) for ISE and remediates [2] | Windows, macOS, Red Hat 9 and later | Premier, plus ISE Premier |

- **Windows Hello for Business.** The Network Access Manager cannot use its credentials for
  single sign-on [1].
- **ISE Posture from ISE:** to deploy Secure Client from ISE and use ISE Posture, the ISE
  administration node needs an ISE Premier licence [1]; see
  [ise.md](ise.md#licensing).

## Licensing

Secure Client is not part of the Cisco networking subscriptions; it has its own licences,
counted by unique users, the people who may use any Secure Client service [2].

| Licence | Includes [2] | Terms [2] |
|---|---|---|
| Advantage (formerly AnyConnect Plus) | VPN, Network Access Manager, Umbrella Roaming, Secure Endpoint enabler, FIPS | Subscription of 12 to 60 months (L-AC-PLS-LIC=, default 36), or perpetual (L-AC-PLS-P-G) with a separate SWSS contract |
| Premier (formerly AnyConnect Apex) | Advantage plus ISE Posture (with ISE Premier, licensed apart), firewall posture, Network Visibility Module, next-generation encryption, SAML, management tunnel | Subscription of 12 to 60 months (L-AC-APX-LIC=, default 36) |
| VPN Only | VPN on one ASA headend, per concurrent connection; no Network Access Manager or ISE Posture | Perpetual, with SWSS |

- **Minimum:** 25 unique users per order; Advantage and Premier can be mixed, one licence per
  user [2].
- **Complimentary use** comes with Cisco Secure Connect Choice and Now, Cisco Secure Endpoint and
  Cisco Umbrella [2].

The business model of the whole solution is in
[catalyst-campus-solution.md](catalyst-campus-solution.md#business-model).

## Security

Secure Client's part of the campus Security sections (5.1 Administrator Guide). ISE's side
is in [ise.md](ise.md#security).

### Endpoint authentication

**Network Access Manager (NAM)** [3]:
- **EAP methods.** EAP-FAST, PEAP, EAP-TTLS, EAP-TLS and LEAP; EAP-MD5, EAP-GTC and
  EAP-MSCHAPv2 on wired only.
- **Inner methods.** PEAP: EAP-GTC, EAP-MSCHAPv2 and EAP-TLS. EAP-TTLS: EAP-MD5,
  EAP-MSCHAPv2, PAP, CHAP, MSCHAP. EAP-FAST: GTC, EAP-MSCHAPv2 and EAP-TLS. TEAP is not in
  the list, so the NAM does machine-and-user EAP chaining with EAP-FAST, while ISE also
  offers chaining over TEAP ([ise.md](ise.md#endpoint-authentication)).
- **TLS 1.2.** The NAM uses TLS 1.2.
- **Machine and user connection.** The machine credentials keep the PC connected while no
  user is logged on, the user's take over at logon, and the two can use different methods.
  With EAP-FAST, EAP chaining checks that both are known and managed.
- **Logon timing.** Before User Logon (with Windows machine credentials) or After User Logon,
  with single sign-on from the Windows logon.
- **Wireless.** WPA and WPA2 key management; WPA3 Personal (SAE) and Enhanced Open (OWE) from
  5.0.02075.
- **Wired.** IEEE MACsec encryption with policy control.
- **Behaviour to plan for.**
  - Single-homed: one connection at a time, and a wired connection disables the wireless
    adapter.
  - Group-policy wireless settings are not supported once the NAM is installed.
  - One user per desktop by default (single-user enforcement).
  - SSO does not take ECDSA client certificates.
  - Suite B covers only the transitional profile, and ISE does not support Suite B.

### Posture

**ISE Posture module** [4]:
- **Checks.** It uses the OPSWAT v3 or v4 library. An endpoint that fails any mandatory
  requirement is noncompliant; optional updates can be skipped.
- **Remediation.** Checks and remediation that need elevated rights run only when the ISE
  server is trusted. Applications that need elevated rights remediate automatically only for
  non-administrator accounts. Patch-management remediation needs reach to Windows Update
  services during posture.
- **VLAN changes.** When a CoA changes the VLAN, the agent can detect the change (VLAN
  monitoring, needed on macOS) and refresh the endpoint's IP address.
- **Not supported.**
  - Multi-homing: moving between wired and wireless can show compliant while the wired
    session is still redirected.
  - Separate posture for simultaneous users: the first user's result grants access to every
    user on the endpoint.
- **Install order.** On Windows, install the NAM before starting ISE Posture.

## Open items

- **Scope of complimentary use.** The ordering guide grants complimentary use with Secure
  Connect, Secure Endpoint and Umbrella [2] but does not say whether it covers the Network
  Access Manager and ISE Posture.

## References

[1] "Release Notes for Cisco Secure Client (including AnyConnect), Release 5.1," Cisco, PDF modified Nov. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/vpn_client/anyconnect/Cisco-Secure-Client-5/release/notes/release-notes-cisco-secure-client-5-1.html (accessed 2026-12-06). Verification: opening note (5.1.21.2728 "the primary recommended release for all users"); "ISE Licensing Requirements" (ISE Premier on the administration node); "Network Access Manager Limitation With Windows Hello for Business"; "Cisco Secure Client Supported Operating Systems", Tables 1 to 3 (Windows, macOS, Linux module columns).

[2] "Cisco Secure Client Ordering Guide," Cisco, updated Sep. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/anyconnect-secure-mobility-client/secure-client-og.html (accessed 2026-12-06). Verification: 1.2 Orderability (complimentary use); 2 Cisco Secure Client (posture with ISE, 802.1X and MACsec); 3 Licenses and Table 1 (Advantage with Network Access Manager; Premier with unified endpoint compliance and posture, "Identity Services Engine Premier/Apex is required and licensed separately"; 12 to 60 months; perpetual Advantage); 4 Ordering information (L-AC-PLS-LIC=, L-AC-APX-LIC=, minimum 25 unique users); 4.3 VPN only licenses.

[3] "Cisco Secure Client (including AnyConnect) Administrator Guide, Release 5.1," chapter "Configure Network Access Manager," Cisco, PDF modified Nov. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/vpn_client/anyconnect/Cisco-Secure-Client-5/admin/guide/b-cisco-secure-client-admin-guide-5-1/configure_nam.html (accessed 2026-12-12). Verification: "About Network Access Manager" (single homed, wired over wireless, group policy, not on macOS or Linux, install before ISE Posture; features: TLS 1.2, MACsec, EAP and inner methods, WPA3 SAE and OWE from 5.0.02075, SSO without ECDSA); "Suite B and FIPS" (ISE does not support Suite B); "Single Sign On Single User Enforcement"; "Network Access Manager Deployment" (Before and After User Logon); "Configure an Authenticating Network" (Machine and User Connection, EAP chaining with EAP-FAST); "EAP-FAST Settings".

[4] "Cisco Secure Client (including AnyConnect) Administrator Guide, Release 5.1," chapter "Configure Posture," Cisco, PDF modified Nov. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/vpn_client/anyconnect/Cisco-Secure-Client-5/admin/guide/b-cisco-secure-client-admin-guide-5-1/configure-posture.html (accessed 2026-12-12). Verification: "What ISE Posture Module Provides" (OPSWAT v3 or v4, mandatory and optional requirements, remediation, trusted server, patch management); "VLAN Monitoring and Transitioning"; "Posture and Multi Homing"; "Simultaneous Users on an Endpoint".

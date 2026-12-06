# Cisco Secure Client

**Scope: Cisco Secure Client (formerly AnyConnect) as the endpoint agent of a Cisco campus,
as documented for Secure Client 5.1, checked Dec. 6, 2026.** Cisco recommends 5.1.21.2728 as
the primary release for all users [1]. In a campus, two of its modules matter: the Network
Access Manager (an 802.1X supplicant) and ISE Posture (the compliance agent for Cisco ISE). The
file covers those modules, the systems they run on, and licensing. Secure Client is part of the
[Cisco campus solution](campus-solution.md) but is licensed apart from the network; the NAC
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
[campus-solution.md](campus-solution.md#business-model).

## Open items

- **Scope of complimentary use.** The ordering guide grants complimentary use with Secure
  Connect, Secure Endpoint and Umbrella [2] but does not say whether it covers the Network
  Access Manager and ISE Posture.

## References

[1] "Release Notes for Cisco Secure Client (including AnyConnect), Release 5.1," Cisco, PDF modified Nov. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/vpn_client/anyconnect/Cisco-Secure-Client-5/release/notes/release-notes-cisco-secure-client-5-1.html (accessed 2026-12-06). Verification: opening note (5.1.21.2728 "the primary recommended release for all users"); "ISE Licensing Requirements" (ISE Premier on the administration node); "Network Access Manager Limitation With Windows Hello for Business"; "Cisco Secure Client Supported Operating Systems", Tables 1 to 3 (Windows, macOS, Linux module columns).

[2] "Cisco Secure Client Ordering Guide," Cisco, updated Sep. 8, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/anyconnect-secure-mobility-client/secure-client-og.html (accessed 2026-12-06). Verification: 1.2 Orderability (complimentary use); 2 Cisco Secure Client (posture with ISE, 802.1X and MACsec); 3 Licenses and Table 1 (Advantage with Network Access Manager; Premier with unified endpoint compliance and posture, "Identity Services Engine Premier/Apex is required and licensed separately"; 12 to 60 months; perpetual Advantage); 4 Ordering information (L-AC-PLS-LIC=, L-AC-APX-LIC=, minimum 25 unique users); 4.3 VPN only licenses.

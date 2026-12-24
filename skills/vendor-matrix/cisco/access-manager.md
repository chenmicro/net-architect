# Cisco Access Manager

**Scope: Cisco Access Manager, the NAC of the [Meraki campus](meraki-campus-solution.md)**, checked
Dec. 24, 2026. It is a cloud service inside the Meraki dashboard that authenticates users and
devices by 802.1X, MAC address or individual pre-shared key [1]. The file covers deployment models,
platforms, scale, placement, high availability, licensing, the policy model and its part of the
solution's Security sections. It follows the product file layout in
[campus-network.md](../../scenarios/campus-network.md#product-files).

The dashboard itself is in [meraki-dashboard.md](meraki-dashboard.md). Cisco's other NAC, which runs
on the customer's own servers, is in [ise.md](ise.md). The mechanisms (802.1X, MAB, RADIUS) are in
[nac.md](../../techniques/nac.md); see the [Cisco hub](cisco.md) for other product lines.

## Deployment models

| Network devices | How they reach the service |
|---|---|
| Switches and access points managed by the Meraki dashboard | Through the management tunnel that the device already has [2] |
| Anything else, Cisco or not | **Not supported** [2]. Use ISE |

- **Cloud only,** with nothing to install on the site [3].
- **When to choose ISE instead:**
  - some devices are outside the dashboard: another vendor's switches, a Catalyst 9800 controller;
  - more than 50 rules are needed (see [Scale](#scale));
  - computer and user must be checked together: that needs TEAP, which Access Manager does not
    support yet [1];
  - posture or MDM compliance decides on access: Access Manager does not check it [1];
  - an endpoint must change its access while connected: Access Manager does not support RADIUS
    Change of Authorization (Dec. 2026) [1].

## Platforms

**Network devices** [1]:

| Devices | From | 802.1X, MAB, VLAN | Group (Adaptive Policy) |
|---|---|---|---|
| CW91xx access points, and MR models from Wi-Fi 5 Wave 2 on | MR 30.7 | Yes | Yes, except MR20 and MR70 |
| MS130-X models, MS130R, MS150 | MS 17 | Yes | Yes |
| Other MS130 models, and the MS switches off sale | MS 17 | Yes | No |
| C9200L, C9300-M, MS390 | CS 17.1 or IOS XE 17.15 | Yes | Yes |
| C9200, C9200CX, C9300, C9350, C9500 high performance | IOS XE 17.18.1 | Yes | Yes |

Catalyst switches must be in cloud configuration
([Deployment models](meraki-dashboard.md#deployment-models)). The guide's open mode, where a port
lets an endpoint in before it has logged in, does not work with Access Manager on the MS130 and
MS150 [1].

**Regions.** Americas, Europe and Asia-Pacific. Not available in the Canada, China and India clouds
or in the US Government one [1], [4].

## Scale

Per organization, where the guide says so [1]:

| Item | Maximum |
|---|---|
| **Rules** | **50, in one rule group** |
| Clients (MAC addresses) | 500,000 |
| Local users; local groups | 500,000; 100,000 |
| Users read from Microsoft Entra ID; groups | 200,000; 100,000 |
| Entra ID tenants | 10 |
| Trusted certificate authorities | 10 |
| Session history | 30 days in the dashboard, 31 by API |
| Access policies for switch ports | 8 per dashboard network |

**Fifty rules is the limit that decides.** Rules cannot contain *or* conditions [1], so each
combination of user group, device type and place takes one. Count them before choosing.

## Placement

- **No server on the site and no extra firewall rule.** Requests use the management tunnel, whose
  ports are in [Platforms](meraki-dashboard.md#platforms).
- **Identity source.** Microsoft Entra ID is the only external directory in the guides. Password
  logins are checked against it one by one; users and groups are copied every 6 hours if that is
  turned on [1]. An on-premises Active Directory that is not synchronized to Entra ID cannot be used
  directly.

## High availability

The service has no local node. While the cloud is out of reach, each device falls back by itself:

| Access | What can be prepared | Effect |
|---|---|---|
| Wi-Fi, certificates (EAP-TLS) | *Extended Local Authentication*, enabled for the certificate authority and the SSID [5] | The access point checks the certificate. Rules are not evaluated: every client gets the VLAN of the SSID [5] |
| Wi-Fi, passwords (EAP-TTLS) | Nothing: these logins are not cached [1] | New clients cannot log in |
| Switch ports | *Critical Auth VLAN*, one for data and one for voice [1], [6]; on the MS130 and MS150 not with several clients per port ([meraki-campus-switch.md](meraki-campus-switch.md#endpoint-authentication)) | New clients land in that VLAN |
| Switch ports | RADIUS caching [2], on IOS XE from 17.18.1; on the C9350 from 26.1.1 [7] | Known clients are admitted from the cache |

- **Prepare both before going live.** They are options, not defaults.
- **Groups are lost on Wi-Fi during an outage,** since they come from the rules. A design that
  separates users only by group must accept that all of them share the SSID's VLAN meanwhile.

## Licensing

- **One licence, *Advantage*,** with all functions, separate from those of the switches and access
  points [3].
- **Counted by active endpoints:** the highest number of MAC addresses connected at the same time in
  a day. A user with a laptop and a phone takes two [3]. Guests admitted through Access Manager
  count too [1].
- **Compliance** uses the 90th percentile of the daily peaks of the last 10 days, so a single busy
  day does no harm. It is enforced for co-termination licences, not yet for subscriptions [3].
- **Groups need the network's Advantage tier as well.** Access Manager assigns the group; the switch
  or access point enforces it only with its own Advantage licence [3].

| Bought as | Order number | Terms |
|---|---|---|
| Subscription | LIC-ACCSMGR-A | For example 1, 3 or 5 years [3] |
| Co-termination | LIC-ACCSMGR-A-1Y to -10Y | 1, 3, 5, 7 or 10 years [3] |
| Enterprise Agreement | E3N-ACCSMGR-A | — [3] |

A 90-day trial exists for co-termination organizations only [3].

## How policy reaches the network devices

The service answers each login over the management tunnel of the device [2]. The device must already
know what the answer refers to: the VLAN, the group or the group policy.

| Result of a rule [1] | Used for | What to know |
|---|---|---|
| VLAN, by number or name | Wired, wireless | The name must exist in the network where the client logs in [5] |
| Voice domain | Phones on a switch port | Puts the phone into the voice VLAN of the port |
| Group (*Adaptive Policy*) | Wired, wireless | Needs the Advantage tier on the devices [3] |
| *Group policy*, by name | Wired, wireless | A switch applies only its Layer 3 rules, the MS130 and MS150 from MS 18 [8] |
| Key of the device | Wi-Fi | See [Endpoint authentication](#endpoint-authentication) |
| *SmartPorts* profile, since Nov. 12, 2026 [6] | Switch port | Replaces the settings of the whole port. Catalyst switches from IOS XE 17.18.2, not the C9350 [9] |

- **Use either a SmartPorts profile or single values in a rule.** Where both set a VLAN or a group,
  the profile wins on IOS XE [6].
- **A changed rule acts at the next login,** since the service cannot send a change to a connected
  client [1]. The time between logins is therefore a security setting. On switch ports Cisco
  recommends 8 to 24 hours [1]; on Wi-Fi it can be set per SSID from CWC 27.1.1 [10].

The rules between groups are not part of this product; see
[meraki-dashboard.md](meraki-dashboard.md#policy-model).

## Policy model

The *access rules* are one ordered list for the whole organization, wired and wireless.

| Part of a rule | Can be [1] |
|---|---|
| Match | EAP or MAC address, EAP method, wired or wireless, dashboard network, SSID, field of the certificate, Entra ID group or account state, client group, detected type of device, randomized MAC address, RADIUS attribute |
| Action | Deny; allow with the settings of the port or SSID; allow with the results of the table above |

- **Every condition of a rule must be true, and the first matching rule decides** [1].
- **The default rule refuses.** It can be changed to allow everything or to give restricted access
  [1].
- **A failed login is refused whatever the default rule says** [5], for example one with an
  unknown certificate.
- **Make each rule complete in itself.** When Entra ID does not answer, its attributes may be
  skipped, and the evaluation goes on with the next rule [1]. A wide permission further down would
  then catch employees.
- **Order:** exceptions first, then frequent cases. Inside a rule, put Entra ID and certificate
  conditions last [5].

**Rollout:**
1. Set the default rule to *Allow*, and use the service on one SSID or a few ports. A policy acts on
   a port at once, also for connected devices [5].
2. Read the session log, and write rules for what hits the default rule.
3. Extend site by site. Set the default rule to restricted access, and at the end to *Deny*.

The open mode of the switches, which would test logins without refusing anybody, is no alternative
here ([Platforms](#platforms)).

## Security

This product's part of the solution's Security sections. What spans products is in
[meraki-campus-solution.md](meraki-campus-solution.md#security).

### Endpoint authentication

| Method [1] | Checks | Use |
|---|---|---|
| EAP-TLS | Certificate; the user's Entra ID group is optional | Managed devices; the best choice |
| EAP-TTLS with PAP | Password, against Entra ID or the dashboard's own users | A step on the way to certificates |
| MAC address | Client group, vendor prefix or detected type | Devices without 802.1X |
| Key per device (iPSK) | MAC address in the service, the key in the access point | IoT on Wi-Fi |

- **No PEAP and no TEAP.** The rules know EAP-TLS and EAP-TTLS only, and TEAP is not supported yet
  [1]. PCs that log in with a Windows password by PEAP need another profile first.
- **Choose between user and computer certificates.** One identity field is set per certificate
  authority: the e-mail name for users, the DNS name for computers. Cisco says that both together
  are not possible at present [5].
- **Entra ID groups work for users,** not for computers [1].
- **Passwords:** the application must be exempted from multi-factor login in Entra ID, and Windows
  Hello does not work with EAP-TTLS [1]. Both speak for certificates.
- **Revocation** by list (CRL), fetched every hour [6]; at most 10 lists [1].
- **The server certificate is the same for all customers,** `eap.meraki.com` [1]. It proves that
  the client talks to Cisco's service, not that the network is yours. Fix name and authority in
  every client profile, and do not rely on it to expose a false access point.
- **Local users** need an e-mail address as name; rules cannot use their groups yet [1].

**Keys per device** come in three forms, set per rule: only the key of the device, that key with a
shared one as fallback, or one key for all clients of the rule [5]. Keys per device exist since
Sep. 9, 2026 [6].
- **A wrong key looks like a success.** The service checks the MAC address and never sees the key.
  In the log the client succeeds again and again, every 5 to 10 seconds [5].
- **WPA2 only;** see [meraki-campus-wlan.md](meraki-campus-wlan.md#wlan-security).

### Endpoint identification

- **What it detects:** type, manufacturer, model and system, from CDP, LLDP and DHCP. Generally
  available since Jul. 1, 2026 [6]. You cannot add rules of your own [1].
- **The first login comes too early.** The result is ready 2 to 5 minutes later [1] and changes
  nothing until the device logs in again. Give unknown devices restricted access that permits DHCP,
  and restart the port after a rollout.
- **Known devices** go into client groups, by hand, CSV file or API [5]. For printers and
  cameras that must work at the first connection, use groups and not detection.
- **Randomized addresses** can be matched by a rule of their own [1].
- **Spoofing.** No check for a copied MAC address was found. Detection by CDP, LLDP and DHCP can be
  imitated too, so give such devices a narrow group.
- **Guests' addresses pile up.** The service does not delete old clients; a script must do it
  [5].

### Posture

**None.** The service has no agent and does not ask device management for compliance [1]. What it
can check is a certificate that only managed devices receive. That proves a managed device, not a
healthy one; when the certificate is revoked, the device is out at its next login. Where health
decides on access, take [ISE](ise.md#posture).

### Guest and BYOD onboarding

- **Guests:** open access or a page with terms of use. The service adds a log, a filter by device
  and a group for guests [5]. Pages with a login, a sponsor or a code by SMS do not work on an
  SSID with MAC authentication [11], and so not together with this service. Run them on an SSID
  without it; that also saves the licences of the guests.
- **Personal devices:** the guides describe no portal and no certificate authority for them (Dec.
  2026). A key per device is the way that remains, entered by an administrator or by API.

### Infrastructure device authentication

Cisco's example admits access points by MAC address, from a client group, into the group
*Infrastructure* [5]. A certificate is better; see [Open items](#open-items).

### Threat containment

- **No quarantine at once.** A blocked client group refuses the device at its next login, not
  before.
- **To cut a device off now,** use the network device: exclude the client on Wi-Fi
  ([meraki-campus-wlan.md](meraki-campus-wlan.md#threat-containment)), or turn the switch port off.
- **From other products:** no document read describes a firewall or an endpoint product that
  triggers an action here (Dec. 2026).

## Open items

- **Certificates of the access points.** From CWC 27.1.1 an access point can log in with its factory
  certificate; Cisco describes this with a RADIUS server such as ISE [12]. Whether Access
  Manager accepts it, with Cisco's authority uploaded, is not stated. A session log in the
  deployment guide shows an access point logged in by EAP-TLS [5]. Test it before promising it.
- **Scope of the client limit.** The guide gives 500,000 clients without "per organization", which
  it states for users and groups [1]. No limit for sessions at one time was found.
- **Number of licences for a very large customer.** No maximum is stated in the ordering guide [3].
- **C9550.** It is in cloud configuration since IOS XE 26.2.1, but the guide's device table does not
  name it [1]. Cisco lists RADIUS caching and several authentications on one port as not supported
  on it [7].

## References

[1] "Access Manager," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager (accessed 2026-12-23). Verification: the introduction; "Access Rules" (default rule, skipped attributes, no OR operators); "Operators"; "Authentication" (TEAP); "Clients (Endpoints)" (profiling); "Endpoint EAP Configuration" (server certificate); "Organization Local Users"; "Multi-Factor Authentication (MFA)"; "Authorization" (no CoA); "Unified Endpoint Management (UEM)"; "Microsoft Entra ID"; "Devices" (table and footnote); "Switch Port Access Policies"; "Scale".

[2] "Cisco Access Manager Data Sheet," Cisco, updated May 4, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/access-manager/access-manager-data-sheet.html (accessed 2026-12-23). Verification: "Supported Network Devices"; "Built in authentication fallback mechanisms".

[3] "Cisco Access Manager: Licensing and Ordering Guide," Cisco, updated Apr. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/security/access-manager/access-manager-licensing-og.html (accessed 2026-12-23). Verification: sections 2.1, 2.3, 2.4, 3.1 to 3.3, 4 and 6.1.

[4] "Cisco Access Manager Licensing and Ordering Guide," Cisco Meraki Documentation, updated Dec. 8, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Product_Information/Cisco_Access_Manager_Licensing_and_Ordering_Guide (accessed 2026-12-23). Verification: the sentence on availability in the regional clouds.

[5] "Cisco Access Manager Deployment Guide," Cisco Meraki Documentation, updated Nov. 14, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Design_and_Configure/Cisco_Access_Manager_Deployment_Guide (accessed 2026-12-23). Verification: "Access Rules"; "Default Rule Authorization"; "Switch Port Access Policies"; "MAC Auth Bypass (MAB) for Wired IOT"; "Guest Wireless"; "iPSK for Wireless IOT"; "Certificate Authentication (EAP-TLS)"; "Guest Client Purge"; "Use for Extended Local Authentication" in the certificate settings.

[6] "Cisco Access Manager Release Notes," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Access_Manager/Product_Information/Cisco_Access_Manager_Release_Notes (accessed 2026-12-23). Verification: the entries of 2026-11-12 (SmartPorts, precedence), 2026-09-09 (iPSK per client), 2026-08-25 (CRL), 2026-07-15 (fallback options) and 2026-07-01 (profiling).

[7] "Cloud Configuration: Release Versions and Highlights," Cisco Meraki Documentation, updated Dec. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/Product_Information/Overviews_and_Datasheets/Cloud_Management_with_IOS_XE_Overview/Cloud_Configuration%3A_Release_Versions_and_Highlights (accessed 2026-12-23). Verification: "Features in 17.18.1"; "Features in 26.1.1"; footnote 1 of the model table (C9550).

[8] "Meraki MS Group Policy Access Control Lists," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Access_Control/Meraki_MS_Group_Policy_Access_Control_Lists (accessed 2026-12-24). Verification: "Requirements, guidelines and limitations"; "How it works".

[9] "SmartPorts," Cisco Meraki Documentation, updated Nov. 10, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Design_and_Configure/Configuration_Guides/Port_and_VLAN_Configuration/SmartPorts (accessed 2026-12-24). Verification: "Requirements, Guidelines, and Limitations"; "Application via RADIUS AV-pair".

[10] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-24). Verification: "CWC 27.1.1 Firmware Features" (session timeout per SSID).

[11] "Wireless Encryption and Authentication Overview," Cisco Meraki Documentation, updated Aug. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Encryption_and_Authentication/Wireless_Encryption_and_Authentication_Overview (accessed 2026-12-24). Verification: the table of association requirements and sign-on methods; the table of EAP types.

[12] "MACsec Support for Access Points," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/MACsec_Support_for_MR_Acces_Points (accessed 2026-12-24). Verification: "Supported hardware"; "Access switch compatibility"; "Authentication methods"; "Cipher suites"; "Fail-safe behavior".

# HPE Mist Access Assurance

**Scope: HPE Mist Networking Access Assurance (Juniper Mist Access Assurance), the NAC of the HPE
Juniper Networking campus**, checked Dec. 23, 2026. It is a cloud service in HPE Mist that
authenticates users and devices by 802.1X, MAC address or individual pre-shared key [1], [2]. The
file covers deployment models, platforms, scale, placement, high availability, licensing, the policy
model and its part of the solution's Security sections. It follows the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

The Mist cloud itself is in [juniper-mist.md](juniper-mist.md), and the solution in
[juniper-campus-solution.md](juniper-campus-solution.md). The mechanisms (802.1X, MAB, RADIUS,
RadSec) are in [nac.md](../../techniques/nac.md); see the [HPE hub](hpe.md) for other product lines.

## Deployment models

| Network devices | On the site | How they reach the service |
|---|---|---|
| Mist access points and EX switches | Nothing more [1] | Each device opens a RadSec tunnel to the cloud [1] |
| Other vendors' switches, access points, controllers and firewalls | A Mist Edge with the Auth Proxy | RADIUS to the Mist Edge, which wraps it in RadSec to the cloud [1] |
| Either, with local fallback | A Mist Edge at the site with Site Survivability | As above, plus a second path to the Mist Edge; see [High availability](#high-availability) |

- **Cloud only.** The policy service has no on-premises form in the guide; the Mist Edge relays or
  caches.
- **One Auth Proxy can serve several sites** [1]. The guide recommends a few Mist Edges in different
  data centers for redundancy [1].
- **Give the Auth Proxy its own Mist Edge**, apart from the WLAN tunnels [1].

## Platforms

- **EX switches** [1]: Junos OS 20.4R3-S7, 22.3R3, 22.4R2 or 23.1R1, or later in each case; the
  EX4000 from 24.4R1-S2.15.
- **Mist access points:** firmware 0.6 or later [1].
- **Mist Edge as Auth Proxy.** On a virtual machine it is the ME-VM-OC-PROXY, which needs one
  network interface [1]. Which appliances qualify is unclear; see [Open items](#open-items).

## Scale

The documents read give no limit on clients or logins per second; see [Open items](#open-items).

## Placement

- **Nearest service point.** The service connects each device to the closest location [1]. The guide
  lists source addresses for US West, US East, Paris, Frankfurt, Singapore, Sydney and the US
  government cloud [1]. It gives no latency figure.
- **Firewall:** outbound TCP 2083 to `radsec.nac.mist.com`, or `radsec-eu.nac.mist.com` in the EU
  [2].

## High availability

**Without the cloud and without Site Survivability,** clients already admitted keep working and roam
[1]. A new client has no server to authenticate it.

**Site Survivability (NAC Edge)** adds a cache on a Mist Edge at the site. Access points and
switches keep a second RadSec tunnel to it, and other vendors' devices use it as their RADIUS server
[1].

| | While the cloud is out of reach [1] |
|---|---|
| Works | EAP-TLS, checked against the organization's CA; MAC authentication from the cache |
| Known client | Gets its cached VLAN and attributes |
| Unknown client | Gets a default VLAN, one for MAC authentication and one for EAP-TLS |
| Does not work | Password logins (EAP-TTLS), lookups in identity providers, MDM-based policy |

- **Cache:** refreshed from the cloud every 30 minutes; an entry lives 7 days by default, 1 to 30 by
  setting [1]. Set it longer than the longest usual absence of a device.
- **It needs** its own subscription, at least one Mist Edge at the site, and the CA and server
  certificates loaded beforehand [1].

## Licensing

Subscriptions are per active client: the average number of clients active at the same time, over 7
days [1]. Terms are 1, 3, 5 or 7 years [2].

| Subscription | Order number | Gives [2] |
|---|---|---|
| Standard | S-CLIENT-S | EAP-TLS, EAP-TTLS, PEAP-TLS, TEAP, MAC authentication, pre-shared keys per device (IoT Assurance) |
| Advanced | S-CLIENT-A | Standard, plus MDM and firewall integrations, and client onboarding with a PKI |
| Site Survivability | S-CLIENT-SS | Local authentication when the cloud is out of reach; its term matches the main subscription |

- **PEAP with MSCHAPv2 is not supported**, except for eduroam visitors [1]. Endpoints that log in
  with a Windows password must move to certificates or EAP-TTLS first.
- **Other vendors' devices** add a Mist Edge to the cost [2].

## How policy reaches the network devices

The service answers each login over the RadSec tunnel with RADIUS attributes. The device must
already know what they refer to: the VLAN, the role, or the rules for the group.

| Result of the login | Sent as | Enforced by |
|---|---|---|
| VLAN, by number or name | Standard VLAN attributes [1] | Access point or switch |
| Several VLANs on one port, for an access point | `Egress-VLAN-Name` [1] | Switch |
| Role | User role [3] | Access point (WxLAN rules) or switch (switch policy) |
| Group tag | Group-based policy tag [1] | Access switch |
| Session time | 3,600 to 604,800 seconds [1] | Both |
| Anything else | Standard or vendor attributes that you write yourself [1] | Any vendor's device |

- **Other vendors' devices.** State the vendor when you add the device to the Auth Proxy. The
  service then picks the right attributes for VLAN, role and session time [1].
- **One rule for all sites.** Name the VLAN by a site variable; each site fills in its own number
  [1].
- **The rules behind a role or tag** are not in this product. They are written in Mist
  ([juniper-mist.md](juniper-mist.md#policy-model)).

## Policy model

An **auth policy** is one ordered list for the whole organization, wired and wireless.

| Part of a rule | Can be [1] |
|---|---|
| Match | Login method, wired or wireless, site or site group, SSID, certificate field, directory group, MAC address or vendor prefix, label of a registered endpoint, compliance, threat severity |
| Action | Allow or block |
| Result | VLAN, role, group tag, session time, other attributes |

- **Nothing is allowed by default.** Without a rule, every login is refused [1].
- **The first match decides,** and later rules are not read [3]. Put the special cases above the
  general ones. Rules can be grouped; the order of the whole list stays the same [4].
- **Roll out with *Dry Run*.** Such a rule counts the clients it would have matched and changes
  nothing [1]. It tests one rule at a time; the clients still need another rule that lets them in.
- **Give Marvis Minis its own rule.** This test function logs in regularly as `minis-radius-user`,
  and its refusals otherwise fill the last rule's count [1].

## Security

This product's part of the solution's Security sections. What spans products is in
[juniper-campus-solution.md](juniper-campus-solution.md#security).

### Endpoint authentication

| Method | Checks | Use |
|---|---|---|
| EAP-TLS | Certificate; the directory is optional [1] | Managed devices; the recommended method |
| TEAP | Certificate of the machine, then of the user [1] | Windows 10 and later only |
| PEAP with EAP-TLS inside | Certificate [1] | Windows profiles that need PEAP |
| EAP-TTLS with PAP inside | Password, against the directory [1] | A step on the way to certificates |
| EAP-TTLS with EAP-TLS inside | Certificate, with the user name hidden [4] | Privacy |
| MAC address | Address or vendor prefix, or a registered endpoint [1] | Devices without 802.1X |
| Key per device or user (MPSK) | The key [1] | IoT and personal devices on Wi-Fi |

- **PEAP with MSCHAPv2 does not work** [1]. Windows and Apple devices try it by themselves when a
  user types a password, so EAP-TTLS needs a profile on every device [1]. Plan certificates instead.
- **Passwords and multi-factor login** do not go together in 802.1X. HPE advises against password
  logins for personal devices [1].
- **TEAP needs work on the PC.** Intune has no setting for it on Wi-Fi without a custom XML profile,
  and Windows logs the user in after the machine only with single sign-on set in the profile [1].
  The machine certificate alone can also be accepted, since July 2026 [4].

**Directories** [1]: Microsoft Entra ID, Okta and Google Workspace, by OAuth or LDAPS. A custom
LDAPS server is possible too, so an Active Directory on site must be reachable from the service's
public addresses. HPE asks to filter that access by certificate rather than by address [1].

**Certificates:**
- **Client certificates** come from your own authority, or from the *Onboard CA* that the service
  runs [1].
- **From the Onboard CA** they reach managed devices by SCEP, through Intune or Jamf [1]. When a
  device is removed there, revoke its certificate by hand in the portal [1].
- **Revocation check (OCSP),** for external authorities, off by default (Nov. 2026) [5]. Once on, a
  login is refused whenever the responder gives no valid answer within 2 seconds [1]. There is no
  setting to let clients in. The responder becomes as critical as the NAC: make it redundant and
  reachable from the internet.
- **Server certificate.** By default from the organization's own Mist authority, under the name
  `auth.mist.com` [1]. Put that authority and name in every client profile, or load your own
  certificate, without a wildcard [1].

**Keys per device.** The lookup in the service lifts the limit of 5,000 keys per access point that
the local lookup has [6]. With WPA3, each key must be tied to MAC addresses or vendor prefixes
beforehand; see [juniper-campus-wlan.md](juniper-campus-wlan.md#wlan-security).

**Administrators of the network devices.** The service can check their logins over RADIUS [1]. It
does not support TACACS+ [3]. Where each command must be authorized, keep a separate TACACS+ server.

**Visitors of a federation:**
- **eduroam** needs a dedicated Mist Edge as proxy, with a public address, toward the national
  RADIUS servers [1]. Your own users on your campus do not pass it [1].
- **OpenRoaming** is built in since July 2026, with no proxy of your own; one per organization [4].

### Endpoint identification

- **What a rule can use:** the MAC address, its vendor prefix, and labels you give to registered
  endpoints [1]. No rule by detected device type is described; see [Open items](#open-items).
- **Endpoint list.** Register devices one by one or by CSV file, with name, VLAN, role and labels
  [1]. Bring the inventory of printers, cameras and IoT devices to the project.
- **Spoofing.** A MAC address is easy to copy, and HPE advises limited access for devices that log
  in with it [3]. No check for a copied address was found in the service; on Wi-Fi, Mist has an
  alert for it ([juniper-campus-wlan.md](juniper-campus-wlan.md#wlan-security)). Give such devices a
  narrow role, and accept a wired address only at its own site.
- **Unused entries.** The service can label endpoints not seen for 30 to 180 days, 90 by default
  [1]. Use the label in a rule that blocks them.

### Posture

There is no agent of its own for posture. The service asks the products that manage the endpoint:

| Product | Tells | How soon after a change |
|---|---|---|
| Intune, Jamf Pro, SOTI MobiControl | Compliant or not | At the next query, every 2 hours [1] |
| Workspace ONE | Compliant or not | At once with webhooks, else every 2 hours [4] |
| CrowdStrike Falcon | Highest severity of the open detections | At once, by webhook [1] |

- **The first login is not checked.** The query runs after the login, to save time [1]. Give
  *Unknown* devices a quarantine VLAN; the service then moves them by change of authorization (CoA).
- **Intune can add its own delay:** it checks its devices every 8 hours by default [1].
- **Matching the device.** By MAC address, only if the client does not randomize it, or by an
  identifier in the certificate [1]. Put the identifier in the certificate template. EAP-TTLS can
  match by MAC address only [1].
- **Access points** need firmware 0.14 for CoA [1].
- **Subscription:** Advanced for device management [2]. The table does not name CrowdStrike; confirm
  it.

### Guest and BYOD onboarding

**Personal devices** have two ways:

| | Key (PSK portal) | Certificate (NAC portal) |
|---|---|---|
| User | Logs in to the company directory, gets a personal key [1] | Logs in, installs the Marvis Client app, which loads certificate and Wi-Fi profile [1] |
| Devices | Any with WPA2 | Windows 10, macOS 14, Android 12, iOS 16, or later [1] |
| Directory | Any with SAML 2.0 [1] | Any with SAML 2.0 [1] |
| Subscription | Standard [2] | Advanced [2] |

- **Prefer certificates** for devices that reach company data, and keys for consoles and other
  devices without 802.1X.
- **WPA3 with several keys has no self-service** [1]. An administrator must enter each device.

**Guests.** The portal is a function of the WLAN, not of this product; see
[juniper-campus-wlan.md](juniper-campus-wlan.md#guest-and-byod-onboarding). For wired guests see
[Open items](#open-items).

### Threat containment

- **From endpoint security:** a CrowdStrike detection changes the severity, and the service logs the
  client in again under the matching rule. Choose between a new login (the default) and a disconnect
  [1]. When the detection is closed, access returns by itself.
- **To firewalls:** the service tells Palo Alto Networks and Juniper SRX firewalls the user, address
  and role of each client, and its logout [1]. The firewall can then write rules by user. It needs
  the Advanced subscription [2], and the service must reach the firewall's management interface from
  its public addresses [1].
- **Role limits on the firewall.** By default all directory groups of the user are sent. Send the
  *Policy Role* only, where users have many groups [5].
- **From firewalls:** no document read describes a firewall that quarantines a client through this
  service. It has a public programming interface [3]; that would be an integration project.
- **By hand:** label the endpoint and block the label.

## Open items

- **Limited availability.** The guide of Dec. 10, 2026 says Access Assurance "has limited
  availability" and to contact HPE if the menu is missing [1]. Confirm it for the customer's
  region before offering it.
- **Mist Edge models for Auth Proxy and Site Survivability.** The Access Assurance guide says Auth
  Proxy runs on every Mist Edge platform [1]; the Management Guide names only the ME-X1-M and the
  ME-VM-OC-PROXY, for both functions [2]. The ME-X1-M is off sale since Feb. 15, 2026
  ([juniper-campus-wlan.md](juniper-campus-wlan.md)). The ME-VM-OC-PROXY satisfies both documents.
- **Other subscriptions.** The documents do not say whether Access Assurance needs Wi-Fi or Wired
  Assurance on the network devices, for example where all of them are another vendor's.
- **Rules by device type.** The guide's use cases speak of policy by "discovered or profiled device
  category", but its list of match criteria has no such type [1]. Ask HPE for a demonstration where
  profiling is required.
- **Change of authorization on switches.** The Intune topic says it goes to the access point or the
  switch; the CrowdStrike topic names access points only [1]. Ask HPE for the Junos OS release that
  supports it before promising quarantine of wired clients. Also in
  [juniper-campus-solution.md](juniper-campus-solution.md#open-items).
- **Wired guests.** No guest portal for wired clients is described [1]. The switches have their own;
  see [juniper-campus-switch.md](juniper-campus-switch.md#endpoint-authentication).
- **Scale.** No figure for clients per organization or logins per second was found. Ask HPE for
  large sites.

## References

[1] "HPE Mist Networking Access Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-access/mist-access.pdf (accessed 2026-12-23). Verification: "Frequently Asked Questions" (subscription basis, Junos OS and firmware releases, source addresses, loss of the cloud, authentication methods, limited availability); "Site Survivability"; third-party devices, "Design Considerations" (Auth Proxy) and "About RADIUS Attributes"; "Configure Authentication Policy"; "Configure Authentication Policy Labels", Table 10; "Add Identity Providers"; the topics on Intune, JAMF, Workspace ONE, SOTI and CrowdStrike; "Use Digital Certificates"; "OCSP Validation Outcomes"; "Configure EAP-TEAP Authentication for a Windows Device"; "Configure Client Device for EAP-TTLS Authentication"; "WPA3 Radius PSK Support"; "Endpoints"; "Self-Provisioning for IoT and Personal Devices"; "Client Onboarding Through a NAC Portal Using the Marvis Client App"; "Use Case: Edge Proxy for Eduroam"; "Configure Palo Alto and Juniper SRX Firewall Integration".

[2] "HPE Mist Management Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-management/mist-management.pdf (accessed 2026-12-23). Verification: "HPE Mist Networking Access Assurance" (Table 49 and the text before it); "Ports for Access Assurance (NAC), Wired Assurance, and WAN Assurance".

[3] "Juniper Mist Access Assurance," Juniper Validated Design, HPE Juniper Networking, published June 4, 2025. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/jvd/jvd-mist-access-assurance-nac/jvd-mist-access-assurance-nac.pdf (accessed 2026-12-23). Verification: "Network Policy Enforcement and Microsegmentation"; "Architecture: Why Use the RADIUS Protocol?" (TACACS+ not supported, note on MAB); "API-Driven Architecture"; "Recommendations" (rule order, MAC authentication).

[4] "July 23, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/july-23rd-2026-updates.html (accessed 2026-12-23). Verification: chapter "Access Assurance" (OpenRoaming, Workspace ONE webhooks, rule groups, TEAP with a machine certificate, EAP-TLS within EAP-TTLS).

[5] "November 30, 2026 Updates," Mist Product Updates, HPE Juniper Networking. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/product-updates/2026/november-30th-2026-updates.html (accessed 2026-12-23). Verification: "OCSP validation for external certificate authorities"; "User role source selection for firewall integrations".

[6] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Configure and Manage Pre-Shared Keys", "Additional Options with Access Assurance".

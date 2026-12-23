# HPE Aruba Networking Central

**Scope: HPE Aruba Networking Central, the management platform of the Aruba campus, in its three
forms: the cloud service, Central On-Premises 3.x (3.0.4.5) and Central On-Premises 2.x (2.5.8)**,
checked Dec. 23, 2026. Central configures and monitors the switches, access points and gateways, and
its NetConductor functions build the campus fabric [1]. The file covers deployment models,
platforms, scale, latency, high availability, licensing, fabric automation, the policy model,
Central's part of Security (its NAC service, Central NAC, and its endpoint profiling, Client
Insights), application experience, zero-touch onboarding, monitoring and the AI assistant. It
follows the product file layout in
[campus-network.md](../../scenarios/campus-network.md#product-files).

The cloud service is the baseline. A line that starts with **On-premises** gives what differs
there, with its release. The solution as a whole, and how to choose between the three forms, is in
[aruba-campus-solution.md](aruba-campus-solution.md#business-model). The devices are in
[aruba-campus-switch.md](aruba-campus-switch.md) and [aruba-campus-wlan.md](aruba-campus-wlan.md);
see the [HPE hub](hpe.md) for other product lines.

Left out: Central for managed service providers, the virtual private cloud form, SD-Branch, and
the government appliances and subscriptions.

## Deployment models

| | Cloud | On-Premises 3.x | On-Premises 2.x |
|---|---|---|---|
| Release | Continuous, run by HPE | 3.0.4.5 (Dec. 2026) [2] | 2.5.8 (June 2026) [3] |
| Generation | Current Central | Built on current Central [4] | Classic Central, the previous generation [4] |
| Runs on | HPE's cloud, in the regions under [Platforms](#platforms) | One to 11 servers at the customer's site [5] | One to 11 servers at the customer's site [6] |
| Internet connection | Required | Not required [5] | Not required [7] |
| Wireless | AOS-10 access points and gateways [8] | AOS-10 access points and gateways [4], [9] | AOS-8: Instant access points, and campus access points with their controllers [6], [10] |
| Switches | AOS-CX; AOS-S, with configuration in early access [8] | AOS-CX [5]; for AOS-S see [Open items](#open-items) | AOS-CX and AOS-S [6] |
| NetConductor fabric | Yes [11] | No [12] | Yes, on AOS-CX switches [13] |
| Copilot and Agentic Mesh | Yes [11] | No; AI Search is included [12] | — |

- **On-premises 3.x has a hard cut-off.** Releases before 3.0.4.0 shut their services down on
  Sep. 30, 2026, and since Oct. 31, 2026 such a deployment needs a fresh installation [2].
- **New features reach the on-premises form later** than the cloud [1].

## Platforms

**Cloud regions** [14]:

| Area | Regions |
|---|---|
| Americas | US-1, US-2, US West 4, US West 5, CA Central |
| Europe | EU-1 to EU-4, UK West 2 |
| Middle East | UAE North |
| Asia Pacific | AP South, AP Northeast, AP SouthEast |
| China | CN North, CN-2 |

Devices reach their region over HTTPS (TCP 443). AOS-CX switches use other host names than access
points and gateways, so a firewall in front of both needs both lists [14].

**On-premises 3.x servers** [5], [12]:

| Server | Order number | CPU cores | Memory | Drives | Notes |
|---|---|---|---|---|---|
| HPE ProLiant DL365 Gen11 | S6F39A | 128 | 1,024 GB | 7 × 1.6 TB SSD, RAID 6 | 3.x only |
| HPE ProLiant DL360 Gen11 | S4P01A | 48 or 128; see [Open items](#open-items) | 512 GB | 5 × 1.6 TB SSD, RAID 6 | 2.x and 3.x |
| HPE ProLiant DL360 Gen10 | None in the ordering guide | 40 | 512 GB | 4 × 960 GB SSD, RAID 0 | No FIPS mode |

- **These servers only.** 3.x installs as an appliance, or on a customer's own server of the same
  model and specification [5], [12].
- **Mixing.** DL360 Gen10 and Gen11 can share a cluster; DL360 and DL365 cannot [4].
- **Network** [5], [4]:
  - All nodes in one data center and one VLAN, with 10 Gbps between them.
  - A name and address for each node, one virtual address for the cluster, and four more names that
    resolve to it.
  - A /16 and a /23 for the cluster's internal use, overlapping nothing in the network.

## Scale

**Cloud.** The documents read give no device limit per account for the current Central; the Classic
Central FAQ says "Unlimited" [15]. REST API calls start at 5,000 a day and grow with the number of
subscribed devices [11].

**On-premises 3.x** (3.0.4.5) [5]. The mixed columns apply together:

| Nodes | DL360: APs only | DL360: switches only | DL360: mixed, APs + switches | DL365: APs only | DL365: switches only | DL365: mixed, APs + switches |
|---|---|---|---|---|---|---|
| 1 | 2,000 | 500 | 1,500 + 500 | — | — | — |
| 3 | 4,000 | 800 | 3,200 + 800 | 10,000 | 2,000 | 8,000 + 2,000 |
| 5 | 8,000 | 1,600 | 6,400 + 1,600 | 20,000 | 4,000 | 16,000 + 4,000 |
| 7 | 12,000 | 2,400 | 9,600 + 2,400 | 30,000 | 6,000 | 24,000 + 6,000 |
| 9 | 16,000 | 3,200 | 12,800 + 3,200 | 40,000 | 8,000 | 32,000 + 8,000 |
| 11 | 20,000 | 4,000 | 16,000 + 4,000 | 50,000 | 10,000 | 40,000 + 10,000 |

- **The switch figures count AOS-CX only** [5].
- **Small DL360 clusters lose features, not only capacity** [5]. With one or three nodes, 3.x has
  no Open Locate, location analytics, gateway intrusion detection and prevention, AirGroup, unified
  communications monitoring, web content classification, streaming API, extensions, or client
  classification rules and tags. One node also has no AI alerts or insights. Start at five DL360
  nodes where the design needs any of these.

**On-premises 2.x** (2.5.8) [6]:

| Nodes | Campus APs and controllers | Instant APs | Switches | Mixed, APs + switches |
|---|---|---|---|---|
| 1 | 2,000 | 2,000 | 1,000 | 1,600 + 400 |
| 3 | 8,000 | 8,000 | 3,000 | 6,000 + 2,000 |
| 5 | 16,000 | 12,000 | 4,000 | 12,000 + 4,000 |
| 7 | 25,000 | 25,000 | 6,000 AOS-CX or 10,000 AOS-S | 19,000 + 6,000 AOS-CX, or 15,000 + 10,000 AOS-S |
| 11 | 40,000 | 34,000 | 6,000 AOS-CX or 10,000 AOS-S | 34,000 + 6,000 AOS-CX, or 30,000 + 10,000 AOS-S |

One node has no high availability, API gateway, rogue detection (RAPIDS) or live packet capture; one
and three nodes have no AI Insights [6].

## Latency

| Path | Limit | Source |
|---|---|---|
| Devices to the cloud | 500 ms round trip | Classic Central FAQ [15] |
| Access point to Central NAC | 250 ms round trip recommended; logins time out at 1,000 ms | HPE's test with 802.1X [43] |
| On-premises 3.x, between the two clusters of a disaster recovery pair | 200 ms, with at least 10 Gbps | [9] |
| On-premises 3.x, inside a cluster | No figure; one data center, one VLAN, 10 Gbps | [5] |
| Devices to an on-premises 3.x cluster | Not stated; see [Open items](#open-items) | [5] |

Plan about 3 KBps or more per device towards the cloud [15]. HPE recommends the on-premises form
where the path to the cloud is slow or intermittent, a ship on a satellite link for example [1].

## High availability

**Cloud.** HPE runs the redundancy. When a site loses Central, access points, gateways and switches
keep their last configuration and keep forwarding, and authentication continues against any server
the site can still reach. Users who authenticate through Central's own cloud service cannot join
anew, and configuration changes, zero-touch provisioning and monitoring stop [16], [15]. What stops
on the WLAN, function by function, is in
[aruba-campus-wlan.md](aruba-campus-wlan.md#high-availability).

**On-premises 3.x, inside one cluster.**
- Three nodes or more are needed; one node has no high availability [5].
- The cluster keeps working when one server fails [12]. Two failed nodes are a condition for
  automatic failover to the other site [17].

**On-premises 3.x, between two sites** (disaster recovery):
- **The pair** [9]: two clusters with the same software, server model, number of nodes and kind of
  deployment. IPv4 only.
- **Not supported** (3.0.4) [18]: one-node clusters, FIPS mode and dual stack.
- **Device releases** [9]: access points and gateways from AOS-10 10.8.1.0; AOS-CX 10.13.1161,
  10.16.1030 or 10.17.1001.
- **What is copied** [19]: device configuration every 15 minutes; service configuration and
  subscriptions every 2 hours. Monitoring history, alerts and reports are not copied.
- **Failover** is manual or automatic. Automatic failover waits 4 hours by default, and can leave
  both clusters active when only the link between them fails [17].
- **Recovery time** [20]: the failover takes about 2 hours, and pushing configuration from the
  new primary about 2 hours more. With the default wait, an unattended failure therefore costs about
  6 hours before Central is back and 8 before it can push configuration. The network keeps running
  meanwhile only as far as the outage behaviour above allows.

**On-premises 2.x** (2.5.8) pairs two clusters in the same way, one-node clusters included, through
an external backup server that both reach [21].

## Licensing

**Per device, in two tiers.** Every access point, switch and gateway needs its own subscription, for
1, 3, 5, 7 or 10 years [11], [12]. Software support is included; hardware replacement is a separate
contract [11], [12].

| Device | Foundation | Advanced | Advanced with security |
|---|---|---|---|
| Access point | One for all models | One for all models | — |
| Switch | By class, 1 to 5 | By class, 1 to 5 | — |
| Gateway for the WLAN | None [22] | By family: 9000 and 7000; 9100; 9200 and 7200 | 9100; 9200 [11], [12] |

**Switch classes** [11], [12]:

| Class | Switches |
|---|---|
| 1 | 6000, 6100, 4100i, 2530, 2540, 6200 with 12 ports, 2930 with 8 or 12 ports |
| 2 | 6200 and 2930 with 24 or 48 ports, 6300L |
| 3 | 6300F, 6300M, 3810 |
| 4 | 6400, 5400R |
| 5 | 8100, 8320, 8325, 8360, 8400, 9300, 10000 |

The cloud guide does not name the 4100i, and neither guide names the 5420 [11], [12]; ask HPE for
the class before quoting either.

**What Advanced adds:**
- **The fabric.** Every switch and gateway in a NetConductor fabric needs Advanced [1]; for access
  points see [Open items](#open-items). User-based tunneling, the centralized design, does not [1].
- **AOS-CX advanced features.** Managed by Central, a switch gets the features of the AOS-CX
  Advanced feature pack from its Advanced subscription, with no separate licence [11], [1].
- **Client Insights**: machine-learning classification, tags, behaviour analysis, and input from
  endpoint security and device management products. Foundation has profiling and application
  correlation [23].
- **Location**: the Open Locate streaming API; automatic placement and the REST API are in
  Foundation [24].
- **AI, by share of the estate.** Copilot needs every device of the account on Advanced, and the
  Advanced insights at least 90% [25]. A design that mixes tiers to save money loses them.

**Bought on top:**
- **Central NAC Pro**, per concurrent client. The core functions come with any device
  subscription [11], [26]; the differences are in
  [Endpoint authentication](#endpoint-authentication). Once Pro is applied, every client on Central
  NAC takes a licence, guests included [40].
- **Gateway security,** as the tier "Advanced plus Security": intrusion detection on the gateway
  ([aruba-campus-wlan.md](aruba-campus-wlan.md#threat-containment)).
- **User Experience Insight**, per sensor and per agent; see [aruba-uxi.md](aruba-uxi.md).
- **Gateway capacity licences** of the 9240, in
  [aruba-campus-wlan.md](aruba-campus-wlan.md#access-controllers).

**Two kinds of order number** [1], [27]:
- **AAE**: starts when the key is sent. A 30-day extension is added to its end date.
- **AAS**: can start up to 90 days later, if the seller selects it at the order, and allows
  upgrades during the term and a common end date.

**At expiry.** There is a 30-day grace period, with e-mails 90, 60, 30 and 1 days before the end
[11], [12]. A device whose subscription ends takes another free one of the same kind when automatic
assignment is on. Otherwise Classic Central disconnects it [22], and on-premises 3.x marks it
unlicensed [28]. What a disconnected device still does is in [Open items](#open-items).

**On-premises:**
- **Own order numbers.** On-premises subscriptions are sold apart from the cloud ones [11], [12].
- **Without internet** (2.5.8) [7], [29]: the key is turned into a licence file on HPE's support
  portal, carried in and uploaded. HPE's support generates it, and a file serves one installation
  only. Subscriptions bought before June 24, 2023 cannot be used this way.
- **AOS-8 controllers** have their own Foundation subscription, for 2.x only [12].

## Overlay

How Central builds the campus fabric. What the fabric is, its roles and its size are in
[aruba-campus-solution.md](aruba-campus-solution.md#overlay).

**The workflow is documented in Classic Central** [31], [32]. The documents read of the current
Central describe an EVPN profile, set on its own, and no fabric workflow [33]. A device moved to a
device group of the current Central can no longer be configured in Classic Central [34]. So decide
where a fabric will be managed before its switches are onboarded, and see [Open items](#open-items).

| Step | What Central does | What stays manual |
|---|---|---|
| Underlay | Point-to-point routed links and single-area OSPF [1] | Management access, VSX pairs and VSF stacks beforehand; any other routing protocol [1] |
| Overlay | iBGP EVPN, personas, VXLAN tunnels, anycast gateways, DHCP relay, static VXLAN to the gateways and extended edges [1] | Multicast [32] |
| Between fabrics | eBGP EVPN between borders, border leaders, stretched VLANs [35] | The underlay between sites, where it is not in the same OSPF design [1] |
| To the outside | — | All of it, with MultiEdit on the border [1] |

- **One group.** All switches of a fabric are in the same Central group [32].
- **Do not edit what the underlay workflow wrote,** in the interface or with MultiEdit. HPE does
  not support it, and it can stop traffic [1].
- **In-band management** loses its path to Central when the links become routed. Plan a management
  VLAN, or give the first default route a higher administrative distance than OSPF, 120 for example
  [1].

**On-premises 2.x** (2.5.8) has the workflow, on the switch series listed in its own persona table
[13].

**On-premises 3.x** has no fabric workflow [12]. The 3.0.4.0 guide has profiles for EVPN, VXLAN
tunnels and VNIs, and one for user-based tunneling [36]. The centralized design is therefore
available; a fabric built from single profiles is described in none of the documents read.

## How policy reaches the network devices

| What | How it reaches the device | Goes to |
|---|---|---|
| Roles, role-to-role rules | Configuration pushed by Central [1] | Switches, gateways; see [Policy model](#policy-model) |
| The client's role, VLAN and session time from Central NAC | RADIUS over TLS (RadSec), TCP 2083 [41] | AOS-CX from 10.15, access points; for tunnelled WLANs access point and gateway from AOS 10.8 [42] |
| The same, for other vendors' devices | RADIUS to a gateway, which relays it over RadSec [44] | Any switch or access point, through a gateway on AOS 10.7.2 or later |
| A change during the session | Dynamic authorization over the same TLS connection [41] | The same devices |

- **Open TCP 2083 to the internet** from every switch and access point that authenticates.
- **Certificates.** The switch proves itself with its factory certificate [41], so there is no
  shared secret to manage.

## Policy model

**Who may talk to whom:**

- **Roles** are created once for the whole account and pushed to the devices [1]. Each has a group
  policy ID: automatic, or chosen from 100 to 8,191 (on-premises 3.0.4.0) [36].
- **Rules** are written from role to role [1]. In the Classic Central fabric they take no protocol
  or port [32]; see [Open items](#open-items).
- **Access points** do not receive global roles, only gateways and AOS-CX switches do [32], [38].
  Roles for bridged WLANs are created in the access points' own group; see
  [aruba-campus-wlan.md](aruba-campus-wlan.md#wireless-policy-enforcement).
- **Names:** AOS-CX accepts no spaces in role and rule names (on-premises 3.0.4.0) [36], and upper
  and lower case count [37].

**Who gets which role (Central NAC):**
- **Order.** An authentication profile names the network, the method and the identity store. An
  authorization policy then returns the role [45].
- **Denied by default.** A new policy holds one rule, deny all [45].
- **Conditions.** Core matches user groups, the type of client and its tags, and returns a role with
  a fixed session of 8 hours. Pro adds own policies, more conditions, VLANs and session time [40].
- **Changes.** A policy change applies when a client logs in again. A change in the user's group or
  the client's tags triggers that by itself [45].

## Security

Central's part of the solution's Security sections: Central NAC and Client Insights, in the cloud
service. What spans products is in [aruba-campus-solution.md](aruba-campus-solution.md#security).

**On-premises:** Central NAC is not supported on Central On-Premises [39]. Use ClearPass there.

### Endpoint authentication

**Central NAC** is an authentication service run by HPE.

| | Core (in every subscription) | Pro |
|---|---|---|
| 802.1X | EAP-TLS | EAP-TLS |
| Certificates for it | Issued by Central NAC, valid 365 days | Also your own authority; 90, 180 or 365 days |
| MAC authentication, guest portal | ✓ | ✓ |
| Keys per device (MPSK) | 5,000 | No limit; expiry can be set |
| Identity stores | One | Several |
| Other vendors' devices | | ✓, through a gateway |

Source: [40]. An empty cell means that the tier does not include it.

- **EAP-TLS is the only 802.1X method listed** [40]. A site with password logins (PEAP), or with
  machine and user logins joined by TEAP, needs ClearPass or new certificates first.
- **Identity stores:** Microsoft Entra ID, Google Workspace and Okta [46]. None of the pages read
  describes a direct link to an Active Directory on site.
- **Size of an account:** 475,000 users in the identity store and 100,000 MAC addresses [47].
- **MAC authentication from AOS-CX** must use PAP; CHAP is not supported [48].
- **Own keys per user.** Users fetch their key from a portal; deleting the user in the identity
  store deletes the key and ends the session [49]. MPSK works with WPA2 only, so not at 6 GHz [49].
- **AOS-CX 10.15 with Central NAC** drops and rebuilds its connection about every five minutes [48].
  Use a later release.
- **When Central cannot be reached,** what new clients get depends on the device's own cache; see
  [aruba-campus-solution.md](aruba-campus-solution.md#endpoint-authentication).

### Endpoint identification

**Client Insights** classifies clients from what access points, switches and gateways report [50].
There is no collector to install.

- **On AOS-CX** it needs client IP tracking and device fingerprinting, both on by default when
  Central manages the switch, and DHCP snooping for the wired connection details [51]. AOS-CX
  10.13.1110 or later is recommended [51].
- **Not on AOS-CX for tunnelled clients.** The switch's own client insight function ignores users in
  user-based tunneling; see
  [aruba-campus-switch.md](aruba-campus-switch.md#endpoint-identification).
- **Use in policy.** Central NAC matches the type and tags directly [45]; ClearPass receives them
  ([aruba-clearpass.md](aruba-clearpass.md#endpoint-identification)).
- **Tier.** Foundation classifies. Tags, behaviour and input from other products need Advanced [23],
  or Central NAC Pro [40].

### Posture

Central has no posture agent. Two substitutes:
- **Device management and endpoint security.** Central reads Intune, Jamf, Workspace ONE, Ivanti,
  Defender for Endpoint and CrowdStrike [52], and can turn their state into tags. This needs
  Advanced or Central NAC Pro [40].
- **ClearPass with OnGuard** where the endpoint itself must be checked
  ([aruba-clearpass.md](aruba-clearpass.md#posture)).

### Guest and BYOD onboarding

- **Guests,** in Core [53]: no login, a shared password, self-registration with a check by phone or
  mail, approval by a sponsor, or a social or company account; the device can be remembered by its
  MAC address. There is no limit on accounts [53].
- **Guests without a login page (Air Pass).** Central NAC uses Passpoint, so a known phone joins by
  itself over WPA2- or WPA3-Enterprise. It is part of Foundation [105]. Two services:

  | | Air Pass SIM | Air Pass OpenRoaming |
  |---|---|---|
  | Login with | The SIM card | A profile of an identity provider in the OpenRoaming federation |
  | Devices | Subscribers of AT&T and T-Mobile (US), if the operator allows it | With or without a SIM card |
  | First use | Nothing to do, except for FirstNet users | One sign-up: built into Google Pixel and Samsung, by an app or web page on Apple |
  | Agreement | Made by HPE; each profile waits up to 30 days for the operator's approval | Through the federation |

  Source: [105].
  - **United States only,** by HPE's notice, which speaks of Air Pass as a whole [105]. Leave out the
    SIM service elsewhere, and ask HPE before planning OpenRoaming there.
  - **Do not rename the WLAN later.** A new name starts the approval again [105].
- **Personal devices.** The Onboard app installs the certificate and network settings, on Windows,
  macOS, iOS, Android, ChromeOS and Linux [54], [39]. Managed devices get theirs from Intune or Jamf
  [40].
- **Devices without a screen (Wi-Fi Easy Connect),** in both tiers [40]. Central NAC admits devices
  that support the Wi-Fi Alliance's Device Provisioning Protocol (DPP), so nobody types a password
  into them:
  1. Turn DPP on in the radio profile and in the WLAN
     ([aruba-campus-wlan.md](aruba-campus-wlan.md#wlan-security)) [95].
  2. Create an authorization policy of the type Wi-Fi Easy Connect and select its network. This
     creates the registration store [95].
  3. Add each device to the store by its DPP address (URI), copied from the device's own management
     console [96], or through the programming interface [95].
- **WPA3-Enterprise.** Onboarded devices can move between WPA2 and WPA3 (CCM 128) without a new
  onboarding [54].

### Threat containment

- **Central NAC** logs a client in again when its tags change [45], so a tag can lead to a
  restricted role.
- **Behaviour.** With Advanced, Client Insights reports clients whose traffic is unusual [11]; see
  the table below.
- **Gateways and radio.** Central shows the gateways' intrusion events and the rogue access points;
  see [aruba-campus-wlan.md](aruba-campus-wlan.md#threat-containment).

**Behaviour detection** appears on Central's Insights page as *Network Detection*. Central first
builds a baseline for each client over 30 days, then flags what departs from it:

| Insight | Flags |
|---|---|
| Abnormal data upload | Unusually large uploads to the outside, for IoT clients [97] |
| Abnormal data download | Unusually large downloads from the inside, for IoT clients [98] |
| New country upload | Unusual uploads to a country new for the client [99] |
| Suspicious protocols | Unusual uploads that use a suspicious protocol [100] |
| New host access | A new destination reached with a suspicious protocol [101] |
| Excessive host access | More destinations than a threshold within a time window [102] |

- **Comparison with peers.** The upload and download views also show the average of clients with the
  same model and operating system [97], [98].
- **Small transfers are ignored.** New country, suspicious protocol and new host need 10 KB or more
  [99], [100], [101].
- **Learning time.** Plan 30 days after go-live before relying on it.
- **It looks for the unusual, not for known attacks.** Those need signatures: intrusion detection on
  the gateway ([aruba-campus-wlan.md](aruba-campus-wlan.md#threat-containment)) or traffic
  inspection on the switch ([aruba-campus-switch.md](aruba-campus-switch.md#threat-containment)).
- **It reports.** No page read says that an insight changes the client's access; see
  [Open items](#open-items).

**Rules for IoT clients** come from another insight, *IoT Policy Optimization* [103]. Every day it
turns the last 30 days of flow data into suggested firewall rules (destination and application) per
type of IoT client, and compares them with the rules you have. It suggests; you decide what to
apply.

**The name NDR.** HPE announced *network detection and response* for IoT devices in Central in
August 2024, with AI models for detection and policy recommendations for the response [104]. The
Central pages read do not use that name; the two functions above match its description. The response
is a recommendation, not automatic blocking, so do not offer it in place of a full NDR product, or
for the behaviour of users.

## Application experience

What Central does for all devices. The class model is in
[aruba-campus-solution.md](aruba-campus-solution.md#application-experience).

### Application recognition

- **One profile, three kinds of device.** The profile *App Recognition and Control* turns
  recognition on for access points, gateways and switches, for the whole network or per site or
  group [56]. The same page adds website classes and performance measurement [56].
- **More than 13,500 applications** in over 30 categories. New signatures come with device software,
  so keep the releases of switches, access points and gateways close together [55].
- **Switches need more steps.** Export of flows, Traffic Insight and flow tracking must be set as
  well, on client ports and uplinks [61]. The tier is Foundation [61].
- **On the 6400,** the steps change the switch profile and restart it [61]. Do it before go-live.

**Application health** compares the latency of TCP flows with fixed limits, every 15 minutes [55],
[60]:

| Application | Good below | Poor above |
|---|---|---|
| Teams, Jabber | 100 ms | 200 ms |
| Zoom, other voice | 75 ms | 150 ms |
| Google Meet | 25 ms | 50 ms |
| Cloud applications | 200 ms | 400 ms |
| Other internet | 250 ms | 500 ms |

Only gateways and Wi-Fi 7 access points measure it [59]; see
[aruba-campus-wlan.md](aruba-campus-wlan.md#application-recognition). A wired user who is not
tunnelled has usage data, but no health value.

### Application policy

Central has no model that turns business importance into classes for all devices. Three separate
settings have to match:

| Device | Set in Central | What it does |
|---|---|---|
| Access point | *Dynamic Application Prioritization*, with UCC [57], [58] | Marks and prioritises known applications |
| Access point, gateway | Role policy | Marks by address, port or application |
| Switch | Role policy; trust and queues in the switch's own QoS settings | Marks by application; serves the queues |

So write the class table first
([aruba-campus-solution.md](aruba-campus-solution.md#classification-and-marking)), and check each
device against it.

**On-premises 3.x** (3.0.4.0) has application visibility, UCC and dynamic prioritization too [36].
On DL360 clusters with one or three nodes, UCC monitoring and website classes are missing
([Scale](#scale)).

## Zero-touch onboarding

A new device needs an address, a name server and a way to Central. Then it finds Central, and
Central finds the device in its inventory.

**How an AOS-CX switch looks for Central,** in this order [66]:

| Order | Source | Use |
|---|---|---|
| 1 | Command line or REST | Core switches |
| 2 | DHCP options | On-premises Central |
| 3 | HPE GreenLake (*Activate*) | Cloud Central: nothing to configure at the site |

**Before the devices arrive** (cloud) [62], [63], [65]:
1. Add serial number and MAC address to GreenLake, by hand or by CSV file. Assign the Central
   service, the region and a subscription.
2. Create the group in *Classic Central*, turn on the option that lets the new Central overwrite its
   configuration, and move the device there.
3. Assign the site. For a switch, also assign its *device function* in Central; access points and
   gateways get theirs with the group [65].

- **The device function is final.** Changing it means removing the device from GreenLake and adding
  it again [65]. Settle the role of each switch first.
- **Register before you connect.** A switch without an inventory entry or subscription connects and
  drops again without end [67].
- **Put gateways straight into the right group.** One that comes up in a Classic Central group must
  be erased and have its configuration reset [64], [65].
- **Nothing moves by itself** from a Classic Central group to a current one [62]–[64].
- **Network rules.** Allow the names and ports of the region [14]. The management address comes by
  DHCP on the management port or VLAN 1. On an 8000 series or larger switch, turn the port on by
  hand for in-band management [62].
- **Pairs and stacks.** Configure the VSX profile before a 6300 pair is onboarded [62].

**On-premises 3.x** uses DHCP and a shared key, not Activate (3.0.4.0) [36]:

| Device | Option 60 | Option 43 | Minimum release |
|---|---|---|---|
| Switch | Not named; see below | `<group>:<folder>:<folder>,<Central address>,<key>` | AOS-CX 10.13 |
| Access point | `ArubaAP` | `<word of 6 to 8 letters>,<Central address>,<key>` | AOS 10.4.1 |
| Gateway | `ArubaMC` | `mip=<Central address>,cc=<country>,psk=<key>` | AOS 10.4.1.7; DHCP from AOS 10.7.2 |

- **Three formats, three option 60 values.** The DHCP server must tell the devices apart, or each
  kind gets its own VLAN.
- **For switches** the AOS-CX 10.19 guide gives option 60 as `ArubaInstantAP`, or HPE's vendor class
  with the text in suboption 146 [68].
- **Use the IP address** of Central for switches; onboarding by name is not supported [36]. The
  AOS-CX guide allows a name [68]. The first is followed here.
- **With two sites,** add the second cluster's address at the end of option 43 for switches and
  access points [36].
- **Factory state** is required on every device [36].
- **DHCP is not encrypted** [68], so anyone in that VLAN can read the key. Use a provisioning VLAN,
  and delete the key in Central when the roll-out ends.

## Monitoring and troubleshooting

### Features

| Function | What it gives | Limits |
|---|---|---|
| Health of sites and devices | Good, fair or poor, from the open alerts of each device [23] and their share in the site [69] | A device is poor with one critical alert; you can change alert levels [23] |
| Alerts | Compared with the usual behaviour of the network [70]; sent on by rule to outside systems [71] | — |
| Client connection | Time for login, DHCP and DNS, wired and wireless, for 24 hours or 7 days [72] | Wired from AOS-CX 10.13, in Foundation; over 5 seconds counts as slow [72] |
| Insights | About 30: coverage, roaming, channel width, spanning tree, device health, unusual traffic [73] | Advanced ones need 90% of devices on Advanced ([Licensing](#licensing)) |
| Meeting quality | Predicts poor minutes of Teams and Zoom, and names the cause [74] | For wireless clients |
| Tests from the device | Ping, trace, name lookup, web, RADIUS, throughput, cable, port and PoE restart [75] | Devices online; up to 10 devices at once; results kept 7 days [75], [76] |
| Capture | Packets, spectrum and live events of access points and clients [77] | — |
| Command line | Browser console, and show commands on up to 10 devices [76] | Recorded in the audit trail [76] |
| Topology | Links and devices of one site [78] | Needs LLDP and an assigned site |
| Copilot | See [AI assistant](#ai-assistant) | Cloud only |
| Sensor results | UXI state beside application health [55] | Sensor or agent on Wi-Fi of a Central access point; see [aruba-uxi.md](aruba-uxi.md) |

- **Keep data elsewhere** if you need more than 30 days. Reports and the audit trail stay for 90
  days [23].
- **Classic Central is still part of the work.** Groups, firmware compliance for switches [65] and
  AirMatch settings ([aruba-campus-wlan.md](aruba-campus-wlan.md#rf-optimization)) are there.
- **Loss, hop by hop.** None of the documents read describes a tool that measures it along the path
  inside the campus. Traffic Insight shows congested and dropped flows per switch
  ([aruba-campus-switch.md](aruba-campus-switch.md#application-recognition)); UXI shows the path as
  routed hops ([aruba-uxi.md](aruba-uxi.md#monitoring-and-troubleshooting)).

**On-premises 3.x** (3.0.4.0) [36]:
- 16 insights, among them client connection, roaming, coverage and spanning tree, on clusters of
  three nodes or more.
- Packet capture (switches included), spectrum, live events and remote console.
- After a switch to the second site, history and alerts start empty
  ([High availability](#high-availability)).

### Data collection

| Method | Where it is set | Feeds |
|---|---|---|
| The device's own connection to Central [14] | Automatic after onboarding | State, statistics, events |
| IP tracking, fingerprinting, DHCP snooping on switches | Switch profiles; the first two are on by default [51] | Wired clients, Client Insights |
| Flow export and Traffic Insight on switches | By hand or profile [61] | Applications, DNS latency |
| Recognition and performance measurement on access points and gateways | Recognition profile [56] | Applications, application health |
| SNMP through a collector (OpsRamp) | A virtual machine on site [80] | Other vendors' switches |
| Stream of application data to your own tools | Advanced; access points and gateways only [81] | Outside systems |

### Device support

- **Full:** AOS-CX, AOS-10 access points and gateways on the releases in HPE's list [8]. An older
  release is shown, but cannot be configured [65].
- **AOS-S:** configuration in the current Central is in early access [62].
- **Other vendors' switches:** monitoring only, with a licence per switch. State arrives every hour,
  statistics every 5 minutes, events at once [80]. There are no clients, topology, PoE or chassis
  switches, and alerts cover only processor, memory, temperature and disconnection [82].

## AI assistant

HPE Networking Copilot is the assistant in the cloud form of Central [79].

### Functions

| Function | What it does | Starts |
|---|---|---|
| Questions in plain language | Answers from live data of sites, devices, radios, clients, alerts and applications, with tables, charts and links [84]; also from HPE's documentation [85] and the audit trail [86] | When asked |
| Commands for AOS-CX | Turns a request into commands or configuration steps [87] | When asked |
| Troubleshooting Agent | Explains an alert: impact, evidence, likely cause, action [79] | When asked |
| Agentic Mesh | Finds issues, gives the cause and recommends a change, per site or for all sites; the example given is 802.11r on or off, by client compatibility [83] | By itself |

**It recommends; people change the network.** None of the pages read describes Copilot writing a
configuration or an approval step for it. Treat its commands as a draft, and test them like any
other change.

### Data

- **What it reads:** the account's own data in Central, the audit trail included [85], [86].
- **What it keeps:** conversations for 30 days [88].
- **Shared knowledge.** What it knows about client models (802.11r, WPA3, 6 GHz) comes from
  telemetry collected across HPE's production clusters [89].
- **Where the language models run.** In 2024 HPE said that the models of Central's AI Search are
  its own, run inside Central and have personal and customer identifiers removed [90]. No current
  document read says this of Copilot; see [Open items](#open-items).

### Conditions

- **Cloud only.** On-premises 3.x has AI Search instead [12]; its guide does not mention Copilot
  [36].
- **Every device of the account on Advanced** [91]. One Foundation device is enough to lose it; see
  [Licensing](#licensing).
- **Trial.** 90 days without that condition. It starts when a user selects *Try Copilot* and
  confirms [92], so tell the operators beforehand if the customer has not approved it.
- **Who may use it.** Administrators, and the operator and troubleshooter roles where these are
  enabled [93].
- **The customer's own assistant.** The Central MCP Server connects tools such as Claude or GitHub
  Copilot to Central's REST API. HPE's developer site publishes it as an unofficial community
  project, without support [94]. The assistant's provider receives the data. The page calls it
  read-only, but its tool list includes network tests and restarting a port [94]; limit it with the
  rights of its API account.

## Open items

- **Copilot and customer data.** No document read says where Copilot's language models run, whether
  the data stays in the region of the account, whether questions and telemetry train the models, or
  how to turn Copilot off for an account. Ask HPE for a written answer before a customer with strict
  data rules uses it. Also in [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **Access point tier in a fabric.** The NetConductor guide asks for Advanced on all switches,
  gateways and access points [1]; the on-premises ordering guide says that access points can use
  Foundation [12]. Quote Advanced until it is settled. POC check: assign Foundation to one access
  point in a fabric site and see whether the fabric workflow and role policy still accept it. Also
  in [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **Wireless in an on-premises 2.x fabric.** Fabric wireless uses AOS-10 gateways and access points
  [1], while the 2.5.8 documents list AOS-8 wireless only [6], [10]. Take the 2.x fabric as wired
  only until HPE confirms otherwise. POC check: onboard an AOS-10 gateway to 2.5.8 and look for it
  in the fabric wizard. Also in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **Fabric switches on 2.x.** The 2.5.8 persona table has neither the 8100 nor the 9300 (it names a
  "9000" series) and gives the 6200 the Edge persona [13], which the NetConductor guide does not
  [1]. Check the planned models against it.
- **AOS-S on on-premises 3.x.** The scale tables count AOS-CX only [5], while the ordering guide's
  switch classes include AOS-S for both versions [12], and the 3.0.4.0 release notes mention an
  AOS-S stack [30]. POC check: onboard one 2930F.
- **Services on on-premises 3.x.** Its feature list names neither IoT operations nor UXI integration
  [12]. The 3.0.4.0 user guide describes no IoT Operations either, but shows UXI results in its
  application views [36]. POC check: connect a UXI sensor, a cloud service, to a 3.x site. Also in
  [aruba-uxi.md](aruba-uxi.md#open-items). Central NAC is settled: not supported [39]. Client
  steering (ClientMatch) is not supported, and one-node and three-node clusters on the DL360 leave
  out location [36].
- **Latency from devices to an on-premises 3.x cluster.** The guides read give no figure [5], [9].
- **Licence file on on-premises 3.x.** The procedure above is from 2.5.8; 3.x supports
  installations without internet [5], but the 3.0.4.0 guides read do not describe its licence
  upload [28].
- **After a subscription ends.** No document read says whether a disconnected access point keeps
  serving clients, or for how long [22], [27]. POC check: let a trial subscription lapse on one
  access point and one gateway.
- **DL360 Gen11 processor.** The 3.0.4.5 guide's hardware list and prerequisites say 128 cores, its
  installation checklist 48 [5]; the appliance on sale has the Xeon Gold 6442Y [12]. It matters
  only for a customer's own server.
- **The fabric in the current Central.** Only Classic Central documents the fabric workflow [31],
  [32], while HPE is moving customers off it and will retire its programming interfaces [34]. No
  document read says when the current Central gets the workflow, or how an existing fabric moves.
  Ask HPE before a new fabric. Also in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **PEAP and TEAP with Central NAC.** The comparison of tiers lists EAP-TLS only [40]; no page read
  rules the others out in words. POC check: try a PEAP client against a Central NAC profile. Also in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).
- **From a behaviour insight to an action.** The insight pages describe a display only [97] to
  [102]. A change of tag makes Central NAC log the client in again [45], but no document read says
  that a *Network Detection* insight sets a tag. Plan for an operator to act on it. Also in
  [aruba-clearpass.md](aruba-clearpass.md#open-items).
- **Tunnelled WLANs with Central NAC.** The help asks for AOS 10.8 for tunnel mode [42], while the
  MPSK note describes tunnelled WLANs without naming a release [49]. Plan AOS 10.8.
- **Fabric policy by protocol and port.** Classic Central excludes it [32]; the NetConductor guide
  speaks of application, address and port policies [1]. The POC check is in
  [aruba-campus-solution.md](aruba-campus-solution.md#open-items).

## References

[1] "NetConductor Architecture Guide," Validated Solution Guide, HPE Aruba Networking, Nov. 24, 2026. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/200-companion-guides/080-campus-companions/020-NetConductor-Architecture-Guide/Media/PDF/Aruba_Central_NetConductor_design_Guide.pdf (accessed 2026-12-23). Verification: "NetConductor Solution Components"; the centralized fabric and "Distributed Campus Fabrics" sections, each ending with its subscription tier; "Scaled-Access" design (allow-listed); "Licensing"; "Central Cloud vs. Central On-Prem (COP)"; "Hardware and Software Minimum Firmware Support Matrices".

[2] "HPE Aruba Networking Central On-Premises 3.0.4.5 Release Notes," Dec. 14, 2026 (PDF date), HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.5/HPE-Aruba-Networking-Central-On-Premises-3.0.4.5-Release-Notes.pdf (accessed 2026-12-23). Verification: "3.0.4.5 What's New" (no new features; the upgrade deadline under "Attention").

[3] "Release Overview," HPE Aruba Networking Central On-Premises 2.5.8 consolidated release notes, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/Consolidated_RN/Content/2.5.8/10/overview.htm (accessed 2026-12-23). Verification: release date, supported device types, largest cluster.

[4] "Central On-Premises," Validated Solution Guide, Nov. 30, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/002-central/central-090-central-on-premises/ (accessed 2026-12-23). Verification: introduction (3.x based on HPE Aruba Central, 2.x on Classic Central); "Hardware Requirements"; "Network Requirements"; "AP Onboarding Prerequisites" (AOS-10).

[5] "HPE Aruba Networking Central On-Premises 3.0.4.5 Installation and Setup Guide," Dec. 14, 2026 (PDF date), HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.5/HPE-Aruba-Networking-Central-On-Premises-3.0.4.5-Installation-and-Setup-Guide.pdf (accessed 2026-12-23). Verification: "Server Hardware Details"; "Prerequisites" (server specific, global); "Inbound and Outbound Ports/URLs" (note for airgap deployment); "Cluster Scaling", Tables 9 and 10; "Feature Availability on HPE DL360", Table 11.

[6] "Scale Devices for Cluster," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/getting_started/nodes.htm (accessed 2026-12-23). Verification: Tables 1 and 2; "Limitations" (single node).

[7] "Subscription for Offline-Mode Installation," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/getting_started/offline-mode-license.htm (accessed 2026-12-23). Verification: whole topic.

[8] "Supported Devices," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/supported-devices.html (accessed 2026-12-23). Verification: Tables 1 to 4 (access points, gateways, AOS-CX, AOS-S); the note that AOS-S configuration is in early access.

[9] "Pre-requisites for Configuring Redundancy," HPE Aruba Networking Central On-Premises 3.0.4 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/olh/304x/system-management/pre-requisites-for-configuring-redundancy.html (accessed 2026-12-23). Verification: device types and releases; "Prerequisites".

[10] "Supported Aruba Mobility Controllers," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/controllers/supported_controllers.htm (accessed 2026-12-23). Verification: Table 1 (AOS-8 releases only).

[11] "HPE Aruba Networking Central SaaS subscriptions," ordering guide, HPE, a00125615enw, Rev. 13. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00125615enw (accessed 2026-12-23). Verification: introduction to Table 1 (services that need a gateway); Table 1 (features by tier); Table 3 (switch classes); "HPE Aruba Networking Central SaaS subscriptions for wireless gateways", Tables 6 and 8; "Support features and optional add-ons" (grace period).

[12] "HPE Aruba Central on-premises," ordering guide, HPE, a00111266enw, Rev. 16. [Online]. Available: https://www.hpe.com/services/hpe/pdf/a00111266enw (accessed 2026-12-23). Verification: Table 1 (servers); Tables 2 and 3 (scale); Table 4 (features by tier, with the NetConductor and Copilot notes); Tables 6 and 7 (order numbers, switch classes); closing paragraph (grace period).

[13] "Aruba Central NetConductor Overview," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/aos-cx/cfg/conf-netconductor-over.htm (accessed 2026-12-23). Verification: Table 1, supported AOS-CX series, releases and personas.

[14] "Domain Names and Supported Protocols," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/domain-names-and-supported-protocols.html (accessed 2026-12-23). Verification: Tables 1 to 3.

[15] "Customer Planning and Design," HPE Aruba Networking Central 2.5.8 (Classic Central) FAQ, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/faqs/cust-plan-and-design.htm (accessed 2026-12-23). Verification: "Bandwidth and Latency Considerations"; "Survivability"; Table 1, row "Scale".

[16] "Survivability," AOS 10, Oct. 22, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/survivability/ (accessed 2026-12-23). Verification: tables "Client devices", "Managed devices" and "Services".

[17] "Configuring Auto Failover," HPE Aruba Networking Central On-Premises 3.0.4 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/olh/304x/system-management/configuring-auto-failover.html (accessed 2026-12-23). Verification: failover conditions; default wait of 4 hours; note on split-brain behaviour.

[18] "Supported and Unsupported Deployments in Disaster Recovery–Enabled Clusters," HPE Aruba Networking Central On-Premises 3.0.4 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/olh/304x/system-management/supported-and-unsupported-deployments-in-disaster-recovery-enabled-clusters.html (accessed 2026-12-23). Verification: "Unsupported Deployments".

[19] "Data Synchronization in DR Clusters," HPE Aruba Networking Central On-Premises 3.0.4 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/olh/304x/system-management/data-synchronization-in-dr-clusters.html (accessed 2026-12-23). Verification: synchronization scope.

[20] "Triggering the Failover," HPE Aruba Networking Central On-Premises 3.0.4 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/olh/304x/system-management/triggering-the-failover.html (accessed 2026-12-23). Verification: step 5 and the notes after step 7.

[21] "Configure Redundancy," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/system-administration/dr-cfg-rdndcy.htm (accessed 2026-12-23). Verification: introduction (single node); "Prerequisites" (backup server).

[22] "Lifecycle Management," Classic Central FAQ, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/faqs/lifecycle-mgt.htm (accessed 2026-12-23). Verification: Table 1, row "Wireless Gateway"; "What happens to a device on Classic Central when its subscription expires?".

[23] "Network Monitoring FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/network-monitoring-faq.html (accessed 2026-12-23). Verification: "Which subscriptions provide access to the client visibility features?"; the questions on how long data is kept and on device health.

[24] "Overview," Open Locate, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/overview/ (accessed 2026-12-23). Verification: "Licensing" table.

[25] "Subscriptions FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/subscriptions-faq.html (accessed 2026-12-23). Verification: the questions on Copilot, on UXI and on insights (note above Table 1).

[26] "Licensing," Central NAC, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/licensing.html (accessed 2026-12-23). Verification: introduction; Tables 1 and 2.

[27] "Subscription Information," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/subscription-information.html (accessed 2026-12-23). Verification: "Subscription Start"; "Post-Activation".

[28] "HPE GreenLake Account Home User Guide," Central On-Premises 3.0.4.0, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-GreenLake-Account-Home-3.0.4.0-User-Guide.pdf (accessed 2026-12-23). Verification: "Viewing subscription expiry dates".

[29] "Licenses Overview," HPE Aruba Networking Central On-Premises 2.5.8 online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/centralonprem/2.5.8/content/licensing/overview-licensing.htm (accessed 2026-12-23). Verification: note on licences bought before June 24, 2023.

[30] "HPE Aruba Networking Central On-Premises 3.0.4.0 Release Notes," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-Aruba-Networking-Central-On-Premises-3.0.4.0-Release-Notes.pdf (accessed 2026-12-23). Verification: "3.0.4.0 Known Issues", Table 6, CNX-272933 (AOS-CX persona and AOS-S stack).

[31] "Overlay Fabric Overview," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/2.5.8/content/nms/apps/acn/overlay-fabric/overlay_fabric.htm (accessed 2026-12-23). Verification: introduction; "Fabric Design"; "Fabric Personas".

[32] "Prerequisites," NetConductor, Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/acn/get-started/prerequisites.htm (accessed 2026-12-23). Verification: prerequisites (same UI group); "NetConductor Caveats".

[33] "EVPN Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/evpn-profile.html (accessed 2026-12-23). Verification: "Creating an EVPN Profile" (Routing & Overlays card).

[34] "Readiness," Central, Validated Solution Guide, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/002-central/central-010-readiness/ (accessed 2026-12-23). Verification: note on devices added to a Central device group; the paragraph on the Classic Central REST and Streaming APIs.

[35] "Setting up the Multi-Fabric EVPN," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/nms/apps/acn/multi-fabric/setting_multi_fabric.htm (accessed 2026-12-23). Verification: "Selecting Border Leader for Multi-Fabric EVPN"; "Selecting the Stretched Segments".

[36] "HPE Aruba Networking Central On-Premises 3.0.4.0 User Guide," HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central-on-premises/pdf/3.0.4.0/HPE-Aruba-Networking-Central-On-Premises-3.0.4.0-User-Guide.pdf (accessed 2026-12-23). Verification: "UBT Profile"; "EVPN Profile"; "VXLAN Tunnel Profile"; "VNI Profile"; the role parameters (GPID); "AOS-CX Limitations"; "Unavailability Impact on AOS-10 Services", Table 2 (ClientMatch); "Feature Availability on HPE DL360"; search of the guide for IoT Operations and Copilot; "Onboarding and Provisioning Devices" (automatic provisioning of switches, access points and gateways); "Dynamic Application Prioritization Profile"; "Application Visibility"; "AI Insights and Alerts: Supported Clusters", Table 1; "Live Monitoring".

[37] "Campus Design," Validated Solution Guide (PDF), Dec. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf (accessed 2026-12-23). Verification: "User-Defined Roles", "UBT".

[38] "Fundamentals," Roles, AOS 10, Oct. 8, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/roles/fundamentals/ (accessed 2026-12-23). Verification: "Global client roles".

[39] "Get Started with Central NAC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/get-started-with-central-nac.html (accessed 2026-12-23). Verification: the notes (Central On-Premises; Onboard application on Linux).

[40] "Core vs Subscriptions Capabilities," Central NAC, Jun. 4, 2026, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-understanding-foundation-vs-advanced-subscriptions/ (accessed 2026-12-23). Verification: comparison table; "Core feature set overview"; "How licenses usage is calculated"; "Central NAC subscription capabilities"; "Licensing FAQs".

[41] "Central NAC with AOS-CX," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/-central-nac-wired/ (accessed 2026-12-23). Verification: "Prerequisites"; the configuration pushed for the switch system profile and the AAA profile; "Configure survivability (optional)".

[42] "Supported Deployment Types—Central NAC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/supported-deployment-types-central-nac.html (accessed 2026-12-23). Verification: Table 1.

[43] "Central NAC Onboard - 802.1X Authentication Resilience to Latency," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-onboard---802.1x-authentication-resilience-to-latency/ (accessed 2026-12-23). Verification: the scenarios; "Conclusion".

[44] "Central NAC with Third-Party Network Access Devices (NADs)," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-with-3rd-party-vendor-nad/ (accessed 2026-12-23). Verification: "Introduction"; "Configuration for third-party NADs"; the Cisco and Mist examples.

[45] "Authentication and Authorization," Central NAC, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-authorization/ (accessed 2026-12-23). Verification: introduction (re-authentication on a change of context); step 4 (deny all rule); "Frequently asked questions".

[46] "Identity Providers," Central NAC, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-idps/ (accessed 2026-12-23). Verification: the list of supported providers.

[47] "Introduction to Central NAC," Aug. 4, 2026, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-introduction/ (accessed 2026-12-23). Verification: the note on scale per tenant.

[48] "Known Issues—Central NAC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/known-issues-central-nac.html (accessed 2026-12-23). Verification: "RADSEC Tunnel Instability"; the item on CHAP.

[49] "Multi Pre-Shared Key (MPSK)," Central NAC, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-mpsk/ (accessed 2026-12-23). Verification: "User managed MPSK"; "Configuring user managed MPSK", steps 1 and 3.

[50] "Client Profiler," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/client-profiler.html (accessed 2026-12-23). Verification: introduction.

[51] "Prerequisites for HPE Aruba Networking Central," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/prerequisites-for-hpe-aruba-networking-central.html (accessed 2026-12-23). Verification: "Prerequisites for Optimal Switch Experience"; Table 1.

[52] "Extensions," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/extensions.html (accessed 2026-12-23). Verification: the list of integrations.

[53] "Visitor access workflows," Central NAC, HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-visitor/ (accessed 2026-12-23). Verification: the list of workflows; "Central NAC visitor FAQs".

[54] "Supported Key Management Options," Central NAC, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/supported-key-management-options.html (accessed 2026-12-23). Verification: the list of modes; Table 1.

[55] "Application Visibility," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/application-visibility.html (accessed 2026-12-23). Verification: introduction (15 minutes; 13500+ applications; UXI). Signatures with software releases: "Deep Packet Inspection".

[56] "App Recognition and Control Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/app-recognition-and-control-profile.html (accessed 2026-12-23). Verification: "Creating a App Recognition and Control Profile", step 5. Device functions and levels: "Application Experience Profiles", Table 1.

[57] "Dynamic Application Prioritization Profile," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/dynamic-application-prioritization-profile.html (accessed 2026-12-23). Verification: introduction and note.

[58] "Co-existence with UCC," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/co-existence-with-ucc.html (accessed 2026-12-23). Verification: introduction; "Licensing requirements".

[59] "Requirements to Measure Application Health," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/requirements-to-measure-application-health.html (accessed 2026-12-23). Verification: Table 1.

[60] "How Application Health Is Calculated," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/how-application-health-is-calculated.html (accessed 2026-12-23). Verification: introduction (TCP flows); Table 1.

[61] "Configuring Application Visibility for Switches," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/configuring-application-visibility-for-switches.html (accessed 2026-12-23). Verification: note on Foundation; steps 1 to 8.

[62] "Quick Start—Onboarding Standalone AOS-CX Switch," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/quick-start-onboarding-standalone-aos-cx-switch.html (accessed 2026-12-23). Verification: "Important"; "VSX Cluster and VSF Stacks"; "Onboarding Workflow", steps 1 to 3.

[63] "Quick Start—Onboarding AP," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/quick-start-onboarding-ap.html (accessed 2026-12-23). Verification: "Important"; "Prerequisites"; "Onboarding Factory Default AP".

[64] "Quick Start—Onboarding Mobility Gateway," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/get-started-with-hpe-aruba-networking-central/quick-start-onboarding-mobility-gateway.html (accessed 2026-12-23). Verification: note; steps 1 to 7.

[65] "Onboarding and Access FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/onboarding-and-access-faq.html (accessed 2026-12-23). Verification: the questions on pre-provisioning, device function, firmware and gateway reset.

[66] "HPE Aruba Networking Central Location Discovery," AOS-CX 10.19 Fundamentals Guide, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Fundamentals_6300-6400/hpe-aruba-networking-central-integration/hpe-aruba-networking-central-location-discovery.html (accessed 2026-12-23). Verification: Troubleshooting: the sources in priority order.

[67] "Connecting to HPE Aruba Networking Central," AOS-CX 10.19 Fundamentals Guide, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Fundamentals_6300-6400/hpe-aruba-networking-central-integration/connecting-to-hpe-aruba-networking-central.html (accessed 2026-12-23). Verification: note on unregistered switches.

[68] "ZTP support," AOS-CX 10.19 Fundamentals Guide, 6300, 6400 Switch Series, Nov. 2026, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/Fundamentals_6300-6400/zero-touch-provisioning/ztp-support.html (accessed 2026-12-23). Verification: Zero Touch Provisioning > ZTP support (Aruba Central on-premise; option 43 suboptions).

[69] "Health Metrics Calculation," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/health-metrics-calculation.html (accessed 2026-12-23). Verification: thresholds for poor and fair.

[70] "Alerts," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/alerts.html (accessed 2026-12-23). Verification: introduction.

[71] "Notification Rules," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/notification-rules.html (accessed 2026-12-23). Verification: introduction.

[72] "Wired Client Connectivity Experience," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/wired-client-connectivity-experience.html (accessed 2026-12-23). Verification: introduction and note; "Client Onboarding Time". Wireless: "Wireless Client Onboarding Experience".

[73] "Insights," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/insights.html (accessed 2026-12-23). Verification: introduction; list of insights.

[74] "Application Experience Predictor," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/application-experience-predictor.html (accessed 2026-12-23). Verification: introduction; "Affected Entities" (access points and clients).

[75] "Tests," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/tests.html (accessed 2026-12-23). Verification: note; list of tests.

[76] "Troubleshooting Tools FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/troubleshooting-tools-faq.html (accessed 2026-12-23). Verification: the questions on auditing, history and several devices.

[77] "Live Monitoring," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/live-monitoring.html (accessed 2026-12-23). Verification: list of functions.

[78] "Topology," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/topology.html (accessed 2026-12-23). Verification: introduction; "Prerequisites".

[79] "HPE Networking Copilot," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/hpe-networking-copilot.html (accessed 2026-12-23). Verification: introduction. Cause analysis: "Networking Copilot Troubleshooting Agent".

[80] "Third-Party Switches FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/third-party-switches-faq.html (accessed 2026-12-23). Verification: the questions on the steps, the collector and how often telemetry is sent. Licence per switch: "Third-Party Switches".

[81] "API Streaming Platform," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/api-streaming-platform.html (accessed 2026-12-23). Verification: note.

[82] "Feature Support Matrix for Third-Party Switches," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/feature-support-matrix-for-third-party-switches.html (accessed 2026-12-23). Verification: Table 1.

[83] "Networking Copilot Agentic-Mesh," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/networking-copilot-agentic-mesh.html (accessed 2026-12-23). Verification: the whole topic (detection, root cause analysis, recommendations at site or global scope, 802.11r example, licence note).

[84] "HPE Networking Copilot Capabilities," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/hpe-networking-copilot-capabilities.html (accessed 2026-12-23). Verification: the whole topic. Charts: "Networking Copilot QueryGen".

[85] "Networking Copilot Documentation & Search," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/networking-copilot-documentation-search.html (accessed 2026-12-23). Verification: the whole topic (documentation, "customer-visible network data").

[86] "Audit Trail Integration," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/audit-trail-integration.html (accessed 2026-12-23). Verification: introduction.

[87] "Natural Language to CLI," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/natural-language-to-cli.html (accessed 2026-12-23). Verification: introduction and use cases (CX switches).

[88] "Networking Copilot Conversation Log," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/networking-copilot-conversation-log.html (accessed 2026-12-23). Verification: the paragraph on the search bar (30 days).

[89] "Networking Copilot CTKB Capabilities," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/networking-copilot-ctkb-capabilities.html (accessed 2026-12-23). Verification: introduction ("historical telemetry collected across production clusters").

[90] "Hewlett Packard Enterprise leverages GenAI to enhance AIOps capabilities of HPE Aruba Networking Central platform," press release, HPE, Mar. 26, 2024. [Online]. Available: https://www.hpe.com/us/en/newsroom/press-release/2024/03/hewlett-packard-enterprise-leverages-genai-to-enhance-aiops-capabilities-of-hpe-aruba-networking-central-platform.html (accessed 2026-12-23). Verification: the paragraphs on self-contained models and on PII/CII ("sandboxed"); they concern AI Search.

[91] "Networking Copilot Licensing," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/networking-copilot-licensing.html (accessed 2026-12-23). Verification: introduction.

[92] "90-Day Networking Copilot Trial," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/90-day-networking-copilot-trial.html (accessed 2026-12-23). Verification: introduction.

[93] "RBAC for Networking Copilot," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/rbac-for-networking-copilot.html (accessed 2026-12-23). Verification: introduction.

[94] "Central MCP Server: Overview," HPE Aruba Networking Developer Hub, Jul. 2, 2026. [Online]. Available: https://developer.arubanetworks.com/new-central/docs/central-mcp-server (accessed 2026-12-23). Verification: "Unofficial community project"; "What it cannot do"; "Tools", row Troubleshooting (central_run_network_test, central_bounce_port); "Data and security".

[95] "Configuring Wi-Fi Easy Connect," Central NAC, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/configuring-wi-fi-easy-connect.html (accessed 2026-12-23). Verification: introduction and steps 1 to 4, with the notes (DPP Provisioning for 2.4, 5 and 6 GHz; Personal or Enterprise security).

[96] "Registering an URI," Central NAC, HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/central-nac/registering-an-uri.html (accessed 2026-12-23). Verification: steps 5 to 7.

[97] "Network Detection Abnormal Data Upload," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-abnormal-data-upload.html (accessed 2026-12-23). Verification: introduction (external uploads, IoT clients, 30-day baseline); Historical Baseline and Peer Baseline.

[98] "Network Detection Abnormal Data Download," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-abnormal-data-download.html (accessed 2026-12-23). Verification: introduction (internal downloads, IoT clients, 30-day baseline); Peer Baseline.

[99] "Network Detection New Country Upload," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-new-country-upload.html (accessed 2026-12-23). Verification: introduction; note on 10 KB.

[100] "Network Detection Suspicious Protocols," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-suspicious-protocols.html (accessed 2026-12-23). Verification: introduction; note on 10 KB.

[101] "Network Detection New Host Access," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-new-host-access.html (accessed 2026-12-23). Verification: introduction; note on 10 KB.

[102] "Network Detection Excessive Host Access," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/network-detection-excessive-host-access.html (accessed 2026-12-23). Verification: introduction.

[103] "IoT Policy Optimization Available," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/iot-policy-optimization-available.html (accessed 2026-12-23). Verification: "About this task" (daily, from 30 days of aggregate flow data); "Suggestions" under the Policy tab.

[104] "HPE Aruba Networking strengthens cyber defenses with new AI-powered network detection and response and campus-based zero trust network access," press release, HPE, Aug. 7, 2024. [Online]. Available: https://www.hpe.com/us/en/newsroom/press-release/2024/08/hpe-aruba-networking-fortifies-cyber-defenses-with-new-ai-powered-network-detection-and-response-and-campus-based-zero-trust-network-access.html (accessed 2026-12-23). Verification: paragraphs on the NDR solution (IoT devices, AI models) and on policy recommendations. Used for the name and the announcement only.

[105] "Air Pass in Central NAC," HPE Networking NAC, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/NAC/central-nac/central-nac-airpass/ (accessed 2026-12-23). Verification: introduction (two services); "Air Pass - SIM" (supported operators, notice on the United States, FirstNet, Foundation, approval up to 30 days, note on the WLAN name); "Air Pass - OpenRoaming", "How does it work?".

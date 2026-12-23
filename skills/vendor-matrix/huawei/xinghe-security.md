# Huawei Xinghe AI Network Security Solution

**Scope: Stellar AI Network Security Solution, V100R026C00** [1]. The library's cover title is
"Stellar"; its design guides are titled "Xinghe AI Data Center Network Security Solution" and
"Xinghe AI Campus Network Security Solution". This file holds only what the solution documentation
states. So far it covers the data-center border and, from the campus guide, zero trust only. Device detail
is in [antiddos.md](antiddos.md) and [hisecengine-usg.md](hisecengine-usg.md). See the
[Huawei hub](huawei.md) for other product lines.

## Data center border

Design and Deployment Guide > Xinghe AI Data Center Network Security Solution Design and
Deployment Guide [1]:

- **Anti-DDoS is mandatory** when the data center opens services directly to the Internet
  (Solution Overview > Overall Solution).
- **Placement** (Data Center Border Protection Solution > Basic Solution Scenario at Network
  Borders):
  - the AntiDDoS sits off-path at the Internet border, in the Internet access zone;
  - after detecting attack traffic, the device diverts it to the other AntiDDoS device for
    cleaning, so the reference design pairs a detecting device with a cleaning device;
  - SecoManager sits in the O&M management zone.
- **Management**: AntiDDoS devices can be managed only by an independently deployed SecoManager
  (Deployment Guide > Configuring Anti-DDoS). The configuration itself is deferred to "Data Center
  Protection Scenario" in the AntiDDoS1900+SecoManager documentation
  ([antiddos.md](antiddos.md)).
- **Version requirements** (Basic Solution Scenario at Network Borders > Version Requirements):

| Component | Version | Deployment |
|---|---|---|
| SecoManager | V500R026C00 | three-node cluster recommended (up to 2,000 devices, at most 100 AntiDDoS); single node (500 devices, at most 100 AntiDDoS); physical servers recommended in cluster mode |
| AntiDDoS | V600R026C00: AntiDDoS12000 series; AntiDDoS1900 series (1905, 1905-K, 1908, 1908-K, 1905-N) | quantity 2, Internet access zone |

- **Version lock**: a SecoManager manages only AntiDDoS devices of the corresponding version
  (V600R026C00). It cannot manage several versions at once.

## Zero trust (campus guide)

Huawei's zero trust is SDP-based ("authentication before access"); the campus guide names three
components [1]:

- **SDP controller** (policy decision point): iMaster NCE-Campus together with iMaster
  NCE-HisecInsight. They authenticate users against the enterprise identity provider, manage
  configuration and access policies, and provide O&M views and user behaviour analysis [1].
- **SDP client:** HiSec Endpoint on the user device, for web and client/server applications [1].
- **SDP gateway:** Huawei firewalls: application access proxy, tunnels, hidden applications and
  security policy enforcement [1]. Firewall-side detail is in
  [hisecengine-usg.md](hisecengine-usg.md#zero-trust-ztna).

Constraints, V100R026C00 [1]:

- **HiSec Endpoint (SDP client):** PCs only, on Windows (7, 10, 11, Server 2012 R2 and later)
  and macOS 11 and later. An endpoint uses either NAC or SDP for intranet access: after NAC
  access, SDP can't be used for authentication and controlled application access.
- **SSL decryption:** traffic from HiSec Endpoint to NCE-HisecInsight or NCE-Campus must not be
  decrypted on the way, or onboarding fails.
- **SDP gateway:** the proxy service has no load balancing; in hot standby, proxied traffic
  passes only through the active firewall. BA classification isn't supported, because the DSCP
  value isn't carried through the proxy.
- **SDP controller:** only AD/LDAP and Google LDAP can be external identity sources (the
  firewall documentation names an AAD or ISE server instead; see
  [hisecengine-usg.md](hisecengine-usg.md#zero-trust-ztna)); to meet the
  3-second authentication specification, the source must answer within 1 second. SDP
  authentication needs the access management licence. An environment with HiSec Endpoint
  installed can't be upgraded smoothly to ZTNA: NCE-HisecInsight has to be uninstalled and
  reinstalled.
- **Address changes:** the gateway's trusted asset list isn't updated when a client IP address
  changes; it is refreshed when the client re-authenticates.

## References

[1] "Stellar AI Network Security Solution Product Documentation," Huawei, V100R026C00, Issue 01,
    Oct. 9, 2026 (HedEx library EDOC1100614148). Verify in: Design and Deployment Guide > Xinghe
    AI Data Center Network Security Solution Design and Deployment Guide > Solution Overview >
    Overall Solution; > Data Center Border Protection Solution > Basic Solution Scenario at Network
    Borders > Solution Architecture, Typical Deployment Scenarios, Version Requirements; >
    Deployment Guide > Configuring Anti-DDoS. Confirmed Dec. 19, 2026; zero trust: Design and
    Deployment Guide > Xinghe AI Campus Network Security Solution Design and Deployment Guide >
    Endpoint Security Solution > Secure Access of Office Endpoints > Zero Trust > Introduction
    to Zero Trust; > Scenario Constraints and Function Restrictions. Confirmed Dec. 22, 2026.

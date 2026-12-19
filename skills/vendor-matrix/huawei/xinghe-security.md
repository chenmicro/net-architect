# Huawei Xinghe AI Network Security Solution

**Scope: Stellar AI Network Security Solution, V100R026C00** [1]. The library's cover title is
"Stellar"; its design guides are titled "Xinghe AI Data Center Network Security Solution" and
"Xinghe AI Campus Network Security Solution". This file holds only what the solution documentation
states. So far it covers the data-center border; the campus guide is not yet read. Device detail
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

## References

[1] "Stellar AI Network Security Solution Product Documentation," Huawei, V100R026C00, Issue 01,
    Oct. 9, 2026 (HedEx library EDOC1100614148). Verify in: Design and Deployment Guide > Xinghe
    AI Data Center Network Security Solution Design and Deployment Guide > Solution Overview >
    Overall Solution; > Data Center Border Protection Solution > Basic Solution Scenario at Network
    Borders > Solution Architecture, Typical Deployment Scenarios, Version Requirements; >
    Deployment Guide > Configuring Anti-DDoS. Confirmed Dec. 19, 2026.

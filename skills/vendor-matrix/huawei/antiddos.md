# Huawei HiSecEngine AntiDDoS1900 and SecoManager

**Scope: HiSecEngine AntiDDoS1900 series with SecoManager, V600R026C00** [1], plus the AntiDDoS1900
data sheet (V600R25C10) [2]. This file records what Huawei's documentation says about the devices,
their deployment modes, traffic diversion and injection, and SecoManager's role. Protocol behaviour
(BGP diversion, FlowSpec, blackholing) and how Huawei relates to the RFCs are in
[ddos-mitigation.md](../../techniques/ddos-mitigation.md). The data-center design that places these
devices is in [xinghe-security.md](xinghe-security.md). See the [Huawei hub](huawei.md) for other
product lines.

## Models

From the data sheet [2]:

| Item | AntiDDoS1905 | AntiDDoS1908 |
|---|---|---|
| Role | detecting or cleaning | detecting or cleaning, or both in one device |
| Bypass | internal or external | external only |
| Maximum defense bandwidth | 50 Gbit/s | 80 Gbit/s |
| New connections per second, DDoS defense on | 200,000 | 700,000 |
| Concurrent connections | 6 million | 75 million |
| Flow (xFlow) detection | 100,000 flows/s, up to 200,000 | not supported |
| Interfaces (AntiDDoS1908) | – | 4 x 100G/40G, 16 x 25G/10G, 8 x 10G/GE |
| Hardware (AntiDDoS1908) | – | 1U, 600 mm deep, 10.6 kg, 445 W maximum, 1+1 power supplies, 4+1 fans |

- **Attack response** [2]: under 1 s for in-path or off-path static diversion; under 3 s for
  per-packet detection with dynamic diversion.
- **Detecting and cleaning in one device** ("intermixed"): the product documentation's off-line
  example states that "only the AntiDDoS1908 supports intermixing". The device has a per-packet
  detecting CPU and a cleaning CPU [1].
- **Licences** [2]: an N1-AntiDDoS1000 Foundation licence per device. AntiDDoS1908 detecting and
  cleaning capacity is sold as LIC-ADS1908-DET10G and LIC-ADS1908-CLN10G, in multiples of 10G.
- **Data sheet erratum**: in the ordering table, the AntiDDoS1905-DC row carries the AntiDDoS1908-AC
  host description [2].

## Deployment modes

Product Overview > Solution Deployment [1]:

- **In-line**: needs no extra interfaces and sees both directions in real time. All traffic passes
  through the device, so it needs a bypass card so that traffic keeps flowing if it fails. Only
  cleaning devices are deployed, between the gateway and the firewall.
- **Off-line**: suits large traffic volumes and networks where in-line insertion is impractical or
  link interruptions are unacceptable. It has two forms: a separate cleaning device, or a detecting
  device associated with a cleaning device. A cleaning device can also detect, so it can work
  alone.
- **Recommendation**: "For the AntiDDoS, the off-line deployment is recommended. If a project needs
  in-line deployment or logical in-line deployment, marketing technical review is required." The
  same paragraph says not to connect security devices such as firewalls to the AntiDDoS in off-line
  mode.
- **Layered cleaning**: attacks that exceed the enterprise link bandwidth need cleaning on the
  carrier backbone. The enterprise-egress device handles protocol-layer and application-layer
  attacks within the link bandwidth.
- **Restrictions** (Configuration > Restrictions and Precautions) [1]:
  - in off-line mode, attach the AntiDDoS only to routers, never to firewalls, because a firewall
    forwards by session;
  - detecting and cleaning interfaces must be on different physical ports;
  - diversion and injection may share one port, as subinterfaces.

## Detection and device linkage

- **Device linkage** [1]: the detecting device reports abnormal traffic to SecoManager; SecoManager
  delivers the traffic diversion task to the cleaning device; the cleaning device diverts, cleans
  and injects. Detection comes either from an AntiDDoS detecting device (per-packet, from a traffic
  copy) or from xFlow. Huawei states that xFlow, because of "the relatively large sampling ratio",
  "applies to heavy traffic detection, not light traffic detection".
- **SecoManager in the decision path** [1]: the solution consists of a detecting center, a cleaning
  center and a management center. By default SecoManager parses the reported anomaly and generates
  the diversion task, either automatically or after manual confirmation. It cancels the diversion
  when the Zone (a protected address or range) returns to Normal.
- **Diversion Accelerate** [1]: `firewall ddos traffic-diversion accelerate enable`, or SecoManager
  Global Policy > Diversion Accelerate. On detecting abnormal traffic, the device advertises the
  diversion route itself, skipping the round trip to SecoManager.
  - It needs a per-packet detection CPU and is valid only for the AntiDDoS type "Per-Packet
    Detection & Cleaning".
  - It disables manual diversion mode and does not apply to VPN traffic.
  - In the documented example, OPR injection is not allowed.
  - Not stated: who withdraws an accelerated diversion when the attack ends. Verify in a POC.

## Diversion and injection

Configuration > Configuring the AntiDDoS > Configuring Traffic Diversion and Injection [1]:

- **Diversion methods**: PBR diversion and BGP diversion. SecoManager also delivers FlowSpec
  diversion.
  - **BGP diversion**: the cleaning device generates a 32-bit OPR (Huawei's private route type)
    for the attacked address, with the router's injection-side interface as next hop. It imports
    the OPR into BGP (`import-route op-route`) and advertises it to the router. The example peers
    in iBGP and tags the route `community no-advertise`. The cleaning device takes one BGP next-hop
    address (`firewall ddos bgp-next-hop`). `firewall ddos bgp-next-hop fib-filter` keeps the OPR
    out of the device's FIB when static-route or GRE injection is used.
  - **FlowSpec diversion**: a SecoManager task redirects matching traffic to a next-hop IP (up to
    eight IPv4 addresses, or one IPv6 address) or a VPN target. It is delivered over NETCONF. The
    router example enables `redirect ip` and `validation-disable` on the FlowSpec peer, and
    `flowspec disable` on the injection interface.
- **Injection methods**: Layer 2, static route, OPR, PBR, GRE, MPLS LSP, MPLS VPN, and L3VPNv4 over
  SRv6 BE.
  - With OPR injection the clean traffic would loop back to the cleaning device, so the router
    needs PBR on the injection interface.
  - OPR injection applies only when one cleaning device monitors one router.
- **Blackholes** (SecoManager > Mitigation > Policy Management > Blackhole):
  - routing blackhole: SecoManager delivers a route with next hop NULL 0, and the AntiDDoS
    advertises it through BGP to the upstream router;
  - local blackhole: an NP blocking policy for the destination drops the traffic on the device's
    line card;
  - both can be static, or dynamic (triggered by an alarm rule or a second-level threshold).
- **FlowSpec filtering**: drop, rate limit or redirect, matched on source and destination prefix,
  ports, packet size, TCP flags and fragments. IPv6 supports fewer match fields.

## SecoManager

- Manages up to 100 AntiDDoS devices, with remote disaster recovery and cluster deployment [1] [2].
- Version lock, scale and placement in the data-center design: see
  [xinghe-security.md](xinghe-security.md#data-center-border).

## References

[1] "HiSecEngine AntiDDoS1900+SecoManager Solution Product Documentation," Huawei, V600R026C00,
    Issue 01, Sep. 30, 2026 (HedEx library EDOC1100612714). Verify in: Product Overview >
    Solution Components; > Solution Deployment; Configuration > Restrictions and Precautions;
    Configuration > Configuring the AntiDDoS > Configuring Traffic Diversion and Injection >
    Configuring Traffic Diversion > Configuring BGP Traffic Diversion; > Configuring Traffic
    Injection > Configuring OPR Injection; Configuration > Configuring the SecoManager > AntiDDoS
    Protection > Mitigation > Policy Management > Blackhole; > Flowspec > Flowspec Filtering,
    Flowspec Traffic Diversion; SecoManager Zone parameters (defense mode, Diversion Accelerate);
    Typical Configuration Examples > Configuration Examples for System Deployment > 1. Off-line
    Deployment of Intermixed Device; Example for Traffic Diversion Acceleration on a Detecting
    Device; Integrated Configuration Examples > Data Center Protection Scenario; Command
    Reference: firewall ddos traffic-diversion accelerate enable. Confirmed Dec. 19, 2026.

[2] "Huawei HiSecEngine AntiDDoS1900 Series Products," Huawei, V600R25C10. [Online]. Available:
    https://e-file.huawei.com/marketingcloud/pep/asset/20000001/Material/df5547163f8e4743b9f21363afcc3fa1/M3T1A590N1245480711027818635/Huawei%20HiSecEngine%20AntiDDoS1900-EN-V600R25C10.pdf
    (accessed 2026-12-19). Verification: specifications table; ordering information. The PDF is
    dated Mar. 30, 2026; the e.huawei.com product page (/en/products/security/1000) has no data
    sheet link.

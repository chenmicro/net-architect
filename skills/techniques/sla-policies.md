# SLA Policies / App-Aware Routing

- SD-WAN's routing decision is per-application (or per-traffic-class), not just
  per-destination-prefix like traditional routing — the same destination can be
  reached over different transports (MPLS, broadband, LTE/5G) depending on which
  app is generating the traffic and what SLA class it's assigned.
- **SLA classes** are defined in terms of measured path characteristics — loss,
  latency, jitter — against thresholds appropriate to the app (e.g. voice/video
  need tight jitter/loss bounds, bulk data transfer tolerates much looser ones).
  The design work is setting realistic, app-appropriate thresholds, not copying
  defaults across every app.
- **Active probing** (BFD in each tunnel, ping or HTTP) on each transport is what
  differentiates SD-WAN's failover from static routing with a longer IGP/BGP
  convergence timer. **A dead path and a poor path are two different cases:** a dead one is
  found within seconds, while a poor one is found only after the values are averaged, which can
  take from half a second to an hour.
- Circuit diversity matters as much as the policy: app-aware routing can't route
  around a shared failure domain (e.g. two "diverse" broadband circuits from the
  same last-mile provider, or transports sharing a common upstream). Ask about
  actual carrier/path diversity before promising an SLA class is protected.
- **Check the vendor's defaults for probes and thresholds.** They decide the failover time, and they
  can differ by the kind of probe:

| | Probe | Leaves a poor path after | Running sessions in the overlay |
|---|---|---|---|
| [Cisco Catalyst](../vendor-matrix/cisco/catalyst-sd-wan-solution.md#application-aware-path-selection), default | BFD, every second | 10 to 60 minutes | Move |
| The same with *Enhanced Application-Aware Routing*, *Aggressive* | The user traffic itself | 10 to 60 seconds | Move |
| [Cisco Meraki](../vendor-matrix/cisco/meraki-sd-wan-solution.md#application-aware-path-selection) | About 100 bytes, every second | About 0.5 seconds with a loss limit below 5 percent; another page says up to 30 seconds | Move |
| [Cisco Secure Firewall](../vendor-matrix/cisco/secure-firewall.md#path-selection-and-breakout) | Ping every second, or HTTP every 10 | New values every 30 seconds | **Stay**; only new connections are steered |
| [Fortinet](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md#redundancy-and-failover) | Ping, every 0.5 seconds | 2.5 seconds; 10 minutes with HTTP probes | Move |

- **Packet duplication closes the gap that path selection leaves.** Every value above is a time in
  which packets are lost. A copy over a second link arrives meanwhile, at the price of double
  bandwidth. Error correction repairs single losses on one link for less, but not a dead link:

| | Packet duplication | Error correction |
|---|---|---|
| [Cisco Catalyst](../vendor-matrix/cisco/catalyst-sd-wan-solution.md#repair) | Always on, for the traffic named; one copy, up to 4 from 26.1.1 | Always, or above a set loss |
| [Cisco Meraki](../vendor-matrix/cisco/meraki-sd-wan-solution.md#repair) | None described | None described |
| [Cisco Secure Firewall](../vendor-matrix/cisco/secure-firewall.md#path-selection-and-breakout) | None described | None described |
| [Fortinet](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md#repair) | Always or on demand; up to four links | Adapts to the loss |

- **The default targets seldom fit.** Cisco Catalyst accepts 300 ms for voice, Fortinet asks for 5 ms,
  and the Secure Firewall has no target and takes the best line. Write classes of your own.
- **Each end chooses for its own direction.** Set the same policy at the hub, or check how the vendor
  brings the answer back on the same path.

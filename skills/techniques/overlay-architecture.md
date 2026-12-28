# SD-WAN Overlay Architecture

- SD-WAN separates the control plane (orchestrator/controller — e.g. Cisco Catalyst
  SD-WAN Manager and Controller, Versa Director, Palo Alto Panorama) from
  the data plane (edge devices at each site), letting policy be authored centrally
  and pushed fabric-wide instead of box-by-box CLI changes.
- The overlay itself is typically an **IPsec** (or DTLS/TLS in some vendors' control
  channels) mesh between edges, with tunnel establishment and topology automated by
  the controller rather than hand-built — this is the core value proposition versus
  legacy DMVPN/manual VPN mesh.
- **Topology choice**: full mesh (every site to every site) gives optimal any-to-any
  paths but doesn't scale tunnel/CPU overhead linearly past a few hundred sites;
  hub-and-spoke (or partial/regional mesh) trades some path optimality for
  scalability and simpler policy. Most large deployments land on regional mesh —
  full mesh within a region, hub-and-spoke (via a DC or colo hub) between regions.
- Control-plane resiliency: verify the design accounts for controller/orchestrator
  HA and what happens to existing tunnels and policy enforcement if the controller
  is unreachable — most platforms keep the data plane running on last-known-good
  policy, but confirm this per vendor rather than assuming it.
- **Not every SD-WAN has a controller.** Who hands out routes and keys decides what is lost with it:

| | Routes from | Keys of the tunnels from | Direct tunnels between branches | When the central part is lost |
|---|---|---|---|---|
| [Cisco Catalyst](../vendor-matrix/cisco/catalyst-sd-wan-solution.md#sd-wan-control-model) | Controllers | Each router; the Controllers pass them on | Full mesh by default; on demand with the higher tier | Traffic goes on for 12 hours by default; a router that restarts is cut off |
| [Cisco Meraki](../vendor-matrix/cisco/meraki-sd-wan-solution.md#sd-wan-control-model) | The cloud, or BGP between the devices | The cloud | Full mesh of a few sites; none on demand | Tunnels stay up for some hours; an MX restarts after 8 hours without the cloud |
| [Cisco Secure Firewall](../vendor-matrix/cisco/secure-firewall.md#sd-wan) | The hubs, by BGP | Each pair of devices, by IKE | None from the wizard | No controller; the Management Center only writes the configuration |
| [Fortinet](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md#sd-wan-control-model) | The hubs, by BGP | Each pair of devices, by IKE | On demand | No controller; FortiManager only writes the configuration |

- **An overlay is closed to other vendors, and often to the vendor's own other lines.** Catalyst,
  Meraki and Secure Firewall edges do not join each other's overlay. They meet at a hub, by plain
  IPsec and BGP.

## NAT between the sites

An edge behind NAT has a private address on its port and a public address and port that only the NAT
knows. Two things follow: the edge has to learn its public side from a server outside, and the
other site has to be able to send to it.

**How the tunnel comes up** (*UDP hole punching*):

1. Each edge sends to a server with a public address. The server sees the address and port after NAT.
2. The other edges learn this address and port, from the controller, the cloud or the hub.
3. Both edges send to each other. The packet that goes out opens the NAT for the one that comes in.
4. Regular packets keep the entry open. A NAT must keep an idle UDP entry for at least two minutes
   [1], but not every one does.

**What decides is how the NAT chooses the public port** [1]:

| Behaviour, RFC 4787 | Older name | Public port of one edge | Result |
|---|---|---|---|
| Endpoint-independent mapping | *Cone* NAT | The same for every destination | What the server saw is right for all sites |
| Address and port-dependent mapping | *Symmetric* NAT | A new one for each destination | What the server saw is wrong for every other site |

RFC 4787 requires the first behaviour of every NAT, and avoids the older names because they were not
used in one sense [1]. Carrier-grade NAT has to follow it too [2]. Firewalls often do not: many
choose a new port for each session.

**Which sites can build a direct tunnel:**

| Site A | Site B | Direct tunnel |
|---|---|---|
| Public address, or static one-to-one NAT | Any NAT | Yes; site B starts it |
| Same port for all destinations | Same port for all destinations | Yes, by hole punching |
| New port for each destination | Same port for all destinations | Plan with no |
| New port for each destination | New port for each destination | No |

**Design:**

- **The hub is the answer to every NAT.** With a fixed public address there, each branch reaches it,
  and two branches that cannot reach each other meet there.
- **Carrier-grade NAT** is recognized by an address from 100.64.0.0/10 on the WAN port [3], or by a
  private one. The customer cannot normally forward a port through it, so it does not suit a hub.
- **Change the NAT before the design:** a static translation, or a fixed source port for the edge, on
  the firewall in front makes a direct tunnel possible.
- **One public address for the edge.** A NAT with a pool, or a load balancer over two lines, can send
  the packets of one edge from two addresses, and then no tunnel holds.
- **Test with the real line** in the pilot: two branches behind the same kind of NAT, one direct
  tunnel, and an idle time of some minutes.
- **GRE without IPsec** has no ports, so many edges cannot share one address.

| Vendor | The edge learns its public side from | If the port changes with the destination | Details |
|---|---|---|---|
| Cisco Catalyst | The Validator | The other end needs a public address or one-to-one NAT | [Underlay](../vendor-matrix/cisco/catalyst-sd-wan-solution.md#underlay) |
| Cisco Meraki | The registry in the cloud | *NAT type: Unfriendly*; forward a fixed port | [Underlay](../vendor-matrix/cisco/meraki-sd-wan-solution.md#underlay) |
| Cisco Secure Firewall | Not needed: the branch calls the hub | No effect; all tunnels go to the hub | [NAT in front of a site](../vendor-matrix/cisco/secure-firewall.md#nat-in-front-of-a-site) |
| Fortinet | The hub | Tunnels to the hub work; no direct tunnel between branches | [Underlay](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md#underlay) |

## References

[1] F. Audet and C. Jennings, "Network Address Translation (NAT) Behavioral Requirements for Unicast
    UDP," RFC 4787, BCP 127, Jan. 2007. [Online]. Available:
    https://datatracker.ietf.org/doc/html/rfc4787. Verification: Section 3 (older terms); Section 4.1
    (mapping behaviour, REQ-1); Section 4.3 (REQ-5, mapping timer).

[2] S. Perreault et al., "Common Requirements for Carrier-Grade NATs (CGNs)," RFC 6888, BCP 127, Apr.
    2013. [Online]. Available: https://datatracker.ietf.org/doc/html/rfc6888. Verification: REQ-1.

[3] J. Weil et al., "IANA-Reserved IPv4 Prefix for Shared Address Space," RFC 6598, BCP 153, Apr.
    2012. [Online]. Available: https://datatracker.ietf.org/doc/html/rfc6598. Verification: Section 7
    (100.64.0.0/10).

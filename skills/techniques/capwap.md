# CAPWAP (Control And Provisioning of Wireless Access Points)

- CAPWAP is the IETF protocol between an **access controller (AC)** and the access points it
  manages, which the RFCs call **wireless termination points (WTPs)**. The AC discovers,
  authenticates, configures and upgrades the APs. CAPWAP can also carry the clients' frames
  between AP and AC [1].
- Three standards-track RFCs from March 2009 define it:
  - RFC 5415: the base protocol, which does not depend on any radio technology [1].
  - RFC 5416: the IEEE 802.11 binding [2].
  - RFC 5417: the DHCP options that give an AP its AC addresses [3].
- The 802.11 binding covers IEEE 802.11-2007 and requires WPA and WMM. It does not configure
  802.11n features, 802.11r or 802.11v: those need a separate binding or an update to this
  one [2]. Vendor data travels in the Vendor Specific Payload element, which must not change
  the base protocol or its state machine [1].
- It matters in campus design for three reasons:
  - The control and data channels must pass firewalls and NAT between APs and controllers.
  - The choice between tunnelling client traffic to the controller and forwarding it at the
    AP shapes the wired VLAN design.
  - Not every campus vendor uses CAPWAP between AP and controller (see
    [Cross-vendor / variants](#cross-vendor--variants)).

## Architecture

In RFC 5415 terms, a WTP holds the radio and PHY, and the AC gives the WTPs access to the
network in the data, control or management plane [1]. The 802.11 binding defines two ways
to divide the 802.11 MAC between them [2]:

| Function | Split MAC | Local MAC |
|---|---|---|
| Beacons, probe responses, power-save buffering | WTP | WTP |
| Association, disassociation, reassociation | AC | WTP and AC (the WTP forwards Association Requests to the AC, which may refuse) |
| Integration service (802.11 to 802.3) | AC | WTP |
| Distribution service | AC | WTP or AC |
| 802.11 QoS classifying, scheduling, queuing | AC; WTP/AC; WTP | WTP |
| 802.1X/EAP and RSNA key management | AC | AC |
| 802.11 encryption and decryption | WTP or AC | WTP |

- **Split MAC** is optional. All user data is tunnelled to the AC, and the AC handles the
  802.11 management frames that are not time-critical [1], [2].
- **Local MAC** is the default, and every WTP must support it [1]. When the distribution
  service sits on the AC, the WTP tunnels client frames as 802.3 frames [2].
- **Both modes keep 802.1X, EAP and key management on the AC**, so the AAA client is the
  controller, not the AP [2]. Every WTP and AC must support 802.11 encryption and decryption
  at the WTP; doing it at the AC is optional [2].

## Control and data channels

**Transport.** CAPWAP runs on UDP:
- **Ports.** The WTP opens the session to the AC's well-known ports: UDP 5246 for the control
  channel and UDP 5247 for the data channel. The WTP may use any source port. If an AC lets
  the administrator change its control port, the data port must be the next port number [1].
- **NAT and middleboxes.** The WTP starts the session and each end answers from the port it
  received on, so a WTP can sit behind a firewall or NAT device [1].
- **IPv4 and IPv6.** Over IPv4, both channels use UDP with a zero checksum. Over IPv6, the
  control channel uses UDP. The data channel uses UDP-Lite by default, and falls back to UDP
  when a middlebox or an IPv4-to-IPv6 gateway is detected [1].

**Packet format** [1]:

```
Discovery Request/Response:  IP | UDP | CAPWAP header | control header | elements
Other control messages:      IP | UDP | CAPWAP DTLS header | DTLS | CAPWAP header | control header | elements | DTLS trailer
Data, clear:                 IP | UDP | CAPWAP header | 802.3 frame or native 802.11 frame
Data, DTLS:                  IP | UDP | CAPWAP DTLS header | DTLS | CAPWAP header | frame | DTLS trailer
```

- **Preamble.** Each header starts with a 4-bit version (0) and a 4-bit type: 0 means a CAPWAP
  header follows, 1 means the 4-byte CAPWAP DTLS header and a DTLS record follow. A clear
  packet on the control port that is not a Discovery Request or Response is dropped [1].
- **CAPWAP header.** Two 32-bit words, followed by optional fields:
  - HLEN: the header length.
  - RID: the radio ID, 1 to 31.
  - WBID: the wireless binding, 1 = IEEE 802.11.
  - T: 1 = native frame of the binding, 0 = 802.3 frame.
  - F and L: fragment and last fragment.
  - W and M: optional wireless-specific information and radio MAC fields present.
  - K: data-channel keepalive.
  - A 16-bit Fragment ID and a fragment offset [1].
- **Payload.** A data packet carries an 802.3 frame without preamble, SFD or FCS, or a native
  frame in the format the binding defines [1].
- **Tunnel modes.** The WTP advertises which tunnel modes it supports, and the AC chooses by
  policy [1]:
  - N: native 802.11 frames.
  - E: 802.3 frames.
  - L: local bridging, with no user traffic tunnelled.

  E and L cannot be used with Split MAC.

**Keepalives** [1]:
- **Data channel.** The WTP sends a Data Channel Keep-Alive (K bit set) every 30 seconds by
  default, and the AC echoes it. The keepalive also binds the data channel to the control
  session. If the dead interval passes without a reply, the WTP treats the AC as dead. The
  interval defaults to 60 seconds: at least twice the keepalive interval, at most 240.
- **Control channel.** The WTP sends Echo Requests at least every 30 seconds by default.

Huawei's defaults differ: a 25-second CAPWAP heartbeat interval and 6 detection attempts [4].

**Fragmentation and path MTU.** CAPWAP fragments and reassembles at its own layer, because
firewalls and NAT devices often drop IP fragments [1]:
- **Fragment ID wrap.** The Fragment ID is only 16 bits, so it can wrap and splice fragments of
  different packets together. At 100 Mbps with fragmentation at 1450 bytes, it wraps in 8
  seconds [1].
- **The RFC's advice.**
  - WTPs should run path MTU discovery [1].
  - A path that carries 1800-byte "mini-jumbo" frames avoids fragmentation for clients with a
    1500-byte MTU [1].
  - Over a WAN, fragmentation usually stays necessary [1].
- **Huawei (V600R026C00).**
  - Fragmenting: when an encapsulated packet exceeds the interface MTU, the device fragments
    the inner CAPWAP packet. With a 1500-byte MTU, the largest CAPWAP payload is 1456 bytes
    (1500 − 20 IP − 8 UDP − 16 CAPWAP) [4].
  - CAPWAP inner fragmentation: this option fragments client IP packets before
    encapsulation, so they reach the WAC in order without reassembly [4].
  - Path MTU: every interface between the WAC's CAPWAP source interface and the AP's
    management VLANIF must have an MTU at least equal to the MTU set in the AP system
    profile [4].
- **Cisco (Catalyst 9800, IOS XE 17.9.3).**
  - Joining: the AP joins with a 1485-byte probe that has the DF bit set. If no reply comes
    within 5 seconds, or an ICMP Fragmentation Needed arrives, it falls back to 576 bytes.
  - Running: once in the Run state, it tries 1005 and then 1485 bytes, one step every 30
    seconds [5].
  - Static path MTU: an AP join profile can set a static IPv4 CAPWAP path MTU from 576 to
    1485 (0 returns to discovery) [6].

## Discovery and join

**Discovery** is optional when the WTP already has a configured AC [1]:
- **Where the WTP sends Discovery Requests.** To the limited broadcast address, the CAPWAP
  multicast address 224.0.1.140, or an AC's unicast address. Over IPv6, the "All ACs"
  multicast address FF0X::18C replaces broadcast.
- **How the AC answers.** It replies by unicast and must support all three forms.
- **How the WTP learns unicast addresses.**
  - DHCP: RFC 5417 option 138 for DHCPv4 and option 52 for DHCPv6 [3].
  - DNS: an SRV lookup of `_capwap-control._udp.<domain>`.
  - The AC IPv4/IPv6 List elements in a Discovery Response.
- **Choosing an AC.** The AC Name with Priority element orders the preferred ACs [1].

**Session establishment** follows one state machine on both ends [1]:

```
Discovery -> DTLS Setup -> Join -> (Image Data) -> Configure -> Data Check -> Run
```

- **Discovery to DTLS.** After a Discovery Response, the WTP waits at least 5 seconds
  (DiscoveryInterval) and then opens the DTLS session [1].
- **Join and image check.** A Join Request and Join Response follow inside DTLS. If the AP's
  image differs from the controller's, it downloads the image, reboots and starts again [1],
  [7].
- **Configure and Data Check.** The Configuration Status exchange delivers the configuration.
  The Data Check state waits for the first data-channel keepalive before the session enters
  Run [1].

Vendor discovery and selection:

| | Cisco Catalyst 9800 [7] | Huawei WAC + Fit AP, V600R026C00 [4] |
|---|---|---|
| DHCP | Option 43 (IPv4), option 52 (IPv6) | Option 43 (IPv4), option 52 (DHCPv6) |
| DNS | Name `CISCO-CAPWAP-CONTROLLER.localdomain` | The domain from DHCP option 15 (DHCPv6 option 24), prefixed with `huawei-wlan-controller` |
| Broadcast | Layer 3 broadcast to 255.255.255.255 | Broadcast on the local segment; also after three unanswered unicast requests |
| Static | `capwap ap primary-base` (primed AP) | Static WAC address list on the AP |
| Other | WLCs of the mobility group the AP last joined | — |
| Selection | Configured primary, secondary, tertiary; otherwise the first responder with the most free AP capacity | Most supported APs, then most supported clients, then the lowest IP address |

Cisco's FlexConnect APs with a static IP address can use every method except DHCP
option 43 [6]. A factory-new Cisco AP can first run Plug and Play (PnP): it finds Catalyst Center by a
PnP string in DHCP option 43, by DNS (`pnpserver.<domain>`) or through Cisco's cloud service,
and receives the controller to join and its tags. Only then does it run CAPWAP discovery
toward that controller. Option 43 thus serves either PnP or CAPWAP, and Catalyst Center warns
that the two contend when an AP uses option 43 for PnP but finds its controller by DNS [8].
See [cisco/catalyst-center.md](../vendor-matrix/cisco/catalyst-center.md#zero-touch-onboarding). Huawei's WAC does not answer Discovery Requests from APs that access control
denies [4].

## Controller failover

RFC 5415 specifies only the protocol between a WTP and its AC. How a WTP finds another AC
after a failure, and falls back to its preferred one, is in the protocol. Keeping the WTP's
session and its clients through a controller failure, with a stateful pair of controllers,
is not: each vendor builds that itself [1].

**Preferred ACs** [1]:
- **Priority list.** The AC Name with Priority element sets the WTP's preferred ACs: priority 1
  is the primary, 2 the secondary, and so on up to 255. The WTP should try the ACs in that
  order.
- **Alternatives.** An AC can also list other ACs in a Discovery Response (the AC IPv4 List and
  AC IPv6 List elements), so that the WTP can find them.
- **Fallback.** A WTP joined to an AC other than its primary sends Primary Discovery Requests
  to learn when the primary is back. The WTP Fallback element, enabled by default, lets the WTP
  return to it.

**Detecting a failed peer** (RFC 5415 defaults) [1]:

| Timer or variable | Default | Role |
|---|---|---|
| EchoInterval | 30 s | Minimum time between the WTP's Echo Requests on the control channel; the AC tears the session down when its own EchoInterval timer expires |
| RetransmitInterval, MaxRetransmit | 3 s, 5 | A control message unacknowledged after five retransmissions marks the peer dead |
| DataChannelKeepAlive | 30 s | Interval of the WTP's data-channel keepalives |
| DataChannelDeadInterval | 60 s | Time without a data keepalive after which the data channel's far end may be considered dead; at least twice DataChannelKeepAlive, at most 240 s |
| MaxDiscoveryInterval | 20 s | Maximum time between Discovery Requests; 2 to 180 s |
| SilentInterval | 30 s | Wait before the WTP tries discovery or DTLS again after giving up |

These defaults are counted in tens of seconds, and joining another AC repeats discovery, DTLS
and join (see [Discovery and join](#discovery-and-join)) [1]. Vendors shorten detection with
faster heartbeats and avoid the new join with stateful controller pairs:

- **Cisco Catalyst 9800 (IOS XE 26.x)** [6]:
  - **Priority list.** Primary, secondary and tertiary controllers are set per AP or per group
    of APs (priming profiles) and are actively probed. Two backup controllers in the AP join
    profile follow them and are used only when the AP has lost its controller.
  - **Detection.** A heartbeat timeout and a fast heartbeat timeout set how fast the AP
    detects a failed controller.
  - **Stateful pair.** An SSO pair shares one management address and mirrors the AP and
    client databases, so APs do not go back to discovery.
  - The details are in
    [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#high-availability).
- **Huawei WAC (V600R026C00)** [4]:
  - **Detection.** A 25-second heartbeat, six attempts: about 150 seconds with the defaults.
  - **One tunnel or two.** A VRRP hot standby pair shares one address and synchronizes AP, client
    and CAPWAP state, so the AP keeps its tunnel. In the dual-link modes the AP holds a second
    CAPWAP tunnel to the standby WAC. With N+1 backup it builds a new one after the failure.
  - **When no controller is left.** With direct forwarding, a survival policy lets the AP keep its
    clients and, for some authentication methods, admit new ones.
  - The details are in
    [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#high-availability).

## Security (DTLS)

**DTLS** is TLS adapted to datagrams. DTLS 1.2 is RFC 6347 [9]; RFC 9147 (DTLS 1.3, April 2022)
obsoletes it [10]. RFC 5415 was written against DTLS 1.0 (RFC 4347) [1]. DTLS 1.2 makes the
smallest changes to TLS that let it survive loss and reordering [9]:
- **Independent records.** Each record carries an explicit 16-bit epoch and a 48-bit sequence
  number, so it can be checked and decrypted on its own. Stream ciphers are banned.
- **Reliable handshake.** Handshake messages carry their own sequence numbers and can be
  fragmented across records. A retransmission timer starts at 1 second and doubles up to at
  least 60 seconds.
- **Replay protection.** An optional anti-replay sliding window of at least 32 records, as in
  IPsec ESP.
- **Denial-of-service protection.** A stateless cookie in a HelloVerifyRequest makes the client
  prove that it can receive at its source address before the server keeps state or sends its
  large certificate. This blocks floods from spoofed addresses and amplification.

**In CAPWAP** [1]:
- **What DTLS protects.** Discovery messages travel in clear. Every other control message must
  be protected by DTLS. Data-channel DTLS is optional, and the AC decides it by policy.
- **Authentication.** Certificates or pre-shared keys, with pre-shared keys strongly
  discouraged. With certificates, TLS_RSA_WITH_AES_128_CBC_SHA is mandatory.
- **Data channel session.** The data-channel DTLS session should resume the control session,
  and the AC must not start one without an active control session.
- **Roles.** The AP is the DTLS client and the AC the server [4], [7].
- **What happens without data DTLS.** Every WTP must support 802.11 decryption [2], and with it
  in use, tunnelled client frames cross the wired network unencrypted unless data DTLS is on.

Vendor defaults:
- **Cisco Catalyst 9800 (IOS XE 26.x)** [6]:
  - Data DTLS is available from IOS XE 16.7.1. It is set per AP join profile, uses DTLS 1.2,
    and runs on UDP 5247.
  - An AP that does not support data DTLS runs DTLS on the control channel only.
  - Data encryption lowers throughput on some APs.
- **Huawei WAC + Fit AP (V600R026C00)** [4]:
  - Control-channel DTLS is enabled adaptively. Data-channel DTLS is off by default, and
    turning it on lowers WAC performance.
  - Fit APs that cannot encrypt the data channel fail to go online when data DTLS is
    enabled. Huawei advises putting them in their own AP group, with an AP system profile
    that disables it.
  - APs older than V200R021C00 need the no-authentication, CBC and DTLS 1.0 compatibility
    settings, which weaken security.

## Data forwarding modes

The 802.11 binding leaves the data path open: frames can be tunnelled to the AC natively or
as 802.3, or bridged locally at the AP [1]. Vendors name the two choices differently:

| | Tunnelled to the controller | Forwarded at the AP |
|---|---|---|
| Cisco Catalyst 9800 | Central switching (local-mode APs; FlexConnect with central switching) [6] | FlexConnect local switching, with central or local authentication [6] |
| Huawei WAC + Fit AP | Tunnel (centralized) forwarding [4] | Direct (local) forwarding [4] |

**Cisco (IOS XE 26.x)** [6]:
- **Central switching.** Client traffic and all control traffic go to the controller in
  CAPWAP. The controller maps the traffic to the VLAN of the policy profile.
- **FlexConnect local switching.** The AP switches client data locally. Authentication still
  goes to the controller in connected mode, or happens at the AP for local authentication,
  which also works in standalone mode.
- **Mobility tunnel.** The tunnel between controllers is itself CAPWAP: control on UDP 16666,
  DTLS 1.2 by default, and data on UDP 16667, with DTLS optional per mobility peer.

**Huawei (V600R026C00)** [4]:
- **Direct forwarding.** Authentication packets still go to the WAC through the CAPWAP tunnel
  when the WAC controls access. When WAC and AP are separated by Layer 3, HTTP, EAP and WAPI
  packets are always tunnelled.
- **Exceptions inside a tunnel-forwarded SSID.** ACL rules can forward chosen flows directly,
  with the AP translating the client's address to its own.
- **The trade-off.** Tunnel forwarding centralizes traffic control and loads the WAC. Direct
  forwarding offloads the WAC and loses central control of service data.

**Cisco SD-Access fabric wireless** keeps CAPWAP for control only: fabric APs join the fabric
WLC as local-mode APs over CAPWAP, and client data goes in VXLAN from the AP to its fabric edge
node, not to the WLC [11]. In an over-the-top design, CAPWAP tunnels cross the fabric as
ordinary traffic to a WLC outside it [11]. The access tunnel, roaming and policy are in
[cisco/catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md#fabric-wireless).

## Cross-vendor / variants

Of the campus vendors in
[scenarios/network-design.md](../scenarios/network-design.md), Cisco (Catalyst 9800), Huawei and
Fortinet run CAPWAP between AP and controller, and Extreme's cloud-managed APs use CAPWAP toward ExtremeCloud IQ.
Cisco Meraki, HPE Aruba, HPE Juniper Mist and the Extreme IQ Controller use other protocols:

| Vendor and release | AP to controller or cloud | Client data path when tunnelled | Ports |
|---|---|---|---|
| Cisco Catalyst 9800, IOS XE 26.x | CAPWAP, DTLS control | CAPWAP data, DTLS optional; VXLAN to the edge node in SD-Access fabric | UDP 5246, 5247; mobility UDP 16666, 16667 [6], [11] |
| Cisco Meraki with Campus Gateway, MR 31.2 and later | Management in the dashboard; QUIC with TLS to the gateway for roaming, failover and client state [12] | VXLAN to the gateway; user data encrypted with DTLS only if switched on, from 32.2 [13] | QUIC UDP 16674; VXLAN UDP 16675 [12] |
| Huawei WAC + Fit AP, V600R026C00 | CAPWAP, DTLS control enabled adaptively | CAPWAP data, DTLS off by default | UDP 5246, 5247 [4] |
| HPE Aruba AOS-8 (8.11 help) | PAPI (Aruba's control protocol) to the managed device | GRE | PAPI UDP 8211; GRE protocol 47; control plane security (CPsec) UDP 4500 [14] |
| HPE Aruba AOS-10 | Central's tunnel orchestrator generates keys; an IPsec tunnel carries AP–gateway control | GRE to every gateway of the cluster, not inside IPsec on a campus; inside IPsec in a Microbranch [15] | — |
| HPE Juniper Mist with Mist Edge | Control and management in the Mist cloud | L2TPv3 tunnels to the Mist Edge for tunnelled WLANs, IPsec optional [16] | L2TPv3 UDP 1701; IPsec UDP 500, 4500 [16] |
| Extreme IQ Engine with ExtremeCloud IQ | CAPWAP to the cloud's redirector and CAPWAP servers | GRE to a Tunnel Concentrator, IPsec optional [17] | UDP 12222, falling back to TCP 80 [18] |
| Extreme ExtremeCloud IQ Controller 10.20 | WASSP (Extreme's AP protocol) | WASSP data tunnel, inside IPsec by default [19]; also GRE to a Tunnel Concentrator | UDP 13910; registration UDP 13907; secured WASSP UDP 4500; inter-controller mobility UDP 13911 [20] |
| Fortinet FortiGate + FortiAP, 8.0.1 | CAPWAP, DTLS control; the controller is the firewall | CAPWAP data in clear text by default; IPsec or DTLS as an option, IPsec advised for speed; see [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#forwarding) | UDP 5246, 5247 [23] |

- **Cisco Meraki without a gateway.** The access points bridge the traffic. With distributed Layer 3
  roaming they build tunnels among themselves, on UDP 9358, with the user data not encrypted [21].
  See [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md#forwarding).
- **HPE Aruba AOS-10.** The orchestrator in Central generates the IPsec keys and SPIs for each
  AP–gateway pair, with no IKE exchange between them [15]. Each WLAN bridges, tunnels, or mixes
  the two by VLAN [22].
- **ExtremeCloud IQ discovery.** Extreme's APs find ExtremeCloud IQ by DHCP option 43, DNS,
  local-subnet discovery or the redirector, in that order [18].

## Design considerations

- **Firewalls between APs and controllers.**
  - Open UDP 5246 and 5247 to the controller [1]. The AP side uses any port [1].
  - Cisco controllers in a mobility group also need UDP 16666 and 16667 between them [6].
  - Other vendors' ports are in the table above.
- **NAT.** CAPWAP sessions start at the AP and return on the same port, so an AP can sit
  behind NAT [1].
- **MTU.**
  - The tunnel adds IP, UDP and CAPWAP headers, plus DTLS when it is on [1].
  - Inside a campus: carry larger frames between APs and controller. Huawei requires the path
    MTU to cover the AP system profile's MTU [4], and the RFC names 1800-byte frames [1].
  - Across a WAN: expect fragmentation [1]. Cisco notes PMTU problems over WAN paths through
    VPN or GRE, made worse by EAP-TLS certificates [5]; a static CAPWAP path MTU fixes the
    size for such sites [6].
- **Data DTLS.** It costs throughput on some Cisco APs [6] and lowers Huawei WAC
  performance [4]. Without it, tunnelled client traffic is unencrypted between AP and
  controller (see [Security (DTLS)](#security-dtls)).
- **Where client traffic leaves.**
  - Tunnelling maps client traffic to VLANs at the controller [6] and loads it [4].
  - Local forwarding offloads the controller [4] and carries the client VLANs on the AP's
    uplink, as in HPE Aruba AOS-10 bridge forwarding [22].
  - Cisco's FlexConnect local switching keeps branch clients working when the WAN to the
    controller fails [6].
- **SD-Access fabric wireless.** CAPWAP carries control only, and fabric APs must connect
  directly to an edge or extended node [11].
- **DHCP for AP discovery.**
  - Cisco and Huawei name DHCP option 43 for IPv4 [7], [4]; RFC 5417 assigned option 138 [3].
  - Both vendors use option 52 for IPv6, which is the RFC 5417 option [7], [4], [3].

## Relationship to other techniques

- [vxlan.md](vxlan.md): the data plane of Cisco SD-Access fabric APs, from AP to edge node.
- [lisp.md](lisp.md): the fabric WLC registers wireless clients with the SD-Access control
  plane nodes [11].
- [gre.md](gre.md): the AP data tunnel of HPE Aruba AOS-8 and AOS-10.
- [ipsec.md](ipsec.md): AOS-10 AP–gateway control tunnels, Aruba CPsec, and Microbranch data.
- [nac.md](nac.md): in both MAC modes, 802.1X/EAP and key management run on the controller,
  which is the RADIUS client [2].
- [cisco/catalyst-campus-solution.md](../vendor-matrix/cisco/catalyst-campus-solution.md): fabric wireless in
  SD-Access.
- Controllers and APs per vendor: [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md),
  [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md),
  [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md),
  [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md),
  [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md).

## References

[1] P. Calhoun, M. Montemurro, and D. Stanley, Ed., "Control And Provisioning of Wireless Access Points (CAPWAP) Protocol Specification," RFC 5415, March 2009. [Online]. Available: https://www.rfc-editor.org/rfc/rfc5415 — §1.4 (AC, WTP, control and data channels); §2 (DTLS on control, optional on data; keepalive); §2.1 (bindings); §2.3 (state machine, Figure 4); §2.4.4 (certificates and PSK, TLS_RSA_WITH_AES_128_CBC_SHA); §3.1 (UDP 5246 and 5247, data port = control port + 1, WTP behind NAT, zero UDP checksum over IPv4); §3.2 (UDP-Lite over IPv6); §3.3 (broadcast, 224.0.1.140, FF0X::18C, DHCP, DNS SRV `_capwap-control._udp`, AC lists and priorities); §3.4 (fragmentation, Fragment ID wrap, 1800-byte frames, WAN); §3.5 (PMTU discovery); §4 (packet formats; Discovery in clear); §4.1–4.3 (preamble, DTLS header, CAPWAP header fields); §4.4 (data keepalive, 802.3 and native payload, data DTLS session resumption); §4.6.2 and §4.6.3 (AC IPv4 and IPv6 List); §4.6.5 (AC Name with Priority, 1 to 255, 1 = primary); §4.6.39 (Vendor Specific Payload); §4.6.42 (WTP Fallback); §4.6.43 (WTP Frame Tunnel Mode N, E, L); §4.6.44 (Local MAC default, Split MAC optional); §4.7 (timers: DataChannelKeepAlive 30, DataChannelDeadInterval 60 and its 2× to 240 s bounds, DiscoveryInterval 5, EchoInterval 30, MaxDiscoveryInterval 20 within 2 to 180, RetransmitInterval 3, SilentInterval 30); §4.8 (MaxRetransmit 5, WTPFallBack enabled); §5.3 (Primary Discovery Request after a failover). Standards track.

[2] P. Calhoun, M. Montemurro, and D. Stanley, Ed., "Control and Provisioning of Wireless Access Points (CAPWAP) Protocol Binding for IEEE 802.11," RFC 5416, March 2009. [Online]. Available: https://www.rfc-editor.org/rfc/rfc5416 — §1 (802.11-2007 only; no 802.11n features, 802.11r or 802.11v; WPA and WMM required); §2.2 (encryption at the WTP mandatory); §2.2.1 (Split MAC, Figure 1); §2.2.2 (Local MAC, Figure 4; Association Requests forwarded to the AC; 802.3 encapsulation when distribution is on the AC; 802.1X, EAP and RSNA key management on the AC). Standards track.

[3] P. Calhoun, "Control And Provisioning of Wireless Access Points (CAPWAP) Access Controller DHCP Option," RFC 5417, March 2009. [Online]. Available: https://www.rfc-editor.org/rfc/rfc5417 — §2 (OPTION_CAPWAP_AC_V4, code 138); §3 (OPTION_CAPWAP_AC_V6, code 52). Standards track.

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > CAPWAP Configuration > Understanding CAPWAP (discovery modes, DNS prefix huawei-wlan-controller with DHCP option 15 or DHCPv6 option 24, WAC selection order, AP as DTLS client, keepalives on UDP 5247 and echo on UDP 5246, 1456-byte payload, inner fragmentation); … > Configuration Precautions for CAPWAP (path MTU, DTLS with APs before V200R021C00, Fit APs without data DTLS); … > Default Settings for CAPWAP (control DTLS enabled adaptively, data DTLS disabled, heartbeat 25 seconds, 6 times); Configuration > CLI Configuration Guide > WLAN Configuration > WLAN STA Management Configuration > Understanding WLAN STA Management > Data Forwarding Mode (tunnel and direct forwarding, Table 1); … > WLAN Reliability Configuration > Understanding WLAN Reliability > Comparison of WAC Backup Modes (Table 1); … > WLAN Service Survival Configuration > Understanding WLAN Service Survival > WLAN Service Survival Policy; Configuration > Security Hardening Guide > Security Hardening > (Optional) Level-2 Security Hardening Policies > Forwarding Plane Security (Level-2) > CAPWAP Data Tunnel Encryption (WAC performance). Confirmed Dec. 11, 2026; reliability and service survival Dec. 23, 2026.

[5] "Understand CAPWAP AP PMTU Discovery," Cisco, Doc ID 225437, updated Jan. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9800-series-wireless-controllers/225437-understand-capwap-ap-pmtu-discovery.html (accessed 2026-12-11). Verification: "Scenario and Scope" (WAN, VPN, GRE, EAP-TLS; logs from 17.9.3); "Three-Stage PMTU Checks" (576, 1005, 1485); "IOS AP Behavior", "AP Join Phase" (DF set, 5-second wait, fallback to 576) and "RUN State Phase" (30-second steps, ICMP next-hop MTU).

[6] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-11). Verification: "New Configuration Model", policy profile WLAN switching policy (central switching through CAPWAP) and AP join profile (data encryption, static CAPWAP path MTU 576 to 1485); "Security", "Data Datagram Transport Layer Security" (UDP 5246 and 5247, DTLS 1.2, feature history 16.7.1, APs without data DTLS, throughput note); "Configure the controller for FlexConnect", "Controller discovery methods" (static IP and option 43) and "FlexConnect authentication and switching modes"; "Mobility", intersubnet roaming note (mobility tunnel is CAPWAP, UDP 16666 control with DTLS by default, UDP 16667 data, DTLS 1.2); "New Configuration Model", Configure an AP profile (GUI), CAPWAP tab, High Availability (primary, secondary, tertiary, primary backup and secondary backup; heartbeat and fast heartbeat timeouts; backup controllers not probed); "AP Joining", "AP fallback to controllers using AP priming profile"; "High Availability" (AP and client databases mirrored, one CAPWAP tunnel, APs do not enter discovery). PDF of Dec. 8, 2026 at the same path ending in .pdf.

[7] "Understand the AP Join Process with the Catalyst 9800 WLC," Cisco, Doc ID 221056, updated Oct. 24, 2025. [Online]. Available: https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9120axe-access-point/221056-understand-the-ap-join-process-with-the.html (accessed 2026-12-11). Verification: "CAPWAP Session Establishment" (steps 1 to 10, image check); "DTLS Session Establishment" (AP sends ClientHello, HelloVerifyRequest cookie); "Wireless LAN Controller Discovery Methods" (options 43 and 52, CISCO-CAPWAP-CONTROLLER.localdomain, broadcast, static, mobility discovery); "Wireless LAN Controller Election". Lab release 17.9.3.

[8] "Cisco Catalyst Center User Guide, Release 3.3.x," chapter "Onboard and Provision Devices with Plug and Play," Cisco, updated Nov. 2, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center/3-3-x/user-guide/cisco-catalyst-center-user-guide-3-3-x/m_onboard-and-provision-devices-with-plug-and-play.html (accessed 2026-12-11). Verification: "Plug and Play provisioning prerequisites" (DHCP option 43, DNS or devicehelper for AP discovery; contention between option 43 for PnP and DNS for the controller); "DNS controller discovery" (pnpserver); "Plug and Play connect controller discovery".

[9] E. Rescorla and N. Modadugu, "Datagram Transport Layer Security Version 1.2," RFC 6347, January 2012. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6347 — §3 (loss and reordering); §3.1 (stream ciphers banned, explicit sequence numbers); §3.2 (handshake retransmission, message sequence numbers, fragmentation); §3.3 and §4.1.2.6 (anti-replay window, minimum 32); §4.1 (epoch and 48-bit sequence number); §4.2.1 (stateless cookie, HelloVerifyRequest); §4.2.4.1 (1-second initial timer, doubling to at least 60 seconds). Standards track; obsoleted by RFC 9147.

[10] E. Rescorla, H. Tschofenig, and N. Modadugu, "The Datagram Transport Layer Security (DTLS) Protocol Version 1.3," RFC 9147, April 2022. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9147 — header (obsoletes RFC 6347). Standards track.

[11] "Software-Defined Access Solution Design Guide," Cisco Validated Design, Cisco, updated Jul. 30, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/solutions/CVD/Campus/cisco-sda-design-guide.pdf (accessed 2026-12-11). Verification: "Fabric wireless" (client traffic not tunnelled to the WLC, VXLAN from the fabric AP to the first-hop edge node, CAPWAP control to the WLC, WLC LISP sessions); "Fabric-mode access points" (local-mode join, direct connection to an edge or extended node, INFRA_VN); "Over-the-top centralized wireless design" (CAPWAP across the fabric). PDF created Aug. 24, 2026.

[12] "Campus Gateway Design and Best Practice Guide," Cisco Meraki Documentation, updated Jul. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Campus_Gateway_Design_and_Best_Practice_Guide (accessed 2026-12-23). Verification: "Control plane"; "Data plane".

[13] "Cisco Campus Gateway Data Plane Encryption Configuration Guide," Cisco Meraki Documentation, updated Jul. 30, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Configuration_Guides/Encryption_and_Authentication/Cisco_Campus_Gateway_Data_Plane_Encryption_Configuration_Guide (accessed 2026-12-23). Verification: "Overview and Purpose"; "Limitations"; the note under "Enable data plane encryption".

[14] "Understanding Firewall Port Configuration in Aruba Devices," ArubaOS 8.11.1.0 Help Center, HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/ArubaOS/AOS_8x_WebHelp/Content/arubaos-solutions/external-firewallconf/fire-port-conf-arub.htm (accessed 2026-12-11). Verification: "Communication Between APs and the Managed Device" (PAPI UDP 8211, GRE protocol 47, CPsec UDP 4500).

[15] "Tunnel orchestrator," AOS 10 > Services, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/services/oto/ (accessed 2026-12-11). Verification: introduction (orchestrator generates session keys and SPIs, no IKE phase 1 and 2 between gateway and AP); "Use cases of tunnel orchestrator" (one IPsec and one GRE tunnel from each AP to each gateway of the cluster; IPsec for control; GRE for user data, not inside IPsec; GRE inside IPsec in a Microbranch).

[16] "Juniper Mist Edge Guide," HPE Juniper Networking, published 2026-12-18. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-edge-guide/mist-edge-guide.pdf (accessed 2026-12-23). Verification: "Juniper Mist Edge Overview" (centralized datapath for user traffic, control and management functions kept in the Mist cloud; L2TPv3 tunnels; locally bridged and tunneled WLANs); "Physical Port Connections" (ports 1701, 500 and 4500).

[17] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Configure Tunnel Concentrator Services"; "Tunnel
    Concentrator Service Settings" (Secure connection).

[18] "ExtremeCloud IQ (Classic) v25.11.0 User Guide," 9041146-00 Rev AA, Extreme Networks, June 21, 2026. [Online]. Available: https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Classic%20v25.11.0%20User%20Guide/ExtremeCloud_IQ/XIQ_User_Guide/topics/Universal_AP_Onboarding/capwap_connection.shtml (accessed 2026-12-11). Verification: Onboarding > Add Devices Overview > Universal AP Boot and Onboarding Process > CAPWAP Connection (DHCP option 43, DNS, local subnet, redirector; UDP 12222 first, TCP 80 fallback; RDC master CAPWAP server).

[19] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Advanced Configuration Profile Settings" (Secure Tunnel);
    "GRE Topology".

[20] "ExtremeCloud IQ Controller v10.20.01.0029 Release Notes," 9041228-00 Rev. AA, Extreme Networks, Sep. 11, 2026. [Online]. Available: https://documentation.extremenetworks.com/ExtremeCloud_IQ_Controller_10_20_01_0029_Release_Notes.pdf (accessed 2026-12-11). Verification: "Port List", "ExtremeCloud IQ Controller TCP/UDP Port Assignment Reference": Ports for AP/Appliance Communication (WASSP UDP 13910 management and data tunnel, UDP 13907 AP registration, secured WASSP UDP 4500), Ports for Inter Controller Mobility and Availability (WASSP UDP 13911).

[21] "Wireless Layer 3 Roaming Best Practices," Cisco Meraki Documentation, updated Dec. 18, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Dashboard_Administration/Design_and_Configure/Architectures_and_Best_Practices/Cisco_Meraki_Best_Practice_Design/Wireless_Layer_3_Roaming_Best_Practices (accessed 2026-12-23). Verification: "Distributed Layer 3 Roaming"; "Tunneling".

[22] "Forwarding modes of operation," AOS 10 > Design fundamentals and concepts, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/aos10/design/forwarding/ (accessed 2026-12-11). Verification: introduction (bridge, tunnel and mixed forwarding per WLAN and downlink wired port profile; mixed by VLAN assignment).

[23] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "Data channel security"; addresses with ports in the
    diagnostic outputs.

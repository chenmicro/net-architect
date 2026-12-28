# Quality of Service (QoS)

QoS gives traffic classes different treatment at each hop: a class gets a priority, a share of a
link, a drop preference or a rate limit. In IP networks the class travels in the 6-bit
Differentiated Services Code Point (DSCP) of the IP header [1]; the network edge classifies and
marks traffic, and the nodes inside act on the marking alone [2]. Ethernet and Wi-Fi carry their
own 3-bit priority, which devices map to and from the DSCP. The design question is end to end:
one class model, one trust boundary, and the same treatment of each class across switches,
wireless and the WAN, whatever the vendor.

## Service classes and DSCP

- **Per-hop behaviours (PHBs)**: the DSCP selects a PHB, the forwarding treatment at a node [1].
  - *Default (DF)*: DSCP `000000`, best effort [1].
  - *Class Selector (CS0 to CS7)*: DSCPs `xxx000`, kept for backward compatibility with IP
    Precedence; a higher class selector gets forwarded no worse than a lower one [1].
  - *Expedited Forwarding (EF)*: DSCP 46 (`101110`); low loss, low latency and low jitter,
    for traffic that the edge of a domain polices to a negotiated rate [3].
  - *Assured Forwarding (AF)*: four classes with three drop precedences each (AF11 to AF43);
    within a class, packets with a higher drop precedence are dropped first [4].
  - *Lower Effort (LE)*: DSCP 1 (`000001`), for traffic that should yield to best effort. It
    replaces CS1 as the scavenger marking, because a domain that treats CS1 as a class selector
    forwards it ahead of best effort, a priority inversion [5].
  - *Non-Queue-Building (NQB)*: DSCP 45, for flows that send at low rates and build no queue;
    they get a separate queue with the same forwarding preference as best effort and no
    reserved capacity of their own [6].
- **Service classes**: RFC 4594 sets out twelve classes and their DSCPs, and expects a
  network to start with three or four classes for user traffic and add others as needed [7]:

| Service class | DSCP | Examples [7] |
|---|---|---|
| Network control | CS6 | Routing |
| Telephony | EF | IP telephony bearer |
| Signaling | CS5 | IP telephony signaling |
| Multimedia conferencing | AF41, AF42, AF43 | Adaptive video conferencing |
| Real-time interactive | CS4 | Video conferencing, interactive gaming |
| Multimedia streaming | AF31, AF32, AF33 | Streaming video and audio on demand |
| Broadcast video | CS3 | Broadcast TV, live events |
| Low-latency data | AF21, AF22, AF23 | Client/server transactions |
| OAM | CS2 | Operations and management |
| High-throughput data | AF11, AF12, AF13 | Store-and-forward applications |
| Standard | DF | Undifferentiated applications |
| Low-priority data | CS1; LE since RFC 8622 [5] | Traffic with no bandwidth assurance |

## Classification and marking

- **Classifiers**: a behaviour-aggregate (BA) classifier selects packets by the DSCP alone; a
  multi-field (MF) classifier uses other header fields, such as addresses, ports and the
  incoming interface [2]. Classification and marking usually happen at the boundary of a
  Differentiated Services domain; marking close to the source is "pre-marking" [2].
- **Trust**: a device that accepts the markings of arriving packets trusts them; an untrusted
  port re-marks packets as they enter [8]. Where the trust boundary sits decides which
  markings the network honours; defaults differ by vendor (see [Trust models](#trust-models)).
- **Classification by application**: recognising the application from the payload or the flow
  (deep packet inspection, signatures) is not standardised; each vendor runs its own engine and
  application list. Only the export of the result has a specification: the IPFIX
  `applicationId` information element is a Classification Engine ID plus a Selector ID [9],
  carried over IPFIX [10]. For layer 7 applications the engine ID is PANA-L7, a proprietary
  definition whose Selector ID is unique only among devices of the same vendor [9], so the
  same application has different IDs from different vendors. RFC 6759 is an Informational RFC
  written by Cisco [9].
- **Metering and marking by rate**: a policer measures a class against a rate and colours
  each packet green, yellow or red. The single-rate three-colour marker uses one rate and two
  burst sizes [11]; the two-rate three-colour marker uses a committed and a peak rate [12]. The
  colour then sets the AF drop precedence or drops the packet.

## Mapping between layers

- **Ethernet**: the 802.1Q tag carries a 3-bit priority (class of service, CoS, 0 to 7);
  untagged frames, including the native VLAN of a trunk, carry none [13].
- **Wi-Fi**: 802.11 carries a 3-bit User Priority (UP), and the UP selects one of four access
  categories (AC_VO voice, AC_VI video, AC_BE best effort, AC_BK background) [8].
  - *Downstream* (wired to wireless): RFC 8325 maps each RFC 4594 class to a UP: EF to UP 6
    (voice), AF4x, CS4, AF3x and CS3 to UP 4 (video), CS5 to UP 5, AF2x to UP 3, OAM, AF1x
    and DF to UP 0, and low-priority data to UP 1 (background); unused codepoints go to
    UP 0 [8]. LE and legacy CS1 both map to UP 1 [5]. NQB gets its own queue in UP 0, or UP 3
    or UP 5 where the hardware has no separate queue [6].
  - *Upstream* (wireless to wired): an AP MUST NOT derive the DSCP from the UP that a client
    set; where client markings are kept, the AP passes the client's DSCP through, except CS6
    and CS7 [8]. The common default of DSCP = UP × 8 loses classes: it puts telephony (UP 6)
    on CS6, the network control class [8].
  - Passing through DSCP from unauthenticated devices is not recommended [8].
- **Tunnels** (VXLAN, CAPWAP, GRE, IPsec): the outer header carries its own DSCP.
  - *Uniform model*: copy the inner DSCP to the outer header at encapsulation and back at
    decapsulation, so the tunnel is invisible to QoS [14].
  - *Pipe model*: the egress uses the inner DSCP and ignores the outer one; IPsec tunnels
    usually follow it [14].
  - *ECN*: an encapsulator in normal mode copies the inner ECN field to the outer header, and
    the decapsulator carries a Congestion Experienced mark from the outer header into the
    inner one [15].
  - Which model a device follows, and whether the outer DSCP can be set apart from the inner
    one, is in the device's vendor file ([capwap.md](capwap.md), [vxlan.md](vxlan.md)).

## Queuing, scheduling and congestion

- **Queues**: each egress port has a small number of queues, and classes map to them by DSCP
  or CoS; a device has fewer queues than RFC 4594 has classes, so classes share queues.
- **Scheduling**: a strict-priority queue serves EF traffic first; the edge of a domain
  SHOULD police EF to a negotiated rate and drop the excess [3], which also keeps the queue from
  starving the others. The other queues share the rest by weight.
- **Congestion avoidance**: active queue management drops or ECN-marks packets before a queue
  fills; operational deployments SHOULD use it [16]. Random Early Detection (RED) and its
  weighted variant (WRED, drop thresholds per drop precedence) are the common forms. With
  ECN, an ECN-capable packet is marked Congestion Experienced instead of being dropped [17].
- **Policing and shaping**: a policer drops or re-marks traffic above a rate [11], [12]; a
  shaper delays it to a rate, typically at the WAN edge to match the carrier's committed rate.

## Wi-Fi stream classification (SCS and MSCS)

An access point classifies downstream traffic by the DSCP or by its own application recognition.
With these two optional services of IEEE 802.11 the **client** asks for the treatment instead [18]:

- **SCS (stream classification service).** The client names a stream by address, port or similar
  fields, and the priority it wants. The AP gives matching downstream packets that User Priority
  [18].
- **MSCS (mirrored SCS).** The client names no streams. The AP copies the User Priority that the
  client uses upstream to the packets coming back [18]. This helps where the network does not
  preserve the DSCP.
- **SCS with QoS characteristics (Wi-Fi 7).** The client also describes what the stream needs:
  service interval, minimum data rate and delay bound, upstream or downstream. The AP can accept,
  decline or suggest other values [19].

**What it does not do:**
- **It is no guarantee.** The AP *should* schedule to meet the delay and rate, and the standard
  leaves open how it uses the other values [19].
- **It needs both sides.** The client's driver and the application have to ask, and the AP has to
  support it.
- **It covers the air only.** The LAN still needs the DSCP.
- **It moves the trust to the client.** Any client may ask for voice priority. Limit it to WLANs of
  managed devices where the AP offers that choice.

Protected air time for such a stream is restricted TWT, in
[wlan-power-save.md](wlan-power-save.md#restricted-twt-wi-fi-7).

## Cross-vendor / variants

### Trust models

What an interface does with arriving markings when no QoS policy is configured:

| Platform (release) | Default | Detail |
|---|---|---|
| Cisco Catalyst 9300 (IOS XE 26.x) | Trusts DSCP | DSCP and precedence are preserved and set the queue; a pure Layer 2 packet falls back to CoS, which is rewritten to 0 unless a CoS table-map policy keeps it [13] |
| Cisco Nexus 9000 (NX-OS 10.6(x)) | Trusts DSCP | DSCP is preserved unless a QoS policy sets it; Layer 3 ports trust DSCP [20] |
| Huawei CloudEngine S (V600R026C00) | Layer 2: 802.1p; Layer 3: DSCP | A Layer 2 interface trusts the 802.1p of tagged packets and gives untagged packets the interface priority, 0 (best effort); outgoing DSCP is not re-marked [21] |
| Huawei CloudEngine 9800/8800/6800 (V300R026C00) | Layer 2: 802.1p; Layer 3: DSCP | As the CloudEngine S [22] |
| HPE Aruba CX 5420/6200/6300/6400 (AOS-CX 10.19) | Trust none | Ignores all packet headers and gives every packet the local priority of CoS map entry 0 [23] |
| HPE Aruba CX 8100/8360, 832x/9300 (AOS-CX 10.19) | Trust none | As the 5420 to 6400 [24] |
| HPE Aruba CX 4100i/6000/6100 (AOS-CX 10.19) | Trust CoS | Uses the CoS of tagged packets; untagged packets get CoS 0 [25] |
| HPE Juniper EX (Junos OS) | Access port: trust none; trunk: 802.1p; routed port: DSCP | By default only best effort and network control are used, so EF is best effort on every port [26]. *QoS* in the HPE Mist port profile makes the port trust DSCP, with seven classes [27] |
| Cisco Meraki MS and cloud-managed Catalyst (Sep. 2026) | One queue for everything | Without a QoS rule the DSCP is ignored for queuing. The first rule makes the switch trust every DSCP that is in its map to six weighted queues; by default EF goes to queue 3 of 5 [28] |
| Extreme Switch Engine (34.1.1) | 802.1p examination | 802.1p examination is on and DiffServ (DSCP) examination is off by default [29]. Only two queues exist, and 802.1p 0 to 6 share the lower one [29] |
| Extreme Fabric Engine (9.4), ordinary port | Trusts 802.1p and DSCP | Eight queues; EF goes to a strict queue held to 50 percent of the port [30] |
| Extreme Fabric Engine (9.4), Auto-sense port | Trust none | The DSCP is overridden; the traffic of a detected phone goes to the voice queue once a voice service is set [30] |
| Fortinet FortiSwitch (FortiSwitchOS 8.0) | One queue for everything | Neither 802.1p nor DSCP is trusted, and the traffic goes to queue 0 [31]. A QoS policy with a DSCP map is needed on the ports and on the links between switches [32] |

### Tunnel and Wi-Fi defaults

| Platform (release) | Mapping | Default | Against the standard |
|---|---|---|---|
| Huawei CloudEngine S (V600R026C00) | DSCP to VXLAN outer header | Outer DSCP 0; a command on the VXLAN interface copies the inner DSCP [21] | The underlay does not see the class; the uniform model would copy it [14] |
| Huawei AirEngine APs (V200R026C00) | Client to network | DSCP = UP × 8 [33] | RFC 8325 forbids deriving the DSCP from the UP [8] |
| Huawei AirEngine APs (V200R026C00) | Network to client | UP = DSCP ÷ 8, so EF goes to UP 5, video [33] | RFC 8325 maps EF to UP 6 [8] |
| HPE Aruba APs (AOS-10) | Network to client | By DSCP range: 48 to 63 voice, 32 to 47 video, 8 to 23 background, the rest best effort; so EF goes to video and AF21 to background [34] | RFC 8325 maps EF to UP 6 and AF2x to UP 3 [8] |
| HPE Juniper EX (Junos OS) | DSCP to VXLAN outer header | Copied from the packet, unless a rewrite rule sets it [26] | The uniform model [14] |
| HPE Mist APs (Dec. 2026) | Network to client | UP = the first three bits of the DSCP, so EF goes to UP 5, video, and AF21 to background [35] | RFC 8325 maps EF to UP 6 and AF2x to UP 3 [8] |
| Cisco Meraki APs (Sep. 2026) | Both directions | To the client by the RFC 8325 table: EF to voice, AF4x and AF3x to video, AF2x to best effort. From the client: DSCP kept [36] | As RFC 8325, except AF1x, which goes to background and not to best effort [8] |
| Cisco Meraki Campus Gateway (Jul. 2026) | DSCP to VXLAN outer header | Copied from the packet, and passed on unchanged [37] | The uniform model [14] |
| Cisco Catalyst SD-WAN (26.x) | DSCP to the outer header of the WAN tunnel | Set by a rewrite rule on the WAN port [38]; the guide does not state the value without a rule | Write the rule for the carrier's classes |
| Cisco Meraki MX (Sep. 2026) | DSCP to the outer header of the WAN tunnel | Copied from the packet [39] | The uniform model [14] |
| Extreme Switch Engine (34.1.1) | DSCP to VXLAN outer header | Copied from the packet; 0 if it is not IP [29] | The uniform model [14] |
| Extreme Fabric Engine VXLAN Gateway (9.4) | DSCP to VXLAN outer header | Set from the internal QoS level; the inner DSCP is not changed [30] | The class is carried, not always the same value; the uniform model would copy it [14] |
| Extreme APs under Platform ONE (25.14.0) | Both directions | By a classifier and a marker map; the default tables are not in the guide [40] | Check the map for EF and AF2x |
| Fortinet FortiAP (8.0.1) | Network to client | Off. When turned on: 48 and 56 to voice, 32 and 40 to video; 46, 34 and 26 are in no list [41] | RFC 8325 maps EF to UP 6 [8]; enter it by hand |
| Fortinet FortiAP (8.0.1) | Client to network | Off. When turned on: one DSCP for each Wi-Fi queue, 48 for voice [42] | RFC 8325 forbids deriving the DSCP from the UP [8]; leave it off |

The AP mappings can be changed, on HPE Mist for a whole WLAN only; see the
[Huawei](../vendor-matrix/huawei/campus-wlan.md#classification-and-marking),
[HPE Aruba](../vendor-matrix/hpe/aruba-campus-wlan.md#classification-and-marking),
[HPE Mist](../vendor-matrix/hpe/juniper-campus-wlan.md#classification-and-marking),
[Extreme](../vendor-matrix/extreme-networks/campus-wlan.md#classification-and-marking) and
[Fortinet](../vendor-matrix/fortinet/campus-wlan.md#classification-and-marking) files.

### Stream classification support

| Platform (release) | SCS, MSCS |
|---|---|
| Cisco Catalyst 9800 (IOS XE 26.x) | Not mentioned in the configuration guide [43] |
| Huawei AirEngine (V600R026C00) | Not mentioned in the product documentation [44] |
| HPE Aruba (AOS-10) | Described as a Wi-Fi 7 function, with no release or model [45]; see the [open item](../vendor-matrix/hpe/aruba-campus-wlan.md#open-items) |
| HPE Mist (Dec. 2026) | Not mentioned in the Wireless Assurance and Wi-Fi 7 guides [35], [46] |
| Cisco Meraki (Dec. 2026) | Not mentioned in the wireless QoS page [36] or the list of firmware functions [47] |
| Extreme (Platform ONE 25.14.0, IQ Controller 10.21.01) | Not mentioned in the user guides [40], [48] |
| Fortinet FortiAP (8.0.1) | Not mentioned in the configuration guide [42] |

Do not design with it before the vendor confirms the release. POC check: capture a client's
association and look for the SCS and Mirrored SCS bits in the AP's Extended Capabilities; then start
a call and look for an SCS Request and its answer.

### Application recognition

Each vendor's recognition engine has its own application list and IDs [9]; a multi-vendor
network cannot share application IDs between engines, so the class model, not the
application, is what the vendors share.

## Design considerations

1. **One class model, end to end.** Pick the classes from RFC 4594 [7], start with few, and map
   them to the queues each platform has. Mark LE, not CS1, for scavenger traffic [5].
2. **Set trust explicitly on every inter-device link.** The defaults disagree
   ([Trust models](#trust-models)): a Catalyst or Nexus port queues by DSCP; an Aruba CX port
   ignores every marking, except on the 4100i, 6000 and 6100, which use the CoS; a Layer 2 CloudEngine port and Switch Engine use the 802.1p priority
   and ignore the DSCP [13], [20]–[29], [24], [25]. A
   mixed-vendor link needs DSCP trust configured on both ends.
3. **Mark at the access edge.** Trust endpoints only where their markings are wanted (IP
   phones, managed hosts); re-mark the rest at the access port or the AP [2], [8].
4. **Wi-Fi upstream: pass DSCP, not UP.** Do not let the AP derive DSCP from the client's UP;
   pass the client DSCP through where it is trusted, or re-mark it [8].
5. **Check every tunnel.** VXLAN, CAPWAP and WAN tunnels each decide whether the outer DSCP
   follows the inner one [14]; the underlay queues on the outer DSCP only. The default can be to send
   everything as best effort ([Tunnel and Wi-Fi defaults](#tunnel-and-wi-fi-defaults)).
6. **Shape at the hub for each branch.** A hub with a fast line floods a branch with a slow one, and
   the carrier then drops voice as well. Check the vendor for it: Cisco Catalyst SD-WAN shapes each
   tunnel to the speed of the branch, in hub and spoke only [38]; Fortinet can shape each tunnel at
   the hub ([Queuing and
   scheduling](../vendor-matrix/fortinet/fortinet-sd-wan-solution.md#queuing-and-scheduling)). For the
   Cisco Meraki MX no such function is described ([Queuing and
   scheduling](../vendor-matrix/cisco/meraki-sd-wan-solution.md#queuing-and-scheduling)), and QoS of
   the Cisco Secure Firewall only limits rates and does not work on tunnel interfaces [49].
7. **Data center versus campus.** A data center fabric usually has few classes and a lossless
   class for RoCEv2 ([roce.md](roce.md)); a campus has more classes, trust boundaries at the
   access ports, and shaping at the WAN edge.

## Relationship to other techniques

- [roce.md](roce.md): PFC and ECN for lossless RoCEv2 are a separate class with their own
  buffer and congestion rules.
- [capwap.md](capwap.md) and [vxlan.md](vxlan.md): the tunnels whose outer DSCP carries the
  class across the wireless and fabric underlay.
- [wlan-power-save.md](wlan-power-save.md): target wake time and its restricted form, which
  schedule the air time of a stream.
- [npm-apm.md](npm-apm.md): flow export, where IPFIX carries the recognised application.
- [multipath-load-balancing.md](multipath-load-balancing.md): Cisco policy-driven dynamic load
  balancing selects traffic through QoS classification.
- [network-design.md](../scenarios/network-design.md#solution-topics): the campus
  Application experience sections (application recognition, classification and marking,
  queuing and scheduling, application policy) and where each vendor file holds them.

## References

[1] K. Nichols, S. Blake, F. Baker, and D. Black, "Definition of the Differentiated Services Field (DS Field) in the IPv4 and IPv6 Headers," RFC 2474, Dec. 1998; Proposed Standard, updated by RFC 3168, 3260, 8436. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2474 — §3 (6-bit DSCP); §4.1 (Default PHB, `000000`); §4.2.2.2 (Class Selector codepoints `xxx000` and their ordering).

[2] S. Blake, D. Black, M. Carlson, E. Davies, Z. Wang, and W. Weiss, "An Architecture for Differentiated Services," RFC 2475, Dec. 1998; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2475 — §1.2 (BA and MF classifier definitions); §2.3.4 (location of traffic conditioners and MF classifiers; pre-marking in the source domain).

[3] B. Davie et al., "An Expedited Forwarding PHB (Per-Hop Behavior)," RFC 3246, Mar. 2002; Proposed Standard. [Online]. Available: https://www.rfc-editor.org/rfc/rfc3246 — §2 (EF definition); §2.7 (recommended codepoint `101110`); §3 (edge SHOULD police EF to a negotiated rate and drop the excess).

[4] J. Heinanen, F. Baker, W. Weiss, and J. Wroclawski, "Assured Forwarding PHB Group," RFC 2597, June 1999; Proposed Standard. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2597 — §2 (four classes, three drop precedences); §6 (recommended codepoints AF11 to AF43).

[5] R. Bless, "A Lower-Effort Per-Hop Behavior (LE PHB) for Differentiated Services," RFC 8622, June 2019; Proposed Standard, updates RFC 4594 and 8325. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8622 — §6 (codepoint `000001`, the CS1 priority inversion); §11 (LE and legacy CS1 to UP 1 in RFC 8325).

[6] G. White, T. Fossati, and R. Geib, "A Non-Queue-Building Per-Hop Behavior (NQB PHB) for Differentiated Services," RFC 9956, May 2026; Proposed Standard, updates RFC 8325. [Online]. Available: https://www.rfc-editor.org/rfc/rfc9956 — §4 (DSCP 45); §3 (separate queue, forwarding preference equal to Default, no reserved capacity); §7.3.2 (Wi-Fi: separate queue in UP 0, else UP 3, else UP 5).

[7] J. Babiarz, K. Chan, and F. Baker, "Configuration Guidelines for DiffServ Service Classes," RFC 4594, Aug. 2006; Informational, updated by RFC 5865 and 8622. [Online]. Available: https://www.rfc-editor.org/rfc/rfc4594 — Figure 3 (DSCP to service class mapping) and the paragraph after it (three or four classes to start).

[8] T. Szigeti, J. Henry, and F. Baker, "Mapping Diffserv to IEEE 802.11," RFC 8325, Feb. 2018; Proposed Standard, updated by RFC 8622 and 9956. [Online]. Available: https://www.rfc-editor.org/rfc/rfc8325 — §1.6 (trust); §2.4 (default UP-to-DSCP mapping and its conflicts); Figure 1 (downstream DSCP to UP and AC); §5.2 (APs MUST NOT map client UP to DSCP); §5.3 (DSCP passthrough except CS6 and CS7; not from unauthenticated devices).

[9] B. Claise, P. Aitken, and N. Ben-Dvora, "Cisco Systems Export of Application Information in IP Flow Information Export (IPFIX)," RFC 6759, Nov. 2012; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6759 — §4 Figure 1 (applicationId: Classification Engine ID and Selector ID); §4.1 Table 1 (PANA-L7, engine ID 13, Selector ID global across one enterprise's devices).

[10] B. Claise, B. Trammell, and P. Aitken, "Specification of the IP Flow Information Export (IPFIX) Protocol for the Exchange of Flow Information," RFC 7011 (STD 77), Sep. 2013; Internet Standard. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7011

[11] J. Heinanen and R. Guerin, "A Single Rate Three Color Marker," RFC 2697, Sep. 1999; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2697 — §1 (CIR, CBS, EBS; green, yellow, red).

[12] J. Heinanen and R. Guerin, "A Two Rate Three Color Marker," RFC 2698, Sep. 1999; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2698 — §1 (PIR and CIR).

[13] "Quality of Service Configuration Guide, Cisco IOS XE 26.x.x (Catalyst 9300 Switches)," Cisco, PDF modified Nov. 3, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/configuration_guide/qos/b_26x_qos_9300_cg.html (accessed 2026-12-11). Verification: Configuring QoS > QoS Implementation > Layer 2 Frame Prioritization Bits (CoS in the 802.1Q tag, native VLAN untagged); > Trust Behavior > Trust Behavior for Wired Ports ("the default trust mode for a port is DSCP based", fallback to CoS, Table 7); > Default Wired QoS Configuration; Example: Table Map Configuration to Retain CoS Markings (CoS rewritten to 0 without the policy).

[14] D. Black, "Differentiated Services and Tunnels," RFC 2983, Oct. 2000; Informational. [Online]. Available: https://www.rfc-editor.org/rfc/rfc2983 — §3.1 (uniform and pipe models); §5.1 (IPsec tunnels usually follow the pipe model).

[15] B. Briscoe, "Tunnelling of Explicit Congestion Notification," RFC 6040, Nov. 2010; Proposed Standard, updated by RFC 9601. [Online]. Available: https://www.rfc-editor.org/rfc/rfc6040 — §4.1 (normal mode copies the ECN field); §4.2 Figure 4 (decapsulation).

[16] F. Baker and G. Fairhurst, Eds., "IETF Recommendations Regarding Active Queue Management," RFC 7567 (BCP 197), July 2015; obsoletes RFC 2309. [Online]. Available: https://www.rfc-editor.org/rfc/rfc7567 — §4.1 (deployments SHOULD use AQM); §1.2 (RED).

[17] K. Ramakrishnan, S. Floyd, and D. Black, "The Addition of Explicit Congestion Notification (ECN) to IP," RFC 3168, Sep. 2001; Proposed Standard, updated by RFC 4301, 6040, 8311, 9768. [Online]. Available: https://www.rfc-editor.org/rfc/rfc3168 — §5 (ECT and CE codepoints; marking instead of dropping).

[18] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks—Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications," IEEE Std 802.11-2024 (Revision of IEEE Std 802.11-2020), approved Sept. 26, 2024; ISBN 979-8-8557-1835-5 (PDF). doi: 10.1109/IEEESTD.2025.10979691. [Online]. Available: https://doi.org/10.1109/IEEESTD.2025.10979691 — §11.25.2 (SCS procedures: optional, UP, drop eligibility and EDCA queue per stream, SCS Request); §11.25.3 (MSCS procedures: UP copied from the mirror stream). Standard.

[19] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications—Amendment 2: Enhancements for Extremely High Throughput (EHT)," IEEE Std 802.11be-2024 (Amendment to IEEE Std 802.11-2024 as amended by IEEE Std 802.11bh-2024), approved Sept. 26, 2024; ISBN 979-8-8557-1956-7 (PDF). [Online]. Available: https://ieeexplore.ieee.org/document/11090080 — §9.4.2.326 (QoS Characteristics element: direction, service intervals, minimum data rate, delay bound); §35.17 (EHT SCS procedure: declined or rejected with suggested changes; the AP should meet the delay bound and data rate; NOTE 1 on use beyond the scope of the standard). Standard.

[20] "Cisco Nexus 9000 Series NX-OS Quality of Service Configuration Guide, Release 10.6(x)," Cisco, PDF modified Nov. 23, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/dcn/nx-os/nexus9000/106x/configuration/qos/cisco-nexus-9000-series-nx-os-quality-of-service-configuration-guide-106x.html (accessed 2026-12-11). Verification: Configuring Marking > About Marking > Trust Boundaries; Configuring Marking > Configuring DSCP Port Marking ("The default behavior of the device is to preserve the DSCP value or to trust DSCP"; DSCP trusted on Layer 3 ports).

[21] "CloudEngine S1700, S3700, S5700, and S6700 Product Documentation," Huawei, V600R026C00, Library Version 03, Nov. 20, 2026 (HedEx library EDOC1100613063). Verify in: Configuration > CLI Configuration Guide > QoS Configuration > Priority Mapping Configuration > Default Settings for Priority Mapping (Table 1: trusted priority in Layer 2 and Layer 3 mode, PHB-to-DSCP mapping of outgoing packets disabled, interface priority 0; Table 4: internal priority to queue); > Configuring DiffServ Domain-based Priority Mapping > Specifying the Packet Priority Trusted on an Interface. Confirmed Dec. 11, 2026. VXLAN: > VXLAN Configuration > Understanding VXLAN > VXLAN QoS (outer DSCP value 0 by default); Command Reference > QoS > qos phb marking dscp disable. Confirmed Dec. 23, 2026.

[22] "CloudEngine 9800, 8800, and 6800 Series Switches Product Documentation," Huawei, V300R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100611778). Verify in: Configuration > Configuration Guide > QoS Configuration > Priority Mapping Configuration > Default Settings for Priority Mapping (Table 1); > Configuring DiffServ Domain-based Priority Mapping > Specifying the Packet Priority Trusted on an Interface. Confirmed Dec. 11, 2026.

[23] "Quality of Service Guide, AOS-CX 10.19, 5420, 6200, 6300, 6400 Switch Series," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/QoS_5420-6200-6300-6400/qos-commands/qos-trust.html (accessed 2026-12-11). Verification: QoS commands > qos trust (parameter `none`: "Ignores all packet headers ... CoS map entry 0. Default."); QoS overview > QoS on the switch > QoS trust.

[24] "Quality of Service Guide, AOS-CX 10.19, 8100, 8360 Switch Series," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/QoS_8100-8360/qos-commands/qos-trust.html (accessed 2026-12-23). Verification: QoS commands > qos trust (parameter `none`, default). The same default in the guide for the 832x, 9300 and 10000.

[25] "Quality of Service Guide, AOS-CX 10.19, 2550, 2560, 4100i, 6000, 6100 Switch Series," HPE Aruba Networking. [Online]. Available: https://arubanetworking.hpe.com/techdocs/AOS-CX/10.19.xxxx/HTML/QoS_2550-2560-4100i-6000-6100/qos-commands/qos-trust.html (accessed 2026-12-23). Verification: QoS commands > qos trust (parameter `cos`, default).

[26] "Class of Service User Guide (EX Series Switches Except EX4600 Switches)," Junos OS, HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/junos/cos-ex/cos-ex.pdf (accessed 2026-12-23) — Table 9, "Default BA Classification", and the note after it; "Understanding CoS on VXLAN Interfaces".

[27] "HPE Mist Wired Assurance Configuration Guide," HPE Juniper Networking, published Dec. 16, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wired/mist-wired.pdf (accessed 2026-12-23) — "QoS Configuration" (classes and queues).

[28] "MS Switch Quality of Service Defined," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Switching/MS_-_Switches/Operate_and_Maintain/How-Tos/MS_Switch_Quality_of_Service_Defined (accessed 2026-12-24). Verification: "How does QoS work?" (six weighted queues, all traffic in queue 0 without QoS); "How is DSCP tagging handled?" (rules, trust after the first rule, DSCP 46 in queue 3 by the default map).

[29] "Switch Engine v34.1.1 User Guide: Configuration, Commands, and Features," Extreme Networks, PDF modified Dec. 3, 2026. [Online]. Available: https://documentation.extremenetworks.com/Switch%20Engine%20v34.1.1%20User%20Guide/downloads/Switch_Engine_34_1_1_User_Guide.pdf (accessed 2026-12-11). Verification: Quality of Service > Configuring Traffic Groups > Enabling and Disabling 802.1p Examination ("enabled by default"); > Enabling and Disabling Diffserv Examination ("disabled by default"), pp. 1452–1453; Tables 127 and 131 (default queues); chapter "Quality of Service", first page (VXLAN).

[30] "Fabric Engine v9.4 User Guide: Features and Configuration for Universal Platforms," 9039513-00 Rev AC, Extreme Networks, PDF modified July 23, 2026. [Online]. Available: https://documentation.extremenetworks.com/Fabric%20Engine%20v9.4%20User%20Guide/downloads/Fabric_Engine_9_4_User_Guide.pdf (accessed 2026-12-24). Verification: chapter "Quality of Service" (Tables 230 and 235; "Configuring Layer 3 trusted or untrusted ports"; "DiffServ and VXLAN Gateway"); "Configure Auto-sense Access Ports"; "Auto-sense Voice".

[31] "FortiSwitchOS 8.0.2 Administration Guide: Standalone Mode," Fortinet, Dec. 4, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-administration-guide
    (accessed 2026-12-24). Verification: "QoS", "Determining the egress queue".

[32] "FortiOS 8.0.0 CLI Reference," switch controller pages, Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/267970246/config-switch-controller-qos-qos-policy
    (accessed 2026-12-24). Verification: "config switch-controller qos qos-policy";
    "managed-switch"; "auto-config default".

[33] "WLAN Product Documentation," Huawei, V200R026C00, Issue 02, Nov. 6, 2026 (HedEx library EDOC1100608660). Verify in: Configuration > Configuration Guide > QoS Configuration Guide > WLAN QoS Configuration > Configuring WLAN QoS > Configuring Priority Mapping (Table 1, Table 5; default trust dot11e upstream and DSCP downstream). Confirmed Dec. 23, 2026.

[34] "Campus Design," Validated Solution Guide (PDF), Dec. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf (accessed 2026-12-23). Verification: "WLAN Quality of Service" > "WMM Implementation" (default DSCP to WMM AC tables).

[35] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23) — "Wireless QoS Priority Overrides"; full-text search for SCS and MSCS.

[36] "Wireless QoS and Fast Lane," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wireless_QoS_and_Fast_Lane (accessed 2026-12-24). Verification: "Fast Lane"; "Traffic Shaping Rules"; "Default Downstream QoS"; "Default Upstream QoS"; "Queuing on Meraki MR Access Points".

[37] "Campus Gateway Design and Best Practice Guide," Cisco Meraki Documentation, updated Jul. 31, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Campus_Gateway_Design_and_Best_Practice_Guide (accessed 2026-12-23). Verification: "Quality of Service (QoS)".

[38] "Cisco Catalyst SD-WAN Forwarding and QoS Configuration Guide, Release 26.x and Later," Cisco, updated Sep. 24, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/routers/sdwan/26x-later/forwarding-qos/forwarding-qos-guide.html (accessed 2026-12-28). Verification: "Configure and Apply Rewrite Rule"; "Restrictions for Per-Tunnel QoS".

[39] "QoS over a Site-to-site VPN," Cisco Meraki Documentation, updated Sep. 28, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Design_and_Configure/Configuration_Guides/Firewall_and_Traffic_Shaping/QoS_over_a_Site-to-site_VPN (accessed 2026-12-28). Verification: the list "LAN-to-WAN", "LAN-to-AutoVPN".

[40] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online]. Available: https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf (accessed 2026-12-24). Verification: "Classifier Maps"; "Configure Marker Maps"; full-text search for SCS and MSCS, no match.

[41] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "qos-profile": the "dscp-wmm" options.

[42] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "QoS Profiles"; "Translating WiFi QoS WMM marking to DSCP
    values"; no entry for SCS or MSCS.

[43] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-23) — full-text search for SCS, MSCS and "stream classification".

[44] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785) — full-text search for SCS, MSCS and "stream classification". Confirmed Dec. 23, 2026.

[45] "Features and benefits," Wi-Fi 7, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/generations/wifi7/feature-benefit/ (accessed 2026-12-23). — "Key features" (triggered uplink access with SCS).

[46] "Mist Wi-Fi 7 Guide," HPE Juniper Networking, published Aug. 14, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/wi-fi-7-guide/wi-fi-7-guide.pdf (accessed 2026-12-23) — full-text search for SCS and MSCS.

[47] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: full-text search for SCS and MSCS, no match.

[48] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations," 9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available: https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf (accessed 2026-12-24). Verification: full-text search for SCS and MSCS, no match.

[49] "Cisco Secure Firewall Management Center Device Configuration Guide, 10.x — Quality of Service," Cisco, updated Dec. 15, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/security/secure-firewall/management-center/device-config/100/management-center-device-config-10-0/network-policies-qos.html (accessed 2026-12-28). Verification: "QoS interface limitations"; "Guidelines and limitations for QoS policies".

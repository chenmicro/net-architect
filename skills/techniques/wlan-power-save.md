# WLAN Power Save

- A Wi-Fi client saves battery by turning its radio off between frame exchanges. IEEE Std
  802.11-2024 defines how the client and its AP agree on when it sleeps, how the AP holds its
  traffic meanwhile, and how the client gets it back [1].
- The mechanisms, oldest first [1]:
  - **Power save (PS) mode:** the AP buffers, the TIM in every Beacon tells the client that
    something is waiting.
  - **APSD (U-APSD and S-APSD):** the client triggers delivery per access category, which suits
    voice.
  - **WNM sleep mode and BSS max idle period:** the client sleeps across many beacons and does
    not need keepalives.
  - **Target wake time (TWT, the former 802.11ax feature):** the AP schedules when each client
    wakes.
- It matters in campus design for three reasons:
  - Voice handsets, scanners and battery IoT devices depend on these mechanisms; which ones
    a WLAN enables decides their battery life and latency.
  - Group-addressed traffic to sleeping clients waits for the DTIM beacon, so multicast and
    broadcast are delayed in a BSS with sleepers.
  - Saving energy on the access point itself (radios off at night, reduced function on a
    lower PoE class) is not in the standard: each vendor defines it, and it is in the vendor
    WLAN files.

## Power save mode

- **Signalling.** A client shows its power management mode in the Power Management bit of
  the frames it sends. It changes mode only through a frame exchange that the AP acknowledges
  [1].
- **Buffering.** The AP buffers individually addressed frames (bufferable units) for clients
  in PS mode and sends them only at designated times. The TIM element, in every Beacon, lists
  the clients with buffered frames [1].
- **Group-addressed traffic.** When any client in the BSS is in PS mode, the AP buffers all
  group-addressed frames and delivers them right after the next DTIM Beacon [1].

## APSD

APSD (automatic power save delivery) is the QoS power-save mechanism; an AP that supports it
says so in the APSD bit of its Beacons, Probe Responses and (Re)Association Responses [1].

- **Two kinds.** Unscheduled APSD (U-APSD) delivers frames in service periods that the client
  starts; scheduled APSD (S-APSD) delivers them in service periods set in advance [1].
- **Trigger and delivery.** For U-APSD the client makes some access categories
  trigger-enabled and some delivery-enabled. A QoS Data or QoS Null frame on a trigger-enabled
  category starts a service period, in which the AP sends the frames buffered on the
  delivery-enabled categories, up to the client's Max SP Length. The last frame carries EOSP
  [1].
- **Setting it up.** Either per access category in the QoS Capability element of the
  (Re)Association Request, or with an ADDTS Request (TSPEC) per category, which takes
  precedence [1].
- **Use.** Voice packets go out at short intervals, typically every 20 ms [2]; with U-APSD
  each uplink packet can collect the buffered downlink ones, so the client sleeps between them
  [1].

## WNM sleep mode and BSS max idle period

**WNM sleep mode** (optional) [1]:
- A client asks the AP, with a WNM Sleep Mode Request, to let it sleep for a WNM Sleep
  Interval. It then need not listen to every DTIM Beacon nor take group key updates.
- The interval must be shorter than the BSS max idle period.
- For a Wi-Fi 7 multi-link device, the WNM sleep interval and the listen interval are set for
  the whole MLD, not per link [3].
- Against key reinstallation attacks, the client keeps a copy of the last GTK, IGTK and BIGTK
  and does not install the same key again when it leaves sleep mode.

**BSS max idle period** [1]:
- An AP with a nonzero BSS max idle period announces it in the (Re)Association Response: the
  time a client may send nothing without being disassociated for inactivity.
- The AP may give different values to different clients; a client may propose its own.
- The client sends at least one keepalive frame per period; the Idle Options field says
  whether it must be protected.

## Target wake time

TWT lets an AP manage activity in the BSS so that clients contend less and a sleeping client
stays awake for less time: it gives clients nonoverlapping times or frequencies and gathers
their frame exchanges into service periods [1].

- **Individual TWT:** an agreement negotiated between the AP and one client.
- **Broadcast TWT:** the AP announces schedules in its Beacons, and clients join them; the AP
  may also assign a client to one in its (Re)Association Response.
- **Support:** every HE AP (Wi-Fi 6 or later) must support the TWT responder role; for
  clients TWT is optional, signalled by the TWT Requester Support and Broadcast TWT Support
  bits of the HE Capabilities element [1].
- **Traffic in a service period** may use any PPDU format both sides support, OFDMA (HE MU and
  HE TB PPDUs) included [1].

## Cross-vendor / variants

| | Cisco Catalyst 9800, IOS XE 26.x [2] | Huawei WAC, V600R026C00 [4] |
|---|---|---|
| U-APSD | Active automatically when WMM is enabled | On by default, needs WMM; can be turned off per SSID |
| TWT | From IOS XE 17.2.1; individual (solicited and unsolicited) and broadcast; disabled by default, enabled per radio band and per WLAN (broadcast) | Off by default, enabled per SSID |
| BSS max idle period, DMS | Set per WLAN with 802.11v; BSS max idle can require protected keepalives; documented for Apple iOS 7 and later clients | Not studied |
| AP energy saving | AP power save: calendar profiles, a client wakeup threshold, radios off or fewer spatial streams, PoE power policies; see [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#power-saving) | AP sleep in hours recommended by iMaster NCE-CampusInsight; see [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#power-saving) |

The other campus vendors are not yet covered here.

## Design considerations

- **Enable what the clients use.** U-APSD for voice handsets; TWT only helps clients that
  support it (optional for clients), and the vendor may leave it off by default [1], [2].
- **DTIM interval.** Group-addressed frames wait for the next DTIM Beacon whenever a client
  sleeps [1]: a longer DTIM interval saves battery and delays multicast and broadcast, which
  matters for voice paging and multicast applications.
- **Idle timers.** Keep the BSS max idle period, and any controller idle timeout, longer than
  the WNM sleep interval clients use, or they are disassociated while asleep [1].
- **Do not count on the AP's sleep for clients.** AP energy saving (radios off on a schedule)
  removes coverage; where clients may still be present, use the vendor's client threshold so
  the AP wakes up [2].

## Relationship to other techniques

- [qos.md](qos.md): access categories (WMM), which U-APSD triggers and delivers on.
- [wlan-roaming.md](wlan-roaming.md): BSS transition management, the other WNM service most
  clients use.
- [wlan-security.md](wlan-security.md): group keys (GTK, IGTK, BIGTK) that WNM sleep mode
  protects against reinstallation.
- [poe.md](poe.md): the PoE class that decides what an AP can run, behind vendor AP power
  policies.
- [scenarios/campus-network.md](../scenarios/campus-network.md): WLAN.7 Power saving in the
  solution file layout.

## References

[1] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks—Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications," IEEE Std 802.11-2024 (Revision of IEEE Std 802.11-2020), approved Sept. 26, 2024; ISBN 979-8-8557-1835-5 (PDF). doi: 10.1109/IEEESTD.2025.10979691. [Online]. Available: https://doi.org/10.1109/IEEESTD.2025.10979691 — §11.2.3.1 (Power Management subfield, buffering, TIM in all Beacons, group-addressed delivery after DTIM); §11.2.3.5 (APSD capability, U-APSD and S-APSD, trigger and delivery-enabled ACs, Max SP Length, EOSP, QoS Info or TSPEC); §11.2.3.15 (WNM sleep mode: optional, sleep interval below BSS max idle period, key reinstallation protection); §11.21.13 (BSS max idle period: (Re)Association Response, per-STA values, keepalives, Idle Options); §26.8.1 (TWT purpose, HE AP shall support TWT responder, requester and broadcast support subfields, any PPDU format); §26.8.3.1 (broadcast TWT, TWT scheduling AP, assignment in (Re)Association Response). Standard.

[2] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "Unscheduled Automatic Power Save Delivery" (automatic with WMM); "Target Wake Time" (feature history 17.2.1, disabled by default, individual, solicited, unsolicited and broadcast TWT, per-band and per-WLAN commands); "802.11v" (BSS max idle period, protected mode, DMS, Apple iOS 7 prerequisite); "AP Power Save" (calendar profiles, client wakeup threshold, spatial streams, PoE power policies).

[3] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications—Amendment 2: Enhancements for Extremely High Throughput (EHT)," IEEE Std 802.11be-2024 (Amendment to IEEE Std 802.11-2024 as amended by IEEE Std 802.11bh-2024), approved Sept. 26, 2024; ISBN 979-8-8557-1956-7 (PDF). [Online]. Available: https://ieeexplore.ieee.org/document/11090080 — §35.3.1 (operating parameters selected at the MLD level: listen interval, WNM sleep interval). Standard.

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > SSID Management Configuration > Configuring an SSID Profile (U-APSD enabled, TWT disabled by default); … > AP Management Configuration > Waking Up APs in Sleep State; References > Command Reference > twt enable, u-apsd disable. Confirmed Dec. 23, 2026.

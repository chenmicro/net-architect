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

### Restricted TWT (Wi-Fi 7)

R-TWT turns broadcast TWT into a QoS tool: service periods kept clear for latency-sensitive
traffic [3].

- **Joining.** The AP announces the periods, and a client joins and names the traffic identifiers
  (TIDs) that are latency sensitive, per direction.
- **Keeping the period clear.** Every associated client that supports R-TWT must end its
  transmission before the period starts. So must the AP, unless it is serving the named TIDs.
- **Inside the period** the frames of the named TIDs go first.
- **With SCS.** The client can describe the stream's needs, and the AP should then serve it in these
  periods; see [qos.md](qos.md#wi-fi-stream-classification-scs-and-mscs).

**Limits:**
- **Optional** on both sides, signalled in the EHT Capabilities element [3].
- **Older clients do not know it.** The AP can add a quiet interval of 1 TU (about 1 ms) at the
  start of a period, which even Wi-Fi 7 clients may ignore [3]. The rule also binds only the
  clients of the same AP, so neighbours on the channel can still disturb the period.
- **It works best** on a 6 GHz WLAN with Wi-Fi 7 clients only, and channels that do not overlap.

## Cross-vendor / variants

| | Cisco Catalyst 9800, IOS XE 26.x [2] | Huawei WAC, V600R026C00 [4] | HPE Aruba AOS-10 (Classic Central help) [5] | HPE Juniper Mist, Dec. 2026 guide [6] | Cisco Meraki, Dec. 2026 documentation | Extreme Networks, Platform ONE 25.14.0 [14] and IQ Controller 10.21.01 [15] | Fortinet, FortiOS and FortiAP 8.0.1 [16] |
|---|---|---|---|---|---|---|---|
| U-APSD | Active automatically when WMM is enabled | On by default, needs WMM; can be turned off per SSID | A switch per SSID; default not stated | Not mentioned in the guide | Active automatically when WMM is enabled [7] | An option per SSID in both; the controller guide warns that it can disturb devices | On by default, in the QoS profile [17] |
| TWT | From IOS XE 17.2.1; individual (solicited and unsolicited) and broadcast; disabled by default, enabled per radio band and per WLAN (broadcast) | Off by default, enabled per SSID | Part of the Wi-Fi 6 settings, on by default; HPE advises keeping it on [8] | Described as a Wi-Fi 6 function, without a setting or default; see the [open item](../vendor-matrix/hpe/juniper-campus-wlan.md#open-items) | Listed for all Wi-Fi 6 models "with a firmware upgrade" [9]; no release or setting found; see the [open item](../vendor-matrix/cisco/meraki-campus-wlan.md#open-items) | Cloud: a setting of the radio profile, default not stated. Controller: on by default, for Wi-Fi 6 and later | On by default, set per SSID [17] |
| Restricted TWT | Not mentioned in the guide | Not mentioned in the documentation | Described as a Wi-Fi 7 function, with no release or model [10]; see the [open item](../vendor-matrix/hpe/aruba-campus-wlan.md#open-items) | Not named; the Wi-Fi 7 guide speaks of "TWT enhancements" only [11] | Not mentioned in the Wi-Fi 7 guide [12] | Not mentioned in the guides | Not mentioned in the guide |
| BSS max idle period, DMS | Set per WLAN with 802.11v; BSS max idle can require protected keepalives; documented for Apple iOS 7 and later clients | Not studied | Not studied | Not studied | BSS max idle on by default [7]; DMS not studied | Not mentioned in the guides | Not studied |
| AP energy saving | AP power save: calendar profiles, a client wakeup threshold, radios off or fewer spatial streams, PoE power policies; see [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#power-saving) | AP sleep in hours recommended by iMaster NCE-CampusInsight; see [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#power-saving) | Deep sleep by schedule or on Central's recommendation, on some series; see [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md#power-saving) | No sleep function found; 2.4 GHz radios can be turned off, against interference; see [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#power-saving) | 2.4 and 5 GHz radios off per RF profile, through the API only [13]; see [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md#power-saving) | No sleep function found; Energy Efficient Ethernet on the uplink of some APs. See [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md#power-saving) | No sleep function found; Energy Efficient Ethernet on the uplink is off by default [17]. See [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#power-saving) |

## Design considerations

- **Enable what the clients use.** U-APSD for voice handsets; TWT only helps clients that
  support it (optional for clients), and the vendor may leave it off by default [1], [2].
- **Do not plan latency on restricted TWT yet.** None of the vendors above names a release
  that supports it. POC check: look for the Restricted TWT Support bit in the EHT Capabilities of
  the AP's Beacon and of the client's association request.
- **DTIM interval.** Group-addressed frames wait for the next DTIM Beacon whenever a client
  sleeps [1]: a longer DTIM interval saves battery and delays multicast and broadcast, which
  matters for voice paging and multicast applications.
- **Idle timers.** Keep the BSS max idle period, and any controller idle timeout, longer than
  the WNM sleep interval clients use, or they are disassociated while asleep [1].
- **Do not count on the AP's sleep for clients.** AP energy saving (radios off on a schedule)
  removes coverage; where clients may still be present, use the vendor's client threshold so
  the AP wakes up [2].

## Relationship to other techniques

- [qos.md](qos.md): access categories (WMM), which U-APSD triggers and delivers on;
  stream classification, which restricted TWT serves.
- [wlan-roaming.md](wlan-roaming.md): BSS transition management, the other WNM service most
  clients use.
- [wlan-security.md](wlan-security.md): group keys (GTK, IGTK, BIGTK) that WNM sleep mode
  protects against reinstallation.
- [poe.md](poe.md): the PoE class that decides what an AP can run, behind vendor AP power
  policies.
- [scenarios/network-design.md](../scenarios/network-design.md): WLAN.7 Power saving in the
  solution file layout.

## References

[1] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks—Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications," IEEE Std 802.11-2024 (Revision of IEEE Std 802.11-2020), approved Sept. 26, 2024; ISBN 979-8-8557-1835-5 (PDF). doi: 10.1109/IEEESTD.2025.10979691. [Online]. Available: https://doi.org/10.1109/IEEESTD.2025.10979691 — §11.2.3.1 (Power Management subfield, buffering, TIM in all Beacons, group-addressed delivery after DTIM); §11.2.3.5 (APSD capability, U-APSD and S-APSD, trigger and delivery-enabled ACs, Max SP Length, EOSP, QoS Info or TSPEC); §11.2.3.15 (WNM sleep mode: optional, sleep interval below BSS max idle period, key reinstallation protection); §11.21.13 (BSS max idle period: (Re)Association Response, per-STA values, keepalives, Idle Options); §26.8.1 (TWT purpose, HE AP shall support TWT responder, requester and broadcast support subfields, any PPDU format); §26.8.3.1 (broadcast TWT, TWT scheduling AP, assignment in (Re)Association Response). Standard.

[2] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "Unscheduled Automatic Power Save Delivery" (automatic with WMM); "Target Wake Time" (feature history 17.2.1, disabled by default, individual, solicited, unsolicited and broadcast TWT, per-band and per-WLAN commands); "802.11v" (BSS max idle period, protected mode, DMS, Apple iOS 7 prerequisite); "AP Power Save" (calendar profiles, client wakeup threshold, spatial streams, PoE power policies).

[3] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems—Local and Metropolitan Area Networks—Specific Requirements—Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications—Amendment 2: Enhancements for Extremely High Throughput (EHT)," IEEE Std 802.11be-2024 (Amendment to IEEE Std 802.11-2024 as amended by IEEE Std 802.11bh-2024), approved Sept. 26, 2024; ISBN 979-8-8557-1956-7 (PDF). [Online]. Available: https://ieeexplore.ieee.org/document/11090080 — §35.3.1 (operating parameters selected at the MLD level: listen interval, WNM sleep interval); §35.8 (R-TWT: optional support, membership and TIDs, TXOP rules, overlapping quiet interval, traffic delivery). Standard.

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > SSID Management Configuration > Configuring an SSID Profile (U-APSD enabled, TWT disabled by default); … > AP Management Configuration > Waking Up APs in Sleep State; References > Command Reference > twt enable, u-apsd disable. Confirmed Dec. 23, 2026.

[5] "Configuring Advanced Settings for a WLAN SSID Profile," Classic Central online help, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/central/latest/content/aos10x/cfg/aps/conf_wlan_ssid.htm (accessed 2026-12-23). Verification: Table 1, "WiFi Multimedia Power Save (U-APSD)".

[6] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Wi-Fi 6 (802.11ax) Technology" (Target Wake Time); "WLAN Options", Table 26 (no power save setting); "Auto Cancellation and Auto Conversion".

[7] "Power-Saving Technologies," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Power_Saving_Technologies (accessed 2026-12-23). Verification: "U-APSD"; "802.11v".

[8] "Campus Design," Validated Solution Guide (PDF), Dec. 17, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/Media/PDF/Aruba_VSG_Campus-Design.pdf (accessed 2026-12-23). Verification: "Wi-Fi 6 Enhancements", "High Efficiency" and "Target Wake Time".

[9] "Wi-Fi 6 (802.11ax) Technical Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wi-Fi_6_(802.11ax)_Technical_Guide (accessed 2026-12-23). Verification: "Compatible vs. Certified", rows "Power Save" and the note on firmware.

[10] "Features and benefits," Wi-Fi 7, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/wifi-design-deploy/generations/wifi7/feature-benefit/ (accessed 2026-12-23). — "Key features" (restricted target wake time).

[11] "Mist Wi-Fi 7 Guide," HPE Juniper Networking, published Aug. 14, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/wi-fi-7-guide/wi-fi-7-guide.pdf (accessed 2026-12-23). Verification: "Target Wake Time (TWT) Enhancements".

[12] "Wi-Fi 7 (802.11be) Technical Guide," Cisco Meraki Documentation, updated Sep. 16, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Architecture_and_Best_Practices/Wi-Fi_7_(802.11be)_Technical_Guide (accessed 2026-12-23). Verification: "Wi-Fi 7 Security".

[13] "MR Radio Turned Off (Deep Sleep)," Cisco Meraki Documentation, updated Apr. 2, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/User_Guides/Radio_Settings/MR_Radio_Turned_Off_(Deep_Sleep) (accessed 2026-12-23). Verification: whole page.

[14] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Configure Radio Settings" (Enable Target Wake Time);
    "Customize Wi-Fi Multimedia"; "Configure Wired Interfaces for an AP Template" (Green Ethernet).

[15] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Advanced AP Radio Settings" (Target Wake Time); "Advanced
    Network Settings" (U-APSD); Energy Efficient Ethernet in the configuration profile.

[16] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: schedules for SSIDs and LEDs; none for radios.

[17] "FortiOS 8.0.0 CLI Reference," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/304313044/config-wireless-controller-vap
    (accessed 2026-12-24). Verification: "vap": "target-wake-time"; "qos-profile": "uapsd";
    "wtp-profile": "energy-efficient-ethernet".

# Indoor Location

- Indoor location finds where a Wi-Fi client, a tag or an asset is inside a building, where
  satellite positioning does not reach. Each method measures something about the radio path
  between the device and several fixed radios at known positions, and turns it into a
  position:
  - **Signal strength (RSSI):** the infrastructure estimates distance from how strongly
    several APs hear the device. No standard defines the computation; it is each vendor's
    location engine.
  - **Fine timing measurement (FTM):** IEEE 802.11 ranging by time of flight between two Wi-Fi
    stations [1].
  - **BLE direction finding:** Bluetooth Low Energy angle of arrival (AoA) or angle of departure
    (AoD), measured on an antenna array [2].
  - **BLE Channel Sounding:** distance estimation between two connected Bluetooth LE devices
    [2].
  - **Ultra-wideband (UWB):** IEEE 802.15.4 ranging by precise timestamps on a separate UWB
    radio, by two-way ranging or time difference of arrival [3].
- It matters in campus design for three reasons:
  - The method sets the accuracy, and the accuracy sets how many APs a floor needs and where
    they go.
  - Every method needs the positions of the fixed radios: an AP placed on the wrong spot on
    the map moves every result.
  - Some methods compute the position on the client, which the network then never learns;
    others compute it in the infrastructure.

## Fine timing measurement (802.11)

The FTM procedure lets a station find its range, relative range and direction to another
station from time of flight, time difference of arrival and phase. A station that ranges to
several stations with known positions can compute its own location [1].

- **Roles.** The initiating station (ISTA, usually the client) asks; the responding station
  (RSTA, usually the AP) answers. An FTM session is a negotiation, a measurement exchange and a
  termination. An AP may hold sessions with many clients at once, and a client with several
  APs on different channels while it stays associated [1].
- **Three ranging mechanisms** [1]:
  - **EDCA based ranging:** measurements in burst instances set by burst duration and burst
    period, using ordinary channel access.
  - **Trigger-based (TB) ranging:** the RSTA polls ISTAs with Ranging Trigger frames, in
    availability windows.
  - **Non-TB ranging:** the ISTA chooses when, inside an availability window, to start an
    exchange by contention.
  - The TB and non-TB modes come from IEEE 802.11az-2022, Enhancements for Positioning, now
    part of 802.11-2024. A passive TB variant exists, to which the secure-ranging rules do not
    apply.
- **Secure ranging.** With secure HE-LTF, the ranging waveform is derived from a key (the KDK)
  set up with the PTKSA, and a counter increases with each measurement, so that an attacker
  cannot fake the timing [1].
- **Capability.** FTM is optional. A station advertises it in the FTM Responder and FTM
  Initiator bits of its Extended Capabilities element [1].
- **AP positions.** A client can ask its AP for the location (LCI or civic) of the AP and its
  neighbors in a Neighbor Report Request, when the AP advertises FTM responder, location and
  neighbor report capabilities [1]; see [wlan-roaming.md](wlan-roaming.md#neighbor-reports-80211k).

## Bluetooth LE direction finding and Channel Sounding

**Direction finding** (Bluetooth Core Specification v7.0) [2]:
- A device makes its direction available by sending direction-finding packets, which carry
  a Constant Tone Extension (CTE). It works on the LE Uncoded PHYs, not the LE Coded PHY.
- **Angle of arrival (AoA):** the transmitter uses one antenna. The receiver switches between
  the elements of an antenna array while it samples (IQ samples) part of the packet, and
  computes the angle from the phase difference between elements. The element spacing is
  profile-level information the receiver needs.
- **Angle of departure (AoD):** the transmitter switches between the elements of its antenna
  array; a receiver with one antenna samples the packet and, knowing the transmitter's antenna
  layout, computes the angle.
- With directions from several transmitters, and profile-level information that gives their
  locations, an LE device can compute its own position.

**Channel Sounding** (added in Core 6.0) [2]:
- Two connected LE devices, an initiator and a reflector, exchange packets and tones in
  Channel Sounding steps. The measurements feed a distance estimate.
- The exchanges carry security information, and the channel selection is seeded from key
  material only the two devices know, to help detect an attacker who manipulates the
  measured distance.
- It is one-to-one, over an LE connection.

## Ultra-wideband ranging (802.15.4)

IEEE Std 802.15.4-2024 defines ranging on its UWB PHYs; the 2024 revision includes the
enhanced ranging of 802.15.4z [3].

- **Why UWB.** The UWB PHYs timestamp packet transmission and reception precisely, so time of
  flight gives an accurate distance, and distances to several fixed devices at known positions
  give a location. Ranging is optional; a device that supports it is a ranging device (RDEV),
  and its results can include angle of arrival as well as timestamps [3].
- **Three ranging methods** [3]:
  - **Single-sided two-way ranging (SS-TWR):** one device measures the round trip of a message
    and its reply.
  - **Double-sided two-way ranging (DS-TWR):** a second round trip, started by the responder,
    so that each side measures one.
  - **One-way ranging for TDOA:** either a mobile device broadcasts short messages (blinks)
    that several synchronized fixed nodes timestamp, so the infrastructure computes the
    position; or synchronized fixed nodes broadcast in turn with known offsets, so the mobile
    device computes its own. Each pair of fixed nodes places the device on a hyperbola, and
    several pairs give the point.
- **Synchronizing the fixed nodes.** TDOA needs the fixed nodes on a common time base: by a
  wired clock, or wirelessly, with UWB messages between nodes at known distances [3].
- **Many devices.** One-to-many and many-to-many SS-TWR and DS-TWR run in ranging rounds and
  blocks, with constant (block-based) or adaptive (interval-based) spacing [3].
- **Secure ranging.** The enhanced ranging devices of the HRP UWB PHY add a scrambled
  timestamp sequence (STS) generated by an AES-128 DRBG: only the intended sender and receiver
  know the seed, so a receiver can check that the timing came from the expected sender. The
  LRP UWB PHY uses challenge-response ranging with a distance commitment instead [3].

## Cross-vendor / variants

| | Cisco Catalyst 9800 (IOS XE 26.x) with Cisco Spaces | Huawei WAC, V600R026C00 [4] | HPE Aruba Central with AOS-10 | HPE Juniper Mist, Dec. 2026 guide [5] | Cisco Meraki, Dec. 2026 documentation | Extreme Networks, Platform ONE 25.14.0 [14] and IQ Controller 10.21.01 [15] | Fortinet, FortiAP 8.0.1 [16] |
|---|---|---|---|---|---|---|---|
| RSSI | Probe requests heard by several APs; FastLocate also uses data packets, for more frequent updates [6]. Spaces names 10 m as a good accuracy test result for an RSSI deployment; FastLocate updates more often than once every 30 seconds for active devices and then improves on it [7] | At least three APs report to a location server. APs at most 4 m high and 15 m apart, omnidirectional antennas only. No accuracy stated | The four strongest APs on one channel; APs 10 to 15 m apart, also at the edges. 5 to 7 m typical [8] | Wi-Fi clients on the floor plan and by zone; no accuracy stated. APs 10 to 15 m apart | At least three APs at −67 dBm or better; APs along the outer walls, 2.5 to 3.5 m high [9] | Wi-Fi clients on the floor plan, in both; no accuracy stated. Controller guide: three APs at better than −75 dBm, 10 to 20 m apart, along the walls first | By FortiPresence, a cloud service, for visitor counts and heat maps; no accuracy stated [17] |
| FTM | AP support on the Catalyst 9120 and 9130, the Wi-Fi 6E and the Wi-Fi 7 APs. Client FTM from unassociated clients through designated WLANs on 5 and 6 GHz; APs range to each other with FTM, GNSS and, on some Wi-Fi 7 models, UWB, to locate themselves on the map [6] | Some APs. Between APs to place them on the map, from four anchor APs; or toward FTM tags and badges, started by the AP. Not at 320 MHz, and poor above 70 percent channel use | 500, 600 and 700 series, from AOS 10.5: between APs to place them on the map, from four anchor APs; clients can range to the APs and read their position [10] | Not in the documents read | Between APs, to place them on the map from four anchor APs [11] | APs answer clients (802.11mc) when set on the SSID. Between APs, to give them a position for 6 GHz at standard power, from four anchor APs with GPS | A client can range to the APs on 5 GHz; off by default |
| UWB | Radios on the 9176, 9178 and 9179 APs, active only in listed countries. Downlink TDOA, for indoor wayfinding computed on the client; uplink TDOA, for asset tags located by the infrastructure (from IOS XE 17.18.4) [6] | Not in the guide | Not in the documents read | Radios on the AP47 models. The APs listen to tags (uplink TDOA) and SICK's location engine computes; under 1 m stated | Between Wi-Fi 7 APs, to place them; wayfinding computed on the phone, in early access [11]; asset tags through Cisco Spaces from MR 32.2 [12] | Not in the guides | Not in the guide |
| BLE | The APs' BLE radios act as gateways for tags and beacons through Cisco Spaces; see [cisco/spaces.md](../vendor-matrix/cisco/spaces.md) | By signal strength: terminals (iBeacon) and tags, computed by a location server or an app | BLE tags on a map in Central, or through a partner; Meridian for indoor navigation; see [hpe/aruba-campus-wlan.md](../vendor-matrix/hpe/aruba-campus-wlan.md#location) | *Virtual BLE*: eight directional beams per AP, for phones with an app on the Mist SDK, 1 to 3 m [13]. Tags by signal strength, 3 to 5 m. See [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#location) | Tags by signal strength: 50 % of positions within 2.2 m, 90 % within 4.1 m in Cisco's test [9]. See [cisco/meraki-campus-wlan.md](../vendor-matrix/cisco/meraki-campus-wlan.md#location) | APs send beacons, and report tags to a server of the customer. See [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md#location) | Tags reported to the cloud of a partner; no direction finding. See [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#location) |

Cisco's downlink and uplink TDOA are the
two TDOA cases of 802.15.4 [3], [6].

## Design considerations

- **Pick the method from the accuracy needed.** RSSI gives room or zone level (about 10 m in
  Cisco's figure [7]); time-based ranging (FTM, UWB) and angle measurement (BLE AoA) are used
  where the need is finer. Measure in the building before promising a figure.
- **Plan the AP layout for location, not only for coverage.** Every method needs the device
  to be heard by, or to range to, several fixed radios at known positions [1], [2]. Check the
  layout for that, including at the edges of each floor, not only for signal coverage.
- **Keep the AP positions right.** Positions come from the map (or the LCI) [1]. Use the
  vendor's AP auto-location where it exists, and recheck after APs move.
- **Who computes the position.** With FTM or downlink TDOA the client computes its own
  position and the network learns it only if an application reports it [1], [6], [3]; asset
  tracking needs the infrastructure to compute it (RSSI, uplink TDOA, AoA at the receiver).
- **Client support.** FTM is optional in clients [1]; check the device fleet. BLE AoA works only
  on the LE Uncoded PHYs, so a tag that uses the Coded PHY for range is not located by angle
  [2].
- **UWB TDOA needs time-synchronized APs.** The fixed nodes must share a time base, by wire or
  over UWB between nodes at known distances [3]; the vendor handles this, but AP positions must
  be exact for it to work.
- **Regulation.** UWB radios are enabled only in listed countries [6].

## Relationship to other techniques

- [wlan-roaming.md](wlan-roaming.md): neighbor reports, which can also carry the location of
  neighboring APs.
- [wlan-security.md](wlan-security.md): the PTKSA from which secure FTM ranging derives its key.
- [capwap.md](capwap.md): how APs reach the controller that relays location data to the
  location service.
- [scenarios/network-design.md](../scenarios/network-design.md): WLAN.8 Location and WLAN.9
  IoT in the solution file layout.
- Vendor location: [cisco/campus-wlan.md](../vendor-matrix/cisco/campus-wlan.md#location),
  [cisco/spaces.md](../vendor-matrix/cisco/spaces.md#location),
  [huawei/campus-wlan.md](../vendor-matrix/huawei/campus-wlan.md#location),
  [hpe/juniper-campus-wlan.md](../vendor-matrix/hpe/juniper-campus-wlan.md#location),
  [extreme-networks/campus-wlan.md](../vendor-matrix/extreme-networks/campus-wlan.md#location),
  [fortinet/campus-wlan.md](../vendor-matrix/fortinet/campus-wlan.md#location).

## References

[1] "IEEE Standard for Information Technology—Telecommunications and Information Exchange between Systems Local and Metropolitan Area Networks—Specific Requirements Part 11: Wireless LAN Medium Access Control (MAC) and Physical Layer (PHY) Specifications," IEEE Std 802.11-2024 (Revision of IEEE Std 802.11-2020), approved Sept. 26, 2024; ISBN 979-8-8557-1835-5 (PDF). doi: 10.1109/IEEESTD.2025.10979691. [Online]. Available: https://doi.org/10.1109/IEEESTD.2025.10979691 — front matter (IEEE Std 802.11az-2022, Enhancements for Positioning, incorporated); §11.10.10.2 (LCI and civic requests in a Neighbor Report Request); §11.21.6.1 (FTM: range, relative range and direction from TOF, TDOA and phase; ISTA and RSTA; FTM session; concurrent sessions); §11.21.6.1.1 to §11.21.6.1.3 (EDCA based, TB, non-TB and passive TB ranging overviews); §11.21.6.2 (FTM optional, FTM Responder and Initiator fields); §11.21.6.3 (secure LTF: Secure-LTF-Key-Seed from the KDK, counter); §11.21.6.4.1 (three ranging mechanisms). Standard.

[2] "Bluetooth Core Specification, Version 7.0," Bluetooth SIG, publication date Nov. 2, 2026. [Online]. Available: https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core_v7.0/out/en/architecture,-change-history,-and-conventions/architecture--arch-.html (accessed 2026-12-22) — Vol 0 Part C §6.2 (Channel Sounding added in v6.0); Vol 1 Part A, overview of LE operation (Channel Sounding procedure: initiator and reflector, steps, distance estimate, security, DRBG-seeded channel selection); §3.3 (LE Channel Sounding physical channel, one-to-one); §8 (direction finding: Uncoded PHYs only, position from several transmitters with profile-level locations); §8.1 (AoA: single-antenna transmitter, antenna array and IQ sampling at the receiver, element spacing as profile-level information); §8.2 (AoD); glossary entries Angle of Arrival and Angle of Departure. Specification.

[3] "IEEE Standard for Low-Rate Wireless Networks," IEEE Std 802.15.4-2024 (Revision of IEEE Std 802.15.4-2020), approved Sept. 26, 2024, published Dec. 12, 2024. [Online]. Available: https://ieeexplore.ieee.org/document/10794632 — Introduction (2024 revision includes enhanced ranging); §8.3.2 (ranging through the MCPS-DATA primitives, SP3 packets, STS figure of merit); §10.29.1.1 (ranging optional, RDEV, ranging results incl. AOA, UWB timestamping and TOF, HRP-ERDEV STS from an AES-128 DRBG, LRP-ERDEV challenge-response); §10.29.1.2 (SS-TWR, DS-TWR, OWR/TDOA; §10.29.1.2.5 blink and broadcast TDOA cases, hyperbolic surfaces, wired or wireless synchronization of fixed nodes); §10.32 (multi-node ranging: one-to-many and many-to-many SS-TWR and DS-TWR; §10.32.3 block-based and interval-based modes); §10.33 (authenticated challenge-response ranging); §16.2.9 (STS field, DRBG). Standard.

[4] "WLAN AC, Fit AP AirEngine X700 Product Documentation," Huawei, V600R026C00, Issue 01, Sep. 30, 2026 (HedEx library EDOC1100608785). Verify in: Configuration > CLI Configuration Guide > WLAN Configuration > Wireless Location Configuration > Understanding Wireless Location (Overview of Wireless Location Technologies, Table 1; Wi-Fi Terminal Location; FTM AP Self-Calibration; Network-side FTM Location; Bluetooth Terminal Location; Bluetooth Tag Location); … > Configuration Precautions for Wireless Location (Table 2). Confirmed Dec. 23, 2026.

[5] "HPE Mist Location Services Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/location-services/location-services.pdf (accessed 2026-12-23). Verification: "How It Works: vBLE Antenna Array"; "AP Placement for Location Services"; "Ultrawideband"; "Find Equipment Use Case" (3 to 5 meters); "Add Proximity Zones to a Floorplan".

[6] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "FastLocate for Cisco Catalyst Series Access Points" (probe requests versus data packets); "Access Point Location" (AP auto location with GNSS, FTM and UWB; client FTM on 5 and 6 GHz from 17.12.1 and 17.13.1); "Smart Spaces - AnyLocate capabilities" (FTM-capable APs; UWB on 9176, 9178 and 9179, supported countries; DL-TDOA and UL-TDOA; feature history 17.18.2 and 17.18.4).

[7] "Cisco Spaces: Detect and Locate Configuration Guide," chapter "Configure Cisco FastLocate," Cisco, updated Jul. 14, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/spaces/detect-and-locate/b-cisco-cle/m_fastlocate.html (accessed 2026-12-22). Verification: "Configuring Cisco FastLocate" (10 m good RSSI test result; FastLocate does not improve accuracy itself, updates more often than once in 30 seconds improve it; central and FlexConnect WLANs; supported APs).

[8] "Architecture," Central location services, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/architecture/ (accessed 2026-12-23). Verification: "Accuracy". Layout: "Design and deployment considerations," same section, https://arubanetworking.hpe.com/techdocs/aos/loc-serv/cle-dg/design-deployment/.

[9] "Location Deployment Guidelines," Cisco Meraki Documentation, updated Sep. 18, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Location_Deployment_Guidelines (accessed 2026-12-23). Verification: "Design - For Wi-Fi, BLE, and MQTT location"; "For BLE based location"; "Deployment - For Wi-Fi, BLE, and MQTT location"; "Signal Strength"; "For the Wi-Fi-based location"; "Privacy".

[10] "Getting started," Open Locate, Oct. 20, 2026, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/aos/loc-serv/open-locate/deployment/ (accessed 2026-12-23). Verification: "Hardware"; "Software"; "Enabling FTM" (Advertise Location, FTM responder mode).

[11] "AP Auto Locate," Cisco Meraki Documentation, updated Sep. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/AP_Auto_Locate (accessed 2026-12-23). Verification: "Requirements"; the notes on anchors and duration; "Ultra Wide Band Enhancements"; "Ultra-Wideband (UWB) Enhanced Client Wayfinding".

[12] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: "CWC 27.1.1 Firmware Features"; "MR 32.2.X Firmware Features" (UWB asset tracking); "MR 32.1.X Firmware Features" (802.11be per SSID).

[13] "HPE Mist Networking Wireless Assurance Guide," HPE Juniper Networking, published Dec. 10, 2026. [Online]. Available: https://networkingdocs.hpe.com/documentation/us/en/software/mist/mist-wireless/mist-wireless.pdf (accessed 2026-12-23). Verification: "Configure BLE Settings on an AP" (1 to 3 meters).

[14] "Extreme Platform ONE Networking v25.14.0 User Guide: Comprehensive Management and Usage
    Instructions," 9041242-00 Rev AA, Extreme Networks, PDF modified Sep. 24, 2026. [Online].
    Available:
    https://documentation.extremenetworks.com/Extreme_Platform_ONE_Networking_25_14_0_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Enable Wireless Client Tracking"; "Customize Other
    Options" (FTM responder); "GeoLocation Agent"; "AP Placement for AFC"; "IoT Profile Settings".

[15] "ExtremeCloud IQ Controller v10.21.01 User Guide: Configuration, Management, and Operations,"
    9041314-00 Rev. AA, Extreme Networks, PDF modified Dec. 4, 2026. [Online]. Available:
    https://documentation.extremenetworks.com/ExtremeCloud%20IQ%20Controller%20v10.21.01%20User%20Guide/downloads/ExtremeCloud_IQ_Controller_10_21_01_User_Guide.pdf
    (accessed 2026-12-24). Verification: "Position Aware Services"; "Position Aware Deployment";
    "Advanced Network Settings" (FTM responder); "Geo-Location Agent"; "IoT Profiles".

[16] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "Location"; "BLE" and FTM settings of the FortiAP
    profile.

[17] "FortiPresence 26.1 Administration Guide," Fortinet, Oct. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortipresence/26.1.0/fortipresence-cloud-administration-guide
    (accessed 2026-12-24). Verification: "Heat maps"; "Licensing".

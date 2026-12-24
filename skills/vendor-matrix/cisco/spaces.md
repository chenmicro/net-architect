# Cisco Spaces

**Scope: Cisco Spaces, the cloud location and IoT service that uses Cisco access points (and
switches) as sensors, as documented in the Cisco Spaces configuration guides, checked Dec. 6,
2026.** In a campus it is the IoT feature of the access points: the AP becomes a Bluetooth Low
Energy (BLE) gateway for tags, beacons and sensors, and the wireless network reports location
and occupancy. The file covers how Spaces connects to an on-premises wireless network, licensing,
location, and IoT on the access points. Spaces is part of both
Cisco campus solutions, [Catalyst](catalyst-campus-solution.md) and
[Meraki](meraki-campus-solution.md); the access points and their IoT radios are in
[campus-wlan.md](campus-wlan.md); see the [Cisco hub](cisco.md) for other product lines.

- **Service.** Spaces runs in Cisco's cloud, with regional instances for the European Union and
  Singapore beside the unified one. A cloud-managed (Meraki) network needs no ports opened; an
  on-premises AireOS or Catalyst 9800 network connects through a connector, the controller or
  CMX [1].
- **Left out:** the business apps (captive portal, engagements, smart workspaces), wired IoT through switches, and the on-premises CMX appliance.

## Connection to the wireless network

| Method | Use | Requirements |
|---|---|---|
| Cisco Spaces: Connector | Required for large production deployments and for IoT Service; one connector serves several AireOS or Catalyst 9800 controllers [1], [2] | VM with 2, 4 or 8 vCPU, 4, 8 or 16 GB RAM, 60 GB disk; 4 Mbps to the cloud for 5,000 APs and 60,000 clients [1] |
| Controller direct connect | Small deployments only [1] | 250 kbps to the cloud for 5,000 APs and 60,000 clients [1] |
| CMX tethering | An existing CMX on premises [1] | CMX 10.6 or later [1] |
| Meraki dashboard | Cloud-managed access points; no connector | Linked by an administrator with full rights whose account does not use SAML [3]; from MR 32.2 the access points reach Spaces directly [4], on TCP 443 [5] |

Spaces works with Catalyst 9800 controllers from IOS XE 16.10 and the Embedded Wireless
Controller from 16.11.1s [1]. Port 443 must be open between the network and Spaces,
through a public address or a VPN [1].

## Licensing

Spaces is licensed per device (mostly per AP) a year, or per square foot for Unlimited [1].
A Smart Licensing-enabled account counts APs, cameras, Webex devices, Portal Beam sensors and
switches; other accounts count APs only; Meraki MT sensors never count [1].

| Licence | Adds over the tier before it [1] |
|---|---|
| Essential | Location hierarchy, OpenRoaming, live occupancy, location analytics, detect and locate, partner app center, camera metrics, impact analysis, behavior metrics, standard rich maps |
| Extend | Partner stream and local firehose, firehose API, data export |
| Smart Operations | Extend plus IoT Explorer and asset locator, advanced location analytics, base BLE gateway, IoT Service with advanced BLE gateway, advanced detect and locate |
| Smart Venues | Extend plus captive portals, Spaces SDK, engagements, location personas, advanced location analytics and IoT Service analytics (no BLE gateway rows) |
| Advantage | Both of the above (without the base BLE gateway row) plus density rules, proximity reporting, smart workspaces, space utilization and environment analytics |
| Unlimited | Advantage, licensed per square foot of mapped floors instead of per device |
| Premier (W), Premier (CW) | Advantage plus indoor navigation, desk booking and the Cisco Asset Tag; Premier (CW) is a second variant that includes the entitlements of every licence type |

For IoT on the APs, the advanced BLE gateway needs Smart Operations, Advantage, Unlimited or
Premier; Essential and Extend have no IoT Service [1].

**How it comes:**

- With unified licensing: Spaces Essentials with Cisco Wireless Essentials and Advantage, Spaces
  Advantage with Cisco Wireless Advantage [6].
- With Cisco DNA Advantage: Spaces Extend is included for Catalyst wireless and Catalyst 9300 and
  9400 switches; Spaces Advantage is an add-on to a DNA Advantage subscription [1].
- On its own: Spaces Advantage per device a year, Unlimited per square foot, and Premier
  [1].

The business model of the whole solution is in
[catalyst-campus-solution.md](catalyst-campus-solution.md#business-model).

## Location

Cisco Spaces computes and shows where clients, tags and APs are; the controller and AP side is
in [campus-wlan.md](campus-wlan.md#location), the methods in
[indoor-location.md](../../techniques/indoor-location.md).

- **RSSI.** Spaces computes location from the RSSI of data packets and probe frames. Cisco
  names 10 m as a good accuracy test result for an RSSI deployment [7].
- **FastLocate.** Does not improve accuracy itself, but with updates more often than once every
  30 seconds for active devices the result improves below 10 m. Spaces receives packets every
  10 seconds from each active, associated device, against 30 seconds to a minute for probes. It
  works on centrally switched and FlexConnect WLANs, on the Catalyst 9120 and 9130 among the Wi-Fi
  6 APs [7].
- **AP auto location and UWB.** The controller reports AP-to-AP ranging completion and AP
  movement alarms to Spaces, and APs stream GNSS data to Spaces over gRPC. UWB asset tracking
  on the CW9176, CW9178 and CW9179 needs the AP on a Spaces floor map with IoT services enabled
  and a gRPC connection to the connector [8].
- **Licences.** Location analytics and detect and locate come with Essential; advanced detect and
  locate with Smart Operations (see [Licensing](#licensing)) [1].

## IoT

Spaces IoT Service (Wireless) claims, manages and monitors IoT devices through the wireless
network; BLE is the first technology it manages [2]. The AP acts as the gateway:

- **Base BLE gateway:** an AP without the IOx app, in scan, transmit or dual mode [2].
- **Advanced BLE gateway:** an AP running the Cisco IOx app, which adds configuration and
  management of third-party floor beacons and BLE filtering on the AP [2].
- **Path:** Spaces configures BLE through the Catalyst 9800 controller (NETCONF to the
  controller, CAPWAP to the AP); the AP then streams over gRPC to the connector, one gRPC
  session per AP [2].

| Item | Supported [2] |
|---|---|
| Controllers | Catalyst 9800 on IOS XE 17.9.6 or 17.12.4; embedded 9800 on a Catalyst switch in SD-Access, only with the fix for CSCwk66790. Not AireOS, not the embedded controller on an AP |
| Connector | Docker 2.0.455 or later, OVA 3.x or later; the connector is the only supported path (not direct connect or CMX tethering) |
| APs, advanced BLE gateway | Catalyst 9105, 9115, 9117, 9120, 9130, 9136, 9162, 9164, 9166, IW9167, Aironet 4800 (Wi-Fi 6) |
| APs, base BLE gateway | Aironet 1815; Aironet 2800 and 3800 with a USB dongle |
| AP modes | Local, FlexConnect, fabric and mesh on 802.11ax APs |
| Catalyst Center | 2.1.1 or later, for map import |

IoT Service and Catalyst Assurance Intelligent Capture can run together on a 9800 controller
from IOS XE 17.7; on 17.3 only one of the two works [2].

**Cloud-managed (Meraki) access points** reach the IoT Service through *Sensor Connect*, without a
connector: **beta, Dec. 2026**, on Wi-Fi 6 and later models from MR 32.2.4. It needs Smart Operations,
Advantage, Unlimited or Premier in Spaces, and the Advantage tier on the access points for its full
functions [5]. Details are in [meraki-campus-wlan.md](meraki-campus-wlan.md#iot).

## Open items

- **Wi-Fi 7 access points.** The IoT Service compatibility list (rechecked Dec. 22, 2026) names
  Wi-Fi 6 APs only [2]; whether the CW9170 series Wi-Fi 7 APs work as advanced BLE gateways is
  not stated there. The controller guide for IOS XE 26.x does use Spaces IoT services for UWB
  asset tracking on the CW9176, CW9178 and CW9179 [8]. See [IoT](#iot) and
  [Location](#location).
- **Controller releases.** The IoT Service list gives 9800 releases 17.9.6 and 17.12.4 [2];
  later releases (17.15, 17.18, 26.x) are not listed (rechecked Dec. 22, 2026).
- **Data sheet.** The Spaces data sheet page now redirects to the Spaces marketing site, and the
  PDF (modified Mar. 1, 2023) still uses the older See, Extend and Act licences; this file
  follows the configuration guide instead.

## References

[1] "Cisco Spaces Configuration Guide," Cisco, chapters updated Oct. 22, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/spaces/config-guide/ciscospaces-configuration-guide/getting-started.html (accessed 2026-12-06). Verification: chapter "Get Started with Cisco Spaces", "Cisco Spaces License Packages" (licensing options: Advantage per device a year and as an add-on to Cisco DNA Advantage; Extend included with Cisco DNA Advantage with Catalyst wireless and Catalyst 9300 and 9400 switches; Unlimited per square foot; Premier), Table 1 License Consumption, Table 2 Feature Compatibility, and "Start Working with Cisco Spaces" (direct connect for small deployments only, connector for large ones); chapter "Cisco Spaces Prerequisites" (features-requisites.html), Table 1 System Requirements (connector VM), Table 2 Bandwidth Requirements, "Accessible Ports and IP Addresses", Table 3 Compatibility Matrix.

[2] "Cisco Spaces: IoT Service Configuration Guide (Wireless)," chapter "Cisco Spaces: IoT Service (Wireless)," Cisco, updated Aug. 20, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/spaces/iot-services-wireless/b_iot_services/m_overview.html (accessed 2026-12-06). Verification: "Overview of Cisco Spaces: IoT Service (Wireless)"; "Access Points" (base and advanced BLE gateway); "Cisco Catalyst 9800 Series Wireless Controllers" (NETCONF, CAPWAP, gRPC, and the note on iCAP from 17.7); "Cisco Spaces: Connector"; "Compatibility Matrix for IoT Service (Wireless)" and Table 1 AP Modes and app support.

[3] "Seamless Meraki Integration with Cisco Spaces," Cisco Meraki Documentation, updated Dec. 17, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Operate_and_Maintain/How_Tos/Features_and_Integrations/Seamless_Meraki_Integration_with_Cisco_Spaces (accessed 2026-12-23). Verification: "What Is New?"; "Setup Guide".

[4] "Wireless (MR) Firmware Features Directory," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Platform_Management/Product_Information/Compatibility_and_Firmware/Wireless_(MR)_Firmware_Features_Directory (accessed 2026-12-23). Verification: "CWC 27.1.1 Firmware Features"; "MR 32.2.X Firmware Features" (UWB asset tracking); "MR 32.1.X Firmware Features" (802.11be per SSID).

[5] "Sensor Connect on Meraki - Deployment Guide," Cisco Meraki Documentation, updated Oct. 23, 2026. [Online]. Available: https://documentation.meraki.com/Wireless/Design_and_Configure/Deployment_Guides/Sensor_Connect_on_Meraki_-_Deployment_Guide (accessed 2026-12-23). Verification: "Hardware and Firmware Requirements"; "License Requirements"; "Coexistence"; "Deploying Sensor Connect" (beta).

[6] "Cisco Wireless Licensing Feature Matrix," Cisco, PDF modified Jun. 24, 2026. [Online]. Available: https://www.cisco.com/c/dam/m/en_us/products/software/wireless-licensing-feature-matrix.pdf (accessed 2026-12-06). Verification: page 2, "On-premises", Cisco Wireless Essentials and Advantage columns (ticks are images): the Cisco Spaces Essentials and Cisco Spaces Advantage rows.

[7] "Cisco Spaces: Detect and Locate Configuration Guide," chapter "Configure Cisco FastLocate," Cisco, updated Jul. 14, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/spaces/detect-and-locate/b-cisco-cle/m_fastlocate.html (accessed 2026-12-22). Verification: "Configuring Cisco FastLocate" (RSSI from data packets and probes, 10 m good test result, below 10 m with updates more often than once in 30 seconds, central and FlexConnect WLANs, supported APs); "How to Configure Cisco FastLocate" (packets every 10 seconds, probes every 30 seconds to one minute).

[8] "Cisco Catalyst 9800 Series Wireless Controller Software Configuration Guide, Cisco IOS XE 26.x," Cisco, updated Oct. 7, 2026 (PDF modified Dec. 8, 2026). [Online]. Available: https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg.html (accessed 2026-12-22). Verification: "Access Point Location" (ranging completion notification and AP movement alarm to Spaces; GNSS raw data streaming through gRPC); "Smart Spaces - AnyLocate capabilities" (UWB on 9176, 9178, 9179; prerequisites for asset tracking: ranging, UWB radio, gRPC to the connector, AP on the Spaces floor map with IoT services).

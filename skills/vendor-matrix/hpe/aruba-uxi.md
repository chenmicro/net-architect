# HPE Aruba Networking User Experience Insight

**Scope: HPE Aruba Networking User Experience Insight (UXI), a cloud service that measures the
network and its applications from the user's side**, checked Dec. 23, 2026. Sensors on site and
agents on endpoints run synthetic tests, and a cloud dashboard shows the results [1]. UXI only
measures and takes no part in forwarding, so it is an O&M tool. It works with any vendor's network
[1]. The file covers the sensors and agents, their placement, the subscriptions and the tests.

UXI is part of the [campus solution](aruba-campus-solution.md#monitoring-and-troubleshooting), and
its results also appear in [Central](aruba-central.md#monitoring-and-troubleshooting). See the [HPE
hub](hpe.md) for other product lines.

Left out: the agent's voice and roaming analysis for Zebra handhelds, beyond its licence.

## How it attaches to the network

| | Sensor | Agent |
|---|---|---|
| What it is | A small device on the wall | Software on Windows, macOS, Android and Zebra devices [1] |
| Networks tested | Up to four: Wi-Fi names, wired networks or both [4] | The one the device uses |
| Tests | All [5] | Ping, web server and voice quality; no scripted web logins, no throughput [5] |
| Use it for | Sites and rooms that must work, day and night | People who work away from a sensor |

**Sensor models on sale** [1]:

| Model | Order number | Radios | Power |
|---|---|---|---|
| UX-7 | S4W52A; S4W53A with cellular | Wi-Fi 7 client at 2.4, 5 and 6 GHz, plus a receive-only radio | 802.3af PoE, 12 W |
| UX-G6E | S0U51A; S0U52A with cellular | Wi-Fi 6E, two radios | As above |

- **The switch port** needs 802.3af PoE and 1 Gbps [1]. It has to carry every wired network that the
  sensor tests, as tagged VLANs.
- **Logins.** WPA2, WPA3 and Enhanced Open [1]; 802.1X with PEAP, TTLS or EAP-TLS, on Wi-Fi and
  wire. For EAP-TLS, load a certificate with its key (PKCS #12) [8]. The QuickSpecs leaves EAP-TLS
  out [1]. An 802.1X network with Central NAC needs it
  ([aruba-central.md](aruba-central.md#endpoint-authentication)).
- **Path to the cloud.** The sensor needs `device-gateway.capenetworks.io` on port 443, without TLS
  inspection, and NTP. For portal checks it needs `cdn.capenetworks.io` on port 80 [3].
- **Give it a way out that does not depend on the network it tests.** If the Wi-Fi password changes
  and the wired port blocks the cloud, the sensor is lost until somebody moves it. Allow its cloud
  address on the wired port, or take the cellular model [4].

**No internet, no UXI.** The service runs in HPE's cloud, in the United States only [6]. A site that
must stay off the internet cannot use it. Check data protection rules before testing with real user
accounts.

## Placement

| Site | Sensors |
|---|---|
| Office with carpet | One per five access points [1]; one per five to eight in the help pages [4] |
| Stadium, conference center | One per ten access points [1] |
| Shop, small branch | One per site [1] |

- **Mount at 1.2 to 1.5 m,** where people sit [4], not on the ceiling.
- **It joins the access point that a client would,** once per test cycle [4]. It checks an area, not
  each access point.
- **Start with a pilot.** Automatic detection of incidents needs at least 20 active sensors [2].
  With fewer, alerts come from fixed limits.

## Licensing

- **Per sensor and per agent,** for 1, 3 or 5 years; apart from Central's subscriptions [1].
- **The cellular model** needs a second subscription for the mobile connection [1].
- **Zebra devices** need Zebra's own licence as well [1].
- **After expiry** the dashboard stops until a new subscription is added [1].
- **Orders** are managed in HPE GreenLake: devices, subscriptions and users [1].

The business model of the whole solution is in
[aruba-campus-solution.md](aruba-campus-solution.md#business-model).

## Monitoring and troubleshooting

### Features

| Test | What it answers |
|---|---|
| Joining | How long login, address and name lookup take, and which step fails [1] |
| Applications | Whether internal and cloud applications answer, and how fast; ready tests for common ones [1], [2] |
| Web logins | Whether a user can log in, click and log out [1] |
| Voice and throughput | Call score, loss, jitter, delay; bandwidth with iPerf [1], [2] |
| Path | The routed hops to an application, now and in the past [1] |
| Wi-Fi around the sensor | Signal, noise, load, and a comparison of the access points of one network [1] |

- **Tests run one after another** [2]. More tests make a longer cycle, so a short fault can fall
  between two rounds [5]. Test the few applications that matter, not all.
- **Evidence.** When a test fails, the sensor uploads a packet capture. Captures stay up to 30 days,
  raw results up to 18 months [1].
- **Alerts** go out by mail or webhook, to ServiceNow or Slack for example; results can be pushed to
  your own data store [1].
- **What it cannot tell.** The routed path does not show the switches of one Layer 2 network. Use
  Central for those.

### Data collection

- **To the UXI dashboard:** directly from each sensor and agent.
- **To Central:** UXI and Central in the same GreenLake workspace, and the sensor or agent on the
  Wi-Fi of a Central access point. A sensor on a switch port only does not show up in Central [6].
  On 500 and 600 series access points, performance measurement must be on as well [7].

## Open items

- **Central on premises.** The 3.0.4.0 guide shows UXI results; see
  [aruba-central.md](aruba-central.md#open-items).

## References

[1] "HPE Aruba Networking User Experience Insight QuickSpecs," HPE, a00067750enw, V18, Jul. 6, 2026. [Online]. Available: https://www.hpe.com/us/en/collaterals/collateral.a00067750enw.html (accessed 2026-12-23). Verification: Overview; Standard Features (all, with "Ordering Information"); Configuration Information, "BTO Models"; Technical Specifications (radios, power, "Security", "ESP types"); "Deployment Information".

[2] "User Experience Insight (UXI) Design," Campus Design, Validated Solution Guide, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/010-campus-design/esp-campus-design-049-user-experience-insight/ (accessed 2026-12-23). Verification: "UXI Tests"; "AIOps Incident Detection".

[3] "User Experience Insight Deploy," Campus Deploy, Validated Solution Guide, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/VSG/docs/020-campus-deploy/campus-large-deploy-125-user-experience-insight/ (accessed 2026-12-23). Verification: "URL Access" (backend systems, date and time, captive portal and proxy detection).

[4] "Best Practice Design for User Experience Insight Deployment," Oct. 14, 2024, HPE Aruba Networking UXI Help Center. [Online]. Available: https://help.capenetworks.com/en/articles/5968535-best-practice-design-for-user-experience-insight-deployment (accessed 2026-12-23). Verification: "Deployment options"; "Wireless and Wired network settings"; "Q&A".

[5] "Best Practices to configure the right Networks and Tests on UXI Sensors and Agents," Nov. 6, 2025, HPE Aruba Networking UXI Help Center. [Online]. Available: https://help.capenetworks.com/en/articles/7039597-best-practices-to-configure-the-right-networks-and-tests-on-uxi-sensors-and-agents (accessed 2026-12-23). Verification: the lists on configuring tests.

[6] "User Experience Insight (UXI) Integration FAQ," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/frequently-asked-questions-faq/user-experience-insight-uxi-integration-faq.html (accessed 2026-12-23). Verification: the questions on regions, sensors and agents, and wired sensors.

[7] "Viewing Application Dashboard," HPE Aruba Networking Central documentation, HPE Aruba Networking TechDocs. [Online]. Available: https://arubanetworking.hpe.com/techdocs/hpe-central/content/operations/viewing-application-dashboard.html (accessed 2026-12-23). Verification: note on access points and Application Performance Monitoring.

[8] "802.1X authentication on wired networks," Nov. 4, 2025, HPE Aruba Networking UXI Help Center. [Online]. Available: https://help.capenetworks.com/en/articles/3224308-802-1x-authentication-on-wired-networks (accessed 2026-12-23). Verification: "Things to know".

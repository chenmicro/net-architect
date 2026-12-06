# Cisco ThousandEyes

**Scope: Cisco ThousandEyes Enterprise Agents hosted on Cisco campus switches, as documented by
ThousandEyes and Cisco, checked Dec. 6, 2026.** ThousandEyes is a cloud service that runs
synthetic network and application tests from agents; in a campus the agent runs in a container
on a Catalyst switch, so every closet becomes a test point without extra hardware. The file
covers the switches that host the agent, how it is installed, and its licensing. ThousandEyes is
part of the [Cisco campus solution](campus-solution.md), and Catalyst Center Assurance uses its
agents for the fabric checks ([catalyst-center.md](catalyst-center.md#catalyst-assurance)); see
the [Cisco hub](cisco.md) for other product lines.

Left out: Cloud Agents, Endpoint Agents, the agents on routers and Meraki MX, the test types
and the ThousandEyes government instance.

## Switches that host the agent

The agent runs under IOS XE Application Hosting, which gives it a separate execution
environment on the switch, and can be installed and managed through Catalyst Center [1].

| Series | Minimum IOS XE (Application Hosting) | Minimum Catalyst Center [1] |
|---|---|---|
| Catalyst 9300, 9300X | 17.3 [1] | 2.2.2.3 |
| Catalyst 9300L | 17.6.1 [1] | 2.2.2.3 |
| Catalyst 9400 | 17.16.1 [1] | 2.2.2.3 |
| Catalyst 9400X | 17.18.1 [1] | 2.2.2.3 |
| C9350 | 17.18.1 [1] | 2.3.7.10 |
| C9550 | 26.2.1 [1] | 3.3.1 |

- Every model of a listed series is supported; the Catalyst 9410 needs extra setup to enable
  its AppGigabitEthernet port [1].
- The BrowserBot module (browser tests) needs SSD storage on the switch and IOS XE 17.6.1 or
  later [1].
- The list holds no Catalyst 9200, 9500, 9600 or C9610 [1].

## Licensing

ThousandEyes is consumed in units a month [1].

- **Cisco DNA Advantage** on a Catalyst 9300 or 9400 gives the embedded Enterprise Agent and an
  entitlement of 22 ThousandEyes units a month per eligible subscription; the rights do not
  apply in the government instance [1]. The switching subscription matrix lists
  "Cisco ThousandEyes Network and Application Synthetics" with Catalyst or DNA Advantage on the
  9300 and 9400 [2].
- **Unified licensing:** the Networking Subscription names ThousandEyes among its entitlements
  "where applicable", without a quantity [3].
- **On its own:** units beyond the entitlement, and agents on other switches, are bought from
  ThousandEyes; prices were not studied.

The business model of the whole solution is in
[campus-solution.md](campus-solution.md#business-model).

## Open items

- **Entitlement on C9350 and C9550.** The agent runs on both [1], but the included units are
  stated for DNA Advantage on the 9300 and 9400 only [1], [2].
- **Units under unified licensing.** How many units Cisco Switching Advantage includes is not
  stated [3].

## References

[1] "Supported Cisco Switching Platforms," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/global-vantage-points/enterprise-agents/installing/cisco-devices/supported-cisco-switching-platforms (accessed 2026-12-06). Verification: "Installation Methods" (Application Hosting, Cisco Catalyst Center); "Licensing and Entitlements", "Catalyst 9300 and Catalyst 9400 Series" (22 units a month per Cisco DNA Advantage subscription; not in the government instance); "Supported Platforms and System Requirements" (Catalyst 9300, 9400, 9350 and 9550 tables, the Catalyst 9410 note); "Supported Modules" (BrowserBot). The page shows no date of its own beyond "Last updated 2 months ago".

[2] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco, Sep. 16, 2024. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-06). Verification: the tier columns (ticks are images; read them in the linked PDF, modified Sep. 17, 2024): "Cisco ThousandEyes Network and Application Synthetics**", with the note "Available for Cisco Catalyst 9300 and 9400 Series Switches".

[3] "Cisco Networking Subscription Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/software/networking-subscription-ds.html (accessed 2026-12-06). Verification: "Licensing", the entitlements of the subscription, including ThousandEyes "where applicable".

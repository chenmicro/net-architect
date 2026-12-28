# Cisco ThousandEyes

**Scope: Cisco ThousandEyes Enterprise Agents hosted on Cisco campus switches, as documented by
ThousandEyes and Cisco, checked Dec. 6, 2026; switches under the Meraki dashboard Dec. 24, 2026;
Meraki MX Dec. 28, 2026.** ThousandEyes is a cloud service that runs synthetic network and
application tests from agents; in a campus the agent runs in a container on a Catalyst switch, so
every closet becomes a test point without extra hardware. ThousandEyes only measures and takes no
part in forwarding, so it is an O&M tool. The file covers the switches that host the agent, how it
is installed, its licensing, and the network test types used to monitor and troubleshoot the
network. ThousandEyes is part of the [Cisco campus solution](catalyst-campus-solution.md), and
Catalyst Center Assurance uses its agents for the fabric checks
([catalyst-center.md](catalyst-center.md#monitoring-and-troubleshooting)); see the [Cisco
hub](cisco.md) for other product lines.

Left out: Cloud Agents, Endpoint Agents, the web and voice tests, and the ThousandEyes government
instance. Which routers with IOS XE host the agent is in
[secure-router.md](secure-router.md#feature-gates).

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

**On switches managed by the Meraki dashboard** the agent is installed from the dashboard. This was
in **early access** in Dec. 2026 [2]:

| | |
|---|---|
| Switches | Catalyst 9300, 9300L, 9300X and C9350 in cloud configuration, from IOS XE 26.2.1 [2] |
| Needs | A routed VLAN interface on the switch, units in the ThousandEyes account, both accounts in matching regions [2] |
| Regions | Americas, Europe, Asia-Pacific; an Asia-Pacific organization links to ThousandEyes in the United States [2] |
| Stack | Runs on the active switch only [2] |

**On the Meraki MX** the agent is switched on in the dashboard, for the
[Meraki SD-WAN](meraki-sd-wan-solution.md) [3]:

| | |
|---|---|
| Models | MX67 to MX450; C8111, C8121 and C8455 are named. Not the vMX |
| Needs | MX 18.107.2 or later, routed mode; so not on a one-armed hub |
| Licence | Advanced Security, Secure SD-WAN Plus or Advantage, and units in the ThousandEyes account. Secure SD-WAN Plus includes up to 50 tests |
| Regions | As for the switches. Not in China |
| Pair of MX | Runs on the first device only |
| Way of the tests | The routing table of the MX. Breakout rules do not apply, so a test follows the default route even where users leave locally |

Separate from this, Wi-Fi 6E and 7 access points under the dashboard test DHCP, DNS and RADIUS with
a built-in agent, without units; see
[meraki-dashboard.md](meraki-dashboard.md#monitoring-and-troubleshooting).

## Licensing

ThousandEyes is consumed in units a month [1].

- **Cisco DNA Advantage** on a Catalyst 9300 or 9400 gives the embedded Enterprise Agent and an
  entitlement of 22 ThousandEyes units a month per eligible subscription; the rights do not
  apply in the government instance [1]. The switching subscription matrix lists
  "Cisco ThousandEyes Network and Application Synthetics" with Catalyst or DNA Advantage on the
  9300 and 9400 [4].
- **Unified licensing:** the Networking Subscription names ThousandEyes among its entitlements
  "where applicable", without a quantity [5].
- **On its own:** units beyond the entitlement, and agents on other switches, are bought from
  ThousandEyes; prices were not studied.

The business model of the whole solution is in
[catalyst-campus-solution.md](catalyst-campus-solution.md#business-model).

## Monitoring and troubleshooting

ThousandEyes only measures: agents send their own test traffic and report the results to the
ThousandEyes cloud, and nothing in the forwarding path depends on them. This section covers the
network test types, as documented by ThousandEyes and checked Dec. 11, 2026; the web and voice
tests are left out.

### Network tests

Agents send short bursts of TCP or ICMP probes to a target and measure loss, latency and
jitter; the path visualization shows each hop from agent to target with its IP, MPLS and
routing details, and marks the nodes that drop packets [6].

- **Agent-to-server**: from Cloud or Enterprise Agents to an IP address or host name, for
  reachability, path changes, degradation along the path and DSCP, MTU and ISP load
  checks. Metrics are round trip: loss, latency, jitter, path MTU and the path trace, plus
  available bandwidth and capacity from Enterprise Agents when bandwidth measurement is on.
  Tests run every 1 to 60 minutes; the probes can carry a chosen DSCP value, and an
  in-session path trace runs inside an established TCP session for paths through stateful
  firewalls [6].
- **Agent-to-agent**: between two agents, for the network between sites (branch to data
  center or cloud, site to site over VPN), in one direction or both. The receiving agent
  measures, so loss, latency and jitter are one-way; one-way latency and jitter need the two
  agents' clocks in sync. Throughput can be measured over 5 to 30 seconds [6], [7].
- **DSCP changes**: the path visualization of both test types shows the links where the
  DSCP value of the probes was changed, which shows where the network re-marks traffic [8].
- **ECMP**: the end-to-end metrics and the path trace use different probes, so under ECMP
  the path visualization shows sampled candidate paths and cannot tie a loss or latency
  spike to one path [7].

### DNS tests

- **DNS server**: queries chosen authoritative or recursive servers on port 53 for a domain
  and record type, and reports availability, resolution time, the records returned and the
  error with its response code. A result counts only when the response holds a record of
  the requested type. Uses: server responsiveness, wrong records, GSLB checks, forged
  records from a resolver [9].
- **DNS trace**: follows the delegation from the root to the authoritative server and
  reports availability, the final query time and the failed and total queries [9].
- **DNSSEC**: adds signature validation to a trace and reports the record as valid,
  invalid (bogus) or insecure [9].

### BGP monitoring

BGP monitoring reads route advertisements instead of sending traffic: how prefixes are
announced, the AS paths to them and routing changes over time, with alerts and RPKI status
[10]. Public BGP monitors give the view from across the internet. Private BGP monitors give
the view from the customer's own routers, either over an eBGP session from a router with a
public address to a ThousandEyes-hosted route collector, or locally to the BGP Route Collector
module of an Enterprise Agent, which also sees private AS numbers and prefixes [11]. The
switch-hosted agent lists BrowserBot as its only supported module [1].

### Agents on campus switches

- **Load on the switch.** ThousandEyes recommends against throughput and bandwidth tests on
  agents installed on routing or switching devices, because of the device's load and
  resources [6].
- **Test traffic.** One round of an agent-to-server test with default settings is about
  27 KB over TCP (245 packets) or 28 KB over ICMP; with bandwidth measurement, about
  485 KB; a DNS server test against four servers, about 1.6 KB [12].
- **Catalyst Center, optional.** The agent can be installed with Application Hosting alone
  [1]. Connected to a ThousandEyes account, Catalyst Center installs and upgrades the agent on
  Catalyst 9300, 9400, IE3500 and IE9300 switches, shows the agents, tests and alerts on the
  Assurance application health dashboard for agent-to-server, agent-to-agent, HTTP server and
  voice RTP tests, and adds the test results and a hop-by-hop segment view to application
  health degradation issues [13]; see
  [catalyst-center.md](catalyst-center.md#monitoring-and-troubleshooting).

## Open items

- **Entitlement on C9350 and C9550.** The agent runs on both [1], but the included units are
  stated for DNA Advantage on the 9300 and 9400 only [1], [4].
- **Units under unified licensing.** How many units Cisco Switching Advantage includes is not
  stated [5].

## References

[1] "Supported Cisco Switching Platforms," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/global-vantage-points/enterprise-agents/installing/cisco-devices/supported-cisco-switching-platforms (accessed 2026-12-06). Verification: "Installation Methods" (Application Hosting, Cisco Catalyst Center); "Licensing and Entitlements", "Catalyst 9300 and Catalyst 9400 Series" (22 units a month per Cisco DNA Advantage subscription; not in the government instance); "Supported Platforms and System Requirements" (Catalyst 9300, 9400, 9350 and 9550 tables, the Catalyst 9410 note); "Supported Modules" (BrowserBot). The page shows no date of its own beyond "Last updated 2 months ago".

[2] "ThousandEyes Integration with Cloud Switching Configuration Guide," Cisco Meraki Documentation, updated Dec. 16, 2026. [Online]. Available: https://documentation.meraki.com/Switching/Cloud_Management_with_IOS_XE/ThousandEyes_Integration_with_Cloud_Switching_Configuration_Guide (accessed 2026-12-24). Verification: "Overview" (Early Access); "Solution Requirements" (models, IOS XE 26.2.1, units, regions); "HA support & expected behavior".

[3] "Meraki MX ThousandEyes Configuration Guide," Cisco Meraki Documentation, updated Sep. 10, 2026. [Online]. Available: https://documentation.meraki.com/SASE_and_SD-WAN/MX/Integrations/MI_-_Meraki_Insight/Product_Information_and_Configuration/Meraki_MX_ThousandEyes_Configuration_Guide (accessed 2026-12-28). Verification: "Firmware and Hardware"; "Meraki Licensing"; "ThousandEyes Licensing"; "Meraki and ThousandEyes Accounts" (regions, China); "ThousandEyes Enterprise Agent Routing Considerations".

[4] "Cisco Catalyst and Cisco DNA Software Subscription Matrix for Switching," Cisco, Sep. 16, 2024. [Online]. Available: https://www.cisco.com/c/m/en_us/products/software/dna-subscription-switching/en-sw-sub-matrix-switching.html (accessed 2026-12-06). Verification: the tier columns (ticks are images; read them in the linked PDF, modified Sep. 17, 2024): "Cisco ThousandEyes Network and Application Synthetics**", with the note "Available for Cisco Catalyst 9300 and 9400 Series Switches".

[5] "Cisco Networking Subscription Data Sheet," Cisco, updated Sep. 1, 2026. [Online]. Available: https://www.cisco.com/c/en/us/products/collateral/networking/software/networking-subscription-ds.html (accessed 2026-12-06). Verification: "Licensing", the entitlements of the subscription, including ThousandEyes "where applicable".

[6] "Network Tests," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/network-tests (accessed 2026-12-11). Verification: the opening paragraphs (TCP or ICMP bursts, loss, latency, jitter, path visualization); "Agent-to-Server Tests" (use cases, metrics, views, basic settings: interval, protocol, path trace mode; network settings: DSCP); "Agent-to-Agent Tests" (use cases, metrics; the note against throughput tests on agents installed on routing or switching devices).

[7] "Agent-to-Agent Test Overview," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/network-tests/agent-to-agent-test-overview (accessed 2026-12-11). Verification: "How ThousandEyes Agent-to-Agent Tests Work" (one-way metrics, clock synchronization, throughput duration 5 to 30 seconds); "Interpreting Metrics and Paths Under ECMP".

[8] "DSCP Options in Network Tests," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/network-tests/dscp-options-in-network-tests (accessed 2026-12-11). Verification: the opening list (agent-to-server, agent-to-agent, RTP stream) and the path visualization of DSCP changes.

[9] "DNS Tests," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/dns-tests (accessed 2026-12-11). Verification: "DNS Server Test" ("How DNS Server Queries Work", use cases, metrics); "DNS Trace Test" (use cases, metrics); "DNSSEC Test" (validity values).

[10] "BGP Monitoring," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/bgp-tests (accessed 2026-12-11). Verification: the opening paragraphs (route advertisements, no test traffic); "BGP Monitoring Workflow" (alerts, route visualization, RPKI).

[11] "Private BGP Monitoring," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/bgp-tests/private-bgp-monitoring (accessed 2026-12-11). Verification: the opening paragraphs (public and private monitors); "Choosing a Collection Method" (hosted route collector with a public router address, or the Enterprise Agent BGP Route Collector module).

[12] "Network Utilization from Enterprise Agent Test Traffic," ThousandEyes Documentation, Cisco. [Online]. Available: https://docs.thousandeyes.com/product-documentation/tests/network-utilization-from-enterprise-agent-test-traffic (accessed 2026-12-11). Verification: "Sample Measurements" (packets and bytes per test round).

[13] "Cisco Catalyst Assurance User Guide, Release 3.3.x," Cisco, updated Oct. 27, 2026. [Online]. Available: https://www.cisco.com/c/en/us/td/docs/cloud-systems-management/network-automation-and-management/catalyst-center-assurance/3-3-x/cisco-catalyst-assurance-user-guide-3-3-x.pdf (accessed 2026-12-11). Verification: "Monitor the health of all applications" ("ThousandEyes Tests" row: supported test types); "Install ThousandEyes Enterprise Agents" (Catalyst 9300, 9400, IE3500, IE9300; architecture variants; account connected first); "Issue Instance Details for Application health degradation issue" (Troubleshooting tab).

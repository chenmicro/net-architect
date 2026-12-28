# Fortinet FortiAIOps

**Scope: FortiAIOps 3.6.1 of Dec. 10, 2026 [1], the monitoring and analysis server for the
switches, access points and SD-WAN links behind FortiGates**, checked Dec. 24, 2026. It rates the
network, names causes, answers questions, and can choose the channels of the access points. It
configures nothing else. The solutions are in
[fortinet-campus-solution.md](fortinet-campus-solution.md) and
[fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md).

**Do you need it?** The FortiGate, FortiManager and FortiAnalyzer show state and logs without it.
FortiAIOps adds the experience of each client over time, causes with a remedy, and one view over many
FortiGates. Take it for a campus with several clusters or a service desk; leave it out on a single
small site.

## How it attaches to the network

- **Only through FortiGates.** It cannot connect to standalone switches, FortiManagement Cloud or
  FortiSASE [2].
- **Two ways in:**

| | Direct (default) | Through FortiManager |
|---|---|---|
| FortiGates are added | One by one or from a file | By FortiManager, with its ADOMs |
| FortiManager release | — | 8.0.0 and later [1] |
| Packet capture and command line from FortiAIOps | Yes | **No** [3] |
| FortiManager in HA | — | Not supported; only the address of the primary unit is used [3] |

- **Choose the way before the rollout.** Fortinet recommends a factory reset to change it, and
  deleting the connection to FortiManager deletes the data, also those of the direct way [3].
- **Take the direct way for troubleshooting.** The capture is worth more than the shared device list.
- **Logs must be forwarded as well,** from each FortiGate or from FortiAnalyzer, by syslog [3].
  Without them the causes are missing.
- **Switch settings it needs:** BPDU guard, loop guard, root guard and DHCP snooping on the ports, or
  STP and DHCP faults are not found [1].
- **Certificates:** give each FortiGate one of your own. With the default certificate it may not be
  recognized after an upgrade [1].

## Platforms

- **Virtual machine:** VMware, KVM, Hyper-V, Nutanix, Proxmox; in AWS, Azure, Google Cloud and Oracle
  Cloud with a licence of your own [2].
- **Appliances:** FAO-100G, FAO-500G, FAO-2000G. They come without any licence [4].
- **No hosted service.** The data stay on your server, except for the assistant ([Data](#data)).

## Scale

The larger of two release note tables [1]. "Insights" = with the analysis functions.

| Size | FortiGates | Switches | Access points | Clients |
|---|---|---|---|---|
| FAO-100G, or 8 cores, 32 GB, 1 TB; with insights | 30 | 90 | 180 | 3,000 |
| The same, monitoring only | 200 | 600 | 1,200 | 10,000 |
| FAO-500G, or 40 cores, 128 GB, 4 TB; with insights | 1,000 | 3,000 | 6,000 | 25,000 |
| The same, monitoring only | 2,500 | 7,500 | 15,000 | 60,000 |
| FAO-2000G, or 104 cores, 256 GB, 8 TB; with insights | 5,000 | 15,000 | 30,000 | 100,000 |

- **Clients are the limit of a campus,** not access points. With insights, the smallest size ends at
  3,000 clients, which is about 1,000 to 1,500 people with two or three devices each.
- **Between the first two sizes,** the release notes have a second table: 16 cores and 64 GB for
  10,000 clients, 32 cores and 128 GB for 24,000 [1]. It asks for less disk than the first; take
  the larger value.
- **History:** three weeks by default, then as much as the disk allows, up to 24 months. Results of
  the analysis are kept for one week only [3].

## Placement

| Connection | Port |
|---|---|
| FortiAIOps to each FortiGate | TCP 443 [3] |
| Logs to FortiAIOps | UDP or TCP 514 [3] |
| Location data to FortiAIOps | UDP 4013 [3] |
| FortiAIOps to FortiManager | TCP 8013 and 443 [3] |
| FortiAIOps to the assistant in the cloud | TCP 443 [3] |

- **Delay:** no limit between FortiAIOps and the FortiGates is published in the user guide for 3.6.1.
- **Same clock everywhere:** use one NTP server for FortiAIOps and the FortiGates [3].

## High availability

**None is described for FortiAIOps itself** in the user guide for 3.6.1. A backup holds the settings
and maps, not the statistics [3]. The network does not depend on it: if it fails, monitoring
stops, and the access points keep their channels.

## Licensing

| Subscription | Counts | Contains |
|---|---|---|
| Monitoring | FortiSwitch and FortiAP | Dashboards, clients, applications, maps, tools, active tests |
| Monitoring and AI Insights | FortiSwitch and FortiAP | The same, plus ratings, causes, channel choice, forecast, assistant |
| SD-WAN | FortiGates with SD-WAN; a cluster is one | The same for WAN links and FortiExtender, with assistant |

Source: [2]. In steps of 25, 500, 2,000 and 10,000 devices, which can be added up [2].

- **All or nothing for each FortiGate.** Its switches and access points all count; Wi-Fi alone cannot
  be chosen [2].
- **Part licences hide causes.** If a switch has no licence, the fault of the access point behind it
  is shown without its cause [3].
- **Appliance and virtual machine have different order numbers,** and support is included only with
  the virtual machine [2].
- **Buy the middle row for a campus.** Monitoring alone adds history, maps and tests, but no causes.

## RF optimization

**AI-ARRP chooses channels in place of the FortiGate's DARRP.** It uses noise, use of the channel,
neighbours and up to two weeks of history, and changes channels in the time window that is set for
DARRP [3].

- **Turn on both** `darrp` and `ai-darrp-support` for each radio of the FortiAP profile. The second is
  off by default [3]. With only the second, it watches and changes nothing.
- **Releases:** FortiOS 7.6.5 or later and FortiAP 7.6.3 [1].
- **Put the access points on a floor map,** so that neighbours do not get the same channel [3].
- **Channels only.** Transmit power stays with the FortiGate
  ([campus-wlan.md](campus-wlan.md#rf-optimization)).
- **The *Optimize* button acts at once** and can disturb clients [3]. Do not use it in working
  hours.

## SD-WAN

With the SD-WAN subscription, for each FortiGate with SD-WAN or a connected FortiExtender [3].
Monitoring and forecast need this subscription; the causes need the analysis functions too, by the
release notes [1].

| Function | What it gives |
|---|---|
| Performance SLA | Health checks that miss their target, with cause, remedy, and the clients concerned [3] |
| Interface health | Links and tunnels that go up and down, and what the rules did [3] |
| FortiExtender health | The same for the cellular link [3] |
| Insights | Bandwidth, use of the rules, ten largest applications, voice quality (MOS) for each link [3] |
| Forecast | Delay, jitter and loss for the coming week, for each link [3] |

**The charts stay empty** without these settings on each FortiGate [3]:

1. In every health check, `sla-fail-log-period` and `sla-pass-log-period`; Fortinet recommends 60
   seconds.
2. Application control in the policies.
3. The real speed of each link as estimated bandwidth. If missing, the speed of the port is taken, and
   an overloaded line looks idle.
4. The same clock (NTP).

- **What counts as bad:** learned from the last week by default. In fixed mode the targets of the
  FortiGate, or 100 ms, 30 ms and 1 percent if there are none [3]. Learned values accept a line
  that has always been bad; use fixed ones for voice.
- **Keep the default timers** of the health checks, or many false alarms follow [3].
- **It does not change rules or paths.** It names the link; the FortiGate has long since moved the
  traffic.

## Application experience

### Application recognition

FortiAIOps shows applications by use, risk and client, and gives them a score [3]. The names come
from the FortiGate, so application control must be on in the firewall policy. For correct names
Fortinet asks for a valid FortiGuard licence [3]. It shows; it does not mark or limit.

## Monitoring and troubleshooting

### Features

| Function | What it gives | Limits |
|---|---|---|
| Network Assurance Dashboard | Rating by area, time and device, up to one week back; the events at the same moment [3] | Needs insights |
| Wireless causes | Throughput, coverage, roaming, time to connect, failed connection, access point health, intrusion [3] | **Time to connect and failed connection do not cover WPA3**, neither SAE nor Enterprise [1] |
| Wired causes | Congestion, storms, DHCP pool empty, MCLAG faults, uplink, PoE budget, flapping ports, failed 802.1X or MAC login [3] | — |
| Thresholds | Learned, for each group, FortiGate, access point or SSID; or fixed [3] | — |
| Client page | Signal, rate, retries, applications, destinations, policies, logs [3] | — |
| Roaming history | Each move, with or without 802.11r, and **whether a call was active** [3] | — |
| Meeting applications | The three most affected of Teams, Meet, Zoom, WhatsApp and FaceTime, with downtime by session [3] | Add the widget by hand |
| Forecast | Future health of an access point, with causes and remedies [3] | Not supported after an HA failover [1] |
| Floor maps | Access points and clients on the plan [3] | — |
| Spectrum analysis | Interference by source: microwave, Bluetooth, cordless phone [3] | All channels only with a radio in monitor mode |
| Tools | VLAN probe from an access point, cable test of a switch port, packet capture [3] | Capture in the direct way only. The cable test interrupts the port |
| Reports | On demand or scheduled, by e-mail [3] | — |

- **Service Assurance (SAM): an access point plays the client.** It logs in at a neighbour and
  measures packet loss and throughput, once or continuously [3]. **Too narrow for a campus:** only
  WPA2 with a shared key, only bridge mode, only 2.4 and 5 GHz, F, G and K series [1]. Each test
  changes the FortiAP profile and restarts the access point's tunnel [3]. It cannot test an 802.1X
  or a tunnel mode SSID.
- **Alarms: not here.** The guide describes e-mail for reports only. Raise alarms from FortiAnalyzer
  or by an automation on the FortiGate ([fortigate.md](fortigate.md#monitoring-and-troubleshooting)).
- **Known cases can be silenced:** *Acknowledge* keeps an event out of the alerts and the rating, by
  access point, SSID or time [3].
- **Priority users.** No list or view for them. Look up the device on the client page; its rating and
  roaming history are the best view of one person's experience.
- **After an upgrade,** expect false anomalies for 30 minutes [1].

### Data collection

| Method | Feeds |
|---|---|
| HTTPS queries to the FortiGate | State, clients, radio data; for the channel choice every minute [3] |
| Syslog from the FortiGate or FortiAnalyzer | Events, causes, applications |

- **Use the FortiAnalyzer** as the source if there is one: the FortiGate then sends its logs once.

### Device support

FortiOS 7.0.6 and later, including 8.0; FortiSwitchOS 7.0 and later; FortiAP 6.4 and later [1].
For all events, Fortinet recommends FortiAP 7.2.2 or later [1]. Other vendors' devices are not
supported.

## AI assistant

*FortiAI* in FortiAIOps is the assistant for switches and Wi-Fi; the one in FortiManager has no agent
for them ([fortimanager.md](fortimanager.md#ai-assistant)).

### Functions

- **Asked:** state and faults of access points, clients, switches and SD-WAN links; interference; how
  to configure something; graphs [3].
- **Packet captures:** starts them, and reads an uploaded file. Fortinet gives an accuracy of 65
  percent for the analysis and calls it a first hint [3].
- **Unasked:** nothing. The ratings, causes and channel changes come from the insights, without the
  assistant.
- **Changes the network? No** change of configuration is described; it explains the steps [3].

### Data

- **Where it runs:** in the cloud. An internet connection is required [3].
- **What leaves the site:** the question and the data needed. Addresses, host names, user names and
  VDOM names are masked [3]. Whether an uploaded capture is masked is not stated; do not upload
  one with readable content.
- **Your own model:** OpenAI, Azure OpenAI, Anthropic, also on Azure, or Google Gemini, with your own
  key and at your cost [3]. The provider's terms then apply.
- **Not stated:** the model behind FortiAI here, how long questions are kept, and use for training;
  see [Open items](#open-items).

### Conditions

- **Subscription:** with the insights or SD-WAN subscription. 3 million tokens a month with the step
  of 25 devices, up to 40 million with 10,000. Only the largest step counts; more can be bought
  [2].
- **The customer's own assistant** can connect by MCP; Fortinet calls it a beta. A role with read
  access is enough, except to start captures [5]. Fortinet's sample settings turn off the
  certificate check [5]; do not copy that part.

## Open items

- **FortiManager 8.0.3 and the automatic account.** The release notes say that FortiManager 7.6.8 and
  later, but not 8.0.0 to 8.0.3, block the creation of the account that FortiAIOps needs [1]. The
  user guide names 8.0.3 as blocking [3]. If the connection fails, create the account by hand as
  the guide describes.
- **FortiManager 7.6.** The release notes list 8.0.0 and later as supported, yet describe behaviour
  with 7.6.8 [1].
- **AI-ARRP and FortiAP 8.0**: the notes name FortiAP 7.6.3 without "or later" [1].
- **Assistant:** model, storage and training are not stated in the guide. The note for FortiManager
  answers these questions for that product only ([Data](fortimanager.md#data)).

## References

[1] "FortiAIOps 3.6.1 Release Notes," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/release-notes (accessed 2026-12-24).
    Verification: "About FortiAIOps 3.6.1"; "Supported Hardware and Software" (software, device
    counts, "VM Sizing Guidelines"); "Recommendations and Special Notes"; "Fixed Issues"; "Known
    Issues".

[2] "FortiAIOps," ordering guide, Fortinet, FAIOPS-OG-R13-20260909, Sep. 9, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiaiops.pdf
    (accessed 2026-12-24). Verification: "FortiAIOps Available Features"; "FortiAI Token
    Allowance"; "License Order Information"; "Frequently Asked Questions".

[3] "FortiAIOps 3.6.1 User Guide," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/user-guide (accessed 2026-12-24).
    Verification: "Overview" (the watched values); "License"; "Enable Log Forwarding"; "Ports and
    Protocols"; "Summary" ("Top 3 Impacted Apps"); "Network Assurance Dashboard"; "Impacted SLA"
    with "Acknowledge"; "SLA"; "FortiAI" with "FortiAI Capabilities", "FortiAI Data Privacy" and
    "Bring Your Own Model (BYOM)"; "Access Points Diagnostics and Tools"; "Wireless Clients
    Diagnostics and Tools" ("Roaming"); "AI-ARRP"; "Applications"; "FortiSwitch Diagnostics and
    Tools"; "Enabling Fabric Access and Configuring Roles"; "Operational Constraints and
    Guidelines"; "Backup and Restore"; "Settings" ("Statistics", "Mail Server"); "SAM"; "SD-WAN"
    (prerequisites, insights, forecast, baselines); "SD-WAN Insights".

[4] "FortiAIOps," data sheet, Fortinet, FAIOPS-DAT-R09-20260223, Feb. 23, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/fortiaiops.pdf
    (accessed 2026-12-24). Verification: "Specifications" and its footnote on licences.

[5] "Configuring Model Context Protocol (MCP) for FortiAIOps," release 3.6.0, Fortinet, Nov. 25,
    2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.0/configuring-model-context-protocol-mcp-for-fortiaiops
    (accessed 2026-12-24). Verification: "Introduction" (beta); "Create a User Admin Profile";
    "Configure the Client Application".

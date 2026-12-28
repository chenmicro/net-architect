# FortiManagement Cloud

**Scope: FortiManagement Cloud 26.4.a, Fortinet's shared cloud platform for managing FortiGates,
switches and access points**, checked Dec. 24, 2026. The file covers its part in the campus and follows
the product file layout in
[network-design.md](../../scenarios/network-design.md#product-files).

Older names are FortiGate Cloud, and FortiEdge Cloud (before that FortiLAN Cloud), whose functions moved
into this platform [1]. It is not FortiManager Cloud, which is a hosted
[FortiManager](fortimanager.md#platforms). The solution is in
[fortinet-campus-solution.md](fortinet-campus-solution.md); see the [Fortinet hub](fortinet.md) for
other product lines.

The *SD-WAN Overlay*, a hub hosted by Fortinet, is compared with the other ways in
[fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md#sd-wan-control-model).

Left out: FortiExtender, multitenancy for service providers, and the
conversion of other vendors' firewall configurations.

## Deployment models

One portal with two modes. The tab at the top left switches between them [2].

| | Cloud mode | Edge mode |
|---|---|---|
| Switches and access points are managed by | The FortiGate on the site; the cloud manages the FortiGate | The cloud directly |
| FortiGate needed | Yes | No |
| Subscription | For the FortiGate only | For each switch and access point |
| Central configuration | Templates for FortiGates | For each device type |
| Reports, incidents, automation, API | Yes | Basic device analysis and logs only |
| Troubleshooting | Tools of the FortiGate | More tools for the device: spectrum analysis, packet capture, VLAN probe, iPerf, ping, command line |

Source: [2].

**Which one:**

- **Cloud mode** for a campus or branch with a FortiGate. It keeps the design of the
  [solution file](fortinet-campus-solution.md#overlay).
- **Edge mode** for sites without a FortiGate, such as shops behind another vendor's firewall. The
  policy between VLANs is then not Fortinet's.
- **Do not mix the modes on one site.** A switch has one manager at a time [3].

**When it is too small for a campus.** Templates for FortiGates cannot hold OSPF, BGP, RIP,
multicast, DNS servers, guest management or authentication objects [2]. Those are set on each
FortiGate. A campus with several clusters or with dynamic routing belongs on
[FortiManager](fortimanager.md).

## Platforms

Fortinet runs the platform; nothing is installed on the site.

| Region | Serves |
|---|---|
| Canada (*Global*) | All countries outside the other three |
| Europe, in Germany | Europe |
| Japan | Japan |
| United States | United States |

Source: [2].

- **Choose the region before the first device.** Logs and reports do not move to another region
  [2].
- **Certified** to ISO 27001 and SOC 2 [2].
- **Mainland China:** no region [2].

## Scale

| | Without subscription (*Basic*) | *Standard* |
|---|---|---|
| Edge mode: access points | 5 | No fixed limit |
| Edge mode: switches | 1 | No fixed limit |
| Edge mode: networks (sites) | 3 | One more for each subscribed device |

Source: [2].

**Supported devices** (26.4.a):

| Device | Condition |
|---|---|
| FortiGate | Up to the 4000 series [2]. The release notes limit it to models of up to two rack units [4]; see [Open items](#open-items) |
| FortiGate, zero-touch | Desktop and 1 RU models up to the 900 series [2] |
| FortiSwitch | FortiSwitchOS 7.0.3 or later [2] |
| FortiAP | All; version 6.0 or later recommended [2] |

- **Hold FortiGates on a release the templates know.** In 26.4.a these are FortiOS 7.4.13, 7.6.8 and
  8.0.2 [4]. FortiOS 8.0.3 is newer than that.

## Placement

| From the site to the cloud | Port |
|---|---|
| FortiGate, management | TCP 541 |
| FortiGate, logs | TCP 514 |
| FortiGate, portal | TCP 443 |
| FortiAP in Edge mode | TCP 443, UDP 514, 5246 and 5247 |
| FortiSwitch in Edge mode | TCP 443, 8443 |

Source: [2]. DNS must resolve Fortinet's host names. The address ranges differ by region and are in
the guide [2].

## Licensing

One subscription for each device, in a class set by the model. *Standard* includes one year of logs
[5].

| Device | Classes [5] | FortiCare Premium support |
|---|---|---|
| FortiGate | 30–40, 50–60, 70–80, 90–100, 200–300, 400–600, 700–2000, 3000–4000 series | Bought separately, and required [2] |
| FortiSwitch | 100 series in three classes by ports; 200–400; 500–900; 1000 and above | Included |
| FortiAP | One class for all models | Included |

- **Behind a FortiGate, switches and access points need no subscription** [5].
- **Each FortiGate of an HA cluster needs one** [2].
- **A FortiGate without a subscription works as *Basic***: remote access, 7 days of logs, one report,
  no templates and no backup [2]. It must install every new patch within 7 days, or it loses the
  cloud functions and its logs are no longer taken [2]. **Do not use Basic for a campus**, where a
  patch needs a planned window.
- **Expiry in Edge mode:** 60 days of grace. Then only 5 access points and 1 switch, chosen at random,
  stay connected to the service [2].
- **Access points with their own security functions** (*UTP*) need a further subscription [2].
- **What Basic lacks on access points:** more than two SSIDs, 802.11r, k and v, dynamic VLANs, Wi-Fi 7
  functions and all test tools [2].

## Zero-touch onboarding

1. **Register** the devices in the customer's FortiCloud account, by the key on the device or by one
   bulk key for an order (*FortiDeploy*) [2], [5].
2. **Choose the target** for each device in the portal: this platform, or a FortiManager. The new
   FortiGate asks the cloud and is sent there [2].
3. **Assign** a template and a firmware release [2].
4. The site connects the device to the internet.

- **Also for customers with FortiManager.** Since Nov. 2, 2026 this portal does the job of FortiZTP
  [4]. Enter the serial numbers of both units of a FortiManager cluster and its shared address
  [2].
- **A key works once** [2]. Keep the serial numbers in the inventory.
- **HA clusters:** register all units first and activate the cloud on the primary only [2].
- **An access point can be sent to an external controller** in the same way [2]. There is a known
  problem with this in 26.4.a (1292823) [4].

**Firmware profiles** set a target release and a time for a group of devices; they need *Standard*
[2]. A profile overrides the update settings on the FortiGate [2].

## Monitoring and troubleshooting

### Features

| Function | Cloud mode | Edge mode |
|---|---|---|
| Dashboards | Devices, traffic, applications, threats, SD-WAN | Access points, switches, clients |
| Map of devices | Yes | Yes |
| Reports | Several, scheduled | For access points and switches |
| Incidents and automatic actions | Yes, up to one hour of delay between actions | No |
| Configuration history | Backup, comparison, restore | Switches: backup and restore |
| Remote access | Pages of the FortiGate | Command line of the access point |

Source: [2].

### Data collection

Devices send logs and state to the cloud. Kept for 7 days, or one year with *Standard* [2]. For a
longer time or for logs on the site, use [FortiAnalyzer](fortimanager.md).

**Assistant.** The guide for 26.4.a describes none [2].

## Open items

- **Largest FortiGate**: the administration guide says up to the 4000 series, the release notes say up
  to two rack units, which leaves out the FG-3800G and larger [2], [4]. The price list has a
  class for the 3000 to 4000 series [5].
- **FortiOS 8.0.3 in templates**: not yet in the list of 26.4.a [4].
- **Interfaces of the former FortiEdge Cloud**: they keep working, and a move to new ones was announced
  for the fourth quarter of 2026 [2]. Check it before writing scripts for Edge mode.

## References

[1] "FortiManagement Cloud 26.4.a GUI Mapping Guide for Edge," Fortinet, Dec. 4, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/gui-mapping-guide-for-edge
    (accessed 2026-12-24). Verification: "Introduction"; "Accessing FortiManagement Cloud".

[2] "FortiManagement Cloud 26.4.a Administration Guide," Fortinet, Dec. 16, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/administration-guide (accessed
    2026-12-24). Verification: "Requirements"; "Regions"; "FortiGate subscriptions"; "Edge
    subscriptions"; "Port and access control information"; "Feature comparison by mode";
    "Provisioning" and "Provisioning Targets"; "Firmware Management"; "FortiGate Templates"
    ("Template limitations"); "Frequently Asked Questions"; "SD-WAN Overlay" and its
    prerequisites.

[3] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-guide (accessed
    2026-12-24). Verification: "Introduction" (switches per model); "Zero-touch management";
    "FortiLink with HTTPS"; "VLAN pruning"; "Determining the network topology"; "FortiLink mode
    over a layer-3 network" with "Limitations"; "FortiSwitch VLANs over VXLAN"; "FortiSwitch
    stacking"; "MCLAG requirements"; "Configuring inter-VLAN routing offload"; "Multitenancy and
    VDOMs"; "Configuring the FortiSwitch NAC settings" (LAN segments); "Dynamic access control
    lists"; "Using an 802.1X user group in firewall policies"; "Blocking intra-VLAN traffic";
    "FortiLink secure fabric" with "Requirements and limitations"; "FortiSwitch network access
    control"; "FortiSwitch security policies" (802.1X, monitor mode, MAC move, CoA, "Detailed
    deployment notes"); "Configuring the DHCP server access list"; "Configuring dynamic ARP
    inspection (DAI)"; "Configuring STP BPDU guard"; "Dynamic MAC address learning";
    "Quarantines"; "Configuring QoS with managed FortiSwitch units" with "Configuring a voice QoS
    policy"; "Voice device detection"; "Configuring LLDP-MED settings"; "Creating a device policy"
    (QoS policy); "Using automatic network detection and configuration"; "Logging and monitoring"
    (logs, mirroring, SNMP, sFlow, flow tracking, Internal Hubs monitor); "Diagnostics and tools".

[4] "FortiManagement Cloud 26.4.a Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/release-notes (accessed
    2026-12-24). Verification: "What's new" (FortiOS releases in templates); "FortiZTP transition
    to FortiManagement Cloud"; "Product integration and support" (two rack units); "Cloud Known
    Issues".

[5] "FortiManagement Cloud," data sheet, Fortinet, FMC-DAT-R02-20261005, Oct. 5, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortimanagement-cloud.pdf
    (accessed 2026-12-24). Verification: "Ordering Information" (classes per device and the note
    on devices behind a FortiGate); "Add-on Features" (FortiDeploy).

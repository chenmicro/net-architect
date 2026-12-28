# Fortinet

Hub for Fortinet. Series detail lives in the linked files. The two solutions, each with its business model:

- **Campus**: [fortinet-campus-solution.md](fortinet-campus-solution.md).
- **SD-WAN**, the enterprise WAN: [fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md).

| Domain | Device line | Operating system |
|---|---|---|
| Firewall, SD-WAN edge and hub, switch controller and WLAN controller | [FortiGate](fortigate.md), [FortiWiFi](fortigate.md#fortiwifi) | FortiOS |
| Access points | [FortiAP](campus-wlan.md) | FortiAP |
| Campus access, distribution and core | [FortiSwitch](campus-switch.md) 100 to 3000 series | FortiSwitchOS |
| Campus chassis | [FortiSwitch AX9000G](campus-switch.md#chassis-ladder) | FortiSwitch-AX9000-OS |
| Industrial | [FortiSwitch Rugged](campus-switch.md#industrial-ladder) | FortiSwitchOS |
| Central management | [FortiManager](fortimanager.md), also hosted as FortiManager Cloud | FortiManager |
| Logs and reports | [FortiAnalyzer](fortimanager.md) | FortiAnalyzer |
| Analysis of LAN, Wi-Fi and SD-WAN | [FortiAIOps](fortiaiops.md) | FortiAIOps |
| NAC | [FortiNAC-F](fortinac.md) | FortiNAC-OS |
| RADIUS server, certificates, guests | [FortiAuthenticator](fortiauthenticator.md) | FortiAuthenticator |
| Cloud management | [FortiManagement Cloud](fortimanagement-cloud.md), formerly FortiGate Cloud and FortiEdge Cloud | Fortinet's service |

## Sources and references

How this folder cites Fortinet documents. The library-wide rules (numbered citations,
verification paths, ordering by trust) are in
[docs/authoring.md](../../../docs/authoring.md#source-annotations); this section adds what is
specific to Fortinet.

### Reference format

Every entry gives the title as Fortinet writes it, "Fortinet" as publisher, the URL, the date
accessed, and a verification path naming the section or table that holds the fact.

- **Data sheets and ordering guides**: `"<Title>," data sheet, Fortinet, <document code>, <Month D,
  YYYY>. [Online]. Available: <PDF URL> (accessed <YYYY-MM-DD>). Verification: <section or table>.`
  The last page prints the document code, which ends in the date (FS-CAM-DAT-R21-20261215). The PDF
  address stays the same when Fortinet replaces the file, so the code tells which edition was read.
- **Guides, release notes and feature matrices** (docs.fortinet.com): the title with its software
  version, the date of the last entry in the change log, and the document page, not the PDF: the PDF
  address changes with each edition.
- **End-of-order dates**: see [Finding documents](#finding-documents); name the distributor as the
  publisher, never Fortinet.

### Trust order

1. The feature matrix and the release notes of the release, per model.
2. The administration guide of that release. FortiSwitch has two: the FortiSwitchOS administration
   guide for standalone switches and the FortiLink guide for managed ones. A function in one is not
   proof that it exists in the other mode.
3. The specification tables of the data sheet: ports, capacity, PoE budget, environment. They are the
   source for hardware.
4. The feature lists of the data sheet. They cover a whole family and say so: "Refer to the
   FortiSwitch Feature Matrix for details about the features supported by each FortiSwitch model" [1].
5. Ordering guides and product pages. They can lag: the ordering guide of September 2026 [2] still
   lists models that are off sale (see
   [Series on sale](campus-switch.md#series-on-sale)).

### Finding documents

| Need | Source |
|---|---|
| Models on sale and hardware | Data sheet PDFs, linked from the product pages on fortinet.com |
| Functions per model | "FortiSwitchOS Feature Matrix" of the release, on the FortiSwitch page of docs.fortinet.com |
| SD-WAN and overlay design | "SD-WAN / SD-Branch Architecture" guides, one for enterprises (7.6) and one for service providers (8.0). The second is newer and goes deeper into routing; it applies to enterprises too |
| Switches and access points per FortiGate | The Maximum Values Table on docs.fortinet.com, by release and model; it is newer than some data sheets. Open it in a normal browser: the site blocks headless ones. The data sheet for tunnel mode |
| Licences and part numbers | Ordering guides on fortinet.com, and "Ordering Information" in the data sheet |
| Defaults of a setting | "CLI Reference" of the FortiOS release, one page per command; the guides often leave the default out |
| End of order and end of support | "Product Life Cycle" on support.fortinet.com; needs a login |

Only the life cycle list needs a login.

1. **Which releases work together**: "Product integration and support" in the release notes of the server product
   (FortiNAC-F, FortiAuthenticator), not in those of FortiOS.
2. **Document pages**: `https://docs.fortinet.com/product/<product>/<version>` lists the documents of a
   version with the release number in each link. The newest release of each document differs, so open the
   list first. The page is static HTML and readable with `curl` or `mcp-server-fetch`.
3. **PDF of a guide**: the document page holds the address of its PDF, on
   `fortinetweb.s3.amazonaws.com`. Convert it with `pdftotext -layout`.
4. **Feature matrix**: the PDF draws its marks as symbols that `pdftotext` drops, so an empty cell in
   the text can be a supported feature. Read the page as an image. A **check mark** means standalone
   mode only; a **chain link** means standalone and managed. In the "Security Fabric" part, the chain
   link means managed only. The notes at the end hold the limits per model.
5. **End-of-order dates without a login**: two Japanese distributors publish lists with the date per
   model, Networld [3] and CTC System Products [4]. Each covers the models that it sells, so a
   missing model proves nothing.

## Software versions

| Software | Release checked | Date |
|---|---|---|
| FortiOS | 8.0.3 [5] | Dec. 24, 2026 |
| FortiAP | 8.0.1 [6]; 7.6.5 for the models without 8.0 firmware [7] | Dec. 24, 2026 |
| FortiSwitchOS | 8.0.2 [8] | Dec. 24, 2026 |
| FortiSwitch-AX9000-OS | 1.1.3 [9] | Dec. 24, 2026 |
| FortiManager, FortiAnalyzer | 8.0.3 [10], [11] | Dec. 24, 2026 |
| FortiAIOps | 3.6.1 [12] | Dec. 24, 2026 |
| FortiManagement Cloud | 26.4.a [13] | Dec. 24, 2026 |

FortiSwitchOS and FortiOS have separate release numbers. The FortiLink release notes for FortiOS 8.0.1
send the reader to the FortiLink compatibility table for the pairs that work together [14]; check it
before an upgrade. Upgrade the FortiGate first, then the switches [14].

## Managed or standalone

Every FortiSwitch model runs in one of two modes, and the mode decides its functions:

| Mode | Managed by | Routing |
|---|---|---|
| Managed (FortiLink) | A FortiGate; the switch acts as an extension of the firewall [1] | The FortiGate routes; the switch has static routes, and the 1000 to 3000 series can take over routing between VLANs [15] |
| Standalone | The switch itself, FortiManagement Cloud [1] or FortiSwitchNMS [15] | The switch routes; dynamic routing needs the Advanced Features licence [2] |

- The two modes do not have the same functions. The per-series tables are in
  [campus-switch.md](campus-switch.md).
- A standalone switch needs a FortiManagement Cloud licence to be managed from the cloud. A switch behind a
  FortiGate that FortiManagement Cloud manages needs none [1].

## References

[1] "FortiSwitch Secure Campus," data sheet, Fortinet, FS-CAM-DAT-R21-20261215, Dec. 15, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiswitch-campus-series.pdf
    (accessed 2026-12-24). Verification: "Product Offerings"; "Features" (reference to the feature
    matrix; FortiLink stacking); "Specifications" per model; "Ordering Information" (MACsec per
    model; licences and the footnote on the cloud licence).

[2] "FortiSwitch," ordering guide, Fortinet, FSW-OG-R24-20260921, Sep. 21, 2026. [Online].
    Available: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-fortiswitch.pdf
    (accessed 2026-12-24). Verification: model overview tables; "Order Information"; "Add-on
    Licenses" and its footnote on the Advanced Switching license.

[3] "Fortinet hardware end of support information" (in Japanese), Networld Corporation, Sep. 1,
    2026. [Online]. Available:
    https://www.networld.co.jp/product_file/file/fortinet_download_sup_20260901.pdf (accessed
    2026-12-24). Verification: section "FortiSwitch"; columns end of sale, end of maintenance
    sale, end of support, successor. The mark for "undecided" means no date.

[4] "Fortinet products: list of end-of-sale and end-of-support dates" (in Japanese), CTC System
    Products Corporation, updated Nov. 17, 2026. [Online]. Available:
    https://www.ctcsp.co.jp/dcms_media/other/Fortinet_HW_EOSL.pdf (accessed 2026-12-24).
    Verification: section "FortiSwitch"; columns end of sale, last renewal, end of support,
    successor.

[5] "FortiOS 8.0.3 Release Notes," Fortinet, Dec. 21, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/fortios-release-notes (accessed
    2026-12-24). Verification: "Supported models"; "Special notices" (agentless VPN, 2 GB RAM
    models, WiFi controller support).

[6] "FortiAP 8.0.1 Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiap-release-notes (accessed 2026-12-24).
    Verification: "Supported models"; "New features or enhancements"; "Special notices" (4k-page
    flash); "Product integration support".

[7] "FortiAP 7.6.5 Release Notes," Fortinet, Dec. 3, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiap/7.6.5/fortiap-release-notes (accessed 2026-12-24).
    Verification: "Supported models"; "New features or enhancements" (1222620, PoE output of the
    FAP-23JK); "Product integration support".

[8] "FortiSwitchOS 8.0.2 Release Notes," Fortinet, Dec. 7, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-release-notes (accessed
    2026-12-24). Verification: "Supported models".

[9] "FortiSwitch-AX9000-OS 1.1.3 Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch-ax-chassis/1.1.3/fortiswitch-ax9000-os-release-notes
    (accessed 2026-12-24). Verification: "What's new"; "Supported features for FortiLink";
    "Upgrading from version 1.1.2 or earlier"; "Product integration and support" (FortiOS).

[10] "FortiManager 8.0.3 Release Notes," Fortinet, Dec. 17, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/release-notes (accessed 2026-12-24).
    Verification: "Special Notices" (FortiAnalyzer features, Azure, FortiCare, Security Fabric
    root, backup password); "Product Integration and Support" (FortiOS, virtualization, note under
    "Feature support"); "Known issues" by number; Appendix A (ports).

[11] "FortiAnalyzer 8.0.3 Administration Guide," Fortinet, Dec. 18, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortianalyzer/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Operation modes"; "FortiAnalyzer Fabric"; "Log encryption";
    "FortiView monitors" (WiFi); "Predefined basic alert handlers"; "FortiAI" (license, agents,
    data privacy); "High Availability" and "Geo-redundant HA".

[12] "FortiAIOps 3.6.1 Release Notes," Fortinet, Dec. 10, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortiaiops/3.6.1/release-notes (accessed 2026-12-24).
    Verification: "About FortiAIOps 3.6.1"; "Supported Hardware and Software" (software, device
    counts, "VM Sizing Guidelines"); "Recommendations and Special Notes"; "Fixed Issues"; "Known
    Issues".

[13] "FortiManagement Cloud 26.4.a Release Notes," Fortinet, Dec. 15, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanagement-cloud/26.4.a/release-notes (accessed
    2026-12-24). Verification: "What's new" (FortiOS releases in templates); "FortiZTP transition
    to FortiManagement Cloud"; "Product integration and support" (two rack units); "Cloud Known
    Issues".

[14] "FortiSwitchOS 8.0.1 FortiLink Release Notes (FortiOS 8.0.1)," Fortinet, Oct. 9, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-release-notes (accessed
    2026-12-24). Verification: "Introduction"; "Upgrade information".

[15] "FortiSwitchOS Feature Matrix," release 8.0.2, Fortinet, PDF dated Dec. 21, 2026. [Online].
    Available: https://docs.fortinet.com/document/fortiswitch/8.0.2/fortiswitchos-feature-matrix
    (accessed 2026-12-24). Verification: the row named in the text; "Layer 3: Requires Advanced
    Features License"; notes 5 (split ports), 6 (MACsec), 7 (access VLANs), 15 (DHCP snooping), 16
    (ACL in FortiLink mode), 19 (routing offload), 20 and 28 (HSR, PRP, MRP), 22 (PoE power) and
    23 (IGMP snooping). A check mark is standalone only, a chain link standalone and managed;
    "802.1X: RadSec (IPv4)"; "MACsec" rows; "FortiLink encryption"; DHCP snooping, ARP inspection
    and source guard rows; "Quality of Service" rows and note 18 (single QoS map); "sFlow", "Flow
    export"; "TDR".

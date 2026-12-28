# FortiGate

**Scope: FortiGate models on sale as campus and branch firewall, SD-WAN edge, switch controller and
WLAN controller, checked Dec. 26, 2026, FortiOS 8.0.3.** The file covers the models, their limits,
ports, performance, and the SD-WAN functions of the device. The SD-WAN as a whole is in
[fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md). Out of scope: FortiGate Rugged, virtual
FortiGates, the 6000F and 7000F series for data centers, and firewall policy design. The access points
are in [campus-wlan.md](campus-wlan.md), the switches in [campus-switch.md](campus-switch.md), other
product lines in the [Fortinet hub](fortinet.md).

**Read this first: in a Fortinet campus the FortiGate is three things at once**: the firewall, the
controller of the switches (FortiLink) and the controller of the access points. The model has to
satisfy three limits: switches, access points and inspected throughput. The smallest model that meets
one of them often misses another.

## Series on sale

A series is on sale when Fortinet has a current data sheet for it and no end-of-order date has passed.
Odd numbers (FG-201G next to FG-200G) are the same model with a disk for logs.

| Class | On sale |
|---|---|
| Desktop | FG-30G, FG-40F, FG-50G, FG-60F, FG-70G, FG-80F, FG-90G |
| 1 RU | FG-120G, FG-200G, FG-400F, FG-400G, FG-700G, FG-900G |
| 2 RU | FG-1800F, FG-2600F, FG-3000F, FG-3000G, FG-3200F, FG-3500F, FG-3500G, FG-3700F |
| 3 and 4 RU | FG-3800G, FG-4200F, FG-4400F, FG-4800F |

- **End of order announced**: the FG-60F and FG-61F on Jan. 13, 2027, replaced by the FG-50G and
  FG-51G [1]. The replacement controls fewer devices: 16 switches in place of 24, and 16 access
  points in place of 64 [2]. For a site that uses the FG-60F as a controller, take the FG-70G.
- **FG-1200G**: not a choice yet. Fortinet has only a brochure with target figures [3], and
  FortiOS 8.0.3 does not support it [4].
- **E series**: the FG-600E, 2200E, 2500E and 3300E have end-of-order dates in January and February
  2027 [1]. Do not start a design on them.

**Off sale since 2025:**

| Models | End of order | Replacement |
|---|---|---|
| FG-3400E, 3401E | Apr. 16, 2025 | FG-3000F, 3001F |
| FG-2000E | May 2, 2025 | FG-1801F |
| FG-200E, 201E | Oct. 13, 2025 | FG-200G, 201G |
| FG-400E, 401E | Oct. 13, 2025 | FG-400F, 401F |
| FG-200F, 201F | Mar. 1, 2026 | FG-200G, 201G |
| FG-100F, 101F | Apr. 16, 2026 | FG-120G, 121G |
| FG-600F, 601F | May 1, 2026 | FG-700G, 701G |
| FG-70F | May 15 or 17, 2026: the lists differ | FG-70G |
| FG-1101E | July 30, 2026 | FG-1001F, itself off sale |
| FG-1100E | Sep. 13, 2026 | FG-1000F, itself off sale |
| FG-1000F, 1001F | Oct. 13, 2026 | FG-1800F, 1801F |

Sources: [5], [1]. Support ends five years after the end of order [5], [1]. FortiOS
8.0.3 still runs on all of them [4].

## Generations

| Generation | Letter | Processors | Models here |
|---|---|---|---|
| Older desktops | F | SoC4 with NP6XLite | FG-40F, 60F, 80F |
| Newer desktops and small racks | G | SoC5 with NP7Lite, except the FG-30G (SoC4) and FG-200G (NP7Lite without SoC5) | FG-30G to 200G |
| Large | F and G | NP7, one to sixteen | FG-400F and above |

Processors are from [6]. **Prefer G where both exist:** the FG-90G has nearly four times the tunnel
throughput of the FG-80F, and the G models shape traffic in hardware on VLAN interfaces too.

## Reading a model name

**FG-121G-POE:** *FG* FortiGate, *FWF* with Wi-Fi; *12* size; last digit *0* without, *1* with a disk
for logs; *G* generation; then the variant (POE, 5G, DSL, SFP, BYPASS, DC). The size does not rank the
throughput; see [Performance](#performance).

## Software modes

**One operating system, FortiOS, in every role.** There is no separate SD-WAN image. What differs is
who holds the configuration:

| Mode | Use | Change of mode |
|---|---|---|
| Standalone | One site | — |
| Managed by FortiManager | Every network of several sites | The FortiGate keeps its configuration, which FortiManager imports [7] |
| Managed by FortiManagement Cloud | Few small sites | — |

**Virtual domains (VDOMs)** divide a FortiGate into separate firewalls. For the segments of an SD-WAN
use VRFs, which Fortinet names as the simpler way [8]. Numbers are under [Routing
plane](#routing-plane).

**Two WAN ports, ready to use:** models with two WAN ports start with an SD-WAN over both, DHCP and a
check of two internet addresses, from FortiOS 7.6.5 [8]. Delete the default policy before a
template is installed, or the installation fails [7].

## Controller limits

Switches and access points per FortiGate. For a cluster, count one unit: the second one takes over the
same devices. The switch numbers hold for FortiOS 8.0.3 [2], the split of the access points is from
the data sheets.

| Model | FortiSwitch | FortiAP, all / tunnel mode |
|---|---|---|
| FG-30G | 8 | 16 / 8 [9] |
| FG-40F | 8 | 16 / 8 [10] |
| FG-50G | 16 ‡ | 16 / 8 [11] |
| FG-60F | 24 | 64 / 32 [12] |
| FG-70G | 24 | 96 / 48 [13] |
| FG-80F | 24 | 96 / 48 [14] |
| FG-90G | 24 | 128 / 64 [15] |
| FG-120G | 48, or 32 before FortiOS 7.6.1 | 128 / 64 [16] |
| FG-200G | 96 ‡ | 256 / 128 [17] |
| FG-400F | 96, or 72 before FortiOS 7.6.1 | 512 / 256 [18] |
| FG-400G | **48** ‡ | 512 / 256 [19] |
| FG-700G | 128 | 1,024 / 512 [20] |
| FG-900G | 196, or 96 before FortiOS 7.6.1 | 2,048 / 1,024 [21] |
| FG-1800F | 196 | 4,096 / 2,048 [22] |
| FG-2600F | 300 | 4,096 / 2,048 [23] |
| FG-3000F, FG-3000G | 300 | 4,096 / 2,048 [24], [25] |
| FG-3200F, FG-3700F | 300 | 4,096 / 2,048 [26], [27] |
| FG-3500F, FG-3500G | 300 | 4,096 / 2,048 [28], [29] |
| FG-3800G | 300 | 4,096 ‡ / 2,048 [2], [30] |
| FG-4200F | 300 | 8,192 / 4,096 [31] |
| FG-4400F, FG-4800F | 300 | 8,192 / 4,096 [32], [33] |

- **300 switches is the ceiling** of every FortiGate. A larger campus needs several FortiGates, so
  plan the split by building or zone early.
- **Tunnel or bridge mode** decides which access point limit applies; see
  [campus-wlan.md](campus-wlan.md#access-controllers).
- **‡ The data sheet differs.** The table takes the limits built into FortiOS 8.0.3 [2]:

| Model | FortiOS 8.0.3 | Data sheet | Consequence |
|---|---|---|---|
| FG-50G | 16 switches, as in the FortiLink guide [34] | 8 [11] | Needs a current release |
| FG-200G | 96 switches, as in the FortiLink guide [34] | 64 [17] | Needs a current release |
| FG-400G | **48 switches** | 96 [19] | **Half of the older FG-400F.** Ask Fortinet before ordering one as a switch controller |
| FG-3800G | 4,096 access points | 8,192 [30] | Plan with 4,096, half of them in tunnel mode |

- **Not in the FortiLink list**: the FG-30G, FG-400G and FG-700G [35]. Their data sheets give a
  number of switches, and so does the Maximum Values Table for FortiOS 8.0.3: 8, 48 and 128 [2].
  The notes say that a new model may lack FortiLink support, so ask Fortinet before ordering.

## Hardware

Ports without the management and console ports. "FortiLink" = the ports set up for switches by
default.

| Model | Processor | Ports | Power supply | Max W |
|---|---|---|---|---|
| FG-30G | SoC4 | 4 × GE RJ45, 1 for FortiLink | One adapter | 9 [9] |
| FG-40F | SoC4, NP6XLite | 5 × GE RJ45, 1 for FortiLink | One adapter | 9 [10], [6] |
| FG-50G | SoC5, NP7Lite | 5 × GE RJ45, 1 for FortiLink | One adapter | 9 [11], [6] |
| FG-60F | SoC4, NP6XLite | 10 × GE RJ45, 2 for FortiLink | One adapter | 19 [12], [6] |
| FG-70G | SoC5, NP7Lite | 10 × GE RJ45, 2 for FortiLink | One adapter | 14 [13], [6] |
| FG-80F | SoC4, NP6XLite | 8 × GE RJ45, 2 for FortiLink; 2 × GE RJ45 or SFP | One adapter, second optional | 17 [14], [6] |
| FG-90G | SoC5, NP7Lite | 8 × GE RJ45; 2 × 10GE RJ45 or SFP+ | One adapter, second optional | 24 [15], [6] |
| FG-120G | SoC5, NP7Lite | 16 × GE RJ45, 8 × GE SFP, 4 × 10GE SFP+ for FortiLink | Two, built in | 47 [16], [6] |
| FG-200G | NP7Lite | 8 × GE RJ45, 8 × 5GE RJ45, 4 × GE SFP, 8 × 10GE SFP+ | Two, built in | 176 [17], [6] |
| FG-400F | NP7 | 16 × GE RJ45, 8 × GE SFP, 8 × 10GE SFP+ | Two, hot swappable | 197 [18], [6] |
| FG-400G | NP7 | 8 × 5GE RJ45, 16 × GE SFP, 4 × 10GE SFP+, 4 × 25GE SFP28 | Two, built in | 295 [19], [6] |
| FG-700G | NP7 | 8 × 5GE RJ45, 16 × GE SFP, 4 × 10GE SFP+, 4 × 25GE SFP28 | Two, built in | 295 [20], [6] |
| FG-900G | NP7 | 16 × GE RJ45, 8 × GE SFP, 4 × 10GE SFP+, 4 × 25GE SFP28 | Two, hot swappable | 323 [21], [6] |
| FG-1800F | NP7 | 16 × GE RJ45, 8 × GE SFP, 12 × 25GE SFP28, 4 × 100GE QSFP28 | Two, hot swappable | 463 [22], [6] |
| FG-2600F | NP7 | 16 × 10GE RJ45, 16 × 25GE SFP28, 4 × 100GE QSFP28 | Two, hot swappable | 514 [23], [6] |
| FG-3000F | 2 × NP7 | 16 × 10GE RJ45, 16 × 25GE SFP28, 6 × 100GE QSFP28 | Two, hot swappable | 690 [24], [6] |
| FG-3000G | 2 × NP7 | 16 × 10GE RJ45, 16 × 25GE SFP28, 6 × 100GE QSFP28 | 2+2, hot swappable | 828 [25], [6] |
| FG-3200F | 2 × NP7 | 14 × 25GE or faster (10 at 50GE), 4 × 400GE QSFP-DD | Two, hot swappable | 870 [26], [6] |
| FG-3500F | 3 × NP7 | 32 × 25GE SFP28, 6 × 100GE QSFP28 | Two, hot swappable | 1,181 [28], [6] |
| FG-3500G | 3 × NP7 | 30 × 25GE SFP28, 4 × 100GE QSFP28, 2 × 400GE QSFP-DD | Two, hot swappable | 993 [29], [6] |
| FG-3700F | 3 × NP7 | 22 × 25GE or faster (18 at 50GE), 4 × 400GE QSFP-DD | Two, hot swappable | 1,150 [27], [6] |
| FG-3800G | 5 × NP7 | 18 × 50GE SFP56, 6 × 200GE QSFP56, 4 × 400GE QSFP-DD | 2+2, hot swappable | 1,950 [30], [6] |
| FG-4200F | 4 × NP7 | 16 × 25GE SFP28, 8 × 100GE QSFP28 | Two, hot swappable | 1,306 [31], [6] |
| FG-4400F | 6 × NP7 | 16 × 25GE SFP28, 12 × 100GE QSFP28 | 2+2, hot swappable | 1,881 [32], [6] |
| FG-4800F | 16 × NP7 | 8 × 50GE SFP56, 12 × 200GE QSFP56, 8 × 400GE QSFP-DD | 2+2, hot swappable | 1,938 [33], [6] |

- **Max W** is that of the base series, with the disk where it draws more. Variants with PoE or a
  modem draw more.
- **Ports for high availability** and the auxiliary ports of the largest models are left out, except
  on the FG-3000F, where 2 of the 16 SFP28 ports are for it [24].
- **FG-200G and FG-120G as the core of a small campus**: 10GE SFP+ is their fastest port. A 25GE
  uplink from a 600F switch needs an FG-400G or larger.
- **FG-700G**: one table of its data sheet calls the copper ports GE; the ordering table and the
  hardware guide give 5GE [20], [6].

### Variants

| Variant | Models |
|---|---|
| PoE, 30 W per port | FG-50G-SFP-POE, FG-51G-SFP-POE (60 W in total) [11]; FG-70G-POE, FG-71G-POE (4 ports, 60 W) [13]; FG-80F-POE, FG-81F-POE (8 ports, 96 W) [14] |
| 5G or LTE modem | FG-50G-5G, FG-51G-5G [11]; FG-40F-3G4G [10] |
| DSL | FG-50G-DSL [11]; FG-80F-DSL [14] |
| Fibre WAN | FG-50G-SFP [11] |
| DC power | FG-400F, 900G, 1800F, 2600F, 3000F, 3800G, 4200F, 4400F and 4800F series [18], [21], [22], [23], [24], [30], [31], [32], [33] |

A PoE FortiGate can feed the access points of a very small branch without a switch: 60 W run two 30 W
access points. Models that need 802.3bt for full function are not a match; see
[campus-wlan.md](campus-wlan.md#access-points).

### Cellular

- **Built in:** the FG-50G-5G and FG-40F-3G4G ([Variants](#variants)). Only for places where the
  FortiGate itself has good reception.
- **FortiExtender** for all others: a unit of its own, connected by cable and placed where the signal
  is good. It becomes a member of the SD-WAN [8]. Bands and categories differ by region and are in
  its data sheet.

### Virtual

Virtual FortiGates run on VMware, KVM, Hyper-V, Xen and Nutanix, and in AWS, Azure, Google Cloud,
Oracle and Alibaba [36]. Use them as hub or branch in a public cloud. Sizes were not studied.

### FortiWiFi

A FortiWiFi is a desktop FortiGate with Wi-Fi radios. On sale: FWF-30G, 50G and 70G with their
variants, and the FWF-80F-2R. The FWF-40F and FWF-60F have been off sale since May 1, 2026 [5].

**The radios are Wi-Fi 6 at most**, 2×2, with 574 Mbps at 2.4 GHz and 1,201 Mbps at 5 GHz on the
FWF-50G [11]. There is no 6 GHz. Use a FortiWiFi for a single room or a home office, and a
FortiGate with FortiAPs for anything larger.

## Performance

Gbps from the data sheets, best case. Firewall = UDP packets of 1518 / 512 / 64 bytes. NGFW =
firewall, IPS and application control. Threat protection adds malware protection. Both use Fortinet's
enterprise traffic mix with logging on.

| Model | Firewall | IPsec VPN | NGFW | Threat protection | Sessions, million |
|---|---|---|---|---|---|
| FG-30G | 4 / 4 / 3.9 | 3.5 | 0.57 | 0.5 | 0.6 [9] |
| FG-40F | 5 / 5 / 5 | 4.4 | 0.8 | 0.6 | 0.7 [10] |
| FG-50G | 5 / 5 / 4 | 4.5 | 1.25 | 1.1 | 0.72 [11] |
| FG-60F | 10 / 10 / 6 | 6.5 | 1 | 0.7 | 0.7 [12] |
| FG-70G | 10 / 10 / 10 | 7.1 | 1.5 | 1.3 | 1.4 [13] |
| FG-80F | 10 / 10 / 7 | 6.5 | 1 | 0.9 | 1.5 [14] |
| FG-90G | 28 / 28 / 27.9 | 25 | 2.5 | 2.2 | 3 [15] |
| FG-120G | 39 / 39 / 28 | 35 | 3.1 | 2.8 | 3 [16] |
| FG-200G | 39 / 39 / 26.5 | 36 | 7 | 6 | 11 [17] |
| FG-400F | 79.5 / 78.5 / 70 | 55 | 10 | 9 | 7.8 [18] |
| FG-400G | 164 / 164 / 145 | 55 | 14 | 13 | 28 [19] |
| FG-700G | 164 / 163 / 145 | 55 | 29 | 26 | 28 [20] |
| FG-900G | 164 / 163 / 153 | 55 | 31 | 30 | 28 [21] |
| FG-1800F | 198 / 197 / 140 | 55 | 17 | 15 | 12 [22] |
| FG-2600F | 198 / 196 / 140 | 55 | 27 | 25 | 24 [23] |
| FG-3000F | 397 / 389 / 221 | 105 | 34 | 33 | 70 [24] |
| FG-3000G | 397 / 394 / 234 | 105 | 85 | 80 | 88 [25] |
| FG-3200F | 387 / 385 / 178.5 | 105 | 47 | 45 | 70 [26] |
| FG-3500F | 595 / 590 / 420 | 165 | 65 | 63 | 140 [28] |
| FG-3500G | 595 / 590 / 420 | 163 | 115 | 105 | 179 [29] |
| FG-3700F | 589 / 589 / 420 | 160 | 80 | 75 | 140 [27] |
| FG-3800G | 795 / 793 / 453 | 210 | 210 | 200 | 200 [30] |
| FG-4200F | 800 / 788 / 400 | 210 | 47 | 45 | 210 [31] |
| FG-4400F | 1,150 / 1,140 / 500 | 310 | 82 | 75 | 210 [32] |
| FG-4800F | 3,100 / 3,100 / 930 | 800 | 77 | 75 | 280 [33] |

- **Size on threat protection**, not on firewall throughput, for all traffic that will be inspected.
- **The model number does not rank inspection.** The FG-700G and FG-900G inspect more than the
  FG-1800F and FG-2600F, and the FG-3000G more than the FG-4800F. The larger F models win on ports,
  sessions with the Hyperscale licence, and access points.
- **The usual trap in a campus**: controller limits grow faster than inspection. An FG-1800F controls
  4,096 access points but inspects 15 Gbps, less than 4 Mbps for each of them.

- **IPsec VPN** is measured with packets of 512 bytes, by the data sheets, and AES-256 with SHA-256
  [36]. Fortinet gives **no figure for SD-WAN**, and none for tunnel and inspection together. For a
  branch take the lower of the two columns; for a hub that does not inspect take the IPsec column.
- **No licence caps the throughput** [36].

**With TLS inspection**, Gbps, IPS on, average of HTTPS sessions:

| Model | TLS | Model | TLS | Model | TLS |
|---|---|---|---|---|---|
| FG-30G | 0.4 [9] | FG-400F | 8 [18] | FG-3200F | 29 [26] |
| FG-40F | 0.31 [10] | FG-400G | 11.5 [19] | FG-3500F | 63 [28] |
| FG-50G | 1.3 [11] | FG-700G | 14 [20] | FG-3500G | 112 [29] |
| FG-60F | 0.63 [12] | FG-900G | 16.7 [21] | FG-3700F | 55 [27] |
| FG-70G | 1.4 [13] | FG-1800F | 12 [22] | FG-3800G | 120 [30] |
| FG-80F | 0.715 [14] | FG-2600F | 20 [23] | FG-4200F | 50 [31] |
| FG-90G | 2.6 [15] | FG-3000F | 29 [24] | FG-4400F | 86 [32] |
| FG-120G | 3 [16] | FG-3000G | 75 [25] | FG-4800F | 63 [33] |
| FG-200G | 7 [17] | | | | |

## Scale

What a FortiGate can hold as an SD-WAN edge or hub. The controller limits for switches and access
points are [above](#controller-limits).

### Data plane

*Dial-up* = tunnels that others open toward this device ("client-to-gateway" in the data sheet); the
branches of an SD-WAN come to a hub this way. *Fixed* = tunnels between two named gateways; a branch
toward its hubs.

| Model | SD-WAN tunnels as hub (dial-up) | Fixed tunnels | Sessions, million | New sessions a second |
|---|---|---|---|---|
| FG-30G | 250 | 200 | 0.6 | 30,000 [9] |
| FG-40F | 250 | 200 | 0.7 | 35,000 [10] |
| FG-50G | 250 | 200 | 0.72 | 85,000 [11] |
| FG-60F | 500 | 200 | 0.7 | 35,000 [12] |
| FG-70G | 500 | 200 | 1.4 | 100,000 [13] |
| FG-80F | 2,500 | 200 | 1.5 | 45,000 [14] |
| FG-90G | 2,500 | 200 | 3 | 124,000 [15] |
| FG-120G | 16,000 | 2,000 | 3 | 140,000 [16] |
| FG-200G | 16,000 | 2,000 | 11 | 400,000 [17] |
| FG-400F | 50,000 | 2,000 | 7.8 | 500,000 [18] |
| FG-400G | 50,000 | 2,000 | 28 | 580,000 [19] |
| FG-700G | 50,000 | 2,000 | 28 | 700,000 [20] |
| FG-900G | 50,000 | 2,000 | 28 | 720,000 [21] |
| FG-1800F | 100,000 | 20,000 | 12, or 40 ◊ | 750,000, or 2 million ◊ [22] |
| FG-2600F | 100,000 | 20,000 | 24, or 40 ◊ | 1 million, or 2 million ◊ [23] |
| FG-3000F | 200,000 | 40,000 | 70, or 230 ◊ | 870,000, or 3 million ◊ [24] |
| FG-3000G | 200,000 | 40,000 | 88, or 230 ◊ | 1.1 million, or 3 million ◊ [25] |
| FG-3200F | 200,000 | 40,000 | 70 | 800,000 [26] |
| FG-3500F | 200,000 | 40,000 | 140, or 348 ◊ | 1 million, or 5 million ◊ [28] |
| FG-3500G | 200,000 | 40,000 | 179 | 1.1 million [29] |
| FG-3700F | 200,000 | 40,000 | 140 | 930,000 [27] |
| FG-3800G | 200,000 | 40,000 | 200, or 450 ◊ | 1.11 million, or 7 million ◊ [30] |
| FG-4200F | 200,000 | 40,000 | 210, or 450 ◊ | 1 million, or 7 million ◊ [31] |
| FG-4400F | 200,000 | 40,000 | 210, or 700 ◊ | 1 million, or 10 million ◊ [32] |
| FG-4800F | 200,000 | 40,000 | 280, or 1,800 ◊ | 915,000, or 25 million ◊ [33] |

◊ With the Hyperscale licence. It is made for carriers and data centers; do not plan an SD-WAN hub on
it.

- **SD-WAN tunnels have no limit of their own in the data sheets.** The ordering guide for SD-WAN
  describes the hubs by the dial-up number [36].
- **Shortcuts count too:** a branch with direct tunnels to 50 others over two links can hold 100 more.
  On an FG-30G to FG-50G keep shortcuts to a few partners.
- **Forwarding table:** no separate number is published; see the next section.

### Routing plane

| | Value | Holds for |
|---|---|---|
| BGP peers, whole device | 1,000 [2] | FG-30G to FG-900G |
| | 5,000 [2] | FG-1800F, FG-2600F |
| | 13,000 [2] | FG-3000F and above |
| BGP EVPN peers | Not used by the SD-WAN, whose segments travel as VPNv4 routes [37] | — |
| Routes | No fixed limit for learned routes; the memory of the model decides [38] | All models |
| VRFs | 512 for each virtual domain, from FortiOS 7.6.1 [37]; 12,800 in BGP for the whole device [2] | All models |
| Virtual domains, included / maximum | None on the FG-30G; 10 / 10 up to the FG-120G; 10 / 25 on the FG-200G and FG-400F; 10 / 50 on the FG-400G, 700G and 900G; 10 / 250 on the FG-1800F; 10 / 500 from the FG-2600F | Data sheets [9], [16], [17], [18], [21], [22], [23] |

- **One peer for each branch** at a hub, with *BGP on loopback* ([WAN
  routing](fortinet-sd-wan-solution.md#wan-routing)); one for each tunnel with the older *BGP per
  overlay*.
- **Built-in limits, not a promise of performance,** as Fortinet says of the table [2].
- **Open: do branches that call in count?** The limit is one of the configuration table for
  neighbours; branches come in by a range of addresses and are not entered there. The same question in
  Fortinet's forum has no answer [39]. Plan as if they count.
- **1,000 branches for each address range:** `max-neighbor-num` of a `neighbor-range` goes from 1 to
  1,000 [40]. A hub with more branches needs several ranges. Set the value yourself: the
  default is 0, and Fortinet names that as a cause when branches do not come up [41].
- **Clients as route reflector:** the same limit. *Dynamic BGP* removes the reflected routes, not the
  peers.
- **When memory runs short,** the FortiGate goes into *conserve mode* and restricts its functions
  [38]. Do not load a full internet table on a small model; summarize the routes to the branches.

### SD-WAN objects

The same on every model, for each virtual domain [2]: 512 members, 1,024 zones, 4,000 health
checks, 4,000 rules. None of them limits a design.

### Roles

The roles are those of [network-design.md](../../scenarios/network-design.md#wan-edge-groups). *Sites*
= dial-up tunnels ÷ 2, for branches with two links, one tunnel over each.

| Models | Branch | Hub | Regional hub | Sites by tunnels | Sites by BGP peers | What decides |
|---|---|---|---|---|---|---|
| FG-30G, 40F, 50G | Yes, up to about 0.5 to 1 Gbps with inspection | No | No | 125 | — | Throughput with inspection; 2 GB of memory on the FG-40F and 50G |
| FG-60F, 70G | Yes | No | No | 250 | — | Throughput with inspection |
| FG-80F, 90G | Yes | Only a small network without inspection at the hub: FG-90G | No | 1,250 | 1,000 | Throughput: an FG-90G inspects 2.2 Gbps |
| FG-120G, 200G | Large branch, campus | Yes, up to about 200 branches | No | 8,000 | 1,000 | Throughput |
| FG-400F, 400G, 700G, 900G | Campus | **Yes** | Yes, the 700G and 900G if they inspect | 25,000 | **1,000** | IPsec at 55 Gbps on all four, or BGP peers, whichever comes first |
| FG-1800F, 2600F | — | **Many small branches:** more than 1,000 sites with little traffic each | Yes, without much inspection | 50,000 | 5,000 | IPsec, the same 55 Gbps as an FG-900G |
| FG-3000F and above | — | Large networks | **Yes** | 100,000 | 13,000 | BGP peers, or throughput |

- **Fortinet's own split:** its ordering guide lists the FG-30G to FG-200G as branches and the FG-400G
  and above as hubs [36]. The FG-120G and FG-200G as hubs of small networks are this file's
  judgement, from the tables above.
- **Route reflector:** not a separate device in this solution. The hub does it.

## Feature gates

Only what differs between the models:

| Function | FG-30G | FG-40F, 60F | FG-50G | FG-80F | FG-70G, 90G | FG-120G, 200G | FG-400F and above |
|---|---|---|---|---|---|---|---|
| SD-WAN, ADVPN, BGP, VRFs [8] | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Virtual domains | No [9] | Yes | Yes | Yes | Yes | Yes | Yes |
| Proxy inspection, AI assistant [4], [8] | Not stated | No | No | Yes | Yes | Yes | Yes |
| Shaping by class in hardware [8] | Not stated | Not on VLANs | Yes | Not on VLANs | Yes | Yes | Yes |
| Encapsulation of VRFs in hardware [37] | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Hyperscale licence [36] | No | No | No | No | No | No | FG-1800F and most larger models |

- **Error correction in hardware** needs FortiOS 8.0 at both ends [8]; the guide names no models.
- **MACsec, MPLS and segment routing** on the FortiGate were not studied.

## Limits of the small models

| Limit in FortiOS 8.0.3 | Models |
|---|---|
| No proxy-based inspection, except for mail protocols; no Security Rating and no Security Fabric topology view (2 GB of memory) | FG-40F, FG-50G, FG-60F and variants [4] |
| No agentless VPN, the former SSL VPN web mode | FG-40F, 50G, 60F, 70G, 90G and variants [4] |
| No virtual domains | FG-30G [9] |

- **SSL VPN tunnel mode is gone from every model** in FortiOS 8.0.3 [4]. The data sheets still list
  a throughput for it. Plan remote access with IPsec.
- **For a branch with switches and access points, start at the FG-70G**: it is the smallest model
  outside the 2 GB group that has room for 24 switches.

## High availability

Every model here forms a cluster, active-passive or active-active, according to its data sheet. For
the access points choose active-passive: only that mode gives a failover that wireless clients do not
notice [42]. How the access points behave is in [campus-wlan.md](campus-wlan.md#high-availability).

**As an SD-WAN edge or hub:**

| | FGCP, the cluster | FGSP |
|---|---|---|
| Units | Two of the same model and release, seen as one device [8] | 2 to 16 independent units or clusters that exchange sessions [8] |
| Tunnels | The keys are synchronized, so tunnels are not built again [8] | Synchronized by default [8] |
| Sessions | With `session-pickup`, off by default [8] | Synchronized |
| Needs | Heartbeat links, and a switch in front of each carrier line [8] | A load balancer or routing in front |
| Use | **Branches and hubs** | Very large hubs |

- **Active-passive for hubs** is Fortinet's recommendation [43].
- **Both units need the same licences** [8]. Buy the subscriptions twice.
- **Power:** desktop models have one adapter ([Hardware](#hardware)). For a branch that must not fail,
  two units are worth more than a second adapter.

## Licensing

| Licence | Unlocks |
|---|---|
| None | Routing, IPsec, SD-WAN, VRFs, switch and access point control |
| Security bundle | Filters and their updates; Fortinet recommends them for SD-WAN sites as necessary [36] |
| SD-WAN Service Bundle or add-on | Speed tests to the internet, application performance, ready-made targets, hosted overlay; see [Business model](fortinet-sd-wan-solution.md#business-model) |
| More virtual domains | Above ten, on the models that allow it |
| Hyperscale | More sessions ([Data plane](#data-plane)) |

There are no bandwidth classes [36].

## Application experience

### Application recognition

**The FortiGate recognizes applications by content** (*application control*), if the profile is set in
the firewall policy that the traffic matches [8]. It sees all traffic between VLANs and to the
internet; not the traffic inside a VLAN or between offloaded VLANs. The *Performance* table shows the
price: use the NGFW column when application control is on everywhere.

### Classification and marking

- **It neither trusts nor marks by itself.** Changing the DSCP is off by default in every policy
  [8].
- **It can read DSCP** in firewall and shaping policies, and write it for both directions of a
  connection (`diffserv-forward`, `diffserv-reverse`) [8]. A shaping policy wins over the firewall
  policy, a shaper over both [8].
- **Marks by application or user** are possible here, and only here in this solution: a shaping policy
  matches user, application, address or DSCP and sets the mark [8].
- **Clear the marks of guests and unknown devices:** set code 000000 in both directions in their
  policies.

### Queuing and scheduling

| Method | What it does | Use for |
|---|---|---|
| Shaping profile on an interface | Up to 30 classes with guaranteed share, maximum and five priorities [8] | WAN links |
| Shaper, shared or for each address | Guaranteed and maximum rate, three priorities [8] | Limits for guests |

- **Nothing is prioritized until `outbandwidth` is set** on the interface [8].
- **In hardware** on models with NP7 or NP7Lite, for 16 classes. On NP6XLite (FG-40F, 60F, 80F) not
  for VLAN interfaces [8].
- **Built-in switch ports of a FortiGate have no QoS** [34]. Connect phones to a FortiSwitch.
- **On the links to the switches** no shaping is needed as long as they are not full. Buy speed there.
- **For an SD-WAN** a profile can sit on the link, on the tunnel, or on both [8]. With *peer
  egress shaping* a branch tells the hub its speed, and the hub shapes that tunnel; hardware
  acceleration has to be off for these tunnels on the hub [8]. Do not use it for hundreds of
  branches on one hub.

### Application policy

- **A shaping policy names users, applications and the class.** It is matched after the firewall
  policy, from the top down [8].
- **Speed limits by the RADIUS server** (`WISPr-Bandwidth-Max-Up` and `-Down`), with NP7 or NP7Lite
  only [8]. These are upper limits, no priority.

### Application-aware path selection

What to choose is in
[fortinet-sd-wan-solution.md](fortinet-sd-wan-solution.md#application-aware-path-selection); here are
the settings of the device, from the FortiOS 8.0.3 guide [8].

**Health check:**

| Setting | Default | Range or note |
|---|---|---|
| Way of measuring | Active | Passive, or prefer passive |
| Protocol | — | Ping, TCP or UDP echo, TCP connection, HTTP, HTTPS, DNS, FTP, TWAMP |
| Interval | 500 ms | From 20 ms. **120 s with HTTP and HTTPS** |
| Failures before a link is dead | 5 | 1 to 3,600 |
| Answers before it is alive | 5 | 1 to 3,600 |
| Targets: delay, jitter, loss | 5 ms, 5 ms, 0 percent | **Always change them** |
| Window for delay and jitter | 30 probes | `probe-count` |
| Window for loss | 100 probes | Fixed |
| Servers | Up to 2; both must fail | One server belongs to one check only |

- **Dead:** the FortiGate also withdraws the static routes of the link.
- **Out of target:** counts for *Lowest Cost (SLA)* only. *Manual* and *Best Quality* ask whether the
  link is alive.
- **Loss needs time to clear.** With a target of 15 percent, 85 good probes are needed after a
  complete failure.

**Rule:**

| Setting | Default |
|---|---|
| Matches | Address, MAC address, user, group, application, internet service, BGP route tag, DSCP; first match from the top |
| No rule matches | The *implicit rule* shares sessions over all links by source address |
| Best Quality: advantage another link needs | 10 percent |
| Hold-down time | 0 s |
| SLA stickiness | Off |
| Session with address translation moves at a route change (`snat-route-change`) | Off |
| Load balancing | Round robin; by source, by free bandwidth, spillover and others |
| Links in one load-balancing rule | 16 |

**Repair:**

| | Default | Limit |
|---|---|---|
| Error correction | Off; set on tunnel and policy at both ends | Not with replay protection and hardware together |
| Duplication | Off; *force* or *on demand* | 2 links, up to 4; a copy is dropped if it comes within 250 ms, up to 1,000 ms |

- **For a satellite link** raise the 250 ms, or copies are delivered twice.

## Monitoring and troubleshooting

### Features

- **FortiView:** users, applications, destinations, threats. Application control and logging must be
  on in the policy [8].
- **Packet capture** on any interface, several at once, live in the browser and saved as a file
  [8]. Together with a mirror from a switch it covers the wired side
  ([campus-switch.md](campus-switch.md#monitoring-and-troubleshooting)).
- **Alarms and actions:** an *automation stitch* joins a trigger, for example a log entry, to actions:
  e-mail, Teams, Slack, a web call or a script. In a Security Fabric it is made on the root FortiGate
  only [8].

### Data collection

Logs go to FortiAnalyzer, FortiManagement Cloud or syslog. Choose a model with a disk ([Series on
sale](#series-on-sale)) only if logs have to stay on the unit.

## AI assistant

### Functions

*FortiAI-Assist* in FortiOS 8.0.3 answers questions about FortiOS, reads logs, asks for debug output,
and writes commands [8].

**Changes the network? Yes, by the administrator:** the commands open in the *CLI Code Lab*, and run
after *Execute* and a confirmation [8].

### Data

In the cloud of Fortinet or of OpenAI, by choice. Masking of addresses and names can be switched on
and off in the chat window [8]: check that it is on. Fortinet asks administrators not to enter
confidential data [8].

### Conditions

- **Models with more than 2 GB of memory,** internet access and FortiCare Premium [8]. So not the
  [smallest models](#limits-of-the-small-models).
- **2 million tokens a month for each device** are included; more can be bought [8].
- **Access by administrator profile** [8].

## Open items

- **Do branches that call in count toward the limit of BGP peers?** See [Routing
  plane](#routing-plane).
- **Switches on the FG-400G and access points on the FG-3800G**: the limits of FortiOS 8.0.3 are half
  of those in the data sheets; see [Controller limits](#controller-limits). `print tablesize` on a
  unit shows what it accepts.
- **FortiLink on the FG-30G, FG-400G and FG-700G**: not in the FortiLink list for FortiOS 8.0.1,
  though the Maximum Values Table gives them switches; see [Controller limits](#controller-limits).
- **End of order of the FG-60F**: from one distributor [1]; the other list, of Sep. 1, 2026, had
  no date yet [5].

## References

[1] "Fortinet products: list of end-of-sale and end-of-support dates" (in Japanese), CTC System
    Products Corporation, updated Nov. 17, 2026. [Online]. Available:
    https://www.ctcsp.co.jp/dcms_media/other/Fortinet_HW_EOSL.pdf (accessed 2026-12-24).
    Verification: section "FortiGate"; columns end of sale, last renewal, end of support,
    successor.

[2] "Maximum Values Table," FortiOS 8.0.3, Fortinet. [Online]. Available:
    https://docs.fortinet.com/max-value-table (accessed 2026-12-26). Verification: select
    FortiGate, version 8.0.3 and the model; rows "router.bgp:neighbor", "router.bgp:vrf",
    "switch-controller.managed-switch", "wireless-controller.wtp", "vpn.ipsec.phase1",
    "system.sdwan"; the note above the table on practical limits.

[3] "Introducing FortiGate 1200G Series," product brochure, Fortinet, FG-1200G-PB-20260813, Aug.
    13, 2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-1200g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" and its note "Target performance,
    subject to final values"; IPsec VPN tunnels, sessions, new sessions, SSL inspection and
    virtual domains in the same tables.

[4] "FortiOS 8.0.3 Release Notes," Fortinet, Dec. 21, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/fortios-release-notes (accessed
    2026-12-24). Verification: "Supported models"; "Special notices" (agentless VPN, 2 GB RAM
    models, WiFi controller support).

[5] "Fortinet hardware end of support information" (in Japanese), Networld Corporation, Sep. 1,
    2026. [Online]. Available:
    https://www.networld.co.jp/product_file/file/fortinet_download_sup_20260901.pdf (accessed
    2026-12-24). Verification: section "FortiGate" and "FortiWiFi"; columns end of sale, end of
    maintenance sale, end of support, successor.

[6] "FortiOS 8.0.3 Hardware Acceleration," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/hardware-acceleration (accessed
    2026-12-24). Verification: "fast path architecture" section of the model (processors,
    interfaces); "NP7 CAPWAP offloading compatibility".

[7] "FortiManager 8.0.3 Administration Guide," Fortinet, Nov. 30, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortimanager/8.0.3/administration-guide (accessed
    2026-12-24). Verification: "Zero-touch and low-touch provisioning"; "Using device blueprints
    for model devices"; "Fabric authorization templates"; "Firmware template upgrade sequence";
    "AP Manager"; "FortiSwitch Manager" ("Exporting FortiSwitch ports to another VDOM"); "FortiAI"
    (agents, data privacy, tokens) and Appendix D; "Operating as an FDS in a closed network";
    "ADOM modes"; "ADOM versions"; "High Availability"; "SD-WAN overlay orchestration"; "SD-WAN
    templates" and "SD-WAN rules"; "SD-WAN Monitor" with "Enabling SD-WAN monitoring history".

[8] "FortiOS 8.0.3 Administration Guide," Fortinet, Dec. 9, 2026. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide (accessed 2026-12-24).
    Verification: "Virtual routing and forwarding" (VRFs and VDOMs per device) and "VPN
    configuration for BGP" (252 VRFs); "Route leaking between multiple VRFs"; "VXLAN with MP-BGP
    EVPN"; "EVPN support for VXLAN Anycast gateway and type-5 routing"; "Cisco Security Group Tag
    as policy matching criteria"; "Fortinet Security Fabric" (downstream FortiGates); "Configuring
    a RADSEC client"; "IoT detection service"; "Device detection"; interface option "Security
    Mode" (captive portal); automation "Actions" (Access Layer Quarantine, FortiClient Quarantine)
    and "Triggers" (Compromised Host); "Traffic shaping" (methods, policies, "DSCP matching and
    DSCP marking", "Interface-based traffic shaping with NP acceleration"); "Traffic shaping based
    on dynamic RADIUS VSAs"; "Using the packet capture tool"; "FortiView"; "Automation stitches";
    "FortiAI assistant and CLI Code Lab"; "SD-WAN" chapter: "SD-WAN members and zones"; "Control
    SD-WAN interface usage based on monthly traffic volume"; "Performance SLA overview"; "SD-WAN
    transition timers"; "SD-WAN health-check MTU awareness"; "FortiExtender integration with
    SD-WAN"; "SD-WAN rules" with "Strategy" and "Preserving session stability with
    SLA-Stickiness"; "Speed tests" and "Application performance and configuration" (licences);
    "ADVPN 2.0"; "Deprioritizing the hub-to-hub backbone"; "Self-healing and application
    protection"; "SD-WAN with FGCP HA"; "Interface-based traffic shaping on SD-WAN overlays";
    "peer-egress-shaping". Also "Default SD-WAN configuration on FortiGate models with two WAN
    ports"; "Routing changes"; "Fabric Overlay Orchestrator"; "Configure DSCP for IPsec tunnels";
    "IPsec VPN SA sync"; "IPsec VPN in an HA environment"; "FGSP".

[9] "FortiGate FortiWiFi 30G Series," data sheet, Fortinet, FGFWF-30G-DAT-R07-20260414, Apr. 14,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-30g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[10] "FortiGate 40F Series," data sheet, Fortinet, FG-40F-DAT-R49-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-40f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[11] "FortiGate FortiWiFi 50G Series," data sheet, Fortinet, FGFWF-50G-DAT-R18-20260929, Sep. 29,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-50g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[12] "FortiGate 60F Series," data sheet, Fortinet, FG-60F-DAT-R51-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-60f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[13] "FortiGate FortiWiFi 70G Series," data sheet, Fortinet, FGFWF-70G-DAT-R11-20261119, Nov. 19,
    2026. [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-70g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[14] "FortiGate 80F Series," data sheet, Fortinet, FG-80F-DAT-R48-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-fortiwifi-80f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[15] "FortiGate 90G Series," data sheet, Fortinet, FG-90G-DAT-R19-20261119, Nov. 19, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-90g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[16] "FortiGate 120G Series," data sheet, Fortinet, FG-120G-DAT-R19-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-120g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[17] "FortiGate 200G Series," data sheet, Fortinet, FG-200G-DAT-R14-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-200g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[18] "FortiGate 400F Series," data sheet, Fortinet, FG-400F-DAT-R23-20261001, Oct. 1, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-400f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[19] "FortiGate 400G Series," data sheet, Fortinet, FG-400G-DAT-R07-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-400g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[20] "FortiGate 700G Series," data sheet, Fortinet, FG-700G-DAT-R16-20261207, Dec. 7, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-700g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[21] "FortiGate 900G Series," data sheet, Fortinet, FG-900G-DAT-R23-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-900g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[22] "FortiGate 1800F Series," data sheet, Fortinet, FG-1800F-DAT-R47-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-1800f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[23] "FortiGate 2600F Series," data sheet, Fortinet, FG-2600F-DAT-R31-20261110, Nov. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-2600f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[24] "FortiGate 3000F Series," data sheet, Fortinet, FG-3000F-DAT-R27-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3000f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[25] "FortiGate 3000G Series," data sheet, Fortinet, FG-3000G-DAT-R05-20261210, Dec. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3000g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[26] "FortiGate 3200F Series," data sheet, Fortinet, FG-3200F-DAT-R21-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3200f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[27] "FortiGate 3700F Series," data sheet, Fortinet, FG-3700F-DAT-R21-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3700f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[28] "FortiGate 3500F Series," data sheet, Fortinet, FG-3500F-DAT-R23-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3500f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[29] "FortiGate 3500G Series," data sheet, Fortinet, FG-3500G-DAT-R04-20261210, Dec. 10, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3500g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[30] "FortiGate 3800G Series," data sheet, Fortinet, FG-3800G-DAT-R07-20260722, July 22, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-3800g-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[31] "FortiGate 4200F Series," data sheet, Fortinet, FG-4200F-DAT-R36-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4200f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[32] "FortiGate 4400F Series," data sheet, Fortinet, FG-4400F-DAT-R29-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4400f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[33] "FortiGate 4800F Series," data sheet, Fortinet, FG-4800F-DAT-R18-20260929, Sep. 29, 2026.
    [Online]. Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortigate-4800f-series.pdf
    (accessed 2026-12-24). Verification: "Specifications" (interfaces, CAPWAP throughput, maximum
    number of FortiSwitches and FortiAPs, performance, power); "Ordering Information"; IPsec VPN
    tunnels, sessions, new sessions, SSL inspection and virtual domains in the same tables.

[34] "FortiSwitchOS 8.0.1 FortiLink Guide (FortiOS 8.0.1)," Fortinet, Nov. 18, 2026. [Online].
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

[35] "FortiSwitchOS 8.0.1 FortiLink Release Notes (FortiOS 8.0.1)," Fortinet, Oct. 9, 2026.
    [Online]. Available:
    https://docs.fortinet.com/document/fortiswitch/8.0.1/fortilink-release-notes (accessed
    2026-12-24). Verification: "Introduction"; "Upgrade information".

[36] "Secure SD-WAN," ordering guide, Fortinet, SDWAN-OG-R32-20261007, Oct. 7, 2026. [Online].
    Available:
    https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/og-secure-sdwan.pdf (accessed
    2026-12-26). Verification: "Branches" and "Hubs" (tunnels, SSL inspection, footnotes on the
    tests, Hyperscale licence); cloud support matrices; "Frequently asked questions" (licence and
    bandwidth, bundle and add-on, overlay provisioning).

[37] "SD-WAN/SD-Branch 8.0 Architecture for MSSPs," Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/sd-wan-sd-branch-architecture-for-mssps
    (accessed 2026-12-26). Verification: "Secure SD-WAN/SD-Branch Solution" (autonomous devices,
    rules and policies, onboarding methods, "Fabric Authorization Template"); "Overlay Network
    Designs" ("Basic SD-WAN/ADVPN Design", "ADVPN 2.0", "BGP on Loopback", "Choosing ADVPN Support
    Method", "Segmentation over Single Overlay"); "Hub-to-Edge SD-WAN".

[38] "Technical Tip: The maximum number of dynamic routes on FortiOS," Fortinet Community, July
    31, 2023. [Online]. Available:
    https://community.fortinet.com/t5/FortiGate/Technical-Tip-The-maximum-number-of-dynamic-routes-on-FortiOS/ta-p/266742
    (accessed 2026-12-26). Verification: "Solution" (no hard limit, memory, conserve mode).

[39] "How should print tablesize be interpreted for dynamic BGP neighbors using neighbor-range /
    neighbor-group?," Fortinet Community, support forum. [Online]. Available:
    https://community.fortinet.com/support-forum-92/how-should-print-tablesize-be-interpreted-for-dynamic-bgp-neighbors-using-neighbor-range-neighbor-group-227080
    (accessed 2026-12-26). Verification: the question of a user, with the output
    "router.bgp:neighbor"; model and release not named.

[40] "config router bgp," FortiOS 8.0.0 CLI Reference, Fortinet. [Online]. Available:
    https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/225427711/config-router-bgp
    (accessed 2026-12-26). Verification: "config neighbor-range", parameter "max-neighbor-num".

[41] "Technical Tip: Understanding 'max-neighbor-num' in BGP 'neighbor-range'," Fortinet
    Community, Sep. 8, 2025. [Online]. Available:
    https://community.fortinet.com/fortigate-3/technical-tip-understanding-max-neighbor-num-in-bgp-neighbor-range-213586
    (accessed 2026-12-26). Verification: "Solution" (limit, default of 0).

[42] "FortiWiFi and FortiAP 8.0.1 Configuration Guide," Fortinet, Nov. 5, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortiap/8.0.1/fortiwifi-and-fortiap-configuration-guide
    (accessed 2026-12-24). Verification: "How to increase the number of supported FortiAPs"; "How
    to implement multi-processing for large-scale FortiAP management"; "Configuring Wi-Fi 7
    Multi-Link Operation"; "FortiGate WiFi controller 1+1 fast failover example"; "CAPWAP hitless
    failover using FGCP"; the section on bridge mode access points during a controller outage;
    "Data channel security"; "CAPWAP" (frame size, bandwidth formula, offloading); "Configuring
    Layer 2 and Layer 3 roaming"; "Configuring dynamic user VLAN assignment"; "Configuring
    wireless NAC support"; "Advanced SSID options"; "Bridge mode security profiles";
    "Understanding Distributed Automatic Radio Resource Provisioning"; "Features for high-density
    deployments"; "Configuring Zero-Wait DFS"; "IoT services"; "Location-based services"; "Bonjour
    Profiles"; "WPA3 Security"; "MPSK profiles"; "Captive portal types"; "Configure dynamic
    redirect URLs from Cisco ISE"; "Enabling Beacon Protection"; "Configuring 802.1X supplicant on
    LAN" with "Media Access Control Security"; "Configuring EST and SCEP servers for CA requests";
    "RADIUS authentication survivability for 802.1X SSIDs"; "Enabling the manual quarantine of
    devices on FortiAP"; "RADIUS Change of Authorization (CoA) support"; "Wireless Intrusion
    Detection System"; "DHCP address enforcement"; "Suppressing phishing SSID"; "Wireless client
    authentication lockout"; "Monitoring rogue APs"; "Translating WiFi QoS WMM marking to DSCP
    values"; "QoS Profiles"; "Airtime fairness"; "Setting the Application Control feature";
    "Wireless network monitoring" (dashboard, clients, application usage for bridge mode, SNMP,
    temperatures, spectrum analysis); "Packet sniffer".

[43] "SD-WAN / SD-Branch 7.6 Architecture for Enterprise," Fortinet, Dec. 15, 2026. [Online].
    Available:
    https://docs.fortinet.com/document/fortigate/7.6.0/sd-wan-architecture-for-enterprise
    (accessed 2026-12-26). Verification: "Redundancy"; "Utilizing FGCP for intra-datacenter HA";
    "IPsec overlays"; "Multi-region datacenters"; "SD-WAN logging" (log periods).

# Vendors

Each vendor has a file, or a folder with a hub file and one file per solution, grounding
recommendations in actual product lines, operating systems, and silicon. Read this before
editing a vendor file, together with the library-wide rules in
[docs/authoring.md](../../docs/authoring.md).

## File layout

- **Hub and solution files**: when a vendor's coverage spans genuinely distinct,
  non-interoperable solutions (e.g. Cisco ACI vs. NX-OS-native EVPN-VXLAN), create a
  subfolder with a hub file (`cisco/cisco.md`) and one file per solution. Only split when a
  real second solution is confirmed — don't pre-create subfolders. The objective test: if
  the vendor ships a feature under its own separately-versioned Configuration/Solution
  Guide, it gets its own file here.
- **Campus switch files** (`<vendor>/campus-switch.md` and the like) follow the layout in
  [network-design.md](../scenarios/network-design.md#applying-the-levels-in-a-vendor-file),
  and apply the switch levels defined there.
- **Campus WLAN files** (`<vendor>/campus-wlan.md` and the like) follow the layout in
  [network-design.md](../scenarios/network-design.md#applying-the-groups-in-a-vendor-file),
  and apply the access point groups defined there.
- **Router and WAN edge files** (`<vendor>/wan-router.md`, or the firewall's or gateway's own
  file) follow the layout in
  [network-design.md](../scenarios/network-design.md#router-and-wan-edge-files), and apply
  the WAN edge groups defined there.
- **Campus and SD-WAN solution files** (`<vendor>/campus-solution.md`,
  `<vendor>/sd-wan-solution.md`) are at design level: they combine
  the modules (controllers, platforms, devices), each in its own product file, and follow the layout in
  [network-design.md](../scenarios/network-design.md#solution-file).
- **Hub files start with `## Sources and references`**: the first `##` section, after the
  title and any overview table. It holds the reference format per document type, the
  vendor's trust order, and how to find each document. The other files in the folder
  follow it and do not repeat it.
- Every file ends with a `## References` section.

## What goes in a vendor file

- **Version scope**: a fact confirmed only against a legacy-version doc is
  **unverified** until confirmed against the current version's documentation or a
  live CLI. Per-product-line version details (which version is current, which is EOL)
  live in the vendor file's version section, never duplicated in `SKILL.md`.
- **Solution files hold only the solution's documentation**: a solution file (for
  example `huawei/cloudfabric.md`) states only what the vendor's documentation for that
  solution says, with a citation. POC configuration goes in the POC record, device facts
  in the device file, protocol behavior in technique files, and design reasoning or
  other vendors' sources nowhere in it.

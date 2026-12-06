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
  [campus-network.md](../scenarios/campus-network.md#applying-the-levels-in-a-vendor-file),
  next to the level scale they apply.
- **Campus WLAN files** (`<vendor>/campus-wlan.md` and the like) follow the layout in
  [campus-network.md](../scenarios/campus-network.md#applying-the-groups-in-a-vendor-file),
  next to the access point groups they apply.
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

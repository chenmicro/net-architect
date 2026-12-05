# POC Records

Records use POC format to present operational knowledge, from real testing or from
product documentation. Either way, a record shows how a pattern is tested, what can go
wrong, and how to resolve it — the type of knowledge that architecture docs miss. Read
this before creating or editing a POC record, together with the library-wide rules in
[docs/authoring.md](../../docs/authoring.md).

## File layout

```markdown
# POC: <title>

> Based on product documentation, not lab-tested.

## Background
Why this matters and what the record covers: scope, product versions, and the linked
scenario, if any.

## Test environment
### Topology
### Device list      Role, vendor, model, software version
### Network plan

## Test cases
### TC-01: <test item>
**Objective**:
**Prerequisites**:
**Procedure**:
**Expected result**:
**If it fails**:

## Issues encountered
### ISSUE-01: <short description>
**Found in**: TC-01
**Symptom**:
**Root cause**:
**Fix**:
**Verification**:

## Conclusion

## References
```

Leave a field blank if there is no content for it. Don't fill it with guesses.

## What goes in a POC record

- **One file per scope** — each record has its own scope, stated in Background, and is
  named `YYYY-MM-short-description.md`
- **Not a scenario** — a record tests a pattern; it doesn't prescribe architecture
- **Source is stated at the top** — a record not tested in a lab starts with a note
  saying so, for example `> Based on product documentation, not lab-tested.`
- **Features are documented in technique and vendor files** — every feature a record
  relies on is described, with citations, in the matching technique file (protocol
  behaviour, cross-vendor differences) and vendor file (platform support, version,
  licence). The record links there instead of explaining the feature; if a description is
  missing, add it to those files
- **Values come from the recommended ranges** — take VLANs, VNIs, bridge domains, and
  interconnection values from the vendor solution guide's recommended or example ranges,
  and flag any value outside them or one the platform reserves
- **No customer data** — the library is public. Leave out customer names, real IP
  addresses and hostnames, serial numbers, and credentials; use example values in their
  place
- **Lab results, not the trial's story** — state what was run, what happened, and the
  issues found. Leave out where or why a step was run during testing, and the workarounds
  used along the way
- **Issues are found, not predicted** — Issues encountered lists only what testing
  showed; a record with no test results leaves it empty
- **Corrections are made in place** — when a real environment shows something is wrong,
  revise the content so it states the correct fact, with no correction note. When what
  went wrong is worth keeping (a symptom, cause, and fix someone else could hit), add an
  entry under Issues encountered
- Add each new record to the [index](#index) below

## Index

| File | Integration pattern | Vendors involved | Key issues encountered |
|---|---|---|---|
| [2026-07-cisco-huawei-dci-firewall.md](2026-07-cisco-huawei-dci-firewall.md) | Two Huawei CloudFabric DCs: a public-only Cisco FTD with sub-interfaces to two VPCs and an EXT VPC on the CE M-LAG border-leaf pair (eBGP with EXT only, static routes to VPC segments, no PBR); a DCI leaf pair per DC for the Layer 2 stretch only; Layer 3 between DCs through EXT and the non-SDN cores; an independent egress per DC; host routes imported into EXT by RT, advertise-only, and filtered toward the FW by per-DC community | Huawei CloudFabric, Cisco FTD (FMC) | Mostly documentation-based; TC-16 (per-subnet Runbook workflow) partly lab-run, with six issues: built-in VPC actions need a DomainController third-party system, Blockly to-number nesting, device IDs differing between the MDC and the domain controller, null-mapped attributes, `addroute` rejecting a gateway-form destination, and border leaves not derivable from the EXT logical router. Design traps: imported host /32s bypass the FW unless kept out of EXT's routing table (`rib-only`); local /32s on the FW override its segment routes; communities dropped unless every hop advertises them |
| [2026-08-aci-l2-stretch-mstp-native-epg.md](2026-08-aci-l2-stretch-mstp-native-epg.md) | ACI L2 stretch to external SDN: shared IP subnet across two independent MSTP domains isolated via four EPGs + Flood in Encapsulation | Cisco ACI (Nexus 9300-EX), external SDN GW (MSTP) | Single native-VLAN EPG merges MSTP domains; untagged BPDUs silently dropped without native-VLAN EPG; cross-VLAN BUM leakage without Flood in Encapsulation; BPDU Guard on uplink err-disables legitimate link |
| [2026-11-ar6700vl-azure-cloud-hub-sdwan.md](2026-11-ar6700vl-azure-cloud-hub-sdwan.md) | AR6700V-L vCPE in Azure as a second hub in a partner-hosted Secure SD-WAN: USG hub + RR at HQ, USG spokes on 1 Internet + 2 MPLS, tenant-level NCE-Campus | Huawei AR6700V-L, USG, iMaster NCE-Campus; Microsoft Azure | Deployment plan; no open questions, only data to collect. The `Gateway` WAN-link form has no public IP field, so the vCPE learns its Azure public IP through NAT traversal (STUN on the HQ RR); the deployment tool builds a new `192.168.0.0/16` vnet unless an existing one is named; Azure return path needs a route table to the vCPE LAN IP; MPLS links cannot reach Azure, so cloud traffic rides the Internet tunnel; the WAN NSG keeps the guide's inbound set plus ESP until a TC-05 capture shows whether the data channel runs on UDP 4500 or ESP |
| [2026-11-digital-map-multivendor-dc.md](2026-11-digital-map-multivendor-dc.md) | Multi-vendor Digital Map: topology restoration and path navigation across a Huawei fabric, S67XX-H core, AR routers, and third-party firewalls | Huawei NCE-Fabric, Cisco, Fortinet, Check Point, F5 | Skeleton record. LLDP-undiscoverable firewall links; Check Point has no CLI config dump and is managed through its manager; FTD outside the documented firewall scope; restoration depends on live traffic; domain-controller sync does not carry runtime tables |
| [2026-11-dsvpn-hub-dmvpn-spokes-sdwan.md](2026-11-dsvpn-hub-dmvpn-spokes-sdwan.md) | Huawei AR DSVPN hub (hub-and-spoke only, IKEv2, ESP transport, one mGRE cloud per ISP with the tunnel source in a front-door VPN instance) with two Cisco IOS XE 26.2.1 DMVPN spokes over OSPF P2MP; a Huawei SD-WAN hub (NCE-Campus R026C00) at the same site; two ISPs (/30 links plus ISP-routed hub subnets) each in its own AGG VRF; the two overlays meet on each other's LAN side via OSPF area 0 in the AGG corporate VRF | Huawei AR, iMaster NCE-Campus, Cisco IOS XE | Documentation-based; no cross-vendor interop documented. Predicted: Huawei IPsec defaults to tunnel mode; Huawei sends MTU 0 in OSPF DD packets (LSU drops on non-Huawei peers) and P2MP timers default to 30/120 s; two Cisco tunnels from one source need unique GRE keys; a default route over the overlay breaks the underlay; hold-time defaults differ; Huawei registrations unique by default; changing the mGRE source drops IPsec; NCE LAN-side OSPF process range and BGP↔OSPF import. Open: hashed NHRP auth, IPsec sharing of one source |
| [2026-11-storage-service-port-split-mlag.md](2026-11-storage-service-port-split-mlag.md) | Storage planes plus M-LAG service access on one CE6885-SAN leaf pair, iNOF enabled and zone isolation off | Huawei CloudEngine | A storage port drifting into the M-LAG Eth-Trunk; storage VLAN on the peer-link; DSCP stripped by the untrusted default; headroom pool shared with service ports on one chip; zones treated as isolation when they only classify; a service-side error-down surfacing as a storage notification; reflectors out of sync; iNOF control channel blocked by port, password, or management-address mistakes |

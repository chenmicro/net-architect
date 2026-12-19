# Radware

Radware's DDoS line is DefensePro (the detection and mitigation device, now DefensePro X) and a
central controller: DefenseFlow in the 2020 data sheet, Cyber Controller in the 2023 DefensePro X
data sheet. These sources do not say how the two controllers relate. Protocol behaviour and how
Radware relates to the RFCs are in
[ddos-mitigation.md](../techniques/ddos-mitigation.md#cross-vendor--variants).

## DefensePro

- **Detection and mitigation** (DefensePro X data sheet, 2023) [1]:
  - behavioural detection and mitigation (Radware calls it ML-based) against zero-day attacks;
  - patent-protected real-time attack signatures, created automatically, with challenge
    escalation;
  - keyless TLS flood mitigation: it picks out anomalous sessions instead of decrypting all
    traffic;
  - protection against burst, carpet-bombing, DNS amplification and IoT botnet attacks.
- **Capacity** [1]: devices from 10 to 800 Gbit/s, a virtual appliance, and a hybrid option with
  Radware Cloud DDoS Protection Service.
- **Deployment modes** (tech specs, March 2022) [2]: inline, SPAN port monitoring, copy port
  monitoring, and out-of-path mitigation (scrubbing center). Supported tunneling protocols: VLAN
  tagging, L2TP, MPLS, GRE, GTP and IP-in-IP.
- **Speed** [2]: latency under 60 µs; real-time signatures "detect attacks and protect in less
  than 18 seconds". Block actions are drop, reset, suspend, and challenge-response for TCP, HTTP
  and DNS.
- **Fail-open** [2]: internal fail-open or fail-close for integrated copper ports, internal
  fail-close for optical ports; an external fiber fail-open switch costs extra.
- **Licences** [2]: on-demand clean-throughput licences per platform. DefensePro 6 offers 200 Mbit/s,
  500 Mbit/s, 1, 2, 3 and 5 Gbit/s; DefensePro 20 offers 2–12 Gbit/s; DefensePro 60 offers
  10–40 Gbit/s; larger platforms (110/220, 200, 400, 800) go up to several hundred Gbit/s.

## Deployment positioning

- **DefensePro data sheet** (2016) [3]: inline, out-of-path or scrubbing center, each with "the
  same performance as an inline device". "Deploying DefensePro devices out of path or in a
  scrubbing center is the most scalable and flexible solution as it is based on the maximum attack
  mitigation capacity needed, without being limited by the actual network physical topology." Its
  enterprise figure places DefensePro inline at the enterprise perimeter, with a scrubbing center
  invoked for volumetric attacks that would saturate the Internet link.
- **Current web pages** (read Dec. 19, 2026): the DefensePro product page lists "integrated
  virtual, on-prem and hybrid deployments" without preferring inline or out-of-path [4]. The DDoS
  pricing page describes Radware's approach as hybrid: always-on detection and mitigation (on
  premises or in the cloud) plus cloud volumetric scrubbing; on-premises protection is licensed
  annually by throughput [5].

## DefenseFlow

DefenseFlow data sheet (2020) [6]:

- **Role**: it collects detection input, correlates it in the context of the protected network,
  and applies the action its workflow rules choose. It diverts or blocks traffic using BGP or BGP
  FlowSpec, and deploys policies and profiles on one or more mitigation devices.
- **Detection inputs**: DefensePro (inline or SmartTap) or flow telemetry: Radware's NetFlow-based
  detector, or third-party detectors (Nokia, Arbor, Flowmon).
- **High availability**: active and standby nodes; each node peers with every router, so each
  router has two BGP sessions, and the standby keeps the peerings and announcements active.

## Not verified

- Whether DefensePro can divert traffic to itself without DefenseFlow or Cyber Controller.
  Radware's documentation portal (portals.radware.com, webhelp.radware.com) blocks automated
  fetching.
- The current DefensePro X tech specs: the August 2025 URL returned 404 on Dec. 19, 2026, so the
  figures above come from the March 2022 DefensePro tech specs.

## References

[1] Radware, "DefensePro X," data sheet RW-1137, Mar. 2023. [Online]. Available:
    https://www.radware.com/getattachment/6cd998f6-93d9-4151-afc1-afbb116a5f53/Radware_DefenseProX_Datasheet_2023_1137-Web.pdf.aspx
    (accessed 2026-12-19) — Changeable vendor source; verify detection features, capacity range
    and management. Last confirmed: December 19, 2026.

[2] Radware, "DefensePro Tech Specs," Mar. 2022. [Online]. Available:
    https://www.radware.com/getattachment/56362bec-6e92-4557-8122-92218bfb2f7f/RadUS121_DefensePro_Tech_Spec_March2022(3).pdf.aspx
    (accessed 2026-12-19) — Changeable vendor source; verify deployment modes, latency, signature
    time, fail-open options and licences against the current DefensePro X tech specs. Last
    confirmed: December 19, 2026.

[3] Radware, "DefensePro," data sheet, Jul. 2016. [Online]. Available:
    https://cdn2.hubspot.net/hubfs/478588/Radware_DefensePro_Data_Sheet_US.pdf (accessed
    2026-12-19) — Changeable vendor source, older than [1]; verify the deployment-mode statements.
    Last confirmed: December 19, 2026.

[4] Radware, "DefensePro," product page. [Online]. Available:
    https://www.radware.com/products/defensepro/ (accessed 2026-12-19) — Changeable vendor source;
    verify deployment options. Last confirmed: December 19, 2026.

[5] Radware, "DDoS Protection Pricing," Cyberpedia. [Online]. Available:
    https://www.radware.com/cyberpedia/ddos-protection/ddos-pricing/ (accessed 2026-12-19) —
    Changeable vendor source; verify the hybrid model and licensing basis. Last confirmed:
    December 19, 2026.

[6] Radware, "DefenseFlow," data sheet, 2020. [Online]. Available:
    https://www.radware.com/getattachment/233ed256-7770-4c39-b274-01d81a7cd590/Radware-DefenseFlow-Data-Sheet-2020.pdf.aspx
    (accessed 2026-12-19) — Changeable vendor source; verify the role, detection inputs and HA
    model. Last confirmed: December 19, 2026.

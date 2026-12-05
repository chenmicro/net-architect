# Techniques

Each file here covers one technique: a protocol or mechanism, its vendor variants, and the
design decisions it raises. Read this before editing a technique file, together with the
library-wide rules in [docs/authoring.md](../../docs/authoring.md).

## File layout

Every technique file follows the same section structure so the content is navigable and
grep-friendly:

```
# [Technique Name]
[Overview — what it does, why it matters in design conversations]
## [Concept section(s)] — as needed per technique
## Cross-vendor / variants
[Vendor implementation comparison table or prose, proprietary vs. open, interop constraints]
## Design considerations
[Decision points, common pitfalls, default behaviors]
## Relationship to other techniques
[Cross-links to related technique files with one-line notes on how they interact]
## References
[Numbered citations, IEEE-style, ordered by first appearance]
```

Not every file needs every section (a protocol with no vendor variants skips
Cross-vendor), but heading names must match exactly across files for searchability.

Before editing a technique file, confirm it contains the four mandatory `## ` headings
from this layout, named exactly — no synonyms, no rewording. A file may have additional
`## ` concept sections above them. If any is missing or renamed, fix it.

## What goes in a technique file

- Fetched knowledge goes into the matching technique file, not left in chat context.
- **A technique is one mechanism or protocol.** A type of network (for example an AI
  cluster network) bundles several techniques and is a scenario, with its pieces in the
  matching technique and vendor files.
- **A new technique file needs a vendor-neutral method**: name the open source that defines
  it (RFC, IEEE, UEC specification) or a mechanism several vendors implement. If the only
  evidence is one vendor's features, it goes in the vendor file plus a section of an
  existing technique file.
- Never present a standard mechanism (PFC, ECN) as a vendor feature.
- **One file per technique** — protocol architecture, vendor-specific implementation
  differences, interop constraints, and cross-vendor defaults mismatches all live in
  the same technique file. Splitting per-protocol vendor behavior across technique
  and vendor files is the wrong cut: a solution architect researching a multi-vendor
  interconnection consults the technique file first and expects the complete answer
  there, not a cross-reference trail to multiple vendor files.
- If a file grows to cover a second distinct technique, split it. If new material
  doesn't fit any existing file, add one plus a row in `SKILL.md`.
- A technique used across many scenarios (e.g. BGP) stays written once, in its own
  file, with everything else linking to it.

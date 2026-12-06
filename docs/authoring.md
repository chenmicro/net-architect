# Authoring the library

Read this before editing anything under `skills/`. It covers the rules every library
file shares: how facts are cited, which document is for whom, and when a file may be
created. Each folder under `skills/` has a `README.md` with its own file layout and
rules.

## Source annotations

Every fact pulled from an external source must carry an IEEE-style numbered citation
in square brackets at the point of use — e.g., `[1]`, `[2]` — with a corresponding
`## References` section at the end of the file listing the full source details in
order of first appearance. A citation that text depends on is never deleted or
renumbered; new sources get the next available number. An entry that no text cites is
dead weight — remove it, then renumber the rest so the list stays sequential by first
appearance.

Write each `[n]` entry as a single paragraph: the first line unindented, continuation
lines indented 4 spaces, no blank line and no sub-list inside the entry (join the parts
with "; "), the "Confirmed …" date at the end of the same paragraph, and no wrapped line
starting with `>`. In CommonMark (GitHub and editor previews) an indented sub-list
collapses into run-on text and an indented line after a blank line becomes a code block;
the site build hides both. After editing references, render the section as CommonMark
and check that it has no code blocks.

Sources fall into two categories with different handling:

- **Non-changeable** (RFCs, IEEE standards, published journal/conference papers):
  the fact is permanently fixed. Write the relevant detail inline in the technique
  file — a normative requirement, a protocol field definition, a well-known
  constant — so future readers don't need to re-fetch the source. The References
  entry should include the full bibliographic citation plus a URL when available.
  Example: an RFC's normative timer default goes inline; the reference cites the
  RFC number, title, and rfc-editor.org link.

- **Changeable / time-sensitive** (vendor datasheets, product documentation,
  third-party blog/review, vendor compatibility matrix): the fact can go stale
  — a port count, a buffer size, a supported software version, a pricing tier.
  The References entry must record **how to verify** the fact: which vendor
  document, section or chapter name, URL pattern (or search terms), and a
  date/version stamp of when the fact was last confirmed. Prefer the most stable
  URL path available (product-family doc hub over a per-release PDF). Do not
  embed a changeable fact inline as permanent truth without the verification
  path — a stale fact is worse than no fact because it looks authoritative but
  misleads.

Where a vendor's documentation needs a login, so a URL cannot verify it, the vendor file
sets out the verification path that replaces the URL.

Each vendor's hub file opens with a `## Sources and references` section that adapts these
rules to the vendor: the entry format for each kind of document it publishes, its own
trust tiers, and how to find and fetch each document. Every file that cites the vendor's
documents follows it, inside the vendor's folder or not (scenarios, techniques, POC
records), without restating it.

Cite only documents a reader can obtain and check. A screenshot or pasted console output
is not one: state the fact without a numbered citation, and name its source in words if
needed.

### Ordering sources by trust

When several sources cover a claim, rank them by how far they can be trusted, cite the
most trusted, and let it win a conflict:

- **Specific over general**: a per-model or per-series specification over a family
  overview or a portfolio data sheet, and a per-platform feature source (feature
  navigator, feature matrix, per-feature hardware table) over a data sheet's feature list.
  A data-sheet item that defers to the software ("check availability on OS version")
  defers to the software's documentation.
- **After-sales over pre-sales**: documentation for a shipped release (configuration
  guides, product documentation, release notes) over material written to sell it
  (presentations, solution overviews, positioning papers). Cite pre-sales material only
  for what it alone states. A vendor file may set out the vendor's own tiers.
- **Implementation over documentation**, within the limits set out below.
- **Silence is not denial**: a source that omits a feature does not outrank one that lists
  it. A basic protocol such as OSPF is not dropped because one feature matrix leaves it
  out.
- **Conflicts are recorded, never guessed**: where sources of equal standing disagree,
  record both and mark the conflict as open.

### Code versus documentation

When a vendor's published documentation and that vendor's own implementation disagree,
**the code wins**. Implementation is what runs; documentation lags releases and goes stale
between issues.

- **Only a public repository can be cited**, with the **commit hash** you read. One entry
  per repository. Anything else is an internal source; see below.
- Point the verification path at the file or directory, not at your interpretation of it,
  so the next reader can re-check after the code moves.
- Public code also outranks a document's **silence**: if the docs say nothing about a
  behaviour the code plainly implements, the code is the source, marked as such.
- Do not carry class names, internal error paths or other package internals into the
  prose — cite the module, and write the fact in product terms.
- If the divergence changes a design decision, say so once, in the design section, and
  move on; do not narrate every doc/code mismatch you found.
- Documentation still wins where the code cannot speak: contract, support statement,
  licence, roadmap, and anything about a version you cannot see the source of.

### Internal sources

The library is published, so nothing from a source the public cannot see may appear in
it. Internal sources include private or internal repositories, decompiled or unpacked
vendor software and device images, internal logs, and local file paths.

- An internal source may guide an investigation, but never appears in a file: no path,
  file or package name, class name, bytecode, internal error path, or other internals.
- No fact rests on it alone. Write only its consequence, backed by a document citation, a
  lab observation, or an assumption marked as such.
- Turn what it reveals into test steps or expected results, with no source named.

## Stating reasons

Give the technical reason for a choice, never who made it: not "the user decided", "agreed
with the maintainer", or "confirm with the vendor" for a point that is settled.

## Agent and user documentation

The root `README.md` is for users only. Do not reference it from `SKILL.md`. Anything
an agent needs belongs in `SKILL.md` or a file it routes to.

Files under `docs/` hold rules and never reference a file under `skills/`. Library files
link to the rules, not the other way round, and a rule that only one file needs lives in
that file or its folder's `README.md`.

## Creating files

Never create a new technique, scenario, or vendor file, or add a table row, while a
question is still open or uncertain. Confirm with the user both that the issue is
resolved and that it's genuinely network architecture/design related.

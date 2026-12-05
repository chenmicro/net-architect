# Authoring the library

Read this before editing anything under `skills/`. It covers the rules every library
file shares: how facts are cited, which document is for whom, and when a file may be
created. Each folder under `skills/` has a `README.md` with its own file layout and
rules: [techniques](../skills/techniques/README.md),
[scenarios](../skills/scenarios/README.md), [vendors](../skills/vendor-matrix/README.md),
and [POC records](../skills/pocs/README.md).

## Source annotations

Every fact pulled from an external source must carry an IEEE-style numbered citation
in square brackets at the point of use — e.g., `[1]`, `[2]` — with a corresponding
`## References` section at the end of the file listing the full source details in
order of first appearance. A citation that text depends on is never deleted or
renumbered; new sources get the next available number. An entry that no text cites is
dead weight — remove it, then renumber the rest so the list stays sequential by first
appearance.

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

Huawei product documentation is an exception to the URL requirement; see
[huawei.md](../skills/vendor-matrix/huawei/huawei.md#documentation-sources).

Cite only documents a reader can obtain and check. A screenshot or pasted console output
is not one: state the fact without a numbered citation, and name its source in words if
needed.

### Code versus documentation

When a vendor's published documentation and that vendor's own implementation disagree,
**the code wins**. Implementation is what runs; documentation lags releases and goes stale
between issues.

- **Only a public repository can be cited**, with the **commit hash** you read. A private
  or internal repository and a local clone path are out of scope: state the fact in words
  without a numbered citation, or leave it out. One entry per repository.
- Point the verification path at the file or directory, not at your interpretation of it,
  so the next reader can re-check after the code moves.
- Code also outranks a document's **silence**: if the docs say nothing about a behaviour
  the code plainly implements, the code is the source, marked as such.
- Do not carry class names, internal error paths or other package internals into the
  prose — cite the module, and write the fact in product terms.
- If the divergence changes a design decision, say so once, in the design section, and
  move on; do not narrate every doc/code mismatch you found.
- Documentation still wins where the code cannot speak: contract, support statement,
  licence, roadmap, and anything about a version you cannot see the source of.

## Agent and user documentation

The root `README.md` is for users only. Do not reference it from `SKILL.md`. Anything
an agent needs belongs in `SKILL.md` or a file it routes to.

## Creating files

Never create a new technique, scenario, or vendor file, or add a table row, while a
question is still open or uncertain. Confirm with the user both that the issue is
resolved and that it's genuinely network architecture/design related.

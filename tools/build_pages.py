#!/usr/bin/env python3
"""Assemble the generated MkDocs source tree for GitHub Pages.

The repository remains the canonical source.  This script copies all of
``skills/`` and ``docs/`` into an ignored build directory, makes ``SKILL.md``
the website home page, and replaces draw.io figure links with generated SVG
previews while retaining links to the editable sources.
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import sys
import unicodedata
from pathlib import Path
from urllib.parse import unquote


DRAWIO_LINK = re.compile(
    r"(?<!!)\[(?P<label>[^\]\n]+)\]\((?P<target>[^)\s]+\.drawio)\)"
)
FIGURE_REFERENCE = re.compile(
    r"\[Figure (?P<number>[0-9]+) — (?P<caption>[^\]\n]+)\]"
    r"\((?P<target>[^)\s]+\.drawio)\)"
)
MARKDOWN_LINK = re.compile(
    r"(?<!!)\[(?P<label>[^\]\n]+)\]\((?P<target>[^)\s]+)\)"
)


class PagesBuildError(RuntimeError):
    """Raised when the publication tree cannot be assembled safely."""


def _rendered_svgs(drawio: Path) -> list[Path]:
    export_dir = drawio.parent / "_figures"
    single_page = export_dir / f"{drawio.stem}.svg"
    if single_page.is_file():
        return [single_page]
    return sorted(export_dir.glob(f"{drawio.stem}-*.svg"))


def _relative_url(path: Path, parent: Path) -> str:
    return Path(os.path.relpath(path, parent)).as_posix()


def _render_figure_reference(match: re.Match[str], markdown: Path, docs_root: Path) -> str:
    label = f"Figure {match.group('number')} — {match.group('caption')}"
    target = match.group("target")
    drawio = (markdown.parent / target).resolve()
    try:
        drawio.relative_to(docs_root.resolve())
    except ValueError as error:
        raise PagesBuildError(
            f"draw.io link in {markdown} escapes the publication tree: {target}"
        ) from error

    exports = _rendered_svgs(drawio)
    if not exports:
        raise PagesBuildError(
            f"no SVG export found for {drawio}; run the draw.io export step first"
        )

    images = []
    for page_number, svg in enumerate(exports, start=1):
        page_label = label if len(exports) == 1 else f"{label} — page {page_number}"
        images.append(f"![{page_label}]({_relative_url(svg, markdown.parent)})")
    images.append(f"[Editable draw.io source]({target})")
    return "\n\n".join(images)


def _inline_code_removed(line: str) -> str:
    return re.sub(r"(`+)(.*?)\1", "", line)


LIST_ITEM = re.compile(r"^(?P<indent> *)(?P<marker>[-*+]|[0-9]{1,9}[.)])(?P<gap> {1,4}|$)")
FENCE_OPEN = re.compile(r"^(?P<indent> *)(?P<marker>`{3,}|~{3,})")
BLOCK_START = re.compile(r"^ {0,3}(#{1,6}(\s|$)|>|`{3,}|~{3,}|\|)")


def _normalize_lists(text: str) -> str:
    """Re-indent CommonMark (GitHub) lists for Python-Markdown.

    The repository is written for GitHub, where a list may follow a paragraph
    without a blank line and nested blocks align with the parent item's text
    (two spaces under ``-``, three under ``1.``).  Python-Markdown needs a blank
    line before a list and four spaces per nesting level, and otherwise renders
    nested lists, tables, and code fences as flat text.  This rewrites list
    structure only; it never changes the content of a code fence.
    """
    output: list[str] = []
    # Each open list item: [source content column, nesting depth, holds a blank line].
    stack: list[list] = []
    previous = "blank"  # blank | item | text | other
    fence: tuple[str, int, int] | None = None  # (character, length, shift)

    for raw in text.split("\n"):
        line = raw.expandtabs(4)
        stripped = line.lstrip(" ")
        indent = len(line) - len(stripped)

        if fence is not None:
            character, length, shift = fence
            if re.match(rf"^ *{re.escape(character)}{{{length},}}[ \t]*$", line):
                fence = None
            output.append(_shift(line, shift) if stripped else "")
            previous = "other"
            continue

        if not stripped:
            for entry in stack:
                entry[2] = True
            output.append("")
            previous = "blank"
            continue

        item = LIST_ITEM.match(line)
        if item and BLOCK_START.match(line[indent:]):
            item = None

        if item:
            open_items = len(stack)
            loose = False
            while stack and indent < stack[-1][0]:
                loose = stack.pop()[2]
            depth = len(stack)
            # A new list right after paragraph text, or the next item of a
            # list whose previous item holds blank-separated blocks.
            if (previous == "text" and open_items == depth) or (
                previous != "blank" and loose
            ):
                output.append("")
            gap = item.group("gap")
            content = indent + len(item.group("marker")) + (len(gap) or 1)
            stack.append([content, depth, False])
            output.append(" " * (4 * depth) + line[indent:])
            previous = "item"
            continue

        if stack:
            lazy = previous in ("item", "text") and not BLOCK_START.match(line)
            while stack and indent < stack[-1][0] and not lazy:
                stack.pop()
            if stack:
                content, depth, _ = stack[-1]
                shift = 4 * (depth + 1) - content
                opening = FENCE_OPEN.match(line)
                if opening:
                    marker = opening.group("marker")
                    fence = (marker[0], len(marker), shift)
                new_line = _shift(line, shift) if indent >= content else (
                    " " * (4 * (depth + 1)) + stripped
                )
                output.append(new_line)
                previous = "other" if opening or BLOCK_START.match(line) else "text"
                continue

        opening = FENCE_OPEN.match(line)
        if opening and indent <= 3:
            marker = opening.group("marker")
            fence = (marker[0], len(marker), 0)
        output.append(raw)
        previous = "other" if opening or BLOCK_START.match(line) else "text"

    return "\n".join(output)


def _shift(line: str, shift: int) -> str:
    stripped = line.lstrip(" ")
    indent = len(line) - len(stripped)
    return " " * max(0, indent + shift) + stripped


def _rewrite_lists(markdown: Path) -> bool:
    original = markdown.read_text(encoding="utf-8")
    rewritten = _normalize_lists(original)
    if rewritten != original:
        markdown.write_text(rewritten, encoding="utf-8")
    return rewritten != original


def _scan_lines(text: str):
    """Yield ``(line_number, line, body, fenced)`` for each line of ``text``.

    ``body`` is the line without its newline; ``fenced`` is true for code-fence
    delimiters and the lines between them.
    """
    fence_character: str | None = None
    fence_length = 0
    for line_number, line in enumerate(text.splitlines(keepends=True), start=1):
        body = line.rstrip("\r\n")
        if fence_character is not None:
            closing_fence = re.match(
                rf"^[ ]{{0,3}}{re.escape(fence_character)}{{{fence_length},}}[ \t]*$",
                body,
            )
            if closing_fence:
                fence_character = None
                fence_length = 0
            yield line_number, line, body, True
            continue

        opening_fence = re.match(r"^[ ]{0,3}(`{3,}|~{3,})", body)
        if opening_fence:
            marker = opening_fence.group(1)
            fence_character = marker[0]
            fence_length = len(marker)
            yield line_number, line, body, True
            continue

        yield line_number, line, body, False


def _rewrite_figure_links(markdown: Path, docs_root: Path) -> int:
    original = markdown.read_text(encoding="utf-8")
    rewritten_lines: list[str] = []
    count = 0

    for line_number, line, body, fenced in _scan_lines(original):
        newline = line[len(body):]
        if fenced:
            rewritten_lines.append(line)
            continue

        match = FIGURE_REFERENCE.fullmatch(body)
        if match:
            rendered = _render_figure_reference(match, markdown, docs_root)
            rewritten_lines.append(rendered + newline)
            count += 1
            continue

        if DRAWIO_LINK.search(_inline_code_removed(body)):
            raise PagesBuildError(
                f"invalid draw.io figure reference at {markdown}:{line_number}; "
                "put one '[Figure N — caption](file.drawio)' reference on its own line"
            )
        rewritten_lines.append(line)

    rewritten = "".join(rewritten_lines)
    if rewritten != original:
        markdown.write_text(rewritten, encoding="utf-8")
    return count


QUOTE_START = re.compile(r"^ *>")


def _accidental_quotes(text: str) -> list[int]:
    """Return line numbers where a wrapped line accidentally starts a quote.

    A line beginning with ``>`` right after paragraph text interrupts the
    paragraph and opens a blockquote, which is how hard-wrapped paths such as
    ``Menu > Submenu`` break a reference entry.  An intended quote is preceded
    by a blank line or by another quoted line.  Code fences are skipped.
    """
    found: list[int] = []
    previous = ""
    fence: tuple[str, int] | None = None
    for number, line in enumerate(text.splitlines(), start=1):
        if fence is not None:
            character, length = fence
            if re.match(rf"^ *{re.escape(character)}{{{length},}}[ \t]*$", line):
                fence = None
            previous = ""
            continue
        opening = FENCE_OPEN.match(line)
        if opening:
            marker = opening.group("marker")
            fence = (marker[0], len(marker))
            previous = ""
            continue
        if QUOTE_START.match(line) and previous.strip() and not QUOTE_START.match(previous):
            found.append(number)
        previous = line
    return found


def _published_sources(repository_root: Path) -> list[Path]:
    sources = [repository_root / "SKILL.md", repository_root / "README.md"]
    for name in ("skills", "docs"):
        sources.extend(sorted((repository_root / name).rglob("*.md")))
    return sources


def check_accidental_quotes(repository_root: Path) -> None:
    """Fail on accidental blockquotes in the published Markdown sources.

    Reads the sources in place, so it needs no assembled build directory and
    reports line numbers as they appear in the repository.
    """
    problems = []
    for markdown in _published_sources(repository_root):
        source = markdown.relative_to(repository_root).as_posix()
        for number in _accidental_quotes(markdown.read_text(encoding="utf-8")):
            problems.append(f"{source}:{number}")
    if problems:
        listed = "\n  - ".join(problems)
        raise PagesBuildError(
            "line(s) start with '>' right after paragraph text, which opens an "
            "unintended blockquote; re-wrap so '>' is not the first character, or "
            f"put a blank line before an intended quote:\n  - {listed}"
        )


def check_figure_references(repository_root: Path) -> None:
    """Fail on draw.io links the figure rewrite would reject.

    Each ``.drawio`` link outside code must be a ``[Figure N — caption]``
    reference on its own line, pointing inside ``skills/`` or ``docs/``.
    Reads the sources in place, so no SVG exports are needed.
    """
    published = [(repository_root / name).resolve() for name in ("skills", "docs")]
    problems = []
    for markdown in _published_sources(repository_root):
        source = markdown.relative_to(repository_root).as_posix()
        text = markdown.read_text(encoding="utf-8")
        for number, _line, body, fenced in _scan_lines(text):
            if fenced:
                continue
            match = FIGURE_REFERENCE.fullmatch(body)
            if match:
                target = (markdown.parent / match.group("target")).resolve()
                if not any(target.is_relative_to(root) for root in published):
                    problems.append(
                        f"{source}:{number}: draw.io link escapes skills/ and docs/: "
                        f"{match.group('target')}"
                    )
            elif DRAWIO_LINK.search(_inline_code_removed(body)):
                problems.append(
                    f"{source}:{number}: invalid draw.io figure reference; put one "
                    "'[Figure N — caption](file.drawio)' reference on its own line"
                )
    if problems:
        listed = "\n  - ".join(problems)
        raise PagesBuildError(f"draw.io figure link problem(s):\n  - {listed}")


ATX_HEADING = re.compile(r"^ {0,3}#{1,6}[ \t]+(?P<text>.*?)(?:[ \t]+#+)?[ \t]*$")
INLINE_LINK_TEXT = re.compile(r"!?\[(?P<label>[^\]\n]*)\]\([^)\n]*\)")


def _heading_anchors(text: str) -> set[str]:
    """Return the site anchors for the ATX headings in ``text``.

    Matches the toc extension: inline link markup is reduced to its label,
    the rest goes through the same slug as link fragments, and repeated
    headings get ``_1``, ``_2`` suffixes.
    """
    anchors: set[str] = set()
    for _number, _line, body, fenced in _scan_lines(text):
        if fenced:
            continue
        heading = ATX_HEADING.match(body)
        if not heading:
            continue
        slug = _mkdocs_slug(INLINE_LINK_TEXT.sub(r"\g<label>", heading.group("text")))
        anchor, count = slug, 0
        while anchor in anchors:
            count += 1
            anchor = f"{slug}_{count}"
        anchors.add(anchor)
    return anchors


def check_anchors(repository_root: Path) -> None:
    """Fail on ``#fragment`` links that match no heading in their target.

    Covers same-page anchors and anchors into other published Markdown files.
    Links to files outside the published sources become repository links on
    the site and are not checked.
    """
    root = repository_root.resolve()
    sources = _published_sources(repository_root)
    published = {path.resolve() for path in sources}
    anchors: dict[Path, set[str]] = {}
    problems = []
    for markdown in sources:
        source = markdown.relative_to(repository_root).as_posix()
        text = markdown.read_text(encoding="utf-8")
        for number, _line, body, fenced in _scan_lines(text):
            if fenced:
                continue
            for match in MARKDOWN_LINK.finditer(_inline_code_removed(body)):
                path_part, separator, fragment = match.group("target").partition("#")
                if not separator or not fragment:
                    continue
                if path_part.startswith(("/", "http://", "https://", "mailto:")):
                    continue
                if path_part:
                    target = (markdown.parent / unquote(path_part)).resolve()
                else:
                    target = markdown.resolve()
                if target not in published:
                    continue
                if target not in anchors:
                    anchors[target] = _heading_anchors(target.read_text(encoding="utf-8"))
                if _mkdocs_slug(fragment) not in anchors[target]:
                    shown = target.relative_to(root).as_posix() if path_part else "this page"
                    problems.append(
                        f"{source}:{number}: no heading for #{fragment} in {shown}"
                    )
    if problems:
        listed = "\n  - ".join(problems)
        raise PagesBuildError(f"link anchor(s) match no heading:\n  - {listed}")


def check_sources(repository_root: Path) -> None:
    """Run every check that reads only the Markdown sources."""
    check_accidental_quotes(repository_root)
    check_figure_references(repository_root)
    check_anchors(repository_root)


FRONT_MATTER = re.compile(r"\A---\n(?P<body>.*?\n)---\n", re.DOTALL)


def _drop_front_matter_keys(markdown: Path, keys: set[str]) -> bool:
    """Remove top-level YAML front-matter keys (and their indented continuations).

    SKILL.md's ``description`` is written to trigger the agent skill.  On the
    home page it would become the meta description and link-preview text, so
    it is dropped there and the site falls back to ``site_description``.
    """
    original = markdown.read_text(encoding="utf-8")
    match = FRONT_MATTER.match(original)
    if not match:
        return False
    kept: list[str] = []
    dropping = False
    for line in match.group("body").splitlines(keepends=True):
        key = re.match(r"^([A-Za-z0-9_-]+)\s*:", line)
        if key:
            dropping = key.group(1) in keys
        elif not line.startswith((" ", "\t")) and line.strip():
            dropping = False
        if not dropping:
            kept.append(line)
    rewritten = f"---\n{''.join(kept)}---\n" + original[match.end():]
    if rewritten != original:
        markdown.write_text(rewritten, encoding="utf-8")
    return rewritten != original


def _site_name(repository_root: Path) -> str | None:
    config = repository_root / "mkdocs.yml"
    if not config.is_file():
        return None
    match = re.search(r"^site_name:\s*(.+?)\s*$", config.read_text(encoding="utf-8"), re.MULTILINE)
    return match.group(1).strip("\"'") if match else None


def _set_home_card_title(markdown: Path, title: str) -> None:
    """Title the home page's social card with the site name.

    The card otherwise shows the page's H1, which on the home page is the
    skill's name (``net-architect``).  The browser title is left unchanged.
    """
    original = markdown.read_text(encoding="utf-8")
    block = f"social:\n  cards_layout_options:\n    title: {title}\n"
    match = FRONT_MATTER.match(original)
    if match:
        rewritten = f"---\n{match.group('body')}{block}---\n" + original[match.end():]
    else:
        rewritten = f"---\n{block}---\n\n" + original
    markdown.write_text(rewritten, encoding="utf-8")


def _page_title(markdown: Path) -> str:
    for line in markdown.read_text(encoding="utf-8").splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return markdown.stem.replace("-", " ").replace("_", " ").title()


def _contains_markdown(directory: Path) -> bool:
    return any(
        path.is_file() and not any(part.startswith("_") for part in path.relative_to(directory).parts)
        for path in directory.rglob("*.md")
    )


def _create_directory_indexes(docs_root: Path) -> int:
    created = 0
    directories = sorted(
        (path for path in docs_root.rglob("*") if path.is_dir()),
        key=lambda path: len(path.parts),
        reverse=True,
    )
    for directory in directories:
        if directory.name.startswith("_") or not _contains_markdown(directory):
            continue
        index = directory / "index.md"
        if index.exists():
            continue
        readme = directory / "README.md"
        if readme.exists():
            readme.replace(index)
            created += 1
            continue

        title = directory.name.replace("-", " ").replace("_", " ").title()
        entries: list[str] = []
        for child in sorted(directory.iterdir(), key=lambda path: path.name.casefold()):
            if child.name.startswith("_"):
                continue
            if child.is_dir() and _contains_markdown(child):
                label = child.name.replace("-", " ").replace("_", " ").title()
                entries.append(f"- [{label}]({child.name}/index.md)")
            elif child.suffix == ".md" and child.name not in {"index.md", "README.md"}:
                entries.append(f"- [{_page_title(child)}]({child.name})")
        index.write_text(f"# {title}\n\n" + "\n".join(entries) + "\n", encoding="utf-8")
        created += 1
    return created


def _source_parent(markdown: Path, docs_root: Path, repository_root: Path) -> Path:
    relative = markdown.relative_to(docs_root)
    if relative.as_posix() in {"index.md", "about.md"}:
        return repository_root
    return repository_root / relative.parent


def _mkdocs_slug(fragment: str) -> str:
    value = unicodedata.normalize("NFKD", unquote(fragment))
    value = value.encode("ascii", "ignore").decode("ascii").lower()
    value = re.sub(r"[^\w\s-]", "", value).strip()
    return re.sub(r"[-\s]+", "-", value)


def _rewrite_local_links(
    markdown: Path,
    docs_root: Path,
    repository_root: Path,
    repository_url: str | None,
) -> int:
    original = markdown.read_text(encoding="utf-8")

    def replacement(match: re.Match[str]) -> str:
        label = match.group("label")
        target = match.group("target")
        if target.startswith("#"):
            # Same-page anchors use GitHub's slug ("a--b" for "A / B"); the
            # site uses the Python-Markdown slug, as for cross-file anchors.
            return f"[{label}](#{_mkdocs_slug(target[1:])})"
        if target.startswith(("/", "http://", "https://", "mailto:")):
            return match.group(0)

        path_part, separator, fragment = target.partition("#")
        decoded = unquote(path_part)
        staged_target = (markdown.parent / decoded).resolve()
        try:
            staged_target.relative_to(docs_root.resolve())
        except ValueError:
            return match.group(0)

        suffix = f"#{_mkdocs_slug(fragment)}" if separator else ""
        alias: Path | None = None
        if staged_target == docs_root / "SKILL.md":
            alias = docs_root / "index.md"
        elif staged_target == docs_root / "README.md":
            alias = docs_root / "about.md"
        elif staged_target.name == "README.md" and (staged_target.parent / "index.md").is_file():
            alias = staged_target.parent / "index.md"
        if alias is not None:
            rewritten = _relative_url(alias, markdown.parent) + suffix
            return f"[{label}]({rewritten})"
        if staged_target.is_dir() and (staged_target / "index.md").is_file():
            rewritten = path_part.rstrip("/") + "/index.md" + suffix
            return f"[{label}]({rewritten})"
        if staged_target.exists():
            if separator and suffix != f"#{fragment}":
                return f"[{label}]({path_part}{suffix})"
            return match.group(0)

        source_target = (_source_parent(markdown, docs_root, repository_root) / decoded).resolve()
        try:
            relative_source = source_target.relative_to(repository_root.resolve())
        except ValueError:
            return match.group(0)
        if repository_url and source_target.exists():
            view = "tree" if source_target.is_dir() else "blob"
            external = f"{repository_url.rstrip('/')}/{view}/main/{relative_source.as_posix()}{suffix}"
            return f"[{label}]({external})"
        return match.group(0)

    rewritten, count = MARKDOWN_LINK.subn(replacement, original)
    if rewritten != original:
        markdown.write_text(rewritten, encoding="utf-8")
    return count


def assemble(
    repository_root: Path,
    build_root: Path,
    repository_url: str | None = None,
) -> tuple[int, int, int]:
    repository_root = repository_root.resolve()
    build_root = build_root.resolve()
    if build_root.parent != repository_root or build_root.name != ".pages-build":
        raise PagesBuildError(
            "the build directory must be <repository>/.pages-build"
        )

    required = [repository_root / "SKILL.md", repository_root / "README.md"]
    required.extend(repository_root / name for name in ("skills", "docs"))
    missing = [str(path) for path in required if not path.exists()]
    if missing:
        raise PagesBuildError(f"required publication source is missing: {', '.join(missing)}")

    if build_root.exists():
        shutil.rmtree(build_root)
    docs_root = build_root / "docs"
    docs_root.mkdir(parents=True)

    shutil.copy2(repository_root / "SKILL.md", docs_root / "index.md")
    _drop_front_matter_keys(docs_root / "index.md", {"description"})
    site_name = _site_name(repository_root)
    if site_name:
        _set_home_card_title(docs_root / "index.md", site_name)
    shutil.copy2(repository_root / "README.md", docs_root / "about.md")
    shutil.copytree(repository_root / "skills", docs_root / "skills")
    shutil.copytree(repository_root / "docs", docs_root / "docs")

    drawio_files = sorted(docs_root.rglob("*.drawio"))
    missing_exports = [str(path) for path in drawio_files if not _rendered_svgs(path)]
    if missing_exports:
        rendered = "\n  - ".join(missing_exports)
        raise PagesBuildError(f"missing SVG export(s):\n  - {rendered}")

    check_sources(repository_root)
    directory_indexes = _create_directory_indexes(docs_root)
    for markdown in sorted(docs_root.rglob("*.md")):
        _rewrite_lists(markdown)
    rewritten_figures = sum(
        _rewrite_figure_links(markdown, docs_root)
        for markdown in sorted(docs_root.rglob("*.md"))
    )
    for markdown in sorted(docs_root.rglob("*.md")):
        _rewrite_local_links(
            markdown,
            docs_root,
            repository_root,
            repository_url,
        )
    return len(drawio_files), rewritten_figures, directory_indexes


def parse_args() -> argparse.Namespace:
    repository_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--repository-root",
        type=Path,
        default=repository_root,
        help="repository root (defaults to the parent of tools/)",
    )
    parser.add_argument(
        "--build-root",
        type=Path,
        default=repository_root / ".pages-build",
        help="must resolve to <repository>/.pages-build",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="only check the Markdown sources in place; do not assemble",
    )
    parser.add_argument(
        "--repository-url",
        help="public repository URL used for source files outside skills/ and docs/",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.check:
        try:
            check_sources(args.repository_root)
        except (OSError, PagesBuildError) as error:
            print(f"error: {error}", file=sys.stderr)
            return 1
        print("Markdown source checks passed")
        return 0
    try:
        diagrams, links, indexes = assemble(
            args.repository_root,
            args.build_root,
            args.repository_url,
        )
    except (OSError, PagesBuildError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    print(
        f"assembled {args.build_root / 'docs'}: "
        f"{diagrams} diagram(s), {links} published figure link(s), "
        f"{indexes} generated directory index(es)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

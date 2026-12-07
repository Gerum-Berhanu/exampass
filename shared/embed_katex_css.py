# -*- coding: utf-8 -*-
"""Inline KaTeX CSS + woff2 fonts as data URIs into every notes/exam HTML.

After this, a single HTML file opens correctly with no sibling folders.
Run:  python shared/embed_katex_css.py
"""
from __future__ import annotations

import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = Path(__file__).resolve().parent
KATEX_DIR = SHARED / "katex"
CSS_PATH = KATEX_DIR / "katex.min.css"
MARK = 'data-katex="css"'

LINK_RE = re.compile(
    r'[ \t]*<link\s+rel="stylesheet"\s+href="[^"]*katex\.min\.css"[^>]*>\s*\n?',
    re.I,
)
STYLE_RE = re.compile(
    rf'[ \t]*<style\s+{re.escape(MARK)}>[\s\S]*?</style>\s*\n?',
    re.I,
)


def build_css() -> str:
    css = CSS_PATH.read_text(encoding="utf-8")
    fonts = KATEX_DIR / "fonts"

    def repl(m: re.Match) -> str:
        rel = m.group(1)  # fonts/Name.woff2
        # Prefer only woff2 in the inlined bundle
        name = Path(rel).name
        if not name.endswith(".woff2"):
            return m.group(0)
        fpath = fonts / name
        if not fpath.exists():
            return m.group(0)
        b64 = base64.b64encode(fpath.read_bytes()).decode("ascii")
        return f'url(data:font/woff2;base64,{b64}) format("woff2")'

    # Replace each url(fonts/....woff2) ... keep chain but we rewrite whole src lists:
    # Simpler: for each @font-face, rebuild src with only embedded woff2.
    def font_face(m: re.Match) -> str:
        block = m.group(0)
        urls = re.findall(r"url\((fonts/[^)]+\.woff2)\)", block)
        if not urls:
            return block
        parts = []
        for rel in urls:
            fpath = fonts / Path(rel).name
            if not fpath.exists():
                continue
            b64 = base64.b64encode(fpath.read_bytes()).decode("ascii")
            parts.append(f'url(data:font/woff2;base64,{b64}) format("woff2")')
        if not parts:
            return block
        return re.sub(r"src:[^;}]+", "src:" + ",".join(parts), block, count=1)

    css = re.sub(r"@font-face\{[^}]+\}", font_face, css)
    return css


GENERATED = ROOT / "generated"


def targets() -> list[Path]:
    files: list[Path] = []
    for folder in ("brief", "quick", "mock", "extended", "ultra", "mini-ultra"):
        d = GENERATED / folder
        if d.is_dir():
            files.extend(sorted(d.glob("*.html")))
    files.extend(sorted(SHARED.glob("skeleton-*.html")))
    return files


def embed(html: str, css: str) -> str:
    block = (
        f"<style {MARK}>\n"
        "/* KaTeX CSS + fonts inlined for single-file sharing. */\n"
        f"{css}\n"
        "</style>\n"
    )
    if STYLE_RE.search(html):
        html = STYLE_RE.sub(block, html, count=1)
    elif LINK_RE.search(html):
        html = LINK_RE.sub(block, html, count=1)
    else:
        html = html.replace("</head>", block + "</head>", 1)
    # drop any remaining external katex css links
    html = LINK_RE.sub("", html)
    return html


def main() -> None:
    css = build_css()
    print("inlined css chars", len(css))
    for path in targets():
        old = path.read_text(encoding="utf-8")
        new = embed(old, css)
        path.write_text(new, encoding="utf-8")
        print("embedded katex css ->", path.relative_to(ROOT))


if __name__ == "__main__":
    main()

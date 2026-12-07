# -*- coding: utf-8 -*-
"""Paste shared/shell.css and shared/shell.js into every notes/exam HTML file.

Each page stays self-contained so it can be shared alone.
Edit shell.css / shell.js, then run:  python shared/embed_shell.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = Path(__file__).resolve().parent
GENERATED = ROOT / "generated"

CSS_MARK = 'data-shell="css"'
JS_MARK = 'data-shell="js"'

CSS_LINK = re.compile(
    r'[ \t]*<link\s+rel="stylesheet"\s+href="(?:\.\./)*(?:shared/)?shell\.css"\s*/?>\s*\n?',
    re.I,
)
JS_SRC = re.compile(
    r'[ \t]*<script\s+src="(?:\.\./)*(?:shared/)?shell\.js"[^>]*>\s*</script>\s*\n?',
    re.I,
)
STYLE_BLOCK = re.compile(
    r'[ \t]*<style\s+data-shell="css">[\s\S]*?</style>\s*\n?',
    re.I,
)
SCRIPT_BLOCK = re.compile(
    r'[ \t]*<script\s+data-shell="js">[\s\S]*?</script>\s*\n?',
    re.I,
)


def targets() -> list[Path]:
    files: list[Path] = []
    for folder in ("brief", "quick", "mock", "extended", "ultra", "mini-ultra"):
        d = GENERATED / folder
        if d.is_dir():
            files.extend(sorted(d.glob("*.html")))
    files.extend(sorted(SHARED.glob("skeleton-*.html")))
    return files


def wrap_css(css: str) -> str:
    return (
        f'<style {CSS_MARK}>\n'
        f"/* Canonical source: shared/shell.css — re-run shared/embed_shell.py after edits. */\n"
        f"{css.rstrip()}\n"
        f"</style>\n"
    )


def wrap_js(js: str) -> str:
    return (
        f'<script {JS_MARK}>\n'
        f"/* Canonical source: shared/shell.js — re-run shared/embed_shell.py after edits. */\n"
        f"{js.rstrip()}\n"
        f"</script>\n"
    )


def embed(html: str, css: str, js: str) -> str:
    css_block = wrap_css(css)
    js_block = wrap_js(js)

    if STYLE_BLOCK.search(html):
        html = STYLE_BLOCK.sub(css_block, html, count=1)
    elif CSS_LINK.search(html):
        html = CSS_LINK.sub(css_block, html, count=1)
    else:
        # insert before first KaTeX stylesheet or before </head>
        if re.search(r'katex.*\.css', html, re.I):
            html = re.sub(
                r'([ \t]*<link[^>]+katex[^>]*>)',
                css_block + r"\1",
                html,
                count=1,
                flags=re.I,
            )
        else:
            html = html.replace("</head>", css_block + "</head>", 1)

    if SCRIPT_BLOCK.search(html):
        html = SCRIPT_BLOCK.sub(js_block, html, count=1)
    elif JS_SRC.search(html):
        html = JS_SRC.sub(js_block, html, count=1)
    else:
        html = html.replace("</body>", js_block + "</body>", 1)

    return html


def main() -> None:
    css = (SHARED / "shell.css").read_text(encoding="utf-8")
    js = (SHARED / "shell.js").read_text(encoding="utf-8")
    for path in targets():
        old = path.read_text(encoding="utf-8")
        new = embed(old, css, js)
        path.write_text(new, encoding="utf-8")
        print("embedded", path.relative_to(ROOT))


if __name__ == "__main__":
    main()

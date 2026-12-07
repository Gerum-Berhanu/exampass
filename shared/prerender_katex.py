# -*- coding: utf-8 -*-
"""Pre-render math to static KaTeX HTML. View pages with CSS+fonts only.

  python shared/prerender_katex.py --prepare   # write jobs JSON
  python shared/prerender_katex.py --apply path/to/rendered.json
Or one-shot if Node exists: python shared/prerender_katex.py
"""
from __future__ import annotations
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARED = Path(__file__).resolve().parent
GENERATED = ROOT / "generated"
INLINE_RE = re.compile(r"\\\((.+?)\\\)", re.DOTALL)
DISPLAY_RE = re.compile(r"\\\[(.+?)\\\]", re.DOTALL)
SKIP = re.compile(r"(?is)(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>|<svg\b[^>]*>.*?</svg>)")
JS_TAGS = re.compile(r"[ \t]*<script[^>]+(?:katex\.min\.js|auto-render\.min\.js)[^>]*>\s*</script>\s*\n?", re.I)

def targets():
    files = []
    for folder in ("brief", "quick", "mock", "extended", "ultra", "mini-ultra"):
        d = GENERATED / folder
        if d.is_dir():
            files.extend(sorted(d.glob("*.html")))
    files.extend(sorted(SHARED.glob("skeleton-*.html")))
    return files

def protect(html):
    store = []
    def stash(m):
        store.append(m.group(0)); return f"@@@B{len(store)-1}@@@"
    return SKIP.sub(stash, html), store

def restore(html, store):
    return re.sub(r"@@@B(\d+)@@@", lambda m: store[int(m.group(1))], html)

def norm(tex):
    t = tex.strip()
    t = re.sub(r"\\\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\\\}", r"\\lbrace \1\\rbrace", t)
    t = re.sub(r"\\\\\[([0-9.]+)em\]", r"\\vspace{\1em}", t)
    return t

def collect(html):
    jobs = []
    DISPLAY_RE.sub(lambda m: jobs.append({"tex": norm(m.group(1)), "display": True}) or m.group(0), html)
    INLINE_RE.sub(lambda m: jobs.append({"tex": norm(m.group(1)), "display": False}) or m.group(0), html)
    return jobs

def strip_js(html, in_shared=False):
    # Drop runtime katex.js; CSS+fonts are inlined separately by embed_katex_css.py
    html = JS_TAGS.sub("", html)
    html = re.sub(
        r'[ \t]*<link\s+rel="stylesheet"\s+href="[^"]*katex[^"]*\.css"[^>]*>\s*\n?',
        "", html, flags=re.I,
    )
    return html

def apply_renders(html, rendered):
    it = iter(rendered)
    html = DISPLAY_RE.sub(lambda m: next(it), html)
    html = INLINE_RE.sub(lambda m: next(it), html)
    return html

def prepare():
    all_jobs = []
    meta = []
    for path in targets():
        raw = path.read_text(encoding="utf-8")
        body, _ = protect(raw)
        jobs = collect(body)
        meta.append({"path": str(path.relative_to(ROOT)).replace("\\", "/"), "count": len(jobs)})
        all_jobs.extend(jobs)
    out = SHARED / "_prerender_jobs.json"
    out.write_text(json.dumps({"meta": meta, "jobs": all_jobs}, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {out} jobs={len(all_jobs)} files={len(meta)}")
    return out

def apply(rendered_path: Path):
    data = json.loads(Path(rendered_path).read_text(encoding="utf-8"))
    rendered = data if isinstance(data, list) else data["rendered"]
    i = 0
    for path in targets():
        raw = path.read_text(encoding="utf-8")
        body, store = protect(raw)
        jobs = collect(body)
        chunk = rendered[i : i + len(jobs)]
        i += len(jobs)
        if len(chunk) != len(jobs):
            raise SystemExit(f"count mismatch {path}")
        out = restore(apply_renders(body, chunk), store)
        out = strip_js(out, in_shared=path.parent.name == "shared")
        out = re.sub(r"\n{3,}", "\n\n", out)
        path.write_text(out, encoding="utf-8")
        left = len(INLINE_RE.findall(protect(out)[0])) + len(DISPLAY_RE.findall(protect(out)[0]))
        print(f"{path.relative_to(ROOT)}: {len(jobs)} ok, leftover_delims={left}")
    # Re-inline self-contained KaTeX CSS+fonts
    from embed_katex_css import main as embed_css
    embed_css()
    print("done", i)

if __name__ == "__main__":
    if "--prepare" in sys.argv:
        prepare()
    elif "--apply" in sys.argv:
        apply(Path(sys.argv[sys.argv.index("--apply") + 1]))
    else:
        prepare()
        print("Next: open shared/prerender_harness.html, render jobs, then --apply")

# Shared shell

Reusable chrome for course notes and mock exams. Each finished HTML file is **fully self-contained**: shell CSS/JS, pre-rendered math, and KaTeX CSS+fonts are all inside the file. Copy one HTML anywhere and open it.

## Workspace layout

| Folder | Role |
|---|---|
| `resource/` | Raw original uploads (PDFs, slides, etc.) |
| `extracted/` | Clean pack derived from `resource/` |
| `generated/` | Published HTML notes and exams |
| `generated/brief/` · `quick/` · `extended/` · `ultra/` · `mini-ultra/` · `mock/` | Mode/type subfolders |
| `prompts/` | `context.txt` + generation prompts (`extract`, `note`, `exam`) |
| `shared/` | Shell, skeletons, KaTeX, embed/prerender tools |

## Files here

| File | Role |
|---|---|
| `shell.css` / `shell.js` | Canonical look and question UI |
| `embed_shell.py` | Pastes shell into every page |
| `embed_katex_css.py` | Inlines KaTeX CSS + fonts (data URIs) for single-file sharing |
| `katex/` | Source CSS/fonts/`katex.min.js` for builds and prerender harness |
| `prerender_katex.py` / `prerender_harness.html` | Bake formulas into HTML |
| `katex.md` | Formula conventions |
| `diagrams.md` | SVG teaching-figure recipe |
| `skeleton-*.html` | Templates |

```bash
python shared/embed_shell.py
python shared/embed_katex_css.py
```

## Wire a page

Copy a skeleton into the matching `generated/…` folder. Keep inlined shell. Pre-render math, then run both embed scripts before sharing.

- Brief / extended: sidebar + questions
- Quick: `page-quick`, no sidebar/questions
- Mock: `data-picks-key="mock-exam-picks"`, no sidebar

## Questions

Group by type under headings. Include Diagram drawing only when the prompt lists it and a drawing is required. Teaching figures in the body do not need that question type.

- Multiple choice: `ol.choices` + Clear. Keep all four options matched in length, detail, and polish — the correct one must not stand out by wording alone; put the explanation in the hidden reason
- Fill in the blank: put `________` in the stem (or `class="blank"` / `<span class="blank-slot"></span>`). Shell turns those into text inputs with Clear; Show all / Clear all apply too
- Workout: written solve/explain — shell adds a freeform textarea + Clear; Show all / Clear all apply. No “draw the …” unless Question types lists Diagram drawing separately

## Writers / agents

1. Copy skeleton; fill content under `generated/`.
2. Draft math with `\(...\)` / `\[...\]`, then prerender.
3. Edit shell in `shared/`, then `embed_shell.py` and `embed_katex_css.py`.
4. Reuse `katex.md` and `diagrams.md`.

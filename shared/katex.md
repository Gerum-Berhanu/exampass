# KaTeX (pre-rendered, single-file offline)

Math HTML is baked into each page under `generated/`. KaTeX **CSS + fonts** are also inlined (`<style data-katex="css">`), so one HTML file works alone with no `shared/` folder beside it.

## Draft → publish

1. Write `\(...\)` / `\[...\]` (see rules below).
2. `python shared/prerender_katex.py --prepare` then render + `--apply …`
3. `python shared/embed_shell.py`
4. `python shared/embed_katex_css.py` (if not already run by `--apply`)

## Rules

- Inline: `\(...\)` · Display: `\[...\]` in `<div class="formula">`
- Sets: `\lbrace a_{n}\rbrace`
- Two stacked formulas → two `.formula` blocks (no `\vspace`, no `\\[…]`)
- One continuous math span per formula

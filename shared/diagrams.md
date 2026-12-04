# Diagrams (reuse this draw.io-style SVG recipe)

Use for teaching figures in the chapter body. Diagram drawing **questions** exist only when Question types names that type explicitly. Workout is not drawing — never turn a workout into “draw the diagram,” and do not put SVG answers on ordinary workouts.

Redraw figures from the upload as inline SVG. Do not fake connections with CSS flex/grid boxes. Put teaching figures in `<figure class="draw">` in notes. Use `<div class="draw">` inside a revealed answer only for an explicit Diagram drawing question.

## Rules

1. Real `<line>` / `<path>` between shapes; markers for arrows when needed.
2. Boxes: `<rect rx="4">`. Nodes: `<circle>` or small rects. Diamonds only when the source uses them.
3. Constraint / multiplicity labels sit **under** their lines, never on top of boxes.
4. Wide gaps and padding: leave empty margin in the `viewBox`.
5. Colors that follow the shell: stroke/fill `#1c1b18`, soft stroke `#5c574e`, box fill `#fff`. Dark theme is handled by CSS filters on `.draw` / `figure` — keep strokes dark so the filter works.
6. Always set `role="img"` and a short `aria-label`.
7. Math inside SVG `<text>` stays plain (KaTeX does not render SVG text). Prefer ASCII-friendly labels there; put the precise formula in a `<figcaption>` or `.why` with KaTeX.

## Skeleton (boxes + arrows)

```html
<figure class="draw">
  <svg viewBox="0 0 660 140" role="img" aria-label="Short description of the figure.">
    <defs>
      <marker id="arrUnique" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="10" markerHeight="8" orient="auto">
        <path d="M1,1 L9,4 L1,7" fill="none" stroke="#1c1b18" stroke-width="1.5"/>
      </marker>
    </defs>
    <g fill="#fff" stroke="#1c1b18" stroke-width="1.5">
      <rect x="20" y="40" width="100" height="40" rx="4"/>
      <rect x="220" y="40" width="100" height="40" rx="4"/>
    </g>
    <g stroke="#1c1b18" stroke-width="1.5" marker-end="url(#arrUnique)">
      <line x1="120" y1="60" x2="218" y2="60"/>
    </g>
    <g font-family="system-ui,sans-serif" font-size="14" text-anchor="middle">
      <text x="70" y="65">A</text>
      <text x="270" y="65">B</text>
    </g>
    <text x="170" y="100" text-anchor="middle" font-size="12">label under the line</text>
  </svg>
  <figcaption>One sentence; KaTeX allowed here: \(a_{n}=r a_{n-1}\).</figcaption>
</figure>
```

Use a **unique** `marker id` on every page (or per figure) so multiple SVGs do not clash.

## Tree / branching

Draw parent→child with `<line>`, then place node shapes, then labels. Leave room at the bottom for a caption row inside the SVG if needed.

## Flowchart

Top-to-bottom or left-to-right boxes; branch with two lines from one node; merge back before the next step. Same stroke and `rx="4"` as above.

## ER-style / constraints

Put multiplicity text (`1`, `N`, `0..1`) centered under the connector, offset below the line midpoint so it never covers a box or diamond.

## Checklist

1. Can you trace every connection as an actual SVG line?
2. Do labels clear the shapes by a comfortable gap?
3. Is the `viewBox` wide enough that nothing sits on the edge?
4. Does the figure match something the upload actually shows?

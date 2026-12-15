# Last One — Measurements & Construction

All values are CSS pixels for H5 and SwiftUI points for native unless noted. The source code remains authoritative for current rendering.

## Medium widget

| Property | Value |
|---|---|
| Artboard at 390 × 844 viewport | 338 × 158 |
| Artboard at 430 × 932 viewport | 364 × 170 |
| CSS width | 100%, maximum 364 |
| CSS aspect ratio | 364 / 170 |
| CSS minimum height | 148 |
| Radius | 24 |
| Border | 0.5, warm white at 78% opacity |
| Padding | 12 top / 16 horizontal / 10 bottom |
| Background | Warm light linear gradient, 145° on web |
| Web backdrop | Blur 28, saturation 115% |
| Main grid | 1.02fr / 1fr, gap 12 |
| Main height | Container height minus 28 for history footer |

The verified browser rendering at 390 px was 338 × 157.84375 because of aspect-ratio calculation; design artboards round this to 338 × 158.

## Pack

| Property | Value |
|---|---|
| Width | 76% of left column, maximum 102 |
| Height | 100% of main content area |
| CSS radius | 6 top / 8 bottom |
| Native clip radius | 7 |
| CSS perspective | Perspective 400, rotateY −2° |
| Lid | Absolute top, 31% height |
| Chamber | Top 7, horizontal inset 5, height 35 |
| Sleeve | Bottom anchored, 70% height |
| Sleeve internal padding | 31 top / 5 horizontal / 5 bottom |
| Rooftop | Top 2, height 31 |
| Sleeve top fold | Height 3 |
| Bottom seam | Horizontal inset 3, bottom 3, height 2 |

### Layer order

1. Red outer shell and cast shadow.
2. Lid with fold/highlight/seam.
3. Recessed dark chamber.
4. Irregular silver foil.
5. Cigarette row.
6. White paper sleeve.
7. Red rooftop triangles.
8. PM reference crest, Marlboro reference wordmark, RED variant.
9. Bottom fold/highlight.

## Cigarettes

| Property | Full | Half |
|---|---:|---:|
| Stored units | 2 | 1 |
| Total compact height | 32 | 23 |
| Filter height | 12 | 12 |
| Metallic band | 2 | 2 |
| White paper height | 18 | 9 |
| Width | 9 | 9 |
| CSS minimum shrunken width | 4 | 4 |
| Row gap | 2 | 2 |

- Bottom align the row.
- Render only the latest eight current-day entries.
- Web natural offsets: every `3n+1` item has bottom margin 1; every `3n+2` has bottom margin 2.
- Native uses a 1-point bottom offset for every third index.
- Overflow badge: `+(entryCount - 8)` at the chamber’s bottom trailing edge.
- Filter is always at the top; no lit ember.

## Controls

| Property | Value |
|---|---|
| Undo hit target | 44 × 44 |
| Undo visual glyph | Approximately 16 |
| Undo disabled opacity | Web 0.28; native 0.30 |
| Undo pressed scale | 0.94 web |
| Log layout | Two equal columns, gap 7 |
| Log minimum height | 44 |
| Log radius | 12 |
| Log horizontal padding | 5 web |
| Log pressed scale | 0.97 |
| Log disabled opacity | 0.48 web |
| Full button | Pack-red fill, light text |
| Half button | Soft dark translucent fill, primary text |

## Typography

| Role | Size | Weight | Other |
|---|---:|---:|---|
| TODAY | 11 | 700 | Tracking 0.13em web / 1.2 native |
| Main count | 38 | 700 | Tabular digits; tight tracking |
| Counter noun | 11 | 500 | Soft ink |
| Log amount | 19 web / 18 native | Bold | Tight tracking |
| Log title | 11 | 600–650 | — |
| History | 11 | 500; today 700+ | Tabular digits |
| Save state | 11 | 550 | — |
| Toast | 13 | 400 | Line height 1.45 |
| Pack brand | 21–27 web / 27 native | 700 | Condensed serif |
| Pack crest | 6 | 700 | Serif |
| Pack variant | 8 | 700–750 | Tracking 0.25em web / 2 native |

## History

- Seven equal columns, gap 5.
- Footer height 28, top padding 5, top divider 1 at low opacity.
- Web week-strip height 23; value row 10; track row 4; track height 3.
- Web scale: zero = 0.12; nonzero = `max(0.20, units / max(2, weekMaximum))`.
- Native nominal bar width: `28 × units / max(1, weekMaximum)`, with minimum fill width 3.
- Numeric totals are authoritative; do not infer exact consumption from bar length alone.

## Responsive shell

- Minimum viewport width: 320.
- Mobile screen minimum height: `100dvh`.
- Desktop: fixed phone-frame preview; inner screen must reset `min-height: 0` to avoid overflowing the frame.
- Use `viewport-fit=cover` and safe-area-aware bottom controls/indicator.
- Prevent horizontal overflow from pack, controls, and notices.

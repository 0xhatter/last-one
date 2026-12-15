# Last One — Design Rebuild Guide

## Editable assets

The SVG files in `design/svg/` contain named groups, standard vector shapes, gradients, patterns, and editable text. They can be opened in Figma, Sketch, Illustrator, Affinity Designer, Inkscape, or a text editor.

- `pack-open.svg`: assembled open pack with mixed half/full entries.
- `pack-layers.svg`: exploded construction and layer-order reference.
- `cigarette-full.svg` / `cigarette-half.svg`: transparent individual assets.
- `widget-338x158.svg`: exact small medium-widget artboard.
- `widget-364x170.svg`: exact large medium-widget artboard.
- `component-state-sheet.svg`: reusable control and system states.

PNG files in `design/previews/` are viewing aids only; edit the SVG sources.

## Suggested design-tool structure

```text
Last One
├── 00 Foundations
│   ├── Colors / native + web
│   ├── Typography
│   ├── Spacing / radius / motion
│   └── Brand-replacement note
├── 01 Components
│   ├── Cigarette / Full / Half
│   ├── Pack / Empty / Mixed / Overflow
│   ├── Button / Half / Full × Default / Pressed / Disabled / Focus
│   ├── Undo / Enabled / Disabled
│   ├── Counter / Loading / Zero / Whole / Half
│   └── Week / Empty / Populated / Today
├── 02 Widget
│   ├── Medium / 338 × 158
│   └── Medium / 364 × 170
└── 03 H5 Context
    ├── 390 × 844
    └── 430 × 932
```

## Rebuilding the pack

1. Create a 102 × 106 base component.
2. Add the red shell and subtle shadow.
3. Add the lid at 31% height.
4. Add the 35-high recessed chamber, 7 from the top and 5 from each side.
5. Add irregular foil behind the cigarettes.
6. Place bottom-aligned full/half cigarette variants with a 2-unit gap.
7. Place the white sleeve at 70% height above the chamber and cigarettes.
8. Add the 31-high red rooftop and type layers.
9. Test empty, three mixed entries, eight entries, and overflow.

## Replacing reference branding

For a neutral distributable version:

1. Replace `Marlboro` with an original short wordmark.
2. Replace `PM` with an original symbol or remove it.
3. Replace `RED` with a neutral variant label or remove it.
4. Change the distinctive roof/trade-dress arrangement if legal review recommends it.
5. Regenerate all app icons and native preview images.
6. Keep red accent tokens only if they fit the new identity; the interaction model does not depend on them.

Do not interpret the included reference branding as permission for distribution.

## Font handling

No font binaries are bundled. The interface uses the system sans stack. The pack uses Bodoni 72/Didot/Times New Roman fallbacks with horizontal condensation. Choose licensed equivalents and verify text width after import. Convert only final production wordmark artwork to outlines if required; retain an editable text master.

## Improving the design safely

- Preserve 44 × 44 controls and exact half-unit totals.
- Test any texture at actual 338 × 158 size, not only zoomed in.
- Keep decorative detail out of the numeric counter and weekday labels.
- Add variants for large accessibility text before changing layout density.
- Check contrast after changing paper, ink, or red tokens.
- Honor reduced motion and avoid flames, rewards, streaks, or celebratory smoking feedback.
- Update `last-one.tokens.json`, `last-one.css`, the measurements, and both widget artboards together.

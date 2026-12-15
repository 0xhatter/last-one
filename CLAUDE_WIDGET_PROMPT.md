# Prompt: turn this repo into a Claude widget

Paste the prompt below into a new Claude chat (claude.ai or the Claude app) with this repository attached or connected. It recreates the Last One Home Screen widget for the Claude app on iPhone or iPad. The widget needs the newest Claude app on iOS 26.4 or later.

---

```
Make me an iPhone Home Screen widget for the Claude app from this repository ("Last One").

Start from the finished widget in claude-widget/:
- claude-widget/widget.js is the complete widget code. Use it as it is.
- claude-widget/widget.json is its settings (name "Last One", no hosts, no location, no connector, no settings).
- claude-widget/look.json is its art direction.
Copy these into a new widget folder, run the widget checker, review the pictures it draws, and publish it as one new private widget. Change nothing unless the checker reports a fault; if it does, fix only that fault and keep the design.

What the widget is, so you can check it and repair it if needed:
- A daily tally. Buttons: +1 (red, main), +½, undo, and a lid button that keeps the lid open. Small has +1 and undo only.
- Heading "Smoked today". The word "cigarette" never appears in the widget.
- Small: the label and the count in a left column, the pack in its own column on the right, buttons below.
- Medium: pack at left; heading, count and "time since the last one" (live relative time) at right; four buttons.
- Large: as medium, plus the last 7 days as counts over dots, with today in red as a bar.
- Extra large: as large, plus "This week": total, daily average, most in a day.
- The pack is the same design in every size: the large pack, scaled. Carton-white front, red laurel medallion with a gold ring and a serif "1", the serif "Last One" wordmark on one line, a red double rule near the bottom, and a closed red lid with a gold double rule.
- Each logged entry is a cork filter tip standing in the open pack (halves stand lower, at most 8 shown).
- Lid motion: the hinge is at the back of the box top. On each add the red lid front lifts up and back over the box, getting shorter and narrower as it tips away, while the grey cardboard underside rises above the box; the new tip drops in; about 4 seconds later the lid shuts the same way back. About 0.45 s, "snappy". The lid button keeps it open.
- Day rolls over at midnight. Counts and times are marked private on a locked phone.
- Do not add web images, connectors, location or anything that needs a login.
- Keep the original design: no real tobacco brand's chevron, crest or name.

When it is published, tell me how to add it to my Home Screen.
```

---

## Notes

- The prompt asks Claude to reuse `claude-widget/` exactly, so the result matches the screenshots in `screenshots/claude-widget/`.
- Every person who adds the widget gets their own private count; nothing is shared between people.
- To share it, open the published widget's page in Claude and use Share. Keep a private copy for testing changes.

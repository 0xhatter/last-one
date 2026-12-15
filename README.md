# Last One

A daily tally on a flip-top pack, built as a Home Screen widget for the Claude app on iPhone and iPad. Log a half or a whole with one tap, undo a mistake, and see the time since the last one and the last 7 days. The red lid flips open on each add, a filter tip drops in, and the lid shuts again.

![Last One widget, all sizes](screenshots/claude-widget/all-sizes-after-taps.png)

## What's in the repo

| Path | What it holds |
| --- | --- |
| `claude-widget/` | The widget: `widget.js` (code), `widget.json` (settings), `look.json` (art direction). |
| `CLAUDE_WIDGET_PROMPT.md` | A prompt that rebuilds the widget from this repo in a new Claude chat. |
| `screenshots/claude-widget/` | Every size at the start, after taps, and in dark mode. |
| `design/` | The brand icon and a sketch of the lid motion. |
| `v1-handoff/` | The original 1.0 handoff: PRD and technical specification, design tokens, SVGs, contracts, the 1.0 web source and the QA checklist. |
| `.github/` | Secret scan, Dependabot, code owner and pull request template. |

## Make the widget

Open a new Claude chat with this repo attached and paste the prompt in `CLAUDE_WIDGET_PROMPT.md`. It needs the newest Claude app on iOS 26.4 or later. The widget uses no websites, location or connected apps, and each person's count stays private to them.

![Lid motion, closed to open](design/lid-motion-frames.png)

## Checks on GitHub

- **Secret scan** runs gitleaks on every push and pull request and fails if a key, token or password slips in.
- **Dependabot** keeps the workflow actions up to date.

## Privacy and safety

- No keys, passwords or personal IDs are in this repo. The 1.0 web source has only an empty `.env.example`.
- `.gitignore` keeps out `.env` files, signing files, `node_modules` and build output.
- The widget's pack design is original (laurel medallion and serif wordmark). Keep real tobacco brands' marks out of it. The brand icon in `design/brand-icon.png` and parts of the 1.0 handoff follow a well-known pack layout; check them with a lawyer before any public release.

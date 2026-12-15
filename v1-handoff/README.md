# Last One — Rebuild Handoff

> **Note for this repo:** the native iOS / Xcode material (`source/native/`, `contracts/native-storage.md`, the native app icon, the native widget preview and the medium-widget artboards) has been left out of this copy. The PRD still describes it in text.

A self-contained product, engineering, and design package for rebuilding the Last One cigarette tracker as a responsive H5/PWA or a native iOS 17+ interactive medium widget.

## Start here

1. Read **`docs/Last One PRD and Technical Specification.pdf`** for the illustrated review copy.
2. Edit **`docs/Last One PRD and Technical Specification.md`** when changing requirements; it is the canonical editable specification.
3. Open **`design/previews/contact-sheet.png`** for a visual overview.
4. Import the editable vectors from **`design/svg/`** into your design tool.
5. Use **`design/tokens/`** and **`design/measurements.md`** to reproduce the visual system.
6. Follow **`source/web/`** or **`source/native/`** for the implementation baseline.

## Package map

| Folder | Contents |
|---|---|
| `docs/` | Complete PRD/spec in Markdown and PDF |
| `design/svg/` | Editable pack, cigarettes, exact medium-widget artboards, exploded layers, and component states |
| `design/previews/` | PNG renders of the editable vectors |
| `design/tokens/` | Portable JSON and CSS design tokens |
| `assets/icons/` | Existing web, Apple touch, and native app icons |
| `assets/screenshots/` | Verified populated H5/widget references and native preview |
| `contracts/` | API, database, data-model, and native-storage contracts |
| `source/web/` | Clean React/Hono/tRPC/Drizzle source snapshot with lockfile |
| `source/native/` | SwiftUI/WidgetKit source, tests, configuration, and setup guide |
| `qa/` | Printable verification checklist |

## Fastest rebuild path

- **Product behavior:** implement the integer half-unit model first. `1 = half`, `2 = full`; never store floating-point cigarette amounts.
- **Web:** configure `source/web/.env` from `.env.example`, install with `npm ci`, run `npm run db:push`, then `npm run dev`.
- **Native:** on a Mac with Xcode and XcodeGen, run `sh source/native/configure.sh`, confirm signing/App Group settings, and build to a physical iPhone.
- **Release gate:** complete `qa/verification-checklist.md` and all Must/Should acceptance criteria in the PRD.

## Important boundaries

- Web and native histories are separate and do not synchronize.
- Web entries persist in MySQL under an anonymous browser-local tracker UUID. Clearing browser data can disconnect that browser from its history.
- Native entries use App Group `UserDefaults` shared by the app and widget. Deleting app data can remove native history.
- The web service worker does not provide an offline write queue.
- Native source was not compiled or device-tested in the original Linux environment; perform that gate in Xcode.

## Branding

The current concept includes Marlboro/RED/PM reference branding. These assets do not grant trademark or trade-dress rights. Replace them with original branding or obtain appropriate clearance before public or commercial distribution. The counting and interaction model is brand-independent.

## Source hygiene

The real `.env`, `node_modules`, build output, Git metadata, signing identities, and provisioning profiles are intentionally excluded. No private credentials are required to read the specification or edit the design assets.

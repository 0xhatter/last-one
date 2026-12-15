# Last One — Component & Content Inventory

## Product regions

| Component | H5 source | Native source | Responsibility |
|---|---|---|---|
| Home screen presentation | `Home.tsx`, `App.css` | Container app only | Wallpaper, date, device decoration, widget name, tagline |
| Tracker widget | `.tracker-widget` | `LastOneWidgetView` | Medium layout and all tracker content |
| Pack | `.cigarette-case` and children | `CigarettePack` | Physical visualization of current-day entries |
| Counter | `.counter-row` | Counter `VStack`/`HStack` | Exact total and singular/plural label |
| Undo | `.undo-button` | `UndoCigaretteIntent` button | Remove latest current-day entry |
| Half/full actions | `.log-controls` | Intent buttons | Create units 1 or 2 |
| History | `.week-footer`, `.week-strip` | `WeekStrip` | Seven ordered day totals |
| Save state | `.save-state` | Not applicable | Opening/Saving/Saved/Offline |
| Summary error | `.inline-error` | Not implemented | Retryable history failure |
| Mutation notice | `.toast` | Not implemented | Add/undo failure after rollback |

## Pack subcomponents

| Name | Editable SVG group | Native equivalent |
|---|---|---|
| Lid | `*-lid` | `PackLid` |
| Recessed chamber | `*-chamber` | `CigaretteChamber` |
| Foil | Chamber path | `FoilLining` |
| Cigarettes | `*-cigarettes` | `CigaretteView` instances |
| Sleeve | `*-sleeve` | `PackFront` |
| Roof | Sleeve red path | `PackRedPanels` |
| Overflow | `*-overflow` | Chamber overlay |

## State matrix

| Component | States to reproduce |
|---|---|
| Counter | Loading, zero, whole, half, mixed, multi-digit |
| Pack | Empty, half only, full only, mixed, eight entries, overflow |
| Half button | Default, pressed, disabled, focus-visible |
| Full button | Default, pressed, disabled, focus-visible |
| Undo | Enabled, disabled, pressed, focus-visible |
| Save status | Opening, Saving, Saved, Offline |
| Summary error | Hidden, visible, retry pending |
| Mutation notice | Add failure, undo failure, auto-dismissed |
| Week day | Empty, nonzero, today |
| Native provider | Placeholder, snapshot, timeline, next-day refresh |

## Content contract

| Element | Exact baseline copy |
|---|---|
| Product name | Last One |
| Tagline | A tally, not a target. |
| Counter kicker | TODAY |
| Half button | +½ Half |
| Full button | +1 Full |
| Save states | Opening / Saving / Saved / Offline |
| Summary error | History unavailable. |
| Retry | Retry |
| Add failure | That entry didn’t save. Please try again. |
| Undo failure | Couldn’t undo that entry. Please try again. |
| Pack reference text | PM / Marlboro / RED — replace or clear before distribution |

## Accessibility names

- `Last One home screen widget` for the H5 presentation region.
- `Last One daily cigarette tracker` for the widget heading.
- `Add half a cigarette`.
- `Add one full cigarette`.
- `Undo last cigarette entry`.
- `Log a cigarette` for the H5 action group.
- `Cigarettes logged over the last seven days` for H5 history.
- Live region: `{formattedCount} cigarettes logged today.`
- Day cells: full weekday plus formatted count.
- Hide pack, wallpaper grain, device status icons, Dynamic Island, and home indicator from assistive technology.

## Implementation notes

- Keep the numeric count primary; never communicate half/full only through cigarette height.
- Preserve entry order in the pack; do not sort half and full into separate groups.
- Do not disable add actions merely because eight cigarettes are already visible.
- Keep Undo unavailable for an empty current day.
- On web, disable add/undo during initial loading and shared mutation busy state.
- Use actual buttons, not clickable generic containers.

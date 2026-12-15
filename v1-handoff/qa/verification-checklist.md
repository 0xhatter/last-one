# Last One — Release Verification Checklist

Record build/version, tester, device/browser, date, and evidence for each run. The PRD contains the full Given/When/Then criteria.

## Counting and dates

- [ ] Empty today displays `0 cigarettes`.
- [ ] Half creates units `1` and displays `0.5`.
- [ ] Full creates units `2` and displays `1 cigarette`.
- [ ] Half + full displays `1.5 cigarettes`.
- [ ] Half + full + full displays `2.5 cigarettes`.
- [ ] Other days never contribute to today’s counter.
- [ ] Exactly seven days render oldest to newest, including today.
- [ ] Empty history days remain visible as zero.
- [ ] Web open across local midnight advances the summary range.
- [ ] Native timeline refreshes after the next local day begins.

## Undo

- [ ] Undo removes only the latest current-day entry.
- [ ] Undo never deletes a previous-day entry.
- [ ] Repeated undo stops at zero.
- [ ] Empty undo is disabled or returns a safe no-op.
- [ ] Pack, total, and week strip all reflect the same post-undo state.

## Web persistence and failure

- [ ] Saved entries survive reload in the same browser profile.
- [ ] Two tracker IDs cannot read each other’s summary rows.
- [ ] Add feedback appears before a delayed server response.
- [ ] Failed add restores the previous snapshot and shows the correct notice.
- [ ] Failed undo restores the previous snapshot and shows the correct notice.
- [ ] Summary failure shows Offline, History unavailable, and working Retry.
- [ ] Notices auto-dismiss after 3.5 seconds.
- [ ] Invalid tracker/day/units inputs are rejected.
- [ ] The real `.env` is not committed or included in release artifacts.

## Responsive and accessible H5

- [ ] No horizontal overflow at 320, 390, and 430 px.
- [ ] Widget is approximately 338 × 158 at 390 px and 364 × 170 at 430 px.
- [ ] Half, Full, and Undo targets are at least 44 × 44 px.
- [ ] Keyboard focus is visible and logical.
- [ ] Accessible names match the component inventory.
- [ ] Current total is announced through the live region.
- [ ] Decorative pack/device layers are hidden from assistive technology.
- [ ] Reduced-motion preference suppresses nonessential animation.
- [ ] Desktop phone frame has no inner-screen height overflow.

## Pack and visual assets

- [ ] Empty, mixed, eight-entry, and overflow pack states render correctly.
- [ ] Half is shorter than full; both retain identical filters.
- [ ] Cigarettes are filter-up, bottom-aligned, and in entry order.
- [ ] More than eight entries show the correct `+N` and full numeric total.
- [ ] SVG groups remain editable and all previews open without missing resources.
- [ ] Reference branding is replaced or legally cleared for distribution.

## PWA

- [ ] Manifest, icons, Apple metadata, and viewport fit are present.
- [ ] Service worker registers only in production.
- [ ] API responses are not cached.
- [ ] Navigation responses are not cached.
- [ ] Offline behavior does not imply queued writes.

## Native

- [ ] Placeholder identifiers have been replaced consistently.
- [ ] App and widget signing teams and App Group entitlements are valid.
- [ ] Project compiles in the recorded Xcode version.
- [ ] Native unit tests pass.
- [ ] Half, Full, and Undo intents work from an installed Home Screen widget.
- [ ] App and widget read the same entries.
- [ ] Native history survives normal app/widget relaunch and device restart as expected.
- [ ] Empty native undo is disabled and safe.
- [ ] Next-day timeline behavior passes on a physical device.
- [ ] Privacy-sensitive treatment is present.
- [ ] App-data deletion behavior is documented and tested.

## Release record

- Build/version:
- Web browser/device matrix:
- Xcode/iOS/device matrix:
- Open deviations:
- Approver and date:

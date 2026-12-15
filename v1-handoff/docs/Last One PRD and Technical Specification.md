# Last One — Product Requirements & Rebuild Specification

> **Version:** 1.0  
> **Date:** 2026-12-11  
> **Status:** Implementation baseline / portable handoff  
> **Platforms:** Responsive H5/PWA and native iOS 17+ SwiftUI/WidgetKit medium widget  
> **Purpose:** Enable an independent designer or engineering team to reproduce, audit, or extend the product without access to the original conversation.

## Document guide

1. [Overview](#overview)
2. [User personas and stories](#user-personas-and-stories)
3. [Core experience and domain rules](#core-experience-and-domain-rules)
4. [Functional requirements](#functional-requirements)
5. [Prioritization and release scope](#prioritization-and-release-scope)
6. [System architecture and contracts](#system-architecture-and-contracts)
7. [Design system and asset specification](#design-system-and-asset-specification)
8. [Non-functional requirements](#non-functional-requirements)
9. [Acceptance criteria](#acceptance-criteria)
10. [Rebuild plan and verification](#rebuild-plan-and-verification)
11. [Assumptions, constraints, risks, and open questions](#assumptions-constraints-risks-and-open-questions)
12. [Handoff inventory](#handoff-inventory)

# 1. Overview

## 1.1 Background and motivation

Last One is a tactile cigarette-consumption tracker inspired by a physical matchbox-step counter. It replaces matchboxes with a realistic flip-top cigarette pack. Each logged entry adds a visible cigarette to the pack, while a compact counter and seven-day strip make consumption easy to review.

The product is intentionally a **tally, not a target**. It does not prescribe a quit schedule, provide medical advice, or frame smoking as desirable. Its primary value is low-friction awareness: a user can record half or one whole cigarette directly from a phone-sized widget and immediately understand the day’s total.

Two implementations exist and share the same visual and counting language:

- **H5/PWA:** React 19 + TypeScript + Vite client; Hono + tRPC 11 API; Drizzle ORM + MySQL persistence. It supports optimistic updates, rollback, installable app metadata, and responsive presentation.
- **Native iOS:** SwiftUI container app and WidgetKit `.systemMedium` widget; iOS 17+ interactive `AppIntent` buttons; App Group `UserDefaults` persistence shared by app and widget.

**Critical portability rule:** web and native histories are separate. They do not synchronize with one another.

## 1.2 Product objectives

- Make logging half or one cigarette possible in one deliberate tap.
- Show an unambiguous current-day total, including fractional `.5` values.
- Provide a compact seven-day view for reflection rather than gamified achievement.
- Preserve entries across reloads on web and across app/widget rendering on iOS.
- Maintain a distinctive, realistic physical-pack aesthetic without sacrificing legibility or touch usability.
- Supply implementation-neutral rules so another stack can reproduce the behavior exactly.

## 1.3 Success measurement

The current build has **no analytics instrumentation**. Do not represent the following as measured results; they are recommended measures for a future release:

| Measure | Definition | Product question |
|---|---|---|
| Logging completion | Successful add operations divided by add attempts | Is one-tap logging dependable? |
| Undo rate | Undo operations divided by add operations | Are entries easy to correct without making logging feel unreliable? |
| Active tracking days | Days with at least one entry per active tracker | Does the tracker support repeated awareness? |
| Save failure rate | Failed mutations divided by attempted mutations | Is persistence reliable enough for a habit tracker? |
| Widget adoption | Devices with the widget installed among native app users | Is the Home Screen surface useful? |

Any future measurement must be privacy-reviewed. Avoid collecting cigarette history in analytics by default.

## 1.4 Scope

**In scope**

- Half-cigarette and full-cigarette entries.
- Current-day total and correct singular/plural label.
- Up to eight visible cigarette representations plus an overflow count.
- Undo of the latest entry for the current day only.
- Rolling seven-calendar-day history including today.
- Responsive mobile-first H5 and installable PWA shell.
- Native medium Home Screen widget with interactive actions.
- Loading, saving, saved, offline, error, disabled, pressed, and empty states.
- Local-day semantics and documented storage boundaries.

**Out of scope for this baseline**

- Accounts, sign-in, cloud accounts, or cross-device synchronization.
- Synchronization between the web database and native App Group storage.
- Editing historical entries or logging into a past/future day.
- Coaching, cravings support, cessation plans, health claims, or clinical validation.
- Social features, streaks, achievement badges, or consumption goals.
- Cigarette pricing, spending calculations, or location tracking.
- Public distribution rights for third-party cigarette branding.

## 1.5 Product principles

1. **Awareness before persuasion:** present a factual tally without congratulating consumption or shaming the user.
2. **One action, one visible consequence:** every successful tap changes the total and pack contents.
3. **Fractions are first-class:** half a cigarette must never be rounded away.
4. **Physical, not ornamental clutter:** skeuomorphism should clarify entry count and preserve a compact control layout.
5. **Persistence is explicit:** users should be able to tell whether the latest state is opening, saving, saved, or unavailable on web.
6. **No hidden continuity:** storage limitations and platform separation must be documented rather than implied away.

# 2. User personas and stories

## 2.1 Personas

| ID | Persona | Role and context | Core goal | Primary pain point |
|---|---|---|---|---|
| P-01 | Conscious quitter | A person trying to become more aware of daily smoking | Record consumption accurately with minimal effort | Conventional trackers take too many steps or assume only whole cigarettes |
| P-02 | Reduction experimenter | A person observing patterns before deciding on a broader change | See recent daily variation, including halves | Totals and history are often hidden or imprecise |
| P-03 | Privacy-focused mobile user | A person who prefers a Home Screen interaction and minimal identity sharing | Log without creating an account and understand where data lives | Apps may require sign-in or obscure local/cloud storage behavior |

## 2.2 User stories

| Story ID | Persona | User story | Mapped features |
|---|---|---|---|
| US-01 | P-01 | As a conscious quitter, I want to add one full cigarette with one tap, so that logging does not interrupt my day. | F-001, F-007, F-008 |
| US-02 | P-01 | As a conscious quitter, I want to add half a cigarette explicitly, so that my tally reflects what I actually smoked. | F-001, F-002 |
| US-03 | P-01 | As a conscious quitter, I want to see today’s total update immediately, so that I can trust the action registered. | F-002, F-003, F-010 |
| US-04 | P-02 | As a reduction experimenter, I want to undo my latest current-day entry, so that an accidental tap does not distort my record. | F-004 |
| US-05 | P-02 | As a reduction experimenter, I want a rolling seven-day view, so that I can compare recent days without navigating away. | F-005, F-010 |
| US-06 | P-02 | As a reduction experimenter, I want cigarettes to appear in the pack, so that the tally feels tangible and easy to recognize. | F-003, F-016 |
| US-07 | P-03 | As a privacy-focused mobile user, I want my history to survive normal reloads without creating an account, so that tracking remains convenient. | F-006, F-009 |
| US-08 | P-03 | As a privacy-focused mobile user, I want interactive native widget actions, so that I can log from the Home Screen without opening an app. | F-008, F-009, F-014 |
| US-09 | P-03 | As a privacy-focused mobile user, I want clear save and failure states, so that I know when an entry did not persist. | F-007, F-011, F-012 |

# 3. Core experience and domain rules

## 3.1 Primary flow

1. The user opens the H5 page or views the native medium widget.
2. The product resolves the current local day and loads today plus the preceding six days.
3. The user taps **+½ Half** or **+1 Full**.
4. The client creates an entry with integer units `1` or `2`.
5. The current-day total, visible pack, and seven-day strip update.
6. On web, the interface performs an optimistic update and then reconciles with the server. On native, the intent updates shared App Group storage and reloads the widget timeline.
7. If the user made a mistake, **Undo** removes only the latest entry for the current day.

## 3.2 Canonical counting model

Use integer half-cigarette units everywhere in storage and transport:

| User meaning | Stored `units` | Contribution to displayed cigarettes |
|---|---:|---:|
| Half a cigarette | `1` | `0.5` |
| One full cigarette | `2` | `1` |

For day `d`:

```text
dayUnits(d) = sum(entry.units for every entry whose local day equals d)
```

Formatting:

```text
if dayUnits is even: display dayUnits / 2
else:                display floor(dayUnits / 2) + ".5"
zero:                display "0"
```

Examples:

| Entries in order | Total units | Display |
|---|---:|---:|
| none | 0 | 0 |
| half | 1 | 0.5 |
| full | 2 | 1 |
| half + full | 3 | 1.5 |
| half + full + full | 5 | 2.5 |

The label is `cigarette` only when total units equal `2`; all other totals use `cigarettes`.

**Never store `0.5` as a floating-point entry.** This avoids fractional accumulation and rounding discrepancies across platforms.

## 3.3 Date and rollover rules

### Web

- Derive a local key as `YYYY-MM-DD` using the browser’s local year, month, and date.
- The summary range is inclusive: `startDay = today - 6 calendar days`, `endDay = today`.
- A 15-second clock refreshes the current date while the page remains open.
- Entries carry an explicit day key; the server stores the supplied validated key.
- After midnight, the client begins a new current-day bucket and requests the new seven-day window.

### Native

- Each entry stores an absolute `Date` timestamp.
- `Calendar.current.isDate(_:inSameDayAs:)` assigns entries to days.
- Seven totals are generated from oldest to newest, ending on the reference date.
- The widget timeline requests refresh after the beginning of the next day; intents also reload timelines after mutations.

### Rebuild caution

The web API trusts a validated client-provided day key, while native derives the day from timestamps. A future synchronized backend should define an authoritative timezone model before combining these records.

## 3.4 Undo semantics

- Undo is enabled only when the current day contains at least one entry and no conflicting web mutation/initial load is in progress.
- Remove exactly one entry: the latest entry for the current tracker and current day.
- Never clear the whole day and never remove a previous day’s entry.
- Web server order is descending numeric ID; it deletes the selected row by ID.
- Native storage is sorted by `createdAt` when loaded; undo removes the last matching current-day element.
- If no entry exists, return `false` on native or `{ "ok": false }` on web and leave state unchanged.

## 3.5 Pack visualization rules

- Display only current-day entries, in entry order.
- Render at most the latest eight entries as individual cigarettes.
- A full entry is taller than a half entry; both retain the same filter construction.
- If current-day entry count exceeds eight, show `+N`, where `N = count - 8`.
- The pack is decorative and hidden from assistive technology; the numeric counter and accessible history carry the information.
- The visualization represents **entries**, not total half-units. One half and one full therefore create two cigarettes with different heights.

## 3.6 Seven-day history rules

- Always render seven cells, ordered oldest to today.
- Empty days display `0` and retain a subtle baseline.
- Today uses the red accent and stronger weight.
- Each cell exposes a full weekday and formatted count to assistive technology.
- Web bar scale: `0.12` for zero; otherwise `max(0.20, units / max(2, allWeekUnits))`.
- Native bar scale uses the current SwiftUI implementation: a maximum of at least `1`, a minimum visible fill width of `3`, and a nominal scale width of `28 × dayUnits / maximum` within each cell.
- Visual bar widths are secondary; the numeric totals are authoritative.

# 4. Functional requirements

## 4.1 Feature list

| ID | Feature | Stories | Platform | Description and interaction contract |
|---|---|---|---|---|
| F-001 | Half/full logging | US-01, US-02 | Both | Two explicit actions accept no freeform amount. Input is half or full; output is one persisted entry with units `1` or `2`. |
| F-002 | Current-day counter | US-02, US-03 | Both | Sum current-day integer units, format halves exactly, and select the correct singular/plural noun. |
| F-003 | Reactive physical pack | US-03, US-06 | Both | Add visible cigarette forms in entry order, distinguish half/full height, and preserve the flip-top pack construction. |
| F-004 | Latest-entry undo | US-04 | Both | Remove only the newest current-day entry. Disable or no-op when empty. |
| F-005 | Seven-day history | US-05 | Both | Show seven ordered local-calendar days, numeric totals, weekday labels, and proportional bars. |
| F-006 | Web tracker persistence | US-07 | Web | Resolve/create an anonymous browser UUID and persist entries in MySQL rather than treating component state as storage. |
| F-007 | Optimistic web mutations | US-01, US-09 | Web | Cancel the relevant query, snapshot prior data, update immediately, roll back on failure, and invalidate on settlement. |
| F-008 | Native interactive actions | US-01, US-08 | iOS | Half, full, and undo buttons execute `AppIntent` implementations directly from the medium widget. |
| F-009 | Native shared persistence | US-07, US-08 | iOS | Store Codable entries in the shared App Group suite so app and widget use the same on-device history. |
| F-010 | Daily rollover | US-03, US-05 | Both | Recompute today and the seven-day window across local midnight without carrying today’s entries into the new day. |
| F-011 | Save and failure feedback | US-09 | Web | Expose Opening, Saving, Saved, and Offline states; provide a retry action for history failure and timed mutation error notices. |
| F-012 | Responsive accessible H5 | US-09 | Web | Preserve medium-widget proportions, 44 px controls, safe-area behavior, keyboard focus, accessible labels, and live total announcements. |
| F-013 | Installable PWA shell | US-07 | Web | Supply standalone portrait metadata, icons, Apple web-app metadata, and conservative static-asset caching. |
| F-014 | Native timeline and privacy | US-08, US-09 | iOS | Provide placeholder/snapshot/timeline entries, next-day refresh, post-intent reloads, and privacy-sensitive view treatment. |
| F-015 | Haptic and motion feedback | US-01, US-03 | Both | Use subtle vibration where supported on web and brief numeric, insertion, and pressed-state motion; honor reduced motion on web. |
| F-016 | Pack overflow count | US-06 | Both | Show only the latest eight cigarette forms and expose the remaining current-day entry count as `+N`. |
| F-017 | Accounts and cross-device sync | — | Future | Deliberately excluded: authentication, account linking, and web/native/cloud synchronization require a new identity and privacy design. |
| F-018 | Cessation coaching and social system | — | Future | Deliberately excluded: plans, cravings tools, streaks, goals, health guidance, and sharing are not part of this tally product. |

## 4.2 Story map and critical path

| Journey stage | Core action | Supporting action | Later enhancement |
|---|---|---|---|
| Arrive | Load local day and seven-day state | Show opening/offline state | Install PWA or widget |
| Record | Tap half or full | Feel subtle confirmation | — |
| Understand | Read total and see pack change | Review seven-day strip | Overflow count |
| Correct | Undo latest current-day entry | See rollback if web save fails | — |
| Return | Recover persisted web or native history | Refresh on focus/timeline | Accounts are explicitly deferred |

The critical path is **load → log → total/pack update → persist → return with history intact**. Undo and recovery are required safeguards on that path.

## 4.3 State model

| State | Counter and pack | Controls | Feedback |
|---|---|---|---|
| Initial loading | Web counter shows an em dash; no assumed history | Add and undo disabled | `Opening` |
| Empty | `0`, no cigarettes, all seven cells available | Add enabled after load; undo disabled | `Saved` when healthy |
| Populated | Exact current total and entry visualization | All applicable actions enabled | `Saved` when healthy |
| Web mutation pending | Optimistic new state visible | Add/undo disabled | `Saving` |
| Web add failure | Restore previous query snapshot | Controls re-enable after settlement | Toast: “That entry didn’t save. Please try again.” |
| Web undo failure | Restore previous query snapshot | Controls re-enable after settlement | Toast: “Couldn’t undo that entry. Please try again.” |
| Summary failure | Last available client data may remain | Retry available | `Offline` plus “History unavailable.” |
| More than eight entries | Latest eight forms plus `+N` | Normal | Numeric total remains authoritative |
| Native empty | `0`, empty chamber | Undo disabled at reduced opacity | No web save status is shown |

Web notices clear after 3.5 seconds. The summary query retries once and refetches on window focus. These are baseline behaviors, not substitutes for a complete offline queue.

# 5. Prioritization and release scope

## 5.1 MoSCoW matrix

| Feature ID | Feature | Priority | Rationale |
|---|---|---|---|
| F-001 | Half/full logging | Must | The product cannot function without explicit amount entry. |
| F-002 | Current-day counter | Must | The total is the primary information output. |
| F-003 | Reactive physical pack | Must | The tangible pack is the defining product interaction and visual metaphor. |
| F-004 | Latest-entry undo | Must | Accidental taps must be correctable without clearing history. |
| F-005 | Seven-day history | Must | Recent context is a core requirement, not an optional report. |
| F-006 | Web tracker persistence | Must | Real history requires durable server-side entries. |
| F-007 | Optimistic web mutations | Must | Immediate feedback plus rollback protects both responsiveness and accuracy. |
| F-008 | Native interactive actions | Must | Without intents, the native deliverable is only a display, not the requested interactive widget. |
| F-009 | Native shared persistence | Must | App and widget must act on the same on-device history. |
| F-010 | Daily rollover | Must | A daily tracker is incorrect if it does not advance the local day. |
| F-011 | Save and failure feedback | Should | Important for trust; basic entries still work without polished status presentation. |
| F-012 | Responsive accessible H5 | Should | Strongly required for quality and inclusion, though a narrow happy-path demo can exist without it. |
| F-013 | Installable PWA shell | Should | Improves return use; browser access remains a workaround. |
| F-014 | Native timeline and privacy | Should | Required for production-quality native behavior; static preview data can support early visual development. |
| F-015 | Haptic and motion feedback | Could | Adds tactility but does not change tracking correctness. |
| F-016 | Pack overflow count | Could | Useful at high entry counts; the numeric total already preserves the information. |
| F-017 | Accounts and cross-device sync | Won’t have this time | New identity, security, timezone, merge, and privacy scope. |
| F-018 | Cessation coaching and social system | Won’t have this time | Changes product purpose and introduces health-content obligations. |

**Priority check:** 10 of 18 features are Must (55.6%), four are Should, two are Could, and two are explicitly Won’t.

## 5.2 Release planning

- **MVP / implementation baseline:** F-001 through F-010.
- **Quality release:** F-011 through F-014, with accessibility and failure testing treated as release gates rather than deferred polish.
- **Delight and density refinement:** F-015 and F-016.
- **Separately discovered initiatives:** F-017 and F-018 require new discovery, threat modeling, and scope approval.

## 5.3 Dependency contract

```text
Counting model → current-day total → pack/history rendering
Web identity + database → summary API → optimistic add/undo → save states → PWA return use
Native shared store → app intents → widget timeline → native medium view
Local day model → both web and native history/rollover
```

Do not build visual assets as a replacement for F-001/F-006/F-009. The design is complete only when actions survive the platform’s expected reload or re-render path.

# 6. System architecture and contracts

## 6.1 Web architecture

```text
Browser / installed PWA
  └─ React Home view
      ├─ Local storage: anonymous tracker UUID only
      ├─ React Query + tRPC client: summary/add/undo
      └─ Service worker: same-origin static assets only
              │
              ▼
Hono server at /api/trpc
  └─ Zod-validated tracker router
      └─ Drizzle ORM
          └─ MySQL cigarette_entries table
```

The current client uses `httpBatchLink`, Superjson, and credentials inclusion. The production Node process serves built static files and the API. The tracker itself has no authentication flow.

### Runtime baseline

| Layer | Current implementation | Portable requirement |
|---|---|---|
| Client | React 19, TypeScript, Vite | Component UI with query/mutation state and accessible controls |
| API | Hono, tRPC 11, Zod | Typed or validated summary/add/undo contract |
| ORM | Drizzle ORM | Equivalent relational persistence is acceptable |
| Database | MySQL | Relational table supporting ordered entries and tracker/day queries |
| Server | Node.js 20 production image | Serve static app and API from one deployable unit |
| PWA | Manifest, icons, service worker | Install metadata; never cache API or navigation responses |

## 6.2 Web identity and persistence boundary

- Local storage key: `last-one-tracker`.
- Value: browser-generated UUID, normally created with `crypto.randomUUID()`.
- The UUID is sent as `trackerId` with every tracker query/mutation.
- Only the identifier is kept in browser local storage; entries are stored in MySQL.
- If local storage is unavailable, the current fallback creates an in-memory UUID for that page instance. A reload can therefore produce a different tracker.
- Clearing site data, using another browser/profile, or using another device can disconnect the user from earlier entries.
- The identifier is **not** a secure account credential. Anyone who obtains it could query or mutate that tracker under the current API design.

## 6.3 tRPC API contract

Base endpoint: `/api/trpc`. Clients may batch calls according to tRPC defaults.

### `tracker.summary`

**Type:** query  
**Input:**

```json
{
  "trackerId": "36–64 characters matching the UUID-style allowlist",
  "startDay": "YYYY-MM-DD",
  "endDay": "YYYY-MM-DD"
}
```

**Validation:** tracker ID must match `^[a-f0-9-]{36,64}$`; days must match `^\d{4}-\d{2}-\d{2}$`.

**Behavior:** return rows for the tracker whose day is between the inclusive bounds, ordered by ascending numeric ID, limited to 1000 rows.

**Result item:**

```json
{
  "id": 123,
  "day": "2026-12-11",
  "units": 2,
  "createdAt": "Date transported with Superjson"
}
```

The client groups results by `day`; it does not require a separate aggregate endpoint.

### `tracker.add`

**Type:** mutation

```json
{
  "trackerId": "UUID-style identifier",
  "day": "YYYY-MM-DD",
  "units": 1
}
```

`units` must be literal `1` or `2`. On success, insert one row and return:

```json
{ "ok": true }
```

### `tracker.undo`

**Type:** mutation

```json
{
  "trackerId": "UUID-style identifier",
  "day": "YYYY-MM-DD"
}
```

Select the latest row for that tracker/day by descending ID. If found, delete that one row and return `{ "ok": true }`; otherwise return `{ "ok": false }` without deleting anything.

### `ping`

Returns `{ "ok": true, "ts": 0 }`, where `ts` is the current server epoch milliseconds. This is a health utility, not tracker history.

## 6.4 Database contract

Canonical table: `cigarette_entries`.

| Column | Type in current schema | Rules |
|---|---|---|
| `id` | serial / auto-incrementing integer primary key | Server generated; ascending ID approximates insertion order |
| `tracker_id` | `varchar(64)` | Required; indexed with day |
| `day` | `varchar(10)` | Required local `YYYY-MM-DD` key; indexed with tracker |
| `units` | integer | Required; API restricts to `1` or `2` |
| `created_at` | timestamp | Required; database default is insertion time |

Required composite index: `cigarette_entries_tracker_day_idx (tracker_id, day)`.

Reference DDL is included separately in `contracts/database.sql`. The TypeScript schema remains the implementation source of truth.

### Integrity notes for a hardened rebuild

- Add a database `CHECK (units IN (1, 2))` where supported and enforced.
- Consider validating real calendar dates rather than only string shape.
- Add authentication/authorization before treating the API as safe for public multi-user use.
- Add rate limiting and operational abuse controls appropriate to the deployment.
- If concurrent web clients matter, define mutation ordering and idempotency explicitly.

## 6.5 Optimistic mutation contract

For both add and undo:

1. Cancel outgoing/in-flight summary queries for the exact current query key.
2. Read and retain the previous summary array.
3. Update only the client cache.
4. On error, restore the retained snapshot and show the specified error notice.
5. On settlement—success or failure—invalidate the summary to reconcile with the database.

For an optimistic add, use a temporary negative numeric ID such as `-Date.now()` and a client `Date`; these temporary values are not persisted. For optimistic undo, remove the last current-day item from the cached array. Prevent overlapping add/undo operations through the shared `busy` state.

## 6.6 PWA and network behavior

- Display mode: standalone; orientation: portrait.
- Metadata includes theme color, Apple mobile web-app capability, and app icons.
- Service worker registration occurs only in production.
- Static same-origin assets use network-first runtime caching.
- API calls and navigation requests are not cached by the service worker.
- The product is **not an offline write queue**. Failed writes roll back and must be retried by the user.

## 6.7 Native architecture

```text
LastOne container app ───────────────┐
                                    ├─ Shared SmokeStore
LastOneWidgetExtension ─ AppIntents ─┤   └─ App Group UserDefaults
                                    │       key: cigaretteEntries.v1
Widget timeline provider ────────────┘
        └─ LastOneEntry → SwiftUI LastOneWidgetView
```

### Native targets

| Target | Responsibility |
|---|---|
| `LastOne` | Container app, installation surface, shared-data explanation, preview of widget view |
| `LastOneWidgetExtension` | `@main` WidgetKit bundle, provider, medium widget configuration |
| `LastOneTests` | Unit tests for half/full arithmetic, undo, and ordered seven-day totals |
| Shared sources | Model/store, intents, timeline entry, and widget view compiled into relevant targets |

Baseline identifiers are placeholders and must be replaced:

```text
App:       com.example.LastOne
Widget:    com.example.LastOne.Widget
Tests:     com.example.LastOneTests
App Group: group.com.example.LastOne
Kind:      LastOneWidget
```

`native/configure.sh` rewrites the reverse-DNS prefix consistently and generates the Xcode project with XcodeGen.

## 6.8 Native data contract

```swift
struct CigaretteEntry: Codable, Identifiable, Hashable {
    let id: UUID
    let createdAt: Date
    let units: Int // exactly 1 or 2
}

struct DayTotal: Identifiable, Hashable {
    let date: Date
    let units: Int
}
```

Storage:

- Suite: `UserDefaults(suiteName: SmokeStore.appGroupIdentifier)`, falling back to standard defaults if suite creation fails.
- Key: `cigaretteEntries.v1`.
- Value: JSON-encoded array of all entries.
- Load order: ascending `createdAt`.
- Current synchronization primitive: `NSLock` inside `SmokeStore`.

Public operations:

| Operation | Required behavior |
|---|---|
| `entries(on:)` | Return entries whose timestamps fall on the same local calendar day |
| `add(units:on:)` | Append one valid entry, save all entries, and return the created entry |
| `undo(on:)` | Remove the last entry matching the selected day; return success |
| `totals(endingOn:days:)` | Return oldest-to-newest day totals ending on the reference date |

**Hardening note:** `NSLock` coordinates callers within a process; it is not a cross-process transactional database. If app/extension race conditions become material, migrate to a coordinated shared store or file-based transaction strategy and add concurrent extension tests.

## 6.9 Native intents and timeline

| Intent | Mutation | Post-action |
|---|---|---|
| `LogHalfCigaretteIntent` | `SmokeStore.shared.add(units: 1)` | Reload `LastOneWidget` timelines |
| `LogFullCigaretteIntent` | `SmokeStore.shared.add(units: 2)` | Reload `LastOneWidget` timelines |
| `UndoCigaretteIntent` | `SmokeStore.shared.undo()` | Reload `LastOneWidget` timelines |

The provider supplies placeholder, snapshot, and timeline entries. The current timeline schedules refresh after the next day begins. Widget configuration is static, supports only `.systemMedium`, disables system content margins, and applies a custom container background. The main view uses `.privacySensitive()`.

## 6.10 Platform separation and lifecycle

| Concern | H5/PWA | Native iOS |
|---|---|---|
| Entry storage | MySQL through API | App Group `UserDefaults` on device |
| Identity | Anonymous browser-local tracker UUID | No tracker UUID; shared app/widget suite |
| Date source | Client local day key | Timestamp + current `Calendar` |
| Cross-device sync | None | None |
| Web ↔ native sync | None | None |
| Data loss boundary | Clearing browser data can orphan access to the tracker | Deleting app/container data can remove history |
| Offline writes | Not queued; optimistic changes roll back | Local intents do not require the web API |
| Build verification | Web production build/tests available | Xcode/iOS SDK required for compile, signing, and device testing |

A rebuild may unify storage only after defining account identity, timezone conversion, conflict resolution, migration, and deletion semantics.

# 7. Design system and asset specification

## 7.1 Visual direction

The medium widget combines a quiet, warm translucent surface with a highly tactile red-and-white flip-top pack. The pack is narrow and upright rather than a wide card. Cigarettes sit filter-up inside a dark recessed chamber with irregular silver foil. Folded paper, roof geometry, seam highlights, and small shadows create depth without changing the information hierarchy.

The right side remains functional and typographic: a small `TODAY` kicker, large tabular count, undo action, and two equal logging buttons. A seven-day strip anchors the lower edge.

<figure class="screenshot">
  <img src="../assets/screenshots/widget-430.png" alt="Verified 364 by 170 web widget with 2.5 cigarettes logged" />
  <figcaption>Figure 1 — Verified populated medium-widget state at the 430 px phone viewport.</figcaption>
</figure>

## 7.2 Reference dimensions

| Item | H5/CSS baseline | Native SwiftUI baseline |
|---|---|---|
| Medium widget at 390 × 844 viewport | 338 × approximately 158 px | 338 × 158 pt target |
| Medium widget at 430 × 932 viewport | 364 × 170 px | 364 × 170 pt target |
| Widget aspect ratio | `364 / 170`, minimum height 148 px | System medium family |
| Outer corner radius | 24 px | 24 pt visual target |
| Outer border | 0.5 px light warm highlight | Custom container background |
| Content padding | 12 px top, 16 px sides, 10 px bottom | Same values in points |
| Main columns | `1.02fr / 1fr`, 12 px gap | Equal flexible areas with 12 pt spacing |
| Pack | 76% of left area, max width 102 px; full main height | `min(width × 0.76, 102)` |
| Pack corner treatment | 6 px top, 8 px bottom; subtle perspective | 7 pt clip radius, 0.75 pt stroke |
| Lid | 31% of pack height | 31% |
| Chamber | 35 px high; 7 px top; 5 px side insets | 35 pt high; 7 pt top; width pack − 10 |
| Sleeve | 70% of pack height, anchored to bottom | 70%, beginning near 30% from top |
| Rooftop | 31 px high | 31 pt high |
| Cigarettes | 9 px wide, shrinkable to 4 px; 2 px gap | Fixed 9 pt wide; 2 pt spacing |
| Full cigarette | 32 px total height | 32 pt total: 12 filter + 2 band + 18 paper |
| Half cigarette | 23 px total height | 23 pt total: 12 filter + 2 band + 9 paper |
| Visible capacity | Latest eight; then `+N` | Latest eight; then `+N` |
| Undo target | 44 × 44 px | 44 × 44 pt |
| Log buttons | Equal columns, 7 px gap, minimum 44 px high, 12 px radius | Same values in points |
| Week strip | 7 equal columns, 5 px gap, 28 px footer | 7 equal areas, 5 pt spacing |

The editable SVG layouts use exact artboards of **338 × 158** and **364 × 170**. Small differences between an SVG reference and browser rendering are expected because fonts, antialiasing, and native widget metrics vary.

## 7.3 Color tokens

The source uses OKLCH for the web theme and explicit sRGB colors for native pack rendering. Both forms are preserved in `design/tokens/`.

| Role | Web token/value | Native sRGB equivalent or value |
|---|---|---|
| Pack red | `oklch(47% 0.19 29)` | `#B01313` |
| Pack dark red | `oklch(34% 0.15 29)` family | `#7A0909` |
| Primary ink | `oklch(20% 0.012 70)` | `#1B1817` |
| Soft ink | `oklch(38% 0.015 70)` | System secondary label where appropriate |
| Pack paper | Warm white gradient | `#F5F1E8` |
| Pack paper shadow | Warm gray gradient | `#E0DDD1` |
| Cigarette paper | Near-white cylinder gradient | `#F5F1E3` |
| Cigarette paper shadow | Cylinder edge shading | `#CCC7B8` |
| Cork filter | Orange-brown gradient | `#B86E2E` |
| Filter shadow | Dark cork edge | `#7A3D17` |
| Filter light | Cork highlight | `#D19147` |
| Filter fleck | Small irregular light flecks | `#E8BD75` at 72% opacity |
| Metallic band | Warm silver/gold-gray gradient | `#6E522B` → `#D4AD63` |
| Foil light | Silver highlight | `#CCCCC2` |
| Foil shadow | Silver recess | `#6E706B` |
| Crest | Muted dark gold | `#4D4026` |
| Wallpaper | Blue-gray daylight gradient | H5 presentation only |

## 7.4 Typography

| Element | Specification |
|---|---|
| Interface family | `-apple-system`, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif |
| `TODAY` kicker | 11 px/pt, bold, tracking approximately 0.13em / 1.2 pt |
| Main count | 38 px/pt, bold, tabular/monospaced digits, tight negative tracking |
| Counter noun | 11 px/pt, medium, soft ink, maximum two lines where needed |
| Button amount | Web 19 px; native 18 pt; bold |
| Button title | 11 px/pt, semibold |
| Week labels/totals | 11 px/pt; today stronger and red |
| Pack wordmark | Bodoni 72 / Didot / Times New Roman fallback, bold, condensed horizontally |
| Native pack wordmark | Serif system design, 27 pt bold, minimum scale factor, x-scale 0.78 |
| Pack variant | 8 px/pt, bold, widely tracked uppercase |

Do not ship an unlicensed font file. The kit names font stacks only; choose locally available or properly licensed equivalents when rebuilding.

## 7.5 Pack construction and layer order

From back to front:

1. **Outer red shell:** cylindrical horizontal light falloff, edge highlights, soft cast shadow.
2. **Flip-top lid:** 31% height, top fold, diagonal specular highlight, bottom seam.
3. **Dark chamber:** recessed opening with internal shadow and a thin dark rim.
4. **Silver foil:** irregular torn upper edge and diagonal highlights.
5. **Cigarette row:** bottom aligned, small natural offsets, maximum eight visible.
6. **White sleeve:** 70% height, fine paper texture, folded top edge, bottom seam.
7. **Red rooftop:** two triangular red fields meeting at the center top.
8. **Crest, wordmark, variant:** centered and protected from busy textures.

The editable `pack-open.svg` separates these into named groups. `pack-layers.svg` provides an exploded construction reference.

## 7.6 Cigarette construction

Each cigarette is a small vertical cylinder:

- Cork filter occupies the top 12 units of the compact implementation.
- A 2-unit metallic separation band sits below the filter.
- White paper occupies 18 units for full and 9 for half.
- Horizontal gradients create a bright central strip and darker rounded edges.
- Sparse radial flecks create cork texture; avoid uniform polka dots.
- Use a slight cast shadow and small bottom offsets for natural variation.
- Do not add a burning ember: entries represent consumed cigarettes, not a lit cigarette.

## 7.7 Controls and states

| Component | Required states |
|---|---|
| Half button | Default, pressed, disabled, keyboard focus on web |
| Full button | Default, pressed, disabled, keyboard focus on web; red prominent fill |
| Undo | Enabled, disabled at reduced opacity, pressed, keyboard focus on web |
| Counter | Loading em dash, zero, whole, half, animated value change |
| Pack | Empty, mixed half/full, eight visible, overflow |
| Save status | Opening, Saving, Saved, Offline |
| Summary error | Hidden, visible with working Retry |
| Mutation notice | Hidden, visible with specific add/undo failure copy |
| Week cell | Empty, nonzero, today |

Pressed scale is approximately `0.97` for log buttons and `0.94` for undo. Motion is brief and functional; web reduced-motion preferences suppress nonessential animation.

## 7.8 Responsive and safe-area behavior

- Mobile is the primary layout; minimum supported viewport width is 320 px.
- At 390 and 430 px widths, the widget fills the available content width up to 364 px.
- On desktop, the H5 presents a phone-frame preview rather than stretching the widget across the screen.
- Use `viewport-fit=cover` and safe-area inset padding on the full-screen mobile shell.
- Maintain at least 44 × 44 px/pt touch targets even when visual glyphs are smaller.
- Prevent decorative pack elements from causing horizontal overflow.
- Preserve a visible `:focus-visible` outline and logical keyboard order.

## 7.9 Accessibility content

- Widget accessible name: `Last One daily cigarette tracker`.
- Half action: `Add half a cigarette`.
- Full action: `Add one full cigarette`.
- Undo action: `Undo last cigarette entry`.
- History group: `Cigarettes logged over the last seven days`.
- Live region example: `2.5 cigarettes logged today.`
- Native week-cell label: full weekday plus formatted cigarette count.
- Pack and device-decoration layers are hidden from accessibility trees.

## 7.10 Brand and distribution caveat

The current visual concept uses **Marlboro**, **RED**, and a small **PM** crest to match the requested reference. These names and trade dress may be protected by third-party trademark and related rights. The included assets are provided as prototype/reference material, not as a grant of brand rights.

Before public distribution or commercial use, replace the wordmark, crest, pack trade dress, and app icon with original branding, or obtain appropriate legal clearance. The recommended neutral direction is a generic red-and-white pack with an original name and symbol. All functional rules are independent of the brand artwork.

# 8. Non-functional requirements

| ID | Dimension | Requirement | Verification |
|---|---|---|---|
| NFR-01 | Performance | Primary logging feedback should appear immediately on web through optimistic state; avoid waiting for the server before visual response. | Observe cache update before mutation settlement; test slow/failing network. |
| NFR-02 | Accessibility | Controls have accessible names, keyboard focus, 44 px/pt targets, and nonvisual access to totals/history. Respect reduced motion on web. | Keyboard and screen-reader pass; automated checks plus manual inspection. |
| NFR-03 | Availability | Show a recoverable web summary failure and retry path; do not disguise failed writes as saved data. | Force API failure; verify rollback, Offline, Retry, and notices. |
| NFR-04 | Privacy | Do not require an account in the baseline. Document web/native storage separation. Mark native widget content privacy-sensitive. | Inspect storage/network behavior and privacy copy. |
| NFR-05 | Security | Validate tracker IDs, day keys, and units. Do not expose stack traces to clients. Treat anonymous IDs as non-secret. | Invalid-input tests and public-deployment threat review. |
| NFR-06 | Compatibility | Support modern mobile browsers for H5/PWA and iOS 17+ for native interactive intents. | Test target browsers and at least one physical iOS device before native release. |
| NFR-07 | Data integrity | Integer units only; undo one row; seven ordered days; no floating-point storage. | Unit tests and boundary examples in this document. |
| NFR-08 | Responsiveness | No horizontal overflow at 320, 390, or 430 px; preserve widget proportion and usable controls. | Viewport matrix and screenshot comparison. |
| NFR-09 | Offline/cache safety | Do not cache API or navigation responses in the service worker; no implied offline write queue. | Inspect cache entries and test offline reload/write behavior. |
| NFR-10 | Observability | Preserve request IDs and server-side error logging; avoid logging cigarette history to analytics by default. | Correlate API request ID and verify generic client errors. |
| NFR-11 | Localization readiness | Date labels currently use English formatting; isolate date/count formatting before adding locales. | Pseudo-localization and singular/plural review. |
| NFR-12 | Native resilience | App Group identifiers and entitlements must match; storage failures and cross-process limitations require explicit hardening before high-stakes use. | Device install, app/widget mutation test, restart and deletion test. |

## 8.1 Privacy and safety copy requirements

A rebuild should make the following visible in setup/about materials:

- This is a personal tally, not a medical device or cessation treatment.
- Web history is associated with an anonymous browser identifier; clearing browser data can disconnect it.
- Native history stays in the app’s shared on-device container and is separate from web history.
- No account or cross-device backup exists in the baseline.
- Do not imply that an empty day means “success” or that a higher count earns a reward.

# 9. Acceptance criteria

All criteria use the canonical model in Section 3. “Persisted” means MySQL for web and the shared App Group store for native; the two are not interchangeable.

## F-001 — Half/full logging (Must)

**AC-F001-01 — Add one full cigarette**  
Given a loaded tracker with zero entries today, when the user activates “Add one full cigarette”, then exactly one entry with units `2` is created for today and the displayed total becomes `1`.

**AC-F001-02 — Add half a cigarette**  
Given a loaded tracker with zero entries today, when the user activates “Add half a cigarette”, then exactly one entry with units `1` is created for today and the displayed total becomes `0.5`.

**AC-F001-03 — Reject an unsupported amount**  
Given a web API add request containing units other than literal `1` or `2`, when validation runs, then the request is rejected and no entry is inserted.

## F-002 — Current-day counter (Must)

**AC-F002-01 — Sum mixed entries**  
Given today contains half, full, and full entries in that order, when the counter renders, then it displays `2.5 cigarettes`.

**AC-F002-02 — Singular and plural labels**  
Given today contains exactly one full entry, when the counter renders, then it uses `1 cigarette`; given any other total, then it uses the plural `cigarettes`.

**AC-F002-03 — Exclude other days**  
Given previous days contain entries and today contains none, when the current-day counter renders, then it displays `0` and does not subtract or borrow previous-day units.

## F-003 — Reactive physical pack (Must)

**AC-F003-01 — Empty chamber**  
Given today has no entries, when the pack renders, then no individual cigarette is visible and the numeric counter still reads `0`.

**AC-F003-02 — Distinguish half and full**  
Given one half and one full entry, when the pack renders, then two filter-up cigarettes appear in entry order and the half cigarette is shorter than the full cigarette.

**AC-F003-03 — Decorative content is not the only output**  
Given a screen reader or accessibility inspector, when it traverses the widget, then the decorative pack is hidden and the current total remains available as text.

## F-004 — Latest-entry undo (Must)

**AC-F004-01 — Remove only the newest current-day entry**  
Given today contains half then full and a previous day also contains an entry, when the user undoes once, then only today’s full entry is removed and today displays `0.5`.

**AC-F004-02 — Empty-day undo is safe**  
Given today has no entries, when undo is requested programmatically or inspected in the UI, then no entry is removed, the UI action is disabled where applicable, and the store/API reports no deletion.

**AC-F004-03 — Repeated undo stops at zero**  
Given today contains two entries, when the user undoes twice and attempts a third undo, then today reaches `0`, no previous-day entry is touched, and the third request has no effect.

## F-005 — Seven-day history (Must)

**AC-F005-01 — Ordered rolling window**  
Given today is any calendar date, when history renders, then exactly seven cells appear from today minus six days through today in ascending date order.

**AC-F005-02 — Aggregate halves exactly**  
Given a day in the window contains units `1`, `2`, and `1`, when its history cell renders, then it displays `2` rather than a rounded or floating-point artifact.

**AC-F005-03 — Preserve empty days**  
Given one or more days in the window have no entries, when history renders, then those days remain present with `0`, weekday labels, and a subtle baseline.

## F-006 — Web tracker persistence (Must)

**AC-F006-01 — Reload recovery**  
Given a web entry has saved successfully, when the same browser profile reloads the page with its tracker UUID intact, then the entry is returned by the summary and appears in the total.

**AC-F006-02 — Tracker isolation**  
Given two different tracker IDs each have entries, when either summary is requested, then only rows belonging to the requested tracker are returned.

**AC-F006-03 — Storage-unavailable behavior is not fake persistence**  
Given browser local storage throws or is unavailable, when the page creates its fallback tracker ID, then no claim of durable cross-reload identity is made and entries are still sent to the real backend for that page instance.

## F-007 — Optimistic web mutations (Must)

**AC-F007-01 — Immediate add feedback**  
Given the summary is loaded and the network response is delayed, when the user taps add, then the cache-driven total and pack update before the server response and the status reads `Saving`.

**AC-F007-02 — Add failure rollback**  
Given an add mutation fails, when error handling completes, then the prior summary snapshot is restored and the notice “That entry didn’t save. Please try again.” is shown.

**AC-F007-03 — Undo failure rollback and reconciliation**  
Given an undo mutation fails, when error handling completes, then the prior summary snapshot is restored, the undo-specific notice is shown, and the summary is invalidated on settlement.

## F-008 — Native interactive actions (Must)

**AC-F008-01 — Half intent**  
Given the native shared store is empty for today, when `LogHalfCigaretteIntent` performs, then one entry with units `1` is added and the widget timeline reloads.

**AC-F008-02 — Full intent without opening the container app**  
Given the medium widget is installed and the container app is not foregrounded, when the user taps Full, then the full intent adds units `2` and the widget reflects the updated entry after timeline reload.

**AC-F008-03 — Undo intent on empty state**  
Given native today has no entries, when `UndoCigaretteIntent` performs, then no entry is removed and no crash or negative total occurs.

## F-009 — Native shared persistence (Must)

**AC-F009-01 — App and widget read the same entries**  
Given an entry is added through a widget intent, when the container app reads `SmokeStore.shared`, then it sees the same current-day entry.

**AC-F009-02 — Ordered reload**  
Given entries are stored with different timestamps, when the store loads and returns entries, then they are sorted ascending by `createdAt`.

**AC-F009-03 — Only valid native entries can be constructed**  
Given code attempts to create a `CigaretteEntry` with units outside `1` and `2`, when initialization occurs in a test/debug context, then the precondition fails rather than admitting an unsupported amount.

## F-010 — Daily rollover (Must)

**AC-F010-01 — Web date-window advance**  
Given the web page remains open across local midnight, when the 15-second clock next updates, then today becomes the new local day and the summary input moves to the new inclusive seven-day range.

**AC-F010-02 — Native next-day timeline**  
Given a native timeline is produced, when its refresh date is inspected, then it is scheduled after the start of the next local day rather than using a fixed arbitrary interval.

**AC-F010-03 — Previous-day preservation**  
Given yesterday has entries and today has none immediately after rollover, when both platforms calculate state, then today displays `0`, yesterday remains in history, and no entry is migrated or deleted.

## F-011 — Save and failure feedback (Should)

**AC-F011-01 — Summary failure and retry**  
Given the web summary request fails after its configured retry, when the error state renders, then the status is `Offline`, “History unavailable.” appears, and activating Retry issues a new summary request.

**AC-F011-02 — Notice lifetime**  
Given an add or undo failure notice is visible, when 3.5 seconds elapse without a newer notice, then the notice is dismissed automatically.

## F-012 — Responsive accessible H5 (Should)

**AC-F012-01 — Keyboard and names**  
Given a keyboard-only user, when they traverse the H5 widget, then focus is visible and Half, Full, Undo, and Retry expose their specified accessible names and expected actions.

**AC-F012-02 — Viewport and target boundaries**  
Given viewport widths 320, 390, and 430 px, when the page renders empty and populated states, then no horizontal overflow appears and every add/undo target remains at least 44 px in both dimensions.

## F-013 — Installable PWA shell (Should)

**AC-F013-01 — Installation metadata**  
Given the production H5 is served, when installation metadata is inspected, then a standalone portrait manifest, app icons, Apple web-app metadata, and viewport fit are present.

**AC-F013-02 — Cache exclusions**  
Given the production service worker is active, when API or navigation requests occur, then they are not served from the static runtime cache.

## F-014 — Native timeline and privacy (Should)

**AC-F014-01 — Provider states**  
Given WidgetKit requests placeholder, snapshot, and timeline values, when the provider returns them, then each contains a valid date, current-day entries, and seven day totals appropriate to its context.

**AC-F014-02 — Privacy and family constraints**  
Given the native widget configuration and main view are inspected, then only `.systemMedium` is supported and the widget content is marked privacy-sensitive.

## F-015 — Haptic and motion feedback (Could)

**AC-F015-01 — Subtle, optional feedback**  
Given a supported web device and normal motion preferences, when add or undo is activated, then a short 12 ms or 8 ms vibration is requested respectively; given reduced motion, then nonessential CSS animation is suppressed without blocking logging.

## F-016 — Pack overflow count (Could)

**AC-F016-01 — More than eight entries**  
Given today contains ten entries, when the pack renders, then exactly the latest eight are shown as individual cigarettes and the overflow badge reads `+2`, while the numeric total still sums all ten entries.

# 10. Rebuild plan and verification

## 10.1 Recommended implementation sequence

### Step 1 — Establish the domain core

- Implement units `1 | 2`, local-day grouping, display formatting, seven-day totals, and latest-current-day undo.
- Add unit tests for every example and boundary in Sections 3 and 9.
- Keep this core independent of pack artwork and UI framework.

### Step 2 — Build the data layer

- Create the relational entry table and composite tracker/day index.
- Implement validated summary, add, and undo operations.
- Add integration tests for tracker isolation, inclusive ranges, ordering, invalid units, and no-op undo.

### Step 3 — Build the accessible functional H5

- Create a medium-widget layout with placeholder pack art.
- Add anonymous tracker-ID handling and the summary query.
- Add optimistic add/undo with rollback and reconciliation.
- Add live totals, accessible labels, disabled states, and keyboard behavior.

### Step 4 — Add the editable visual system

- Import or recreate `design/svg/pack-open.svg` and the cigarette assets.
- Map current-day entries to full/half cigarette components.
- Apply tokens, dimensions, states, and responsive rules from Section 7.
- Test at 320, 390, and 430 px before adding decorative detail elsewhere.

### Step 5 — Add production H5 behavior

- Add manifest, icons, production-only service worker, and safe caching rules.
- Configure environment variables, build the static client and Node server, and test through the production process.
- Add request/error logging without recording sensitive history payloads.

### Step 6 — Build native shared storage and intents

- Replace all placeholder bundle/App Group identifiers with one owned reverse-DNS prefix.
- Add the shared model/store to the required targets.
- Implement the three intents and timeline reload behavior.
- Run the native store tests, then add app/extension integration tests.

### Step 7 — Build the native medium widget

- Recreate the widget using the same tokens and layer order.
- Implement provider placeholder/snapshot/timeline states and next-day refresh.
- Apply the custom container background, disabled undo state, accessibility labels, and privacy-sensitive treatment.
- Compile, sign, install, and test on a physical iPhone with Xcode.

### Step 8 — Release gate

- Execute the acceptance matrix and viewport/network/native test matrix below.
- Replace third-party branding or obtain clearance before distribution.
- Record any intentional deviations in a new specification version rather than changing behavior silently.

## 10.2 Web local rebuild

The clean source snapshot is in `source/web/`. It intentionally excludes `node_modules`, build output, Git metadata, and the real `.env`.

Prerequisites: Node.js 20, npm, and a reachable MySQL database.

```bash
cd source/web
npm ci
cp .env.example .env
```

Set all three variables before production startup because the current server validates them in production:

```dotenv
APP_ID=last-one-local
APP_SECRET=replace-with-a-local-random-secret
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE
```

`APP_ID` and `APP_SECRET` are scaffold-level required settings; the tracker does not implement authentication with them. Do not commit `.env`.

Create/update the schema and run the app:

```bash
npm run db:push
npm run dev
```

Production verification:

```bash
npm run check
npm run lint
npm run test -- --passWithNoTests
npm run build
npm start
```

The default production port is `3000`; set `PORT` to override it. A Dockerfile is included. Run database migrations/schema setup in the target environment before starting the container.

## 10.3 Native rebuild

1. Use a Mac with Xcode and XcodeGen installed.
2. Open a terminal at `source/native/`.
3. Run `sh configure.sh` and supply a unique reverse-DNS prefix that you control.
4. In the generated Xcode project, confirm the app and widget use the same App Group and have valid signing teams.
5. Select a connected iPhone, build, run the container app, then add the medium **Last One** widget to the Home Screen.
6. Verify half, full, undo, app/widget sharing, day rollover, device restart, and deletion behavior.

The detailed original guide is retained at `source/native/START-HERE.md`.

**Verification boundary:** native source, project metadata, setup-script replacement behavior, and Swift syntax were checked in the original environment, but the native app was not compiled, signed, or device-tested there because Xcode and the iOS SDK were unavailable. A physical-device build remains a required release gate.

## 10.4 Verification matrix

| Area | Minimum checks | Expected evidence |
|---|---|---|
| Counting | 0, 0.5, 1, 1.5, 2.5; singular/plural; mixed order | Unit tests and UI screenshots |
| Undo | Empty, one, repeated, previous-day protection | Unit/API/integration tests |
| History | Seven ordered days; empty days; half aggregation | Unit tests and dated fixtures |
| Web persistence | Reload same browser; second tracker isolation | Reload and API integration tests |
| Optimistic UI | Delayed add; failed add; failed undo; reconciliation | Network-throttled browser tests |
| Failure UX | Offline status; Retry; 3.5-second notices | Browser test with forced failure |
| Responsive | 320, 390, 430 px; desktop phone frame | Screenshots and overflow assertions |
| Accessibility | Keyboard, names, live total, reduced motion | Manual screen reader + automated scan |
| PWA | Install metadata; no API/navigation cache | Manifest and service-worker inspection |
| Native storage | App/widget sharing; sorted entries; restart | XCTest plus physical-device checks |
| Native widget | Three intents; next-day refresh; empty undo | Physical-device interaction recording |
| Package | No secrets; reproducible sources; readable assets | Clean archive and checksum inventory |

## 10.5 Definition of done

A rebuild is done only when:

- Every Must and Should acceptance criterion passes or has an explicitly approved deviation.
- Half-unit values survive round trips without floating-point artifacts.
- A real persistent store, not component state, backs each platform.
- Web failure states cannot leave an unsaved optimistic entry presented as confirmed.
- Native app and widget use the same App Group and have passed a physical-device test.
- All controls remain usable at the target sizes and with assistive technology.
- No secret environment file or private signing material is included in the handoff.
- Branding has been cleared or replaced for the intended distribution context.

# 11. Assumptions, constraints, risks, and open questions

## 11.1 Assumptions

- The user wants a personal tally and understands it is not medical advice or a cessation program.
- Local calendar day is the intended day boundary for both platforms.
- Half and full entries are recorded at the time of the tap, not backdated.
- Recent history means exactly seven calendar days including today.
- Anonymous web use is acceptable for the baseline despite its continuity limitations.
- Native and web separation is acceptable until a future synchronization project is approved.
- The physical pack is an illustrative interface, not a smoking promotion or reward mechanism.

## 11.2 Constraints

- Native interactive widgets require iOS 17 or later and an Xcode build/signing workflow.
- Widget size and system behavior remain subject to Apple’s platform rendering rules.
- Browser vibration support varies and may be unavailable, especially on iOS browsers.
- Browser-local tracker identity is not recoverable through an account flow.
- App Group `UserDefaults` is suitable for this small baseline dataset but is not a relational or transactional database.
- Source dependency versions are pinned by the included lockfile for the web snapshot; future upgrades require retesting.

## 11.3 Risks

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| Cleared browser data disconnects web history | High | Medium | Explain the boundary; add export or accounts only as separately scoped work |
| Anonymous tracker ID is guessed or shared | High | Medium for public deployment | Add authenticated authorization and rate limits before public multi-user release |
| App/extension concurrent writes produce native races | High | Low–Medium at current scale | Add cross-process coordination and stress tests if usage grows |
| Native project does not compile after dependency/platform changes | High | Medium | Build in Xcode as an early release gate; record tested Xcode/iOS versions |
| Brand/trade-dress restrictions block distribution | High | High if unchanged | Replace with original neutral branding before public release |
| Skeuomorphism reduces legibility at small sizes | Medium | Medium | Keep numeric output primary; test 320/390/430 px and accessibility sizes |
| Client-provided web day creates timezone inconsistencies | Medium | Medium | Introduce explicit timezone and server validation before synchronization |
| Service worker accidentally caches private API data | High | Low with current exclusions | Retain exclusions and add cache inspection tests |
| Counter is interpreted as encouragement or a goal | Medium | Medium | Preserve neutral copy and avoid streaks/rewards; conduct content review |

## 11.4 Open questions

- [ ] Should a future version add a private export/delete-all control before accounts are considered?
- [ ] Should the product adopt original neutral branding as the default for all future builds?
- [ ] Is browser-local anonymous continuity sufficient for the intended audience, or is recovery/export required?
- [ ] Should native storage migrate from App Group `UserDefaults` to a coordinated shared file/database for stronger concurrency?
- [ ] Should day boundaries follow the device’s current timezone or a fixed user-selected timezone if travel matters?
- [ ] Should web and native ever synchronize, and if so, which platform/timezone rules are authoritative?
- [ ] Which success metrics, if any, can be collected without storing sensitive cigarette history?
- [ ] Which Xcode, iOS, and physical device versions will be recorded as the native release baseline?

# 12. Handoff inventory

## 12.1 Documents

| Path | Purpose |
|---|---|
| `docs/Last One PRD and Technical Specification.md` | Editable canonical product, engineering, design, and QA specification |
| `docs/Last One PRD and Technical Specification.pdf` | Paginated reading/review copy |
| `README.md` | Package navigation and fastest rebuild path |
| `design/measurements.md` | Exact dimensions, spacing, layer order, and implementation notes |
| `design/component-inventory.md` | Components, states, content, and accessibility mapping |
| `design/design-rebuild-guide.md` | Importing, adapting, and replacing the visual assets |
| `contracts/tracker-api.md` | Standalone web API contract |
| `contracts/database.sql` | Portable reference relational schema |
| `contracts/data-model.json` | Machine-readable entry, summary, and native storage examples |
| `contracts/native-storage.md` | Native App Group, intents, and timeline contract |
| `qa/verification-checklist.md` | Printable release-gate checklist |

## 12.2 Editable design assets

| Path | Contents |
|---|---|
| `design/svg/pack-open.svg` | Open flip-top pack with named vector layers and mixed cigarettes |
| `design/svg/pack-layers.svg` | Exploded lid, chamber/foil, cigarette, and sleeve construction |
| `design/svg/cigarette-full.svg` | Full filter-up cigarette with cork, band, and shaded paper |
| `design/svg/cigarette-half.svg` | Half-height cigarette using the same visual construction |
| `design/svg/widget-338x158.svg` | Editable 390 px-viewport medium-widget reference |
| `design/svg/widget-364x170.svg` | Editable 430 px-viewport medium-widget reference |
| `design/svg/component-state-sheet.svg` | Controls, counter, pack, history, and system states on one artboard |
| `design/tokens/last-one.tokens.json` | Portable color, size, radius, spacing, typography, and motion tokens |
| `design/tokens/last-one.css` | Web-ready custom properties |
| `design/previews/` | PNG previews of editable vector assets |

SVGs use named groups, standard gradients, and editable text. No external images or fonts are required to open the geometry; font substitution may change wordmark appearance.

## 12.3 Icons, screenshots, and sources

- `assets/icons/`: 192, 512, 180 Apple touch, and 1024 native icon PNGs.
- `assets/screenshots/`: verified populated H5 screens and cropped widget references at 390/430 px, plus native preview.
- `source/web/`: clean full H5/API/database project source and lockfile; secrets and dependencies excluded.
- `source/native/`: SwiftUI/WidgetKit source, tests, entitlements, project configuration, setup script, assets, and installation guide.

## 12.4 Baseline verification snapshot

The supplied H5 baseline was exercised with **half + full + full = 2.5**, reload persistence, and undo back through 1.5 to 0. The medium widget measured approximately **338 × 158** at a 390 px viewport and **364 × 170** at 430 px. Add/undo controls remained at least 44 px, and no browser errors, missing assets, or small-screen overflow were observed in that pass.

Native source is included as a rebuild baseline, not as a claim of App Store readiness. Complete the physical-device and distribution gates in Section 10.

---

**End of specification.** The Markdown file is the canonical editable document; the PDF is a rendered review copy. Source files remain authoritative for exact current code behavior.

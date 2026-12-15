# Last One — Web API Contract

Base: `/api/trpc`  
Transport: tRPC 11 with `httpBatchLink` and Superjson.  
Persistence: MySQL through Drizzle ORM.  
Authentication: none in the baseline.

## Shared validation

```text
trackerId: string matching ^[a-f0-9-]{36,64}$
day:       string matching ^\d{4}-\d{2}-\d{2}$
units:     literal 1 or 2
```

The current day validation checks shape, not whether the date exists on a real calendar. Harden this for a new public deployment.

## `tracker.summary` — query

Input:

```json
{"trackerId":"UUID-style value","startDay":"2026-12-05","endDay":"2026-12-11"}
```

Returns an array of:

```json
{"id":123,"day":"2026-12-11","units":2,"createdAt":"Date via Superjson"}
```

Rules:

- Filter by exact tracker ID.
- Include both date bounds.
- Order by ascending numeric ID.
- Limit to 1000 rows.
- The client performs daily aggregation.

## `tracker.add` — mutation

Input:

```json
{"trackerId":"UUID-style value","day":"2026-12-11","units":1}
```

Inserts one row. Success result:

```json
{"ok":true}
```

## `tracker.undo` — mutation

Input:

```json
{"trackerId":"UUID-style value","day":"2026-12-11"}
```

Finds the latest row for that tracker/day using descending ID. Deletes only that row.

```json
{"ok":true}
```

If no row exists:

```json
{"ok":false}
```

## `ping` — query

Returns:

```json
{"ok":true,"ts":0}
```

`ts` is replaced with current server epoch milliseconds.

## Client behavior required by the contract

- Summary key includes tracker ID, start day, and end day.
- Query retries once and refetches on window focus.
- Add/undo cancel the active summary, snapshot previous data, update optimistically, roll back on error, and invalidate on settlement.
- Shared busy state prevents overlapping add/undo calls from the current UI.
- An optimistic add uses a temporary negative ID; it is not sent as the database ID.

## Public-deployment hardening

The anonymous tracker ID is not a secure credential. Before public multi-user deployment, add authenticated authorization, abuse controls, stronger date validation, and an explicit concurrency/idempotency policy. Do not describe this baseline API as private merely because IDs are UUID-shaped.

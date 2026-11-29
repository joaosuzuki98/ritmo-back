# Profile handle contract

The server assigns each account a unique `handle` at registration and includes it
in registration, login and refresh responses. It is stored without `@` and is
separate from the stable user ID and the display name.

- `GET /api/v1/profile/handle/availability?handle=joao` checks availability.
- `PATCH /api/v1/profile/handle` with `{"handle":"joao"}` confirms a change.

Both endpoints require a bearer access token. Handles are trimmed and
lowercased and must contain 3–30 ASCII letters, digits, `_` or `.`. Reserved
names and concurrent claims return 409 `HANDLE_IN_USE` when saving. Availability
is advisory, not a reservation. A change requires connectivity; the client must
not present it as confirmed before the server accepts it.

The `users.handle` field is included in sync pulls but ignored in sync pushes.
Changes through the profile endpoint are recorded in the existing sync log.
After adding the local handle column, clients with an existing sync cursor should
send `refreshHandle: true` on their first pull after migration, so they receive
the current user even if an older app has already consumed the backfill change.
The client should continue to use WatermelonDB as the local profile source of
truth and trigger a sync after a successful change.

Apply the Prisma migration before deploying this backend. Existing accounts get
unique `ritmo_` handles without exposing emails. The migration and the new
client must be coordinated: older clients do not display or edit the handle.

# Supabase

What this is for: [accounts-and-sync](../docs/specs/accounts-and-sync.md).

| Project | Ref | Region | State |
|---|---|---|---|
| `magyar-otthon-test` | `lxjxkneqkhicmsgfylnk` | London | Both migrations applied |
| `magyar-otthon` (live) | `yqhqbdwrdlsusrpregpi` | London | Empty. Gets the migrations once sign-in and sync work on the test project |

- `migrations/`: every table and access rule. File names match the versions recorded in the project. Never change one that
  has been applied; add a new file.
- `tests/`: `npm run test:db` runs the migrations and access tests on a throwaway local Postgres. Run it before applying
  anything, and apply to the test project before the live one.
- Both projects are on the free plan, which pauses a project after a week of low use. Restart it in the dashboard.
- Never put a secret key, database password or access token in this repo. The publishable key is meant to be public.

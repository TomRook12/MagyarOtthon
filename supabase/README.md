# Supabase

What this is for: [accounts-and-sync](../docs/specs/accounts-and-sync.md).

| Project | Ref | Region | State |
|---|---|---|---|
| `magyar-otthon-test` | `lxjxkneqkhicmsgfylnk` | London | All migrations and `delete-account` in place |
| `magyar-otthon` (live) | `yqhqbdwrdlsusrpregpi` | London | All migrations and `delete-account` in place. The migrations have later version numbers there. The app uses it through `.env.production` |

- `migrations/`: every table and access rule. File names match the versions recorded in the test project. Never change one that
  has been applied; add a new file.
- `queries/`: what to paste into the SQL editor to see who comes back, where people stop, and what they report.
- Reports are tracked in `feedback`, like GitHub issues: a new one is `open`. When one is fixed and live, set `status` to `closed`
  and fill in `resolution` and `resolved_at`. `queries/reports.sql` lists the open ones first and has both commands.
- `functions/delete-account/`: deletes the account of whoever asks. Deployed with the sign-in check (`verify_jwt`) on.
- `tests/`: `npm run test:db` runs the migrations and access tests on a throwaway local Postgres. Run it before applying
  anything, and apply to the test project before the live one.
- Both projects are on the free plan, which pauses a project after a week of low use. Restart it in the dashboard.
- Never put a secret key, database password or access token in this repo. The publishable key is meant to be public.

## The test site

Vercel project `magyar-otthon-test` serves the app with accounts on, against the test database. `vercel.json` is its
configuration and is for the test site only: GitHub Pages, which serves the real app, ignores it. It must be replaced
before Vercel ever serves the live app.

Only the `preview` branch builds. `git.deploymentEnabled` in `vercel.json` stops the others, and the project's Ignored Build
Step is a second guard. The `test-site` skill says when to push there and how.

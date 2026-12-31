# Supabase

What this is for: [accounts-and-sync](../docs/specs/accounts-and-sync.md).

| Project | Ref | Region | State |
|---|---|---|---|
| `magyar-otthon-test` | `lxjxkneqkhicmsgfylnk` | London | All migrations, `delete-account` and `send-reminders` in place |
| `magyar-otthon` (live) | `yqhqbdwrdlsusrpregpi` | London | `delete-account` and all migrations except `reminders` in place. The migrations have later version numbers there. The app uses it through `.env.production` |

- `migrations/`: every table and access rule. File names match the versions recorded in the test project. Never change one that
  has been applied; add a new file.
- `queries/`: what to paste into the SQL editor to see who comes back, where people stop, and what they report.
- `functions/delete-account/`: deletes the account of whoever asks. Deployed with the sign-in check (`verify_jwt`) on.
- `functions/send-reminders/`: sends the daily reminders. Deployed with `verify_jwt` off, as the database calls it with its own key.
- `tests/`: `npm run test:db` runs the migrations and access tests on a throwaway local Postgres. Run it before applying
  anything, and apply to the test project before the live one.
- Both projects are on the free plan, which pauses a project after a week of low use. Restart it in the dashboard.
- Never put a secret key, database password or access token in this repo. The publishable key is meant to be public.

## Setting up reminders on a project

In this order, and all of it before an app that offers reminders is published:

1. Apply the `reminders` migration.
2. Deploy `send-reminders` with `verify_jwt` off.
3. Tell the database where to find it: `select vault.create_secret('https://<ref>.supabase.co', 'project_url');`

The other two keys make themselves. Never replace `push_signing_key`: every phone would have to turn its reminder on again.
To see how it is going, look at `cron.job_run_details` and `net._http_response`.

## The test site

Vercel project `magyar-otthon-test` serves the app with accounts on, against the test database. `vercel.json` is its
configuration and is for the test site only: GitHub Pages, which serves the real app, ignores it. It must be replaced
before Vercel ever serves the live app.

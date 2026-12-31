# Decision: Optional accounts on Supabase, with a route to charging

> **Date:** 2026-12-30
> **Status:** Accepted. Approved by Tom, 2026-12-30.
> **Replaces:** [invite-only-alpha-and-paid-route](invite-only-alpha-and-paid-route.md)

## Context

The app was built for one family and has no server. Progress is on the phone only. Tom wants others to be able to use it,
to learn from how they do, and perhaps to charge later, on a setup that is small, can grow, and is easy to reach from here.

## Decision

1. **Add optional accounts on Supabase**, for backed-up progress, usage that people choose to share, and feedback. The
   design is in [accounts-and-sync](../specs/accounts-and-sync.md). Signed out, the app works as before.
2. **The phone keeps the main copy.** No lesson waits for the network.
3. **Allow one new dependency, `@supabase/supabase-js`,** loaded only when needed. Everything else stays React and Vite.
4. **Allow `src/account/`** beside `App.jsx`, holding the merge rules and the Supabase calls. Screens stay in `App.jsx`.
5. **Do it in this order:** accounts, then an own domain on Vercel with a private repo, then payments. Steps 2 and 3 each
   need their own spec and approval. The app is still not monetised.

Before charging, the voices must be replaced or cleared, and a fluent speaker must check what is sold. The reasons are in
the record this one replaces.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Stay on the phone only, with a file to save and restore | Easy to forget, and says nothing about how the app is used |
| An invite-only trial behind an email allowlist first | No families are lined up, so there is nothing to rush for |
| New domain first, accounts second | Progress belongs to the web address, so everyone would have to carry a file across |
| Plain `fetch` calls instead of the library | We would write our own session renewal, where a mistake signs people out |
| Rebuild on a server framework | The app is static and works offline. A rebuild adds risk and gains nothing yet |

## Consequences

- Moving to a new address later means signing in again, and nothing more.
- Tom becomes responsible for other people's data: a privacy notice, account deletion and a check on ICO registration.
- Supabase's free plan pauses a quiet project. Sync stops until it is restarted; lessons do not.
- Database rules are now part of the app's safety. `npm run test:db` must pass before any change to them goes live.
- The library adds to the download. The size is measured and written in the spec.

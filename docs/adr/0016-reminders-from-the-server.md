# ADR 0016: The daily reminder is sent by the server

**Status:** Accepted.
**Date:** 2026-12-31

## Context

A web app cannot raise a notification at a set time while it is closed. The design is in
[minutes-and-reminder](../specs/minutes-and-reminder.md).

## Decision

- **Supabase sends it by Web Push**, so a reminder needs an account. Lessons never do.
- **A database job runs every minute** and calls `send-reminders` only when something is due.
- **The message is empty.** The words are in the service worker, so the push service has nothing to read.
- **The signing key is made by the function** the first time it runs and kept in Supabase's Vault. Nobody has to copy it.
- **Turning it off cancels the phone's push address** as well as deleting the row, so it works with no connection.
- **No library for Web Push.** An empty message needs only a signed header, about ten lines.

## Alternatives considered

| Option | Why rejected |
|---|---|
| A Google Calendar event | The app could not change it, remove it or skip a day already practised |
| Vercel's scheduled jobs | The free plan runs them once a day at most |
| The signing key typed into the dashboard | A step to get wrong, and the key passes through a person |

## Consequences

- The signing key must not be replaced. Phones are tied to it and would each have to turn the reminder on again.
- If Supabase pauses the free project, reminders stop.
- `supabase/README.md` lists the order for the live project: database and function first, then the app.

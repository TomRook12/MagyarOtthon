# Decision: Open the app to invited families, with a route to charging

> **Date:** 2026-12-29
> **Status:** Proposed, now out of date. The route changed on 2026-12-30: accounts first, then the new host, then payments. To be replaced by the record named in [accounts-and-sync](../specs/accounts-and-sync.md). The voice licence and GitHub Pages findings still stand.
> **Changes when accepted:** supersedes [hosting-github-pages](hosting-github-pages.md), and the "What this app is not" list in `CLAUDE.md`

## Context

The app was built for one family. `CLAUDE.md` says it is not "multi-user / server-connected" and not "monetised".
Tom wants to let other families try it, and may charge for it later. Four things stand in the way:

- **The site and repo are public.** Anyone can open the app or read every lesson.
- **GitHub Pages rules out a paid app.** Its [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
  say it is not for running an online business or commercial software as a service.
- **The address is shared.** `tomrook.co.uk` also serves other projects. Progress belongs to the address, so moving
  after families join would lose theirs.
- **The voices may not be cleared for paid use.** The clips come from Piper's `anna` and `berta`. Their own recordings
  are CC0, but both were fine-tuned from the English `lessac` voice. The
  [licence for that data](https://www.cstr.ed.ac.uk/projects/blizzard/2013/lessac_blizzard2013/license.html) is for
  research only and rules out "any commercial purpose". Whether it reaches clips made with a fine-tuned voice is unclear.

## Decision

1. **Run a free, invite-only alpha first:** 5 to 10 families, 4 to 6 weeks. See [the spec](../specs/closed-alpha.md).
2. **Move to a host that allows commercial use, on the app's own domain, before anyone is invited.** Cloudflare Pages is
   the first choice, with Cloudflare Access as the email allowlist.
3. **Make the repo private** once the move is finished.
4. **No accounts, database or payments in the alpha.** Progress stays on the phone, with a way to save and restore a copy.
   React and Vite stay the only dependencies.
5. **Charge nothing until the gate below is passed.** Accounts and payments then get their own spec and decision record.

### The gate before charging

- At least half the families still use the app in week four, and at least three say they would pay a named price.
- Every clip made with a `lessac`-based voice is replaced, or a lawyer has confirmed in writing that the clips can be sold.
- A fluent speaker has checked everything that would be sold.
- Paid lessons can be kept back from people who have not paid. Today every lesson ships inside the app.

The numbers are a starting proposal for Tom to change. They must be fixed before the alpha starts.

## Alternatives considered

| Option | Why rejected |
|---|---|
| Share the current public link | Quickest, but not closed, and families would lose progress when the address changes |
| An invite code checked inside the app | Easy to get round, because the lessons are already in the download |
| Accounts and sync from the start | Weeks of work, and personal data to look after, before knowing if anyone wants the app |
| Charge from the start | The voices are not cleared and the Hungarian has not been checked by a fluent speaker |
| App Store and Google Play test versions | Adds packaging and review; the web app already installs on a phone |
| Vercel's free plan | It is for non-commercial use, so charging would mean a paid plan or another move |

## Consequences

- The app gets a new address. Tom's family must carry their progress across once.
- Making the repo private cannot call back copies already taken, and GitHub's free plan stops publishing Pages from it.
- The allowlist controls who can **download** the app. Removing someone stops updates, but their installed copy keeps
  working. That is fine for an alpha and not enough for paid lessons.
- Tom takes on other people's data for the first time: tester emails, reports and feedback. This needs a privacy notice.
- New clips made with the current voices add to the replacement job, so settle the new voice before adding many more.
- `CLAUDE.md` still rules out accounts and charging until a later decision allows them.

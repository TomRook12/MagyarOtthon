---
name: test-site
description: |
  Decides whether a change needs trying on the Vercel test site before it goes live, and puts it there by
  pushing to the `preview` branch. Vercel is for testing only; the live app is on GitHub Pages.

  TRIGGER this skill when:
  - A change is finished and touches accounts, sign-in, syncing, reports, usage sharing, account deletion,
    src/account/, supabase/, .env.accounts-test or vercel.json, before a pull request is opened or merged
  - A change behaves differently on a real phone (Back button, installing, offline, sound, microphone)
  - Tom says "test site", "preview", "Vercel", "try it on my phone", or asks why the test site is old
  - A Vercel check fails or says "Deployment rate limited"

  Do NOT push to `preview` for lessons, Hungarian, pictures, sound clips, wording, docs, or ordinary screen changes.
---

The test site is https://magyar-otthon-test.vercel.app. It runs the app against the **test** database.
Only the `preview` branch builds there. Merging to `main` puts the live app on GitHub Pages and never touches Vercel.

## 1. Does it need the test site?

| Change | Test site? |
|---|---|
| Sign-in, codes, emails, syncing, reports, usage sharing, deleting an account | Yes |
| Database tables, access rules, server functions | Yes, after applying them to the test project |
| Something only a real phone shows: Back button, installing, offline, sound, microphone | Yes |
| `vercel.json` or `.env.accounts-test` | Yes |
| Lessons, Hungarian, pictures, clips, wording, docs, specs | No |
| Screens and quiz logic | No. Check in a browser in the session |

If Tom asks for it, the answer is yes. If it is a close call, say which way you went and why, in one line.

Push once, when the change is finished and checked, not after every commit. The free plan allows 100 deployments a day,
and a refused one can mean a day's wait.

## 2. Get ready

1. Commit, and push to your own branch as usual.
2. Merge the latest `main` into your branch, so the test site is not behind the live app.
3. Run `npm run build -- --mode accounts-test`, and `npm run test:account` if `src/account/` changed.
   If `supabase/` changed, run `npm run test:db` and apply the migration to the **test** project, never the live one.

## 3. Push to `preview`

`preview` holds a copy of whatever is being tested. No work lives only there, so it can be replaced. Never open a pull
request from it, merge it into anything, or commit on it directly.

```bash
git fetch origin main preview
# Prints nothing if the last test is finished (merged, or part of your branch)
git log --oneline origin/preview^ --not origin/main HEAD
```

```bash
# A new commit with the same files as HEAD. Your own branch is not changed.
T=$(git commit-tree 'HEAD^{tree}' -p HEAD -m "Test site: $(git log -1 --format=%s)")
git push --force-with-lease origin "$T:refs/heads/preview" && echo "$T"
```

The new commit matters: Vercel ignores a commit it has already seen on another branch, without any message. "Your commit"
below means `$T`.

If the log prints commits, stop before the push and find where they came from with
`git branch -r --contains origin/preview^`. A squash-merged pull request also prints commits; its work is safe if that
pull request is merged. If the work is not merged, someone may still be testing it: ask Tom before replacing it.

Tom has agreed to pushes to `preview` under these rules. This covers no other branch.

## 4. Put it on the test address

A push first makes a private build that needs a Vercel login. Using the Vercel tools (team `tom-403a`, project
`magyar-otthon-test`):

1. `list_deployments` with `branch: preview`, until the one for your commit is `READY`. Builds take about 30 seconds.
2. `get_deployment` for `magyar-otthon-test.vercel.app`. If it already shows your commit, stop here.
3. Otherwise `create_deployment` with `target: "production"`, `name` and `project` set to the project, and
   `deploymentId` set to the deployment from 1. This builds it again on the test address and uses a second deployment.
   (`request_promote` refuses preview builds.) Then repeat 2 to confirm. Never report the site as updated before it
   shows your commit.

If Tom sets the project's production branch to `preview` in Vercel, a push updates the test address by itself, and
2 will already show your commit.

No Vercel tools in the session? Give Tom the commit and ask them to choose "Promote to Production" on it in Vercel.
"Production" there means the test address, not the live app.

## 5. Tell Tom

Give the address, the commit, and a short numbered list of what to try. Mention that the app must be fully closed and
reopened to pick up a new version; Settings shows the commit it is running. The test site has its own accounts and
progress, separate from the live app.

Merge only after Tom says it works, unless they say otherwise.

## When it goes wrong

- **"Deployment rate limited"**: check which branch it is on. On any branch but `preview` it does not matter, and it
  never affects the live app. On `preview`, wait; do not keep pushing. If other branches are being deployed, they are
  using up the allowance: they probably lack the `git.deploymentEnabled` block in `vercel.json`, and need `main` merged in.
- **"Canceled by Ignored Build Step"**: the branch was not `preview`. The rule is in the Vercel project's settings, as a
  second guard. Cancelled builds still count towards the 100.
- **Build failed**: read it with `list_deployment_events` (`builds: 1`), fix it on your branch, and push again.
- **No deployment appears at all**: Vercel shows nothing, not even a refusal, when it ignores a push. The usual
  cause is pushing `HEAD` itself instead of the new commit in step 3. Do not assume the site updated.

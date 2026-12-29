# Spec: Translate tab

> **Status:** Draft
> **Branch:** `claude/magical-fermi-bskgow`

## Goal

When Tom needs a phrase with the children, he types it in English and says it in Hungarian seconds later. The app
keeps every phrase he looks up and brings it back in Daily practice, so it sticks.

## Background

This is the greyed-out third tab of [bottom-tabs](bottom-tabs.md). Tom already learns this way: a moment with the
children, a quick look in Google Translate, then saying it. That is how he met *csúszda* (slide), *vedd fel* (put it
on, pick it up) and *mit csinálsz?* (what are you doing?). The lookups are the best guide to what the family really
says, but today they are lost. *Csúszda* is not in the course at all.

This would be the first part of the app that needs a connection and an outside service. Everything else stays offline.

## Requirements

### Must have

**Look it up**
- [ ] The third tab opens, named Translate, with the text box at the top and the cog as on the other tabs
- [ ] Type English, tap Translate, and see the Hungarian in large type, with its pronunciation guide and a play button
- [ ] The Hungarian is what a parent says to a child: informal, short and spoken
- [ ] Under it, "This says: …" gives the meaning back in English, to catch a wrong translation on the spot
- [ ] When the English has two common meanings, a second choice is offered with a note, such as "to one child" or "to both"
- [ ] A phrase the course or the saved list already has is found first, with no connection. The course's own recording is used

**Keep it**
- [ ] Every phrase looked up is saved automatically, newest first, in a list under the box
- [ ] A saved phrase can be played, corrected or removed
- [ ] "Add one myself" saves a Hungarian phrase and its English by hand. It works offline and with no service set up
- [ ] With no connection, the English is kept as "waiting" and can be translated later with one tap

**Practise it**
- [ ] Saved phrases come back in Daily practice from the next day, on the same schedule as everything else
- [ ] The question is the English, said out loud, then Show me, Nearly or Got it, as for words today
- [ ] Up to 3 of the 8 places in a round go to saved phrases. They take more only when places are spare, so the course is not crowded out
- [ ] Getting a phrase right also counts for any course word in it that has been started
- [ ] Looking up a saved phrase again brings it back tomorrow, because it has not stuck yet
- [ ] Progress shows how many phrases are saved and how many are Known

### Nice to have
- [ ] "Said it" on a saved phrase, counted with the lines said at home
- [ ] Hungarian to English, for something the children said
- [ ] Copy the whole list, as a backup and as a source of ideas for new lessons

### Out of scope
- Making lessons from saved phrases automatically. The list can suggest what to write next
- Recorded clips, pictures and the speaking coach for saved phrases. Each needs work done outside the app
- Sharing the list between two phones. That needs a server
- Speech input. The phone keyboard's microphone already does this

## Design

```
┌──────────────────────────────┐
│ Translate                  ⚙ │
│ [ Put it down gently       ] │
│ [         Translate        ] │
│ ┌──────────────────────────┐ │
│ │ ▶  Tedd le óvatosan!     │ │
│ │    pronunciation guide   │ │
│ │    This says: put it     │ │
│ │    down carefully        │ │
│ │ Saved     Correct Remove │ │
│ └──────────────────────────┘ │
│ Your phrases · Add one myself│
└──────────────────────────────┘
```

### Which service

The app is a public static site, so a key can never be built into it: anyone could copy it. (The old feedback form had
this fault; see [report-a-problem](report-a-problem.md).)

| Option | For | Against |
|---|---|---|
| **A. Claude, with Tom's own key saved on his phone** (recommended) | Can be told it is a parent talking to a child, gives the meaning back, and offers choices. No server | Tom sets up a paid key once. The key sits on the phone |
| B. Google Cloud Translation, with Tom's own key | First 500,000 characters a month are free | One plain translation: no say over informal or formal, and no notes. Needs a Google Cloud account with billing |
| C. A small server of ours that holds the key | No key on the phone | The app gains a server to run, and strangers could spend the money unless it has a login |
| D. Chrome's built-in translator | Free, on the phone | Hungarian is listed, but phone support is recent and unclear, and there is none documented for iPhone |
| E. No service: a link to Google Translate, then paste back | Free, nothing to set up | Too slow for the moment this is for |

DeepL is ruled out without a server, because it blocks calls from web pages.

"Add one myself" gives most of option E in any case, so the tab is useful before a key is set up.

**Cost of A, estimated and not measured.** At about 600 tokens in and 500 out, a lookup costs roughly 1 US cent on a
large Claude model and well under a tenth of a cent on the smallest. Ten a day is about $4 a month, or about 10 cents.
Task 1 decides which to use. This is billed separately from a Claude subscription.

### Keeping the key safe

- Tom pastes it into Settings. It is saved on the phone only, apart from progress, and never appears in a report or a copied list.
- `tomrook.co.uk` hosts other projects too, and any page there could read it. So: a key used for nothing else, with prepaid
  credit and automatic top-up off. The most that can be lost is that credit.
- Only the typed text is sent. The provider may keep it for a time, so the tab says not to type the children's names.

### In the app

- Everything stays in `App.jsx`: a `TranslateScreen`, and a `phrase` kind in `getDuePractice` and `PracticeSession`.
- `translate(text)` is the only place that talks to the service, so it can be swapped. It uses `fetch`, so there is no new
  dependency. It gives up after 10 seconds and keeps the text as waiting.
- The reply has a fixed shape: `hu`, `back`, and optional `note` and `other`. Anything else is treated as a failure and is not practised.
- `stats.phrases` is new: `{id: {en, hu, back, note, at, box, due}}`. It merges over the defaults, so `STORAGE_KEY` does not change.
- The pronunciation guide is worked out by rule from the spelling (`prOf`), not asked for. Hungarian spelling is regular
  enough, it works offline, and it can be checked against the course's own guides.
- Sound is the phone's Hungarian voice (`speakHu`). If the phone has none, the button is hidden and the tab says how to add one.

## Implementation tasks

- [ ] 1. Try 30 real phrases on a large and a small model. A fluent speaker marks them. Pick the cheapest that is good enough
- [ ] 2. `prOf`, checked against every guide in the course
- [ ] 3. `stats.phrases`, the list, Add, Correct and Remove
- [ ] 4. Saved phrases in Daily practice and Progress
- [ ] 5. Finding a phrase already in the course
- [ ] 6. `translate`, the key in Settings, and the waiting, failed and no-key states
- [ ] 7. Check in a phone-sized browser, with a fake service for each kind of failure
- [ ] 8. An ADR: the app may call an outside service, for this tab only. Update `CLAUDE.md`, `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`

Tasks 2 to 5 need no service or key, so they can go live first.

## Open questions

- Which service: A, as recommended? — *Tom*
- Do phrases go into practice automatically, as written here, or only after a tap on "Practise this"? Automatic is quicker, and
  "This says" is the safeguard. — *Tom*
- Who marks the 30 phrases in task 1? — *Tom*
- Tom's phone: does it have a Hungarian voice? — *Tom*

## Acceptance criteria

- [ ] With a connection, opening the tab to seeing the Hungarian takes under 10 seconds, typing included, for a three-word phrase
- [ ] A phrase looked up today is in tomorrow's Daily practice, and moves along the schedule when marked
- [ ] With 20 saved phrases due, a round still has at least 5 course items when that many are due
- [ ] In aeroplane mode, the list, playback, Add, course matches and practice all work, and a lookup is kept as waiting
- [ ] A failed or odd reply is never saved as a finished phrase
- [ ] The built files, a report and a copied list never contain the key
- [ ] Saved progress from before this change is kept

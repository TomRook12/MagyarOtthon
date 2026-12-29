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
- [ ] Under it, "This says: …" is the Hungarian translated back to English, to help catch a wrong translation on the spot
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
- [ ] A note when the Hungarian looks formal, since the service cannot be told who is being spoken to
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

### Which service: Google Cloud Translation

Google is what Tom already uses and learns from. The app calls the Basic edition straight from the phone, with a key Tom
sets up once. It needs a Google Cloud account with billing turned on.

- **Cost:** the first 500,000 characters a month are free. Each lookup is sent twice, there and back, so a
  30-character phrase uses about 60. That is thousands of lookups a month.
- **Capped:** Google lets the daily limit be lowered. At 15,000 characters a day, a full month stays inside the free amount.
- **What it gives up:** Google returns one plain translation. It cannot be told "to a child", so some phrases may come back
  formal. Correct is there for those.

Checked on 2026-12-29: Google's service allows calls from pages on `tomrook.co.uk`. A real translation has not been tried,
because that needs the key.

| Not chosen | Why |
|---|---|
| Claude or another AI model | Can be told who is speaking to whom, but costs money and is more than this needs. Worth another look if formal or odd phrases turn out to be common |
| DeepL | Blocks calls from web pages, so it would need a server |
| A server of ours | Another thing to run, only to hide a key that the cap already makes low risk |
| Chrome's built-in translator | Phone support is recent and unclear |

### Keeping the key safe

- Tom pastes it into Settings. It is saved on the phone only, apart from progress, and never appears in a report or a copied
  list. It is not in the code, because the repo and the site are public.
- In Google's console the key is limited to the Translation service and to `tomrook.co.uk`, and the daily cap is set.
- Only the typed text is sent to Google.

### In the app

- Everything stays in `App.jsx`: a `TranslateScreen`, and a `phrase` kind in `getDuePractice` and `PracticeSession`.
- `translate(text)` is the only place that talks to the service, so it can be swapped. It uses `fetch`, so there is no new
  dependency. It gives up after 10 seconds and keeps the text as waiting.
- An empty or failed reply is never saved as a finished phrase. If only the translation back fails, the phrase is saved without it.
- `stats.phrases` is new: `{id: {en, hu, back, at, box, due}}`. It merges over the defaults, so `STORAGE_KEY` does not change.
- The pronunciation guide is worked out by rule from the spelling (`prOf`), not asked for. Hungarian spelling is regular
  enough, it works offline, and it can be checked against the course's own guides.
- Sound is the phone's Hungarian voice (`speakHu`). Chrome uses the voices on the phone. If there is no Hungarian
  one, the button is hidden and the tab says how to add it.

## Implementation tasks

- [ ] 1. Steps for Tom to make the key, limit it and set the daily cap
- [ ] 2. `prOf`, checked against every guide in the course
- [ ] 3. `stats.phrases`, the list, Add, Correct and Remove
- [ ] 4. Saved phrases in Daily practice and Progress
- [ ] 5. Finding a phrase already in the course
- [ ] 6. `translate`, the key in Settings, and the waiting, failed and no-key states
- [ ] 7. Check in a phone-sized browser, with a fake service for each kind of failure
- [ ] 8. An ADR: the app may call an outside service, for this tab only. Update `CLAUDE.md`, `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`

Tasks 2 to 5 need no key, so they can go live first.

## Open questions

None left. Tom chose a plain translation service and automatic practice, with no separate check of translations (2026-12-29).

## Acceptance criteria

- [ ] With a connection, opening the tab to seeing the Hungarian takes under 10 seconds, typing included, for a three-word phrase
- [ ] A phrase looked up today is in tomorrow's Daily practice, and moves along the schedule when marked
- [ ] With 20 saved phrases due, a round still has at least 5 course items when that many are due
- [ ] In aeroplane mode, the list, playback, Add, course matches and practice all work, and a lookup is kept as waiting
- [ ] A failed or empty reply is never saved as a finished phrase
- [ ] The built files, a report and a copied list never contain the key
- [ ] Saved progress from before this change is kept

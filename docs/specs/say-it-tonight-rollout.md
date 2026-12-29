# Spec: Say It Tonight, seven more scenes

> **Status:** In Progress (approved 2026-12-26)
> **Branch:** `claude/awesome-archimedes-9z80lh`

## Goal

Give every daily situation the same illustrated, interactive scene that Bath Time has, so there is
always something worth saying today, whatever part of the day it is.

## Background

[say-it-tonight-bath](say-it-tonight-bath.md) shipped one scene and held any second scene back until
a one-week trial. On 2026-12-26 the family's verdict was "I actually really like it", with a request
to roll it out across the other lessons. This spec replaces that wait.

The app has eight tracks but only Bath Time has content, so these scenes are the first content the
other seven get. The scene player does not change: each scene is new data, pictures and sound.

## Requirements

### Must have
- [x] One scene for each of the seven tracks below, with four parent lines, two child lines and
      "Ügyes vagy!"
- [x] Every scene passes the existing `MOMENTS[]` rules (M1 to M14)
- [x] Four or five pictures per scene, drawn with the shared characters in `art/cast.ts`
- [ ] Every line has a recorded clip, made and checked with the `hungarian-voice` skill
- [x] Home suggests one scene for the time of day, and lists all eight below it
- [x] Every picture has its own description for screen readers, stored with its scene
- [x] The whole app still works offline, and an app update keeps earlier progress

### Nice to have
- [x] A small mark on scenes whose lines have been said at home

### Out of scope
- Second scenes within a track, locked scenes, streaks or points
- New question types, or changes to how a lesson runs
- Removing Word practice

## Design

### The scenes and lines

The Hungarian was checked against the `hungarian-teacher` rules and by a second, independent
AI reviewer. No fluent speaker has read it yet.

#### Getting dressed (`dress-up`)

| You say | Guide | English |
|---|---|---|
| Gyere, öltözz fel! | DYE-re, ÖL-tözz fel | Come on, get dressed! |
| Hol a zoknid? | hol o ZOK-nid | Where's your sock? |
| Itt a zokni! | itt o ZOK-ni | Here's the sock! |
| Vedd fel a nadrágod! | vedd fel o NOD-rá-god | Put your trousers on! |

The child says: "Nem akarok öltözni!" (I don't want to get dressed!), "Nem találom!" (I can't find it!). 

#### Out of the door (`out-door`)

| You say | Guide | English |
|---|---|---|
| Gyere, elkésünk! | DYE-re, EL-ké-shünk | Come on, we'll be late! |
| Vedd fel a cipőd! | vedd fel o TSI-pőd | Put your shoes on! |
| Itt a kabátod! | itt o KO-bá-tod | Here's your coat! |
| Itt a táskád! | itt o TÁSH-kád | Here's your bag! |

The child says: "Nem megyek!" (I'm not going!), "Hol a táskám?" (Where's my bag?). 

#### Time to leave the park (`park-home`)

| You say | Guide | English |
|---|---|---|
| Gyere, menjünk haza! | DYE-re, MEN-yünk HO-zo | Come on, let's go home! |
| Még egyszer, aztán megyünk! | még EDY-ser, OZ-tán ME-dyünk | One more go, then we're off! |
| Itt a labda! | itt o LOB-do | Here's the ball! |
| Fogd meg a kezem! | fogd meg o KE-zem | Hold my hand! |

The child says: "Nem akarok hazamenni!" (I don't want to go home!), "Hol a labda?" (Where's the ball?). 

#### Homework at the table (`homework`)

| You say | Guide | English |
|---|---|---|
| Gyere, ülj ide! | DYE-re, üly I-de | Come and sit here! |
| Hol a ceruzád? | hol o TSE-ru-zád | Where's your pencil? |
| Itt a ceruzád! | itt o TSE-ru-zád | Here's your pencil! |
| De szép cica! | de sép TSI-tso | What a lovely cat! |

The child says: "Fáradt vagyok!" (I'm tired!), "Nincs ceruzám!" (I don't have a pencil!). 

#### Dinner's ready (`dinner`)

| You say | Guide | English |
|---|---|---|
| Gyere enni! | DYE-re EN-ni | Come and eat! |
| Itt a leves! | itt o LE-vesh | Here's the soup! |
| Kóstold meg! | KÓSH-told meg | Taste it! |
| Egyél még! | E-dyél még | Eat some more! |

The child says: "Nem kérek!" (I don't want any!), "Kérek még!" (More, please!). 

#### Hide and seek (`hide-seek`)

| You say | Guide | English |
|---|---|---|
| Hol vagy? | hol vody | Where are you? |
| Látom a lábad! | LÁ-tom o LÁ-bod | I can see your foot! |
| Megvagy! Itt vagy! | MEG-vody, itt vody | Got you! There you are! |
| Most én bújok el! | mosht én BÚ-yok el | Now I'll hide! |

The child says: "Nem találsz meg!" (You won't find me!), "Megtaláltalak!" (Found you!). 

#### Getting into bed (`bed-in`)

| You say | Guide | English |
|---|---|---|
| Gyere az ágyba! | DYE-re oz ÁDY-bo | Come into bed! |
| Itt a maci! | itt o MO-tsi | Here's the teddy! |
| Takarózz be! | TO-ko-rózz be | Tuck yourself in! |
| Jó éjt! | yó éyt | Goodnight! |

The child says: "Nem vagyok fáradt!" (I'm not tired!), "Hol a maci?" (Where's the teddy?).

Lines repeat patterns on purpose (`Gyere…`, `Hol a…?`, `Itt a…`, `Vedd fel…`), so each new scene is
partly familiar. The full scene data, with questions and twists, is drafted and passes the checks.

### Home

The top card shows the suggested scene. The hour narrows it, then the scene said at home least
recently wins:

| Time | Suggested from |
|---|---|
| before 10:00 | getting dressed, out of the door |
| 10:00 to 15:59 | leaving the park, hide and seek |
| 16:00 to 17:59 | homework, dinner |
| 18:00 to 04:59 | bath, getting into bed |

At weekends, homework and out of the door are not suggested. All eight scenes sit in a two-column
list of pictures below it, always open. Which hours suit a scene is stored on the scene.

### Data

`MOMENTS[]` gains two fields per scene: `alt`, a description for each picture (replacing the shared
`FRAME_ALT`), and `hours`, used by Home. Saved progress is already kept per scene, so
`STORAGE_KEY` and its shape stay the same.

### Size

About 2.5 MB of pictures and sound are added in total, all saved for offline use at first load.

## Implementation tasks

Sub-agents work in parallel, on the lowest model and reasoning level that passes, with every job
logged. Below 85% passing, reasoning goes up first, then the model.

- [x] Add `alt` and `hours` to `MOMENTS[]`, with validator rules, and convert the bath scene
- [x] Home: suggestion, list of scenes
- [x] Draw the seven scenes (one job each)
- [x] Record the clips for all seven scenes (homework `nopencil` came later: see Changes made while building)
- [x] Add the seven scenes to `MOMENTS[]`
- [x] Independent test: every scene start to finish on a phone-sized screen, right and wrong answers,
      offline, and with progress saved by the current version
- [x] Update `docs/app-map.md`, `docs/architecture.md` and `CONTEXT.md`

## Open questions

- Would a fluent speaker change any of the lines? *Family, whenever convenient; a line can be
  swapped later without touching the pictures.*

## Acceptance criteria

- [x] All eight scenes can be finished with no console errors, online and offline
- [ ] Each clip is recognised as its written line by speech recognition, or listened to and accepted
- [x] In every picture, hands and props read correctly at phone size
- [x] Progress saved by the bath-only version is still there after the update

## Changes made while building

- **Speech sits under the picture**, not in bubbles over it. At 375 px wide the bubbles covered faces
  in every scene. Bath Time changed too.
- **Meet shows each line's own picture**, so the ring is always on something that is there.
- **One line has no recording.** The voice never said `Nincs ceruzám!` clearly enough to be recognised.
  It was marked `noClip` and used the phone's Hungarian voice. It is a child line, never tested.
  **Changed 2026-12-29:** the phone's voice dropped the z ("ceruám"), so the line now has a clip, made
  with a short pause between the words (see "A line that never verifies" in the `hungarian-voice` skill).
- **New rules. M17:** a tap question can be answered on its picture, and a right answer never moves the
  story backwards. **M18:** the middle of a spot belongs to that spot alone. All three faults were
  found in testing.
- **Known and accepted:** the browser's Back button in the middle of a scene leaves the app. That run
  is lost, saved progress is not.

# Spec: Stage 2, "Asking and answering", the other 41 steps

> **Status:** Draft, for Tom's approval. Nothing here is built.
> **Branch:** `claude/happy-faraday-stlerc`

**The Hungarian below is a draft until a fluent speaker has read it.** A script has checked that every line uses only
words taught by that point. An AI reviewer has read it too and found no wrong Hungarian, but it caught only five of the
six mistakes planted to test it. No person has read it.

## Goal

Finish Stage 2 of [the path to B2](path-to-b2.md), so that a parent can ask what a child wants, does, has and feels, and
answer the same questions back.

## Background

Stage 2 is planned at 50 steps and the first nine are live. This is part B of the plan, for the other 41.

I played the nine steps in a browser on 2026-12-29: once with right answers at 390 x 760, then with wrong ones (steps 1 to
5 at 390 x 760, 6 to 9 at 375 x 620). There were no errors, and missed pattern and mix questions came back. Two things to put right:

- The last screen of every Chat says "At the table, for real." The chats below also happen at the door and at bedtime.
- A missed Chat sentence or Story question is not asked again in that sitting. This spec leaves that alone: in a Chat it
  would break the conversation, and missed Chat words do come back in Practice.

**The week's trial, begun 2026-12-28, is not over.** What it shows can change this spec. See Open questions.

## Decisions for Tom

| # | Question | Recommendation |
|---|---|---|
| 1 | How many words? The plan says about 200 known by the end of Stage 2 | **About 135.** These steps add 68 to the 65 taught so far. Reaching 200 would make 23 of the 41 steps word lessons, and would leave too few steps to bring each word back |
| 2 | May a known word take a known ending without being taught again? | **Yes, with limits** (see "Made from known parts"). Otherwise `könyv`, `könyvet`, `könyvem`, `könyved` and `könyvek` would be five separate items, and the learner would never make a form for themselves |
| 3 | Which order to build in? | **Three pieces**, each used at home before the next: Level 7, then Levels 8 and 9, then Level 10 with Look back and downloads |

Decision 1 also affects later Stages. At this pace, about 1.7 new words a step, eight Stages reach roughly 1,200 words, not
2,400. Stage 3's spec should either set a faster pace or lower the plan's figures. It need not be settled now.

## Requirements

### Must have
- [ ] 41 steps in four Levels, as in the tables below
- [ ] Every new idea the plan lists for Stage 2: `mi`/`ki`/`mikor`/`hány`/`miért`, numbers and time, more I/you verbs, `van`/`nincs` for having, my/your as a pattern, in/on, plurals, `ne`
- [ ] Rules T1 to T10 pass, and none is loosened
- [ ] Look back at the end of the Stage: advice only, never a gate
- [ ] Audio downloaded by Stage, with unchanged files kept after an update
- [ ] Saved progress kept. `STORAGE_KEY` stays `magyar-otthon-stats-v3`, and no id is renumbered or reused
- [ ] A fluent speaker has read each piece's lines and heard its clips before it goes live

### Nice to have
- [ ] Pictures for the new things (`könyv`, `autó`, `kulcs`…), from the props already in `art/`

### Out of scope
- New scenes. Chats and Stories reuse the pictures of the eight that exist
- Half past and quarter past, `hova` and `mész`, `mert`, `még nem`, the past tense, and `kérem` beside `kérek`. All are Stage 3
- `ez` and `ezt` as "this one", and `az` as "that"
- Recording yourself in the new step kinds

## Design

### The four Levels

Numbers run on from the nine built steps, and Levels from the six on Home. "Mix", "Chat" and "Story" steps bring nothing new.

| Level | Steps | Word lessons | Patterns | Nothing new |
|---|---|---|---|---|
| 7 What's this? | 10 to 19 | 4 | 2 | 4 |
| 8 What are you doing? | 20 to 30 | 4 | 3 | 4 |
| 9 Mine and yours | 31 to 40 | 2 | 4 | 4 |
| 10 Where is it? | 41 to 50 | 2 | 3 | 5 |
| **All** | **41** | **12** | **12** | **17** |

"Made from known parts" marks a known word with a known ending (decision 2). It is not counted as new.
The tables hold everything the learner says. Each Chat still needs its order of turns and its notes, and each Story its
three questions, all written at build time along with the pronunciation guides.

#### Level 7: What's this?

_Who, what and how many._ By the end: ask who and what, count to five, and offer a choice.

| # | Step | New | Lines |
|---|---|---|---|
| 10 | Words: Who and what | `mi` what, `ki` who, `ez` this, `anya` mum, `apa` dad, `van` is, there is. | `Mi ez?` What's this? · `Ki ez?` Who's this? · `Hol van apa?` Where's Dad? · `Itt van anya!` Here's Mum! · `Ez a maci!` This is the teddy! |
| 11 | Mix: Who's there? | Nothing. | `Ki van itt?` Who's here? · `Ez nem a cica!` This isn't the cat! · `Igen, itt van apa!` Yes, Dad's here! · `Hol van a labda?` Where's the ball? · `Nem anya, én vagyok!` It's not Mum, it's me! · `Mi van itt?` What's here? |
| 12 | Words: One to five | `egy` one, a, `kettő` two, `három` three, `négy` four, `öt` five, `hány` how many. | `Egy, kettő, három!` One, two, three! · `Három, négy, öt, gyere!` Three, four, five, come! · `Hány van itt?` How many are there here? · `Itt van öt!` Here are five! |
| 13 | Pattern: How many apples? | After a number the thing stays single. `Kettő` becomes `két` in front of a thing. `két` two (before a thing). | `Hány alma van itt?` How many apples are here? · `Két alma van itt!` There are two apples here! · `Kérsz két almát?` Do you want two apples? · `Három kacsa van itt!` There are three ducks here! · `Anya, itt van négy zokni!` Mum, here are four socks! |
| 14 | Mix: Count with me | Nothing. | `Egy kacsa, két kacsa!` One duck, two ducks! · `Egy, kettő, csukd be a szemed!` One, two, close your eyes! · `Apa, hány kacsa?` Dad, how many ducks? · `Itt van még egy!` Here's one more! · `Itt az öt kacsa!` Here are the five ducks! |
| 15 | Words: Toys and snacks | `kutya` dog, `könyv` book, `autó` car, `banán` banana, `keksz` biscuit. | `Ez a kutya!` This is the dog! · `Hol van a könyv?` Where's the book? · `Négy autó van itt!` There are four cars here! · `Hány keksz van itt?` How many biscuits are here? · `Itt a banán!` Here's the banana! |
| 16 | Pattern: What would you like? | `Mi` takes the same -t as the thing you want. `mit` what (with -t). Made from known parts: `banánt`, `kekszet`, `könyvet`. | `Mit kérsz?` What would you like? · `Kérek banánt!` I'd like a banana! · `Kérek három kekszet!` I'd like three biscuits! · `Kérsz egy könyvet?` Do you want a book? · `Mit kérsz, anya?` What would you like, Mum? |
| 17 | Chat: Snack time | Nothing. | `Kérsz banánt vagy almát?` Do you want banana or apple? · `Nincs keksz!` There aren't any biscuits! · `Itt van egy keksz!` Here's a biscuit! · `Hány kekszet kérsz?` How many biscuits do you want? · `Igen, kérek egy kekszet!` Yes, I'd like a biscuit! · `Nem öt, négy!` Not five, four!<br>They say: `Kérek öt kekszet!` I'd like five biscuits! · `Kettő? Jó, kettő!` Two? All right, two! · `Mit kérsz, apa?` What would you like, Dad? · `Ez nem banán, ez alma!` This isn't a banana, it's an apple! · `Nem kérek banánt!` I don't want any banana! |
| 18 | Words: Big, small, red, blue | `nagy` big, `kicsi` small, `piros` red, `kék` blue, `sárga` yellow. Made from known parts: `autót`. | `Piros vagy kék?` Red or blue? · `Itt a nagy kutya!` Here's the big dog! · `Hol van a kicsi könyv?` Where's the small book? · `Ez a sárga kacsa!` This is the yellow duck! · `Nem találom a piros autót!` I can't find the red car! |
| 19 | Story: Where's the yellow car? | Nothing. | Heard: `Hol van a sárga autó?` Where's the yellow car? · `Ez piros, ez kék. Ez nagy!` This is red, this is blue. This is big! · `Mi ez? Egy kicsi kutya!` What's this? A small dog! · `Nem találom az autót!` I can't find the car! · `Két könyv, egy banán.` Two books, one banana. · `Ki van itt? A cica!` Who's here? The cat! · `Itt van a sárga autó!` Here's the yellow car! |

#### Level 8: What are you doing?

_I do, you do._ By the end: say what I'm doing and how I feel, and ask the same back.

| # | Step | New | Lines |
|---|---|---|---|
| 20 | Words: Hungry, thirsty, sleepy | `éhes` hungry, `szomjas` thirsty, `álmos` sleepy, `hideg` cold, `nagyon` very. | `Éhes vagy?` Are you hungry? · `Nagyon szomjas vagyok!` I'm very thirsty! · `Hideg a tej!` The milk's cold! · `Nem vagyok álmos!` I'm not sleepy! · `Nagyon kicsi ez a banán!` This banana's very small! |
| 21 | Pattern: Words that change shape | A few short words change inside before they take -t. `vizet` water (with -t), `kenyeret` bread (with -t). | `Kérsz vizet?` Do you want some water? · `Kérek kenyeret!` I'd like some bread! · `Nem kérek hideg vizet!` I don't want cold water! · `Kérsz még kenyeret?` Do you want some more bread? |
| 22 | Chat: I'm hungry! | Nothing. | `Szomjas vagy?` Are you thirsty? · `Kérsz kenyeret vagy banánt?` Do you want bread or banana? · `Itt van egy nagy alma!` Here's a big apple! · `Kérsz hideg vizet?` Do you want cold water? · `Én nagyon álmos vagyok!` I'm very sleepy! · `Itt van négy keksz!` Here are four biscuits!<br>They say: `Éhes vagyok!` I'm hungry! · `Kérek vizet!` I'd like some water! · `Nagyon hideg!` It's very cold! · `Nem kérek kenyeret!` I don't want any bread! · `Még éhes vagyok!` I'm still hungry! |
| 23 | Words: What are you up to? | `csinálsz` you're doing, `rajzolok` I'm drawing, `adok` I'll give, `ülök` I'm sitting, `sírok` I'm crying, `és` and, `te` you. | `Mit csinálsz?` What are you doing? · `Én rajzolok, és te?` I'm drawing, and you? · `Itt ülök!` I'm sitting here! · `Nem sírok!` I'm not crying! · `Adok egy kék autót!` I'll give you a blue car! |
| 24 | Pattern: I do, you do | The ending says who: `kérek`, `kérsz`; `rajzolok`, `rajzolsz`. `rajzolsz` you're drawing, `adsz` you give, `ülsz` you're sitting, `sírsz` you're crying. Made from known parts: `kutyát`. | `Mit rajzolsz?` What are you drawing? · `Hol ülsz?` Where are you sitting? · `Adsz egy almát?` Will you give me an apple? · `Te sírsz, maci!` You're crying, teddy! · `Rajzolok egy kicsi kutyát!` I'm drawing a small dog! |
| 25 | Mix: And you? | Nothing. | `Én éhes vagyok, és te?` I'm hungry, and you? · `Adok vizet és kenyeret!` I'll give you water and bread! · `Rajzolsz egy sárga cicát?` Will you draw a yellow cat? · `Itt ülsz vagy itt?` Are you sitting here or here? · `Mit csinálsz, sírsz?` What are you doing, crying? · `Adsz egy piros autót?` Will you give me a red car? |
| 26 | Words: Eat, drink, sleep, play | `eszem` I'm eating, `iszom` I'm drinking, `alszom` I'm asleep, `játszom` I'm playing, `olvasok` I'm reading. | `Nem alszom!` I'm not asleep! · `Most játszom!` I'm playing now! · `Olvasok egy könyvet!` I'm reading a book! · `Hideg vizet iszom!` I'm drinking cold water! · `Én eszem, és te?` I'm eating, and you? |
| 27 | Pattern: After a hiss | After s, sz or z the you-ending is -ol or -el, because -sz is hard to say after a hiss. `eszel` you're eating, `iszol` you're drinking, `alszol` you're asleep, `játszol` you're playing, `olvasol` you're reading. | `Mit eszel?` What are you eating? · `Alszol?` Are you asleep? · `Mit olvasol?` What are you reading? · `Mit iszol?` What are you drinking? · `Játszol és nem eszel!` You're playing and not eating! · `Itt ülök és olvasok!` I'm sitting here and reading! |
| 28 | Chat: Lights out? | Nothing. | `Mit csinálsz, olvasol?` What are you doing, reading? · `Játszol vagy alszol?` Are you playing or sleeping? · `Te nagyon álmos vagy!` You're very sleepy! · `Olvasok még egy könyvet!` I'll read one more book! · `Adok vizet, aztán jó éjt!` I'll give you some water, then goodnight! · `Jó, itt ülök!` All right, I'm sitting here!<br>They say: `Alszom!` I'm asleep! · `Nem alszom, játszom!` I'm not asleep, I'm playing! · `Szomjas vagyok!` I'm thirsty! · `Sírok!` I'm crying! · `Adsz vizet?` Will you give me some water? · `Itt ülsz, anya?` Are you sitting here, Mum? · `Mit iszol, anya?` What are you drinking, Mum? |
| 29 | Words: When and why | `mikor` when, `miért` why, `ma` today, `holnap` tomorrow, `reggel` in the morning, `este` in the evening. | `Mikor megyünk?` When are we going? · `Holnap reggel megyünk!` We're going tomorrow morning! · `Miért sírsz?` Why are you crying? · `Ma nem megyek!` I'm not going today! · `Este olvasok!` I'll read in the evening! |
| 30 | Mix: Why not? | Nothing. | `Miért nem eszel?` Why aren't you eating? · `Mikor megyünk haza?` When are we going home? · `Ma este játszom!` I'm playing this evening! · `Miért nem alszol, álmos vagy?` Why aren't you asleep, are you sleepy? · `Holnap mit rajzolsz?` What will you draw tomorrow? · `Reggel tejet iszom!` In the morning I drink milk! |

#### Level 9: Mine and yours

_What you have, and what's missing._ By the end: tell the time, and say what I have and haven't got.

| # | Step | New | Lines |
|---|---|---|---|
| 31 | Words: Six to ten | `hat` six, `hét` seven, `nyolc` eight, `kilenc` nine, `tíz` ten, `óra` o'clock. | `Hány óra van?` What time is it? · `Hét óra van!` It's seven o'clock! · `Hat, hét, nyolc, kilenc, tíz!` Six, seven, eight, nine, ten! · `Kilenc óra, jó éjt!` Nine o'clock, goodnight! · `Hat keksz van itt!` There are six biscuits here! |
| 32 | Pattern: At eight | -kor on the number means at that time. `ötkor` at five, `hétkor` at seven, `nyolckor` at eight. Made from known parts: `hatkor`. | `Nyolckor megyünk!` We're going at eight! · `Hétkor vagy nyolckor?` At seven or at eight? · `Ötkor megyünk haza!` We're going home at five! · `Reggel hatkor eszem!` I eat at six in the morning! |
| 33 | Mix: What time is it? | Nothing. | `Hét óra van, és te nem alszol!` It's seven o'clock, and you're not asleep! · `Mikor eszel, ötkor vagy hatkor?` When are you eating, at five or at six? · `Holnap reggel nyolckor megyünk!` We're going at eight tomorrow morning! · `Tíz óra, gyere az ágyba!` Ten o'clock, come into bed! · `Kilenc óra van, miért játszol?` It's nine o'clock, why are you playing? · `Hétkor olvasok, aztán jó éjt!` I'll read at seven, then goodnight! · `Ma este mit olvasol?` What are you reading this evening? |
| 34 | Pattern: My and your | -m is mine, -d is yours, on any thing. `cipőm` my shoes, `kabátom` my coat, `zoknim` my sock, `kezed` your hand. Made from known parts: `könyvem`, `könyved`. | `Hol van a cipőm?` Where are my shoes? · `Ez a kabátom!` This is my coat! · `Hideg a kezed!` Your hand's cold! · `Ez a könyved?` Is this your book? · `Itt a zoknim!` Here's my sock! · `Ez a könyvem!` This is my book! |
| 35 | Mix: That's not my sock! | Nothing. Made from known parts: `macid`. | `Ez nem a zoknim!` This isn't my sock! · `Hol van a macid?` Where's your teddy? · `Itt van a kék kabátom!` Here's my blue coat! · `Fogd meg a kezem, hideg a kezed!` Hold my hand, your hand's cold! · `Miért van itt a cipőm?` Why are my shoes here? · `Hat zokni van itt!` There are six socks here! |
| 36 | Pattern: I have, you have | There is no word for have: `van` or `nincs`, then the thing with its ending. Made from known parts: `kutyám`, `autód`. | `Van ceruzád?` Do you have a pencil? · `Nincs kabátom!` I don't have a coat! · `Van egy kutyám!` I have a dog! · `Van kilenc autód?` Do you have nine cars? · `Van egy nagy táskám!` I have a big bag! |
| 37 | Chat: Have you got everything? | Nothing. Made from known parts: `macim`. | `Van kabátod?` Do you have a coat? · `Itt van a táskád!` Here's your bag! · `Nyolc óra van!` It's eight o'clock! · `Miért nincs cipőd?` Why don't you have any shoes? · `Ma nyolckor megyünk!` We're going at eight today! · `Van két kezed!` You've got two hands!<br>They say: `Nincs zoknim!` I haven't got a sock! · `Hány óra van?` What time is it? · `Hol van a könyvem?` Where's my book? · `Van egy macim!` I have a teddy! · `Tíz macim van!` I have ten teddies! · `Mikor megyünk, ötkor vagy hétkor?` When are we going, at five or at seven? · `Mit iszol, apa?` What are you drinking, Dad? |
| 38 | Words: Out of the house | `sapka` hat, `kulcs` key, `telefon` phone, `gyerek` child, `iskola` school, `várj` wait, `megvan` got it, found it. | `Várj, hol van a kulcs?` Wait, where's the key? · `Megvan a sapka!` Got the hat! · `Hol van a telefon?` Where's the phone? · `Ez az iskola!` This is the school! · `Hány gyerek van itt?` How many children are here? |
| 39 | Pattern: More than one | -k makes many, often with a vowel slipped in first. Never after a number: `két kulcs`, but `kulcsok`. `vannak` are, there are, `kulcsok` keys, `zoknik` socks, `gyerekek` children. Made from known parts: `könyvek`. | `Hol vannak a kulcsok?` Where are the keys? · `Itt vannak a gyerekek!` Here are the children! · `Hol vannak a zoknik?` Where are the socks? · `Itt vannak a könyvek!` Here are the books! · `Két kulcs van itt!` There are two keys here! |
| 40 | Story: Dad's lost keys | Nothing. | Heard: `Várj! Hol vannak a kulcsok?` Wait! Where are the keys? · `Nyolc óra van, gyerekek!` It's eight o'clock, children! · `Megvan a sapka és a telefon!` Got the hat and the phone! · `Itt vannak a zoknik, apa!` Here are the socks, Dad! · `Hol van a cipőm és a kabátom?` Where are my shoes and my coat? · `Apa, van táskád?` Dad, do you have your bag? · `Cica, ez az én zoknim!` Cat, that's my sock! · `Mit csinálsz, cica? Itt a kulcs!` What are you doing, cat? Here's the key! · `Megvan! Hideg a kezed, gyere!` Got it! Your hand's cold, come on! · `Itt az iskola!` Here's the school! |

#### Level 10: Where is it?

_In, on, and please don't._ By the end: say where things are, what I like and need, and stop someone.

| # | Step | New | Lines |
|---|---|---|---|
| 41 | Words: I like it, I need it | `szeretem` I like, `szereted` you like, `kell` is needed, `finom` tasty, `csoki` chocolate. | `Szeretem a sajtot!` I like cheese! · `Szereted a levest?` Do you like the soup? · `Mi kell?` What do you need? · `Nagyon finom a csoki!` The chocolate's very tasty! · `Kell egy sapka!` You need a hat! |
| 42 | Mix: Dinner again | Nothing. | `Kell még kenyér?` Do you need more bread? · `Miért nem szereted?` Why don't you like it? · `Nem kell csoki!` I don't need any chocolate! · `Gyerekek, finom a leves!` Children, the soup's tasty! · `Várj, nagyon meleg a leves!` Wait, the soup's very warm! · `Szeretem a kenyeret!` I like bread! |
| 43 | Words: Rooms and furniture | `asztal` table, `szék` chair, `konyha` kitchen, `szoba` room, `doboz` box. Made from known parts: `szobád`. | `Ez a konyha!` This is the kitchen! · `Hol van a kék doboz?` Where's the blue box? · `Két szék van itt!` There are two chairs here! · `Kell egy nagy asztal!` We need a big table! · `Ez a te szobád?` Is this your room? |
| 44 | Pattern: In the box | -ban, -ben means in. `A kádba` is into the bath, `a kádban` is in it. `kádban` in the bath, `ágyban` in bed, `konyhában` in the kitchen, `szobában` in the room. Made from known parts: `dobozban`. | `Apa a konyhában van!` Dad's in the kitchen! · `Ki van a kádban?` Who's in the bath? · `Mi van a dobozban?` What's in the box? · `Az ágyban olvasok!` I'm reading in bed! · `Miért van a cipőd a szobában?` Why are your shoes in the room? |
| 45 | Chat: Where's teddy? | Nothing. Made from known parts: `iskolában`. | `Az ágyban van?` Is it in bed? · `Nincs a dobozban!` It isn't in the box! · `Megvan, a konyhában van!` Got it, it's in the kitchen! · `Mi van a kádban?` What's in the bath? · `Várj, itt van!` Wait, it's here! · `Itt vannak a zoknik!` Here are the socks!<br>They say: `Hol van a macim?` Where's my teddy? · `Hol vannak a gyerekek és a kulcsok?` Where are the children and the keys? · `A szobában? Miért?` In the room? Why? · `Nincs az ágyban!` It isn't in the bed! · `Az iskolában van?` Is it at school? · `Szeretem a macit!` I love the teddy! |
| 46 | Pattern: On the table | -n, -on, -en means on. `asztalon` on the table, `széken` on the chair, `ágyon` on the bed. | `A telefon az asztalon van!` The phone's on the table! · `A széken ülök!` I'm sitting on the chair! · `Mi van az ágyon?` What's on the bed? · `Az asztalon vagy a dobozban?` On the table or in the box? · `Finom csoki van az asztalon!` There's tasty chocolate on the table! · `Itt a sapka, az ágyon!` Here's the hat, on the bed! |
| 47 | Mix: Bath time again | Nothing. | `Hideg a víz a kádban!` The water in the bath is cold! · `Hány kacsa van a kádban?` How many ducks are in the bath? · `Miért van a széken a zoknid?` Why is your sock on the chair? · `Szeretem a meleg vizet!` I like warm water! · `Kell a kacsa?` Do you need the duck? · `Mi van a széken?` What's on the chair? |
| 48 | Pattern: Please don't | `Ne` in front of a command you know. `ne` don't. Made from known parts: `székem`. | `Ne csukd be a szemed!` Don't close your eyes! · `Ne fogd meg, nagyon meleg!` Don't touch it, it's very warm! · `Ne ülj ide, ez az én székem!` Don't sit here, this is my chair! · `Ne vedd fel, ez a kabátom!` Don't put it on, this is my coat! · `Ne gyere a kádba!` Don't come into the bath! · `Az asztalon van a leves!` The soup's on the table! |
| 49 | Story: Who's in the kitchen? | Nothing. Made from known parts: `csokit`. | Heard: `Tíz óra van. Ki van a konyhában?` It's ten o'clock. Who's in the kitchen? · `Én vagyok, a cica!` It's me, the cat! · `Mit csinálsz az asztalon?` What are you doing on the table? · `Csokit eszem! Nagyon finom!` I'm eating chocolate! It's very tasty! · `Ne egyél csokit, cica!` Don't eat chocolate, cat! · `Miért? Szeretem a csokit!` Why? I like chocolate! · `Várj, itt a doboz. Mi kell még?` Wait, here's the box. What else do you need? · `Tej kell! Aztán alszom az ágyon!` I need milk! Then I'll sleep on the bed! |
| 50 | Look back: one whole evening | Nothing. | `Mit csinálsz ma?` What are you doing today? · `Szereted a banánt?` Do you like bananas? · `Kell egy kék zokni!` We need a blue sock! · `Hány könyvet kérsz?` How many books do you want? · `Kérek egy finom kekszet!` I'd like a tasty biscuit! · `Mikor eszel, hétkor?` When are you eating, at seven? · `Nincs csoki a konyhában!` There's no chocolate in the kitchen! · `Van egy nagy könyvem!` I have a big book! · `Ne ülj ide!` Don't sit here! · `Nagyon álmos vagyok!` I'm very sleepy! · `A szobában játszom!` I'm playing in the room! · `Várj, adok vizet!` Wait, I'll give you some water!<br>They say: `Éhes vagyok, és te?` I'm hungry, and you? · `Rajzolok egy kutyát!` I'm drawing a dog! · `Hol vannak a zoknik?` Where are the socks? · `Miért kell zokni?` Why do I need socks? · `Kérek vizet!` I'd like some water! · `Hány óra van?` What time is it? |

### How the threads run

| Thread | Built | In these steps | Stage 3 |
|---|---|---|---|
| `még` more, still, yet | `Kérsz még tejet?` | `Itt van még egy!` (14), `Még éhes vagyok!` (22), `Kell még kenyér?` (42) | `Még nem vagyok kész.` |
| `meg` doing it properly | `Kóstold meg!` | `Megvan!` (38, 40, 45), `Ne fogd meg!` (48) | `Megmostad a kezed?` |
| Asking and giving reasons | none | `mi`, `ki` (10), `hány` (12), `mit` (16), `mikor`, `miért` (29) | `Mert fáradt vagyok.` |
| Object -t | `sajtot` | `banánt` (16), `vizet`, `kenyeret` (21) | `Megettem az almát.` |
| I and you | `kérek`, `kérsz` | -ok and -sz (24), -ol and -el (27) | Past tense, I and you |
| Having | `Nincs tej!` | my and your (34), `Van ceruzád?` (36) | `Volt egy kutyám.` |
| Numbers and time | none | One to ten (12, 31), `két` (13), `nyolckor` (32) | Half past, and what happened when |
| Many | none | `kulcsok` (39) | Plurals with -t |
| Where | `Hol a sajt?` | in (44), on (46) | to and from places |
| Stopping someone | none | `Ne csukd be!` (48) | `Ne sírj!`, `Ne fuss!` |

### Made from known parts

Today every form of a word has to be taught by name, with its own clip and its own place in review. That suited the first
Level, and it stops working once endings are patterns. So a form may be marked as **built**, with its plain word and its pattern.

- It counts as known once the learner has met both the word and the pattern. Rule T1 checks this.
- Only regular forms qualify. If the word changes shape (`vizet`, `kenyeret`), it is taught.
- At most three appear for the first time in one step, and each is heard before the learner has to build it.
- It has no clip of its own, because it is only ever met in a sentence. Reviewing it credits the plain word.
- **A new check makes up for it:** T3 and T4 now look only at words. They would look at patterns too, so a pattern must also
  come back within 3 steps, within 10, and in 8 steps by the end of the next Stage.

There are 18 built forms in these steps, beside 31 forms taught by name.

### Bringing words back

The script checked the rule "within 3 steps, and again within 10" for all 100 taught items, and every item that has
enough steps after it passes. It also checked T5 (breathing room), T6 (sentence length) and T7 (at least a third answers or
statements). I checked by reading that each of the 12 patterns returns the same way.

| | Level 6, built | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|
| Words in a sentence, on average | 3.0 | 3.5 | 3.1 | 3.8 | 3.9 |
| Answers and statements | 53% | 54% | 50% | 59% | 47% |

"In 8 steps by the end of the next Stage" can't be finished here. On average an item is already back in 4.4 later steps by
step 50. **Stage 3 has to supply about 410 more**, or about 6 old Stage 2 items in each of its 70 steps. That is a real demand on
Stage 3's spec, and the main reason to stay at 135 words. I have not yet counted what the nine built steps need as well.

### Look back

A new step kind, `b`, played like a Chat but longer: ten to twelve turns through one evening, taking words from every Level.
At the end the learner marks each of the four "By the end" lines above as **I could**, **Nearly** or **Not yet**.

- Anything but "I could" shows two steps worth playing again. Nothing is scored or locked, and there is no pass mark.
- The answers are saved in a new `lookBacks` field, merged over the defaults like earlier additions, so old progress still loads.
- Finishing says plainly that it is the learner's own judgement, and suggests ten minutes' chat with a Hungarian speaker.

### Downloads by Stage

Now, any update makes the phone fetch all 285 files again. These steps add about 370 clips and 5 MB.

- The app, the pictures and Stage 1's sound are fetched on install, as now.
- Stage 2's sound is fetched in the background once the learner reaches the last Level of Stage 1, or opens any Stage 2
  step. Someone already in Stage 2 gets it with the update.
- Sound is kept in a store of its own, with a fingerprint for each file. An update fetches only what changed.
- Home shows one quiet line for each Stage: "Sound ready offline" or "Sound still downloading". If a clip is missing offline, the phone's
  own Hungarian voice reads it, as it does today.

This changes [ADR 0008](../adr/0008-image-files-with-service-worker.md), so it needs a new ADR.

### Things the build must handle

| Found in the code | What to do |
|---|---|
| Home would crash on a pattern with no word forms, because its small picture is taken from the forms. "I have, you have" (36) has none | Let a pattern name the word shown on its picture |
| `anya` and `kutya` are example words in the sound lessons, and the build refuses a word in both lists | Move the two into `WORDS`, with the same ids and clips |
| `vagy` followed by any word is read as "or", so `Éhes vagy ma?` would be misread | Tighten the `find` rule, and test it with both meanings |
| The -t pattern is found from a list of six words | Widen it to the new forms, without catching words such as `szeret` or `hat` |
| "At the table, for real." is fixed text | Give each Chat its own line |

## Implementation tasks

**Before piece 1:** the trial's result, and the fluent speaker's reading of Level 7. The nine live steps still need theirs too.

**Piece 1: Level 7 (steps 10 to 19)**
- [ ] Built forms, T3 and T4 for patterns, and proof that each new check fails on broken data
- [ ] The Chat closing line, the `vagy` rule, and `anya` and `kutya` moved
- [ ] Steps 10 to 19: content, `hungarian-teacher` review with planted mistakes, clips, checks
- [ ] Update `docs/app-map.md` and `CONTEXT.md`

**Piece 2: Levels 8 and 9 (steps 20 to 40)**
- [ ] A picture word for patterns without forms
- [ ] Steps 20 to 40, as above

**Piece 3: Level 10 (steps 41 to 50)**
- [ ] ADR and build for downloads by Stage
- [ ] Look back
- [ ] Steps 41 to 50, as above
- [ ] Update `docs/architecture.md`, `docs/app-map.md`, `CONTEXT.md` and the step counts in `path-to-b2.md`

Each piece goes live only when Tom says so, since pushing to `main` publishes the app.

## Open questions

- How did the trial go: opened on four days without a reminder, and one new line said at home? *Tom, when the week is up*
  - **Opened, but no line said at home:** make the Tonight choice stronger before adding steps.
  - **Not opened:** stop and find out why. More steps won't fix it.
  - **Too easy or too slow:** join steps in Level 7 and keep the order.
- Which snacks, toys and rooms does your family really talk about? Any word here can be swapped for one you'd use more, as long as its forms are regular. *Tom, with approval*
- Can the fluent speaker read the tables above, one piece at a time? *Tom, before piece 1*

## Acceptance criteria

- [ ] A learner who has finished step 9 can do steps 10 to 50 in order without meeting an unexplained word or pattern
- [ ] `npm run build` passes with no rule loosened, and fails when a test line uses an untaught word, an untaught pattern, or a built form whose pattern has not been met
- [ ] Every new step done with right and with wrong answers at 375 x 620 and 390 x 760, including leaving half-way and Report half-way
- [ ] Every Chat reply can be reached, and every Chat ends
- [ ] Saved progress from the live version loads with nothing lost
- [ ] Stage 2 works offline once its sound is downloaded, and changing one clip makes the phone fetch one clip
- [ ] A fluent speaker has approved every line and clip
- [ ] After Look back, that speaker chats with the learner for ten minutes and compares it with the A1 descriptors

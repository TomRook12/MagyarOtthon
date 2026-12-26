import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ─── LESSON DATA ──────────────────────────────────────────────────────────
const BANDS=["A1","A2","B1","B2","C1"];
const BAND_LABELS={"A1":"A1 — Foundation","A2":"A2 — Developing","B1":"B1 — Building","B2":"B2 — Expanding","C1":"C1 — Mastery"};
const TRACKS = [
  { id:"bath-time",     title:"Bath Time",              emoji:"🛁", color:"#276689" },
  { id:"bed-time",      title:"Bed Time",               emoji:"🌙", color:"#694CB9" },
  { id:"getting-ready", title:"Getting Ready",          emoji:"🌅", color:"#905010" },
  { id:"mealtimes",     title:"Mealtimes",              emoji:"🍽️", color:"#2C6B52" },
  { id:"school-run",    title:"School Run",             emoji:"🎒", color:"#9F4330" },
  { id:"park",          title:"Going to the Park",      emoji:"🌳", color:"#3E6B32" },
  { id:"homework",      title:"Homework & School Prep", emoji:"📚", color:"#775C31" },
  { id:"playing",       title:"Playing",                emoji:"🧩", color:"#A5317A" },
];

const LESSONS = [
  { id:1, trackId:"bath-time", band:"A1", seq:1, rung:1,
    title:"Bath Time Objects", sub:"kád · víz · szappan · sampon",
    types:["match","picture_pick"],
    phrases:[
      {hu:"kád",       pr:"kád",          en:"bath",    icon:"kád"},
      {hu:"víz",       pr:"víz",          en:"water",   icon:"víz"},
      {hu:"szappan",   pr:"SOP-pon",      en:"soap",    icon:"szappan"},
      {hu:"sampon",    pr:"SHOM-pon",     en:"shampoo", icon:"sampon"},
      {hu:"törölköző", pr:"TÖ-röl-kö-ző", en:"towel",   icon:"törölköző"},
      {hu:"kacsa",     pr:"KO-cho",       en:"duck",    icon:"kacsa"},
      {hu:"csap",      pr:"chop",         en:"tap",     icon:"csap"},
      {hu:"buborék",   pr:"BU-bo-rék",    en:"bubble",  icon:"buborék"},
    ],
    tip:"Repeat the word as you point to each object at bath time." },

  { id:2, trackId:"bath-time", band:"A1", seq:2, rung:1,
    title:"Body Parts", sub:"haj · fej · fül · kéz",
    types:["match","picture_pick"],
    phrases:[
      {hu:"haj",  pr:"hoy",  en:"hair",  icon:"haj"},
      {hu:"fej",  pr:"fey",  en:"head",  icon:"fej"},
      {hu:"fül",  pr:"fül",  en:"ear",   icon:"fül"},
      {hu:"kéz",  pr:"kéz",  en:"hand",  icon:"kéz"},
      {hu:"láb",  pr:"láb",  en:"foot",  icon:"láb"},
      {hu:"arc",  pr:"orts", en:"face",  icon:"arc"},
      {hu:"has",  pr:"hosh", en:"tummy", icon:"has"},
      {hu:"ujj",  pr:"uy",   en:"finger",icon:"ujj"},
    ],
    tip:"Point to each body part as you wash it. 'Hol a füled?' then touch the ear." },

  { id:3, trackId:"bath-time", band:"A1", seq:3, rung:1,
    title:"Single-Word Commands", sub:"Gyere! · Ülj! · Állj! · Csitt!",
    types:["match","picture_pick"],
    phrases:[
      {hu:"Gyere!", pr:"DYE-re", en:"Come!",  icon:"gyere"},
      {hu:"Ülj!",   pr:"üy",    en:"Sit!",   icon:"ülj"},
      {hu:"Állj!",  pr:"áy",     en:"Stop!",  icon:"állj"},
      {hu:"Várj!",  pr:"váry",   en:"Wait!",  icon:"várj"},
      {hu:"Nézd!",  pr:"nézd",  en:"Look!",   icon:"nézd"},
      {hu:"Csitt!", pr:"chitt",  en:"Shh!",   icon:"csitt"},
    ],
    tip:"These are the natural shortened imperative forms parents use with young children. Use one every bath time." },

  { id:4, trackId:"bath-time", band:"A1", seq:4, rung:2,
    title:"The Little Word \"a\"", sub:"a kád · a víz · az arc",
    types:["match","picture_pick"],
    phrases:[
      {hu:"a kád",         pr:"o kád",              en:"the bath",   icon:"kád"},
      {hu:"a víz",         pr:"o víz",              en:"the water",  icon:"víz"},
      {hu:"a szappan",     pr:"o SOP-pon",          en:"the soap",   icon:"szappan"},
      {hu:"a törölköző",   pr:"o TÖ-röl-kö-ző",     en:"the towel",  icon:"törölköző"},
      {hu:"az arc",        pr:"oz orts",            en:"the face",   icon:"arc"},
      {hu:"a kéz",         pr:"o kéz",              en:"the hand",   icon:"kéz"},
      {hu:"a láb",         pr:"o láb",              en:"the foot",   icon:"láb"},
      {hu:"a haj",         pr:"o hoy",              en:"the hair",   icon:"haj"},
    ],
    tip:"The word 'a' means 'the' — it doesn't change the noun at all, it just sits in front of it. Before a vowel it becomes 'az', as in az arc." },

  { id:5, trackId:"bath-time", band:"A1", seq:5, rung:2,
    title:"Your Body", sub:"kezed · lábad · hajad",
    types:["match","picture_pick"],
    phrases:[
      {hu:"kezed",  pr:"KE-zed",  en:"your hand",  icon:"kéz"},
      {hu:"lábad",  pr:"LÁ-bod",  en:"your foot",  icon:"láb"},
      {hu:"hajad",  pr:"HO-yod",  en:"your hair",  icon:"haj"},
      {hu:"arcod",  pr:"OR-tsod", en:"your face",  icon:"arc"},
      {hu:"fejed",  pr:"FE-yed",  en:"your head",  icon:"fej"},
      {hu:"füled",  pr:"FÜ-led",  en:"your ear",   icon:"fül"},
      {hu:"hasad",  pr:"HO-shod", en:"your tummy", icon:"has"},
      {hu:"ujjad",  pr:"UY-yod",  en:"your finger",icon:"ujj"},
    ],
    tip:"Notice the -d ending — it means 'your'. kéz becomes kezed the same way haj becomes hajad." },

  { id:6, trackId:"bath-time", band:"A1", seq:6, rung:3,
    title:"Warm and Cold", sub:"meleg víz · hideg láb",
    types:["match","phrase_list","fill_pool"],
    phrases:[
      {hu:"meleg víz", pr:"ME-leg víz", en:"warm water"},
      {hu:"hideg víz", pr:"HI-deg víz", en:"cold water"},
      {hu:"meleg kéz", pr:"ME-leg kéz", en:"warm hand"},
      {hu:"hideg láb", pr:"HI-deg láb", en:"cold foot"},
      {hu:"meleg kád", pr:"ME-leg kád", en:"warm bath"},
      {hu:"hideg arc", pr:"HI-deg orts", en:"cold face"},
    ],
    tip:"Meleg (warm) and hideg (cold) always come before the noun, just like in English." },

  { id:7, trackId:"bath-time", band:"A1", seq:7, rung:3,
    title:"Clean and Dirty", sub:"tiszta kéz · piszkos láb",
    types:["match","phrase_list","fill_pool"],
    phrases:[
      {hu:"tiszta kéz",  pr:"TIS-to kéz",   en:"clean hand"},
      {hu:"piszkos láb", pr:"PIS-kosh láb", en:"dirty foot"},
      {hu:"tiszta arc",  pr:"TIS-to orts",  en:"clean face"},
      {hu:"piszkos haj", pr:"PIS-kosh hoy", en:"dirty hair"},
      {hu:"tiszta víz",  pr:"TIS-to víz",   en:"clean water"},
      {hu:"a meleg víz", pr:"o ME-leg víz", en:"the warm water"},
    ],
    tip:"Tiszta (clean) and piszkos (dirty) — the last phrase shows meleg and a working together, just like lesson 4." },

  // ── A2 ──────────────────────────────────────────────────────────────────
  { id:8, trackId:"bath-time", band:"A2", seq:1, rung:3,
    title:"Into the Bath", sub:"a kádba · a vízbe · a kádból",
    types:["match","phrase_list","fill_pool"],
    phrases:[
      {hu:"a kádba",       pr:"o KÁD-bo",       en:"into the bath"},
      {hu:"a vízbe",       pr:"o VÍZ-be",       en:"into the water"},
      {hu:"a kádból",      pr:"o KÁD-ból",      en:"out of the bath"},
      {hu:"a csapból",     pr:"o CHOB-ból",     en:"out of the tap"},
      {hu:"meleg vízbe",   pr:"ME-leg VÍZ-be",  en:"into warm water"},
      {hu:"tiszta vízbe",  pr:"TIS-to VÍZ-be",  en:"into clean water"},
    ],
    tip:"-ba/-be means 'into'; -ból/-ből means 'out of'. Same words as before, now with direction added." },

  { id:9, trackId:"bath-time", band:"A2", seq:2, rung:4,
    title:"First Sentences", sub:"Gyere a kádba! · Ülj a kádba!",
    types:["match","fill_pool","sentence_builder","true_false"],
    phrases:[
      {hu:"Gyere a kádba!",        pr:"DYE-re o KÁD-bo",     en:"Come into the bath!"},
      {hu:"Ülj a kádba!",          pr:"üy o KÁD-bo",        en:"Sit in the bath!"},
      {hu:"Nézd a vizet!",         pr:"nézd o VI-zet",      en:"Look at the water!"},
      {hu:"Állj a kádban!",        pr:"áy o KÁD-bon",        en:"Stand in the bath!"},
      {hu:"Gyere a meleg vízbe!",  pr:"DYE-re o ME-leg VÍZ-be", en:"Come into the warm water!"},
    ],
    tip:"Every word in these sentences is one you already know — this is your first real sentence in Hungarian." },

  { id:10, trackId:"bath-time", band:"A2", seq:3, rung:4,
    title:"Wash Yourself", sub:"Mosd meg a kezed!",
    types:["fill_pool","sentence_builder","true_false"],
    phrases:[
      {hu:"Mosd meg a kezed!",    pr:"mozhd meg o KE-zed",   en:"Wash your hand!"},
      {hu:"Mosd meg az arcod!",   pr:"mozhd meg oz OR-tsod", en:"Wash your face!"},
      {hu:"Mosd meg a hajad!",    pr:"mozhd meg o HO-yod",   en:"Wash your hair!"},
      {hu:"Mosd meg a lábad!",    pr:"mozhd meg o LÁ-bod",   en:"Wash your foot!"},
      {hu:"Mosd meg a hasad!",    pr:"mozhd meg o HO-shod",  en:"Wash your tummy!"},
    ],
    tip:"Mosd meg means 'wash it' — meg always follows the verb in this pattern." },

  { id:11, trackId:"bath-time", band:"A2", seq:4, rung:4,
    title:"Drying Off", sub:"Töröld meg a kezed! · Hol a törölköző?",
    types:["fill_pool","sentence_builder","true_false"],
    phrases:[
      {hu:"Töröld meg a kezed!",   pr:"TÖ-röld meg o KE-zed",   en:"Dry your hand!"},
      {hu:"Töröld meg a hajad!",   pr:"TÖ-röld meg o HO-yod",   en:"Dry your hair!"},
      {hu:"Töröld meg az arcod!",  pr:"TÖ-röld meg oz OR-tsod", en:"Dry your face!"},
      {hu:"Töröld meg a lábad!",   pr:"TÖ-röld meg o LÁ-bod",   en:"Dry your foot!"},
      {hu:"Hol a törölköző?",      pr:"hol o TÖ-röl-kö-ző",     en:"Where's the towel?"},
    ],
    tip:"Töröld meg follows the same pattern as mosd meg. Hol means 'where'." },

  { id:12, trackId:"bath-time", band:"A2", seq:5, rung:4,
    title:"Soap and Shampoo", sub:"Hol a szappan? · Add a szappant!",
    types:["match","fill_pool","sentence_builder"],
    phrases:[
      {hu:"Hol a szappan?",                    pr:"hol o SOP-pon",              en:"Where's the soap?"},
      {hu:"Add a szappant!",                   pr:"odd o SOP-pont",             en:"Give me the soap!"},
      {hu:"Mosd meg a hajad samponnal!",       pr:"mozhd meg o HO-yod SHOM-pon-nol", en:"Wash your hair with shampoo!"},
      {hu:"Nézd a buborékot!",                 pr:"nézd o BU-bo-ré-kot",       en:"Look at the bubble!"},
    ],
    tip:"Add means 'give' — a new little verb, still built from words you already know." },

  { id:13, trackId:"bath-time", band:"A2", seq:6, rung:4,
    title:"Temperature Questions", sub:"Hideg a víz? · Forró a víz!",
    types:["fill_pool","sentence_builder","true_false"],
    phrases:[
      {hu:"Hideg a víz?",          pr:"HI-deg o víz",     en:"Is the water cold?"},
      {hu:"Meleg a kezed?",        pr:"ME-leg o KE-zed",  en:"Is your hand warm?"},
      {hu:"Forró a víz!",          pr:"FOR-ró o víz",     en:"The water is hot!"},
      {hu:"Forró a törölköző?",    pr:"FOR-ró o TÖ-röl-kö-ző", en:"Is the towel hot?"},
      {hu:"Meleg a lábad?",        pr:"ME-leg o LÁ-bod",  en:"Is your foot warm?"},
      {hu:"Hideg a hajad?",        pr:"HI-deg o HO-yod",  en:"Is your hair cold?"},
      {hu:"Túl forró a kezed?",    pr:"túl FOR-ró o KE-zed", en:"Is your hand too hot?"},
    ],
    tip:"Forró means 'hot' — stronger than meleg (warm). Túl means 'too' (as in too much)." },

  { id:14, trackId:"bath-time", band:"A2", seq:7, rung:4,
    title:"Yes, No, Not Yet", sub:"Igen · Nem · Még nem · Kész",
    types:["match","fill_pool","true_false"],
    phrases:[
      {hu:"Kész a víz?",           pr:"kés o víz",         en:"Is the water ready?"},
      {hu:"Nem, még nem.",         pr:"nem még nem",       en:"No, not yet."},
      {hu:"Igen, kész a kád!",     pr:"I-gen kés o kád",   en:"Yes, the bath is ready!"},
      {hu:"Nem tiszta a szappan.", pr:"nem TIS-to o SOP-pon", en:"The soap isn't clean."},
      {hu:"Még piszkos a lábad.",  pr:"még PIS-kosh o LÁ-bod", en:"Your foot is still dirty."},
      {hu:"Nem hideg, forró!",     pr:"nem HI-deg FOR-ró", en:"Not cold, hot!"},
      {hu:"Igen, meleg a víz.",    pr:"I-gen ME-leg o víz", en:"Yes, the water's warm."},
      {hu:"Még nem kész a haj.",   pr:"még nem kés o hoy", en:"The hair isn't done yet."},
      {hu:"Igen, tiszta a kezed!", pr:"I-gen TIS-to o KE-zed", en:"Yes, your hand is clean!"},
    ],
    tip:"Nem = no/not, még = still/yet, igen = yes, kész = ready/done. Four small words you'll use constantly." },

  // ── B1 ──────────────────────────────────────────────────────────────────
  { id:15, trackId:"bath-time", band:"B1", seq:1, rung:4,
    title:"Simple Questions", sub:"Kész vagy? · Hol a kacsa?",
    types:["match","fill_pool","true_false"],
    phrases:[
      {hu:"Már kész vagy?",        pr:"már kés vody",     en:"Are you ready yet?"},
      {hu:"Hol a kacsa?",          pr:"hol o KO-cho",     en:"Where's the duck? (short form, no van)"},
      {hu:"Hol van a szappan?",    pr:"hol von o SOP-pon", en:"Where is the soap?"},
      {hu:"Hol van a törölköző?",  pr:"hol von o TÖ-röl-kö-ző", en:"Where is the towel?"},
      {hu:"Már tiszta vagy?",      pr:"már TIS-to vody",  en:"Are you clean yet?"},
      {hu:"Piszkos a kacsa?",      pr:"PIS-kosh o KO-cho", en:"Is the duck dirty?"},
      {hu:"Hol van a kacsa?",      pr:"hol von o KO-cho", en:"Where is the duck? (full form, with van)"},
      {hu:"Piszkos a kezed?",      pr:"PIS-kosh o KE-zed", en:"Is your hand dirty?"},
    ],
    tip:"Vagy means 'are' (talking to you); van means 'is'. In a hol question you can keep van or drop it — Hol van a kacsa? and Hol a kacsa? are both correct, and the short one is what you'll hear most at home." },

  { id:16, trackId:"bath-time", band:"B1", seq:2, rung:5,
    title:"The Accusative Case", sub:"fejedet · füledet · ujjadat",
    types:["fill_typed","sentence_builder"],
    phrases:[
      {hu:"Mosd meg a fejedet!",  pr:"mozhd meg o FE-ye-det",  en:"Wash your head!"},
      {hu:"Mosd meg a füledet!",  pr:"mozhd meg o FÜ-le-det",  en:"Wash your ear!"},
      {hu:"Mosd meg az ujjadat!", pr:"mozhd meg oz UY-yo-dot", en:"Wash your finger!"},
      {hu:"Nyisd ki a csapot!",   pr:"nyisht ki o CHO-pot",  en:"Turn on the tap!"},
      {hu:"Add ide a sampont!",   pr:"odd I-de o SHOM-pont",  en:"Give me the shampoo!"},
      {hu:"Töröld meg a füledet!", pr:"TÖ-röld meg o FÜ-le-det", en:"Dry your ear!"},
      {hu:"Fogd meg a kezét!",    pr:"fogd meg o KE-zét",     en:"Hold his/her hand!"},
    ],
    grammar:"Hungarian marks a direct object with the accusative suffix -t (with a linking vowel — -at/-et/-ot/-öt — chosen by vowel harmony). Words without a possessive, like csapot and sampont, take it directly. When the noun already carries a possessive suffix, the two can stack: fej → fejed (your head) → fejedet (your head, as the object).\n\nWith -m (my) and -d (your), that -t is optional. Mosd meg a kezed! and Mosd meg a kezedet! are both correct — the short form is what you will usually hear at home, which is why most lessons here use it. The longer form is a little more careful or emphatic.\n\nWith his/her (-a/-e/-ja/-je) it is not optional: the -t is required. That is why this lesson says Fogd meg a kezét! and never Fogd meg a keze!",
    tip:"Listen for the extra -et/-at at the end — that's the accusative doing its job." },

  { id:17, trackId:"bath-time", band:"B1", seq:3, rung:5,
    title:"Sequencing", sub:"Először · Aztán",
    types:["sentence_builder","fill_typed"],
    phrases:[
      {hu:"Először a hajat mossuk.",      pr:"E-lő-sör o HO-yot MOSH-shuk", en:"First we wash the hair."},
      {hu:"Aztán öblítsd le a füled!",    pr:"OS-tán ÖB-lídzhd le o FÜ-led",  en:"Then rinse your ear!"},
      {hu:"Aztán töröld meg a kezed!",    pr:"OS-tán TÖ-röld meg o KE-zed",  en:"Then dry your hand!"},
      {hu:"Először öblítsd le a fejed!",  pr:"E-lő-sör ÖB-lídzhd le o FE-yed", en:"First rinse your head!"},
      {hu:"Aztán nézd meg a buborékot!",  pr:"OS-tán nézd meg o BU-bo-ré-kot", en:"Then look at the bubble!"},
      {hu:"Először gyere a kádba!",       pr:"E-lő-sör DYE-re o KÁD-bo",    en:"First come into the bath!"},
    ],
    tip:"Először = first, aztán = then. Use them to narrate the whole bath-time routine out loud." },

  { id:18, trackId:"bath-time", band:"B1", seq:4, rung:5,
    title:"Negation in Sentences", sub:"Ne állj fel! · Nem forró.",
    types:["fill_typed","true_false"],
    phrases:[
      {hu:"Ne állj fel a kádban!",   pr:"ne áy fel o KÁD-bon", en:"Don't stand up in the bath!"},
      {hu:"Ülj le, ne állj!",        pr:"üy le ne áy",        en:"Sit down, don't stand!"},
      {hu:"Nem forró, ne félj!",     pr:"nem FOR-ró ne féy",   en:"It's not hot, don't be scared!"},
      {hu:"Ne félj, kész vagy!",     pr:"ne féy kés vody",     en:"Don't be scared, you're ready!"},
      {hu:"Ne öblítsd le még!",      pr:"ne ÖB-lídzhd le még",  en:"Don't rinse it off yet!"},
      {hu:"Nem hideg a víz, ne félj!", pr:"nem HI-deg o víz ne féy", en:"The water's not cold, don't be scared!"},
    ],
    grammar:"Two different negation words. Ne + imperative = a prohibition: ne állj! = don't stand!. Nem + statement = a plain negative fact: nem forró = it isn't hot. They are not interchangeable — ne always precedes a command, nem always precedes a statement.",
    tip:"Ne félj! (don't be scared) is one of the most useful calming phrases you'll ever say to a child in the bath." },

  { id:19, trackId:"bath-time", band:"B1", seq:5, rung:5,
    title:"Past Tense", sub:"Megmostad · Megmostam",
    types:["fill_typed","sentence_builder"],
    phrases:[
      {hu:"Megmostad már a kezed?",    pr:"MEG-mosh-tod már o KE-zed", en:"Have you washed your hand yet?"},
      {hu:"Én megmostam a hajad.",     pr:"én MEG-mosh-tom o HO-yod",  en:"I washed your hair."},
      {hu:"Már megtöröltem a kezed.",  pr:"már MEK-tö-röl-tem o KE-zed", en:"I already dried your hand."},
      {hu:"Már leöblítettem a hajad.", pr:"már LE-öb-lí-tet-tem o HO-yod", en:"I already rinsed your hair."},
      {hu:"Kész vagy, megmostad a füled?", pr:"kés vody MEG-mosh-tod o FÜ-led", en:"Are you ready, did you wash your ear?"},
      {hu:"Hol volt a kacsa?",         pr:"hol volt o KO-cho",         en:"Where was the duck?"},
    ],
    grammar:"Hungarian past tense adds -t or -tt to the verb stem, plus an ending that encodes who did it: mos → megmostad (you washed it), megmostam (I washed it). Töröl and öblít follow the same pattern: megtöröltem, leöblítettem. The igekötő prefixes (meg, le) you already know attach to the front of the whole past form. Van is irregular: its past is volt (was), as in Hol volt a kacsa?",
    tip:"Listen for -am/-tam (I) versus -ad/-tad (you) on the end of the verb." },

  { id:20, trackId:"bath-time", band:"B1", seq:6, rung:5,
    title:"Describing Behaviour", sub:"Ügyes vagy! · Ne fröcskölj!",
    types:["match","sentence_builder","fill_typed"],
    phrases:[
      {hu:"Már nagyon ügyes vagy!",     pr:"már NO-dyon Ü-dyesh vody",     en:"You're very clever already!"},
      {hu:"Ne fröcskölj a vízzel!",     pr:"ne FRÖCH-köy o VÍZ-zel",       en:"Don't splash the water!"},
      {hu:"Jól csináltad a hajad!",     pr:"yól CHI-nál-tod o HO-yod",     en:"You did your hair well!"},
      {hu:"Jól csináltad, tiszta vagy!", pr:"yól CHI-nál-tod TIS-to vody", en:"You did well, you're clean!"},
      {hu:"Ne fröcskölj, ülj le!",      pr:"ne FRÖCH-köy üy le",          en:"Don't splash, sit down!"},
      {hu:"Már nem hideg a kád, meleg!", pr:"már nem HI-deg o kád ME-leg", en:"The bath's not cold anymore, it's warm!"},
    ],
    tip:"Ügyes vagy! (you're clever/good) works for any age. Jól csináltad! (you did it well) is specifically about something just finished." },

  // ── B2 ──────────────────────────────────────────────────────────────────
  { id:21, trackId:"bath-time", band:"B2", seq:1, rung:5,
    title:"Parent-to-Parent", sub:"Már kint van. · Még benn van.",
    types:["fill_typed","match"],
    phrases:[
      {hu:"Megmostad már a haját?",       pr:"MEG-mosh-tod már o HO-yát", en:"Have you washed her/his hair yet?"},
      {hu:"Még nem, mindjárt kész.",      pr:"még nem MIN-dyárt kés",     en:"Not yet, almost done."},
      {hu:"A kádból már kijött, kint van.", pr:"o KÁD-ból már KI-yött kint von", en:"She/he's already out of the bath, she/he's outside."},
      {hu:"Még benn van a vízben.",       pr:"még ben von o VÍZ-ben",     en:"She/he's still in the water."},
      {hu:"Nem hideg a víz, jó meleg.",   pr:"nem HI-deg o víz yó ME-leg", en:"The water's not cold, it's nice and warm."},
      {hu:"Megmostad a haját, ügyes vagy!", pr:"MEG-mosh-tod o HO-yát Ü-dyesh vody", en:"You washed her/his hair, well done!"},
    ],
    tip:"Register shift — these are adult-to-adult sentences about the child. Már (already) and még (still/yet) are the key contrast pair." },

  { id:22, trackId:"bath-time", band:"B2", seq:2, rung:6,
    title:"Because and So", sub:"mert · ezért",
    types:["fill_typed","sentence_builder"],
    phrases:[
      {hu:"Mosd meg a kezed, mert piszkos!",     pr:"mozhd meg o KE-zed mert PIS-kosh", en:"Wash your hand, because it's dirty!"},
      {hu:"Ülj a kádba, mert kész a víz!",       pr:"üy o KÁD-bo mert kés o víz",     en:"Sit in the bath, because the water's ready!"},
      {hu:"Öblítsd le a hajad, mert szappanos.", pr:"ÖB-lídzhd le o HO-yod mert SOP-po-nosh", en:"Rinse your hair off, because it's soapy."},
      {hu:"Piszkos a kezed, ezért mosd meg!",    pr:"PIS-kosh o KE-zed E-zért mozhd meg", en:"Your hand is dirty, so wash it!"},
      {hu:"Hideg a víz, ezért várj még!",        pr:"HI-deg o víz E-zért váry még",    en:"The water's cold, so wait a bit!"},
      {hu:"Kész vagy már, ezért gyere ki!",      pr:"kés vody már E-zért DYE-re ki",   en:"You're ready now, so come out!"},
    ],
    grammar:"Mert (because) explains a reason, and it follows the result: mosd meg, mert piszkos = wash it, because it's dirty. Ezért (so/therefore) works the other way around — it comes before the result and follows the reason: piszkos a kezed, ezért mosd meg = your hand is dirty, so wash it. Same logic, opposite order.",
    tip:"Mert answers 'why?'; ezért announces 'that's why'. Listen for which one comes first in the sentence." },

  { id:23, trackId:"bath-time", band:"B2", seq:3, rung:6,
    title:"If and When", sub:"ha · amikor",
    types:["fill_typed","sentence_builder"],
    phrases:[
      {hu:"Ha kész vagy, gyere ki a kádból!",      pr:"ho kés vody DYE-re ki o KÁD-ból", en:"When you're ready, come out of the bath!"},
      {hu:"Ha piszkos a kezed, mosd meg!",         pr:"ho PIS-kosh o KE-zed mozhd meg",   en:"If your hand is dirty, wash it!"},
      {hu:"Amikor kész vagy, mindjárt gyere ki!",  pr:"O-mi-kor kés vody MIN-dyárt DYE-re ki", en:"When you're ready, come out right away!"},
      {hu:"Ha hideg a víz, ne ülj a kádba!",       pr:"ho HI-deg o víz ne üy o KÁD-bo", en:"If the water's cold, don't sit in the bath!"},
      {hu:"Amikor megmostad a hajad, öblítsd le!", pr:"O-mi-kor MEG-mosh-tod o HO-yod ÖB-lídzhd le", en:"When you've washed your hair, rinse it off!"},
      {hu:"Ha kész a víz, ülj a kádba!",           pr:"ho kés o víz üy o KÁD-bo",       en:"If the water's ready, sit in the bath!"},
    ],
    grammar:"Ha (if/when) introduces a real condition — something that genuinely might or will happen: ha kész vagy = when/if you're ready. Amikor (when) introduces a moment in time rather than a condition: amikor kész vagy = at the moment you're ready. Both use the ordinary present tense here — no special conditional form is needed.",
    tip:"Ha and amikor overlap with English 'when', but ha always carries a hint of 'if' too." },

  { id:24, trackId:"bath-time", band:"B2", seq:4, rung:6,
    title:"Complex Instructions", sub:"Először… aztán… majd…",
    types:["sentence_builder","fill_typed"],
    phrases:[
      {hu:"Először mosd meg, aztán öblítsd le!",     pr:"E-lő-sör mozhd meg OS-tán ÖB-lídzhd le", en:"First wash it, then rinse it off!"},
      {hu:"Ülj le, majd töröld meg magad!",          pr:"üy le moyd TÖ-röld meg MO-god",       en:"Sit down, then dry yourself!"},
      {hu:"Gyere ki a kádból, majd öltözz fel!",     pr:"DYE-re ki o KÁD-ból moyd ÖL-tözz fel",   en:"Get out of the bath, then get dressed!"},
      {hu:"Állj fel, majd töröld meg a hajad!",      pr:"áy fel moyd TÖ-röld meg o HO-yod",      en:"Stand up, then dry your hair!"},
      {hu:"Mosd meg a hajad, utoljára öblítsd le!",  pr:"mozhd meg o HO-yod U-toy-yá-ro ÖB-lídzhd le", en:"Wash your hair, then finally rinse it off!"},
      {hu:"Ülj a kádba, aztán mosd meg a lábad!",    pr:"üy o KÁD-bo OS-tán mozhd meg o LÁ-bod",  en:"Sit in the bath, then wash your foot!"},
      {hu:"Öblítsd le a kezed, aztán töröld meg!",   pr:"ÖB-lídzhd le o KE-zed OS-tán TÖ-röld meg", en:"Rinse your hand off, then dry it!"},
    ],
    tip:"Two instructions chained together with majd/aztán (then) — a natural way to give a whole routine in one breath." },

  { id:25, trackId:"bath-time", band:"B2", seq:5, rung:6,
    title:"Resistance & Negotiation", sub:"Tudom, hogy… de…",
    types:["fill_typed","match","sentence_builder"],
    phrases:[
      {hu:"Tudom, hogy nem akarod, de kell.",           pr:"TU-dom hody nem O-ko-rod de kel",       en:"I know you don't want to, but it has to be done."},
      {hu:"Tudom, hogy piszkos a kezed, de mosd meg!", pr:"TU-dom hody PIS-kosh o KE-zed de mozhd meg", en:"I know your hand is dirty, but wash it!"},
      {hu:"De kell, mert piszkos a kezed.",             pr:"de kel mert PIS-kosh o KE-zed",          en:"But it has to be done, because your hand is dirty."},
      {hu:"Tudom, hogy hideg, de várj még!",            pr:"TU-dom hody HI-deg de váry még",        en:"I know it's cold, but wait a bit!"},
      {hu:"Nem akarod, de kész vagy már.",              pr:"nem O-ko-rod de kés vody már",          en:"You don't want to, but you're ready now."},
      {hu:"Tudom, hogy nem tiszta, de mindjárt kész.",  pr:"TU-dom hody nem TIS-to de MIN-dyárt kés", en:"I know it's not clean, but it'll be done soon."},
      {hu:"Tudom, hogy nem akarod a szappant, de kell!", pr:"TU-dom hody nem O-ko-rod o SOP-pont de kel", en:"I know you don't want the soap, but you need it!"},
      {hu:"Tudom, hogy nem akarod, de gyere ide!",      pr:"TU-dom hody nem O-ko-rod de DYE-re I-de", en:"I know you don't want to, but come here!"},
    ],
    tip:"Tudom, hogy… (I know that…) softens a correction. De (but) holds the boundary firm right after it." },

  // ── C1 ──────────────────────────────────────────────────────────────────
  { id:26, trackId:"bath-time", band:"C1", seq:1, rung:6,
    title:"Diminutives & Affection", sub:"kacsám · kis kacsám · kezecske",
    types:["fill_typed","sentence_builder"],
    phrases:[
      {hu:"Gyere már, kacsám, kész a víz!",        pr:"DYE-re már KO-chám kés o víz",     en:"Come on, my duck, the water's ready!"},
      {hu:"Nézd csak, milyen kicsi a kezecske!",   pr:"nézd chok MI-yen KI-chi o KE-zech-ke", en:"Look, what a tiny little hand!"},
      {hu:"Nagyon ügyes vagy, én kis kacsám!",     pr:"NO-dyon Ü-dyesh vody én kish KO-chám", en:"You're so clever, my little duck!"},
      {hu:"Már nagyon tiszta vagy, kis kacsám!",   pr:"már NO-dyon TIS-to vody kish KO-chám", en:"You're very clean now, little duck!"},
      {hu:"Gyere, kis kacsám, ülj a kádba!",       pr:"DYE-re kish KO-chám üy o KÁD-bo",  en:"Come, little duck, sit in the bath!"},
      {hu:"Nézd, milyen ügyes a kis kacsám!",      pr:"nézd MI-yen Ü-dyesh o kish KO-chám", en:"Look how clever my little duck is!"},
      {hu:"Kis kacsám, öblítsd le a hajad!",       pr:"kish KO-chám ÖB-lídzhd le o HO-yod", en:"Little duck, rinse your hair off!"},
      {hu:"Kis kacsám, töröld meg a lábad!",       pr:"kish KO-chám TÖ-röld meg o LÁ-bod", en:"Little duck, dry your foot!"},
      {hu:"Már nem vagy szappanos, kis kacsám!",   pr:"már nem vody SOP-po-nosh kish KO-chám", en:"You're not soapy anymore, little duck!"},
      {hu:"Kis kacsám, már kész a törölköződ!",    pr:"kish KO-chám már kés o TÖ-röl-kö-ződ", en:"Little duck, your towel's ready!"},
    ],
    tip:"Kacsám (my duck), kis kacsám (my little duck) and diminutives like kezecske (little hand) make Hungarian sound warm, not childish — native speakers use them freely." },

  { id:27, trackId:"bath-time", band:"C1", seq:2, rung:7,
    title:"Idiomatic Bath Time", sub:"Csupa víz vagy! · leszel",
    types:["fill_typed","fill_pool"],
    phrases:[
      {hu:"Csupa víz vagy megint, kacsám, de milyen tiszta leszel!", pr:"CHU-po víz vody ME-gint KO-chám de MI-yen TIS-to LE-sel", en:"You're soaking wet again, my duck, but how clean you'll be!"},
      {hu:"Tudom, hogy nem akarod, de ha megmosod a hajad, kész leszel!", pr:"TU-dom hody nem O-ko-rod de ho MEG-mo-shod o HO-yod kés LE-sel", en:"I know you don't want to, but once you wash your hair, you'll be done!"},
      {hu:"Amikor kész leszel, nagyon tiszta lesz a kezed!", pr:"O-mi-kor kés LE-sel NO-dyon TIS-to les o KE-zed", en:"When you're done, your hand will be very clean!"},
      {hu:"Ha jól megmosod magad, nagyon ügyes kacsa leszel!", pr:"ho yól MEG-mo-shod MO-god NO-dyon Ü-dyesh KO-cho LE-sel", en:"If you wash yourself well, you'll be a very clever duck!"},
      {hu:"Tudom, hogy kész vagy, de még nem tiszta a hajad!", pr:"TU-dom hody kés vody de még nem TIS-to o HO-yod", en:"I know you're ready, but your hair isn't clean yet!"},
      {hu:"Ha megmosod a hajad, majd a kezed, kész leszel!", pr:"ho MEG-mo-shod o HO-yod moyd o KE-zed kés LE-sel", en:"If you wash your hair, then your hand, you'll be done!"},
    ],
    tip:"Csupa víz vagy! (you're soaking wet!) is an everyday exclamation — leszel (you'll become/be) narrates forward into the near future." },

  { id:28, trackId:"bath-time", band:"C1", seq:3, rung:7,
    title:"Telling What Happened", sub:"Megmostam · Kész volt",
    types:["fill_typed","fill_pool"],
    phrases:[
      {hu:"Most megmostam a hajad, megtöröltem a kezed, és leöblítettem a lábad.", pr:"mosht MEG-mosh-tom o HO-yod MEK-tö-röl-tem o KE-zed ésh LE-öb-lí-tet-tem o LÁ-bod", en:"I just washed your hair, dried your hand, and rinsed your foot."},
      {hu:"Először kész volt a víz, aztán megmostad a kezed.", pr:"E-lő-sör kés volt o víz OS-tán MEG-mosh-tod o KE-zed", en:"First the water was ready, then you washed your hand."},
      {hu:"Nagyon piszkos volt a lábad, ezért jól megmostam.", pr:"NO-dyon PIS-kosh volt o LÁ-bod E-zért yól MEG-mosh-tom", en:"Your foot was very dirty, so I washed it well."},
      {hu:"Utoljára leöblítettem a fejed, és minden kész volt.", pr:"U-toy-yá-ro LE-öb-lí-tet-tem o FE-yed ésh MIN-den kés volt", en:"Finally I rinsed your head, and everything was done."},
      {hu:"Tudom, hogy piszkos volt a hajad, de most tiszta.", pr:"TU-dom hody PIS-kosh volt o HO-yod de mosht TIS-to", en:"I know your hair was dirty, but it's clean now."},
      {hu:"Ha megmosod magad minden nap, mindig tiszta leszel.", pr:"ho MEG-mo-shod MO-god MIN-den nop MIN-dig TIS-to LE-sel", en:"If you wash yourself every day, you'll always be clean."},
    ],
    tip:"Volt (was) plus a past-tense verb together narrate a finished bath — most (now/just now) anchors it to today." },

  { id:29, trackId:"bath-time", band:"C1", seq:4, rung:7,
    title:"Storytelling", sub:"A kacsa, ami… · Amikor…",
    types:["fill_typed","fill_pool"],
    phrases:[
      {hu:"A kacsa, ami a vízben úszik, a tiéd, kacsám.", pr:"o KO-cho O-mi o VÍZ-ben Ú-sik o TI-éd KO-chám", en:"The duck that's swimming in the water is yours, my duck."},
      {hu:"Amikor kész leszel, elmesélem, hogy milyen ügyes voltál.", pr:"O-mi-kor kés LE-sel EL-me-shé-lem hody MI-yen Ü-dyesh VOL-tál", en:"When you're done, I'll tell you how clever you were."},
      {hu:"Tudom, hogy kész vagy, de ha megmosod a hajad, kész leszel.", pr:"TU-dom hody kés vody de ho MEG-mo-shod o HO-yod kés LE-sel", en:"I know you're ready, but once you wash your hair, you'll really be done."},
      {hu:"A kacsa, ami a vízben úszik, mindig ügyes és tiszta.", pr:"o KO-cho O-mi o VÍZ-ben Ú-sik MIN-dig Ü-dyesh ésh TIS-to", en:"The duck that swims in the water is always clever and clean."},
      {hu:"A víz, ami a kádban van, még mindig meleg.", pr:"o víz O-mi o KÁD-bon von még MIN-dig ME-leg", en:"The water that's in the bath is still warm."},
      {hu:"Amikor megmostad a hajad, nagyon jól csináltad, kis kacsám.", pr:"O-mi-kor MEG-mosh-tod o HO-yod NO-dyon yól CHI-nál-tod kish KO-chám", en:"When you washed your hair, you did it very well, my little duck."},
      {hu:"Amikor kész leszel, megtörlöm a hajad, aztán a kezed.", pr:"O-mi-kor kés LE-sel MEK-tör-löm o HO-yod OS-tán o KE-zed", en:"When you're done, I'll dry your hair, then your hand."},
    ],
    tip:"Ami (that/which) introduces a relative clause — it slots right after the noun it describes, set off by commas." },

  { id:30, trackId:"bath-time", band:"C1", seq:5, rung:7,
    title:"Capstone: Full Bath Time Scenario", sub:"All bands · All question types",
    types:["match","phrase_list","fill_typed","fill_pool","true_false"],
    phrases:[
      {hu:"Gyere a kádba, mert kész a meleg víz!", pr:"DYE-re o KÁD-bo mert kés o ME-leg víz", en:"Come into the bath, because the warm water's ready!"},
      {hu:"Mosd meg a hajad, majd a kezed, aztán öblítsd le!", pr:"mozhd meg o HO-yod moyd o KE-zed OS-tán ÖB-lídzhd le", en:"Wash your hair, then your hand, then rinse it off!"},
      {hu:"Ha kész vagy, gyere ki, és töröld meg magad!", pr:"ho kés vody DYE-re ki ésh TÖ-röld meg MO-god", en:"When you're ready, come out, and dry yourself!"},
      {hu:"Tudom, hogy nem akarod, de ha megmosod magad, nagyon ügyes leszel!", pr:"TU-dom hody nem O-ko-rod de ho MEG-mo-shod MO-god NO-dyon Ü-dyesh LE-sel", en:"I know you don't want to, but if you wash yourself, you'll be very clever!"},
      {hu:"Amikor kész leszel, kis kacsám, csupa víz leszel, de milyen tiszta!", pr:"O-mi-kor kés LE-sel kish KO-chám CHU-po víz LE-sel de MI-yen TIS-to", en:"When you're done, little duck, you'll be soaking wet, but how clean!"},
      {hu:"Nagyon ügyes voltál, kis kacsám, most már kész vagy!", pr:"NO-dyon Ü-dyesh VOL-tál kish KO-chám mosht már kés vody", en:"You were so clever, little duck, now you're finally ready!"},
      {hu:"Először megmostad a hajad, aztán a kezed, utoljára a lábad, és most kész vagy!", pr:"E-lő-sör MEG-mosh-tod o HO-yod OS-tán o KE-zed U-toy-yá-ro o LÁ-bod ésh mosht kés vody", en:"First you washed your hair, then your hand, last your foot, and now you're ready!"},
    ],
    tip:"This capstone spans the whole Bath Time arc — A1 vocabulary carried all the way to C1 storytelling. Every word here is one you've met before." },
];

// Moments — the "say it tonight" lessons (docs/specs/say-it-tonight-bath.md). One illustrated
// scene, four lines to say. Pure data: the validator imports it. `spots` are fractions of the
// 1080x1000 frame; `frames` limits a spot to the pictures it is true for. `targets` lists every spot that is a right answer; the first one true for the picture shown is ringed (none if none is).
// `accept` lists other correct orderings of the same tiles.
const MOMENTS=[
  { id:"bath-in", title:"Getting into the bath", intro:"Bath's ready. Someone isn't keen.",
    art:"bath", frames:["refuse","curious","eyes","shampoo","in"], audio:"bath", hours:[[18,24],[0,5]],
    alt:{
      refuse:"A child stands on the bath mat with arms folded. A parent beckons from beside the bath.",
      curious:"The child has come up to the bath and holds the edge, looking curious. A rubber duck sits in the foam.",
      eyes:"The child covers their eyes with both hands, still on the mat.",
      shampoo:"The child is in the bath. The parent is about to pour shampoo.",
      in:"The child sits happily in the bath with foam on their head, next to the duck.",
    },
    spots:{
      duck: {x:.435,y:.465,w:.15, h:.13, en:"the duck",frames:["refuse","curious","eyes"]},
      water:{x:.555,y:.52, w:.30, h:.075,en:"the water",frames:["refuse","curious","eyes"]},
      tub:  {x:.43, y:.595,w:.51, h:.26, en:"the bath"},
      face: {x:.145,y:.43, w:.15, h:.16, en:"their face",frames:["refuse","eyes"]},   // the child and the duck move
      soapy:{x:.465,y:.40,w:.14, h:.15, en:"their face",frames:["shampoo","in"]},
      floating:{x:.67,y:.47,w:.14,h:.12,en:"the duck",frames:["shampoo","in"]},
    },
    lines:[
      {id:"come",who:"parent",hu:"Gyere a kádba!",    pr:"DYE-re o KÁD-bo",     en:"Come into the bath!",
        cue:"Bath's ready. Call them over.",frame:"refuse",targets:["tub","water"],decoy:"víz"},
      {id:"warm",who:"parent",hu:"Jó meleg a víz!",   pr:"yó ME-leg o víz",     en:"The water's nice and warm!",
        cue:"They think it'll be cold. Reassure them.",frame:"curious",targets:["water","tub"],decoy:"kacsa",accept:["A víz jó meleg!"]},
      {id:"duck",who:"parent",hu:"Itt a kacsa!",      pr:"itt o KO-cho",        en:"Here's the duck!",
        cue:"They want their favourite toy. You've found it.",frame:"curious",targets:["duck","floating"],decoy:"meleg"},
      {id:"eyes",who:"parent",hu:"Csukd be a szemed!",pr:"chugd be o SE-med",   en:"Close your eyes!",
        cue:"Here comes the shampoo.",frame:"shampoo",targets:["face","soapy"],decoy:"kádba"},
      {id:"wont", who:"child", hu:"Nem akarok!",      pr:"nem O-ko-rok",        en:"I don't want to!"},
      {id:"where",who:"child", hu:"Hol a kacsa?",     pr:"hol o KO-cho",        en:"Where's the duck?"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",     pr:"Ü-dyesh vody",        en:"Well done!"},
    ],
    scene:["come","wont"],
    build:[
      {type:"find", line:"duck",frame:"refuse"},
      {type:"make", line:"come",frame:"refuse",after:"curious"},
      {type:"find", line:"warm",frame:"curious"},
      {type:"which",line:"eyes",frame:"shampoo",after:"in"},
      {type:"make", line:"warm",frame:"in"},
    ],
    twistIntro:"Next evening. Here we go again.",
    twist:[
      {says:"wont",frame:"refuse",replies:[
        {line:"come",frame:"refuse", note:"The arms fold tighter."},
        {line:"warm",frame:"curious",note:"Really? They come over to look.",next:1},
        {line:"eyes",frame:"eyes",   note:"They cover their eyes. Still not in the bath."},
      ]},
      {says:"where",frame:"curious",replies:[
        {line:"duck",frame:"in",     note:"Splash! Straight in after it.",end:true},
        {line:"warm",frame:"curious",note:"They check the water. No duck in there."},
        {line:"come",frame:"in",     note:"In they get, still hunting for the duck.",end:true},
      ]},
    ] },
  { id:"dress-up", title:"Getting dressed", intro:"Morning. Still in pyjamas, and not budging.",
    art:"dress", frames:["refuse","search","cat","dressed","happy"], audio:"dress", hours:[[0,10]],
    alt:{
      refuse:"A child in striped pyjamas stands with folded arms and a cross face. A parent stands with hands on hips. A T-shirt and trousers lie on a stool, and a grey cat sleeps on the rug.",
      search:"The child shrugs with both hands open. The parent looks puzzled and holds one arm out towards the bed. The cat is asleep.",
      cat:"The sleeping cat has a big striped sock pulled over its head. The child points at it and laughs, and the parent laughs too.",
      dressed:"The child, still in pyjamas, holds a pair of dark green trousers out to one side. The parent raises a hand to encourage them.",
      happy:"The child is dressed in a striped T-shirt and trousers, arms in the air. The parent cheers. The stool is empty.",
    },
    spots:{
      clothes: {x:.052,y:.596,w:.196,h:.2,en:"the clothes",frames:["refuse","search","cat"]},
      bed: {x:.745,y:.52,w:.25,h:.38,en:"the bed"},
      cat: {x:.407,y:.6,w:.333,h:.346,en:"the cat",frames:["refuse","search","cat"]},
      trousers: {x:.185,y:.53,w:.135,h:.225,en:"the trousers",frames:["dressed"]},
    },
    lines:[
      {id:"come",who:"parent",hu:"Gyere, öltözz fel!",pr:"DYE-re, ÖL-tözz fel",en:"Come on, get dressed!",cue:"Morning. They're still in pyjamas and not moving.",frame:"refuse",targets:["clothes"],decoy:"zokni"},
      {id:"where",who:"parent",hu:"Hol a zokni?",pr:"hol o ZOK-ni",en:"Where's the sock?",cue:"One sock has gone missing. Ask where it is.",frame:"search",targets:["bed"],decoy:"nadrágod"},
      {id:"found",who:"parent",hu:"Itt a zokni!",pr:"itt o ZOK-ni",en:"Here's the sock!",cue:"You've spotted the missing one. Tell them.",frame:"cat",targets:["cat"],decoy:"hol"},
      {id:"trousers",who:"parent",hu:"Vedd fel a nadrágod!",pr:"vedd fel o NOD-rá-god",en:"Put your trousers on!",cue:"They're holding them, not wearing them. Tell them what to do.",frame:"dressed",targets:["trousers"],decoy:"zokni"},
      {id:"wont",who:"child",hu:"Nem akarok öltözni!",pr:"nem O-ko-rok ÖL-töz-ni",en:"I don't want to get dressed!"},
      {id:"lost",who:"child",hu:"Nem találom!",pr:"nem TO-lá-lom",en:"I can't find it!"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["come","wont"],
    build:[
      {type:"find",line:"found",frame:"cat"},
      {type:"make",line:"come",frame:"refuse"},
      {type:"which",line:"where",frame:"refuse",after:"search"},
      {type:"find",line:"trousers",frame:"dressed"},
      {type:"make",line:"found",frame:"cat"},
    ],
    twistIntro:"Next morning. Same pyjamas, same missing sock.",
    twist:[
      {says:"wont", frame:"refuse", replies:[
        {line:"come",frame:"refuse",note:"Arms folded tighter. Still in pyjamas."},
        {line:"trousers",frame:"dressed",note:"They hold the trousers up and have a good look. Not on yet."},
        {line:"where",frame:"search",note:"That works. They shrug and start looking.",next:1},
      ]},
      {says:"lost", frame:"search", replies:[
        {line:"come",frame:"search",note:"They shrug. Nobody can get dressed with one sock."},
        {line:"trousers",frame:"dressed",note:"Trousers found. Still no sock, though."},
        {line:"found",frame:"cat",note:"The sock is on the cat's head. They giggle and point.",end:true},
      ]},
    ] },
  { id:"out-door", title:"Out of the door", intro:"We're late. Shoes, coat, bag, door.",
    art:"door", frames:["refuse","shoes","coat","bag","door"], audio:"door", hours:[[0,10]], weekdaysOnly:true,
    alt:{
      refuse:"A child in sky-blue socks and shorts stands with arms folded and a cross face beside a closed red front door, while a parent with hands on hips stands next to it; a yellow coat hangs on a hook, red shoes lie on the floor, a navy school bag stands on the floor, and a plain clock hangs on the wall.",
      shoes:"The child, still cross, now has red shoes on and arms hanging down, while the parent's arm stretches towards the yellow coat on the hook.",
      coat:"The child wears the yellow coat with arms folded inside it, and the parent points down towards the navy school bag on the floor.",
      bag:"The child stands with the navy school bag on their back, straps over both shoulders, and the parent smiles by the red door with one arm out to the side.",
      door:"The red front door is open onto a sunny street; the child stands in front of it waving, and the parent, further left, looks surprised with one arm raised.",
    },
    spots:{
      door: {x:.72,y:.1,w:.23,h:.645,en:"the door"},
      coat: {x:.08,y:.21,w:.17,h:.23,en:"the coat",frames:["refuse","shoes"]},
      shoes: {x:.028,y:.76,w:.17,h:.125,en:"the shoes",frames:["refuse"]},
      bag: {x:.385,y:.745,w:.13,h:.14,en:"the school bag",frames:["refuse","shoes","coat"]},
    },
    lines:[
      {id:"hurry",who:"parent",hu:"Gyere, elkésünk!",pr:"DYE-re, EL-ké-shünk",en:"Come on, we'll be late!",cue:"The clock says go. Get them moving.",frame:"refuse",targets:["door"],decoy:"kabátod"},
      {id:"shoes",who:"parent",hu:"Vedd fel a cipőd!",pr:"vedd fel o TSI-pőd",en:"Put your shoes on!",cue:"Still in socks, and not moving.",frame:"refuse",targets:["shoes"],decoy:"táskád"},
      {id:"coat",who:"parent",hu:"Itt a kabátod!",pr:"itt o KO-bá-tod",en:"Here's your coat!",cue:"It might be cold out. Offer them something warm.",frame:"shoes",targets:["coat"],decoy:"cipőd"},
      {id:"bag",who:"parent",hu:"Itt a táskád!",pr:"itt o TÁSH-kád",en:"Here's your bag!",cue:"All their school things are in it. Hand it over.",frame:"coat",targets:["bag"],decoy:"kabátod"},
      {id:"wont",who:"child",hu:"Nem megyek!",pr:"nem ME-dyek",en:"I'm not going!"},
      {id:"where",who:"child",hu:"Hol a táskám?",pr:"hol o TÁSH-kám",en:"Where's my bag?"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["hurry","wont"],
    build:[
      {type:"make",line:"hurry",frame:"refuse"},
      {type:"find",line:"shoes",frame:"refuse"},
      {type:"which",line:"coat",frame:"shoes",after:"coat"},
      {type:"make",line:"bag",frame:"coat",after:"bag"},
      {type:"find",line:"coat",frame:"shoes",after:"coat"},
    ],
    twistIntro:"Next morning. Same hallway, same clock.",
    twist:[
      {says:"wont", frame:"refuse", replies:[
        {line:"hurry",frame:"refuse",note:"Arms folded tighter. Not moving yet."},
        {line:"shoes",frame:"shoes",note:"The shoes go on. The cross face stays on too.",next:1},
        {line:"coat",frame:"coat",note:"Coat on, but the arms stay folded."},
      ]},
      {says:"where", frame:"bag", replies:[
        {line:"bag",frame:"bag",note:"They twist round and find it on their own back. Oops.",end:true},
        {line:"hurry",frame:"door",note:"They are already at the open door, waving. Now you are the slow one.",end:true},
        {line:"shoes",frame:"refuse",note:"Shoes kicked off again. Arms folded. Back to the start.",end:true},
      ]},
    ] },
  { id:"park-home", title:"Time to leave the park", intro:"At the park. They won't come off the swing.",
    art:"park", frames:["refuse","more","ball","hand","home"], audio:"park", hours:[[10,16]],
    alt:{
      refuse:"A child sits on a still wooden swing with arms folded and a cross face, while a parent stands beside it holding out one hand; a red and cream ball lies in the grass.",
      more:"The child swings high, grinning and holding both ropes, while the parent stands raising one finger; the red and cream ball is still in the grass.",
      ball:"The child stands clear of the swing with both hands raised in surprise, while the parent points down at the red and cream ball in the grass.",
      hand:"The child reaches up to take the parent's outstretched hand, with the red and cream ball tucked under the other arm.",
      home:"The child and parent hold hands in front of a park gate at dusk, the child holding the ball in the other hand, with a lamp post lit beside the bench.",
    },
    spots:{
      swing: {x:.052,y:.282,w:.328,h:.608,en:"the swing"},
      ball: {x:.383,y:.814,w:.128,h:.142,en:"the ball",frames:["refuse","more","ball"]},
      hand: {x:.454,y:.53,w:.12,h:.12,en:"your hand",frames:["hand","home"]},
    },
    lines:[
      {id:"come",who:"parent",hu:"Gyere, menjünk haza!",pr:"DYE-re, MEN-nyünk HO-zo",en:"Come on, let's go home!",cue:"Time to go. Call them off the swing.",frame:"refuse",targets:["swing"],decoy:"egyszer"},
      {id:"last",who:"parent",hu:"Még egyszer, aztán megyünk!",pr:"még ETY-ser, OS-tán ME-dyünk",en:"One more go, then we're off!",cue:"They beg for another turn. Give in, but set a limit.",frame:"more",targets:["swing"],decoy:"haza"},
      {id:"ball",who:"parent",hu:"Itt a labda!",pr:"itt o LOB-do",en:"Here's the ball!",cue:"They've lost their ball. You've spotted it.",frame:"ball",targets:["ball"],decoy:"haza"},
      {id:"hand",who:"parent",hu:"Fogd meg a kezem!",pr:"fogd meg o KE-zem",en:"Hold my hand!",cue:"Walking home now. Offer your hand.",frame:"hand",targets:["hand"],decoy:"labda"},
      {id:"wont",who:"child",hu:"Nem akarok hazamenni!",pr:"nem O-ko-rok HO-zo-men-ni",en:"I don't want to go home!"},
      {id:"where",who:"child",hu:"Hol a labda?",pr:"hol o LOB-do",en:"Where's the ball?"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["come","wont"],
    build:[
      {type:"find",line:"ball",frame:"refuse"},
      {type:"make",line:"come",frame:"refuse",after:"ball"},
      {type:"which",line:"last",frame:"refuse",after:"more"},
      {type:"make",line:"ball",frame:"more",after:"ball"},
      {type:"find",line:"hand",frame:"hand",after:"home"},
    ],
    twistIntro:"Next visit. Same park, same swing.",
    twist:[
      {says:"wont", frame:"refuse", replies:[
        {line:"come",frame:"refuse",note:"The arms fold tighter. Still on the swing."},
        {line:"last",frame:"more",note:"They whoop and swing higher.",next:1},
        {line:"ball",frame:"ball",note:"Off the swing in a flash. But they are not going home yet."},
      ]},
      {says:"where", frame:"more", replies:[
        {line:"ball",frame:"ball",note:"There it is! Their hands fly up.",end:true},
        {line:"hand",frame:"hand",note:"They grab your hand, then the ball too. Two hands, both full.",end:true},
        {line:"come",frame:"home",note:"They walk off with you. The ball was under their arm all along.",end:true},
      ]},
    ] },
  { id:"homework", title:"Homework at the table", intro:"Homework time. Someone's not having it.",
    art:"homework", frames:["slump","look","found","cat","done"], audio:"homework", hours:[[16,18]], weekdaysOnly:true,
    alt:{
      slump:"The child sits at the far end of the table, cross-faced, with chin resting on folded forearms, while the parent reaches an open hand towards the empty chair on the left.",
      look:"The child, surprised, lifts the corner of the open homework book, while the parent looks puzzled and points down at the book.",
      found:"The child holds up a chunky yellow pencil and smiles, while the parent beams beside the table.",
      cat:"The child holds up a big sheet of paper with a mustard cat drawn on it, while the parent laughs with both hands on the table and the pencil lies on the table at the left.",
      done:"A cat drawing is pinned to the wall above the table, the open book has a few pencil dashes on it, the pencil lies on the table, and both the parent and the child are smiling with one of the child's arms raised.",
    },
    spots:{
      chair: {x:.037,y:.48,w:.133,h:.44,en:"the chair"},
      book: {x:.481,y:.606,w:.15,h:.12,en:"the homework book"},
      milk: {x:.852,y:.581,w:.12,h:.12,en:"the glass of milk"},
      cat: {x:.665,y:.586,w:.154,h:.172,en:"the cat drawing",frames:["cat"]},
      pencil: {x:.79,y:.36,w:.125,h:.17,en:"the pencil",frames:["found"]},
    },
    lines:[
      {id:"sit",who:"parent",hu:"Gyere, ülj ide!",pr:"DYE-re, üy I-de",en:"Come and sit here!",cue:"They're draped over the wrong end of the table. Get them to their chair.",frame:"slump",targets:["chair"],decoy:"ceruzád"},
      {id:"where",who:"parent",hu:"Hol a ceruzád?",pr:"hol o TSE-ru-zád",en:"Where's your pencil?",cue:"They say they've no pencil. Ask where it is.",frame:"look",targets:["book"],decoy:"macska"},
      {id:"found",who:"parent",hu:"Itt a ceruzád!",pr:"itt o TSE-ru-zád",en:"Here's your pencil!",cue:"You've found it. Hand it over.",frame:"found",targets:["pencil"],decoy:"ide"},
      {id:"cat",who:"parent",hu:"De szép cica!",pr:"de sép TSI-tso",en:"What a lovely cat!",cue:"No sums. A drawing instead. Admire it.",frame:"cat",targets:["cat"],decoy:"ceruzád"},
      {id:"tired",who:"child",hu:"Fáradt vagyok!",pr:"FÁ-rott VO-dyok",en:"I'm tired!"},
      {id:"nopencil",who:"child",hu:"Nincs ceruzám!",pr:"ninch TSE-ru-zám",en:"I don't have a pencil!",noClip:true},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["sit","tired"],
    build:[
      {type:"make",line:"sit",frame:"slump"},
      {type:"which",line:"where",frame:"slump",after:"look"},
      {type:"find",line:"found",frame:"found"},
      {type:"make",line:"cat",frame:"found",after:"cat"},
      {type:"which",line:"found",frame:"cat",after:"done"},
    ],
    twistIntro:"Next evening. Homework again.",
    twist:[
      {says:"nopencil", frame:"slump", replies:[
        {line:"where",frame:"look",note:"They lift the book and peek underneath. Still no pencil.",next:1},
        {line:"sit",frame:"slump",note:"They slump even lower. Still no pencil."},
        {line:"found",frame:"cat",note:"There was a pencil after all. They draw a cat instead of sums."},
      ]},
      {says:"tired", frame:"look", replies:[
        {line:"sit",frame:"slump",note:"They sit up, then flop straight back down."},
        {line:"cat",frame:"cat",note:"They hold it up proudly and forget they are tired."},
        {line:"found",frame:"done",note:"Sums done, cat on the wall, big smile.",end:true},
      ]},
    ] },
  { id:"dinner", title:"Dinner's ready", intro:"Soup's on the table. Someone isn't keen.",
    art:"dinner", frames:["refuse","seated","taste","empty"], audio:"dinner", hours:[[16,18]],
    alt:{
      refuse:"A child stands apart on the left in tomato-red shoes with folded arms and a cross face, while a parent by the kitchen table stretches one arm towards an empty wooden chair and rests the other hand on the table; a bowl of red soup with pale steam sits on the table.",
      seated:"The child now sits at the table on the wooden chair, arms folded and leaning to look at the bowl of soup, while the parent reaches an open hand towards the bowl and rests the other hand on the table.",
      taste:"The child holds a spoonful of soup just below their mouth with a curious expression, and the parent leans in smiling with both hands resting on the table.",
      empty:"The child holds the empty upturned bowl over their head with both hands, grinning, and the parent laughs with both hands resting on the table.",
    },
    spots:{
      chair: {x:.26,y:.33,w:.14,h:.3,en:"the chair",frames:["refuse"]},
      soup: {x:.44,y:.45,w:.25,h:.18,en:"the soup",frames:["refuse","seated","taste"]},
      spoon: {x:.705,y:.575,w:.17,h:.12,en:"the spoon",frames:["refuse","seated"]},
    },
    lines:[
      {id:"come",who:"parent",hu:"Gyere enni!",pr:"DYE-re EN-ni",en:"Come and eat!",cue:"Dinner's ready. Call them to the table.",frame:"refuse",targets:["chair"],decoy:"leves"},
      {id:"soup",who:"parent",hu:"Itt a leves!",pr:"itt o LE-vesh",en:"Here's the soup!",cue:"They've sat down. Point out the soup.",frame:"seated",targets:["soup"],decoy:"enni"},
      {id:"taste",who:"parent",hu:"Kóstold meg!",pr:"KÓSH-told meg",en:"Taste it!",cue:"They're still wary of it. Ask for one spoonful.",frame:"seated",targets:["spoon"],decoy:"leves"},
      {id:"more",who:"parent",hu:"Egyél még!",pr:"E-dyél még",en:"Eat some more!",cue:"They like it after all. Keep them eating.",frame:"taste",targets:["soup"],decoy:"kóstold"},
      {id:"wont",who:"child",hu:"Nem kérek!",pr:"nem KÉ-rek",en:"I don't want any!"},
      {id:"seconds",who:"child",hu:"Kérek még!",pr:"KÉ-rek még",en:"More, please!"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["come","wont"],
    build:[
      {type:"find",line:"soup",frame:"seated"},
      {type:"make",line:"come",frame:"refuse"},
      {type:"which",line:"taste",frame:"seated",after:"taste"},
      {type:"make",line:"more",frame:"taste",after:"empty"},
      {type:"which",line:"come",frame:"refuse",after:"seated"},
    ],
    twistIntro:"Next evening. Soup again.",
    twist:[
      {says:"wont", frame:"refuse", replies:[
        {line:"come",frame:"refuse",note:"Arms fold tighter. They stay in the corner."},
        {line:"taste",frame:"refuse",note:"From over there? The spoon won't reach."},
        {line:"soup",frame:"seated",note:"They lean over to look. Hmm. It does smell good.",next:1},
      ]},
      {says:"seconds", frame:"taste", replies:[
        {line:"more",frame:"empty",note:"The bowl goes up in the air. Scraped clean.",end:true},
        {line:"taste",frame:"taste",note:"Another spoonful goes in. Still good, then."},
        {line:"praise",frame:"empty",note:"They beam, then go looking for the cat's bowl too.",end:true},
      ]},
    ] },
  { id:"hide-seek", title:"Hide and seek", intro:"Hide and seek. Someone's hiding somewhere.",
    art:"hide", frames:["behind","cat","found","swap","happy"], audio:"hide", hours:[[10,16]],
    alt:{
      behind:"The child is hidden behind the curtain, with one eye, a cheek and half their hair showing at its edge and one striped sock poking out at the bottom, while the parent stands with hands on hips.",
      cat:"The grey cat leans down to sniff the striped sock, its nose at the toe, while the parent looks over, smiling.",
      found:"The curtain is pulled aside and the child laughs with both arms up, while the parent stands to the right with one arm stretched towards them and the other hand on the hip.",
      swap:"The parent peeks over the back of the sofa with both hands on it, while the child stands in the middle of the room with both hands over their eyes.",
      happy:"The child and parent stand close together, the parent's hand resting on the child's shoulder and the child's near arm hanging down, while the grey cat sits on the sofa seat.",
    },
    spots:{
      curtain: {x:.01,y:.01,w:.36,h:.82,en:"the curtain"},
      feet: {x:.27,y:.83,w:.18,h:.14,en:"the foot",frames:["behind","cat"]},
      cat: {x:.45,y:.72,w:.12,h:.23,en:"the cat",frames:["behind","found","swap"]},
      sofa: {x:.63,y:.5,w:.37,h:.41,en:"the sofa"},
    },
    lines:[
      {id:"where",who:"parent",hu:"Hol vagy?",pr:"hol vody",en:"Where are you?",cue:"Hide and seek. They've vanished. Look for them.",frame:"behind",targets:["curtain"],decoy:"lábad"},
      {id:"see",who:"parent",hu:"Látom a lábad!",pr:"LÁ-tom o LÁ-bod",en:"I can see your foot!",cue:"Something is poking out from under the curtain.",frame:"cat",targets:["feet"],decoy:"vagy"},
      {id:"found",who:"parent",hu:"Megvagy! Itt vagy!",pr:"MEG-vody, itt vody",en:"Got you! There you are!",cue:"Pull the curtain back. There they are!",frame:"found",targets:["curtain"],decoy:"hol"},
      {id:"hide",who:"parent",hu:"Most én bújok el!",pr:"mosht én BÚ-yok el",en:"Now I'll hide!",cue:"Swap places. Now they count.",frame:"swap",targets:["sofa"],decoy:"látom"},
      {id:"nope",who:"child",hu:"Nem találsz meg!",pr:"nem TO-láls meg",en:"You won't find me!"},
      {id:"caught",who:"child",hu:"Megtaláltalak!",pr:"MEK-to-lál-to-lok",en:"Found you!"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["where","nope"],
    build:[
      {type:"make",line:"where",frame:"behind"},
      {type:"find",line:"see",frame:"cat"},
      {type:"which",line:"found",frame:"cat",after:"found"},
      {type:"make",line:"hide",frame:"found",after:"swap"},
      {type:"which",line:"where",frame:"behind"},
    ],
    twistIntro:"Another game. Here we go again.",
    twist:[
      {says:"nope", frame:"behind", replies:[
        {line:"where",frame:"behind",note:"They giggle and wriggle, but stay hidden."},
        {line:"see",frame:"cat",note:"The foot wriggles. Too late: the cat has found the sock."},
        {line:"hide",frame:"swap",note:"You dash behind the sofa while they count.",next:1},
      ]},
      {says:"caught", frame:"swap", replies:[
        {line:"found",frame:"happy",note:"Giggles all round. Best game ever.",end:true},
        {line:"praise",frame:"happy",note:"Proud grin and a high five.",end:true},
        {line:"hide",frame:"swap",note:"Back behind the sofa, but your hair sticks out. Caught at once."},
      ]},
    ] },
  { id:"bed-in", title:"Getting into bed", intro:"Bedtime. They're wide awake, and they know it.",
    art:"bed", frames:["refuse","bounce","teddy","tucked","asleep"], audio:"bed", hours:[[18,24],[0,5]],
    alt:{
      refuse:"The child stands in striped pyjamas with arms folded and a cross face, left of the bed, while the parent points towards the bed with a hand on hip, and the teddy sits on the rug at the far left.",
      bounce:"The child jumps in the air above the bed in striped pyjamas with arms up, while the parent stands smiling with hands on hips and the teddy sits on the rug.",
      teddy:"The child stands in striped pyjamas hugging the brown teddy to their chest, while the parent stands smiling beside them.",
      tucked:"The child lies in bed with their head on the pillow beside the teddy and the blanket pulled up to the chin, while the parent leans in from behind the bed with one hand on the blanket.",
      asleep:"The child sleeps with eyes closed under the blanket beside the teddy, the night light is off and the room is darker with moonlight from the window, while the parent stands smiling at the left.",
    },
    spots:{
      lamp: {x:.04,y:.09,w:.2,h:.17,en:"the night light"},
      blanket: {x:.53,y:.6,w:.185,h:.17,en:"the blanket"},
      bed: {x:.725,y:.5,w:.265,h:.4,en:"the bed"},
      teddy: {x:.04,y:.68,w:.16,h:.23,en:"the teddy",frames:["refuse","bounce"]},
    },
    lines:[
      {id:"come",who:"parent",hu:"Gyere az ágyba!",pr:"DYE-re oz ÁDY-bo",en:"Come into bed!",cue:"Bedtime, and they have other plans. Call them over.",frame:"refuse",targets:["bed"],decoy:"maci"},
      {id:"teddy",who:"parent",hu:"Itt a maci!",pr:"itt o MO-tsi",en:"Here's the teddy!",cue:"They're hunting for their teddy. It's right there.",frame:"bounce",targets:["teddy"],decoy:"ágyba"},
      {id:"tuck",who:"parent",hu:"Takarózz be!",pr:"TO-ko-rózz be",en:"Tuck yourself in!",cue:"Teddy's in. Now the blanket.",frame:"teddy",targets:["blanket"],decoy:"maci"},
      {id:"night",who:"parent",hu:"Jó éjt!",pr:"yó éyt",en:"Goodnight!",cue:"Lights down. One last thing to say.",frame:"asleep",targets:["lamp"],decoy:"ágyba"},
      {id:"wont",who:"child",hu:"Nem vagyok fáradt!",pr:"nem VO-dyok FÁ-rott",en:"I'm not tired!"},
      {id:"where",who:"child",hu:"Hol a maci?",pr:"hol o MO-tsi",en:"Where's the teddy?"},
      {id:"praise",who:"praise",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!"},
    ],
    scene:["come","wont"],
    build:[
      {type:"make",line:"come",frame:"refuse"},
      {type:"find",line:"teddy",frame:"bounce"},
      {type:"which",line:"tuck",frame:"teddy"},
      {type:"make",line:"night",frame:"tucked",after:"asleep"},
      {type:"which",line:"come",frame:"bounce"},
    ],
    twistIntro:"Next evening. Still wide awake.",
    twist:[
      {says:"wont", frame:"refuse", replies:[
        {line:"come",frame:"refuse",note:"The arms fold tighter."},
        {line:"tuck",frame:"refuse",note:"The blanket? Not without teddy.",next:1},
        {line:"teddy",frame:"teddy",note:"They hug teddy tight. Still not in bed, though."},
      ]},
      {says:"where", frame:"bounce", replies:[
        {line:"teddy",frame:"tucked",note:"Teddy found! Under the blanket they dive.",end:true},
        {line:"come",frame:"bounce",note:"They keep bouncing. Teddy is still on the rug."},
        {line:"night",frame:"asleep",note:"They shut their eyes very loudly, pretending to sleep. Caught out, they giggle.",end:true},
      ]},
    ] },
];

// ── Path: words first, then the scene that uses them ──
// WORDS: `hu` is the form the scene uses. `pic` is [moment, frame, spot]: a crop of that picture.
// Clips are public/audio/words/<id>.mp3; a phrase with `clip` reuses [audio folder, line].
const WORDS=[
  {id:"kacsa",hu:"kacsa",pr:"KO-cho",en:"duck",pic:["bath-in", "curious", "duck"]},
  {id:"zokni",hu:"zokni",pr:"ZOK-ni",en:"sock",pic:["hide-seek", "behind", "feet"]},
  {id:"maci",hu:"maci",pr:"MO-tsi",en:"teddy",pic:["bed-in", "refuse", "teddy"]},
  {id:"labda",hu:"labda",pr:"LOB-do",en:"ball",pic:["park-home", "refuse", "ball"]},
  {id:"cica",hu:"cica",pr:"TSI-tso",en:"cat",pic:["hide-seek", "behind", "cat"]},
  {id:"a",hu:"a",pr:"o",en:"the (az before a vowel)"},
  {id:"itt",hu:"itt",pr:"itt",en:"here"},
  {id:"hol",hu:"hol",pr:"hol",en:"where"},
  {id:"ugyes",hu:"ügyes vagy",pr:"Ü-dyesh vody",en:"well done"},
  {id:"gyere",hu:"gyere",pr:"DYE-re",en:"come"},
  {id:"igen",hu:"igen",pr:"I-gen",en:"yes"},
  {id:"nem",hu:"nem",pr:"nem",en:"no, not"},
  {id:"jo",hu:"jó",pr:"yó",en:"good"},
  {id:"meg",hu:"még",pr:"még",en:"more, still"},
  {id:"leves",hu:"leves",pr:"LE-vesh",en:"soup",pic:["dinner", "seated", "soup"]},
  {id:"enni",hu:"enni",pr:"EN-ni",en:"to eat"},
  {id:"kostold",hu:"kóstold meg",pr:"KÓSH-told meg",en:"taste it"},
  {id:"egyel",hu:"egyél",pr:"E-dyél",en:"eat"},
  {id:"kerek",hu:"kérek",pr:"KÉ-rek",en:"I'd like some"},
  {id:"agyba",hu:"az ágyba",pr:"oz ÁDY-bo",en:"into bed",pic:["bed-in", "refuse", "bed"]},
  {id:"takarozz",hu:"takarózz be",pr:"TO-ko-rózz be",en:"tuck yourself in"},
  {id:"ejt",hu:"jó éjt",pr:"yó éyt",en:"goodnight"},
  {id:"faradt",hu:"fáradt",pr:"FÁ-rott",en:"tired"},
  {id:"kadba",hu:"a kádba",pr:"o KÁD-bo",en:"into the bath",pic:["bath-in", "refuse", "tub"]},
  {id:"viz",hu:"víz",pr:"víz",en:"water"},
  {id:"meleg",hu:"meleg",pr:"ME-leg",en:"warm"},
  {id:"csukd",hu:"csukd be",pr:"chugd be",en:"close"},
  {id:"szemed",hu:"szemed",pr:"SE-med",en:"your eyes"},
  {id:"cipod",hu:"cipőd",pr:"TSI-pőd",en:"your shoes",pic:["out-door", "refuse", "shoes"]},
  {id:"kabatod",hu:"kabátod",pr:"KO-bá-tod",en:"your coat",pic:["out-door", "refuse", "coat"]},
  {id:"taskad",hu:"táskád",pr:"TÁSH-kád",en:"your bag",pic:["out-door", "refuse", "bag"]},
  {id:"ceruzad",hu:"ceruzád",pr:"TSE-ru-zád",en:"your pencil",pic:["homework", "found", "pencil"]},
  {id:"nadragod",hu:"nadrágod",pr:"NOD-rá-god",en:"your trousers",pic:["dress-up", "dressed", "trousers"]},
  {id:"oltozz",hu:"öltözz fel",pr:"ÖL-tözz fel",en:"get dressed"},
  {id:"vedd",hu:"vedd fel",pr:"vedd fel",en:"put on"},
  {id:"akarok",hu:"nem akarok",pr:"nem O-ko-rok",en:"I don't want to"},
  {id:"talalom",hu:"nem találom",pr:"nem TO-lá-lom",en:"I can't find it"},
  {id:"elkesunk",hu:"elkésünk",pr:"EL-ké-shünk",en:"we'll be late"},
  {id:"megyek",hu:"megyek",pr:"ME-dyek",en:"I'm going"},
  {id:"taskam",hu:"táskám",pr:"TÁSH-kám",en:"my bag"},
  {id:"ulj",hu:"ülj ide",pr:"üy I-de",en:"sit here"},
  {id:"szep",hu:"de szép",pr:"de sép",en:"how lovely"},
  {id:"nincs",hu:"nincs",pr:"ninch",en:"there isn't one"},
  {id:"ceruzam",hu:"ceruzám",pr:"TSE-ru-zám",en:"my pencil"},
  {id:"en",hu:"én",pr:"én",en:"I, me"},
  {id:"vagy",hu:"vagy",pr:"vody",en:"you are"},
  {id:"vagyok",hu:"vagyok",pr:"VO-dyok",en:"I am"},
  {id:"latom",hu:"látom",pr:"LÁ-tom",en:"I can see it"},
  {id:"most",hu:"most",pr:"mosht",en:"now"},
  {id:"menjunk",hu:"menjünk",pr:"MEN-nyünk",en:"let's go"},
  {id:"haza",hu:"haza",pr:"HO-zo",en:"home (going there)"},
  {id:"egyszer",hu:"még egyszer",pr:"még ETY-ser",en:"once more"},
  {id:"aztan",hu:"aztán",pr:"OS-tán",en:"then"},
  {id:"megyunk",hu:"megyünk",pr:"ME-dyünk",en:"we're going"},
  {id:"fogd",hu:"fogd meg",pr:"fogd meg",en:"hold"},
  {id:"kezem",hu:"kezem",pr:"KE-zem",en:"my hand",pic:["park-home", "hand", "hand"]},
  {id:"labad",hu:"lábad",pr:"LÁ-bod",en:"your foot"},
  {id:"megvagy",hu:"megvagy",pr:"MEG-vody",en:"got you"},
  {id:"bujok",hu:"én bújok el",pr:"én BÚ-yok el",en:"I'm the one hiding"},
  {id:"talalsz",hu:"nem találsz meg",pr:"nem TO-láls meg",en:"you won't find me"},
];
const WORD_LESSONS=[
  { id:"first-things", title:"First things", sub:"Five things you'll meet around the house", words:["kacsa", "zokni", "maci", "labda", "cica"],
    phrases:[] },
  { id:"here-where", title:"Here and where", sub:"Small words that do a lot", words:["a", "itt", "hol", "ugyes"],
    phrases:[
      {id:"p-here-where-1",hu:"Itt a kacsa!",pr:"itt o KO-cho",en:"Here's the duck!",clip:["bath", "duck"]},
      {id:"p-here-where-2",hu:"Hol a zokni?",pr:"hol o ZOK-ni",en:"Where's the sock?",clip:["dress", "where"]},
      {id:"p-here-where-3",hu:"Itt a labda!",pr:"itt o LOB-do",en:"Here's the ball!",clip:["park", "ball"]},
      {id:"p-here-where-4",hu:"Hol a maci?",pr:"hol o MO-tsi",en:"Where's the teddy?",clip:["bed", "where"]},
    ] },
  { id:"come-on", title:"Come, yes and no", sub:"The words you'll say most", words:["gyere", "igen", "nem", "jo", "meg"],
    phrases:[
      {id:"p-come-on-1",hu:"Gyere, itt a cica!",pr:"DYE-re, itt o TSI-tso",en:"Come here, here's the cat!"},
      {id:"p-come-on-2",hu:"Igen, itt a labda!",pr:"I-gen, itt o LOB-do",en:"Yes, here's the ball!"},
    ] },
  { id:"dinner-words", title:"Dinner words", sub:"For soup and second helpings", words:["leves", "enni", "kostold", "egyel", "kerek"],
    phrases:[
      {id:"p-dinner-words-1",hu:"Itt a leves!",pr:"itt o LE-vesh",en:"Here's the soup!",clip:["dinner", "soup"]},
      {id:"p-dinner-words-2",hu:"Jó a leves!",pr:"yó o LE-vesh",en:"The soup's good!"},
    ] },
  { id:"bed-words", title:"Bedtime words", sub:"For the last ten minutes of the day", words:["agyba", "takarozz", "ejt", "faradt"],
    phrases:[
      {id:"p-bed-words-1",hu:"Gyere az ágyba!",pr:"DYE-re oz ÁDY-bo",en:"Come into bed!",clip:["bed", "come"]},
      {id:"p-bed-words-2",hu:"Jó éjt, maci!",pr:"yó éyt, MO-tsi",en:"Goodnight, teddy!"},
    ] },
  { id:"bath-words", title:"Bath words", sub:"Water, eyes and getting in", words:["kadba", "viz", "meleg", "csukd", "szemed"],
    phrases:[
      {id:"p-bath-words-1",hu:"Meleg a víz!",pr:"ME-leg o víz",en:"The water's warm!"},
      {id:"p-bath-words-2",hu:"Gyere a kádba!",pr:"DYE-re o KÁD-bo",en:"Come into the bath!",clip:["bath", "come"]},
    ] },
  { id:"your-things", title:"Your things", sub:"On a thing, -d at the end means it's yours", words:["cipod", "kabatod", "taskad", "ceruzad", "nadragod"],
    phrases:[
      {id:"p-your-things-1",hu:"Hol a cipőd?",pr:"hol o TSI-pőd",en:"Where are your shoes?"},
      {id:"p-your-things-2",hu:"Itt a kabátod!",pr:"itt o KO-bá-tod",en:"Here's your coat!",clip:["door", "coat"]},
      {id:"p-your-things-3",hu:"Hol a táskád?",pr:"hol o TÁSH-kád",en:"Where's your bag?"},
    ] },
  { id:"dress-words", title:"Getting dressed words", sub:"Put it on, and why they won't", words:["oltozz", "vedd", "akarok", "talalom"],
    phrases:[
      {id:"p-dress-words-1",hu:"Vedd fel a kabátod!",pr:"vedd fel o KO-bá-tod",en:"Put your coat on!"},
      {id:"p-dress-words-2",hu:"Gyere, öltözz fel!",pr:"DYE-re, ÖL-tözz fel",en:"Come on, get dressed!",clip:["dress", "come"]},
    ] },
  { id:"door-words", title:"Leaving the house words", sub:"Late again", words:["elkesunk", "megyek", "taskam"],
    phrases:[
      {id:"p-door-words-1",hu:"Gyere, elkésünk!",pr:"DYE-re, EL-ké-shünk",en:"Come on, we'll be late!",clip:["door", "hurry"]},
      {id:"p-door-words-2",hu:"Hol a táskám?",pr:"hol o TÁSH-kám",en:"Where's my bag?",clip:["door", "where"]},
    ] },
  { id:"homework-words", title:"Homework words", sub:"Sitting down is half of it", words:["ulj", "szep", "nincs", "ceruzam"],
    phrases:[
      {id:"p-homework-words-1",hu:"Gyere, ülj ide!",pr:"DYE-re, üy I-de",en:"Come and sit here!",clip:["homework", "sit"]},
      {id:"p-homework-words-2",hu:"De szép maci!",pr:"de sép MO-tsi",en:"What a lovely teddy!"},
    ] },
  { id:"i-and-you", title:"I and you", sub:"The ending says who it is", words:["en", "vagy", "vagyok", "latom", "most"],
    phrases:[
      {id:"p-i-and-you-1",hu:"Itt vagyok!",pr:"itt VO-dyok",en:"I'm here!"},
      {id:"p-i-and-you-2",hu:"Hol vagy?",pr:"hol vody",en:"Where are you?",clip:["hide", "where"]},
      {id:"p-i-and-you-3",hu:"Most én!",pr:"mosht én",en:"My turn now!"},
    ] },
  { id:"park-words", title:"Going home words", sub:"One more go, then home", words:["menjunk", "haza", "egyszer", "aztan", "megyunk", "fogd", "kezem"],
    phrases:[
      {id:"p-park-words-1",hu:"Menjünk haza!",pr:"MEN-nyünk HO-zo",en:"Let's go home!"},
      {id:"p-park-words-2",hu:"Fogd meg a kezem!",pr:"fogd meg o KE-zem",en:"Hold my hand!",clip:["park", "hand"]},
    ] },
  { id:"hide-words", title:"Hide and seek words", sub:"For finding feet under curtains", words:["labad", "megvagy", "bujok", "talalsz"],
    phrases:[
      {id:"p-hide-words-1",hu:"Látom a lábad!",pr:"LÁ-tom o LÁ-bod",en:"I can see your foot!",clip:["hide", "see"]},
      {id:"p-hide-words-2",hu:"Itt vagy!",pr:"itt vody",en:"There you are!"},
    ] },
];
// ── Sounds: the first level ──
// SOUND_WORDS: example words that no word lesson teaches. Clips sit with the others, in public/audio/words/.
const SOUND_WORDS=[
  {id:"anya",hu:"anya",pr:"O-nyo",en:"mum"},
  {id:"kutya",hu:"kutya",pr:"KU-tyo",en:"dog"},
  {id:"zseb",hu:"zseb",pr:"zheb",en:"pocket"},
  {id:"sziv",hu:"szív",pr:"sív",en:"heart"},
  {id:"husz",hu:"húsz",pr:"hús",en:"twenty"},
  {id:"gyuru",hu:"gyűrű",pr:"DYŰ-rű",en:"ring"},
  {id:"vagy2",hu:"vágy",pr:"vády",en:"desire"},
  {id:"kor",hu:"kor",pr:"kor",en:"age"},
  {id:"kor2",hu:"kór",pr:"kór",en:"disease"},
  {id:"so",hu:"só",pr:"shó",en:"salt"},
  {id:"szo",hu:"szó",pr:"só",en:"word"},
  {id:"orul",hu:"örül",pr:"Ö-rül",en:"is glad"},
  {id:"orul2",hu:"őrül",pr:"Ő-rül",en:"goes mad"},
];
// `letter` is what is written, `guide` what our pronunciation guide writes for it. `word` is an id in WORDS or
// SOUND_WORDS. `wrong`: two wrong guides for that word. `vs`: two letters it could be taken for; without
// it the sound is only read, not spelled. `pair`: two real words that differ in one sound.
const SOUND_LESSONS=[
  { id:"sounds-1", title:"Letters that surprise you", sub:"Five you'd read wrongly in English", pair:["so", "szo"],
    sounds:[
      {id:"s",letter:"s",guide:"sh",tip:"Say sh, as in shoe. Before d or g it turns to zh, as in mosd.",word:"leves",wrong:["LE-ves", "LE-vez"],vs:["sz", "z"]},
      {id:"sz",letter:"sz",guide:"s",tip:"A plain s, as in sun.",word:"szemed",wrong:["SHE-med", "ZE-med"],vs:["s", "zs"]},
      {id:"cs",letter:"cs",guide:"ch",tip:"The ch in cheese.",word:"kacsa",wrong:["KO-ko", "KO-so"],vs:["c", "s"]},
      {id:"c",letter:"c",guide:"ts",tip:"The ts in cats. Never a k.",word:"cica",wrong:["KI-ko", "SI-so"],vs:["cs", "k"]},
      {id:"j",letter:"j",guide:"y",tip:"The y in yes. The letters ly sound exactly the same.",word:"jo",wrong:["dzhó", "hó"],vs:["gy", "h"]},
    ] },
  { id:"sounds-2", title:"Gy, ny, ty, zs and r", sub:"Two letters, one sound",
    sounds:[
      {id:"gy",letter:"gy",guide:"dy",tip:"Say d with the middle of your tongue against the roof of your mouth. Like a careful due, never the j in juice.",word:"gyere",wrong:["GE-re", "DZHE-re"],vs:["g", "d"]},
      {id:"ny",letter:"ny",guide:"ny",tip:"The ny in canyon.",word:"anya",wrong:["O-no", "AN-ya"],vs:["n", "m"]},
      {id:"ty",letter:"ty",guide:"ty",tip:"The same tongue position as gy, but saying t. Like a careful tune, never the ch in chew.",word:"kutya",wrong:["KU-to", "KU-cho"],vs:["t", "cs"]},
      {id:"zs",letter:"zs",guide:"zh",tip:"The s in treasure.",word:"zseb",wrong:["zeb", "sheb"],vs:["z", "s"]},
      {id:"r",letter:"r",guide:"r",tip:"Tap it once with the tip of your tongue. Never swallow it, even at the end of a word.",word:"ceruzad",wrong:["KE-ru-zád", "SE-ru-zád"],vs:["l", "d"]},
    ] },
  { id:"sounds-3", title:"A or á, e or é", sub:"Here the accent changes the sound itself", pair:["vagy", "vagy2"],
    sounds:[
      {id:"a",letter:"a",guide:"o",tip:"Short and dark, close to the o in hot in British English.",word:"labda",wrong:["LÁB-dá", "LEB-de"],vs:["á", "e"]},
      {id:"aa",letter:"á",guide:"á",tip:"Long and wide open: the a in father, but brighter and further forward.",word:"taskad",wrong:["TOSH-kod", "TÁS-kád"],vs:["a", "é"]},
      {id:"e",letter:"e",guide:"e",tip:"Short, the e in bed.",word:"meleg",wrong:["MÉ-lég", "MI-lig"],vs:["é", "i"]},
      {id:"ee",letter:"é",guide:"é",tip:"Long, close to the ay in day, but hold it steady.",word:"kerek",wrong:["KE-rek", "KI-rek"],vs:["e", "á"]},
    ] },
  { id:"sounds-4", title:"Ö, ő, ü and ű", sub:"Vowels you say with round lips", pair:["orul", "orul2"],
    sounds:[
      {id:"oe",letter:"ö",guide:"ö",tip:"Say é, keep it short, and round your lips as if to whistle.",word:"oltozz",wrong:["OL-tozz fel", "EL-tezz fel"],vs:["o", "e"]},
      {id:"ooe",letter:"ő",guide:"ő",tip:"The same as ö, held for longer.",word:"cipod",wrong:["TSI-pod", "KI-pőd"],vs:["o", "é"]},
      {id:"ue",letter:"ü",guide:"ü",tip:"Say the ee in see, then round your lips.",word:"ugyes",wrong:["U-dyesh vody", "I-dyesh vody"],vs:["u", "i"]},
      {id:"uue",letter:"ű",guide:"ű",tip:"The same as ü, held for longer.",word:"gyuru",wrong:["GU-ru", "DYU-ru"],vs:["u", "í"]},
    ] },
  { id:"sounds-5", title:"Long, short and loud", sub:"Hold it, double it, start strong", pair:["kor", "kor2"],
    sounds:[
      {id:"oo",letter:"ó",guide:"ó",tip:"A pure aw with round lips, held long. It never slides like the English oh.",word:"kostold",wrong:["KÓS-told meg", "KO-told meg"],vs:["á", "ö"]},
      {id:"ii",letter:"í",guide:"í",tip:"The ee in see, held.",word:"sziv",wrong:["shív", "zív"],vs:["é", "á"]},
      {id:"uu",letter:"ú",guide:"ú",tip:"The oo in pool, with your lips tightly rounded, held long.",word:"husz",wrong:["húsh", "hosz"],vs:["ó", "ü"]},
      {id:"double",letter:"nn, tt",guide:"",tip:"A doubled letter is held for longer: en-ni, not e-ni.",word:"enni",wrong:["E-ni", "EN-yi"]},
      {id:"stress",letter:"Stress",guide:"",tip:"Lean on the first part of every word, however long it is. The guide shows it in capitals.",word:"takarozz",wrong:["to-ko-RÓZZ be", "to-KO-rózz be"]},
    ] },
];
// A step is ["s", sound lesson id], ["w", word lesson id] or ["m", moment id]. The order is a suggestion: nothing is locked.
const LEVELS=[
  { id:"sounds", title:"The sounds", sub:"Start here: how to read and say it",
    steps:[["s", "sounds-1"], ["s", "sounds-2"], ["s", "sounds-3"], ["s", "sounds-4"], ["s", "sounds-5"]] },
  { id:"first", title:"First words", sub:"Things, and where they are",
    steps:[["w","first-things"],["w","here-where"],["w","come-on"]] },
  { id:"evening", title:"Evening at home", sub:"Come here, and here it is",
    steps:[["w","dinner-words"],["m","dinner"],["w","bed-words"],["m","bed-in"],["w","bath-words"],["m","bath-in"]] },
  { id:"things", title:"Your things", sub:"Shoes, coats and lost pencils",
    steps:[["w","your-things"],["w","dress-words"],["m","dress-up"],["w","door-words"],["m","out-door"],["w","homework-words"],["m","homework"]] },
  { id:"talk", title:"Whole sentences", sub:"Saying what you mean",
    steps:[["w","i-and-you"],["w","park-words"],["m","park-home"],["w","hide-words"],["m","hide-seek"]] },
];

// ─── UTILITIES ─────────────────────────────────────────────────────────────
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
// Reorder so no two adjacent questions drill the same phrase. Greedy: repeatedly take the
// phrase with the most questions left, unless that is the phrase just placed, in which case
// take the runner-up. This succeeds whenever any arrangement can — i.e. unless one phrase
// holds more than half the slots, which is exactly the single-phrase Remedial case.
function separateAdjacent(qs){
  const key=q=>q.type==="match"?null:(q.phrase?.hu??null);
  const groups=new Map();
  for(const q of qs){const k=key(q);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q);}
  // `match` covers four phrases and reports only s[0], so it belongs to no phrase — hold
  // those aside as filler that can separate any pair.
  const free=groups.get(null)||[]; groups.delete(null);
  const out=[]; let prev=null;
  while(groups.size||free.length){
    let best=null;
    for(const [k,arr] of groups)
      if(k!==prev&&(best===null||arr.length>groups.get(best).length))best=k;
    if(best===null){
      if(free.length){out.push(free.pop());prev=null;continue;}
      best=groups.keys().next().value;   // only `prev` is left — unavoidable, and correct
    }                                    // for a Remedial pool of one phrase
    const arr=groups.get(best);
    out.push(arr.pop());
    if(!arr.length)groups.delete(best);
    prev=best;
  }
  return out;
}
function normalize(s,accentSensitive=false){
  const clean=s.replace(/[!?.,:;'"¡¿…]/g,"").toLowerCase().trim();
  if(accentSensitive)return clean;
  return clean.normalize("NFD").replace(/[̀-ͯ]/g,"");
}
function getPrevLesson(lesson){
  const sameBand=LESSONS.filter(l=>l.trackId===lesson.trackId&&l.band===lesson.band);
  if(lesson.seq>1)return sameBand.find(l=>l.seq===lesson.seq-1)||null;
  const bi=BANDS.indexOf(lesson.band);
  if(bi<=0)return null;
  const prevBandLessons=LESSONS.filter(l=>l.trackId===lesson.trackId&&l.band===BANDS[bi-1]);
  return prevBandLessons.sort((a,b)=>b.seq-a.seq)[0]||null;
}
// Inverse of getPrevLesson — the next lesson in the same track, crossing into the next
// band that actually has content when the current band runs out.
function getNextLesson(lesson){
  const sameBand=LESSONS.filter(l=>l.trackId===lesson.trackId&&l.band===lesson.band);
  const next=sameBand.find(l=>l.seq===lesson.seq+1);
  if(next)return next;
  const nb=getNextBand(lesson);                       // already skips empty bands
  if(!nb)return null;
  return getBandLessons(lesson.trackId,nb)[0]||null;   // getBandLessons sorts by seq
}
function isUnlocked(lesson,lessonScores){
  const prev=getPrevLesson(lesson);
  return prev===null||!!lessonScores[String(prev.id)]?.passed;
}
function getBandLessons(trackId,band){
  return LESSONS.filter(l=>l.trackId===trackId&&l.band===band).sort((a,b)=>a.seq-b.seq);
}
function isLastLessonOfBand(lesson){
  const bl=getBandLessons(lesson.trackId,lesson.band);
  return bl.length>0&&bl[bl.length-1].id===lesson.id;
}
function getNextBand(lesson){
  for(let i=BANDS.indexOf(lesson.band)+1;i<BANDS.length;i++){
    if(getBandLessons(lesson.trackId,BANDS[i]).length>0)return BANDS[i];
  }
  return null;
}
// Band Review pool: the band's phrases, hardest (most `wrong`) first.
function getBandReviewItems(trackId,band,phraseScores,count=5){
  const seen=new Set(),uniq=[];
  for(const p of getBandLessons(trackId,band).flatMap(l=>l.phrases)){
    if(!seen.has(p.hu)){seen.add(p.hu);uniq.push(p);}
  }
  return uniq.sort((a,b)=>(phraseScores[b.hu]?.wrong||0)-(phraseScores[a.hu]?.wrong||0)).slice(0,count);
}
function getBandTypes(trackId,band){
  const s=new Set();
  getBandLessons(trackId,band).forEach(l=>l.types.forEach(t=>s.add(t)));
  return [...s];
}

// ── Moments: schedule and lesson flow. All pure, so the validator can run them. ──
const BOX_DAYS=[1,3,7,16,35];
const TONIGHT_WAIT_MS=60*60*1000;      // don't ask "did you say it?" the minute the lesson ends
function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function addDays(iso,n){const [y,m,d]=iso.split("-").map(Number);return localDate(new Date(y,m-1,d+n));}
// The pictures a scene opens and closes on. Scenes name their own frames, so nothing here is fixed.
const firstFrame=m=>m.frames[0];
const lastFrame=m=>m.frames[m.frames.length-1];
function getMoment(id){return MOMENTS.find(m=>m.id===id)||null;}
function getLine(moment,id){return moment.lines.find(l=>l.id===id)||null;}
function sayLines(moment){return moment.lines.filter(l=>l.who==="parent");}
function lineKey(moment,line){return `${moment.id}.${line.id}`;}
// "Got it" climbs a box, but only when the line was due — replaying a lesson the same evening
// must not push it weeks away. "Nearly" always comes back tomorrow.
function scheduleLine(prev,gotIt,today){
  const p=prev||{box:0,due:today,said:0};
  if(!gotIt)return{...p,box:1,due:addDays(today,1)};
  if(p.box>0&&p.due>today)return p;
  const box=Math.min(p.box+1,BOX_DAYS.length);
  return{...p,box,due:addDays(today,BOX_DAYS[box-1])};
}
function getDueLines(stats,today=localDate(),max=2){
  return MOMENTS.flatMap(m=>sayLines(m).map(line=>({moment:m,line,rec:stats.lines[lineKey(m,line)]})))
    .filter(x=>x.rec&&x.rec.due<=today).sort((a,b)=>a.rec.due.localeCompare(b.rec.due)).slice(0,max);
}
function getPendingTonight(stats,now=Date.now()){
  for(const m of MOMENTS){
    const t=stats.moments[m.id]?.tonight, line=t&&getLine(m,t.line);
    if(line&&t.said===null&&now-t.at>=TONIGHT_WAIT_MS)return{moment:m,line};
  }
  return null;
}
function countSaid(stats){return Object.values(stats.lines).reduce((n,l)=>n+(l.said||0),0);}
// Lines of this scene said at home, counted from the saved line records.
function saidAtHome(stats,m){return sayLines(m).reduce((n,l)=>n+(stats.lines[lineKey(m,l)]?.said||0),0);}
// Home's suggestion. The hour narrows the scenes, and on weekends weekdaysOnly scenes drop out. Of those,
// the scene whose lines were said at home least recently wins, never-said first. Saved progress keeps no
// said-date, so "least recently" compares each scene's last run (moments[id].last), the only date kept per
// scene. Ties keep MOMENTS order, so there is always exactly one result.
function suggestMoment(stats,now=new Date()){
  const h=now.getHours(), weekend=now.getDay()===0||now.getDay()===6;
  const pool=MOMENTS.filter(m=>(m.hours||[]).some(([a,b])=>h>=a&&h<b)&&!(weekend&&m.weekdaysOnly));
  const rank=m=>[saidAtHome(stats,m)>0?1:0,stats.moments[m.id]?.last||""];
  return (pool.length?pool:MOMENTS).reduce((best,m)=>{
    const a=rank(m), b=rank(best);
    return a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1])?m:best;
  });
}
const lineTokens=hu=>hu.split(" ");
// Fills in the parts of a question that vary between runs. Tiles are plain lower-case words:
// a capital letter or a "!" would give away which comes first and last.
function makeQuestion(moment,spec){
  const line=getLine(moment,spec.line);
  if(spec.type==="make")return{...spec,tiles:shuffle([...lineTokens(normalize(line.hu,true)),line.decoy])};
  if(spec.type==="which")return{...spec,options:shuffle([line,...shuffle(sayLines(moment).filter(l=>l.id!==line.id)).slice(0,2)]).map(l=>l.id)};
  return{...spec};
}
function buildQueue(moment){return moment.build.map(b=>makeQuestion(moment,b));}
// `answer`: find → a spot name; which → a line id; make → the tiles, in order.
function checkAnswer(moment,q,answer){
  const line=getLine(moment,q.line);
  if(q.type==="find")return line.targets.includes(answer);
  if(q.type==="which")return answer===line.id;
  const said=normalize(answer.join(" "));
  return[line.hu,...(line.accept||[])].some(x=>normalize(x)===said);
}
const QUESTION_TYPES=["find","make","which"];
// A picture to ask a find question on: the line's own if it can be, always one that shows a right answer and something else.
function findFrame(moment,line){
  const seen=f=>Object.keys(moment.spots).filter(k=>(moment.spots[k].frames||moment.frames).includes(f));
  return[line.frame,...moment.frames].find(f=>{const s=seen(f);return s.length>1&&s.some(k=>line.targets.includes(k));})||line.frame;
}
function repeatQuestion(moment,lineId,avoid,extra={}){
  const line=getLine(moment,lineId);
  const type=shuffle(QUESTION_TYPES.filter(t=>!avoid.includes(t)))[0];
  return makeQuestion(moment,{type,line:lineId,frame:type==="find"?findFrame(moment,line):line.frame,...extra});
}
// Called with the queue AFTER the missed question `q`. The line returns once two others have been
// asked, never next to its own format, at most twice. A short queue is topped up with other lines,
// so the return is never immediate; those top-ups do not themselves come back.
function requeueMissed(moment,rest,q){
  const tries=q.tries||0;
  if(q.filler||tries>=2||rest.some(x=>x.tries&&x.line===q.line))return rest;
  const out=[...rest];
  const topUp=()=>{
    const prev=out[out.length-1]||q;
    const others=sayLines(moment).filter(l=>l.id!==q.line&&l.id!==prev.line);
    out.push(repeatQuestion(moment,shuffle(others)[0].id,[prev.type],{filler:true}));
  };
  while(out.length<2)topUp();
  // First gap from there whose neighbours are both about other lines and leave a format free.
  for(let i=2;;i++){
    if(i>out.length)topUp();
    const near=[out[i-1],out[i]].filter(Boolean);
    if(near.some(n=>n.line===q.line))continue;
    const free=QUESTION_TYPES.filter(t=>!near.some(n=>n.type===t));
    if(!free.length)continue;
    const type=free.find(t=>t!==q.type)||free[0];
    out.splice(i,0,repeatQuestion(moment,q.line,QUESTION_TYPES.filter(t=>t!==type),{tries:tries+1}));
    break;
  }
  return out;
}

// ── Path and progress. Pure, so the validator can run them. ──
const LEVEL_NAMES=["New","Learning","Sticking","Known"];
function boxLevel(rec){const b=rec?.box||0;return b===0?0:b<3?1:b<5?2:3;}
function getWord(id){return WORDS.find(w=>w.id===id)||null;}
function getSoundWord(id){return getWord(id)||SOUND_WORDS.find(w=>w.id===id)||null;}
function getSoundLesson(id){return SOUND_LESSONS.find(l=>l.id===id)||null;}
function getWordLesson(id){return WORD_LESSONS.find(l=>l.id===id)||null;}
// An ending is a Twist reply that ends the scene. Its id is "<child line>.<reply line>".
function sceneEndings(m){return m.twist.flatMap(ex=>ex.replies.filter(r=>r.end).map(r=>({id:`${ex.says}.${r.line}`,frame:r.frame,note:r.note})));}
function foundEndings(stats,m){const f=stats.moments[m.id]?.endings||[];return sceneEndings(m).filter(e=>f.includes(e.id));}
function lineLevels(stats,m){return sayLines(m).map(l=>boxLevel(stats.lines[lineKey(m,l)]));}
function isSceneComplete(stats,m){return lineLevels(stats,m).every(n=>n===3)&&foundEndings(stats,m).length===sceneEndings(m).length;}
// Stamps the date a scene becomes complete. Never removed, even if a line is forgotten later.
function stampComplete(stats,today=localDate()){
  const done=MOMENTS.filter(m=>!stats.moments[m.id]?.complete&&isSceneComplete(stats,m));
  if(!done.length)return stats;
  const moments={...stats.moments};
  done.forEach(m=>{moments[m.id]={...moments[m.id],complete:today};});
  return{...stats,moments};
}
function addDay(stats,today=localDate()){return stats.days.includes(today)?stats:{...stats,days:[...stats.days,today]};}
// Monday to Sunday of this week: was each day practised?
function weekDays(stats,today=localDate()){
  const [y,m,d]=today.split("-").map(Number), back=(new Date(y,m-1,d).getDay()+6)%7;
  return Array.from({length:7},(_,i)=>stats.days.includes(addDays(today,i-back)));
}
function getStep([kind,id]){const item=kind==="s"?getSoundLesson(id):kind==="w"?getWordLesson(id):getMoment(id);return{kind,id,item,title:item.title};}
function stepDone(stats,[kind,id]){return((kind==="m"?stats.moments:stats.wordLessons)[id]?.runs||0)>0;}
function levelDone(stats,level){return level.steps.filter(x=>stepDone(stats,x)).length;}
function nextStep(stats){for(const level of LEVELS)for(const x of level.steps)if(!stepDone(stats,x))return{level,...getStep(x)};return null;}
function levelOf(kind,id){return LEVELS.find(l=>l.steps.some(x=>x[0]===kind&&x[1]===id));}
// Everything due, lines and words together, oldest first.
function getDuePractice(stats,today=localDate(),max=8){
  const words=WORDS.map(word=>({kind:"word",word,rec:stats.words[word.id]})).filter(x=>x.rec&&x.rec.due<=today);
  const lines=getDueLines(stats,today,99).map(x=>({kind:"line",...x}));
  return[...lines,...words].sort((a,b)=>a.rec.due.localeCompare(b.rec.due)).slice(0,max);
}
// The played, unfinished scene with least left to do.
function closestToComplete(stats){
  return MOMENTS.filter(m=>stats.moments[m.id]?.runs>0&&!stats.moments[m.id].complete)
    .map(m=>({moment:m,lines:lineLevels(stats,m).filter(n=>n<3).length,endings:sceneEndings(m).length-foundEndings(stats,m).length}))
    .sort((a,b)=>(a.lines+a.endings)-(b.lines+b.endings))[0]||null;
}
// A word lesson as a list of steps: meet two words, hear them, repeat; then read them all; then phrases.
// `known` skips the meeting. Options come from this lesson first, then from words met earlier on the path.
function buildWordLesson(lesson,known=false){
  const ids=lesson.words, order=LEVELS.flatMap(l=>l.steps).filter(x=>x[0]==="w").map(x=>x[1]);
  const earlier=order.slice(0,order.indexOf(lesson.id)).flatMap(id=>getWordLesson(id).words);
  const options=id=>{
    const same=x=>x!==id&&getWord(x).en!==getWord(id).en&&getWord(x).hu!==getWord(id).hu;
    return shuffle([id,...[...shuffle(ids.filter(same)),...shuffle(earlier.filter(same))].slice(0,2)]);
  };
  const steps=[];
  if(!known)for(let i=0;i<ids.length;i+=2){
    const pair=ids.slice(i,i+2);
    pair.forEach(word=>steps.push({type:"meet",word}));
    shuffle(pair).forEach(word=>steps.push({type:"hear",word,options:options(word)}));
  }
  shuffle(ids).forEach(word=>steps.push({type:"pick",word,options:options(word)}));
  lesson.phrases.forEach(p=>{
    const own=plainTokens(p.hu);
    const extra=shuffle([...ids,...earlier].map(id=>getWord(id).hu).filter(h=>!h.includes(" ")&&!own.includes(h)))[0];
    steps.push({type:"phrase",phrase:p.id,tiles:shuffle(extra?[...own,extra]:own)});
  });
  return steps;
}
// A sound lesson as a list of steps: meet two sounds, fill in their letters by ear, repeat; then choose how
// each word is said; then hear one word of a pair, twice, and say which it was.
function buildSoundLesson(lesson,known=false){
  const steps=[], spell=x=>({type:"spell",sound:x.id,options:shuffle([x.letter,...x.vs])});
  if(!known)for(let i=0;i<lesson.sounds.length;i+=2){
    const two=lesson.sounds.slice(i,i+2);
    two.forEach(x=>steps.push({type:"meet",sound:x.id}));
    shuffle(two.filter(x=>x.vs)).forEach(x=>steps.push(spell(x)));
  }
  shuffle(lesson.sounds).forEach(x=>steps.push({type:"read",sound:x.id,options:shuffle([getSoundWord(x.word).pr,...x.wrong])}));
  if(lesson.pair)shuffle(lesson.pair).forEach(word=>steps.push({type:"pair",word,options:lesson.pair}));
  return steps;
}
// The example word cut around its letter: ["ka","cs","a"]. Null when there is no single letter to show.
function cutWord(sound){
  const hu=getSoundWord(sound.word).hu, i=sound.vs?hu.indexOf(sound.letter):-1;
  return i<0?null:[hu.slice(0,i),sound.letter,hu.slice(i+sound.letter.length)];
}
function plainTokens(hu){return hu.toLowerCase().replace(/[!?.,]/g,"").split(" ");}

// ── Reports: turning "something's wrong here" into two links. Pure, and no secret in the app.
// Phone, system version and browser name only, from the user agent.
function deviceInfo(ua){
  let phone="Unknown",ver="";
  const dev=ua.match(/(iPhone|iPad|iPod)/),ios=ua.match(/OS (\d+)[_.](\d+)/),and=ua.match(/Android (\d+(?:\.\d+)?)/);
  if(dev){phone=dev[1];if(ios)ver=`iOS ${ios[1]}.${ios[2]}`;}
  else if(and){phone="Android";ver=`Android ${and[1]}`;}
  else if(/Macintosh/.test(ua))phone="Mac";
  else if(/Windows/.test(ua))phone="Windows";
  else if(/Linux/.test(ua))phone="Linux";
  let browser="Unknown";
  if(/EdgA|EdgiOS|Edg\//.test(ua))browser="Edge";
  else if(/SamsungBrowser/.test(ua))browser="Samsung Internet";
  else if(/OPR\//.test(ua))browser="Opera";
  else if(/FxiOS|Firefox\//.test(ua))browser="Firefox";
  else if(/CriOS|Chrome\//.test(ua))browser="Chrome";
  else if(/Safari\//.test(ua)&&/Version\//.test(ua))browser="Safari";
  return {phone:ver?`${phone}, ${ver}`:phone,browser};
}

const REPORT_REPO="TomRook12/MagyarOtthon";
const REPORT_MAX=1000;   // keeps the links short enough even if every letter has an accent
const REPORT_KINDS=[
  {id:"bug",label:"Something's broken",gh:"bug"},
  {id:"hungarian",label:"Wrong Hungarian",gh:"wrong-translation"},
  {id:"idea",label:"Idea",gh:"suggestion"},
];
// `place` is a list of plain lines saying what was on screen. The rest is the build and the phone.
function reportContext(place,ua,installed){
  const d=deviceInfo(ua||"");
  return [...place,`Build: ${__BUILD_SHA__}, ${__BUILD_DATE__}`,`Phone: ${d.phone}, ${d.browser}${installed?", opened from the home screen":""}`];
}
function reportText({kind,text,context}){
  return [`${REPORT_KINDS.find(k=>k.id===kind).label}:`,text.trim(),"","Where it happened:",...context.map(l=>`- ${l}`)].join("\n");
}
function reportLinks(report){
  const kind=REPORT_KINDS.find(k=>k.id===report.kind);
  const enc=v=>encodeURIComponent(v.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g,""));   // half an emoji would throw
  const body=reportText(report), line=report.text.trim().replace(/\s+/g," ");
  const title=`[Feedback] ${kind.label}: ${line.length>60?`${line.slice(0,59)}…`:line}`;
  const prompt=`I found this while using the Magyar Otthon app. Please look into it, following CLAUDE.md.\n\n${body}`;
  return {
    claude:`https://claude.ai/code?prompt=${enc(prompt)}&repositories=${enc(REPORT_REPO)}`,
    github:`https://github.com/${REPORT_REPO}/issues/new?title=${enc(title)}&body=${enc(body)}&labels=${enc(kind.gh)}`,
  };
}

// ─── STATS HOOK ───────────────────────────────────────────────────────────
const STORAGE_KEY="magyar-otthon-stats-v3";
const DEFAULT_SETTINGS={autoPlayAudio:true};
function defaultStats(){return{lastActiveLessonId:null,lessonScores:{},phraseScores:{},moments:{},lines:{},words:{},wordLessons:{},days:[],report:null,settings:{...DEFAULT_SETTINGS}};}
function loadStats(){
  const base=defaultStats();
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    // Merge over defaults so objects saved before `settings` existed still load.
    if(raw){const p=JSON.parse(raw)||{};
      // A damaged part falls back to empty on its own, so the rest of the progress is kept.
      for(const k of["lessonScores","phraseScores","moments","lines","words","wordLessons","settings"])if(!p[k]||typeof p[k]!=="object"||Array.isArray(p[k]))p[k]={};
      p.days=(Array.isArray(p.days)?p.days:[]).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
      for(const k in p.moments){const m=p.moments[k];if(!m||typeof m!=="object")delete p.moments[k];else if(m.endings&&!Array.isArray(m.endings))delete m.endings;}
      if(typeof p.report?.text!=="string"||!Array.isArray(p.report.context)||!REPORT_KINDS.some(k=>k.id===p.report.kind))p.report=null;
      return{...base,...p,settings:{...DEFAULT_SETTINGS,...p.settings}};}
  }catch(e){}
  return base;
}
function saveStats(s){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(s));}catch(e){}}

function useStats(){
  const [stats,setStats]=useState(()=>loadStats());
  useEffect(()=>{saveStats(stats);},[stats]);

  const recordPhrase=useCallback((hu,correct)=>{
    const today=new Date().toISOString().slice(0,10);
    setStats(s=>{
      const prev=s.phraseScores[hu]||{right:0,wrong:0,lastSeen:today,lastCorrect:today};
      return{...s,phraseScores:{...s.phraseScores,[hu]:{
        right:prev.right+(correct?1:0),wrong:prev.wrong+(correct?0:1),
        lastSeen:today,lastCorrect:correct?today:prev.lastCorrect,
      }}};
    });
  },[]);

  const recordLesson=useCallback((id,score,total)=>{
    setStats(s=>{
      const prev=s.lessonScores[String(id)]||{best:0,attempts:0,passed:false,grammarSeen:false};
      const pct=Math.round(score/total*100);
      return{...s,lessonScores:{...s.lessonScores,[String(id)]:{
        ...prev,best:Math.max(prev.best,pct),attempts:prev.attempts+1,passed:prev.passed||pct>=80,
      }}};
    });
  },[]);

  const markGrammarSeen=useCallback((id)=>{
    setStats(s=>{
      const prev=s.lessonScores[String(id)]||{best:0,attempts:0,passed:false,grammarSeen:false};
      return{...s,lessonScores:{...s.lessonScores,[String(id)]:{...prev,grammarSeen:true}}};
    });
  },[]);

  // Remedial pass — flips `passed` without touching `best` or `attempts`.
  const markLessonPassed=useCallback((id)=>{
    setStats(s=>{
      const prev=s.lessonScores[String(id)]||{best:0,attempts:0,passed:false,grammarSeen:false};
      return{...s,lessonScores:{...s.lessonScores,[String(id)]:{...prev,passed:true}}};
    });
  },[]);

  const setLastActiveLesson=useCallback((id)=>{setStats(s=>({...s,lastActiveLessonId:id}));},[]);

  const setSetting=useCallback((key,value)=>{setStats(s=>({...s,settings:{...s.settings,[key]:value}}));},[]);

  // The report being written: {kind, text, context}, or null. Kept until cleared, so one written offline survives.
  const setReport=useCallback((report)=>{setStats(s=>({...s,report}));},[]);

  // Moments. `key` is lineKey(): progress hangs on ids, so correcting a phrase loses nothing.
  const markLine=useCallback((key,gotIt)=>{
    setStats(s=>stampComplete({...s,lines:{...s.lines,[key]:scheduleLine(s.lines[key],gotIt,localDate())}}));
  },[]);
  const finishMoment=useCallback((id,lineId)=>{
    setStats(s=>addDay({...s,moments:{...s.moments,[id]:{...s.moments[id],
      runs:(s.moments[id]?.runs||0)+1,last:localDate(),tonight:{line:lineId,at:Date.now(),said:null},
    }}}));
  },[]);
  // Saved the moment it is reached, so closing the scene afterwards does not lose it.
  const recordEnding=useCallback((id,endingId)=>{
    setStats(s=>{
      const found=s.moments[id]?.endings||[];
      if(found.includes(endingId))return s;
      return stampComplete({...s,moments:{...s.moments,[id]:{...s.moments[id],endings:[...found,endingId]}}});
    });
  },[]);
  const markWord=useCallback((id,gotIt)=>{
    setStats(s=>({...s,words:{...s.words,[id]:scheduleLine(s.words[id],gotIt,localDate())}}));
  },[]);
  const finishWordLesson=useCallback((id)=>{
    setStats(s=>addDay({...s,wordLessons:{...s.wordLessons,[id]:{runs:(s.wordLessons[id]?.runs||0)+1,last:localDate()}}}));
  },[]);
  const finishPractice=useCallback(()=>{setStats(s=>addDay(s));},[]);
  // "Not yet" is not a failure: it restarts the wait, so the question comes back next time.
  const answerTonight=useCallback((id,said)=>{
    setStats(s=>{
      const m=s.moments[id];if(!m?.tonight)return s;
      const key=`${id}.${m.tonight.line}`, prev=s.lines[key]||{box:0,due:localDate(),said:0};
      return{...s,
        moments:{...s.moments,[id]:{...m,tonight:said?{...m.tonight,said:true}:{...m.tonight,at:Date.now()}}},
        lines:said?{...s.lines,[key]:{...prev,said:(prev.said||0)+1}}:s.lines};
    });
  },[]);

  const getWeakItems=useCallback((phrases)=>{
    return phrases.filter(p=>{const sc=stats.phraseScores[p.hu];return sc&&sc.wrong>0&&sc.wrong>=sc.right;});
  },[stats]);

  return{stats,recordPhrase,recordLesson,markGrammarSeen,markLessonPassed,setLastActiveLesson,setSetting,setReport,getWeakItems,markLine,finishMoment,answerTonight,recordEnding,markWord,finishWordLesson,finishPractice};
}

// ─── QUESTION GENERATORS ──────────────────────────────────────────────────
function genTF(p,all){
  const others=all.filter(x=>x.en!==p.en);
  // No alternative translation to show → the only honest question is a true one.
  const t=others.length===0||Math.random()>0.5;
  const shown=t?p.en:shuffle(others)[0].en;
  return{type:"true_false",prompt:p.hu,promptPr:p.pr,shown,answer:t,phrase:p};
}
function genFill(p,all){
  const words=p.hu.replace(/[!?.,:;]/g,"").split(" ");
  if(words.length<2)return null;
  const gi=Math.floor(Math.random()*words.length);
  const answer=words[gi];
  const distractors=shuffle(all.flatMap(x=>x.hu.replace(/[!?.,:;]/g,"").split(" ")).filter(x=>x&&x!==answer)).slice(0,3);
  const options=shuffle([answer,...distractors.slice(0,3)]);
  return{type:"fill_pool",prompt:p.en,display:p.hu.replace(answer,"____"),answer,fullHu:p.hu,pr:p.pr,options,phrase:p};
}
function genMatch(phrases){
  const s=shuffle(phrases).slice(0,4);
  // Icons replace English only when the whole lesson is covered — a grid mixing pictures
  // and English words reads as a bug, not as a design.
  const useIcons=phrases.every(p=>p.icon);
  return{type:"match",pairs:s.map(p=>({hu:p.hu,en:p.en,icon:useIcons?p.icon:null})),phrase:s[0]};
}
function genReconstruct(p){
  const words=p.hu.split(" ");
  if(words.length<3||words.length>7)return null;
  const tiles=[];
  for(const w of words){const m=w.match(/^(.*?)([.,!?…]+)$/);if(m&&m[1]){tiles.push(m[1]);tiles.push(m[2]);}else tiles.push(w);}
  if(tiles.length<3)return null;
  return{type:"sentence_builder",en:p.en,tiles:shuffle([...tiles]),correctTiles:tiles,phrase:p};
}
function genPhraseList(p,all){
  const distractors=shuffle(all.filter(x=>x.hu!==p.hu)).slice(0,3).map(x=>x.hu);
  return{type:"phrase_list",prompt:p.hu,promptPr:p.pr,answer:p.hu,options:shuffle([p.hu,...distractors]),phrase:p};
}
function genTyped(p){
  return{type:"fill_typed",prompt:p.en,answer:p.hu,pr:p.pr,phrase:p};
}
function genPicturePick(p,all){
  if(!p.icon)return null;
  const others=all.filter(x=>x.icon&&x.icon!==p.icon);
  if(others.length<3)return null;           // fewer than 4 tiles is not a question
  const distractors=shuffle(others).slice(0,3);
  const options=shuffle([p,...distractors]).map(x=>({hu:x.hu,icon:x.icon}));
  return{type:"picture_pick",prompt:p.hu,promptPr:p.pr,answer:p.hu,options,phrase:p};
}

function generateQuestions(lesson,weakItems,huVoiceAvail,count=15,distractorPool=null){
  const all=lesson.phrases;
  // Questions come from `all`; wrong-answer options come from `dis`, which stays wide
  // even when `all` is a narrow Remedial or Band Review pool.
  const dis=distractorPool&&distractorPool.length>=4?distractorPool:all;
  let types=[...lesson.types];
  const earlyRung=lesson.rung<=4;

  // TTS fallback
  if(huVoiceAvail===false){
    types=types.filter(t=>t!=="true_false");
    if(!types.includes("phrase_list"))types.push("phrase_list");
  }
  // Rung-aware fill routing (defensive — authoring should match, but enforce here)
  if(earlyRung)types=types.map(t=>t==="fill_typed"?"fill_pool":t);

  let pool=[...all];
  if(weakItems.length>0)pool=[...pool,...weakItems,...weakItems];

  // Draw phrases without replacement, reshuffling each time the pool runs dry, so a
  // 6-phrase lesson covers all 6 before repeating any — random sampling was giving one
  // phrase five slots and another none.
  let bag=shuffle(pool),bi=0;
  const peekPhrase=()=>{if(bi>=bag.length){bag=shuffle(pool);bi=0;}return bag[bi];};

  let matchUsed=false;
  const gen=(type,p)=>{
    if(type==="match"){if(matchUsed||all.length<4)return null;matchUsed=true;return genMatch(all);}
    if(type==="phrase_list")return genPhraseList(p,dis);
    if(type==="fill_pool")return genFill(p,dis);
    if(type==="fill_typed")return genTyped(p);
    if(type==="sentence_builder")return genReconstruct(p);
    if(type==="true_false")return genTF(p,dis);
    if(type==="picture_pick")return genPicturePick(p,dis);
    return null;
  };

  // A generator that declines must not burn the phrase's turn. `match` declines every time
  // after its first use, so on a two-type lesson roughly half the draws are discarded — and
  // advancing the cursor on those was silently dropping phrases from the run entirely.
  const build=(type)=>{
    if(type==="match")return gen(type,null);   // genMatch chooses its own four phrases
    const q=gen(type,peekPhrase());
    if(q)bi++;                                 // commit only on a produced question
    return q;
  };

  const qs=[];
  for(const type of types){
    if(qs.length>=count)break;
    const q=build(type);
    if(q)qs.push(q);
  }
  let attempts=0;
  while(qs.length<count&&attempts<200){
    attempts++;
    const type=types[Math.floor(Math.random()*types.length)];
    const q=build(type);
    if(q)qs.push(q);
  }
  // Safety net: genPhraseList and genTyped never decline, so a lesson can always
  // produce questions even if every one of its declared types refused this pool.
  if(qs.length===0){
    const fallback=earlyRung?(x)=>genPhraseList(x,dis):genTyped;
    for(const x of pool.slice(0,count))qs.push(fallback(x));
  }
  return separateAdjacent(shuffle(qs)).slice(0,count);
}

// ─── STYLES ────────────────────────────────────────────────────────────────
// Sampled from the bath-time artwork (docs/specs/say-it-tonight-bath.md). Everything used for text
// meets 4.5:1 on `bg` and `card`; `mustard` and `line` are for fills and rules, never for text.
const C={bg:"#F6E8C6",card:"#FFF9EA",border:"#2B2724",line:"#DCCDA6",text:"#2B2724",sub:"#6B5A45",dim:"#6B5A45",white:"#FFFFFF",green:"#3B6B33",red:"#B8361D",amber:"#8A5208",teal:"#244E4A",mustard:"#E9AE34"};

// ─── ICONS ────────────────────────────────────────────────────────────────
// Inline SVG so the whole set ships in the JS bundle — there is no service worker, and
// image files would not be available offline. Each icon is a function of the track colour.
// Keys are concepts, not phrases: "a kád", "kád" and a future "kádban" all point at `kád`.
//
// This section must stay below the `// ─── STYLES` banner: `scripts/validate-curriculum.mjs`
// imports App.jsx by splitting on that exact string and evaluating only what comes before
// it (JSX-free). These icons are JSX and reference `C`, which is defined above this banner
// but below the split — an ICONS map placed above `// ─── STYLES` would throw `C is not
// defined` on import. Question generators may read `phrase.icon` (a plain string, above
// the split) but must never import or reference `ICONS`, `Icon`, or `C`.

// Body parts share one figure so the learner reads "which part of this person", not
// "what is this bean shape" — an isolated ear at 48px is unidentifiable.
const FIG = <g stroke={C.dim} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
  <circle cx="32" cy="15" r="8.5"/><path d="M32 24v3"/>
  <path d="M23 30a9 9 0 0 1 18 0v12H23z"/>
  <path d="M23 32l-8 10 3 4M41 32l8 10-3 4"/>
  <path d="M27 42v12M37 42v12"/><path d="M23 55h6M35 55h6"/>
</g>;
const ring = (x,y,r) => <circle cx={x} cy={y} r={r} stroke={C.amber} strokeWidth="2"
  strokeDasharray="3 3" fill="none" opacity="0.8"/>;

const ICONS = {
  // — lesson 1, objects —
  "kád": c => <><path d="M8 30h48v6a12 12 0 0 1-12 12H20A12 12 0 0 1 8 36z" fill={c} fillOpacity="0.28"/>
    <path d="M18 30V18a5 5 0 0 1 10 0v2"/><path d="M16 48l-3 7M48 48l3 7"/></>,
  "víz": c => <><path d="M32 8c9 12 15 19 15 27a15 15 0 0 1-30 0c0-8 6-15 15-27z" fill={c} fillOpacity="0.35"/>
    <path d="M25 38a7 7 0 0 0 5 6"/></>,
  "szappan": c => <><rect x="10" y="24" width="44" height="26" rx="9" fill={c} fillOpacity="0.28"/>
    <path d="M19 24c0-4 4-7 9-7"/><circle cx="44" cy="14" r="4"/><circle cx="34" cy="9" r="2.5"/></>,
  "sampon": c => <><rect x="18" y="24" width="26" height="32" rx="6" fill={c} fillOpacity="0.28"/>
    <path d="M27 24v-6h8v6"/><path d="M35 12h9a5 5 0 0 1 5 5v3"/><path d="M22 36h18" strokeOpacity="0.55"/></>,
  "törölköző": c => <><path d="M8 14h48"/>
    <path d="M18 14v34a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4V14z" fill={c} fillOpacity="0.28"/>
    <path d="M27 14v38M37 14v38" strokeOpacity="0.5"/></>,
  "kacsa": c => <><path d="M14 44c0-9 8-15 17-15h6a9 9 0 0 0 9-9 9 9 0 0 0-18 0c0 2 .6 3.6 1.6 5" fill={C.amber} fillOpacity="0.3"/>
    <path d="M14 44h30c-2 6-8 9-15 9s-13-3-15-9z" fill={C.amber} fillOpacity="0.3"/>
    <circle cx="41" cy="17" r="1.6" fill={C.text} stroke="none"/>
    <path d="M48 20l7 3-7 3z" fill={C.amber} fillOpacity="0.6"/></>,
  "csap": c => <><path d="M12 20h14v10H12z" fill={c} fillOpacity="0.28"/>
    <path d="M26 25h14a8 8 0 0 1 8 8v5"/><path d="M42 38h12"/>
    <path d="M48 44v3M48 52v3" strokeOpacity="0.6"/><path d="M19 20v-6h12"/></>,
  "buborék": c => <><circle cx="25" cy="36" r="14" fill={c} fillOpacity="0.28"/>
    <circle cx="45" cy="21" r="8" fill={c} fillOpacity="0.28"/>
    <circle cx="47" cy="43" r="5" fill={c} fillOpacity="0.28"/>
    <circle cx="20" cy="30" r="3" fill={C.text} stroke="none" opacity="0.8"/></>,

  // — lesson 2, body parts (drawn on FIG, highlighted in amber) —
  "haj": () => <>{FIG}<path d="M23.5 13a8.5 8.5 0 0 1 17 0c0-1-2-5-8.5-5S23.5 12 23.5 13z"
    fill={C.amber} stroke={C.amber} strokeWidth="2.5" strokeLinejoin="round"/>{ring(32,15,12.5)}</>,
  "fej": () => <>{FIG}<circle cx="32" cy="15" r="8.5" fill={C.amber} fillOpacity="0.45"
    stroke={C.amber} strokeWidth="2.5"/>{ring(32,15,12.5)}</>,
  "fül": () => <>{FIG}<path d="M40 12a3.5 4.5 0 0 1 0 7" fill="none" stroke={C.amber}
    strokeWidth="3" strokeLinecap="round"/>{ring(41,15,7)}</>,
  "arc": () => <>{FIG}<g stroke={C.amber} strokeWidth="2.2" strokeLinecap="round">
    <circle cx="29" cy="14" r="1.1" fill={C.amber}/><circle cx="35" cy="14" r="1.1" fill={C.amber}/>
    <path d="M29 18.5a4 4 0 0 0 6 0" fill="none"/></g>{ring(32,15,12.5)}</>,
  "has": () => <>{FIG}<circle cx="32" cy="36" r="5.5" fill={C.amber} fillOpacity="0.45"
    stroke={C.amber} strokeWidth="2.5"/>{ring(32,36,9.5)}</>,
  "kéz": () => <>{FIG}<path d="M15 42a4 4 0 0 0 8 0" fill={C.amber} fillOpacity="0.45"
    stroke={C.amber} strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M15 42v-4M19 42v-5M23 42v-4" stroke={C.amber} strokeWidth="2.5" strokeLinecap="round"/>{ring(19,41,9)}</>,
  "ujj": () => <>{FIG}<path d="M15 44a4 4 0 0 0 8 0" fill="none" stroke={C.dim} strokeWidth="2.5"/>
    <path d="M19 40V29" stroke={C.amber} strokeWidth="3.5" strokeLinecap="round"/>{ring(19,35,10)}</>,
  "láb": () => <>{FIG}<path d="M35 55h6" stroke={C.amber} strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M37 44v11" stroke={C.amber} strokeWidth="3" strokeLinecap="round"/>{ring(38,52,9)}</>,

  // — lesson 3, commands (pictograms; Állj! and Várj! are deliberately unalike) —
  "gyere": () => <><circle cx="24" cy="14" r="6"/><path d="M24 20v14M18 40l6-6 6 6M20 52l4-12M28 52l-4-12"/>
    <path d="M34 26c5-3 9-1 11 2"/><path d="M52 30l-8-4 1 8z" fill={C.amber} stroke="none"/>
    <path d="M44 34c3 3 7 4 10 3" stroke={C.amber} strokeOpacity="0.7"/></>,
  "ülj": () => <><circle cx="26" cy="13" r="6"/><path d="M26 19v13h14"/>
    <path d="M40 32v18M26 32v8h10"/><path d="M40 50h8M18 40h10v10"/><path d="M22 50v-6"/></>,
  "állj": () => <><path d="M22 34V20a3.5 3.5 0 0 1 7 0v10" fill={C.red} fillOpacity="0.22"/>
    <path d="M29 30V16a3.5 3.5 0 0 1 7 0v14" fill={C.red} fillOpacity="0.22"/>
    <path d="M36 30V19a3.5 3.5 0 0 1 7 0v11" fill={C.red} fillOpacity="0.22"/>
    <path d="M43 30v-8a3.5 3.5 0 0 1 7 0v20a12 12 0 0 1-12 12h-6a10 10 0 0 1-10-10V34" fill={C.red} fillOpacity="0.22"/></>,
  "várj": c => <><path d="M18 8h28M18 56h28"/>
    <path d="M22 8v6c0 8 10 12 10 18s-10 10-10 18v6" fill={c} fillOpacity="0.2"/>
    <path d="M42 8v6c0 8-10 12-10 18s10 10 10 18v6" fill={c} fillOpacity="0.2"/>
    <path d="M26 48c2-5 10-5 12 0z" fill={c} fillOpacity="0.55" stroke="none"/></>,
  "nézd": c => <><path d="M6 32s10-14 26-14 26 14 26 14-10 14-26 14S6 32 6 32z" fill={c} fillOpacity="0.18"/>
    <circle cx="32" cy="32" r="8" fill={c} fillOpacity="0.45"/>
    <circle cx="32" cy="32" r="3" fill={C.text} stroke="none"/></>,
  "csitt": c => <><circle cx="32" cy="30" r="20" fill={c} fillOpacity="0.14"/>
    <circle cx="24" cy="25" r="1.6" fill={C.text} stroke="none"/>
    <circle cx="40" cy="25" r="1.6" fill={C.text} stroke="none"/>
    <path d="M26 38h12"/><path d="M32 14v24" stroke={C.amber} strokeWidth="4"/></>,
};

function Icon({name, color, size = 48}) {
  const draw = ICONS[name];
  if (!draw) return null;                       // unknown key renders nothing, never crashes
  return <svg viewBox="0 0 64 64" width={size} height={size} fill="none" stroke={C.text}
    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{draw(color)}</svg>;
}

// ─── SPEECH UTILITY ──────────────────────────────────────────────────────
function speakHu(text,band="A1"){
  if(!window.speechSynthesis)return;
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang="hu-HU";
  const early=band==="A1"||band==="A2";
  u.rate=early?0.85:1.0;
  if(early){const vs=window.speechSynthesis.getVoices();const f=vs.find(v=>v.lang.startsWith("hu")&&/female|woman|nő/i.test(v.name));if(f)u.voice=f;}
  window.speechSynthesis.speak(u);
}
function SpeakBtn({text,band="A1",color,size=18}){
  return <button onClick={e=>{e.stopPropagation();speakHu(text,band);}} title="Hear pronunciation"
    style={{background:"none",border:"none",cursor:"pointer",fontSize:size,padding:"2px 4px",color:color||C.sub,lineHeight:1,flexShrink:0,minWidth:44,minHeight:44}}>🔊</button>;
}
function useHuVoiceAvailable(){
  const [avail,setAvail]=useState(null);
  useEffect(()=>{
    if(!window.speechSynthesis){setAvail(false);return;}
    const check=()=>{const vs=window.speechSynthesis.getVoices();if(!vs.length)return;setAvail(vs.some(v=>v.lang.startsWith("hu")));};
    check();window.speechSynthesis.addEventListener("voiceschanged",check);
    return()=>window.speechSynthesis.removeEventListener("voiceschanged",check);
  },[]);
  return avail;
}

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────
function Header({title,sub,onBack,right}){
  return <div style={{padding:"14px 16px 10px",display:"flex",alignItems:"center",gap:10,borderBottom:`1px solid ${C.line}`}}>
    {onBack&&<button onClick={onBack} style={{background:"none",border:"none",color:C.sub,fontSize:20,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44}}>←</button>}
    <div style={{flex:1}}>
      <div style={{fontSize:16,fontWeight:700,color:C.text}}>{title}</div>
      {sub&&<div style={{fontSize:12,color:C.sub}}>{sub}</div>}
    </div>
    {right}
  </div>;
}
function ReportBtn({onClick}){
  return <button onClick={onClick} style={{background:"none",border:"none",color:C.sub,fontSize:13,fontWeight:700,fontFamily:"inherit",cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44,flexShrink:0,textDecoration:"underline"}}>Report</button>;
}
function ProgressBar({pct,color}){
  return <div style={{width:"100%",height:4,background:C.line,borderRadius:2,overflow:"hidden"}}>
    <div style={{width:`${Math.min(100,pct)}%`,height:"100%",background:color,borderRadius:2,transition:"width 0.4s"}}/>
  </div>;
}

// ─── QUIZ ENGINE ──────────────────────────────────────────────────────────
// mode: "lesson" (15q, scored) | "remedial" (8q, pass flips parent lesson) | "review" (5q, advisory)
function QuizEngine({lesson,track,onFinish,statsApi,huVoiceAvail,mode="lesson",pool=null,onRemedial,onBandReview,onNextLesson,placeRef}){
  const count=mode==="remedial"?8:mode==="review"?5:15;
  const srcLesson=pool?{...lesson,phrases:pool}:lesson;
  // Remedial and Review pools are already weak by construction — no extra boosting.
  const weakItems=mode==="lesson"?statsApi.getWeakItems(lesson.phrases):[];
  const [qs]=useState(()=>generateQuestions(srcLesson,weakItems,huVoiceAvail,count,lesson.phrases));
  const [qi,setQi]=useState(0);
  const [score,setScore]=useState(0);
  const [ans,setAns]=useState(null);
  const [typed,setTyped]=useState("");
  const [ms,setMs]=useState({sel:null,matched:[],wrong:null});
  const [placed,setPlaced]=useState([]);
  const [missed,setMissed]=useState([]);

  const q=qs[qi];
  const total=qs.length;
  const color=track.color;
  const accentSensitive=!["A1","A2"].includes(lesson.band);

  const autoPlay=statsApi.stats.settings.autoPlayAudio;

  useEffect(()=>{if(mode!=="review")statsApi.setLastActiveLesson(lesson.id);},[]);
  useEffect(()=>{
    if(autoPlay&&(q.type==="true_false"||q.type==="phrase_list"||q.type==="picture_pick"))speakHu(q.prompt,lesson.band);
  },[qi]);
  useEffect(()=>{if(autoPlay&&ans!==null&&q.type==="fill_typed")speakHu(q.answer,lesson.band);},[ans]);

  // What a report should name: the question on screen, or the results.
  useEffect(()=>{
    if(!placeRef)return;
    placeRef.current=ans==="done"?"Results screen":`Question ${qi+1} of ${total}: ${q.type}${q.phrase?`, "${q.phrase.hu}" (${q.phrase.en})`:""}`;
    return()=>{placeRef.current=null;};
  },[qi,ans]);

  const matchItems=useMemo(()=>{
    if(q.type!=="match")return[];
    return[...shuffle(q.pairs.map(p=>({text:p.hu,lang:"hu",key:p.hu}))),...shuffle(q.pairs.map(p=>({text:p.en,lang:"en",key:p.hu,icon:p.icon})))];
  },[qi]);

  const advance=(correct)=>{if(q.phrase)statsApi.recordPhrase(q.phrase.hu,correct);if(correct)setScore(s=>s+1);else if(q.phrase)setMissed(m=>m.some(p=>p.hu===q.phrase.hu)?m:[...m,q.phrase]);};
  const goNext=()=>{
    if(qi<total-1){setQi(i=>i+1);setAns(null);setTyped("");setMs({sel:null,matched:[],wrong:null});setPlaced([]);}
    else{
      if(mode==="lesson")statsApi.recordLesson(lesson.id,score,total);
      else if(mode==="remedial"&&Math.round(score/total*100)>=80)statsApi.markLessonPassed(lesson.id);
      setAns("done");
    }
  };

  if(ans==="done"){
    const pct=Math.round(score/total*100);
    const passed=pct>=80;
    const review=mode==="review";
    const offerBandReview=mode==="lesson"&&passed&&isLastLessonOfBand(lesson)&&getNextBand(lesson);
    const offerRemedial=(mode==="lesson"||mode==="remedial")&&!passed&&missed.length>0;
    const justPassed=passed&&(mode==="lesson"||mode==="remedial");
    const nextLesson=justPassed?getNextLesson(lesson):null;
    const canGoNext=!!(nextLesson&&isUnlocked(nextLesson,statsApi.stats.lessonScores));
    const trackDone=justPassed&&!nextLesson;
    const headline=review
      ?"Review complete"
      :passed?(mode==="remedial"?"Remedial passed — lesson unlocked!":"Passed — next lesson unlocked!")
      :pct>=60?"Almost there!":"Keep going!";
    return <div style={{padding:"40px 20px 80px"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:52}}>{review?"🔁":passed?"🎉":pct>=60?"👏":"💪"}</div>
        <div style={{fontSize:30,fontWeight:900,color:C.text,marginTop:10}}>{score}/{total}</div>
        <div style={{fontSize:22,fontWeight:800,color:review?C.sub:passed?C.green:pct>=60?C.amber:C.red,marginTop:4}}>{pct}%</div>
        <div style={{fontSize:15,color:C.sub,marginTop:4}}>{headline}</div>
      </div>
      {missed.length>0&&<div style={{marginTop:28}}>
        <div style={{fontSize:11,fontWeight:800,color:C.sub,letterSpacing:0.5,textTransform:"uppercase",marginBottom:10}}>Missed</div>
        {missed.map(p=><div key={p.hu} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 14px",marginBottom:6,display:"flex",alignItems:"center",gap:12}}>
          <div style={{flex:1}}>
            <div lang="hu" style={{fontSize:15,fontWeight:700,color:C.text}}>{p.hu}</div>
            <div style={{fontSize:11,color:C.dim,fontStyle:"italic"}}>{p.pr}</div>
          </div>
          <div style={{fontSize:13,color:C.sub}}>{p.en}</div>
        </div>)}
      </div>}
      {offerRemedial&&<button onClick={()=>onRemedial&&onRemedial(missed)}
        style={{width:"100%",padding:"14px",borderRadius:14,background:color,border:"none",color:C.white,fontSize:15,fontWeight:800,cursor:"pointer",marginTop:24}}>
        {mode==="remedial"?"Try the Remedial again":"Try the Remedial"} · 8 questions
      </button>}
      {offerBandReview&&<button onClick={()=>onBandReview&&onBandReview(lesson)}
        style={{width:"100%",padding:"14px",borderRadius:14,background:color,border:"none",color:C.white,fontSize:15,fontWeight:800,cursor:"pointer",marginTop:24}}>
        Review {lesson.band} before moving on →
      </button>}
      {/* Primary once passed — unless a Band Review is being offered, which stays primary
          and pushes this into the secondary style beneath it. */}
      {canGoNext&&<button onClick={()=>onNextLesson&&onNextLesson(nextLesson)}
        style={offerBandReview
          ?{width:"100%",padding:"13px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer",marginTop:10}
          :{width:"100%",padding:"14px",borderRadius:14,background:color,border:"none",color:C.white,fontSize:15,fontWeight:800,cursor:"pointer",marginTop:24}}>
        Next lesson → {nextLesson.title}
        <span style={{display:"block",fontSize:11,fontWeight:600,marginTop:2}}>{BAND_LABELS[nextLesson.band]}</span>
      </button>}
      {trackDone&&<div style={{textAlign:"center",fontSize:14,fontWeight:700,color:C.sub,marginTop:24}}>
        🏆 {track.title} complete — every lesson passed.
      </div>}
      <div style={{display:"flex",gap:10,marginTop:offerRemedial||offerBandReview||canGoNext||trackDone?10:24}}>
        <button onClick={onFinish} style={{flex:1,padding:"13px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer"}}>Back to lessons</button>
        {mode==="lesson"&&<button onClick={()=>{setQi(0);setScore(0);setAns(null);setTyped("");setPlaced([]);setMs({sel:null,matched:[],wrong:null});setMissed([]);}}
          style={{flex:1,padding:"13px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer"}}>Retry</button>}
      </div>
    </div>;
  }

  const label={true_false:"True or false?",phrase_list:"What did you hear?",fill_pool:"Fill the gap",fill_typed:"Type in Hungarian",match:"Match pairs",sentence_builder:"Put in order",picture_pick:"Pick the picture"}[q.type]||"";

  const mcBtn=(opt,i,isAns,isSel)=>{
    let st=null;if(ans!==null){if(isAns)st="correct";else if(isSel)st="wrong";}
    return <button key={i} lang="hu" disabled={ans!==null} onClick={()=>{setAns(opt);advance(isAns);}}
      style={{width:"100%",padding:"13px 15px",borderRadius:12,border:`2px solid ${st==="correct"?C.green:st==="wrong"?C.red:C.border}`,background:st==="correct"?`${C.green}12`:st==="wrong"?`${C.red}12`:C.card,color:st==="correct"?C.green:st==="wrong"?C.red:C.text,fontSize:15,fontWeight:600,cursor:ans?"default":"pointer",marginBottom:6,textAlign:"left"}}>{opt}</button>;
  };

  const typeCheck=()=>{
    const c=normalize(typed,accentSensitive)===normalize(q.answer,accentSensitive);
    setAns(c?"correct":"wrong");advance(c);
  };

  return <div style={{padding:"14px 16px 80px"}}>
    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.sub,marginBottom:5}}>
      <span>{qi+1}/{total}</span>
      <span style={{background:`${color}18`,color,padding:"2px 8px",borderRadius:8,fontWeight:700,fontSize:11}}>{label}</span>
    </div>
    <ProgressBar pct={(qi/total)*100} color={color}/>
    <div style={{marginTop:18}}>

    {q.type==="phrase_list"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",marginBottom:10}}>What did you hear?</div>
      <div style={{textAlign:"center",marginBottom:16}}>
        <SpeakBtn text={q.prompt} band={lesson.band} color={color} size={28}/>
        <div style={{fontSize:11,color:C.dim,marginTop:4,fontStyle:"italic"}}>{q.promptPr}</div>
      </div>
      {q.options.map((o,i)=>mcBtn(o,i,o===q.answer,o===ans))}
    </div>}

    {q.type==="picture_pick"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",marginBottom:10}}>Which one is it?</div>
      <div style={{textAlign:"center",marginBottom:16}}>
        <SpeakBtn text={q.prompt} band={lesson.band} color={color} size={28}/>
        <div style={{fontSize:11,color:C.dim,marginTop:4,fontStyle:"italic"}}>{q.promptPr}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        {q.options.map((o,i)=>{let st=null;if(ans!==null){if(o.hu===q.answer)st="correct";else if(o.hu===ans)st="wrong";}
          return <button key={i} disabled={ans!==null} onClick={()=>{setAns(o.hu);advance(o.hu===q.answer);}}
            style={{padding:"14px 8px",borderRadius:12,border:`2px solid ${st==="correct"?C.green:st==="wrong"?C.red:C.border}`,background:st==="correct"?`${C.green}12`:st==="wrong"?`${C.red}12`:C.card,color:st==="correct"?C.green:st==="wrong"?C.red:C.text,cursor:ans?"default":"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:6,minHeight:44}}>
            <Icon name={o.icon} color={color} size={60}/>
            <span lang="hu" style={{fontSize:14,fontWeight:700}}>{o.hu}</span>
          </button>;})}
      </div>
    </div>}

    {q.type==="true_false"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",marginBottom:6}}>Does this Hungarian:</div>
      {q.phrase.icon&&<div style={{textAlign:"center",marginBottom:4}}><Icon name={q.phrase.icon} color={color} size={40}/></div>}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
        <div lang="hu" style={{fontSize:19,fontWeight:800,color:C.text}}>{q.prompt}</div>
        <SpeakBtn text={q.prompt} band={lesson.band} color={color}/>
      </div>
      <div style={{fontSize:12,color:C.dim,textAlign:"center",fontStyle:"italic",marginBottom:6}}>{q.promptPr}</div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",marginBottom:3}}>mean:</div>
      <div style={{fontSize:17,fontWeight:700,color:C.sub,textAlign:"center",marginBottom:16}}>"{q.shown}"</div>
      <div style={{display:"flex",gap:8}}>
        {[true,false].map(v=>{let st=null;if(ans!==null){if(v===q.answer)st="correct";else if(v===ans)st="wrong";}
          return <button key={String(v)} disabled={ans!==null} onClick={()=>{setAns(v);advance(v===q.answer);}}
            style={{flex:1,padding:"14px",borderRadius:14,border:`2px solid ${st==="correct"?C.green:st==="wrong"?C.red:C.border}`,background:st==="correct"?`${C.green}12`:st==="wrong"?`${C.red}12`:C.card,color:st==="correct"?C.green:st==="wrong"?C.red:C.text,fontSize:17,fontWeight:800,cursor:ans?"default":"pointer"}}>{v?"True ✓":"False ✗"}</button>;})}
      </div>
    </div>}

    {q.type==="fill_pool"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center"}}>Fill the missing word:</div>
      {q.phrase.icon&&<div style={{textAlign:"center",marginTop:6}}><Icon name={q.phrase.icon} color={color} size={40}/></div>}
      <div style={{fontSize:12,color:C.dim,textAlign:"center",margin:"6px 0"}}>{q.prompt}</div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,margin:"10px 0 18px"}}>
        <div lang="hu" style={{fontSize:19,fontWeight:800,color:C.text}}>{q.display}</div>
        <SpeakBtn text={q.phrase.hu} band={lesson.band} color={color}/>
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",marginBottom:10}}>
        {q.options.map((opt,i)=>{let st=null;if(ans!==null){if(opt===q.answer)st="correct";else if(opt===ans)st="wrong";}
          return <button key={i} lang="hu" disabled={ans!==null} onClick={()=>{setAns(opt);advance(opt===q.answer);}}
            style={{padding:"10px 16px",borderRadius:12,border:`2px solid ${st==="correct"?C.green:st==="wrong"?C.red:C.border}`,background:st==="correct"?`${C.green}12`:st==="wrong"?`${C.red}12`:C.card,color:st==="correct"?C.green:st==="wrong"?C.red:C.text,fontSize:15,fontWeight:700,cursor:ans?"default":"pointer"}}>{opt}</button>;})}
      </div>
      {ans!==null&&<div lang="hu" style={{textAlign:"center",fontSize:13,fontWeight:600,color:ans===q.answer?C.green:C.red}}>{ans===q.answer?`✓ ${q.fullHu}`:`✗ ${q.answer} — ${q.fullHu}`}</div>}
    </div>}

    {q.type==="fill_typed"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center"}}>Type in Hungarian:</div>
      <div style={{fontSize:21,fontWeight:800,color:C.text,textAlign:"center",margin:"10px 0 18px"}}>{q.prompt}</div>
      <input value={typed} onChange={e=>setTyped(e.target.value)} disabled={ans!==null} placeholder="Type here..."
        style={{width:"100%",padding:"13px 15px",borderRadius:12,border:`2px solid ${ans===null?C.border:ans==="correct"?C.green:C.red}`,background:C.card,color:C.text,fontSize:16,fontWeight:600,outline:"none",boxSizing:"border-box"}}
        onKeyDown={e=>{if(e.key==="Enter"&&!ans&&typed.trim())typeCheck();}}/>
      {!ans&&typed.trim()&&<button onClick={typeCheck} style={{width:"100%",padding:"12px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer",marginTop:8}}>Check</button>}
      {ans!==null&&<div style={{textAlign:"center",marginTop:10,fontSize:13,fontWeight:600,color:ans==="correct"?C.green:C.red}}><span lang="hu">{ans==="correct"?`✓ ${q.answer}`:`✗ ${q.answer}`}</span>{q.pr&&` — ${q.pr}`}</div>}
    </div>}

    {q.type==="match"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center",marginBottom:14}}>Match Hungarian ↔ English</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>
        {matchItems.map((item,i)=>{
          const matched=ms.matched.includes(item.key+item.lang);const sel=ms.sel&&ms.sel.text===item.text;const wr=ms.wrong===item.text;
          return <button key={i} disabled={matched} onClick={()=>{
            if(item.lang==="hu")speakHu(item.text,lesson.band);
            if(matched)return;if(!ms.sel){setMs({...ms,sel:item,wrong:null});return;}
            if(ms.sel.lang===item.lang){setMs({...ms,sel:item,wrong:null});return;}
            const pair=q.pairs.find(p=>(p.hu===ms.sel.text&&p.en===item.text)||(p.en===ms.sel.text&&p.hu===item.text));
            if(pair){const nm=[...ms.matched,pair.hu+"hu",pair.hu+"en"];setMs({sel:null,matched:nm,wrong:null});
              if(nm.length===q.pairs.length*2){q.pairs.forEach(p=>statsApi.recordPhrase(p.hu,true));setScore(s=>s+1);setAns("match_done");}}
            else{setMs({...ms,sel:null,wrong:item.text});setTimeout(()=>setMs(m=>({...m,wrong:null})),600);}
          }} lang={item.lang==="hu"?"hu":undefined} aria-label={item.icon?item.text:undefined} style={{padding:"12px 8px",borderRadius:11,border:`2px solid ${matched?C.green:sel?color:wr?C.red:C.border}`,background:matched?`${C.green}10`:sel?`${color}10`:wr?`${C.red}10`:C.card,color:matched?C.green:C.text,fontSize:13,fontWeight:600,cursor:matched?"default":"pointer",opacity:matched?0.4:1,textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center"}}>{item.icon?<Icon name={item.icon} color={color} size={38}/>:item.text}</button>;
        })}
      </div>
    </div>}

    {q.type==="sentence_builder"&&<div>
      <div style={{fontSize:13,color:C.sub,textAlign:"center"}}>Put the words in order:</div>
      <div style={{fontSize:15,fontWeight:700,color:C.text,textAlign:"center",margin:"8px 0 14px"}}>{q.en}</div>
      <div style={{minHeight:44,padding:"8px",borderRadius:11,border:`2px solid ${ans!==null?(ans==="sb_correct"?C.green:C.red):color+"60"}`,background:C.card,display:"flex",flexWrap:"wrap",gap:6,marginBottom:10,alignItems:"center"}}>
        {placed.length===0?<span style={{fontSize:12,color:C.dim,padding:"2px 4px"}}>tap tiles below to build the sentence</span>:
          placed.map((ti,pos)=><button key={pos} disabled={ans!==null} onClick={()=>setPlaced(p=>p.filter((_,j)=>j!==pos))}
            lang="hu" style={{padding:"6px 10px",minHeight:44,borderRadius:8,border:`1.5px solid ${color}60`,background:`${color}15`,color:C.text,fontSize:14,fontWeight:700,cursor:ans?"default":"pointer"}}>{q.tiles[ti]}</button>)}
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>
        {q.tiles.map((tile,ti)=>placed.includes(ti)?null:
          <button key={ti} lang="hu" disabled={ans!==null} onClick={()=>setPlaced(p=>[...p,ti])}
            style={{padding:"6px 10px",minHeight:44,borderRadius:8,border:`1.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:14,fontWeight:700,cursor:ans?"default":"pointer"}}>{tile}</button>)}
      </div>
      {ans===null&&placed.length===q.tiles.length&&<button onClick={()=>{
        const correct=JSON.stringify(placed.map(i=>q.tiles[i]))===JSON.stringify(q.correctTiles);
        advance(correct);setAns(correct?"sb_correct":"sb_wrong");speakHu(q.phrase.hu,lesson.band);
      }} style={{width:"100%",padding:"12px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer"}}>Check</button>}
      {ans!==null&&<div style={{textAlign:"center",fontSize:13,fontWeight:600,color:ans==="sb_correct"?C.green:C.red,marginBottom:6}}>{ans==="sb_correct"?"✓ Correct!":<span lang="hu">{"✗ "+q.correctTiles.join(" ")}</span>}</div>}
    </div>}

    </div>
    {ans!==null&&ans!=="done"&&<button onClick={goNext}
      style={{width:"100%",padding:"14px",borderRadius:14,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:15,fontWeight:700,cursor:"pointer",marginTop:16}}>{qi<total-1?"Next →":"Finish"}</button>}
  </div>;
}

// ─── MOMENT PLAYER ────────────────────────────────────────────────────────
// Shared audio: one element, so a new tap always replaces the last clip.
const B=import.meta.env.BASE_URL;
let sharedAudio=null;
let audioRun=0;            // bumped on every play and stop, so a superseded clip can never speak or chain
function stopAudio(){
  audioRun++;
  if(sharedAudio)sharedAudio.pause();
  if(window.speechSynthesis)window.speechSynthesis.cancel();
}
// Plays the clip. If it can't, the phone's Hungarian voice says it and `onFail` is told.
// `onEnd` runs once when the line is over, however it was played.
function playLine(moment,line,{onEnd,onFail}={}){
  stopAudio();
  const run=audioRun;
  const once=fn=>{let done=false;return()=>{if(done||run!==audioRun)return;done=true;fn();};};
  const fallback=once(()=>{speakHu(line.hu);onFail?.();if(onEnd)setTimeout(once(onEnd),1600);});
  if(line.noClip){fallback();return;} // no recording that says the words clearly: use the phone's voice
  if(!sharedAudio)sharedAudio=new Audio();
  const a=sharedAudio;
  a.onended=once(()=>onEnd?.());
  a.onerror=fallback;
  a.src=`${B}audio/${moment.audio}/${line.id}.mp3`;
  a.play()?.catch(fallback);
}
const spotBox=s=>({left:`${s.x*100}%`,top:`${s.y*100}%`,width:`${s.w*100}%`,height:`${s.h*100}%`});
const iconBtn={width:44,height:44,minWidth:44,border:"none",background:"none",color:C.text,fontSize:22,cursor:"pointer",flexShrink:0,padding:0,fontFamily:"inherit"};
const bigBtn=(kind="card",disabled=false)=>({width:"100%",minHeight:52,padding:"10px 16px",borderRadius:14,fontSize:17,fontWeight:700,fontFamily:"inherit",cursor:disabled?"default":"pointer",opacity:disabled?0.45:1,
  border:kind==="card"?`2.5px solid ${C.border}`:"2.5px solid transparent",
  background:{primary:C.red,teal:C.teal,card:C.card,mustard:C.mustard}[kind],
  color:kind==="primary"||kind==="teal"?C.white:C.text});

function PlayBtn({onClick,label="Play",size=56}){
  return <button aria-label={label} onClick={onClick} style={{width:size,height:size,minWidth:44,minHeight:44,borderRadius:"50%",border:`2.5px solid ${C.border}`,background:C.mustard,color:C.text,fontSize:size*0.34,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>▶</button>;
}
// ── Words and levels: shared by the word lessons, Home and the progress page.
const LEVEL_COLOURS=[C.line,C.mustard,C.amber,C.teal];
function LevelBar({level}){
  return <span role="img" aria-label={LEVEL_NAMES[level]} style={{display:"inline-flex",gap:3,width:60,flexShrink:0}}>
    {[1,2,3].map(i=><span key={i} style={{flex:1,height:9,borderRadius:3,background:i<=level?LEVEL_COLOURS[level]:C.line,border:`1px solid ${C.sub}`,boxSizing:"border-box"}}/>)}
  </span>;
}
// A square crop of a scene picture, centred on the word's thing, with a little room around it.
function WordPic({word,style}){
  if(!word.pic)return null;
  const [id,frame,spot]=word.pic, m=getMoment(id), s=m.spots[spot], W=1080, H=1000;
  const side=Math.min(Math.max(s.w*W,s.h*H)*1.2,H);
  const x=Math.max(0,Math.min((s.x+s.w/2)*W-side/2,W-side)), y=Math.max(0,Math.min((s.y+s.h/2)*H-side/2,H-side));
  return <div aria-hidden style={{position:"relative",overflow:"hidden",aspectRatio:"1",borderRadius:14,background:C.line,...style}}>
    <img src={`${B}art/${m.art}/${frame}.webp`} alt="" draggable={false} style={{position:"absolute",width:`${W/side*100}%`,maxWidth:"none",left:`${-x/side*100}%`,top:`${-y/side*100}%`}}/>
  </div>;
}
// Buttons share one place on screen, so a double tap would land on the next screen's button.
// Wraps a handler so that it ignores taps in the first 400 ms after its screen appears.
function useSettled(){
  const at=useRef(Date.now());
  return fn=>(...a)=>{if(Date.now()-at.current>=400)fn(...a);};
}
function playWord(word,opts){playLine({audio:"words"},word,opts);}
function playPhrase(p,opts){p.clip?playLine({audio:p.clip[0]},{id:p.clip[1],hu:p.hu},opts):playLine({audio:"words"},p,opts);}

// The conversation sits under the picture, never over it: the child on the left, the parent on the right.
// Its room is always reserved (TALK_H), so the controls below never move when a line appears.
const TALK_H=90, TALK_BARE=70;   // with labels / without (the tail needs 8px above the card)
function Talk({child,parent,labels=true}){
  const card=(left,text)=><div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",alignItems:left?"flex-start":"flex-end",gap:10,paddingTop:labels?0:8}}>
    {labels&&<div style={{fontSize:13,fontWeight:700,color:C.sub}}>{left?"Your child":"You"}</div>}
    {text&&<div lang="hu" style={{position:"relative",maxWidth:"100%",boxSizing:"border-box",background:C.card,border:`2.5px solid ${C.border}`,borderRadius:14,padding:"6px 10px",fontSize:18,fontWeight:700,color:C.text,lineHeight:1.25}}>
      {text}
      <span aria-hidden style={{position:"absolute",top:-8,[left?"left":"right"]:16,width:12,height:12,background:C.card,borderLeft:`2.5px solid ${C.border}`,borderTop:`2.5px solid ${C.border}`,transform:"rotate(45deg)"}}/>
    </div>}
  </div>;
  return <div aria-live="polite" style={{display:"flex",gap:10,alignItems:"flex-start",height:labels?TALK_H:TALK_BARE,flexShrink:0}}>
    {card(true,child)}{card(false,parent)}
  </div>;
}
function Stage({moment,frame,targets=[],onSpot}){
  const reduce=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The red ring: the first right answer that is in the picture shown; none if no target is.
  const ringed=targets.find(k=>moment.spots[k]&&(!moment.spots[k].frames||moment.spots[k].frames.includes(frame)));
  return <div style={{position:"relative",width:"min(100%, max(230px, 100dvh - 390px))",margin:"0 auto",aspectRatio:"1080 / 1000",flexShrink:0,overflow:"hidden",background:C.bg}}>
    {moment.frames.map(f=>{const on=f===frame;return <img key={f} src={`${B}art/${moment.art}/${f}.webp`} alt={on?moment.alt?.[f]||"":""} aria-hidden={!on} draggable={false}
      style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",opacity:on?1:0,transition:reduce?"none":"opacity 200ms ease"}}/>;})}
    {ringed&&<div aria-hidden style={{position:"absolute",pointerEvents:"none",boxSizing:"content-box",padding:6,margin:-9,border:`3px solid ${C.red}`,boxShadow:`0 0 0 2px ${C.white}, inset 0 0 0 2px ${C.white}`,borderRadius:"50%",...spotBox(moment.spots[ringed])}}/>}
    {onSpot&&Object.keys(moment.spots).filter(k=>(moment.spots[k].frames||moment.frames).includes(frame)).map(k=>
      <button key={k} aria-label={k} onClick={()=>onSpot(k)} style={{position:"absolute",background:"transparent",border:"none",padding:0,cursor:"pointer",minWidth:44,minHeight:44,...spotBox(moment.spots[k])}}/>)}
  </div>;
}
// Every step sits in this frame: progress row, stage, controls, and the main button at the bottom.
// `at` says what is on screen beyond the step, for a report: usually the line's key.
function LessonFrame({ctx,at,stage,footer,children}){
  return <div style={{height:"100dvh",background:C.bg,display:"flex",justifyContent:"center"}}>
    <div style={{width:"100%",maxWidth:480,height:"100%",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",flexShrink:0}}>
        <button aria-label="Close lesson" onClick={ctx.onExit} style={iconBtn}>✕</button>
        <div role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={6} aria-valuenow={ctx.filled} style={{flex:1,display:"flex",gap:4}}>
          {[0,1,2,3,4,5].map(i=><div key={i} style={{flex:1,height:6,borderRadius:3,background:i<ctx.filled?C.teal:C.line}}/>)}
        </div>
        <ReportBtn onClick={()=>ctx.onReport(at)}/>
      </div>
      {stage}
      <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column",gap:10,padding:"12px 16px 0",overflowY:"auto"}}>{children}</div>
      <div style={{flexShrink:0,padding:"10px 16px 16px"}}>{footer}</div>
    </div>
  </div>;
}
function Verdict({ok,text}){
  return <div aria-live="polite" style={{display:"flex",gap:8,alignItems:"center",fontSize:17,fontWeight:800,color:ok?C.green:C.red}}>
    <span aria-hidden style={{fontSize:20}}>{ok?"✓":"✗"}</span><span>{text}</span>
  </div>;
}
const lineAt=(moment,line)=>`${lineKey(moment,line)}, "${line.hu}" (${line.en})`;
function LineBlock({line}){
  return <div>
    <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.15}}>{line.hu}</div>
    <div style={{fontSize:15,color:C.sub}}>{line.en}</div>
  </div>;
}

// ── Warm-up and Your turn: say it, reveal it, mark it.
function SayCheck({moment,line,frame,prompt,ctx,onAnswer,answeredAt,buttonLabel="Show me"}){
  const [shown,setShown]=useState(false);
  // A second tap on "Got it" lands on the next line's "Show me" button: ignore it for 400 ms.
  const reveal=()=>{if(Date.now()-answeredAt.current<400)return;setShown(true);playLine(moment,line);};
  return <LessonFrame ctx={ctx} at={lineAt(moment,line)}
    stage={<Stage moment={moment} frame={frame||line.frame}/>}
    footer={!shown
      ?<button onClick={reveal} style={bigBtn("primary")}>{buttonLabel}</button>
      :<div style={{display:"flex",gap:10}}>
        <button onClick={()=>onAnswer(false)} style={{...bigBtn("card"),flex:1}}>Nearly</button>
        <button onClick={()=>onAnswer(true)} style={{...bigBtn("teal"),flex:1}}>Got it</button>
      </div>}>
    <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>{line.cue}</div>
    <div style={{fontSize:15,color:C.sub}}>{prompt}</div>
    {shown&&<div style={{display:"flex",alignItems:"center",gap:12,marginTop:6}}>
      <PlayBtn label={`Play ${line.hu}`} onClick={()=>playLine(moment,line)}/>
      <div>
        <div lang="hu" style={{fontSize:28,fontWeight:800,color:C.text,lineHeight:1.15}}>{line.hu}</div>
        <div style={{fontSize:15,color:C.sub}}>{line.pr}</div>
      </div>
    </div>}
  </LessonFrame>;
}

// ── Scene: one tap plays the whole exchange, a bubble at a time.
function SceneStep({moment,ctx,onNext}){
  const lines=moment.scene.map(id=>getLine(moment,id));
  const [n,setN]=useState(0);
  const playFrom=i=>{setN(i+1);playLine(moment,lines[i],{onEnd:i+1<lines.length?()=>playFrom(i+1):undefined});};
  const said=lines.slice(0,n);
  const parent=said.find(l=>l.who==="parent"), child=said.find(l=>l.who!=="parent");
  return <LessonFrame ctx={ctx}
    stage={<Stage moment={moment} frame={firstFrame(moment)}/>}
    footer={<button onClick={onNext} style={bigBtn(n?"primary":"card")}>Learn what to say</button>}>
    <Talk child={child?.hu} parent={parent?.hu}/>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <PlayBtn label="Play the scene" onClick={()=>playFrom(0)}/>
      <div style={{fontSize:19,fontWeight:700,color:C.text,lineHeight:1.3}}>{moment.intro}</div>
    </div>
  </LessonFrame>;
}

// ── Meet: hear it, learn what it means, say it.
function MeetStep({moment,line,ctx,onNext}){
  const [en,setEn]=useState(false);
  useEffect(()=>{if(ctx.auto)playLine(moment,line);},[]);
  return <LessonFrame ctx={ctx} at={lineAt(moment,line)}
    stage={<Stage moment={moment} frame={line.frame} targets={line.targets}/>}
    footer={<button disabled={!en} onClick={onNext} style={bigBtn("primary",!en)}>I said it</button>}>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <PlayBtn label={`Play ${line.hu}`} onClick={()=>playLine(moment,line)}/>
      <div>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}>{line.hu}</div>
        <div style={{fontSize:15,color:C.sub}}>{line.pr}</div>
      </div>
    </div>
    {en
      ?<div style={{fontSize:19,fontWeight:700,color:C.text}}>{line.en}</div>
      :<button onClick={()=>setEn(true)} style={{...bigBtn("card"),width:"auto",alignSelf:"flex-start"}}>What does it mean?</button>}
    <div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>Your turn. Say it out loud.</div>
  </LessonFrame>;
}

// ── Build: three formats, misses come back.
function Question({moment,q,ctx,res,judge,onNext}){
  const line=getLine(moment,q.line);
  const [placed,setPlaced]=useState([]);          // make: indices into q.tiles, in order
  const [revealed,setRevealed]=useState(false);   // find: Hungarian shown on request
  const [silent,setSilent]=useState(false);       // find: the clip would not play
  const hear=()=>playLine(moment,line,{onFail:()=>setSilent(true)});
  useEffect(()=>{if(q.type==="find"&&ctx.auto)hear();},[]);
  const frame=res&&res.ok&&q.after?q.after:(q.frame||line.frame);
  const answered=!!res;

  const tapSpot=name=>{if(answered)return;judge(checkAnswer(moment,q,name),name);playLine(moment,line);};
  const tapTile=i=>{
    if(answered)return;
    const next=[...placed,i];
    setPlaced(next);
    if(next.length===lineTokens(line.hu).length){
      const said=next.map(j=>q.tiles[j]);
      judge(checkAnswer(moment,q,said),said);
      playLine(moment,line);
    }
  };
  const untap=k=>{if(!answered)setPlaced(placed.filter((_,x)=>x!==k));};
  const pick=id=>{if(answered)return;judge(checkAnswer(moment,q,id),id);playLine(moment,line);};

  let controls=null, verdict=null, chosen=null;
  if(answered&&q.type==="which")chosen=getLine(moment,res.answer);
  if(answered){
    if(res.ok)verdict=<Verdict ok text="Ügyes vagy!"/>;
    else if(q.type==="find")verdict=<Verdict ok={false} text={`Not quite. That's ${moment.spots[res.answer].en}.`}/>;
    else if(q.type==="which")verdict=<Verdict ok={false} text={`Not quite. "${chosen.hu}" means "${chosen.en}".`}/>;
    else verdict=<Verdict ok={false} text="Not quite. This is the line:"/>;
  }

  if(q.type==="find"){
    const showWords=revealed||(silent&&ctx.huVoiceAvail===false)||answered;
    controls=<>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <PlayBtn label="Play the line" onClick={hear}/>
        <div style={{fontSize:19,fontWeight:700,color:C.text,lineHeight:1.3}}>Listen, then tap it in the picture</div>
      </div>
      {showWords
        ?<LineBlock line={line}/>
        :<button onClick={()=>setRevealed(true)} style={{...bigBtn("card"),width:"auto",alignSelf:"flex-start",border:"none",background:"none",textDecoration:"underline",minHeight:44}}>Show me the words</button>}
    </>;
  }
  if(q.type==="make"){
    const n=lineTokens(line.hu).length;
    controls=<>
      <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>{line.cue}</div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",minHeight:48}}>
        {Array.from({length:n},(_,k)=>{
          const j=placed[k];
          return j!==undefined
            ?<button key={k} lang="hu" aria-label={`Remove ${q.tiles[j]}`} onClick={()=>untap(k)} style={tileStyle(answered)}>{q.tiles[j]}</button>
            :<div key={k} aria-hidden style={{minWidth:72,minHeight:48,boxSizing:"border-box",border:`2px dashed ${C.sub}`,borderRadius:12}}/>;
        })}
      </div>
      {answered?<LineBlock line={line}/>:<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {q.tiles.map((t,i)=>placed.includes(i)
          // A used tile keeps its slot (hidden, so it neither shows nor takes taps); the others never move.
          ?<button key={i} aria-hidden tabIndex={-1} disabled style={{...tileStyle(true),visibility:"hidden"}}>{t}</button>
          :<button key={i} lang="hu" onClick={()=>tapTile(i)} style={tileStyle(false)}>{t}</button>)}
      </div>}
    </>;
  }
  if(q.type==="which"){
    controls=<>
      <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>{line.cue}</div>
      {answered?<LineBlock line={line}/>:q.options.map(id=>{const o=getLine(moment,id);return <div key={id} style={{display:"flex",gap:8,alignItems:"center"}}>
        <button lang="hu" onClick={()=>pick(id)} style={{...bigBtn("card"),flex:1,textAlign:"left",fontSize:18}}>{o.hu}</button>
        <PlayBtn size={44} label={`Play ${o.hu}`} onClick={()=>playLine(moment,o)}/>
      </div>;})}
    </>;
  }

  return <LessonFrame ctx={ctx} at={`${lineAt(moment,line)}, "${q.type}" question${answered?res.ok?", answered right":", answered wrong":""}`}
    stage={<Stage moment={moment} frame={frame} targets={answered?line.targets:[]} onSpot={q.type==="find"&&!answered?tapSpot:null}/>}
    footer={answered?<button onClick={onNext} style={bigBtn("primary")}>Next</button>:null}>
    {controls}
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {verdict}
      {answered&&!res.ok&&res.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
function tileStyle(disabled){
  return {minWidth:72,minHeight:48,padding:"8px 14px",boxSizing:"border-box",borderRadius:12,border:`2.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:18,fontWeight:700,fontFamily:"inherit",cursor:disabled?"default":"pointer"};
}
function BuildStep({moment,ctx,onDone}){
  const [queue,setQueue]=useState(()=>buildQueue(moment));
  const [res,setRes]=useState(null);
  const [n,setN]=useState(0);
  const q=queue[0];
  if(!q)return null;
  const judge=(ok,answer)=>{
    const rest=queue.slice(1);
    const next=ok?rest:requeueMissed(moment,rest,q);
    setRes({ok,answer,next,again:next.some(x=>x.tries&&x.line===q.line)});
  };
  const onNext=()=>{
    if(!res.next.length){onDone();return;}
    setQueue(res.next);setRes(null);setN(n+1);
  };
  return <Question key={n} moment={moment} q={q} ctx={ctx} res={res} judge={judge} onNext={onNext}/>;
}

// ── Twist: the child answers back; every reply gets its own reaction.
function TwistIntro({moment,ctx,onNext}){
  return <LessonFrame ctx={ctx}
    stage={<Stage moment={moment} frame={firstFrame(moment)}/>}
    footer={<button onClick={onNext} style={bigBtn("primary")}>Continue</button>}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.3}}>{moment.twistIntro}</div>
  </LessonFrame>;
}
function TwistExchange({moment,ex,ctx,go,onEnding}){
  const child=getLine(moment,ex.says);
  const [chosen,setChosen]=useState(null);
  const [used,setUsed]=useState([]);
  useEffect(()=>{if(ctx.auto)playLine(moment,child);},[]);
  const left=ex.replies.filter(r=>!used.includes(r.line));
  const pick=r=>{setChosen(r);if(r.end)onEnding(`${ex.says}.${r.line}`);playLine(moment,getLine(moment,r.line));};
  let footer=null;
  if(chosen){
    if(chosen.end)footer=<button onClick={()=>go("tonight")} style={bigBtn("primary")}>Continue</button>;
    else if(typeof chosen.next==="number")footer=<button onClick={()=>go(chosen.next)} style={bigBtn("primary")}>Continue</button>;
    else footer=<button onClick={()=>{setUsed([...used,chosen.line]);setChosen(null);}} style={bigBtn("card")}>Try something else</button>;
  }
  return <LessonFrame ctx={ctx} at={lineAt(moment,chosen?getLine(moment,chosen.line):child)}
    stage={<Stage moment={moment} frame={chosen?chosen.frame:ex.frame}/>}
    footer={footer}>
    <Talk child={child.hu} parent={chosen?getLine(moment,chosen.line).hu:null} labels={false}/>
    {chosen
      ?<div aria-live="polite" style={{fontSize:19,fontWeight:700,color:C.text,lineHeight:1.3}}>{chosen.note}</div>
      :<>
        <div style={{fontSize:20,fontWeight:800,color:C.text}}>What do you say?</div>
        {left.map(r=><button key={r.line} lang="hu" onClick={()=>pick(r)} style={{...bigBtn("card"),textAlign:"left",fontSize:18,minHeight:56}}>{getLine(moment,r.line).hu}</button>)}
      </>}
  </LessonFrame>;
}
function TwistStep({moment,ctx,go,onEnding}){
  const [ei,setEi]=useState(0);
  const ex=moment.twist[ei];
  const next=t=>t==="tonight"?go("tonight"):setEi(t);
  return <TwistExchange key={ei} moment={moment} ex={ex} ctx={ctx} go={next} onEnding={onEnding}/>;
}

// ── Tonight: choose one line to say for real.
function TonightStep({moment,ctx,statsApi,onDone}){
  const [pick,setPick]=useState(null);
  const praise=getLine(moment,"praise");
  useEffect(()=>{if(ctx.auto)playLine(moment,praise);},[]);
  return <LessonFrame ctx={ctx}
    stage={<Stage moment={moment} frame={lastFrame(moment)}/>}
    footer={<button disabled={!pick} onClick={()=>{statsApi.finishMoment(moment.id,pick);onDone();}} style={bigBtn("primary",!pick)}>That's my line</button>}>
    <Talk parent={praise.hu} labels={false}/>
    <div style={{fontSize:20,fontWeight:800,color:C.text}}>Pick one to say tonight</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
      {sayLines(moment).map(l=><button key={l.id} lang="hu" aria-pressed={pick===l.id}
        onClick={()=>{setPick(l.id);playLine(moment,l);}}
        style={{...bigBtn(pick===l.id?"mustard":"card"),minHeight:48,textAlign:"left",fontSize:16,padding:"8px 12px"}}>{l.hu}</button>)}
    </div>
  </LessonFrame>;
}

// ── The lesson: one step after another.
function MomentPlayer({moment,warmup=[],statsApi,huVoiceAvail,onDone,onExit,onAgain,onNext,onReport}){
  const [phase,setPhase]=useState(warmup.length?"warm":"scene");
  const [idx,setIdx]=useState(0);
  const answeredAt=useRef(0);   // when the last warm-up or Your turn answer was given
  useEffect(()=>()=>stopAudio(),[]);
  const [before]=useState(()=>lineLevels(statsApi.stats,moment));   // levels at the start, to show what moved up
  const [nearly,setNearly]=useState([]);   // lines marked "Nearly" in Your turn
  const [ending,setEnding]=useState(null);
  const onEnding=id=>{
    setEnding({...sceneEndings(moment).find(e=>e.id===id),isNew:!foundEndings(statsApi.stats,moment).some(e=>e.id===id)});
    statsApi.recordEnding(moment.id,id);
  };
  const says=sayLines(moment);
  const go=(p,i=0)=>{setPhase(p);setIdx(i);};
  const filled={warm:0,scene:1,meet:2,build:3,turn:4,twistIntro:5,twist:5,tonight:6,done:6}[phase];
  const step={warm:"Warm-up",scene:"Scene",meet:"Meet",build:"Build",turn:"Your turn",twistIntro:"Twist introduction",twist:"Twist",tonight:"Tonight",done:"Finished"}[phase];
  const report=at=>onReport([`Scene: ${moment.title} (${moment.id})`,`Step: ${step}`,...(at?[`Line: ${at}`]:[])]);
  const ctx={onExit,onReport:report,filled,huVoiceAvail,auto:statsApi.stats.settings.autoPlayAudio!==false};
  const k=`${phase}-${idx}`;
  if(phase==="warm"){
    const item=warmup[idx];
    return <SayCheck key={k} moment={item.moment} line={item.line} prompt="Say it out loud" ctx={ctx} answeredAt={answeredAt}
      onAnswer={g=>{answeredAt.current=Date.now();statsApi.markLine(lineKey(item.moment,item.line),g);idx+1<warmup.length?go("warm",idx+1):go("scene");}}/>;
  }
  if(phase==="scene")return <SceneStep key={k} moment={moment} ctx={ctx} onNext={()=>go("meet")}/>;
  if(phase==="meet")return <MeetStep key={k} moment={moment} line={says[idx]} ctx={ctx} onNext={()=>idx+1<says.length?go("meet",idx+1):go("build")}/>;
  if(phase==="build")return <BuildStep key={k} moment={moment} ctx={ctx} onDone={()=>go("turn")}/>;
  if(phase==="turn"){
    const line=says[idx];
    return <SayCheck key={k} moment={moment} line={line} prompt="Say it out loud, then check." ctx={ctx} answeredAt={answeredAt}
      onAnswer={g=>{answeredAt.current=Date.now();if(!g)setNearly(n=>[...n,line.id]);statsApi.markLine(lineKey(moment,line),g);idx+1<says.length?go("turn",idx+1):go("twistIntro");}}/>;
  }
  if(phase==="twistIntro")return <TwistIntro key={k} moment={moment} ctx={ctx} onNext={()=>go("twist")}/>;
  if(phase==="twist")return <TwistStep key={k} moment={moment} ctx={ctx} go={go} onEnding={onEnding}/>;
  if(phase==="done")return <SceneFinished key={k} moment={moment} ending={ending} before={before} nearly={nearly} statsApi={statsApi} onDone={onDone} onAgain={onAgain} onNext={onNext} onReport={report}/>;
  return <TonightStep key={k} moment={moment} ctx={ctx} statsApi={statsApi} onDone={()=>go("done")}/>;
}

// ─── MIC TEST (temporary, see docs/specs/speech-evaluation.md) ───
// Step 0 of the speech spec: a microphone test for one adult, run on their own phone from Settings.
// It is temporary. To remove it, delete this section, the Settings card and the "mictest" route.
// Nothing is saved: no localStorage. The one recording is held in memory and revoked when the page is
// left. Nothing is sent anywhere. The clips are the parent lines, played on the lesson player's audio.

// ── Matcher: MFCC + DTW, copied from docs/specs/assets/speech-evaluation/mfcc_dtw.mjs.
// Logic unchanged. Only `export` is dropped, and the functions sit in one object so their names cannot clash.
const MicMatch=(()=>{
// mfcc_dtw.mjs: MFCC + DTW utterance matcher, no dependencies (plain JavaScript).
// Input is 16 kHz mono PCM as Float32Array in [-1, 1]. Browser or node: nothing here touches the
// file system, so the app can feed it AudioContext.decodeAudioData output (resampled to 16 kHz).
//
// Pipeline: pre-emphasis -> 25 ms Hamming frames, 10 ms hop -> power spectrum (radix-2 FFT, 512)
// -> 26 mel bands -> log -> DCT-II -> c0..c12 -> energy endpointing -> cepstral mean normalisation
// -> deltas and delta-deltas (39 dims) -> per-dimension scale from the reference set.
// Distance: banded DTW (Sakoe-Chiba, symmetric steps), Euclidean local cost, divided by (n + m).

const CFG = {
  sr: 16000, frame: 400, hop: 160, nfft: 512, nmel: 26, ncep: 13,
  vadDb: 30,      // keep frames within 30 dB of the loudest frame
  vadPad: 5,      // frames of context kept either side of the speech span
  band: 0.3,      // DTW window as a fraction of the longer sequence
};
const DIM = CFG.ncep * 3;

const HAMMING = Float64Array.from({ length: CFG.frame }, (_, n) =>
  0.54 - 0.46 * Math.cos((2 * Math.PI * n) / (CFG.frame - 1)));

const hzToMel = (f) => 2595 * Math.log10(1 + f / 700);
const melToHz = (m) => 700 * (10 ** (m / 2595) - 1);

// Triangular mel filters over the one-sided power spectrum (nfft/2 + 1 bins).
const MEL_FB = (() => {
  const { sr, nfft, nmel } = CFG;
  const lo = hzToMel(0), hi = hzToMel(sr / 2);
  const bin = Array.from({ length: nmel + 2 }, (_, i) =>
    Math.floor(((nfft + 1) * melToHz(lo + ((hi - lo) * i) / (nmel + 1))) / sr));
  const fb = [];
  for (let m = 1; m <= nmel; m++) {
    const row = new Float64Array(nfft / 2 + 1);
    const l = bin[m - 1], c = bin[m], r = bin[m + 1];
    for (let k = l; k < c; k++) row[k] = (c - l) ? (k - l) / (c - l) : 0;
    for (let k = c; k <= r; k++) row[k] = (r - c) ? (r - k) / (r - c) : 0;
    fb.push(row);
  }
  return fb;
})();

// DCT-II basis, c_k = sum_m cos(pi k (m + 0.5) / M) * logmel_m
const DCT = Array.from({ length: CFG.ncep }, (_, k) =>
  Float64Array.from({ length: CFG.nmel }, (_, m) => Math.cos((Math.PI * k * (m + 0.5)) / CFG.nmel)));

// In-place iterative radix-2 FFT on a real frame zero-padded to nfft; returns |X|^2 for bins 0..nfft/2.
function powerSpectrum(frame, re, im) {
  const n = CFG.nfft;
  re.fill(0); im.fill(0);
  re.set(frame);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    const half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < half; j++) {
        const a = i + j, b = a + half;
        const vr = re[b] * cr - im[b] * ci, vi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - vr; im[b] = im[a] - vi;
        re[a] += vr; im[a] += vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  const p = new Float64Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) p[k] = re[k] * re[k] + im[k] * im[k];
  return p;
}

// Static MFCCs for every frame: returns { cep: Float64Array(nf*13), energyDb: Float64Array(nf), nf }.
function staticFrames(pcm) {
  const n = pcm.length;
  const y = new Float64Array(n);
  y[0] = pcm[0];
  for (let i = 1; i < n; i++) y[i] = pcm[i] - 0.97 * pcm[i - 1];
  const nf = n >= CFG.frame ? 1 + Math.floor((n - CFG.frame) / CFG.hop) : 0;
  const cep = new Float64Array(nf * CFG.ncep), energyDb = new Float64Array(nf);
  const buf = new Float64Array(CFG.nfft), re = new Float64Array(CFG.nfft), im = new Float64Array(CFG.nfft);
  const logmel = new Float64Array(CFG.nmel);
  for (let t = 0; t < nf; t++) {
    const off = t * CFG.hop;
    let e = 0;
    buf.fill(0);
    for (let i = 0; i < CFG.frame; i++) {
      const v = y[off + i];
      e += v * v;
      buf[i] = v * HAMMING[i];
    }
    energyDb[t] = 10 * Math.log10(e + 1e-10);
    const P = powerSpectrum(buf, re, im);
    for (let m = 0; m < CFG.nmel; m++) {
      const row = MEL_FB[m];
      let s = 0;
      for (let k = 0; k < row.length; k++) if (row[k]) s += row[k] * P[k];
      logmel[m] = Math.log(Math.max(s, 1e-10));
    }
    for (let k = 0; k < CFG.ncep; k++) {
      let s = 0;
      const basis = DCT[k];
      for (let m = 0; m < CFG.nmel; m++) s += basis[m] * logmel[m];
      cep[t * CFG.ncep + k] = s;
    }
  }
  return { cep, energyDb, nf };
}

// Regression deltas over a window of 2 frames (edges clamped).
function deltas(x, nf, dim) {
  const out = new Float64Array(nf * dim);
  const denom = 2 * (1 + 4);
  for (let t = 0; t < nf; t++) {
    for (let k = 0; k < dim; k++) {
      let s = 0;
      for (let i = 1; i <= 2; i++) {
        const a = Math.min(nf - 1, t + i), b = Math.max(0, t - i);
        s += i * (x[a * dim + k] - x[b * dim + k]);
      }
      out[t * dim + k] = s / denom;
    }
  }
  return out;
}

// Full front end. Returns { data: Float32Array(n*DIM), n } for the speech span only; n = 0 if silent.
function mfccFeatures(pcm) {
  const { cep, energyDb, nf } = staticFrames(pcm);
  if (nf === 0) return { data: new Float32Array(0), n: 0 };
  let maxE = -Infinity;
  for (let t = 0; t < nf; t++) if (energyDb[t] > maxE) maxE = energyDb[t];
  let a = -1, b = -1;
  for (let t = 0; t < nf; t++) if (energyDb[t] > maxE - CFG.vadDb) { if (a < 0) a = t; b = t; }
  if (a < 0) return { data: new Float32Array(0), n: 0 };
  a = Math.max(0, a - CFG.vadPad);
  b = Math.min(nf - 1, b + CFG.vadPad);
  const n = b - a + 1;
  const c = cep.slice(a * CFG.ncep, (b + 1) * CFG.ncep);
  // cepstral mean normalisation over the span
  const mean = new Float64Array(CFG.ncep);
  for (let t = 0; t < n; t++) for (let k = 0; k < CFG.ncep; k++) mean[k] += c[t * CFG.ncep + k];
  for (let k = 0; k < CFG.ncep; k++) mean[k] /= n;
  for (let t = 0; t < n; t++) for (let k = 0; k < CFG.ncep; k++) c[t * CFG.ncep + k] -= mean[k];
  const d1 = deltas(c, n, CFG.ncep);
  const d2 = deltas(d1, n, CFG.ncep);
  const data = new Float32Array(n * DIM);
  for (let t = 0; t < n; t++) {
    for (let k = 0; k < CFG.ncep; k++) {
      data[t * DIM + k] = c[t * CFG.ncep + k];
      data[t * DIM + CFG.ncep + k] = d1[t * CFG.ncep + k];
      data[t * DIM + 2 * CFG.ncep + k] = d2[t * CFG.ncep + k];
    }
  }
  return { data, n };
}

// Per-dimension scale (std over all reference frames); stored with the reference set.
function scaleFor(refs) {
  const sum = new Float64Array(DIM), sq = new Float64Array(DIM);
  let count = 0;
  for (const r of refs) {
    for (let t = 0; t < r.n; t++) {
      count++;
      for (let k = 0; k < DIM; k++) { const v = r.data[t * DIM + k]; sum[k] += v; sq[k] += v * v; }
    }
  }
  const scale = new Float32Array(DIM);
  for (let k = 0; k < DIM; k++) {
    const m = sum[k] / count;
    scale[k] = Math.sqrt(Math.max(1e-6, sq[k] / count - m * m));
  }
  return scale;
}

function applyScale(feat, scale) {
  const out = new Float32Array(feat.data.length);
  for (let i = 0; i < feat.data.length; i++) out[i] = feat.data[i] / scale[i % DIM];
  return { data: out, n: feat.n };
}

// Banded DTW between two feature sequences. Returns the path cost per step: D(n, m) / (n + m).
function dtwDistance(a, b) {
  const na = a.n, nb = b.n;
  if (na === 0 || nb === 0) return Infinity;
  const A = a.data, B = b.data;
  const band = Math.max(Math.abs(na - nb), Math.ceil(CFG.band * Math.max(na, nb)));
  let prev = new Float64Array(nb + 1).fill(Infinity);
  let cur = new Float64Array(nb + 1);
  prev[0] = 0;
  for (let i = 1; i <= na; i++) {
    cur.fill(Infinity);
    const centre = Math.round((i * nb) / na);
    const jlo = Math.max(1, centre - band), jhi = Math.min(nb, centre + band);
    const oa = (i - 1) * DIM;
    for (let j = jlo; j <= jhi; j++) {
      const ob = (j - 1) * DIM;
      let s = 0;
      for (let k = 0; k < DIM; k++) { const d = A[oa + k] - B[ob + k]; s += d * d; }
      let best = prev[j - 1];
      if (prev[j] < best) best = prev[j];
      if (cur[j - 1] < best) best = cur[j - 1];
      cur[j] = Math.sqrt(s) + best;
    }
    const t = prev; prev = cur; cur = t;
  }
  return prev[nb] / (na + nb);
}
return {CFG,DIM,mfccFeatures,scaleFor,applyScale,dtwDistance};
})();

const MIC_SURE=1.08;     // second-best distance / best distance at which a match counts as "sure"
const MIC_FLOOR_DB=-55;  // 95th-percentile loudness of 25 ms frames (dBFS). Quieter is silence
const MIC_SWING_DB=10;   // loud frames minus quiet frames. Trial speech swings 13.7 dB or more, steady noise 7 or less
const MIC_MAX_MS=5000;   // a recording stops by itself after this long
const MIC_LINES=MOMENTS.flatMap(m=>sayLines(m).map(line=>({key:lineKey(m,line),scene:m,line})));
const MIC_TOTAL=MIC_LINES.length;
const MIC_CHECK={m:getMoment("hide-seek"),line:getLine(getMoment("hide-seek"),"where")};  // "Hol vagy?"

const micPad={padding:"14px 16px 80px",display:"flex",flexDirection:"column",gap:12};
const micCard={background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"};
const micP={fontSize:15,color:C.text,lineHeight:1.5,margin:"0 0 10px"};
const micSub={fontSize:13,color:C.sub,lineHeight:1.45};
const micBtn={minHeight:44,padding:"10px 14px",borderRadius:12,border:`2.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:15,fontWeight:700,fontFamily:"inherit",cursor:"pointer"};
const micChoice=on=>({...micBtn,flex:"1 1 0",background:on?C.teal:C.card,color:on?C.white:C.text});
const micTimes=n=>n===1?"once":n===2?"twice":`${n} times`;

// Plays a clip or a recording on the lesson player's shared element, as playLine does. `onEnd` runs once
// when it finishes; `onFail` runs if it cannot play. A newer play or stop cancels the older one.
function micPlay(src,onEnd,onFail){
  stopAudio();
  const run=audioRun;
  const once=fn=>{let done=false;return()=>{if(done||run!==audioRun)return;done=true;fn();};};
  if(!sharedAudio)sharedAudio=new Audio();
  const a=sharedAudio;
  const fail=once(()=>onFail?.());
  a.onended=once(()=>onEnd?.());
  a.onerror=fail;
  a.src=src;
  a.play()?.catch(fail);
}

// Loudness of 25 ms frames in dBFS: `db` is the 95th percentile, `swing` is how far that is above the 10th.
// The swing tells speech from steady noise without needing a loud microphone.
function micLoudness(pcm){
  const w=400,arr=[];
  for(let a=0;a+w<=pcm.length;a+=w){let s=0;for(let i=a;i<a+w;i++)s+=pcm[i]*pcm[i];arr.push(Math.sqrt(s/w));}
  if(!arr.length)return {db:-Infinity,swing:0};
  arr.sort((x,y)=>x-y);
  const at=q=>20*Math.log10(arr[Math.floor(arr.length*q)]+1e-6);   // never below -120 dB
  const db=at(0.95);
  return {db,swing:db-at(0.1)};
}

function micMono(buf){
  const n=buf.length,ch=buf.numberOfChannels,out=new Float32Array(n);
  for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)out[i]+=d[i]/ch;}
  return out;
}

// Each output sample is the average of the input span it covers: a simple low-pass, then decimation.
function micResample(x,from,to){
  if(from===to)return x;
  const r=from/to,n=Math.floor(x.length/r),out=new Float32Array(n);
  for(let i=0;i<n;i++){
    const a=i*r,b=Math.min(x.length,(i+1)*r);
    let s=0,k=0;
    for(let j=Math.floor(a);j<Math.min(x.length,Math.ceil(b));j++){s+=x[j];k++;}
    out[i]=k?s/k:0;
  }
  return out;
}

// Decodes an mp3 or a recording to 16 kHz mono. Tries an OfflineAudioContext at 16 kHz first; if the phone
// refuses that rate, decodes at its own rate and resamples. Throws if the bytes are not audio.
async function micDecode(bytes){
  const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(Off){
    try{
      const ctx=new Off(1,1,16000);
      return micMono(await ctx.decodeAudioData(bytes.slice(0)));
    }catch{/* fall through to the phone's own rate */}
  }
  const AC=window.AudioContext||window.webkitAudioContext;
  const ac=new AC();
  try{
    const buf=await ac.decodeAudioData(bytes.slice(0));
    return micResample(micMono(buf),buf.sampleRate,16000);
  }finally{ac.close?.();}
}

// Loads the 32 clips into features. `feats` keeps what has loaded, so a retry carries on from the failure.
async function micLoadRefs(feats,onN){
  for(let i=0;i<MIC_LINES.length;i++){
    const {key,scene,line}=MIC_LINES[i];
    if(feats.has(key))continue;
    onN(i+1);
    let pcm;
    try{
      const res=await fetch(`${B}audio/${scene.audio}/${line.id}.mp3`);
      if(!res.ok)throw new Error(`status ${res.status}`);
      pcm=await micDecode(await res.arrayBuffer());
    }catch{
      throw new Error(`I couldn't load clip ${i+1} of ${MIC_TOTAL}. Check the connection, then try again.`);
    }
    const feat=MicMatch.mfccFeatures(pcm);
    if(feat.n===0)throw new Error(`Clip ${i+1} of ${MIC_TOTAL} has no speech in it. Try again.`);
    feats.set(key,feat);
  }
}

function micErrorText(e){
  const n=e&&e.name;
  if(n==="NotAllowedError"||n==="SecurityError")return "The microphone is not allowed for this page. To allow it: on iPhone, Settings, Apps, Safari, Microphone. On Android, tap the icon next to the address, Permissions. Then try again.";
  if(n==="NotFoundError"||n==="OverconstrainedError")return "No microphone was found on this phone. You can still go on.";
  if(n==="NotReadableError"||n==="AbortError")return "The microphone could not be opened. Close other apps that use it, then try again.";
  return "The microphone could not be opened. You can still go on.";
}

// The text to copy: figures, answers, phone type and browser. No recordings.
function micReport({rows,opens,info,check,asked}){
  const dev=deviceInfo(navigator.userAgent||"");
  const standalone=!!(window.matchMedia?.("(display-mode: standalone)").matches||navigator.standalone);
  const speech="SpeechRecognition" in window||"webkitSpeechRecognition" in window;
  const ms=[...opens].sort((a,b)=>a-b);
  const median=!ms.length?"-":ms.length%2?ms[(ms.length-1)/2]:Math.round((ms[ms.length/2-1]+ms[ms.length/2])/2);
  const counted=rows.filter(r=>r.first);
  const right=counted.filter(r=>r.first.right).length;
  const sure=counted.filter(r=>r.first.sure).length;
  const wrong=counted.filter(r=>r.first.sure&&!r.first.right).length;
  const quiet=rows.reduce((n,r)=>n+r.quiet,0);
  const retries=rows.reduce((n,r)=>n+r.retries,0);
  const none=rows.length-counted.length;
  const head=[
    `Microphone test, build ${__BUILD_SHA__} ${__BUILD_DATE__}`,
    `Phone: ${dev.phone}`,
    `Browser: ${dev.browser}`,
    `Opened from home screen: ${standalone?"yes":"no"}`,
    `Recording type: ${info.mime??"none"}`,
    `Sample rate: ${info.rate?`${info.rate} Hz`:"unknown"}`,
    `SpeechRecognition exists: ${speech?"yes":"no"} (never used)`,
    `Milliseconds to open the microphone: first ${ms.length?opens[0]:"-"}, median ${median}, max ${ms.length?ms[ms.length-1]:"-"}`,
    `Sound check: clip sounded ${check.q1??"not answered"}; could hear self ${check.q2??"not answered"}`,
    `Totals: best guess right (sure or not) ${right} of ${counted.length}; sure ${sure}; wrong when sure ${wrong}; too quiet ${quiet} (not counted); retries ${retries}; no counted attempt ${none}`,
    `Phone asked for the microphone: ${asked??"not answered"}`,
    "Lines: scene.line | best | ratio | distances | seconds | loudness | swing | retries",
  ];
  const body=rows.map((r,i)=>{
    const key=MIC_LINES[i].key;
    if(r.first){const f=r.first;return `${key} | ${f.best} | ${f.ratio.toFixed(2)} | ${f.dists.map(d=>`${d.id} ${d.d.toFixed(2)}`).join(", ")} | ${f.sec.toFixed(1)} s | ${f.db.toFixed(1)} dB | ${f.swing.toFixed(0)} | ${r.retries}`;}
    if(r.quiet)return `${key} | too quiet | ${r.quietDb.toFixed(1)} dB | swing ${r.quietSwing.toFixed(0)} | ${r.quiet} quiet`;
    return `${key} | not recorded`;
  });
  return [...head,...body].join("\n");
}

function MicTest({onBack}){
  const ref=useRef(null);
  if(!ref.current)ref.current={alive:true,state:"idle",rec:null,cancelOpen:false,loading:false,feats:new Map(),scale:null,refs:null,latest:null};
  const M=ref.current;
  const [phase,setPhase]=useState("start");
  const [loadN,setLoadN]=useState(0);
  const [loadErr,setLoadErr]=useState("");
  const [mic,setMic]=useState({kind:"idle",msg:""});   // kind: idle | opening | recording | working
  const [playing,setPlaying]=useState("");             // "" | "clip" | "yours"
  const [note,setNote]=useState("");
  const [latest,setLatest]=useState(null);             // {key,url}: the one recording kept
  const [check,setCheck]=useState({q1:null,q2:null});
  const [idx,setIdx]=useState(0);
  const [rows,setRows]=useState(()=>MIC_LINES.map(()=>({first:null,retries:0,quiet:0,quietDb:null,shown:null})));
  const [opens,setOpens]=useState([]);
  const [info,setInfo]=useState({rate:null,mime:null});
  const [asked,setAsked]=useState(null);
  const [copied,setCopied]=useState("");

  const setIdle=msg=>{M.state="idle";setMic({kind:"idle",msg:msg||""});};

  // Closes the microphone at once. `keep` false throws the take away.
  function micStop(keep){
    if(M.state==="opening")M.cancelOpen=true;
    const r=M.rec;
    if(!r)return;
    if(r.timer){clearTimeout(r.timer);r.timer=null;}
    r.keep=keep;
    r.stream.getTracks().forEach(t=>t.stop());
    if(r.recorder.state!=="inactive"){try{r.recorder.stop();}catch{/* already stopped */}}
  }

  function keepLatest(key,blob){
    if(M.latest)URL.revokeObjectURL(M.latest.url);
    const url=URL.createObjectURL(blob);
    M.latest={key,url};
    setLatest({key,url});
  }
  function clearLatest(){
    if(M.latest)URL.revokeObjectURL(M.latest.url);
    M.latest=null;
    setLatest(null);
  }

  // Opens the microphone after a tap, records until a second tap or 5 s, then decodes and hands over.
  async function startRecording(onDone){
    if(M.state!=="idle")return;
    M.state="opening";M.cancelOpen=false;
    stopAudio();setPlaying("");
    setMic({kind:"opening",msg:""});
    if(typeof MediaRecorder==="undefined"){setIdle("This browser can't record sound, so this test can't record here. You can still go on.");return;}
    if(!navigator.mediaDevices?.getUserMedia){setIdle("This browser can't open the microphone here. You can still go on.");return;}
    const t0=performance.now();
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false}});}
    catch(e){setIdle(micErrorText(e));return;}
    const openMs=Math.round(performance.now()-t0);
    if(!M.alive||M.cancelOpen||document.hidden){
      stream.getTracks().forEach(t=>t.stop());
      setIdle(M.alive&&document.hidden?"The page was hidden, so nothing was recorded.":"");
      return;
    }
    const rate=stream.getAudioTracks()[0]?.getSettings?.().sampleRate??null;
    let rec,mime="";
    try{rec=new MediaRecorder(stream);}   // the browser's default type first
    catch{
      mime=MediaRecorder.isTypeSupported?.("audio/mp4")?"audio/mp4":"audio/webm";
      try{rec=new MediaRecorder(stream,{mimeType:mime});}
      catch{stream.getTracks().forEach(t=>t.stop());setIdle("This browser can't record sound here. You can still go on.");return;}
    }
    const chunks=[];
    const r={recorder:rec,stream,timer:null,keep:true};
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
    rec.onstop=async()=>{
      if(r.timer){clearTimeout(r.timer);r.timer=null;}
      stream.getTracks().forEach(t=>t.stop());   // the microphone is closed before any clip can play
      if(M.rec===r)M.rec=null;
      const blob=new Blob(chunks,{type:rec.mimeType||mime||""});
      setInfo(p=>({rate:p.rate??rate,mime:p.mime??(rec.mimeType||"default")}));
      setOpens(p=>[...p,openMs]);
      if(!M.alive)return;
      if(!r.keep){setIdle("The recording was stopped, so nothing was counted.");return;}
      if(!blob.size){setIdle("Nothing was recorded. Try again.");return;}
      M.state="working";setMic({kind:"working",msg:""});
      let pcm=null;
      try{pcm=await micDecode(await blob.arrayBuffer());}catch{pcm=null;}
      if(!M.alive)return;
      if(!pcm||!pcm.length){setIdle("I couldn't read that recording. Try again.");return;}
      setIdle("");
      onDone({blob,pcm});
    };
    M.rec=r;M.state="recording";setMic({kind:"recording",msg:""});
    try{rec.start();}
    catch{stream.getTracks().forEach(t=>t.stop());M.rec=null;setIdle("The recording could not start. Try again.");return;}
    r.timer=setTimeout(()=>micStop(true),MIC_MAX_MS);
  }

  // One line's attempt against the four lines of its scene. Too quiet is decided before any comparison.
  function judge(i,pcm){
    const L=MIC_LINES[i],sc=L.scene;
    const {db,swing}=micLoudness(pcm),sec=pcm.length/16000;
    if(!(db>=MIC_FLOOR_DB&&swing>=MIC_SWING_DB))return {quiet:true,db,swing};
    const feat=MicMatch.mfccFeatures(pcm);
    if(feat.n===0)return {quiet:true,db,swing};
    const f=MicMatch.applyScale(feat,M.scale);
    const dists=sayLines(sc).map(l=>({id:l.id,d:MicMatch.dtwDistance(f,M.refs.get(lineKey(sc,l)))}));
    const sorted=[...dists].sort((a,b)=>a.d-b.d);
    const ratio=sorted[1].d/sorted[0].d;
    return {quiet:false,db,swing,sec,dists,best:sorted[0].id,ratio,sure:ratio>=MIC_SURE,right:sorted[0].id===L.line.id};
  }

  function lineDone(i,out){
    if(!M.alive)return;
    keepLatest(MIC_LINES[i].key,out.blob);
    const a=judge(i,out.pcm);
    setRows(prev=>prev.map((r,k)=>{
      if(k!==i)return r;
      if(a.quiet)return {...r,quiet:r.quiet+1,quietDb:a.db,quietSwing:a.swing,shown:a};
      return {...r,first:r.first||a,retries:r.first?r.retries+1:r.retries,shown:a};
    }));
  }

  function recordLine(i){
    if(M.state==="recording"){micStop(true);return;}
    startRecording(out=>lineDone(i,out));
  }
  function recordCheck(){
    if(M.state==="recording"){micStop(true);return;}
    startRecording(out=>{if(M.alive)keepLatest("check",out.blob);});
  }

  function playClip(m,line){
    if(M.state!=="idle")return;
    setNote("");setPlaying("clip");
    micPlay(`${B}audio/${m.audio}/${line.id}.mp3`,()=>setPlaying(""),()=>{setPlaying("");setNote("The clip wouldn't play. Check the connection, then try again.");});
  }
  function playBoth(m,line){
    const now=M.latest;
    if(M.state!=="idle"||!now)return;
    setNote("");setPlaying("clip");
    micPlay(`${B}audio/${m.audio}/${line.id}.mp3`,()=>{
      setPlaying("yours");
      micPlay(now.url,()=>setPlaying(""),()=>{setPlaying("");setNote("Your recording wouldn't play. Try recording again.");});
    },()=>{setPlaying("");setNote("The clip wouldn't play. Check the connection, then try again.");});
  }

  async function loadRefs(){
    if(M.loading)return;
    M.loading=true;setPhase("loading");setLoadErr("");setLoadN(0);
    try{
      await micLoadRefs(M.feats,n=>{if(M.alive)setLoadN(n);});
      if(!M.alive)return;
      const raw=MIC_LINES.map(l=>M.feats.get(l.key));
      M.scale=MicMatch.scaleFor(raw);
      M.refs=new Map(MIC_LINES.map((l,i)=>[l.key,MicMatch.applyScale(raw[i],M.scale)]));
      setPhase("check");
    }catch(e){
      if(M.alive)setLoadErr(e.message||"The clips could not be loaded. Try again.");
    }finally{M.loading=false;}
  }

  function nextLine(){
    micStop(false);
    clearLatest();setPlaying("");stopAudio();setNote("");
    if(idx>=MIC_TOTAL-1)setPhase("results");else setIdx(idx+1);
  }
  function finish(){
    micStop(false);
    clearLatest();setPlaying("");stopAudio();setNote("");
    setPhase("results");
  }
  function copyReport(text){
    navigator.clipboard.writeText(text)
      .then(()=>setCopied("Copied. Paste it into the chat."))
      .catch(()=>setCopied("Couldn't copy. Select the text in the box below and copy it."));
  }

  // Leaving the page or hiding it closes the microphone and stops any clip.
  useEffect(()=>{
    M.alive=true;
    const leave=()=>micStop(false);
    const hide=()=>{if(document.hidden)leave();};
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("pagehide",leave);
    return()=>{
      M.alive=false;
      document.removeEventListener("visibilitychange",hide);
      window.removeEventListener("pagehide",leave);
      micStop(false);
      stopAudio();
      if(M.latest)URL.revokeObjectURL(M.latest.url);
      M.latest=null;
    };
  },[]);

  const busy=mic.kind==="opening"||mic.kind==="working";
  const recLabel=mic.kind==="recording"?"Recording… tap to stop":mic.kind==="opening"?"Opening the microphone…":mic.kind==="working"?"Working…":null;
  const recBtn=(label,onClick)=><button onClick={onClick} disabled={busy} style={{...bigBtn("teal",busy),marginTop:4}}>{recLabel||label}</button>;
  const statusLine=<div role="status" aria-live="polite" style={{fontSize:14,color:C.text,lineHeight:1.45,minHeight:0}}>
    {mic.msg&&<div style={{fontWeight:700}}>{mic.msg}</div>}
    {note&&<div style={{fontWeight:700}}>{note}</div>}
    {playing&&<div style={micSub}>{playing==="clip"?"Playing the clip…":"Playing your recording…"}</div>}
  </div>;

  if(phase==="start")return <div>
    <Header title="Microphone test" onBack={onBack}/>
    <div style={micPad}>
      <div style={micCard}>
        <p style={micP}>About five minutes. For you, not the children.</p>
        <p style={{...micP,margin:0}}>Your recordings stay on this phone and are gone when you leave this page. Nothing is sent.</p>
      </div>
      <button onClick={loadRefs} style={bigBtn("teal")}>Start</button>
    </div>
  </div>;

  if(phase==="loading")return <div>
    <Header title="Microphone test" onBack={loadErr?onBack:undefined}/>
    <div style={micPad}>
      {loadErr
        ?<>
          <div role="alert" style={{...micCard,fontSize:15,fontWeight:700,color:C.text,lineHeight:1.5}}>{loadErr}</div>
          <button onClick={loadRefs} style={bigBtn("teal")}>Try again</button>
          <button onClick={onBack} style={bigBtn("card")}>Back to Settings</button>
        </>
        :<div aria-live="polite" style={{fontSize:16,color:C.text}}>{loadN?`Getting the clips ready. ${loadN} of ${MIC_TOTAL}.`:"Getting the clips ready…"}</div>}
    </div>
  </div>;

  if(phase==="check"){
    const hasRec=!!latest&&latest.key==="check";
    return <div>
      <Header title="Sound check" sub="Microphone test" onBack={onBack}/>
      <div style={micPad}>
        <div style={micCard}>
          <div lang="hu" style={{fontSize:24,fontWeight:800,color:C.text}}>{MIC_CHECK.line.hu}</div>
          <div style={{...micSub,marginTop:6}}>How to say it: {MIC_CHECK.line.pr}</div>
          <div style={{fontSize:15,color:C.text,marginTop:4}}>{MIC_CHECK.line.en}</div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginTop:12}}>
            <PlayBtn label="Play the clip" onClick={()=>playClip(MIC_CHECK.m,MIC_CHECK.line)}/>
            <span style={micSub}>Hear the clip first.</span>
          </div>
        </div>
        {recBtn("Record yourself",recordCheck)}
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {hasRec&&<button onClick={()=>playBoth(MIC_CHECK.m,MIC_CHECK.line)} disabled={busy} style={micBtn}>Play both</button>}
        </div>
        {statusLine}
        <div style={micCard}>
          <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:8}}>Did the clip sound the same as before you recorded?</div>
          <div role="group" aria-label="Did the clip sound the same" style={{display:"flex",gap:8}}>
            {[["same","The same"],["quieter","Quieter"],["worse","Worse"]].map(([v,t])=><button key={v} aria-pressed={check.q1===v} onClick={()=>setCheck(c=>({...c,q1:v}))} style={micChoice(check.q1===v)}>{t}</button>)}
          </div>
          <div style={{fontSize:15,fontWeight:700,color:C.text,margin:"14px 0 8px"}}>Could you hear yourself?</div>
          <div role="group" aria-label="Could you hear yourself" style={{display:"flex",gap:8}}>
            {[["yes","Yes"],["quietly","Quietly"],["no","No"]].map(([v,t])=><button key={v} aria-pressed={check.q2===v} onClick={()=>setCheck(c=>({...c,q2:v}))} style={micChoice(check.q2===v)}>{t}</button>)}
          </div>
        </div>
        <button onClick={()=>{micStop(false);clearLatest();stopAudio();setPlaying("");setPhase("lines");}} disabled={busy} style={bigBtn("teal",busy)}>Go on to the lines</button>
      </div>
    </div>;
  }

  if(phase==="lines"){
    const L=MIC_LINES[idx],sc=L.scene,ln=L.line,shown=rows[idx].shown;
    const hasRec=!!latest&&latest.key===L.key;
    return <div>
      <Header title="Microphone test" sub={`Line ${idx+1} of ${MIC_TOTAL}`}/>
      <div style={micPad}>
        <div style={micCard}>
          <div style={micSub}>{sc.title}</div>
          <div lang="hu" style={{fontSize:24,fontWeight:800,color:C.text,lineHeight:1.2,marginTop:4}}>{ln.hu}</div>
          <div style={{...micSub,marginTop:6}}>How to say it: {ln.pr}</div>
          <div style={{fontSize:15,color:C.text,marginTop:4}}>{ln.en}</div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginTop:12}}>
            <PlayBtn label="Play the clip" onClick={()=>playClip(sc,ln)}/>
            <span style={micSub}>Hear the clip first.</span>
          </div>
        </div>
        {recBtn("Tap to record",()=>recordLine(idx))}
        {statusLine}
        {shown&&<div aria-live="polite" style={{fontSize:17,fontWeight:700,color:C.text,lineHeight:1.4}}>
          {shown.quiet?"I couldn't hear that. Try again, a little louder."
            :shown.sure?<>Sounded like: <span lang="hu">{getLine(sc,shown.best).hu}</span></>
            :"Not sure what I heard"}
        </div>}
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {shown&&hasRec&&<button onClick={()=>playBoth(sc,ln)} disabled={busy} style={micBtn}>Play both</button>}
          {shown&&<button onClick={()=>recordLine(idx)} disabled={busy} style={micBtn}>Try again</button>}
          <button onClick={nextLine} style={micBtn}>Next line</button>
        </div>
        <button onClick={finish} style={{...micBtn,width:"100%"}}>Finish early</button>
      </div>
    </div>;
  }

  // results
  const counted=rows.filter(r=>r.first);
  const right=counted.filter(r=>r.first.right).length;
  const sure=counted.filter(r=>r.first.sure).length;
  const wrong=counted.filter(r=>r.first.sure&&!r.first.right).length;
  const quiet=rows.reduce((n,r)=>n+r.quiet,0);
  const retries=rows.reduce((n,r)=>n+r.retries,0);
  const text=micReport({rows,opens,info,check,asked});
  return <div>
    <Header title="Results" sub="Microphone test" onBack={onBack}/>
    <div style={micPad}>
      <div style={micCard}>
        <p style={{fontSize:18,fontWeight:800,color:C.text,margin:"0 0 8px"}}>My best guess was the right line for {right} of {counted.length}.</p>
        <p style={{fontSize:16,fontWeight:700,color:C.text,margin:"0 0 8px"}}>I was sure {micTimes(sure)}, and wrong {micTimes(wrong)} when sure.</p>
        <p style={micSub}>Too quiet {micTimes(quiet)}, not counted. Retries: {retries}. No counted attempt: {rows.length-counted.length} of {MIC_TOTAL}.</p>
      </div>
      <div style={micCard}>
        <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:8}}>How often did your phone ask to use the microphone?</div>
        <div role="group" aria-label="How often did your phone ask" style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {["Once","A few times","Every time"].map(v=><button key={v} aria-pressed={asked===v} onClick={()=>setAsked(v)} style={micChoice(asked===v)}>{v}</button>)}
        </div>
      </div>
      <button onClick={()=>copyReport(text)} style={bigBtn("teal")}>Copy results</button>
      <div role="status" aria-live="polite" style={{fontSize:14,fontWeight:700,color:C.text}}>{copied}</div>
      <div style={micSub}>Paste this into the chat. It holds numbers, your answers and your phone type. No recordings.</div>
      <textarea readOnly value={text} aria-label="Results as text" onFocus={e=>e.target.select()} rows={14}
        style={{width:"100%",boxSizing:"border-box",background:C.card,color:C.text,border:`1px solid ${C.border}`,borderRadius:12,padding:10,fontSize:12,lineHeight:1.4,fontFamily:"monospace"}}/>
      <button onClick={onBack} style={bigBtn("card")}>Back to Settings</button>
    </div>
  </div>;
}

// ─── WORD LESSON PLAYER ───────────────────────────────────────────────────
// ── Word lesson: meet, hear, pick, build phrases, then finish. Misses come back once.
function wordOpt(res,id,rightId){
  const right=!!res&&id===rightId, wrong=!!res&&!right&&res.chosen===id;
  return {...bigBtn(right?"teal":"card"),minHeight:56,cursor:res?"default":"pointer",...(wrong?{border:`2.5px solid ${C.red}`}:{})};
}
function WordReveal({word}){
  return <div>
    <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.15}}>{word.hu}</div>
    <div style={{fontSize:16,color:C.sub}}>{word.en}</div>
  </div>;
}
function WordIntro({lesson,ctx,onStart}){
  const pics=lesson.words.map(getWord).filter(w=>w.pic);
  return <LessonFrame ctx={ctx}
    footer={<div style={{display:"flex",flexDirection:"column",gap:10}}>
      <button onClick={()=>onStart(false)} style={bigBtn("primary")}>Start</button>
      <button onClick={()=>onStart(true)} style={bigBtn("card")}>I know these</button>
    </div>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{lesson.title}</div>
    <div style={{fontSize:17,color:C.sub}}>{lesson.sub}</div>
    <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{`${lesson.words.length} words · about 3 minutes`}</div>
    {pics.length>0&&<div style={{display:"flex",gap:8,marginTop:6}}>
      {pics.map(w=><WordPic key={w.id} word={w} style={{width:64,height:64}}/>)}
    </div>}
  </LessonFrame>;
}
function WordMeet({word,ctx,onNext}){
  const settled=useSettled();
  useEffect(()=>{if(ctx.auto)playWord(word);},[]);
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>Next</button>}>
    {word.pic&&<WordPic word={word} style={{width:200,height:200,alignSelf:"center",flexShrink:0}}/>}
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <PlayBtn label={`Play ${word.hu}`} onClick={()=>playWord(word)}/>
      <div style={{minWidth:0}}>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}>{word.hu}</div>
        <div style={{fontSize:16,color:C.sub}}>{word.pr}</div>
        <div style={{fontSize:18,color:C.text}}>{word.en}</div>
      </div>
    </div>
    <div style={{fontSize:20,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>Say it out loud.</div>
  </LessonFrame>;
}
function WordHear({word,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false);
  const hear=()=>playWord(word,{onFail:()=>setSilent(true)});
  useEffect(()=>{if(ctx.auto)hear();},[]);
  const opts=options.map(getWord), pics=opts.every(w=>w.pic);
  const pick=id=>{if(!res)answer(id===word.id,id,word.id);};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <PlayBtn label={`Play ${word.hu}`} onClick={hear}/>
      <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>What does it mean?</div>
    </div>
    {silent&&ctx.huVoiceAvail===false&&!res&&<div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text}}>{word.hu}</div>}
    {pics
      ?<div style={{display:"flex",gap:8}}>
        {opts.map(w=><button key={w.id} aria-label={w.en} disabled={!!res} onClick={()=>pick(w.id)}
          style={{...wordOpt(res,w.id,word.id),flex:1,minWidth:0,padding:4,alignItems:"center",justifyContent:"center",display:"flex"}}>
          <WordPic word={w} style={{width:100,height:100}}/>
        </button>)}
      </div>
      :<div style={{display:"flex",flexDirection:"column",gap:8}}>
        {opts.map(w=><button key={w.id} disabled={!!res} onClick={()=>pick(w.id)} style={{...wordOpt(res,w.id,word.id),textAlign:"left",fontSize:18}}>{w.en}</button>)}
      </div>}
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<><Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":"Not quite."}/><WordReveal word={word}/></>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
function WordPick({word,options,ctx,res,answer,next}){
  const pick=id=>{if(res)return;answer(id===word.id,id,word.id);playWord(word);};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    {word.pic&&<WordPic word={word} style={{width:120,height:120,alignSelf:"center",flexShrink:0}}/>}
    <div style={{fontSize:24,fontWeight:800,color:C.text,lineHeight:1.2}}>{word.en}</div>
    <div style={{fontSize:18,fontWeight:700,color:C.text}}>How do you say it?</div>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {options.map(getWord).map(w=><button key={w.id} lang="hu" disabled={!!res} onClick={()=>pick(w.id)} style={{...wordOpt(res,w.id,word.id),textAlign:"left",fontSize:20}}>{w.hu}</button>)}
    </div>
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":"Not quite."}/>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
function WordPhrase({phrase,step,ctx,res,answer,next}){
  const [placed,setPlaced]=useState([]);   // indices into step.tiles, in order
  const want=plainTokens(phrase.hu), n=want.length;
  const tap=i=>{
    if(res)return;
    const nx=[...placed,i];
    setPlaced(nx);
    if(nx.length===n){
      const said=nx.map(j=>step.tiles[j]);
      answer(JSON.stringify(said)===JSON.stringify(want),said);
      playPhrase(phrase);
    }
  };
  const untap=k=>{if(!res)setPlaced(placed.filter((_,x)=>x!==k));};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.25}}>{phrase.en}</div>
    <div style={{fontSize:15,color:C.sub}}>Tap the words in order.</div>
    <div style={{display:"flex",gap:8,flexWrap:"wrap",minHeight:48}}>
      {Array.from({length:n},(_,k)=>{
        const j=placed[k];
        return j!==undefined
          ?<button key={k} lang="hu" aria-label={`Remove ${step.tiles[j]}`} disabled={!!res} onClick={()=>untap(k)} style={tileStyle(!!res)}>{step.tiles[j]}</button>
          :<div key={k} aria-hidden style={{minWidth:72,minHeight:48,boxSizing:"border-box",border:`2px dashed ${C.sub}`,borderRadius:12}}/>;
      })}
    </div>
    {res
      ?<div>
        <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.15}}>{phrase.hu}</div>
        {phrase.pr&&<div style={{fontSize:16,color:C.sub}}>{phrase.pr}</div>}
      </div>
      :<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {step.tiles.map((t,i)=>placed.includes(i)
          // A used tile keeps its place, hidden, so the others never move.
          ?<button key={i} aria-hidden tabIndex={-1} disabled style={{...tileStyle(true),visibility:"hidden"}}>{t}</button>
          :<button key={i} lang="hu" onClick={()=>tap(i)} style={tileStyle(false)}>{t}</button>)}
      </div>}
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":"Not quite."}/>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
function WordFinish({lesson,stats,missed,ctx,onDone,onNext}){
  const settled=useSettled();
  const level=levelOf("w",lesson.id);
  const step=nextStep(stats);
  const doneN=level?levelDone(stats,level):0;
  return <LessonFrame ctx={ctx}
    footer={step
      ?<div style={{display:"flex",flexDirection:"column",gap:10}}>
        <button onClick={settled(()=>onNext(step))} style={bigBtn("primary")}>{`Next: ${step.title}`}</button>
        <button onClick={settled(onDone)} style={bigBtn("card")}>Done</button>
      </div>
      :<button onClick={settled(onDone)} style={bigBtn("primary")}>Done</button>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>Lesson finished</div>
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      {lesson.words.map(id=>{const w=getWord(id);return <div key={id} style={{display:"flex",alignItems:"center",gap:12,minHeight:42}}>
        <div style={{flex:1,minWidth:0}}>
          <div lang="hu" style={{fontSize:20,fontWeight:800,color:C.text}}>{w.hu}</div>
          <div style={{fontSize:15,color:C.sub}}>{w.en} · {LEVEL_NAMES[boxLevel(stats.words[id])]}{missed[id]&&<b style={{color:C.text}}> · needs another go</b>}</div>
        </div>
        <LevelBar level={boxLevel(stats.words[id])}/>
      </div>;})}
    </div>
    {level&&<div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>
      {doneN===level.steps.length?`Level finished: ${level.title}`:`${level.title}: ${doneN} of ${level.steps.length} steps done`}
    </div>}
  </LessonFrame>;
}
// queue: built once per start. pos: index of the step on screen. res: the answer to this step, once given.
function WordLessonPlayer({lesson,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [queue,setQueue]=useState(null);
  const [pos,setPos]=useState(0);
  const [res,setRes]=useState(null);          // {ok, chosen, again}
  const [missed,setMissed]=useState({});      // word id -> true, for hear and pick misses
  const saved=useRef(false);
  const auto=statsApi.stats.settings.autoPlayAudio!==false;
  const start=known=>{setQueue(buildWordLesson(lesson,known));setPos(0);setRes(null);setMissed({});};
  const total=queue?queue.filter(s=>!s.again).length:0;
  const doneCount=queue?queue.slice(0,pos).filter(s=>!s.again).length:0;
  const filled=queue?Math.min(6,Math.round(6*doneCount/total)):0;
  // For a report: which lesson, which step, and the word or phrase on screen.
  const report=()=>{
    const q=queue?.[pos];
    onReport([`Word lesson: ${lesson.title} (${lesson.id})`,`Step: ${!queue?"Introduction":q?q.type:"Finished"}`,...(q?[`On screen: ${q.word||q.phrase||q.sound}`]:[])]);
  };
  const ctx={onExit,onReport:report,filled,huVoiceAvail,auto};
  if(!queue)return <WordIntro lesson={lesson} ctx={ctx} onStart={start}/>;
  if(pos>=queue.length)return <WordFinish lesson={lesson} stats={statsApi.stats} missed={missed} ctx={{...ctx,filled:6}} onDone={onDone} onNext={onNext}/>;

  // A miss goes to the end of the queue once only. A second miss is only recorded.
  const step=queue[pos];
  const answer=(ok,chosen,wordId)=>{
    if(res)return;
    let again=false;
    if(!ok){
      if(wordId)setMissed(m=>({...m,[wordId]:true}));
      if(!step.again){again=true;setQueue(q=>[...q,{...step,again:true}]);}
    }
    setRes({ok,chosen,again});
  };
  const next=()=>{
    // Saved once, when the last step is left.
    if(pos+1>=queue.length&&!saved.current){
      saved.current=true;
      lesson.words.forEach(id=>statsApi.markWord(id,!missed[id]));
      statsApi.finishWordLesson(lesson.id);
    }
    setRes(null);
    setPos(pos+1);
  };
  const word=step.word?getWord(step.word):null;
  if(step.type==="meet")return <WordMeet key={pos} word={word} ctx={ctx} onNext={next}/>;
  if(step.type==="hear")return <WordHear key={pos} word={word} options={step.options} ctx={ctx} res={res} answer={answer} next={next}/>;
  if(step.type==="pick")return <WordPick key={pos} word={word} options={step.options} ctx={ctx} res={res} answer={answer} next={next}/>;
  return <WordPhrase key={pos} phrase={lesson.phrases.find(p=>p.id===step.phrase)} step={step} ctx={ctx} res={res} answer={answer} next={next}/>;
}

// ─── SOUND LESSON PLAYER ──────────────────────────────────────────────────
// ── Sound lesson: meet a sound, fill in its letter by ear, read a word's guide, tell two words apart.
// Same frame, buttons and queue as the word lesson. Sounds are never practised: this never calls markWord.
// Only the finish saves, once, through finishWordLesson, so the lesson counts as a step on the path.

// The example word. The sound's letter is red and underlined, so colour is not the only cue.
// `blank` shows a gap for the letter instead (spell step). Without a letter to show, the whole word.
function HuWord({word,sound,blank=false}){
  const cut=sound&&cutWord(sound);
  if(!cut)return word.hu;
  return <>{cut[0]}{blank
    ?<span role="img" aria-label="missing letter" style={{display:"inline-block",width:"0.7em",borderBottom:`3px solid ${C.text}`}}>&nbsp;</span>
    :<span style={{color:C.red,fontWeight:900,textDecoration:"underline",textDecorationThickness:3,textUnderlineOffset:4}}>{cut[1]}</span>}{cut[2]}</>;
}
// After an answer: the whole word with its guide.
function WordGuide({word,sound}){
  return <div>
    <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.15}}><HuWord word={word} sound={sound}/></div>
    <div lang="hu" style={{fontSize:16,color:C.sub}}>{word.pr}</div>
  </div>;
}
// Shown under the play button when there is no sound to go by.
function CantHear({onClick}){
  return <button onClick={onClick} style={{background:"none",border:"none",color:C.teal,fontSize:15,fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit",minHeight:44,padding:"0 6px"}}>Can't hear it?</button>;
}
function SoundIntro({lesson,ctx,onStart}){
  return <LessonFrame ctx={ctx}
    footer={<div style={{display:"flex",flexDirection:"column",gap:10}}>
      <button onClick={()=>onStart(false)} style={bigBtn("primary")}>Start</button>
      <button onClick={()=>onStart(true)} style={bigBtn("card")}>I know these</button>
    </div>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{lesson.title}</div>
    <div style={{fontSize:17,color:C.sub}}>{lesson.sub}</div>
    <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{`${lesson.sounds.length} sounds · about 3 minutes`}</div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:6}}>
      {lesson.sounds.map(x=><span key={x.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:12,padding:"8px 12px",fontSize:22,fontWeight:800}}>{x.letter}</span>)}
    </div>
  </LessonFrame>;
}
function SoundMeet({sound,ctx,onNext}){
  const settled=useSettled();
  const w=getSoundWord(sound.word);
  const play=()=>playWord(w);
  useEffect(()=>{if(ctx.auto)play();},[]);
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>Next</button>}>
    <div lang="hu" style={{fontSize:sound.letter.length>3?40:72,fontWeight:900,color:C.text,lineHeight:1}}>{sound.letter}</div>
    {sound.guide&&<div style={{fontSize:20,fontWeight:700,color:C.text}}>{sound.guide===sound.letter?"Our guide writes it the same way":`Our guide writes: ${sound.guide}`}</div>}
    <div style={{fontSize:17,color:C.text,lineHeight:1.35}}>{sound.tip}</div>
    <div style={{display:"flex",alignItems:"center",gap:12,background:C.card,border:`2px solid ${C.border}`,borderRadius:14,padding:10}}>
      <PlayBtn label={`Play ${w.hu}`} onClick={play}/>
      <div style={{minWidth:0}}>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}><HuWord word={w} sound={sound}/></div>
        <div lang="hu" style={{fontSize:16,color:C.sub}}>{w.pr}</div>
        <div style={{fontSize:17,color:C.text}}>{w.en}</div>
      </div>
    </div>
    <div style={{fontSize:20,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>Say it out loud.</div>
  </LessonFrame>;
}
// Fill in the missing letter by ear. Without sound, the guide shows instead, so it can still be answered.
function SoundSpell({sound,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [asked,setAsked]=useState(false);
  const w=getSoundWord(sound.word);
  const hear=()=>playWord(w,{onFail:()=>setSilent(true)});
  useEffect(()=>{if(ctx.auto)hear();},[]);
  const guide=!ctx.auto||silent||asked;
  const pick=opt=>{if(!res)answer(opt===sound.letter,opt,sound.id);};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.2}}>What's missing?</div>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0,width:96}}>
        <PlayBtn label={`Play ${w.hu}`} onClick={hear}/>
        {/* Keeps its height, so the answers never move. */}
        <div style={{minHeight:44,display:"flex",alignItems:"center"}}>{guide?<span lang="hu" style={{fontSize:15,color:C.sub}}>{w.pr}</span>:!res&&<CantHear onClick={()=>setAsked(true)}/>}</div>
      </div>
      <div style={{minWidth:0}}>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}><HuWord word={w} sound={sound} blank={!res}/></div>
        <div style={{fontSize:17,color:C.text}}>{w.en}</div>
      </div>
    </div>
    <div style={{display:"flex",gap:8}}>
      {options.map(opt=><button key={opt} lang="hu" disabled={!!res} onClick={()=>pick(opt)}
        style={{...wordOpt(res,opt,sound.letter),flex:1,minWidth:0,padding:"4px 6px",fontSize:24,fontWeight:800}}>{opt}</button>)}
    </div>
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<><Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":`Not quite. It's ${sound.letter}.`}/><WordGuide word={w} sound={sound}/></>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
// Read the word and pick its guide. Nothing plays before the answer; the clip plays after it.
function SoundRead({sound,options,ctx,res,answer,next}){
  const w=getSoundWord(sound.word);
  const pick=opt=>{if(res)return;answer(opt===w.pr,opt,sound.id);playWord(w);};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.2}}>How is it said?</div>
    <div>
      <div lang="hu" style={{fontSize:34,fontWeight:800,color:C.text,lineHeight:1.15}}>{w.hu}</div>
      <div style={{fontSize:17,color:C.text}}>{w.en}</div>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {options.map(opt=><button key={opt} lang="hu" disabled={!!res} onClick={()=>pick(opt)} style={{...wordOpt(res,opt,w.pr),textAlign:"left",fontSize:20}}>{opt}</button>)}
    </div>
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<><Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":"Not quite."}/><WordGuide word={w} sound={sound}/></>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
// Hear one word of a pair and say which it was. `word` is a SOUND_WORDS id; `options` the pair's ids.
function SoundPair({word,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [asked,setAsked]=useState(false);
  const [order]=useState(()=>shuffle(options));   // a new order each time the step is shown
  const target=getSoundWord(word);
  const hear=()=>playWord(target,{onFail:()=>setSilent(true)});
  useEffect(()=>{if(ctx.auto)hear();},[]);
  const guide=!ctx.auto||silent||asked;
  const pick=id=>{if(res)return;answer(id===word,id,word);playWord(target);};
  return <LessonFrame ctx={ctx} footer={res?<button onClick={next} style={bigBtn("primary")}>Next</button>:null}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.2}}>Which one do you hear?</div>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0,width:96}}>
        <PlayBtn label="Play" onClick={hear}/>
        {/* Keeps its height, so the answers never move. */}
        <div style={{minHeight:44,display:"flex",alignItems:"center"}}>{guide?<span lang="hu" style={{fontSize:15,color:C.sub}}>{target.pr}</span>:!res&&<CantHear onClick={()=>setAsked(true)}/>}</div>
      </div>
      <div style={{fontSize:17,color:C.text,lineHeight:1.3}}>Tap the word you hear.</div>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {order.map(id=>{const o=getSoundWord(id);return <button key={id} disabled={!!res} onClick={()=>pick(id)}
        style={{...wordOpt(res,id,word),textAlign:"left",display:"flex",flexDirection:"column",gap:2}}>
        <span lang="hu" style={{fontSize:22,fontWeight:800}}>{o.hu}</span>
        <span style={{fontSize:15,fontWeight:400,color:"inherit"}}>{o.en}</span>
      </button>;})}
    </div>
    <div style={{marginTop:"auto",paddingBottom:6,display:"flex",flexDirection:"column",gap:6}}>
      {res&&<><Verdict ok={res.ok} text={res.ok?"Ügyes vagy!":"Not quite."}/><WordGuide word={target}/></>}
      {res?.again&&<div aria-live="polite" style={{fontSize:15,color:C.sub}}>You'll see it again.</div>}
    </div>
  </LessonFrame>;
}
function SoundFinish({lesson,stats,missed,ctx,onDone,onNext}){
  const settled=useSettled();
  const level=levelOf("s",lesson.id);
  const step=nextStep(stats);
  const doneN=level?levelDone(stats,level):0;
  const pairMissed=(lesson.pair||[]).some(id=>missed[id]);
  return <LessonFrame ctx={ctx}
    footer={step
      ?<div style={{display:"flex",flexDirection:"column",gap:10}}>
        <button onClick={settled(()=>onNext(step))} style={bigBtn("primary")}>{`Next: ${step.title}`}</button>
        <button onClick={settled(onDone)} style={bigBtn("card")}>Done</button>
      </div>
      :<button onClick={settled(onDone)} style={bigBtn("primary")}>Done</button>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>Lesson finished</div>
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      {lesson.sounds.map(x=>{const w=getSoundWord(x.word);return <div key={x.id} style={{display:"flex",alignItems:"center",gap:12,minHeight:42}}>
        <div lang="hu" style={{fontSize:20,fontWeight:900,color:C.text,width:72,flexShrink:0}}>{x.letter}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:15,color:C.sub}}>{[x.guide&&x.guide!==x.letter&&`Guide: ${x.guide}`,missed[x.id]&&"needs another go"].filter(Boolean).join(" · ")}</div>
          <div style={{fontSize:15,color:C.text}}><span lang="hu" style={{fontWeight:800}}>{w.hu}</span> · {w.en}</div>
        </div>
      </div>;})}
      {pairMissed&&<div style={{fontSize:15,color:C.text,marginTop:4}}>
        <span lang="hu" style={{fontWeight:800}}>{lesson.pair.map(id=>getSoundWord(id).hu).join(" / ")}</span>
        <b> · needs another go</b>
      </div>}
    </div>
    {level&&<div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>
      {doneN===level.steps.length?`Level finished: ${level.title}`:`${level.title}: ${doneN} of ${level.steps.length} steps done`}
    </div>}
  </LessonFrame>;
}
// queue: built once per start. pos: index of the step on screen. res: the answer to this step, once given.
function SoundLessonPlayer({lesson,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [queue,setQueue]=useState(null);
  const [pos,setPos]=useState(0);
  const [res,setRes]=useState(null);          // {ok, chosen, again}
  const [missed,setMissed]=useState({});      // sound or word id -> true, for missed answers
  const saved=useRef(false);
  const auto=statsApi.stats.settings.autoPlayAudio!==false;
  const start=known=>{setQueue(buildSoundLesson(lesson,known));setPos(0);setRes(null);setMissed({});};
  const total=queue?queue.filter(s=>!s.again).length:0;
  const doneCount=queue?queue.slice(0,pos).filter(s=>!s.again).length:0;
  const filled=queue?Math.min(6,Math.round(6*doneCount/total)):0;
  // For a report: which lesson, which step, and the word or phrase on screen.
  const report=()=>{
    const q=queue?.[pos];
    onReport([`Sound lesson: ${lesson.title} (${lesson.id})`,`Step: ${!queue?"Introduction":q?q.type:"Finished"}`,...(q?[`On screen: ${q.word||q.phrase||q.sound}`]:[])]);
  };
  const ctx={onExit,onReport:report,filled,huVoiceAvail,auto};
  if(!queue)return <SoundIntro lesson={lesson} ctx={ctx} onStart={start}/>;
  if(pos>=queue.length)return <SoundFinish lesson={lesson} stats={statsApi.stats} missed={missed} ctx={{...ctx,filled:6}} onDone={onDone} onNext={onNext}/>;

  // A miss goes to the end of the queue once only. A second miss is only recorded.
  const step=queue[pos];
  const answer=(ok,chosen,id)=>{
    if(res)return;
    let again=false;
    if(!ok){
      if(id)setMissed(m=>({...m,[id]:true}));
      if(!step.again){again=true;setQueue(q=>[...q,{...step,again:true}]);}
    }
    setRes({ok,chosen,again});
  };
  const next=()=>{
    // Saved once, when the last step is left.
    if(pos+1>=queue.length&&!saved.current){
      saved.current=true;
      statsApi.finishWordLesson(lesson.id);
    }
    setRes(null);
    setPos(pos+1);
  };
  const sound=step.sound?lesson.sounds.find(x=>x.id===step.sound):null;
  if(step.type==="meet")return <SoundMeet key={pos} sound={sound} ctx={ctx} onNext={next}/>;
  if(step.type==="spell")return <SoundSpell key={pos} sound={sound} options={step.options} ctx={ctx} res={res} answer={answer} next={next}/>;
  if(step.type==="read")return <SoundRead key={pos} sound={sound} options={step.options} ctx={ctx} res={res} answer={answer} next={next}/>;
  return <SoundPair key={pos} word={step.word} options={step.options} ctx={ctx} res={res} answer={answer} next={next}/>;
}
// Every sound, to look up again. Opened from Your Hungarian.
function SoundsScreen({onBack}){
  const sounds=SOUND_LESSONS.flatMap(l=>l.sounds);
  return <div>
    <Header title="Hungarian sounds" sub="Look any sound up again" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px",display:"flex",flexDirection:"column",gap:10}}>
      {sounds.map(x=>{const w=getSoundWord(x.word);return <div key={x.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"12px 14px",display:"flex",gap:12,alignItems:"center"}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap"}}>
            <span lang="hu" style={{fontSize:26,fontWeight:900,color:C.text}}>{x.letter}</span>
            {x.guide&&x.guide!==x.letter&&<span style={{fontSize:15,fontWeight:700,color:C.sub}}>{`Guide: ${x.guide}`}</span>}
          </div>
          <div style={{fontSize:15,color:C.text,lineHeight:1.35,marginTop:2}}>{x.tip}</div>
          <div style={{fontSize:15,color:C.text,marginTop:6}}><span lang="hu" style={{fontWeight:800}}>{w.hu}</span> <span lang="hu" style={{color:C.sub}}>{w.pr}</span> · {w.en}</div>
        </div>
        <PlayBtn label={`Play ${w.hu}`} size={44} onClick={()=>playWord(w)}/>
      </div>;})}
    </div>
  </div>;
}

// ─── PATH SCREENS: home, your Hungarian, scene finished, practice ──────────────────────

const visuallyHidden={position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)",whiteSpace:"nowrap"};
const rowBtn={display:"flex",alignItems:"center",gap:12,width:"100%",minHeight:60,padding:"8px 12px",boxSizing:"border-box",background:C.card,border:`2px solid ${C.border}`,borderRadius:14,textAlign:"left",fontFamily:"inherit",color:C.text,cursor:"pointer"};
const DAY_NAMES=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
function plural(n,one,many=one+"s"){return `${n} ${n===1?one:many}`;}

// Of the scenes already played, the one that suits this time of day. Same ranking as suggestMoment:
// lines said at home least recently first, never-said first. Falls back to any played scene.
function suggestPlayed(stats,now=new Date()){
  const played=MOMENTS.filter(m=>stats.moments[m.id]?.runs>0);
  if(!played.length)return null;
  const h=now.getHours(), weekend=now.getDay()===0||now.getDay()===6;
  const fits=played.filter(m=>(m.hours||[]).some(([a,b])=>h>=a&&h<b)&&!(weekend&&m.weekdaysOnly));
  const rank=m=>[saidAtHome(stats,m)>0?1:0,stats.moments[m.id]?.last||""];
  return (fits.length?fits:played).reduce((best,m)=>{
    const a=rank(m), b=rank(best);
    return a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1])?m:best;
  });
}

// The big card's picture: a scene's first picture, or up to three word pictures, or three words on mustard.
function NextPic({step}){
  if(step.kind==="m")return <ScenePicture moment={step.item} style={{height:200}}/>;
  if(step.kind==="s")return <div style={{height:200,display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:12,boxSizing:"border-box",background:C.bg}}>
    {step.item.sounds.slice(0,3).map(x=><span key={x.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:14,padding:"10px 14px",fontSize:26,fontWeight:800}}>{x.letter}</span>)}
  </div>;
  const words=step.item.words.map(getWord), pics=words.filter(w=>w.pic).slice(0,3);
  if(pics.length)return <div style={{height:200,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:12,boxSizing:"border-box",background:C.line}}>
    {pics.map(w=><WordPic key={w.id} word={w} style={pics.length===1?{width:176,height:176}:{width:96,height:96}}/>)}
  </div>;
  return <div style={{height:200,display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"center",gap:10,padding:12,boxSizing:"border-box",background:C.bg}}>
    {words.slice(0,3).map(w=><span key={w.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:14,padding:"10px 14px",fontSize:26,fontWeight:800}}>{w.hu}</span>)}
  </div>;
}

// A small square for a path step: the scene's first picture, a word's picture, or a short word.
function PathThumb({step}){
  const box={width:48,height:48,flexShrink:0,borderRadius:10,overflow:"hidden",boxSizing:"border-box"};
  if(step.kind==="m")return <ScenePicture moment={step.item} style={box}/>;
  if(step.kind==="s")return <span lang="hu" style={{...box,background:C.mustard,color:C.text,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:900}}>{step.item.sounds[0].letter}</span>;
  const words=step.item.words.map(getWord), pic=words.find(w=>w.pic);
  if(pic)return <WordPic word={pic} style={box}/>;
  const short=words.map(w=>w.hu.split(" ")[0]), text=short.find(t=>t.length>2&&t.length<6)||short.find(t=>t.length===6)||short[0];
  return <span lang="hu" style={{...box,background:C.mustard,color:C.text,display:"flex",alignItems:"center",justifyContent:"center",fontSize:text.length>5?11:14,fontWeight:800}}>{text}</span>;
}

function PathStep({step,stats,isNext,first,last,onOpen}){
  const done=stepDone(stats,[step.kind,step.id]);
  const pill={fontSize:12,fontWeight:800,color:C.text,background:C.mustard,borderRadius:8,padding:"2px 7px"};
  const blocks=(levels,what)=><span role="img" aria-label={`${what}: ${levels.map(n=>LEVEL_NAMES[n]).join(", ")}`} style={{display:"inline-flex",gap:3}}>
    {levels.map((n,i)=><span key={i} aria-hidden style={{width:12,height:12,borderRadius:3,background:LEVEL_COLOURS[n],border:`1px solid ${C.sub}`}}/>)}
  </span>;
  let detail;
  if(step.kind==="w"){
    const ws=step.item.words;
    detail=<><span>{plural(ws.length,"word")}</span>{done&&blocks(ws.map(id=>boxLevel(stats.words[id])),"Words")}</>;
  } else if(step.kind==="s"){
    detail=<span>{plural(step.item.sounds.length,"sound")}</span>;
  } else {
    const m=step.item, played=(stats.moments[m.id]?.runs||0)>0, levels=lineLevels(stats,m);
    const total=sceneEndings(m).length, found=foundEndings(stats,m).length;
    detail=played||found?<>
      <span>{found} of {total} {total===1?"ending":"endings"}</span>
      {blocks(levels,"Lines")}
      {stats.moments[m.id]?.complete&&<span style={pill}>Complete</span>}
    </>:<span>Scene</span>;
    if(saidAtHome(stats,m)>0)detail=<>{detail}<span style={pill}>said at home</span></>;
  }
  return <button type="button" onClick={()=>onOpen(step)} style={{...rowBtn,position:"relative",border:"none",borderRadius:0,background:"none",padding:"8px 0"}}>
    {/* The line that joins the steps runs behind the pictures. */}
    <span aria-hidden style={{position:"absolute",left:22,width:4,top:first?"50%":0,bottom:last?"50%":0,background:done?C.teal:C.line}}/>
    <span aria-hidden style={{display:"flex",flexShrink:0,position:"relative"}}><PathThumb step={step}/></span>
    <span style={{flex:1,minWidth:0}}>
      <span style={{display:"block",fontSize:16,fontWeight:800,lineHeight:1.25}}>{step.title}</span>
      <span style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:6,fontSize:13,color:C.sub,marginTop:3}}>{detail}</span>
    </span>
    {done&&<>
      <span aria-hidden style={{width:28,height:28,borderRadius:"50%",background:C.teal,color:C.white,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,flexShrink:0}}>✓</span>
      <span style={visuallyHidden}>Done</span>
    </>}
    {!done&&isNext&&<span style={{background:C.red,color:C.white,borderRadius:8,padding:"4px 10px",fontSize:13,fontWeight:800,flexShrink:0}}>Next</span>}
  </button>;
}

function HomeScreen({statsApi,onOpenStep,onOpenProgress,onOpenPractice,onOpenSettings}){
  const {stats,answerTonight}=statsApi;
  const now=new Date();
  const [answered,setAnswered]=useState(null);   // moment id once a tonight question is answered
  const pending=getPendingTonight(stats);
  const hour=now.getHours();
  const greet=hour<10?["Jó reggelt!","Good morning"]:hour<18?["Jó napot!","Good afternoon"]:["Jó estét!","Good evening"];
  const next=nextStep(stats);
  const good=suggestPlayed(stats,now);
  const when=hour<12?"this morning":hour<18?"this afternoon":"this evening";
  const daysWeek=weekDays(stats).filter(Boolean).length, due=getDuePractice(stats).length;
  // Only the level you are on starts open, so the path never looks like 21 things to do.
  const [open,setOpen]=useState(()=>({[(next?.level||LEVELS[0]).id]:true}));
  const startBtn={width:"100%",minHeight:48,marginTop:14,padding:13,borderRadius:14,border:"none",background:C.red,color:C.white,fontSize:16,fontWeight:800,cursor:"pointer",fontFamily:"inherit"};

  return <div>
    <div style={{padding:"18px 16px 14px",display:"flex",alignItems:"center",gap:10}}>
      <div style={{flex:1}}>
        <div lang="hu" style={{fontSize:28,fontWeight:900,color:C.text,letterSpacing:-0.5}}>{greet[0]}</div>
        <div style={{fontSize:14,color:C.sub,marginTop:2}}>{greet[1]}</div>
      </div>
      <button onClick={onOpenSettings} title="Settings" aria-label="Settings"
        style={{background:"none",border:"none",color:C.sub,fontSize:22,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44,flexShrink:0}}>⚙️</button>
    </div>
    <div style={{padding:"4px 16px 80px"}}>
      {pending&&answered!==pending.moment.id&&<div style={{background:C.mustard,borderRadius:16,padding:"16px",marginBottom:16}}>
        <div style={{fontSize:14,color:C.text}}>Last time you picked</div>
        <div lang="hu" style={{fontSize:20,fontWeight:800,color:C.text,marginTop:2}}>{pending.line.hu}</div>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button onClick={()=>{answerTonight(pending.moment.id,true);setAnswered(pending.moment.id);}}
            style={{flex:1,minHeight:44,padding:"10px",borderRadius:12,border:"none",background:C.teal,color:C.white,fontSize:15,fontWeight:800,cursor:"pointer"}}>I said it</button>
          <button onClick={()=>{answerTonight(pending.moment.id,false);setAnswered(pending.moment.id);}}
            style={{flex:1,minHeight:44,padding:"10px",borderRadius:12,border:`2px solid ${C.border}`,background:C.card,color:C.text,fontSize:15,fontWeight:800,cursor:"pointer"}}>Not yet</button>
        </div>
      </div>}

      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,overflow:"hidden"}}>
        {next?<>
          <NextPic step={next}/>
          <div style={{padding:16}}>
            <div style={{fontSize:14,color:C.sub}}>Level {LEVELS.indexOf(next.level)+1} · {next.level.title}</div>
            <div style={{fontSize:20,fontWeight:800,color:C.text,marginTop:2}}>{next.title}</div>
            <div style={{fontSize:14,color:C.sub,marginTop:2}}>{next.kind==="w"
              ?`${plural(next.item.words.length,"word")} · about 3 minutes`
              :next.kind==="s"?`${plural(next.item.sounds.length,"sound")} · about 3 minutes`
              :`${plural(sayLines(next.item).length,"line")} · about 4 minutes`}</div>
            <button onClick={()=>onOpenStep(next)} style={startBtn}>Start</button>
          </div>
        </>:<div style={{padding:16}}>
          <div style={{fontSize:20,fontWeight:800,color:C.text}}>You've been through the whole path</div>
          <button onClick={()=>onOpenStep(getStep(["m",suggestMoment(stats,now).id]))} style={startBtn}>Start</button>
        </div>}
      </div>

      {good&&!(next?.kind==="m"&&next.id===good.id)&&<button onClick={()=>onOpenStep(getStep(["m",good.id]))} style={{...rowBtn,marginTop:12}}>
        <span aria-hidden style={{display:"flex",flexShrink:0}}><ScenePicture moment={good} style={{width:48,height:48,borderRadius:10}}/></span>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",fontSize:13,color:C.sub}}>Good for {when}</span>
          <span style={{display:"block",fontSize:16,fontWeight:800}}>{good.title}</span>
        </span>
        <span aria-hidden style={{fontSize:18,color:C.dim}}>›</span>
      </button>}

      <button onClick={onOpenProgress} style={{...rowBtn,marginTop:12,padding:"8px 12px"}}>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",fontSize:16,fontWeight:800}}>Your Hungarian</span>
          <span style={{display:"block",fontSize:14,color:C.sub}}>{[stats.days.length>0&&`${plural(daysWeek,"day")} this week`,due>0&&`${due} due today`].filter(Boolean).join(" · ")||"See what you've learned"}</span>
        </span>
        <span aria-hidden style={{fontSize:18,color:C.dim}}>›</span>
      </button>

      <h2 style={{fontSize:18,fontWeight:800,color:C.text,margin:"24px 0 10px"}}>Your path</h2>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {LEVELS.map((level,i)=>{const n=levelDone(stats,level), all=n===level.steps.length, on=!!open[level.id];
          return <section key={level.id} style={{background:C.card,border:`2px solid ${C.border}`,borderRadius:16,overflow:"hidden"}}>
            <button aria-expanded={on} onClick={()=>setOpen({...open,[level.id]:!on})}
              style={{display:"flex",alignItems:"center",gap:12,width:"100%",minHeight:64,padding:"10px 12px",border:"none",background:"none",textAlign:"left",fontFamily:"inherit",color:C.text,cursor:"pointer"}}>
              <span aria-hidden style={{width:40,height:40,borderRadius:12,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,background:all?C.teal:C.mustard,color:all?C.white:C.text}}>{all?"✓":i+1}</span>
              <span style={{flex:1,minWidth:0}}>
                <span style={{display:"block",fontSize:17,fontWeight:800}}>{level.title}</span>
                <span style={{display:"block",fontSize:14,color:C.sub}}>{n>0?`${n} of ${level.steps.length} steps done`:level.sub}</span>
                <span aria-hidden style={{display:"flex",gap:3,marginTop:6}}>{level.steps.map(x=><span key={x.join(":")} style={{flex:1,height:6,borderRadius:3,background:stepDone(stats,x)?C.teal:C.line}}/>)}</span>
              </span>
              <span aria-hidden style={{fontSize:18,color:C.sub,transform:on?"rotate(90deg)":"none"}}>›</span>
            </button>
            {on&&<div style={{padding:"0 12px 8px"}}>
              {level.steps.map((x,k)=>{const step=getStep(x);return <PathStep key={x.join(":")} step={step} stats={stats} first={k===0} last={k===level.steps.length-1}
                isNext={!!next&&next.kind===step.kind&&next.id===step.id} onOpen={onOpenStep}/>;})}
            </div>}
          </section>;})}
      </div>

      <div style={{textAlign:"center",marginTop:24}}>
        <button onClick={onOpenPractice}
          style={{minHeight:44,padding:"10px 16px",background:"none",border:"none",color:C.teal,fontSize:15,fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>Old word practice</button>
      </div>
    </div>
  </div>;
}

// ── Your Hungarian: what is learned, this week, endings, and what to practise.
function ProgressScreen({statsApi,onBack,onPractise,onOpenSounds}){
  const {stats}=statsApi;
  const lines=MOMENTS.flatMap(m=>sayLines(m).map(l=>({m,l})));
  const total=WORDS.length+lines.length;
  const levels=[...WORDS.map(w=>boxLevel(stats.words[w.id])),...lines.map(({m,l})=>boxLevel(stats.lines[lineKey(m,l)]))];
  const segs=[3,2,1,0].map(n=>({n,name:LEVEL_NAMES[n],count:levels.filter(x=>x===n).length}));
  const started=total-segs[3].count;
  const week=weekDays(stats), weekN=week.filter(Boolean).length;
  const endingsTotal=MOMENTS.reduce((n,m)=>n+sceneEndings(m).length,0);
  const endingsFound=MOMENTS.reduce((n,m)=>n+foundEndings(stats,m).length,0);
  const complete=MOMENTS.filter(m=>stats.moments[m.id]?.complete).length;
  const said=countSaid(stats);
  const close=closestToComplete(stats);
  const closeLeft=close&&[close.lines&&plural(close.lines,"line"),close.endings&&plural(close.endings,"ending")].filter(Boolean).join(" and ");
  const due=getDuePractice(stats);
  const card={background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:16,marginBottom:12};
  const head={fontSize:15,fontWeight:800,color:C.text,margin:"0 0 10px"};

  return <div>
    <Header title="Your Hungarian" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px"}}>
      {due.length>0&&<button onClick={onPractise} style={{...bigBtn("primary"),marginBottom:12}}>{`Practise ${plural(due.length,"item")} due today`}</button>}
      <button onClick={onOpenSounds} style={{...rowBtn,marginBottom:12,padding:"8px 12px"}}>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",fontSize:16,fontWeight:800}}>Hungarian sounds</span>
          <span style={{display:"block",fontSize:14,color:C.sub}}>The letters and how they're said</span>
        </span>
        <span aria-hidden style={{fontSize:18,color:C.dim}}>›</span>
      </button>
      <div style={card}>
        <h2 style={head}>Words and lines</h2>
        <div style={{display:"flex",alignItems:"baseline",gap:8,flexWrap:"wrap"}}>
          <span style={{fontSize:40,fontWeight:900,color:C.text,lineHeight:1}}>{started}</span>
          <span style={{fontSize:16,color:C.sub}}>of {total} words and lines started</span>
        </div>
        <div role="img" aria-label={segs.map(s=>`${s.count} ${s.name}`).join(", ")}
          style={{display:"flex",height:14,borderRadius:7,overflow:"hidden",border:`1.5px solid ${C.border}`,margin:"14px 0"}}>
          {segs.filter(s=>s.count).map(s=><div key={s.n} aria-hidden style={{flex:s.count,background:LEVEL_COLOURS[s.n]}}/>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {segs.map(s=><div key={s.n} style={{display:"flex",alignItems:"center",gap:8,fontSize:15}}>
            <span aria-hidden style={{width:14,height:14,borderRadius:4,background:LEVEL_COLOURS[s.n],border:`1px solid ${C.border}`,flexShrink:0}}/>
            <span style={{color:C.text,fontWeight:700}}>{s.name}</span>
            <span style={{color:C.sub}}>{s.count}</span>
          </div>)}
        </div>
      </div>

      <div style={card}>
        <h2 style={head}>{plural(weekN,"day")} this week</h2>
        <div style={{display:"flex",justifyContent:"space-between",gap:4}}>
          {week.map((on,i)=><span key={i} role="img" aria-label={`${DAY_NAMES[i]}, ${on?"practised":"not practised"}`}
            style={{width:40,height:40,borderRadius:"50%",boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,background:on?C.teal:C.card,color:on?C.white:C.text,border:`2px solid ${on?C.teal:C.border}`}}>{"MTWTFSS"[i]}</span>)}
        </div>
        <div style={{fontSize:14,color:C.sub,marginTop:10}}>{plural(stats.days.length,"day")} in total</div>
      </div>

      <div style={card}>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {[[`${endingsFound} of ${endingsTotal}`,"endings found"],
            [`${complete} of ${MOMENTS.length}`,"scenes complete"],
            [said,`${said===1?"time":"times"} a line was said at home`]].map(([big,label],i)=>
            <div key={i} style={{display:"flex",alignItems:"baseline",gap:10}}>
              <span style={{fontSize:22,fontWeight:900,color:C.text,minWidth:88}}>{big}</span>
              <span style={{fontSize:15,color:C.sub}}>{label}</span>
            </div>)}
        </div>
      </div>

      {close&&<div style={card}>
        <h2 style={head}>Closest to complete</h2>
        <div style={{fontSize:17,fontWeight:800,color:C.text}}>{close.moment.title}</div>
        <div style={{fontSize:15,color:C.sub,marginTop:2}}>{closeLeft?`${closeLeft} to go`:"Nothing left to do"}</div>
      </div>}

    </div>
  </div>;
}

// ── Scene finished: shown after "That's my line". `before` is the line levels when the scene was opened.
function SceneFinished({moment,ending,before,nearly=[],statsApi,onDone,onAgain,onNext,onReport}){
  const {stats}=statsApi;
  const settled=useSettled();
  const today=localDate();
  const levels=lineLevels(stats,moment);
  const total=sceneEndings(moment).length, found=foundEndings(stats,moment).length;
  const next=nextStep(stats);
  const lvl=levelOf("m",moment.id);
  // Primary is Next, or Done when the path is finished; the row holds Done (only beside Next) and Play again.
  const row=[
    next&&<button key="done" onClick={settled(onDone)} style={{...bigBtn("card"),flex:1}}>Done</button>,
    found<total&&<button key="again" onClick={settled(onAgain)} style={{...bigBtn("card"),flex:1}}>Play again</button>,
  ].filter(Boolean);

  return <LessonFrame ctx={{onExit:onDone,onReport,filled:6}}
    footer={<div style={{display:"flex",flexDirection:"column",gap:8}}>
      {next
        ?<button onClick={settled(()=>onNext(next))} style={bigBtn("primary")}>{`Next: ${next.title}`}</button>
        :<button onClick={settled(onDone)} style={bigBtn("primary")}>Done</button>}
      {row.length>0&&<div style={{display:"flex",gap:10}}>{row}</div>}
    </div>}>
    {/* The picture sits beside the text, so all four lines fit on a small phone. */}
    <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
      <img src={`${B}art/${moment.art}/${ending.frame}.webp`} alt={moment.alt?.[ending.frame]||""} style={{width:132,height:132,objectFit:"cover",borderRadius:14,flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:22,fontWeight:900,color:C.text,lineHeight:1.15}}>{stats.moments[moment.id]?.complete===today?"Scene complete":"Scene finished"}</div>
        <div style={{fontSize:15,color:C.text,lineHeight:1.3,marginTop:6}}>{ending.note}</div>
      </div>
    </div>
    <div style={{display:"flex",alignItems:"center",gap:8,fontSize:15,fontWeight:700,color:C.text}}>
      {ending.isNew&&<span style={{background:C.mustard,borderRadius:8,padding:"2px 8px",fontWeight:800}}>New ending</span>}
      <span>{found} of {total} {total===1?"ending":"endings"} found</span>
    </div>
    <div>
      {sayLines(moment).map((l,i)=>{
        const lv=levels[i], rose=lv>(before?.[i]??lv);
        return <div key={l.id} style={{display:"flex",alignItems:"center",gap:10,padding:"5px 0",borderTop:i?`1px solid ${C.line}`:"none"}}>
          <div style={{flex:1,minWidth:0}}>
            <div lang="hu" style={{fontSize:16,fontWeight:800,color:C.text,lineHeight:1.2}}>{l.hu}</div>
            <div style={{fontSize:14,color:C.sub,lineHeight:1.2}}>{nearly.includes(l.id)?"Needs another go":rose?`Moved up to ${LEVEL_NAMES[lv]}`:LEVEL_NAMES[lv]}</div>
          </div>
          <LevelBar level={lv}/>
        </div>;
      })}
    </div>
    {lvl&&<div style={{fontSize:14,color:C.sub}}>Level {LEVELS.indexOf(lvl)+1} · {lvl.title}: {levelDone(stats,lvl)} of {lvl.steps.length} done</div>}
  </LessonFrame>;
}

// ── Practice: due lines (warm-up screen) and due words, oldest first. `items` is frozen by the caller.
function PracticeWord({word,ctx,answeredAt,onAnswer}){
  const [shown,setShown]=useState(false);
  const reveal=()=>{if(Date.now()-answeredAt.current<400)return;setShown(true);playWord(word);};
  return <LessonFrame ctx={ctx}
    stage={word.pic?<div style={{display:"flex",justifyContent:"center"}}><WordPic word={word} style={{width:200,height:200}}/></div>:null}
    footer={!shown
      ?<button onClick={reveal} style={bigBtn("primary")}>Show me</button>
      :<div style={{display:"flex",gap:10}}>
        <button onClick={()=>onAnswer(false)} style={{...bigBtn("card"),flex:1}}>Nearly</button>
        <button onClick={()=>onAnswer(true)} style={{...bigBtn("teal"),flex:1}}>Got it</button>
      </div>}>
    <div style={{fontSize:24,fontWeight:800,color:C.text}}>{word.en}</div>
    {!shown
      ?<div style={{fontSize:15,color:C.sub}}>Say it out loud, then check.</div>
      :<div style={{display:"flex",alignItems:"center",gap:12}}>
        <PlayBtn label={`Play ${word.hu}`} onClick={()=>playWord(word)}/>
        <div>
          <div lang="hu" style={{fontSize:28,fontWeight:800,color:C.text,lineHeight:1.15}}>{word.hu}</div>
          <div style={{fontSize:15,color:C.sub}}>{word.pr}</div>
        </div>
      </div>}
  </LessonFrame>;
}
function PracticeSession({items,statsApi,huVoiceAvail,onDone,onExit,onReport}){
  const [idx,setIdx]=useState(0);
  const answeredAt=useRef(0);   // when the last answer was given, so a second tap does not reveal the next one
  useEffect(()=>()=>stopAudio(),[]);
  const item=items[idx];
  const report=()=>onReport(["Practice from Your Hungarian",...(item?[item.kind==="line"?`Line: ${lineAt(item.moment,item.line)}`:`Word: ${item.word.id}, "${item.word.hu}" (${item.word.en})`]:[])]);
  const ctx={onExit,onReport:report,filled:Math.round(idx/Math.max(items.length,1)*6),huVoiceAvail,auto:statsApi.stats.settings.autoPlayAudio!==false};
  const advance=()=>{
    if(idx+1<items.length){setIdx(idx+1);return;}
    statsApi.finishPractice();
    onDone();
  };
  if(!item)return <LessonFrame ctx={ctx} stage={null}
    footer={<button onClick={onDone} style={bigBtn("primary")}>Back</button>}>
    <div style={{fontSize:20,fontWeight:700,color:C.text}}>Nothing due today.</div>
  </LessonFrame>;
  if(item.kind==="line")return <SayCheck key={idx} moment={item.moment} line={item.line} prompt="Say it out loud" ctx={ctx} answeredAt={answeredAt}
    onAnswer={g=>{answeredAt.current=Date.now();statsApi.markLine(lineKey(item.moment,item.line),g);advance();}}/>;
  return <PracticeWord key={idx} word={item.word} ctx={ctx} answeredAt={answeredAt}
    onAnswer={g=>{answeredAt.current=Date.now();statsApi.markWord(item.word.id,g);advance();}}/>;
}

// ─── SCREENS ──────────────────────────────────────────────────────────────
function GrammarCard({lesson,track,onDismiss,onBack,onReport}){
  return <div style={{padding:"16px 16px 80px"}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,paddingBottom:12,borderBottom:`1px solid ${C.line}`}}>
      <button onClick={onBack} style={{background:"none",border:"none",color:C.sub,fontSize:20,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44}}>←</button>
      <div style={{flex:1,fontSize:16,fontWeight:700,color:C.text}}>Grammar Note</div>
      <span style={{fontSize:12,color:track.color,fontWeight:700,background:`${track.color}18`,padding:"3px 9px",borderRadius:8}}>{lesson.band}</span>
      <ReportBtn onClick={onReport}/>
    </div>
    <div style={{background:C.card,border:`1px solid ${track.color}30`,borderRadius:14,padding:"18px 16px",marginBottom:24}}>
      <div style={{fontSize:15,color:C.text,lineHeight:1.65}}>{lesson.grammar}</div>
    </div>
    <button onClick={onDismiss} style={{width:"100%",padding:"14px",borderRadius:14,background:track.color,border:"none",color:C.white,fontSize:15,fontWeight:800,cursor:"pointer"}}>Got it →</button>
  </div>;
}

function BandReview({trackId,band,statsApi,huVoiceAvail,onDone,onReport,placeRef}){
  const track=TRACKS.find(t=>t.id===trackId);
  // Frozen at mount — the pool must not reshuffle as answers update phraseScores.
  const items=useMemo(()=>getBandReviewItems(trackId,band,statsApi.stats.phraseScores,5),[]);
  const types=useMemo(()=>getBandTypes(trackId,band),[]);
  const passedCount=getBandLessons(trackId,band).filter(l=>statsApi.stats.lessonScores[String(l.id)]?.passed).length;

  if(!track)return null;
  if(items.length===0)return <div style={{padding:"40px 20px"}}>
    <div style={{fontSize:15,color:C.sub,textAlign:"center",marginBottom:20}}>Nothing to review in {band} yet.</div>
    <button onClick={onDone} style={{width:"100%",padding:"13px",borderRadius:12,background:C.card,border:`1px solid ${C.border}`,color:C.text,fontSize:14,fontWeight:700,cursor:"pointer"}}>Back to lessons</button>
  </div>;
  const synthetic={id:null,trackId,band,seq:0,title:`${band} Review`,types,phrases:items};

  return <div>
    <div style={{padding:"14px 16px 12px",display:"flex",alignItems:"center",gap:10,borderBottom:`1px solid ${C.line}`}}>
      <div style={{fontSize:20}}>{track.emoji}</div>
      <div style={{flex:1}}>
        <div style={{fontSize:16,fontWeight:700,color:C.text}}>{band} Review</div>
        <div style={{fontSize:12,color:C.sub}}>{BAND_LABELS[band]} · {passedCount} lessons passed</div>
      </div>
      <ReportBtn onClick={onReport}/>
      <button onClick={onDone} style={{background:"none",border:"none",color:C.sub,fontSize:13,fontWeight:700,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44}}>Skip for now</button>
    </div>
    <div style={{margin:"10px 16px 0",padding:"10px 12px",borderRadius:10,background:`${track.color}10`,border:`1px solid ${track.color}22`,fontSize:12,color:C.text,lineHeight:1.5}}>
      Five quick questions on the trickiest phrases from {band}. Just practice — your score here doesn't affect anything.
    </div>
    <QuizEngine lesson={synthetic} track={track} onFinish={onDone} statsApi={statsApi} huVoiceAvail={huVoiceAvail} mode="review" placeRef={placeRef}/>
  </div>;
}

function SettingsScreen({statsApi,huVoiceAvail,onBack,onOpenMicTest,onReport}){
  const {stats,setSetting}=statsApi;
  const on=stats.settings.autoPlayAudio;
  return <div>
    <Header title="Settings" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px"}}>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:14}}>
        <div style={{flex:1}}>
          <div style={{fontSize:15,fontWeight:700,color:C.text}}>Auto-play audio</div>
          <div style={{fontSize:12,color:C.sub,marginTop:2,lineHeight:1.45}}>Speak Hungarian automatically when a question appears. The 🔊 button always works either way.</div>
        </div>
        <button onClick={()=>setSetting("autoPlayAudio",!on)} role="switch" aria-checked={on} aria-label="Auto-play audio"
          style={{width:72,height:44,borderRadius:22,border:"none",background:on?C.green:C.line,cursor:"pointer",padding:4,flexShrink:0,transition:"background 0.2s"}}>
          <div style={{width:36,height:36,borderRadius:18,background:C.card,transform:`translateX(${on?28:0}px)`,transition:"transform 0.2s"}}/>
        </button>
      </div>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginTop:8}}>
        <div style={{fontSize:15,fontWeight:700,color:C.text}}>Hungarian voice</div>
        <div style={{fontSize:12,color:huVoiceAvail===false?C.amber:C.sub,marginTop:2,lineHeight:1.45}}>
          {huVoiceAvail===null?"Checking…":huVoiceAvail?"Available on this device.":"Not available on this device — listening questions are replaced with written ones."}
        </div>
      </div>
      <button onClick={onReport} style={{display:"block",width:"100%",boxSizing:"border-box",textAlign:"left",background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginTop:8,minHeight:44,cursor:"pointer",fontFamily:"inherit",color:C.text}}>
        <div style={{fontSize:15,fontWeight:700,color:C.text}}>Report a problem or an idea</div>
        <div style={{fontSize:12,color:C.sub,marginTop:2,lineHeight:1.45}}>{stats.report?"You have a report saved on this phone.":"Every lesson has a Report button too. It notes where you were."}</div>
      </button>
      {/* Temporary: the microphone test (see the MIC TEST section). Remove this card with that section. */}
      <button onClick={onOpenMicTest} style={{display:"block",width:"100%",boxSizing:"border-box",textAlign:"left",background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginTop:8,minHeight:44,cursor:"pointer",fontFamily:"inherit",color:C.text}}>
        <div style={{fontSize:15,fontWeight:700,color:C.text}}>Microphone test</div>
        <div style={{fontSize:12,color:C.sub,marginTop:2,lineHeight:1.45}}>About five minutes, for you only. Nothing is sent. Temporary.</div>
      </button>
      {/* Build stamp. The service worker serves the cached bundle until every tab is closed, so
          an old client is possible — this is how you tell a missing feature from a stale
          client. Compare it against the latest commit on main. */}
      <div style={{textAlign:"center",fontSize:11,color:C.dim,marginTop:20,lineHeight:1.5}}>
        Build {__BUILD_SHA__} · {__BUILD_DATE__}
        <div style={{marginTop:2}}>If a new feature is missing, clear the site data and reopen.</div>
      </div>
    </div>
  </div>;
}

// A scene's first picture. If the file is missing, the tinted box stays and the title below still reads.
function ScenePicture({moment,style}){
  const [broken,setBroken]=useState(false);
  const f=firstFrame(moment);
  return <div style={{background:C.line,position:"relative",overflow:"hidden",...style}}>
    {!broken&&<img src={`${B}art/${moment.art}/${f}.webp`} alt={moment.alt?.[f]||""} onError={()=>setBroken(true)}
      style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>}
  </div>;
}

function TrackDetail({track,statsApi,onOpenLesson,onBack}){
  const {stats}=statsApi;
  const bands=["A1","A2","B1","B2","C1"];
  const lessons=LESSONS.filter(l=>l.trackId===track.id).sort((a,b)=>bands.indexOf(a.band)-bands.indexOf(b.band)||a.seq-b.seq);
  const passed=lessons.filter(l=>stats.lessonScores[String(l.id)]?.passed).length;
  const total=lessons.length;
  const presentBands=[...new Set(lessons.map(l=>l.band))];

  return <div>
    <div style={{padding:"14px 16px 12px",borderBottom:`1px solid ${C.line}`}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
        <button onClick={onBack} style={{background:"none",border:"none",color:C.sub,fontSize:20,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44}}>←</button>
        <div style={{fontSize:20}}>{track.emoji}</div>
        <div style={{flex:1,fontSize:17,fontWeight:800,color:C.text}}>{track.title}</div>
        <span style={{fontSize:12,color:track.color,fontWeight:700}}>{passed}/{total}</span>
      </div>
      <div style={{height:5,borderRadius:3,background:C.line,overflow:"hidden",marginLeft:46}}>
        <div style={{height:"100%",width:`${total>0?passed/total*100:0}%`,background:track.color,borderRadius:3,transition:"width 0.3s"}}/>
      </div>
    </div>
    <div style={{padding:"8px 16px 80px"}}>
      {presentBands.map(band=>{
        const bandLessons=lessons.filter(l=>l.band===band);
        return <div key={band} style={{marginBottom:4}}>
          <div style={{fontSize:11,fontWeight:800,color:C.sub,letterSpacing:0.5,textTransform:"uppercase",padding:"12px 0 6px"}}>{BAND_LABELS[band]}</div>
          {bandLessons.map(l=>{
            const sc=stats.lessonScores[String(l.id)];
            const unlocked=isUnlocked(l,stats.lessonScores);
            // A real button: keyboard users reach it with Tab and open it with Enter. Locked rows are disabled,
            // shown at full opacity in C.sub (4.5:1+) with the lock icon saying so.
            return <button key={l.id} type="button" disabled={!unlocked} onClick={()=>onOpenLesson(l)}
              style={{display:"flex",alignItems:"center",gap:10,width:"100%",boxSizing:"border-box",textAlign:"left",font:"inherit",color:"inherit",background:C.card,border:`1px solid ${sc?.passed?`${track.color}40`:C.border}`,borderRadius:10,padding:"11px 14px",marginBottom:6,cursor:unlocked?"pointer":"default"}}>
              <span style={{width:36,height:36,borderRadius:8,background:`${track.color}18`,color:track.color,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:800,flexShrink:0,lineHeight:1.2}}>
                <span>{l.band}</span><span>{l.seq}</span>
              </span>
              <span style={{flex:1,minWidth:0}}>
                <span style={{display:"block",fontSize:14,fontWeight:700,color:unlocked?C.text:C.sub}}>{l.title}</span>
                {l.sub&&<span style={{display:"block",fontSize:11,color:C.sub,marginTop:1}}>{l.sub}</span>}
              </span>
              {sc&&<span style={{fontSize:11,fontWeight:700,color:sc.passed?C.green:sc.best>=60?C.amber:C.red}}>{sc.best}%</span>}
              <span role="img" aria-label={unlocked?undefined:"Locked"} aria-hidden={unlocked||undefined} style={{fontSize:15,color:C.dim}}>{unlocked?"›":"🔒"}</span>
            </button>;
          })}
        </div>;
      })}
    </div>
  </div>;
}

// ── Report: opens over any screen, which stays mounted underneath so no place is lost.
// Nothing is sent from here. Each link opens a page with the report filled in, to send from there.
function ReportSheet({place,statsApi,onClose}){
  const ref=useRef(null);
  const saved=statsApi.stats.report;
  const [here]=useState(()=>reportContext(place,navigator.userAgent,!!(window.matchMedia?.("(display-mode: standalone)").matches||navigator.standalone)));
  const [fromBefore,setFromBefore]=useState(!!saved);
  const [kind,setKind]=useState(saved?.kind||"bug");
  const [note,setNote]=useState("");
  // A saved report keeps the place it was written about, not the place it was reopened from.
  const text=saved?.text||"", context=saved?.context||here;
  const ready=!!text.trim();
  const links=ready?reportLinks({kind,text,context}):null;
  const save=(t,k)=>statsApi.setReport(t?{kind:k,text:t,context}:null);
  useEffect(()=>{stopAudio();const d=ref.current;d.showModal();return()=>d.close();},[]);

  const opened=()=>setNote("Once you've sent it there, tap Clear so the next report starts empty.");
  const copy=()=>{
    const failed=()=>setNote("Couldn't copy. Select the text in the box and copy it.");
    if(!navigator.clipboard){failed();return;}
    navigator.clipboard.writeText(reportText({kind,text,context})).then(()=>setNote("Copied. Paste it wherever you like."),failed);
  };
  const clear=()=>{statsApi.setReport(null);setFromBefore(false);setNote("");};
  const send=(href,label,look)=>ready
    ?<a href={href} target="_blank" rel="noopener noreferrer" onClick={opened} style={{...bigBtn(look),boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none"}}>{label}</a>
    :<button disabled style={bigBtn(look,true)}>{label}</button>;
  const small={fontSize:13,color:C.sub,lineHeight:1.45};

  return <dialog ref={ref} aria-label="Report" onCancel={e=>{e.preventDefault();onClose();}}
    style={{position:"fixed",inset:0,width:"100%",maxWidth:480,height:"100dvh",maxHeight:"none",margin:"0 auto",padding:0,border:"none",boxSizing:"border-box",background:C.bg,color:C.text,overflowY:"auto",fontFamily:"inherit"}}>
    <Header title="Report" right={<button aria-label="Close report" onClick={onClose} style={iconBtn}>✕</button>}/>
    <div style={{padding:"14px 16px 32px",display:"flex",flexDirection:"column",gap:12}}>
      {fromBefore&&<div style={small}>This is the report you wrote earlier. Tap Clear to start a new one.</div>}
      <div role="group" aria-label="Kind of report" style={{display:"flex",flexWrap:"wrap",gap:8}}>
        {REPORT_KINDS.map(k=><button key={k.id} aria-pressed={kind===k.id} onClick={()=>{setKind(k.id);if(text)save(text,k.id);}}
          style={{...bigBtn(kind===k.id?"mustard":"card"),width:"auto",minHeight:44,fontSize:15,padding:"8px 12px"}}>{k.label}</button>)}
      </div>
      <textarea aria-label="What did you notice?" placeholder="What did you notice?" value={text} maxLength={REPORT_MAX} rows={5} onChange={e=>{save(e.target.value,kind);if(!e.target.value)setFromBefore(false);}}
        style={{width:"100%",boxSizing:"border-box",padding:12,borderRadius:12,border:`2.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:17,fontFamily:"inherit",lineHeight:1.4,resize:"vertical"}}/>
      <div style={small}>
        <div style={{fontWeight:700}}>Added for you</div>
        {context.map(l=><div key={l}>{l}</div>)}
      </div>
      {send(links?.claude,"Work on it now","primary")}
      <div style={small}>Opens Claude Code with this filled in. Private to you.</div>
      {send(links?.github,"Save for later","card")}
      <div style={small}>Opens a GitHub issue with this filled in. Anyone can read those, so leave out names and private details.</div>
      <div style={{display:"flex",gap:10}}>
        <button disabled={!ready} onClick={copy} style={{...bigBtn("card",!ready),flex:1}}>Copy</button>
        <button disabled={!text} onClick={clear} style={{...bigBtn("card",!text),flex:1}}>Clear</button>
      </div>
      <div aria-live="polite" style={{fontSize:15,fontWeight:700,minHeight:22}}>{note}</div>
      <div style={small}>Your text stays on this phone until you tap Clear, so you can write it offline and send it later.</div>
    </div>
  </dialog>;
}

// ─── APP ──────────────────────────────────────────────────────────────────
export default function App(){
  const [screen,setScreen]=useState("home");
  const [trackId,setTrackId]=useState(null);
  const [lessonId,setLessonId]=useState(null);
  // Remedial state is deliberately ephemeral — never persisted, so a reload
  // returns to the parent lesson rather than resuming a half-finished Remedial.
  const [remedialPhrases,setRemedialPhrases]=useState(null);
  const [reviewBand,setReviewBand]=useState(null);
  const [momentId,setMomentId]=useState(null);
  // Captured once when Start is tapped, so the warm-up does not reshuffle as answers change stats.
  const [warmup,setWarmup]=useState([]);
  const [wordLessonId,setWordLessonId]=useState(null);
  const [soundLessonId,setSoundLessonId]=useState(null);
  const [practice,setPractice]=useState([]);   // captured on tap, like the warm-up
  const [runId,setRunId]=useState(0);   // remounts a lesson so it starts afresh
  const [reportPlace,setReportPlace]=useState(null);   // what was on screen when Report was tapped; null = closed
  const quizPlace=useRef(null);   // the question on screen, kept up to date by QuizEngine
  const statsApi=useStats();
  const huVoiceAvail=useHuVoiceAvailable();

  const lesson=lessonId?LESSONS.find(l=>l.id===lessonId):null;
  const activeTrack=trackId?TRACKS.find(t=>t.id===trackId):null;
  const quizTrack=lesson?TRACKS.find(t=>t.id===lesson.trackId):null;
  const needsGrammarCard=!!(lesson?.grammar&&!statsApi.stats.lessonScores[String(lesson.id)]?.grammarSeen);

  function openLesson(l){
    setLessonId(l.id);setTrackId(l.trackId);setRemedialPhrases(null);
    setRunId(r=>r+1);setScreen("quiz");
  }
  function startRemedial(missed){setRemedialPhrases(missed);setRunId(r=>r+1);}
  function startBandReview(l){setReviewBand({trackId:l.trackId,band:l.band});setScreen("bandreview");}
  function backToTrack(){setRemedialPhrases(null);setReviewBand(null);setScreen("track");}
  function backToHome(){setScreen("home");window.scrollTo(0,0);}
  function startMoment(m){setMomentId(m.id);setWarmup(getDueLines(statsApi.stats));setRunId(r=>r+1);setScreen("moment");}
  function openStep(step){
    if(step.kind==="m"){startMoment(step.item);return;}
    if(step.kind==="s"){setSoundLessonId(step.id);setRunId(r=>r+1);setScreen("sound");return;}
    setWordLessonId(step.id);setRunId(r=>r+1);setScreen("words");
  }
  function startPractice(){setPractice(getDuePractice(statsApi.stats));setScreen("practise");}
  function reportLesson(){
    setReportPlace([`Word practice lesson ${lesson.id}: ${lesson.title} (${lesson.trackId}, ${lesson.band}.${lesson.seq})${remedialPhrases?", Remedial":""}`,quizPlace.current||"Grammar card"]);
  }
  function openPractice(){setTrackId("bath-time");setScreen("track");}

  return <div style={{fontFamily:"'Nunito',sans-serif",background:C.bg,color:C.text,minHeight:"100vh",maxWidth:480,margin:"0 auto"}}>

    {screen==="home"&&<HomeScreen statsApi={statsApi} onOpenStep={openStep} onOpenProgress={()=>setScreen("progress")} onOpenPractice={openPractice} onOpenSettings={()=>setScreen("settings")}/>}
    {screen==="moment"&&getMoment(momentId)&&<MomentPlayer key={runId} moment={getMoment(momentId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} warmup={warmup} onDone={backToHome} onExit={backToHome} onAgain={()=>startMoment(getMoment(momentId))} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="words"&&getWordLesson(wordLessonId)&&<WordLessonPlayer key={runId} lesson={getWordLesson(wordLessonId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToHome} onExit={backToHome} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="sound"&&getSoundLesson(soundLessonId)&&<SoundLessonPlayer key={runId} lesson={getSoundLesson(soundLessonId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToHome} onExit={backToHome} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="soundlist"&&<SoundsScreen onBack={()=>setScreen("progress")}/>}
    {screen==="progress"&&<ProgressScreen statsApi={statsApi} onBack={backToHome} onPractise={startPractice} onOpenSounds={()=>setScreen("soundlist")}/>}
    {screen==="practise"&&<PracticeSession items={practice} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={()=>setScreen("progress")} onExit={()=>setScreen("progress")} onReport={setReportPlace}/>}
    {screen==="settings"&&<SettingsScreen statsApi={statsApi} huVoiceAvail={huVoiceAvail} onBack={backToHome} onOpenMicTest={()=>setScreen("mictest")} onReport={()=>setReportPlace(["Opened from Settings"])}/>}
    {screen==="mictest"&&<MicTest onBack={()=>setScreen("settings")}/>}
    {screen==="track"&&activeTrack&&<TrackDetail track={activeTrack} statsApi={statsApi} onOpenLesson={openLesson} onBack={backToHome}/>}
    {screen==="bandreview"&&reviewBand&&<BandReview trackId={reviewBand.trackId} band={reviewBand.band} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToTrack} placeRef={quizPlace}
      onReport={()=>setReportPlace([`Band Review: ${reviewBand.trackId}, ${reviewBand.band}`,...(quizPlace.current?[quizPlace.current]:[])])}/>}
    {screen==="quiz"&&lesson&&quizTrack&&(needsGrammarCard
      ?<GrammarCard lesson={lesson} track={quizTrack} onDismiss={()=>statsApi.markGrammarSeen(lesson.id)} onBack={backToTrack} onReport={reportLesson}/>
      :<div>
        <div style={{padding:"14px 16px 10px",display:"flex",alignItems:"center",gap:10,borderBottom:`1px solid ${C.line}`}}>
          <button onClick={backToTrack} style={{background:"none",border:"none",color:C.sub,fontSize:20,cursor:"pointer",padding:"4px 6px",minWidth:44,minHeight:44}}>←</button>
          <div style={{flex:1}}>
            <div style={{fontSize:16,fontWeight:700,color:C.text}}>{lesson.title}</div>
            <div style={{fontSize:12,color:C.sub}}>{quizTrack.emoji} {quizTrack.title} · {lesson.band}</div>
          </div>
          <span style={{fontSize:12,color:quizTrack.color,fontWeight:700,background:`${quizTrack.color}18`,padding:"3px 9px",borderRadius:8}}>{remedialPhrases?"Remedial":`${lesson.band} ${lesson.seq}`}</span>
          <ReportBtn onClick={reportLesson}/>
        </div>
        {remedialPhrases
          ?<div style={{margin:"10px 16px 0",padding:"10px 12px",borderRadius:10,background:`${quizTrack.color}10`,border:`1px solid ${quizTrack.color}22`,fontSize:12,color:C.text,lineHeight:1.5}}>
            <span style={{fontWeight:800,color:quizTrack.color}}>Remedial: </span>
            just the {remedialPhrases.length} {remedialPhrases.length===1?"phrase":"phrases"} you missed. Score 80% to unlock the next lesson.
          </div>
          :lesson.tip&&<div style={{margin:"10px 16px 0",padding:"10px 12px",borderRadius:10,background:`${quizTrack.color}10`,border:`1px solid ${quizTrack.color}22`,fontSize:12,color:C.text,lineHeight:1.5}}>
            <span style={{fontWeight:800,color:quizTrack.color}}>Tip: </span>{lesson.tip}
          </div>}
        <QuizEngine key={runId} lesson={lesson} track={quizTrack} onFinish={backToTrack}
          statsApi={statsApi} huVoiceAvail={huVoiceAvail}
          mode={remedialPhrases?"remedial":"lesson"} pool={remedialPhrases}
          onRemedial={startRemedial} onBandReview={startBandReview} onNextLesson={openLesson} placeRef={quizPlace}/>
      </div>
    )}
    {reportPlace&&<ReportSheet place={reportPlace} statsApi={statsApi} onClose={()=>setReportPlace(null)}/>}
  </div>;
}

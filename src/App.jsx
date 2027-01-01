import { Fragment, useState, useEffect, useCallback, useMemo, useRef } from "react";
import { flushSync } from "react-dom";
import { MOMENTS, WORDS, SHAPES, WORD_LESSONS, SOUND_WORDS, SOUND_LESSONS, SENTENCES, PATTERNS, MIXES, CHATS, STORIES, TALKS, STAGES, LEVELS, stagesLoaded, wordsToCome, sketchOf, onStages, loadStages } from "./content/path.mjs";
import { syncOnce, signedIn, signedOut, forgotten, isSomeoneElses } from "./account/sync.mjs";
import { needsSync } from "./account/merge.mjs";
import { newId, queueReport, queueEvent, setSharing, waitingReports, sendOutbox } from "./account/outbox.mjs";
import { PEOPLE, NORMAL_SPEED, SLOWED } from "./shared/people.mjs";
import { PICTURES } from "./shared/pictures.mjs";
import { endingOf } from "./shared/endings.mjs";
import { C, spotBox, iconBtn, bigBtn, LEVEL_COLOURS, answerStyle, tileStyle, heading, visuallyHidden, rowBtn } from "./shared/theme.mjs";
import { PRAISE, NOT_QUITE, OTHER_ORDER, BUTTON, LESSON_FINISHED, STAGE_DONE, NEEDS_ANOTHER_GO, about, levelLine, LEVEL_NAMES, KIND_NAMES, STEP_NOTES, minutesText, durationText } from "./shared/wording.mjs";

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

// The Path (MOMENTS, WORDS, LEVELS and the rest) is in src/content/, one file per Stage.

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
const BOX_DAYS=[1,3,7,16,35,90,180];   // the last two keep review small once there is a lot to know (ADR 0012)
const TONIGHT_WAIT_MS=60*60*1000;      // don't ask "did you say it?" the minute the lesson ends
function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function addDays(iso,n){const [y,m,d]=iso.split("-").map(Number);return localDate(new Date(y,m-1,d+n));}
// The pictures a scene opens and closes on. Scenes name their own frames, so nothing here is fixed.
const firstFrame=m=>m.frame||m.frames[0];   // a pattern or mix can name the frame it opens on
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
  for(const m of [...MOMENTS,...CHATS]){
    const t=stats.moments[m.id]?.tonight, line=t&&(m.turns?getSentence(t.line):getLine(m,t.line));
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
function boxLevel(rec){const b=rec?.box||0;return b===0?0:b<3?1:b<5?2:3;}
// Look-ups made from the Path's lists. Later Stages are added to those lists while the app runs (ADR 0016), so onStages
// makes these again each time.
let WORD_BY_ID, SENTENCE_BY_ID, BANK, SPELLINGS, SPOTS;
function getWord(id){return WORD_BY_ID.get(id)||null;}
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
  return weekDates(today).map(d=>stats.days.includes(d));
}
// ── Minutes and the daily goal (docs/specs/minutes-and-reminder.md). `time` is seconds by local
// date, then by phone. Each phone only ever raises its own number, so joining two copies can't count a minute twice.
function addSeconds(stats,seconds,date=localDate()){
  if(!(seconds>0))return stats;
  const day=stats.time[date]||{};
  return{...stats,time:{...stats.time,[date]:{...day,[stats.phoneId]:Math.round((day[stats.phoneId]||0)+seconds)}}};
}
function secondsOn(stats,date=localDate()){return Object.values(stats.time[date]||{}).reduce((a,b)=>a+b,0);}
function weekDates(today=localDate()){
  const [y,m,d]=today.split("-").map(Number), back=(new Date(y,m-1,d).getDay()+6)%7;
  return Array.from({length:7},(_,i)=>addDays(today,i-back));
}
// The goal in minutes on a day: the last one set on or before it. 0 = none, or turned off.
function goalOn(stats,date=localDate()){
  const at=Object.keys(stats.goals).filter(d=>d<=date).sort().pop();
  return at?stats.goals[at]:0;
}
const GOAL={first:15,step:5,min:5,max:60};
// Where a day stands. Minutes are rounded down, so a goal is never called reached early.
function goalState(seconds,goal){
  const minutes=Math.floor(seconds/60);
  return{minutes,reached:goal>0&&minutes>=goal,left:Math.max(0,goal-minutes),part:goal>0?Math.min(1,seconds/(goal*60)):0};
}
// Where each kind of step lives. s sound, w word, m scene, p pattern, x mix, c chat, t story, o your own words.
const STEP_KINDS={s:SOUND_LESSONS,w:WORD_LESSONS,m:MOMENTS,p:PATTERNS,x:MIXES,c:CHATS,t:STORIES,o:TALKS};
// Before its Stage is loaded, a step has only what the lesson list shows of it. openStep loads the Stage first.
function getStep([kind,id]){const item=STEP_KINDS[kind].find(x=>x.id===id)||sketchOf(kind,id);return{kind,id,item,title:item.title};}
// Scenes and chats are saved in `moments`, because they end with a Tonight line. The rest are in `wordLessons`.
function stepDone(stats,[kind,id]){return((kind==="m"||kind==="c"?stats.moments:stats.wordLessons)[id]?.runs||0)>0;}
function levelDone(stats,level){return level.steps.filter(x=>stepDone(stats,x)).length;}
function nextStep(stats){for(const level of LEVELS)for(const x of level.steps)if(!stepDone(stats,x))return{level,...getStep(x)};return null;}
function levelOf(kind,id){return LEVELS.find(l=>l.steps.some(x=>x[0]===kind&&x[1]===id));}
// The Stage a Level is in, counted from 1.
function stageOf(level){return STAGES.findIndex(s=>s.levels.includes(level))+1;}
// How many Stages this learner needs at once: up to the one they are on, or a later one they have already started a step in.
function stagesNeeded(stats){
  const next=nextStep(stats), on=next?stageOf(next.level):STAGES.length;
  const begun=x=>stepDone(stats,x)||(x[0]==="w"&&getStep(x).item.words.some(id=>stats.words[id]));
  for(let n=STAGES.length;n>on;n--)if(STAGES[n-1].levels.some(l=>l.steps.some(begun)))return n;
  return on;
}
// ── Review by sentence: a due word comes back inside a sentence, and the sentence credits every word in it. ──
function getSentence(id){return SENTENCE_BY_ID.get(id)||null;}
// The words in a sentence: `at` are its places in the sentence. A word can be several tokens ("kóstold meg").
// `by` is the pattern whose ending the word wears there (asztalon: asztal, on-the-table).
// Two words spelled alike are told apart by a pattern (vagy, you are; vagy, or) or by the sentence's own `sense`,
// which marks the places that hold the second one (az, that).
onStages(()=>{
  WORD_BY_ID=new Map(WORDS.map(w=>[w.id,w]));
  SENTENCE_BY_ID=new Map(SENTENCES.map(x=>[x.id,x]));
  // Every sentence that can be used in review, once each.
  const seen=new Set();
  BANK=[...SENTENCES,...WORD_LESSONS.flatMap(l=>l.phrases)].filter(p=>!seen.has(p.hu)&&seen.add(p.hu));
  // Every spelling, by its first word, so a sentence only looks at spellings that could start there.
  SPELLINGS=new Map();
  [...WORDS.flatMap(w=>[w.hu,...(w.also||[])].map(hu=>({hu,id:w.id,twin:w.twin||"",unless:w.unless,only:w.only}))),
    ...SHAPES.map(x=>({hu:x.hu,id:x.word,twin:"",by:x.by}))].forEach(x=>{
    const want=plainTokens(x.hu), first=SPELLINGS.get(want[0]);
    if(first)first.push({...x,want});else SPELLINGS.set(want[0],[{...x,want}]);
  });
  SPOTS=new WeakMap();   // what wordSpots has worked out already
});
function wordSpots(p){
  if(SPOTS.has(p))return SPOTS.get(p);
  const own=plainTokens(p.hu), sense=p.sense||{}, has=id=>PATTERNS.find(x=>x.id===id).find.test(p.hu), out=[];
  own.forEach((t,i)=>{
    for(const x of SPELLINGS.get(t)||[]){
      if((x.unless&&has(x.unless))||(x.only&&!has(x.only)))continue;
      if(x.want.every((w,k)=>own[i+k]===w&&(sense[i+k]||"")===x.twin))out.push({id:x.id,at:x.want.map((_,k)=>i+k),...(x.by?{by:x.by}:{})});
    }
  });
  SPOTS.set(p,out);
  return out;
}
// Ids of every word a sentence practises: those in it, and the plain word behind each form (sajtot, so sajt too).
function wordsIn(p){return[...new Set(wordSpots(p).filter(x=>x.id).flatMap(x=>[x.id,getWord(x.id).form].filter(Boolean)))];}
// A sentence may be used once every part of it belongs to a word the learner has started, and every ending in it
// comes from a pattern they have finished.
function canUse(stats,p){
  const met=new Set(wordSpots(p).filter(x=>(!x.id||stats.words[x.id])&&(!x.by||stats.wordLessons?.[x.by]?.runs>0)).flatMap(x=>x.at));
  return plainTokens(p.hu).every((_,i)=>met.has(i));
}
function getBank(id){return BANK.some(p=>p.id===id);}
// Moves the started words in `ids` up a box if they are due, and the `slipped` ones back to tomorrow.
function creditWords(words,ids,slipped=[],today=localDate()){
  const out={...words};
  new Set(ids).forEach(id=>{if(out[id])out[id]=scheduleLine(out[id],!slipped.includes(id),today);});
  return out;
}
// Everything due, oldest first. Due words are gathered into as few sentences as possible, sentences not seen
// before going first. A word that no usable sentence holds is asked on its own.
function getDuePractice(stats,today=localDate(),max=8){
  const lines=getDueLines(stats,today,max).map(x=>({kind:"line",...x,due:x.rec.due}));
  const words=WORDS.map(word=>({word,rec:stats.words[word.id]})).filter(x=>x.rec&&x.rec.due<=today).sort((a,b)=>a.rec.due.localeCompare(b.rec.due));
  const left=new Set(words.map(x=>x.word.id)), used=new Set(), out=[];
  const pool=words.length?BANK.filter(p=>canUse(stats,p)).map(p=>({p,ids:wordsIn(p)})):[];
  for(const{word,rec}of words){
    if(out.length>=max)break;
    if(!left.has(word.id))continue;
    let best=null, top=null;
    for(const x of pool){
      if(used.has(x.p.id)||!x.ids.includes(word.id))continue;
      const seen=stats.sentences[x.p.id]||"", rank=[seen?0:1,x.ids.filter(id=>left.has(id)).length,seen];
      if(!best||rank[0]>top[0]||(rank[0]===top[0]&&(rank[1]>top[1]||(rank[1]===top[1]&&rank[2]<top[2])))){best=x;top=rank;}
    }
    if(best){
      const due=best.ids.filter(id=>left.has(id));
      used.add(best.p.id);due.forEach(id=>left.delete(id));
      out.push({kind:"sentence",sentence:best.p,words:due,due:rec.due});
    }else{left.delete(word.id);out.push({kind:"word",word,rec,due:rec.due});}
  }
  return[...lines,...out].sort((a,b)=>a.due.localeCompare(b.due)).slice(0,max);
}
// Practice ends with one question about an ending in the sentences just said. It is extra, so it is never marked.
function withEnding(items){
  const step=shuffle(endingSteps(items.filter(x=>x.kind==="sentence"&&x.sentence.id&&getBank(x.sentence.id)).map(x=>x.sentence)))[0];
  return step?[...items,{kind:"ending",step}]:items;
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
    const near=shuffle(ids.filter(same)).slice(0,2);
    return shuffle([id,...near,...(near.length<2?shuffle(earlier.filter(same)).slice(0,2-near.length):[])]);
  };
  const steps=[];
  if(!known)for(let i=0;i<ids.length;i+=2){
    const pair=ids.slice(i,i+2);
    pair.forEach(word=>steps.push({type:"meet",word}));
    shuffle(pair).forEach(word=>steps.push({type:"hear",word,options:options(word)}));
  }
  shuffle(ids).forEach(word=>steps.push({type:"pick",word,options:options(word)}));
  // Another form of a known word is met just before the phrases that use it.
  (lesson.forms||[]).forEach(word=>steps.push({type:"meet",word}));
  const single=[...ids,...earlier].map(id=>getWord(id).hu).filter(h=>!h.includes(" "));
  lesson.phrases.forEach(p=>{
    const own=plainTokens(p.hu), spare=single.filter(h=>!own.includes(h)), extra=spare[Math.floor(Math.random()*spare.length)];
    steps.push({type:"phrase",phrase:p.id,...(lesson.fresh?.includes(p.id)?{first:true}:{}),tiles:shuffle(extra?[...own,extra]:own)});
  });
  return steps;
}
// ── Pattern lessons and Mixes: a list of steps about sentences. hear: what does it mean? gap: choose the missing
// word. make: build it from tiles. say: say it aloud, then check.
function sentenceStep(type,id,item){
  const p=getSentence(id), others=(item.make?[...item.meet,...item.make]:item.use).filter(x=>x.en!==p.en&&x.hu!==p.hu);
  if(type==="hear"){
    const wrong=[...new Set(shuffle(others).map(x=>x.en))].slice(0,2);
    // Sentences from elsewhere only fill the places this step can't.
    const more=wrong.length<2?shuffle(SENTENCES.filter(x=>!x.review&&x.en!==p.en&&!others.some(o=>o.en===x.en))).map(x=>x.en).slice(0,2-wrong.length):[];
    return{type,s:id,options:shuffle([p.en,...wrong,...more])};
  }
  if(type==="gap"){const g=item.gaps.find(x=>x[0]===id);return{type,s:id,answer:g[1],options:shuffle([g[1],...g[2]])};}
  if(type==="make"){
    const own=plainTokens(p.hu), extra=shuffle(others.flatMap(x=>plainTokens(x.hu)).filter(t=>!own.includes(t)))[0];
    return{type,s:id,tiles:shuffle(extra?[...own,extra]:own)};
  }
  return{type,s:id};
}
// Questions made from the endings in some sentences, one of each kind at most. inside: which word do you know in
// there? ending: what does the marked ending do? Wrong words look like the right one and were taught before it.
function endingSteps(list){
  const found=shuffle(list.flatMap(p=>wordSpots(p).filter(x=>x.id&&x.by&&x.at.length===1).map(x=>({p,by:x.by,id:x.id,hu:plainTokens(p.hu)[x.at[0]]}))));
  const out=[], inside=found.find(x=>getWord(x.id).hu!==x.hu);
  if(inside){
    const{p,id,hu}=inside, word=getWord(id), own=wordSpots({hu}).map(x=>x.id);
    const like=w=>{let n=0;while(n<w.hu.length&&w.hu[n]===hu[n])n++;return n*2-Math.abs(w.hu.length-word.hu.length);};
    const wrong=WORDS.slice(0,WORDS.indexOf(word)).filter(w=>!w.form&&!w.hu.includes(" ")&&!own.includes(w.id)&&w.hu!==word.hu&&!hu.startsWith(w.hu))
      .sort((a,b)=>like(b)-like(a)).slice(0,4);
    if(wrong.length>1)out.push({type:"inside",s:p.id,shape:hu,word:id,answer:word.hu,options:shuffle([word.hu,...shuffle([...new Set(wrong.map(w=>w.hu))]).slice(0,2)])});
  }
  const ending=found.find(x=>x.p!==inside?.p&&endingOf(x.hu,x.by,getWord(x.id).hu));
  if(ending){
    const e=endingOf(ending.hu,ending.by,getWord(ending.id).hu);
    out.push({type:"ending",s:ending.p.id,shape:ending.hu,cut:e.at,answer:e.says,options:shuffle([e.says,...shuffle(e.wrong).slice(0,2)])});
  }
  return out;
}
// Puts groups of steps one after another without the same sentence twice in a row where two groups meet.
function joinSteps(groups){
  const out=[];
  for(const g of groups){
    const list=shuffle(g);
    if(out.length&&list.length>1&&list[0].s===out[out.length-1].s)list.push(list.shift());
    // A group of one can't be turned round, so it goes a little earlier, where its sentence is not a neighbour.
    if(list.length===1&&list[0].s===out[out.length-1]?.s){
      const at=out.map((x,i)=>x.s!==list[0].s&&out[i-1]?.s!==list[0].s).lastIndexOf(true);
      out.splice(Math.max(at,0),0,list[0]);continue;
    }
    out.push(...list);
  }
  return out;
}
// A pattern: the idea, three sentences to meet, then listening, choosing, building and saying.
function buildPattern(item){
  const ask=(type,list)=>list.map(p=>sentenceStep(type,p.id,item));
  return[{type:"idea"},...item.meet.map(p=>({type:"meet",s:p.id})),
    ...joinSteps([ask("hear",item.hear||item.meet.slice(0,2)),item.gaps.map(g=>sentenceStep("gap",g[0],item)),ask("make",shuffle(item.make).slice(0,3)),ask("say",shuffle(item.make).slice(0,2))])];
}
// A Mix: every sentence is heard or has its gap filled once (both, if a word wears a new ending in it: `fresh`), then most are built and two are said.
function buildMix(item){
  const gap=item.gaps.map(g=>g[0]), ask=(type,list)=>list.map(p=>sentenceStep(type,p.id,item));
  const longer=item.use.filter(p=>plainTokens(p.hu).length>2), say=shuffle(item.use).slice(0,2);
  return[...(item.note?[{type:"note"}]:[]),
    ...joinSteps([ask("hear",item.use.filter(p=>!gap.includes(p.id)||item.fresh?.includes(p.id))),gap.map(id=>sentenceStep("gap",id,item)),endingSteps(item.use),ask("make",shuffle(longer).slice(0,4)),ask("say",say)])];
}
// Is this what the sentence says, in its own order or another that is as good?
function saysIt(p,said){const t=said.join(" ");return[plainTokens(p.hu).join(" "),...(p.accept||[])].includes(t);}
// Said right, but in one of its other orders. The screen has to say so, or it looks as if a mistake was let through.
function otherOrder(p,said){return saysIt(p,said)&&said.join(" ")!==plainTokens(p.hu).join(" ");}
// One reply in a chat: its tiles, with one that does not belong.
function replyTiles(chat,id){
  const own=plainTokens(getSentence(id).hu), all=chat.turns.flatMap(t=>t.replies).flatMap(x=>plainTokens(getSentence(x.s).hu));
  const extra=shuffle(all.filter(t=>!own.includes(t)))[0];
  return shuffle([...own,extra]);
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
function plainTokens(hu){return hu.toLowerCase().replace(/[!?.,:;]/g,"").split(" ");}

// ── Reports: what someone noticed, with where they were. Pure.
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

const REPORT_MAX=1000;   // the database refuses more
const REPORT_KINDS=[
  {id:"bug",label:"Something's broken"},
  {id:"hungarian",label:"Wrong Hungarian"},
  {id:"idea",label:"Idea"},
];
// `place` is a list of plain lines saying what was on screen. The rest is the build and the phone.
function reportContext(place,ua,installed){
  const d=deviceInfo(ua||"");
  return [...place,`Build: ${__BUILD_SHA__}, ${__BUILD_DATE__}`,`Phone: ${d.phone}, ${d.browser}${installed?", opened from the home screen":""}`];
}
function reportText({kind,text,context}){
  return [`${REPORT_KINDS.find(k=>k.id===kind).label}:`,text.trim(),"","Where it happened:",...context.map(l=>`- ${l}`)].join("\n");
}

// ─── STATS HOOK ───────────────────────────────────────────────────────────
const STORAGE_KEY="magyar-otthon-stats-v3";
const DEFAULT_SETTINGS={autoPlayAudio:true,speakingCoach:true};
function defaultStats(){return{lastActiveLessonId:null,lessonScores:{},phraseScores:{},moments:{},lines:{},words:{},wordLessons:{},sentences:{},days:[],time:{},goals:{},phoneId:newPhoneId(),report:null,settings:{...DEFAULT_SETTINGS}};}
// Names this phone in `time`, so minutes from two phones can be added up. It stays on the phone (src/account/merge.mjs).
const newPhoneId=()=>Math.random().toString(36).slice(2,10).padEnd(8,"0");
// Makes a saved copy safe to use, whether it came from this phone or the server.
// Merges over defaults so objects saved before `settings` existed still load.
function cleanStats(saved){
  const base=defaultStats(), p=saved&&typeof saved==="object"?{...saved}:{};
  // A damaged part falls back to empty on its own, so the rest of the progress is kept.
  for(const k of["lessonScores","phraseScores","moments","lines","words","wordLessons","sentences","settings","time","goals"])if(!p[k]||typeof p[k]!=="object"||Array.isArray(p[k]))p[k]={};
  p.days=(Array.isArray(p.days)?p.days:[]).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
  const byDate=(o,read)=>Object.fromEntries(Object.entries(o).filter(([d])=>/^\d{4}-\d{2}-\d{2}$/.test(d)).map(([d,v])=>[d,read(v)]).filter(([,v])=>v!=null));
  p.time=byDate(p.time,v=>{const ok=Object.entries(v&&typeof v==="object"?v:{}).filter(([,n])=>n>0&&n<=86400);return ok.length?Object.fromEntries(ok):null;});
  p.goals=byDate(p.goals,v=>v===0||v>=GOAL.min&&v<=GOAL.max?v:null);
  if(typeof p.phoneId!=="string"||!p.phoneId)p.phoneId=base.phoneId;
  for(const k in p.moments){const m=p.moments[k];if(!m||typeof m!=="object")delete p.moments[k];else if(m.endings&&!Array.isArray(m.endings))delete m.endings;}
  if(typeof p.sync!=="object"||Array.isArray(p.sync))delete p.sync;
  if(p.sync?.outbox)p.sync={...p.sync,outbox:Array.isArray(p.sync.outbox)?p.sync.outbox.filter(x=>x?.id&&x.table):[]};
  if(typeof p.report?.text!=="string"||!Array.isArray(p.report.context)||!REPORT_KINDS.some(k=>k.id===p.report.kind))p.report=null;
  return{...base,...p,settings:{...DEFAULT_SETTINGS,...p.settings}};
}
function loadStats(){
  try{const raw=localStorage.getItem(STORAGE_KEY);if(raw)return cleanStats(JSON.parse(raw));}catch(e){}
  return defaultStats();
}
function saveStats(s){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(s));}catch(e){}}

function useStats(){
  const [stats,setStats]=useState(()=>loadStats());
  useEffect(()=>{saveStats(stats);},[stats]);
  // For syncing, which works outside a render: read the live stats, and change them at once.
  const live=useRef(stats);live.current=stats;
  const phone=useRef({get:()=>live.current,set:fn=>flushSync(()=>setStats(fn))}).current;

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

  // Usage, for someone who has chosen to share it. Otherwise it does nothing.
  const recordUsage=useCallback((name,stepId)=>{
    const event={id:newId(),name,step_id:stepId,build:__BUILD_SHA__,happened_at:new Date().toISOString()};
    setStats(s=>queueEvent(s,event));
  },[]);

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
  // A line or sentence said at review credits the words in it that are due. `slipped` are the ones that caused trouble.
  const markSentence=useCallback((p,slipped=[])=>{
    setStats(s=>({...s,words:creditWords(s.words,wordsIn(p),slipped),sentences:p.id&&getBank(p.id)?{...s.sentences,[p.id]:localDate()}:s.sentences}));
  },[]);
  // A pattern, mix, chat or story is over. New forms are scheduled, then the sentences that went well credit
  // their words. A sentence that went wrong credits nothing: it does not say which word was the trouble.
  // `tonight` (chats only) is the sentence picked to say at home. `mark` ("Your own words" only) is how it went.
  const finishStep=useCallback((kind,id,{well=[],badly=[],forms=[],tonight=null,mark=null}={})=>{
    setStats(s=>{
      const today=localDate(), words={...s.words};
      const slipped=new Set(badly.flatMap(wordsIn));
      forms.forEach(w=>{words[w]=scheduleLine(words[w],!slipped.has(w),today);});
      const seen=Object.fromEntries([...well,...badly].filter(p=>getBank(p.id)).map(p=>[p.id,today]));
      const base={...s,words:creditWords(words,well.flatMap(wordsIn).filter(w=>!slipped.has(w))),sentences:{...s.sentences,...seen}};
      const run=x=>({...x,runs:(x?.runs||0)+1,last:today});
      return addDay(kind==="c"
        ?{...base,moments:{...s.moments,[id]:{...run(s.moments[id]),...(tonight?{tonight:{line:tonight,at:Date.now(),said:null}}:{})}}}
        :{...base,wordLessons:{...s.wordLessons,[id]:{...run(s.wordLessons[id]),...(mark?{mark}:{})}}});
    });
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

  // `now` writes to the phone before returning: Android may close a hidden app without another chance to save.
  const addTime=useCallback((seconds,date,now=false)=>{
    const add=s=>addSeconds(s,seconds,date);
    if(now)phone.set(add);else setStats(add);
  },[phone]);
  // Counts from today, so earlier days keep the goal they had. 0 turns it off.
  const setGoal=useCallback(minutes=>{setStats(s=>({...s,goals:{...s.goals,[localDate()]:minutes}}));},[]);

  const getWeakItems=useCallback((phrases)=>{
    return phrases.filter(p=>{const sc=stats.phraseScores[p.hu];return sc&&sc.wrong>0&&sc.wrong>=sc.right;});
  },[stats]);

  return{stats,phone,recordPhrase,recordLesson,markGrammarSeen,markLessonPassed,setLastActiveLesson,setSetting,setReport,recordUsage,getWeakItems,markLine,finishMoment,answerTonight,recordEnding,markWord,markSentence,finishStep,finishWordLesson,finishPractice,addTime,setGoal};
}

// ─── ACCOUNT HOOK ─────────────────────────────────────────────────────────
// Optional sign-in and backup (docs/specs/accounts-and-sync.md). The rules are in src/account/; this decides when to
// sync and what to say. Accounts are off unless the build names a Supabase project, and nothing is loaded or
// contacted until someone signs in.
const accountsOn=()=>!!import.meta.env.VITE_SUPABASE_URL;
const accountClient=()=>import.meta.env.VITE_SUPABASE_URL?import("./account/client.mjs"):null;   // left out of a build with no accounts
const SYNC_WAIT_MS=5000;           // after a change, so one lesson is a few uploads and not a hundred
const CODE_WAIT_MS=60*60*1000;     // how long a sent code is worth asking for
const ACCOUNT_ERRORS={
  offline:"Can't reach the server. Check your connection and try again.",
  wait:"Too many tries. Wait a minute, then try again.",
  notInvited:"That address can't sign in yet.",
  badCode:"That code didn't work. Check it, or send a new one.",
  badEmail:"That doesn't look like an email address.",
  signedOut:"Sign in again first.",
  other:"Something went wrong. Try again in a minute.",
};
// `state` is what the last sync came to: null (not tried), "busy", "saved", "waiting" (no connection) or "again"
// (sign in again). `other` is a signed-in person whose account is not the one this phone's progress belongs to.
function useAccount({stats,phone}){
  const [state,setState]=useState(null);
  const [other,setOther]=useState(null);
  const running=useRef(null), again=useRef(false);
  const on=accountsOn()&&!!stats.sync?.signedIn;

  const sync=useCallback(()=>{
    if(!phone.get().sync?.signedIn)return Promise.resolve();
    // One at a time. A change made during a sync gets its own turn afterwards.
    if(running.current){again.current=true;return running.current;}
    setState("busy");
    running.current=(async()=>{
      try{
        do{
          again.current=false;
          const c=await accountClient(), user=await c.currentUser();
          const {userId,signedIn:wanted}=phone.get().sync||{};
          if(!wanted){setState(null);return;}
          if(!user||user.id!==userId){setState("again");return;}
          // A report that can't be sent now stays queued, and is no reason to hold up the backup.
          await sendOutbox({phone,server:c.serverFor(userId),userId}).catch(()=>{});
          const r=await syncOnce({phone,server:c.serverFor(userId),userId,clean:cleanStats});
          setState(r==="saved"?"saved":r==="stopped"?null:"waiting");
        }while(again.current);
      }catch(e){setState(e.reason==="signedOut"?"again":"waiting");}
    })().finally(()=>{running.current=null;});
    return running.current;
  },[phone]);

  // When the app opens, comes back to the front, is put away, or gets its connection back.
  useEffect(()=>{
    if(!on)return;
    sync();
    const seen=()=>{const s=phone.get();if(document.visibilityState==="visible"||s.sync?.outbox?.length||needsSync(s,s.sync?.base))sync();};
    window.addEventListener("online",sync);document.addEventListener("visibilitychange",seen);
    return()=>{window.removeEventListener("online",sync);document.removeEventListener("visibilitychange",seen);};
  },[on,sync,phone]);
  // Shortly after progress changes.
  const dirty=on&&needsSync(stats,stats.sync?.base);
  useEffect(()=>{if(!dirty)return;const t=setTimeout(sync,SYNC_WAIT_MS);return()=>clearTimeout(t);},[dirty,stats,sync]);

  // Shortly after something is queued. Watches the queue alone: a sync that leaves it as it was must not start another.
  const outbox=on?stats.sync.outbox:null;
  useEffect(()=>{if(!outbox?.length)return;const t=setTimeout(sync,SYNC_WAIT_MS);return()=>clearTimeout(t);},[outbox,sync]);
  // True if it has gone, false if it is waiting for a connection.
  const sendReport=useCallback(async report=>{
    const id=newId();
    phone.set(s=>queueReport(s,{...report,id}));
    await sync();
    return!phone.get().sync?.outbox?.some(x=>x.id===id);
  },[phone,sync]);
  const share=useCallback(yes=>phone.set(s=>setSharing(s,yes)),[phone]);

  const sendCode=useCallback(async email=>{
    await (await accountClient()).sendCode(email);
    // Kept in case the phone closes the app while the person is reading their email.
    phone.set(s=>({...s,sync:{...s.sync,pending:{email,at:Date.now()}}}));
  },[phone]);
  const cancelCode=useCallback(()=>phone.set(s=>({...s,sync:s.sync?.userId?{...s.sync,pending:undefined}:undefined})),[phone]);
  const join=useCallback((user,choice)=>{
    setOther(null);
    phone.set(s=>signedIn(s,user,{choice,blank:defaultStats()}));
    return sync();
  },[phone,sync]);
  const checkCode=useCallback(async(email,code)=>{
    const user=await (await accountClient()).checkCode(email,code);
    if(isSomeoneElses(phone.get(),user.id))setOther(user);
    else join(user);
  },[phone,join]);
  const signOut=useCallback(async()=>{
    setOther(null);setState(null);
    phone.set(signedOut);
    await (await accountClient()).signOut();
  },[phone]);

  const deleteAccount=useCallback(async()=>{
    const c=await accountClient(), user=await c.currentUser();
    if(!user||user.id!==phone.get().sync?.userId){setState("again");return;}
    try{await c.deleteAccount();}catch(e){if(e.reason==="signedOut")setState("again");throw e;}
    setState(null);
    phone.set(s=>forgotten({...s,settings:{...s.settings,backupCardGone:true}}));   // they have had an account, so don't offer one
    await c.signOut();
  },[phone]);

  const p=stats.sync?.pending;
  return{on,state,dirty,other,email:on?stats.sync.email:null,at:stats.sync?.at||null,
    pending:p&&Date.now()-p.at<CODE_WAIT_MS?p.email:null,
    sharing:on&&!!stats.sync.share,waiting:on?waitingReports(stats):0,
    sync,sendCode,cancelCode,checkCode,join,signOut,deleteAccount,sendReport,share};
}
// Records Steps started, finished and left. `at` is the Step on screen, or null; `runId` changes when one is started
// again. Returns statsApi with the finishing calls watched, so the lesson players know nothing about usage.
// Closing the app in the middle records no "left", only a start with no finish.
const FINISHING={finishMoment:0,finishWordLesson:0,finishStep:1};   // which argument is the Step's id
function useUsage(statsApi,at,runId){
  const run=useRef(null);
  const {recordUsage}=statsApi;
  useEffect(()=>{
    if(!at)return;
    const mine=run.current={at,finished:false};
    recordUsage("step_started",at);
    return()=>{if(!mine.finished)recordUsage("step_left",at);};
  },[at,runId,recordUsage]);
  const watched={...statsApi};
  for(const k in FINISHING)watched[k]=(...args)=>{
    const now=run.current;
    if(now&&!now.finished&&now.at===args[FINISHING[k]]){now.finished=true;recordUsage("step_finished",now.at);}
    statsApi[k](...args);
  };
  return watched;
}
// "Backed up today at 14:05", for Settings.
function backupLine({state,dirty,at}){
  if(state==="again")return "Sign in again to carry on backing up.";
  if(state==="busy")return "Backing up…";
  if(!at)return state==="waiting"?"Not backed up yet. It will try again when you're online.":"Not backed up yet.";
  const d=new Date(at), day=localDate(d)===localDate()?"today":d.toLocaleDateString("en-GB",{day:"numeric",month:"long"});
  const when=`Backed up ${day} at ${d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}.`;
  return dirty||state==="waiting"?`${when} Anything newer is waiting for a connection.`:when;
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
let speakSoon=0, speaking=null, cancelledAt=0;
const SPEAK_GAP_MS=120;
// `onEnd` runs when the voice has finished, or can't speak.
function speakHu(text,band="A1",onEnd){
  if(!window.speechSynthesis)return;
  stopSpeech();
  const synth=window.speechSynthesis;
  const u=new SpeechSynthesisUtterance(text);
  u.lang="hu-HU";
  const early=band==="A1"||band==="A2";
  u.rate=early?0.85:1.0;
  if(early){const vs=window.speechSynthesis.getVoices();const f=vs.find(v=>v.lang.startsWith("hu")&&/female|woman|nő/i.test(v.name));if(f)u.voice=f;}
  if(onEnd)u.onend=u.onerror=onEnd;
  // Chrome on Android can lose a line spoken straight after a cancel, or stay paused, and then says nothing more.
  // So wait a moment after a cancel, and wake the voice up. `speaking` holds the line, which Chrome can drop half way.
  const say=()=>{speaking=u;synth.resume();synth.speak(u);}, wait=cancelledAt+SPEAK_GAP_MS-Date.now();
  if(wait>0)speakSoon=setTimeout(say,wait);else say();
}
// Cancels only when there is something to stop.
function stopSpeech(){
  clearTimeout(speakSoon);
  const synth=window.speechSynthesis;
  if(synth&&(synth.speaking||synth.pending)){synth.cancel();cancelledAt=Date.now();}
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
      <div style={{marginTop:16}}><LessonTime stats={statsApi.stats}/></div>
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
      {!ans&&typed.trim()&&<button onClick={typeCheck} style={{width:"100%",padding:"12px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer",marginTop:8}}>{BUTTON.check}</button>}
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
      }} style={{width:"100%",padding:"12px",borderRadius:12,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:14,fontWeight:700,cursor:"pointer"}}>{BUTTON.check}</button>}
      {ans!==null&&<div style={{textAlign:"center",fontSize:13,fontWeight:600,color:ans==="sb_correct"?C.green:C.red,marginBottom:6}}>{ans==="sb_correct"?"✓ Correct!":<span lang="hu">{"✗ "+q.correctTiles.join(" ")}</span>}</div>}
    </div>}

    </div>
    {ans!==null&&ans!=="done"&&<button onClick={goNext}
      style={{width:"100%",padding:"14px",borderRadius:14,background:`${color}18`,border:`1px solid ${color}35`,color,fontSize:15,fontWeight:700,cursor:"pointer",marginTop:16}}>{qi<total-1?"Next →":"Finish"}</button>}
  </div>;
}

// ─── SPEAKING COACH ───────────────────────────────────────────────────────
// "Your turn" only. The parent says the line, taps to stop, then hears the app's clip and their own voice,
// cut to the speech and raised to the clip's level. One calm sentence follows, from a small on-phone scorer.
// It is a trial: it runs on the phone and can be mistaken. Nothing is saved or sent.
// Files: src/speech/ (scorer, lexicon, judge) and public/speech/model.bin. They load on the first tap of
// "Record yourself" (coachLoad), never at start, so the app opens as fast as before.

const COACH_MAX_MS=6000;       // a take stops by itself after this long
const COACH_ROOM=0.15;         // seconds of room kept either side of the speech
const COACH_PEAK_DB=-1.1;      // the played take never gets above this (dBFS)
const COACH_MAX_GAIN_DB=24;    // and is never raised by more than this
const COACH_FRAME=400;         // 25 ms at 16 kHz, for loudness

// Loaded once, on the first tap of "Record yourself". A failed load is forgotten, so the next tap tries again.
let coachLoaded=null;
function coachLoad(){
  if(!coachLoaded)coachLoaded=Promise.all([
    import("./speech/scorer.mjs"),
    import("./speech/judge.mjs"),
    import("./speech/limits.json"),
    import("./speech/lexicon.json"),
    fetch(`${B}speech/model.bin`).then(r=>{if(!r.ok)throw new Error(`model ${r.status}`);return r.arrayBuffer();}),
  ]).then(([scorer,judge,lim,lex,bytes])=>({
    scorer,
    lexicon:lex.default,
    limits:lim.default,
    model:scorer.loadModel(bytes),
    // Development builds only: a test can replace the judge with window.__judge.
    judge:(import.meta.env.DEV&&window.__judge)||judge.judgeSpeech,
  })).catch(e=>{coachLoaded=null;throw e;});
  return coachLoaded;
}
const coachEntry=(mod,moment,line)=>mod.lexicon.find(e=>e.scene===moment.id&&e.id===line.id)||null;

// The app's own clip, measured once per line and kept in memory: its loudness, which a take is raised to.
// It is not scored. Resolves the loudness in dB; a failed fetch is not kept, so it is tried again.
const coachClips=new Map();
function coachClip(moment,line){
  const key=lineKey(moment,line);
  if(!coachClips.has(key)){
    const p=(async()=>{
      const res=await fetch(`${B}audio/${moment.audio}/${line.id}.mp3`);
      if(!res.ok)throw new Error(`clip ${res.status}`);
      return coachLevel(await micDecode(await res.arrayBuffer())).db;
    })();
    coachClips.set(key,p);
    p.catch(()=>coachClips.delete(key));
  }
  return coachClips.get(key);
}

// Loudness of 25 ms frames: `db` is the 95th percentile, `peakDb` the highest sample (dBFS).
function coachLevel(x){
  const arr=[];let peak=0;
  for(let a=0;a+COACH_FRAME<=x.length;a+=COACH_FRAME){let s=0;for(let i=a;i<a+COACH_FRAME;i++)s+=x[i]*x[i];arr.push(Math.sqrt(s/COACH_FRAME));}
  for(let i=0;i<x.length;i++){const v=Math.abs(x[i]);if(v>peak)peak=v;}
  arr.sort((p,q)=>p-q);
  return {db:arr.length?20*Math.log10(arr[Math.floor(arr.length*0.95)]+1e-6):-120,peakDb:20*Math.log10(peak+1e-9)};
}

function wavBlob(s16,sr){
  const dv=new DataView(new ArrayBuffer(44+s16.length*2));
  const put=(o,t)=>{for(let i=0;i<4;i++)dv.setUint8(o+i,t.charCodeAt(i));};
  put(0,"RIFF");dv.setUint32(4,36+s16.length*2,true);put(8,"WAVE");put(12,"fmt ");
  dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);
  dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);put(36,"data");dv.setUint32(40,s16.length*2,true);
  for(let i=0;i<s16.length;i++)dv.setInt16(44+i*2,s16[i],true);
  return new Blob([dv.buffer],{type:"audio/wav"});
}

// The take, cut to the speech and raised to about the clip's level: at most 24 dB, and never past -1 dBFS.
// `words` are the scorer's words, passed only when the judge did not say "unheard"; otherwise the whole take is kept.
// Returns a 16-bit mono 16 kHz WAV blob.
function coachWav(pcm,words,clipDb){
  const SR=16000;
  let a=0,b=pcm.length;
  const found=(words||[]).filter(w=>w.end>w.start&&w.phones&&w.phones.length);
  if(found.length){a=Math.max(0,Math.floor((found[0].start-COACH_ROOM)*SR));b=Math.min(pcm.length,Math.ceil((found[found.length-1].end+COACH_ROOM)*SR));}
  if(b<=a){a=0;b=pcm.length;}
  const cut=pcm.subarray(a,b),lv=coachLevel(cut);
  let g=clipDb==null?0:Math.min(COACH_MAX_GAIN_DB,Math.max(0,clipDb-lv.db));
  if(lv.peakDb+g>COACH_PEAK_DB)g=COACH_PEAK_DB-lv.peakDb;
  const k=10**(g/20);
  const s16=new Int16Array(cut.length);
  for(let i=0;i<cut.length;i++)s16[i]=Math.round(Math.max(-1,Math.min(1,cut[i]*k))*32767);
  return wavBlob(s16,SR);
}

// Wording for the only hints the judge can give. Any other pair is said nothing about. `from` is the sound the
// line asks for, `to` the sound the coach heard. `re` finds the letters in the word (on lower case). Hungarian
// s is "sh" and sz is "s", so the s sounds name the Hungarian letter and the English sound.
const COACH_PAIRS={
  "aː>ɑ":{re:/á/,heard:"a short a",advice:"Hold it longer and open your mouth wide."},
  "eː>ɛ":{re:/é/,heard:"a short e",advice:"Hold it longer and smile a little, close to the ay in day."},
  "ɛ>eː":{re:/e/,heard:"a long é",advice:"Keep it short and open your mouth more, like the e in bed."},
  "ø>o":{re:/ö/,heard:"an o",advice:"Round your lips, but keep your tongue forward, as if to say e."},
  "øː>o":{re:/ő/,heard:"an o",advice:"Round your lips and hold it, with your tongue forward, as if to say e."},
  "tʃ>ts":{re:/cs/,heard:"ts, as in cats",advice:"Say it like the ch in church."},
  "ʃ>s":{re:/cs|sz|s/,only:"s",heard:"the s in see",advice:"In Hungarian, s is said like the sh in shoe."},
  "s>ʃ":{re:/sz/,heard:"the sh in shoe",advice:"In Hungarian, sz is said like the s in see."},
};

// The one sentence for a judge result, or null when there is nothing calm and sure to say.
// The letter is found from the word itself: a sound that appears twice in a word underlines the right one,
// counted from the scorer's phones of the word.
function coachSentence(s,entry,result){
  if(!s||!entry)return null;
  if(s.status==="unheard")return {text:"I couldn't make that out. Try again a little closer to the phone."};
  if(s.status==="clear")return {text:"Nothing to point out. Listen to both and decide."};
  const w=entry.words[s.word];
  if(!w)return null;
  if(s.status==="missing")return {text:`I didn't hear "${w.text.toLowerCase()}".`};
  if(s.status==="hint"){
    const pair=COACH_PAIRS[`${s.from}>${s.to}`];
    if(!pair)return null;
    const lower=w.text.toLowerCase();
    const before=((result&&result.words&&result.words[s.word]&&result.words[s.word].phones)||[]).slice(0,s.phone).filter(p=>p.p===s.from).length;
    const hits=[...lower.matchAll(new RegExp(pair.re.source,"g"))].filter(h=>!pair.only||h[0]===pair.only);
    const m=hits[before];
    if(!m)return null;
    return {text:`In ${w.text}, the ${m[0]} sounded like ${pair.heard}. ${pair.advice}`,hint:{word:s.word,start:m.index,end:m.index+m[0].length}};
  }
  return null;
}

// The line on screen, with the letter the coach names underlined in teal (never colour alone).
function HuLine({hu,hint}){
  if(!hint)return hu;
  let k=-1;
  for(const m of hu.matchAll(/\p{L}+/gu)){
    k++;
    if(k!==hint.word)continue;
    const s=m.index+hint.start,e=m.index+hint.end;
    return <>{hu.slice(0,s)}<span style={{color:C.teal,fontWeight:800,textDecoration:"underline",textDecorationThickness:3,textUnderlineOffset:4}}>{hu.slice(s,e)}</span>{hu.slice(e)}</>;
  }
  return hu;
}
function CoachSentence({s,trial,onTrial}){
  return <div style={{display:"flex",flexDirection:"column",gap:8}}>
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <div aria-live="polite" style={{flex:1,minWidth:0,fontSize:17,fontWeight:700,color:C.text,lineHeight:1.35}}>{s.text}</div>
      <button onClick={onTrial} aria-expanded={trial} style={{minHeight:44,minWidth:44,padding:"8px 14px",borderRadius:22,border:`2px solid ${C.border}`,background:C.card,color:C.text,fontSize:14,fontWeight:800,fontFamily:"inherit",cursor:"pointer",flexShrink:0}}>Trial</button>
    </div>
    {trial&&<div ref={el=>el?.scrollIntoView({block:"end"})} style={{fontSize:14,scrollMarginBottom:12,color:C.sub,lineHeight:1.4}}>This is a trial. It runs on your phone and can be mistaken. Nothing you say is saved or sent.</div>}
  </div>;
}

// ── The microphone and the shared player: opening, closing, decoding and playing, on the lesson player.
function micErrorText(e){
  const n=e&&e.name;
  if(n==="NotAllowedError"||n==="SecurityError")return "The microphone is not allowed for this page. To allow it: on iPhone, Settings, Apps, Safari, Microphone. On Android, tap the icon next to the address, Permissions. Then try again.";
  if(n==="NotFoundError"||n==="OverconstrainedError")return "No microphone was found on this phone. You can still go on.";
  if(n==="NotReadableError"||n==="AbortError")return "The microphone could not be opened. Close other apps that use it, then try again.";
  return "The microphone could not be opened. You can still go on.";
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
// Plays a clip or a take on the lesson player's shared element. `onEnd` runs once when it finishes; `onFail`
// runs if it cannot play. A newer play or stop cancels the older one.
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

// Closes the microphone at once. `keep` false throws the take away.
function coachClose(take,keep){
  if(take.closed)return;
  take.closed=true;
  if(take.state==="opening")take.cancel=true;
  take.keep=keep;
  if(take.timer){clearTimeout(take.timer);take.timer=null;}
  if(take.stream)take.stream.getTracks().forEach(t=>t.stop());
  if(take.rec&&take.rec.state!=="inactive"){try{take.rec.stop();}catch{/* already stopped */}}
}
// Opens the microphone after a tap and records. `started` runs once it is recording. `done(blob, msg)` runs
// once when the take ends: with a blob if it is kept, or null with `msg` (possibly "") if it could not start
// or was dropped. The microphone is closed before `done` runs, so no clip can play while it is still open.
async function coachOpen(take,started,done){
  take.state="opening";
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false}});}
  catch(e){take.state="closed";done(null,micErrorText(e));return;}
  if(take.cancel){stream.getTracks().forEach(t=>t.stop());take.state="closed";done(null,"");return;}
  if(document.hidden){stream.getTracks().forEach(t=>t.stop());take.state="closed";done(null,"The page was hidden, so nothing was recorded.");return;}
  let rec,mime="";
  try{rec=new MediaRecorder(stream);}   // the browser's default type first
  catch{
    mime=MediaRecorder.isTypeSupported?.("audio/mp4")?"audio/mp4":"audio/webm";
    try{rec=new MediaRecorder(stream,{mimeType:mime});}
    catch{stream.getTracks().forEach(t=>t.stop());take.state="closed";done(null,"This browser can't record sound here. You can still go on.");return;}
  }
  const chunks=[];
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{
    if(take.timer){clearTimeout(take.timer);take.timer=null;}
    stream.getTracks().forEach(t=>t.stop());   // closed before any clip can play
    take.state="closed";
    if(!take.keep){done(null,"");return;}
    const blob=new Blob(chunks,{type:rec.mimeType||mime||""});
    if(!blob.size){done(null,"Nothing was recorded. Try again.");return;}
    done(blob,"");
  };
  take.rec=rec;take.stream=stream;
  try{rec.start();}
  catch{stream.getTracks().forEach(t=>t.stop());take.state="closed";done(null,"The recording could not start. Try again.");return;}
  take.state="recording";
  take.timer=setTimeout(()=>coachClose(take,true),take.max||COACH_MAX_MS);
  started();
}

// "For you, not the children." shows the first time recording is offered in a session.
let coachNoteLeft=true;

// All the coach's state for one line in "Your turn". `on` is the setting; recording also needs a browser that
// can record. Off, or unsupported, the hook only does "Show me", as before.
function useCoach(moment,line,on){
  const canRec=on&&typeof MediaRecorder!=="undefined"&&!!navigator.mediaDevices?.getUserMedia;
  const [phase,setPhase]=useState("ask");          // ask | opening | recording
  const [revealed,setRevealed]=useState(false);
  const [err,setErr]=useState("");
  const [took,setTook]=useState(false);            // a take was made on this line
  const [ready,setReady]=useState(false);          // the prepared take can be played
  const [soundDone,setSoundDone]=useState(true);   // the clip and the take have both finished
  const [verdict,setVerdict]=useState(null);       // the sentence for the latest take
  const [trial,setTrial]=useState(false);
  const [note]=useState(()=>coachNoteLeft);
  const R=useRef(null);
  if(!R.current)R.current={alive:true,id:0,take:null,latest:null,sound:false,prepDone:0,wait:0,ended:0};
  const r=R.current;
  useEffect(()=>{if(canRec)coachNoteLeft=false;},[]);

  const revokeLatest=()=>{if(r.latest){URL.revokeObjectURL(r.latest.url);r.latest=null;}};
  const endSound=()=>{r.sound=false;if(r.alive)setSoundDone(true);};
  function playRec(id){
    if(!r.alive||id!==r.id)return;
    const L=r.latest;
    if(!L||L.id!==id){endSound();return;}
    micPlay(L.url,endSound,endSound);
  }
  // The clip has finished: the take plays now, or as soon as it is ready. No pause in between.
  function afterClip(id){
    if(!r.alive||id!==r.id)return;
    if(r.prepDone===id)playRec(id);
    else r.wait=id;
  }
  // Preparation is over for take `id`: `url` is its WAV (or null), `v` the sentence (or null).
  function takeReady(id,url,v){
    if(!r.alive||id!==r.id){if(url)URL.revokeObjectURL(url);return;}
    r.prepDone=id;
    if(url){r.latest={id,url};setReady(true);}
    if(v)setVerdict(v);
    if(r.wait===id){r.wait=0;playRec(id);}
  }
  // Scores the take and asks the judge, then cuts and levels it. Silent on failure: with no scorer the take plays
  // whole, with no sentence. The judge decides the cut: an "unheard" take plays whole.
  async function prepare(id,blob){
    let mod=null,pcm=null;
    try{mod=await coachLoad();}catch{mod=null;}
    try{pcm=await micDecode(await blob.arrayBuffer());}catch{pcm=null;}
    if(!pcm||!pcm.length){takeReady(id,URL.createObjectURL(blob),null);return;}
    if(!mod){takeReady(id,URL.createObjectURL(coachWav(pcm,null,null)),null);return;}
    let clipDb=null;
    try{clipDb=await coachClip(moment,line);}catch{clipDb=null;}
    const entry=coachEntry(mod,moment,line);
    let result=null;
    try{result=entry?mod.scorer.score(mod.model,pcm,entry):null;}catch{result=null;}
    let status=null,v=null;
    if(entry&&result){try{status=mod.judge(result,entry,mod.limits);v=coachSentence(status,entry,result);}catch{status=null;v=null;}}
    const cutWords=status&&status.status!=="unheard"?result.words:null;
    takeReady(id,URL.createObjectURL(coachWav(pcm,cutWords,clipDb)),v);
  }
  function finishTake(id,blob){
    setRevealed(true);setTook(true);setVerdict(null);
    r.sound=true;setSoundDone(false);
    playLine(moment,line,{onEnd:()=>afterClip(id)});
    prepare(id,blob);
  }

  function start(){
    if(!canRec||r.take)return;
    const id=++r.id;
    if(r.sound){stopAudio();r.sound=false;}
    revokeLatest();r.prepDone=0;r.wait=0;
    setErr("");setReady(false);setVerdict(null);setSoundDone(true);setPhase("opening");
    const take={state:"idle",keep:true,closed:false,cancel:false,rec:null,stream:null,timer:null};
    r.take=take;
    coachLoad().catch(()=>{});   // the scorer loads while the microphone opens
    coachOpen(take,
      ()=>{if(r.alive)setPhase("recording");},
      (blob,msg)=>{
        if(r.take!==take)return;   // dropped earlier: a newer take or "Show me" has taken over
        r.take=null;
        if(!r.alive)return;
        r.ended=Date.now();
        setPhase("ask");
        if(blob)finishTake(id,blob);
        else if(msg)setErr(msg);
      });
  }
  function stop(){if(r.take&&r.take.state==="recording")coachClose(r.take,true);}
  // Drops a take that is opening or recording, and closes the microphone.
  function leave(msg){
    if(!r.take)return;
    const t=r.take;r.take=null;
    coachClose(t,false);
    setPhase("ask");setErr(msg);
  }
  function showMe(){leave("");setRevealed(true);playLine(moment,line);}
  // "Hear both": the clip, then the take.
  function hear(){
    if(!r.latest||r.take)return;
    const id=r.latest.id;
    if(r.sound){stopAudio();}
    r.sound=true;setSoundDone(false);
    playLine(moment,line,{onEnd:()=>afterClip(id)});
  }
  // Plays the clip alone, from the line on screen. Stops any take that was playing.
  function playClip(){
    if(r.sound){stopAudio();r.sound=false;}
    setSoundDone(true);
    playLine(moment,line);
  }

  // Leaving the page or hiding it closes the microphone and drops the take.
  useEffect(()=>{
    r.alive=true;
    const hide=()=>{if(document.hidden)leave("The page was hidden, so nothing was recorded.");};
    const gone=()=>leave("");
    document.addEventListener("visibilitychange",hide);
    window.addEventListener("pagehide",gone);
    return()=>{
      r.alive=false;
      document.removeEventListener("visibilitychange",hide);
      window.removeEventListener("pagehide",gone);
      if(r.take){coachClose(r.take,false);r.take=null;}
      if(r.sound){stopAudio();r.sound=false;}
      revokeLatest();
    };
  },[]);

  return {
    on:canRec,phase,revealed,err,took,ready,note,trial,
    sentence:soundDone?verdict:null,
    start,stop,leave,showMe,hear,playClip,endedAt:()=>r.ended,toggleTrial:()=>setTrial(t=>!t),
  };
}

// ─── MOMENT PLAYER ────────────────────────────────────────────────────────
// Shared audio: one element, so a new tap always replaces the last clip.
const B=import.meta.env.BASE_URL;
let sharedAudio=null;
let audioRun=0;            // bumped on every play and stop, so a superseded clip can never speak or chain
function stopAudio(){
  audioRun++;
  if(sharedAudio)sharedAudio.pause();
  stopSpeech();
}
const atNormalSpeed=item=>NORMAL_SPEED.includes(item.audio);
// Plays the clip. If it can't, the phone's Hungarian voice says it and `onFail` is told.
// `onEnd` runs once when the line is over, however it was played.
// `slow` slows down a line that was recorded at normal speed. The pitch stays the same.
function playLine(moment,line,{onEnd,onFail,slow}={}){
  stopAudio();
  const run=audioRun;
  const once=fn=>{let done=false;return()=>{if(done||run!==audioRun)return;done=true;fn();};};
  // The next line waits until the voice is done. Some phones never say so, so a long enough wait ends it too.
  const fallback=once(()=>{const done=onEnd&&once(onEnd);speakHu(line.hu,atNormalSpeed(moment)&&!slow?"B2":"A1",done);onFail?.();if(done)setTimeout(done,2000+130*line.hu.length);});
  if(line.noClip){fallback();return;} // no recording that says the words clearly: use the phone's voice
  if(!sharedAudio)sharedAudio=new Audio();
  const a=sharedAudio;
  a.onended=once(()=>onEnd?.());
  a.onerror=fallback;
  a.src=`${B}audio/${moment.audio}/${line.id}.mp3`;
  if(slow)a.playbackRate=1/SLOWED;   // a new src puts it back to 1
  a.play()?.catch(fallback);
}
// Plays a step's clip when its screen appears, after a short gap so it can't run into the last screen's clip.
// Any other sound or a stop during the gap cancels it. The first clip has no gap: a phone may only allow
// that one straight after a tap.
const STEP_GAP_MS=600;
function useAutoPlay(on,play){
  useEffect(()=>{
    if(!on)return;
    if(!sharedAudio){play();return;}
    stopAudio();
    const run=audioRun;
    const t=setTimeout(()=>{if(run===audioRun)play();},STEP_GAP_MS);
    return()=>clearTimeout(t);
  },[]);
}

// ── Study time: counts while a lesson is on screen (`on`), and pauses after a minute with no tap, key or sound.
// `studyClock` is outside React so the end of a lesson can read it to the second. waiting: seconds by date that are
// not in `stats` yet. run: seconds in the lesson on screen, by date.
const IDLE_MS=60000, SAVE_MS=60000;
const studyClock={waiting:{},run:{}};
function useStudyTime(on,runKey,addTime){
  useEffect(()=>{studyClock.run={};},[runKey]);   // must come before the counting below, so a new lesson starts from 0
  useEffect(()=>{
    if(!on)return;
    let last=Date.now(), active=last, saved=last, open=!document.hidden;
    const count=()=>{
      const t=Date.now(), gap=t-last;last=t;
      if((sharedAudio&&!sharedAudio.paused&&!sharedAudio.ended)||window.speechSynthesis?.speaking)active=t;
      // A long gap means the phone slept or its clock was changed, so it is not study.
      if(!open||t-active>=IDLE_MS||gap<=0||gap>5000)return;
      const d=localDate();
      for(const m of[studyClock.waiting,studyClock.run])m[d]=(m[d]||0)+gap/1000;
    };
    const save=now=>{
      const w=studyClock.waiting;studyClock.waiting={};saved=Date.now();
      for(const d in w){
        const whole=Math.floor(w[d]);
        if(w[d]>whole)studyClock.waiting[d]=w[d]-whole;   // part of a second waits for the next save
        if(whole)addTime(whole,d,now);
      }
    };
    const timer=setInterval(()=>{count();if(Date.now()-saved>=SAVE_MS)save(false);},1000);
    const touch=()=>{count();active=Date.now();};
    const hide=()=>{if(document.hidden){count();open=false;save(true);}else{open=true;last=active=Date.now();}};
    const gone=()=>{count();save(true);};
    window.addEventListener("pointerdown",touch,true);
    window.addEventListener("keydown",touch,true);
    document.addEventListener("visibilitychange",hide,true);   // before the backup, which listens for this too
    window.addEventListener("pagehide",gone);
    return()=>{
      clearInterval(timer);count();save(false);
      window.removeEventListener("pointerdown",touch,true);
      window.removeEventListener("keydown",touch,true);
      document.removeEventListener("visibilitychange",hide,true);
      window.removeEventListener("pagehide",gone);
    };
  },[on,runKey]);
}
const upFirst=t=>t[0].toUpperCase()+t.slice(1);
const secondsToday=stats=>secondsOn(stats)+(studyClock.waiting[localDate()]||0);

// The bar towards the goal. `from` is where it stood before this lesson; the part since then is yellow and grows once.
function GoalBar({part,from=part}){
  const [grown,setGrown]=useState(from>=part);
  useEffect(()=>{const f=requestAnimationFrame(()=>setGrown(true));return()=>cancelAnimationFrame(f);},[]);
  const still=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const fill=(w,background)=><span style={{position:"absolute",top:0,bottom:0,left:0,width:`${w*100}%`,background,transition:still?"none":"width 0.7s ease-out"}}/>;
  return <span aria-hidden style={{display:"block",position:"relative",height:12,borderRadius:7,background:C.line,border:`1.5px solid ${C.border}`,overflow:"hidden",marginTop:8}}>
    {from<part&&fill(grown||still?part:from,C.mustard)}
    {fill(from,C.teal)}
  </span>;
}
// Today's minutes against the goal, in words and a bar. Without a goal, the minutes alone.
function GoalLine({seconds,goal,before}){
  const g=goalState(seconds,goal);
  return <>
    <span style={{display:"flex",alignItems:"baseline",gap:8,fontSize:18,fontWeight:800,color:C.text}}>
      <span style={{flex:1}}>{g.reached?"Goal reached":goal?`${g.minutes} of ${goal} minutes today`:`${upFirst(minutesText(seconds))} today`}</span>
      {goal>0&&<span style={{fontSize:14,fontWeight:700,color:C.sub}}>{g.reached?`${minutesText(seconds)} today`:`${g.left} to go`}</span>}
    </span>
    {goal>0&&<GoalBar part={g.part} from={before===undefined?undefined:goalState(before,goal).part}/>}
  </>;
}
const goalCard={display:"block",width:"100%",boxSizing:"border-box",flexShrink:0,textAlign:"left",fontFamily:"inherit",color:C.text,background:C.card,border:`2px solid ${C.border}`,borderRadius:16,padding:"12px 16px"};
// At the end of a lesson. Read once, so it doesn't tick while it is being looked at. `plain` has no card, for the scene's full
// screen. A short phone gets the same, so that the words below still fit.
function LessonTime({stats,plain=window.innerHeight<700}){
  const [{seconds,run}]=useState(()=>({seconds:secondsToday(stats),run:studyClock.run[localDate()]||0}));
  const goal=goalOn(stats), before=Math.max(0,seconds-run);
  const added=Math.floor(seconds/60)-Math.floor(before/60);   // matches the totals shown before and after
  if(!goal)return <div style={{fontSize:15,fontWeight:700,color:C.text}}>{upFirst(minutesText(seconds))} today</div>;
  if(plain)return <div style={{flexShrink:0}}><GoalLine seconds={seconds} goal={goal} before={before}/></div>;
  return <div style={goalCard}>
    <GoalLine seconds={seconds} goal={goal} before={before}/>
    {added>0&&<span style={{display:"block",fontSize:14,color:C.sub,marginTop:6}}>This lesson added {minutesText(added*60)}</span>}
  </div>;
}
// Sets, changes or turns off the goal. Used on Progress and in Settings.
function GoalPicker({statsApi}){
  const goal=goalOn(statsApi.stats);
  if(!goal)return <button onClick={()=>statsApi.setGoal(GOAL.first)} style={{...bigBtn("card"),marginTop:10}}>Set a daily goal</button>;
  const step=(by,label,sign)=>{const to=goal+by,off=to<GOAL.min||to>GOAL.max;
    return <button aria-label={label} disabled={off} onClick={()=>statsApi.setGoal(to)} style={{...iconBtn,border:`2px solid ${C.border}`,borderRadius:12,background:C.card,fontWeight:800,opacity:off?0.4:1,cursor:off?"default":"pointer"}}>{sign}</button>;};
  return <div style={{display:"flex",alignItems:"center",gap:8,marginTop:10}}>
    {step(-GOAL.step,"5 minutes less","−")}
    <span aria-live="polite" style={{minWidth:88,textAlign:"center",fontSize:16,fontWeight:800,color:C.text}}>{goal} minutes</span>
    {step(GOAL.step,"5 minutes more","+")}
    <button onClick={()=>statsApi.setGoal(0)} style={{marginLeft:"auto",minHeight:44,padding:"0 8px",border:"none",background:"none",color:C.sub,fontSize:15,fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>Turn off</button>
  </div>;
}

function PlayBtn({onClick,label="Play",size=56}){
  return <button aria-label={label} onClick={onClick} style={{width:size,height:size,minWidth:44,minHeight:44,borderRadius:"50%",border:`2.5px solid ${C.border}`,background:C.mustard,color:C.text,fontSize:size*0.34,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",padding:0}}>▶</button>;
}
const slowBtn={minHeight:44,border:"none",borderRadius:14,background:C.mustard,color:C.text,padding:"6px 14px",fontFamily:"inherit",fontSize:16,fontWeight:800,cursor:"pointer",flexShrink:0};
// ── Words and levels: shared by the word lessons, Home and the progress page.
function LevelBar({level}){
  return <span role="img" aria-label={LEVEL_NAMES[level]} style={{display:"inline-flex",gap:3,width:60,flexShrink:0}}>
    {[1,2,3].map(i=><span key={i} style={{flex:1,height:9,borderRadius:3,background:i<=level?LEVEL_COLOURS[level]:C.line,border:`1px solid ${C.sub}`,boxSizing:"border-box"}}/>)}
  </span>;
}
// A word's picture: a sharp close-up of its thing in a scene (closeUp() in src/shared/pictures.mjs says which part).
function WordPic({word,style}){
  if(!word.pic)return null;
  return <div aria-hidden style={{overflow:"hidden",aspectRatio:"1",borderRadius:14,background:C.line,...style}}>
    <img src={`${B}art/words/${word.id}.webp`} alt="" draggable={false} style={{display:"block",width:"100%",height:"100%",objectFit:"cover"}}/>
  </div>;
}
// The widest that n square pictures, 8px apart, can be and still all fit their box: the best of every number
// of columns. The box needs containerType "size". The extra 1px stops rounding from wrapping a row early.
function fillSize(n){
  const side=(unit,k)=>`(100${unit} - ${8*(k-1)+1}px) / ${k}`;
  return `max(${Array.from({length:n},(_,i)=>`min(${side("cqw",i+1)}, ${side("cqh",Math.ceil(n/(i+1)))})`).join(", ")})`;
}
// Buttons share one place on screen, so a double tap would land on the next screen's button.
// Wraps a handler so that it ignores taps in the first 400 ms after its screen appears.
function useSettled(){
  const at=useRef(Date.now());
  return fn=>(...a)=>{if(Date.now()-at.current>=400)fn(...a);};
}
function playWord(word,opts){playLine({audio:word.audio||"words"},word,opts);}
// The recording of one word in a sentence, or null. Only recordings: the phone's voice would sound like someone else.
const CLIPS=new Map();
onStages(()=>WORDS.forEach(w=>{const k=plainTokens(w.hu).join(" ");if(!w.noClip&&!CLIPS.has(k))CLIPS.set(k,w);}));
function playTile(hu){const w=CLIPS.get(hu.toLowerCase());if(w)playWord(w);else stopAudio();}
function playPhrase(p,opts){p.clip?playLine({audio:p.clip[0]},{id:p.clip[1],hu:p.hu},opts):playLine({audio:p.audio||"words"},p,opts);}

// The conversation sits under the picture, never over it: the child on the left, the parent on the right.
// Its room is always reserved (TALK_H), so the controls below never move when a line appears.
const TALK_H=90, TALK_BARE=70;   // with labels / without (the tail needs 8px above the card)
function Talk({child,parent,labels=true}){
  const card=(who,text)=>{const left=who.side==="left";return <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column",alignItems:left?"flex-start":"flex-end",gap:10,paddingTop:labels?0:8}}>
    {labels&&<div style={{fontSize:13,fontWeight:700,color:C.sub}}>{who.name}</div>}
    {text&&<div lang="hu" style={{position:"relative",maxWidth:"100%",boxSizing:"border-box",background:C.card,border:`2.5px solid ${C.border}`,borderRadius:14,padding:"6px 10px",fontSize:18,fontWeight:700,color:C.text,lineHeight:1.25}}>
      {text}
      <span aria-hidden style={{position:"absolute",top:-8,[left?"left":"right"]:16,width:12,height:12,background:C.card,borderLeft:`2.5px solid ${C.border}`,borderTop:`2.5px solid ${C.border}`,transform:"rotate(45deg)"}}/>
    </div>}
  </div>;}
  return <div aria-live="polite" style={{display:"flex",gap:10,alignItems:"flex-start",height:labels?TALK_H:TALK_BARE,flexShrink:0}}>
    {card(PEOPLE.child,child)}{card(PEOPLE.parent,parent)}
  </div>;
}
// `below` is the height the rest of the screen needs, when that is more than usual: a small phone then gets a smaller picture.
function Stage({moment,frame,targets=[],onSpot,below}){
  const reduce=typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The red ring: the first right answer that is in the picture shown; none if no target is.
  const ringed=targets.find(k=>moment.spots[k]&&(!moment.spots[k].frames||moment.spots[k].frames.includes(frame)));
  return <div style={{position:"relative",width:below?`min(100%, max(96px, 100dvh - ${below}px))`:"min(100%, max(230px, 100dvh - 390px))",margin:"0 auto",aspectRatio:"1080 / 1000",flexShrink:0,overflow:"hidden",background:C.bg}}>
    {moment.frames.map(f=>{const on=f===frame;return <img key={f} src={`${B}art/${moment.art}/${f}.webp`} alt={on?moment.alt?.[f]||"":""} aria-hidden={!on} draggable={false}
      style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",opacity:on?1:0,transition:reduce?"none":"opacity 200ms ease"}}/>;})}
    {ringed&&<div aria-hidden style={{position:"absolute",pointerEvents:"none",boxSizing:"content-box",padding:6,margin:-9,border:`3px solid ${C.red}`,boxShadow:`0 0 0 2px ${C.white}, inset 0 0 0 2px ${C.white}`,borderRadius:"50%",...spotBox(moment.spots[ringed])}}/>}
    {onSpot&&Object.keys(moment.spots).filter(k=>(moment.spots[k].frames||moment.frames).includes(frame)).map(k=>
      <button key={k} aria-label={k} onClick={()=>onSpot(k)} style={{position:"absolute",background:"transparent",border:"none",padding:0,cursor:"pointer",minWidth:44,minHeight:44,...spotBox(moment.spots[k])}}/>)}
  </div>;
}
// Every step sits in this frame: progress row, stage, controls, and the main button at the bottom.
// `at` says what is on screen beyond the step, for a report: usually the line's key. `label` is a band above the stage.
function LessonFrame({ctx,at,label,stage,footer,children}){
  useEffect(()=>()=>stopAudio(),[]);   // each step has its own frame, so leaving a step ends its sound
  return <div style={{height:"100dvh",background:C.bg,display:"flex",justifyContent:"center"}}>
    <div style={{width:"100%",maxWidth:480,height:"100%",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",flexShrink:0}}>
        <button aria-label="Close lesson" onClick={ctx.onExit} style={iconBtn}>✕</button>
        <div role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={6} aria-valuenow={ctx.filled} style={{flex:1,display:"flex",gap:4}}>
          {[0,1,2,3,4,5].map(i=><div key={i} style={{flex:1,height:6,borderRadius:3,background:i<ctx.filled?C.teal:C.line}}/>)}
        </div>
        <ReportBtn onClick={()=>ctx.onReport(at)}/>
      </div>
      {label}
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
// ── Asking: used by every question that is answered with Check (word lessons, sound lessons, scenes).
// Tapping an answer only selects it, and plays it where it is Hungarian. Check marks it; Next takes Check's place.
function CheckFooter({ready,res,onCheck,onNext}){
  const at=useRef(0);   // when Check was tapped, so a double tap does not skip the result
  return res
    ?<button onClick={()=>{if(Date.now()-at.current>=400)onNext();}} style={bigBtn("primary")}>{BUTTON.next}</button>
    :<button disabled={!ready} onClick={()=>{at.current=Date.now();onCheck();}} style={bigBtn("teal",!ready)}>{BUTTON.check}</button>;
}
// The question first, then what it asks about, centred. The auto margin, with Result's, centres the whole question.
function Ask({q,children}){
  return <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,textAlign:"center",marginTop:"auto",marginBottom:10}}>
    <div style={{fontSize:24,fontWeight:700,color:C.text,lineHeight:1.2}}>{q}</div>
    {children}
  </div>;
}
// The thing asked about. Longer words are set smaller, so they stay on one or two lines.
function AskWord({text,lang}){
  return <div lang={lang} style={{fontSize:text.length<=8?46:text.length<=14?36:28,fontWeight:900,color:C.text,lineHeight:1.1}}>{text}</div>;
}
// Right or wrong, under the answers. `reserve` keeps its height before Check, so nothing moves.
function Result({res,text,note,reserve=true,children}){
  return <div aria-live="polite" style={{marginTop:"auto",minHeight:reserve?88:0,flexShrink:0,paddingBottom:4,display:"flex",flexDirection:"column",alignItems:"center",textAlign:"center"}}>
    {res&&<>
      <Verdict ok={res.ok} text={text||(res.ok?PRAISE:NOT_QUITE)}/>
      {children&&<div lang="hu" style={{fontSize:24,fontWeight:800,color:C.text,lineHeight:1.2}}>{children}</div>}
      <div style={{fontSize:15,color:C.sub}}>{note}{note&&res.again&&" · "}{res.again&&"You'll see it again"}</div>
    </>}
  </div>;
}
// On an answer that plays when tapped.
function SpeakerIcon(){
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
    <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>
  </svg>;
}
// One Hungarian answer: tapping it selects it and plays it. `en` is a second line.
function HuAnswer({id,hu,en,res,sel,rightId,onTap,minHeight=56}){
  return <button disabled={!!res} aria-pressed={sel===id} onClick={onTap} style={{...answerStyle(res,id,rightId,sel),minHeight,display:"flex",alignItems:"center",gap:10,textAlign:"left"}}>
    <span style={{flex:1,minWidth:0}}>
      <span lang="hu" style={{display:"block",fontSize:20,lineHeight:1.2}}>{hu}</span>
      {en&&<span style={{display:"block",fontSize:15,fontWeight:400}}>{en}</span>}
    </span>
    {!res&&<SpeakerIcon/>}
  </button>;
}
// How to say the answer, in Result's note. Labelled, or it reads as a misspelling of the line above it.
function SayIt({pr}){return <>Say it: <span style={{whiteSpace:"nowrap"}}>{pr}</span></>;}
const lineAt=(moment,line)=>`${lineKey(moment,line)}, "${line.hu}" (${line.en})`;
function LineBlock({line}){
  return <div>
    <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.15}}>{line.hu}</div>
    <div style={{fontSize:15,color:C.sub}}>{line.en}</div>
  </div>;
}

// ── Practice before a scene, and Your turn: say it, reveal it, mark it. Your turn (`coach`) can also record the parent.
function SayCheck({moment,line,frame,prompt,label,ctx,onAnswer,answeredAt,buttonLabel=BUTTON.showMe,coach=false}){
  const cv=useCoach(moment,line,coach);
  // A second tap on "Got it" lands on the next line's "Show me" button: ignore it for 400 ms.
  const reveal=()=>{if(Date.now()-answeredAt.current<400)return;cv.showMe();};
  const col={display:"flex",flexDirection:"column",gap:10};
  const row={display:"flex",gap:10};
  // These appear where "tap to stop" was: a second tap there must not mark the line.
  const mark=ok=>{if(Date.now()-cv.endedAt()<500)return;onAnswer(ok);};
  const nearlyGot=<div style={row}>
    <button onClick={()=>mark(false)} style={{...bigBtn("card"),flex:1}}>{BUTTON.nearly}</button>
    <button onClick={()=>mark(true)} style={{...bigBtn("teal"),flex:1}}>{BUTTON.gotIt}</button>
  </div>;
  let footer;
  // The phone may leave its microphone question unanswered: the way on stays open.
  if(cv.phase==="opening")footer=<div style={col}>
    <button disabled style={bigBtn("primary",true)}>Opening the microphone…</button>
    {cv.revealed?nearlyGot:<button onClick={reveal} style={bigBtn("card")}>{BUTTON.showMe}</button>}
  </div>;
  else if(cv.phase==="recording")footer=<button onClick={cv.stop} style={bigBtn("primary")}>Recording… tap to stop</button>;
  else if(!cv.revealed)footer=cv.on
    ?<div style={col}>
      <button onClick={cv.start} style={bigBtn("primary")}>Record yourself</button>
      <button onClick={reveal} style={bigBtn("card")}>{BUTTON.showMe}</button>
    </div>
    :<button onClick={reveal} style={bigBtn("primary")}>{buttonLabel}</button>;
  else if(cv.took)footer=<div style={col}>
    <div style={row}>
      <button onClick={cv.hear} disabled={!cv.ready} style={{...bigBtn("card",!cv.ready),flex:1}}>Hear both</button>
      <button onClick={cv.start} style={{...bigBtn("card"),flex:1}}>Record again</button>
    </div>
    {nearlyGot}
  </div>;
  else footer=nearlyGot;
  const frameCtx={...ctx,onReport:at=>{cv.leave("");ctx.onReport(at);}};   // Report closes the microphone
  return <LessonFrame ctx={frameCtx} at={lineAt(moment,line)} label={label}
    stage={<Stage moment={moment} frame={frame||line.frame}/>}
    footer={footer}>
    <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>{line.cue}</div>
    <div style={{fontSize:15,color:C.sub}}>{prompt}</div>
    {cv.on&&cv.note&&cv.phase==="ask"&&!cv.revealed&&<div style={{fontSize:15,fontWeight:700,color:C.text}}>For you, not the children.</div>}
    {cv.phase==="recording"&&<div role="status" style={{display:"flex",alignItems:"center",gap:10,fontSize:16,fontWeight:700,color:C.red}}>
      <span aria-hidden style={{width:12,height:12,borderRadius:6,background:C.red,flexShrink:0}}/>Recording. It stops by itself after 6 seconds.</div>}
    {cv.err&&<div role="alert" style={{fontSize:15,fontWeight:700,color:C.text,lineHeight:1.4}}>{cv.err}</div>}
    {cv.revealed&&<div style={{display:"flex",alignItems:"center",gap:12,marginTop:6}}>
      <PlayBtn label={`Play ${line.hu}`} onClick={cv.playClip}/>
      <div>
        <div lang="hu" style={{fontSize:28,fontWeight:800,color:C.text,lineHeight:1.15}}><HuLine hu={line.hu} hint={cv.sentence?.hint}/></div>
        <div style={{fontSize:15,color:C.sub}}>{line.pr}</div>
      </div>
    </div>}
    {cv.sentence&&<CoachSentence s={cv.sentence} trial={cv.trial} onTrial={cv.toggleTrial}/>}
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
  useAutoPlay(ctx.auto,()=>playLine(moment,line));
  return <LessonFrame ctx={ctx} at={lineAt(moment,line)}
    stage={<Stage moment={moment} frame={line.frame} targets={line.targets}/>}
    footer={<button disabled={!en} onClick={onNext} style={bigBtn("primary",!en)}>{BUTTON.iSaidIt}</button>}>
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
  const [sel,setSel]=useState(null);              // which: the line selected, not yet checked
  const [revealed,setRevealed]=useState(false);   // find: Hungarian shown on request
  const [silent,setSilent]=useState(false);       // find: the clip would not play
  const hear=()=>playLine(moment,line,{onFail:()=>setSilent(true)});
  useAutoPlay(q.type==="find"&&ctx.auto,hear);
  const frame=res&&res.ok&&q.after?q.after:(q.frame||line.frame);
  const answered=!!res;

  const tapSpot=name=>{if(answered)return;judge(checkAnswer(moment,q,name),name);playLine(moment,line);};
  const full=placed.length===lineTokens(line.hu).length;
  const tapTile=i=>{if(!answered&&!full){setPlaced([...placed,i]);playTile(q.tiles[i]);}};
  const untap=k=>{if(!answered)setPlaced(placed.filter((_,x)=>x!==k));};
  const check=()=>{
    const a=q.type==="make"?placed.map(j=>q.tiles[j]):sel;
    judge(checkAnswer(moment,q,a),a);
    playLine(moment,line);
  };

  let controls=null, verdict=null;
  if(answered&&!res.ok){
    const chosen=q.type==="which"?getLine(moment,res.answer):null;
    verdict=q.type==="find"?`${NOT_QUITE} That's ${moment.spots[res.answer].en}.`
      :chosen?`${NOT_QUITE} "${chosen.hu}" means "${chosen.en}".`
      :`${NOT_QUITE} This is the line:`;
  }
  if(answered&&res.ok&&q.type==="make"&&placed.map(j=>q.tiles[j]).join(" ")!==plainTokens(line.hu).join(" "))verdict=OTHER_ORDER;
  const cue=<div style={{fontSize:19,fontWeight:700,color:C.text,lineHeight:1.25,textAlign:"center"}}>{line.cue}</div>;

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
  if(q.type==="make")controls=<>
    {cue}
    <TileAnswer tiles={q.tiles} n={lineTokens(line.hu).length} placed={placed} done={answered} onTap={tapTile} onUntap={untap}/>
  </>;
  if(q.type==="which")controls=<>
    {cue}
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {/* Once checked, only the right line and the one chosen stay, to leave room for the result. */}
      {q.options.filter(id=>!answered||id===line.id||id===sel).map(id=>{const o=getLine(moment,id);
        return <HuAnswer key={id} id={id} hu={o.hu} res={res} sel={sel} rightId={line.id} minHeight={50} onTap={()=>{setSel(id);playLine(moment,o);}}/>;})}
    </div>
  </>;

  return <LessonFrame ctx={ctx} at={`${lineAt(moment,line)}, "${q.type}" question${answered?res.ok?", answered right":", answered wrong":""}`}
    stage={<Stage moment={moment} frame={frame} targets={answered?line.targets:[]} onSpot={q.type==="find"&&!answered?tapSpot:null}/>}
    footer={q.type==="find"
      ?answered?<button onClick={onNext} style={bigBtn("primary")}>{BUTTON.next}</button>:null
      :<CheckFooter ready={q.type==="make"?full:!!sel} res={res} onCheck={check} onNext={onNext}/>}>
    {controls}
    {q.type==="find"
      ?<Result res={res} text={verdict} reserve={false}/>
      :<Result res={res} text={verdict} note={line.en} reserve={false}>{q.type==="make"?line.hu:null}</Result>}
  </LessonFrame>;
}
// Gaps to fill and the tiles to fill them with. A used tile keeps its place, hidden, so the others never move.
function TileAnswer({tiles,n,placed,done,onTap,onUntap}){
  // flexShrink: on a small phone the screen scrolls. Without it the rows are squashed and the tiles cover the gaps.
  const row={display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",flexShrink:0};
  return <>
    <div style={{...row,minHeight:48}}>
      {Array.from({length:n},(_,k)=>{
        const j=placed[k];
        return j!==undefined
          ?<button key={k} lang="hu" aria-label={`Remove ${tiles[j]}`} disabled={done} onClick={()=>onUntap(k)} style={tileStyle(done)}>{tiles[j]}</button>
          :<div key={k} aria-hidden style={{minWidth:72,minHeight:48,boxSizing:"border-box",border:`2px dashed ${C.sub}`,borderRadius:12}}/>;
      })}
    </div>
    {!done&&<div style={row}>
      {tiles.map((t,i)=>placed.includes(i)
        ?<button key={i} aria-hidden tabIndex={-1} disabled style={{...tileStyle(true),visibility:"hidden"}}>{t}</button>
        :<button key={i} lang="hu" onClick={()=>onTap(i)} style={tileStyle(false)}>{t}</button>)}
    </div>}
  </>;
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
    footer={<button onClick={onNext} style={bigBtn("primary")}>{BUTTON.continue}</button>}>
    <div style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.3}}>{moment.twistIntro}</div>
  </LessonFrame>;
}
function TwistExchange({moment,ex,ctx,go,onEnding}){
  const child=getLine(moment,ex.says);
  const [chosen,setChosen]=useState(null);
  const [used,setUsed]=useState([]);
  useAutoPlay(ctx.auto,()=>playLine(moment,child));
  const left=ex.replies.filter(r=>!used.includes(r.line));
  const pick=r=>{setChosen(r);if(r.end)onEnding(`${ex.says}.${r.line}`);playLine(moment,getLine(moment,r.line));};
  let footer=null;
  if(chosen){
    if(chosen.end)footer=<button onClick={()=>go("tonight")} style={bigBtn("primary")}>{BUTTON.continue}</button>;
    else if(typeof chosen.next==="number")footer=<button onClick={()=>go(chosen.next)} style={bigBtn("primary")}>{BUTTON.continue}</button>;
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
  useAutoPlay(ctx.auto,()=>playLine(moment,praise));
  return <LessonFrame ctx={ctx}
    stage={<Stage moment={moment} frame={lastFrame(moment)}/>}
    footer={<button disabled={!pick} onClick={()=>{statsApi.finishMoment(moment.id,pick);onDone();}} style={bigBtn("primary",!pick)}>{BUTTON.myLine}</button>}>
    <Talk parent={praise.hu} labels={false}/>
    <div style={{fontSize:20,fontWeight:800,color:C.text}}>Pick one to say today</div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
      {sayLines(moment).map(l=><button key={l.id} lang="hu" aria-pressed={pick===l.id}
        onClick={()=>{setPick(l.id);playLine(moment,l);}}
        style={{...bigBtn(pick===l.id?"mustard":"card"),minHeight:48,textAlign:"left",fontSize:16,padding:"8px 12px"}}>{l.hu}</button>)}
    </div>
  </LessonFrame>;
}

// ── The band over each due line before a scene, so its picture is not taken for the wrong lesson.
function PracticeLabel({n,of,from,next}){
  return <div style={{flexShrink:0,background:C.mustard,color:C.text,padding:"8px 16px",lineHeight:1.3}}>
    <div style={{fontSize:17,fontWeight:800}}>Practice{of>1&&` · ${n} of ${of}`}</div>
    <div style={{fontSize:15}}>{from.id===next.id?"A line you know":`A line from ${from.title}`}, to keep it fresh. Next: {next.title}</div>
  </div>;
}

// ── The lesson: one step after another.
function MomentPlayer({moment,warmup=[],statsApi,huVoiceAvail,onDone,onExit,onAgain,onNext,onReport}){
  const [phase,setPhase]=useState(warmup.length?"warm":"scene");
  const [idx,setIdx]=useState(0);
  const answeredAt=useRef(0);   // when the last practice or Your turn answer was given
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
  const step={warm:"Practice",scene:"Scene",meet:"Meet",build:"Build",turn:"Your turn",twistIntro:"Twist introduction",twist:"Twist",tonight:"Tonight",done:"Finished"}[phase];
  const report=at=>onReport([`Scene: ${moment.title} (${moment.id})`,`Step: ${step}`,...(at?[`Line: ${at}`]:[])]);
  const ctx={onExit,onReport:report,filled,huVoiceAvail,auto:statsApi.stats.settings.autoPlayAudio!==false,coach:statsApi.stats.settings.speakingCoach!==false};
  const k=`${phase}-${idx}`;
  if(phase==="warm"){
    const item=warmup[idx];
    return <SayCheck key={k} moment={item.moment} line={item.line} prompt="Say it out loud" ctx={ctx} answeredAt={answeredAt}
      label={<PracticeLabel n={idx+1} of={warmup.length} from={item.moment} next={moment}/>}
      onAnswer={g=>{answeredAt.current=Date.now();statsApi.markLine(lineKey(item.moment,item.line),g);idx+1<warmup.length?go("warm",idx+1):go("scene");}}/>;
  }
  if(phase==="scene")return <SceneStep key={k} moment={moment} ctx={ctx} onNext={()=>go("meet")}/>;
  if(phase==="meet")return <MeetStep key={k} moment={moment} line={says[idx]} ctx={ctx} onNext={()=>idx+1<says.length?go("meet",idx+1):go("build")}/>;
  if(phase==="build")return <BuildStep key={k} moment={moment} ctx={ctx} onDone={()=>go("turn")}/>;
  if(phase==="turn"){
    const line=says[idx];
    return <SayCheck key={k} moment={moment} line={line} prompt="Say it out loud, then check." ctx={ctx} answeredAt={answeredAt} coach={ctx.coach}
      onAnswer={g=>{answeredAt.current=Date.now();if(!g)setNearly(n=>[...n,line.id]);statsApi.markLine(lineKey(moment,line),g);idx+1<says.length?go("turn",idx+1):go("twistIntro");}}/>;
  }
  if(phase==="twistIntro")return <TwistIntro key={k} moment={moment} ctx={ctx} onNext={()=>go("twist")}/>;
  if(phase==="twist")return <TwistStep key={k} moment={moment} ctx={ctx} go={go} onEnding={onEnding}/>;
  if(phase==="done")return <SceneFinished key={k} moment={moment} ending={ending} before={before} nearly={nearly} statsApi={statsApi} onDone={onDone} onAgain={onAgain} onNext={onNext} onReport={report}/>;
  return <TonightStep key={k} moment={moment} ctx={ctx} statsApi={statsApi} onDone={()=>go("done")}/>;
}

// ─── WORD LESSON PLAYER ───────────────────────────────────────────────────
// ── Word lesson: meet, hear, pick, build phrases, then finish. Misses come back once.
function WordIntro({lesson,ctx,onStart}){
  const pics=lesson.words.map(getWord).filter(w=>w.pic);
  return <LessonFrame ctx={ctx}
    footer={<div style={{display:"flex",flexDirection:"column",gap:10}}>
      <button onClick={()=>onStart(false)} style={bigBtn("primary")}>{BUTTON.start}</button>
      <button onClick={()=>onStart(true)} style={bigBtn("card")}>I know these</button>
    </div>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{lesson.title}</div>
    <div style={{fontSize:17,color:C.sub}}>{lesson.sub}</div>
    <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{`${lesson.words.length} words · ${about(3)}`}</div>
    {pics.length>0&&<div style={{flex:"1 0 150px",containerType:"size",display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",alignContent:"center"}}>
      {pics.map(w=><WordPic key={w.id} word={w} style={{width:fillSize(pics.length),flexShrink:0}}/>)}
    </div>}
  </LessonFrame>;
}
function WordMeet({word,ctx,onNext}){
  const settled=useSettled();
  useAutoPlay(ctx.auto,()=>playWord(word));
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    {word.pic&&<WordPic word={word} style={{width:200,height:200,alignSelf:"center",flexShrink:0}}/>}
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <PlayBtn label={`Play ${word.hu}`} onClick={()=>playWord(word)}/>
      <div style={{minWidth:0}}>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}>{word.hu}</div>
        <div style={{fontSize:16,color:C.sub}}>{word.pr}</div>
        <div style={{fontSize:18,color:C.text}}>{word.en}</div>
        {word.form&&<div style={{fontSize:15,color:C.sub}}>Another form of <span lang="hu" style={{fontWeight:700}}>{getWord(word.form).hu}</span></div>}
      </div>
    </div>
    <div style={{fontSize:20,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>Say it out loud.</div>
  </LessonFrame>;
}
function WordHear({word,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [sel,setSel]=useState(null);
  const hear=()=>playWord(word,{onFail:()=>setSilent(true)});
  useAutoPlay(ctx.auto,hear);
  const opts=options.map(getWord), pics=opts.every(w=>w.pic);
  const check=()=>{answer(sel===word.id,sel,word.id);hear();};
  // The answers stay silent: hearing their Hungarian would give the right one away.
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="What does this mean?">
      <PlayBtn size={76} label={`Play ${word.hu}`} onClick={hear}/>
      {silent&&ctx.huVoiceAvail===false&&!res&&<div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text}}>{word.hu}</div>}
    </Ask>
    {pics
      ?<div style={{display:"flex",gap:8}}>
        {opts.map(w=><button key={w.id} aria-label={w.en} aria-pressed={sel===w.id} disabled={!!res} onClick={()=>setSel(w.id)}
          style={{...answerStyle(res,w.id,word.id,sel),flex:1,minWidth:0,padding:4,alignItems:"center",justifyContent:"center",display:"flex"}}>
          <WordPic word={w} style={{width:"100%"}}/>
        </button>)}
      </div>
      :<div style={{display:"flex",flexDirection:"column",gap:8}}>
        {opts.map(w=><button key={w.id} aria-pressed={sel===w.id} disabled={!!res} onClick={()=>setSel(w.id)} style={{...answerStyle(res,w.id,word.id,sel),textAlign:"left",fontSize:18}}>{w.en}</button>)}
      </div>}
    <Result res={res} note={word.en}>{word.hu}</Result>
  </LessonFrame>;
}
function WordPick({word,options,ctx,res,answer,next}){
  const [sel,setSel]=useState(null);
  const check=()=>{answer(sel===word.id,sel,word.id);playWord(word);};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="How do you say:">
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:14}}>
        {word.pic&&<WordPic word={word} style={{width:84,height:84,flexShrink:0}}/>}
        <AskWord text={word.en}/>
      </div>
    </Ask>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {options.map(getWord).map(w=><HuAnswer key={w.id} id={w.id} hu={w.hu} res={res} sel={sel} rightId={word.id} onTap={()=>{setSel(w.id);playWord(w);}}/>)}
    </div>
    <Result res={res} note={<SayIt pr={word.pr}/>}>{word.hu}</Result>
  </LessonFrame>;
}
function WordPhrase({phrase,step,ctx,res,answer,next}){
  const [placed,setPlaced]=useState([]);   // indices into step.tiles, in order
  const want=plainTokens(phrase.hu), full=placed.length===want.length, said=placed.map(j=>step.tiles[j]);
  const other=!!res?.ok&&otherOrder(phrase,said);
  const check=()=>{
    answer(saysIt(phrase,said),said);
    playPhrase(phrase);
  };
  // A word wearing an ending for the first time is heard before it is asked for.
  useAutoPlay(ctx.auto&&!!step.first,()=>playPhrase(phrase));
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={full} res={res} onCheck={check} onNext={next}/>}>
    <Ask q={step.first?"Listen, then build it:":"How do you say:"}>{step.first&&<PlayBtn size={56} label="Play the phrase" onClick={()=>playPhrase(phrase)}/>}<AskWord text={phrase.en}/></Ask>
    <TileAnswer tiles={step.tiles} n={want.length} placed={placed} done={!!res}
      onTap={i=>{if(!full){setPlaced([...placed,i]);playTile(step.tiles[i]);}}} onUntap={k=>setPlaced(placed.filter((_,x)=>x!==k))}/>
    <Result res={res} text={other?OTHER_ORDER:null} note={<SayIt pr={phrase.pr}/>}>{phrase.hu}</Result>
    {res&&phrase.note&&<div style={{fontSize:16,color:C.text,lineHeight:1.35,textAlign:"center",paddingBottom:6}}>{phrase.note}</div>}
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
        <button onClick={settled(onDone)} style={bigBtn("card")}>{BUTTON.done}</button>
      </div>
      :<button onClick={settled(onDone)} style={bigBtn("primary")}>{BUTTON.done}</button>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{LESSON_FINISHED}</div>
    <LessonTime stats={stats}/>
    {level&&<StageDone stats={stats} level={level}/>}
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      {lesson.words.map(id=>{const w=getWord(id);return <div key={id} style={{display:"flex",alignItems:"center",gap:12,minHeight:42}}>
        <div style={{flex:1,minWidth:0}}>
          <div lang="hu" style={{fontSize:20,fontWeight:800,color:C.text}}>{w.hu}</div>
          <div style={{fontSize:15,color:C.sub}}>{w.en} · {LEVEL_NAMES[boxLevel(stats.words[id])]}{missed[id]&&<b style={{color:C.text}}> · {NEEDS_ANOTHER_GO}</b>}</div>
        </div>
        <LevelBar level={boxLevel(stats.words[id])}/>
      </div>;})}
    </div>
    {level&&<div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>
      {levelLine(level,doneN)}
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
      [...lesson.words,...(lesson.forms||[])].forEach(id=>statsApi.markWord(id,!missed[id]));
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
// Shown under the play button when there is no sound to go by.
function CantHear({onClick}){
  return <button onClick={onClick} style={{background:"none",border:"none",color:C.teal,fontSize:15,fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit",minHeight:44,padding:"0 6px"}}>Can't hear it?</button>;
}
// The play button with "Can't hear it?" or the word's guide under it. It keeps its height, so the answers never move.
function HearIt({label,onPlay,guide,pr,res,onAsk}){
  return <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
    <PlayBtn size={76} label={label} onClick={onPlay}/>
    <div style={{minHeight:44,display:"flex",alignItems:"center"}}>{guide?<span lang="hu" style={{fontSize:15,color:C.sub}}>{pr}</span>:!res&&<CantHear onClick={onAsk}/>}</div>
  </div>;
}
function SoundIntro({lesson,ctx,onStart}){
  return <LessonFrame ctx={ctx}
    footer={<div style={{display:"flex",flexDirection:"column",gap:10}}>
      <button onClick={()=>onStart(false)} style={bigBtn("primary")}>{BUTTON.start}</button>
      <button onClick={()=>onStart(true)} style={bigBtn("card")}>I know these</button>
    </div>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{lesson.title}</div>
    <div style={{fontSize:17,color:C.sub}}>{lesson.sub}</div>
    <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{`${lesson.sounds.length} sounds · ${about(3)}`}</div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:6}}>
      {lesson.sounds.map(x=><span key={x.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:12,padding:"8px 12px",fontSize:22,fontWeight:800}}>{x.letter}</span>)}
    </div>
  </LessonFrame>;
}
function SoundMeet({sound,ctx,onNext}){
  const settled=useSettled();
  const w=getSoundWord(sound.word);
  const play=()=>playWord(w);
  useAutoPlay(ctx.auto,play);
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    <div lang="hu" style={{fontSize:sound.letter.length>3?40:72,fontWeight:900,color:C.text,lineHeight:1}}>{sound.letter}</div>
    {sound.guide&&<div style={{fontSize:20,fontWeight:700,color:C.text}}>{`Under each word, we write this sound as ${sound.guide}`}</div>}
    <div style={{fontSize:17,color:C.text,lineHeight:1.35}}>{sound.tip}</div>
    <div style={{display:"flex",alignItems:"center",gap:12,background:C.card,border:`2px solid ${C.border}`,borderRadius:14,padding:10}}>
      <PlayBtn label={`Play ${w.hu}`} onClick={play}/>
      <div style={{minWidth:0}}>
        <div lang="hu" style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.15}}><HuWord word={w} sound={sound}/></div>
        <div style={{fontSize:16,color:C.sub}}>Say it: <span lang="hu">{w.pr}</span></div>
        <div style={{fontSize:17,color:C.text}}>{w.en}</div>
      </div>
    </div>
    <div style={{fontSize:20,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>Say it out loud.</div>
  </LessonFrame>;
}
// Fill in the missing letter by ear. Without sound, the guide shows instead, so it can still be answered.
function SoundSpell({sound,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [asked,setAsked]=useState(false), [sel,setSel]=useState(null);
  const w=getSoundWord(sound.word);
  const hear=()=>playWord(w,{onFail:()=>setSilent(true)});
  useAutoPlay(ctx.auto,hear);
  const check=()=>{answer(sel===sound.letter,sel,sound.id);hear();};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="What's missing?">
      <HearIt label={`Play ${w.hu}`} onPlay={hear} guide={!ctx.auto||silent||asked} pr={w.pr} res={res} onAsk={()=>setAsked(true)}/>
      <div lang="hu" style={{fontSize:36,fontWeight:900,color:C.text,lineHeight:1.15}}><HuWord word={w} sound={sound} blank={!res}/></div>
      <div style={{fontSize:17,color:C.text}}>{w.en}</div>
    </Ask>
    <div style={{display:"flex",gap:8}}>
      {options.map(opt=><button key={opt} lang="hu" aria-pressed={sel===opt} disabled={!!res} onClick={()=>setSel(opt)}
        style={{...answerStyle(res,opt,sound.letter,sel),flex:1,minWidth:0,padding:"4px 6px",fontSize:24,fontWeight:800}}>{opt}</button>)}
    </div>
    <Result res={res} text={res&&!res.ok?`${NOT_QUITE} It's ${sound.letter}.`:null} note={<SayIt pr={w.pr}/>}><HuWord word={w} sound={sound}/></Result>
  </LessonFrame>;
}
// Read the word and pick its guide. Nothing plays before Check: two of the guides are not real words.
function SoundRead({sound,options,ctx,res,answer,next}){
  const [sel,setSel]=useState(null);
  const w=getSoundWord(sound.word);
  const check=()=>{answer(sel===w.pr,sel,sound.id);playWord(w);};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="How do you say this word?">
      <AskWord text={w.hu} lang="hu"/>
      <div style={{fontSize:17,color:C.text}}>{w.en}</div>
    </Ask>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {options.map(opt=><button key={opt} lang="hu" aria-pressed={sel===opt} disabled={!!res} onClick={()=>setSel(opt)} style={{...answerStyle(res,opt,w.pr,sel),textAlign:"left",fontSize:20}}>{opt}</button>)}
    </div>
    <Result res={res} note={<SayIt pr={w.pr}/>}><HuWord word={w} sound={sound}/></Result>
  </LessonFrame>;
}
// Hear one word of a pair and say which it was. `word` is a SOUND_WORDS id; `options` the pair's ids.
function SoundPair({word,options,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [asked,setAsked]=useState(false), [sel,setSel]=useState(null);
  const [order]=useState(()=>shuffle(options));   // a new order each time the step is shown
  const target=getSoundWord(word);
  const hear=()=>playWord(target,{onFail:()=>setSilent(true)});
  useAutoPlay(ctx.auto,hear);
  const check=()=>{answer(sel===word,sel,word);hear();};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="Which one do you hear?">
      <HearIt label="Play" onPlay={hear} guide={!ctx.auto||silent||asked} pr={target.pr} res={res} onAsk={()=>setAsked(true)}/>
    </Ask>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {order.map(id=>{const o=getSoundWord(id);return <HuAnswer key={id} id={id} hu={o.hu} en={o.en} res={res} sel={sel} rightId={word}
        onTap={()=>{setSel(id);playWord(o,{onFail:()=>setSilent(true)});}}/>;})}
    </div>
    <Result res={res} note={<SayIt pr={target.pr}/>}>{target.hu}</Result>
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
        <button onClick={settled(onDone)} style={bigBtn("card")}>{BUTTON.done}</button>
      </div>
      :<button onClick={settled(onDone)} style={bigBtn("primary")}>{BUTTON.done}</button>}>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2}}>{LESSON_FINISHED}</div>
    <LessonTime stats={stats}/>
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      {lesson.sounds.map(x=>{const w=getSoundWord(x.word);return <div key={x.id} style={{display:"flex",alignItems:"center",gap:12,minHeight:42}}>
        <div lang="hu" style={{fontSize:20,fontWeight:900,color:C.text,width:72,flexShrink:0}}>{x.letter}</div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:15,color:C.sub}}>{[x.guide&&x.guide!==x.letter&&`Say it: ${x.guide}`,missed[x.id]&&NEEDS_ANOTHER_GO].filter(Boolean).join(" · ")}</div>
          <div style={{fontSize:15,color:C.text}}><span lang="hu" style={{fontWeight:800}}>{w.hu}</span> · {w.en}</div>
        </div>
      </div>;})}
      {pairMissed&&<div style={{fontSize:15,color:C.text,marginTop:4}}>
        <span lang="hu" style={{fontWeight:800}}>{lesson.pair.map(id=>getSoundWord(id).hu).join(" / ")}</span>
        <b> · {NEEDS_ANOTHER_GO}</b>
      </div>}
    </div>
    {level&&<div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>
      {levelLine(level,doneN)}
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
// Every sound, to look up again. Opened from Progress.
function SoundsScreen({onBack}){
  const sounds=SOUND_LESSONS.flatMap(l=>l.sounds);
  return <div>
    <Header title="Hungarian sounds" sub="Look any sound up again" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px",display:"flex",flexDirection:"column",gap:10}}>
      {sounds.map(x=>{const w=getSoundWord(x.word);return <div key={x.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"12px 14px",display:"flex",gap:12,alignItems:"center"}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"baseline",gap:10,flexWrap:"wrap"}}>
            <span lang="hu" style={{fontSize:26,fontWeight:900,color:C.text}}>{x.letter}</span>
            {x.guide&&x.guide!==x.letter&&<span style={{fontSize:15,fontWeight:700,color:C.sub}}>{`Say it: ${x.guide}`}</span>}
          </div>
          <div style={{fontSize:15,color:C.text,lineHeight:1.35,marginTop:2}}>{x.tip}</div>
          <div style={{fontSize:15,color:C.text,marginTop:6}}><span lang="hu" style={{fontWeight:800}}>{w.hu}</span> <span lang="hu" style={{color:C.sub}}>{w.pr}</span> · {w.en}</div>
        </div>
        <PlayBtn label={`Play ${w.hu}`} size={44} onClick={()=>playWord(w)}/>
      </div>;})}
    </div>
  </div>;
}

// ─── STEP PLAYERS ─────────────────────────────────────────────────────────
// Pattern lessons, Mixes, Chats and Stories (Stage 2 on). One screen per question; a miss comes back once.
const chatPicture=item=>({id:item.picture,frame:item.frame,...PICTURES[item.picture]});   // a scene's picture, or one drawn for a chat

function StepIntro({kind,item,ctx,onStart}){
  return <LessonFrame ctx={ctx} stage={item.picture?<Stage moment={chatPicture(item)} frame={kind==="c"?item.turns[0].frame:item.lines?item.lines[0].frame:firstFrame(chatPicture(item))}/>:null}
    footer={<button onClick={onStart} style={bigBtn("primary")}>{BUTTON.start}</button>}>
    <div style={heading}>{item.title}</div>
    <div style={{fontSize:17,color:C.sub}}>{item.intro||item.sub}</div>
    <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{STEP_NOTES[kind]}</div>
  </LessonFrame>;
}
// The pattern itself: what it does, and what it does it to.
function IdeaStep({item,ctx,onNext}){
  const settled=useSettled();
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.35}}>{item.idea}</div>
    <div style={{margin:"auto",display:"flex",flexDirection:"column",gap:8,width:"100%"}}>
      {item.pairs.map(([a,b])=>!a?<div key={b} lang="hu" style={{textAlign:"center",fontSize:26,fontWeight:800,color:C.text}}>{b}</div>:<div key={b} lang="hu" style={{display:"flex",alignItems:"center",gap:10,fontSize:item.pairs.length>3?22:28,fontWeight:800,color:C.text}}>
        <span style={{flex:1,textAlign:"right"}}>{a}</span><span aria-hidden style={{color:C.sub}}>→</span><span style={{flex:1}}><span style={{background:C.mustard,borderRadius:8,padding:"2px 8px"}}>{b}</span></span>
      </div>)}
    </div>
  </LessonFrame>;
}
function NoteStep({item,ctx,onNext}){
  const settled=useSettled();
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    <div style={{margin:"auto 0",fontSize:22,fontWeight:700,color:C.text,lineHeight:1.4}}>{item.note}</div>
  </LessonFrame>;
}
function PhraseBlock({p}){
  return <div style={{display:"flex",alignItems:"center",gap:12}}>
    <PlayBtn label={`Play ${p.hu}`} onClick={()=>playPhrase(p)}/>
    <div style={{minWidth:0}}>
      <div lang="hu" style={{fontSize:28,fontWeight:800,color:C.text,lineHeight:1.15}}>{p.hu}</div>
      <div style={{fontSize:16,color:C.sub}}>{p.pr}</div>
      <div style={{fontSize:18,color:C.text}}>{p.en}</div>
    </div>
  </div>;
}
function SentenceMeet({p,ctx,onNext}){
  const settled=useSettled();
  useAutoPlay(ctx.auto,()=>playPhrase(p));
  return <LessonFrame ctx={ctx} footer={<button onClick={settled(onNext)} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    <div style={{margin:"auto 0"}}><PhraseBlock p={p}/></div>
    <div style={{fontSize:20,fontWeight:700,color:C.text,paddingBottom:6}}>Say it out loud.</div>
  </LessonFrame>;
}
function SentenceHear({p,step,ctx,res,answer,next}){
  const [silent,setSilent]=useState(false), [sel,setSel]=useState(null);
  const hear=()=>playPhrase(p,{onFail:()=>setSilent(true)});
  useAutoPlay(ctx.auto,hear);
  const check=()=>{answer(sel===p.en,sel);hear();};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q="What does this mean?">
      <PlayBtn size={76} label="Play the sentence" onClick={hear}/>
      {silent&&ctx.huVoiceAvail===false&&!res&&<div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text}}>{p.hu}</div>}
    </Ask>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {step.options.map(en=><button key={en} aria-pressed={sel===en} disabled={!!res} onClick={()=>setSel(en)} style={{...answerStyle(res,en,p.en,sel),textAlign:"left",fontSize:18}}>{en}</button>)}
    </div>
    <Result res={res} note={p.en}>{p.hu}</Result>
  </LessonFrame>;
}
function SentenceGap({p,step,ctx,res,answer,next}){
  const [sel,setSel]=useState(null);
  const i=p.hu.indexOf(step.answer), at=[p.hu.slice(0,i),p.hu.slice(i+step.answer.length)];   // either side of the gap
  const check=()=>{answer(sel===step.answer,sel);playPhrase(p);};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q={p.en}>
      <div lang="hu" aria-label={`${at[0]} blank ${at[1]}`} style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1.4}}>
        {at[0]}<span style={{display:"inline-block",minWidth:80,borderBottom:`3px solid ${C.text}`,textAlign:"center"}}>{res?step.answer:sel||"\u00a0"}</span>{at[1]}
      </div>
    </Ask>
    <div style={{display:"flex",gap:8}}>
      {step.options.map(o=><button key={o} lang="hu" aria-pressed={sel===o} disabled={!!res} onClick={()=>{setSel(o);playTile(o);}} style={{...answerStyle(res,o,step.answer,sel),flex:1,fontSize:20}}>{o}</button>)}
    </div>
    <Result res={res} note={<SayIt pr={p.pr}/>}>{p.hu}</Result>
  </LessonFrame>;
}
// A word with an ending: find the word you know in it, or say what the ending does. The sentence plays after the answer.
function EndingQuestion({p,step,ctx,res,answer,next}){
  const [sel,setSel]=useState(null);
  const inside=step.type==="inside", word=inside&&getWord(step.word);
  const check=()=>{answer(sel===step.answer,sel);playPhrase(p);};
  return <LessonFrame ctx={ctx} footer={<CheckFooter ready={!!sel} res={res} onCheck={check} onNext={next}/>}>
    <Ask q={inside?"Which word do you know in here?":"What does the ending do?"}>
      <div lang="hu" style={{fontSize:34,fontWeight:800,color:C.text,lineHeight:1.3}}>
        {inside?step.shape:<>{step.shape.slice(0,step.cut)}<span style={{background:C.mustard,borderRadius:8,padding:"0 4px"}}>{step.shape.slice(step.cut)}</span></>}
      </div>
    </Ask>
    <div style={{display:"flex",flexDirection:"column",gap:8}}>
      {step.options.map(o=><button key={o} lang={inside?"hu":undefined} aria-pressed={sel===o} disabled={!!res} onClick={()=>setSel(o)} style={{...answerStyle(res,o,step.answer,sel),textAlign:"left",fontSize:18}}>{o}</button>)}
    </div>
    <Result res={res} note={inside?`${word.hu}: ${word.en}`:p.en}>{p.hu}</Result>
  </LessonFrame>;
}
// Say it aloud, look, and mark yourself.
function SentenceSay({p,ctx,onAnswer,children}){
  const [shown,setShown]=useState(false);
  const settled=useSettled(), at=useRef(0);
  const reveal=settled(()=>{at.current=Date.now();setShown(true);playPhrase(p);});
  const mark=ok=>{if(Date.now()-at.current>=400)onAnswer(ok);};
  return <LessonFrame ctx={ctx} footer={!shown
    ?<button onClick={reveal} style={bigBtn("primary")}>{BUTTON.showMe}</button>
    :<div style={{display:"flex",gap:10}}>
      <button onClick={()=>mark(false)} style={{...bigBtn("card"),flex:1}}>{BUTTON.nearly}</button>
      <button onClick={()=>mark(true)} style={{...bigBtn("teal"),flex:1}}>{BUTTON.gotIt}</button>
    </div>}>
    <div style={{fontSize:15,color:C.sub}}>Say it out loud, then check.</div>
    <div style={{fontSize:26,fontWeight:800,color:C.text,lineHeight:1.25}}>{p.en}</div>
    {shown&&<div style={{margin:"auto 0"}}><PhraseBlock p={p}/></div>}
    {children}
  </LessonFrame>;
}
// Shown under a finished step when it was the last one of its Stage: each Stage is a place to stop and be proud.
// `planned` is how many Levels the Stage will have, so one that is live in part is never called finished.
function StageDone({stats,level}){
  const i=STAGES.findIndex(x=>x.levels.includes(level)), stage=STAGES[i];
  if(!stage||stage.levels.length<(stage.planned||0)||!stage.levels.every(l=>levelDone(stats,l)===l.steps.length))return null;
  return <div style={{background:C.mustard,borderRadius:16,padding:"16px 18px",color:C.text}}>
    <div style={{fontSize:22,fontWeight:800,lineHeight:1.2}}>{`Stage ${i+1} finished: ${stage.title}`}</div>
    <div style={{fontSize:17,lineHeight:1.4,marginTop:6}}>{stage.can}</div>
    <div style={{fontSize:15,lineHeight:1.4,marginTop:6}}>{STAGE_DONE}</div>
  </div>;
}
function StepFinish({kind,item,stats,ctx,onDone,onNext,children}){
  const settled=useSettled();
  const level=levelOf(kind,item.id), step=nextStep(stats), n=level?levelDone(stats,level):0;
  return <LessonFrame ctx={ctx} footer={<div style={{display:"flex",flexDirection:"column",gap:10}}>
      {step&&<button onClick={settled(()=>onNext(step))} style={bigBtn("primary")}>{`Next: ${step.title}`}</button>}
      <button onClick={settled(onDone)} style={bigBtn(step?"card":"primary")}>{BUTTON.done}</button>
    </div>}>
    <div style={heading}>{`${KIND_NAMES[kind]} finished`}</div>
    <LessonTime stats={stats}/>
    {level&&<StageDone stats={stats} level={level}/>}
    {children}
    {level&&<div style={{fontSize:17,fontWeight:700,color:C.text,marginTop:"auto",paddingBottom:6}}>
      {levelLine(level,n)}
    </div>}
  </LessonFrame>;
}
function PhraseList({list,head}){
  return <>
    <div style={{fontSize:15,color:C.sub}}>{head}</div>
    {list.map(p=><button key={p.id} onClick={()=>playPhrase(p)} style={{...rowBtn,minHeight:56,flexShrink:0}}>
      <span style={{flex:1,minWidth:0}}>
        <span lang="hu" style={{display:"block",fontSize:18,fontWeight:800}}>{p.hu}</span>
        <span style={{display:"block",fontSize:14,color:C.sub}}>{p.en}</span>
      </span><SpeakerIcon/>
    </button>)}
  </>;
}
// Pattern lessons and Mixes.
function PatternPlayer({kind,item,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [queue,setQueue]=useState(null);
  const [pos,setPos]=useState(0);
  const [res,setRes]=useState(null);
  const missed=useRef(new Set());
  useEffect(()=>()=>stopAudio(),[]);
  const step=queue?.[pos], p=step?.s?getSentence(step.s):null;
  const total=queue?queue.filter(x=>!x.again).length:1;
  const report=()=>onReport([`${KIND_NAMES[kind]}: ${item.title} (${item.id})`,`Step: ${step?.type||(queue?"Finished":"Introduction")}`,...(p?[`On screen: ${p.id}, "${p.hu}" (${p.en})`]:[])]);
  const ctx={onExit,onReport:report,huVoiceAvail,auto:statsApi.stats.settings.autoPlayAudio!==false,
    filled:queue?Math.min(6,Math.round(6*queue.slice(0,pos).filter(x=>!x.again).length/total)):0};
  if(!queue)return <StepIntro kind={kind} item={item} ctx={ctx} onStart={()=>setQueue(kind==="p"?buildPattern(item):buildMix(item))}/>;
  const practised=[...new Set(queue.filter(x=>x.s).map(x=>x.s))].map(getSentence);
  if(!step)return <StepFinish kind={kind} item={item} stats={statsApi.stats} ctx={{...ctx,filled:6}} onDone={onDone} onNext={onNext}>
    <PhraseList head="Try one at home today." list={practised.filter(x=>!missed.current.has(x.id)).concat(practised.filter(x=>missed.current.has(x.id))).slice(0,3)}/>
  </StepFinish>;
  // Adds the step to the end the first time it is missed. Returns whether it will come back.
  const miss=()=>{missed.current.add(p.id);if(step.again)return false;setQueue(q=>[...q,{...step,again:true}]);return true;};
  const answer=(ok,chosen)=>{if(!res)setRes({ok,chosen,again:!ok&&miss()});};
  const go=last=>{
    if(last){
      const bad=x=>missed.current.has(x.id);
      statsApi.finishStep(kind,item.id,{well:practised.filter(x=>!bad(x)),badly:practised.filter(bad),forms:item.forms||[]});
    }
    setRes(null);setPos(pos+1);
  };
  const next=()=>go(pos+1>=queue.length);
  const q={p,step,ctx,res,answer,next};
  if(step.type==="idea")return <IdeaStep key={pos} item={item} ctx={ctx} onNext={next}/>;
  if(step.type==="note")return <NoteStep key={pos} item={item} ctx={ctx} onNext={next}/>;
  if(step.type==="meet")return <SentenceMeet key={pos} p={p} ctx={ctx} onNext={next}/>;
  if(step.type==="hear")return <SentenceHear key={pos} {...q}/>;
  if(step.type==="gap")return <SentenceGap key={pos} {...q}/>;
  if(step.type==="inside"||step.type==="ending")return <EndingQuestion key={pos} {...q}/>;
  if(step.type==="make")return <WordPhrase key={pos} phrase={p} {...q}/>;
  return <SentenceSay key={pos} p={p} ctx={ctx} onAnswer={ok=>{const again=!ok&&miss();go(!again&&pos+1>=queue.length);}}/>;
}

// ── Chat: they speak, you choose what you mean, then you build it. Your reply decides what comes next.
function ChatTurn({chat,turn,ctx,onSaid,onNext}){
  const child=chat.lines.find(l=>l.id===turn.says), scene=chatPicture(chat);
  const [reply,setReply]=useState(null);
  const [tiles,setTiles]=useState([]);
  const [placed,setPlaced]=useState([]);
  const [res,setRes]=useState(null);
  const settled=useSettled();
  const hear=()=>playLine(chat,child);
  useAutoPlay(ctx.auto,hear);
  const p=reply&&getSentence(reply.s), n=p?plainTokens(p.hu).length:0;
  // Long lines need the room more than the picture does.
  const long=child.hu.length+turn.replies.reduce((sum,r)=>sum+getSentence(r.s).en.length,0)>130;
  const other=!!res?.ok&&otherOrder(p,placed.map(j=>tiles[j]));
  const choose=r=>{setReply(r);setTiles(replyTiles(chat,r.s));setPlaced([]);};
  const check=()=>{const ok=saysIt(p,placed.map(j=>tiles[j]));setRes({ok});onSaid(p,ok);playPhrase(p);};
  return <LessonFrame ctx={ctx} at={`${turn.says}, "${child.hu}"${p?` / ${p.id}, "${p.hu}"`:""}`}
    stage={<Stage moment={scene} frame={res?reply.frame:turn.frame} below={reply&&!res?(n>4?550:470):long?460:undefined}/>}
    footer={reply?<CheckFooter ready={placed.length===n} res={res} onCheck={check} onNext={()=>onNext(reply)}/>:null}>
    {res
      ?<>
        <Talk child={child.hu} parent={p.hu} labels={false}/>
        <Verdict ok={res.ok} text={other?OTHER_ORDER:res.ok?PRAISE:`${NOT_QUITE} It goes like this.`}/>
        <div aria-live="polite" style={{fontSize:19,fontWeight:700,color:C.text,lineHeight:1.3}}>{reply.note}</div>
      </>
      :<>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <PlayBtn size={44} label={`Play ${child.hu}`} onClick={hear}/>
          <div>{child.name&&<div style={{fontSize:14,fontWeight:700,color:C.sub}}>{child.name}</div>}<div lang="hu" style={{fontSize:22,fontWeight:800,color:C.text,lineHeight:1.2}}>{child.hu}</div>
          <div style={{fontSize:14,color:C.sub}}>{child.en}</div></div>
          {atNormalSpeed(chat)&&<button onClick={()=>playLine(chat,child,{slow:true})} style={{...slowBtn,marginLeft:"auto"}}>{BUTTON.slower}</button>}
        </div>
        {!reply?<>
          <div style={{fontSize:18,fontWeight:800,color:C.text}}>What do you want to say?</div>
          {turn.replies.map(r=><button key={r.s} onClick={settled(()=>choose(r))} style={{...bigBtn("card"),textAlign:"left",flexShrink:0}}>{getSentence(r.s).en}</button>)}
        </>:<>
          <button onClick={()=>setReply(null)} style={{alignSelf:"center",minHeight:44,flexShrink:0,border:"none",background:"none",fontFamily:"inherit",fontSize:18,fontWeight:800,color:C.text,cursor:"pointer"}}>{p.en} <span style={{fontSize:14,fontWeight:700,color:C.teal,textDecoration:"underline"}}>Change</span></button>
          <TileAnswer tiles={tiles} n={n} placed={placed} done={false}
            onTap={i=>{if(placed.length<n){setPlaced([...placed,i]);playTile(tiles[i]);}}} onUntap={k=>setPlaced(placed.filter((_,x)=>x!==k))}/>
        </>}
      </>}
  </LessonFrame>;
}
function ChatPlayer({item,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [at,setAt]=useState(null);           // turn index; null = introduction, "tonight", "done"
  const [pick,setPick]=useState(null);
  const said=useRef({well:[],badly:[]});
  const count=useRef(0);
  useEffect(()=>()=>stopAudio(),[]);
  const report=where=>onReport([`Chat: ${item.title} (${item.id})`,`Step: ${at===null?"Introduction":typeof at==="number"?`turn ${at+1}`:at}`,...(where?[`On screen: ${where}`]:[])]);
  const ctx={onExit,onReport:report,huVoiceAvail,auto:statsApi.stats.settings.autoPlayAudio!==false,filled:typeof at==="number"?Math.min(5,count.current):at===null?0:6};
  // A chat with no lines to say at home (8.7, grief) ends straight after the last reply.
  const finish=(tonight=null)=>{statsApi.finishStep("c",item.id,{...said.current,tonight});setAt("done");};
  if(at===null)return <StepIntro kind="c" item={item} ctx={ctx} onStart={()=>setAt(0)}/>;
  if(typeof at==="number")return <ChatTurn key={at} chat={item} turn={item.turns[at]} ctx={ctx}
    onSaid={(p,ok)=>{said.current[ok?"well":"badly"].push(p);}}
    onNext={r=>{count.current++;if(!r.end)setAt(r.next);else if(item.tonight.length)setAt("tonight");else finish();}}/>;
  if(at==="tonight")return <LessonFrame ctx={ctx}
    footer={<button disabled={!pick} onClick={()=>finish(pick)} style={bigBtn("primary",!pick)}>{BUTTON.myLine}</button>}>
    <div style={heading}>Pick one to say next time</div>
    <div style={{fontSize:17,color:C.sub}}>At the table, for real.</div>
    {item.tonight.map(getSentence).map(p=><button key={p.id} aria-pressed={pick===p.id} onClick={()=>{setPick(p.id);playPhrase(p);}} style={{...bigBtn(pick===p.id?"mustard":"card"),textAlign:"left",flexShrink:0}}>
      <span lang="hu" style={{display:"block",fontSize:19}}>{p.hu}</span><span style={{display:"block",fontSize:14,fontWeight:400}}>{p.en}</span>
    </button>)}
  </LessonFrame>;
  return <StepFinish kind="c" item={item} stats={statsApi.stats} ctx={ctx} onDone={onDone} onNext={onNext}>
    <div style={{fontSize:17,color:C.text}}>Go back another day and answer differently. The conversation changes.</div>
  </StepFinish>;
}

// ── Story: listen to it all, answer three questions, then read it back.
// Known words to lean on when the learner speaks freely. Tap one to hear it.
function LeanWords({ids,title,disabled}){
  return <div>
    <div style={{fontSize:15,color:C.sub,marginBottom:6}}>{title}</div>
    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
      {ids.map(getWord).map(w=><button key={w.id} disabled={disabled} onClick={()=>playWord(w)} style={{minHeight:44,border:"none",borderRadius:14,background:C.mustard,color:C.text,padding:"6px 14px",fontFamily:"inherit",textAlign:"left",cursor:"pointer"}}>
        <span lang="hu" style={{display:"block",fontSize:18,fontWeight:800}}>{w.hu}</span><span style={{display:"block",fontSize:13}}>{w.en}</span></button>)}
    </div>
  </div>;
}
function StoryPlayer({item,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [phase,setPhase]=useState("intro");  // intro, listen, ask, read, tell (from Stage 6), done
  const [i,setI]=useState(0);
  const [sel,setSel]=useState(null);
  const [res,setRes]=useState(null);
  const [asks]=useState(()=>item.ask.map(a=>({...a,options:shuffle([a.right,...a.wrong])})));
  const scene=chatPicture(item), line=item.lines[i];
  useEffect(()=>()=>stopAudio(),[]);
  const say=k=>{setI(k);playLine(item,item.lines[k],{slow:slow.current,onEnd:()=>{if(k+1<item.lines.length)setTimeout(()=>{if(playing.current)say(k+1);},700);else{playing.current=false;setOver(true);}}});};
  const playing=useRef(false);
  const slow=useRef(false), [isSlow,setIsSlow]=useState(false);
  // Changes the speed. While the story is being read out, the line on screen starts again.
  const speedBtn=atNormalSpeed(item)&&<button onClick={()=>{slow.current=!slow.current;setIsSlow(slow.current);if(phase==="listen"&&!held&&!over){playing.current=true;say(i);}}}
    style={{...slowBtn,alignSelf:"center"}}>{isSlow?BUTTON.normalSpeed:BUTTON.slower}</button>;
  const [over,setOver]=useState(false);
  const [round,setRound]=useState(0);
  const listen=()=>{setI(0);setOver(false);setHeld(false);setPhase("listen");setRound(n=>n+1);};
  // Starts once the listening screen is up: leaving the screen before it stops all sound.
  useEffect(()=>{if(!round)return;playing.current=true;say(0);return()=>{playing.current=false;};},[round]);
  const stop=()=>{playing.current=false;stopAudio();};
  const finish=()=>{stop();statsApi.finishStep("t",item.id);setPhase("done");};
  const [held,setHeld]=useState(false);   // stopped part way by Report
  const carryOn=()=>{setHeld(false);playing.current=true;say(i);};
  const report=()=>{if(playing.current)setHeld(true);stop();onReport([`Story: ${item.title} (${item.id})`,`Step: ${phase}`,...(phase==="listen"?[`Line: ${line.id}, "${line.hu}"`]:phase==="ask"?[`Question: ${asks[i]?.q}`]:[])]);};
  const ctx={onExit,onReport:report,huVoiceAvail,auto:true,filled:{intro:0,listen:2,ask:3+Math.min(i,2),read:6,tell:6,done:6}[phase]};
  if(phase==="intro")return <StepIntro kind="t" item={item} ctx={ctx} onStart={listen}/>;
  if(phase==="listen")return <LessonFrame key="listen" ctx={ctx} stage={<Stage moment={scene} frame={line.frame}/>}
    footer={<div style={{display:"flex",gap:10}}>
      <button onClick={listen} style={{...bigBtn("card"),flex:1}}>Start again</button>
      {held?<button onClick={carryOn} style={{...bigBtn("primary"),flex:1}}>Carry on</button>
        :<button disabled={!over} onClick={()=>{stop();setI(0);setPhase("ask");}} style={{...bigBtn("primary",!over),flex:1}}>Questions</button>}
    </div>}>
    <div aria-live="polite" style={{margin:"auto 0",textAlign:"center"}}>
      <div style={{fontSize:14,fontWeight:700,color:C.sub}}>{line.name||PEOPLE.parent.name}</div>
      <div lang="hu" style={{fontSize:28,fontWeight:800,color:C.text,lineHeight:1.2}}>{line.hu}</div>
    </div>
    {speedBtn}
  </LessonFrame>;
  if(phase==="ask"){
    const a=asks[i];
    const next=()=>{setSel(null);setRes(null);if(i+1<asks.length)setI(i+1);else{setI(0);setPhase("read");}};
    return <LessonFrame key={`ask-${i}`} ctx={ctx} footer={<CheckFooter key={i} ready={!!sel} res={res} onCheck={()=>setRes({ok:sel===a.right,chosen:sel})} onNext={next}/>}>
      <Ask q={a.q}/>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {a.options.map(o=><button key={o} aria-pressed={sel===o} disabled={!!res} onClick={()=>setSel(o)} style={{...answerStyle(res,o,a.right,sel),textAlign:"left",fontSize:18}}>{o}</button>)}
      </div>
      <Result res={res} note={a.right}/>
    </LessonFrame>;
  }
  if(phase==="read")return <LessonFrame key="read" ctx={ctx} footer={<button onClick={()=>{stop();if(item.keys)setPhase("tell");else finish();}} style={bigBtn("primary")}>{BUTTON.next}</button>}>
    <div style={{fontSize:20,fontWeight:800,color:C.text}}>Tap a line, then say it too.</div>
    {speedBtn}
    {item.lines.map(l=><button key={l.id} onClick={()=>playLine(item,l,{slow:slow.current})} style={{...rowBtn,flexShrink:0,minHeight:50,padding:"4px 12px"}}>
      <span style={{flex:1,minWidth:0}}>
        <span lang="hu" style={{display:"block",fontSize:17,fontWeight:800,lineHeight:1.2}}>{l.hu}</span>
        <span style={{display:"block",fontSize:13,color:C.sub,lineHeight:1.25}}>{l.name||PEOPLE.parent.name}: {l.en}</span>
      </span><SpeakerIcon/>
    </button>)}
  </LessonFrame>;
  if(phase==="tell")return <LessonFrame key="tell" ctx={ctx} stage={<Stage moment={scene} frame={item.lines[0].frame}/>}
    footer={<button onClick={finish} style={bigBtn("primary")}>I said it out loud</button>}>
    <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>Now tell the story yourself, in three sentences or more.</div>
    <LeanWords ids={item.keys} title="Words that will help:"/>
    <div style={{fontSize:15,color:C.sub}}>Any words will do. It isn't scored.</div>
  </LessonFrame>;
  return <StepFinish key="done" kind="t" item={item} stats={statsApi.stats} ctx={ctx} onDone={onDone} onNext={onNext}>
    <div style={{fontSize:17,color:C.text}}>You followed a whole story in Hungarian.</div>
  </StepFinish>;
}

// ── Your own words: a prompt, no set answer. Say it, hear two model answers beside your own, mark it yourself.
// The recording is only in memory: it is dropped on leaving, and nothing is scored.
const TALK_MAX_MS=30000;
function TalkPlayer({item,statsApi,huVoiceAvail,onDone,onExit,onNext,onReport}){
  const [phase,setPhase]=useState("intro");   // intro, say, compare, done
  const [mic,setMic]=useState("off");         // off, opening, recording
  const [err,setErr]=useState("");
  const [mine,setMine]=useState(null);        // the take, as a URL
  const [mark,setMark]=useState(null);
  const settled=useSettled();
  const take=useRef(null), alive=useRef(true), url=useRef(null);
  const drop=()=>{if(url.current){URL.revokeObjectURL(url.current);url.current=null;}setMine(null);};
  useEffect(()=>{alive.current=true;return()=>{
    alive.current=false;stopAudio();
    if(take.current)coachClose(take.current,false);
    if(url.current)URL.revokeObjectURL(url.current);
  };},[]);
  const canRec=statsApi.stats.settings.speakingCoach!==false&&typeof MediaRecorder!=="undefined"&&!!navigator.mediaDevices?.getUserMedia;
  function record(){
    if(take.current)return;
    stopAudio();drop();setErr("");setMic("opening");setPhase("say");
    const t={state:"idle",keep:true,closed:false,cancel:false,rec:null,stream:null,timer:null,max:TALK_MAX_MS};
    take.current=t;
    coachOpen(t,()=>{if(alive.current)setMic("recording");},(blob,msg)=>{
      if(take.current!==t)return;
      take.current=null;
      if(!alive.current)return;
      setMic("off");
      if(blob){url.current=URL.createObjectURL(blob);setMine(url.current);setPhase("compare");}
      else if(msg)setErr(msg);
    });
  }
  const letGo=()=>{const t=take.current;if(t){take.current=null;coachClose(t,false);setMic("off");}};
  const report=()=>{letGo();stopAudio();onReport([`${KIND_NAMES.o}: ${item.title} (${item.id})`,`Step: ${phase}`]);};
  const ctx={onExit,onReport:report,huVoiceAvail,auto:true,filled:{intro:0,say:2,compare:4,done:6}[phase]};
  const stage=<Stage moment={chatPicture(item)} frame={item.lines[0].frame}/>;
  if(phase==="intro")return <StepIntro kind="o" item={item} ctx={ctx} onStart={()=>setPhase("say")}/>;
  if(phase==="say")return <LessonFrame key="say" ctx={ctx} stage={stage}
    footer={mic==="recording"?<button onClick={()=>coachClose(take.current,true)} style={bigBtn("primary")}>Recording… tap to stop</button>
      :<div style={{display:"flex",flexDirection:"column",gap:10}}>
        {canRec&&<button disabled={mic==="opening"} onClick={settled(record)} style={bigBtn("primary",mic==="opening")}>{mic==="opening"?"Opening the microphone…":"Record yourself"}</button>}
        <button onClick={()=>{letGo();setPhase("compare");}} style={bigBtn(canRec?"card":"primary")}>I said it out loud</button>
      </div>}>
    <div style={{fontSize:20,fontWeight:700,color:C.text,lineHeight:1.3}}>{item.prompt}</div>
    {item.lean&&<LeanWords ids={item.lean} title="Words to lean on, if you want them:" disabled={mic!=="off"}/>}
    {mic==="recording"?<div role="status" style={{fontSize:16,fontWeight:700,color:C.red}}>Recording. It stops by itself after 30 seconds.</div>
      :<div style={{fontSize:15,color:C.sub}}>Any words will do. It isn't scored or kept.</div>}
    {err&&<div role="alert" style={{fontSize:15,fontWeight:700,color:C.text,lineHeight:1.4}}>{err}</div>}
  </LessonFrame>;
  if(phase==="compare"){
    const end=how=>{stopAudio();setMark(how);statsApi.finishStep("o",item.id,{mark:how});setPhase("done");};
    const answer=(head,part)=><>
      <div style={{fontSize:15,fontWeight:700,color:C.sub}}>{head}</div>
      {item.lines.filter(l=>l.part===part).map(l=><button key={l.id} onClick={()=>playLine(item,l)} style={{...rowBtn,flexShrink:0,minHeight:50,padding:"4px 12px"}}>
        <span style={{flex:1,minWidth:0}}>
          <span lang="hu" style={{display:"block",fontSize:17,fontWeight:800,lineHeight:1.2}}>{l.hu}</span>
          <span style={{display:"block",fontSize:13,color:C.sub,lineHeight:1.25}}>{l.en}</span>
        </span><SpeakerIcon/>
      </button>)}
    </>;
    return <LessonFrame key="compare" ctx={ctx} footer={<>
      <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:8,textAlign:"center"}}>Could you say what you meant?</div>
      <div style={{display:"flex",gap:8}}>
        {[["not-yet",BUTTON.notYet,"card"],["nearly",BUTTON.nearly,"card"],["could",BUTTON.could,"teal"]].map(([how,text,look])=>
          <button key={how} onClick={settled(()=>end(how))} style={{...bigBtn(look),flex:1,padding:"0 6px"}}>{text}</button>)}
      </div>
    </>}>
      <div style={{fontSize:17,fontWeight:700,color:C.text,lineHeight:1.3}}>Here's how it could go. Yours can be different.</div>
      {(mine||canRec)&&<div style={{display:"flex",gap:10,flexShrink:0}}>
        {mine&&<button onClick={()=>micPlay(mine)} style={{...bigBtn("mustard"),flex:1}}>Hear yours</button>}
        {canRec&&<button onClick={settled(record)} style={{...bigBtn("card"),flex:1}}>{mine?"Record again":"Record yourself"}</button>}
      </div>}
      {answer("Short","short")}
      {answer("With a bit more","full")}
    </LessonFrame>;
  }
  // "Not yet" points at one step to play again: the Level's last Mix before this one, where its words met.
  const level=levelOf("o",item.id), again=mark==="not-yet"&&level.steps.slice(0,level.steps.findIndex(x=>x[1]===item.id)).filter(x=>x[0]==="x").pop();
  return <StepFinish key="done" kind="o" item={item} stats={statsApi.stats} ctx={ctx} onDone={onDone} onNext={onNext}>
    <div style={{fontSize:17,color:C.text,lineHeight:1.4}}>{mark==="could"?"You said something of your own in Hungarian. Tonight, say it to someone.":mark==="nearly"?"Nearly is how it starts. Come back in a few days and say a little more.":"That's fine. It gets easier each time you hear it."}</div>
    {again&&<button onClick={settled(()=>onNext(getStep(again)))} style={{...bigBtn("card"),textAlign:"left"}}>{`Play again: ${getStep(again).title}`}</button>}
  </StepFinish>;
}

// ─── PATH SCREENS: tabs (home, lessons), progress, scene finished, practice ──────────────────────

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

// The words that stand for a step in its picture. A Mix shows the words its gaps are about.
function stepWords({kind,item}){
  if(item.show)return item.show;   // its Stage is not loaded yet
  if(kind==="w")return item.words.map(getWord);
  if(kind==="p"&&item.forms.length)return item.forms.map(getWord);
  if(kind==="p")return item.pairs.map(([,hu])=>({id:hu,hu}));
  return[...new Set(item.gaps.map(g=>g[1]))].map(hu=>({id:hu,hu}));
}
// The big card's picture: a scene's first picture, or up to three word pictures, or three words on mustard.
const NEXT_PIC=132;   // short enough that Start stays on screen under the Today card at 390 x 760
function NextPic({step}){
  if(step.kind==="m")return <ScenePicture moment={step.item} style={{height:NEXT_PIC}}/>;
  if(step.kind==="s")return <div style={{height:NEXT_PIC,display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:12,boxSizing:"border-box",background:C.bg}}>
    {step.item.sounds.slice(0,3).map(x=><span key={x.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:14,padding:"10px 14px",fontSize:26,fontWeight:800}}>{x.letter}</span>)}
  </div>;
  if(step.item.picture)return <ScenePicture moment={chatPicture(step.item)} style={{height:NEXT_PIC}}/>;
  const words=stepWords(step), pics=words.filter(w=>w.pic).slice(0,3);
  if(pics.length)return <div style={{height:NEXT_PIC,display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:12,boxSizing:"border-box",background:C.line}}>
    {pics.map(w=><WordPic key={w.id} word={w} style={pics.length===1?{width:112,height:112}:{width:96,height:96}}/>)}
  </div>;
  return <div style={{height:NEXT_PIC,display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"center",gap:10,padding:12,boxSizing:"border-box",background:C.bg}}>
    {words.slice(0,3).map(w=><span key={w.id} lang="hu" style={{background:C.mustard,color:C.text,borderRadius:14,padding:"10px 14px",fontSize:26,fontWeight:800}}>{w.hu}</span>)}
  </div>;
}

// A small square for a path step: the scene's first picture, a word's picture, or a short word.
function PathThumb({step}){
  const box={width:48,height:48,flexShrink:0,borderRadius:10,overflow:"hidden",boxSizing:"border-box"};
  if(step.kind==="m")return <ScenePicture moment={step.item} style={box}/>;
  if(step.kind==="s")return <span lang="hu" style={{...box,background:C.mustard,color:C.text,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:900}}>{step.item.sounds[0].letter}</span>;
  if(step.item.picture)return <ScenePicture moment={chatPicture(step.item)} style={box}/>;
  const words=stepWords(step), pic=words.find(w=>w.pic);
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
  } else if(step.kind!=="m"){
    detail=<span>{KIND_NAMES[step.kind]}</span>;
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
      <span style={visuallyHidden}>{BUTTON.done}</span>
    </>}
    {!done&&isNext&&<span style={{background:C.red,color:C.white,borderRadius:8,padding:"4px 10px",fontSize:13,fontWeight:800,flexShrink:0}}>{BUTTON.next}</span>}
  </button>;
}

// ── The tabs: Home (the four cards) and Lessons (the Path). The third is a placeholder.
function CogIcon({size=26}){
  const pt=(r,deg)=>{const a=deg*Math.PI/180;return `${(12+r*Math.cos(a)).toFixed(2)} ${(12+r*Math.sin(a)).toFixed(2)}`;};
  const teeth=Array.from({length:8},(_,i)=>i*45).flatMap(a=>[pt(8,a-14),pt(11,a-9),pt(11,a+9),pt(8,a+14)]);
  return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" style={{display:"block"}}>
    <path fill={C.silver} fillRule="evenodd" d={`M${teeth.join("L")}ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0Z`}/>
  </svg>;
}
function TabTop({title,sub,lang,onOpenSettings}){
  return <div style={{padding:"18px 16px 14px",display:"flex",alignItems:"center",gap:10}}>
    <div style={{flex:1}}>
      <h1 lang={lang} style={{fontSize:28,fontWeight:900,color:C.text,letterSpacing:-0.5}}>{title}</h1>
      <div style={{fontSize:14,color:C.sub,marginTop:2}}>{sub}</div>
    </div>
    <button onClick={onOpenSettings} title="Settings" aria-label="Settings"
      style={{background:"none",border:"none",cursor:"pointer",padding:0,width:44,height:44,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}><CogIcon/></button>
  </div>;
}
// `soon` tabs are greyed out and cannot be opened yet.
const TABS=[
  {id:"home",label:"Home",icon:<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>},
  {id:"lessons",label:"Lessons",icon:<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>},
  {id:"secret",label:"Titok",lang:"hu",soon:true,icon:<path d="M8.5 9a3.5 3.5 0 1 1 5.2 3c-1.2.7-1.7 1.3-1.7 2.7M12 18.6v.1"/>},
];
function TabBar({tab,onTab}){
  return <nav aria-label="Main" style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,display:"flex",background:C.card,borderTop:`1px solid ${C.line}`,paddingBottom:"env(safe-area-inset-bottom)",zIndex:10}}>
    {TABS.map(t=>{const on=t.id===tab;return <button key={t.id} disabled={t.soon} aria-current={on?"page":undefined} onClick={()=>onTab(t.id)}
      style={{flex:1,height:TAB_BAR,padding:0,border:"none",background:"none",color:on?C.red:t.soon?C.silver:C.sub,opacity:t.soon?0.6:1,cursor:t.soon?"default":"pointer",fontFamily:"inherit",fontSize:13,fontWeight:on?800:700,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2}}>
      <svg aria-hidden width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{t.icon}</svg>
      <span lang={t.lang}>{t.label}</span>
    </button>;})}
  </nav>;
}
const TAB_BAR=60;
const tabBody={padding:`4px 16px calc(${TAB_BAR+24}px + env(safe-area-inset-bottom))`};

// Offers an account once, after a few finished Steps. Gone for good when turned down, and never for someone who has signed in.
const BACKUP_CARD_AFTER=3;
const offersBackup=stats=>accountsOn()&&!stats.sync?.userId&&!stats.settings.backupCardGone
  &&LEVELS.reduce((n,l)=>n+levelDone(stats,l),0)>=BACKUP_CARD_AFTER;

function HomeScreen({statsApi,onOpenStep,onOpenProgress,onOpenSettings,onPractise,onAccount}){
  const {stats,answerTonight,setSetting}=statsApi;
  const now=new Date();
  const [answered,setAnswered]=useState(null);   // moment id once a tonight question is answered
  const pending=getPendingTonight(stats);
  const hour=now.getHours();
  const greet=hour<10?["Jó reggelt!","Good morning"]:hour<18?["Jó napot!","Good afternoon"]:["Jó estét!","Good evening"];
  const next=nextStep(stats);
  const good=suggestPlayed(stats,now);
  // suggestPlayed falls back to any played scene, so only claim the time of day when it does suit.
  const goodNow=!!good&&(good.hours||[]).some(([a,b])=>hour>=a&&hour<b);
  const when=hour<12?"this morning":hour<18?"this afternoon":"this evening";
  const daysWeek=weekDays(stats).filter(Boolean).length, due=getDuePractice(stats).length;
  const goal=goalOn(stats);
  const cardName={fontSize:18,fontWeight:800,color:C.text};
  const startBtn={width:"100%",minHeight:48,marginTop:14,padding:13,borderRadius:14,border:"none",background:C.red,color:C.white,fontSize:16,fontWeight:800,cursor:"pointer",fontFamily:"inherit"};

  return <div>
    <TabTop title={greet[0]} sub={greet[1]} lang="hu" onOpenSettings={onOpenSettings}/>
    <div style={tabBody}>
      <button onClick={onOpenProgress} style={{...goalCard,cursor:"pointer",marginBottom:16}}>
        <GoalLine seconds={secondsToday(stats)} goal={goal}/>
        {!Object.keys(stats.goals).length&&<span style={{display:"block",fontSize:14,color:C.sub,marginTop:2}}>Set a daily goal</span>}
      </button>
      {pending&&answered!==pending.moment.id&&<div style={{background:C.mustard,borderRadius:16,padding:"16px",marginBottom:16}}>
        <div style={{fontSize:14,color:C.text}}>Last time you picked</div>
        <div lang="hu" style={{fontSize:20,fontWeight:800,color:C.text,marginTop:2}}>{pending.line.hu}</div>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button onClick={()=>{answerTonight(pending.moment.id,true);setAnswered(pending.moment.id);}}
            style={{flex:1,minHeight:44,padding:"10px",borderRadius:12,border:"none",background:C.teal,color:C.white,fontSize:15,fontWeight:800,cursor:"pointer"}}>{BUTTON.iSaidIt}</button>
          <button onClick={()=>{answerTonight(pending.moment.id,false);setAnswered(pending.moment.id);}}
            style={{flex:1,minHeight:44,padding:"10px",borderRadius:12,border:`2px solid ${C.border}`,background:C.card,color:C.text,fontSize:15,fontWeight:800,cursor:"pointer"}}>Not yet</button>
        </div>
      </div>}

      <div style={{background:C.card,border:`2px solid ${C.border}`,borderRadius:16,padding:16,marginBottom:16}}>
        <h2 style={cardName}>Daily practice</h2>
        <div style={{fontSize:14,color:C.sub,marginTop:2}}>{due>0?`${due} to say again · ${about(2)}`:"Nothing due today. Words you learn come back here."}</div>
        {due>0&&<button onClick={onPractise} style={{...bigBtn("teal"),marginTop:12}}>{BUTTON.start}</button>}
      </div>

      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,overflow:"hidden"}}>
        <h2 style={{...cardName,padding:next?"14px 16px 12px":"16px 16px 0"}}>Next lesson</h2>
        {next?<>
          <NextPic step={next}/>
          <div style={{padding:16}}>
            <div style={{fontSize:14,color:C.sub}}>Level {LEVELS.indexOf(next.level)+1} · {next.level.title}</div>
            <div style={{fontSize:20,fontWeight:800,color:C.text,marginTop:2}}>{next.title}</div>
            <div style={{fontSize:14,color:C.sub,marginTop:2}}>{next.kind==="w"
              ?`${plural(next.item.words.length,"word")} · ${about(3)}`
              :next.kind==="s"?`${plural(next.item.sounds.length,"sound")} · ${about(3)}`
              :next.kind==="m"?`${plural(sayLines(next.item).length,"line")} · ${about(4)}`
              :`${KIND_NAMES[next.kind]} · ${STEP_NOTES[next.kind]}`}</div>
            <button onClick={()=>onOpenStep(next)} style={startBtn}>{BUTTON.start}</button>
          </div>
        </>:<div style={{padding:16}}>
          <div style={{fontSize:20,fontWeight:800,color:C.text}}>You've been through the whole path</div>
          <button onClick={()=>onOpenStep(getStep(["m",suggestMoment(stats,now).id]))} style={startBtn}>{BUTTON.start}</button>
        </div>}
      </div>

      {good&&!(next?.kind==="m"&&next.id===good.id)&&<button onClick={()=>onOpenStep(getStep(["m",good.id]))} style={{...rowBtn,marginTop:12}}>
        <span aria-hidden style={{display:"flex",flexShrink:0}}><ScenePicture moment={good} style={{width:48,height:48,borderRadius:10}}/></span>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",...cardName}}>Repeat a lesson</span>
          <span style={{display:"block",fontSize:14,color:C.sub}}>{good.title}{goodNow&&` · good for ${when}`}</span>
        </span>
        <span aria-hidden style={{fontSize:18,color:C.dim}}>›</span>
      </button>}

      <button onClick={onOpenProgress} style={{...rowBtn,marginTop:12,padding:"8px 12px"}}>
        <span style={{flex:1,minWidth:0}}>
          <span style={{display:"block",...cardName}}>Progress</span>
          <span style={{display:"block",fontSize:14,color:C.sub}}>{[stats.days.length>0&&`${plural(daysWeek,"day")} this week`,due>0&&`${due} due today`].filter(Boolean).join(" · ")||"See what you've learned"}</span>
        </span>
        <span aria-hidden style={{fontSize:18,color:C.dim}}>›</span>
      </button>

      {offersBackup(stats)&&<section style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:16,marginTop:12}}>
        <h2 style={cardName}>Back up your progress</h2>
        <div style={{fontSize:14,color:C.sub,marginTop:2,lineHeight:1.45}}>Sign in with your email to keep it safe and use it on another phone.</div>
        <div style={{display:"flex",gap:8,marginTop:12}}>
          <button onClick={onAccount} style={{...bigBtn("card"),flex:1}}>Back up</button>
          <button onClick={()=>setSetting("backupCardGone",true)} style={{...bigBtn("card"),flex:1,border:"none",background:"none",color:C.sub}}>No thanks</button>
        </div>
      </section>}
    </div>
  </div>;
}

function LessonsScreen({statsApi,onOpenStep,onOpenPractice,onOpenSettings}){
  const {stats}=statsApi;
  const next=nextStep(stats);
  // Only the level you are on starts open, so the path never looks like 21 things to do.
  const [open,setOpen]=useState(()=>({[(next?.level||LEVELS[0]).id]:true}));
  return <div>
    <TabTop title="Lessons" sub="Your path" onOpenSettings={onOpenSettings}/>
    <div style={tabBody}>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {LEVELS.map((level,i)=>{const n=levelDone(stats,level), all=n===level.steps.length, on=!!open[level.id];
          const si=STAGES.findIndex(st=>st.levels[0]===level), stage=STAGES[si];
          return <Fragment key={level.id}>
          {stage&&<div style={{marginTop:si?14:0}}>
            <h3 style={{fontSize:16,fontWeight:800,color:C.text,margin:0}}>{`Stage ${si+1}: ${stage.title}`}</h3>
            <div style={{fontSize:14,color:C.sub}}>{stage.can}</div>
          </div>}
          <section style={{background:C.card,border:`2px solid ${C.border}`,borderRadius:16,overflow:"hidden"}}>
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
          </section></Fragment>;})}
      </div>

      <div style={{textAlign:"center",marginTop:24}}>
        <button onClick={onOpenPractice}
          style={{minHeight:44,padding:"10px 16px",background:"none",border:"none",color:C.teal,fontSize:15,fontWeight:700,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>Old word practice</button>
      </div>
    </div>
  </div>;
}

// ── Progress: what is learned, this week, endings, and what to practise.
function ProgressScreen({statsApi,onBack,onPractise,onOpenSounds}){
  const {stats}=statsApi;
  const lines=MOMENTS.flatMap(m=>sayLines(m).map(l=>({m,l})));
  const total=WORDS.length+wordsToCome()+lines.length;   // words still to come are all new
  const levels=[...WORDS.map(w=>boxLevel(stats.words[w.id])),...lines.map(({m,l})=>boxLevel(stats.lines[lineKey(m,l)])),...Array(wordsToCome()).fill(0)];
  const segs=[3,2,1,0].map(n=>({n,name:LEVEL_NAMES[n],count:levels.filter(x=>x===n).length}));
  const started=total-segs[3].count;
  const week=weekDays(stats), weekN=week.filter(Boolean).length;
  const times=weekDates().map(d=>{const seconds=secondsOn(stats,d),goal=goalOn(stats,d);return{seconds,goal,...goalState(seconds,goal)};});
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
    <Header title="Progress" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px"}}>
      {due.length>0&&<button onClick={onPractise} style={{...bigBtn("primary"),marginBottom:12}}>{`Practise ${plural(due.length,"item")} due today`}</button>}
      <div style={card}>
        <h2 style={head}>Daily goal</h2>
        <GoalLine seconds={secondsToday(stats)} goal={goalOn(stats)}/>
        <GoalPicker statsApi={statsApi}/>
      </div>
      <div style={card}>
        <h2 style={head}>{plural(weekN,"day")} this week</h2>
        <div style={{display:"flex",justifyContent:"space-between",gap:4}}>
          {week.map((on,i)=>{const t=times[i];return <div key={i} role="img" aria-label={`${DAY_NAMES[i]}, ${on?"practised":"not practised"}${t.seconds?`, ${minutesText(t.seconds)}`:""}${t.reached?", goal reached":""}`}
            style={{width:40,textAlign:"center"}}>
            <div style={{width:40,height:40,borderRadius:"50%",boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,background:on?C.teal:C.card,color:on?C.white:C.text,border:`2px solid ${on?C.teal:C.line}`}}>{DAY_NAMES[i][0]}</div>
            <div style={{fontSize:14,fontWeight:t.reached?800:400,color:t.reached?C.text:C.sub,marginTop:4,minHeight:20,whiteSpace:"nowrap"}}>{t.seconds>0&&`${t.reached?"✓ ":""}${t.seconds<60?"<1":t.minutes}`}</div>
          </div>;})}
        </div>
        <div style={{fontSize:16,fontWeight:800,color:C.text,marginTop:8}}>{upFirst(durationText(times.reduce((n,t)=>n+t.seconds,0)))} this week</div>
        {times.some(t=>t.goal>0)&&<div style={{fontSize:14,color:C.sub,marginTop:4}}>✓ Goal reached on {plural(times.filter(t=>t.reached).length,"day")}</div>}
        <div style={{fontSize:14,color:C.sub,marginTop:4}}>{upFirst(durationText(Object.keys(stats.time).reduce((n,d)=>n+secondsOn(stats,d),0)))} and {plural(stats.days.length,"day")} in total</div>
      </div>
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
  // Primary is Next, or Done when the path is finished; the row holds Done (only beside Next) and Repeat.
  const row=[
    next&&<button key="done" onClick={settled(onDone)} style={{...bigBtn("card"),flex:1}}>{BUTTON.done}</button>,
    found<total&&<button key="again" onClick={settled(onAgain)} style={{...bigBtn("card"),flex:1}}>Repeat</button>,
  ].filter(Boolean);

  return <LessonFrame ctx={{onExit:onDone,onReport,filled:6}}
    footer={<div style={{display:"flex",flexDirection:"column",gap:8}}>
      {next
        ?<button onClick={settled(()=>onNext(next))} style={bigBtn("primary")}>{`Next: ${next.title}`}</button>
        :<button onClick={settled(onDone)} style={bigBtn("primary")}>{BUTTON.done}</button>}
      {row.length>0&&<div style={{display:"flex",gap:10}}>{row}</div>}
    </div>}>
    {/* The picture sits beside the text, so all four lines fit on a small phone. */}
    <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
      <img src={`${B}art/${moment.art}/${ending.frame}.webp`} alt={moment.alt?.[ending.frame]||""} style={{width:96,height:96,objectFit:"cover",borderRadius:14,flexShrink:0}}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:22,fontWeight:900,color:C.text,lineHeight:1.15}}>{stats.moments[moment.id]?.complete===today?"Scene complete":"Scene finished"}</div>
        <div style={{fontSize:15,color:C.text,lineHeight:1.3,marginTop:6}}>{ending.note}</div>
      </div>
    </div>
    <LessonTime stats={stats} plain/>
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

// ── Practice: due lines (`SayCheck`) and due words, oldest first. `items` is frozen by the caller.
function PracticeWord({word,ctx,answeredAt,onAnswer}){
  const [shown,setShown]=useState(false);
  const reveal=()=>{if(Date.now()-answeredAt.current<400)return;setShown(true);playWord(word);};
  return <LessonFrame ctx={ctx}
    stage={word.pic?<div style={{display:"flex",justifyContent:"center"}}><WordPic word={word} style={{width:200,height:200}}/></div>:null}
    footer={!shown
      ?<button onClick={reveal} style={bigBtn("primary")}>{BUTTON.showMe}</button>
      :<div style={{display:"flex",gap:10}}>
        <button onClick={()=>onAnswer(false)} style={{...bigBtn("card"),flex:1}}>{BUTTON.nearly}</button>
        <button onClick={()=>onAnswer(true)} style={{...bigBtn("teal"),flex:1}}>{BUTTON.gotIt}</button>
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
// A due sentence. After "Nearly", the due words in it are offered, so only the ones that slipped come back tomorrow.
function PracticeSentence({item,ctx,onAnswer}){
  const [ask,setAsk]=useState(false);
  const [slips,setSlips]=useState([]);
  const settled=useSettled(), p=item.sentence, own=p.hu.replace(/[!?.,:;]/g,"").split(" ");
  // One button per due word, as it is spelt here. The plain word behind a form shares its button.
  const chips=[];
  for(const x of wordSpots(p)){
    const ids=[x.id,getWord(x.id).form].filter(id=>item.words.includes(id));
    if(ids.length)chips.push({hu:x.at.map(i=>own[i]).join(" "),ids});
  }
  if(!ask)return <SentenceSay p={p} ctx={ctx} onAnswer={ok=>{if(ok)onAnswer([]);else if(chips.length<2)onAnswer(item.words);else setAsk(true);}}/>;
  const toggle=c=>setSlips(slips.includes(c)?slips.filter(x=>x!==c):[...slips,c]);
  return <LessonFrame ctx={ctx} footer={<button disabled={!slips.length} onClick={settled(()=>onAnswer(slips.flatMap(k=>chips[k].ids)))} style={bigBtn("primary",!slips.length)}>{BUTTON.next}</button>}>
    <div lang="hu" style={{fontSize:26,fontWeight:800,color:C.text}}>{p.hu}</div>
    <div style={{fontSize:20,fontWeight:700,color:C.text}}>Which part got away?</div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
      {chips.map((c,k)=><button key={k} lang="hu" aria-pressed={slips.includes(k)} onClick={()=>toggle(k)} style={{...tileStyle(false),...(slips.includes(k)?{background:C.mustard}:{})}}>{c.hu}</button>)}
    </div>
  </LessonFrame>;
}
function PracticeEnding({step,ctx,onNext}){
  const [res,setRes]=useState(null);
  return <EndingQuestion p={getBank(step.s)} step={step} ctx={ctx} res={res} answer={(ok,chosen)=>setRes({ok,chosen})} next={onNext}/>;
}
function PracticeSession({items,statsApi,huVoiceAvail,onDone,onExit,onReport}){
  const [idx,setIdx]=useState(0);
  const answeredAt=useRef(0);   // when the last answer was given, so a second tap does not reveal the next one
  useEffect(()=>()=>stopAudio(),[]);
  const item=items[idx];
  const report=()=>onReport(["Practice",...(item?[item.kind==="line"?`Line: ${lineAt(item.moment,item.line)}`:item.kind==="sentence"?`Sentence: ${item.sentence.id}, "${item.sentence.hu}" (${item.sentence.en})`:`Word: ${item.word.id}, "${item.word.hu}" (${item.word.en})`]:[])]);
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
    onAnswer={g=>{answeredAt.current=Date.now();statsApi.markLine(lineKey(item.moment,item.line),g);if(g)statsApi.markSentence(item.line);advance();}}/>;
  if(item.kind==="sentence")return <PracticeSentence key={idx} item={item} ctx={ctx} onAnswer={slips=>{answeredAt.current=Date.now();statsApi.markSentence(item.sentence,slips);advance();}}/>;
  if(item.kind==="ending")return <PracticeEnding key={idx} step={item.step} ctx={ctx} onNext={()=>{answeredAt.current=Date.now();advance();}}/>;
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

function SettingSwitch({title,sub,on,onChange}){
  return <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:14}}>
    <div style={{flex:1}}>
      <div style={{fontSize:15,fontWeight:700,color:C.text}}>{title}</div>
      <div style={{fontSize:12,color:C.sub,marginTop:2,lineHeight:1.45}}>{sub}</div>
    </div>
    <button onClick={()=>onChange(!on)} role="switch" aria-checked={on} aria-label={title}
      style={{width:72,height:44,borderRadius:22,border:"none",background:on?C.green:C.line,cursor:"pointer",padding:4,flexShrink:0,transition:"background 0.2s"}}>
      <div style={{width:36,height:36,borderRadius:18,background:C.card,transform:`translateX(${on?28:0}px)`,transition:"transform 0.2s"}}/>
    </button>
  </div>;
}

const textLink={background:"none",border:"none",padding:0,minHeight:44,alignSelf:"flex-start",textAlign:"left",fontFamily:"inherit",fontSize:15,fontWeight:700,color:C.text,textDecoration:"underline",cursor:"pointer"};

// What this says must stay true: src/account/ decides what is sent, and the tidy_up migration how long it is kept.
const PRIVACY_EMAIL="privacy@tomrook.co.uk";
const PRIVACY_CHANGED="31 December 2026";
const PRIVACY=[
  ["The short version",["You don't need an account. Without one, everything you do stays on your phone and we never see it.","With one, we keep your email address and a copy of your progress, so you don't lose it.","We don't sell your data, show adverts or track you across other apps and websites."]],
  ["Who we are",["Magyar Otthon is made by Thomas Rook, who is responsible for your data. \"We\" means Thomas Rook."]],
  ["What we keep if you sign in, and why",[
    "Your email address, to sign you in. We only email you sign-in codes.",
    "Your progress and settings, including the minutes you study and your daily goal, to back them up and carry them to your other phones. We also look at progress to see what helps people learn, such as how many days they practise.",
    "When you sign in, and the internet address and type of browser you used, to keep accounts secure.",
    "Reports you send, with the lesson you were on, the app's version and your type of phone, so we can fix things.",
    "Which lessons you start, finish and leave, only if you turn on \"Share how I use the app\". You can turn it off at any time.",
  ]],
  ["If you email us",["We keep your message and email address so we can answer you, and delete them once we no longer need them."]],
  ["What never leaves your phone",["Recordings of your voice. The app doesn't save them at all.","Reports you haven't sent."]],
  ["Children",["Accounts are for people aged 18 or over. We ask you to confirm that before you sign in. We don't save your answer, but having an account means you said yes. Please don't put children's names in reports."]],
  ["Our legal reasons",["Your email and backup: we need them to give you the account you asked for.","Sharing how you use the app: your consent.","Security, reading reports, answering emails and learning from progress: our legitimate interest in running a safe app and making it better."]],
  ["Who else handles it",["Supabase stores accounts and progress, in London. Resend sends the sign-in emails and holds the emails you send us. GitHub and Vercel host the app and, like any web host, see the internet address of everyone who opens it, signed in or not.","Some of these companies work from outside the UK, including the United States. Their contracts with us include the data protection terms that UK law asks for."]],
  ["How long we keep it",["Your account, progress and reports: until you delete your account, or until it hasn't been used for 24 months. Then we delete them.","What you share about using the app: 12 months.","Copies in those companies' own logs and backups can last a little longer. Resend keeps a record of emails it sends for about 30 days."]],
  ["Your choices",["Delete everything at any time in Settings, under Account.","You can also ask us for a copy of your data, to correct it, to delete it, to limit how we use it, or to stop using it to improve the app.",`Email ${PRIVACY_EMAIL} and we'll answer within a month.`,"If you're not happy with our answer, you can complain to the Information Commissioner's Office at ico.org.uk."]],
];
function PrivacyScreen({onBack}){
  return <div>
    <Header title="Privacy" onBack={onBack}/>
    <div style={{padding:"18px 16px 80px",display:"flex",flexDirection:"column",gap:22}}>
      <h1 style={heading}>Privacy notice</h1>
      {PRIVACY.map(([title,lines])=><section key={title}>
        <h2 style={{fontSize:18,fontWeight:800,marginBottom:6}}>{title}</h2>
        <ul style={{paddingLeft:20,display:"flex",flexDirection:"column",gap:6}}>
          {lines.map(l=><li key={l} style={{fontSize:16,lineHeight:1.5,overflowWrap:"anywhere"}}>{l}</li>)}
        </ul>
      </section>)}
      <p style={{fontSize:14,color:C.sub}}>Last changed {PRIVACY_CHANGED}.</p>
    </div>
  </div>;
}

// Signing in, and what a signed-in person sees. Three screens in one: email, code, and account.
function AccountScreen({account,statsApi,onBack,onPrivacy}){
  const [email,setEmail]=useState(account.pending||"");
  const [adult,setAdult]=useState(false);
  const [code,setCode]=useState("");
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState("");
  const [leaving,setLeaving]=useState(false);   // asked to delete the account, and not yet confirmed
  const small={fontSize:14,color:C.sub,lineHeight:1.5};
  const field={width:"100%",boxSizing:"border-box",minHeight:52,padding:"10px 14px",borderRadius:12,border:`2.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:18,fontFamily:"inherit"};
  const label={display:"block",fontSize:15,fontWeight:700,marginBottom:6};
  const run=async(job,done="")=>{
    setBusy(true);setNote("");
    try{await job();setNote(done);}catch(e){setNote(ACCOUNT_ERRORS[e.reason]||ACCOUNT_ERRORS.other);}
    setBusy(false);
  };
  const send=to=>run(()=>account.sendCode(to),"Code sent.");
  const okEmail=/^\S+@\S+\.\S+$/.test(email.trim()), okCode=/^\d{6,10}$/.test(code);
  const again=account.state==="again";

  let body;
  if(account.other)body=<>
    <h1 style={heading}>Whose progress is this?</h1>
    <p style={small}>The progress on this phone belongs to a different account. You've signed in as <b style={{color:C.text}}>{account.other.email}</b>.</p>
    <button style={bigBtn("primary")} onClick={()=>account.join(account.other,"account")}>Use my account's progress</button>
    <p style={small}>Replaces what is on this phone.{needsSync(statsApi.stats,statsApi.stats.sync?.base)?" Some of it was never backed up, and would be lost.":" It is backed up in the other account."}</p>
    <button style={bigBtn("card")} onClick={()=>account.join(account.other,"add")}>Add this phone's progress to my account</button>
    <p style={small}>Joins the two together.</p>
    <button style={bigBtn("card")} onClick={account.signOut}>Cancel and sign out</button>
  </>;
  else if(account.on&&!again&&leaving)body=<>
    <h1 style={heading}>Delete your account?</h1>
    <p style={{...small,overflowWrap:"anywhere"}}>This deletes <b style={{color:C.text}}>{account.email}</b> from our server, with your backed-up progress, what you shared about using the app, and the reports you sent. It can't be undone.</p>
    <p style={small}>The progress on this phone stays, but it won't be backed up any more. To remove that too, clear the app's site data in your browser.</p>
    <button disabled={busy} style={bigBtn("primary",busy)} onClick={()=>run(async()=>{await account.deleteAccount();setLeaving(false);setEmail("");setAdult(false);setCode("");},"Your account has been deleted.")}>Delete my account</button>
    <button disabled={busy} style={bigBtn("card",busy)} onClick={()=>{setLeaving(false);setNote("");}}>Keep my account</button>
  </>;
  else if(account.on&&!again)body=<>
    <h1 style={heading}>You're signed in</h1>
    <p style={{fontSize:16,overflowWrap:"anywhere"}}>{account.email}</p>
    <p style={small} aria-live="polite">{backupLine(account)}</p>
    <button disabled={account.state==="busy"} style={bigBtn("teal",account.state==="busy")} onClick={account.sync}>Back up now</button>
    <SettingSwitch title="Share how I use the app" sub="Tells us which lessons you start, finish and leave, so we can fix the ones that don't work. It covers this phone only, and you can turn it off at any time." on={account.sharing} onChange={account.share}/>
    <button style={bigBtn("card")} onClick={account.signOut}>Sign out</button>
    <p style={small}>Signing out leaves your progress on this phone. It stops being backed up until you sign in again.</p>
    <button style={{...textLink,color:C.red}} onClick={()=>{setLeaving(true);setNote("");window.scrollTo(0,0);}}>Delete my account</button>
    <button style={textLink} onClick={onPrivacy}>Privacy notice</button>
  </>;
  else if(account.pending)body=<form onSubmit={e=>{e.preventDefault();if(okCode&&!busy)run(()=>account.checkCode(account.pending,code));}} style={{display:"contents"}}>
    <h1 style={heading}>Check your email</h1>
    <p style={{...small,overflowWrap:"anywhere"}}>We sent a code to <b style={{color:C.text}}>{account.pending}</b>. It can take a minute, and may be in your junk folder.</p>
    <div><label htmlFor="code" style={label}>Code</label>
      <input id="code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,10))} inputMode="numeric" autoComplete="one-time-code" style={{...field,fontSize:26,letterSpacing:6}}/></div>
    <button type="submit" disabled={!okCode||busy} style={bigBtn("primary",!okCode||busy)}>Sign in</button>
    <button type="button" disabled={busy} style={bigBtn("card",busy)} onClick={()=>send(account.pending)}>Send a new code</button>
    <button type="button" disabled={busy} style={bigBtn("card",busy)} onClick={()=>{account.cancelCode();setCode("");setNote("");}}>Use a different email</button>
  </form>;
  else body=<form onSubmit={e=>{e.preventDefault();if(okEmail&&adult&&!busy)send(email.trim());}} style={{display:"contents"}}>
    <h1 style={heading}>{again?"Sign in again":"Back up your progress"}</h1>
    <p style={small}>{again?"This phone was signed out. Your progress is still here.":"Sign in to keep your progress safe and use it on another phone. You don't need an account: everything works without one."}</p>
    <div style={{...small,background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px"}}>
      <b style={{color:C.text}}>What we keep:</b> your email address, to sign you in, and your progress and settings, to back them up. We also look at progress to improve the app. Your voice recordings and unsent reports never leave this phone.
      <button type="button" style={{...textLink,display:"block"}} onClick={onPrivacy}>Read the privacy notice</button>
    </div>
    <div><label htmlFor="email" style={label}>Email address</label>
      <input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" style={field}/></div>
    <label style={{display:"flex",alignItems:"center",gap:12,minHeight:44,fontSize:16,cursor:"pointer"}}>
      <input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} style={{width:24,height:24,flexShrink:0,accentColor:C.teal}}/>I am 18 or over</label>
    <button type="submit" disabled={!okEmail||!adult||busy} style={bigBtn("primary",!okEmail||!adult||busy)}>Email me a code</button>
  </form>;
  return <div>
    <Header title="Account" onBack={onBack}/>
    <div style={{padding:"18px 16px 80px",display:"flex",flexDirection:"column",gap:14}}>
      {body}
      <div aria-live="polite" style={{fontSize:15,fontWeight:700,minHeight:22}}>{note}</div>
    </div>
  </div>;
}

function SettingsScreen({statsApi,huVoiceAvail,account,onBack,onReport,onAccount,onPrivacy}){
  const {stats,setSetting}=statsApi;
  const on=stats.settings.autoPlayAudio;
  const coachOn=stats.settings.speakingCoach!==false;
  return <div>
    <Header title="Settings" onBack={onBack}/>
    <div style={{padding:"14px 16px 80px"}}>
      {accountsOn()&&<>
        <button onClick={onAccount} style={{display:"block",width:"100%",boxSizing:"border-box",textAlign:"left",background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",fontFamily:"inherit",cursor:"pointer"}}>
          <div style={{fontSize:15,fontWeight:700,color:C.text}}>Account</div>
          <div style={{fontSize:12,color:account.state==="again"?C.amber:C.sub,marginTop:2,lineHeight:1.45,overflowWrap:"anywhere"}}>{account.on?`${account.email}. ${backupLine(account)}`:"Sign in to back up your progress and use it on another phone."}</div>
        </button>
        <div style={{padding:"4px 16px 0"}}><button style={textLink} onClick={onPrivacy}>Privacy notice</button></div>
        <h2 style={{fontSize:18,fontWeight:800,color:C.text,margin:"16px 0 10px"}}>App settings</h2>
      </>}
      <SettingSwitch title="Auto-play audio" sub="Speak Hungarian automatically when a question appears. The 🔊 button always works either way." on={on} onChange={v=>setSetting("autoPlayAudio",v)}/>
      <div style={{marginTop:8}}>
        <SettingSwitch title="Speaking coach" sub="Record yourself in Your turn. Your voice stays on this phone and is not saved." on={coachOn} onChange={v=>setSetting("speakingCoach",v)}/>
      </div>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",marginTop:8}}>
        <div style={{fontSize:15,fontWeight:700,color:C.text}}>Daily goal</div>
        <div style={{fontSize:12,color:C.sub,marginTop:2,lineHeight:1.45}}>Minutes in lessons and practice. A change counts from today.</div>
        <GoalPicker statsApi={statsApi}/>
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
// Someone signed in can send it from here. Anyone else can copy it.
function ReportSheet({place,statsApi,account,onClose}){
  const ref=useRef(null);
  const saved=statsApi.stats.report;
  const [here]=useState(()=>reportContext(place,navigator.userAgent,!!(window.matchMedia?.("(display-mode: standalone)").matches||navigator.standalone)));
  const [fromBefore,setFromBefore]=useState(!!saved);
  const [kind,setKind]=useState(saved?.kind||"bug");
  const [note,setNote]=useState("");
  const [sending,setSending]=useState(false);
  // A saved report keeps the place it was written about, not the place it was reopened from.
  const text=saved?.text||"", context=saved?.context||here;
  const ready=!!text.trim();
  const save=(t,k)=>statsApi.setReport(t?{kind:k,text:t,context}:null);
  useEffect(()=>{stopAudio();const d=ref.current;d.showModal();return()=>d.close();},[]);

  const copy=()=>{
    const failed=()=>setNote("Couldn't copy. Select the text in the box and copy it.");
    if(!navigator.clipboard){failed();return;}
    navigator.clipboard.writeText(reportText({kind,text,context})).then(()=>setNote("Copied. Paste it wherever you like."),failed);
  };
  const clear=()=>{statsApi.setReport(null);setFromBefore(false);setNote("");};
  // Queued before it is sent, so closing this or losing the connection does not lose it.
  const send=async()=>{
    setSending(true);setFromBefore(false);setNote("Sending…");
    const gone=await account.sendReport({kind,text,context});
    setNote(gone?"Sent. Thank you.":"Saved. It will be sent when it can be, and you don't need to do anything.");
    setSending(false);
  };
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
      {account.on&&<>
        <button disabled={!ready||sending} onClick={send} style={bigBtn("primary",!ready||sending)}>Send</button>
        <div style={small}>Goes to the people who make this app, along with your account. Leave out names and private details.</div>
        {account.waiting>0&&!sending&&<div style={{...small,fontWeight:700}}>{account.waiting===1?"1 report is":`${account.waiting} reports are`} waiting to be sent.</div>}
      </>}
      {!account.on&&<div style={small}>Copy this and send it to whoever showed you the app.{accountsOn()&&" If you sign in, under Settings, you can send it from here."}</div>}
      <div style={{display:"flex",gap:10}}>
        <button disabled={!ready} onClick={copy} style={{...bigBtn("card",!ready),flex:1}}>Copy</button>
        <button disabled={!text} onClick={clear} style={{...bigBtn("card",!text),flex:1}}>Clear</button>
      </div>
      <div aria-live="polite" style={{fontSize:15,fontWeight:700,minHeight:22}}>{note}</div>
      <div style={small}>{account.on?"Your text stays on this phone until you tap Send. You can write and send it offline: it goes when you're back online.":"Your text stays on this phone until you tap Clear, so you can write it offline and send it later."}</div>
    </div>
  </dialog>;
}

// ─── APP ──────────────────────────────────────────────────────────────────
// ── The phone's Back button. `depth` is how many screens deep the app is; the browser's history is kept to the same
// number of entries, so Back always has one to use up before it leaves the app. `onBack(home)` goes up one screen, or
// all the way when `home`. Entries are added as screens open, never while going back: Chrome skips those added without a tap.
function useBackButton(depth,onBack){
  const at=useRef(null);   // the entry the browser is on, or on its way to
  if(at.current===null)at.current=window.history.state?.depth||0;   // above 0 after a reload in the middle of a lesson
  useEffect(()=>{
    window.history.scrollRestoration="manual";
    const by=depth-at.current;
    if(by<0)window.history.go(by);
    for(let d=at.current+1;d<=depth;d++)window.history.pushState({depth:d},"");
    at.current=depth;
  },[depth]);
  useEffect(()=>{
    const pop=e=>{
      const to=e.state?.depth||0;
      if(to===at.current)return;   // our own history.go, from an arrow or ✕ in the app
      if(to>at.current){window.history.go(at.current-to);return;}   // Forward: that screen is gone, so stay here
      at.current=to;
      onBack(to===0);
    };
    window.addEventListener("popstate",pop);
    return()=>window.removeEventListener("popstate",pop);
  });
}

// Shown while a Stage's lessons are fetched. The text waits a moment, so a quick fetch is only a blink.
function Fetching({failed,onBack}){
  const ref=useRef(null), [late,setLate]=useState(false);
  useEffect(()=>{const d=ref.current;d.showModal();const t=setTimeout(()=>setLate(true),400);return()=>{clearTimeout(t);d.close();};},[]);
  return <dialog ref={ref} aria-label="Lessons" onCancel={e=>{e.preventDefault();onBack?.();}}
    style={{position:"fixed",inset:0,width:"100%",maxWidth:480,height:"100%",maxHeight:"none",margin:"0 auto",padding:16,border:"none",boxSizing:"border-box",background:C.bg,color:C.text,fontFamily:"inherit"}}>
    <div style={{display:"flex",flexDirection:"column",justifyContent:"center",gap:16,height:"100%"}}>
      <div role="status" style={{fontSize:20,fontWeight:800,lineHeight:1.35,textAlign:"center",minHeight:54}}>{failed?"This lesson isn't on your phone yet. Connect to the internet and try again.":late?(onBack?"Getting this lesson…":"Getting your lessons…"):""}</div>
      {failed&&<button onClick={()=>window.location.reload()} style={bigBtn("primary")}>Try again</button>}
      {onBack&&(failed||late)&&<button onClick={onBack} style={bigBtn("card")}>Back</button>}
    </div>
  </dialog>;
}

// The screens whose minutes count as study.
const TIMED_SCREENS=["moment","words","sound","step","practise","quiz","bandreview"];

export default function App(){
  const [screen,setScreen]=useState("tab");
  const [tab,setTab]=useState("home");   // the tab on show, and where lessons and Settings go back to
  const [trackId,setTrackId]=useState(null);
  const [lessonId,setLessonId]=useState(null);
  // Remedial state is deliberately ephemeral — never persisted, so a reload
  // returns to the parent lesson rather than resuming a half-finished Remedial.
  const [remedialPhrases,setRemedialPhrases]=useState(null);
  const [reviewBand,setReviewBand]=useState(null);
  const [momentId,setMomentId]=useState(null);
  // Captured once when Start is tapped, so the practice before a scene does not reshuffle as answers change stats.
  const [warmup,setWarmup]=useState([]);
  const [wordLessonId,setWordLessonId]=useState(null);
  const [soundLessonId,setSoundLessonId]=useState(null);
  const [step,setStep]=useState(null);   // the pattern, mix, chat or story on screen
  const [practiceFrom,setPracticeFrom]=useState("progress");   // where Practice goes back to
  const [accountFrom,setAccountFrom]=useState("settings");   // and where Account does: Settings or Home
  const [privacyFrom,setPrivacyFrom]=useState("settings");   // and where the privacy notice does
  const [practice,setPractice]=useState([]);   // captured on tap, like `warmup`
  const [runId,setRunId]=useState(0);   // remounts a lesson so it starts afresh
  const [reportPlace,setReportPlace]=useState(null);   // what was on screen when Report was tapped; null = closed
  const quizPlace=useRef(null);   // the question on screen, kept up to date by QuizEngine
  const bareStats=useStats();
  const account=useAccount(bareStats);
  const statsApi=useUsage(bareStats,{moment:momentId,words:wordLessonId,sound:soundLessonId,step:step?.item?.id}[screen]||null,runId);
  const huVoiceAvail=useHuVoiceAvailable();
  // Lessons come Stage by Stage (ADR 0016): at once up to the Stage this learner needs, then quietly the one after it.
  const needed=useMemo(()=>stagesNeeded(statsApi.stats),[statsApi.stats]);
  const [loaded,setLoaded]=useState(stagesLoaded);
  const [fetchFailed,setFetchFailed]=useState(false);   // then the app opens with the Stages it has
  const [waiting,setWaiting]=useState(null);   // the step that was tapped, while its Stage is fetched
  const wanted=useRef(null);   // the same, read when the fetch ends
  const getStages=n=>loadStages(n).then(()=>setLoaded(stagesLoaded()));
  useEffect(()=>{
    if(loaded>needed||loaded===STAGES.length)return;
    const quiet=()=>getStages(needed+1).catch(()=>{}), t=loaded<needed?null:setTimeout(quiet,2000);
    if(loaded<needed)getStages(needed).catch(()=>setFetchFailed(true));
    window.addEventListener("online",quiet);
    return()=>{clearTimeout(t);window.removeEventListener("online",quiet);};
  },[needed,loaded]);
  function stopWaiting(){wanted.current=null;setWaiting(null);}
  const starting=screen==="tab"&&loaded<needed&&!fetchFailed;
  useStudyTime(TIMED_SCREENS.includes(screen)&&!reportPlace&&!waiting,`${screen}.${runId}`,statsApi.addTime);
  // Keeps the sound of this Stage and the next on the phone (ADR 0013). Asked again whenever the phone comes back online.
  const next=nextStep(statsApi.stats), stageAt=next?STAGES.findIndex(x=>x.levels.includes(next.level)):STAGES.length-1;
  useEffect(()=>{
    if(!("serviceWorker" in navigator))return;
    const sound=[stageAt,stageAt+1].filter(i=>i>0&&i<STAGES.length).map(i=>`s${i+1}`);
    const ask=()=>navigator.serviceWorker.ready.then(r=>r.active?.postMessage({sound})).catch(()=>{});
    ask();
    window.addEventListener("online",ask);
    return()=>window.removeEventListener("online",ask);
  },[stageAt]);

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
  function backToTab(){setScreen("tab");window.scrollTo(0,0);}
  function openTab(id){setTab(id);window.scrollTo(0,0);}
  function startMoment(m){setMomentId(m.id);setWarmup(getDueLines(statsApi.stats));setRunId(r=>r+1);setScreen("moment");}
  function openStep({kind,id}){
    const n=stageOf(levelOf(kind,id));
    if(n>stagesLoaded()){
      const ask={kind,id,failed:false};
      wanted.current=ask;setWaiting(ask);
      getStages(n).then(()=>{if(wanted.current===ask){stopWaiting();beginStep(getStep([kind,id]));}},()=>{if(wanted.current===ask)setWaiting({...ask,failed:true});});
      return;
    }
    beginStep(getStep([kind,id]));
  }
  function beginStep(step){
    if(step.kind==="m"){startMoment(step.item);return;}
    if(step.kind==="s"){setSoundLessonId(step.id);setRunId(r=>r+1);setScreen("sound");return;}
    if(step.kind==="w"){setWordLessonId(step.id);setRunId(r=>r+1);setScreen("words");return;}
    setStep(step);setRunId(r=>r+1);setScreen("step");
  }
  function startPractice(from){setPractice(withEnding(getDuePractice(statsApi.stats)));setPracticeFrom(from);setScreen("practise");}
  function openAccount(from){setAccountFrom(from);setScreen("account");window.scrollTo(0,0);}
  function openPrivacy(from){setPrivacyFrom(from);setScreen("privacy");window.scrollTo(0,0);}
  const StepPlayer=step&&{p:PatternPlayer,x:PatternPlayer,c:ChatPlayer,t:StoryPlayer,o:TalkPlayer}[step.kind];
  function reportLesson(){
    setReportPlace([`Word practice lesson ${lesson.id}: ${lesson.title} (${lesson.trackId}, ${lesson.band}.${lesson.seq})${remedialPhrases?", Remedial":""}`,quizPlace.current||"Grammar card"]);
  }
  function openPractice(){setTrackId("bath-time");setScreen("track");}

  // The screen each one goes back to, for the phone's Back button. Anything not listed goes back to the tab it was opened from.
  const parentOf=s=>({soundlist:"progress",practise:practiceFrom,quiz:"track",bandreview:"track",account:accountFrom,privacy:privacyFrom})[s]||"tab";
  const parent=parentOf(screen);
  let depth=reportPlace||waiting?1:0;
  for(let s=screen;s!=="tab";s=parentOf(s))depth++;
  useBackButton(depth,home=>{
    if(waiting){stopWaiting();if(!home)return;}
    if(reportPlace){setReportPlace(null);if(!home)return;}
    if(home||parent==="tab")backToTab();
    else if(parent==="track")backToTrack();
    else setScreen(parent);
  });

  return <div style={{fontFamily:"'Nunito',sans-serif",background:C.bg,color:C.text,minHeight:"100vh",maxWidth:480,margin:"0 auto"}}>

    {starting&&<Fetching/>}
    {waiting&&<Fetching failed={waiting.failed} onBack={stopWaiting}/>}
    {screen==="tab"&&!starting&&tab==="home"&&<HomeScreen statsApi={statsApi} onOpenStep={openStep} onOpenProgress={()=>setScreen("progress")} onOpenSettings={()=>setScreen("settings")} onPractise={()=>startPractice("tab")} onAccount={()=>openAccount("tab")}/>}
    {screen==="tab"&&!starting&&tab==="lessons"&&<LessonsScreen statsApi={statsApi} onOpenStep={openStep} onOpenPractice={openPractice} onOpenSettings={()=>setScreen("settings")}/>}
    {screen==="tab"&&<TabBar tab={tab} onTab={openTab}/>}
    {screen==="moment"&&getMoment(momentId)&&<MomentPlayer key={runId} moment={getMoment(momentId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} warmup={warmup} onDone={backToTab} onExit={backToTab} onAgain={()=>startMoment(getMoment(momentId))} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="words"&&getWordLesson(wordLessonId)&&<WordLessonPlayer key={runId} lesson={getWordLesson(wordLessonId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToTab} onExit={backToTab} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="sound"&&getSoundLesson(soundLessonId)&&<SoundLessonPlayer key={runId} lesson={getSoundLesson(soundLessonId)} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToTab} onExit={backToTab} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="step"&&step&&<StepPlayer key={runId} kind={step.kind} item={step.item} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={backToTab} onExit={backToTab} onNext={openStep} onReport={setReportPlace}/>}
    {screen==="soundlist"&&<SoundsScreen onBack={()=>setScreen("progress")}/>}
    {screen==="progress"&&<ProgressScreen statsApi={statsApi} onBack={backToTab} onPractise={()=>startPractice("progress")} onOpenSounds={()=>setScreen("soundlist")}/>}
    {screen==="practise"&&<PracticeSession items={practice} statsApi={statsApi} huVoiceAvail={huVoiceAvail} onDone={()=>setScreen(practiceFrom)} onExit={()=>setScreen(practiceFrom)} onReport={setReportPlace}/>}
    {screen==="settings"&&<SettingsScreen statsApi={statsApi} huVoiceAvail={huVoiceAvail} account={account} onBack={backToTab} onReport={()=>setReportPlace(["Opened from Settings"])} onAccount={()=>openAccount("settings")} onPrivacy={()=>openPrivacy("settings")}/>}
    {screen==="account"&&<AccountScreen account={account} statsApi={statsApi} onBack={()=>accountFrom==="tab"?backToTab():setScreen(accountFrom)} onPrivacy={()=>openPrivacy("account")}/>}
    {screen==="privacy"&&<PrivacyScreen onBack={()=>setScreen(privacyFrom)}/>}
    {screen==="track"&&activeTrack&&<TrackDetail track={activeTrack} statsApi={statsApi} onOpenLesson={openLesson} onBack={backToTab}/>}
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
    {reportPlace&&<ReportSheet place={reportPlace} statsApi={statsApi} account={account} onClose={()=>setReportPlace(null)}/>}
  </div>;
}

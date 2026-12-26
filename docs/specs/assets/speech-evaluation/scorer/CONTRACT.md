# Contract between the engine and the test set
Root: /tmp/claude-0/s/693879099353/scratchpad/scorer
Phones: exactly the IPA symbols in dl/mfa_ac_v2/x/acoustic_model/meta.yaml (short a = "ɑ", long á = "aː", e = "ɛ", é = "eː").

lexicon.json (written first, by the test set job): one entry per parent line of speech/exp/lines.json
 { "scene":"bath-in","id":"come","hu":"Gyere a kádba!",
   "words":[ {"text":"Gyere","variants":[["ɟ","ɛ","r","ɛ"]]}, ... ] }
 variants = every pronunciation a careful or a fast native would use (voicing assimilation such as "Vedd fel",
 "Fogd meg", "ágyba"; long and short consonants; "egyszer"; linking). First variant = most usual.
 Sounds that merge across two words are written as variants of the words concerned.

testset/manifest.json: list of
 { "path":"wav/xxx.wav" (16 kHz mono 16-bit, relative to testset/), "scene","id" (line shown), "voice","split":"tune"|"test",
   "kind":"correct"|"error"|"wrongline"|"missingword"|"nonspeech", "cond":"clean"|"phone",
   "error": null | {"word":2,"phone":1,"from":"aː","to":"ɑ","type":"vowel_length|vowel_quality|consonant|gemination|stress"} }
 word and phone are 0-based positions in the first variant.

engine/scorer.mjs (plain JavaScript, no packages, runs in a browser and in node, no file access):
 export function loadModel(arrayBuffer) -> model
 export function score(model, pcm /*Float32Array 16 kHz*/, line /*lexicon entry*/) ->
  { speech:boolean, ms, words:[{ text, start, end, llr, phones:[{ p, start, end, gop, best /*most likely phone here*/, alt:{phone:score}, dur }] }] }
 gop: higher is better, 0 = the expected phone is also the best one. start and end in seconds.
engine/model.bin: the packed acoustic model.

# judge.mjs (written by the main session from the measurements; the app imports it)
 export function judgeSpeech(result /*score() output*/, line /*lexicon entry*/, clip /*score() output of the app's own clip*/) ->
  { status: "unheard" }                              // silence, noise, taps, or another line altogether
  { status: "missing", word: 2 }                     // one word was not heard (0-based)
  { status: "hint", word: 2, phone: 1, from: "aː", to: "ɑ" }   // one sound, the most certain one
  { status: "clear" }                                // nothing to point at. NOT a mark of quality

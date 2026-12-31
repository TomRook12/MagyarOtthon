// Stage 2, "Asking and answering". Data only. Schemas: docs/app-map.md, section C4. Rules T1 to T8: docs/specs/path-to-b2.md.
export const STAGE={id:"stage-2",title:"Asking and answering",can:"Ask what someone wants, and say what you'd like yourself"};

// `audio` is the clip folder. `form` names the word this is another form of: crediting one credits both.
// `unless` is a pattern: where that pattern is found, the same spelling is a different word.
export const WORDS=[
  {id:"alma",hu:"alma",pr:"OL-mo",en:"apple"},
  {id:"tej",hu:"tej",pr:"tey",en:"milk"},
  {id:"sajt",hu:"sajt",pr:"shoyt",en:"cheese"},
  {id:"kenyer",hu:"kenyér",pr:"KE-nyér",en:"bread"},
  {id:"kersz",hu:"kérsz",pr:"kérs",en:"do you want some",form:"kerek"},
  {id:"macit",hu:"macit",pr:"MO-tsit",en:"teddy (with -t)",form:"maci"},
  {id:"sajtot",hu:"sajtot",pr:"SHOY-tot",en:"cheese (with -t)",form:"sajt"},
  {id:"tejet",hu:"tejet",pr:"TE-yet",en:"milk (with -t)",form:"tej"},
  {id:"levest",hu:"levest",pr:"LE-vesht",en:"soup (with -t)",form:"leves"},
  {id:"almat",hu:"almát",pr:"OL-mát",en:"apple (with -t)",form:"alma"},
  {id:"cicat",hu:"cicát",pr:"TSI-tsát",en:"cat (with -t)",form:"cica"},
  {id:"or",hu:"vagy",pr:"vody",en:"or",only:"this-or-that"},
].map(w=>({...w,audio:"s2"}));

// Everything the learner says in this Stage. `act`: tell (a command), ask, or say (an answer or a statement).
// `accept`: other word orders that are just as right. `clip` reuses [audio folder, line]. `review`: only met in Practice.
export const SENTENCES=[
  {id:"milk-here",act:"say",hu:"Itt a tej!",pr:"itt o tey",en:"Here's the milk!"},
  {id:"cheese-where",act:"ask",hu:"Hol a sajt?",pr:"hol o shoyt",en:"Where's the cheese?"},
  {id:"bread-good",act:"say",hu:"Jó a kenyér!",pr:"yó o KE-nyér",en:"The bread's good!",accept:["a kenyér jó"]},
  {id:"milk-none",act:"say",hu:"Nincs tej!",pr:"ninch tey",en:"There's no milk!"},

  {id:"more-q",act:"ask",hu:"Kérsz még?",pr:"kérs még",en:"Do you want some more?"},
  {id:"more-yes",act:"say",hu:"Igen, kérek még!",pr:"I-gen, KÉ-rek még",en:"Yes, I'd like some more!"},
  {id:"want-no",act:"say",hu:"Nem kérek!",pr:"nem KÉ-rek",en:"I don't want any!"},
  {id:"eat-q",act:"ask",hu:"Kérsz enni?",pr:"kérs EN-ni",en:"Do you want something to eat?",accept:["enni kérsz"]},
  {id:"more-maci",act:"ask",hu:"Kérsz még, maci?",pr:"kérs még, MO-tsi",en:"Do you want some more, teddy?",accept:["maci kérsz még"]},

  {id:"taste",act:"tell",hu:"Kóstold meg!",pr:"KÓSH-told meg",en:"Taste it!",clip:["dinner","taste"]},
  {id:"eat-more",act:"tell",hu:"Egyél még!",pr:"E-dyél még",en:"Eat some more!",clip:["dinner","more"]},
  {id:"taste-bread",act:"tell",hu:"Kóstold meg, jó a kenyér!",pr:"KÓSH-told meg, yó o KE-nyér",en:"Taste it, the bread's good!",accept:["jó a kenyér kóstold meg"]},
  {id:"hand",act:"tell",hu:"Fogd meg a kezem!",pr:"fogd meg o KE-zem",en:"Hold my hand!",clip:["park","hand"]},
  {id:"once-more",act:"say",hu:"Még egyszer!",pr:"még ETY-ser",en:"Once more!"},

  {id:"cheese-want",act:"say",hu:"Kérek sajtot!",pr:"KÉ-rek SHOY-tot",en:"I'd like some cheese!",accept:["sajtot kérek"]},
  {id:"milk-q",act:"ask",hu:"Kérsz tejet?",pr:"kérs TE-yet",en:"Do you want some milk?",accept:["tejet kérsz"]},
  {id:"teddy-see",act:"say",hu:"Látom a macit!",pr:"LÁ-tom o MO-tsit",en:"I can see the teddy!",accept:["a macit látom"]},
  {id:"soup-no",act:"say",hu:"Nem kérek levest!",pr:"nem KÉ-rek LE-vesht",en:"I don't want any soup!",accept:["levest nem kérek"]},
  {id:"apple-want",act:"say",hu:"Kérek almát!",pr:"KÉ-rek OL-mát",en:"I'd like some apple!",accept:["almát kérek"]},
  {id:"cat-lost",act:"say",hu:"Nem találom a cicát!",pr:"nem TO-lá-lom o TSI-tsát",en:"I can't find the cat!",accept:["a cicát nem találom"]},

  {id:"soup-more",act:"ask",hu:"Kérsz még levest?",pr:"kérs még LE-vesht",en:"Do you want some more soup?",accept:["kérsz levest még","levest kérsz még"]},
  {id:"apple-more",act:"say",hu:"Igen, kérek még almát!",pr:"I-gen, KÉ-rek még OL-mát",en:"Yes, I'd like some more apple!",accept:["igen kérek almát még"]},
  {id:"milk-more",act:"ask",hu:"Kérsz még tejet?",pr:"kérs még TE-yet",en:"Do you want some more milk?",accept:["kérsz tejet még","tejet kérsz még"]},
  {id:"taste-cheese",act:"tell",hu:"Kóstold meg a sajtot!",pr:"KÓSH-told meg o SHOY-tot",en:"Taste the cheese!",accept:["a sajtot kóstold meg"]},
  {id:"cheese-more",act:"say",hu:"Jó a sajt, kérek még!",pr:"yó o shoyt, KÉ-rek még",en:"The cheese is good, I'd like some more!",accept:["a sajt jó kérek még"]},
  {id:"milk-lost",act:"say",hu:"Nem látom a tejet!",pr:"nem LÁ-tom o TE-yet",en:"I can't see the milk!",accept:["a tejet nem látom"]},

  {id:"bread-here",act:"say",hu:"Itt a kenyér!",pr:"itt o KE-nyér",en:"Here's the bread!"},
  {id:"cheese-q",act:"ask",hu:"Kérsz sajtot?",pr:"kérs SHOY-tot",en:"Do you want some cheese?",accept:["sajtot kérsz"]},
  {id:"apple-q",act:"ask",hu:"Kérsz almát?",pr:"kérs OL-mát",en:"Do you want some apple?",accept:["almát kérsz"]},
  {id:"apple-here",act:"say",hu:"Itt az alma!",pr:"itt oz OL-mo",en:"Here's the apple!"},
  {id:"apple-none",act:"say",hu:"Nincs alma!",pr:"ninch OL-mo",en:"There's no apple!"},
  {id:"milk-yes",act:"say",hu:"Igen, itt a tej!",pr:"I-gen, itt o tey",en:"Yes, here's the milk!"},
  {id:"want-yes",act:"say",hu:"Igen, kérek!",pr:"I-gen, KÉ-rek",en:"Yes, please!"},
  {id:"well-done",act:"say",hu:"Ügyes vagy!",pr:"Ü-dyesh vody",en:"Well done!",clip:["dinner","praise"]},

  {id:"cheese-or",act:"ask",hu:"Sajtot vagy almát?",pr:"SHOY-tot vody OL-mát",en:"Cheese or apple?",accept:["almát vagy sajtot"]},
  {id:"yes-or-no",act:"ask",hu:"Igen vagy nem?",pr:"I-gen vody nem",en:"Yes or no?"},
  {id:"milk-or-soup",act:"ask",hu:"Kérsz tejet vagy levest?",pr:"kérs TE-yet vody LE-vesht",en:"Do you want milk or soup?",accept:["tejet kérsz vagy levest","tejet vagy levest kérsz","kérsz levest vagy tejet"]},
  {id:"teddy-or-cat",act:"ask",hu:"Macit vagy cicát?",pr:"MO-tsit vody TSI-tsát",en:"The teddy or the cat?",accept:["cicát vagy macit"]},
  {id:"there-you-are",act:"say",hu:"Itt vagy!",pr:"itt vody",en:"There you are!",clip:["words","p-hide-words-2"]},

  {id:"want-teddy-or-cat",act:"ask",hu:"Kérsz macit vagy cicát?",pr:"kérs MO-tsit vody TSI-tsát",en:"Do you want a teddy or a cat?",accept:["macit kérsz vagy cicát","macit vagy cicát kérsz","kérsz cicát vagy macit"]},
  {id:"teddy-lost",act:"say",hu:"Nem találom a macit!",pr:"nem TO-lá-lom o MO-tsit",en:"I can't find the teddy!",accept:["a macit nem találom"]},
  {id:"teddy-hold",act:"tell",hu:"Fogd meg a macit!",pr:"fogd meg o MO-tsit",en:"Hold the teddy!",accept:["a macit fogd meg"]},
  {id:"once-then-bed",act:"say",hu:"Még egyszer, aztán az ágyba!",pr:"még ETY-ser, OS-tán oz ÁDY-bo",en:"Once more, then into bed!"},

  // Met only in Practice: Stage 1 words in sentences the learner has not seen before.
  {id:"r-bag",act:"say",review:true,hu:"Látom a táskád!",pr:"LÁ-tom o TÁSH-kád",en:"I can see your bag!"},
  {id:"r-pencil",act:"say",review:true,hu:"Itt a ceruzám!",pr:"itt o TSE-ru-zám",en:"Here's my pencil!"},
  {id:"r-not-home",act:"say",review:true,hu:"Nem megyek haza!",pr:"nem ME-dyek HO-zo",en:"I'm not going home!"},
  {id:"r-tired",act:"ask",review:true,hu:"Fáradt vagy?",pr:"FÁ-rott vody",en:"Are you tired?"},
  {id:"r-soup-warm",act:"ask",review:true,hu:"Meleg a leves?",pr:"ME-leg o LE-vesh",en:"Is the soup warm?"},
  {id:"r-coat",act:"say",review:true,hu:"De szép a kabátod!",pr:"de sép o KO-bá-tod",en:"How lovely your coat is!"},
  {id:"r-no-cat",act:"say",review:true,hu:"Nincs itt a cica!",pr:"ninch itt o TSI-tso",en:"The cat isn't here!"},
  {id:"r-home",act:"say",review:true,hu:"Megyünk haza, jó?",pr:"ME-dyünk HO-zo, yó",en:"We're going home, all right?"},
  {id:"r-soup-eat",act:"tell",review:true,hu:"Egyél még levest!",pr:"E-dyél még LE-vesht",en:"Eat some more soup!"},
  {id:"r-eyes",act:"tell",review:true,hu:"Csukd be a szemed, maci!",pr:"chugd be o SE-med, MO-tsi",en:"Close your eyes, teddy!"},
  {id:"r-trousers",act:"ask",review:true,hu:"Hol a nadrágod?",pr:"hol o NOD-rá-god",en:"Where are your trousers?"},
  {id:"r-shoes",act:"tell",review:true,hu:"Itt a cipőd, vedd fel!",pr:"itt o TSI-pőd, vedd fel",en:"Here are your shoes, put them on!"},
  {id:"r-not-eat",act:"say",review:true,hu:"Nem akarok enni!",pr:"nem O-ko-rok EN-ni",en:"I don't want to eat!"},
  {id:"r-duck",act:"tell",review:true,hu:"Itt a kacsa, fogd meg!",pr:"itt o KO-cho, fogd meg",en:"Here's the duck, hold it!"},
].map(s=>({...s,id:`s2-${s.id}`,audio:"s2"}));
const S=(...ids)=>ids.map(id=>SENTENCES.find(s=>s.id===`s2-${id}`)||{id:`s2-${id}`,missing:true});

export const WORD_LESSONS=[
  { id:"table-words", title:"On the table", sub:"Four things to offer someone", words:["alma","tej","sajt","kenyer"],
    phrases:S("milk-here","apple-here","cheese-where","bread-good","milk-none") },
];

// One new pattern, only known words. `forms` are the word forms it brings in. `find` spots the pattern in any sentence.
// `idea` is what it does, with `pairs` to show it. `meet` is heard first, then `gaps` and `make` ask for it.
// A gap is [sentence, missing word, wrong choices].
export const PATTERNS=[
  { id:"do-you-want", title:"Do you want some?", sub:"From I'd like to do you want", topic:"table", picture:"dinner", frame:"taste", forms:["kersz"], find:/(^|\s)kérsz(?=\s|$|[?!.,])/i,
    idea:"You know kérek, I'd like some. Swap the ending for -sz and you're asking the other person.",
    pairs:[["kérek","kérsz"]],
    meet:S("more-q","more-yes","want-no"),
    gaps:[["s2-more-q","Kérsz",["Kérek"]],["s2-more-yes","kérek",["kérsz"]],["s2-eat-q","Kérsz",["Kérek"]]],
    make:S("more-q","more-yes","eat-q","more-maci") },
  { id:"thing-you-want", title:"The thing you want", sub:"A small -t with a big job", topic:"table", picture:"bed-in", frame:"teddy", forms:["macit","sajtot","tejet","levest","almat","cicat"],
    find:/(^|\s)(macit|sajtot|tejet|levest|almát|cicát)(?=\s|$|[?!.,])/i,
    idea:"The thing you want, see or look for takes a -t. Sometimes a vowel slips in first: sajt, sajtot. An -a at the end becomes -á: alma, almát.",
    pairs:[["maci","macit"],["sajt","sajtot"],["tej","tejet"],["leves","levest"],["alma","almát"],["cica","cicát"]],
    meet:S("cheese-want","milk-q","teddy-see"),
    gaps:[["s2-cheese-want","sajtot",["sajt"]],["s2-milk-here","tej",["tejet"]],["s2-teddy-see","macit",["maci"]],["s2-apple-want","almát",["alma"]]],
    make:S("milk-q","soup-no","apple-want","cat-lost") },
  { id:"this-or-that", title:"This or that?", sub:"The other vagy", topic:"table", picture:"market", frame:"choose", forms:["or"], find:/[^\s.!?] vagy [^\s]/i,
    idea:"You know vagy as you are. Between two things, the very same word means or.",
    pairs:[["Itt vagy!","Igen vagy nem?"]],
    meet:S("yes-or-no","cheese-or","milk-or-soup"),
    gaps:[["s2-yes-or-no","vagy",["még"]],["s2-milk-or-soup","vagy",["aztán"]]],
    hear:S("there-you-are","yes-or-no"),
    make:S("yes-or-no","teddy-or-cat","milk-or-soup") },
];

// Nothing new: known words and patterns meet in new company.
export const MIXES=[
  { id:"meg-or-more", title:"Még or meg?", sub:"Two small words that sound alike", topic:"table", picture:"dinner", frame:"seated",
    note:"Még has a long é: more, still. Meg is short, and goes with doing a thing properly.",
    use:S("taste","eat-more","more-q","taste-bread","hand","once-more"),
    gaps:[["s2-taste","meg",["még"]],["s2-eat-more","még",["meg"]],["s2-more-q","még",["meg"]],["s2-hand","meg",["még"]]] },
  { id:"some-more", title:"Some more", sub:"Offering seconds, and asking for them", topic:"table", picture:"dinner", frame:"empty",
    use:S("soup-more","apple-more","milk-more","taste-cheese","cheese-more","milk-lost"),
    gaps:[["s2-taste-cheese","sajtot",["sajt"]],["s2-cheese-more","sajt",["sajtot"]],["s2-milk-lost","tejet",["tej"]]] },
  { id:"bed-again", title:"Bedtime again", sub:"Old friends, new sentences", topic:"bed", picture:"bed-in", frame:"tucked",
    use:S("want-teddy-or-cat","teddy-lost","teddy-hold","once-then-bed","there-you-are","yes-or-no"),
    gaps:[["s2-teddy-lost","macit",["maci"]],["s2-want-teddy-or-cat","vagy",["még"]],["s2-teddy-hold","meg",["még"]]] },
];

// The other person speaks, you choose what you want to say, then build it. What you say decides what comes next.
// `next` is an index into `turns`; `end` finishes. `tonight` are the lines offered to say at home.
export const CHATS=[
  { id:"breakfast", audio:"s2", title:"Breakfast", sub:"They ask. You answer.", topic:"table", picture:"breakfast", intro:"Morning. Someone's hungry, and in charge.",
    lines:[
      {id:"c-milk",who:"child",hu:"Kérek tejet!",pr:"KÉ-rek TE-yet",en:"I'd like some milk!"},
      {id:"c-found",who:"child",hu:"Itt a tej!",pr:"itt o tey",en:"Here's the milk!"},
      {id:"c-more",who:"child",hu:"Kérek még!",pr:"KÉ-rek még",en:"I'd like some more!"},
      {id:"c-no",who:"child",hu:"Nem kérek!",pr:"nem KÉ-rek",en:"I don't want any!"},
      {id:"c-good",who:"child",hu:"Jó! Kérek még!",pr:"yó, KÉ-rek még",en:"It's good! I'd like some more!"},
      {id:"c-apple",who:"child",hu:"Igen, kérek almát!",pr:"I-gen, KÉ-rek OL-mát",en:"Yes, I'd like some apple!"},
      {id:"c-offer",who:"child",hu:"Kérsz sajtot?",pr:"kérs SHOY-tot",en:"Do you want some cheese?"},
    ],
    turns:[
      {says:"c-milk",frame:"hungry",replies:[{s:"s2-milk-here",frame:"milk",next:2,note:"Half of it goes down in one go."},{s:"s2-milk-none",frame:"hungry",next:1,note:"They look at the glass. They look at you."}]},
      {says:"c-found",frame:"milk",replies:[{s:"s2-milk-yes",frame:"milk",next:2,note:"So it is. They drink it, watching you."},{s:"s2-well-done",frame:"milk",next:2,note:"They take a bow, and then a big gulp."}]},
      {says:"c-more",frame:"milk",replies:[{s:"s2-cheese-q",frame:"hungry",next:3,note:"They hadn't thought of cheese."},{s:"s2-bread-here",frame:"hungry",next:3,note:"That isn't milk. They were clear about the milk."}]},
      {says:"c-no",frame:"cross",replies:[{s:"s2-taste",frame:"cheese",next:4,note:"One tiny corner goes in."},{s:"s2-apple-q",frame:"hungry",next:5,note:"A long think."}]},
      {says:"c-good",frame:"cheese",replies:[{s:"s2-eat-more",frame:"cheese",next:6,note:"No need to say it twice."},{s:"s2-well-done",frame:"cheese",next:6,note:"They knew that already."}]},
      {says:"c-apple",frame:"hungry",replies:[{s:"s2-apple-here",frame:"apple",next:6,note:"Crunch."},{s:"s2-apple-none",frame:"cross",next:6,note:"You did offer. They'll remember this."}]},
      {says:"c-offer",frame:"cheese",replies:[{s:"s2-want-yes",frame:"cheese",end:true,note:"They hand you a piece. It has a bite in it."},{s:"s2-want-no",frame:"cheese",end:true,note:"Good. More for them."}]},
    ],
    tonight:["s2-cheese-q","s2-apple-q","s2-milk-here","s2-taste"] },
];

// Listen first, answer after. Only known words.
export const STORIES=[
  { id:"cat-breakfast", audio:"s2", title:"The cat's breakfast", sub:"Listen, then see what you caught", topic:"cat", picture:"cat-breakfast",
    lines:[
      {id:"t-1",who:"parent",frame:"guest",hu:"Itt a cica!",pr:"itt o TSI-tso",en:"Here's the cat!"},
      {id:"t-2",who:"parent",frame:"offer",hu:"Kérsz tejet, cica?",pr:"kérs TE-yet, TSI-tso",en:"Do you want some milk, cat?"},
      {id:"t-3",who:"child",name:"The cat",frame:"offer",hu:"Nem kérek!",pr:"nem KÉ-rek",en:"I don't want any!"},
      {id:"t-4",who:"parent",frame:"choose",hu:"Kérsz almát vagy levest?",pr:"kérs OL-mát vody LE-vesht",en:"Do you want apple or soup?"},
      {id:"t-5",who:"child",name:"The cat",frame:"choose",hu:"Nem kérek levest!",pr:"nem KÉ-rek LE-vesht",en:"I don't want any soup!"},
      {id:"t-6",who:"parent",frame:"gone",hu:"Hol a sajt? Nem találom!",pr:"hol o shoyt, nem TO-lá-lom",en:"Where's the cheese? I can't find it!"},
      {id:"t-7",who:"child",name:"The cat",frame:"thief",hu:"Jó a sajt! Kérek még!",pr:"yó o shoyt, KÉ-rek még",en:"The cheese is good! I'd like some more!"},
    ],
    ask:[
      {q:"What is the cat offered first?",right:"Milk",wrong:["Cheese","Soup"]},
      {q:"What goes missing?",right:"The cheese",wrong:["The cat","The milk"]},
      {q:"Who had it?",right:"The cat",wrong:["The teddy","You"]},
    ] },
];

// An idea and its route. `at` is where Stage 2 uses it, in path order. `next` is what the following Stage does with it.
export const THREADS=[
  {id:"more",hu:"még",en:"more, still, yet",find:/(^|\s)még(?=\s|$|[?!.,])/i,at:[["w","come-on"],["m","dinner"],["p","do-you-want"],["x","meg-or-more"],["x","some-more"],["c","breakfast"],["x","bed-again"]],next:{stage:3,hu:"Még nem vagyok kész."}},
  {id:"finish",hu:"meg",en:"doing a thing properly",find:/(^|\s)meg(?=\s|$|[?!.,])/i,at:[["m","dinner"],["m","park-home"],["x","meg-or-more"],["x","some-more"],["x","bed-again"]],next:{stage:3,hu:"Megmostad a kezed?"}},
  {id:"want",hu:"kérek, kérsz",en:"asking and offering",find:/(^|\s)kér(ek|sz)(?=\s|$|[?!.,])/i,at:[["w","dinner-words"],["p","do-you-want"],["p","thing-you-want"],["x","some-more"],["c","breakfast"],["p","this-or-that"],["t","cat-breakfast"],["x","bed-again"]],next:{stage:3,hu:"Kérem a tejet!"}},
  {id:"object",hu:"-t",en:"the thing you want, see or look for",find:/(^|\s)(macit|sajtot|tejet|levest|almát|cicát)(?=\s|$|[?!.,])/i,at:[["p","thing-you-want"],["x","some-more"],["c","breakfast"],["p","this-or-that"],["t","cat-breakfast"],["x","bed-again"]],next:{stage:3,hu:"Megettem az almát."}},
  {id:"or",hu:"vagy",en:"or",find:/[^\s.!?] vagy [^\s]/i,at:[["p","this-or-that"],["t","cat-breakfast"],["x","bed-again"]],next:{stage:3,hu:"Ma vagy holnap?"}},
];

export const LEVELS=[
  { id:"some-more", title:"Do you want some more?", sub:"Offering, answering, choosing",
    steps:[["w","table-words"],["p","do-you-want"],["x","meg-or-more"],["p","thing-you-want"],["x","some-more"],["c","breakfast"],["p","this-or-that"],["t","cat-breakfast"],["x","bed-again"]] },
];

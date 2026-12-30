// What each taught ending means, for "What does the ending do?". One entry per ending: the pattern that teaches
// it (`by`), how it looks at the end of a word, its meaning, and `not`: the group whose meanings would also be
// right, so they are never offered together (`also` adds more such groups). An ending with no entry is never asked about.
const NOUN=[
  {by:"thing-you-want",  end:/t$/,          says:"It's the thing you want, eat or see",not:"thing"},
  {by:"my-your",         end:/m$/,          says:"It's mine",                          not:"mine"},
  {by:"my-your",         end:/d$/,          says:"It's yours",                         not:"yours"},
  {by:"his-her",         end:/(ja|je|a|e)$/,says:"It's his or hers",                   not:"his"},
  {by:"more-than-one",   end:/k$/,          says:"There's more than one",              not:"many"},
  {by:"at-eight",        end:/kor$/,        says:"At that time",                       not:"time"},
  {by:"in-the-box",      end:/b[ae]n$/,     says:"In it",                              not:"in"},
  {by:"on-the-table",    end:/(on|en|ön|n)$/,says:"On it",                             not:"on"},
  {by:"into",            end:/b[ae]$/,      says:"Into it",                            not:"into"},
  {by:"into",            end:/r[ae]$/,      says:"Onto it",                            not:"onto"},
  {by:"out-of",          end:/b[óő]l$/,     says:"Out of it",                          not:"out"},
  {by:"out-of",          end:/r[óő]l$/,     says:"Off it",                             not:"off"},
  {by:"to-and-from-people",end:/h[oeö]z$/,  says:"Over to them, or up to it",          not:"to"},
  {by:"to-and-from-people",end:/t[óő]l$/,   says:"Away from them",                     not:"from"},
  {by:"did-they-tell",   end:/nk$/,         says:"It's ours",                          not:"ours"},
  {by:"did-they-tell",   end:/t[oeö]k$/,    says:"It belongs to all of you",           not:"yours"},
  {by:"did-they-tell",   end:/[uü]k$/,      says:"It's theirs",                        not:"theirs"},
  {by:"with-by",         end:/[ae]l$/, says:"With it, or by it", not:"with"},
  {by:"go-and-fetch",    end:/ért$/,        says:"To get it, or for it",               not:"for"},
  {by:"at-someones",     end:/n[áé]l$/,     says:"Right by it, or at their place",     not:"at"},
  {by:"for-me",          end:/n[ae]k$/,     says:"To them, or for them",               not:"to"},
  {by:"bigger",          end:/bb$/,         says:"More so than something else",        not:"more"},
  {by:"until-from",      end:/t[óő]l$/,     says:"Starting from then or there",        not:"from"},
  {by:"about-it",        end:/r[óő]l$/,     says:"About it",                           not:"off"},
  {by:"our-your",        end:/nk$/,         says:"It's ours",                          not:"ours"},
  {by:"our-your",        end:/t[oeö]k$/,    says:"It belongs to all of you",           not:"yours"},
  {by:"our-your",        end:/[uü]k$/,      says:"It's theirs",                        not:"theirs"},
  {by:"my-things",       end:/im$/,         says:"I have more than one of them",       not:"mine"},
  {by:"my-things",       end:/id$/,         says:"You have more than one of them",     not:"yours"},
  {by:"for-the-purpose", end:/r[ae]$/,      says:"What it's for, or when it's for",    not:"for"},
  {by:"glad-of",         end:/n[ae]k$/,     says:"It's the thing you're pleased about",not:"to"},
  {by:"until-from",      end:/ig$/,         says:"Up to then or there, and no further",not:"until"},
  {by:"many-things",     end:/[kai][ae]t$/, says:"More than one, and you want, eat or see them",not:"many",also:["thing"]},
  {by:"many-things",     end:/k$/,          says:"There's more than one",              not:"many"},
  {by:"tens",            end:/v[ae]n$/,     says:"Ten times as many",                  not:"tens"},
  {by:"since-when",      end:/(ja|je|a|e)$/,says:"For that long, and still going",     not:"since",also:["his"]},
  {by:"towards-me",      end:/[ae]m$/,      says:"It adds \"me\"",                         not:"by-me",also:["mine"]},
  {by:"towards-me",      end:/[aeö]d$/,     says:"It adds \"you\"",                      not:"by-you",also:["yours"]},
  {by:"instead-of",      end:/[aeö]d$/,     says:"It adds \"you\"",                    not:"by-you",also:["yours"]},
  {by:"towards-me",      end:/nk$/,         says:"It adds \"us\"",                       not:"by-us",also:["ours"]},
  {by:"towards-me",      end:/[ae]$/,       says:"It adds \"him\", \"her\" or \"it\"",             not:"by-him",also:["his"]},
];
const VERB=[
  {by:"i-do-you-do",     end:/(ok|ek|ök)$/, says:"I do it",                            not:"i"},
  {by:"i-do-you-do",     end:/sz$/,         says:"You do it",                          not:"you"},
  {by:"after-a-hiss",    end:/(ol|el|öl)$/, says:"You do it",                          not:"you"},
  {by:"a-or-the",        end:/(om|em|öm)$/, says:"I do it",                            not:"i"},
  {by:"a-or-the",        end:/(od|ed|öd)$/, says:"You do it",                          not:"you"},
  {by:"past-i",          end:/t[ae]m$/,     says:"I did it",                           not:"i-did"},
  {by:"past-you",        end:/t[áé]l$/,     says:"You did it",                         not:"you-did"},
  {by:"done-it",         end:/t[ae]d$/,     says:"You did it",                         not:"you-did"},
  {by:"past-they-did",   end:/tt?$/,        says:"He or she did it",                   not:"they-did"},
  {by:"the-one-i-did",   end:/t[ae]$/,      says:"He or she did it",                   not:"they-did"},
  {by:"want-to",         end:/ni$/,         says:"To do it",                           not:"to-do"},
  {by:"we-do",           end:/[uü]nk$/,     says:"We do it",                           not:"we"},
  {by:"they-do",         end:/n[ae]k$/,     says:"They do it",                         not:"they"},
  {by:"we-did",          end:/t[uü]nk$/,    says:"We did it",                          not:"we-did"},
  {by:"we-did",          end:/t[ae]k$/,     says:"They did it",                        not:"they-did"},
  {by:"lets-do-it",      end:/[uü]nk$/,     says:"Let's do it",                        not:"we"},
  {by:"i-you-love",      end:/l[ae]k$/,     says:"I do it to you",                     not:"i"},
  {by:"we-do-the-one",   end:/[uü]k$/,      says:"We do it",                           not:"we"},
  {by:"i-would-like",    end:/n[ée][km]$/,  says:"I would do it",                      not:"i-would"},
  {by:"you-would",       end:/n[áé]l$/,     says:"You would do it",                    not:"you-would"},
  {by:"you-would",       end:/n[ae]$/,      says:"He or she would do it",              not:"they-would"},
  {by:"if-i-were",       end:/n[ée]k$/,     says:"I would be",                         not:"i-would"},
  {by:"if-i-were",       end:/n[áé]l$/,     says:"You would be",                       not:"you-would"},
  {by:"if-i-were",       end:/n[ae]$/,      says:"He, she or it would be",             not:"they-would"},
  {by:"could-you",       end:/n[ae]$/,      says:"Would you do it, said politely",     not:"they-would"},
  {by:"want-you-to",     end:/[oeö]n$/,     says:"What he or she should do",           not:"should"},
  {by:"politely-telling",end:/[oeö]n$/,     says:"Please do it, said politely",        not:"should"},
  {by:"dont-do-it",      end:/[jls]$/,      says:"It tells you to do it, or not to",   not:"should"},
  {by:"i-must-go",       end:/n[eoö]m$/,    says:"For me to do it",                    not:"for-me-to",also:["to-do"]},
  {by:"i-must-go",       end:/n[eoö]d$/,    says:"For you to do it",                   not:"for-you-to",also:["to-do"]},
  {by:"i-must-go",       end:/n[uü]nk$/,    says:"For us to do it",                    not:"for-us-to",also:["to-do"]},
  {by:"may-i",           end:/h[ae](to|te)[km]$/,says:"I may or can do it",            not:"i-may"},
  {by:"may-i",           end:/h[ae](tsz|to[dl]|te[dl])$/,says:"You may or can do it",  not:"you-may"},
  {by:"may-i",           end:/h[ae]t[uü]nk$/,says:"We may or can do it",               not:"we-may"},
  {by:"may-i",           end:/h[ae]t$/,     says:"He or she may or can do it",         not:"they-may"},
  {by:"let-him",         end:/[aeá][km]$/,  says:"I should do it, or shall I?",        not:"should"},
  {by:"let-him",         end:/([aeo]n|j[ae])$/,says:"He or she should do it",          not:"should"},
  {by:"so-that",         end:/[aeo]n$/,     says:"So that he or she does it",          not:"should"},
  {by:"so-that",         end:/(d|ss|zz)$/,  says:"So that you do it, or so you don't",        not:"should"},
];
// Days and streets take the "on" ending without being on top of anything. The others here wear two endings, or an odd meaning.
const SKIP=["hétfőn","kedden","szerdán","csütörtökön","pénteken","szombaton","vasárnap","hétvégén","utcán","játszótéren","reggelt","egymástól","voltál","barátodhoz","hétvégének","napnak","barátodnak","gyerekekért","térdemre","ujjamon","egymással","piacon","téren","mennyibe","napot","percet"];

const short=t=>t.replaceAll("á","a").replaceAll("é","e");   // kutya keeps its place in kutyát
// The ending on a word: where it starts, what it means, and the meanings that would be wrong. Null if there is none to ask about.
// It starts where the plain word stops (haj-a, könyv-et), or where the ending does if the word changes shape.
export function endingOf(hu,by,base){
  if(SKIP.includes(hu))return null;
  for(const family of [NOUN,VERB]){
    const e=family.find(x=>x.by===by&&x.end.test(hu));
    if(e)return{at:short(hu).startsWith(short(base))&&base.length<hu.length?base.length:hu.search(e.end),says:e.says,wrong:[...new Set(family.filter(x=>x.not!==e.not&&!e.also?.includes(x.not)&&!x.also?.includes(e.not)).map(x=>x.says))]};
  }
  return null;
}

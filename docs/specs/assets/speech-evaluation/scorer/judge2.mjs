// Turns the scorer's numbers into at most one thing to say. `limits` holds, for every sound of every line, how well a
// likely mistake fits in GOOD recordings (average and spread). A hint needs the mistake to fit unusually well.
export function judgeSpeech(result,line,limits){
  const W=result?.words;
  if(!W||!W.length)return {status:"unheard"};
  const low=W.map(w=>!(w.llr>=(w.phones.length>1?limits.wordLow:limits.shortWordLow)));
  const size=W.map(w=>w.phones.length),total=size.reduce((a,b)=>a+b,0);
  const heard=size.reduce((s,n,i)=>s+(low[i]?0:n),0);
  const avg=W.reduce((s,w,i)=>s+w.llr*size[i],0)/total;
  if(!(avg>=limits.lineMean)||heard<total*limits.heardShare)return {status:"unheard"};
  const missing=low.indexOf(true);
  if(missing>=0)return {status:"missing",word:missing};
  const known=limits.lines[line.scene+"."+line.id]||{};
  let top=null;
  W.forEach((w,word)=>{
    if(w.phones.length<2)return;                       // the single "a" is too short to judge
    w.phones.forEach((p,phone)=>{
      for(const [to,fit] of Object.entries(p.alt||{})){
        const k=known[`${word}|${phone}|${p.p}>${to}`];
        if(!k||!(fit>limits.margin))continue;
        const odd=(fit-k[0])/k[1];
        if(odd>limits.sure&&(!top||odd>top.odd))top={odd,hint:{status:"hint",word,phone,from:p.p,to}};
      }
    });
  });
  return top?top.hint:{status:"clear"};
}

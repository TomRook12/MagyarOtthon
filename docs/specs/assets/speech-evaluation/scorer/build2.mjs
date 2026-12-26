import fs from 'fs';const J=f=>JSON.parse(fs.readFileSync(f));
const P=new Set('aː>ɑ,eː>ɛ,ɛ>eː,ø>o,øː>o,tʃ>ts,ʃ>s,s>ʃ'.split(','));
const X=['t0','t1','u0','u1','u2','x0','x1','x2','y0','y1','y2','c0','c1','c2'].flatMap(f=>J(f+'.json')).filter(r=>/^(anna|berta)/.test(r.voice)&&r.kind==='correct');
if(X.some(r=>/imre/.test(r.voice)))throw 1;
const S={},pool={};for(const r of X)r.r.words.forEach((w,i)=>{if(w.phones.length>1)w.phones.forEach((p,k)=>{for(const[t,m]of Object.entries(p.alt||{}))if(P.has(p.p+'>'+t))(S[[r.scene+'.'+r.id,i,k,p.p+'>'+t].join('|')]??=[]).push(m)})});
const mu=a=>a.reduce((x,y)=>x+y,0)/a.length;for(const k in S){const a=S[k],m=mu(a),p=k.split('|')[3];for(const v of a)(pool[p]??=[]).push((v-m)**2)}
const L={};for(const k in S){const a=S[k],n=a.length,m=mu(a),p=pool[k.split('|')[3]],v0=p.reduce((x,y)=>x+y,0)/Math.max(1,p.length-1),v=a.reduce((x,y)=>x+(y-m)**2,0);const[l,...q]=k.split('|');(L[l]??={})[q.join('|')]=[+m.toFixed(2),+Math.sqrt((v+6*v0)/(n+6)*(1+1/n)).toFixed(2)]}
fs.writeFileSync('limits.json',JSON.stringify({made:'anna and berta, good recordings only',recordings:X.length,sure:2.5,margin:.5,lineMean:-2.5,wordLow:-5,shortWordLow:-7,heardShare:.6,lines:L}));console.log(X.length,Object.keys(L).length,fs.statSync('limits.json').size);

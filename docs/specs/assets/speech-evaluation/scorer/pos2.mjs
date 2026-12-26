// Per-position limits: is a sound unusual compared with good recordings of the SAME sound in the SAME line? Checked by leaving one voice out.
import fs from 'fs';
const J=f=>JSON.parse(fs.readFileSync(f));
const all=['t0','t1','u0','u1','u2','x0','x1','x2','y0','y1','y2','c0','c1','c2'].flatMap(f=>J(f+'.json')).filter(r=>/^(anna|berta)/.test(r.voice)&&(r.kind==='correct'||r.kind==='error'));
const P=new Set((process.argv[2]).split(','));
const obs=r=>{const o=[];r.r.words.forEach((w,i)=>{if(w.phones.length>1)w.phones.forEach((p,k)=>{for(const[t,m]of Object.entries(p.alt||{}))if(P.has(p.p+'>'+t))o.push([r.scene+'.'+r.id+'.'+i+'.'+k+'.'+p.p+'>'+t,m,i,k,p.p+'>'+t])})});return o};
for(const r of all)r.x=obs(r);
function stats(X){const S={},pool={};for(const r of X)for(const[k,m,,,p]of r.x){(S[k]??=[]).push(m)}for(const k in S){const a=S[k],mu=a.reduce((x,y)=>x+y,0)/a.length;const p=k.split('.').pop();for(const v of a)(pool[p]??=[]).push((v-mu)**2)}
 const o={};for(const k in S){const a=S[k],n=a.length,mu=a.reduce((x,y)=>x+y,0)/n,p=pool[k.split('.').pop()],v0=p.reduce((x,y)=>x+y,0)/Math.max(1,p.length-1),v=a.reduce((x,y)=>x+(y-mu)**2,0);o[k]=[mu,Math.sqrt((v+6*v0)/(n+6)*(1+1/n))]}return o}
for(const K of[2.5,3,3.5])for(const M0 of[-1,.5,1]){let f=0,n=0;const FP={};const T={};for(const hold of['anna','berta']){const S=stats(all.filter(r=>r.kind==='correct'&&!r.voice.startsWith(hold)));
 for(const r of all.filter(r=>r.voice.startsWith(hold))){let b=null;for(const[k,m,i,q,p]of r.x){const s=S[k];if(!s)continue;const z=(m-s[0])/s[1];if(m>M0&&z>K&&(!b||z>b.z))b={z,i,q,p}}
  if(r.kind==='correct'){n++;f+=!!b;if(b)(FP[b.p]=(FP[b.p]||0)+1)}else{const e=r.error,k=e.from+'>'+e.to;if(P.has(k)){(T[k]??=[0,0])[1]++;T[k][0]+=!!b&&b.i===e.word&&b.q===e.phone}}}}
 console.log('K',K,'M0',M0,'undeserved',(100*f/n).toFixed(1)+'%',`n=${n}`,Object.entries(T).filter(x=>x[1][1]>3).map(([k,v])=>`${k} ${Math.round(100*v[0]/v[1])}%`).join(' '),JSON.stringify(FP))}

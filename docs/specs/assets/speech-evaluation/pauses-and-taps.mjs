import fs from 'fs';import {mfccFeatures as F,scaleFor,applyScale,dtwDistance as D,readWav16Mono as R} from '../exp/src/mfcc_dtw.mjs';
const X='../exp/',cond=process.argv[2];
const L=JSON.parse(fs.readFileSync(X+'lines.json')).filter(l=>l.who==='parent');
const M=JSON.parse(fs.readFileSync(X+'sets/manifest.json')).filter(m=>m.set==='good'||m.set==='beginner');
let s=7;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const raw=L.map(l=>F(R(fs.readFileSync(`${X}refs/${l.scene}/${l.id}.wav`)))),sc=scaleFor(raw),ref={};L.forEach((l,i)=>ref[l.scene+'|'+l.id]=applyScale(raw[i],sc));
const p95=x=>{const a=[];for(let i=0;i+400<=x.length;i+=400){let q=0;for(let j=i;j<i+400;j++)q+=x[j]*x[j];a.push(Math.sqrt(q/400))}a.sort((p,q)=>p-q);return a[Math.floor(a.length*.95)]};
function make(x){ if(cond==='tight')return x;
 const [,snr,tap]=cond.split('_'),lead=Math.round(16000*(.6+rnd()*.8)),tail=Math.round(16000*(.6+rnd()*.8)),o=new Float32Array(lead+x.length+tail);
 o.set(x,lead);const lv=p95(x),n=lv*10**(-snr/20);let b=0;for(let i=0;i<o.length;i++){b=.9*b+(rnd()*2-1);o[i]+=b*n*.75}
 if(tap){for(const at of[Math.round(16000*.08),o.length-1600])for(let i=0;i<800;i++)o[at+i]+=(rnd()*2-1)*lv*(tap==='loud'?2:.7)*Math.exp(-i/130)}
 return o}
// word finder: threshold between room level and speech level, drop bursts under 100 ms, join gaps under 350 ms, keep the strongest stretch
function trim(x){const h=160,e=[];for(let i=0;i+400<=x.length;i+=h){let q=0;for(let j=i;j<i+400;j++)q+=x[j]*x[j];e.push(10*Math.log10(q/400+1e-10))}
 const o=[...e].sort((a,b)=>a-b),lo=o[Math.floor(o.length*.1)],hi=o[Math.floor(o.length*.95)],th=Math.max(hi-28,lo+(hi-lo)*.35);
 let r=[],a=-1;for(let i=0;i<=e.length;i++){if(i<e.length&&e[i]>th){if(a<0)a=i}else if(a>=0){r.push([a,i]);a=-1}}
 r=r.filter(q=>q[1]-q[0]>=10);if(!r.length)return x;const g=[[...r[0]]];for(const q of r.slice(1)){const z=g[g.length-1];q[0]-z[1]<35?z[1]=q[1]:g.push([...q])}
 const w=q=>{let t=0;for(let i=q[0];i<q[1];i++)t+=Math.max(0,e[i]-th);return t};g.sort((p,q)=>w(q)-w(p));
 return x.slice(Math.max(0,g[0][0]-5)*h,Math.min(x.length,(g[0][1]+5)*h+400))}
const T={};
for(const m of M){const x=make(R(fs.readFileSync(X+m.path)));for(const [nm,fn] of[['as built',z=>z],['word finder',trim]]){
 const f=applyScale(F(fn(x)),sc),d=L.filter(l=>l.scene===m.scene).map(l=>[l.id,D(f,ref[m.scene+'|'+l.id])]).sort((a,b)=>a[1]-b[1]);
 const k=nm+'|'+m.set+(m.tune?' tune':' held');(T[k]??=[]).push({ok:d[0][0]===m.spoken,r:d[1][1]/d[0][1],b:d[0][1]})}}
const med=a=>[...a].sort((p,q)=>p-q)[a.length>>1];
for(const [k,v] of Object.entries(T))console.log(cond.padEnd(13),k.padEnd(28),`right ${v.filter(z=>z.ok).length}/${v.length} (${Math.round(100*v.filter(z=>z.ok).length/v.length)}%)  sure ${Math.round(100*v.filter(z=>z.r>=1.08).length/v.length)}%  sure+wrong ${v.filter(z=>z.r>=1.08&&!z.ok).length}  best ${med(v.map(z=>z.b)).toFixed(2)} ratio ${med(v.map(z=>z.r)).toFixed(2)}`);

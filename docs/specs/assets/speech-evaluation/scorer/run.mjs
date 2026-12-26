import fs from 'fs';import {loadModel,score} from '../engine/scorer.mjs';
const [,,mf,split,k,n,out]=process.argv;const b=fs.readFileSync('../engine/dev/out/model.bin');const model=loadModel(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const L=JSON.parse(fs.readFileSync('../lexicon.json')),M=JSON.parse(fs.readFileSync('../testset/'+mf)).filter(m=>m.split===split);
const wav=p=>{const b=fs.readFileSync(p);let q=12;while(b.toString('ascii',q,q+4)!=='data')q+=8+b.readUInt32LE(q+4);const len=Math.min(b.readUInt32LE(q+4),b.length-q-8)>>1,o=new Float32Array(len);for(let i=0;i<len;i++)o[i]=b.readInt16LE(q+8+2*i)/32768;return o};
const R=[];M.forEach((m,i)=>{if(i%n!=k)return;const x=wav('../testset/'+m.path);let r;try{r=score(model,x,L.find(l=>l.scene===m.scene&&l.id===m.id))}catch(e){r={err:e.message}}R.push({...m,r})});fs.writeFileSync(out,JSON.stringify(R));

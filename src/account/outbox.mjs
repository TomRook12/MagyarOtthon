// What is waiting to be sent: reports the person has tapped Send on, and usage if they chose to share it.
// Pure, like sync.mjs, so node can test it. The queue is stats.sync.outbox, which is never backed up, belongs to one
// account, and is dropped if a different person signs in on this phone, so nothing is sent under the wrong name.
//   report  { id, table: "feedback", kind, text, context }
//   usage   { id, table: "events", name, step_id, build, happened_at }
// Each has its own id, made here, so a retry after a lost reply cannot add a second copy.

const MAX_EVENTS=300;   // a long offline spell keeps the newest
const BATCH=50;

export function newId(){
  if(crypto.randomUUID)return crypto.randomUUID();
  const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;   // iPhones before iOS 15.4
  return [...b].map((x,i)=>([4,6,8,10].includes(i)?"-":"")+x.toString(16).padStart(2,"0")).join("");
}
// The database refuses half an emoji and anything over its limits, so a report is made to fit before it is queued.
const tidy=s=>s.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]|\0/g,m=>m.length===2?m:"");
const outbox=stats=>stats.sync?.outbox||[];
const withOutbox=(stats,list)=>({...stats,sync:{...stats.sync,outbox:list}});

// Queues the report and empties the draft in one go, so it is never both.
export function queueReport(stats,{id,kind,text,context}){
  if(!stats.sync?.signedIn)return stats;
  const row={id,table:"feedback",kind,text:tidy(text.trim().slice(0,1000)),context:context.slice(0,10).map(l=>tidy(l.slice(0,180)))};
  return{...withOutbox(stats,[...outbox(stats),row]),report:null};
}
// Does nothing unless this person is signed in and has chosen to share.
export function queueEvent(stats,event){
  if(!stats.sync?.signedIn||!stats.sync.share)return stats;
  const list=[...outbox(stats),{...event,table:"events"}];
  let extra=list.filter(x=>x.table==="events").length-MAX_EVENTS;
  return withOutbox(stats,list.filter(x=>x.table!=="events"||extra--<=0));
}
export function setSharing(stats,share){
  if(!stats.sync?.signedIn)return stats;
  const next={...stats,sync:{...stats.sync,share}};
  return share?next:withOutbox(next,outbox(stats).filter(x=>x.table!=="events"));
}
export const waitingReports=stats=>outbox(stats).filter(x=>x.table==="feedback").length;

// `server.add(table,rows)` adds them all or none, and gives "added", "duplicate" (one is there already) or "refused"
// (the database will never take one of them). It throws if it could not ask.
export async function sendOutbox({phone,server,userId}){
  const ours=()=>{const s=phone.get().sync;return!!s?.signedIn&&s.userId===userId;};
  for(const table of["feedback","events"]){
    const todo=outbox(phone.get()).filter(x=>x.table===table);
    for(let i=0;i<todo.length;i+=BATCH){
      const rows=todo.slice(i,i+BATCH);
      const done=await add(table,rows);
      if(!ours())return;
      phone.set(s=>withOutbox(s,outbox(s).filter(x=>!done.has(x.id))));
    }
  }
  // One bad row fails its whole batch, so then they go one at a time. A refused report is kept, as it is the person's
  // own words. A refused usage record is dropped.
  async function add(table,rows){
    const done=new Set();
    const send=list=>ours()?server.add(table,list.map(({table:_,...row})=>row)):"stopped";
    const all=await send(rows);
    if(all==="added")rows.forEach(r=>done.add(r.id));
    else if(all!=="stopped")for(const r of rows){
      const one=rows.length===1?all:await send([r]);
      if(one==="added"||one==="duplicate"||(one==="refused"&&table==="events"))done.add(r.id);
    }
    return done;
  }
}

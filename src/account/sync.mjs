// Keeps this phone and the server in step. Knows nothing of React or Supabase, so node can test it with a pretend
// server: scripts/test-account.mjs. The design is in docs/specs/accounts-and-sync.md.
//
// The phone is the main copy. What was last agreed with the server is kept in stats.sync, inside the same saved object
// as the progress, so the two can never be saved out of step:
//   sync: { userId, email, signedIn, version, base, at, pending, share, outbox }
//   version, base  the server's version last seen, and the progress in it
//   at             when progress was last backed up, in ms
//   pending        { email, at } while waiting for a code to be typed
//   reminder       { at, sent } this phone's daily reminder, and what the server last had for it: see App.jsx
//   share, outbox  the choice to share usage, and what is waiting to be sent: see outbox.mjs
import { mergeStats, forServer, needsSync, hasProgress } from "./merge.mjs";

// `phone` is { get(), set(fn) }: read the live stats, and change them (saved before it returns).
// `server` is { read(), write(data,version) }: read gives {data,version} or null. write replaces that version, or adds
//   the first one when version is null, and gives the new version, or null if someone else got there first.
// `clean` puts a copy from the server through the same checks as one from the phone.
// Returns "saved", "stopped" (signed out or a different account meanwhile) or "busy" (kept changing; try later).
export async function syncOnce({phone,server,userId,clean,now=Date.now}){
  const ours=s=>!!s.sync?.signedIn&&s.sync.userId===userId;
  const update=fn=>phone.set(s=>ours(s)?fn(s):s);
  for(let go=0;go<4;go++){
    const remote=await server.read();
    if(!ours(phone.get()))return "stopped";
    if(!remote)update(s=>({...s,sync:{...s.sync,version:null,base:null}}));
    else if(remote.version!==phone.get().sync.version){
      const theirs=forServer(clean(remote.data));
      update(s=>{
        // An older version than we have seen means the server was restored from a backup, so its gaps are not deletions.
        const base=s.sync.version!=null&&remote.version>s.sync.version?s.sync.base:null;
        return{...mergeStats(s,theirs,base),sync:{...s.sync,version:remote.version,base:theirs}};
      });
    }
    const mine=phone.get();
    if(!needsSync(mine,mine.sync.base)){update(s=>({...s,sync:{...s.sync,at:now()}}));return "saved";}
    const data=forServer(mine);
    const version=await server.write(data,mine.sync.version);
    if(!ours(phone.get()))return "stopped";
    if(version==null)continue;   // changed by another phone since we read it: read again and join
    update(s=>({...s,sync:{...s.sync,version,base:data,at:now()}}));
    return "saved";
  }
  return "busy";
}

// Signing in. If this phone's progress belongs to another account, nothing is joined until the person has chosen:
// "account" uses the account's own progress, "add" puts this phone's progress into the account.
export const isSomeoneElses=(stats,userId)=>!!stats.sync?.userId&&stats.sync.userId!==userId&&hasProgress(stats);
export function signedIn(stats,user,{choice=null,blank}={}){
  const fresh={userId:user.id,email:user.email,signedIn:true,version:null,base:null,at:null};
  if(stats.sync?.userId===user.id)return{...stats,sync:{...stats.sync,...fresh,version:stats.sync.version??null,base:stats.sync.base??null,at:stats.sync.at??null,pending:undefined}};
  if(choice==="account")return{...blank,settings:stats.settings,report:stats.report,sync:fresh};
  return{...stats,sync:fresh};
}
// The account is gone, so this phone's progress is nobody's in particular again. What was queued goes too.
export const forgotten=({sync,...stats})=>stats;
// Progress stays on the phone, and so does the note of whose it is.
export const signedOut=stats=>stats.sync?{...stats,sync:{...stats.sync,signedIn:false,email:null,pending:undefined,reminder:undefined}}:stats;

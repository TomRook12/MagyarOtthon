// The only file that talks to Supabase. App.jsx loads it with import() when someone signs in or is signed in, so a
// signed-out person never contacts the server. The address and key come from the build (.env.accounts-test).
// The key is the publishable one, which is meant to be public. The database's own rules protect the data.
import { createClient } from "@supabase/supabase-js";

const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_KEY;
const db=createClient(url,key,{auth:{storageKey:"magyar-otthon-auth",detectSessionInUrl:false}});

// Every failure leaves here as one of a few plain reasons, which App.jsx turns into words.
export class AccountError extends Error{constructor(reason,detail){super(`${reason}: ${detail}`);this.reason=reason;}}
function reasonOf(e,status){
  if(e.name==="AuthRetryableFetchError"||status===0||status>=500||/fetch|network/i.test(e.message||""))return "offline";
  if(e.code==="over_email_send_rate_limit"||e.code==="over_request_rate_limit"||status===429)return "wait";
  if(e.code==="email_address_not_authorized"||e.code==="signup_disabled")return "notInvited";
  if(e.code==="otp_expired")return "badCode";
  if(e.code==="email_address_invalid"||e.code==="validation_failed")return "badEmail";
  if(e.code==="23503")return "signedOut";   // the account has been deleted, perhaps from another phone
  if(status===401||status===403)return "signedOut";
  return "other";
}
const fail=(e,status=e.status)=>{throw new AccountError(reasonOf(e,status),e.message);};

export async function sendCode(email){
  const {error}=await db.auth.signInWithOtp({email});
  if(error)fail(error);
}
export async function checkCode(email,token){
  const {data,error}=await db.auth.verifyOtp({email,token,type:"email"});
  if(error)fail(error);
  return{id:data.user.id,email:data.user.email};
}
// Who is signed in, or null if they have to sign in again. Offline is an error, not a sign-out.
export async function currentUser(){
  const {data,error}=await db.auth.getSession();
  if(data.session)return{id:data.session.user.id,email:data.session.user.email};
  if(error&&reasonOf(error,error.status)==="offline")fail(error);
  return null;
}
// This phone only. The session is removed here even with no connection.
export async function signOut(){await db.auth.signOut({scope:"local"}).catch(()=>{});}

// Everything the server holds about whoever is signed in. Safe to ask again after a lost reply.
export async function deleteAccount(){
  const {error}=await db.functions.invoke("delete-account",{method:"POST"});
  if(error)fail(error,error.context?.status??0);
}

// This phone's daily reminder. `endpoint` is where the phone's maker takes messages for it.
export async function reminderKey(){
  const {data,error}=await db.functions.invoke("send-reminders",{method:"POST"});
  if(error)fail(error,error.context?.status??0);
  return data.key;
}
export async function saveReminder(row){
  const {error,status}=await db.from("reminders").upsert(row,{onConflict:"endpoint"});
  if(error)fail(error,status);
}
export async function removeReminder(endpoint){
  const {error,status}=await db.from("reminders").delete().eq("endpoint",endpoint);
  if(error)fail(error,status);
}

export function serverFor(userId){
  return{
    async read(){
      const {data,error,status}=await db.from("progress").select("data,version").eq("user_id",userId).maybeSingle();
      if(error)fail(error,status);
      return data;
    },
    async write(data,version){
      const q=version==null
        ?db.from("progress").insert({data})
        :db.from("progress").update({data}).eq("user_id",userId).eq("version",version);
      const {data:row,error,status}=await q.select("version").maybeSingle();
      if(error?.code==="23505")return null;   // another phone added the first copy a moment ago
      if(error)fail(error,status);
      return row?row.version:null;            // no row: the version has moved on
    },
    // For outbox.mjs. The app may add reports and usage but not read them back, so nothing is asked for in return.
    async add(table,rows){
      const {error,status}=await db.from(table).insert(rows);
      if(!error)return "added";
      if(error.code==="23505")return "duplicate";
      if(error.code!=="23503"&&/^(22|23)/.test(error.code||""))return "refused";
      fail(error,status);
    },
  };
}

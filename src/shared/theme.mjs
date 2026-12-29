// Colours and the style helpers that every lesson step uses. Plain data and functions, no React, so the
// validator and the scripts can read them. App.jsx and shared/layouts.jsx import from here. Inline styles only;
// every colour comes from C.

// Sampled from the bath-time artwork (docs/specs/say-it-tonight-bath.md). Everything used for text
// meets 4.5:1 on `bg` and `card`; `mustard` and `line` are for fills and rules, never for text.
export const C={bg:"#F6E8C6",card:"#FFF9EA",border:"#2B2724",line:"#DCCDA6",text:"#2B2724",sub:"#6B5A45",dim:"#6B5A45",white:"#FFFFFF",green:"#3B6B33",red:"#B8361D",amber:"#8A5208",teal:"#244E4A",mustard:"#E9AE34",silver:"#82868B"};
export const spotBox=s=>({left:`${s.x*100}%`,top:`${s.y*100}%`,width:`${s.w*100}%`,height:`${s.h*100}%`});
export const iconBtn={width:44,height:44,minWidth:44,border:"none",background:"none",color:C.text,fontSize:22,cursor:"pointer",flexShrink:0,padding:0,fontFamily:"inherit"};
export const bigBtn=(kind="card",disabled=false)=>({width:"100%",minHeight:52,padding:"10px 16px",borderRadius:14,fontSize:17,fontWeight:700,fontFamily:"inherit",cursor:disabled?"default":"pointer",opacity:disabled?0.45:1,
  border:kind==="card"?`2.5px solid ${C.border}`:"2.5px solid transparent",
  background:{primary:C.red,teal:C.teal,card:C.card,mustard:C.mustard}[kind],
  color:kind==="primary"||kind==="teal"?C.white:C.text});
export const LEVEL_COLOURS=[C.line,C.mustard,C.amber,C.teal];
export function answerStyle(res,id,rightId,sel){
  const right=!!res&&id===rightId, wrong=!!res&&!right&&sel===id;
  return {...bigBtn(right?"teal":!res&&sel===id?"mustard":"card"),border:`2.5px solid ${wrong?C.red:C.border}`,minHeight:56,cursor:res?"default":"pointer"};
}
export function tileStyle(disabled){
  return {minWidth:72,minHeight:48,padding:"8px 14px",boxSizing:"border-box",borderRadius:12,border:`2.5px solid ${C.border}`,background:C.card,color:C.text,fontSize:18,fontWeight:700,fontFamily:"inherit",cursor:disabled?"default":"pointer"};
}
export const heading={fontSize:26,fontWeight:800,color:C.text,lineHeight:1.2};
export const visuallyHidden={position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0 0 0 0)",whiteSpace:"nowrap"};
export const rowBtn={display:"flex",alignItems:"center",gap:12,width:"100%",minHeight:60,padding:"8px 12px",boxSizing:"border-box",background:C.card,border:`2px solid ${C.border}`,borderRadius:14,textAlign:"left",fontFamily:"inherit",color:C.text,cursor:"pointer"};

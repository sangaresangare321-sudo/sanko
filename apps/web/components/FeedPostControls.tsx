"use client";
import { useEffect, useState } from "react";
const HIDDEN_KEY = "sanko.feed.hidden.v1";
const MUTED_KEY = "sanko.feed.muted-authors.v1";
const EVENT_NAME = "sanko-feed-preferences";
function read(key: string): string[] { try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; } catch { return []; } }
function write(key: string, value: string[]) { try { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event(EVENT_NAME)); } catch { /* Optional local preferences. */ } }
const buttonStyle: React.CSSProperties = { border:0, background:"transparent", color:"#8ea397", cursor:"pointer", padding:0, fontSize:12, textDecoration:"underline" };
export function FeedPostControls({ postId, authorId, followed }: { postId:string; authorId:string; followed:boolean }) {
 const [hidden,setHidden]=useState(false); const [muted,setMuted]=useState(false);
 useEffect(()=>{ const sync=()=>{setHidden(read(HIDDEN_KEY).includes(postId));setMuted(read(MUTED_KEY).includes(authorId));}; sync(); window.addEventListener(EVENT_NAME,sync); window.addEventListener("storage",sync); return ()=>{window.removeEventListener(EVENT_NAME,sync);window.removeEventListener("storage",sync);}; },[postId,authorId]);
 if(hidden||muted) return null;
 return <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",padding:"8px 0",fontSize:12}}><details><summary style={{cursor:"pointer",color:"#93a79a"}}>Pourquoi cette publication ?</summary><p style={{color:"#a9b8af",maxWidth:380,margin:"8px 0"}}>{followed ? "Vous suivez ce membre : ses publications sont proposées dans ce fil." : "Cette publication est récente et visible dans le fil public. SANNESS ne classe pas les publications selon votre temps de visionnage."}</p></details><button type="button" onClick={()=>write(HIDDEN_KEY,[...new Set([...read(HIDDEN_KEY),postId])])} style={buttonStyle}>Masquer cette publication</button><button type="button" onClick={()=>write(MUTED_KEY,[...new Set([...read(MUTED_KEY),authorId])])} style={buttonStyle}>Voir moins de ce membre</button></div>;
}
export function FeedPreferenceReset() {
 const [hasPreferences,setHasPreferences]=useState(false);
 useEffect(()=>{const sync=()=>setHasPreferences(read(HIDDEN_KEY).length>0||read(MUTED_KEY).length>0);sync();window.addEventListener(EVENT_NAME,sync);window.addEventListener("storage",sync);return ()=>{window.removeEventListener(EVENT_NAME,sync);window.removeEventListener("storage",sync);};},[]);
 if(!hasPreferences)return null;
 return <button type="button" onClick={()=>{write(HIDDEN_KEY,[]);write(MUTED_KEY,[]);}} style={buttonStyle}>Réinitialiser mes préférences du fil</button>;
}
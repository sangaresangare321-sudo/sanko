"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Notification = { id:string; acteur_id:string|null; texte:string; lu:boolean; created_at:string };
type Actor = { id:string; username:string|null; full_name:string|null; nom:string|null; prenom:string|null };

function actorName(actor?:Actor) {
  return actor?.full_name?.trim() || [actor?.prenom,actor?.nom].filter(Boolean).join(" ") || actor?.username || "SANKO";
}
export default function NotificationsPanel({ initialNotifications, actors }: { initialNotifications:Notification[]; actors:Actor[] }) {
  const [items,setItems]=useState(initialNotifications);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const actorById=new Map(actors.map(actor=>[actor.id,actor]));
  const unread=items.filter(item=>!item.lu).length;
  async function markRead(id:string) {
    if(busy) return;
    setBusy(id);setError("");
    const supabase=createClient();
    const {error:dbError}=await supabase.from("notifications").update({lu:true}).eq("id",id);
    if(dbError) setError("Impossible de mettre à jour cette notification.");
    else setItems(current=>current.map(item=>item.id===id?{...item,lu:true}:item));
    setBusy("");
  }
  async function markAllRead() {
    if(busy||!unread) return;
    setBusy("all");setError("");
    const supabase=createClient();
    const {error:dbError}=await supabase.from("notifications").update({lu:true}).eq("lu",false);
    if(dbError) setError("Impossible de marquer toutes les notifications comme lues.");
    else setItems(current=>current.map(item=>({...item,lu:true})));
    setBusy("");
  }
  async function clearAll() {
    if(busy||!items.length||!window.confirm("Effacer toutes tes notifications ?")) return;
    setBusy("clear");setError("");
    const supabase=createClient();
    const {error:dbError}=await supabase.from("notifications").delete().in("id",items.map(item=>item.id));
    if(dbError) setError("Impossible d’effacer les notifications.");
    else setItems([]);
    setBusy("");
  }
  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"28px 16px"}}>
    <div style={{maxWidth:820,margin:"0 auto"}}>
      <Link href="/" style={{color:"#42d995",textDecoration:"none"}}>← Retour à l’accueil</Link>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:12,flexWrap:"wrap",margin:"24px 0"}}>
        <div><span style={{color:"#8fa096",fontSize:11,letterSpacing:2,fontWeight:800}}>RESTER INFORMÉ</span><h1 style={{fontSize:34,margin:"6px 0"}}>Notifications</h1><p style={{color:"#9baaa1",margin:0}}>{unread} non lue{unread>1?"s":""}</p></div>
        <div style={{display:"flex",gap:8}}><button type="button" onClick={markAllRead} disabled={!unread||!!busy} style={{padding:"9px 12px",border:"1px solid #385044",borderRadius:9,background:"transparent",color:"#dce5df"}}>Tout lire</button><button type="button" onClick={clearAll} disabled={!items.length||!!busy} style={{padding:"9px 12px",border:"1px solid #70483f",borderRadius:9,background:"transparent",color:"#ffb5a8"}}>Tout effacer</button></div>
      </header>
      {error&&<p role="alert" style={{color:"#ffb5a8"}}>{error}</p>}
      <section style={{display:"grid",gap:10}}>
        {items.length===0?<div style={{padding:28,border:"1px solid #263c32",borderRadius:16,background:"#101914",textAlign:"center",color:"#9baaa1"}}><div style={{fontSize:30}}>♧</div><b style={{color:"#f4f8f5"}}>Tout est calme ici</b><p>Les nouvelles interactions apparaîtront ici.</p></div>:items.map(item=>{
          const actor=item.acteur_id?actorById.get(item.acteur_id):undefined;
          return <article key={item.id} style={{display:"flex",alignItems:"center",gap:12,padding:16,border:"1px solid "+(item.lu?"#263c32":"#287c55"),borderRadius:14,background:item.lu?"#101914":"#12251b"}}>
            <span aria-hidden="true" style={{width:38,height:38,flexShrink:0,borderRadius:13,display:"grid",placeItems:"center",background:"#204531",color:"#70e7aa",fontWeight:800}}>{actorName(actor).slice(0,1).toUpperCase()}</span>
            <div style={{flex:1,minWidth:0}}><b style={{fontSize:13}}>{actorName(actor)}</b><p style={{margin:"4px 0",lineHeight:1.5,overflowWrap:"anywhere"}}>{item.texte}</p><small style={{color:"#829489"}}>{new Date(item.created_at).toLocaleString("fr-FR")}</small></div>
            {!item.lu&&<button type="button" onClick={()=>markRead(item.id)} disabled={!!busy} style={{padding:"8px 10px",border:0,borderRadius:8,background:"#20d58a",color:"#062014",fontWeight:800,cursor:"pointer"}}>{busy===item.id?"…":"Lu"}</button>}
          </article>;
        })}
      </section>
    </div>
  </main>;
}

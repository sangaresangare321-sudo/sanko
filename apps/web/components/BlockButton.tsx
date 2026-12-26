"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function BlockButton({ profileId, currentUserId, initialBlocked, signedIn, isOwnProfile }: {
  profileId:string; currentUserId:string|null; initialBlocked:boolean; signedIn:boolean; isOwnProfile:boolean;
}) {
  const [blocked,setBlocked]=useState(initialBlocked);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  if(!signedIn||isOwnProfile) return null;
  async function toggle() {
    if(busy) return;
    if(!blocked&&!window.confirm("Bloquer ce membre ? Il ne pourra plus interagir avec toi et les échanges entre vos comptes seront limités.")) return;
    setBusy(true);setError("");
    const supabase=createClient();
    const result=blocked
      ? await Promise.all([supabase.from("bloques").delete().eq("bloque_id",profileId),supabase.from("blocages").delete().eq("bloque_id",profileId)]).then(results=>results.find(result=>result.error) ?? results[0])
      : await supabase.from("bloques").insert({user_id:currentUserId, bloque_id:profileId});
    if(result.error) setError("Impossible de modifier ce blocage. Réessaie.");
    else setBlocked(!blocked);
    setBusy(false);
  }
  return <div style={{display:"inline-flex",flexDirection:"column",gap:5,marginTop:10,marginLeft:8}}>
    <button type="button" onClick={toggle} disabled={busy} style={{padding:"10px 13px",borderRadius:10,border:"1px solid "+(blocked?"#287c55":"#70483f"),background:blocked?"#173326":"transparent",color:blocked?"#70e7aa":"#ffb5a8",fontWeight:800,cursor:"pointer"}}>{busy?"Patiente…":blocked?"Débloquer":"Bloquer"}</button>
    {error&&<small role="alert" style={{color:"#ffb5a8"}}>{error}</small>}
  </div>;
}

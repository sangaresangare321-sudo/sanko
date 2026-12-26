"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SaveButton({postId,signedIn,initialSaved}:{postId:string;signedIn:boolean;initialSaved:boolean}) {
  const [saved,setSaved]=useState(initialSaved);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function toggle() {
    if(!signedIn){setMessage("Connectez-vous pour enregistrer cette publication.");return;}
    if(busy)return;
    setBusy(true);setMessage("");
    const previous=saved;setSaved(!previous);
    try {
      const supabase=createClient();
      const {data:{user},error:authError}=await supabase.auth.getUser();
      if(authError||!user)throw new Error("Votre session a expiré. Reconnectez-vous.");
      const result=previous
        ? await supabase.from("saved_posts").delete().eq("user_id",user.id).eq("post_id",postId)
        : await supabase.from("saved_posts").insert({user_id:user.id,post_id:postId});
      if(result.error)throw result.error;
    } catch(error) {
      setSaved(previous);
      setMessage(error instanceof Error?error.message:"Impossible de modifier les enregistrements.");
    } finally {setBusy(false);}
  }
  return <div className="action-with-message"><button type="button" className="save-action" onClick={toggle} disabled={busy} aria-pressed={saved} aria-label={saved?"Retirer des enregistrements":"Enregistrer la publication"}>{saved?"▣":"⌑"} <span>{saved?"Enregistré":"Enregistrer"}</span></button>{message&&<small role="status">{message}</small>}</div>;
}

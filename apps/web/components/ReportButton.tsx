"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const reasons = [
  "Harcèlement ou intimidation",
  "Discours haineux",
  "Violence ou menace",
  "Nudité ou contenu sexuel",
  "Spam ou arnaque",
  "Usurpation d’identité",
  "Autre",
] as const;

type ReportTarget = "post" | "profile" | "comment" | "message" | "group_message" | "marketplace_listing" | "community";

const targetLabels: Record<ReportTarget, string> = {
  post: "cette publication",
  profile: "ce profil",
  comment: "ce commentaire",
  message: "ce message",
  group_message: "ce message de communauté",
  marketplace_listing: "cette annonce",
  community: "cette communauté",
};

export default function ReportButton({ targetId, targetType, currentUserId, reportedUserId }: {
  targetId: string;
  targetType: ReportTarget;
  currentUserId: string | null;
  reportedUserId?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>(reasons[0]);
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (!currentUserId || !targetId) return null;
  if (targetType === "profile" && targetId === currentUserId) return null;
  if ((targetType === "comment" || targetType === "message" || targetType === "group_message" || targetType === "marketplace_listing" || targetType === "community") && (!reportedUserId || reportedUserId === currentUserId)) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || status === "sent") return;
    setStatus("sending");
    const supabase = createClient();
    const fullReason = details.trim() ? reason + " — " + details.trim().slice(0, 800) : reason;
    const result = targetType === "post"
      ? await supabase.from("signalements").insert({ post_id: targetId, user_id: currentUserId, raison: fullReason })
      : targetType === "profile"
        ? await supabase.from("user_reports").insert({ reporter_id: currentUserId, reported_user_id: targetId, reason: fullReason })
        : await supabase.from("content_reports").insert({
            reporter_id: currentUserId,
            reported_user_id: reportedUserId,
            content_type: targetType,
            content_id: targetId,
            reason: fullReason,
          });
    setStatus(result.error ? "error" : "sent");
  }

  return <div style={{display:"inline-block",position:"relative"}}>
    <button type="button" onClick={()=>{setOpen(value=>!value);setStatus("idle");}} aria-expanded={open} style={{border:"1px solid #385044",background:"transparent",color:"#a9b8ae",borderRadius:9,padding:"7px 10px",fontSize:12,cursor:"pointer"}}>⚑ Signaler</button>
    {open && <div style={{position:"absolute",zIndex:20,right:0,top:"calc(100% + 8px)",width:"min(310px,calc(100vw - 48px))",padding:14,border:"1px solid #385044",borderRadius:14,background:"#101914",boxShadow:"0 16px 40px #0009",color:"#f4f8f5"}}>
      {status==="sent" ? <div role="status"><b>Signalement envoyé</b><p style={{fontSize:12,color:"#a9b8ae",lineHeight:1.5}}>Merci. L’équipe de modération pourra examiner ce signalement.</p><button type="button" onClick={()=>setOpen(false)} style={{padding:"8px 12px",border:0,borderRadius:8,background:"#20d58a",color:"#062014",fontWeight:800}}>Fermer</button></div> :
      <form onSubmit={submit}>
        <b style={{display:"block",marginBottom:10}}>Pourquoi signaler {targetLabels[targetType]} ?</b>
        <select value={reason} onChange={event=>setReason(event.target.value)} style={{width:"100%",padding:10,borderRadius:8,border:"1px solid #385044",background:"#0a120e",color:"#f4f8f5",marginBottom:9}}>
          {reasons.map(item=><option key={item} value={item}>{item}</option>)}
        </select>
        <textarea value={details} onChange={event=>setDetails(event.target.value)} maxLength={800} rows={3} placeholder="Détails complémentaires (facultatif)" style={{width:"100%",boxSizing:"border-box",padding:10,borderRadius:8,border:"1px solid #385044",background:"#0a120e",color:"#f4f8f5",resize:"vertical",marginBottom:9}}/>
        {status==="error"&&<p role="alert" style={{fontSize:12,color:"#ffb5a8"}}>Impossible d’envoyer le signalement. Réessaie plus tard.</p>}
        <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}><button type="button" onClick={()=>setOpen(false)} style={{padding:"8px 10px",border:"1px solid #385044",borderRadius:8,background:"transparent",color:"#c4d0c8"}}>Annuler</button><button type="submit" disabled={status==="sending"} style={{padding:"8px 12px",border:0,borderRadius:8,background:"#20d58a",color:"#062014",fontWeight:800}}>{status==="sending"?"Envoi…":"Envoyer"}</button></div>
      </form>}
    </div>}
  </div>;
}

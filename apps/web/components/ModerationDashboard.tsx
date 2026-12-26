"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type TableName = "signalements" | "user_reports" | "content_reports";
type ReportItem = { id:string; table:TableName; category:string; target:string; reporter:string; reason:string; status:string; created_at:string };
const statuses=["pending","reviewing","actioned","dismissed"] as const;
const labels:Record<string,string>={pending:"À examiner",reviewing:"En cours",actioned:"Action prise",dismissed:"Classé"};
export default function ModerationDashboard({initialReports}:{initialReports:ReportItem[]}) {
  const [reports,setReports]=useState(initialReports);
  const [filter,setFilter]=useState("pending");
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const visible=reports.filter(report=>filter==="all"||report.status===filter);
  async function updateStatus(report:ReportItem,status:string) {
    if(busy) return;
    setBusy(report.id);setError("");
    const supabase=createClient();
    const {error:dbError}=await supabase.from(report.table).update({status}).eq("id",report.id);
    if(dbError) setError("Mise à jour refusée. Vérifie les droits de modération.");
    else setReports(current=>current.map(item=>item.id===report.id?{...item,status}:item));
    setBusy("");
  }
  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"28px 16px"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <span style={{color:"#8fa096",fontSize:11,letterSpacing:2,fontWeight:800}}>ESPACE ÉQUIPE</span>
      <h1 style={{fontSize:34,margin:"6px 0"}}>Modération SANKO</h1>
      <p style={{color:"#9baaa1"}}>Les signalements sont chargés et modifiés uniquement si les politiques d’administration Supabase l’autorisent.</p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"20px 0"}}>
        {["pending","reviewing","actioned","dismissed","all"].map(value=><button key={value} onClick={()=>setFilter(value)} style={{padding:"9px 12px",borderRadius:9,border:"1px solid "+(filter===value?"#287c55":"#385044"),background:filter===value?"#173326":"transparent",color:"#f4f8f5"}}>{value==="all"?"Tous":labels[value]} · {value==="all"?reports.length:reports.filter(item=>item.status===value).length}</button>)}
      </div>
      {error&&<p role="alert" style={{color:"#ffb5a8"}}>{error}</p>}
      {visible.length===0?<div style={{padding:26,border:"1px solid #263c32",borderRadius:16,background:"#101914",color:"#9baaa1"}}>Aucun signalement dans cette catégorie.</div>:<div style={{display:"grid",gap:12}}>
        {visible.map(report=><article key={report.table+report.id} style={{padding:16,border:"1px solid #30483b",borderRadius:14,background:"#101914"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><b>{report.category}</b><small style={{color:"#8fa096"}}>{new Date(report.created_at).toLocaleString("fr-FR")}</small></div>
          <p style={{margin:"10px 0",whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{report.reason}</p>
          <div style={{fontSize:11,color:"#8fa096",display:"grid",gap:4}}><span>Cible : {report.target}</span><span>Signalé par : {report.reporter}</span><span>Référence : {report.id}</span></div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:12}}><b style={{fontSize:12,color:"#b9c8be"}}>État : {labels[report.status]||report.status}</b><select aria-label="Changer le statut du signalement" value={report.status} disabled={!!busy} onChange={event=>updateStatus(report,event.target.value)} style={{padding:9,borderRadius:8,border:"1px solid #385044",background:"#0a120e",color:"#f4f8f5"}}>{statuses.map(status=><option key={status} value={status}>{labels[status]}</option>)}</select></div>
        </article>)}
      </div>}
    </div>
  </main>;
}

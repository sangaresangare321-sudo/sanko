"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { createClient } from "@/lib/supabase/client";

type TableName = "signalements" | "user_reports" | "content_reports";
type ReportItem = { id:string; table:TableName; category:string; target:string; target_user_id:string|null; reporter:string; reason:string; status:string; created_at:string; content_preview:string; author_username:string; author_full_name:string; author_created_at:string|null; author_posts_count:number; author_reports_count:number; severity_score:number };
const statuses=["pending","reviewing","actioned","dismissed"] as const;
const labels:Record<string,string>={pending:"À examiner",reviewing:"En cours",actioned:"Action prise",dismissed:"Classé"};
function severity(reason:string) {
  const text=reason.toLowerCase();
  if(/menace|violence|chantage|mineur|exploitation|danger|harcèlement/.test(text)) return 3;
  if(/arnaque|fraude|usurpation|intimidation|haine|nudité/.test(text)) return 2;
  if(/spam|publicité|faux|robot/.test(text)) return 1;
  return 0;
}
export default function ModerationDashboard({initialReports}:{initialReports:ReportItem[]}) {
  const [reports,setReports]=useState(initialReports);
  const [filter,setFilter]=useState("pending");
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const visible=useMemo(()=>reports.filter(report=>filter==="all"||report.status===filter).sort((a,b)=>b.severity_score-a.severity_score||severity(b.reason)-severity(a.reason)||new Date(a.created_at).getTime()-new Date(b.created_at).getTime()),[reports,filter]);
  async function updateStatus(report:ReportItem,status:string) {
    if(busy) return;
    setBusy(report.id);setError("");
    const {error:dbError}=await createClient().rpc("admin_update_report_status",{report_table:report.table,report_id:report.id,new_status:status});
    if(dbError) setError("Action refusée : "+dbError.message);
    else setReports(current=>current.map(item=>item.id===report.id?{...item,status}:item));
    setBusy("");
  }
  async function moderateUser(report:ReportItem, action:"warn"|"suspend") {
    if(busy) return;
    setBusy(report.id);setError("");
    const supabase=createClient();
    if(!report.target_user_id){setError("Le compte associé à ce signalement est introuvable.");setBusy("");return;}
    const result=action==="warn"
      ? await supabase.rpc("admin_warn_user",{target_user_id:report.target_user_id,warning_text:"Merci de respecter les règles de la communauté SANKO."})
      : await supabase.rpc("suspend_reported_user",{target_user_id:report.target_user_id});
    if(result.error) setError("Action impossible : "+result.error.message);
    else setError(action==="warn"?"Avertissement envoyé.":"Compte suspendu pour 7 jours.");
    setBusy("");
  }
  async function hideContent(report:ReportItem) {
    if(busy) return;
    setBusy(report.id);setError("");
    const supabase=createClient();
    const result=report.table==="signalements"
      ? await supabase.rpc("hide_reported_post",{target_post_id:report.target})
      : report.table==="content_reports"
        ? await supabase.rpc("hide_reported_content",{target_report_id:report.id})
        : {error:{message:"Ce signalement concerne un compte, pas une publication."}};
    if(result.error) setError("Masquage impossible : "+result.error.message);
    else {
      if(report.table==="signalements") await supabase.rpc("admin_update_report_status",{report_table:report.table,report_id:report.id,new_status:"actioned"});
      setReports(current=>current.map(item=>item.id===report.id?{...item,status:"actioned"}:item));
    }
    setBusy("");
  }
  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"28px 16px"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <a href="/admin" style={{color:"#45d99b",textDecoration:"none",fontWeight:700}}>← Retour au cockpit</a>
      <span style={{display:"block",marginTop:18,color:"#8fa096",fontSize:11,letterSpacing:2,fontWeight:800}}>ESPACE ADMINISTRATEUR · AAL2</span>
      <h1 style={{fontSize:34,margin:"6px 0"}}>File de modération</h1>
      <p style={{color:"#9baaa1"}}>Les signalements les plus sensibles apparaissent en premier. Le masquage conserve une trace au lieu d’effacer définitivement les preuves.</p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"20px 0"}}>
        {["pending","reviewing","actioned","dismissed","all"].map(value=><button key={value} onClick={()=>setFilter(value)} style={{padding:"9px 12px",borderRadius:9,border:"1px solid "+(filter===value?"#287c55":"#385044"),background:filter===value?"#173326":"transparent",color:"#f4f8f5"}}>{value==="all"?"Tous":labels[value]} · {value==="all"?reports.length:reports.filter(item=>item.status===value).length}</button>)}
      </div>
      {error&&<p role="alert" style={{color:"#ffb5a8"}}>{error}</p>}
      {visible.length===0?<div style={{padding:26,border:"1px solid #263c32",borderRadius:16,background:"#101914",color:"#9baaa1"}}>Aucun signalement dans cette catégorie.</div>:<div style={{display:"grid",gap:12}}>
        {visible.map(report=><article key={report.table+report.id} style={{padding:16,border:"1px solid #30483b",borderRadius:14,background:"#101914"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}><b>{report.category}</b><small style={{color:"#8fa096"}}>{new Date(report.created_at).toLocaleString("fr-FR")}</small></div>
          <p style={{margin:"10px 0",whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{report.reason||"Motif non précisé"}</p>\n          {report.content_preview&&<div style={{padding:12,margin:"10px 0",borderRadius:9,background:"#0a120e",color:"#dce8df",fontSize:13,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}><b>Contenu signalé</b><p style={{margin:"6px 0 0"}}>{report.content_preview}</p></div>}\n          {report.target_user_id&&<div style={{fontSize:12,color:"#b7c5bc",margin:"8px 0"}}><b>Auteur :</b> {report.author_full_name||report.author_username||report.target_user_id} {report.author_username&&"(@"+report.author_username+")"} · {report.author_posts_count} publications · {report.author_reports_count} signalements reçus {report.author_created_at&&"· inscrit le "+new Date(report.author_created_at).toLocaleDateString("fr-FR")}</div>}
          <div style={{fontSize:11,color:"#8fa096",display:"grid",gap:4}}><span>Cible : {report.target}</span><span>Signalé par : {report.reporter}</span><span>Référence : {report.id}</span></div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginTop:12}}>
            <b style={{fontSize:12,color:"#b9c8be"}}>État : {labels[report.status]||report.status}</b>
            <button disabled={!!busy} onClick={()=>updateStatus(report,"reviewing")} style={actionStyle}>Garder / examiner</button>
            {(report.table==="signalements"||report.table==="content_reports")&&<button disabled={!!busy} onClick={()=>hideContent(report)} style={{...actionStyle,background:"#542b25"}}>Masquer le contenu</button>}{report.target_user_id&&<><button disabled={!!busy} onClick={()=>moderateUser(report,"warn")} style={actionStyle}>Avertir l’auteur</button><button disabled={!!busy} onClick={()=>moderateUser(report,"suspend")} style={{...actionStyle,background:"#542b25"}}>Suspendre 7 jours</button></>}
            <button disabled={!!busy} onClick={()=>updateStatus(report,"dismissed")} style={actionStyle}>Fermer</button>
          </div>
        </article>)}
      </div>}
    </div>
  </main>;
}
const actionStyle:CSSProperties={padding:"9px 11px",borderRadius:8,border:"1px solid #385044",background:"#173326",color:"#f4f8f5",cursor:"pointer",fontSize:12,fontWeight:700};

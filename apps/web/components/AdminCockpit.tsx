"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent, type CSSProperties } from "react";
import { createClient } from "@/lib/supabase/client";

type Flag = { id:string; flag_key:string; enabled:boolean; description:string; updated_at:string };
type AdminUser = { user_id:string; username:string|null; full_name:string|null; user_email:string|null; created_at:string; last_sign_in_at:string|null; suspended_until:string|null; posts_count:number; reports_count:number };
type Suspect = { user_id:string; username:string|null; full_name:string|null; user_email:string|null; created_at:string; posts_last_24h:number; reports_count:number; signal:string };
type Audit = { id:string; moderator_id:string|null; action:string; target_type:string; target_id:string; created_at:string };
type DeletionRequest = { id:string; email:string; username:string; details:string; status:"pending"|"reviewing"|"completed"|"rejected"; created_at:string; processed_at:string|null; admin_note:string };
type Metrics = { users_total?:number; users_today?:number; users_previous_day?:number; users_last_hour?:number; users_previous_hour?:number; posts_total?:number; posts_today?:number; posts_previous_day?:number; posts_last_hour?:number; posts_previous_hour?:number; reports_pending?:number; errors_24h?:number };

const pausedFeatureFlags = new Set(["market_enabled","communities_enabled"]);
const names:Record<string,string> = { maintenance_mode:"Mode maintenance", signup_paused:"Pause des inscriptions", videos_enabled:"SANNESS Vidéos", market_enabled:"SANNESS Marché", messages_enabled:"Messagerie", communities_enabled:"Communautés", publishing_enabled:"Publication" };
const fmt=(v?:number)=>Number(v??0).toLocaleString("fr-FR");

export default function AdminCockpit({initialMetrics,initialFlags,initialAudit}:{initialMetrics:Metrics;initialFlags:Flag[];initialAudit:Audit[]}) {
  const [tab,setTab]=useState("overview");
  const [metrics,setMetrics]=useState(initialMetrics);
  const [flags,setFlags]=useState(initialFlags);
  const [audit,setAudit]=useState(initialAudit);
  const [query,setQuery]=useState("");
  const [users,setUsers]=useState<AdminUser[]>([]);
  const [suspects,setSuspects]=useState<Suspect[]>([]);
  const [busy,setBusy]=useState("");
  const [notice,setNotice]=useState("");
  const [deletionRequests,setDeletionRequests]=useState<DeletionRequest[]>([]);
  const [deletionLoading,setDeletionLoading]=useState(false);

  const refresh=useCallback(async()=>{
    const supabase=createClient();
    const [m,f,a]=await Promise.all([supabase.rpc("admin_dashboard_snapshot"),supabase.rpc("admin_list_feature_flags"),supabase.rpc("admin_get_audit")]);
    if(!m.error) setMetrics(m.data??{});
    if(!f.error) setFlags(f.data??[]);
    if(!a.error) setAudit(a.data??[]);
  },[]);
  const loadUsers=useCallback(async()=>{
    if(!query.trim()) return;
    setBusy("search");setNotice("");
    const {data,error}=await createClient().rpc("admin_search_users",{search_text:query.trim()});
    if(error) setNotice(error.message); else setUsers(data??[]);
    setBusy("");
  },[query]);
  const loadDeletionRequests=useCallback(async()=>{
    setDeletionLoading(true);setNotice("");
    const {data,error}=await createClient().from("account_deletion_requests")
      .select("id,email,username,details,status,created_at,processed_at,admin_note")
      .order("created_at",{ascending:true}).limit(100);
    if(error) setNotice("Impossible de charger les demandes externes : "+error.message);
    else setDeletionRequests((data??[]) as DeletionRequest[]);
    setDeletionLoading(false);
  },[]);

  useEffect(()=>{const timer=window.setInterval(()=>{void refresh();},30000);return()=>window.clearInterval(timer);},[refresh]);

  async function toggleFlag(flag:Flag) {
    if(pausedFeatureFlags.has(flag.flag_key)){setNotice("Cette fonction reste en pause dans le code jusqu’à la validation complète de sa modération.");return;}
    setBusy(flag.flag_key);setNotice("");
    const {error}=await createClient().rpc("admin_set_feature_flag",{flag_name:flag.flag_key,flag_value:!flag.enabled});
    if(error) setNotice(error.message); else {setNotice("Interrupteur mis à jour.");await refresh();}
    setBusy("");
  }
  async function searchUsers(event:FormEvent<HTMLFormElement>) { event.preventDefault(); await loadUsers(); }
  async function findSuspects() {
    setBusy("suspects");setNotice("");
    const {data,error}=await createClient().rpc("admin_suspicious_users");
    if(error) setNotice(error.message); else setSuspects(data??[]);
    setBusy("");
  }
  async function sendPasswordReset(user:AdminUser) {
    if(!user.user_email) {setNotice("Aucune adresse e-mail disponible pour ce compte.");return;}
    setBusy(user.user_id);setNotice("");
    const {error}=await createClient().auth.resetPasswordForEmail(user.user_email,{redirectTo:window.location.origin+"/nouveau-mot-de-passe"});
    setNotice(error?"Envoi du lien impossible : "+error.message:"Lien de réinitialisation envoyé à "+user.user_email);
    setBusy("");
  }
  async function userAction(user:AdminUser,action:"suspend"|"reactivate"|"warn") {
    setBusy(user.user_id);setNotice("");
    const supabase=createClient();
    const result=action==="suspend"
      ? await supabase.rpc("suspend_reported_user",{target_user_id:user.user_id})
      : action==="reactivate"
        ? await supabase.rpc("admin_reactivate_user",{target_user_id:user.user_id})
        : await supabase.rpc("admin_warn_user",{target_user_id:user.user_id,warning_text:"Merci de respecter les règles et les standards de la communauté SANNESS."});
    if(result.error) setNotice(result.error.message);
    else {setNotice(action==="suspend"?"Compte suspendu pour 7 jours.":action==="reactivate"?"Compte réactivé.":"Avertissement envoyé.");await loadUsers();await refresh();}
    setBusy("");
  }

  async function updateDeletionRequest(request:DeletionRequest,status:"reviewing"|"completed"|"rejected") {
    if(busy) return;
    setBusy(request.id);setNotice("");
    const {error}=await createClient().from("account_deletion_requests").update({
      status,
      processed_at:status==="reviewing"?null:new Date().toISOString(),
      admin_note:request.admin_note||"",
    }).eq("id",request.id);
    if(error) setNotice("Mise à jour impossible : "+error.message);
    else {
      await loadDeletionRequests();
      setNotice(status==="completed"?"Demande marquée comme traitée. Vérifie que la suppression effective du compte et des données a bien été réalisée avant cette étape.":"Statut de la demande mis à jour.");
    }
    setBusy("");
  }

  const userDrop=Number(metrics.users_previous_hour??0)>=5 && Number(metrics.users_last_hour??0)<Number(metrics.users_previous_hour??0)*0.5;
  const postDrop=Number(metrics.posts_previous_hour??0)>=5 && Number(metrics.posts_last_hour??0)<Number(metrics.posts_previous_hour??0)*0.5;
  const nav=[["overview","Vue d’ensemble"],["users","Utilisateurs"],["flags","Urgence"],["audit","Journal"],["deletions","Demandes de suppression"]];
  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"24px 16px"}}>
    <div style={{maxWidth:1120,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <div><div style={{color:"#35d994",fontSize:11,fontWeight:900,letterSpacing:2}}>ACCÈS ADMINISTRATEUR · DOUBLE VÉRIFICATION</div><h1 style={{fontSize:32,margin:"6px 0"}}>Cockpit SANNESS</h1><p style={{color:"#9baaa1",margin:0}}>Centre de contrôle privé · actualisation automatique toutes les 30 secondes</p></div>
        <Link href="/" style={linkStyle}>← Retour à SANNESS</Link>
      </div>
      <nav style={{display:"flex",gap:8,flexWrap:"wrap",margin:"24px 0"}}>{nav.map(([key,label])=><button key={key} onClick={()=>{setTab(key);if(key==="deletions")void loadDeletionRequests();}} style={{...buttonStyle,background:tab===key?"#1c5b3d":"#111b15"}}>{label}</button>)}<Link href="/admin/revenus" style={{...buttonStyle,background:"#111b15",textDecoration:"none"}}>Mes revenus ↗</Link><Link href="/admin/moderation" style={{...buttonStyle,background:"#111b15",textDecoration:"none"}}>Modération ↗</Link></nav>
      {notice&&<p role="status" style={{padding:12,borderRadius:10,background:"#14271c",color:"#b9f5d2"}}>{notice}</p>}
      {tab==="overview"&&<section>
        {(userDrop||postDrop)&&<div role="alert" style={{padding:14,marginBottom:12,border:"1px solid #9b4d3e",borderRadius:12,background:"#321b18",color:"#ffd0c7",fontWeight:750}}>Alerte activité : baisse supérieure à 50 % sur la dernière heure par rapport à l’heure précédente ({userDrop?"inscriptions":""}{userDrop&&postDrop?" et ":""}{postDrop?"publications":""}). Vérifie immédiatement SANNESS.</div>}
        <div style={gridStyle}>
          {[
            ["Comptes",fmt(metrics.users_total),"+"+fmt(metrics.users_today)+" aujourd’hui"],
            ["Publications",fmt(metrics.posts_total),"+"+fmt(metrics.posts_today)+" aujourd’hui"],
            ["Signalements ouverts",fmt(metrics.reports_pending),"À traiter"],
            ["Erreurs remontées",fmt(metrics.errors_24h),"Sur 24 heures"]
          ].map(([title,value,sub])=><article key={title} style={cardStyle}><div style={{color:"#a9b8ae",fontSize:13}}>{title}</div><strong style={{display:"block",fontSize:32,margin:"8px 0"}}>{value}</strong><small style={{color:"#39d894"}}>{sub}</small></article>)}
        </div>
        <p style={{color:"#9baaa1",fontSize:13,marginTop:18}}>Inscriptions : aujourd’hui {fmt(metrics.users_today)} · hier {fmt(metrics.users_previous_day)}. Publications : aujourd’hui {fmt(metrics.posts_today)} · hier {fmt(metrics.posts_previous_day)}.</p>
        <p style={{color:"#9baaa1",fontSize:13}}>Comparaison horaire : inscriptions {fmt(metrics.users_last_hour)} / {fmt(metrics.users_previous_hour)} · publications {fmt(metrics.posts_last_hour)} / {fmt(metrics.posts_previous_hour)}. Une baisse de plus de 50 % après au moins 5 événements déclenche une alerte dans ce cockpit.</p><p style={{color:"#9baaa1",fontSize:13}}>Les erreurs sont celles réellement remontées par l’application sur les sessions connectées.</p>
      </section>}
      {tab==="users"&&<section style={cardStyle}>
        <h2>Recherche de comptes</h2><button type="button" disabled={!!busy} onClick={findSuspects} style={{...buttonStyle,marginBottom:12}}>Repérer les comptes suspects</button><form onSubmit={searchUsers} style={{display:"flex",gap:8,flexWrap:"wrap"}}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, identifiant ou UUID" style={inputStyle}/><button disabled={busy==="search"||!query.trim()} style={buttonStyle}>Rechercher</button></form>
        <div style={{display:"grid",gap:10,marginTop:16}}>{suspects.map(suspect=><article key={"suspect-"+suspect.user_id} style={{padding:14,border:"1px solid #8a5a35",borderRadius:12,background:"#251b12"}}><b>À vérifier · {suspect.full_name||suspect.username||"Compte SANNESS"}</b><div style={{fontSize:12,color:"#d6b58f"}}>{suspect.signal} · {suspect.posts_last_24h} publications/24h · {suspect.reports_count} signalements</div><div style={{fontSize:12,color:"#9baaa1"}}>{suspect.user_email||"E-mail indisponible"} · @{suspect.username||"—"}</div><div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}><button disabled={!!busy} onClick={()=>userAction({user_id:suspect.user_id,username:suspect.username,full_name:suspect.full_name,user_email:suspect.user_email,created_at:suspect.created_at,last_sign_in_at:null,suspended_until:null,posts_count:suspect.posts_last_24h,reports_count:suspect.reports_count},"warn")} style={buttonStyle}>Avertir</button><button disabled={!!busy} onClick={()=>userAction({user_id:suspect.user_id,username:suspect.username,full_name:suspect.full_name,user_email:suspect.user_email,created_at:suspect.created_at,last_sign_in_at:null,suspended_until:null,posts_count:suspect.posts_last_24h,reports_count:suspect.reports_count},"suspend")} style={{...buttonStyle,background:"#542b25"}}>Suspendre 7 jours</button></div></article>)}{users.map(user=><article key={user.user_id} style={{padding:14,border:"1px solid #30483b",borderRadius:12}}>
          <b>{user.full_name||user.username||"Compte SANNESS"}</b><div style={{color:"#9baaa1",fontSize:12,overflowWrap:"anywhere"}}>@{user.username||"—"} · {user.user_id}</div>
          <p style={{fontSize:12,color:"#b7c5bc"}}>{user.user_email||"E-mail indisponible"} · Inscrit le {new Date(user.created_at).toLocaleDateString("fr-FR")} · Dernière connexion : {user.last_sign_in_at?new Date(user.last_sign_in_at).toLocaleString("fr-FR"):"inconnue"} · {user.posts_count} publications · {user.reports_count} signalements reçus · {user.suspended_until&&new Date(user.suspended_until)>new Date()?"Suspendu jusqu’au "+new Date(user.suspended_until).toLocaleString("fr-FR"):"Actif"}</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button disabled={!!busy} onClick={()=>sendPasswordReset(user)} style={buttonStyle}>Envoyer réinitialisation</button><button disabled={!!busy} onClick={()=>userAction(user,"warn")} style={buttonStyle}>Avertir</button>{user.suspended_until&&new Date(user.suspended_until)>new Date()?<button disabled={!!busy} onClick={()=>userAction(user,"reactivate")} style={buttonStyle}>Réactiver</button>:<button disabled={!!busy} onClick={()=>userAction(user,"suspend")} style={{...buttonStyle,background:"#542b25"}}>Suspendre 7 jours</button>}</div>
        </article>)}</div>
        {users.length===0&&<p style={{color:"#9baaa1",fontSize:13}}>Recherche un nom ou un identifiant pour afficher les comptes.</p>}
      </section>}
      {tab==="flags"&&<section style={{display:"grid",gap:12}}><article style={cardStyle}><h2>Interrupteurs d’urgence</h2><p style={{color:"#9baaa1",fontSize:13}}>Ces commandes sont appliquées immédiatement, sans nouvelle publication de l’application.</p>{flags.map(flag=><div key={flag.flag_key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:"14px 0",borderTop:"1px solid #263c32"}}><div><b>{names[flag.flag_key]||flag.flag_key}</b><div style={{color:"#9baaa1",fontSize:12}}>{flag.description}</div></div><button disabled={!!busy||pausedFeatureFlags.has(flag.flag_key)} onClick={()=>toggleFlag(flag)} style={{...buttonStyle,background:pausedFeatureFlags.has(flag.flag_key)?"#3b3322":flag.enabled?"#6a3027":"#1c5b3d",cursor:pausedFeatureFlags.has(flag.flag_key)?"not-allowed":"pointer"}}>{pausedFeatureFlags.has(flag.flag_key)?"Pause sécurité":busy===flag.flag_key?"…":flag.flag_key==="maintenance_mode"?(flag.enabled?"Quitter maintenance":"Activer maintenance"):flag.flag_key==="signup_paused"?(flag.enabled?"Lever la pause":"Suspendre les inscriptions"):(flag.enabled?"Désactiver":"Activer")}</button></div>)}</article></section>}
      {tab==="audit"&&<section style={cardStyle}><h2>Journal de contrôle</h2><p style={{color:"#9baaa1",fontSize:13}}>100 dernières actions enregistrées côté base de données.</p><div style={{display:"grid",gap:8}}>{audit.map(item=><div key={item.id} style={{padding:"10px 0",borderTop:"1px solid #263c32"}}><b>{item.action}</b><div style={{fontSize:12,color:"#9baaa1"}}>{item.target_type} · {item.target_id} · {new Date(item.created_at).toLocaleString("fr-FR")}</div><div style={{fontSize:11,color:"#718078"}}>Modérateur : {item.moderator_id || "Compte supprimé"}</div></div>)}</div>{audit.length===0&&<p style={{color:"#9baaa1"}}>Aucune action enregistrée pour le moment.</p>}</section>}
      {tab==="deletions"&&<section style={{display:"grid",gap:12}}>
        <article style={cardStyle}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><h2 style={{margin:0}}>Demandes externes de suppression</h2><button type="button" disabled={deletionLoading||!!busy} onClick={()=>void loadDeletionRequests()} style={buttonStyle}>{deletionLoading?"Actualisation…":"Actualiser"}</button></div>
          <p style={{color:"#9baaa1",fontSize:13,lineHeight:1.6}}>Cette liste est protégée par les règles administrateur et la double vérification. Une demande enregistrée ne supprime pas automatiquement un compte. Vérifie l’identité du demandeur, réalise la suppression complète par la procédure sécurisée, puis marque la demande comme traitée. Ne marque jamais une demande terminée avant d’avoir vérifié la suppression effective.</p>
          {deletionLoading?<p style={{color:"#9baaa1"}}>Chargement…</p>:deletionRequests.length===0?<p style={{color:"#9baaa1"}}>Aucune demande externe enregistrée.</p>:<div style={{display:"grid",gap:10}}>{deletionRequests.map(request=><article key={request.id} style={{padding:14,border:"1px solid #30483b",borderRadius:12,background:"#0b130e"}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><b>{request.email}</b><span style={{fontSize:12,color:"#9baaa1"}}>{request.status==="pending"?"À examiner":request.status==="reviewing"?"En cours":request.status==="completed"?"Terminée":"Rejetée"}</span></div>
            <div style={{fontSize:12,color:"#b7c5bc",marginTop:6}}>Nom d’utilisateur : {request.username||"Non renseigné"} · Reçue le {new Date(request.created_at).toLocaleString("fr-FR")}</div>
            {request.details&&<p style={{fontSize:13,whiteSpace:"pre-wrap",overflowWrap:"anywhere",color:"#dce8df"}}>{request.details}</p>}
            {request.processed_at&&<small style={{color:"#83948a"}}>Mise à jour : {new Date(request.processed_at).toLocaleString("fr-FR")}</small>}
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}>
              <button type="button" disabled={!!busy||request.status==="reviewing"} onClick={()=>void updateDeletionRequest(request,"reviewing")} style={buttonStyle}>Prendre en charge</button>
              <button type="button" disabled={!!busy||request.status==="completed"} onClick={()=>void updateDeletionRequest(request,"completed")} style={{...buttonStyle,background:"#1c5b3d"}}>Marquer traitée après suppression</button>
              <button type="button" disabled={!!busy||request.status==="rejected"} onClick={()=>void updateDeletionRequest(request,"rejected")} style={{...buttonStyle,background:"#542b25"}}>Rejeter</button>
            </div>
          </article>)}</div>}
          <small style={{color:"#718078"}}>Aucune notification automatique n’est envoyée par cette file. Le responsable doit la consulter régulièrement et traiter immédiatement les demandes sensibles.</small>
        </article>
      </section>}
    </div>
  </main>;
}

const gridStyle:CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12};
const cardStyle:CSSProperties={padding:18,border:"1px solid #2c4437",borderRadius:14,background:"#101914"};
const buttonStyle:CSSProperties={padding:"10px 14px",borderRadius:9,border:"1px solid #385044",color:"#f4f8f5",cursor:"pointer",fontWeight:700};
const inputStyle:CSSProperties={flex:"1 1 240px",padding:12,borderRadius:9,border:"1px solid #385044",background:"#0a120e",color:"#f4f8f5"};
const linkStyle:CSSProperties={color:"#45d99b",fontWeight:700,textDecoration:"none"};

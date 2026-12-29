"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import ReportButton from "@/components/ReportButton";

type Community = { id: string; nom: string | null; description: string | null; createur: string | null };
type Member = { id: string; full_name: string | null; username: string | null; nom: string | null; prenom: string | null };
type GroupMessage = { id: string; group_id: string; sender_id: string; texte: string; created_at: string; moderation_hidden_at?: string | null };
function memberName(member?: Member) {
  return member?.full_name?.trim() || [member?.prenom, member?.nom].filter(Boolean).join(" ") || member?.username || "Membre SANKO";
}
export default function CommunitiesHub({ currentUserId, initialGroups, initialMessages, members }: {
  currentUserId: string; initialGroups: Community[]; initialMessages: GroupMessage[]; members: Member[];
}) {
  const [groups, setGroups] = useState(initialGroups);
  const [messages, setMessages] = useState(initialMessages);
  const [activeGroupId, setActiveGroupId] = useState(initialGroups[0]?.id ?? "");
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [draft, setDraft] = useState("");
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const supabase = useMemo(() => createClient(), []);
  const memberById = useMemo(() => new Map(members.map(member => [member.id, member])), [members]);
  const activeGroup = groups.find(group => group.id === activeGroupId);
  const thread = messages.filter(message => message.group_id === activeGroupId).sort((a,b)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime());

  useEffect(() => {
    const channel = supabase.channel("sanko-public-community-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages" }, payload => {
        const incoming = payload.new as GroupMessage;
        setMessages(current => current.some(message => message.id === incoming.id) ? current : [...current, incoming]);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "group_messages" }, payload => {
        const updated = payload.new as GroupMessage;
        setMessages(current => updated.moderation_hidden_at
          ? current.filter(message => message.id !== updated.id)
          : current.map(message => message.id === updated.id ? updated : message));
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase]);

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nom = groupName.trim();
    if (!nom || creating) return;
    setCreating(true); setError("");
    const { data, error: createError } = await supabase.from("groupes")
      .insert({ nom, description: groupDescription.trim() || null, createur: currentUserId })
      .select("id,nom,description,createur").single();
    if (createError) setError("Impossible de créer la communauté. Réessaie.");
    else if (data) { setGroups(current => [data as Community, ...current]); setActiveGroupId(data.id); setGroupName(""); setGroupDescription(""); }
    setCreating(false);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const texte = draft.trim();
    if (!texte || !activeGroupId || sending) return;
    setSending(true); setError("");
    const { data, error: sendError } = await supabase.from("group_messages")
      .insert({ group_id: activeGroupId, sender_id: currentUserId, texte })
      .select("id,group_id,sender_id,texte,created_at").single();
    if (sendError) setError("Message non envoyé. Vérifie ta connexion puis réessaie.");
    else if (data) { setMessages(current => current.some(message => message.id === data.id) ? current : [...current, data as GroupMessage]); setDraft(""); }
    setSending(false);
  }

  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"28px 16px"}}>
    <div style={{maxWidth:1120,margin:"0 auto"}}>
      <Link href="/" style={{color:"#42d995",textDecoration:"none"}}>← Retour à l’accueil</Link>
      <header style={{margin:"22px 0"}}><span style={{color:"#8fa096",fontSize:11,letterSpacing:2,fontWeight:800}}>ENSEMBLE, PLUS LOIN</span><h1 style={{fontSize:34,margin:"6px 0"}}>Communautés SANKO</h1><p style={{color:"#9baaa1",margin:0}}>Rejoins des espaces publics autour de tes centres d’intérêt, ou crée le tien.</p></header>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",minHeight:650,border:"1px solid #263c32",borderRadius:20,overflow:"hidden",background:"#101914"}}>
        <aside style={{padding:16,borderRight:"1px solid #263c32"}}>
          <form onSubmit={createGroup} style={{padding:14,border:"1px solid #30483b",borderRadius:14,background:"#0b1510",marginBottom:18}}>
            <b style={{display:"block",marginBottom:10}}>Créer une communauté</b>
            <input value={groupName} onChange={event=>setGroupName(event.target.value)} required maxLength={70} placeholder="Nom de la communauté" aria-label="Nom de la communauté" style={{width:"100%",boxSizing:"border-box",padding:10,borderRadius:9,border:"1px solid #30483b",background:"#101914",color:"#f4f8f5",marginBottom:8}}/>
            <textarea value={groupDescription} onChange={event=>setGroupDescription(event.target.value)} maxLength={240} rows={2} placeholder="Description (facultative)" aria-label="Description de la communauté" style={{width:"100%",boxSizing:"border-box",padding:10,borderRadius:9,border:"1px solid #30483b",background:"#101914",color:"#f4f8f5",resize:"vertical",marginBottom:8}}/>
            <button disabled={!groupName.trim()||creating} style={{width:"100%",padding:10,border:0,borderRadius:9,background:"#20d58a",color:"#062014",fontWeight:800,cursor:"pointer"}}>{creating?"Création…":"Créer l’espace"}</button>
          </form>
          <div style={{fontSize:11,color:"#8fa096",letterSpacing:1.5,fontWeight:800,marginBottom:10}}>ESPACES PUBLICS · {groups.length}</div>
          {groups.length===0?<p style={{color:"#9baaa1",fontSize:13}}>Aucune communauté pour le moment. Crée le premier espace.</p>:groups.map(group=><button key={group.id} onClick={()=>setActiveGroupId(group.id)} style={{width:"100%",textAlign:"left",padding:12,marginBottom:7,borderRadius:12,border:activeGroupId===group.id?"1px solid #287c55":"1px solid transparent",background:activeGroupId===group.id?"#173326":"transparent",color:"#f4f8f5",cursor:"pointer"}}><b style={{display:"block"}}>{group.nom||"Communauté SANKO"}</b><small style={{display:"block",color:"#9baaa1",marginTop:4}}>{group.description||"Espace de discussion public"}</small></button>)}
        </aside>
        <section style={{display:"flex",flexDirection:"column",minWidth:0}}>
          {activeGroup?<><header style={{padding:18,borderBottom:"1px solid #263c32"}}><span style={{fontSize:10,letterSpacing:1.5,color:"#42d995",fontWeight:800}}>COMMUNAUTÉ PUBLIQUE</span><h2 style={{margin:"5px 0",fontSize:22}}>{activeGroup.nom}</h2><p style={{margin:0,color:"#9baaa1",fontSize:13}}>{activeGroup.description||"Un espace ouvert aux membres actifs de SANKO."}</p><div style={{marginTop:10}}><ReportButton targetId={activeGroup.id} targetType="community" currentUserId={currentUserId} reportedUserId={activeGroup.createur} /></div></header>
            <div style={{padding:18,flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:12}}>
              {thread.length===0?<div style={{margin:"auto",textAlign:"center",color:"#9baaa1"}}><div style={{fontSize:32}}>✦</div><b style={{color:"#f4f8f5"}}>Lance la discussion</b><p style={{fontSize:13}}>Sois le premier à partager une idée.</p></div>:thread.map(message=><article key={message.id} style={{padding:12,borderRadius:13,background:"#17251d",border:"1px solid #30483b"}}><b style={{fontSize:12,color:"#42d995"}}>{memberName(memberById.get(message.sender_id))}{message.sender_id===currentUserId?" · Toi":""}</b><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",lineHeight:1.5,margin:"6px 0"}}>{message.texte}</p><small style={{color:"#829489"}}>{new Date(message.created_at).toLocaleString("fr-FR")}</small>{message.sender_id!==currentUserId&&<div style={{marginTop:7}}><ReportButton targetId={message.id} targetType="group_message" currentUserId={currentUserId} reportedUserId={message.sender_id} /></div>}</article>)}
            </div>
            <form onSubmit={sendMessage} style={{padding:14,borderTop:"1px solid #263c32",display:"flex",gap:10,alignItems:"end"}}><textarea value={draft} onChange={event=>setDraft(event.target.value)} maxLength={4000} rows={2} placeholder="Partager avec la communauté…" aria-label="Écrire dans la communauté" style={{flex:1,minWidth:0,resize:"vertical",padding:12,borderRadius:12,border:"1px solid #30483b",background:"#0a120e",color:"#f4f8f5",font:"inherit"}}/><button type="submit" disabled={!draft.trim()||sending} style={{padding:"12px 16px",border:0,borderRadius:12,background:"#20d58a",color:"#062014",fontWeight:800,cursor:"pointer"}}>{sending?"Envoi…":"Publier"}</button></form>
          </>:<div style={{margin:"auto",padding:24,textAlign:"center",color:"#9baaa1"}}>Crée ou sélectionne une communauté.</div>}
          {error&&<p role="alert" style={{color:"#ffb5a8",padding:"0 16px 12px",margin:0,fontSize:13}}>{error}</p>}
        </section>
      </div>
      <p style={{color:"#73857a",fontSize:12,marginTop:12}}>Les communautés présentes ici sont publiques : leurs discussions sont visibles par les membres connectés. Les groupes privés et leurs invitations ne sont pas encore activés.</p>
    </div>
  </main>;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import ReportButton from "@/components/ReportButton";

type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  nom: string | null;
  prenom: string | null;
  avatar_url: string | null;
  photo: string | null;
};
type DirectMessage = {
  id: string;
  expediteur_id: string | null;
  destinataire_id: string;
  texte: string;
  created_at: string;
};
function profileName(profile?: Profile) {
  return profile?.full_name?.trim() || [profile?.prenom, profile?.nom].filter(Boolean).join(" ") || profile?.username || "Membre SANNESS";
}
function initials(value: string) {
  return value.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "S";
}

export default function MessagesInbox({ currentUserId, profiles, initialMessages, initialSelectedId }: {
  currentUserId: string;
  profiles: Profile[];
  initialMessages: DirectMessage[];
  initialSelectedId: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(true);
  const [realtimeStatus, setRealtimeStatus] = useState("CONNECTING");
  const supabase = useMemo(() => createClient(), []);

  const profileById = useMemo(() => new Map(profiles.map(profile => [profile.id, profile])), [profiles]);
  const conversations = useMemo(() => {
    const ids = new Set<string>();
    for (const message of messages) {
      const peer = message.expediteur_id === currentUserId ? message.destinataire_id : message.expediteur_id;
      if (peer && peer !== currentUserId) ids.add(peer);
    }
    return profiles.filter(profile => ids.has(profile.id));
  }, [messages, profiles, currentUserId]);
  const contacts = [...conversations, ...profiles.filter(profile => !conversations.some(conversation => conversation.id === profile.id))];
  const filteredContacts = contacts.filter(profile => profileName(profile).toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")) || (profile.username ?? "").toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")));
  const activeId = selectedId && filteredContacts.some(profile => profile.id === selectedId) ? selectedId : filteredContacts[0]?.id ?? "";
  const activeProfile = profileById.get(activeId);
  const thread = messages.filter(message =>
    (message.expediteur_id === currentUserId && message.destinataire_id === activeId) ||
    (message.expediteur_id === activeId && message.destinataire_id === currentUserId)
  ).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => { window.removeEventListener("online", updateOnline); window.removeEventListener("offline", updateOnline); };
  }, []);

  useEffect(() => {
    const channel = supabase.channel("sanko-direct-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, payload => {
        const incoming = payload.new as DirectMessage;
        if (incoming.expediteur_id !== currentUserId && incoming.destinataire_id !== currentUserId) return;
        setMessages(current => current.some(message => message.id === incoming.id) ? current : [...current, incoming]);
      })
      .subscribe(status => setRealtimeStatus(status));
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, currentUserId]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !activeId || sending) return;
    setSending(true);
    setError("");
    const { data, error: sendError } = await supabase.from("messages")
      .insert({ expediteur_id: currentUserId, destinataire_id: activeId, texte: text })
      .select("id,expediteur_id,destinataire_id,texte,created_at")
      .single();
    if (sendError) {
      setError(sendError.message.includes("blocked") ? "Cette conversation n’est pas disponible." : "Message non envoyé. Vérifie ta connexion puis réessaie.");
    } else if (data) {
      setMessages(current => current.some(message => message.id === data.id) ? current : [...current, data as DirectMessage]);
      setDraft("");
    }
    setSending(false);
  }

  return <main style={{minHeight:"100vh",background:"#080d0b",color:"#f4f8f5",padding:"28px 16px"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <Link href="/" style={{color:"#42d995",textDecoration:"none"}}>← Retour à l’accueil</Link>
      <header style={{margin:"22px 0",display:"flex",justifyContent:"space-between",alignItems:"end",gap:16,flexWrap:"wrap"}}>
        <div><span style={{color:"#8fa096",fontSize:11,letterSpacing:2,fontWeight:800}}>RESTER CONNECTÉ</span><h1 style={{fontSize:34,margin:"6px 0"}}>Messages</h1><p style={{color:"#9baaa1",margin:0}}>Tes conversations privées, au même endroit.</p><p aria-live="polite" style={{color:online?"#78e5a9":"#ffbf8a",fontSize:12,margin:"8px 0 0"}}>{online ? (realtimeStatus==="SUBSCRIBED"?"● Connexion active":"● Connexion en cours…") : "● Hors ligne — ton brouillon est conservé."}</p></div>
      </header>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))",minHeight:620,border:"1px solid #263c32",borderRadius:20,overflow:"hidden",background:"#101914"}}>
        <aside style={{borderRight:"1px solid #263c32",padding:16}}>
          <input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Rechercher un contact…" aria-label="Rechercher un contact" style={{width:"100%",boxSizing:"border-box",padding:12,borderRadius:12,border:"1px solid #30483b",background:"#0a120e",color:"#f4f8f5",marginBottom:14}}/>
          <div style={{fontSize:11,color:"#8fa096",letterSpacing:1.5,fontWeight:800,marginBottom:10}}>CONVERSATIONS</div>
          {filteredContacts.length===0?<p style={{color:"#9baaa1",fontSize:13}}>Aucun contact trouvé.</p>:filteredContacts.map(profile=>{
            const last=messages.filter(message=>(message.expediteur_id===currentUserId&&message.destinataire_id===profile.id)||(message.expediteur_id===profile.id&&message.destinataire_id===currentUserId)).sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime())[0];
            return <button key={profile.id} onClick={()=>setSelectedId(profile.id)} style={{width:"100%",display:"flex",gap:10,alignItems:"center",textAlign:"left",padding:10,marginBottom:6,border:activeId===profile.id?"1px solid #287c55":"1px solid transparent",borderRadius:12,background:activeId===profile.id?"#173326":"transparent",color:"#f4f8f5",cursor:"pointer"}}>
              <span style={{width:40,height:40,borderRadius:14,background:"#24523b",display:"grid",placeItems:"center",fontWeight:800,flexShrink:0,overflow:"hidden"}}>{profile.avatar_url||profile.photo?<img src={profile.avatar_url||profile.photo||""} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:initials(profileName(profile))}</span>
              <span style={{minWidth:0,flex:1}}><b style={{display:"block",fontSize:13}}>{profileName(profile)}</b><small style={{display:"block",color:"#9baaa1",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{last?.texte??(profile.username?"@"+profile.username:"Commencer une conversation")}</small></span>
            </button>;
          })}
        </aside>
        <div style={{display:"flex",flexDirection:"column",minWidth:0}}>
          {activeProfile?<><div style={{padding:16,borderBottom:"1px solid #263c32",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}><span style={{width:42,height:42,borderRadius:14,background:"#24523b",display:"grid",placeItems:"center",fontWeight:800}}>{initials(profileName(activeProfile))}</span><div style={{flex:1,minWidth:120}}><b>{profileName(activeProfile)}</b><div style={{color:"#8fa096",fontSize:12}}>{activeProfile.username?"@"+activeProfile.username:"Membre SANNESS"}</div></div>{<Link href={`/profil/${activeProfile.username || activeProfile.id}`} style={{color:"#42d995",fontSize:12,textDecoration:"none",fontWeight:800}}>Voir le profil · Bloquer</Link>}</div>
            <div style={{padding:18,flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:10}}>
              {thread.length===0?<div style={{margin:"auto",textAlign:"center",color:"#9baaa1"}}><div style={{fontSize:30,marginBottom:8}}>✉</div><b>Début de conversation</b><p style={{fontSize:13}}>Envoie un premier message à {profileName(activeProfile)}.</p></div>:thread.map(message=><div key={message.id} style={{alignSelf:message.expediteur_id===currentUserId?"flex-end":"flex-start",maxWidth:"min(78%,520px)",padding:"11px 14px",borderRadius:16,background:message.expediteur_id===currentUserId?"#1d6b49":"#1c2a22",border:"1px solid #30483b"}}><div style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",lineHeight:1.5}}>{message.texte}</div><small style={{display:"block",textAlign:"right",color:"#b0c0b5",fontSize:10,marginTop:5}}>{new Date(message.created_at).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</small>{message.expediteur_id&&message.expediteur_id!==currentUserId&&<div style={{marginTop:7}}><ReportButton targetId={message.id} targetType="message" currentUserId={currentUserId} reportedUserId={message.expediteur_id} /></div>}</div>)}
            </div>
            <form onSubmit={sendMessage} style={{padding:14,borderTop:"1px solid #263c32",display:"flex",gap:10,alignItems:"end"}}><textarea value={draft} onChange={event=>setDraft(event.target.value)} maxLength={4000} rows={2} placeholder="Écrire un message…" aria-label="Écrire un message" style={{flex:1,resize:"vertical",minWidth:0,padding:12,borderRadius:12,border:"1px solid #30483b",background:"#0a120e",color:"#f4f8f5",font:"inherit"}}/><button disabled={!draft.trim()||sending||!online} type="submit" style={{padding:"12px 16px",border:0,borderRadius:12,background:"#20d58a",color:"#062014",fontWeight:800,cursor:"pointer",opacity:!draft.trim()||sending?0.5:1}}>{sending?"Envoi…":"Envoyer"}</button></form>
            {error&&<p role="alert" style={{color:"#ffb5a8",padding:"0 16px 12px",margin:0,fontSize:13}}>{error}</p>}
          </>:<div style={{margin:"auto",padding:24,textAlign:"center",color:"#9baaa1"}}><h2 style={{color:"#f4f8f5"}}>Aucun contact disponible</h2><p>Découvre des membres pour commencer à discuter.</p><Link href="/decouvrir" style={{color:"#42d995"}}>Découvrir SANNESS</Link></div>}
        </div>
      </section>
      <p style={{color:"#73857a",fontSize:12,marginTop:12}}>Conversations privées : aucune publicité dans les messages. En cas de coupure réseau, ton texte reste dans le champ pour être renvoyé lorsque la connexion revient.</p>
    </div>
  </main>;
}

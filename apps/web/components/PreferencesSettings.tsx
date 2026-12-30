"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Preferences = {
  theme: "dark" | "light" | "system";
  text_size: "small" | "normal" | "large";
  autoplay_videos: boolean;
  notify_messages: boolean;
  notify_comments: boolean;
  notify_mentions: boolean;
  notify_likes: boolean;
  notify_follows: boolean;
};
const defaults: Preferences = { theme: "dark", text_size: "normal", autoplay_videos: true, notify_messages: true, notify_comments: true, notify_mentions: true, notify_likes: true, notify_follows: true };
const labels: Record<keyof Pick<Preferences,"notify_messages"|"notify_comments"|"notify_mentions"|"notify_likes"|"notify_follows">,string> = {
  notify_messages: "Messages", notify_comments: "Commentaires", notify_mentions: "Mentions", notify_likes: "J’aime et réactions", notify_follows: "Nouveaux abonnés"
};

export default function PreferencesSettings() {
  const [prefs,setPrefs]=useState<Preferences>(defaults);
  const [visibility,setVisibility]=useState("public");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  function applyAppearance(value: Preferences) {
    const root=document.documentElement;
    root.dataset.theme=value.theme==="system"?(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):value.theme;
    root.dataset.textSize=value.text_size;
  }
  useEffect(()=>{(async()=>{
    const supabase=createClient();
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){window.location.assign("/connexion");return;}
    const [{data:p},{data:profile}]=await Promise.all([
      supabase.from("user_preferences").select("theme,text_size,autoplay_videos,notify_messages,notify_comments,notify_mentions,notify_likes,notify_follows").eq("user_id",user.id).maybeSingle(),
      supabase.from("profiles").select("visibilite").eq("id",user.id).maybeSingle()
    ]);
    const next={...defaults,...(p||{})} as Preferences;
    setPrefs(next); applyAppearance(next);
    setVisibility(profile?.visibilite==="amis"?"amis":profile?.visibilite==="private"?"private":"public");
    setLoading(false);
  })();},[]);

  async function save(){
    setSaving(true);setError("");setMessage("");
    try{
      const supabase=createClient();
      const {data:{user}}=await supabase.auth.getUser();
      if(!user) throw new Error("Session expirée. Reconnectez-vous.");
      const {error:prefError}=await supabase.from("user_preferences").upsert({user_id:user.id,...prefs,updated_at:new Date().toISOString()},{onConflict:"user_id"});
      if(prefError) throw prefError;
      const {error:profileError}=await supabase.from("profiles").update({visibilite:visibility}).eq("id",user.id);
      if(profileError) throw profileError;
      applyAppearance(prefs);
      setMessage("Vos préférences ont été enregistrées.");
    }catch(e){setError(e instanceof Error?e.message:"Enregistrement impossible.");}
    finally{setSaving(false);}
  }

  if(loading) return <main style={s.page}><p>Chargement de vos préférences…</p></main>;
  return <main style={s.page}><div style={s.wrap}>
    <Link href="/parametres" style={s.back}>← Retour aux paramètres</Link>
    <p style={s.eyebrow}>PERSONNALISATION</p><h1 style={s.title}>Préférences et confidentialité</h1>
    <p style={s.copy}>Choisissez l’apparence de SANNESS, les alertes que vous souhaitez afficher et la visibilité de votre profil.</p>
    <section style={s.card}><h2 style={s.h2}>Apparence</h2>
      <label style={s.label}>Thème
        <select style={s.control} value={prefs.theme} onChange={e=>setPrefs(p=>({...p,theme:e.target.value as Preferences["theme"]}))}>
          <option value="dark">Sombre</option><option value="light">Clair</option><option value="system">Selon mon appareil</option>
        </select>
      </label>
      <label style={s.label}>Taille du texte
        <select style={s.control} value={prefs.text_size} onChange={e=>setPrefs(p=>({...p,text_size:e.target.value as Preferences["text_size"]}))}>
          <option value="small">Petite</option><option value="normal">Normale</option><option value="large">Grande</option>
        </select>
      </label>
      <label style={s.toggle}><span>Lire automatiquement les vidéos (sans son)</span><input type="checkbox" checked={prefs.autoplay_videos} onChange={e=>setPrefs(p=>({...p,autoplay_videos:e.target.checked}))}/></label>
      <p style={s.hint}>Le thème et la taille du texte sont appliqués à l’application web, y compris sur mobile.</p>
    </section>
    <section id="notifications" style={s.card}><h2 style={s.h2}>Alertes affichées</h2><p style={s.hint}>Désactivez les catégories que vous ne souhaitez plus voir dans votre centre de notifications. Les alertes masquées restent dans votre compte et peuvent réapparaître si vous réactivez la catégorie.</p>
      {Object.entries(labels).map(([key,label])=><label key={key} style={s.toggle}><span>{label}</span><input type="checkbox" checked={Boolean(prefs[key as keyof Preferences])} onChange={e=>setPrefs(p=>({...p,[key]:e.target.checked}))}/></label>)}
    </section>
    <section style={s.card}><h2 style={s.h2}>Visibilité du profil</h2>
      <label style={s.label}>Qui peut voir mon profil ?
        <select style={s.control} value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="public">Profil public</option><option value="amis">Amis uniquement</option><option value="private">Profil privé</option></select>
      </label>
      <p style={s.hint}>Votre adresse e-mail n’est jamais publiée sur votre profil par ce réglage.</p>
    </section>
    {error&&<p role="alert" style={s.error}>{error}</p>}{message&&<p role="status" style={s.success}>{message}</p>}
    <button type="button" disabled={saving} onClick={save} style={s.save}>{saving?"Enregistrement…":"Enregistrer mes préférences"}</button>
  </div></main>;
}
const s:Record<string,React.CSSProperties>={page:{minHeight:"100vh",background:"var(--bg,#080d0b)",color:"var(--text,#f4f8f5)",padding:"28px 16px 60px"},wrap:{maxWidth:700,margin:"0 auto"},back:{color:"#42d995",fontSize:13,fontWeight:700},eyebrow:{marginTop:28,color:"#42d995",fontSize:11,fontWeight:850,letterSpacing:2},title:{fontSize:"clamp(28px,6vw,40px)",margin:"8px 0"},copy:{color:"#9baaa1",lineHeight:1.65,fontSize:14},card:{marginTop:18,padding:20,border:"1px solid #263c32",borderRadius:16,background:"var(--panel,#101914)"},h2:{fontSize:18,margin:"0 0 14px"},label:{display:"grid",gap:8,marginTop:14,fontSize:13,fontWeight:700,color:"#dce5df"},control:{width:"100%",padding:12,border:"1px solid #385044",borderRadius:10,background:"#0a110d",color:"#fff"},hint:{color:"#91a197",fontSize:12,lineHeight:1.6},toggle:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,padding:"13px 0",borderTop:"1px solid #263c32",fontSize:13},error:{color:"#ffb5a8"},success:{color:"#70e7aa"},save:{width:"100%",marginTop:20,padding:15,border:0,borderRadius:12,background:"#20d58a",color:"#062014",fontWeight:850,cursor:"pointer"}};

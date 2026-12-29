"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function InscriptionPage() {
  const [fullName,setFullName]=useState("");
  const [username,setUsername]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(false);
  const [sent,setSent]=useState(false);
  const [accepted,setAccepted]=useState(false);
  const [ageConfirmed,setAgeConfirmed]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!ageConfirmed){setMessage("Vous devez confirmer avoir au moins 13 ans pour créer un compte SANNESS.");return;}
    if(!accepted){setMessage("Veuillez accepter la politique de confidentialité, les conditions d’utilisation et les Standards de la communauté.");return;}
    setLoading(true); setMessage("");
    try {
      const supabase=createClient();
      const {data:controls}=await supabase.rpc("get_runtime_controls");
      if(controls?.signup_paused) throw new Error("Les inscriptions SANNESS sont temporairement suspendues. Réessayez plus tard.");
      const {error}=await supabase.auth.signUp({
        email:email.trim(),
        password,
        options:{
          emailRedirectTo:`${window.location.origin}/auth/callback?next=/`,
          data:{full_name:fullName.trim(),username:username.trim().toLowerCase(),age_confirmed:true},
        },
      });
      if(error) throw error;
      setSent(true);
      setMessage("Votre demande est enregistrée. Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.");
    } catch(error) {
      setMessage(error instanceof Error ? error.message : "Inscription impossible. Réessayez.");
    } finally {setLoading(false);}
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.brand}><span style={s.mark}>s</span> SANNESS</Link>
    <p style={s.eyebrow}>REJOIGNEZ LA COMMUNAUTÉ</p>
    <h1 style={s.heading}>Le monde se<br/>connecte ici.</h1>
    <p style={s.sub}>Créez votre compte et partagez vos moments avec le monde entier.</p>
    {sent ? <div role="status" style={s.success}><b>Vérifiez votre e-mail</b><p>{message}</p><Link href="/connexion" style={s.link}>Aller à la connexion →</Link></div> :
    <form onSubmit={submit} style={s.form}>
      <label style={s.label}>Nom complet<input style={s.input} required maxLength={80} value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Votre nom"/></label>
      <label style={s.label}>Nom d’utilisateur<input style={s.input} required minLength={3} maxLength={30} pattern="[A-Za-z0-9._]+" value={username} onChange={e=>setUsername(e.target.value)} placeholder="ex. alex.traore"/><small style={s.hint}>3 à 30 caractères : lettres, chiffres, point ou soulignement.</small></label>
      <label style={s.label}>Adresse e-mail<input style={s.input} type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.com"/></label>
      <label style={s.label}>Mot de passe<input style={s.input} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 caractères minimum"/></label>
      <label style={{display:"flex",alignItems:"flex-start",gap:9,color:"#aebbb2",fontSize:12,lineHeight:1.6}}><input type="checkbox" required checked={ageConfirmed} onChange={e=>setAgeConfirmed(e.target.checked)} style={{marginTop:3,accentColor:"#20d58a"}}/><span>Je confirme avoir au moins 13 ans. SANNESS n’accepte pas les comptes de personnes de moins de 13 ans.</span></label>
      {message && <p role="alert" style={s.message}>{message}</p>}
      <label style={{display:"flex",alignItems:"flex-start",gap:9,color:"#aebbb2",fontSize:12,lineHeight:1.6}}><input type="checkbox" required checked={accepted} onChange={e=>setAccepted(e.target.checked)} style={{marginTop:3,accentColor:"#20d58a"}}/><span>J’accepte la <Link href="/confidentialite" target="_blank" style={s.link}>politique de confidentialité</Link> et les <Link href="/conditions" target="_blank" style={s.link}>conditions d’utilisation</Link> ainsi que les <Link href="/standards" target="_blank" style={s.link}>Standards de la communauté</Link> et les <Link href="https://sangaresangare321-sudo.github.io/sanko/child-safety.html" target="_blank" style={s.link}>Normes de sécurité des enfants</Link> de SANNESS.</span></label>
      <button type="submit" disabled={loading||!accepted||!ageConfirmed} style={s.submit}>{loading?"Création du compte…":"Créer mon compte"} <span>↗</span></button>
    </form>}
    <p style={s.bottom}>Vous avez déjà un compte ? <a href="/connexion" style={s.link}>Se connecter</a></p>
    <Link href="/" style={s.back}>← Retour à l’accueil</Link>
  </section></main>;
}

const s:Record<string,React.CSSProperties>={
 page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(ellipse at 50% 0%, #123b2d 0%, #080d0b 48%, #050706 100%)",color:"#f5f8f6"},
 panel:{width:"100%",maxWidth:470,padding:"38px",border:"1px solid #263c32",borderRadius:24,background:"rgba(12,20,16,.94)",boxShadow:"0 24px 90px #0008"},
 brand:{display:"inline-flex",alignItems:"center",gap:10,color:"#f5f8f6",textDecoration:"none",fontWeight:900,letterSpacing:3,fontSize:18},
 mark:{display:"grid",placeItems:"center",width:34,height:34,borderRadius:11,background:"#20d58a",color:"#062014",fontSize:25,letterSpacing:0},
 eyebrow:{marginTop:32,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},
 heading:{fontSize:36,lineHeight:1.12,letterSpacing:-1.5,margin:"10px 0"},
 sub:{color:"#9baaa1",lineHeight:1.6,fontSize:14,marginBottom:22},
 form:{display:"grid",gap:14},
 label:{display:"grid",gap:7,color:"#dce5df",fontSize:13,fontWeight:650},
 input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:"13px 14px",background:"#0a110d",color:"#fff",fontSize:15,outlineColor:"#20d58a"},
 hint:{color:"#77877d",fontSize:11,fontWeight:400},
 message:{margin:0,color:"#ffc77d",fontSize:13,lineHeight:1.5},
 submit:{border:0,borderRadius:12,padding:15,background:"#20d58a",color:"#062014",fontWeight:850,fontSize:15,cursor:"pointer"},
 bottom:{marginTop:22,textAlign:"center",color:"#9baaa1",fontSize:13},
 link:{color:"#45d99b",fontWeight:750,textDecoration:"none"},
 back:{display:"block",marginTop:22,textAlign:"center",color:"#74847a",fontSize:12,textDecoration:"none"},
 success:{border:"1px solid #286c4e",borderRadius:14,background:"#10251a",padding:18,color:"#dff8e9",lineHeight:1.6,fontSize:14}
};

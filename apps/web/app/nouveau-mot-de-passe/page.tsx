"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NouveauMotDePassePage() {
  const router=useRouter();
  const [password,setPassword]=useState("");
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.updateUser({password});
      if(error) throw error;
      setMessage("Votre mot de passe a été mis à jour.");
      router.refresh();
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Impossible de modifier le mot de passe. Demandez un nouveau lien.");
    } finally {setLoading(false);}
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.brand}><span style={s.mark}>s</span> SANNESS</Link>
    <p style={s.eyebrow}>SÉCURITÉ DU COMPTE</p><h1 style={s.heading}>Choisissez un<br/>nouveau mot de passe.</h1>
    <form onSubmit={submit} style={s.form}>
      <label style={s.label}>Nouveau mot de passe<input style={s.input} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 caractères minimum"/></label>
      {message&&<p role="status" style={s.message}>{message}</p>}
      <button disabled={loading} style={s.submit}>{loading?"Mise à jour…":"Enregistrer le mot de passe"}</button>
    </form>
    <p style={s.bottom}><Link href="/connexion" style={s.link}>Retour à la connexion</Link></p>
  </section></main>;
}
const s:Record<string,React.CSSProperties>={
 page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(ellipse at 50% 0%, #123b2d 0%, #080d0b 48%, #050706 100%)",color:"#f5f8f6"},
 panel:{width:"100%",maxWidth:470,padding:38,border:"1px solid #263c32",borderRadius:24,background:"rgba(12,20,16,.94)"},
 brand:{display:"inline-flex",alignItems:"center",gap:10,color:"#f5f8f6",textDecoration:"none",fontWeight:900,letterSpacing:3,fontSize:18},
 mark:{display:"grid",placeItems:"center",width:34,height:34,borderRadius:11,background:"#20d58a",color:"#062014",fontSize:25},
 eyebrow:{marginTop:36,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},
 heading:{fontSize:34,lineHeight:1.12,margin:"12px 0 28px"},
 form:{display:"grid",gap:16},
 label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650},
 input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:14,background:"#0a110d",color:"#fff",fontSize:15},
 message:{color:"#ffc77d",fontSize:13},
 submit:{border:0,borderRadius:12,padding:15,background:"#20d58a",color:"#062014",fontWeight:850,fontSize:15},
 bottom:{textAlign:"center",marginTop:22},
 link:{color:"#45d99b",textDecoration:"none",fontWeight:750}
};

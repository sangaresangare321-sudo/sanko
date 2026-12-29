"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ConnexionPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaChallengeId, setMfaChallengeId] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const factor = factors.totp.find(item => item.status === "verified");
        if (!factor) throw new Error("Une vérification supplémentaire est requise. Contactez l’assistance SANNESS.");
        const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: factor.id });
        if (challengeError) throw challengeError;
        setMfaFactorId(factor.id);
        setMfaChallengeId(challenge.id);
        setMfaRequired(true);
        setMessage("Saisissez le code à 6 chiffres de votre application d’authentification.");
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      window.location.assign(destination);
      return;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Connexion impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyMfa() {
    if (!mfaCode.trim()) return;
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.verify({ factorId: mfaFactorId, challengeId: mfaChallengeId, code: mfaCode.trim() });
      if (error) throw error;
      const next = new URLSearchParams(window.location.search).get("next");
      const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      window.location.assign(destination);
      return;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Code invalide. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    if (!email.trim()) {
      setMessage("Saisissez votre adresse e-mail pour recevoir le lien de réinitialisation.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/nouveau-mot-de-passe`,
      });
      if (error) throw error;
      setMessage("Si cette adresse possède un compte, un e-mail de réinitialisation vient d’être envoyé.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Envoi impossible. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return <main style={styles.page}>
    <section style={styles.panel}>
      <Link href="/" style={styles.brand}><span style={styles.mark}>s</span> SANNESS</Link>
      <p style={styles.eyebrow}>HEUREUX DE VOUS REVOIR</p>
      <h1 style={styles.heading}>Connectez-vous<br/>à votre monde.</h1>
      <p style={styles.sub}>Retrouvez vos proches et les communautés qui vous inspirent.</p>
      {mfaRequired ? <form onSubmit={event => { event.preventDefault(); void verifyMfa(); }} style={styles.form}>
        <label style={styles.label}>Code de sécurité<input style={styles.input} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={mfaCode} onChange={e=>setMfaCode(e.target.value.replace(/\D/g, ""))} placeholder="000000"/></label>
        {message && <p role="status" style={styles.message}>{message}</p>}
        <button disabled={loading || mfaCode.length !== 6} style={styles.submit}>{loading ? "Vérification…" : "Vérifier et continuer"}</button>
      </form> : <form onSubmit={submit} style={styles.form}>
        <label style={styles.label}>Adresse e-mail<input style={styles.input} type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.com"/></label>
        <label style={styles.label}>Mot de passe<input style={styles.input} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Votre mot de passe"/></label>
        <button type="button" onClick={resetPassword} disabled={loading} style={{...styles.forgot, opacity: loading ? 0.55 : 1, cursor: loading ? "not-allowed" : "pointer"}}>Mot de passe oublié ?</button>
        {message && <p role="status" style={styles.message}>{message}</p>}
        <button type="submit" disabled={loading} style={styles.submit}>{loading ? "Connexion…" : "Se connecter"} <span>↗</span></button>
      </form>}
      <p style={styles.bottom}>Pas encore de compte ? <a href="/inscription" style={styles.link}>Créer un compte</a></p>
      <Link href="/" style={styles.back}>← Retour à l’accueil</Link>
    </section>
  </main>;
}

const styles: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"radial-gradient(ellipse at 50% 0%, #123b2d 0%, #080d0b 48%, #050706 100%)",color:"#f5f8f6"},
  panel:{width:"100%",maxWidth:470,padding:"42px 38px",border:"1px solid #263c32",borderRadius:24,background:"rgba(12,20,16,.94)",boxShadow:"0 24px 90px #0008"},
  brand:{display:"inline-flex",alignItems:"center",gap:10,color:"#f5f8f6",textDecoration:"none",fontWeight:900,letterSpacing:3,fontSize:18},
  mark:{display:"grid",placeItems:"center",width:34,height:34,borderRadius:11,background:"#20d58a",color:"#062014",fontSize:25,letterSpacing:0},
  eyebrow:{marginTop:42,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},
  heading:{fontSize:38,lineHeight:1.12,letterSpacing:-1.5,margin:"12px 0"},
  sub:{color:"#9baaa1",lineHeight:1.6,fontSize:14,marginBottom:28},
  form:{display:"grid",gap:17},
  label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650},
  input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:12,padding:"14px 15px",background:"#0a110d",color:"#fff",fontSize:15,outlineColor:"#20d58a"},
  forgot:{justifySelf:"end",border:0,background:"none",color:"#45d99b",cursor:"pointer",fontSize:12},
  message:{margin:0,color:"#ffc77d",fontSize:13,lineHeight:1.5},
  submit:{border:0,borderRadius:12,padding:15,background:"#20d58a",color:"#062014",fontWeight:850,fontSize:15,cursor:"pointer"},
  bottom:{marginTop:25,textAlign:"center",color:"#9baaa1",fontSize:13},
  link:{color:"#45d99b",fontWeight:750,textDecoration:"none"},
  back:{display:"block",marginTop:24,textAlign:"center",color:"#74847a",fontSize:12,textDecoration:"none"}
};

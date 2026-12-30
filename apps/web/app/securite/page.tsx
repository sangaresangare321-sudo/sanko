"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SecurityPage() {
  const router = useRouter();
  const [factorId, setFactorId] = useState("");
  const [factorStatus, setFactorStatus] = useState<"verified" | "unverified" | "">("");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace("/connexion"); return; }
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) { setMessage(error.message); setLoading(false); return; }
    // data.totp contains verified TOTP factors only. data.all is required
    // to discover pending (unverified) enrollments and resume them safely.
    const totpFactors = data.all.filter(item => item.factor_type === "totp");
    const existing = totpFactors.find(item => item.status === "verified")
      || totpFactors.find(item => item.status === "unverified");
    setFactorId(existing?.id || "");
    setFactorStatus(existing?.status === "verified" ? "verified" : existing ? "unverified" : "");
    setLoading(false);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, []);

  async function startSetup() {
    setBusy(true); setMessage("");
    const supabase = createClient();
    try {
      // Supabase exposes every factor in data.all. The data.totp shortcut
      // contains verified factors only, so it cannot resume pending enrollments.
      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (factorsError) throw factorsError;
      const totpFactors = factors.all.filter(item => item.factor_type === "totp");
      const existing = totpFactors.find(item => item.friendly_name === "SANNESS – Authenticator")
        || totpFactors.find(item => item.status === "unverified")
        || totpFactors.find(item => item.status === "verified");

      if (existing) {
        setFactorId(existing.id);
        setFactorStatus(existing.status === "verified" ? "verified" : "unverified");
        setQrCode("");
        setSecret("");
        setMessage(existing.status === "verified"
          ? "Une authentification à deux facteurs est déjà activée pour ce compte."
          : "Une configuration existe déjà. Saisissez le code de votre application pour terminer son activation.");
        return;
      }

      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "SANNESS – Authenticator" });
      if (error) {
        // A concurrent/stale list can still race with enroll. Re-read factors
        // on this specific conflict and resume a TOTP factor if it now exists.
        if (error.code === "mfa_factor_name_conflict") {
          const { data: refreshed, error: refreshError } = await supabase.auth.mfa.listFactors();
          if (refreshError) throw refreshError;
          const refreshedTotp = refreshed.all.find(item =>
            item.factor_type === "totp" && item.friendly_name === "SANNESS – Authenticator"
          ) || refreshed.all.find(item => item.factor_type === "totp" && item.status === "unverified")
            || refreshed.all.find(item => item.factor_type === "totp" && item.status === "verified");
          if (refreshedTotp) {
            setFactorId(refreshedTotp.id);
            setFactorStatus(refreshedTotp.status === "verified" ? "verified" : "unverified");
            setQrCode("");
            setSecret("");
            setMessage(refreshedTotp.status === "verified"
              ? "Une authentification à deux facteurs est déjà activée pour ce compte."
              : "Une configuration existante a été retrouvée. Saisissez le code de votre application pour terminer son activation.");
            return;
          }
          setMessage("Supabase signale qu’un facteur porte déjà ce nom, mais aucun facteur TOTP n’est visible dans cette session. Aucun facteur n’a été modifié. Actualisez la page ou contactez le support SANNESS.");
          return;
        }
        throw error;
      }
      setFactorId(data.id);
      setFactorStatus("unverified");
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setMessage("Scannez le QR code avec Google Authenticator, Microsoft Authenticator ou une application compatible, puis saisissez le code.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Activation impossible.");
    } finally { setBusy(false); }
  }

  async function confirmSetup() {
    if (!factorId || code.length !== 6) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (error) throw error;
      setQrCode(""); setSecret(""); setCode("");
      setMessage("Authentification à deux facteurs activée. Votre prochain accès demandera un code.");
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Code incorrect."); }
    finally { setBusy(false); }
  }

  async function disableMfa() {
    if (!factorId || code.length !== 6) { setMessage("Saisissez d’abord le code de votre application pour confirmer la désactivation."); return; }
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (verifyError) throw verifyError;
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      setFactorId(""); setFactorStatus(""); setCode("");
      setMessage("Authentification à deux facteurs désactivée.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Désactivation impossible."); }
    finally { setBusy(false); }
  }

  async function signOutEverywhere() {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signOut({ scope: "global" });
    if (error) setMessage(error.message);
    else router.replace("/connexion");
    setBusy(false);
  }

  return <main style={s.page}><section style={s.panel}>
    <Link href="/" style={s.back}>← Retour à SANNESS</Link>
    <p style={s.eyebrow}>PROTECTION DU COMPTE</p>
    <h1 style={s.title}>Sécurité du compte</h1>
    <p style={s.copy}>Renforcez votre connexion et fermez les sessions ouvertes sur vos autres appareils.</p>
    {loading ? <p style={s.copy}>Chargement…</p> : <section style={s.card}>
      <h2 style={s.subTitle}>Authentification à deux facteurs</h2>
      <p style={s.copy}>{factorStatus === "verified" ? "Votre compte est protégé par une application d’authentification." : factorStatus === "unverified" ? "Une configuration existe déjà. Saisissez le code affiché dans votre application pour terminer son activation." : "Ajoutez un code temporaire généré par une application d’authentification pour protéger votre compte, même si votre mot de passe est compromis."}</p>
      {!factorId && <button disabled={busy} onClick={startSetup} style={s.button}>Activer la double authentification</button>}
      {qrCode && <div style={s.qr}>
        <img src={qrCode} alt="QR code de configuration de l’authentification à deux facteurs" style={{width:190,height:190,background:"#fff",padding:8,borderRadius:10}}/>
        <p style={s.copy}>Clé de secours à conserver dans un endroit sûr :</p><code style={s.secret}>{secret}</code>
        <label style={s.label}>Code à 6 chiffres<input style={s.input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/></label>
        <button disabled={busy || code.length!==6} onClick={confirmSetup} style={s.button}>Confirmer l’activation</button>
      </div>}
      {factorId && !qrCode && <>
        {factorStatus === "unverified" ? <>
          <label style={s.label}>Code à 6 chiffres pour terminer l’activation<input style={s.input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/></label>
          <button disabled={busy || code.length!==6} onClick={confirmSetup} style={s.button}>Confirmer l’activation</button>
        </> : <>
          <label style={s.label}>Code de votre application<input style={s.input} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/></label>
          <button disabled={busy || code.length!==6} onClick={disableMfa} style={s.secondary}>Désactiver la double authentification</button>
        </>}
      </>}
    </section>}
    <section style={s.card}>
      <h2 style={s.subTitle}>Sessions ouvertes</h2>
      <p style={s.copy}>Vous pouvez fermer immédiatement toutes les sessions de votre compte sur les autres appareils. Vous devrez ensuite vous reconnecter.</p>
      <button disabled={busy} onClick={signOutEverywhere} style={s.danger}>Déconnecter tous les appareils</button>
    </section>
    {message && <p role="status" style={s.message}>{message}</p>}
    <p style={s.note}>Conseil : utilisez un mot de passe unique et ne partagez jamais vos codes de vérification. Les codes de récupération dédiés ne sont pas encore proposés par SANNESS.</p>
  </section></main>;
}

const s: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",display:"grid",placeItems:"center",padding:20,background:"#080d0b",color:"#f5f8f6"},
  panel:{width:"100%",maxWidth:620,padding:28,border:"1px solid #263c32",borderRadius:22,background:"#101914"},
  back:{color:"#45d99b",textDecoration:"none",fontSize:13},
  eyebrow:{marginTop:30,color:"#36df99",fontSize:11,fontWeight:800,letterSpacing:2},
  title:{fontSize:34,margin:"10px 0"},
  copy:{color:"#aab8af",fontSize:14,lineHeight:1.7},
  card:{marginTop:20,padding:20,border:"1px solid #2b4035",borderRadius:16,background:"#0a110d"},
  subTitle:{fontSize:18,margin:"0 0 8px"},
  button:{marginTop:12,border:0,borderRadius:10,padding:13,background:"#20d58a",color:"#062014",fontWeight:800,cursor:"pointer"},
  secondary:{marginTop:12,border:"1px solid #a87954",borderRadius:10,padding:12,background:"transparent",color:"#ffc58e",fontWeight:750,cursor:"pointer"},
  danger:{marginTop:10,border:"1px solid #8b4545",borderRadius:10,padding:12,background:"#2a1111",color:"#ffb0a9",fontWeight:750,cursor:"pointer"},
  qr:{display:"grid",justifyItems:"start",gap:12,marginTop:16},
  secret:{display:"block",padding:12,background:"#17251c",borderRadius:8,color:"#9df0c4",wordBreak:"break-all"},
  label:{display:"grid",gap:8,color:"#dce5df",fontSize:13,fontWeight:650,marginTop:10},
  input:{width:"100%",boxSizing:"border-box",border:"1px solid #2b4035",borderRadius:10,padding:13,background:"#101914",color:"#fff",fontSize:16},
  message:{color:"#7ce6ad",fontSize:13,lineHeight:1.6},
  note:{marginTop:20,color:"#84948a",fontSize:12,lineHeight:1.6}
};

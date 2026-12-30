"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ConfirmAgePage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    void (async () => {
      const { data: { user }, error } = await createClient().auth.getUser();
      if (!alive) return;
      setSignedIn(!!user && !error);
      if (user?.app_metadata?.age_confirmed === true) {
        const next = new URLSearchParams(window.location.search).get("next") || "/";
        router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
        return;
      }
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checked || busy || !signedIn) return;
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const { data, error } = await supabase.functions.invoke("confirm-age", { body: { confirm: true } });
    if (error || data?.success !== true) {
      setMessage("La confirmation n’a pas pu être enregistrée. Réessaie après t’être reconnecté.");
      setBusy(false);
      return;
    }
    const { error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError) {
      setMessage("Confirmation enregistrée, mais la session doit être actualisée. Recharge la page.");
      setBusy(false);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next") || "/";
    router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
    router.refresh();
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/connexion");
  }

  return <main style={s.page}><section style={s.panel}>
    <p style={s.eyebrow}>SANNESS · PROTECTION DES UTILISATEURS</p>
    <h1 style={s.title}>Confirme ton âge</h1>
    <p style={s.copy}>Pour continuer à utiliser les fonctionnalités de SANNESS, tu dois confirmer avoir au moins 13 ans. Cette déclaration est enregistrée dans ton compte et vérifiée côté serveur.</p>
    <p style={s.note}>SANNESS ne demande ni date de naissance ni pièce d’identité pour cette auto-déclaration. Elle ne constitue pas une vérification d’identité et ne peut pas empêcher une déclaration mensongère.</p>
    {loading ? <p style={s.copy}>Vérification de la session…</p> : !signedIn ? <p style={s.copy}>Connecte-toi pour confirmer ton âge. <Link href="/connexion" style={s.link}>Se connecter</Link></p> : <>
      <form onSubmit={submit} style={s.form}>
        <label style={s.check}><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)}/> Je confirme avoir au moins 13 ans.</label>
        <button disabled={!checked || busy} style={s.button}>{busy ? "Enregistrement…" : "Confirmer et continuer"}</button>
      </form>
      {message && <p role="alert" style={s.error}>{message}</p>}
      <button type="button" onClick={signOut} style={s.secondary}>Me déconnecter</button>
    </>}
    <p style={s.footer}><Link href="/confidentialite" style={s.link}>Confidentialité</Link> · <Link href="/conditions" style={s.link}>Conditions</Link> · <Link href="/standards" style={s.link}>Standards</Link></p>
  </section></main>;
}

const s: Record<string, CSSProperties> = {
  page: { minHeight: "100vh", display: "grid", placeItems: "center", padding: 20, background: "#080d0b", color: "#f4f8f5" },
  panel: { width: "100%", maxWidth: 560, padding: "clamp(22px,5vw,40px)", borderRadius: 20, border: "1px solid #294234", background: "#101914" },
  eyebrow: { color: "#55dca0", fontSize: 11, fontWeight: 800, letterSpacing: 2 }, title: { fontSize: 34, margin: "12px 0" },
  copy: { color: "#c2cec6", lineHeight: 1.7, fontSize: 14 }, note: { color: "#93a69a", lineHeight: 1.6, fontSize: 12 },
  form: { display: "grid", gap: 18, marginTop: 24 }, check: { display: "flex", gap: 10, alignItems: "center", lineHeight: 1.5, fontSize: 14 },
  button: { padding: 14, border: 0, borderRadius: 10, background: "#20d58a", color: "#062014", fontWeight: 850, cursor: "pointer" },
  secondary: { marginTop: 12, padding: 10, background: "transparent", border: "1px solid #456052", borderRadius: 10, color: "#dce5df", cursor: "pointer" },
  error: { color: "#ffc77d", fontSize: 13 }, link: { color: "#55dca0", textDecoration: "none" }, footer: { marginTop: 30, fontSize: 12, color: "#87978d" }
};

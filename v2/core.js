import { supabase } from "../supabase-config.js";

const VERSION = "2.0.0";

// ---------- MONITORING + AUDIT ----------
function journal(action, detail) {
  const logs = JSON.parse(localStorage.getItem("sanko_audit") || "[]");
  logs.push({ action, detail: String(detail || ""), date: new Date().toISOString(), version: VERSION });
  localStorage.setItem("sanko_audit", JSON.stringify(logs.slice(-200)));
}
window.addEventListener("error", e => journal("erreur", e.message));
window.addEventListener("unhandledrejection", e => journal("erreur", e.reason && e.reason.message));
journal("demarrage", VERSION);

// ---------- UPDATE ENGINE ----------
const ancienne = localStorage.getItem("sanko_version");
if (ancienne && ancienne !== VERSION) {
  journal("mise_a_jour", ancienne + " -> " + VERSION);
}
localStorage.setItem("sanko_version", VERSION);

// ---------- DOCUMENTS ----------
const DOCS = {
  confidentialite: "POLITIQUE DE CONFIDENTIALITÉ\n\nSANNESS collecte ton email de connexion, les informations de ton profil, tes publications, médias, commentaires, réactions, relations, messages et notifications. Ces données servent au fonctionnement du service. Tu peux exporter tes données ou demander la suppression définitive de ton compte depuis Confidentialité ; la suppression exige une double confirmation et efface les données associées dans la base active et le stockage.",
  conditions: "CONDITIONS D'UTILISATION\n\nEn utilisant SANNESS, tu t'engages à ne pas publier de contenu illégal, haineux ou trompeur, et à respecter les autres utilisateurs. SANNESS peut retirer tout contenu qui enfreint ces règles. Le service est fourni tel quel, sans garantie de disponibilité permanente.",
  conservation: "CONSERVATION DES DONNÉES\n\nTon profil et tes publications sont conservés tant que ton compte existe. Lorsqu'une suppression de compte est confirmée et réussit, le compte d'authentification, les données associées et les médias liés sont supprimés de la base active et du stockage. Les journaux locaux sont limités aux 200 derniers événements sur ton appareil."
};

// ---------- INTERFACE ----------
const style = document.createElement("style");
style.textContent = `
#btnCore{position:fixed;bottom:16px;right:16px;z-index:50;padding:12px 16px;border-radius:999px;background:#1e293b;color:#fff;border:1px solid #334155}
#panneauCore{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.7);display:none;align-items:flex-end;justify-content:center}
#panneauCore .boite{background:#0f172a;color:#fff;width:100%;max-width:520px;max-height:85vh;overflow:auto;border-radius:18px 18px 0 0;padding:20px;display:flex;flex-direction:column;gap:10px}
#panneauCore button{padding:13px;border-radius:10px;border:0;background:#1e293b;color:#fff;font-size:15px;text-align:left}
#panneauCore button.danger{background:#7f1d1d}
#panneauCore pre{white-space:pre-wrap;background:#1e293b;border-radius:10px;padding:14px;font-size:14px;line-height:1.5}
#consentement{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.85);display:none;align-items:center;justify-content:center;padding:20px}
#consentement .boite{background:#0f172a;color:#fff;max-width:460px;border-radius:16px;padding:22px;display:flex;flex-direction:column;gap:12px;line-height:1.5}
#consentement button{padding:14px;border-radius:10px;border:0;background:#22c55e;color:#fff;font-weight:bold;font-size:16px}`;
document.head.appendChild(style);

function el(tag, texte) { const e = document.createElement(tag); if (texte) e.textContent = texte; return e; }

// ---------- CONSENTEMENT (bloquant) ----------
if (!localStorage.getItem("sanko_consentement")) {
  const fond = el("div"); fond.id = "consentement"; fond.style.display = "flex";
  const boite = el("div"); boite.className = "boite";
  boite.appendChild(el("b", "Bienvenue sur SANNESS"));
  boite.appendChild(el("p", "SANNESS utilise tes données (profil, publications, interactions) uniquement pour faire fonctionner le fil. Rien n'est vendu. Tu peux exporter ou supprimer tes données à tout moment."));
  const btnLire = el("button", "Lire la politique de confidentialité");
  btnLire.style.background = "#1e293b";
  btnLire.onclick = () => alert(DOCS.confidentialite);
  const btnOk = el("button", "J'accepte");
  btnOk.onclick = () => {
    localStorage.setItem("sanko_consentement", new Date().toISOString());
    journal("consentement_accepte", "");
    fond.remove();
  };
  boite.append(btnLire, btnOk);
  fond.appendChild(boite);
  document.body.appendChild(fond);
}

// ---------- PANNEAU CONFIDENTIALITÉ / ADMIN ----------
const btnCore = el("button", "🛡️ Confidentialité");
btnCore.id = "btnCore";
document.body.appendChild(btnCore);

const panneau = el("div"); panneau.id = "panneauCore";
const boite = el("div"); boite.className = "boite";
panneau.appendChild(boite);
document.body.appendChild(panneau);
panneau.onclick = e => { if (e.target === panneau) panneau.style.display = "none"; };

async function session() {
  const { data } = await supabase.auth.getSession();
  return data.session ? data.session.user : null;
}

async function exporter() {
  const user = await session();
  if (!user) return alert("Connecte-toi d'abord.");
  const [profil, posts, commentaires, likes, messages, notifications, amis, bloques, follows, stories] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id),
    supabase.from("posts").select("*").or("author_id.eq." + user.id + ",user_id.eq." + user.id),
    supabase.from("commentaires").select("*").eq("user_id", user.id),
    supabase.from("likes").select("*").eq("user_id", user.id),
    supabase.from("messages").select("*").or("expediteur_id.eq." + user.id + ",destinataire_id.eq." + user.id),
    supabase.from("notifications").select("*").eq("user_id", user.id),
    supabase.from("amis").select("*").eq("user_id", user.id),
    supabase.from("bloques").select("*").eq("user_id", user.id),
    supabase.from("follows").select("*").or("follower_id.eq." + user.id + ",following_id.eq." + user.id),
    supabase.from("stories").select("*").eq("author_id", user.id)
  ]);
  const donnees = {
    exporte_le: new Date().toISOString(),
    email: user.email,
    profil: profil.data || [],
    publications: posts.data || [],
    commentaires: commentaires.data || [],
    mentions_j_aime: likes.data || [],
    messages: messages.data || [],
    notifications: notifications.data || [],
    relations: amis.data || [],
    blocages: bloques.data || [],
    abonnements: follows.data || [],
    stories: stories.data || [],
    journal_local: JSON.parse(localStorage.getItem("sanko_audit") || "[]")
  };
  const blob = new Blob([JSON.stringify(donnees, null, 2)], { type: "application/json" });
  const a = el("a");
  a.href = URL.createObjectURL(blob);
  a.download = "mes-donnees-sanko.json";
  a.click();
  journal("export_donnees", "");
}
async function supprimer() {
  const user = await session();
  if (!user) return alert("Connecte-toi d'abord.");
  if (!confirm("Attention : cette action supprimera définitivement ton compte, tes publications, messages, relations, stories et médias. Continuer ?")) return;
  const confirmation = prompt("Pour confirmer, écris exactement : SUPPRIMER MON COMPTE");
  if (confirmation !== "SUPPRIMER MON COMPTE") return alert("Confirmation incorrecte. Aucune donnée n'a été supprimée.");
  const { data, error } = await supabase.functions.invoke("delete-account", {
    body: { confirm: "DELETE_MY_ACCOUNT" }
  });
  if (error || !data?.success) {
    return alert("Suppression non terminée : " + (error?.message || data?.error || "erreur inconnue"));
  }
  try { await supabase.auth.signOut(); } catch (_) {}
  [
    "sankoUtilisateur","sankoProfilAttente","sankoNotifications","sankoStories",
    "sankoJeton","sankoRefreshToken","sankoExpiresAt","sanko_audit",
    "sanko_consentement","sanko_version","dateNaissance","telSanko"
  ].forEach((key) => localStorage.removeItem(key));
  alert("Ton compte et les données associées ont été supprimés.");
  location.reload();
}
async function ouvrirPanneau() {
  boite.innerHTML = "";
  boite.appendChild(el("b", "🛡️ SANNESS Core " + VERSION));
  const zone = el("pre", "Choisis une rubrique ci-dessous.");
  const boutons = [
    ["Politique de confidentialité", () => zone.textContent = DOCS.confidentialite],
    ["Conditions d'utilisation", () => zone.textContent = DOCS.conditions],
    ["Conservation des données", () => zone.textContent = DOCS.conservation],
    ["📥 Exporter mes données (sauvegarde)", exporter],
    ["🧾 Voir mon journal d'audit", () => {
      const logs = JSON.parse(localStorage.getItem("sanko_audit") || "[]");
      zone.textContent = logs.slice(-20).map(l => l.date.slice(0, 16) + "  " + l.action + "  " + l.detail).join("\n") || "Journal vide.";
    }],
    ["↩️ Retirer mon consentement", () => {
      localStorage.removeItem("sanko_consentement");
      journal("consentement_retire", "");
      location.reload();
    }]
  ];
  for (const [libelle, action] of boutons) {
    const b = el("button", libelle);
    b.onclick = action;
    boite.appendChild(b);
  }
  const btnSuppr = el("button", "🗑️ Supprimer mes données");
  btnSuppr.className = "danger";
  btnSuppr.onclick = supprimer;
  boite.appendChild(btnSuppr);
  boite.appendChild(zone);
  panneau.style.display = "flex";
  journal("ouverture_confidentialite", "");
}
btnCore.onclick = ouvrirPanneau;

import { supabase } from "../supabase-config.js";

const VERSION = "2.0.0";

// ---------- MONITORING + AUDIT ----------
function journal(action, detail) {
  const logs = JSON.parse(localStorage.getItem("sanko_audit") || "[]");
  logs.push({ action, detail: String(detail || ""), date: new Date().toISOString(), version: VERSION });
  localStorage.setItem("sanko_audit", JSON.stringify(logs.slice(-200)));
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      supabase.from("audit_logs").insert({
        user_id: data.session.user.id, action, detail: String(detail || "")
      }).then(() => {});
    }
  });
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
  confidentialite: "POLITIQUE DE CONFIDENTIALITÉ\n\nSanko collecte uniquement : ton email (connexion), ton profil (prénom, ville, photo si tu les remplis), tes publications, commentaires, j'aime et abonnements. Ces données servent uniquement à faire fonctionner le fil d'actualité. Elles ne sont ni vendues ni partagées avec des tiers. Tu peux exporter ou supprimer tes données à tout moment depuis le bouton Confidentialité.",
  conditions: "CONDITIONS D'UTILISATION\n\nEn utilisant Sanko, tu t'engages à ne pas publier de contenu illégal, haineux ou trompeur, et à respecter les autres utilisateurs. Sanko peut retirer tout contenu qui enfreint ces règles. Le service est fourni tel quel, sans garantie de disponibilité permanente.",
  conservation: "CONSERVATION DES DONNÉES\n\nTon profil et tes publications sont conservés tant que ton compte existe. Si tu supprimes tes données, tes publications et ton profil sont effacés immédiatement de la base. Les journaux d'audit locaux sont limités aux 200 derniers événements sur ton appareil."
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
  boite.appendChild(el("b", "Bienvenue sur Sanko"));
  boite.appendChild(el("p", "Sanko utilise tes données (profil, publications, interactions) uniquement pour faire fonctionner le fil. Rien n'est vendu. Tu peux exporter ou supprimer tes données à tout moment."));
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
  const profil = await supabase.from("profiles").select("*").eq("id", user.id);
  const posts = await supabase.from("posts").select("*").or("author_id.eq." + user.id + ",user_id.eq." + user.id);
  const donnees = {
    exporte_le: new Date().toISOString(), email: user.email,
    profil: profil.data, publications: posts.data,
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
  if (!confirm("Supprimer définitivement tes publications et ton profil ?")) return;
  await supabase.from("posts").delete().or("author_id.eq." + user.id + ",user_id.eq." + user.id);
  await supabase.from("profiles").delete().eq("id", user.id);
  journal("suppression_donnees", "");
  localStorage.removeItem("sanko_consentement");
  alert("Tes données ont été supprimées.");
  location.reload();
}

async function ouvrirPanneau() {
  boite.innerHTML = "";
  boite.appendChild(el("b", "🛡️ Sanko Core " + VERSION));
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

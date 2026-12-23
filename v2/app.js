import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");
const fil = document.getElementById("fil");
let moi = null, monProfil = null, tousPosts = [], auteurs = {}, mode = "pourtoi", recherche = "";

const style = document.createElement("style");
style.textContent = `
#onglets{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
#onglets button{white-space:nowrap;padding:9px 14px;border-radius:999px;background:#1e293b;color:#cbd5e1;font-size:14px}
#onglets button.actif{background:#22c55e;color:#fff}
.initiale{width:42px;height:42px;border-radius:50%;background:#22c55e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:18px;flex-shrink:0}
.carte img.media{max-height:420px;object-fit:cover}
.vide{text-align:center;color:#94a3b8;padding:30px 10px}
.zone{background:#1e293b;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px}
.zone textarea,.zone input{padding:12px;border-radius:10px;border:0;font-size:16px;background:#0f172a;color:#fff}
.actions{display:flex;gap:8px;margin-top:10px}
.actions button{flex:1;padding:10px;border-radius:10px;background:#0f172a;color:#e2e8f0;font-size:14px}
.suivre{margin-left:auto;padding:8px 14px;border-radius:999px;background:#22c55e;font-size:14px}
.commentaires{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.commentaires .c{background:#0f172a;border-radius:10px;padding:10px;font-size:14px}
.ligne{display:flex;gap:8px}
.ligne input{flex:1;padding:11px;border-radius:10px;border:0;background:#0f172a;color:#fff;font-size:15px}
.ligne button{padding:11px 16px;border-radius:10px}`;
document.head.appendChild(style);

function creer(tag, texte) {
  const e = document.createElement(tag);
  if (texte) e.textContent = texte;
  return e;
}

// Barre du haut : recherche + notifications
const barre = creer("div"); barre.className = "ligne";
const champRecherche = creer("input"); champRecherche.placeholder = "🔍 Rechercher...";
const btnNotif = creer("button", "🔔");
barre.append(champRecherche, btnNotif);
fil.before(barre);
barre.style.display = "none";
champRecherche.oninput = () => { recherche = champRecherche.value.toLowerCase(); afficher(); };
btnNotif.onclick = voirNotifications;

// Publier
const zonePubli = creer("div"); zonePubli.className = "zone";
const champTexte = creer("textarea"); champTexte.placeholder = "Quoi de neuf, Sangaré ?";
const champMedia = creer("input"); champMedia.placeholder = "Lien image (optionnel)";
const btnPublier = creer("button", "Publier");
zonePubli.append(champTexte, champMedia, btnPublier);
fil.before(zonePubli);
zonePubli.style.display = "none";
btnPublier.onclick = publier;

// Profil
const zoneProfil = creer("div"); zoneProfil.className = "zone";
const titreProfil = creer("b", "Mon profil");
const champNom = creer("input"); champNom.placeholder = "Prénom";
const champVille = creer("input"); champVille.placeholder = "Ville (pour À proximité)";
const champPhoto = creer("input"); champPhoto.placeholder = "Lien photo de profil";
const btnProfil = creer("button", "Enregistrer mon profil");
zoneProfil.append(titreProfil, champNom, champVille, champPhoto, btnProfil);
fil.before(zoneProfil);
zoneProfil.style.display = "none";
btnProfil.onclick = sauverProfil;

// Onglets
const onglets = creer("nav"); onglets.id = "onglets";
const modes = [["pourtoi","Pour toi"],["abonnements","Abonnements"],["amis","Amis"],
  ["populaires","Populaires"],["decouverte","Découverte"],["proximite","À proximité"]];
for (const [cle, libelle] of modes) {
  const b = creer("button", libelle);
  if (cle === mode) b.className = "actif";
  b.onclick = () => {
    mode = cle;
    for (const x of onglets.children) x.className = "";
    b.className = "actif";
    afficher();
  };
  onglets.appendChild(b);
}
fil.before(onglets);
onglets.style.display = "none";

window.addEventListener("error", e => message.textContent = "Erreur : " + e.message);

function ilYA(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return "il y a " + Math.floor(s / 60) + " min";
  if (s < 86400) return "il y a " + Math.floor(s / 3600) + " h";
  return "il y a " + Math.floor(s / 86400) + " j";
}
const auteurId = p => p.author_id || p.user_id;
const texteDe = p => p.content || p.texte || "";
const mediaDe = p => p.media_url || p.media;
const nomDe = a => (a && (a.prenom || a.full_name || a.username)) || "Utilisateur Sanko";

async function publier() {
  const texte = champTexte.value.trim();
  if (!texte && !champMedia.value.trim()) return;
  btnPublier.textContent = "Publication...";
  const essais = [
    { author_id: moi.id, content: texte, media_url: champMedia.value.trim() || null },
    { user_id: moi.id, content: texte, media_url: champMedia.value.trim() || null },
    { author_id: moi.id, texte: texte, media: champMedia.value.trim() || null },
    { user_id: moi.id, texte: texte, media: champMedia.value.trim() || null }
  ];
  let ok = false, derniereErreur = null;
  for (const essai of essais) {
    const { error } = await supabase.from("posts").insert(essai);
    if (!error) { ok = true; break; }
    derniereErreur = error;
  }
  btnPublier.textContent = "Publier";
  if (!ok) { message.textContent = "Erreur publication : " + derniereErreur.message; return; }
  champTexte.value = ""; champMedia.value = "";
  message.textContent = "Publié ✅";
  await charger();
}

async function sauverProfil() {
  const { error } = await supabase.from("profiles").update({
    prenom: champNom.value.trim(), ville: champVille.value.trim(), photo: champPhoto.value.trim()
  }).eq("id", moi.id);
  message.textContent = error ? "Erreur profil : " + error.message : "Profil enregistré ✅";
  if (!error) await charger();
}

async function voirNotifications() {
  const mesPosts = tousPosts.filter(p => auteurId

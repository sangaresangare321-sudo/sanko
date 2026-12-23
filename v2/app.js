import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");
const fil = document.getElementById("fil");
let moi = null, monProfil = null, tousPosts = [], auteurs = {}, mode = "pourtoi";

const style = document.createElement("style");
style.textContent = `
#onglets{display:flex;gap:8px;overflow-x:auto;padding:4px 0;scrollbar-width:none}
#onglets button{white-space:nowrap;padding:9px 14px;border-radius:999px;background:#1e293b;color:#cbd5e1;font-size:14px}
#onglets button.actif{background:#22c55e;color:#fff}
.initiale{width:42px;height:42px;border-radius:50%;background:#22c55e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:18px;flex-shrink:0}
.carte img.media{max-height:420px;object-fit:cover}
.vide{text-align:center;color:#94a3b8;padding:30px 10px}`;
document.head.appendChild(style);

const onglets = document.createElement("nav");
onglets.id = "onglets";
const modes = [
  ["pourtoi", "Pour toi"], ["abonnements", "Abonnements"], ["amis", "Amis"],
  ["populaires", "Populaires"], ["decouverte", "Découverte"], ["proximite", "À proximité"]
];
for (const [cle, libelle] of modes) {
  const b = document.createElement("button");
  b.textContent = libelle;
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
const nomDe = a => a.prenom || a.full_name || a.username || "Utilisateur Sanko";

function mesInterets() {
  const mots = {};
  for (const p of tousPosts.filter(p => auteurId(p) === moi.id)) {
    for (const m of texteDe(p).toLowerCase().split(/\W+/)) {
      if (m.length > 3) mots[m] = (mots[m] || 0) + 1;
    }
  }
  return mots;
}

function score(p, interets) {
  const ageH = (Date.now() - new Date(p.created_at)) / 3600000;
  let pts = 100 / (1 + ageH / 12);
  if (mediaDe(p)) pts += 25;
  pts += Math.min(texteDe(p).length / 10, 15);
  pts += (p.likes_count || p.likes || 0) * 3;
  if (interets) {
    for (const m of texteDe(p).toLowerCase().split(/\W+/)) {
      if (interets[m]) pts += 8;
    }
  }
  return pts;
}

function diversifier(liste) {
  const vus = {}, sortie = [];
  for (const p of liste) {
    const a = auteurId(p);
    vus[a] = (vus[a] || 0) + 1;
    sortie.push({ p, s: p._score - (vus[a] - 1) * 20 });
  }
  return sortie.sort((x, y) => y.s - x.s).map(x => x.p);
}

async function idsRelation(table, colonneMoi, colonneAutre) {
  const { data, error } = await supabase.from(table).select(colonneAutre).eq(colonneMoi, moi.id);
  if (error) return null;
  return new Set(data.map(r => r[colonneAutre]));
}

async function afficher() {
  const interets = mesInterets();
  let liste = tousPosts.map(p => ({ ...p, _score: score(p, mode === "pourtoi" ? interets : null) }));

  if (mode === "abonnements") {
    const ids = await idsRelation("follows", "follower_id", "following_id");
    if (!ids) return vide("Table des abonnements introuvable, on la créera ensemble.");
    liste = liste.filter(p => ids.has(auteurId(p)));
  } else if (mode === "amis") {
    const ids = await idsRelation("friendships", "user_id", "friend_id");
    if (!ids) return vide("Table des amis introuvable, on la créera ensemble.");
    liste = liste.filter(p => ids.has(auteurId(p)));
  } else if (mode === "proximite") {
    const ville = monProfil && (monProfil.ville || monProfil.city);
    if (!ville) return vide("Ajoute ta ville dans ton profil pour voir les publications à proximité.");
    liste = liste.filter(p => {
      const a = auteurs[auteurId(p)] || {};
      return (a.ville || a.city) === ville;
    });
  } else if (mode === "decouverte") {
    liste = liste.filter(p => auteurId(p) !== moi.id);
    liste.forEach(p => p._score += Math.random() * 40);
  }

  liste.sort((a, b) => b._score - a._score);
  if (mode === "pourtoi" || mode === "decouverte") liste = diversifier(liste);
  dessiner(liste);
}

function vide(texte) {
  fil.innerHTML = "";
  const d = document.createElement("div");
  d.className = "vide";
  d.textContent = texte;
  fil.appendChild(d);
}

function dessiner(liste) {
  fil.innerHTML = "";
  if (!liste.length) return vide("Rien à afficher ici pour le moment.");
  for (const post of liste) {
    const auteur = auteurs[auteurId(post)] || {};
    const carte = document.createElement("article");
    carte.className = "carte";
    const entete = document.createElement("div");
    entete.className = "entete";
    const photo = auteur.photo || auteur.avatar_url;
    if (photo) {
      const img = document.createElement("img");
      img.className = "avatar";
      img.src = photo;
      entete.appendChild(img);
    } else {
      const ini = document.createElement("div");
      ini.className = "initiale";
      ini.textContent = nomDe(auteur).charAt(0).toUpperCase();
      entete.appendChild(ini);
    }
    const bloc = document.createElement("div");
    const nom = document.createElement("div");
    nom.className = "nom";
    nom.textContent = nomDe(auteur);
    const heure = document.createElement("div");
    heure.className = "heure";
    heure.textContent = ilYA(post.created_at);
    bloc.append(nom, heure);
    entete.appendChild(bloc);
    carte.appendChild(entete);
    if (texteDe(post)) {
      const t = document.createElement("p");
      t.textContent = texteDe(post);
      carte.appendChild(t);
    }
    if (mediaDe(post) && (post.media_type || post.type) !== "video") {
      const img = document.createElement("img");
      img.className = "media";
      img.src = mediaDe(post);
      img.loading = "lazy";
      carte.appendChild(img);
    }
    fil.appendChild(carte);
  }
}

async function charger() {
  const { data: posts, error } = await supabase
    .from("posts").select("*").order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  tousPosts = posts;
  const ids = [...new Set(posts.map(auteurId).filter(Boolean))];
  if (ids.length) {
    const { data: profils } = await supabase.from("profiles").select("*").in("id", ids);
    for (const p of profils || []) auteurs[p.id] = p;
  }
  await afficher();
}

async function accueil(user) {
  moi = user;
  const { data: profil, error } = await supabase
    .from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) throw error;
  monProfil = profil;
  message.textContent = "Bonjour " + (profil ? nomDe(profil) : user.email) + " 👋";
  for (const id of ["champEmail", "champMotDePasse", "btnConnexion"]) {
    document.getElementById(id).style.display = "none";
  }
  onglets.style.display = "flex";
  await charger();
}

document.getElementById("btnConnexion").addEventListener("click", async () => {
  const email = document.getElementById("champEmail").value.trim();
  const password = document.getElementById("champMotDePasse").value;
  message.textContent = "Connexion...";
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await accueil(data.user);
  } catch (e) {
    message.textContent = "Erreur : " + e.message;
  }
});

message.textContent = "Prêt";

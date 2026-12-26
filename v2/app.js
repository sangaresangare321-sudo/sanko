import { supabase, uploadMediaFile } from "../supabase-config.js";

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
#stories{display:flex;gap:10px;overflow-x:auto;padding:8px 2px}
.story-card{min-width:92px;max-width:92px;border:0;border-radius:14px;background:#1e293b;color:#fff;padding:6px;display:flex;flex-direction:column;gap:6px}
.story-card img,.story-card video{width:80px;height:100px;object-fit:cover;border-radius:10px}
.story-add{min-width:92px;height:130px;border:1px dashed #64748b;border-radius:14px;background:#1e293b;color:#fff}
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
const champRecherche = creer("input"); champRecherche.id = "champRecherche"; champRecherche.placeholder = "🔍 Rechercher...";
const btnNotif = creer("button", "🔔"); btnNotif.id = "btnNotif";
barre.append(champRecherche, btnNotif);
fil.before(barre);
barre.style.display = "none";
champRecherche.oninput = () => { recherche = champRecherche.value.toLowerCase(); afficher(); };
btnNotif.onclick = voirNotifications;
const stories = creer("div"); stories.id = "stories";
const ajouterStoryBtn = creer("button", "＋ Ajouter une story");
ajouterStoryBtn.className = "story-add";
const storyInput = creer("input");
storyInput.type = "file";
storyInput.accept = "image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm";
storyInput.hidden = true;
ajouterStoryBtn.onclick = () => storyInput.click();
storyInput.onchange = publierStory;
stories.append(ajouterStoryBtn, storyInput);
fil.before(stories);
// Publier
const zonePubli = creer("div"); zonePubli.className = "zone"; zonePubli.id = "zonePubli";
const champTexte = creer("textarea"); champTexte.placeholder = "Partagez un moment...";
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
const modes = [["pourtoi","Pour toi"],["amis","Amis"],["abonnements","Abonnements"],["decouverte","Découverte"]];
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
async function obtenirUrlMedia(value) {
  if (!value || typeof value !== "string" || value.startsWith("data:")) return value || "";
  const marker = "/storage/v1/object/public/media/";
  let path = value;
  const index = value.indexOf(marker);
  if (index >= 0) {
    try { path = decodeURIComponent(value.slice(index + marker.length).split("?")[0]); }
    catch (_) { path = value.slice(index + marker.length).split("?")[0]; }
  } else if (/^https?:\/\//i.test(value)) {
    return value;
  }
  const { data, error } = await supabase.storage.from("media").createSignedUrl(path, 3600);
  return error ? "" : data.signedUrl;
}
const auteurId = p => p.author_id || p.user_id;
const texteDe = p => p.content || p.texte || "";
const mediaDe = p => p._media_signed_url || p.media_url || p.media;
const nomDe = a => (a && (a.prenom || a.full_name || a.username)) || "Utilisateur Sanko";

async function publier() {
  const texte = champTexte.value.trim();
  if (!texte && !champMedia.value.trim()) return;
  if (!moi) { const r = await supabase.auth.getUser(); moi = r.data.user; }
if (!moi) { message.textContent = "Non connecté"; return; }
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
(p) === moi.id).map(p => p.id);
  if (!mesPosts.length) { message.textContent = "🔔 Aucune notification."; return; }
  const likes = await supabase.from("likes").select("*").in("post_id", mesPosts);
  const coms = await supabase.from("commentaires").select("*").in("post_id", mesPosts);
  const nLikes = likes.data ? likes.data.filter(l => l.user_id !== moi.id).length : 0;
  const nComs = coms.data ? coms.data.filter(c => c.user_id !== moi.id).length : 0;
  message.textContent = "🔔 " + nLikes + " j'aime et " + nComs + " commentaire(s) sur tes publications.";
}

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
  if (interets) for (const m of texteDe(p).toLowerCase().split(/\W+/)) if (interets[m]) pts += 8;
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
  if (recherche) {
    liste = liste.filter(p =>
      texteDe(p).toLowerCase().includes(recherche) ||
      nomDe(auteurs[auteurId(p)]).toLowerCase().includes(recherche));
  } else if (mode === "abonnements") {
    const ids = await idsRelation("follows", "follower_id", "following_id");
    if (!ids) return vide("Table des abonnements introuvable, on la créera ensemble.");
    liste = liste.filter(p => ids.has(auteurId(p)));
  } else if (mode === "amis") {
    const ids = await idsRelation("amis", "user_id", "ami_id");
    if (!ids) return vide("Impossible de charger tes relations pour le moment.");
    liste = liste.filter(p => ids.has(auteurId(p)));
  } else if (mode === "proximite") {
    const ville = monProfil && (monProfil.ville || monProfil.city);
    if (!ville) return vide("Remplis ta ville dans Mon profil, juste au-dessus, pour voir À proximité.");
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
  const d = creer("div", texte);
  d.className = "vide";
  fil.appendChild(d);
}
function dessiner(liste) {
  fil.innerHTML = "";
  if (!liste.length) return vide("Rien à afficher ici pour le moment.");
  for (const post of liste) {
    const auteur = auteurs[auteurId(post)] || {};
    const carte = creer("article"); carte.className = "carte";
    const entete = creer("div"); entete.className = "entete";
    const photo = auteur._photo_signed_url || auteur.photo || auteur.avatar_url;
    if (photo) {
      const img = creer("img"); img.className = "avatar"; img.src = photo;
      entete.appendChild(img);
    } else {
      const ini = creer("div", nomDe(auteur).charAt(0).toUpperCase());
      ini.className = "initiale";
      entete.appendChild(ini);
    }
    const bloc = creer("div");
    const nom = creer("div", nomDe(auteur)); nom.className = "nom";
    const heure = creer("div", ilYA(post.created_at)); heure.className = "heure";
    bloc.append(nom, heure);
    entete.appendChild(bloc);
    if (auteurId(post) && auteurId(post) !== moi.id) {
      const btnSuivre = creer("button", "Suivre");
      btnSuivre.className = "suivre";
      btnSuivre.onclick = async () => {
        btnSuivre.disabled = true;
        const cible = auteurId(post);
        const { data: relation, error: lectureErreur } = await supabase.from("follows")
          .select("follower_id").eq("follower_id", moi.id).eq("following_id", cible).maybeSingle();
        if (lectureErreur) {
          message.textContent = "Suivi : " + lectureErreur.message;
          btnSuivre.disabled = false;
          return;
        }
        const resultat = relation
          ? await supabase.from("follows").delete().eq("follower_id", moi.id).eq("following_id", cible)
          : await supabase.from("follows").insert({ follower_id: moi.id, following_id: cible });
        if (resultat.error) message.textContent = "Suivi : " + resultat.error.message;
        else btnSuivre.textContent = relation ? "Suivre" : "Suivi ✓";
        btnSuivre.disabled = false;
      };
      entete.appendChild(btnSuivre);
    }
    carte.appendChild(entete);
    if (texteDe(post)) carte.appendChild(creer("p", texteDe(post)));
    if (mediaDe(post)) {
      if ((post.media_type || post.type_media || post.type) === "video") {
        const video = creer("video");
        video.className = "media";
        video.src = mediaDe(post);
        video.controls = true;
        video.playsInline = true;
        carte.appendChild(video);
      } else {
        const img = creer("img");
        img.className = "media"; img.src = mediaDe(post); img.loading = "lazy";
        carte.appendChild(img);
      }
    }
    const actions = creer("div"); actions.className = "actions";
    const btnLike = creer("button", "❤️ J'aime");
    btnLike.onclick = async () => {
      btnLike.disabled = true;
      const { data: relation, error: lectureErreur } = await supabase.from("likes")
        .select("id").eq("user_id", moi.id).eq("post_id", post.id).maybeSingle();
      if (lectureErreur) {
        message.textContent = "J'aime : " + lectureErreur.message;
        btnLike.disabled = false;
        return;
      }
      const resultat = relation
        ? await supabase.from("likes").delete().eq("id", relation.id)
        : await supabase.from("likes").insert({ user_id: moi.id, post_id: post.id });
      if (resultat.error) message.textContent = "J'aime : " + resultat.error.message;
      else btnLike.textContent = relation ? "🤍 J'aime" : "❤️ Aimé";
      btnLike.disabled = false;
    };
    const btnCom = creer("button", "💬 Commenter");
    const zoneComs = creer("div"); zoneComs.className = "commentaires";
    zoneComs.style.display = "none";
    btnCom.onclick = () => ouvrirCommentaires(post, zoneComs);
    const btnPartage = creer("button", "↗️ Partager");
    btnPartage.onclick = async () => {
      const texte = texteDe(post) + " (via Sanko)";
      if (navigator.share) { try { await navigator.share({ text: texte }); } catch (e) {} }
      else { await navigator.clipboard.writeText(texte); message.textContent = "Copié, colle-le où tu veux 📋"; }
    };
    actions.append(btnLike, btnCom, btnPartage);
    carte.append(actions, zoneComs);
    fil.appendChild(carte);
  }
}

async function ouvrirCommentaires(post, zone) {
  if (zone.style.display !== "none") { zone.style.display = "none"; return; }
  zone.style.display = "flex";
  zone.innerHTML = "";
  const { data, error } = await supabase.from("commentaires")
    .select("*").eq("post_id", post.id).order("created_at", { ascending: true });
  if (error) { zone.appendChild(creer("div", "Commentaires : " + error.message)); return; }
  for (const c of data) {
    const d = creer("div", (c.content || c.texte || ""));
    d.className = "c";
    zone.appendChild(d);
  }
  const ligne = creer("div"); ligne.className = "ligne";
  const champ = creer("input"); champ.placeholder = "Ton commentaire...";
  const btn = creer("button", "Envoyer");
  btn.onclick = async () => {
    if (!champ.value.trim()) return;
    const { error: e2 } = await supabase.from("commentaires")
      .insert({ post_id: post.id, user_id: moi.id, texte: champ.value.trim() });
    if (e2) { message.textContent = "Commentaire : " + e2.message; return; }
    zone.style.display = "none";
    ouvrirCommentaires(post, zone);
  };
  ligne.append(champ, btn);
  zone.appendChild(ligne);
}
async function charger() {
  const { data: posts, error } = await supabase
    .from("posts").select("*").order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  tousPosts = posts;
  await Promise.all(tousPosts.map(async (p) => {
    p._media_signed_url = await obtenirUrlMedia(p.media_url || p.media);
  }));
  const ids = [...new Set(posts.map(auteurId).filter(Boolean))];
  if (ids.length) {
    const { data: profils } = await supabase.from("profils_publics")
      .select("id,nom,prenom,photo,bio,ville,visibilite").in("id", ids);
    for (const p of profils || []) {
      p._photo_signed_url = await obtenirUrlMedia(p.photo || p.avatar_url);
      auteurs[p.id] = p;
    }
  }
  const { data: profil } = await supabase.from("profiles").select("*").eq("id", moi.id).maybeSingle();
  monProfil = profil;
  if (profil) {
    champNom.value = profil.prenom || "";
    champVille.value = profil.ville || "";
    champPhoto.value = profil.photo || "";
  }
  await afficher();
}

async function loadStories() {
  const { data, error } = await supabase
    .from("stories")
    .select("id,author_id,media_url,media_type,created_at,expires_at")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) {
    message.textContent = "Stories indisponibles : " + error.message;
    return;
  }
  stories.querySelectorAll(".story-card").forEach((card) => card.remove());
  for (const story of data || []) {
    const card = creer("button");
    card.type = "button";
    card.className = "story-card";
    const media = story.media_type === "video" ? creer("video") : creer("img");
    const signed = await obtenirUrlMedia(story.media_url);
    media.src = signed || "";
    if (media.tagName === "VIDEO") { media.muted = true; media.playsInline = true; }
    else { media.alt = "Story"; }
    const caption = creer("small", story.author_id === moi?.id ? "Votre story" : "Story SANKO");
    card.append(media, caption);
    card.onclick = () => { if(signed) window.open(signed, "_blank", "noopener"); };
    stories.appendChild(card);
  }
}

async function publierStory() {
  const file = storyInput.files && storyInput.files[0];
  if (!file || !moi) return;
  ajouterStoryBtn.disabled = true;
  message.textContent = "Envoi de la story...";
  try {
    const uploaded = await uploadMediaFile(file, "stories");
    const { error } = await supabase.from("stories").insert({
      author_id: moi.id,
      media_url: uploaded.path,
      media_type: uploaded.mediaType
    });
    if (error) throw error;
    message.textContent = "Story publiée.";
    await loadStories();
  } catch (error) {
    message.textContent = "Story impossible : " + (error.message || "erreur inconnue");
  } finally {
    storyInput.value = "";
    ajouterStoryBtn.disabled = false;
  }
}


async function accueil(user) {
  moi = user;
  const { data: profil, error } = await supabase
    .from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) throw error;
  monProfil = profil;
  message.textContent = "";
  for (const id of ["champEmail", "champMotDePasse", "btnConnexion"]) {
    document.getElementById(id).style.display = "none";
  }
  barre.style.display = "flex";
  zonePubli.style.display = "flex";
      zoneProfil.style.display = "none";
  onglets.style.display = "flex";
  await charger();
  await loadStories();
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
const { data: { session } } = await supabase.auth.getSession();
if (session) { await accueil(session.user); }
// Menu du bas
champMedia.placeholder = "Lien image ou vidéo (.mp4) optionnel";

function afficherVideos() {
  const vids = (tousPosts || []).filter(p => {
    const u = p.media_url || p.media || "";
    return /\.(mp4|webm|mov)(\?|$)/i.test(u);
  });
  fil.innerHTML = "";
  if (!vids.length) {
    fil.innerHTML = "<p style='padding:20px;text-align:center'>Aucune vidéo pour le moment 🎬<br>Publie un lien .mp4 avec le bouton +</p>";
    return;
  }
  for (const p of vids) {
    const v = document.createElement("video");
    v.src = p.media_url || p.media;
    v.controls = true;
    v.loop = true;
    v.playsInline = true;
    v.className = "videoPlein";
    fil.append(v);
  }
}

const menuBas = document.createElement("nav");
menuBas.id = "menuBas";
const boutonsMenu = [
  ["🏠", "Accueil", () => { zonePubli.style.display = "none"; zoneProfil.style.display = "none"; afficher(); }],
  ["🎬", "Vidéos", () => { zonePubli.style.display = "none"; zoneProfil.style.display = "none"; afficherVideos(); }],
  ["➕", "", () => { zoneProfil.style.display = "none"; zonePubli.style.display = "block"; window.scrollTo(0, 0); champTexte.focus(); }],
  ["💬", "Messages", () => { zonePubli.style.display = "none"; zoneProfil.style.display = "none"; fil.innerHTML = "<p style='padding:20px;text-align:center'>Messages : bientôt 💬</p>"; }],
  ["👤", "Profil", () => { zonePubli.style.display = "none"; zoneProfil.style.display = "block"; window.scrollTo(0, 0); }]
];
for (const [icone, libelle, action] of boutonsMenu) {
  const b = document.createElement("button");
  b.innerHTML = icone + (libelle ? "<span>" + libelle + "</span>" : "");
  if (!libelle) b.className = "boutonPlus";
  b.onclick = action;
  menuBas.append(b);
}
document.body.append(menuBas);
document.getElementById("navAccueil").onclick=()=>{zonePubli.style.display="none";zoneProfil.style.display="none";afficher();window.scrollTo(0,0)};
document.getElementById("navAmis").onclick=()=>document.getElementById("btnAmis")?.click();
document.getElementById("navPublier").onclick=()=>{zoneProfil.style.display="none";zonePubli.style.display="block";window.scrollTo(0,0)};
document.getElementById("navNotifs").onclick=()=>document.getElementById("btnNotif")?.click();
document.getElementById("navProfil").onclick=()=>document.getElementById("btnMenu")?.click();
(async function(){
const r = await supabase.from("posts").select("*").order("created_at",{ascending:false});
if (r.error) { alert("Lecture posts : " + r.error.message); return; }
var fil = document.getElementById("fil");
if (!fil || !r.data) return;
r.data.forEach(function(p){
var c = document.createElement("div");
c.style.cssText = "background:#16213a;border:1px solid #2a3a5f;border-radius:16px;padding:16px;margin:12px;color:#fff;font-family:sans-serif";
c.innerHTML = "<b>👤 Sanko</b><p style='margin:10px 0 0'></p>";
c.querySelector("p").textContent = p.content || p.texte || "";
fil.appendChild(c);
});
})();
let dernierTexte = "";
document.addEventListener("input", function(e){
  if (e.target.tagName === "TEXTAREA") dernierTexte = e.target.value;
}, true);

async function chargerPublic(){
  const r = await supabase.from("posts").select("*").order("created_at",{ascending:false});
  if (r.error) { alert("Lecture : " + r.error.message); return; }
  var fil = document.getElementById("fil");
  if (!fil) return;
  fil.querySelectorAll(".postPublic").forEach(function(x){ x.remove(); });
  (r.data || []).forEach(function(p){
    var c = document.createElement("div");
    c.className = "postPublic";
    c.style.cssText = "background:#16213a;border:1px solid #2a3a5f;border-radius:16px;padding:16px;margin:12px;color:#fff;font-family:sans-serif";
    c.innerHTML = "<b>👤 Sanko</b><p style='margin:10px 0 0'></p>";
    c.querySelector("p").textContent = p.content || p.texte || "";
    fil.appendChild(c);
  });
}

document.addEventListener("click", async function(e){
  var b = e.target.closest("button");
  if (!b || (b.textContent || "").trim().indexOf("Publier") === -1) return;
  var texte = dernierTexte.trim();
  if (!texte) return;
  e.stopPropagation();
  const u = await supabase.auth.getUser();
  var uid = u.data.user ? u.data.user.id : null;
  var essais = [
    { author_id: uid, content: texte },
    { user_id: uid, content: texte },
    { author_id: uid, texte: texte },
    { user_id: uid, texte: texte },
    { content: texte },
    { texte: texte }
  ];
  var derniereErreur = null;
  for (var i = 0; i < essais.length; i++) {
    const r = await supabase.from("posts").insert(essais[i]);
    if (!r.error) { dernierTexte = ""; chargerPublic(); return; }
    derniereErreur = r.error;
  }
  alert("Envoi refusé : " + derniereErreur.message);
}, true);

setTimeout(chargerPublic, 1000);
// ===== SANKO COMPLET =====
function cartePost(p){
  var c = document.createElement("div");
  c.className = "postPublic";
  c.style.cssText = "background:#16213a;border:1px solid #2a3a5f;border-radius:16px;padding:16px;margin:12px;color:#fff;font-family:sans-serif";
  var date = p.created_at ? new Date(p.created_at).toLocaleString("fr-FR") : "";
  c.innerHTML = "<b>👤 Sanko</b> <small style='color:#8fa3c8'>" + date + "</small><p style='margin:10px 0'></p><button style='background:none;border:none;color:#ff5c7a;font-size:16px;cursor:pointer'>🤍 J'aime</button>";
  c.querySelector("p").textContent = p.content || p.texte || "";
  var btn = c.querySelector("button");
  btn.onclick = function(){ btn.textContent = "❤️ J'aime"; };
  return c;
}
async function chargerTout(){
  const r = await supabase.from("posts").select("*").order("created_at",{ascending:false});
  var fil = document.getElementById("fil");
  if (fil && !r.error) {
    fil.querySelectorAll(".postPublic").forEach(function(x){ x.remove(); });
    (r.data || []).forEach(function(p){ fil.appendChild(cartePost(p)); });
  }
  const pr = await supabase.from("profiles").select("*");
  var zoneAmis = document.getElementById("ecranAmis") || document.getElementById("amis");
  if (zoneAmis && !pr.error && pr.data && pr.data.length) {
    zoneAmis.innerHTML = "<h2 style='color:#fff;font-family:sans-serif;margin:16px'>👥 Amis</h2>" +
      pr.data.map(function(a){
        var nom = a.username || a.nom || a.name || a.email || "Membre Sanko";
        return "<div style='background:#16213a;border-radius:14px;padding:14px;margin:12px;color:#fff;font-family:sans-serif'>👤 " + nom + "</div>";
      }).join("");
  }
  var zoneNotifs = document.getElementById("ecranNotifs") || document.getElementById("notifs");
  if (zoneNotifs) {
    zoneNotifs.innerHTML = "<h2 style='color:#fff;font-family:sans-serif;margin:16px'>🔔 Notifications</h2><div style='background:#16213a;border-radius:14px;padding:14px;margin:12px;color:#fff;font-family:sans-serif'>Bienvenue sur Sanko 🎉</div>";
  }
  const u = await supabase.auth.getUser();
  var zoneProfil = document.getElementById("ecranProfil") || document.getElementById("profil");
  if (zoneProfil && u.data.user) {
    zoneProfil.innerHTML = "<h2 style='color:#fff;font-family:sans-serif;margin:16px'>👤 Mon profil</h2><div style='background:#16213a;border-radius:14px;padding:14px;margin:12px;color:#fff;font-family:sans-serif'>" + u.data.user.email + "</div>";
  }
}
setTimeout(chargerTout, 1200);
setInterval(chargerTout, 20000);
alert("app.js OK");
document.addEventListener("click", async function(e){
  var t = (e.target.textContent || "").trim();
  if (t.indexOf("Publier") === -1 || t.length > 20) return;
  var zone = document.querySelector("textarea");
  var texte = zone ? zone.value.trim() : "";
  if (!texte) { alert("Texte vide lu"); return; }
  e.stopPropagation();
  e.preventDefault();
  const u = await supabase.auth.getUser();
  var uid = u.data.user ? u.data.user.id : null;
  var essais = [
    { author_id: uid, content: texte },
    { user_id: uid, content: texte },
    { author_id: uid, texte: texte },
    { user_id: uid, texte: texte },
    { content: texte },
    { texte: texte }
  ];
  var err = null;
  for (var i = 0; i < essais.length; i++) {
    const r = await supabase.from("posts").insert(essais[i]);
    if (!r.error) { alert("Publié en public ✅"); if (zone) zone.value = ""; chargerTout(); return; }
    err = r.error;
  }
  alert("Refusé : " + err.message);
}, true);

import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");
const fil = document.getElementById("fil");

window.addEventListener("error", (e) => {
  message.textContent = "Erreur : " + e.message;
});

function ilYA(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return "il y a " + Math.floor(s / 60) + " min";
  if (s < 86400) return "il y a " + Math.floor(s / 3600) + " h";
  return "il y a " + Math.floor(s / 86400) + " j";
}

function score(post) {
  const ageH = (Date.now() - new Date(post.created_at)) / 3600000;
  let points = 100 / (1 + ageH / 12);
  if (post.media_url || post.media) points += 25;
  const texte = post.content || post.texte || "";
  points += Math.min(texte.length / 10, 15);
  return points;
}

async function afficherFil() {
  const { data: posts, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;

  const ids = [...new Set(posts.map(p => p.author_id || p.user_id).filter(Boolean))];
  const auteurs = {};
  if (ids.length) {
    const { data: profils } = await supabase.from("profiles").select("*").in("id", ids);
    for (const p of profils || []) auteurs[p.id] = p;
  }

  posts.sort((a, b) => score(b) - score(a));
  fil.innerHTML = "";
  if (!posts.length) {
    fil.textContent = "Aucune publication pour le moment.";
    return;
  }
  for (const post of posts) {
    const auteur = auteurs[post.author_id || post.user_id] || {};
    const carte = document.createElement("article");
    carte.className = "carte";

    const entete = document.createElement("div");
    entete.className = "entete";
    const avatar = document.createElement("img");
    avatar.className = "avatar";
    avatar.src = auteur.photo || auteur.avatar_url || "";
    const bloc = document.createElement("div");
    const nom = document.createElement("div");
    nom.className = "nom";
    nom.textContent = auteur.prenom || auteur.full_name || auteur.username || "Utilisateur Sanko";
    const heure = document.createElement("div");
    heure.className = "heure";
    heure.textContent = ilYA(post.created_at);
    bloc.append(nom, heure);
    entete.append(avatar, bloc);
    carte.appendChild(entete);

    const texte = document.createElement("p");
    texte.textContent = post.content || post.texte || "";
    carte.appendChild(texte);

    const url = post.media_url || post.media;
    if (url && (post.media_type || post.type) !== "video") {
      const img = document.createElement("img");
      img.className = "media";
      img.src = url;
      img.loading = "lazy";
      carte.appendChild(img);
    }
    fil.appendChild(carte);
  }
}

async function accueil(user) {
  const { data: profil, error } = await supabase
    .from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) throw error;
  const nom = profil ? (profil.prenom || profil.full_name || profil.username || user.email) : user.email;
  message.textContent = "Bonjour " + nom + " 👋";
  document.getElementById("champEmail").style.display = "none";
  document.getElementById("champMotDePasse").style.display = "none";
  document.getElementById("btnConnexion").style.display = "none";
  await afficherFil();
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

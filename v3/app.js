import { supabase } from "../v2/supabase-config.js";

const $ = id => document.getElementById(id);
let moi = null, posts = [], photoData = "";

async function session() {
  const { data } = await supabase.auth.getSession();
  moi = data.session ? data.session.user : null;
  $("ecranConnexion").style.display = moi ? "none" : "block";
  $("app").style.display = moi ? "block" : "none";
  if (moi) { $("profilEmail").textContent = moi.email; chargerPosts(); chargerAmis(); stories(); }
}
$("btnConnexion").onclick = async () => {
  const { error } = await supabase.auth.signInWithPassword({ email: $("email").value, password: $("motdepasse").value });
  $("msgConnexion").textContent = error ? error.message : "";
  session();
};
$("btnInscription").onclick = async () => {
  const { error } = await supabase.auth.signUp({ email: $("email").value, password: $("motdepasse").value });
  $("msgConnexion").textContent = error ? error.message : "Compte créé, connecte-toi.";
};
$("btnDeconnexion").onclick = async () => { await supabase.auth.signOut(); session(); };

function stories() {
  $("stories").innerHTML = ["Toi","Aïcha","Moussa","Fatou","Koffi","Aya"].map(n =>
    `<div class="story"><div class="rond">👤</div>${n}</div>`).join("");
}

$("photoPost").onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { photoData = r.result; $("apercuPhoto").src = photoData; $("apercuPhoto").style.display = "block"; };
  r.readAsDataURL(f);
};
$("videoPost").onchange = () => alert("Vidéo choisie 🎥 elle sera envoyée avec SANKO TV.");
$("btnHumeur").onclick = () => { $("textePost").value += " 😊"; $("textePost").focus(); };
$("btnLieu").onclick = () => { $("textePost").value += " 📍 Abidjan"; $("textePost").focus(); };

$("btnPublier").onclick = async () => {
  const texte = $("textePost").value.trim();
  if (!texte && !photoData) return alert("Écris quelque chose d'abord.");
  const essais = [
    { author_id: moi.id, content: texte },
    { user_id: moi.id, content: texte },
    { author_id: moi.id, texte: texte },
    { user_id: moi.id, texte: texte },
    { content: texte },
    { texte: texte }
  ];
  let err = null;
  for (const e of essais) {
    const { error } = await supabase.from("posts").insert(e);
    if (!error) {
      $("textePost").value = ""; photoData = ""; $("apercuPhoto").style.display = "none";
      chargerPosts(); return;
    }
    err = error;
  }
  alert("Publication refusée : " + err.message);
};

async function chargerPosts() {
  const { data, error } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
  if (error) { $("fil").innerHTML = `<p class="vide">Lecture refusée : ${error.message}</p>`; return; }
  posts = data || [];
  afficher(posts, $("fil"));
  afficher(posts, $("filExplorer"));
  afficher(posts.filter(p => (p.author_id || p.user_id) === moi.id), $("mesPosts"));
}
function afficher(liste, zone) {
  if (!zone) return;
  zone.innerHTML = liste.length ? "" : `<p class="vide">Aucune publication pour le moment.</p>`;
  liste.forEach(p => {
    const d = document.createElement("div"); d.className = "post";
    const date = p.created_at ? new Date(p.created_at).toLocaleString("fr-FR") : "";
    d.innerHTML = `<div class="entete"><div class="avatar">👤</div><div><div class="nom">Sanko</div><div class="date">${date}</div></div></div>
      <p></p>
      <div class="actions">
        <button class="like">🤍 J'aime</button>
        <button class="com">💬 Commenter</button>
        <button class="partage">↗ Partager</button>
        <button class="fav">🔖</button>
      </div>
      <div class="commentaires" style="display:none">
        <div class="listeCom"></div>
        <div class="ajoutCommentaire"><input placeholder="Ton commentaire..."><button>Envoyer</button></div>
      </div>`;
    d.querySelector("p").textContent = p.content || p.texte || "";
    let aime = false;
    d.querySelector(".like").onclick = e => { aime = !aime; e.target.textContent = aime ? "❤️ J'aime" : "🤍 J'aime"; };
    d.querySelector(".com").onclick = () => {
      const z = d.querySelector(".commentaires");
      z.style.display = z.style.display === "none" ? "block" : "none";
    };
    d.querySelector(".ajoutCommentaire button").onclick = () => {
      const input = d.querySelector(".ajoutCommentaire input");
      if (!input.value.trim()) return;
      const c = document.createElement("div"); c.className = "commentaire"; c.textContent = input.value;
      d.querySelector(".listeCom").appendChild(c); input.value = "";
    };
    d.querySelector(".partage").onclick = () => alert("Publication partagée ↗");
    d.querySelector(".fav").onclick = e => e.target.textContent = "⭐";
    zone.appendChild(d);
  });
}

document.querySelectorAll("#onglets button").forEach(b => b.onclick = () => {
  document.querySelectorAll("#onglets button").forEach(x => x.classList.remove("actif"));
  b.classList.add("actif");
  afficher(b.dataset.onglet === "amis" ? posts.filter(p => (p.author_id || p.user_id) !== moi.id) : posts, $("fil"));
});
$("recherche").oninput = e => {
  const q = e.target.value.toLowerCase();
  afficher(posts.filter(p => (p.content || p.texte || "").toLowerCase().includes(q)), $("fil"));
};

async function chargerAmis() {
  const { data } = await supabase.from("profiles").select("*");
  const liste = (data && data.length) ? data : [{ email: "Aïcha" }, { email: "Moussa" }, { email: "Fatou" }];
  $("listeAmis").innerHTML = "";
  liste.forEach(a => {
    const nom = a.username || a.nom || a.name || a.email || "Membre Sanko";
    const b = document.createElement("button"); b.className = "ami"; b.textContent = "👤 " + nom;
    b.onclick = () => { $("conversation").style.display = "block"; $("nomConversation").textContent = nom; $("messages").innerHTML = ""; };
    $("listeAmis").appendChild(b);
  });
}
$("btnEnvoyer").onclick = () => {
  const t = $("texteMessage").value.trim(); if (!t) return;
  const b = document.createElement("div"); b.className = "bulle"; b.textContent = t;
  $("messages").appendChild(b); $("texteMessage").value = "";
};

function montrer(id) {
  ["ecranAccueil","ecranExplorer","ecranTV","ecranMessages","ecranProfil","ecranMenu"]
    .forEach(x => $(x).style.display = x === id ? "block" : "none");
  document.querySelectorAll("#barreBas button[data-ecran]").forEach(b =>
    b.classList.toggle("actif", b.dataset.ecran === id));
  window.scrollTo(0, 0);
}
document.querySelectorAll("#barreBas button[data-ecran]").forEach(b => b.onclick = () => montrer(b.dataset.ecran));
$("btnPlus").onclick = () => { montrer("ecranAccueil"); $("textePost").focus(); };
$("btnMenu").onclick = () => montrer("ecranMenu");
$("btnNotif").onclick = () => alert("🔔 Bienvenue sur Sanko 🎉");

const textesMenu = {
  pages: "Mes pages : crée ta première page Sanko bientôt ici.",
  amis: "Mes amis : retrouve-les dans Messages 💬",
  suggestions: "Suggestions : Aïcha, Moussa, Fatou, Koffi, Aya.",
  parametres: "Paramètres généraux : langue Français, thème noir et vert.",
  securite: "Sécurité et confidentialité : double authentification facultative, protection multicouche.",
  notifications: "Notifications : activées 🔔",
  aide: "Aide et assistance : écris-nous, on répond vite.",
  politique: "Respect des utilisateurs. Harcèlement, menaces, contenus illégaux, faux comptes et arnaques interdits. Modération et sanctions en cas d'abus.",
  donnees: "Télécharger mes données : demande enregistrée.",
  supprimer: "Désactiver ou supprimer mon compte : contacte l'assistance pour confirmer."
};
document.querySelectorAll(".menuItem[data-menu]").forEach(b => b.onclick = () => {
  if (b.dataset.menu === "profil") return montrer("ecranProfil");
  $("msgMenu").textContent = textesMenu[b.dataset.menu] || "";
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
session();
setInterval(() => { if (moi) chargerPosts(); }, 30000);
import { supabase } from "../supabase-config.js";
const $ = id => http://document.getElementById(id);
const email = $("email"), password = $("password");
const msg = $("msg");
$("loginBtn").onclick = async () => {
  const { error } = await http://supabase.auth.signInWithPassword({
    email: http://email.value, password: http://password.value
  });
  http://msg.textContent = error ? http://error.message : "";
  if (!error) showApp();
};
$("signupBtn").onclick = async () => {
  const { error } = await http://supabase.auth.signUp({
    email: http://email.value, password: http://password.value
  });
  http://msg.textContent = error ? http://error.message : "Compte créé, connecte-toi.";
};
async function showApp() {
  $("authSection").hidden = true;
  $("appSection").hidden = false;
  loadPosts();
}
async function loadPosts() {
  const { data } = await http://supabase.from("posts")
    .select("*").order("created_at", { ascending: false });
  $("feed").innerHTML = (data || [])
    .map(p => `<article><p>${p.content}</p></article>`).join("");
}
$("publishBtn").onclick = async () => {
  const { data: { user } } = await http://supabase.auth.getUser();
  const content = $("postText").value.trim();
  if (!user || !content) return;
  await http://supabase.from("posts").insert({ user_id: http://user.id, content });
  $("postText").value = "";
  loadPosts();
};
$("logoutBtn").onclick = async () => {
  await http://supabase.auth.signOut();
  http://location.reload();
};
const { data: { session } } = await http://supabase.auth.getSession();
if (session) showApp();

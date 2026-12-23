import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");
const fil = document.getElementById("fil");

window.addEventListener("error", (e) => {
  message.textContent = "Erreur : " + e.message;
});

async function afficherFil() {
  const { data: posts, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  fil.innerHTML = "";
  if (!posts.length) {
    fil.textContent = "Aucune publication pour le moment.";
    return;
  }
  for (const post of posts) {
    const carte = document.createElement("article");
    const texte = document.createElement("p");
    texte.textContent = post.content || post.texte || "";
    carte.appendChild(texte);
    const url = post.media_url || post.media;
    if (url && (post.media_type || post.type) !== "video") {
      const img = document.createElement("img");
      img.src = url;
      img.style.maxWidth = "100%";
      img.style.borderRadius = "10px";
      carte.appendChild(img);
    }
    fil.appendChild(carte);
  }
}

async function accueil(user) {
  const { data: profil, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  const nom = profil ? (profil.prenom || profil.full_name || profil.username || user.email) : user.email;
  message.textContent = "Bonjour " + nom + " 👋";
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

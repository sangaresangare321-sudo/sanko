import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");

window.addEventListener("error", (e) => {
  message.textContent = "Erreur : " + e.message;
});

async function accueil(user) {
  const { data: profil, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (!profil) {
    message.textContent = "Connecté, mais aucun profil trouvé pour " + user.email;
    return;
  }
  const nom = profil.prenom || profil.full_name || profil.username || user.email;
  message.textContent = "Bonjour " + nom + " 👋";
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

import { supabase } from "../supabase-config.js";

const message = document.getElementById("message");

window.addEventListener("error", (e) => {
  message.textContent = "Erreur : " + e.message;
});

document.getElementById("btnConnexion").addEventListener("click", async () => {
  const email = document.getElementById("champEmail").value.trim();
  const password = document.getElementById("champMotDePasse").value;
  message.textContent = "Connexion...";
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    message.textContent = "Connecté : " + data.user.email;
  } catch (e) {
    message.textContent = "Erreur : " + e.message;
  }
});

message.textContent = "Prêt";

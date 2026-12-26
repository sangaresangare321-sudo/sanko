import { supabase } from "../supabase-config.js";

const $ = (id) => document.getElementById(id);
const authSection = $("authSection");
const appSection = $("appSection");
const message = $("msg");
const feed = $("feed");
const emailInput = $("email");
const passwordInput = $("password");
const postInput = $("postText");
const loginButton = $("loginBtn");
const signupButton = $("signupBtn");
const publishButton = $("publishBtn");
const logoutButton = $("logoutBtn");

let currentUser = null;
let busy = false;

function showMessage(text, isError = false) {
  message.textContent = text || "";
  message.setAttribute("role", "status");
  message.style.color = isError ? "#dc2626" : "";
}

function setBusy(value) {
  busy = value;
  [loginButton, signupButton, publishButton, logoutButton].forEach((button) => {
    if (button) button.disabled = value;
  });
}

function showAuth() {
  currentUser = null;
  authSection.hidden = false;
  appSection.hidden = true;
}

function showApp(user) {
  currentUser = user;
  authSection.hidden = true;
  appSection.hidden = false;
  loadPosts();
}

function renderPosts(posts) {
  feed.replaceChildren();
  if (!posts.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucune publication pour le moment.";
    feed.appendChild(empty);
    return;
  }

  for (const post of posts) {
    const article = document.createElement("article");
    const author = document.createElement("small");
    author.className = "post-author";
    author.textContent = post.user_id === currentUser?.id ? "Vous" : "Membre SANKO";

    const content = document.createElement("p");
    content.textContent = post.texte || post.content || "";

    const date = document.createElement("small");
    date.className = "post-date";
    if (post.created_at) {
      const parsed = new Date(post.created_at);
      date.textContent = Number.isNaN(parsed.getTime()) ? "" : parsed.toLocaleString("fr-FR");
    }

    article.append(author, content, date);
    feed.appendChild(article);
  }
}

async function loadPosts() {
  if (!currentUser) return;
  feed.setAttribute("aria-busy", "true");
  const { data, error } = await supabase
    .from("posts")
    .select("id,user_id,texte,content,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  feed.removeAttribute("aria-busy");
  if (error) {
    feed.replaceChildren();
    const errorText = document.createElement("p");
    errorText.className = "error";
    errorText.textContent = "Impossible de charger le fil : " + error.message;
    feed.appendChild(errorText);
    return;
  }
  renderPosts(data || []);
}

async function signIn() {
  if (busy) return;
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) return showMessage("Saisis ton adresse e-mail et ton mot de passe.", true);

  setBusy(true);
  showMessage("");
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) showApp(data.user);
  } catch (error) {
    showMessage(error.message || "Connexion impossible.", true);
  } finally {
    setBusy(false);
  }
}

async function signUp() {
  if (busy) return;
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email || !password) return showMessage("Saisis ton adresse e-mail et un mot de passe.", true);
  if (password.length < 8) return showMessage("Le mot de passe doit contenir au moins 8 caractères.", true);

  setBusy(true);
  showMessage("");
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.session && data.user) {
      showApp(data.user);
      showMessage("Compte créé. Bienvenue sur SANKO !");
    } else {
      showMessage("Compte créé. Vérifie ton e-mail si une confirmation est demandée.");
    }
  } catch (error) {
    showMessage(error.message || "Création du compte impossible.", true);
  } finally {
    setBusy(false);
  }
}

async function publishPost() {
  if (busy || !currentUser) return;
  const content = postInput.value.trim();
  if (!content) return showMessage("Écris un message avant de publier.", true);
  if (content.length > 5000) return showMessage("La publication est limitée à 5 000 caractères.", true);

  setBusy(true);
  showMessage("");
  try {
    // Le schéma de la version principale utilise user_id et texte.
    const { error } = await supabase.from("posts").insert({
      user_id: currentUser.id,
      texte: content
    });
    if (error) throw error;
    postInput.value = "";
    await loadPosts();
    showMessage("Publication envoyée.");
  } catch (error) {
    showMessage("Publication impossible : " + (error.message || "erreur inconnue"), true);
  } finally {
    setBusy(false);
  }
}

async function signOut() {
  if (busy) return;
  setBusy(true);
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    showAuth();
    showMessage("Tu es déconnecté.");
  } catch (error) {
    showMessage(error.message || "Déconnexion impossible.", true);
  } finally {
    setBusy(false);
  }
}

loginButton.addEventListener("click", signIn);
signupButton.addEventListener("click", signUp);
publishButton.addEventListener("click", publishPost);
logoutButton.addEventListener("click", signOut);
passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") signIn();
});
postInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") publishPost();
});

supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.user) {
    if (currentUser?.id !== session.user.id) showApp(session.user);
  } else {
    showAuth();
  }
});

const { data: { session }, error: sessionError } = await supabase.auth.getSession();
if (sessionError) showMessage(sessionError.message, true);
if (session?.user) showApp(session.user);
else showAuth();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("../sw.js").catch((error) => {
    console.warn("Service worker SANKO non enregistré :", error);
  });
}

var sb = null, u = null, posts = [], commentaires = [], utilisateurs = [], notifs = [], stories = [], mediaStory = "";

function e(id) {
  return document.getElementById(id);
}

try { u = JSON.parse(localStorage.getItem("sankoUtilisateur") || "null"); } catch (x) {}
try { notifs = JSON.parse(localStorage.getItem("sankoNotifications") || "[]"); } catch (x) {}
try { stories = JSON.parse(localStorage.getItem("sankoStories") || "[]"); } catch (x) {}

try {
  if (typeof supabase !== "undefined" && typeof supabase.createClient === "function") {
    sb = supabase.createClient(
      "https://nwukbnpbltriuzcjkkly.supabase.co",
      "sb_publishable_lDe4qnoQMsqK4uIfksSpFg_PeSPcDTT",
      { auth: { lock: function (n, t, f) { return f(); } } }
    );
  }
} catch (x) {}

function sauverU() {
  try { localStorage.setItem("sankoUtilisateur", JSON.stringify(u)); } catch (x) {}
}

function garder(c, v) {
  try {
    localStorage.setItem(c, JSON.stringify(v));
    return true;
  } catch (x) {
    alert("Fichier trop lourd.");
    return false;
  }
}

function bloc(z, t) {
  if (!z) return null;
  var d = document.createElement("div");
  d.className = "post";
  d.textContent = t;
  z.appendChild(d);
  return d;
}

function bouton(p, t, g, a) {
  if (!p) return null;
  var b = document.createElement("button");
  b.type = "button";
  b.textContent = t;
  if (g) b.className = "gris";
  b.onclick = a;
  p.appendChild(b);
  return b;
}

function estVideo(d, type) {
  return (type && type.indexOf("video") === 0) || (d && d.indexOf("data:video") === 0);
}

function ajouterMedia(p, d, ctrl, type) {
  if (!p || !d) return;
  if (estVideo(d, type)) {
    var v = document.createElement("video");
    v.src = d;
    v.playsInline = true;
    if (ctrl) {
      v.controls = true;
    } else {
      v.muted = true;
      v.loop = true;
    }
    p.appendChild(v);
  } else {
    var i = document.createElement("img");
    i.src = d;
    p.appendChild(i);
  }
}

function lireFichier(input, cb) {
  var f = input && input.files ? input.files[0] : null;
  if (!f) {
    cb("");
    return;
  }
  if (f.size > 8 * 1024 * 1024) {
    alert("Moins de 8 Mo.");
    cb("");
    return;
  }
  var r = new FileReader();
  r.onload = function (ev) { cb(ev.target.result); };
  r.readAsDataURL(f);
}

function notifier(t) {
  notifs.unshift({ texte: t, date: new Date().toLocaleString() });
  garder("sankoNotifications", notifs);
  voirNotifs();
}

function voirNotifs() {
  var z = e("listeNotifications");
  if (!z) return;
  z.innerHTML = "";
  if (!notifs.length) {
    z.innerHTML = "<p>Aucune notification.</p>";
    return;
  }
  notifs.forEach(function (n) {
    bloc(z, "🔔 " + n.texte + " - " + n.date);
  });
}

function effacerNotifs() {
  notifs = [];
  garder("sankoNotifications", notifs);
  voirNotifs();
}

function changerTheme(v) {
  if (!u) u = {};
  u.theme = v;
  document.body.classList.toggle("sombre", v === "sombre");
  sauverU();
}

function ajouterNum() {
  var n = prompt("Nouveau numéro");
  if (n) alert("Ajouté : " + n);
}

function modifierNum() {
  var n = prompt("Modifier ton numéro", (u && u.telephone) || "");
  if (n) {
    if (!u) u = {};
    u.telephone = n;
    sauverU();
    alert("Modifié");
  }
}

function voirBloques() {
  var b = (u && u.bloques) || [];
  alert(b.length ? b.join(", ") : "Aucun bloqué");
}

async function deconnexion() {
  if (sb) {
    try { await sb.auth.signOut(); } catch (x) {}
  }
  u = null;
  sauverU();
  if (typeof ecran === "function") ecran("ecranConnexion");
}

async function oublie() {
  var x = prompt("Ton email");
  if (x && sb) {
    var r = await sb.auth.resetPasswordForEmail(x);
    if (r && r.error) {
      alert("Erreur : " + r.error.message);
    } else {
      alert("Email envoyé");
    }
  }
}

function fusionner(p) {
  var a = (u && u.email === p.email) ? u : {};
  u = {
    id: p.id,
    nom: p.nom,
    prenom: p.prenom,
    telephone: p.telephone,
    email: p.email,
    genre: p.genre,
    age: p.age,
    photo: p.photo || a.photo || "",
    langue: a.langue || "Français",
    theme: a.theme || "clair",
    bloques: a.bloques || [],
    amis: a.amis || []
  };
  sauverU();
}

async function creerCompte() {
  if (!sb) {
    alert("Internet requis");
    return;
  }
  var elNom = e("nom"), elPrenom = e("prenom"), elTel = e("telephone"),
      elEmail = e("email"), elGenre = e("genre"), elAge = e("age"),
      elMdp = e("mdp"), elEtat = e("etatInscription");

  var p = {
    nom: elNom ? elNom.value.trim() : "",
    prenom: elPrenom ? elPrenom.value.trim() : "",
    telephone: elTel ? elTel.value.trim() : "",
    email: elEmail ? elEmail.value.trim() : "",
    genre: elGenre ? elGenre.value : "",
    age: elAge ? (parseInt(elAge.value, 10) || null) : null
  };
  var mdp = elMdp ? elMdp.value : "";

  if (!p.nom || !p.prenom || !p.telephone || !p.email || !p.genre || !p.age || p.age < 13 || p.age > 120 || !mdp) {
    alert("Remplis tous les champs. Âge requis : 13 à 120 ans.");
    return;
  }
  if (mdp.length < 8) {
    alert("8 caractères minimum");
    return;
  }

  p.photo = "";
  p.bio = "";
  p.full_name = ((p.prenom || "") + " " + (p.nom || "")).trim();
  garder("sankoProfilAttente", p);
  if (elEtat) elEtat.textContent = "Création...";

  var r = await sb.auth.signUp({
    email: p.email,
    password: mdp,
    options: { data: p }
  });
  if (r.error) {
    if (elEtat) elEtat.textContent = "Erreur : " + r.error.message;
    return;
  }
  if (!r.data || !r.data.user || !r.data.session) {
    if (elEtat) elEtat.textContent = "Compte créé. Confirme ton email, puis connecte-toi.";
    return;
  }

  p.id = r.data.user.id;
  p.username = ((p.email || "membre").split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 23) || "membre") + "_" + p.id.slice(0, 6);
  p.full_name = ((p.prenom || "") + " " + (p.nom || "")).trim();
  var r2 = await sb.from("profiles").upsert(p);
  if (r2.error) {
    if (elEtat) elEtat.textContent = "Erreur : " + r2.error.message;
    return;
  }

  fusionner(p);
  accueil();
}

async function connexion() {
  if (!sb) {
    alert("Internet requis");
    return;
  }
  var elEmail = e("emailConnexion"), elMdp = e("mdpConnexion"), elEtat = e("etatConnexion");
  if (elEtat) elEtat.textContent = "Connexion 1/2...";

  var r = await sb.auth.signInWithPassword({
    email: elEmail ? elEmail.value.trim() : "",
    password: elMdp ? elMdp.value : ""
  });
  if (r.error) {
    if (elEtat) elEtat.textContent = "Erreur : " + r.error.message;
    return;
  }

  if (elEtat) elEtat.textContent = "Connexion 2/2...";
  var cols = "id,nom,prenom,telephone,email,genre,age";
  var r2 = await sb.from("profiles").select(cols).eq("id", r.data.user.id).single();

  if (r2.error) {
    var p = null;
    try { p = JSON.parse(localStorage.getItem("sankoProfilAttente") || "null"); } catch (x) {}
    if (p && p.email === r.data.user.email) {
      p.id = r.data.user.id;
      var r3 = await sb.from("profiles").upsert(p).select(cols).single();
      if (!r3.error) {
        fusionner(r3.data);
        accueil();
        return;
      }
    }
    if (elEtat) elEtat.textContent = "Profil : " + r2.error.message;
    return;
  }

  fusionner(r2.data);
  accueil();
}

function accueil() {
  if (!u) u = {};
  if (!Array.isArray(u.amis)) u.amis = [];
  if (!Array.isArray(u.bloques)) u.bloques = [];

  var elBien = e("bienvenue");
  var elNom = e("profilNom");
  var elPrenom = e("profilPrenom");
  var elPhoto = e("photoProfil");
  var elLangue = e("langue");
  var elTheme = e("theme");

  if (elBien) elBien.textContent = "Bienvenue " + (u.prenom || "") + " " + (u.nom || "");
  if (elNom) elNom.value = u.nom || "";
  if (elPrenom) elPrenom.value = u.prenom || "";
  if (u.photo && elPhoto) elPhoto.src = u.photo;
  if (elLangue) elLangue.value = u.langue || "Français";
  if (elTheme) elTheme.value = u.theme || "clair";

  document.body.classList.toggle("sombre", (u.theme || "clair") === "sombre");

  if (typeof chargerPosts === "function") chargerPosts();
  if (typeof chargerUtilisateurs === "function") chargerUtilisateurs();
  if (typeof voirAmis === "function") voirAmis();
  voirNotifs();
  if (typeof voirStories === "function") voirStories();
  if (typeof ecran === "function") ecran("ecranAccueil");
}

function chercher() {
  var elQ = e("recherche");
  var z = e("resultats");
  if (!z) return;
  var q = (elQ ? elQ.value : "").trim().toLowerCase();
  z.innerHTML = "";
  if (!q) return;

  utilisateurs.forEach(function (a) {
    var n = (a.prenom || "") + " " + (a.nom || "");
    if (n.toLowerCase().indexOf(q) > -1) bloc(z, "👤 " + n);
  });

  posts.forEach(function (p) {
    var txt = ((p.texte || "") + " " + (p.auteur || "")).toLowerCase();
    if (txt.indexOf(q) > -1) bloc(z, "📰 " + (p.auteur || "") + " : " + (p.texte || ""));
  });

  if (!z.children.length) bloc(z, "Aucun résultat");
}

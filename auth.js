var sb=null,u=null,posts=[],commentaires=[],utilisateurs=[],notifs=[],stories=[],mediaStory="";
try{u=JSON.parse(localStorage.getItem("sankoUtilisateur")||"null")}catch(x){}
try{notifs=JSON.parse(localStorage.getItem("sankoNotifications")||"[]")}catch(x){}
try{stories=JSON.parse(localStorage.getItem("sankoStories")||"[]")}catch(x){}
try{sb=supabase.createClient("https://nwukbnpbltriuzcjkkly.supabase.co","sb_publishable_lDe4qnoQMsqK4uIfksSpFg_PeSPcDTT",{auth:{lock:function(n,t,f){return f()}}})}catch(x){}
function sauverU(){try{localStorage.setItem("sankoUtilisateur",JSON.stringify(u))}catch(x){}}
function garder(c,v){try{localStorage.setItem(c,JSON.stringify(v));return true}catch(x){alert("Fichier trop lourd.");return false}}
function bloc(z,t){var d=document.createElement("div");d.className="post";d.textContent=t;z.appendChild(d);return d}
function bouton(p,t,g,a){var b=document.createElement("button");b.type="button";b.textContent=t;if(g)b.className="gris";b.onclick=a;p.appendChild(b);return b}
function estVideo(d,type){return (type&&type.indexOf("video")===0)||(d&&d.indexOf("data:"+"video")===0)}
function ajouterMedia(p,d,ctrl,type){if(!d)return;
if(estVideo(d,type)){var v=document.createElement("video");v.src=d;v.playsInline=true;
if(ctrl)v.controls=true;else{v.muted=true;v.loop=true}p.appendChild(v)}
else{var i=document.createElement("img");i.src=d;p.appendChild(i)}}
function lireFichier(input,cb){var f=input.files[0];if(!f){cb("");return}
if(f.size>8*1024*1024){alert("Moins de 8 Mo.");cb("");return}
var r=new FileReader();r.onload=function(ev){cb(ev.target.result)};r.readAsDataURL(f)}
function notifier(t){notifs.unshift({texte:t,date:new Date().toLocaleString()});
garder("sankoNotifications",notifs);voirNotifs()}
function voirNotifs(){var z=e("listeNotifications");z.innerHTML="";
if(!notifs.length)z.innerHTML="<p>Aucune notification.</p>";
notifs.forEach(function(n){bloc(z,"🔔 "+n.texte+" - "+n.date)})}
function effacerNotifs(){notifs=[];garder("sankoNotifications",notifs);voirNotifs()}
function changerTheme(v){u.theme=v;document.body.classList.toggle("sombre",v==="sombre");sauverU()}
function ajouterNum(){var n=prompt("Nouveau numéro");if(n)alert("Ajouté : "+n)}
function modifierNum(){var n=prompt("Modifier ton numéro",u.telephone);
if(n){u.telephone=n;sauverU();alert("Modifié")}}
function voirBloques(){alert(u.bloques.length?u.bloques.join(", "):"Aucun bloqué")}
async function deconnexion(){if(sb)await sb.auth.signOut();ecran("ecranConnexion")}
async function oublie(){var x=prompt("Ton email");
if(x&&sb){await sb.auth.resetPasswordForEmail(x);alert("Email envoyé")}}
function fusionner(p){var a=(u&&u.email===p.email)?u:{};
u={id:p.id,nom:p.nom,prenom:p.prenom,telephone:p.telephone,email:p.email,genre:p.genre,age:p.age,
photo:p.photo||a.photo||"",langue:a.langue||"Français",theme:a.theme||"clair",
bloques:a.bloques||[],amis:a.amis||[]};sauverU()}
async function creerCompte(){if(!sb){alert("Internet requis");return}
var p={nom:e("nom").value.trim(),prenom:e("prenom").value.trim(),
telephone:e("telephone").value.trim(),email:e("email").value.trim(),
genre:e("genre").value,age:parseInt(e("age").value)||null},mdp=e("mdp").value;
if(!p.nom||!p.prenom||!p.telephone||!p.email||!p.genre||!p.age||!mdp){
alert("Remplis tous les champs");return}
if(mdp.length<6){alert("6 caractères minimum");return}
garder("sankoProfilAttente",p);
e("etatInscription").textContent="Création...";
var r=await sb.auth.signUp({email:p.email,password:mdp});
if(r.error){e("etatInscription").textContent="Erreur : "+r.error.message;return}
if(!r.data.user||!r.data.session){
e("etatInscription").textContent="Compte créé. Confirme ton email, puis connecte-toi.";return}
p.id=r.data.user.id;var r2=await sb.from("profiles").upsert(p);
if(r2.error){e("etatInscription").textContent="Erreur : "+r2.error.message;return}
fusionner(p);accueil()}
async function connexion(){if(!sb){alert("Internet requis");return}
e("etatConnexion").textContent="Connexion 1/2...";
var r=await sb.auth.signInWithPassword({email:e("emailConnexion").value.trim(),
password:e("mdpConnexion").value});
if(r.error){e("etatConnexion").textContent="Erreur : "+r.error.message;return}
e("etatConnexion").textContent="Connexion 2/2...";
var cols="id,nom,prenom,telephone,email,genre,age";
var r2=await sb.from("profiles").select(cols).eq("id",r.data.user.id).single();
if(r2.error){
var p=null;try{p=JSON.parse(localStorage.getItem("sankoProfilAttente")||"null")}catch(x){}
if(p&&p.email===r.data.user.email){p.id=r.data.user.id;
var r3=await sb.from("profiles").upsert(p).select(cols).single();
if(!r3.error){fusionner(r3.data);accueil();return}}
e("etatConnexion").textContent="Profil : "+r2.error.message;return}
fusionner(r2.data);accueil()}
function accueil(){if(!u.amis)u.amis=[];if(!u.bloques)u.bloques=[];
e("bienvenue").textContent="Bienvenue "+u.prenom+" "+u.nom;
e("profilNom").value=u.nom;e("profilPrenom").value=u.prenom;
if(u.photo)e("photoProfil").src=u.photo;
e("langue").value=u.langue||"Français";e("theme").value=u.theme||"clair";
document.body.classList.toggle("sombre",e("theme").value==="sombre");
chargerPosts();chargerUtilisateurs();voirAmis();voirNotifs();voirStories();
ecran("ecranAccueil")}
function chercher(){var q=e("recherche").value.trim().toLowerCase(),z=e("resultats");
z.innerHTML="";if(!q)return;
utilisateurs.forEach(function(a){var n=a.prenom+" "+a.nom;
if(n.toLowerCase().indexOf(q)>-1)bloc(z,"👤 "+n)});
posts.forEach(function(p){if(((p.texte||"")+" "+(p.auteur||"")).toLowerCase().indexOf(q)>-1)
bloc(z,"📰 "+p.auteur+" : "+p.texte)});
if(!z.children.length)bloc(z,"Aucun résultat")}

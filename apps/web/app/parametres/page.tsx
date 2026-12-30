import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const groups = [
  { title:"Compte et identité", description:"Gérez vos informations personnelles et vos accès.", items:[
    ["Modifier mon profil","Nom complet, nom d’utilisateur, ville et biographie.","/parametres/profil"],
    ["Mot de passe et sécurité","Double authentification et fermeture des sessions.","/securite"],
    ["Adresse e-mail et mot de passe","Modifier vos identifiants de connexion.","/parametres/identifiants"],
    ["Comptes bloqués","Consultez et débloquez les comptes que vous avez bloqués.","/parametres/comptes-bloques"]
  ]},
  { title:"Notifications et échanges", description:"Choisissez les alertes que vous souhaitez afficher et retrouvez vos échanges.", items:[
    ["Préférences des notifications","Messages, commentaires, mentions, réactions et abonnés.","/parametres/preferences#notifications"],
    ["Centre de notifications","Consultez et gérez vos alertes.","/notifications"],
    ["Messages","Accédez à vos conversations privées.","/messages"],
    ["Publications enregistrées","Retrouvez vos contenus sauvegardés.","/enregistres"]
  ]},
  { title:"Personnalisation et confidentialité", description:"Adaptez l’apparence et contrôlez la visibilité de vos informations.", items:[
    ["Apparence et confidentialité","Thème clair/sombre, taille du texte, visibilité du profil et e-mail public.","/parametres/preferences"],
    ["Préférences des cookies","Modifiez votre consentement aux cookies facultatifs.","/cookies"],
    ["Politique de confidentialité","Consultez le traitement de vos données.","/confidentialite"],
    ["Supprimer mon compte","Demander la suppression de votre compte et des données associées.","https://sangaresangare321-sudo.github.io/sanko/delete-account.html"]
  ]},
  { title:"Découvrir SANNESS", description:"Accédez aux fonctionnalités de la plateforme.", items:[
    ["Découvrir","Explorez les profils et contenus.","/decouvrir"],
    ["SANNESS Vidéos","Accédez à l’espace vidéo.","/videos"],
    ["Publier","Partagez un texte, une photo ou une vidéo.","/publier"]
  ]},
  { title:"Aide et informations", description:"Obtenez de l’aide et consultez les règles de la plateforme.", items:[
    ["Centre d’aide et assistance","Contacter l’équipe SANNESS et signaler un problème.","/aide"],
    ["Standards de la communauté","Consultez les règles de bonne conduite.","/standards"],
    ["Normes de sécurité des enfants","Consultez les règles et les moyens de signalement dédiés.","https://sangaresangare321-sudo.github.io/sanko/child-safety.html"],
    ["Conditions d’utilisation","Consultez les conditions de SANNESS.","/conditions"]
  ]}
];

export default async function SettingsPage() {
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user) redirect("/connexion");
 const {data:isAdmin}=await supabase.rpc("is_sanko_admin");
 return <main style={styles.page}><div style={styles.container}>
  <Link href="/" style={styles.back}>← Retour à SANNESS</Link>
  <header style={styles.header}><p style={styles.eyebrow}>CENTRE DE CONTRÔLE</p><h1 style={styles.title}>Paramètres</h1><p style={styles.intro}>Gérez votre compte, votre sécurité, vos activités et vos préférences depuis un seul endroit.</p>
   <div style={styles.account}><span style={styles.avatar}>{(user.email?.[0]||"S").toUpperCase()}</span><div><strong>Votre compte SANNESS</strong><small style={styles.email}>{user.email}</small></div></div>
  </header>
  {isAdmin===true&&<Link href="/admin" style={{display:"block",padding:16,marginBottom:18,border:"1px solid #287c55",borderRadius:14,background:"#10271b",color:"#55e2a1",fontWeight:850}}>Ouvrir le cockpit administrateur SANNESS →</Link>}
  <div style={styles.groups}>{groups.map(group=><section key={group.title} style={styles.section}><div style={styles.sectionHeader}><h2 style={styles.sectionTitle}>{group.title}</h2><p style={styles.description}>{group.description}</p></div><div>{group.items.map(([title,description,href])=><Link href={href} key={title} style={styles.item}><span style={styles.itemIcon}>›</span><span style={styles.itemText}><strong>{title}</strong><small>{description}</small></span><span style={styles.arrow}>↗</span></Link>)}</div></section>)}</div>
  <form action="/auth/signout" method="post" style={styles.signout}><button type="submit" style={styles.signoutButton}>Se déconnecter de cet appareil</button></form>
  <footer style={styles.footer}>© 2026 SANNESS · Le monde se connecte.</footer>
 </div></main>;
}
const styles:Record<string,React.CSSProperties>={page:{minHeight:"100vh",background:"#080d0b",color:"#f5f8f6",padding:"28px 16px 56px"},container:{width:"100%",maxWidth:850,margin:"0 auto"},back:{color:"#45d99b",fontWeight:700,fontSize:14},header:{padding:"30px 0 24px"},eyebrow:{color:"#36df99",fontSize:11,fontWeight:850,letterSpacing:2,margin:"0 0 10px"},title:{fontSize:"clamp(30px,6vw,42px)",margin:"0 0 8px"},intro:{color:"#9baaa1",lineHeight:1.6,maxWidth:620,margin:0},account:{display:"flex",alignItems:"center",gap:13,marginTop:22,padding:15,border:"1px solid #263c32",borderRadius:15,background:"#101914"},avatar:{width:42,height:42,display:"grid",placeItems:"center",borderRadius:"50%",background:"#20d58a",color:"#062014",fontWeight:900,fontSize:18},email:{display:"block",color:"#91a197",fontSize:12,marginTop:4},groups:{display:"grid",gap:18},section:{border:"1px solid #263c32",borderRadius:18,background:"#101914",overflow:"hidden"},sectionHeader:{padding:"19px 20px 12px"},sectionTitle:{margin:0,fontSize:18},description:{color:"#91a197",fontSize:13,lineHeight:1.5,margin:"6px 0 0"},item:{display:"flex",alignItems:"center",gap:13,padding:"15px 20px",borderTop:"1px solid #203329",color:"#f5f8f6"},itemIcon:{width:30,height:30,display:"grid",placeItems:"center",borderRadius:9,background:"#183326",color:"#45d99b",fontSize:22,flexShrink:0},itemText:{display:"grid",gap:4,flex:1,minWidth:0},arrow:{color:"#45d99b",fontSize:16},signout:{marginTop:22},signoutButton:{width:"100%",border:"1px solid #744044",borderRadius:12,padding:14,background:"#241315",color:"#ffb8b8",fontWeight:800,cursor:"pointer"},footer:{color:"#68776e",fontSize:12,textAlign:"center",paddingTop:26}};

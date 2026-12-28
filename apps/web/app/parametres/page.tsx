import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const groups = [
  {
    title: "Compte et identité",
    description: "Gérez vos informations personnelles et l’accès à votre compte.",
    items: [
      ["Modifier mon profil", "Nom complet, nom d’utilisateur, ville et biographie.", "/parametres/profil"],
      ["Sécurité du compte", "Mot de passe et protections de votre compte.", "/securite"],
    ],
  },
  {
    title: "Communication et activité",
    description: "Retrouvez les espaces qui vous permettent d’échanger et de suivre SANKO.",
    items: [
      ["Notifications", "Consultez vos alertes et les activités récentes.", "/notifications"],
      ["Messages", "Accédez à vos conversations privées.", "/messages"],
      ["Communautés", "Découvrez et retrouvez vos communautés.", "/communautes"],
      ["Publications enregistrées", "Retrouvez les contenus que vous avez sauvegardés.", "/enregistres"],
    ],
  },
  {
    title: "Découvrir SANKO",
    description: "Accédez rapidement aux différentes fonctionnalités de la plateforme.",
    items: [
      ["Découvrir", "Explorez les membres et les contenus.", "/decouvrir"],
      ["SANKO Vidéos", "Accédez à l’espace vidéo.", "/videos"],
      ["SANKO Marché", "Consultez les annonces du marché.", "/marche"],
      ["Publier", "Partagez un texte, une photo ou une vidéo.", "/publier"],
    ],
  },
  {
    title: "Confidentialité et préférences",
    description: "Consultez les informations relatives à vos données et à vos choix.",
    items: [
      ["Politique de confidentialité", "Comprenez comment vos informations sont traitées.", "/confidentialite"],
      ["Préférences des cookies", "Consultez et gérez vos choix de cookies.", "/cookies"],
      ["Conditions d’utilisation", "Consultez les règles d’utilisation de SANKO.", "/conditions"],
      ["Standards de la communauté", "Consultez les règles de bonne conduite.", "/standards"],
    ],
  },
  {
    title: "Aide et assistance",
    description: "Besoin d’aide ou envie de signaler un problème ?",
    items: [
      ["Centre d’aide", "Consultez les informations et conseils de sécurité.", "/standards"],
      ["Signaler un problème", "Contactez l’équipe via les outils de signalement disponibles.", "/confidentialite"],
    ],
  },
];

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Link href="/" style={styles.back}>← Retour à SANKO</Link>
        <header style={styles.header}>
          <p style={styles.eyebrow}>CENTRE DE CONTRÔLE</p>
          <h1 style={styles.title}>Paramètres</h1>
          <p style={styles.intro}>Gérez votre compte, votre sécurité, vos activités et vos préférences depuis un seul endroit.</p>
          <div style={styles.account}>
            <span style={styles.avatar}>{(user.email?.[0] || "S").toUpperCase()}</span>
            <div><strong>Votre compte SANKO</strong><small style={styles.email}>{user.email}</small></div>
          </div>
        </header>

        <div style={styles.groups}>
          {groups.map((group) => (
            <section key={group.title} style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>{group.title}</h2>
                <p style={styles.description}>{group.description}</p>
              </div>
              <div style={styles.items}>
                {group.items.map(([title, description, href]) => (
                  <Link href={href} key={title} style={styles.item}>
                    <span style={styles.itemIcon}>›</span>
                    <span style={styles.itemText}><strong>{title}</strong><small>{description}</small></span>
                    <span style={styles.arrow}>↗</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <form action="/auth/signout" method="post" style={styles.signout}>
          <button type="submit" style={styles.signoutButton}>Se déconnecter</button>
        </form>
        <footer style={styles.footer}>© 2026 SANKO · Le monde se connecte.</footer>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080d0b", color: "#f5f8f6", padding: "28px 16px 56px" },
  container: { width: "100%", maxWidth: 850, margin: "0 auto" },
  back: { color: "#45d99b", textDecoration: "none", fontWeight: 700, fontSize: 14 },
  header: { padding: "30px 0 24px" },
  eyebrow: { color: "#36df99", fontSize: 11, fontWeight: 850, letterSpacing: 2, margin: "0 0 10px" },
  title: { fontSize: "clamp(30px, 6vw, 42px)", margin: "0 0 8px", letterSpacing: -1 },
  intro: { color: "#9baaa1", lineHeight: 1.6, maxWidth: 620, margin: 0 },
  account: { display: "flex", alignItems: "center", gap: 13, marginTop: 22, padding: 15, border: "1px solid #263c32", borderRadius: 15, background: "#101914" },
  avatar: { width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: "50%", background: "#20d58a", color: "#062014", fontWeight: 900, fontSize: 18 },
  email: { display: "block", color: "#91a197", fontSize: 12, marginTop: 4 },
  groups: { display: "grid", gap: 18 },
  section: { border: "1px solid #263c32", borderRadius: 18, background: "#101914", overflow: "hidden" },
  sectionHeader: { padding: "19px 20px 12px" },
  sectionTitle: { margin: 0, fontSize: 18 },
  description: { color: "#91a197", fontSize: 13, lineHeight: 1.5, margin: "6px 0 0" },
  items: { display: "grid" },
  item: { display: "flex", alignItems: "center", gap: 13, padding: "15px 20px", borderTop: "1px solid #203329", color: "#f5f8f6", textDecoration: "none" },
  itemIcon: { width: 30, height: 30, display: "grid", placeItems: "center", borderRadius: 9, background: "#183326", color: "#45d99b", fontSize: 22, flexShrink: 0 },
  itemText: { display: "grid", gap: 4, flex: 1, minWidth: 0 },
  itemTextSmall: { color: "#91a197", fontSize: 12 },
  arrow: { color: "#45d99b", fontSize: 16 },
  signout: { marginTop: 22 },
  signoutButton: { width: "100%", border: "1px solid #744044", borderRadius: 12, padding: 14, background: "#241315", color: "#ffb8b8", fontWeight: 800, cursor: "pointer" },
  footer: { color: "#68776e", fontSize: 12, textAlign: "center", paddingTop: 26 },
};

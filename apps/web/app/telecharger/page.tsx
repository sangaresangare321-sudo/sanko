import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Installer SANNESS sur mobile et ordinateur",
  description: "Accédez à SANNESS sur Android, iPhone, iPad et ordinateur. Ouvrez le site officiel et ajoutez-le à l’écran d’accueil.",
  alternates: { canonical: "/telecharger" },
  openGraph: {
    title: "Installer SANNESS",
    description: "Retrouvez SANNESS sur votre téléphone, tablette ou ordinateur.",
    url: "/telecharger",
  },
};

const card = { border: "1px solid #263c32", borderRadius: 16, background: "#101914", padding: 20 };
export default function DownloadPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#080d0b", color: "#f4f8f5", padding: "40px 18px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <Link href="/" style={{ color: "#45d99b", fontWeight: 800, textDecoration: "none" }}>← SANNESS</Link>
        <h1 style={{ fontSize: "clamp(34px, 6vw, 48px)", margin: "28px 0 8px" }}>Installer SANNESS</h1>
        <p style={{ color: "#aab8af", lineHeight: 1.7 }}>Utilisez le site officiel SANNESS, puis ajoutez-le à l’écran d’accueil de votre appareil pour y accéder rapidement.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14, marginTop: 24 }}>
          <section style={card}>
            <h2>Android</h2>
            <ol style={{ color: "#c4d1c8", lineHeight: 1.8, paddingLeft: 20 }}>
              <li>Ouvrez SANNESS dans Chrome.</li>
              <li>Ouvrez le menu du navigateur.</li>
              <li>Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil » si proposé.</li>
            </ol>
          </section>
          <section style={card}>
            <h2>iPhone et iPad</h2>
            <ol style={{ color: "#c4d1c8", lineHeight: 1.8, paddingLeft: 20 }}>
              <li>Ouvrez SANNESS dans Safari.</li>
              <li>Touchez le bouton Partager.</li>
              <li>Choisissez « Sur l’écran d’accueil ».</li>
            </ol>
          </section>
          <section style={card}>
            <h2>Ordinateur</h2>
            <p style={{ color: "#c4d1c8", lineHeight: 1.8 }}>Ouvrez SANNESS dans Chrome ou Edge. Si le navigateur affiche une option d’installation dans la barre d’adresse ou le menu, utilisez-la.</p>
          </section>
        </div>
        <p style={{ marginTop: 26, color: "#aab8af", fontSize: 13 }}>
          Cette installation utilise la version web officielle. Une publication sur Google Play ou l’App Store est distincte et dépend des comptes développeur et des règles de chaque boutique.
        </p>
        <Link href="/" style={{ display: "inline-block", marginTop: 12, background: "#20c997", color: "#062014", padding: "13px 18px", borderRadius: 10, fontWeight: 900, textDecoration: "none" }}>Ouvrir SANNESS</Link>
      </div>
    </main>
  );
}

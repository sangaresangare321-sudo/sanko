import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "À propos du réseau social",
  description: "Découvrez SANNESS : un réseau social pour partager vos idées, photos et vidéos, découvrir des contenus et rester connecté à votre communauté.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title: "À propos de SANNESS",
    description: "Le réseau social qui rapproche le monde.",
    url: "/a-propos",
  },
};

export default function AboutPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#080d0b", color: "#f4f8f5", padding: "48px 20px" }}>
      <article style={{ maxWidth: 820, margin: "0 auto", lineHeight: 1.75 }}>
        <Link href="/" style={{ color: "#45d99b", fontWeight: 800, textDecoration: "none" }}>SANNESS</Link>
        <p style={{ color: "#45d99b", fontWeight: 800, letterSpacing: 2, fontSize: 12, marginTop: 42 }}>LE MONDE SE CONNECTE</p>
        <h1 style={{ fontSize: "clamp(36px, 7vw, 58px)", lineHeight: 1.08, margin: "12px 0 20px" }}>Découvrez SANNESS</h1>
        <p style={{ color: "#c4d1c8", fontSize: 19 }}>
          SANNESS est un réseau social qui permet de partager des idées, des photos et des vidéos,
          de découvrir des publications et de garder le contact avec les personnes qui comptent.
        </p>
        <section style={{ marginTop: 34, padding: 22, border: "1px solid #263c32", borderRadius: 18, background: "#101914" }}>
          <h2>Un espace pour s’exprimer et se connecter</h2>
          <ul style={{ color: "#c4d1c8", paddingLeft: 22 }}>
            <li>Publiez des textes, des photos et des vidéos.</li>
            <li>Découvrez les publications et les profils publics.</li>
            <li>Partagez les contenus qui vous intéressent.</li>
            <li>Retrouvez vos échanges et notifications dans votre espace personnel.</li>
          </ul>
        </section>
        <p style={{ marginTop: 30, color: "#aab8af" }}>
          SANNESS est accessible depuis un navigateur sur téléphone, tablette et ordinateur.
          Sur les appareils compatibles, vous pouvez l’ajouter à l’écran d’accueil pour l’ouvrir comme une application.
        </p>
        <p style={{ marginTop: 22, color: "#aab8af" }}>En savoir plus : <Link href="/reseau-social" style={{ color: "#45d99b" }}>présentation du réseau social SANNESS</Link>.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          <Link href="/" style={{ background: "#20c997", color: "#062014", padding: "12px 18px", borderRadius: 10, fontWeight: 900, textDecoration: "none" }}>Ouvrir SANNESS</Link>
          <Link href="/telecharger" style={{ border: "1px solid #45d99b", color: "#45d99b", padding: "12px 18px", borderRadius: 10, fontWeight: 800, textDecoration: "none" }}>Installer SANNESS</Link>
        </div>
      </article>
    </main>
  );
}

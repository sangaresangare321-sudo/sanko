import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "SANNESS — Réseau social pour partager et découvrir",
  description: "Découvrez SANNESS, un réseau social accessible sur mobile et ordinateur pour partager des idées, des photos et des vidéos, explorer des publications et rester en contact.",
  keywords: ["SANNESS", "SANNESS réseau social", "réseau social", "application sociale", "partage de photos", "partage de vidéos", "communauté en ligne"],
  alternates: { canonical: "/reseau-social" },
  openGraph: {
    type: "website",
    title: "SANNESS — Réseau social pour partager et découvrir",
    description: "Partagez vos idées, photos et vidéos, explorez des publications et retrouvez votre communauté sur SANNESS.",
    url: "/reseau-social",
    siteName: "SANNESS",
  },
  twitter: {
    card: "summary",
    title: "SANNESS — Réseau social",
    description: "Un espace pour partager des idées, des photos et des vidéos et découvrir la communauté.",
  },
};

const faqs = [
  { question: "Qu’est-ce que SANNESS ?", answer: "SANNESS est un réseau social accessible depuis un navigateur. Il permet de publier des idées, des photos et des vidéos, de découvrir des contenus et de suivre les échanges de la communauté." },
  { question: "Sur quels appareils utiliser SANNESS ?", answer: "SANNESS est accessible sur téléphone, tablette et ordinateur avec un navigateur compatible. Sur les appareils compatibles, le site peut être ajouté à l’écran d’accueil." },
  { question: "Comment rejoindre SANNESS ?", answer: "Ouvrez le site SANNESS et choisissez l’option de création de compte pour commencer à utiliser les fonctions réservées aux membres." },
];

export default function SocialNetworkPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <main style={{ minHeight: "100vh", background: "#080d0b", color: "#f4f8f5", padding: "42px 20px" }}>
      <article style={{ maxWidth: 860, margin: "0 auto", lineHeight: 1.75 }}>
        <Link href="/" style={{ color: "#45d99b", fontWeight: 800, textDecoration: "none" }}>← SANNESS</Link>
        <p style={{ marginTop: 44, color: "#45d99b", fontSize: 12, fontWeight: 800, letterSpacing: 2 }}>RÉSEAU SOCIAL · COMMUNAUTÉ EN LIGNE</p>
        <h1 style={{ maxWidth: 760, fontSize: "clamp(36px, 7vw, 58px)", lineHeight: 1.08, margin: "12px 0 20px" }}>SANNESS, le réseau social pour partager et découvrir</h1>
        <p style={{ color: "#c4d1c8", fontSize: 19 }}>SANNESS est un espace social en ligne où vous pouvez partager vos idées, publier des photos et des vidéos, découvrir des contenus et rester en contact avec une communauté.</p>
        <section style={{ marginTop: 34, padding: 24, border: "1px solid #263c32", borderRadius: 18, background: "#101914" }}>
          <h2>Que pouvez-vous faire sur SANNESS ?</h2>
          <ul style={{ color: "#c4d1c8", paddingLeft: 22 }}>
            <li>Publier des textes, des photos et des vidéos.</li>
            <li>Explorer des profils publics et des publications.</li>
            <li>Réagir aux contenus et participer aux conversations.</li>
            <li>Échanger avec les autres membres et recevoir des notifications.</li>
          </ul>
        </section>
        <section style={{ marginTop: 34 }}>
          <h2>Un réseau social accessible sur plusieurs appareils</h2>
          <p style={{ color: "#c4d1c8" }}>Utilisez SANNESS depuis le navigateur de votre téléphone Android, de votre iPhone, de votre tablette ou de votre ordinateur. Selon votre appareil et votre navigateur, vous pouvez ajouter le site à l’écran d’accueil pour y accéder plus facilement.</p>
          <p style={{ color: "#c4d1c8" }}>Pour les étapes d’installation, consultez notre <Link href="/telecharger" style={{ color: "#45d99b" }}>guide pour installer SANNESS</Link>.</p>
        </section>
        <section style={{ marginTop: 34 }}>
          <h2>Questions fréquentes sur SANNESS</h2>
          {faqs.map((faq) => <div key={faq.question} style={{ padding: "14px 0", borderBottom: "1px solid #263c32" }}><h3 style={{ marginBottom: 6 }}>{faq.question}</h3><p style={{ margin: 0, color: "#aab8af" }}>{faq.answer}</p></div>)}
        </section>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 30 }}>
          <Link href="/inscription" style={{ background: "#20c997", color: "#062014", padding: "12px 18px", borderRadius: 10, fontWeight: 900, textDecoration: "none" }}>Créer un compte SANNESS</Link>
          <Link href="/decouvrir" style={{ border: "1px solid #45d99b", color: "#45d99b", padding: "12px 18px", borderRadius: 10, fontWeight: 800, textDecoration: "none" }}>Découvrir la communauté</Link>
        </div>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
    </main>
  );
}

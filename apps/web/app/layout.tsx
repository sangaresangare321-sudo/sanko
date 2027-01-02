import type { Metadata, Viewport } from "next";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import BuildVersion from "@/components/BuildVersion";
import ErrorReporter from "@/components/ErrorReporter";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";

const siteUrl = "https://sanness.sangaresangare321-sudo.workers.dev";
const siteDescription = "SANNESS est un réseau social pour partager vos idées, publier des photos et vidéos, découvrir des contenus et rester en contact avec votre communauté.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SANNESS — Le monde se connecte",
    template: "%s | SANNESS",
  },
  description: siteDescription,
  verification: {
    google: "uZZshbUrghP50a48MnoqhwKxzRGVDV0HbESXnCeV6EA",
  },
  applicationName: "SANNESS",
  manifest: "/manifest.webmanifest",
  keywords: [
    "SANNESS",
    "réseau social",
    "application sociale",
    "partage de photos",
    "partage de vidéos",
    "communauté",
    "Côte d'Ivoire",
    "Afrique",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/icon-android-20270102.svg?v=20270102-3", type: "image/svg+xml" }],
    apple: [{ url: "/icon-android-20270102.svg?v=20270102-3", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    locale: "fr_CI",
    url: siteUrl,
    siteName: "SANNESS",
    title: "SANNESS — Le monde se connecte",
    description: siteDescription,
    images: [{ url: "/icon-android-20270102.svg?v=20270102-3", alt: "Icône S verte et noire" }],
  },
  twitter: {
    card: "summary",
    title: "SANNESS — Le monde se connecte",
    description: siteDescription,
    images: ["/icon-android-20270102.svg?v=20270102-3"],
  },
  appleWebApp: { capable: true, title: "SANNESS", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#19e600" };

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      url: siteUrl,
      name: "SANNESS",
      description: siteDescription,
      inLanguage: "fr",
    },
    {
      "@type": "SoftwareApplication",
      "@id": siteUrl + "/#application",
      name: "SANNESS",
      applicationCategory: "SocialNetworkingApplication",
      operatingSystem: "Web, Android, iOS via web app",
      url: siteUrl,
      description: siteDescription,
      offers: { "@type": "Offer", price: "0", priceCurrency: "XOF" },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        {children}
        <CookieConsent />
        <ErrorReporter />
        <BuildVersion />
        <ServiceWorkerRegistration />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </body>
    </html>
  );
}

import type { MetadataRoute } from "next";

const siteUrl = "https://sanness.sangaresangare321-sudo.workers.dev";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/parametres",
        "/securite",
        "/live",
        "/publier",
        "/confirmer-age",
        "/maintenance",
        "/fonction-desactivee",
        "/cookies",
        "/messages",
        "/notifications",
        "/enregistres",
        "/connexion",
        "/inscription",
        "/auth/",
        "/nouveau-mot-de-passe",
        "/appel-moderation",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

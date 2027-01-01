import type { MetadataRoute } from "next";

const siteUrl = "https://sanness.sangaresangare321-sudo.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/reseau-social`, changeFrequency: "monthly", priority: 0.95 },
    { url: `${siteUrl}/a-propos`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/telecharger`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/decouvrir`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/videos`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/aide`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/standards`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/conditions`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/confidentialite`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

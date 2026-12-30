import type { MetadataRoute } from "next";

const siteUrl = "https://sanness.sangaresangare321-sudo.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-30T00:00:00.000Z");
  return [
    { url: siteUrl, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/a-propos`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/telecharger`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/decouvrir`, lastModified, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/videos`, lastModified, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/aide`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/standards`, lastModified, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/conditions`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/confidentialite`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];
}

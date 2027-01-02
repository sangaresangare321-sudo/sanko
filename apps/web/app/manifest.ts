import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SANNESS",
    short_name: "SANNESS",
    description: "SANNESS, le réseau social qui rapproche le monde.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    lang: "fr-CI",
    categories: ["social", "communication"],
    background_color: "#090d0c",
    theme_color: "#20e600",
    icons: [
      {
        src: "/icon-android-20270102.svg?v=20270102-2",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      }
    ]
  };
}
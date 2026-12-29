import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SANNESS — Le monde se connecte",
    short_name: "SANNESS",
    description: "SANNESS, le réseau social qui rapproche le monde.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#090d0c",
    theme_color: "#20c997",
    icons: [
      {
        src: "https://sangaresangare321-sudo.github.io/sanko/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any"
      },
      {
        src: "https://sangaresangare321-sudo.github.io/sanko/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable"
      }
    ]
  };
}
const baseUrl = (process.env.SANNESS_BASE_URL || process.env.SANKO_BASE_URL || "https://sanness.sangaresangare321-sudo.workers.dev").replace(/\/$/, "");

const routes = [
  // The brand is delivered through document metadata and the PWA manifest.
  // The streamed HTML body is not a reliable place to assert the document title.
  { path: "/", required: ["Votre fil"], titleContains: "SANNESS", version: true },
  { path: "/robots.txt", required: ["Sitemap: https://sanness.sangaresangare321-sudo.workers.dev/sitemap.xml"] },
  { path: "/sitemap.xml", required: ["/a-propos", "/telecharger", "/decouvrir"] },
  { path: "/a-propos", required: ["Découvrez SANNESS", "réseau social"] },
  { path: "/telecharger", required: ["Installer SANNESS", "Android", "iPhone"] },
  { path: "/manifest.webmanifest", jsonBrand: true },
  { path: "/sw.js", required: ["self.skipWaiting", "clients.claim", "event.respondWith(fetch(event.request))"] },
  { path: "/connexion", required: [] },
  { path: "/inscription", required: [] },
  { path: "/publier", required: ["Connectez-vous pour publier"] },
  { path: "/videos", required: ["Les histoires en mouvement"] },
  { path: "/standards", required: ["Standards de la communauté"] },
  { path: "/confidentialite", required: ["Politique de confidentialité"] },
  { path: "/conditions", required: ["Conditions générales d’utilisation"] },
  { path: "/appel-moderation", required: ["Contester une décision"] },
  { path: "/marche", finalPath: "/fonction-desactivee", required: ["Fonction temporairement indisponible"] },
  { path: "/communautes", finalPath: "/fonction-desactivee", required: ["Fonction temporairement indisponible"] },
];
if (process.env.SANNESS_REQUIRE_VERSION === "true") {
  routes.splice(1, 0,
  { path: "/robots.txt", required: ["Sitemap: https://sanness.sangaresangare321-sudo.workers.dev/sitemap.xml"] },
  { path: "/sitemap.xml", required: ["/a-propos", "/telecharger", "/decouvrir"] },
  { path: "/a-propos", required: ["Découvrez SANNESS", "réseau social"] },
  { path: "/telecharger", required: ["Installer SANNESS", "Android", "iPhone"] },
  { path: "/sw.js", required: ["self.skipWaiting", "clients.claim", "event.respondWith(fetch(event.request))"] },
  );
}

let failures = 0;
for (const route of routes) {
  try {
    const response = await fetch(new URL(route.path, baseUrl), {
      redirect: "follow",
      headers: { "cache-control": "no-cache" },
      signal: AbortSignal.timeout(20_000),
    });
    const body = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (route.jsonBrand) {
      let manifest;
      try { manifest = JSON.parse(body); } catch { throw new Error("manifest PWA non JSON"); }
      if (manifest.name !== "SANNESS" || manifest.short_name !== "SANNESS") {
        throw new Error(`nom ou nom court SANNESS absent du manifeste PWA (name=${JSON.stringify(manifest.name)}, short_name=${JSON.stringify(manifest.short_name)})`);
      }
    }
    if (route.titleContains && !new RegExp(`<title[^>]*>[^<]*${route.titleContains}[^<]*</title>`, "i").test(body)) {
      throw new Error(`titre de page absent ou incorrect : ${route.titleContains}`);
    }
    const missing = (route.required || []).filter(value => !body.toLocaleLowerCase("fr").includes(value.toLocaleLowerCase("fr")));
    if (missing.length) throw new Error(`texte attendu absent : ${missing.join(", ")}`);
    if (route.finalPath && new URL(response.url).pathname !== route.finalPath) {
      throw new Error(`redirection attendue vers ${route.finalPath}, reçue : ${new URL(response.url).pathname}`);
    }
    if (route.version && process.env.SANNESS_REQUIRE_VERSION === "true" && !body.includes("data-build-version=")) {
      throw new Error("identifiant de version absent de la page d’accueil");
    }
    console.log(`OK ${route.path} → ${response.status}`);
  } catch (error) {
    failures += 1;
    console.error(`ÉCHEC ${route.path} : ${error instanceof Error ? error.message : String(error)}`);
  }
}
if (failures) {
  console.error(`${failures} contrôle(s) de production en échec.`);
  process.exitCode = 1;
} else {
  console.log("Tous les parcours publics essentiels ont réussi.");
}

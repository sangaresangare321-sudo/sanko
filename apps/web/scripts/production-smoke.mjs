const baseUrl = (process.env.SANKO_BASE_URL || "https://sanko.sangaresangare321-sudo.workers.dev").replace(/\/$/, "");

const routes = [
  { path: "/", required: ["SANKO", "Votre fil"], version: true },
  { path: "/connexion", required: ["Connectez-vous à votre monde"] },
  { path: "/inscription", required: ["Le monde se connecte ici"] },
  { path: "/publier", required: ["Connectez-vous pour publier"] },
  { path: "/videos", required: ["Les histoires en mouvement"] },
  { path: "/standards", required: ["Standards de la communauté"] },
  { path: "/confidentialite", required: ["Politique de confidentialité"] },
  { path: "/conditions", required: ["Conditions générales d’utilisation"] },
  { path: "/appel-moderation", required: ["Contester une décision"] },
  { path: "/marche", finalPath: "/fonction-desactivee", required: ["Fonction temporairement indisponible"] },
  { path: "/communautes", finalPath: "/fonction-desactivee", required: ["Fonction temporairement indisponible"] },
];

let failures = 0;
for (const route of routes) {
  try {
    const response = await fetch(new URL(route.path, baseUrl), {
      redirect: "follow",
      headers: { "cache-control": "no-cache" },
      signal: AbortSignal.timeout(20_000),
    });
    const html = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const missing = route.required.filter(value => !html.toLocaleLowerCase("fr").includes(value.toLocaleLowerCase("fr")));
    if (missing.length) throw new Error(`texte attendu absent : ${missing.join(", ")}`);
    if (route.finalPath && new URL(response.url).pathname !== route.finalPath) {
      throw new Error(`redirection attendue vers ${route.finalPath}, reçue : ${new URL(response.url).pathname}`);
    }
    if (route.version && process.env.SANKO_REQUIRE_VERSION === "true" && !html.includes("data-build-version=")) {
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

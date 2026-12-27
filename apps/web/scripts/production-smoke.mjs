const baseUrl = (process.env.SANKO_BASE_URL || "https://sanko.sangaresangare321.workers.dev").replace(/\/$/, "");

const routes = [
  { path: "/", required: ["SANKO", "Votre fil", "Stories"], version: true },
  { path: "/connexion", required: ['type="password"'] },
  { path: "/inscription", required: ['type="email"', 'type="password"'] },
  { path: "/decouvrir", required: ["SANKO"] },
  { path: "/publier", required: ['type="password"'], finalPath: "/connexion" },
  { path: "/videos", required: ["SANKO"] },
  { path: "/marche", required: ["SANKO"] },
];

let failures = 0;

for (const route of routes) {
  try {
    const response = await fetch(new URL(route.path, baseUrl), {
      redirect: "follow",
      headers: { "cache-control": "no-cache" },
      signal: AbortSignal.timeout(20000),
    });
    const html = await response.text();

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const missing = route.required.filter((text) => !html.toLocaleLowerCase("fr").includes(text.toLocaleLowerCase("fr")));
    if (missing.length) throw new Error(`élément attendu absent : ${missing.join(", ")}`);

    if (route.finalPath && new URL(response.url).pathname !== route.finalPath) {
      throw new Error(`redirection attendue vers ${route.finalPath}, reçue : ${new URL(response.url).pathname}`);
    }

    if (route.version && process.env.SANKO_REQUIRE_VERSION === "true" && !html.includes("data-build-version=")) {
      throw new Error("identifiant de version absent de la page d’accueil");
    }

    console.log(`OK ${route.path} → HTTP ${response.status}`);
  } catch (error) {
    failures += 1;
    console.error(`ÉCHEC ${route.path} : ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failures > 0) {
  console.error(`${failures} contrôle(s) de production en échec.`);
  process.exitCode = 1;
} else {
  console.log("Tous les contrôles HTTP et les parcours publics essentiels ont réussi.");
}

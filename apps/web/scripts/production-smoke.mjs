const baseUrl = (process.env.SANKO_BASE_URL || "https://sanko.sangaresangare321.workers.dev").replace(/\/$/, "");

const routes = [
  { path: "/", expected: ["SANKO", "Votre fil"] },
  { path: "/connexion", expected: ["Connexion"] },
  { path: "/inscription", expected: ["Inscription"] },
  { path: "/decouvrir", expected: ["Découvrir"] },
  { path: "/publier", expected: ["Connexion"] },
  { path: "/videos", expected: ["SANKO"] },
  { path: "/marche", expected: ["SANKO"] },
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

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const missing = route.expected.filter((text) => !html.toLocaleLowerCase("fr").includes(text.toLocaleLowerCase("fr")));
    if (missing.length) {
      throw new Error(`contenu attendu absent : ${missing.join(", ")}`);
    }

    if (route.path === "/" && !html.includes("data-build-version=")) {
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
  console.log("Tous les contrôles HTTP de production ont réussi.");
}

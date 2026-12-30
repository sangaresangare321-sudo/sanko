# Déployer l’application web SANNESS sur Cloudflare Workers

L’application SANNESS dans `apps/web` utilise Next.js 15, le rendu serveur et Supabase Auth. Elle est configurée pour Cloudflare Workers avec l’adaptateur OpenNext.

> Le workflow GitHub Pages historique publie uniquement le site statique historique. Il ne déploie pas cette application Next.js.

## Configuration Cloudflare

Le nom Wrangler du Worker de production est **`sanness`** et son domaine canonique est **`https://sanness.sangaresangare321-sudo.workers.dev/`**. C'est exactement le domaine chargé par l'APK Android TWA. Ne pas publier la production sous `sanko.workers.dev` : ce nom désigne un autre Worker et ne mettrait pas à jour les applications déjà installées.

Dans Cloudflare Workers, connecter le dépôt GitHub `sangaresangare321-sudo/sanko` et définir :

- **Root directory** : `apps/web`
- **Build command** : `NEXT_PUBLIC_COMMIT_SHA=$(git rev-parse HEAD) npm run deploy`
- **Preview command** (si demandé) : `npm run preview`

Le script de déploiement exécute la compilation Next.js, adapte le résultat à Workers puis le déploie avec Wrangler.

Ajouter dans les variables d’environnement / secrets du projet Worker, pour Production et Preview :

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publishable Supabase (ou ancienne clé anon publique).
- `NEXT_PUBLIC_APP_VERSION` (facultatif) : version lisible affichée dans l’application, par exemple `1.2.0`. Le SHA est injecté automatiquement par la commande de build ci-dessus.

Ces deux variables sont publiques par conception et peuvent être intégrées au navigateur. Ne jamais ajouter la clé `service_role` à une variable `NEXT_PUBLIC_*`, au dépôt Git ou au navigateur.

## Publication continue et preuve de déploiement

Le workflow `.github/workflows/web-check.yml` :
- vérifie lint, TypeScript, build et parcours publics pour les demandes de fusion ;
- sur une mise à jour de `main` touchant `apps/web/**`, relance ces contrôles puis publie sur le Worker `sanness` ;
- vérifie ensuite les parcours publics sur l'URL de production et exige le SHA de version attendu.

Un contrôle réussi sur une demande de fusion ne prouve pas une publication : le job Cloudflare y est volontairement ignoré. La preuve de mise en production est le succès du job **Publier sur Cloudflare Workers** sur un événement `push` vers `main`, suivi du smoke test de production. Les secrets GitHub `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` doivent être configurés dans l'environnement de production.

## Supabase Auth

Dans Supabase > Authentication > URL Configuration :

- définir le Site URL sur le domaine de production Cloudflare ;
- ajouter `https://VOTRE-DOMAINE/auth/callback` aux Redirect URLs ;
- en développement, ajouter `http://localhost:3000/auth/callback`.

Utiliser `https://sanness.sangaresangare321-sudo.workers.dev` comme domaine de production pour les URL Auth et les liens de retour.

## Développement local

Dans `apps/web`, copier `.env.example` vers `.env.local`, renseigner les deux variables publiques Supabase, puis exécuter :

```bash
npm install
npm run dev
```

Pour tester le runtime Cloudflare localement :

```bash
npm run preview
```

## Mises à jour continues sur Android (TWA)

SANNESS Android est une **Trusted Web Activity (TWA)** : l'APK contient le lanceur Android et ouvre le site de production `https://sanness.sangaresangare321-sudo.workers.dev/`. Les écrans, le fil, les profils, les messages, les styles et la logique métier sont servis par le site. Ils ne sont pas embarqués dans l'APK.

En conséquence :

- Une modification du site, des fonctionnalités web, du CSS, des écrans ou des appels API est publiée sur Cloudflare Workers. L'application Android déjà installée reçoit cette version web à son prochain chargement/rafraîchissement ; **aucune nouvelle APK ni désinstallation n'est nécessaire**.
- `BuildVersion` interroge `/api/version` au démarrage, au retour dans l'application et toutes les 60 secondes. Il compare le SHA du déploiement avec celui de la session ouverte. En cas d'écart, il affiche une invite de mise à jour ; le bouton recharge l'application sur la version publiée. L'API de version est explicitement servie sans cache.
- Conserver impérativement `NEXT_PUBLIC_COMMIT_SHA=$(git rev-parse HEAD)` dans la commande de build Cloudflare. Chaque déploiement doit embarquer un SHA unique pour que les sessions ouvertes détectent le changement.
- Ne pas mettre en cache les réponses d'authentification, les API privées ou les données Supabase dans un service worker. Ne jamais supprimer `localStorage`, `sessionStorage`, les cookies d'authentification ou les données IndexedDB lors d'un déploiement.
- Les comptes, publications, messages et relations sociales sont des données serveur Supabase : un déploiement web ne doit exécuter aucune suppression ou réinitialisation de ces données.

Une nouvelle APK est réservée aux changements propres au conteneur Android (identifiant de package, certificat, permissions, intégration native, comportement du lanceur). Android n'autorise pas une application à remplacer silencieusement son propre paquet : une telle APK doit être installée par-dessus l'ancienne via Android/Google Play. Pour préserver cette mise à jour en place, le package doit rester exactement `io.github.sangaresangare321_sudo.sanko`, le certificat doit rester identique et le `versionCode` doit toujours augmenter. La désinstallation ne doit jamais être demandée comme procédure normale.

Le workflow Android vérifie maintenant le SHA-256 du certificat de l'APK finale contre le certificat historique SANNESS communiqué pour l'installation d'origine. Si le certificat ou l'identifiant/version Android ne correspondent pas, la publication est bloquée plutôt que de produire une APK qui ne pourrait pas mettre à jour l'application installée.

**Limite à respecter :** les modifications web se déploient sans APK. Les modifications natives Android nécessitent toujours une nouvelle APK signée avec le même certificat ; aucune solution Android standard ne peut appliquer un nouveau binaire natif sans l'accord du système d'installation.

## Notes

- La production Cloudflare n'est considérée comme déployée qu'après le job de publication et le smoke test de production décrits plus haut.
- Le fonctionnement réel de l'authentification, des routes et du schéma Supabase doit être testé après chaque déploiement.
- Les fonctionnalités sociales non encore développées ne deviennent pas opérationnelles du seul fait de l'hébergement.

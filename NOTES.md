# NOTES — SANKO

Ce fichier conserve un historique court des changements techniques et des vérifications.
Mettre à jour ce fichier à chaque modification significative.

## Règles non négociables

- Ne jamais déployer directement une modification non vérifiée.
- Toute modification passe par une branche de travail et une Pull Request vers `main`.
- Les contrôles CI doivent réussir avant intégration.
- Ne jamais modifier l'URL officielle de production sans demande explicite.
- Ne jamais supprimer, réinitialiser ou altérer les données de production pour un test.
- Ne jamais ajouter de secret, clé privée ou export de données en clair au dépôt.
- Prévoir et documenter un retour arrière avant tout changement de déploiement ou de schéma.
- Les changements de base de données doivent être rétrocompatibles autant que possible et accompagnés d'une stratégie de restauration.

## Environnements

- Production : Cloudflare Worker `sanko`, URL officielle
  `https://sanko.sangaresangare321-sudo.workers.dev/`.
- Branche de production : `main`.
- Branche de préparation de ce chantier : `security/stability-foundation`.
- Préproduction préparée dans la PR #82 : Worker Cloudflare distinct `sanko-preview`, URL prévue `https://sanko-preview.sangaresangare321-sudo.workers.dev/`.
- La préproduction est publiée uniquement par déclenchement manuel depuis une branche autre que `main` et exige les secrets propres à l'environnement GitHub `preview` (`PREVIEW_CLOUDFLARE_API_TOKEN`, `PREVIEW_CLOUDFLARE_ACCOUNT_ID`, `PREVIEW_SUPABASE_URL`, `PREVIEW_SUPABASE_ANON_KEY`). Elle n'est pas encore activée ni validée en ligne.

## Journal des changements

### 2026-12-28 — État initial et lancement du chantier de fiabilité

- Vérifié le commit de référence de `main` : `bc90ce193ab6ab705bafccc2029d453677a76c84`.
- Vérifié le workflow `.github/workflows/web-check.yml` : lint et build Next.js s'exécutent; le déploiement Cloudflare est conditionné à un événement `push` sur `main`.
- Vérifié que le workflow de contrôle n'est pas une barrière de fusion effective : la branche `main` est actuellement non protégée et aucun ruleset GitHub n'est configuré.
- Vérifié la présence du workflow `.github/workflows/backup-supabase-free.yml` : sauvegarde PostgreSQL chiffrée planifiée, mais nécessite les secrets GitHub `SUPABASE_DB_URL` et `SANKO_BACKUP_PASSPHRASE`. Les artefacts sont conservés 30 jours.
- Limites documentées du workflow de sauvegarde actuel : les schémas gérés Supabase Auth/Storage et les octets des objets Storage ne sont pas inclus; une restauration réelle doit être testée.
- Vérifié que le projet Supabase `nwukbnpbltriuzcjkkly` est actif. Aucune branche de développement Supabase n'est actuellement listée.
- Sentry n'est pas déclaré dans `apps/web/package.json`; son intégration reste à faire et à vérifier.
- Aucun fichier `NOTES.md` n'était présent à la racine avant ce changement.
- Aucun changement de code applicatif, de données Supabase, de secrets ou de déploiement de production n'a été effectué dans cette étape.

### 2026-12-28 — Préparation de la préproduction isolée

- Création de la branche `security/cloudflare-preview-gates` et de la PR brouillon #82.
- Ajout de l'environnement Wrangler `preview` avec nom de Worker distinct `sanko-preview`.
- Ajout du job `deploy-preview`, limité au déclenchement manuel hors `main`, avec quatre secrets dédiés et vérification HTTP de l'URL de préproduction.
- Le job de production conserve le Worker `sanko` et son URL officielle inchangés.
- Le workflow Next.js de la PR #82 a depuis été confirmé réussi sur le commit `501a193cc348b83297cc4ebd18b7cade0edfb061`; le workflow historique `Protection Sanko` vérifie séparément l'application HTML legacy.
- La lecture de l'API de protection de branche renvoie 403 « Resource not accessible by integration » et aucun outil de modification des règles GitHub n'est disponible dans la connexion actuelle. La protection de `main` n'est donc pas activée par cette étape.

## Prochaines étapes

1. Configurer les quatre secrets de l'environnement GitHub `preview` avec un token Cloudflare limité au Worker `sanko-preview` et un projet Supabase de test distinct, puis déclencher et valider le déploiement manuel.
2. Activer la protection de `main` depuis les paramètres GitHub (exiger le contrôle `Vérifier et publier l’application web Sanko / Vérifications web (lint + build)` et les contrôles Android pertinents). La connexion API actuelle ne possède pas le droit de modifier les règles.
3. Valider la configuration réelle des secrets de sauvegarde, puis effectuer un exercice de restauration contrôlé hors production.
4. Étendre la stratégie de sauvegarde aux éléments nécessaires (notamment fichiers Storage et stratégie Auth), en tenant compte des limites du plan gratuit.
5. Intégrer Sentry avec filtrage des données sensibles et tester une erreur contrôlée.
6. Définir et tester une procédure de retour arrière du Worker Cloudflare et documenter les migrations réversibles.
7. Fusionner uniquement après vérification de tous les contrôles et revue du diff.


### 2026-12-28 — Vérification CI de la préproduction préparée

- Sur le commit de tête de la PR #82 (`e1baa2a52622ff832f12005c256a6f1d85477db9`), le workflow web a réussi : installation, lint et build Next.js.
- Les workflows `Protection Sanko` (contrôles HTML/JS legacy) et `Validate Android release workflows` ont également réussi.
- Les jobs de publication preview et production ont été ignorés, conformément aux conditions : aucun déploiement Cloudflare n'a été exécuté par la PR.
- Le projet Supabase de production est toujours `ACTIVE_HEALTHY`; aucune branche Supabase de développement n'existe. Aucune branche n'a été créée car la disponibilité/coût d'un environnement de test n'a pas encore été confirmée.
- La connexion GitHub permet ici la lecture du dépôt et les commits/PR, mais l'API de protection de branche renvoie 403. Aucun accès de lecture des secrets n'est disponible ; leur présence ne peut donc pas être confirmée depuis cette intégration.


### 2026-12-28 — Vérification finale des contrôles et préparation du rollback

- Sur le dernier commit de la PR #82 (`501a193cc348b83297cc4ebd18b7cade0edfb061`), le run GitHub Actions `52400651594` est terminé avec succès : le job `Vérifications web (lint + build)` et ses étapes installation, lint et build sont tous réussis.
- Sur ce même commit, les workflows `Protection Sanko` (run `52400651570`) et `Validate Android release workflows` (run `52400651588`) sont également réussis.
- Les jobs `Publier la préproduction Cloudflare` et `Publier sur Cloudflare Workers` sont `skipped` sur le run de PR, conformément aux conditions. Aucun déploiement n'a été déclenché.
- La PR #82 reste ouverte, en brouillon, non fusionnée et mergeable. Le diff porte sur le workflow web, `wrangler.jsonc` et ce fichier de notes.
- Le workflow de sauvegarde chiffrée exige `SUPABASE_DB_URL` et `SANKO_BACKUP_PASSPHRASE` (minimum 32 caractères), exporte les rôles et les schémas/données `public,private`, chiffre l'archive en AES-256 et conserve l'artefact 30 jours. Il exclut les schémas gérés Auth/Storage et les octets des objets Storage.
- L'exécution réelle du workflow de sauvegarde, la présence des secrets et l'exercice de restauration n'ont pas pu être vérifiés. Aucun artefact de sauvegarde ne doit être considéré comme disponible tant qu'un run réussi et son artefact chiffré ne sont pas confirmés.
- Le projet Supabase de production reste actif ; aucune branche de développement n'est listée. Aucune branche n'a été créée afin d'éviter toute dépense non autorisée.
- Sentry n'est pas installé. La recherche de compatibilité a identifié une entrée dédiée `@sentry/nextjs/cloudflare` pour le Worker OpenNext dans les versions récentes du SDK ; l'intégration doit être réalisée sur la préproduction et validée avant toute publication. Le DSN et les jetons de téléversement de source maps ne doivent jamais être inscrits dans Git.
- Procédure de retour arrière du Worker de production : dans Cloudflare Dashboard, ouvrir Workers & Pages > `sanko` > Deployments, identifier la version stable précédente et choisir Rollback. Équivalent CLI après vérification explicite de l'ID de version : `npx wrangler rollback <VERSION_ID> --name sanko`. Cette opération publie immédiatement la version choisie à 100 % du trafic ; elle ne restaure pas les changements de données ni les ressources externes. Vérifier ensuite l'URL officielle et les parcours critiques. Cloudflare limite le rollback aux 100 versions les plus récentes et la conservation habituelle est de 30 jours.
- Avant tout rollback, vérifier la compatibilité du code ancien avec le schéma de données actuel ; ne jamais effectuer de restauration SQL de production dans le cadre d'un rollback applicatif.
- La protection de `main` n'est toujours pas activée et aucun ruleset n'a été confirmé. La connexion GitHub utilisée ne donne pas les droits d'administration nécessaires ; l'exiger manuellement dans GitHub reste un blocage.
- Aucun secret, donnée Supabase, URL officielle, Worker de production ou déploiement de production n'a été modifié pendant cette vérification.

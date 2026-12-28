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
- Le contrôle Next.js de la PR #82 est en cours au moment de cette note; le workflow historique `Protection Sanko` a réussi mais vérifie l'application HTML legacy, pas le build Next.js.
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
- L'API GitHub en lecture seule ne permet pas d'administrer les règles de branche ni les secrets. Une connexion interactive GitHub est demandée pour terminer la protection de `main` et vérifier/configurer les secrets sans les afficher.

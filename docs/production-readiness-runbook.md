# SANKO — Préparation opérationnelle sans déploiement

Ce document décrit les actions qui nécessitent des accès ou des informations que le dépôt ne peut pas créer lui-même. Ne collez jamais de secrets dans une issue, une PR ou une conversation.

## Sauvegardes chiffrées

Le workflow `.github/workflows/backup-supabase-free.yml` existe, mais aucune exécution ni aucun artefact de sauvegarde n'a été retrouvé lors du contrôle.

1. Dans GitHub, ouvrir **Settings → Secrets and variables → Actions**.
2. Ajouter le secret `SUPABASE_DB_URL` avec l'URL de connexion PostgreSQL du projet Supabase. Utiliser le mode de connexion recommandé par Supabase pour les outils CLI.
3. Générer localement une phrase secrète aléatoire d'au moins 32 caractères et l'enregistrer comme `SANKO_BACKUP_PASSPHRASE`. Ne pas la réutiliser ailleurs.
4. Ouvrir **Actions → Encrypted Supabase Free database backup → Run workflow**.
5. Vérifier que le job réussit et qu'un artefact `sanko-postgres-encrypted-...` contient l'archive chiffrée et son fichier SHA-256.
6. Faire un exercice de déchiffrement et de restauration dans une base locale jetable, jamais dans la production.

Limites connues : cette sauvegarde exporte les rôles et les schémas/données `public` et `private`. Elle n'inclut pas les schémas gérés par Supabase Auth/Storage ni les octets des objets Storage. Elle ne remplace donc pas une stratégie complète de sauvegarde Auth et médias.

## Protection des mots de passe compromis

L'audit a constaté que la protection contre les mots de passe compromis est désactivée. L'activer depuis le tableau de bord Supabase, section **Authentication → Security and Protection**, après vérification de la compatibilité avec les parcours de connexion et de réinitialisation. Ne pas modifier la configuration Auth de production sans validation explicite et test préalable.

## Alertes d'erreurs

SANKO enregistre déjà les erreurs applicatives dans son mécanisme interne Supabase. Sentry n'est pas installé. Une intégration externe nécessite un DSN appartenant au propriétaire du projet et une vérification de la politique de confidentialité des événements envoyés. Aucun DSN ni jeton n'est présent dans le dépôt.

## Règles de branche

La PR #83 reste en brouillon. Sa fusion vers `main` peut lancer le déploiement Cloudflare de production. Exiger la réussite des contrôles et une revue des migrations avant toute fusion. Ne pas contourner les contrôles pour publier.

## Protection de la branche principale

Le dépôt ne dispose pas encore de règle de protection effective sur `main`. À configurer par le propriétaire du dépôt dans **Settings → Rules → Rulesets** :

1. Cibler la branche `main`.
2. Exiger une pull request avant fusion.
3. Exiger les contrôles `check` (lint/build web) et `database-tests` (contrat SQL social) lorsqu'ils sont présents.
4. Interdire les force-push et la suppression de `main`.
5. Exiger la résolution des conversations de revue avant fusion.

Ne pas activer une règle qui permettrait de contourner les contrôles ou de fusionner automatiquement. La règle doit être vérifiée après sauvegarde dans GitHub.

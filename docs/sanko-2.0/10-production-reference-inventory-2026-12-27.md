# SANKO — inventaire de référence de production (lecture seule)

Date de collecte : 2026-12-27  
Projet Supabase : `nwukbnpbltriuzcjkkly` (eu-west-1)  
PostgreSQL : 17.12  
Statut du projet au moment de la collecte : ACTIVE_HEALTHY

> Ce document est un inventaire de contrôle, pas un dump SQL, pas une sauvegarde et pas une preuve de parité de reconstruction. Aucune commande DDL/DML, migration, réparation d'historique ou création de branche Supabase n'a été exécutée.

## État des migrations

- Historique distant : **61 migrations appliquées**.
- Fichiers SQL versionnés dans `main` lors du précédent rapprochement : **7**.
- Sources historiques encore manquantes à récupérer : **55**.
- Fichier local orphelin à résoudre : `20261227060300_fix_mfa_rls_permission_denied.sql`.
- Version distante portant le nom correspondant : `20261227060854_fix_mfa_rls_permission_denied`.
- La présence du nom/version dans l'historique ne révèle pas le corps SQL d'une migration.

**Interdiction de procédure :** ne pas exécuter `supabase db push`, `supabase migration repair`, `supabase db pull` sur la production, ni modifier `supabase_migrations.schema_migrations`, avant la sauvegarde vérifiée, la récupération/comparaison des sources et la répétition sur un environnement PostgreSQL isolé sans frais.

## Inventaire structurel observé

| Élément | Valeur |
|---|---:|
| Schémas non système | 11 |
| Tables `public` | 26 |
| Tables `private` | 6 |
| Tables `auth` | 27 |
| Tables `storage` | 10 |
| Tables de suivi `supabase_migrations` | 1 |
| Tables avec RLS activé dans `public`, `private`, `storage` | 42 |
| Politiques RLS `public` | 117 |
| Politiques RLS `private` | 10 |
| Politiques RLS `storage` | 3 |
| Fonctions personnalisées `public`/`private` | 27 |
| Triggers non internes dans `public`, `private`, `storage`, `auth` | 19 |
| Publications Realtime | 2 |

Schémas présents : `auth`, `extensions`, `graphql`, `graphql_public`, `pgbouncer`, `private`, `public`, `realtime`, `storage`, `supabase_migrations`, `vault`.

Extensions installées observées : `pg_stat_statements 1.11`, `uuid-ossp 1.1`, `pgcrypto 1.3`, `supabase_vault 0.3.2`, `plpgsql 1.0`.

## Realtime

- Publication `supabase_realtime` : `public.messages`, `public.lives`, `public.live_comments`, `public.group_messages`.
- Publication `supabase_realtime_messages_publication` : `realtime.messages`.

## Storage

- Bucket `media` : privé.
- Limite observée : 52 428 800 octets (50 MiB).
- Types MIME autorisés : JPEG, PNG, WebP, GIF, MP4, WebM.
- Les objets existants doivent être conservés ; aucune suppression n'a été faite.

## Fonctions Edge observées

| Fonction | Version active | Vérification JWT |
|---|---:|---|
| `request-account-deletion` | 3 | désactivée |
| `live-token` | 9 | activée |
| `delete-account` | 12 | activée |

Ce relevé est descriptif : il ne constitue pas une validation de sécurité fonctionnelle.

## Constats de lint encore ouverts

- Protection contre les mots de passe compromis désactivée (fonctionnalité payante Pro+ selon le contrôle déjà effectué ; ne pas activer dans le cadre sans frais).
- Trois alertes d'optimisation RLS sur `public.follows`.
- Un doublon d'index sur `public.posts`.
- Sept clés étrangères sans index couvrant.
- Vingt index signalés comme inutilisés (ne pas supprimer sans mesure de charge).

## Procédure de reconstruction recommandée

1. Récupérer les 55 sources SQL originales depuis clones locaux, branches, PR, archives GitHub et artefacts CI/backups. Conserver les fichiers inchangés et calculer leurs SHA-256.
2. Faire une sauvegarde complète et vérifiable avant toute modification. Le relevé ci-dessus ne la remplace pas.
3. Comparer chaque migration récupérée au schéma et à l'état réel ; traiter explicitement la différence entre versions locales `20261227060300` et distante `20261227060854`.
4. Si les sources sont définitivement perdues, construire un **baseline explicite de l'état courant** à partir d'un dump complet des schémas applicatifs et des personnalisations Auth/Storage, sans prétendre reconstituer les anciennes migrations.
5. Avec une version récente de Supabase CLI et Docker local, privilégier d'abord un export déclaratif local avec `supabase db pull --remote --declarative` (uniquement si `[experimental.pgdelta].enabled = true`). La documentation CLI indique que ce mode écrit `supabase/schemas` sans créer de migration ni mettre à jour l'historique distant. Il remplace le contenu de ce dossier local : travailler dans un clone propre et sauvegarder les fichiers locaux avant. Vérifier explicitement les schémas personnalisés Auth/Storage. Si pg-delta n'est pas activé, ne pas forcer le mode déclaratif ; utiliser une méthode de dump adaptée et vérifier la couverture des schémas gérés.
6. Rejouer le baseline dans un PostgreSQL local jetable et gratuit, comparer tables, colonnes, contraintes, index, fonctions, triggers, politiques, grants, extensions, publications, buckets et fonctions Edge.
7. Vérifier les données et comportements Auth/Storage/Realtime sur un jeu de test ; documenter ce que le baseline ne reproduit pas (données historiques, secrets, configuration Dashboard, éventuelles options managées).
8. Préparer ensuite seulement un plan de transition de l'historique avec sauvegarde, fenêtre de changement, vérification post-opération et rollback. Ne jamais marquer 55 migrations comme appliquées sur la seule base de leurs noms.

## Limites de la collecte actuelle

Le connecteur Supabase disponible fournit les métadonnées, les tables, les politiques, les extensions, l'historique et les fonctions, mais aucun export complet de type `pg_dump` ni sauvegarde téléchargeable n'a été disponible dans cette session. Le CLI `db dump` / `db pull` nécessite Docker ; `db pull` peut aussi écrire dans l'historique distant après confirmation. Il faut donc obtenir un export hors ligne via le CLI avec Docker et une sauvegarde gérée vérifiée avant de considérer la référence de production comme complète.

## Garantie de non-régression

À la date de collecte :
- aucune migration appliquée ;
- aucun historique réparé ;
- aucune donnée ni aucun objet Storage supprimé ;
- aucune branche Supabase payante créée ;
- aucune modification du site GitHub Pages ;
- aucune mise en production déclenchée.

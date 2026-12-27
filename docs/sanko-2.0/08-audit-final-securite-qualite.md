# SANKO — audit final de sécurité et qualité du candidat 2.0

Date de l'audit : 27 décembre 2026  
Périmètre : dépôt GitHub, application `apps/web`, projet Supabase associé.  
Nature : contrôles en lecture seule, revue du code et CI. Ce document ne constitue pas une certification de sécurité ni un test d'intrusion.

## 1. Résumé

- Aucun finding de sévérité critique n'est remonté par les contrôles Supabase exécutés au moment de l'audit.
- Les contrôles SQL ont trouvé 0 table publique sans RLS et 0 table publique avec RLS mais sans policy.
- Le bucket `media` est privé, limité à 50 MiB par objet et aux types JPEG, PNG, WebP, GIF, MP4 et WebM.
- Les politiques Storage observées : lecture via `private.can_read_media(name)`, insertion sous le dossier de l'utilisateur actif, et policy restrictive AAL2 pour les comptes MFA.
- Aucun test d'autorisation complet à deux comptes n'a été exécuté : l'absence de finding critique n'est donc pas une preuve d'absence de vulnérabilité.
- L'historique des migrations est incomplet dans le dépôt : 61 versions enregistrées côté Supabase, 7 fichiers dans `supabase/migrations`.

## 2. Contrôles positifs observés

### Base et RLS
- 0 table publique sans RLS.
- 0 table publique avec RLS mais sans policy.
- Les policies de posts et stories vérifient l'identité du propriétaire, l'état actif, la visibilité et les blocages via les fonctions privées dédiées.
- Les politiques Storage `media_read_visible` et `media_upload_authenticated` sont PERMISSIVE et la policy `require_aal2_when_mfa_enrolled` est RESTRICTIVE. Cette dernière n'accorde pas, à elle seule, des droits supplémentaires.
- `private.has_required_aal()` exige AAL2 lorsqu'un facteur MFA vérifié est présent ; sinon AAL1 ou AAL2 est accepté.

### Storage
- Bucket `media` privé.
- Taille maximale : 52 428 800 octets (50 MiB).
- Types autorisés : `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `video/mp4`, `video/webm`.
- Upload authentifié et actif sous `<uid>/posts`, `<uid>/stories` ou `<uid>/profiles`.
- Lecture conditionnée par `private.can_read_media(name)`.
- Aucune policy Storage DELETE dédiée observée. Le nettoyage automatique d'un objet après échec d'insertion peut donc échouer ; le code de publication signale ce cas. Une policy DELETE propriétaire doit être conçue après réconciliation des migrations, puis testée avant tout déploiement.

### Fonctions Edge
- `delete-account` : JWT requis.
- `live-token` : JWT requis.
- `request-account-deletion` : JWT non requis. Le code vérifie l'origine et le honeypot ; le contrôle email existant est vulnérable aux requêtes concurrentes. Une migration candidate ajoute un index unique partiel pour empêcher plusieurs demandes ouvertes par email et le code source candidat gère le conflit `23505`. Ce correctif n'est pas déployé. Un rate-limit robuste par IP reste à concevoir ; CORS n'est ni une authentification ni un rate-limit.

## 3. Findings ouverts

### Sécurité
1. **Privilèges excessifs sur `public.moderation_appeals`** : vérification SQL directe confirmée le 27/12/2026 : `authenticated` détient `TRUNCATE`, `TRIGGER` et `REFERENCES` (en plus des droits CRUD). RLS ne protège pas contre TRUNCATE. Retrait à préparer dans une migration versionnée, après réconciliation et tests.
2. **Protection des mots de passe compromis désactivée** : la documentation Supabase indique que cette protection est disponible sur Pro et supérieur. Elle n'est donc pas activée dans le cadre du budget gratuit ; aucune mise à niveau payante n'est recommandée.
3. **Tests d'accès négatifs manquants** : vérifier avec deux comptes distincts les médias privés, les profils privés, les blocages, les comptes suspendus, les MFA et les rôles hôte/visionneur du direct.
4. **Demande de suppression de compte publique** : `request-account-deletion` a `verify_jwt=false`. Le garde-fou anti-doublon atomique par email est préparé dans une PR, mais non déployé. Un rate-limit IP et une validation/confirmation métier restent nécessaires ; l'origine HTTP ne suffit pas.

### Performance
1. Trois alertes RLS sur `public.follows` : des appels `auth.*` sont réévalués par ligne. Les optimiser avec `(select auth.uid())` seulement après comparaison de la policy exacte, revue et tests.
2. Deux index identiques sur `public.posts` : `idx_posts_created_at` et `posts_created_at_desc_idx`. Ne pas supprimer sans vérifier contraintes, requêtes et usage.
3. Sept clés étrangères sans index couvrant et vingt index signalés inutilisés dans l'audit précédent. Mesurer les charges réelles avant toute suppression ou ajout.

### Migrations et gouvernance
1. Supabase rapporte 61 migrations appliquées ; le dépôt ne contient que 7 fichiers. La version distante la plus récente observée est `20261227060854_fix_mfa_rls_permission_denied`. Le dépôt contient aussi un fichier local `20261227060300_fix_mfa_rls_permission_denied.sql`, qui n'apparaît pas dans la liste distante. Il faut reconstituer et comparer le SQL exact avant toute migration.
2. La protection effective de la branche `main` reste à configurer et vérifier.
3. Le `package-lock.json` reste absent ; CI utilise actuellement `npm install`, pas `npm ci`.

## 4. Livraison médias

La PR #60 ajoute l'envoi depuis l'appareil, les formats autorisés, les aperçus, les URLs signées et le téléchargement authentifié. Le bucket reste privé et aucune policy de production n'est modifiée.

État de CI lors de l'audit :
- un run précédent a passé lint/typecheck/build ;
- un run ultérieur a échoué au build sur l'attribut HTML `referrerPolicy` non typé sur `video` ;
- ce défaut a été corrigé en retirant l'attribut du composant vidéo ;
- deux déclarations CSS `align-items:end` ont été normalisées en `align-items:flex-end` ;
- le nouveau run sur le commit `fbea908cb3ce60bdb47891b28c5e24b19c55869b` doit terminer avant de déclarer le candidat validé.

## 5. Critères d'acceptation avant fusion ou mise en production

- CI verte sur le HEAD exact de la PR #60 (run `52086070231`, build inclus).
- Tests manuels à deux comptes pour upload, lecture, téléchargement, suppression, visibilité, blocage et MFA.
- Test de refus pour fichier interdit, type MIME usurpé et fichier de plus de 50 MiB.
- Reconstitution des migrations et comparaison SQL ; aucune migration appliquée tant que l'historique n'est pas fiable.
- Correction versionnée des privilèges `moderation_appeals`, testée hors production.
- Rate-limit et parcours de confirmation de demande de suppression de compte.
- Vérification de la sauvegarde et de la restauration des objets Storage, indépendamment de Postgres.
- Procédure de rollback et validation du propriétaire produit.
- Maintien de GitHub Pages jusqu'à validation de la parité et de la restauration.

## 6. Restrictions respectées

Aucune branche Supabase payante créée. Aucune migration, policy, permission, configuration Auth ou fonction Edge modifiée en production. Aucune clé ou valeur secrète ajoutée au dépôt. Aucune PR fusionnée et aucun déploiement production effectué.

## Compléments du 27/12/2026 — branche de préparation gratuite

- Inventaire des migrations : 61 versions distantes, 7 fichiers SQL suivis dans `main`, 6 versions concordantes, 55 sources manquantes et 1 fichier local hors historique distant. Aucun SQL historique manquant n'a été inventé.
- Privilèges `moderation_appeals` : le rôle `authenticated` détient toujours `TRUNCATE`, `TRIGGER` et `REFERENCES`. Une migration candidate les révoque.
- Storage : les 2 objets du bucket `media` ont `owner_id IS NULL`. Une migration candidate autorise DELETE par Storage API au propriétaire via son UUID de dossier pour ces objets legacy, et via `owner_id` pour les nouveaux objets. Non appliquée.
- `follows` : les 3 politiques sont présentes et utilisent des appels directs à `auth.uid()`; une migration candidate remplace ces références par des sous-requêtes scalaires. Gains à mesurer avec `EXPLAIN`.
- Les demandes de suppression ouvertes n'ont aucun doublon email détecté lors du contrôle agrégé. Un index unique partiel est préparé pour éviter la course lecture/insertion.
- `delete-account` : suppression séquentielle de plusieurs ressources ; les reprises après échec partiel doivent être testées. JWT obligatoire.
- `live-token` : JWT obligatoire, mais CORS wildcard et jeton LiveKit de 2 heures. Revoir origines autorisées, durée et contrôles de blocage/suspension avant déploiement.
- Aucun test à deux comptes, déploiement Edge Function, migration SQL ou modification de production n'a été réalisé.

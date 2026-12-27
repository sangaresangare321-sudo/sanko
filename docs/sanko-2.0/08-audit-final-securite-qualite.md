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
- Aucune policy Storage DELETE dédiée n'est déployée. Le nettoyage automatique d'un objet après échec d'insertion peut donc échouer ; le code de publication signale ce cas. Une policy DELETE propriétaire est préparée comme migration candidate dans la PR #63, non appliquée et à tester avant tout déploiement.

### Fonctions Edge
- `delete-account` : JWT requis.
- `live-token` : JWT requis.
- `request-account-deletion` : JWT non requis. Le code vérifie l'origine et le honeypot ; le contrôle email existant est vulnérable aux requêtes concurrentes. Une migration candidate ajoute un index unique partiel pour empêcher plusieurs demandes ouvertes par email et le code source candidat gère le conflit `23505`. Ce correctif n'est pas déployé. Un rate-limit robuste par IP reste à concevoir ; CORS n'est ni une authentification ni un rate-limit.

## 3. Findings ouverts

### Sécurité
1. **Privilèges excessifs sur `public.moderation_appeals`** : vérification SQL directe confirmée le 27/12/2026 : `authenticated` détient `TRUNCATE`, `TRIGGER` et `REFERENCES` (en plus des droits CRUD). RLS ne protège pas contre TRUNCATE. Une migration candidate de révocation est préparée dans la PR #63 ; elle n'est pas appliquée.
2. **Protection des mots de passe compromis désactivée** : la documentation Supabase indique que cette protection est disponible sur Pro et supérieur. Elle n'est donc pas activée dans le cadre du budget gratuit ; aucune mise à niveau payante n'est recommandée.
3. **Tests d'accès négatifs manquants** : vérifier avec deux comptes distincts les médias privés, les profils privés, les blocages, les comptes suspendus, les MFA et les rôles hôte/visionneur du direct.
4. **Demande de suppression de compte publique** : `request-account-deletion` a `verify_jwt=false`. Le garde-fou anti-doublon atomique par email est préparé dans une PR, mais non déployé. Un rate-limit IP et une validation/confirmation métier restent nécessaires ; l'origine HTTP ne suffit pas.

### Performance
1. Trois alertes RLS sur `public.follows` : des appels `auth.*` sont réévalués par ligne. Une migration candidate dans la PR #63 les remplace par `(select auth.uid())` ; le gain reste à mesurer avec `EXPLAIN` et tests.
2. Deux index identiques sur `public.posts` : `idx_posts_created_at` et `posts_created_at_desc_idx`. Ne pas supprimer sans vérifier contraintes, requêtes et usage.
3. Sept clés étrangères sans index couvrant et vingt index signalés inutilisés dans l'audit précédent. Mesurer les charges réelles avant toute suppression ou ajout.

### Migrations et gouvernance
1. Supabase rapporte 61 migrations appliquées ; le dépôt ne contient que 7 fichiers. La version distante la plus récente observée est `20261227060854_fix_mfa_rls_permission_denied`. Le dépôt contient aussi un fichier local `20261227060300_fix_mfa_rls_permission_denied.sql`, qui n'apparaît pas dans la liste distante. Il faut reconstituer et comparer le SQL exact avant toute migration.
2. La protection effective de la branche `main` reste à configurer et vérifier.
3. Le `package-lock.json` reste absent ; CI utilise actuellement `npm install`, pas `npm ci`.

## 4. Livraison médias

La PR #60 ajoute l'envoi depuis l'appareil, les formats autorisés, les aperçus, les URLs signées et le téléchargement authentifié. Le bucket reste privé et aucune policy de production n'est modifiée.

État de CI lors de l'audit :
- les workflows Protection Sanko et Vérifier l’application web Sanko ont réussi sur le HEAD de la PR #60 `c0fb26651c87289def3c8eb9189588b6c3718399` (runs `52086932677` et `52086932711`, build inclus) ;
- les correctifs TypeScript/CSS identifiés pendant les premiers builds sont intégrés à cette branche.

## 5. Critères d'acceptation avant fusion ou mise en production

- CI verte sur le HEAD exact de la PR #60 (runs `52086932677` et `52086932711`, build inclus).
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


## Vérification complémentaire en lecture seule — 27/12/2026 09:30 UTC

Contrôles refaits sur le projet Supabase connecté et sur les HEAD GitHub actuels :

- Bucket `media` : privé, limite 52 428 800 octets et liste MIME conforme au périmètre médias.
- Inventaire Storage : 2 objets, 2 812 120 octets au total ; les 2 ont `owner_id IS NULL`. Ils sont conservés sans modification.
- Policies `storage.objects` actuellement déployées : SELECT visible, INSERT dans le dossier du membre actif, contrainte restrictive AAL2 pour les comptes MFA. Aucune policy DELETE n'est déployée.
- Les grants actuels de `authenticated` sur `moderation_appeals` incluent toujours `TRUNCATE`, `TRIGGER` et `REFERENCES`. La migration de révocation reste candidate uniquement.
- Les fonctions Edge actuellement actives sont `delete-account` v12 (JWT requis), `request-account-deletion` v3 (JWT non requis) et `live-token` v9 (JWT requis).
- La fonction déployée `request-account-deletion` ne contient pas encore la gestion du conflit PostgreSQL `23505` présente dans le code candidat de cette branche. Le garde-fou atomique nécessite donc la migration ET le déploiement coordonné, après tests.
- Les fonctions déployées `delete-account` et `live-token` conservent des en-têtes CORS wildcard. `live-token` émet un jeton LiveKit de 2 heures. Les domaines définitifs de préproduction/production doivent être confirmés avant de restreindre CORS ; ne pas inventer d'origine.
- Le code candidat `delete-account` corrige les types Deno mais sa suppression reste séquentielle et nécessite des tests de reprise après échec partiel.
- CI actuelle : PR #60 — Protection Sanko et build de l'application web réussis sur le HEAD `c0fb26651c87289def3c8eb9189588b6c3718399` (runs `52086932677`, `52086932711`). PR #63 — vérification Deno et Protection Sanko réussies sur le HEAD `8e95046ecbeb8cb113ba234d94c1c4cb22dbab1c` (runs `52087718036`, `52087718019`).
- Les findings Supabase courants restent : 1 avertissement Auth (protection des mots de passe compromis indisponible sur le plan gratuit), 3 avertissements de performance RLS sur `follows`, 1 index dupliqué sur `posts`, 7 clés étrangères sans index couvrant et 20 index signalés inutilisés. Ces derniers ne doivent pas être supprimés sans mesure d'usage.

Ces contrôles sont en lecture seule. Ils ne remplacent pas les tests avec deux comptes, la vérification de restauration, ni la réconciliation des migrations. Aucun changement de production n'a été réalisé.


## Revue complémentaire des policies et fonctions déployées — 27/12/2026

Cette revue porte sur les définitions actuellement déployées, lues via les métadonnées Supabase. Elle ne simule pas des sessions de deux utilisateurs.

### Confirmations
- Les tables inspectées (`messages`, `group_messages`, `lives`, `live_comments`, `follows`, `moderation_appeals`, `account_deletion_requests`) ont des policies RLS actives.
- Messages privés : lecture limitée aux participants, compte actif, message non masqué et absence de blocage bilatéral ; insertion liée à l'expéditeur authentifié, compte actif et absence de blocage.
- Les lives sont lisibles par les utilisateurs authentifiés lorsqu'ils sont en statut `live`, ou par leur hôte. Les commentaires de live ne sont lisibles que si non masqués et si le live est actif ou si le lecteur est l'hôte.
- Les contrôles SQL courants confirment encore 3 privilèges excessifs sur `moderation_appeals`, 0 policy DELETE Storage et 2 objets média existants. Aucun objet n'a été modifié.

### Points à clarifier/tester avant lancement
1. **Messages de groupes** : les policies actuelles autorisent tout compte authentifié et actif à lire et publier dans tout groupe existant ; aucun contrôle d'appartenance à un groupe n'apparaît dans les policies, et le schéma inspecté ne présente pas de table d'adhésion. Si les groupes sont volontairement publics, documenter ce choix et tester l'interface ; sinon, définir un modèle d'adhésion et restreindre lecture/écriture avant lancement. Ne pas appliquer une restriction sans confirmer le modèle produit.
2. **Jetons LiveKit** : le code déployé refuse les spectateurs si le live n'est pas actif, mais le chemin `role=host` vérifie l'identité de l'hôte sans vérifier le statut du live. Il faut confirmer qu'un hôte ne peut pas obtenir un jeton de publication pour un live terminé et ajouter un test de refus. La durée actuelle est de deux heures et CORS est wildcard ; revoir ces paramètres avec les origines réellement utilisées.
3. **Commentaires de live** : les policies contrôlées ne vérifient pas explicitement les blocages bilatéraux entre auteur et hôte/lecteur. Définir le comportement attendu et tester deux comptes bloqués avant de considérer la modération sociale comme complète.
4. **Suppression de compte** : la fonction déployée supprime le profil et les ressources en plusieurs opérations successives. Une panne intermédiaire peut laisser un compte partiellement nettoyé ; aucun test de reprise/idempotence n'a été réalisé. Ne pas déclencher de suppression réelle comme test.
5. **Demande de suppression** : l'endpoint public repose sur Origin et un honeypot, qui ne constituent ni authentification ni limitation de débit. Le contrôle anti-doublon par lecture puis insertion n'est pas atomique dans la version déployée ; la correction candidate n'est pas déployée.

### Statut de validation
Ces constats sont des revues statiques/read-only. Aucun test utilisateur réel, test de blocage, test LiveKit, test de suppression, migration, déploiement ou changement de production n'a été effectué. Les résultats CI précédemment consignés restent valables uniquement pour les SHA et workflows cités ; ils ne prouvent pas le comportement de bout en bout.

# SANKO 2.0 — Audit de sécurité initial et plan de remédiation

**Date de contrôle :** 27 décembre 2026  
**Projet Supabase contrôlé :** SANKO — région `eu-west-1`  
**Dépôt :** public  
**Statut :** audit technique partiel, non assimilable à un pentest ni à une certification.

## 1. Périmètre et méthode

Contrôles effectués en lecture seule sur le dépôt GitHub, les workflows CI, les métadonnées Supabase, les alertes Advisor et les Edge Functions. Aucun mot de passe, jeton, clé privée, clé de service ou contenu de secret n'a été demandé ni copié dans ce document.

Les recherches de motifs courants de secrets dans le code indexé du dépôt (clés privées PEM, préfixes de jetons GitHub et clés Supabase secrètes) n'ont retourné aucun résultat. Le fichier `apps/web/.env.example` contient uniquement des valeurs fictives. Ce contrôle ne couvre pas l'intégralité de l'historique Git, les secrets Actions, les variables privées Supabase, les journaux complets ou les sauvegardes : il ne prouve donc pas l'absence absolue de fuite.

Le dépôt est public : le code source est visible publiquement. Les secrets doivent rester exclusivement dans les gestionnaires de secrets et variables d'environnement privés.

## 2. Résultats confirmés

### GitHub et CI

- Les contrôles de la PR #50 ont réussi : lint ESLint, vérification TypeScript, build Next.js et contrôles du frontend historique.
- Le workflow utilise des valeurs Supabase fictives pour la compilation CI.
- Les permissions du workflow web sont limitées à `contents: read`.
- Le dépôt ne contient actuellement ni `apps/web/package-lock.json` ni `package-lock.json` à la racine. L'installation utilise donc `npm install`, qui ne garantit pas une résolution reproductible.
- La branche `main` doit être protégée par des règles de gouvernance et des checks obligatoires. L'état de protection n'a pas pu être revalidé via l'accès API disponible dans cette session ; aucune modification de protection n'est déclarée comme effectuée.

### Supabase — contrôles Advisor

Aucune alerte critique n'a été retournée par le contrôle Advisor exécuté. Les constats suivants restent ouverts :

| Constat | Sévérité | Action recommandée |
|---|---|---|
| Protection contre les mots de passe compromis désactivée | Avertissement sécurité | Activer la protection dans Auth, puis tester inscription et changement de mot de passe |
| 3 politiques RLS sur `follows` réévaluent des fonctions Auth par ligne | Avertissement performance | Optimiser les expressions avec `(select auth.uid())` ou l'équivalent correct, puis tester les politiques |
| Index dupliqués sur `posts` | Avertissement performance | Vérifier plans et dépendances, puis retirer un doublon dans une migration contrôlée |
| 7 clés étrangères sans index couvrant | Information performance | Étudier les requêtes et ajouter uniquement les index justifiés |
| 20 index signalés comme inutilisés | Information | Observer sur une période représentative avant toute suppression ; ne pas supprimer sur le seul signal Advisor |

Les tables publiques examinées avaient RLS activée. Cela ne prouve pas que chaque politique est correcte : des tests négatifs inter-comptes restent nécessaires pour SELECT, INSERT, UPDATE, DELETE, Storage et Realtime.

### Edge Functions

- Les fonctions `delete-account` et `live-token` exigent un JWT.
- `request-account-deletion` n'exige pas de JWT. Son code vérifie une origine web autorisée et enregistre une demande sans supprimer directement le compte. L'origine HTTP seule ne constitue pas une authentification ni une protection anti-abus : ajouter une limitation de débit robuste et, si nécessaire, une vérification anti-robot avant de considérer le point d'entrée comme durci.
- La clé de service est lue depuis l'environnement serveur ; aucune valeur de cette clé n'est présente dans le code consulté. Ne jamais déplacer cette clé côté navigateur.

## 3. Priorités de remédiation

1. **P0 — protection des secrets :** conserver les fichiers `.env*` privés, activer la détection de secrets et la protection contre les push accidentels, contrôler l'historique Git et renouveler toute clé qui aurait été exposée.
2. **P0 — authentification :** activer la protection des mots de passe compromis ; vérifier les URLs de redirection, les fournisseurs OAuth, les sessions et l'application effective de MFA/AAL2.
3. **P0 — autorisations :** construire une matrice de tests inter-comptes pour toutes les tables, médias privés, messages, communautés et canaux Realtime.
4. **P1 — CI reproductible :** générer et valider un vrai `package-lock.json`, passer à `npm ci`, puis rendre les checks obligatoires après validation.
5. **P1 — Edge Functions :** renforcer l'anti-abus de la demande publique de suppression de compte et vérifier les contrôles d'autorisation de chaque fonction.
6. **P1 — performance SQL :** corriger les alertes RLS et l'index dupliqué dans une migration versionnée ; décider des index manquants après analyse des usages.
7. **P1 — gouvernance :** protéger `main`, imposer les checks, limiter les permissions Actions et définir une procédure de rollback.
8. **P2 — préproduction :** valider parité P0, faible débit, appareils mobiles, sauvegarde/restauration, observabilité et parcours E2E avant toute bascule.

## 4. Limites et règles de changement

- Aucun secret GitHub ou Supabase n'a été lu ou exporté.
- Les valeurs privées des paramètres GitHub Actions et Supabase ne sont pas accessibles par les outils utilisés ; leur présence, leur portée et leur rotation doivent être vérifiées dans les interfaces d'administration.
- Aucune migration SQL, modification de paramètre Auth, modification de donnée, fusion de PR ou bascule de production n'est réalisée par ce rapport.
- Les migrations déjà présentes dans le projet doivent être rapprochées du dépôt et de l'historique de déploiement avant toute nouvelle migration.
- GitHub Pages doit rester disponible jusqu'à la validation de la parité, de la sécurité, de la préproduction et du retour arrière.

## 5. Conclusion

Les contrôles CI disponibles sont verts et aucun motif courant de secret n'a été trouvé dans le code indexé contrôlé. La sécurité n'est toutefois pas entièrement validée : la protection contre les mots de passe compromis est désactivée, la demande publique de suppression de compte nécessite un durcissement anti-abus, la reproductibilité CI est incomplète et les tests négatifs RLS/Storage/Realtime restent à exécuter.

**Décision : ne pas déclarer SANKO prêt pour une bascule de production à ce stade.**


## 6. Vérifications complémentaires du schéma et des fonctions

- La requête de contrôle sur les schémas `public` et `private` n'a retourné aucune table sans RLS activée.
- Les trois alertes de performance RLS sur `follows` correspondent aux politiques de suppression, d'insertion et de lecture. Elles utilisent des fonctions Auth ou des fonctions privées dans les expressions de politique ; leur optimisation doit préserver les contrôles `private.is_active_user`, `private.can_view_profile` et `private.is_blocked_between`.
- La table `posts` possède deux index identiques sur `created_at DESC` : `idx_posts_created_at` et `posts_created_at_desc_idx`. Aucun index ne doit être supprimé avant validation de ses dépendances et des plans de requêtes.
- Le projet Supabase contient nettement plus de migrations appliquées que les fichiers actuellement présents dans `supabase/migrations` du dépôt. Ce décalage de suivi est un risque de reproductibilité et de reprise après incident. Il faut rapprocher l'historique de migration du dépôt avant de créer ou d'appliquer une nouvelle migration.
- La fonction `delete-account` vérifie le JWT utilisateur et confirme l'identité via Auth avant d'utiliser la clé de service côté serveur. Toutefois, elle effectue plusieurs suppressions successives (profil, médias, relations, données privées, compte Auth) qui ne forment pas une transaction unique. Un échec intermédiaire peut laisser une suppression partielle ; ajouter une procédure de reprise/idempotence et tester les scénarios d'échec avant de déclarer le parcours robuste.
- La fonction `request-account-deletion` reste publiquement appelable sans JWT. Son contrôle d'origine et son champ honeypot ne remplacent pas une limite de débit côté serveur. Cette fonction doit être protégée contre l'envoi automatisé de demandes et les abus de formulaire.



## 7. Contrôle des dépendances et stratégie gratuite

Le contrôle `npm audit --audit-level=high` a identifié 6 vulnérabilités dans l'arbre installé : 1 élevée et 5 modérées. Le rapport relie notamment l'alerte élevée à PostCSS transitif via Next.js et indique qu'une correction automatique proposée nécessiterait une mise à niveau majeure de Next.js. Cette mise à niveau ne doit pas être forcée sans vérifier la compatibilité Next.js, React, ESLint et OpenNext/Cloudflare.

Le workflow conserve donc le résultat `npm audit` comme avertissement non bloquant pendant que les tests lint, types et build s'exécutent. Cela ne signifie pas que les vulnérabilités sont corrigées : elles restent un point de remédiation prioritaire. La prochaine étape est d'évaluer une version Next.js corrigée compatible, puis de relancer les tests complets et l'audit avant de rendre le contrôle bloquant.

Le premier contrôle du 27 décembre 2026 avait recensé 60 migrations côté Supabase. Le recontrôle plus complet en lecture seule a ensuite confirmé 61 migrations appliquées contre 7 fichiers de migration suivis dans le dépôt. Aucune nouvelle migration distante n'a été créée ou appliquée. Le rapprochement doit se faire gratuitement par export de schéma et récupération de l'historique de migration, puis vérification locale.

Le coût des branches Supabase étant refusé, aucun environnement Supabase distant supplémentaire n'est créé. Les outils disponibles dans cette session ne fournissent pas Docker et l'environnement ne peut pas joindre GitHub depuis le réseau local ; le rejeu complet des migrations avec Supabase CLI ne peut donc pas être exécuté ici. Les contrôles SQL en lecture seule sur le projet existant restent possibles, sans changement de données ni de schéma.



### Contrôles SQL complémentaires en lecture seule

Un contrôle SQL additionnel a retourné zéro pour chacun des indicateurs suivants au moment de l'exécution :

- Tables du schéma `public` sans RLS activée.
- Tables publiques avec RLS mais sans aucune politique associée.
- Table `storage.objects` sans RLS activée.
- Fonctions `SECURITY DEFINER` du schéma `public` exécutables par le rôle `anon`.
- Fonctions `SECURITY DEFINER` du schéma `public` exécutables par le rôle `authenticated`.

Ces résultats sont des contrôles structurels, pas des tests d'autorisation complets : ils ne prouvent pas qu'une politique ne comporte aucune faille logique, ni qu'un utilisateur ne peut pas accéder aux données d'un autre. Les tests fonctionnels négatifs restent indispensables.

## 8. Recontrôle du 27 décembre 2026 — permissions de table et Realtime

Un contrôle SQL en lecture seule a identifié un privilège excessif sur `public.moderation_appeals` :

- Le rôle `authenticated` possède actuellement les privilèges PostgreSQL `SELECT`, `INSERT`, `UPDATE`, `DELETE`, mais aussi `TRUNCATE`, `TRIGGER` et `REFERENCES`.
- La table est bien sous RLS et ses politiques sont limitées au rôle authentifié, avec une politique AAL2. Toutefois, RLS ne protège pas contre `TRUNCATE` : ce privilège contourne les politiques ligne par ligne.
- Le contrôle des ACL confirme que ces droits sont accordés directement au rôle `authenticated`. C'est un défaut de moindre privilège à traiter en priorité.

**Remédiation proposée, non appliquée :**

```sql
REVOKE TRUNCATE, TRIGGER, REFERENCES
ON TABLE public.moderation_appeals
FROM authenticated;
```

Cette instruction doit être intégrée à une migration versionnée, vérifiée sur un environnement de test gratuit et accompagnée de contrôles `has_table_privilege`. Elle n'a pas été exécutée : aucune modification du schéma ou des droits de production n'est autorisée dans le cadre de cet audit.

Le contrôle des publications Realtime a également confirmé les tables `messages`, `group_messages`, `lives` et `live_comments` dans `supabase_realtime`. Leur présence dans la publication n'est pas une preuve d'accès indu ; les autorisations doivent être testées avec deux comptes distincts et des abonnements Realtime réels avant validation.

Le compteur Supabase indique maintenant **61 migrations appliquées**, tandis que le dépôt ne suit que **7 fichiers** dans `supabase/migrations`. La dernière migration distante `20261227060854_fix_mfa_rls_permission_denied` n'est pas parmi ces 7 fichiers suivis. Le rapprochement du journal et la récupération des migrations manquantes sont donc un préalable bloquant à toute nouvelle migration, y compris le correctif d'ACL proposé ci-dessus.

Le dernier workflow CI de la PR #50 est terminé avec succès : audit npm exécuté, lint, TypeScript et build Next.js réussis. L'étape d'audit est configurée pour ne pas bloquer temporairement la CI ; les vulnérabilités npm déjà identifiées ne sont pas déclarées corrigées.


### Test de fumée des politiques avec un sujet synthétique

Une transaction strictement en lecture seule a simulé le rôle `authenticated` avec un UUID synthétique inexistant et un niveau AAL1. Les requêtes sur `messages`, `group_messages` et `moderation_appeals` ont chacune retourné zéro ligne visible.

Ce résultat confirme uniquement que ce sujet synthétique sans enregistrement n'obtient pas de lignes dans ces trois tables. Il ne constitue pas un test inter-comptes probant : aucun jeu de données appartenant à deux utilisateurs de test n'a été créé et aucun accès réel via l'API cliente n'a été exercé. Les tests négatifs avec deux comptes distincts restent à réaliser en environnement de test.

### Vérification élargie des privilèges élevés

Une requête SQL en lecture seule sur toutes les tables des schémas `public` et `storage` a recherché les privilèges `TRUNCATE`, `TRIGGER` et `REFERENCES` accordés à `anon`, `authenticated` ou `PUBLIC`.

**Résultat : un seul cas** a été retourné : `authenticated` sur `public.moderation_appeals`, avec ces trois privilèges. Aucun autre cas de cette catégorie n'a été trouvé dans les deux schémas au moment du contrôle. Cela renforce la priorité de l'issue #52 sans prouver l'absence de tout autre type de défaut de permission.

### Correctif ciblé des dépendances web — en cours de validation CI

L'audit du workflow a identifié les chaînes vulnérables suivantes :
- PostCSS transitif via Next.js, avec plusieurs avis de sécurité ;
- Terser transitif via la chaîne OpenNext.

Une surcharge npm compatible a été ajoutée dans `apps/web/package.json` sur la branche de la PR #50 : PostCSS `^8.5.35` et Terser `^5.51.4`. Ces versions sont postérieures aux versions corrigées annoncées dans les avis consultés (PostCSS 8.5.23 et Terser 5.51.3). Le contrôle npm audit a été renforcé au seuil `low` afin de refuser toute vulnérabilité restante, y compris modérée. Le résultat final de ce workflow doit être vérifié avant de considérer les dépendances comme corrigées.

Le lint signale également neuf avertissements non bloquants : huit usages de `<img>` et un export ESLint anonyme. Ils sont à traiter séparément, sans introduire de service d'optimisation d'images payant.

### Contrôle complémentaire du stockage Supabase

Le projet possède un seul bucket Storage recensé, `media`, configuré en **privé**. Les types MIME autorisés sont JPEG, PNG, WebP, GIF, MP4 et WebM, avec une limite de 50 Mio par fichier.

Les politiques actuellement observées sur `storage.objects` sont :
- lecture conditionnée par `private.can_read_media(name)` pour `anon` et `authenticated` ;
- insertion réservée aux utilisateurs authentifiés actifs, dans leur propre dossier, avec les sous-dossiers `posts`, `stories` ou `profiles` ;
- politique restrictive AAL2 pour les comptes ayant activé MFA.

Les contrôles structurels RLS précédents confirment RLS activé sur `storage.objects`. Cela ne remplace pas les tests réels de lecture inter-utilisateurs, d'URL signées et d'accès aux médias après blocage/suppression de compte. Ces scénarios restent à valider avec deux comptes de test.

Mise à jour de validation : le workflow web sur le commit `5c28afc` a exécuté avec succès l'étape `npm audit --audit-level=low` après application des surcharges PostCSS/Terser. Cela indique qu'aucun avis npm détecté au moment de cette exécution n'atteignait le niveau `low` ou supérieur. ESLint et TypeScript ont également réussi ; le build Next.js était encore en cours au dernier contrôle. La validation complète exige le résultat final réussi du build et un nouveau contrôle sur le commit final de la PR.

Validation finale de la CI sur le commit `5c28afc` : le job `web-quality-gates` est terminé avec succès, y compris l'audit npm au seuil `low`, ESLint, TypeScript et le build Next.js. Le lint conserve 9 avertissements (8 éléments `<img>`, 1 export anonyme), sans erreur. Le lockfile reste absent ; la reproductibilité n'est donc pas acquise.

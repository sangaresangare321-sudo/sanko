# Préparation du baseline Supabase — 28 décembre 2026

## État de l'historique

- Production : 76 versions de migration enregistrées.
- Dépôt `main` après réconciliation documentaire : 19 fichiers SQL.
- 15 versions correspondent exactement entre le dépôt et l'historique distant.
- 4 fichiers de `main` portent un horodatage différent de la version distante, mais le même nom fonctionnel : `add_post_reactions`, `fix_mfa_rls_permission_denied`, `fix_commentaires_insert_policy` et `add_user_preferences`.
- 57 migrations distantes n'ont toujours pas de source retrouvée.
- Une copie de `fix_posts_insert_policy` a aussi été retrouvée sur `fix/posts-insert-rls`, avec un horodatage différent de la version de production.
- Quatre migrations marquées « candidate only » existent sur `fix/security-closeout-free` ; elles ne sont pas dans l'historique de production.

Les correspondances par nom sont des pistes de récupération, pas une preuve d'identité exacte : l'API Supabase ne restitue pas les corps SQL des migrations. Ne pas renommer ou rejouer ces fichiers sans vérification du contenu et du schéma réel.

## Inventaire de production, lecture seule

Instantané consulté le 28 décembre 2026 sur le projet `nwukbnpbltriuzcjkkly` :

| Objet applicatif | Nombre |
|---|---:|
| Tables `public` + `private` | 36 |
| Vues | 1 |
| Fonctions | 52 |
| Fonctions SECURITY DEFINER | 29 |
| Politiques RLS | 143 |
| Déclencheurs applicatifs | 7 |
| Index | 80 |
| Contraintes | 122 |

Toutes les tables applicatives recensées dans `public` et `private` ont RLS activé. Cet inventaire ne constitue pas le dump SQL et ne remplace pas l'inspection des privilèges, des publications Realtime, des buckets Storage et des paramètres Auth.

## Procédure de capture préparée

Le workflow manuel `.github/workflows/export-supabase-baseline.yml` exporte :
- le schéma SQL de `public` et `private`, sans données ;
- les rôles personnalisés, dans un fichier séparé ;
- un artefact GitHub Actions conservé 14 jours.

### Pré-requis

Dans GitHub, ajouter le secret Actions `SUPABASE_DB_URL` contenant la chaîne de connexion PostgreSQL directe du projet de production. Ne jamais mettre cette valeur dans le dépôt, un commit, un log ou une conversation.

Puis lancer manuellement le workflow **Export Supabase production schema baseline** depuis Actions. Il ne lance ni `db push`, ni `migration repair`, ni commande DDL : il effectue uniquement des exports.

### Limites à traiter après l'export

La CLI Supabase exclut les schémas gérés tels que `auth`, `storage` et ceux des extensions du dump standard. Il faudra donc compléter le dossier de référence avec :
- les politiques RLS et permissions propres à Storage ;
- la configuration des buckets (sans données d'objets) ;
- les publications Realtime ;
- les paramètres Auth et fonctions Edge ;
- les extensions et privilèges par défaut pertinents.

Le dump n'inclut ni les données métier ni les rôles personnalisés par défaut ; le workflow capture séparément les rôles. Ne jamais restaurer ce dump sur la production pendant la phase de réconciliation.


## Vérification des 4 migrations candidates non enregistrées

Une vérification SQL en lecture seule du schéma de production confirme que les effets attendus de ces quatre candidats ne sont pas présents sous leur forme proposée :

- `20261227090000_revoke_moderation_appeal_ddl_privileges.sql` : les privilèges `TRUNCATE`, `REFERENCES` et `TRIGGER` sont encore accordés à `authenticated` sur `public.moderation_appeals`.
- `20261227090100_allow_owner_media_cleanup.sql` : la policy `media_delete_owner` n'existe pas dans `storage.objects`.
- `20261227090200_optimize_follows_rls_auth_uid.sql` : les trois policies `follows_*` utilisent encore `auth.uid()` directement, sans le wrapper `(select auth.uid())` proposé.
- `20261227090300_prevent_duplicate_open_deletion_requests.sql` : l'index partiel `account_deletion_requests_one_open_per_email_idx` n'existe pas.

Ces fichiers sont donc bien des propositions non appliquées, pas des migrations historiques à réintégrer automatiquement. Leur sécurité et leur adéquation fonctionnelle doivent être revues séparément.

## Étapes après capture

1. Vérifier que l'export couvre tous les objets applicatifs et comparer les politiques, vues, fonctions, triggers, index, contraintes et grants avec l'inventaire en lecture seule.
2. Restaurer le dump dans une base locale ou une branche de développement isolée.
3. Valider l'application, les permissions RLS, les fonctions et les flux Storage/Realtime.
4. Construire un baseline déclaratif ou une migration de référence documentée, avec un plan de restauration et de rollback.
5. Ne réconcilier l'historique des 76 versions qu'après validation du baseline et sauvegarde vérifiée.

**Aucune modification de schéma, donnée, politique ou historique de migration de production n'a été effectuée pour préparer ce dossier.**

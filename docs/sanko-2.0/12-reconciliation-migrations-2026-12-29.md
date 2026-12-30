# Écart de réconciliation des migrations Supabase — mise à jour du 30 décembre 2026

Projet Supabase : `nwukbnpbltriuzcjkkly` · région `eu-west-1` · PostgreSQL 17.

## État vérifié en lecture seule

- Versions de migrations enregistrées sur Supabase : **95**.
- Fichiers SQL présents dans `supabase/migrations` sur `main` : **38**.
- Fichiers dont la version et le nom correspondent exactement à l'historique distant : **38**.
- Migrations distantes sans fichier local de même version : **57**.
- Fichiers locaux dont la version n'existe pas dans l'historique distant : **0**.

Les migrations ajoutées et appliquées pendant les correctifs de sécurité des 29 et 30 décembre sont maintenant alignées exactement :
- `20261229082915_revoke_moderation_appeal_ddl_privileges.sql`
- `20261229083415_prevent_duplicate_open_deletion_requests.sql`
- `20261230111926_enforce_media_storage_quotas.sql`
- `20261230112812_rate_limit_account_deletion_requests.sql`
- `20261230113416_revoke_public_table_ddl_privileges.sql`
- `20261230115015_revoke_public_table_default_ddl_privileges.sql`
- `20261230115444_revoke_public_table_maintain_privileges.sql`
- `20261230120426_revoke_public_function_default_execute.sql`
- `20261230141811_enable_rls_private_media_usage.sql`
- `20261230144648_fix_anonymous_visible_profiles_rpc.sql`

Les versions des migrations récentes figurent dans l'historique Supabase. Cela ne résout pas les 57 sources manquantes antérieures.

**Conclusion : le dépôt ne permet toujours pas de reproduire l'historique complet de production.** Ne pas lancer `supabase db push`, `migration repair`, ni réappliquer en bloc des migrations à partir de noms seulement. Ne pas supprimer ou réécrire les versions distantes pour faire correspondre artificiellement Git et Supabase.

## 57 migrations distantes sans source locale de même version

```text
20261226083509_secure_profile_and_social_read_policies.sql
20261226083538_tighten_storage_profiles_and_social_permissions.sql
20261226083601_enforce_group_creator_and_clean_profile_policy.sql
20261226083736_respect_legacy_block_list_in_profile_visibility.sql
20261226083818_prevent_post_owner_transfer.sql
20261226083857_remove_unneeded_anonymous_and_ddl_privileges.sql
20261226083918_validate_social_interactions_against_visibility_and_blocks.sql
20261226083925_centralize_bidirectional_block_checks.sql
20261226084247_harden_social_ownership_and_media_uploads.sql
20261226084351_honor_unique_usernames_during_auth_signup.sql
20261226084407_persist_signup_profile_metadata_on_confirmation.sql
20261226084541_deduplicate_and_optimize_rls_policies.sql
20261226084726_restrict_follow_graph_and_index_relations.sql
20261226084831_limit_audit_log_access_and_finalize_indexes.sql
20261226085243_make_media_private_with_visibility_aware_reads.sql
20261226085539_restrict_media_upload_paths.sql
20261226085725_revoke_anonymous_storage_upload_privilege.sql
20261226085943_invalidate_deleted_accounts_and_block_stale_tokens.sql
20261226085954_block_updates_from_deleted_accounts.sql
20261226090049_restrict_storage_object_table_grants.sql
20261226102600_add_saved_posts_and_story_views.sql
20261226102924_expose_safe_visible_profiles_for_feed.sql
20261226103034_use_invoker_for_visible_profile_rpc.sql
20261226133029_add_live_streaming.sql
20261226133821_enable_lives_realtime.sql
20261226151046_create_founder_rewards_ledger.sql
20261226151324_add_secure_founder_wallet_snapshot.sql
20261226151648_expand_founder_revenue_streams.sql
20261226151713_harden_founder_wallet_access.sql
20261226152058_add_founder_payout_requests.sql
20261226152124_secure_founder_payout_rpc.sql
20261226154100_add_user_reports_and_private_data_deletion.sql
20261226154325_track_user_terms_acceptance.sql
20261226154359_add_content_reports_for_stories_and_live.sql
20261226154643_allow_reporting_private_messages.sql
20261226155112_secure_sanko_moderation_admin_access.sql
20261226155124_expose_safe_admin_flag_for_moderation_ui.sql
20261226155231_add_admin_moderation_for_post_reports.sql
20261226155422_create_secure_account_deletion_requests.sql
20261226155738_protect_sanko_terms_acceptance.sql
20261226171316_remove_legacy_permissive_rls_bypasses.sql
20261226171329_tighten_message_reads_and_story_ownership.sql
20261226171540_add_admin_post_hiding_and_moderation_audit.sql
20261226171638_isolate_moderation_definer_behind_invoker_rpc.sql
20261226171713_add_temporary_user_suspension_for_moderation.sql
20261226171735_protect_moderator_accounts_from_report_suspension.sql
20261226171824_remove_permissive_follow_policy_bypasses.sql
20261226210949_optional_public_profile_email.sql
20261226212722_create_secure_public_group_messages.sql
20261226212820_index_group_message_senders.sql
20261226214404_enable_realtime_for_private_messages.sql
20261226214820_use_invoker_for_public_profile_view.sql
20261226223808_create_moderation_appeals_with_rls.sql
20261226223824_expose_safe_moderator_check_for_appeals.sql
20261227172051_allow_users_to_update_own_post_reactions.sql
20261227172101_add_comment_reactions.sql
20261228063036_fix_posts_insert_policy.sql
```

## Fichiers locaux hors historique distant

Aucun. Les 38 fichiers locaux correspondent désormais tous à une version présente dans l'historique distant. Quatre fichiers dont les horodatages locaux étaient incorrects ont été renommés selon les versions réellement appliquées.

## Export de la structure de production

Le 30 décembre 2026, le workflow `Export Supabase production schema baseline` (run `52741793992`) a exporté en lecture seule les schémas `public,private` et les paramètres de rôles. L'artefact `sanko-production-schema-baseline` ne contient aucune donnée et expire le 13 janvier 2027. Les schémas gérés Supabase `auth` et `storage` ne sont pas inclus ; cet export n'est donc pas une sauvegarde complète ni une restauration complète.

## Plan de reprise sans risque

1. Récupérer les SQL originaux depuis les clones locaux des contributeurs, archives ou artefacts CI.
2. Comparer chaque source et son hash aux changements réellement présents dans la base.
3. Pour les sources introuvables, produire un baseline déclaratif de l'état courant, sans le présenter comme l'historique original.
4. Exporter et vérifier tables, colonnes, contraintes, index, fonctions, triggers, policies, grants, extensions, publications Realtime, buckets et fonctions Edge.
5. Rejouer le baseline sur PostgreSQL jetable et vérifier la parité avant de proposer une transition.
6. N'envisager une modification de l'historique distant qu'après sauvegarde vérifiée, revue et plan de retour arrière.

## Périmètre des corrections vérifiées les 29 et 30 décembre

- Le rôle `authenticated` ne possède plus `TRUNCATE`, `REFERENCES` ou `TRIGGER` sur `public.moderation_appeals`. Les droits CRUD restent présents. Test PostgreSQL 17 isolé réussi et privilèges vérifiés après application.
- L'index unique partiel `account_deletion_requests_one_open_per_email_idx` existe en production sur `lower(email)` pour les statuts `pending` et `reviewing`. Le test PostgreSQL 17 isolé vérifie le rejet des doublons ouverts et l'acceptation d'une demande terminée.
- Les privilèges `TRUNCATE`, `REFERENCES`, `TRIGGER` et `MAINTAIN` ont été retirés pour `anon` et `authenticated` sur toutes les tables publiques existantes. La requête globale de contrôle ne retourne aucune table.
- Les privilèges par défaut du rôle `postgres` ne donnent plus ces droits aux futures tables publiques ; le test transactionnel en production a confirmé que les droits CRUD restent disponibles.
- Les quotas médias et la limitation atomique des demandes publiques de suppression sont actifs en production et leurs tests PostgreSQL isolés passent.
- `private.media_usage` a RLS activé sans droit direct accordé à `anon` ou `authenticated`; le déclencheur de suivi de stockage reste actif.
- `public.get_visible_profiles()` s’exécute en `SECURITY DEFINER` avec `search_path` vide et conserve `private.can_view_profile`; le rôle `anon` peut appeler le RPC sans obtenir SELECT direct sur `public.profiles`. Le test PostgreSQL isolé et la vérification de production ont réussi.
- Les migrations de sécurité récentes ont des noms de fichiers alignés sur les versions distantes, notamment `20261230111926` (quotas médias), `20261230112812` (limitation des demandes de suppression), `20261230113416` (privilèges DDL), `20261230115015` (ACL par défaut du rôle postgres) et `20261230115444` (MAINTAIN).

La migration `20261230115015` retire aussi les privilèges DDL/maintenance des privilèges par défaut du rôle `postgres` pour les futures tables publiques. La migration `20261230120426` retire EXECUTE par défaut à `PUBLIC`, `anon` et `authenticated` pour les nouvelles fonctions publiques créées par `postgres`, tout en conservant l'accès `service_role`; une fonction temporaire créée puis annulée dans une transaction de production a confirmé ces droits. Les privilèges par défaut de `supabase_admin` restent à corriger avec un accès administrateur approprié : le rôle `postgres` du projet n'est pas membre de `supabase_admin` et PostgreSQL refuse la modification de ses ACL par défaut. En revanche, les privilèges TRUNCATE/REFERENCES/TRIGGER/MAINTAIN des rôles API ont été retirés de toutes les tables publiques existantes, puis vérifiés par une requête globale qui ne retourne plus aucune table.

Ces corrections ciblées ne rendent pas l'ensemble des 95 migrations reproductibles. Les autres changements SQL candidats des branches clôturées ne doivent pas être appliqués en bloc.

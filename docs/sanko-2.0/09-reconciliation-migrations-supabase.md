# Réconciliation des migrations Supabase SANKO

Date de constat : 27 décembre 2026. Projet : `nwukbnpbltriuzcjkkly` (eu-west-1).

## Résultat de l'inventaire

- Migrations déclarées appliquées par Supabase : **61**.
- Fichiers SQL présents dans `supabase/migrations` sur `main` : **7**.
- Versions distantes dont le fichier source est présent localement : **6**.
- Versions distantes dont le fichier source manque dans le dépôt : **55**.
- Fichiers locaux dont la version n'apparaît pas dans l'historique distant : **1**.

**Conclusion : dérive confirmée. Ne pas lancer `supabase db push`, `migration up`, ni une réparation de l'historique avant d'avoir récupéré et comparé les SQL manquants.** La liste de versions ne contient pas le corps SQL historique ; il ne faut pas reconstruire des migrations passées à partir de leur seul nom.

## Fichiers locaux hors historique distant

- `20261227060300_fix_mfa_rls_permission_denied.sql`

## Versions distantes sans fichier source local

- `20261226083509_secure_profile_and_social_read_policies.sql`
- `20261226083538_tighten_storage_profiles_and_social_permissions.sql`
- `20261226083601_enforce_group_creator_and_clean_profile_policy.sql`
- `20261226083736_respect_legacy_block_list_in_profile_visibility.sql`
- `20261226083818_prevent_post_owner_transfer.sql`
- `20261226083857_remove_unneeded_anonymous_and_ddl_privileges.sql`
- `20261226083918_validate_social_interactions_against_visibility_and_blocks.sql`
- `20261226083925_centralize_bidirectional_block_checks.sql`
- `20261226084247_harden_social_ownership_and_media_uploads.sql`
- `20261226084351_honor_unique_usernames_during_auth_signup.sql`
- `20261226084407_persist_signup_profile_metadata_on_confirmation.sql`
- `20261226084541_deduplicate_and_optimize_rls_policies.sql`
- `20261226084726_restrict_follow_graph_and_index_relations.sql`
- `20261226084831_limit_audit_log_access_and_finalize_indexes.sql`
- `20261226085243_make_media_private_with_visibility_aware_reads.sql`
- `20261226085539_restrict_media_upload_paths.sql`
- `20261226085725_revoke_anonymous_storage_upload_privilege.sql`
- `20261226085943_invalidate_deleted_accounts_and_block_stale_tokens.sql`
- `20261226085954_block_updates_from_deleted_accounts.sql`
- `20261226090049_restrict_storage_object_table_grants.sql`
- `20261226102600_add_saved_posts_and_story_views.sql`
- `20261226102924_expose_safe_visible_profiles_for_feed.sql`
- `20261226103034_use_invoker_for_visible_profile_rpc.sql`
- `20261226133029_add_live_streaming.sql`
- `20261226133821_enable_lives_realtime.sql`
- `20261226151046_create_founder_rewards_ledger.sql`
- `20261226151324_add_secure_founder_wallet_snapshot.sql`
- `20261226151648_expand_founder_revenue_streams.sql`
- `20261226151713_harden_founder_wallet_access.sql`
- `20261226152058_add_founder_payout_requests.sql`
- `20261226152124_secure_founder_payout_rpc.sql`
- `20261226154100_add_user_reports_and_private_data_deletion.sql`
- `20261226154325_track_user_terms_acceptance.sql`
- `20261226154359_add_content_reports_for_stories_and_live.sql`
- `20261226154643_allow_reporting_private_messages.sql`
- `20261226155112_secure_sanko_moderation_admin_access.sql`
- `20261226155124_expose_safe_admin_flag_for_moderation_ui.sql`
- `20261226155231_add_admin_moderation_for_post_reports.sql`
- `20261226155422_create_secure_account_deletion_requests.sql`
- `20261226155738_protect_sanko_terms_acceptance.sql`
- `20261226171316_remove_legacy_permissive_rls_bypasses.sql`
- `20261226171329_tighten_message_reads_and_story_ownership.sql`
- `20261226171540_add_admin_post_hiding_and_moderation_audit.sql`
- `20261226171638_isolate_moderation_definer_behind_invoker_rpc.sql`
- `20261226171713_add_temporary_user_suspension_for_moderation.sql`
- `20261226171735_protect_moderator_accounts_from_report_suspension.sql`
- `20261226171824_remove_permissive_follow_policy_bypasses.sql`
- `20261226210949_optional_public_profile_email.sql`
- `20261226212722_create_secure_public_group_messages.sql`
- `20261226212820_index_group_message_senders.sql`
- `20261226214404_enable_realtime_for_private_messages.sql`
- `20261226214820_use_invoker_for_public_profile_view.sql`
- `20261226223808_create_moderation_appeals_with_rls.sql`
- `20261226223824_expose_safe_moderator_check_for_appeals.sql`
- `20261227060854_fix_mfa_rls_permission_denied.sql`

## Historique distant complet

- `20261226083509` — `secure_profile_and_social_read_policies`
- `20261226083538` — `tighten_storage_profiles_and_social_permissions`
- `20261226083601` — `enforce_group_creator_and_clean_profile_policy`
- `20261226083736` — `respect_legacy_block_list_in_profile_visibility`
- `20261226083818` — `prevent_post_owner_transfer`
- `20261226083857` — `remove_unneeded_anonymous_and_ddl_privileges`
- `20261226083918` — `validate_social_interactions_against_visibility_and_blocks`
- `20261226083925` — `centralize_bidirectional_block_checks`
- `20261226084247` — `harden_social_ownership_and_media_uploads`
- `20261226084351` — `honor_unique_usernames_during_auth_signup`
- `20261226084407` — `persist_signup_profile_metadata_on_confirmation`
- `20261226084541` — `deduplicate_and_optimize_rls_policies`
- `20261226084726` — `restrict_follow_graph_and_index_relations`
- `20261226084831` — `limit_audit_log_access_and_finalize_indexes`
- `20261226085243` — `make_media_private_with_visibility_aware_reads`
- `20261226085539` — `restrict_media_upload_paths`
- `20261226085725` — `revoke_anonymous_storage_upload_privilege`
- `20261226085943` — `invalidate_deleted_accounts_and_block_stale_tokens`
- `20261226085954` — `block_updates_from_deleted_accounts`
- `20261226090049` — `restrict_storage_object_table_grants`
- `20261226102600` — `add_saved_posts_and_story_views`
- `20261226102924` — `expose_safe_visible_profiles_for_feed`
- `20261226103034` — `use_invoker_for_visible_profile_rpc`
- `20261226133029` — `add_live_streaming`
- `20261226133821` — `enable_lives_realtime`
- `20261226151046` — `create_founder_rewards_ledger`
- `20261226151324` — `add_secure_founder_wallet_snapshot`
- `20261226151648` — `expand_founder_revenue_streams`
- `20261226151713` — `harden_founder_wallet_access`
- `20261226152058` — `add_founder_payout_requests`
- `20261226152124` — `secure_founder_payout_rpc`
- `20261226154100` — `add_user_reports_and_private_data_deletion`
- `20261226154325` — `track_user_terms_acceptance`
- `20261226154359` — `add_content_reports_for_stories_and_live`
- `20261226154643` — `allow_reporting_private_messages`
- `20261226155112` — `secure_sanko_moderation_admin_access`
- `20261226155124` — `expose_safe_admin_flag_for_moderation_ui`
- `20261226155231` — `add_admin_moderation_for_post_reports`
- `20261226155422` — `create_secure_account_deletion_requests`
- `20261226155738` — `protect_sanko_terms_acceptance`
- `20261226171316` — `remove_legacy_permissive_rls_bypasses`
- `20261226171329` — `tighten_message_reads_and_story_ownership`
- `20261226171540` — `add_admin_post_hiding_and_moderation_audit`
- `20261226171638` — `isolate_moderation_definer_behind_invoker_rpc`
- `20261226171713` — `add_temporary_user_suspension_for_moderation`
- `20261226171735` — `protect_moderator_accounts_from_report_suspension`
- `20261226171824` — `remove_permissive_follow_policy_bypasses`
- `20261226210949` — `optional_public_profile_email`
- `20261226212722` — `create_secure_public_group_messages`
- `20261226212820` — `index_group_message_senders`
- `20261226214404` — `enable_realtime_for_private_messages`
- `20261226214820` — `use_invoker_for_public_profile_view`
- `20261226222054` — `tighten_security_definer_and_legacy_comments`
- `20261226222111` — `revoke_excess_public_api_table_grants`
- `20261226222340` — `enforce_aal2_for_mfa_enabled_users`
- `20261226222437` — `enforce_aal2_for_private_authenticated_tables`
- `20261226222534` — `enforce_mfa_in_definer_and_storage_paths`
- `20261226223808` — `create_moderation_appeals_with_rls`
- `20261226223824` — `expose_safe_moderator_check_for_appeals`
- `20261226225602` — `add_sanko_marketplace_listings`
- `20261227060854` — `fix_mfa_rls_permission_denied`

## Procédure de réconciliation sûre

1. Geler toute migration automatique vers la production.
2. Récupérer les SQL originaux depuis l'historique Git, les anciennes branches, les PR et les sauvegardes de livraison ; ne pas inventer les 55 fichiers manquants.
3. Comparer chaque fichier retrouvé à l'état réel du schéma (tables, fonctions, triggers, policies, grants, publications, extensions).
4. Identifier le statut du fichier local `20261227060300_fix_mfa_rls_permission_denied.sql` et du distant `20261227060854_fix_mfa_rls_permission_denied` : déterminer si ce sont deux versions du même correctif ou deux opérations distinctes.
5. Reconstituer un dossier d'archive versionné et une table de correspondance version/hash.
6. Rejouer la séquence complète sur une base isolée gratuite uniquement si un environnement réellement gratuit et jetable est disponible ; aucune branche Supabase payante ne doit être créée.
7. Faire valider les différences puis planifier une migration contrôlée, avec sauvegarde et procédure de retour arrière.

## État des sources

La liste distante donne les versions et les noms, pas les définitions SQL. Les 55 fichiers manquants ne peuvent donc pas être recréés fidèlement par cette opération. Ce document est un inventaire vérifiable, pas une fausse restauration des sources.


## Recherche complémentaire dans GitHub (27 décembre 2026)

Les branches et les PR historiques disponibles ont été inspectées, notamment les PR fusionnées #29, #34 et #45 ainsi que les PR de fonctionnalités #15 à #48.

- PR #29 contient les cinq sources MFA/AAL2 déjà présentes dans l'inventaire local et correspondant à l'historique distant.
- PR #34 contient la migration `20261226225602_add_sanko_marketplace_listings.sql`, déjà présente sur `main` et correspondant à l'historique distant.
- PR #45 contient `20261227060300_fix_mfa_rls_permission_denied.sql`, fichier local orphelin : son horodatage ne correspond pas à la version distante `20261227060854`. Son contenu est disponible dans la branche `fix/security-closeout-free` ; il ne prouve pas que le SQL de la version distante est identique.
- Cette recherche n'a pas retrouvé les 55 corps SQL manquants dans les PR/branches inspectées. Les sources ne sont donc pas restaurées et la réconciliation reste bloquée.

La recherche GitHub ne remplace pas une comparaison du schéma en production. Aucune migration n'a été exécutée ni réparée à la suite de cette inspection.


## Vérification supplémentaire de l'historique Git (27 décembre 2026)

Une recherche paginée de l'historique GitHub par chemin `supabase/migrations` a aussi été menée sur les branches historiques accessibles, notamment `feat/sanko-account-security`, `feat/sanko-videos-marketplace`, `fix/mfa-rls-permission-denied`, `feature/secure-media-upload-download` et `fix/security-closeout-free`.

- Les commits retrouvés correspondent aux migrations MFA/AAL2 déjà inventoriées, à la migration Marché déjà présente, au correctif MFA local orphelin et aux migrations candidates de sécurité de la PR #63.
- Aucune nouvelle source SQL correspondant aux 55 versions distantes absentes n'a été retrouvée dans ces historiques.
- Cette recherche réduit une piste de récupération, mais ne prouve pas que les sources n'existent pas dans les clones locaux d'anciens développeurs, les archives, les sauvegardes ou les artefacts CI.

**Décision inchangée :** aucune réparation de l'historique et aucune migration en production. La voie de secours reste l'export du schéma de production avec un outil compatible, puis la création d'une base de référence contrôlée après vérification de la couverture des objets. La documentation Supabase confirme que `db pull --declarative` ne met pas à jour l'historique des migrations, mais nécessite pg-delta activé et Docker ; il ne faut pas l'utiliser avec le moteur historique migra. Voir [référence CLI Supabase](https://supabase.com/docs/reference/cli/supabase-db-remote) et [comparaison pg-delta/migra](https://supabase.com/docs/guides/local-development/diff-engines).

# Réconciliation Supabase SANKO — état au 28 décembre 2026

Projet : `nwukbnpbltriuzcjkkly` (eu-west-1, PostgreSQL 17). Contrôles effectués en lecture seule.

## Résultat actualisé

- Historique Supabase : **76 migrations enregistrées**.
- Fichiers SQL suivis sur `main` : **19**.
- Versions dont le numéro correspond entre Git et Supabase : **15**.
- Versions distantes sans fichier SQL de même version : **61**.
- Parmi elles, **4** ont une source candidate locale portant le même nom fonctionnel mais un horodatage différent ; **57** n'ont pas de source retrouvée.
- Les **4** fichiers locaux dont la version n'existe pas à l'identique dans l'historique distant correspondent à ces 4 sources candidates à vérifier.

**Conclusion : l'historique n'est pas reproductible à partir du dépôt actuel.** Aucun `db push`, `migration repair`, `apply_migration` ou DDL de production ne doit être lancé pour tenter de le corriger.

## Versions distantes sans source locale correspondante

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
- `20261227172051_allow_users_to_update_own_post_reactions.sql`
- `20261227172101_add_comment_reactions.sql`
- `20261228063036_fix_posts_insert_policy.sql`

## Fichiers locaux hors historique distant

- `20261227000000_add_post_reactions.sql`
- `20261227060300_fix_mfa_rls_permission_denied.sql`
- `20261227172000_fix_commentaires_insert_policy.sql`
- `20261228143000_add_user_preferences.sql`

## Sources retrouvées avec horodatage différent

Les fichiers ci-dessous ont un nom fonctionnel correspondant à une migration distante, mais leur préfixe temporel diffère. Il s'agit de **sources candidates**, pas d'une preuve d'identité bit à bit : le corps SQL distant n'est pas consultable via la liste de migrations.

| Version en production | Source retrouvée | État |
|---|---|---|
| `20261227060854_fix_mfa_rls_permission_denied` | `20261227060300_fix_mfa_rls_permission_denied.sql` sur `main` et `fix/mfa-rls-permission-denied` | Même nom fonctionnel ; version différente |
| `20261227154635_add_post_reactions` | `20261227000000_add_post_reactions.sql` sur `main` | Même nom fonctionnel ; version différente |
| `20261227171334_fix_commentaires_insert_policy` | `20261227172000_fix_commentaires_insert_policy.sql` sur `main` | Même nom fonctionnel ; version différente |
| `20261228064746_add_user_preferences` | `20261228143000_add_user_preferences.sql` sur `main` | Même nom fonctionnel ; version différente |

Une autre copie candidate de `fix_posts_insert_policy` a été retrouvée sur `fix/posts-insert-rls` sous le nom `20261228120000_fix_posts_insert_policy.sql`, alors que la production enregistre `20261228063036`. Son contenu correspond à la policy connue, mais son horodatage diffère également.

Ne pas renommer ni réécrire ces fichiers avant vérification du SQL, des policies, de l'état de production et des commits/PR qui les ont appliqués.

## Pistes déjà examinées

- L'historique GitHub du chemin `supabase/migrations` a été inspecté.
- Les branches de sécurité, de fondation, de fonctionnalités et les PR antérieures ont été examinées, y compris la branche de préparation `fix/security-closeout-free`.
- Les 4 correspondances par nom fonctionnel ont été retrouvées, mais pas de preuve du contenu SQL exact enregistré dans Supabase.
- 4 migrations supplémentaires marquées explicitement « Candidate migration only » ont été trouvées sur `fix/security-closeout-free` (`20261227090000` à `20261227090300`). Elles ne figurent pas dans l'historique distant et ne doivent pas être appliquées sans revue séparée.
- La liste Supabase donne les versions et noms, pas les corps SQL ; reconstituer les fichiers à partir des seuls noms serait dangereux et non fidèle.

## Plan sûr de reprise

1. Récupérer les SQL originaux depuis les clones locaux des contributeurs, archives ou artefacts CI.
2. Pour chaque source retrouvée, comparer son contenu et son hash à l'état de production.
3. Pour les sources définitivement perdues, préparer un **baseline déclaratif de l'état courant**, sans prétendre restaurer l'historique ancien.
4. Exporter et vérifier tables, colonnes, contraintes, index, fonctions, triggers, policies, grants, extensions, publications Realtime, buckets et configuration des fonctions Edge.
5. Rejouer ce baseline dans un PostgreSQL local jetable, puis vérifier la parité avant de proposer une transition d'historique.
6. Ne modifier l'historique distant qu'après sauvegarde vérifiée et plan de retour arrière.

## Contrôles de sécurité complémentaires

Le contrôle Supabase courant signale encore la protection des mots de passe compromis désactivée. Le relevé antérieur indique que cette fonction nécessite un plan Pro ou supérieur ; aucune mise à niveau payante n'est engagée. Ne pas tenter de contourner la restriction.

## Limites

Le connecteur disponible fournit les métadonnées de migrations et les inventaires SQL, mais pas un export complet de type `pg_dump` ni une sauvegarde vérifiable. Ce document est un constat d'écart, pas une sauvegarde ni une restauration.

**Impact de cette mise à jour :** documentation uniquement. Aucune donnée, policy, fonction Edge, migration ou configuration de production n'a été modifiée.

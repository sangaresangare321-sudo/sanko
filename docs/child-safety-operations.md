# Procédure interne — sécurité des enfants et modération SANKO

Cette procédure accompagne la page publique `child-safety.html` et les formulaires de signalement. Elle doit être appliquée par la personne responsable de la sécurité de SANKO.

## Contact désigné

- Point de contact sécurité des enfants : SANKO Child Safety Contact
- Adresse : sangaresangare321@gmail.com
- Cette adresse doit être surveillée et rester accessible pour les notifications Google Play et les signalements urgents.

## File de signalements

Les signalements et demandes de suppression sont stockés dans les tables suivantes :
- `public.user_reports` : signalements de comptes.
- `public.content_reports` : commentaires et messages dans le client Next.js TWA ; la table accepte aussi les types `story` et `live_comment` pour les anciens clients/fonctions historiques, qui ne sont pas exposés dans la TWA actuelle.
- `public.signalements` : signalements de publications existants.
- `public.account_deletion_requests` : demandes externes de suppression de compte, avec statut et date de demande.

Les comptes ordinaires peuvent créer des signalements mais ne peuvent pas lire ces tables. La revue doit être effectuée avec un accès administrateur sécurisé au projet Supabase. Ne jamais exposer une clé de service dans l'application, dans le dépôt ou dans une conversation.

## Rythme et traitement

1. Consulter les nouvelles lignes de signalement chaque jour et traiter immédiatement les signalements urgents liés à la sécurité d'un enfant.
2. Examiner le compte et le contenu signalés sans télécharger, copier, republier ou transmettre de contenu CSAM.
3. En cas de violation, rendre le contenu inaccessible, suspendre ou supprimer le compte concerné et empêcher la récidive.
4. Pour un cas confirmé de CSAE/CSAM, préserver uniquement les informations minimales nécessaires de façon sécurisée et signaler le cas aux autorités compétentes conformément aux lois applicables, notamment à l'autorité régionale concernée et au NCMEC lorsque cela s'applique.
5. Consigner la décision et passer le statut du signalement à `reviewing`, `actioned` ou `dismissed` par un accès administrateur.
6. Répondre au membre lorsque cela est approprié, sans divulguer d'informations sensibles sur une enquête ou une victime.

## Mesures de sécurité

- Ne jamais demander à un membre d'envoyer une image ou vidéo suspecte en pièce jointe.
- Ne jamais partager ou conserver des copies inutiles de contenu illégal.
- Limiter l'accès aux signalements au personnel autorisé.
- Réexaminer régulièrement les règles, les moyens de signalement et les procédures de réponse.
- Avant la production, valider un mécanisme de filtrage efficace des contenus UGC interdits, notamment des contenus sexuels explicites et des médias mettant en danger des mineurs. La file de signalements actuelle est réactive ; elle ne remplace pas à elle seule un filtrage préalable lorsque celui-ci est requis par la politique Google Play.
- Garder le contact de sécurité actif et surveillé.

## Limite actuelle à lever avant la production

Le client Next.js TWA permet de signaler les profils, publications, commentaires et messages reçus ; le blocage se fait depuis le profil du membre. Les espaces Communautés et SANKO Marché sont temporairement désactivés. Les stories ne sont pas consultables et le Live n'est pas exposé dans cette version. La file Paramètres → Modération SANKO couvre uniquement les signalements de comptes, publications, commentaires et messages reçus ; les types story et live_comment restent historiques. Elle permet de consulter les signalements, de mettre à jour leur état, de masquer les contenus signalés et d'avertir ou suspendre un compte.

Les demandes externes de suppression sont enregistrées dans `public.account_deletion_requests` et visibles dans le cockpit administrateur SANKO, onglet « Demandes de suppression ». La lecture et la mise à jour sont protégées par les politiques RLS et l'accès administrateur avec MFA. Cette file suit le statut de la demande mais ne supprime pas automatiquement le compte. L'administrateur doit vérifier l'identité du demandeur, effectuer la suppression complète par la procédure sécurisée, puis marquer la demande comme traitée. L'Edge Function `delete-account` ne supprime que le compte de l'utilisateur authentifié ; il n'existe pas encore de fonction admin testée pour traiter une demande externe lorsque la personne ne peut plus se connecter. Aucune alerte automatique n'est envoyée : la file doit être consultée régulièrement. Attention : la suppression d’un compte ayant des actions de modération peut être bloquée par les clés étrangères de `private.moderation_actions` et `public.moderation_appeals.reviewed_by`. Ces tables sont actuellement vides, mais ce cas doit être corrigé et testé sur une base isolée avant de permettre la suppression d’un compte modérateur. Les demandes terminées doivent être supprimées ou anonymisées dès qu'elles ne sont plus nécessaires, sauf obligation légale ou prévention de fraude.

La revue des signalements doit être effectuée chaque jour et les signalements urgents traités immédiatement. Ne pas s'auto-certifier dans Play Console tant que cette procédure n'est pas réellement organisée et appliquée, que le nom d’une personne responsable n’est pas désigné, et que les contacts externes et la surveillance de la boîte SANKO n’ont pas été vérifiés.

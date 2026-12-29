# Procédure interne — sécurité des enfants et modération SANKO

Cette procédure accompagne la page publique `child-safety.html` et les formulaires de signalement. Elle doit être appliquée par la personne responsable de la sécurité de SANKO.

## Contact désigné

- **Responsable officiel de la sécurité des enfants : SANGARÉ AMARZ** (désignation confirmée personnellement par l’éditeur le 29 décembre 2026).
- Adresse : sangaresangare321@gmail.com
- Le responsable confirme accepter de surveiller régulièrement cette adresse et de traiter les notifications Google Play ainsi que les signalements urgents. La réception technique, les règles anti-spam, l'accès permanent et la procédure de relève doivent encore être testés et documentés ; cette déclaration d'engagement ne remplace pas ces contrôles.
- En Côte d’Ivoire, la PLCC de l’ANSSI est un contact de signalement des infractions cyber : `cybercrime@anssi.gouv.ci`, `+225 27 22 48 97 77`.
- Pour les images/vidéos de CSAM, le portail IWF Côte d’Ivoire est disponible : `https://report.iwf.org.uk/ci/`. Ces contacts externes ne remplacent pas la désignation du contact SANKO dans Play Console.

Le formulaire d’inscription demande une auto-déclaration d’âge minimum de 13 ans. La déclaration est transmise aux métadonnées Auth et contrôlée par un trigger PostgreSQL avant la création du compte. Les anciens comptes sans déclaration doivent confirmer leur âge au prochain accès ; la base refuse les opérations sociales actives tant que cette confirmation n’est pas présente. Il s’agit d’une barrière serveur fondée sur une auto-déclaration, pas d’une vérification d’identité ou d’une garantie absolue contre les déclarations mensongères ; aucune date de naissance ni pièce d’identité n’est collectée par ce contrôle.

## File de signalements

Les signalements et demandes de suppression sont stockés dans les tables suivantes :
- `public.user_reports` : signalements de comptes.
- `public.content_reports` : commentaires et messages dans le client Next.js TWA ; la table accepte aussi les types `story` et `live_comment` pour les anciens clients/fonctions historiques, qui ne sont pas exposés dans la TWA actuelle.
- `public.signalements` : signalements de publications existants.
- `public.account_deletion_requests` : demandes externes de suppression de compte, avec statut et date de demande.

Le formulaire de signalement propose un motif explicite « Exploitation sexuelle ou mise en danger d’un mineur (CSAE/CSAM) ». Ce motif contient les termes reconnus par le classement de priorité de la file admin. Les comptes ordinaires peuvent créer des signalements mais ne peuvent pas lire ces tables. La revue doit être effectuée avec un accès administrateur sécurisé au projet Supabase. Ne jamais exposer une clé de service dans l'application, dans le dépôt ou dans une conversation.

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

Les demandes externes de suppression sont enregistrées dans `public.account_deletion_requests` et visibles dans le cockpit administrateur SANKO, onglet « Demandes de suppression ». La lecture et la mise à jour sont protégées par les politiques RLS et l'accès administrateur avec MFA. Cette file suit le statut de la demande mais ne supprime pas automatiquement le compte. L'administrateur doit vérifier l'identité du demandeur, effectuer la suppression complète par la procédure sécurisée, puis marquer la demande comme traitée. L'Edge Function `delete-account` ne supprime que le compte de l'utilisateur authentifié ; il n'existe pas encore de fonction admin testée pour traiter une demande externe lorsque la personne ne peut plus se connecter. Aucune alerte automatique n'est envoyée : la file doit être consultée régulièrement. Les demandes terminées doivent être supprimées ou anonymisées dès qu'elles ne sont plus nécessaires, sauf obligation légale ou prévention de fraude. Les références d’audit vers un modérateur supprimé sont désormais anonymisées à `NULL` par la migration `20261229073051_preserve_moderation_audit_on_user_deletion.sql` : les événements de modération et les recours restent conservés, sans bloquer la suppression du compte. Le test isolé `supabase/tests/moderator_account_deletion.sql` vérifie ce comportement.

La revue des signalements doit être effectuée chaque jour et les signalements urgents traités immédiatement. Le responsable nominatif est désormais désigné : SANGARÉ AMARZ. Avant toute auto-certification dans Play Console, il reste nécessaire de tester la réception réelle de la boîte, de confirmer l'accès durable et les notifications, de formaliser une procédure de relève en cas d'indisponibilité et de vérifier les contacts externes. La personne désignée doit appliquer effectivement la revue quotidienne et l'escalade urgente décrites ci-dessus.


## Ressources externes de protection de l’enfant — Côte d’Ivoire
- **Danger ou besoin de protection d’un enfant :** Direction de la Protection de l’Enfant, Allo116, numéro vert gratuit **116**, disponible 24 h/24 et 7 j/7 ; portail officiel : https://www.allo116.ci/.
- **Images/vidéos suspectées d’abus sexuels sur mineur :** portail IWF dédié à la Côte d’Ivoire : https://report.iwf.org.uk/ci/. Ne pas télécharger, copier, transférer ni joindre le contenu suspect à un e-mail.
- **Plainte de cybercriminalité :** PLCC (rattachée à l’ANSSI) : +225 27 22 48 97 77 ou numéro vert 100. Référence institutionnelle : https://anssi.gouv.ci/. Vérifier les coordonnées sur le site officiel avant toute procédure.

Lors d’un signalement interne, restreindre immédiatement l’accès au contenu, conserver uniquement les métadonnées et journaux nécessaires (URL, identifiants, horodatage, référence de signalement), éviter toute duplication du fichier illicite, et escalader au responsable sécurité des enfants puis à l’autorité compétente selon la procédure validée.


## Désignation nominative du point de contact — action bloquante

**Désignation confirmée le 29 décembre 2026 : SANGARÉ AMARZ**, responsable officiel de la sécurité des enfants pour SANKO. L'intéressé a accepté la responsabilité et confirmé qu'il surveillera régulièrement `sangaresangare321@gmail.com`. Cette désignation répond à l'étape de nomination d'une personne physique. Elle ne prouve toutefois pas encore le fonctionnement technique de la boîte ni la mise en place effective de la procédure : tester l'envoi et la réception depuis une adresse externe, vérifier les dossiers spam/indésirables, confirmer l'accès durable du responsable, configurer des notifications et formaliser une relève en cas d'indisponibilité. Renseigner le nom complet et l'adresse dans les champs du point de contact de sécurité des enfants de Play Console. Ne pas déclarer la conformité opérationnelle avant ces vérifications et avant que la revue quotidienne et l'escalade urgente soient réellement appliquées.

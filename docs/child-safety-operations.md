# Procédure interne — sécurité des enfants et modération SANKO

Cette procédure accompagne la page publique `child-safety.html` et les formulaires de signalement. Elle doit être appliquée par la personne responsable de la sécurité de SANKO.

## Contact désigné

- Point de contact sécurité des enfants : personne physique à désigner par l’éditeur (le nom réel doit être renseigné dans Play Console ; ce libellé générique ne suffit pas).
- Adresse : sangaresangare321@gmail.com
- Cette adresse doit être surveillée et rester accessible pour les notifications Google Play et les signalements urgents.
- En Côte d’Ivoire, la PLCC de l’ANSSI est un contact de signalement des infractions cyber : `cybercrime@anssi.gouv.ci`, `+225 27 22 48 97 77`.
- Pour les images/vidéos de CSAM, le portail IWF Côte d’Ivoire est disponible : `https://report.iwf.org.uk/ci/`. Ces contacts externes ne remplacent pas la désignation du contact SANKO dans Play Console.

Le formulaire d’inscription demande une auto-déclaration d’âge minimum de 13 ans. Cette déclaration est une barrière d’interface, pas une vérification d’âge côté serveur ; aucune date de naissance n’est collectée par ce contrôle. Ne pas la présenter comme une vérification d’identité ou une garantie absolue contre les déclarations mensongères.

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

Le client Next.js TWA permet désormais de signaler les profils, publications, commentaires et messages reçus ; le blocage se fait depuis le profil du membre. Les stories ne sont pas actuellement consultables et le Live n'est pas exposé dans cette version. SANKO ne dispose pas encore d'alertes automatiques. La file intégrée dans Paramètres → Modération SANKO est réservée au compte administrateur autorisé. Elle couvre les demandes externes de suppression ainsi que les signalements de comptes, publications, commentaires et messages reçus dans le client Next.js TWA. Les types story et live_comment restent des capacités de modération historiques, non exposées dans la TWA actuelle. Elle permet de consulter les signalements et de mettre à jour leur état. La suppression effective du contenu, la suppression des données du compte et la suspension d'un compte doivent encore être réalisées séparément par un responsable autorisé, puis la demande ou le signalement peut être marqué comme terminé/traité. Il n'existe pas encore d'alertes automatiques : la revue doit être effectuée chaque jour et les signalements urgents traités immédiatement. Ne pas s'auto-certifier dans Play Console tant que cette procédure n'est pas réellement organisée et appliquée.

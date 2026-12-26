# État sécurité et modération SANKO

Dernière vérification : 26 décembre 2026.

## Protections vérifiées et déployées

- Les règles RLS des messages ont été nettoyées : lecture limitée aux participants et blocage bilatéral respecté à l'envoi comme à la lecture.
- Les règles d'insertion des publications, commentaires, stories et signalements vérifient l'identité du compte actif.
- Les règles permissives redondantes de plusieurs tables sociales ont été retirées. Le contrôle a confirmé qu'il ne reste pas de paire de politiques permissives sur une même table/action dans le schéma public.
- Les publications signalées peuvent être masquées du fil public par un RPC réservé aux modérateurs. Les champs de modération sont protégés contre les modifications ordinaires.
- Les stories, commentaires, commentaires de direct et messages disposent maintenant d'un masquage réservé aux modérateurs depuis la file des signalements. Le contenu masqué reste conservé pour la traçabilité ; les règles RLS l'excluent des lectures ordinaires.
- Les signalements peuvent être déclenchés depuis les stories, commentaires, commentaires de direct et messages. L'action de masquage met le signalement à l'état traité et ajoute une entrée au journal privé.
- Les comptes signalés peuvent être suspendus pendant sept jours par un modérateur. La suspension est appliquée dans le contrôle du compte actif et expire automatiquement. Les comptes de modérateurs sont protégés contre cette action.
- Les retraits et suspensions sont consignés dans une table d'audit privée.
- La file de modération explique que changer le statut d'un signalement ne réalise pas à lui seul une action sur le contenu ou le compte.
- Les workflows GitHub de protection et de publication Pages ont réussi pour la version vérifiée. Les fichiers publics ont été relus après déploiement.

## Limites restantes — ne pas annoncer une conformité totale

- Aucun système automatique fiable de détection des images/vidéos CSAM, nudité ou contenus dangereux n'a été installé ni testé. Le signalement et la modération humaine ne remplacent pas ce filtrage.
- Les actions de masquage sont désormais présentes dans le code et en base ; leur parcours complet reste à tester avec un compte modérateur réel sur navigateur et téléphone.
- La suspension temporaire de sept jours est disponible ; il n'existe pas encore de flux complet de suspension permanente, d'appel et de rétablissement manuel dans l'interface.
- Les alertes automatiques aux modérateurs et les engagements de délai de réponse ne sont pas configurés. La file doit être surveillée régulièrement par une personne responsable.
- La vérification en conditions réelles sur plusieurs appareils et navigateurs n'a pas été réalisée par ce contrôle.
- La protection Supabase contre les mots de passe compromis est encore désactivée et doit être activée dans les paramètres Auth du projet.
- Les règles de protection des enfants, le traitement des demandes de suppression et la procédure d'escalade légale doivent être opérés réellement par l'équipe, pas seulement publiés sur une page.

## Détection des médias — choix techniques à valider

Aucun fournisseur de détection de médias n'est encore connecté. Il ne faut donc pas annoncer que les images ou vidéos sont automatiquement analysées.

Pistes documentées :
- Microsoft PhotoDNA Cloud Service : gratuit pour les organisations qualifiées après validation, utile pour comparer les images aux empreintes connues de contenus d'exploitation. Le service Cloud décrit par Microsoft traite les images fixes, pas les vidéos ; ce n'est pas un détecteur universel de nudité.
- OpenAI CSAM Image Classifier : accès API gratuit pour les organisations approuvées ; analyse des images susceptibles de représenter du CSAM, y compris du contenu généré par IA. L'accès nécessite une approbation. C'est un service de modération distinct de l'assistant conversationnel SANKO.
- Google Video Intelligence : analyse le contenu explicite visuel d'une vidéo image par image, mais Google précise que la précision n'est pas garantie. Cette détection générique de contenu adulte ne remplace pas un dispositif dédié au CSAM et le service peut entraîner des coûts.

Avant toute intégration, le responsable doit autoriser le transfert des médias à un prestataire externe, valider les conditions de traitement et la conservation, obtenir les accès approuvés, définir la procédure d'escalade et de signalement aux autorités compétentes. Ne jamais utiliser de véritables images illégales pour les tests ; utiliser uniquement les environnements de test et contenus bénins fournis par les prestataires.

## Contrôles Supabase observés

- Aucun doublon de politiques RLS permissives par table et action n'a été détecté lors du dernier audit.
- Les seuls avertissements de sécurité observés sont la protection des mots de passe compromis désactivée et les tables privées sans politiques RLS explicites. Ces dernières sont intentionnellement privées et n'ont pas de politique d'accès direct ; les accès passent par les fonctions autorisées.
- Les fonctions RPC exposées pour les actions de modération sont des wrappers SECURITY INVOKER ; l'implémentation privilégiée reste dans le schéma privé et vérifie le rôle modérateur.

## Conditions avant lancement public à grande échelle

1. Ajouter et valider un filtrage automatique adapté des images/vidéos et un processus d'escalade CSAE/CSAM.
2. Tester en conditions réelles les actions de masquage stories, commentaires, commentaires de direct et messages, ainsi que le journal d'audit.
3. Activer la protection contre les mots de passe compromis.
4. Tester inscription, connexion, publication, blocage, signalement, suspension, suppression de compte, messages, Live et lecture vidéo sur de vrais appareils.
5. Finaliser les éléments Google Play, les Digital Asset Links et les tests fermés éventuellement exigés pour le compte développeur.

Ce document décrit les contrôles réellement observés ; il ne constitue pas une certification de sécurité ni une garantie d'acceptation par Google Play.


## Règles communautaires et recours — ajout du 26 décembre 2026

- Page publique `/standards` structurée en six catégories : violence et criminalité ; sécurité des personnes ; contenus haineux/choquants/sexuels ; intégrité et authenticité ; propriété intellectuelle ; demandes légales.
- Les conditions d'utilisation référencent explicitement les Standards. L'inscription demande leur lecture et acceptation en plus des conditions et de la politique de confidentialité.
- Un parcours membre `/appel-moderation` permet de déposer un recours et de consulter son état.
- Table `public.moderation_appeals` créée avec RLS : un membre ne peut créer et lire que ses propres recours ; les mises à jour sont réservées aux modérateurs vérifiés par `private.is_sanko_admin()` (MFA AAL2).
- Fonction `public.is_sanko_moderator()` exposée en SECURITY INVOKER pour que l'interface vérifie le rôle sans révéler les tables privées d'administration.
- Interface modérateur `/admin/recours` : prise en charge, confirmation ou annulation/modification d'une décision, avec note interne et horodatage.
- Limite : la réception des recours est opérationnelle côté base et application, mais la capacité de réponse dépend d'une équipe de modération qui consulte régulièrement la file. Aucun délai de traitement n'est promis.

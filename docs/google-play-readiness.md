# Préparation Google Play — SANKO

Dernière revue : 26 décembre 2026

Ce document est une liste de contrôle interne. Il ne constitue pas une approbation Google Play et ne remplace pas les déclarations à effectuer dans Play Console.

## Changements déjà préparés dans le dépôt

- Politique de confidentialité révisée et reliée depuis l'application.
- Page publique de demande de suppression de compte : `delete-account.html`, avec formulaire web relié à une fonction serveur et une file privée de traitement.
- La page externe de demande de suppression existe. Le parcours de paramètres Next.js ajoute un lien visible vers cette page externe ; l'ancien client statique conserve aussi une commande de suppression intégrée. Les demandes externes sont enregistrées et doivent être vérifiées puis traitées par un responsable.
- Fonction serveur de suppression renforcée pour retirer également les données du portefeuille privé, les demandes de retrait, les vues de stories, les favoris et les données Live. La fonction reste à valider de bout en bout avec un compte de test.
- Acceptation explicite des Conditions d'utilisation et des Règles de la communauté ajoutée à l'inscription ; les anciens comptes doivent accepter la version actuelle avant d'entrer dans l'application.
- Page publique de normes de sécurité des enfants avec interdiction CSAE/CSAM et point de contact dédié.
- Le client Next.js TWA permet de signaler les profils, publications, commentaires et messages reçus ; le blocage est accessible depuis le profil du membre. Les stories ne sont pas actuellement consultables et les fonctions Live ne sont pas exposées dans cette version.
- Conditions d'utilisation mises à jour avec les règles de conduite et les moyens de signalement/blocage existants.
- Package Android déclaré dans les workflows : `io.github.sangaresangare321_sudo.sanko`. Le domaine TWA des workflows a été corrigé dans la branche de conformité pour pointer vers l'origine de production vérifiée `sanko.sangaresangare321-sudo.workers.dev` ; un nouvel AAB doit être généré après intégration de cette correction.
- Le fichier `.well-known/assetlinks.json` du dépôt contient encore une empreinte de remplacement et n'est pas servi à la racine de l'origine TWA. La liaison Android n'est donc pas validée.
- Workflows Android configurés avec Bubblewrap 1.27.0, Android SDK Platform 36 et Build Tools 36.1.0. La version publiée de Bubblewrap 1.27.0 génère un targetSdkVersion 36 ; un AAB signé précédent a déjà confirmé le package ID, targetSdkVersion 36 et les signatures APK/AAB. Le build final après les derniers changements est en cours.

## Bloqueurs avant toute soumission en production

0. **Identité de l'éditeur et cohérence juridique**
   - Les pages légales identifient désormais SANKO et l'adresse de contact, sans champs de remplacement visibles.
   - Le nom légal exact de la personne ou de l'entité qui publiera l'application, son adresse professionnelle/postale et le nom du compte développeur Google Play doivent encore être confirmés et harmonisés. Ne pas inventer ces informations.
   - La politique publique et les conditions doivent être relues par l'éditeur avant publication définitive.


1. **Signature Android et Digital Asset Links**
   - Le fichier `.well-known/assetlinks.json` contient encore une empreinte SHA-256 de remplacement.
   - Vérification publique effectuée après publication : `https://sangaresangare321-sudo.github.io/.well-known/assetlinks.json` renvoie 404 ; le chemin sous `/sanko/.well-known/` renvoie également 404. Le GitHub Pages de projet ne contrôle pas la racine de l'origine.
   - Il faut un hébergement contrôlant le chemin `/.well-known/assetlinks.json` sur la même origine que l'application, puis y publier l'empreinte SHA-256 du certificat de signature réellement utilisé par l'application distribuée via Google Play.
   - Si Play App Signing est activé, utiliser le SHA-256 du **certificat de clé de signature de l'application** dans Play Console → Intégrité de l'application → Certificat de clé de signature. Le fichier `assetlinks-upload-key.json` généré par le workflow utilise la clé d'envoi et ne doit pas être copié en production si Play App Signing utilise une clé différente.
   - Après réception du SHA-256 App Signing, créer `apps/web/public/.well-known/assetlinks.json` et le servir à la racine de `https://sanko.sangaresangare321-sudo.workers.dev/` ; le fichier `.well-known` de GitHub Pages ne remplace pas ce chemin.
   - Les secrets de signature restent dans GitHub Actions Secrets. Ne jamais les publier dans le dépôt ou dans un chat.

2. **Génération et validation de l'AAB**
   - Le workflow Android AAB a échoué une première fois parce que Bubblewrap ne reconnaissait pas la racine du SDK Android ; le correctif a été appliqué.
   - Le build final a réussi : package `io.github.sangaresangare321_sudo.sanko`, versionCode `21`, versionName `1.0.0`, `targetSdkVersion 36`, APK signé vérifié par apksigner (v2/v3) et bundle AAB signé vérifié par jarsigner.
   - Artefact GitHub Actions `sanko-aab` : run `51971849822`. L'archive contient l'AAB, l'APK de test et le fichier assetlinks généré. L'artefact expire le 26 mars 2027.
   - Générer l'AAB signé, vérifier le package ID, le versionCode, le targetSdkVersion 36 et installer la version de test sur de vrais appareils Android.
   - Lancer Bubblewrap/TWA validation et vérifier le plein écran, les liens externes, le retour Android, l'authentification, les médias, les signalements, le blocage et les pages légales. Le Live n'est pas exposé dans la TWA actuelle.

3. **Suppression des données**
   - La page externe et le formulaire sont publiés ; la fonction serveur de réception est ACTIVE. Les demandes sont enregistrées dans une table protégée par RLS et apparaissent dans la file privée de modération.
   - La file apparaît dans la console de modération privée. Le traitement final reste manuel après vérification de l'identité.
   - Le chemin de suppression intégré et la fonction serveur doivent être testés de bout en bout sur un compte de test, avec contrôle de toutes les tables, médias, messages, commentaires, stories, Lives et données liées. Une migration ajoute désormais la suppression de `private.app_error_events` et l’anonymisation de `private.feature_flags.updated_by` ; le contrat SQL correspondant passe sur PostgreSQL 17 isolé.
   - Les clés étrangères de `auth.users` prévoient la suppression en cascade ou la mise à NULL pour les messages de groupe, réactions, annonces, préférences, recours et signalements. Les actions de modération privées sont conservées avec une FK restrictive : la suppression d’un compte administrateur ayant des actions de modération nécessite une procédure distincte et ne doit pas être testée sur le compte fondateur.
   - Le traitement final des demandes externes reste manuel après vérification de l'identité ; ne marquer une demande comme terminée qu'après suppression réelle des données.
   - Ne pas tester la suppression sur le compte fondateur ou sur un compte réel sans autorisation explicite.

4. **Contenus générés par les utilisateurs et sécurité des enfants**
   - Les Conditions, l'acceptation des règles et la page publique de sécurité des enfants sont en place.
   - Le signalement des profils, publications, commentaires et messages reçus est ajouté dans le client Next.js TWA ; le blocage est accessible depuis le profil du membre. Les stories et Live ne sont pas exposés dans cette version.
   - Le contact public actuel est une adresse de rôle (« SANKO Child Safety Contact »), pas le nom d'une personne identifiée. Google demande un point de contact humain désigné, joignable et capable de parler des pratiques CSAM : le nom réel du responsable doit être confirmé et publié avant auto-certification.
   - Les signalements sont enregistrés dans des tables protégées par RLS et non lisibles par les comptes ordinaires.
   - Une file de modération intégrée, réservée au compte administrateur autorisé, couvre les signalements de comptes, publications, commentaires et messages du client TWA, ainsi que les demandes externes de suppression. La base conserve aussi les types story/live_comment pour les anciennes fonctions web, non exposées dans la TWA actuelle.
   - La suppression/suspension effective d'un contenu ou d'un compte reste une décision humaine ; il n'y a pas encore d'alertes automatiques.
   - **Risque restant important :** aucun filtre automatique de prépublication des contenus textuels et médias n'a été validé. Google exige une modération UGC robuste et, lorsque du contenu sexuel accessoire est admis, un filtrage par défaut et des restrictions adaptées aux mineurs. SANKO interdit tout contenu sexuel explicite ; avant la production, il faut vérifier qu'aucun contenu interdit ne peut être diffusé sans contrôle efficace et que les signalements sont surveillés et traités sans délai.
   - Appliquer la procédure quotidienne documentée dans `docs/child-safety-operations.md`. Une procédure écrite ne suffit pas : un responsable doit réellement consulter la file chaque jour et pouvoir agir rapidement sur les signalements urgents.

5. **Paiements et monétisation**
   - Les abonnements numériques, cadeaux virtuels, monnaies virtuelles et fonctions Premium vendus dans l'application Android doivent utiliser Google Play Billing, sauf exception officielle applicable.
   - Ne pas activer de paiement numérique externe dans la version distribuée sur Google Play sans vérifier l'exception autorisée. Les intégrations de paiement physiques ou de services réels doivent être séparées.
6. **Déclarations Play Console**
   - Utiliser `docs/google-play-data-safety.md` comme inventaire de départ, puis remplir le formulaire Sécurité des données à partir des données réellement traitées par l'AAB final et ses SDK/prestataires. Le client Next.js audité transmet des diagnostics techniques pour les sessions connectées et ne montre aucun appel GPS ou `getUserMedia`. Les workflows Android incluent désormais un contrôle bloquant `aapt dump permissions` pour GPS, caméra et microphone ; exécuter le build final et archiver `apk-permissions-check.txt` avant de remplir les permissions dans Play Console. Le client statique historique a des fonctions caméra/microphone, distinctes de la TWA Next.js.
   - Déclarer correctement le public cible, la classification du contenu, les annonces (si elles sont ajoutées), les permissions et les identifiants de connexion destinés aux examinateurs.
   - La fonction Supabase `live-token` est ACTIVE et importe le SDK serveur LiveKit, mais aucun appel client Next.js n'a été trouvé. Confirmer si elle est configurée et utilisée par l'AAB final ; sinon, envisager de la désactiver avant publication afin d'éviter une surface fonctionnelle non documentée.
   - Renseigner l'URL de confidentialité (https://sangaresangare321-sudo.github.io/sanko/privacy.html) et l'URL externe de suppression du compte (https://sangaresangare321-sudo.github.io/sanko/delete-account.html).
   - Préparer une fiche Play Store exacte : nom, description, captures d'écran réelles, icône, coordonnées et accès de démonstration.

7. **Tests de compte développeur**
   - Si le compte Play Console est un compte personnel créé après le 13 novembre 2023, Google exige un test fermé avec au moins 12 testeurs inscrits en continu pendant 14 jours avant de demander l'accès à la production.
   - Vérifier la règle applicable au type et à la date de création du compte du propriétaire Play Console.

## Ne pas soumettre tant que

- l'empreinte Digital Asset Links n'est pas remplacée et vérifiée ;
- un AAB signé avec le bon package et API cible n'a pas été construit et contrôlé ;
- le rapport de pré-lancement et les tests réels n'ont pas été examinés ;
- la suppression des données et la modération n'ont pas été vérifiées de bout en bout ;
- les formulaires Play Console ne correspondent pas exactement au comportement réel de SANKO.

## Références officielles

- https://support.google.com/googleplay/android-developer/answer/11926878
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/10787469
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/9859455

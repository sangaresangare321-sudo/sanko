# Préparation du formulaire Sécurité des données — SANKO

Ce document est un inventaire de préparation, pas une déclaration à copier aveuglément. Les réponses finales dans Play Console doivent correspondre exactement à la version AAB effectivement envoyée et aux SDK/prestataires qui y sont actifs.

## Données identifiées dans la version web principale

| Donnée / catégorie Play | Utilisation identifiée | À déclarer / point de contrôle |
|---|---|---|
| Adresse e-mail | Création et connexion du compte, support et demandes de suppression | Informations personnelles — e-mail |
| Nom et prénom | Profil membre | Informations personnelles — nom |
| Numéro de téléphone | Profil, fourni par le membre | Informations personnelles — numéro de téléphone |
| Identifiant de compte | Identifiant Supabase associé au profil et aux contenus | Informations personnelles — identifiants utilisateur |
| Données techniques de connexion | Adresse IP, navigateur/appareil, horodatages et journaux techniques susceptibles d'être traités par l'hébergement et Supabase pour acheminer les requêtes, sécuriser le service et prévenir les abus | Déterminer les catégories exactes du formulaire selon l'AAB et les prestataires ; ne pas confondre avec une collecte de GPS |
| Âge, date de naissance si fournie et genre | Champs de profil et contrôle d'âge minimum 13 ans ; une date de naissance locale peut être transférée au profil | Informations personnelles — autres informations personnelles ; confirmer la catégorie exacte du formulaire |
| Photos et vidéos | Photo de profil, publications et médias choisis par l'utilisateur | Photos et vidéos |
| Messages | Conversations privées et messages publiés par les utilisateurs | Messages — autres messages intégrés à l'application |
| Commentaires et publications | Contenus UGC, commentaires, réactions et interactions | Activité dans l'application — interactions ; contenus générés par l'utilisateur |
| Signalements et blocages | Sécurité, modération et prévention des abus | Activité dans l'application — autres actions ; vérifier les choix proposés dans le formulaire |
| Détails des signalements | Identifiant du contenu, compte concerné, motif, détails facultatifs et aperçu du contenu consulté par les modérateurs autorisés | Données d'activité / contenu utilisateur ; préciser que l'accès sert uniquement à l'examen et au traitement des signalements |
| Demande de suppression | E-mail, nom d'utilisateur et précisions facultatives envoyés sur la page externe | Traité par SANKO via Supabase ; décrire dans la politique de confidentialité |

## Prestataires et transferts

- Supabase : authentification, base de données, stockage des médias, signalisation Realtime, demandes de suppression et diagnostics techniques. Projet configuré dans la région UE/Irlande.
- Cloudflare Workers : hébergement et diffusion de l'application web ; peut traiter les données réseau nécessaires aux requêtes et à la sécurité.
- GitHub Pages : hébergement des pages publiques de confidentialité, sécurité des enfants et demande de suppression ; peut traiter les métadonnées réseau de consultation de ces pages. Évaluer ces traitements dans la déclaration Data safety selon les règles Google applicables aux prestataires de service.
- Client Android/TWA prévu par les workflows : l'AAB est configuré pour ouvrir l'application Next.js dans `apps/web`. Aucun appel à `getUserMedia`, à l'API GPS ou à une fonction Live n'a été trouvé dans ce client. Les médias sont choisis par l'utilisateur via les formulaires de sélection de fichiers et stockés dans Supabase.
- Niveau d'API Android : pour les nouvelles applications et mises à jour soumises depuis le 31 août 2026, Google Play exige Android 16 / API 36 ou supérieur. Les workflows de build vérifient désormais `targetSdkVersion:'36'` dans le manifeste APK et utilisent un `versionCode` fondé sur l'identifiant de run GitHub, commun aux deux workflows. Cela doit encore être confirmé sur l'AAB final réellement généré ; comparer également le `versionCode` avec le dernier code déjà accepté dans Play Console.
- Le client Next.js TWA actuel n'expose pas les salons publics de groupe ni la lecture des stories ; ne pas déclarer ces flux comme actifs dans le formulaire Data safety de l'AAB actuel. Les fonctions Stories/groupes/Live appartiennent au client web statique historique et ne doivent être incluses que si elles sont réellement distribuées dans la version Play.
- Client web statique historique : `index.html` utilise `getUserMedia` après une action de l'utilisateur pour la capture et le Live. Le Live historique utilise WebRTC pair-à-pair avec Supabase Realtime comme signalisation ; les participants peuvent voir l'adresse IP des autres participants selon le réseau.
- LiveKit : la fonction Edge Supabase `live-token` est ACTIVE et importe `livekit-server-sdk`. Aucun appel à cette fonction n'a été trouvé dans le client Next.js audité. Vérifier si les secrets LiveKit sont configurés et si l'AAB final peut atteindre cette fonction. Ne pas déclarer LiveKit comme prestataire de la version Play sans confirmer son utilisation ; si le service est utilisé, déclarer le partage et les données correspondantes.
- Aucun SDK publicitaire ni intégration de paiement numérique n'a été identifié dans la version principale inspectée. Vérifier le contenu réel de l'AAB et tous les SDK avant de répondre « non » aux questions sur les annonces et les achats.

## Autres points de collecte et permissions

- Géolocalisation : aucun appel à `navigator.geolocation`, aucune collecte de latitude/longitude ni SDK GPS n'a été trouvé dans le client Next.js audité. La ville du profil est une information saisie volontairement. Les workflows de build Android incluent désormais un contrôle `aapt dump permissions` qui échoue si l'APK demande GPS, caméra ou microphone ; il faut exécuter le build final et conserver son artefact de permissions avant de répondre définitivement dans Play Console.
- Diagnostics : la version Next.js peut transmettre à Supabase, pour les sessions connectées, la route, le message d'erreur, la date et l'identifiant du compte. À classer dans les catégories de diagnostic/performances appropriées proposées par le formulaire.
- Caméra/microphone : aucun appel direct à `getUserMedia` n'a été trouvé dans `apps/web`. Le client statique historique demande ces accès pour la capture/Live, mais cela ne doit pas être automatiquement reporté dans la déclaration de l'AAB Next.js. Vérifier le manifeste et l'AAB réellement envoyé.
- Publicité/analytique : aucun SDK publicitaire ni SDK d'analytics n'a été identifié dans le code audité. Le panneau de consentement ne charge pas de SDK facultatif.

## Contrôles avant de remplir Play Console

1. Refaire l'inventaire des données de l'AAB final, y compris les bibliothèques natives, les SDK et les fonctions activées.
2. Vérifier chaque donnée collectée ou partagée, sa finalité, si elle est obligatoire ou facultative, et si elle est chiffrée en transit.
3. Déclarer le partage avec les prestataires techniques conformément à leur rôle et aux exigences de Google.
4. Renseigner la politique de confidentialité publique : `https://sangaresangare321-sudo.github.io/sanko/privacy.html`.
5. Renseigner la page de demande de suppression : `https://sangaresangare321-sudo.github.io/sanko/delete-account.html`.
6. Indiquer que les membres peuvent demander la suppression dans l'application et via la page web. Les demandes externes sont vérifiées et traitées par un responsable ; les données sont supprimées, sous réserve des exceptions légales expliquées dans la politique.
7. Ne pas déclarer que les données ne sont pas partagées ou que l'application ne collecte rien : ces réponses seraient inexactes.

## Public et contenu

- Âge minimum déclaré dans les Conditions : 13 ans.
- Ne pas sélectionner de tranche d'âge inférieure à 13 ans si l'application n'est pas conçue pour les enfants.
- Déclarer honnêtement les contenus créés par les utilisateurs, les interactions sociales, les messages privés et les photos/vidéos réellement actifs dans l'AAB. Ne pas déclarer Stories, groupes publics ou Live pour la TWA actuelle, sauf si le manifeste et le client distribués les réintroduisent.
- Déclarer la présence de publicités seulement si des annonces sont réellement intégrées à la version soumise.
- Déclarer les achats et abonnements seulement selon le fonctionnement effectivement livré ; les flux de revenus encore planifiés ne sont pas des fonctionnalités actives.

## Références officielles

- Sécurité des données : https://support.google.com/googleplay/android-developer/answer/10787469
- Données utilisateur et confidentialité : https://support.google.com/googleplay/android-developer/answer/10144311
- Public cible et contenu : https://support.google.com/googleplay/android-developer/answer/9867159
- Préparation de l'application pour examen : https://support.google.com/googleplay/android-developer/answer/9859455

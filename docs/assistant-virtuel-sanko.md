# SANKO AI — Assistant virtuel local

## Décision produit
Première version sans fournisseur d'IA externe, sans clé API et sans frais d'API. Il s'agit d'un assistant guidé, déterministe et local, pas d'un modèle génératif. Il ne doit jamais prétendre comprendre librement une demande ni inventer une réponse.

## Fonctions du MVP
- Centre d'aide interactif alimenté par une FAQ validée sur les fonctions réellement disponibles dans SANKO.
- Parcours guidés : créer une publication, gérer son profil, utiliser les paramètres, signaler un contenu et bloquer un compte.
- Modèles de textes réutilisables pour biographies, publications, annonces et messages de bienvenue.
- Aide à la rédaction par modèles et champs guidés ; aucune génération libre n'est promise.
- Compréhension guidée des questions en français, anglais, espagnol et portugais, avec détection heuristique de la langue et réponses localisées. Cette couverture est limitée à la FAQ et aux mots-clés prévus ; elle ne constitue pas une compréhension universelle de toutes les langues.
- Recherche par mots-clés dans la FAQ et propositions de questions associées.
- Lecture vocale facultative des réponses via la synthèse vocale disponible dans le navigateur ou l'appareil ; démarrage uniquement après action de l'utilisateur, avec commande d'arrêt.
- La langue de lecture suit la langue active de l'application (français, anglais, espagnol ou portugais) lorsque la voix correspondante est disponible.
- Bouton pour contacter le support lorsqu'aucune réponse fiable n'est trouvée.

## Limites explicites
- Pas de conversation libre comparable à ChatGPT.
- Pas de traduction libre de n'importe quel texte ; les traductions portent uniquement sur les contenus de l'aide et les modèles validés.
- Pas de recherche intelligente personnalisée ni d'analyse automatique des publications.
- Pas d'accès aux messages privés, aux données personnelles ou aux secrets.
- Pas d'action à la place du membre : l'assistant ne publie pas, n'envoie pas de message, ne suit personne et n'effectue aucun paiement.

## Principes de sécurité et confidentialité
- Fonctionnement local côté client pour la FAQ et les modèles statiques ; aucune transmission de texte saisi à un fournisseur d'IA externe.
- La lecture vocale s'appuie sur la synthèse vocale du navigateur ou de l'appareil ; la disponibilité et le traitement des voix dépendent du système. Aucun service vocal SANKO n'est appelé.
- Pas de reconnaissance vocale intégrée dans cette version : la dictée par microphone n'est pas activée afin de ne pas transmettre l'audio à un service de reconnaissance sans choix et information supplémentaires.
- Ne jamais demander, afficher ou enregistrer un mot de passe, une clé privée, un jeton ou un secret.
- Ne jamais afficher à un membre les données ou conversations d'un autre.
- N'exposer que des instructions validées et correspondant aux fonctions réellement présentes dans la version de l'application.
- Ajouter un message clair lorsque la demande n'est pas comprise et proposer l'aide humaine.
- Prévoir un moyen de signaler une réponse incorrecte.

## Architecture proposée
- Interface accessible depuis la navigation principale et les écrans d'aide.
- Base de connaissances versionnée dans les fichiers publics de l'application, structurée par sujet, langue, mots-clés et étapes.
- Moteur de recherche local simple (normalisation des accents et recherche par mots-clés), sans appel réseau.
- Modèles de contenu statiques et localisés ; l'utilisateur garde le contrôle et valide toute copie.
- Aucune Edge Function, aucun secret fournisseur et aucun accès direct à Supabase nécessaires pour le MVP.
- L'historique des recherches peut rester en mémoire de session ; ne pas conserver de texte personnel sans nécessité et consentement.

## Déploiement progressif
1. Vérifier les fonctions existantes et rédiger une FAQ exacte, sans documenter des fonctions non disponibles.
2. Construire l'interface de l'assistant et les parcours guidés, avec état vide et réponse « Je n'ai pas trouvé ».
3. Ajouter une lecture vocale facultative, une commande d'arrêt et le suivi de la langue active.
4. Ajouter les traductions relues en français, anglais, espagnol et portugais.
5. Tester recherche, accessibilité, affichage mobile, mode sombre, langues et absence d'appels réseau.
6. Ajouter ensuite des fiches d'aide à mesure que les fonctions sociales sont réellement livrées.

## Évolutions éventuelles
Un modèle local embarqué pourrait être étudié plus tard, mais il exige une analyse de taille, performances, compatibilité Android/iOS, consommation batterie et qualité linguistique. Il n'est pas inclus dans ce MVP et ne doit pas être promis avant validation.

## État au 26 décembre 2026
- Interface de SANKO AI ajoutée au menu principal dans `index.html`.
- FAQ locale déterministe avec neuf familles de questions et réponse de repli honnête.
- Normalisation Unicode des accents et caractères corrigée.
- Détection heuristique des langues et réponses FAQ localisées ajoutées pour français, anglais, espagnol et portugais.
- La voix essaie de sélectionner une voix système correspondant à la langue détectée ; si aucune n'est installée, le navigateur utilise son comportement de repli.
- Lecture vocale facultative ajoutée avec boutons Écouter et Arrêter ; la langue de la réponse suit la langue détectée et la voix disponible sur l'appareil.
- Messages d'état de la lecture vocale localisés en français, anglais, espagnol et portugais.
- Libellés de l'assistant et des commandes vocales ajoutés au dictionnaire de traduction FR/EN/ES/PT.
- Cache PWA incrémenté pour actualiser les fichiers.
- Les fichiers ont été enregistrés dans GitHub. Les contrôles CI des commits de la version vocale ne sont pas encore confirmés et aucun test sur appareils Android/iOS n'a été effectué. La reconnaissance vocale par microphone et la conversation générative ne sont pas incluses. Le dioula, le baoulé, le wolof et les autres langues ne sont pas encore pris en charge ; ils nécessitent un contenu validé et des tests linguistiques.

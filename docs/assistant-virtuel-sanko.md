# SANKO AI — Assistant virtuel local

## Décision produit
Première version sans fournisseur d'IA externe, sans clé API et sans frais d'API. Il s'agit d'un assistant guidé, déterministe et local, pas d'un modèle génératif. Il ne doit jamais prétendre comprendre librement une demande ni inventer une réponse.

## Fonctions du MVP
- Centre d'aide interactif alimenté par une FAQ validée sur les fonctions réellement disponibles dans SANKO.
- Parcours guidés : créer une publication, gérer son profil, utiliser les paramètres, signaler un contenu et bloquer un compte.
- Modèles de textes réutilisables pour biographies, publications, annonces et messages de bienvenue.
- Aide à la rédaction par modèles et champs guidés ; aucune génération libre n'est promise.
- Réponses d'aide disponibles dans les quatre langues déjà prévues par SANKO (français, anglais, espagnol, portugais), à condition que chaque traduction soit relue.
- Recherche par mots-clés dans la FAQ et propositions de questions associées.
- Bouton pour contacter le support lorsqu'aucune réponse fiable n'est trouvée.

## Limites explicites
- Pas de conversation libre comparable à ChatGPT.
- Pas de traduction libre de n'importe quel texte ; les traductions portent uniquement sur les contenus de l'aide et les modèles validés.
- Pas de recherche intelligente personnalisée ni d'analyse automatique des publications.
- Pas d'accès aux messages privés, aux données personnelles ou aux secrets.
- Pas d'action à la place du membre : l'assistant ne publie pas, n'envoie pas de message, ne suit personne et n'effectue aucun paiement.

## Principes de sécurité et confidentialité
- Fonctionnement local côté client pour la FAQ et les modèles statiques ; aucune transmission de texte saisi à un fournisseur externe.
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
3. Ajouter les traductions relues en français, anglais, espagnol et portugais.
4. Tester recherche, accessibilité, affichage mobile, mode sombre, langues et absence d'appels réseau.
5. Ajouter ensuite des fiches d'aide à mesure que les fonctions sociales sont réellement livrées.

## Évolutions éventuelles
Un modèle local embarqué pourrait être étudié plus tard, mais il exige une analyse de taille, performances, compatibilité Android/iOS, consommation batterie et qualité linguistique. Il n'est pas inclus dans ce MVP et ne doit pas être promis avant validation.

## État
Décision prise : assistant guidé sans fournisseur externe. Cette spécification décrit le périmètre ; elle ne signifie pas que l'interface ou les fonctions sont déjà implémentées dans l'application.

# SANKO AI — Assistant virtuel

## Vision
SANKO AI est l'assistant intégré de SANKO. Il aide les membres à utiliser le réseau, créer du contenu, découvrir des communautés et protéger leur compte. Il complète les fonctions sociales sans se substituer au jugement de l'utilisateur.

## Expérience dans l'application
- Accès depuis la navigation principale et depuis les écrans de création.
- Conversation en français, anglais, espagnol et portugais au lancement, avec détection de la langue du membre.
- Suggestions de démarrage : « Aide-moi à utiliser SANKO », « Améliore ma publication », « Traduis ce texte », « Trouve des communautés ».
- Historique contrôlable par le membre : démarrer une nouvelle conversation et supprimer une conversation.
- Indication claire lorsqu'une réponse est générée par l'IA.

## Capacités du MVP
1. **Guide SANKO** : expliquer les écrans et les réglages à partir d'une documentation validée.
2. **Écriture** : proposer, reformuler, résumer et traduire des textes. L'utilisateur valide avant toute publication ou tout envoi.
3. **Découverte assistée** : aider à formuler une recherche de membres, de publications, de vidéos et de communautés. Les résultats restent soumis aux règles de visibilité de SANKO.
4. **Sécurité et assistance** : expliquer comment signaler, bloquer et gérer la confidentialité. Orienter vers l'équipe d'assistance pour les situations sensibles.
5. **Aide aux créateurs** : proposer des idées, des calendriers éditoriaux et des conseils généraux, sans promettre de portée ni de revenus.

## Garde-fous indispensables
- Ne jamais demander, afficher ou enregistrer un mot de passe, une clé privée, un jeton ou un secret.
- Ne jamais publier, envoyer un message, suivre un compte, acheter ou effectuer un paiement sans action explicite et confirmation du membre.
- Respecter les autorisations et règles RLS : l'assistant ne doit accéder qu'aux données nécessaires et autorisées pour le membre connecté.
- Ne pas utiliser les messages privés, contenus non publics ou données personnelles pour entraîner un modèle.
- Ne pas révéler les conversations d'un membre à un autre membre.
- Prévoir des limites d'utilisation, une protection contre l'abus, une journalisation minimale et une procédure de signalement.
- Signaler les limites et incertitudes ; ne pas se présenter comme un professionnel médical, juridique ou financier.
- Protéger les mineurs et appliquer les règles de sécurité et de modération de SANKO.

## Architecture technique prévue
- Interface de conversation intégrée à l'application web/PWA, réutilisable dans les futures applications Android et iOS.
- Appels IA exclusivement côté serveur via une fonction Edge authentifiée ; aucune clé de fournisseur IA dans le navigateur, le dépôt GitHub ou l'application mobile.
- Secrets du fournisseur conservés uniquement dans le gestionnaire de secrets Supabase.
- Vérification de l'identité, des droits, des quotas et de la taille des entrées avant tout appel au fournisseur.
- Réponses en flux si le fournisseur retenu et l'environnement le permettent ; sinon réponse classique.
- Aucun accès direct à la base de données par le modèle. Les recherches éventuelles passent par des fonctions explicitement autorisées et limitées.
- Fournisseur IA, coût par requête, conservation des données et disponibilité à confirmer avant activation.

## Déploiement par étapes
### Étape 1 — Assistant d'aide et d'écriture
Interface, conversations, aide produit, reformulation et traduction. Pas d'action autonome sur le compte.

### Étape 2 — Découverte contrôlée
Recherche assistée de contenu et de communautés, en respectant strictement les règles de visibilité.

### Étape 3 — Outils créateurs et assistance avancée
Idées de contenu, aide à la gestion de communauté et orientation vers le support.

### Étape 4 — Voix et fonctions avancées
Étudier la voix et d'autres fonctions seulement après validation de la sécurité, des coûts, de la qualité et de la compatibilité mobile.

## Conditions avant mise en production
- Choisir un fournisseur IA et vérifier ses conditions, sa disponibilité dans les pays visés et sa politique de données.
- Ajouter les secrets côté serveur, sans les communiquer dans le chat ni les committer.
- Tester l'authentification, les accès non autorisés, les quotas, les langues, les erreurs et les abus.
- Tester sur navigateur et appareils Android/iOS réels.
- Publier une information de confidentialité claire sur le traitement des conversations et les durées de conservation.

## État
Spécification produit et sécurité créée. L'assistant IA n'est pas encore connecté à un fournisseur et n'est pas présenté comme opérationnel. L'activation attend la sélection du fournisseur, la configuration sécurisée côté serveur et les tests.

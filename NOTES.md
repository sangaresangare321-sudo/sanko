# NOTES — SANKO

## 2026-12-28 — Audit du noyau social et première tranche de développement

### Vérifications en lecture seule
- Projet Supabase `nwukbnpbltriuzcjkkly` : `ACTIVE_HEALTHY`, PostgreSQL 17.
- Toutes les tables recensées dans les schémas `public` et `private` ont RLS activée.
- Bucket Storage `media` existant, privé, limite configurée à 50 MiB.
- Politiques Storage existantes : lecture via `private.can_read_media(name)`, upload authentifié limité au dossier de l'utilisateur et aux sous-dossiers `posts`, `stories`, `profiles`.
- Auth : écrans d'inscription, connexion, réinitialisation du mot de passe déjà présents.
- Suppression de compte : Edge Functions `request-account-deletion` et `delete-account` déjà déployées.
- Relations, likes, commentaires, notifications, blocages, signalements et outils de modération présents dans le schéma et/ou l'interface.
- Contrôle Supabase : protection des mots de passe compromis désactivée.
- Contrôle performance : index dupliqués signalés sur `likes(post_id,user_id)` et `posts(created_at DESC)`; plusieurs clés étrangères sans index couvrant.
- Le fil initial chargeait un lot fixe de publications sans navigation paginée.
- Le formulaire de publication n'envoyait pas de fichier au Storage; il acceptait uniquement texte et lien.
- Le contrôle des tables ne prouve pas à lui seul la correction de chaque politique RLS; des tests d'accès croisés restent nécessaires.

### Changements préparés dans la branche isolée
- Upload des images et vidéos dans le bucket privé `media`, sous le dossier propre à l'utilisateur.
- Liste de types MIME autorisés et plafond client de 50 Mo, cohérent avec la limite du bucket.
- Enregistrement du chemin Storage dans la publication plutôt que d'une URL publique.
- Nouveau composant client qui génère une URL signée temporaire (1 heure) pour afficher les médias privés.
- Utilisation du composant dans le fil, la page profil et la découverte.
- Pagination du fil en pages de 20 publications; requêtes limitées à la page demandée.

### Vérifications et limites
- Les changements sont isolés dans la PR brouillon #83.
- Le contrôle GitHub du commit initial a été lancé et était encore en attente lors de la rédaction.
- Aucun SQL ni migration n'a été appliqué au projet Supabase.
- Aucune donnée utilisateur, aucun secret et aucun paramètre de production n'ont été modifiés.
- Aucun déploiement n'a été déclenché.

### Travaux restants avant un noyau social complet
1. Modification et suppression des publications avec contrôle strict de propriété.
2. Upload et rendu des photos de profil dans le bucket privé.
3. Recherche serveur et pagination des résultats.
4. Anti-spam et quotas appliqués côté base/serveur, non seulement dans l'interface.
5. Modération automatisée assistée et file de revue humaine; les signalements et outils d'administration existent déjà.
6. Notifications déclenchées de façon fiable par les événements sociaux.
7. Activer la protection Supabase contre les mots de passe compromis après validation.
8. Examiner les index dupliqués et les clés étrangères sans index; ne supprimer aucun index sans vérifier les contraintes et requêtes dépendantes.
9. Intégrer Sentry avec filtrage des données sensibles.
10. Vérifier les sauvegardes chiffrées et réaliser un exercice de restauration hors production.
11. Tester les politiques RLS par scénarios multi-comptes, notamment visibilité privée, blocages et médias.
12. Ajouter tests automatisés pour les parcours Auth, publications, relations, signalements et pagination.

# NOTES — SANKO

## 2026-12-28 — Audit et consolidation du noyau social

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
- Modération déjà présente : file admin unifiée avec contexte et score de gravité, triage heuristique des comptes suspects (signalements répétés ou volume inhabituel), journal des actions et outils d'avertissement/suspension/masquage. Une classification automatisée du contenu reste à construire et à valider.
- Télémétrie déjà présente : les erreurs applicatives sont enregistrées dans `private.app_error_events` et comptées dans le tableau de bord admin; Sentry n'est pas configuré.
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
- Ajout des commandes de modification/suppression réservées à l’auteur sur le fil et son profil.
- Ajout d’une migration préparée (non appliquée) : RPC de recherche de profils visibles et paginée, suppression de publication avec vérification de propriété, limites anti-spam côté PostgreSQL, notifications automatiques pour les abonnements/likes/commentaires, suppression contrôlée des médias privés et index de support.
- Ajout d’un fichier de tests SQL d’existence des fonctions, triggers et politique Storage; ces tests doivent encore être exécutés sur une base locale isolée.

### Vérifications et limites
- Les changements sont isolés dans la PR brouillon #83.
- La CI GitHub sur c503a576 a réussi : lint et build complets. Le job de déploiement a été ignoré pour la PR.
- Le test PostgreSQL isolé sur c503a576 a réussi : migration appliquée et tests SQL validés.
- La première tentative `supabase db reset` a révélé que les migrations historiques du dépôt ne constituent pas un schéma initial complet : la première migration suppose que le schéma `private` existe déjà. Cette limite préexistante empêche de rejouer toute la base à partir de zéro.
- Un workflow PostgreSQL 17 isolé teste la nouvelle migration sociale sur un schéma de contrat minimal, sans données réelles. Il vérifie les RPC, la pagination, les quotas, les notifications, la propriété de suppression et la politique Storage; tous ces tests ont réussi sur le commit applicatif c503a576.
- Aucun SQL ni migration n'a été appliqué au projet Supabase.
- Aucune donnée utilisateur, aucun secret et aucun paramètre de production n'ont été modifiés.
- Aucun déploiement n'a été déclenché.
- Le workflow de sauvegarde chiffrée est actif, mais n'a pas encore exécuté de sauvegarde; il exige les secrets GitHub `SUPABASE_DB_URL` et `SANKO_BACKUP_PASSPHRASE`. La première exécution doit être lancée manuellement après leur configuration.
- Les types de médias du formulaire ont été alignés sur la liste MIME réellement autorisée par le bucket privé (JPG/PNG/WebP/GIF/MP4/WebM).

### Travaux restants avant un noyau social complet
1. Tester les RPC et triggers de la migration sur une base locale jetable; vérifier notamment les limites par compte et la création de notifications.
2. Compléter les tests d’accès RLS multi-comptes et les scénarios de suppression de médias.
3. Vérifier les notifications de mentions et de messages, non couvertes par les triggers sociaux de cette tranche.
4. Étendre les quotas et ajouter une protection contre les doublons/replays, puis ajuster les seuils après observation.
5. Ajouter une classification automatisée du contenu avec explications, revue humaine et procédure d'appel; ne pas masquer automatiquement sur la seule base de mots-clés.
6. Ajouter les notifications de mentions et de messages, en complément des événements sociaux désormais couverts.
7. Activer la protection Supabase contre les mots de passe compromis après validation des parcours Auth.
8. Examiner les index dupliqués et les clés étrangères sans index; ne supprimer aucun index sans vérifier les contraintes et requêtes dépendantes.
9. Configurer Sentry si le propriétaire fournit un DSN et confirme un service gratuit compatible avec la politique de confidentialité.
10. Configurer les deux secrets de sauvegarde, lancer le premier backup et réaliser un exercice de restauration hors production; les objets Storage et Auth nécessitent une stratégie complémentaire.
11. Tester les politiques RLS par scénarios multi-comptes, notamment visibilité privée, blocages et médias.
12. Ajouter tests automatisés des parcours Auth, relations, signalements, modération et pagination.

# Plan de validation sécurité SANKO — avant toute application

Ce plan accompagne les migrations candidates de la branche `fix/security-closeout-free`. Il ne vaut pas preuve d'exécution : aucun test avec deux comptes réels n'a été effectué depuis cet environnement.

## 1. Storage privé — deux comptes distincts

Préparer deux comptes de test A et B, sans utiliser de comptes clients réels.

| Test | Action | Résultat attendu |
|---|---|---|
| S1 | A envoie une image dans `<A>/posts/` | Upload autorisé ; bucket reste privé |
| S2 | A télécharge son média visible | Autorisé selon les règles de visibilité |
| S3 | B tente de télécharger le média privé de A | Refusé si A ne l'a pas rendu visible |
| S4 | B tente de supprimer le média de A | Refusé |
| S5 | A supprime son propre média | Autorisé via Storage API après migration validée |
| S6 | A supprime un ancien objet sans `owner_id`, dans son propre préfixe UUID | Autorisé uniquement si le préfixe correspond exactement à A |
| S7 | A tente un chemin avec un autre UUID | Refusé |
| S8 | Compte suspendu tente upload/delete | Refusé |
| S9 | Compte avec MFA enrôlé mais jeton AAL1 | Refusé |
| S10 | Fichier > 50 MiB ou MIME non autorisé | Refusé |

Inventaire observé : 2 objets dans le bucket `media`, et les 2 ont `owner_id IS NULL`. La migration candidate autorise leur suppression uniquement via le préfixe UUID propriétaire ; ne pas supprimer ces objets pendant les tests.

## 2. Droits SQL de moderation_appeals

Après migration candidate :
- `authenticated` ne doit plus avoir `TRUNCATE`, `TRIGGER`, `REFERENCES`.
- Les opérations applicatives autorisées (SELECT/INSERT/UPDATE/DELETE selon RLS) doivent continuer de fonctionner.
- Tester un rôle `authenticated` et confirmer que TRUNCATE échoue.
- Vérifier que les politiques RLS et les fonctions de modération fonctionnent encore.

## 3. follows — performance RLS

- Comparer `EXPLAIN (ANALYZE, BUFFERS)` avant/après avec un jeu de données représentatif.
- Vérifier lecture du graphe public/visible, lecture de ses propres relations, insertion, suppression.
- Vérifier blocage bilatéral, comptes suspendus, profil privé, utilisateur anonyme.
- Ne supprimer aucun index sur la seule base d'un indicateur « unused ».

## 4. Demandes et suppression de compte

- Soumettre deux demandes simultanées pour la même adresse : une seule demande ouverte doit être créée.
- Vérifier les limites de longueur, honeypot, origine, confirmation et réponses qui ne révèlent pas si une adresse existe.
- Simuler un échec à chaque étape de suppression ; relancer la même demande et confirmer que la reprise est idempotente.
- Vérifier la suppression des objets Storage via API, jamais par DELETE SQL direct sur `storage.objects`.
- Vérifier que l'utilisateur ne peut pas supprimer un compte tiers, même avec un UUID tiers fourni.

## 5. Live / LiveKit

- Hôte autorisé : émission possible.
- Autre compte demandant le rôle hôte : refus 403.
- Spectateur : abonnement seulement, aucune publication audio/vidéo/data.
- Direct terminé : refus.
- Utilisateur bloqué ou compte suspendu : accès refusé selon la politique produit.
- Tester les expirations de jetons et le renouvellement.
- Restreindre CORS aux origines de production et de préproduction réelles après confirmation des domaines.

## 6. Livraison et garde-fous

- Lint, TypeScript, build et audit npm.
- Vérifier les migrations sur un environnement jetable gratuit, ou reporter si aucun environnement gratuit n'est disponible.
- Sauvegarde vérifiée avant toute opération production.
- Déployer une seule fonction à la fois, puis tests de fumée.
- Garder GitHub Pages comme rollback jusqu'à validation P0 complète.

## 7. Demande publique de suppression de compte — contrôle atomique ajouté au candidat

- Le contrôle initial ne détectait que les demandes `pending/reviewing` des dernières 24 h ; deux requêtes simultanées pouvaient passer la lecture avant insertion.
- Précontrôle SQL sans extraction d'adresses : **0 groupe d'e-mails en doublon** parmi les demandes ouvertes.
- Une migration candidate ajoute un index unique partiel sur `lower(email)` pour les statuts `pending/reviewing`.
- Le code source candidat traite le conflit PostgreSQL `23505` comme une demande déjà reçue, sans exposer l'existence du compte.
- Cette protection limite les doublons par e-mail ; elle ne remplace pas un vrai rate-limit par IP. L'origine HTTP/CORS ne constitue pas une authentification.
- Le code source n'a pas été déployé. Vérifier la fonction sur un environnement de test avant toute publication.

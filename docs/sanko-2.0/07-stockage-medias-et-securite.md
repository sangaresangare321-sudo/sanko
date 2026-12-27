# SANKO — stockage et sécurité des médias

Dernière vérification : 27 décembre 2026

## 1. État observé du stockage Supabase

Le projet utilise un bucket unique nommé `media`.

| Paramètre | Valeur observée |
|---|---|
| Visibilité du bucket | Privé |
| Taille maximale par objet | 50 MiB |
| Types autorisés | JPEG, PNG, WebP, GIF, MP4, WebM |
| Upload | Membres authentifiés et actifs, dans leur propre dossier |
| Lecture | Fonction `private.can_read_media(name)`, tenant compte de la visibilité du profil et du contenu |
| MFA | Politique restrictive AAL2 pour les comptes ayant un facteur MFA vérifié |

Les politiques observées sur `storage.objects` sont :
- `media_upload_authenticated` : insertion dans `<user-id>/posts`, `<user-id>/stories` ou `<user-id>/profiles`, pour un compte actif ;
- `media_read_visible` : lecture par `anon` ou `authenticated` uniquement si `private.can_read_media(name)` l'autorise ;
- aucune politique `DELETE` n'a été observée : la suppression automatique d'un objet après échec d'insertion peut donc être refusée. Le code signale ce cas au lieu de prétendre que le nettoyage a réussi. Une politique de suppression limitée au propriétaire doit être préparée dans une migration après réconciliation de l'historique, puis testée avant application en production ;
- `require_aal2_when_mfa_enrolled` : impose le niveau AAL requis aux comptes inscrits au MFA.

Aucune politique Storage ni visibilité de bucket n'a été modifiée dans cette livraison.

## 2. Parcours média côté application web

La page de publication permet maintenant :
1. de choisir une photo ou une vidéo sur son appareil ;
2. de vérifier le type MIME déclaré et la limite de 50 MiB dans l'interface ;
3. d'envoyer le fichier au bucket privé, sans écrasement, sous un chemin non prédictible `<user-id>/posts/<uuid>.<extension>` ;
4. d'enregistrer le chemin dans les colonnes média de la publication ;
5. de tenter de supprimer l'objet envoyé si l'insertion de la publication échoue ; comme aucune politique DELETE n'est actuellement présente, le nettoyage peut être refusé et l'application l'indique explicitement.

Les médias stockés sont affichés avec une URL signée de courte durée (1 heure). Le bouton de téléchargement utilise l'API Storage authentifiée et reste soumis aux politiques RLS. Les liens HTTPS externes existants restent acceptés pour compatibilité, mais ils ne bénéficient pas du contrôle d'accès du bucket SANKO.

Formats : JPEG, PNG, WebP, GIF, MP4 et WebM. Limite : 50 MiB par fichier, identique à la limite configurée sur le bucket.

## 3. Mesure de l'occupation observée

Au moment de l'audit, le bucket `media` contenait 2 objets pour environ 2,68 MiB au total.

Un contrôle de correspondance avec `posts.media_url`, `posts.media`, `profiles.photo`, `profiles.couverture` et `stories.media_url` n'a pas trouvé de référence pour ces 2 objets. Ils sont donc candidats à une vérification manuelle, pas à une suppression automatique : il faut confirmer leur propriétaire et leur usage avant toute purge.

## 4. Limites et risques à traiter avant une ouverture large

- **Quota par membre** : aucune limite d'espace total ou de nombre d'envois par membre n'a été confirmée. La limite de 50 MiB est une limite par fichier, pas une protection contre un abus de volume.
- **Validation du contenu réel** : le navigateur et les métadonnées MIME ne prouvent pas la nature réelle d'un fichier. Une analyse serveur (signature binaire, antivirus/modération) est à étudier avant une diffusion à grande échelle.
- **Nettoyage des objets orphelins** : prévoir une tâche d'inventaire avec rapport et validation humaine ; ne jamais supprimer sur le seul critère d'ancienneté.
- **Cycle de vie** : définir une durée de conservation pour les stories expirées et les médias supprimés, puis mettre en place une suppression cohérente après vérification des dépendances.
- **Coûts** : surveiller stockage et bande passante sortante dans le tableau de bord du plan gratuit. Ne pas activer d'option payante ni créer de branche Supabase pour ces tests.
- **Sauvegarde/restauration** : vérifier séparément la sauvegarde des métadonnées Postgres et la récupération effective des objets Storage ; une sauvegarde SQL seule ne garantit pas la restauration des fichiers.

## 5. Tests d'acceptation obligatoires

- Un membre actif peut envoyer chacun des formats autorisés.
- Un fichier dépassant 50 MiB ou avec un type non autorisé est refusé côté interface et par le bucket.
- Un chemin d'un autre membre ne peut pas être écrasé ou supprimé.
- Un membre non autorisé ne peut pas télécharger un média privé.
- Un média public n'est lisible que si les règles de visibilité et de blocage l'autorisent.
- Les URL signées expirées ne permettent plus de récupérer le média.
- Le téléchargement fonctionne sur ordinateur et mobile, y compris avec une session expirée (message de reconnexion).
- Si l'insertion de la publication échoue après l'upload, vérifier si la suppression est autorisée ; jusqu'à la mise en place et aux tests d'une politique DELETE propriétaire, un objet orphelin peut nécessiter une intervention administrateur.
- Les médias et comptes suspendus, bloqués ou supprimés suivent les mêmes règles que les autres lectures Storage.

## 6. Règles opérationnelles

- Garder le bucket privé ; ne pas convertir le bucket `media` en bucket public.
- Ne jamais mettre une clé `service_role` ou une clé secrète dans le navigateur.
- Continuer à utiliser des chemins d'objets, pas des URLs publiques permanentes, dans les colonnes métier.
- Garder les opérations Storage soumises à RLS et faire les tests négatifs avec deux comptes distincts.
- Toute modification de politique, de taille maximale ou de conservation doit être livrée par migration versionnée, relue, testée hors production, puis autorisée avant application en production.

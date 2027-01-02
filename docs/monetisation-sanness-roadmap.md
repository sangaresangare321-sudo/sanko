# Feuille de route de monétisation SANNESS

Date : 2 janvier 2027  
Périmètre : publicités, abonnements Premium, cadeaux LIVE et marketplace.  
Règle de lancement : **aucun paiement réel, débit, achat de crédits ou abonnement payant n'est activé par ce plan**.

## Décision produit

SANNESS adopte un modèle économique diversifié, lancé progressivement. Le réseau social et les LIVE restent gratuits pendant la phase de croissance. Les fonctions de paiement restent derrière des drapeaux de fonctionnalité désactivés jusqu'à validation explicite du fondateur, choix du prestataire, tests et conformité.

## État constaté dans le dépôt

- L'application web est construite avec Next.js, React, TypeScript et Supabase.
- La page `/admin/revenus` et le composant `FounderRevenuePanel` existent. Ils lisent le portefeuille via `founder_wallet_snapshot` et permettent d'enregistrer une demande de retrait via `request_founder_payout`. L'interface précise que le transfert n'est pas automatique et qu'Orange Money/Wave ne sont pas connectés.
- L'historique de réconciliation mentionne des migrations distantes pour un registre de récompenses fondateur, un portefeuille fondateur sécurisé, l'extension des sources de revenus et les demandes de retrait. Les sources SQL originales de ces migrations font partie des écarts historiques documentés ; ne pas les recréer ni les rejouer à partir de noms seulement.
- Une table `marketplace_listings` est définie dans le dépôt avec prix en FCFA, catégories, vendeur et règles RLS.
- La route `/marche` redirige actuellement vers `/fonction-desactivee`.
- La migration `20261229071543_lock_paused_ugc_features.sql` applique une policy restrictive qui bloque l'accès client à `marketplace_listings` (ainsi qu'aux communautés). Le marché est donc volontairement en pause côté client.
- Aucune intégration de paiement active, de catalogue d'abonnements, de transactions de cadeaux LIVE ou de campagnes publicitaires n'a été confirmée dans le code examiné.

## Architecture cible

### 1. Registre financier unique

Conserver un journal comptable append-only comme source de vérité. Chaque événement financier doit avoir un identifiant unique, une origine, un montant entier en XOF, un statut, un horodatage et une référence fournisseur lorsqu'elle existe. Les écritures confirmées ne doivent pas être modifiées en place : les remboursements et corrections sont des écritures compensatoires.

Séparer strictement :
- solde du membre / créateur ;
- revenus bruts SANNESS ;
- commission SANNESS ;
- frais du prestataire ;
- remboursements, contestations et retraits ;
- écritures en attente et confirmées.

Ne jamais calculer un solde à partir d'événements client non vérifiés. Toute écriture doit provenir d'une fonction serveur autorisée après vérification du fournisseur et de l'idempotence.

### 2. Abonnements Premium

Prévoir un catalogue de plans versionné, les droits Premium accordés, les périodes de validité, l'état de renouvellement et les événements de facturation. L'accès Premium doit être calculé côté serveur et vérifié côté serveur/RLS ; masquer un bouton côté client ne constitue pas une protection.

### 3. Cadeaux LIVE

Prévoir un catalogue de cadeaux avec prix en XOF/crédits, un portefeuille de crédits, les achats de crédits, les envois de cadeaux et la répartition créateur/SANNESS. Débiter et créditer dans une transaction atomique. Interdire le solde négatif, les doublons via clé d'idempotence et les cadeaux vers un LIVE terminé ou un compte suspendu.

### 4. Publicités

Commencer par des campagnes sponsorisées gérées et approuvées manuellement : annonceur, budget plafonné, période, emplacement, ciblage non sensible, impressions/clics mesurés et règles de fréquence. Ne pas intégrer de suivi publicitaire tiers invasif. Le consentement et la confidentialité doivent être respectés.

### 5. Marketplace

Réactiver séparément le marché après revue de modération, sécurité vendeur/acheteur, signalement, fraude, politique de remboursement et vérification de la capacité de traitement des commandes. Les annonces existantes ne constituent pas un système de paiement ou de livraison. Démarrer par mise en relation sans encaissement sur SANNESS, puis n'ajouter les paiements/commissions qu'après validation du prestataire et des responsabilités légales.

## Déploiement par étapes

### Étape 0 — Préparation (sans paiement)
- Documenter les schémas et fonctions financières déjà présents en production, sans modifier l'historique Supabase.
- Ajouter des feature flags serveur désactivés pour `premium`, `live_gifts`, `ads`, `marketplace` et `payments`.
- Ajouter des tests d'accès refusé lorsque les flags sont désactivés.
- Préparer les journaux d'audit et les tableaux de bord de rapprochement.
- Confirmer la propriété et le fonctionnement de l'espace fondateur `/admin/revenus`.

### Étape 1 — Publicités pilotes
- Campagnes directes, approuvées manuellement et plafonnées.
- Facturation hors plateforme au départ ; enregistrer uniquement les montants contractuels et les paiements réellement confirmés.
- Mesures transparentes et rapport annonceur.

### Étape 2 — Premium
- Définir les avantages, prix, période d'essai éventuelle et conditions de résiliation.
- Choisir un prestataire compatible avec la Côte d'Ivoire et les pays visés.
- Implémenter les notifications serveur, vérification des signatures, idempotence, reçus, annulation et remboursement.
- Lancer en environnement de test avant activation réelle.

### Étape 3 — Cadeaux LIVE
- Crédits achetés uniquement après validation du fournisseur.
- Ledger atomique, prévention de fraude, limites et procédures de remboursement.
- Afficher clairement la part créateur et la commission SANNESS.

### Étape 4 — Marketplace transactionnelle
- Réactiver d'abord les annonces et la mise en relation.
- Ajouter ensuite paiement, statut de commande, preuve de livraison, litiges, remboursement et commission.
- Ne pas conserver de fonds pour le compte de tiers sans modèle légal et prestataire adaptés.

## Contrôles obligatoires avant tout paiement réel

- Prestataire choisi et contrat/conditions acceptés.
- Vérification des signatures de webhooks côté serveur.
- Idempotence des commandes et événements.
- Rapprochement quotidien entre transactions fournisseur et ledger.
- Gestion des remboursements, contestations, annulations et indisponibilités.
- Contrôles antifraude, limites, journaux d'audit et alertes.
- Conditions d'utilisation, politique de remboursement, confidentialité et obligations fiscales/locales vérifiées pour les pays ciblés.
- Tests de sécurité RLS et tests de bout en bout en environnement sandbox.
- Feu vert explicite du fondateur avant bascule en production.

## Critères de réussite

- Aucun paiement n'est possible quand le flag correspondant est désactivé.
- Aucun webhook ne peut créer deux écritures pour un même événement.
- Les soldes et commissions sont rapprochables à partir du journal.
- Les accès Premium et les actions de marketplace/gifts sont contrôlés côté serveur.
- Les revenus fondateur affichés correspondent aux écritures confirmées, et les demandes de retrait ne sont pas présentées comme des transferts effectués.

## Décisions à prendre plus tard (ne bloquent pas la préparation)

- Pays de lancement et devises à accepter après XOF.
- Prestataire(s) de paiement et moyens disponibles par pays.
- Avantages et prix des plans Premium.
- Taux de commission des cadeaux et de la marketplace.
- Règles de rémunération des créateurs et seuil minimum de retrait.
- Politique de publicité, catégories interdites et ciblage autorisé.

## Limites de ce document

Cette feuille de route est une spécification de travail basée sur l'état du dépôt consulté le 2 janvier 2027. Elle ne signifie pas que les quatre flux de revenus sont implémentés, qu'un prestataire est connecté, que des transactions peuvent être encaissées ou que le marché est réactivé.

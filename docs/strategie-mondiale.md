# SANKO — stratégie produit et expansion mondiale

Dernière révision : 26 décembre 2026

## Vision
**Le monde se connecte.** Construire un réseau social international, accessible sur le Web et sur mobile, où les personnes peuvent communiquer, créer, partager, découvrir des communautés et développer des activités.

## Principes non négociables
- Sécurité, confidentialité et contrôle des données dès la conception.
- Expérience rapide, accessible et utilisable sur connexions mobiles modestes.
- Interface cohérente : noir, vert émeraude et blanc.
- Internationalisation réelle : langue, formats de date, fuseaux horaires, devise et règles locales.
- Aucun solde fictif : les crédits du portefeuille ne sont créés qu'après confirmation serveur d'une transaction réelle.
- Ne jamais placer de clé privée, de secret fournisseur ou de privilège serveur dans le navigateur ou le dépôt Git.

## Ordre de lancement

### Phase 0 — fiabiliser la fondation
- Stabiliser inscription, connexion, récupération de compte et profils.
- Vérifier publications, commentaires, réactions, abonnements, blocages, signalements et notifications.
- Tester téléversement et lecture de médias, y compris sur réseau lent.
- Tester Sanko Live sur appareils réels : création de direct, jetons hôte/visiteur, reconnexion, fin de direct et modération.
- Vérifier les règles RLS et les accès au stockage privé.
- Mettre en place tests automatisés, suivi des erreurs, sauvegardes et procédure de restauration.
- Corriger les alertes de sécurité Auth et les alertes de performance avant une montée en charge.

**Critère de sortie :** parcours critiques testés sur Android, iOS et navigateurs courants, sans défaut bloquant.

### Phase 1 — lancement contrôlé en Côte d'Ivoire
- Français par défaut, fuseau Africa/Abidjan et XOF.
- Bêta privée, puis ouverture progressive avec retours utilisateurs.
- Centre d'aide, règles communautaires, signalement et traitement des abus.
- Mesurer activation, utilisateurs actifs, rétention, stabilité, coût par utilisateur et consommation média.
- Préparer les paiements locaux sans annoncer de moyen de paiement avant validation réelle du prestataire.

**Critère de sortie :** rétention et stabilité suffisantes, assistance opérationnelle et conformité locale examinée.

### Phase 2 — Afrique de l'Ouest
- Ajouter un pays à la fois, selon demande réelle et capacité de support.
- Adapter devises, langues, opérateurs de paiement, vérification du marchand et règles fiscales.
- Tester les paiements et remboursements en environnement sandbox avant toute transaction réelle.
- Déployer un support local et une modération adaptée aux langues et contextes du pays.

### Phase 3 — international
- Anglais et espagnol en priorité après le français ; autres langues selon les marchés.
- Plusieurs devises, formats régionaux, fuseaux horaires et méthodes de paiement.
- Revue juridique par pays : vie privée, protection des mineurs, contenus, consommation, fiscalité et paiements.
- Hébergement, CDN et politique de conservation des données adaptés aux obligations applicables.

## Produit à construire
1. Réseau social : profils, fil, publications, photos, vidéos, stories, réactions, commentaires, recherche et recommandations.
2. Communication : messagerie, groupes, notifications et appels audio/vidéo.
3. Créateurs : Live, abonnements de créateurs, cadeaux et statistiques.
4. Commerce : pages professionnelles, boutiques, commandes, produits numériques et réservations.
5. Monétisation : Premium, publicité encadrée, contenus sponsorisés et commissions transparentes.
6. Confiance : modération, signalements, anti-spam, blocage, sécurité de compte et transparence des règles.

## Architecture de paiement — indépendante des fournisseurs
- Une couche d'adaptation par prestataire, pour pouvoir en ajouter ou remplacer sans réécrire le portefeuille.
- Encaissement et versement uniquement côté serveur.
- Webhooks signés, vérification de statut auprès du prestataire, idempotence et protection contre le rejeu.
- Grand livre immuable, écritures de remboursement/inversion et rapprochement quotidien.
- Solde disponible distinct du solde en attente et des demandes de retrait réservées.
- Frais, commissions et taux de change affichés avant confirmation.
- Les paiements réels restent désactivés tant que le compte marchand, les clés sécurisées, les tests et les obligations légales ne sont pas validés.

## Indicateurs de pilotage
- Activation : comptes créés qui terminent leur première action utile.
- Rétention à 1, 7 et 30 jours.
- Utilisateurs actifs quotidiens et mensuels.
- Publications, conversations et directs actifs par utilisateur.
- Temps de chargement, taux d'erreur, disponibilité et échecs d'envoi média.
- Signalements, délais de modération et récidives d'abus.
- Revenus nets, frais de paiement, remboursements et délais de versement — uniquement après activation réelle des paiements.

## État technique constaté au 26 décembre 2026
- Le projet Supabase est actif.
- Les tables publiques inspectées ont RLS activé.
- Les fonctions Edge « live-token » et « delete-account » sont actives.
- Le portefeuille fondateur et le catalogue des sources de revenus existent ; ils ne prouvent pas qu'un revenu est encaissé.
- Les demandes de retrait peuvent être enregistrées sous réserve d'un solde disponible ; aucun transfert bancaire ou Mobile Money réel n'est confirmé.
- Les moyens de paiement commerciaux et les intégrations de monétisation ne sont pas encore opérationnels.
- Les fonctions doivent encore être validées sur appareils réels avant un lancement public.

## Règle de décision
Ne pas ouvrir un nouveau pays ou activer une nouvelle source de revenus tant que la phase précédente n'a pas passé ses critères de qualité, sécurité, support et conformité.

# SANKO 2.0 — Audit initial et plan de migration

**Date de l’audit initial :** 27 décembre 2026  
**Périmètre :** revue statique du dépôt, configuration visible, migrations SQL et alertes Supabase consultées.  
**Nature :** audit documentaire et technique initial, en lecture seule.  
**Limite :** ce document ne constitue ni un pentest, ni un audit juridique, ni une validation end-to-end en production.

## 1. Décision d’architecture

Recommandation : faire de `apps/web` (Next.js / React / TypeScript) la cible frontend de SANKO 2.0, tout en conservant temporairement le site statique GitHub Pages comme solution de continuité.

La migration ne doit pas être déclenchée avant validation de la parité des parcours essentiels, de la sécurité, du déploiement et du retour arrière.

## 2. Architecture observée

Deux frontends coexistent :
- Application historique HTML/CSS/JavaScript à la racine, actuellement associée à GitHub Pages.
- Application Next.js sous `apps/web`, conçue pour Supabase et un déploiement Cloudflare Workers.

Backend :
- Supabase Auth, PostgreSQL, RLS, Storage et Realtime.
- Projet situé dans la région EU West, PostgreSQL 17.
- 52 migrations avaient été recensées lors de la revue initiale.

Le dépôt contient également une application Android/TWA et des workflows de build associés.

## 3. État de préparation fonctionnelle

| Domaine | Constat initial | Suite requise |
|---|---|---|
| Authentification | Parcours présents | Tester sessions, OAuth, MFA, redirections et domaine cible |
| Profils | Fonctionnels en version initiale | Évolution vers Ma Voix et tests de confidentialité |
| Publications | Présentes | Parité et tests complets |
| Capture et médias | Capture photo/vidéo ajoutée dans le code historique par PR #48 | Vérifier intégration réelle dans Next.js, upload, permissions et suppression |
| Likes/commentaires/favoris | Présents | Tests de droits et pagination |
| Découverte | Présente mais basique | Recherche par thème, langue, région et talents |
| Messages | Supabase Realtime | Tests d’accès inter-comptes, blocage et notifications |
| Communautés | Module initial | Valider règles, rôles et modération |
| Stories | Interface indiquant une disponibilité ultérieure | Fonctionnalité à compléter ou retirer du périmètre P0 |
| Marketplace | Interface présente | Clarifier sa place dans la stratégie produit |

La revue initiale avait identifié 22 routes Next.js. Ce nombre est un repère de l’état examiné et doit être recalculé à chaque nouvelle revue.

## 4. Sécurité et Supabase — observations initiales

### Contrôles positifs observés
- RLS activée sur les 26 tables publiques examinées.
- Contrôles MFA/AAL2 présents pour les comptes ayant un facteur MFA vérifié.
- Bucket de médias privé avec limite et types de fichiers définis.
- Fonctions sensibles examinées avec `search_path` explicite.
- Règles de blocage et de visibilité prises en compte dans plusieurs parcours.

Ces observations ne démontrent pas à elles seules que toutes les politiques sont correctes. Des tests négatifs sont indispensables.

### Points de vigilance
- Protection contre les mots de passe compromis désactivée dans les paramètres Auth lors de la vérification.
- Trois politiques RLS liées aux abonnements signalées comme optimisables.
- Deux index redondants signalés sur les publications.
- Détection automatique des médias dangereux non implémentée selon la documentation examinée.
- Contrôles d’accès réels à vérifier sur chaque table, fonction RPC, bucket et canal Realtime.

### Vérifications restant à réaliser
- Matrice de tests RLS entre propriétaire, abonné, non-abonné, bloqué, modérateur et compte suspendu.
- Accès aux objets Storage par chemin et par propriétaire.
- Fonctions `SECURITY DEFINER`, privilèges et chemins d’exécution.
- Accès Realtime aux conversations privées.
- Redirections OAuth et allowlists Auth.
- Secrets, journaux, sauvegardes et procédure de restauration.
- Suppression effective des comptes et des médias associés.
- En-têtes de sécurité et CSP sur le domaine final.

## 5. CI/CD et déploiement

- Les workflows historiques GitHub Pages et Android ont été observés.
- Le workflow de vérification Next.js couvre lint et build, mais l’installation des dépendances n’était pas fondée sur un lockfile dédié.
- Aucun déploiement de production Next.js/Cloudflare n’avait été validé au moment de l’audit.
- `apps/web` ne contenait pas de `package-lock.json` lors de la revue.

Actions :
1. Ajouter et maintenir un lockfile adapté au gestionnaire retenu.
2. Rendre les contrôles CI reproductibles.
3. Déployer une préproduction isolée.
4. Tester OAuth, cookies, sessions, MFA et uploads sur le domaine de préproduction.
5. Vérifier les variables d’environnement sans exposer de secrets.
6. Documenter le rollback et tester la restauration.

## 6. Gouvernance GitHub

Lors de la lecture de la branche `main`, GitHub indiquait `protected: false` et aucun contrôle de statut obligatoire.

Recommandation :
- Activer la protection de branche ou des rulesets équivalents.
- Exiger les contrôles CI pertinents avant fusion.
- Interdire les mises à jour forcées et la suppression de la branche principale.
- Exiger une revue lorsque plusieurs contributeurs interviennent.
- Protéger les environnements de déploiement et limiter les secrets.

Ces réglages doivent être appliqués avec prudence pour ne pas bloquer les workflows existants.

## 7. Risques priorisés

| Priorité | Risque | Traitement |
|---|---|---|
| Critique avant bascule | Accès non autorisé aux données ou médias | Tests négatifs RLS, Storage et Realtime |
| Haute | Auth/OAuth/MFA défaillants sur le domaine cible | Préproduction et tests multi-comptes |
| Haute | Perte de fonctionnalités lors de la migration | Matrice de parité et critères P0 |
| Haute | Déploiement non reproductible | Lockfile, CI et build Cloudflare |
| Haute | Absence de rollback éprouvé | Sauvegarde, répétition de restauration et plan de retour |
| Moyenne | Découverte trop limitée | Refonte progressive de l’indexation et des recommandations |
| Moyenne | Médias volumineux ou connexion lente | Compression, miniatures, pagination et tests terrain |
| Moyenne | Modération insuffisante | Processus, outils, recours et couverture linguistique |

## 8. Plan de migration par portes de validation

### Porte 0 — Gouvernance et sécurité de base
- [ ] Protection de `main` configurée.
- [ ] Protection des mots de passe compromis activée et vérifiée.
- [ ] Lockfile ajouté et CI reproductible.
- [ ] Inventaire des secrets et variables d’environnement effectué.
- [ ] RLS, Storage, fonctions et Realtime testés négativement.

### Porte 1 — Préproduction
- [ ] Déploiement Cloudflare réussi.
- [ ] Domaine de préproduction et TLS validés.
- [ ] Auth, OAuth, MFA, sessions et redirections validés.
- [ ] Logs et alertes opérationnels.
- [ ] Sauvegarde et restauration testées.

### Porte 2 — Parité P0
- [ ] Inscription, connexion et récupération de compte.
- [ ] Profil et confidentialité.
- [ ] Publication texte, photo et vidéo.
- [ ] Fil, réactions, commentaires et favoris.
- [ ] Découverte initiale.
- [ ] Messages privés.
- [ ] Blocage, signalement et modération.
- [ ] Suppression de contenu et de compte.

### Porte 3 — Qualité terrain
- [ ] Tests Android et navigateurs mobiles.
- [ ] Tests sur connexion lente et instable.
- [ ] Tests accessibilité et clavier.
- [ ] Tests charge, pagination et erreurs réseau.
- [ ] Vérification des quotas et coûts prévisionnels.

### Porte 4 — Bascule contrôlée
- [ ] Plan de communication et support prêt.
- [ ] Stratégie DNS et OAuth validée.
- [ ] Sauvegarde récente confirmée.
- [ ] Retour arrière testé et responsable identifié.
- [ ] Accord explicite du responsable produit.
- [ ] Bascule progressive avec surveillance.

Aucune porte ne doit être considérée comme franchie sans preuve vérifiable (rapport de test, workflow, capture de configuration non sensible ou procédure exécutée).

## 9. Conclusion

`apps/web` est la cible recommandée pour SANKO 2.0, mais la migration n’est pas encore autorisée. Le travail doit commencer par la gouvernance du dépôt, la reproductibilité des builds, la préproduction et les tests de sécurité. L’ancienne application reste disponible jusqu’à validation de la parité P0 et du plan de retour arrière.

**État de ce document :** diagnostic initial à compléter. Les observations reflètent les éléments consultés le 27 décembre 2026 et doivent être revérifiées avant toute décision de production.
